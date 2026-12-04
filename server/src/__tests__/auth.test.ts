import { createSign, generateKeyPairSync, randomBytes } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { JwtKeyConfig, signAccessToken, verifyAccessToken } from '../auth/jwt.js';
import { decryptCsrfToken, encryptCsrfToken, hashPassword, verifyPassword } from '../auth/crypto.js';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

const jwtConfig: JwtKeyConfig = {
  activeKid: 'kid-2026-01',
  privateKeyPem: privateKey,
  publicKeysByKid: { 'kid-2026-01': publicKey },
  issuer: 'onmatch-api',
  audience: 'onmatch-admin'
};

function signCustomClaims(claims: Record<string, unknown>, alg = 'RS256', kid = 'kid-2026-01'): string {
  const h = Buffer.from(JSON.stringify({ alg, typ: 'JWT', kid })).toString('base64url');
  const p = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const s = createSign('RSA-SHA256').update(`${h}.${p}`).sign(privateKey).toString('base64url');
  return `${h}.${p}.${s}`;
}

describe('F12-TEST-05A through F12-TEST-05G: Exact RS256 JWT Clock-Skew Boundaries (DEC-12 SEC-01/03/10)', () => {
  const T = 1_800_000_000;

  it('F12-TEST-05A: accepts future iat just-before boundary (iat = T + 29s)', () => {
    const token = signAccessToken('admin-1', jwtConfig, T + 29);
    expect(verifyAccessToken(token, jwtConfig, T)?.sub).toBe('admin-1');
  });

  it('F12-TEST-05B: accepts future iat exact boundary inclusive (iat = T + 30s)', () => {
    const token = signAccessToken('admin-1', jwtConfig, T + 30);
    expect(verifyAccessToken(token, jwtConfig, T)?.sub).toBe('admin-1');
  });

  it('F12-TEST-05C: rejects future iat just-after boundary (iat = T + 31s)', () => {
    const token = signAccessToken('admin-1', jwtConfig, T + 31);
    expect(verifyAccessToken(token, jwtConfig, T)).toBeNull();
  });

  it('F12-TEST-05D: accepts expiration just-before boundary (exp = T - 29s)', () => {
    const token = signAccessToken('admin-1', jwtConfig, T - 929);
    expect(verifyAccessToken(token, jwtConfig, T)?.sub).toBe('admin-1');
  });

  it('F12-TEST-05E: accepts expiration exact boundary inclusive (exp = T - 30s)', () => {
    const token = signAccessToken('admin-1', jwtConfig, T - 930);
    expect(verifyAccessToken(token, jwtConfig, T)?.sub).toBe('admin-1');
  });

  it('F12-TEST-05F: rejects expiration just-after boundary (exp = T - 31s)', () => {
    const token = signAccessToken('admin-1', jwtConfig, T - 931);
    expect(verifyAccessToken(token, jwtConfig, T)).toBeNull();
  });

  it('F12-TEST-05G: rejects exp - iat !== 900s (901s and 899s)', () => {
    const base = { sub: 'admin-1', iss: 'onmatch-api', aud: 'onmatch-admin', jti: 'j1', token_use: 'access', role: 'admin' };
    expect(verifyAccessToken(signCustomClaims({ ...base, iat: T, exp: T + 901 }), jwtConfig, T)).toBeNull();
    expect(verifyAccessToken(signCustomClaims({ ...base, iat: T, exp: T + 899 }), jwtConfig, T)).toBeNull();
  });

  it('rejects alg:none and unknown kid (DEC-12 SEC-01)', () => {
    const base = { sub: 'admin-1', iss: 'onmatch-api', aud: 'onmatch-admin', iat: T, exp: T + 900, jti: 'j1', token_use: 'access', role: 'admin' };
    expect(verifyAccessToken(signCustomClaims(base, 'none', 'kid-2026-01'), jwtConfig, T)).toBeNull();
    expect(verifyAccessToken(signCustomClaims(base, 'RS256', 'unknown-kid'), jwtConfig, T)).toBeNull();
  });
});

describe('Password scrypt & AES-256-GCM CSRF Encryption (DEC-12 SEC-02/SEC-04)', () => {
  it('hashes and verifies password with scrypt', async () => {
    const hash = await hashPassword('StrongAdminPass!2026');
    expect(await verifyPassword('StrongAdminPass!2026', hash)).toBe(true);
    expect(await verifyPassword('WrongPass', hash)).toBe(false);
  });

  it('encrypts/decrypts CSRF token with keyId ring and fails closed on missing keyId', () => {
    const k1 = randomBytes(32);
    const k2 = randomBytes(32);
    const enc = encryptCsrfToken('csrf-secret-value', 'csrf-k1', { 'csrf-k1': k1, 'csrf-k2': k2 });
    expect(enc.keyId).toBe('csrf-k1');
    expect(decryptCsrfToken(enc, { 'csrf-k1': k1, 'csrf-k2': k2 })).toBe('csrf-secret-value');
    expect(() => decryptCsrfToken(enc, { 'csrf-k2': k2 })).toThrow(/CSRF_KEY_UNAVAILABLE/);
  });
});
