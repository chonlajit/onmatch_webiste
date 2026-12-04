import { z } from 'zod';

const MIN_OP_CLEANUP_TTL_MS = 86_400_000; // 24 hours (FIND-B-01)

const positiveInt = z.coerce.number().int().positive();

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  MONGODB_DB_NAME: z.string().min(1, 'MONGODB_DB_NAME is required'),

  CORS_ALLOWED_ORIGINS: z.string().min(1, 'CORS_ALLOWED_ORIGINS is required'),
  TRUST_PROXY_CONFIG: z.string().default('false'),

  // MongoDB Driver 7.9.0 Per-Stage Timeouts (Phase C F-13 Option A — non-zero fail-closed)
  SERVER_SELECTION_TIMEOUT_MS: positiveInt.default(5000),
  CONNECT_TIMEOUT_MS: positiveInt.default(5000),
  WAIT_QUEUE_TIMEOUT_MS: positiveInt.default(2000),
  SOCKET_TIMEOUT_MS: positiveInt.default(5000),
  COMMIT_WTIMEOUT_MS: positiveInt.default(4000),
  MAX_ADAPTIVE_RETRIES: z.coerce.number().int().min(1, 'MAX_ADAPTIVE_RETRIES=0 is prohibited (F12-R2-01)').max(2).default(1),

  // Cooperative Deadlines & Approach B Leases (Phase C F-13 Option A)
  OVERALL_REFRESH_DEADLINE_MS: positiveInt.default(10000),
  FENCING_DEADLINE_MS: positiveInt.default(8000),
  MIN_OP_FLOOR_MS: positiveInt.default(500),
  REFRESH_LEASE_DURATION_MS: positiveInt.default(45000),
  RECOVERY_LEASE_MS: positiveInt.default(45000),

  // Retry Caps & TTL Cleanup (Phase B & FIND-B-01)
  MAX_TAKEOVER_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
  MAX_REFRESH_FENCING_RETRIES: z.coerce.number().int().min(0).max(5).default(2),
  OP_CLEANUP_TTL_MS: z.coerce.number().int().default(MIN_OP_CLEANUP_TTL_MS),

  // Pre-DB Rate Limits (Phase D INF-12: Release 1 Single-Instance Bounded In-Memory)
  RATE_LIMIT_REFRESH_IP_MAX: positiveInt.default(30),
  RATE_LIMIT_REFRESH_IP_WINDOW_MS: positiveInt.default(60000),
  RATE_LIMIT_REFRESH_COOKIE_MAX: positiveInt.default(10),
  RATE_LIMIT_REFRESH_COOKIE_WINDOW_MS: positiveInt.default(60000),
  RATE_LIMIT_MAX_KEYS: positiveInt.default(10000),

  // Audit Log & Post-Expiry Retention (DEC-09 v1.0)
  POST_EXPIRY_RETENTION_MS: positiveInt.default(86400000),
  AUDIT_LOG_RETENTION_DAYS: positiveInt.default(90),

  // JWT RS256 Key Ring & CSRF AES-256-GCM Key Ring (DEC-12 SEC-01, SEC-02)
  JWT_ISSUER: z.string().min(1).default('onmatch-api'),
  JWT_AUDIENCE: z.string().min(1).default('onmatch-admin'),
  JWT_ACTIVE_KID: z.string().min(1).optional(),
  JWT_PRIVATE_KEY_PEM: z.string().min(1).optional(),
  JWT_PUBLIC_KEYS_JSON: z.string().min(2).optional(),
  CSRF_ENC_ACTIVE_KEY_ID: z.string().min(1).optional(),
  CSRF_ENC_KEYS_JSON: z.string().min(2).optional(),
  COOKIE_NAME: z.string().min(1).default('__Host-onmatch_rt'),
  COOKIE_SECURE: z.enum(['true', 'false']).default('true')
});

export type TrustProxyValue = false | number | string[];

export interface AppConfig {
  nodeEnv: 'development' | 'staging' | 'production' | 'test';
  port: number;
  mongodbUri: string;
  mongodbDbName: string;
  corsAllowedOrigins: string[];
  trustProxy: TrustProxyValue;
  mongoTimeouts: {
    serverSelectionTimeoutMS: number;
    connectTimeoutMS: number;
    waitQueueTimeoutMS: number;
    socketTimeoutMS: number;
    commitWTimeoutMS: number;
    maxAdaptiveRetries: number;
  };
  fencing: {
    overallRefreshDeadlineMS: number;
    fencingDeadlineMS: number;
    minOpFloorMS: number;
    refreshLeaseDurationMS: number;
    recoveryLeaseMS: number;
    maxTakeoverRetries: number;
    maxRefreshFencingRetries: number;
    opCleanupTTLMS: number;
  };
  rateLimit: {
    refreshIpMax: number;
    refreshIpWindowMS: number;
    refreshCookieMax: number;
    refreshCookieWindowMS: number;
    maxKeys: number;
  };
  retention: {
    postExpiryRetentionMS: number;
    auditLogRetentionDays: number;
  };
  auth: {
    jwtIssuer: string;
    jwtAudience: string;
    jwtActiveKid?: string;
    jwtPrivateKeyPem?: string;
    jwtPublicKeysByKid: Record<string, string>;
    csrfActiveKeyId?: string;
    csrfKeysById: Record<string, Buffer>;
    cookieName: string;
    cookieSecure: boolean;
  };
}

function parseTrustProxy(raw: string): TrustProxyValue {
  const trimmed = raw.trim();
  if (trimmed.toLowerCase() === 'true') {
    throw new Error('TRUST_PROXY_CONFIG=true is strictly prohibited (DEC-12 SEC-09). Use "false", an explicit hop integer, or comma-separated proxy IP/CIDR allowlist.');
  }
  if (trimmed === '' || trimmed.toLowerCase() === 'false') {
    return false;
  }
  if (/^\d+$/.test(trimmed)) {
    const hops = Number(trimmed);
    if (hops <= 0) {
      throw new Error('TRUST_PROXY_CONFIG numeric hop count must be >= 1.');
    }
    return hops;
  }
  const allowlist = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  if (allowlist.length === 0) {
    throw new Error('TRUST_PROXY_CONFIG allowlist cannot be empty.');
  }
  return allowlist;
}

export function parseConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const parsed = rawEnvSchema.parse(env);

  const corsAllowedOrigins = parsed.CORS_ALLOWED_ORIGINS
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (corsAllowedOrigins.length === 0 || corsAllowedOrigins.includes('*')) {
    throw new Error('CORS_ALLOWED_ORIGINS must be an explicit allowlist and must NEVER include wildcard "*" (DEC-12 SEC-07).');
  }

  const trustProxy = parseTrustProxy(parsed.TRUST_PROXY_CONFIG);

  // Server wtimeoutMS must expire before client socketTimeoutMS
  if (parsed.COMMIT_WTIMEOUT_MS >= parsed.SOCKET_TIMEOUT_MS) {
    throw new Error(`COMMIT_WTIMEOUT_MS (${parsed.COMMIT_WTIMEOUT_MS}) must be strictly less than SOCKET_TIMEOUT_MS (${parsed.SOCKET_TIMEOUT_MS}).`);
  }

  // FIND-B-01 startup fail-closed guardrail
  const maxCombinedOperationalWindowMS =
    parsed.REFRESH_LEASE_DURATION_MS +
    parsed.RECOVERY_LEASE_MS +
    (parsed.MAX_TAKEOVER_RETRIES + 1) * parsed.OVERALL_REFRESH_DEADLINE_MS +
    (parsed.MAX_REFRESH_FENCING_RETRIES + 1) * parsed.FENCING_DEADLINE_MS;

  if (parsed.OP_CLEANUP_TTL_MS < MIN_OP_CLEANUP_TTL_MS) {
    throw new Error(`OP_CLEANUP_TTL_MS (${parsed.OP_CLEANUP_TTL_MS}) must be >= ${MIN_OP_CLEANUP_TTL_MS} (24 hours) per FIND-B-01.`);
  }
  if (parsed.OP_CLEANUP_TTL_MS <= maxCombinedOperationalWindowMS) {
    throw new Error(`OP_CLEANUP_TTL_MS (${parsed.OP_CLEANUP_TTL_MS}) must be strictly greater than maxCombinedOperationalWindowMS (${maxCombinedOperationalWindowMS}) per FIND-B-01.`);
  }

  // DEC-12 SEC-08: Staging & Production must enforce Secure __Host- cookie
  const cookieSecure = parsed.COOKIE_SECURE === 'true';
  if ((parsed.NODE_ENV === 'production' || parsed.NODE_ENV === 'staging') && !cookieSecure) {
    throw new Error('COOKIE_SECURE=false is strictly prohibited in staging/production (DEC-12 SEC-08).');
  }

  let jwtPublicKeysByKid: Record<string, string> = {};
  if (parsed.JWT_PUBLIC_KEYS_JSON) {
    jwtPublicKeysByKid = JSON.parse(parsed.JWT_PUBLIC_KEYS_JSON) as Record<string, string>;
  }

  const csrfKeysById: Record<string, Buffer> = {};
  if (parsed.CSRF_ENC_KEYS_JSON) {
    const rawMap = JSON.parse(parsed.CSRF_ENC_KEYS_JSON) as Record<string, string>;
    for (const [k, hex] of Object.entries(rawMap)) {
      const buf = Buffer.from(hex, 'hex');
      if (buf.length !== 32) {
        throw new Error(`CSRF key ${k} must be 32 bytes (64 hex chars) for AES-256-GCM.`);
      }
      csrfKeysById[k] = buf;
    }
  }

  return {
    nodeEnv: parsed.NODE_ENV,
    port: parsed.PORT,
    mongodbUri: parsed.MONGODB_URI,
    mongodbDbName: parsed.MONGODB_DB_NAME,
    corsAllowedOrigins,
    trustProxy,
    mongoTimeouts: {
      serverSelectionTimeoutMS: parsed.SERVER_SELECTION_TIMEOUT_MS,
      connectTimeoutMS: parsed.CONNECT_TIMEOUT_MS,
      waitQueueTimeoutMS: parsed.WAIT_QUEUE_TIMEOUT_MS,
      socketTimeoutMS: parsed.SOCKET_TIMEOUT_MS,
      commitWTimeoutMS: parsed.COMMIT_WTIMEOUT_MS,
      maxAdaptiveRetries: parsed.MAX_ADAPTIVE_RETRIES
    },
    fencing: {
      overallRefreshDeadlineMS: parsed.OVERALL_REFRESH_DEADLINE_MS,
      fencingDeadlineMS: parsed.FENCING_DEADLINE_MS,
      minOpFloorMS: parsed.MIN_OP_FLOOR_MS,
      refreshLeaseDurationMS: parsed.REFRESH_LEASE_DURATION_MS,
      recoveryLeaseMS: parsed.RECOVERY_LEASE_MS,
      maxTakeoverRetries: parsed.MAX_TAKEOVER_RETRIES,
      maxRefreshFencingRetries: parsed.MAX_REFRESH_FENCING_RETRIES,
      opCleanupTTLMS: parsed.OP_CLEANUP_TTL_MS
    },
    rateLimit: {
      refreshIpMax: parsed.RATE_LIMIT_REFRESH_IP_MAX,
      refreshIpWindowMS: parsed.RATE_LIMIT_REFRESH_IP_WINDOW_MS,
      refreshCookieMax: parsed.RATE_LIMIT_REFRESH_COOKIE_MAX,
      refreshCookieWindowMS: parsed.RATE_LIMIT_REFRESH_COOKIE_WINDOW_MS,
      maxKeys: parsed.RATE_LIMIT_MAX_KEYS
    },
    retention: {
      postExpiryRetentionMS: parsed.POST_EXPIRY_RETENTION_MS,
      auditLogRetentionDays: parsed.AUDIT_LOG_RETENTION_DAYS
    },
    auth: {
      jwtIssuer: parsed.JWT_ISSUER,
      jwtAudience: parsed.JWT_AUDIENCE,
      jwtActiveKid: parsed.JWT_ACTIVE_KID,
      jwtPrivateKeyPem: parsed.JWT_PRIVATE_KEY_PEM,
      jwtPublicKeysByKid,
      csrfActiveKeyId: parsed.CSRF_ENC_ACTIVE_KEY_ID,
      csrfKeysById,
      cookieName: parsed.COOKIE_NAME,
      cookieSecure
    }
  };
}
