import { NextFunction, Request, Response } from 'express';
import { AccessTokenClaims, JwtKeyConfig, verifyAccessToken } from './jwt.js';

export interface AuthenticatedRequest extends Request {
  adminClaims?: AccessTokenClaims;
}

/**
 * Stateless RS256 Access JWT Middleware (DEC-12 v0.5 & DEC-13 v1.0 Option A — zero DB call per request).
 */
export function createRequireAdminAuth(jwtConfig: JwtKeyConfig) {
  return function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const claims = verifyAccessToken(token, jwtConfig);
    if (!claims) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid or expired access token' } });
      return;
    }

    req.adminClaims = claims;
    next();
  };
}
