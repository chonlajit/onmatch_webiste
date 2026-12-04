import { randomUUID } from 'node:crypto';
import { ClientSession, Db, Long, MongoClient, MongoError, ObjectId, ReadPreference } from 'mongodb';
import { AppConfig } from '../config/env.js';
import { COLLECTIONS } from '../db/indexes.js';
import { AppError } from '../middleware/errors.js';
import { recordSecurityAuditEvent } from './audit.js';
import {
  constantTimeEqual,
  decryptCsrfToken,
  encryptCsrfToken,
  EncryptedPayload,
  generateOpaqueToken,
  sha256Hex,
  verifyPassword
} from './crypto.js';
import { JwtKeyConfig, signAccessToken } from './jwt.js';
import { logger } from '../utils/logger.js';

const SEVEN_DAYS_MS = 7 * 86_400_000;

export interface AuthContext {
  clientIp?: string | null;
  requestId?: string | null;
}

export interface AuthTokenResult {
  accessToken: string;
  csrfToken: string;
  refreshToken: string;
  absoluteExpiresAt: Date;
}

interface RefreshOpDoc {
  _id: ObjectId;
  parentTokenHash: string;
  sessionId: ObjectId;
  tokenFamilyId: string;
  userId: ObjectId;
  state: 'IN_PROGRESS' | 'INDETERMINATE_PENDING' | 'COMMITTED' | 'ABORTED_RESOLVED' | 'INVARIANT_VIOLATION_RESOLVED';
  leaseOwnerId: string;
  fencingGeneration: Long | number;
  operationVersion: Long | number;
  leaseExpiresAt: Date;
  successorTokenId: ObjectId | null;
  cleanupAfter: Date;
}

function isDuplicateKeyError(err: unknown): err is MongoError & { code: number; keyPattern?: Record<string, unknown> } {
  return err instanceof MongoError && err.code === 11000;
}

function remainingBudgetMs(deadlineNs: bigint): number {
  const diffNs = deadlineNs - process.hrtime.bigint();
  return Number(diffNs / 1_000_000n);
}

/**
 * Runs a Path A ACID transaction using Core Transaction API with shared max 2 application retries
 * (DEC-12 §7.2, F12-DEC-05) and monotonic hrtime deadline (F12-AC-03).
 */
async function runCoreAcidTransaction<T>(
  client: MongoClient,
  config: AppConfig,
  deadlineMs: number,
  fn: (session: ClientSession, remainingMs: number) => Promise<T>
): Promise<T> {
  const deadlineNs = process.hrtime.bigint() + BigInt(deadlineMs) * 1_000_000n;
  const maxAppRetries = 2; // Shared max 2 app retries = 3 total attempts (DEC-12 & F12-DEC-05)
  let appRetriesUsed = 0;

  const session = client.startSession();
  try {
    while (true) {
      const rem = remainingBudgetMs(deadlineNs);
      if (rem <= config.fencing.minOpFloorMS) {
        throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Operation deadline exceeded');
      }

      session.startTransaction({
        readConcern: { level: 'snapshot' },
        writeConcern: { w: 'majority', wtimeout: Math.min(rem, config.mongoTimeouts.commitWTimeoutMS) },
        readPreference: ReadPreference.primary,
        maxCommitTimeMS: Math.max(config.fencing.minOpFloorMS, rem)
      });

      let result: T;
      try {
        result = await fn(session, rem);
      } catch (bodyErr) {
        if (session.inTransaction()) {
          await session.abortTransaction().catch(() => undefined);
        }
        if (
          bodyErr instanceof MongoError &&
          bodyErr.hasErrorLabel('TransientTransactionError') &&
          appRetriesUsed < maxAppRetries &&
          remainingBudgetMs(deadlineNs) > config.fencing.minOpFloorMS
        ) {
          appRetriesUsed += 1;
          continue;
        }
        throw bodyErr;
      }

      // Commit-only retry loop (callback NEVER reruns on UnknownTransactionCommitResult — F12-TEST-08/33)
      while (true) {
        try {
          await session.commitTransaction();
          return result;
        } catch (commitErr) {
          if (
            commitErr instanceof MongoError &&
            commitErr.hasErrorLabel('UnknownTransactionCommitResult') &&
            appRetriesUsed < maxAppRetries &&
            remainingBudgetMs(deadlineNs) > config.fencing.minOpFloorMS
          ) {
            appRetriesUsed += 1;
            continue;
          }
          if (
            commitErr instanceof MongoError &&
            commitErr.hasErrorLabel('TransientTransactionError') &&
            appRetriesUsed < maxAppRetries &&
            remainingBudgetMs(deadlineNs) > config.fencing.minOpFloorMS
          ) {
            appRetriesUsed += 1;
            break; // Retry whole tx
          }
          throw commitErr;
        }
      }
    }
  } finally {
    await session.endSession();
  }
}

export class AuthService {
  private readonly workerId: string;

  constructor(
    private readonly client: MongoClient,
    private readonly db: Db,
    private readonly config: AppConfig,
    private readonly jwtConfig: JwtKeyConfig,
    private readonly csrfActiveKeyId: string,
    private readonly csrfKeyRing: Record<string, Buffer>,
    workerId = `worker-${randomUUID()}`
  ) {
    this.workerId = workerId;
  }

  /**
   * Path A Login ACID Transaction (DEC-12 §7.2 #1 IV-01 + F12-DEC-02/06 $$NOW 7d anchor).
   */
  public async login(email: string, password: string, ctx: AuthContext = {}): Promise<AuthTokenResult> {
    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await this.db.collection(COLLECTIONS.ADMIN_USERS).findOne(
      { email: normalizedEmail },
      { readPreference: ReadPreference.primary }
    );

    if (!userDoc || typeof userDoc.passwordHash !== 'string' || !(await verifyPassword(password, userDoc.passwordHash))) {
      await recordSecurityAuditEvent(this.db, this.config.retention.auditLogRetentionDays, {
        eventType: 'LOGIN_FAILED',
        outcome: 'INVALID_CREDENTIALS',
        clientIp: ctx.clientIp,
        requestId: ctx.requestId
      });
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    const userId = userDoc._id as ObjectId;
    const rawRefreshToken = generateOpaqueToken(32);
    const tokenHash = sha256Hex(rawRefreshToken);
    const rawCsrfToken = generateOpaqueToken(32);
    const csrfEncrypted = encryptCsrfToken(rawCsrfToken, this.csrfActiveKeyId, this.csrfKeyRing);
    const sessionId = new ObjectId();
    const tokenId = new ObjectId();
    const tokenFamilyId = randomUUID();

    const { absoluteExpiresAt } = await runCoreAcidTransaction(
      this.client,
      this.config,
      15_000,
      async (session) => {
        // IV-01 conditional write on admin_users._id to serialize against DEC-13 deactivation
        const updatedUser = await this.db.collection(COLLECTIONS.ADMIN_USERS).findOneAndUpdate(
          { _id: userId, accountStatus: 'active' },
          [{ $set: { lastLoginAt: '$$NOW', updatedAt: '$$NOW' } }],
          { session, returnDocument: 'after' }
        );
        if (!updatedUser) {
          throw new AppError(401, 'UNAUTHORIZED', 'Account is not active');
        }

        // Atomic pipeline upsert using Primary $$NOW for immutable 7d absoluteExpiresAt & +24h cleanupAfter (DEC-09)
        const createdSession = await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).findOneAndUpdate(
          { _id: sessionId },
          [
            {
              $set: {
                userId,
                tokenFamilyId,
                csrfTokenEncrypted: csrfEncrypted,
                loginAt: '$$NOW',
                absoluteExpiresAt: { $dateAdd: { startDate: '$$NOW', unit: 'millisecond', amount: SEVEN_DAYS_MS } },
                revokedAt: null,
                sessionStatus: 'active',
                cleanupAfter: {
                  $dateAdd: {
                    startDate: '$$NOW',
                    unit: 'millisecond',
                    amount: SEVEN_DAYS_MS + this.config.retention.postExpiryRetentionMS
                  }
                },
                createdAt: '$$NOW',
                updatedAt: '$$NOW'
              }
            }
          ],
          { session, upsert: true, returnDocument: 'after' }
        );

        if (!createdSession || !(createdSession.absoluteExpiresAt instanceof Date) || !(createdSession.cleanupAfter instanceof Date)) {
          throw new AppError(500, 'INTERNAL_SERVER_ERROR', 'Failed to initialize refresh session');
        }

        await this.db.collection(COLLECTIONS.REFRESH_TOKENS).updateOne(
          { _id: tokenId },
          [
            {
              $set: {
                sessionId,
                tokenFamilyId,
                tokenHash,
                issuedAt: '$$NOW',
                usedAt: null,
                revokedAt: null,
                tokenStatus: 'active',
                replacedByTokenId: null,
                cleanupAfter: createdSession.cleanupAfter
              }
            }
          ],
          { session, upsert: true }
        );

        return { absoluteExpiresAt: createdSession.absoluteExpiresAt };
      }
    );

    // Strictly post-commit RS256 Access JWT minting (F12-AC-07)
    const accessToken = signAccessToken(userId.toHexString(), this.jwtConfig);
    await recordSecurityAuditEvent(this.db, this.config.retention.auditLogRetentionDays, {
      eventType: 'LOGIN_SUCCESS',
      outcome: 'SUCCESS',
      userId,
      sessionId,
      tokenFamilyId,
      clientIp: ctx.clientIp,
      requestId: ctx.requestId
    });

    return { accessToken, csrfToken: rawCsrfToken, refreshToken: rawRefreshToken, absoluteExpiresAt };
  }

  /**
   * Canonical Refresh Pipeline with Approved Approach B — Durable Refresh Fencing Only (F-12 v0.2 §14.2).
   */
  public async refresh(
    rawRefreshToken: string,
    presentedCsrfToken: string | undefined,
    ctx: AuthContext = {}
  ): Promise<AuthTokenResult> {
    const parentTokenHash = sha256Hex(rawRefreshToken);

    // DEC-12 §7.1 Step 3: Token & Session lookup on Primary
    const tokenDoc = await this.db.collection(COLLECTIONS.REFRESH_TOKENS).findOne(
      { tokenHash: parentTokenHash },
      { readPreference: ReadPreference.primary }
    );
    if (!tokenDoc) {
      await recordSecurityAuditEvent(this.db, this.config.retention.auditLogRetentionDays, {
        eventType: 'REFRESH_UNKNOWN_TOKEN',
        outcome: 'REJECTED',
        clientIp: ctx.clientIp,
        requestId: ctx.requestId
      });
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    const sessionId = tokenDoc.sessionId as ObjectId;
    const tokenFamilyId = String(tokenDoc.tokenFamilyId);

    // DEC-12 §7.1 Step 5: Used-token (Replay) detection runs BEFORE Step 7b Pre-Claim!
    if (tokenDoc.tokenStatus === 'used') {
      await this.revokeFamilyAtomic(sessionId, tokenFamilyId, presentedCsrfToken ? 'REFRESH_TOKEN_REUSE_DETECTED' : 'REFRESH_TOKEN_REUSE_SUSPECTED_NO_CSRF', ctx);
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    const sessionDoc = await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).findOne(
      { _id: sessionId },
      { readPreference: ReadPreference.primary }
    );

    // DEC-12 §7.1 Step 4: Expired or Revoked
    if (
      !sessionDoc ||
      tokenDoc.tokenStatus !== 'active' ||
      sessionDoc.sessionStatus !== 'active' ||
      !(sessionDoc.absoluteExpiresAt instanceof Date)
    ) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    const userId = sessionDoc.userId as ObjectId;

    // DEC-12 §7.1 Step 7: Constant-time CSRF check on active session ONLY (403, never revokes active session!)
    let expectedCsrf: string;
    try {
      expectedCsrf = decryptCsrfToken(sessionDoc.csrfTokenEncrypted as EncryptedPayload, this.csrfKeyRing);
    } catch {
      await this.revokeFamilyAtomic(sessionId, tokenFamilyId, 'CSRF_KEY_DECRYPT_FAILED', ctx);
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!presentedCsrfToken || !constantTimeEqual(presentedCsrfToken, expectedCsrf)) {
      await recordSecurityAuditEvent(this.db, this.config.retention.auditLogRetentionDays, {
        eventType: 'REFRESH_CSRF_REJECTED',
        outcome: 'FORBIDDEN',
        userId,
        sessionId,
        tokenFamilyId,
        clientIp: ctx.clientIp,
        requestId: ctx.requestId
      });
      throw new AppError(403, 'FORBIDDEN', 'Invalid CSRF token');
    }

    // Step 7b (Approach B): Durable Pre-Claim on refresh_operations (using $$NOW pipeline upsert)
    const claimedOp = await this.claimOrFenceRefreshOperation(parentTokenHash, sessionId, tokenFamilyId, userId, ctx);

    // Step 8 (Approach B): Snapshot ACID Refresh Rotation Transaction
    const newRefreshToken = generateOpaqueToken(32);
    const newTokenHash = sha256Hex(newRefreshToken);
    const newTokenId = new ObjectId();

    try {
      const { absoluteExpiresAt } = await runCoreAcidTransaction(
        this.client,
        this.config,
        this.config.fencing.overallRefreshDeadlineMS,
        async (session) => {
          // 1. Verify active admin user
          const activeUser = await this.db.collection(COLLECTIONS.ADMIN_USERS).findOne(
            { _id: userId, accountStatus: 'active' },
            { session }
          );
          if (!activeUser) {
            throw new AppError(401, 'UNAUTHORIZED', 'Account inactive');
          }

          // 2. Conditional write on refresh_sessions._id (inline $$NOW 7d check + shared conflict anchor)
          const activeSession = await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).findOneAndUpdate(
            {
              _id: sessionId,
              sessionStatus: 'active',
              $expr: { $gt: ['$absoluteExpiresAt', '$$NOW'] }
            },
            [{ $set: { updatedAt: '$$NOW' } }],
            { session, returnDocument: 'after' }
          );
          if (!activeSession || !(activeSession.absoluteExpiresAt instanceof Date)) {
            throw new AppError(401, 'UNAUTHORIZED', 'Session expired or revoked');
          }

          // 3. Conditional single-use transition T1: active -> used
          const consumedT1 = await this.db.collection(COLLECTIONS.REFRESH_TOKENS).findOneAndUpdate(
            { _id: tokenDoc._id, tokenHash: parentTokenHash, tokenStatus: 'active' },
            [{ $set: { tokenStatus: 'used', usedAt: '$$NOW', replacedByTokenId: newTokenId } }],
            { session, returnDocument: 'after' }
          );
          if (!consumedT1) {
            throw new AppError(401, 'UNAUTHORIZED', 'Refresh token already consumed');
          }

          // 4. Insert successor T2 inheriting parent cleanupAfter
          await this.db.collection(COLLECTIONS.REFRESH_TOKENS).updateOne(
            { _id: newTokenId },
            [
              {
                $set: {
                  sessionId,
                  tokenFamilyId,
                  tokenHash: newTokenHash,
                  issuedAt: '$$NOW',
                  usedAt: null,
                  revokedAt: null,
                  tokenStatus: 'active',
                  replacedByTokenId: null,
                  cleanupAfter: activeSession.cleanupAfter
                }
              }
            ],
            { session, upsert: true }
          );

          // 5. IR-01 conditional transition refresh_operations: IN_PROGRESS -> COMMITTED (zero recovery blob!)
          const committedOp = await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOneAndUpdate(
            {
              _id: claimedOp._id,
              leaseOwnerId: this.workerId,
              fencingGeneration: claimedOp.fencingGeneration,
              operationVersion: claimedOp.operationVersion,
              state: 'IN_PROGRESS'
            },
            [
              {
                $set: {
                  state: 'COMMITTED',
                  successorTokenId: newTokenId,
                  resolvedAt: '$$NOW',
                  operationVersion: { $add: ['$operationVersion', 1] }
                }
              }
            ],
            { session, returnDocument: 'after' }
          );
          if (!committedOp) {
            // Stale worker proof (IR-01): 0-match MUST abort transaction immediately!
            throw new AppError(409, 'REFRESH_IN_PROGRESS', 'Refresh lease ownership lost');
          }

          return { absoluteExpiresAt: activeSession.absoluteExpiresAt };
        }
      );

      // Strictly post-commit RS256 Access JWT minting
      const accessToken = signAccessToken(userId.toHexString(), this.jwtConfig);
      return {
        accessToken,
        csrfToken: expectedCsrf,
        refreshToken: newRefreshToken,
        absoluteExpiresAt
      };
    } catch (err) {
      // Confirmed pre-commit abort: best-effort release IN_PROGRESS -> ABORTED_RESOLVED
      if (!(err instanceof MongoError && err.hasErrorLabel('UnknownTransactionCommitResult'))) {
        await this.db
          .collection(COLLECTIONS.REFRESH_OPERATIONS)
          .updateOne(
            {
              _id: claimedOp._id,
              leaseOwnerId: this.workerId,
              fencingGeneration: claimedOp.fencingGeneration,
              operationVersion: claimedOp.operationVersion,
              state: 'IN_PROGRESS'
            },
            [
              {
                $set: {
                  state: 'ABORTED_RESOLVED',
                  resolvedAt: '$$NOW',
                  operationVersion: { $add: ['$operationVersion', 1] }
                }
              }
            ],
            { writeConcern: { w: 'majority' } }
          )
          .catch(() => undefined);
      }
      throw err;
    }
  }

  /**
   * Step 7b Pre-Claim, E11000 routing (IR-05), Re-Claim (FIND-B-01), and Expired-Lease Takeover + Fencing (C2).
   */
  private async claimOrFenceRefreshOperation(
    parentTokenHash: string,
    sessionId: ObjectId,
    tokenFamilyId: string,
    userId: ObjectId,
    ctx: AuthContext
  ): Promise<RefreshOpDoc> {
    const newOpId = new ObjectId();

    try {
      const created = await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOneAndUpdate(
        { _id: newOpId },
        [
          {
            $set: {
              parentTokenHash,
              sessionId,
              tokenFamilyId,
              userId,
              state: 'IN_PROGRESS',
              leaseOwnerId: this.workerId,
              fencingGeneration: Long.fromNumber(1),
              operationVersion: Long.fromNumber(1),
              leaseExpiresAt: {
                $dateAdd: { startDate: '$$NOW', unit: 'millisecond', amount: this.config.fencing.refreshLeaseDurationMS }
              },
              successorTokenId: null,
              createdAt: '$$NOW',
              resolvedAt: null,
              cleanupAfter: {
                $dateAdd: { startDate: '$$NOW', unit: 'millisecond', amount: this.config.fencing.opCleanupTTLMS }
              }
            }
          }
        ],
        { upsert: true, returnDocument: 'after', writeConcern: { w: 'majority' } }
      );
      if (!created) {
        throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Pre-claim verification failed');
      }
      return created as unknown as RefreshOpDoc;
    } catch (err) {
      if (!isDuplicateKeyError(err)) {
        // IR-06: Lost pre-claim ack verification via primary+majority read
        const verified = await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOne(
          {
            parentTokenHash,
            leaseOwnerId: this.workerId,
            state: 'IN_PROGRESS',
            $expr: { $gt: ['$leaseExpiresAt', '$$NOW'] }
          },
          { readPreference: ReadPreference.primary, readConcern: { level: 'majority' } }
        ).catch(() => null);

        if (verified) {
          return verified as unknown as RefreshOpDoc;
        }
        throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Refresh coordination temporarily unavailable');
      }

      // IR-05: Index-specific E11000 classification
      const keyPattern = err.keyPattern ?? {};
      if ('sessionId' in keyPattern && !('parentTokenHash' in keyPattern)) {
        // ux_refresh_op_active_session collision
        throw new AppError(409, 'REFRESH_IN_PROGRESS', 'Refresh already in progress for session');
      }

      // ux_refresh_op_parent collision -> inspect existing doc on Primary with majority readConcern
      const existing = (await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOne(
        { parentTokenHash },
        { readPreference: ReadPreference.primary, readConcern: { level: 'majority' } }
      )) as RefreshOpDoc | null;

      if (!existing) {
        throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Refresh state transition in progress');
      }

      if (existing.state === 'COMMITTED' || existing.state === 'INVARIANT_VIOLATION_RESOLVED') {
        await this.revokeFamilyAtomic(sessionId, tokenFamilyId, 'REFRESH_TOKEN_REUSE_DETECTED', ctx);
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
      }

      if (existing.state === 'ABORTED_RESOLVED') {
        // FIND-B-01: In-place re-claim MUST atomically refresh cleanupAfter = $$NOW + opCleanupTTLMS!
        const reclaimed = await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOneAndUpdate(
          {
            parentTokenHash,
            state: 'ABORTED_RESOLVED',
            operationVersion: existing.operationVersion
          },
          [
            {
              $set: {
                state: 'IN_PROGRESS',
                leaseOwnerId: this.workerId,
                leaseExpiresAt: {
                  $dateAdd: { startDate: '$$NOW', unit: 'millisecond', amount: this.config.fencing.refreshLeaseDurationMS }
                },
                cleanupAfter: {
                  $dateAdd: { startDate: '$$NOW', unit: 'millisecond', amount: this.config.fencing.opCleanupTTLMS }
                },
                resolvedAt: null,
                fencingGeneration: { $add: ['$fencingGeneration', 1] },
                operationVersion: { $add: ['$operationVersion', 1] }
              }
            }
          ],
          { returnDocument: 'after', writeConcern: { w: 'majority' } }
        );
        if (reclaimed) {
          return reclaimed as unknown as RefreshOpDoc;
        }
        throw new AppError(409, 'REFRESH_IN_PROGRESS', 'Refresh operation re-claimed concurrently');
      }

      // IN_PROGRESS or INDETERMINATE_PENDING: attempt expired-lease takeover ONLY if leaseExpiresAt <= $$NOW
      const takenOver = await this.attemptExpiredLeaseTakeover(existing._id);
      if (!takenOver) {
        // Unexpired active lease -> approved 409 CONFLICT (REFRESH_IN_PROGRESS), zero family revocation!
        throw new AppError(409, 'REFRESH_IN_PROGRESS', 'Refresh already in progress');
      }

      // Run Symmetric Termination Fencing (C2: INDETERMINATE_PENDING -> ABORTED_RESOLVED or INVARIANT_VIOLATION_RESOLVED)
      const fenced = await this.runSymmetricTerminationFencing(takenOver, parentTokenHash, sessionId, tokenFamilyId, ctx);
      if (fenced === 'ABORTED_RESOLVED') {
        // Now re-claim cleanly in-place
        return this.claimOrFenceRefreshOperation(parentTokenHash, sessionId, tokenFamilyId, userId, ctx);
      }
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
  }

  private async attemptExpiredLeaseTakeover(opId: ObjectId): Promise<RefreshOpDoc | null> {
    for (let attempt = 0; attempt <= this.config.fencing.maxTakeoverRetries; attempt++) {
      const current = (await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOne(
        { _id: opId },
        { readPreference: ReadPreference.primary, readConcern: { level: 'majority' } }
      )) as RefreshOpDoc | null;

      if (!current || (current.state !== 'IN_PROGRESS' && current.state !== 'INDETERMINATE_PENDING')) {
        return null;
      }

      const updated = await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOneAndUpdate(
        {
          _id: opId,
          state: { $in: ['IN_PROGRESS', 'INDETERMINATE_PENDING'] },
          operationVersion: current.operationVersion,
          $expr: { $lte: ['$leaseExpiresAt', '$$NOW'] }
        },
        [
          {
            $set: {
              state: 'INDETERMINATE_PENDING',
              leaseOwnerId: this.workerId,
              leaseExpiresAt: {
                $dateAdd: { startDate: '$$NOW', unit: 'millisecond', amount: this.config.fencing.recoveryLeaseMS }
              },
              fencingGeneration: { $add: ['$fencingGeneration', 1] },
              operationVersion: { $add: ['$operationVersion', 1] }
            }
          }
        ],
        { returnDocument: 'after', writeConcern: { w: 'majority' } }
      );

      if (updated) {
        return updated as unknown as RefreshOpDoc;
      }
    }
    return null;
  }

  private async runSymmetricTerminationFencing(
    takenOver: RefreshOpDoc,
    parentTokenHash: string,
    sessionId: ObjectId,
    tokenFamilyId: string,
    ctx: AuthContext
  ): Promise<'ABORTED_RESOLVED' | 'INVARIANT_VIOLATION_RESOLVED'> {
    return runCoreAcidTransaction(
      this.client,
      this.config,
      this.config.fencing.fencingDeadlineMS,
      async (session) => {
        // Shared conflict anchor write on refresh_sessions._id
        await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).updateOne(
          { _id: sessionId },
          [{ $set: { updatedAt: '$$NOW', lastRefreshFenceAt: '$$NOW' } }],
          { session }
        );

        const t1 = await this.db.collection(COLLECTIONS.REFRESH_TOKENS).findOne(
          { tokenHash: parentTokenHash },
          { session }
        );

        const isInvariantViolated = !t1 || t1.tokenStatus !== 'active' || t1.replacedByTokenId !== null;
        if (isInvariantViolated) {
          logger.error('REFRESH_FENCING_INVARIANT_VIOLATION', { sessionId: sessionId.toHexString(), tokenFamilyId });
          await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).updateOne(
            { _id: sessionId },
            [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }],
            { session }
          );
          await this.db.collection(COLLECTIONS.REFRESH_TOKENS).updateMany(
            { tokenFamilyId, tokenStatus: 'active' },
            [{ $set: { tokenStatus: 'revoked', revokedAt: '$$NOW' } }],
            { session }
          );
          const fenced = await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOneAndUpdate(
            {
              _id: takenOver._id,
              leaseOwnerId: this.workerId,
              fencingGeneration: takenOver.fencingGeneration,
              operationVersion: takenOver.operationVersion,
              state: 'INDETERMINATE_PENDING'
            },
            [
              {
                $set: {
                  state: 'INVARIANT_VIOLATION_RESOLVED',
                  resolvedAt: '$$NOW',
                  operationVersion: { $add: ['$operationVersion', 1] }
                }
              }
            ],
            { session, returnDocument: 'after' }
          );
          if (!fenced) {
            throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Fencing ownership lost');
          }
          await recordSecurityAuditEvent(
            this.db,
            this.config.retention.auditLogRetentionDays,
            {
              eventType: 'REFRESH_FENCING_INVARIANT_VIOLATION',
              outcome: 'FAMILY_REVOKED',
              sessionId,
              tokenFamilyId,
              clientIp: ctx.clientIp,
              requestId: ctx.requestId
            },
            session
          );
          return 'INVARIANT_VIOLATION_RESOLVED';
        }

        const resolved = await this.db.collection(COLLECTIONS.REFRESH_OPERATIONS).findOneAndUpdate(
          {
            _id: takenOver._id,
            leaseOwnerId: this.workerId,
            fencingGeneration: takenOver.fencingGeneration,
            operationVersion: takenOver.operationVersion,
            state: 'INDETERMINATE_PENDING'
          },
          [
            {
              $set: {
                state: 'ABORTED_RESOLVED',
                resolvedAt: '$$NOW',
                operationVersion: { $add: ['$operationVersion', 1] }
              }
            }
          ],
          { session, returnDocument: 'after' }
        );
        if (!resolved) {
          throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Fencing ownership lost');
        }
        return 'ABORTED_RESOLVED';
      }
    );
  }

  private async revokeFamilyAtomic(
    sessionId: ObjectId,
    tokenFamilyId: string,
    eventType: string,
    ctx: AuthContext
  ): Promise<void> {
    await runCoreAcidTransaction(this.client, this.config, 10_000, async (session) => {
      await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).updateOne(
        { _id: sessionId },
        [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }],
        { session }
      );
      await this.db.collection(COLLECTIONS.REFRESH_TOKENS).updateMany(
        { tokenFamilyId, tokenStatus: 'active' },
        [{ $set: { tokenStatus: 'revoked', revokedAt: '$$NOW' } }],
        { session }
      );
      await recordSecurityAuditEvent(
        this.db,
        this.config.retention.auditLogRetentionDays,
        {
          eventType,
          outcome: 'FAMILY_REVOKED',
          sessionId,
          tokenFamilyId,
          clientIp: ctx.clientIp,
          requestId: ctx.requestId
        },
        session
      );
    });
  }

  /**
   * Idempotent Logout Path A ACID Transaction (DEC-12 §7.2 #3).
   */
  public async logout(rawRefreshToken: string | undefined, ctx: AuthContext = {}): Promise<void> {
    if (!rawRefreshToken) return;
    const tokenHash = sha256Hex(rawRefreshToken);
    const tokenDoc = await this.db.collection(COLLECTIONS.REFRESH_TOKENS).findOne(
      { tokenHash },
      { readPreference: ReadPreference.primary }
    );
    if (!tokenDoc) return;

    const sessionId = tokenDoc.sessionId as ObjectId;
    const tokenFamilyId = String(tokenDoc.tokenFamilyId);

    await runCoreAcidTransaction(this.client, this.config, 10_000, async (session) => {
      const updated = await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).findOneAndUpdate(
        { _id: sessionId, sessionStatus: 'active' },
        [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }],
        { session, returnDocument: 'after' }
      );
      await this.db.collection(COLLECTIONS.REFRESH_TOKENS).updateMany(
        { tokenFamilyId, tokenStatus: 'active' },
        [{ $set: { tokenStatus: 'revoked', revokedAt: '$$NOW' } }],
        { session }
      );
      if (updated) {
        await recordSecurityAuditEvent(
          this.db,
          this.config.retention.auditLogRetentionDays,
          {
            eventType: 'LOGOUT_REVOKED',
            outcome: 'REVOKED',
            userId: updated.userId as ObjectId,
            sessionId,
            tokenFamilyId,
            clientIp: ctx.clientIp,
            requestId: ctx.requestId
          },
          session
        );
      }
    });
  }

  /**
   * DEC-13 v1.0 Account Deactivation Path A ACID Transaction.
   */
  public async deactivateAccount(userId: ObjectId, ctx: AuthContext = {}): Promise<void> {
    await runCoreAcidTransaction(this.client, this.config, 10_000, async (session) => {
      await this.db.collection(COLLECTIONS.ADMIN_USERS).updateOne(
        { _id: userId },
        [{ $set: { accountStatus: 'deactivated', deactivatedAt: '$$NOW', updatedAt: '$$NOW' } }],
        { session }
      );

      const activeSessions = await this.db
        .collection(COLLECTIONS.REFRESH_SESSIONS)
        .find({ userId, sessionStatus: 'active' }, { session, projection: { _id: 1, tokenFamilyId: 1 } })
        .toArray();

      if (activeSessions.length > 0) {
        const sessionIds = activeSessions.map((s) => s._id as ObjectId);
        const familyIds = activeSessions.map((s) => String(s.tokenFamilyId));

        await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).updateMany(
          { _id: { $in: sessionIds }, sessionStatus: 'active' },
          [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }],
          { session }
        );
        await this.db.collection(COLLECTIONS.REFRESH_TOKENS).updateMany(
          { tokenFamilyId: { $in: familyIds }, tokenStatus: 'active' },
          [{ $set: { tokenStatus: 'revoked', revokedAt: '$$NOW' } }],
          { session }
        );
      }

      await recordSecurityAuditEvent(
        this.db,
        this.config.retention.auditLogRetentionDays,
        {
          eventType: 'ACCOUNT_DEACTIVATED',
          outcome: 'REVOKED_ALL_SESSIONS',
          userId,
          clientIp: ctx.clientIp,
          requestId: ctx.requestId
        },
        session
      );
    });
  }

  /**
   * GET /api/v1/auth/csrf (DEC-12 SEC-06) — decrypts active session CSRF token in Backend memory.
   */
  public async getCsrfToken(rawRefreshToken: string): Promise<string> {
    const tokenHash = sha256Hex(rawRefreshToken);
    const tokenDoc = await this.db.collection(COLLECTIONS.REFRESH_TOKENS).findOne(
      { tokenHash, tokenStatus: 'active' },
      { readPreference: ReadPreference.primary }
    );
    if (!tokenDoc) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    const sessionDoc = await this.db.collection(COLLECTIONS.REFRESH_SESSIONS).findOne(
      {
        _id: tokenDoc.sessionId,
        sessionStatus: 'active',
        $expr: { $gt: ['$absoluteExpiresAt', '$$NOW'] }
      },
      { readPreference: ReadPreference.primary }
    );
    if (!sessionDoc) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    try {
      return decryptCsrfToken(sessionDoc.csrfTokenEncrypted as EncryptedPayload, this.csrfKeyRing);
    } catch {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
  }
}
