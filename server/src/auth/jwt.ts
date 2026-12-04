import { createSign, createVerify, randomUUID } from 'node:crypto';

export const ACCESS_TOKEN_TTL_SEC = 900; // 15 minutes (DEC-12 SEC-03/SEC-10)
export const CLOCK_SKEW_LEEWAY_SEC = 30; // ±30s inclusive (DEC-12 SEC-03/SEC-10)

export interface AccessTokenClaims {
  sub: string;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
  jti: string;
  token_use: 'access';
  role: 'admin';
}

export interface JwtKeyConfig {
  activeKid: string;
  privateKeyPem: string;
  publicKeysByKid: Record<string, string>;
  issuer: string;
  audience: string;
}

function base64UrlEncodeJson(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function base64UrlDecodeJson<T>(segment: string): T | null {
  try {
    return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function signAccessToken(
  userId: string,
  jwtConfig: JwtKeyConfig,
  nowEpochSec = Math.floor(Date.now() / 1000)
): string {
  const iat = Math.floor(nowEpochSec);
  const exp = iat + ACCESS_TOKEN_TTL_SEC;

  const header = {
    alg: 'RS256',
    typ: 'JWT',
    kid: jwtConfig.activeKid
  };

  const payload: AccessTokenClaims = {
    sub: userId,
    iss: jwtConfig.issuer,
    aud: jwtConfig.audience,
    iat,
    exp,
    jti: randomUUID(),
    token_use: 'access',
    role: 'admin'
  };

  const signingInput = `${base64UrlEncodeJson(header)}.${base64UrlEncodeJson(payload)}`;
  const signer = createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(jwtConfig.privateKeyPem).toString('base64url');

  return `${signingInput}.${signature}`;
}

/**
 * Stateless RS256 verification enforcing DEC-12 SEC-01, SEC-03, SEC-10 & F12-TEST-05A–05G:
 * 1. Pinned RS256 only (rejects alg:none / HS256 / unknown kid)
 * 2. Cryptographic signature verification
 * 3. iss, aud, integer NumericDate iat/exp
 * 4. Strict invariant exp - iat === 900
 * 5. Inclusive ±30s leeway: T <= exp + 30 AND iat <= T + 30
 * 6. token_use === 'access', role === 'admin', non-empty sub & jti
 */
export function verifyAccessToken(
  token: string,
  jwtConfig: JwtKeyConfig,
  verifierNowEpochSec = Math.floor(Date.now() / 1000)
): AccessTokenClaims | null {
  const segments = token.split('.');
  if (segments.length !== 3) return null;
  const [headerSeg, payloadSeg, sigSeg] = segments;
  if (!headerSeg || !payloadSeg || !sigSeg) return null;

  const header = base64UrlDecodeJson<{ alg?: unknown; kid?: unknown; typ?: unknown }>(headerSeg);
  if (!header || header.alg !== 'RS256' || typeof header.kid !== 'string' || header.kid.length === 0) {
    return null;
  }

  const publicKeyPem = jwtConfig.publicKeysByKid[header.kid];
  if (!publicKeyPem) return null;

  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${headerSeg}.${payloadSeg}`);
  verifier.end();
  const sigBuf = Buffer.from(sigSeg, 'base64url');
  if (!verifier.verify(publicKeyPem, sigBuf)) {
    return null;
  }

  const claims = base64UrlDecodeJson<Record<string, unknown>>(payloadSeg);
  if (!claims) return null;

  if (claims.iss !== jwtConfig.issuer || claims.aud !== jwtConfig.audience) return null;
  if (typeof claims.sub !== 'string' || claims.sub.length === 0) return null;
  if (typeof claims.jti !== 'string' || claims.jti.length === 0) return null;
  if (claims.token_use !== 'access' || claims.role !== 'admin') return null;

  // RFC 7519 integer NumericDate checks
  if (typeof claims.iat !== 'number' || !Number.isInteger(claims.iat)) return null;
  if (typeof claims.exp !== 'number' || !Number.isInteger(claims.exp)) return null;

  // Strict 15m TTL invariant (F12-TEST-05G)
  if (claims.exp - claims.iat !== ACCESS_TOKEN_TTL_SEC) return null;

  // Inclusive ±30s boundaries (F12-TEST-05A through 05F)
  const T = Math.floor(verifierNowEpochSec);
  if (T > claims.exp + CLOCK_SKEW_LEEWAY_SEC) return null;
  if (claims.iat > T + CLOCK_SKEW_LEEWAY_SEC) return null;

  return {
    sub: claims.sub,
    iss: claims.iss,
    aud: claims.aud,
    iat: claims.iat,
    exp: claims.exp,
    jti: claims.jti,
    token_use: 'access',
    role: 'admin'
  };
}
