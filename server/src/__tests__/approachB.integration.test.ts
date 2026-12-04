import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { parseConfig } from '../config/env.js';
import { connectMongo, MongoHandle } from '../db/mongo.js';
import { COLLECTIONS, initializeDatabaseSchema } from '../db/indexes.js';
import { AuthService } from '../auth/authService.js';
import { hashPassword, sha256Hex } from '../auth/crypto.js';
import { JwtKeyConfig, verifyAccessToken } from '../auth/jwt.js';
import { AppError } from '../middleware/errors.js';

const RUN_MONGO = process.env.RUN_MONGO_TESTS === '1';

describe.skipIf(!RUN_MONGO)('Approach B Live MongoDB 8.2 Replica Set Integration Tests (F-12 & DEC-13)', () => {
  let mongo: MongoHandle;
  let authService: AuthService;
  let jwtConfig: JwtKeyConfig;
  let userId: ObjectId;

  beforeAll(async () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    });
    jwtConfig = {
      activeKid: 'kid-int-1',
      privateKeyPem: privateKey,
      publicKeysByKid: { 'kid-int-1': publicKey },
      issuer: 'onmatch-api',
      audience: 'onmatch-admin'
    };

    const config = parseConfig({
      NODE_ENV: 'test',
      PORT: '4000',
      MONGODB_URI: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27099/onmatch_int_test?replicaSet=rs0',
      MONGODB_DB_NAME: 'onmatch_int_test',
      CORS_ALLOWED_ORIGINS: 'https://admin.example.com',
      TRUST_PROXY_CONFIG: 'false'
    });

    mongo = await connectMongo(config);
    await mongo.db.dropDatabase();
    await initializeDatabaseSchema(mongo.db);

    const csrfKey = randomBytes(32);
    authService = new AuthService(mongo.client, mongo.db, config, jwtConfig, 'csrf-1', { 'csrf-1': csrfKey });

    userId = new ObjectId();
    await mongo.db.collection(COLLECTIONS.ADMIN_USERS).insertOne({
      _id: userId,
      email: 'admin@onmatch.test',
      passwordHash: await hashPassword('AdminPass!2026'),
      accountStatus: 'active',
      role: 'admin'
    });
  });

  afterAll(async () => {
    if (mongo) {
      await mongo.db.dropDatabase().catch(() => undefined);
      await mongo.close();
    }
  });

  it('F12-TEST-74 & F12-TEST-77: Login -> Refresh (Approach B COMMITTED, zero ciphertext) -> Lost-Response T1 Replay triggers Reuse Detection 401 & revokes T2 -> Full Login recovers', async () => {
    const loginRes = await authService.login('admin@onmatch.test', 'AdminPass!2026', { clientIp: '127.0.0.1' });
    expect(verifyAccessToken(loginRes.accessToken, jwtConfig)?.sub).toBe(userId.toHexString());

    // Wrong CSRF on active T1 -> 403 WITHOUT revoking active session (DEC-12 §7.1 Step 7)
    await expect(authService.refresh(loginRes.refreshToken, 'wrong-csrf')).rejects.toMatchObject({ statusCode: 403 });

    // Valid Refresh T1 -> T2 (Approach B pipeline updates execute cleanly against MongoDB 8.2 + Driver 7.9.0)
    const refreshRes = await authService.refresh(loginRes.refreshToken, loginRes.csrfToken, { clientIp: '127.0.0.1' });
    expect(refreshRes.refreshToken).not.toBe(loginRes.refreshToken);

    // Verify refresh_operations is COMMITTED with native BSON Dates and ZERO encrypted recovery fields
    const opDoc = await mongo.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOne({
      parentTokenHash: sha256Hex(loginRes.refreshToken)
    });
    expect(opDoc?.state).toBe('COMMITTED');
    expect(opDoc?.createdAt).toBeInstanceOf(Date);
    expect(opDoc?.resolvedAt).toBeInstanceOf(Date);
    expect(opDoc?.cleanupAfter).toBeInstanceOf(Date);
    expect(opDoc?.encryptedRecoveryBlob).toBeUndefined();
    expect(opDoc?.wrappedDek).toBeUndefined();

    // F12-TEST-77: Simulate lost HTTP response -> browser replays T1 -> 401 Reuse Detection revokes T2
    await expect(authService.refresh(loginRes.refreshToken, loginRes.csrfToken)).rejects.toMatchObject({ statusCode: 401 });

    // Orphaned T2 must now be revoked and rejected 401
    await expect(authService.refresh(refreshRes.refreshToken, refreshRes.csrfToken)).rejects.toMatchObject({ statusCode: 401 });

    // Full Login creates a clean new session
    const reloginRes = await authService.login('admin@onmatch.test', 'AdminPass!2026');
    expect(verifyAccessToken(reloginRes.accessToken, jwtConfig)?.sub).toBe(userId.toHexString());
  });

  it('F12-TEST-56 & F12-TEST-78: Unexpired IN_PROGRESS returns 409 REFRESH_IN_PROGRESS; ABORTED_RESOLVED re-claim atomically refreshes cleanupAfter', async () => {
    const loginRes = await authService.login('admin@onmatch.test', 'AdminPass!2026');
    const t1Hash = sha256Hex(loginRes.refreshToken);
    const tokenDoc = await mongo.db.collection(COLLECTIONS.REFRESH_TOKENS).findOne({ tokenHash: t1Hash });
    expect(tokenDoc).toBeTruthy();

    // Insert an unexpired IN_PROGRESS doc owned by another worker
    const opId = new ObjectId();
    const oldCleanup = new Date(Date.now() + 60_000);
    await mongo.db.collection(COLLECTIONS.REFRESH_OPERATIONS).insertOne({
      _id: opId,
      parentTokenHash: t1Hash,
      sessionId: tokenDoc!.sessionId,
      tokenFamilyId: tokenDoc!.tokenFamilyId,
      userId,
      state: 'IN_PROGRESS',
      leaseOwnerId: 'other-worker',
      fencingGeneration: 1,
      operationVersion: 1,
      leaseExpiresAt: new Date(Date.now() + 30_000),
      successorTokenId: null,
      createdAt: new Date(),
      resolvedAt: null,
      cleanupAfter: oldCleanup
    });

    // Concurrent request hits 409 REFRESH_IN_PROGRESS without revoking session
    await expect(authService.refresh(loginRes.refreshToken, loginRes.csrfToken)).rejects.toMatchObject({
      statusCode: 409,
      code: 'REFRESH_IN_PROGRESS'
    } as Partial<AppError>);

    // Transition to ABORTED_RESOLVED and re-claim -> verify cleanupAfter refreshed > oldCleanup + 23h (FIND-B-01)
    await mongo.db.collection(COLLECTIONS.REFRESH_OPERATIONS).updateOne(
      { _id: opId },
      { $set: { state: 'ABORTED_RESOLVED', operationVersion: 2, resolvedAt: new Date() } }
    );

    const reclaimedRes = await authService.refresh(loginRes.refreshToken, loginRes.csrfToken);
    expect(reclaimedRes.accessToken).toBeTruthy();
    const afterOp = await mongo.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOne({ _id: opId });
    expect(afterOp?.state).toBe('COMMITTED');
    expect((afterOp?.cleanupAfter as Date).getTime()).toBeGreaterThan(oldCleanup.getTime() + 23 * 3_600_000);
  });

  it('DEC-13 v1.0: Account Deactivation atomically revokes active sessions/tokens while existing stateless JWT remains valid until exp+30s', async () => {
    const loginRes = await authService.login('admin@onmatch.test', 'AdminPass!2026');
    await authService.deactivateAccount(userId, { clientIp: '127.0.0.1' });

    // Existing stateless JWT still verifies per DEC-12 §3.1 #8 & DEC-13 Option A
    expect(verifyAccessToken(loginRes.accessToken, jwtConfig)?.sub).toBe(userId.toHexString());
    // Refresh immediately fails closed 401
    await expect(authService.refresh(loginRes.refreshToken, loginRes.csrfToken)).rejects.toMatchObject({ statusCode: 401 });
    // New Login fails closed 401
    await expect(authService.login('admin@onmatch.test', 'AdminPass!2026')).rejects.toMatchObject({ statusCode: 401 });
  });
});
