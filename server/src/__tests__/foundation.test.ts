import { describe, it, expect } from 'vitest';
import { parseConfig } from '../config/env.js';
import { validateOriginOrReferer } from '../middleware/security.js';
import { BoundedMemoryRateLimiter, isValidRefreshTokenFormat } from '../middleware/rateLimit.js';
import { sanitizeLogMeta } from '../utils/logger.js';

const BASE_ENV: Record<string, string> = {
  NODE_ENV: 'test',
  PORT: '4000',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/onmatch_test?replicaSet=rs0',
  MONGODB_DB_NAME: 'onmatch_test',
  CORS_ALLOWED_ORIGINS: 'https://admin.example.com',
  TRUST_PROXY_CONFIG: 'false'
};

describe('Phase J/K Startup Config Guardrails (Fail-Closed)', () => {
  it('accepts valid Phase C Option A defaults', () => {
    const cfg = parseConfig(BASE_ENV);
    expect(cfg.mongoTimeouts.serverSelectionTimeoutMS).toBe(5000);
    expect(cfg.mongoTimeouts.waitQueueTimeoutMS).toBe(2000);
    expect(cfg.mongoTimeouts.socketTimeoutMS).toBe(5000);
    expect(cfg.mongoTimeouts.maxAdaptiveRetries).toBe(1);
    expect(cfg.fencing.refreshLeaseDurationMS).toBe(45000);
    expect(cfg.fencing.recoveryLeaseMS).toBe(45000);
    expect(cfg.fencing.opCleanupTTLMS).toBe(86_400_000);
    expect(cfg.trustProxy).toBe(false);
  });

  it('rejects TRUST_PROXY_CONFIG=true (DEC-12 SEC-09)', () => {
    expect(() => parseConfig({ ...BASE_ENV, TRUST_PROXY_CONFIG: 'true' })).toThrow(/TRUST_PROXY_CONFIG=true/i);
  });

  it('rejects wildcard CORS_ALLOWED_ORIGINS=* (DEC-12 SEC-07)', () => {
    expect(() => parseConfig({ ...BASE_ENV, CORS_ALLOWED_ORIGINS: '*' })).toThrow(/wildcard/i);
  });

  it('rejects MAX_ADAPTIVE_RETRIES=0 (F12-R2-01)', () => {
    expect(() => parseConfig({ ...BASE_ENV, MAX_ADAPTIVE_RETRIES: '0' })).toThrow(/MAX_ADAPTIVE_RETRIES/i);
  });

  it('rejects OP_CLEANUP_TTL_MS < 24h (FIND-B-01)', () => {
    expect(() => parseConfig({ ...BASE_ENV, OP_CLEANUP_TTL_MS: '3600000' })).toThrow(/OP_CLEANUP_TTL_MS/i);
  });

  it('rejects COMMIT_WTIMEOUT_MS >= SOCKET_TIMEOUT_MS', () => {
    expect(() => parseConfig({ ...BASE_ENV, COMMIT_WTIMEOUT_MS: '5000', SOCKET_TIMEOUT_MS: '5000' })).toThrow(/COMMIT_WTIMEOUT_MS/i);
  });
});

describe('Phase K Security Middleware (DEC-12 v0.5)', () => {
  const allowlist = new Set(['https://admin.example.com']);

  it('enforces Origin / Referer allowlist per DEC-12 §7.1 Step 1', () => {
    expect(validateOriginOrReferer('https://admin.example.com', undefined, allowlist)).toBe(true);
    // Valid Referer MUST NEVER override invalid Origin
    expect(validateOriginOrReferer('https://evil.example.com', 'https://admin.example.com/login', allowlist)).toBe(false);
    // Referer fallback allowed ONLY when Origin absent
    expect(validateOriginOrReferer(undefined, 'https://admin.example.com/admin', allowlist)).toBe(true);
    // Both absent -> reject
    expect(validateOriginOrReferer(undefined, undefined, allowlist)).toBe(false);
  });

  it('enforces Pre-DB rate limit (429) and strict Fail-Closed (503) when store unavailable', () => {
    const limiter = new BoundedMemoryRateLimiter('test', 2, 60_000, 100);
    expect(limiter.consume('1.2.3.4', 1000)).toEqual({ allowed: true });
    expect(limiter.consume('1.2.3.4', 1001)).toEqual({ allowed: true });
    const blocked = limiter.consume('1.2.3.4', 1002);
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) expect(blocked.status).toBe(429);

    limiter.setHealthy(false);
    expect(limiter.consume('9.9.9.9', 1003)).toEqual({ allowed: false, status: 503 });
  });

  it('rejects malformed refresh cookies before cookie-hash allocation', () => {
    expect(isValidRefreshTokenFormat(undefined)).toBe(false);
    expect(isValidRefreshTokenFormat('short')).toBe(false);
    expect(isValidRefreshTokenFormat('invalid!@#$%^&*()_+=chars_12345678901234567890')).toBe(false);
    expect(isValidRefreshTokenFormat('a'.repeat(43))).toBe(true);
  });

  it('redacts sensitive fields in structured logs (NFR-022)', () => {
    const sanitized = sanitizeLogMeta({ userId: 'u1', password: 'secret', refreshToken: 'rt_123', nested: { cookie: 'abc' } });
    expect(sanitized).toEqual({ userId: 'u1', password: '[REDACTED]', refreshToken: '[REDACTED]', nested: { cookie: '[REDACTED]' } });
  });
});
