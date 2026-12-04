import { NextFunction, Request, Response } from 'express';

function extractOriginFromReferer(referer: string): string | null {
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

/**
 * Explicit allowlist CORS middleware (DEC-12 SEC-07). Never emits wildcard "*" with credentials.
 */
export function createCorsMiddleware(allowedOrigins: string[]) {
  const allowSet = new Set(allowedOrigins);

  return function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
    const origin = req.headers.origin;
    if (typeof origin === 'string' && allowSet.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-CSRF-Token');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  };
}

/**
 * Strict Origin / Referer allowlist check matching DEC-12 v0.5 §7.1 Step 1 (L227):
 * - Origin present -> must match allowlist; valid Referer NEVER overrides invalid Origin.
 * - Origin absent -> fallback to Referer origin against allowlist.
 * - Both absent or invalid -> immediate 403 FORBIDDEN (zero DB work).
 */
export function validateOriginOrReferer(
  originHeader: string | undefined,
  refererHeader: string | undefined,
  allowedOrigins: Set<string>
): boolean {
  if (typeof originHeader === 'string' && originHeader.trim() !== '') {
    return allowedOrigins.has(originHeader.trim());
  }
  if (typeof refererHeader === 'string' && refererHeader.trim() !== '') {
    const refOrigin = extractOriginFromReferer(refererHeader.trim());
    return refOrigin !== null && allowedOrigins.has(refOrigin);
  }
  return false;
}

export function createOriginGuard(allowedOrigins: string[]) {
  const allowSet = new Set(allowedOrigins);
  return function originGuard(req: Request, res: Response, next: NextFunction): void {
    const ok = validateOriginOrReferer(
      typeof req.headers.origin === 'string' ? req.headers.origin : undefined,
      typeof req.headers.referer === 'string' ? req.headers.referer : undefined,
      allowSet
    );
    if (!ok) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN_ORIGIN',
          message: 'Origin validation failed'
        }
      });
      return;
    }
    next();
  };
}
