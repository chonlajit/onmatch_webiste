import { Router, Response } from 'express';
import { Db } from 'mongodb';
import { z } from 'zod';
import { AppConfig } from '../config/env.js';
import { AppError } from '../middleware/errors.js';
import { createOriginGuard } from '../middleware/security.js';
import {
  BoundedMemoryRateLimiter,
  createRefreshPreDbRateLimitMiddleware,
  isValidRefreshTokenFormat
} from '../middleware/rateLimit.js';
import { AuthService } from './authService.js';
import { AuthenticatedRequest, createRequireAdminAuth } from './authMiddleware.js';
import { JwtKeyConfig } from './jwt.js';
import { ADMIN_PERMISSIONS, loadActiveAdminUser } from './rbac.js';

const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function setRefreshCookie(res: Response, config: AppConfig, token: string, absoluteExpiresAt: Date): void {
  res.cookie(config.auth.cookieName, token, {
    httpOnly: true,
    secure: config.auth.cookieSecure,
    sameSite: 'strict',
    path: '/',
    expires: absoluteExpiresAt
  });
}

function clearRefreshCookie(res: Response, config: AppConfig): void {
  res.cookie(config.auth.cookieName, '', {
    httpOnly: true,
    secure: config.auth.cookieSecure,
    sameSite: 'strict',
    path: '/',
    maxAge: 0
  });
}

export function createAuthRouter(
  config: AppConfig,
  authService: AuthService,
  jwtConfig: JwtKeyConfig,
  db?: Db
): Router {
  const router = Router();
  const originGuard = createOriginGuard(config.corsAllowedOrigins);

  const ipLimiter = new BoundedMemoryRateLimiter(
    'refresh_ip',
    config.rateLimit.refreshIpMax,
    config.rateLimit.refreshIpWindowMS,
    config.rateLimit.maxKeys
  );
  const cookieLimiter = new BoundedMemoryRateLimiter(
    'refresh_cookie',
    config.rateLimit.refreshCookieMax,
    config.rateLimit.refreshCookieWindowMS,
    config.rateLimit.maxKeys
  );
  const refreshPreDbLimiter = createRefreshPreDbRateLimitMiddleware(
    ipLimiter,
    cookieLimiter,
    config.auth.cookieName
  );
  const requireAdminAuth = createRequireAdminAuth(jwtConfig);

  router.post('/api/v1/auth/login', originGuard, async (req, res, next) => {
    try {
      const parsed = loginBodySchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(400, 'BAD_REQUEST', 'Invalid login payload');
      }
      const result = await authService.login(parsed.data.email, parsed.data.password, {
        clientIp: req.ip
      });
      setRefreshCookie(res, config, result.refreshToken, result.absoluteExpiresAt);
      res.status(200).json({
        data: {
          accessToken: result.accessToken,
          csrfToken: result.csrfToken
        }
      });
    } catch (err) {
      next(err);
    }
  });

  // Exact Pre-DB Gate order: 1. Origin/Referer -> 2. IP Limit -> 3. Malformed Cookie (401) -> 4. Cookie-Hash Limit
  router.post('/api/v1/auth/refresh', originGuard, refreshPreDbLimiter, async (req, res, next) => {
    try {
      const rawCookie = (req.cookies as Record<string, unknown> | undefined)?.[config.auth.cookieName];
      if (!isValidRefreshTokenFormat(rawCookie)) {
        clearRefreshCookie(res, config);
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
      }
      const csrfHeader = typeof req.headers['x-csrf-token'] === 'string' ? req.headers['x-csrf-token'] : undefined;
      const result = await authService.refresh(rawCookie, csrfHeader, { clientIp: req.ip });
      setRefreshCookie(res, config, result.refreshToken, result.absoluteExpiresAt);
      res.status(200).json({
        data: {
          accessToken: result.accessToken,
          csrfToken: result.csrfToken
        }
      });
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 401) {
        clearRefreshCookie(res, config);
      }
      // On 409 CONFLICT (REFRESH_IN_PROGRESS), 403 CSRF, or 503: emit NO Set-Cookie!
      next(err);
    }
  });

  router.post('/api/v1/auth/logout', originGuard, async (req, res, next) => {
    try {
      const rawCookie = (req.cookies as Record<string, unknown> | undefined)?.[config.auth.cookieName];
      await authService.logout(typeof rawCookie === 'string' ? rawCookie : undefined, { clientIp: req.ip });
      clearRefreshCookie(res, config);
      res.status(200).json({ data: { loggedOut: true } });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/auth/csrf', originGuard, async (req, res, next) => {
    try {
      const rawCookie = (req.cookies as Record<string, unknown> | undefined)?.[config.auth.cookieName];
      if (!isValidRefreshTokenFormat(rawCookie)) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
      }
      const csrfToken = await authService.getCsrfToken(rawCookie);
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ data: { csrfToken } });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/admin/me', requireAdminAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const sub = req.adminClaims?.sub;
      if (db && sub) {
        const user = await loadActiveAdminUser(db, sub);
        if (!user) {
          throw new AppError(401, 'UNAUTHORIZED', 'Account is inactive or not found');
        }
        res.status(200).json({
          data: {
            sub,
            role: req.adminClaims?.role ?? 'admin',
            email: user.email,
            displayName: user.displayName,
            adminLevel: user.adminLevel,
            permissions: user.permissions
          }
        });
        return;
      }

      res.status(200).json({
        data: {
          sub,
          role: req.adminClaims?.role ?? 'admin',
          email: '',
          displayName: 'Admin',
          adminLevel: 'super_admin',
          permissions: [...ADMIN_PERMISSIONS]
        }
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
