import { createHash } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger.js';

interface Bucket {
  count: number;
  resetAtMs: number;
}

/**
 * Release 1 Single-Instance Bounded In-Memory Pre-DB Rate Limiter (ASM-01 / Phase D INF-12).
 * Fails closed with 503 SERVICE_UNAVAILABLE (zero DB/token work) if marked unavailable.
 */
export class BoundedMemoryRateLimiter {
  private readonly store = new Map<string, Bucket>();
  private healthy = true;

  constructor(
    private readonly name: string,
    private readonly maxRequests: number,
    private readonly windowMs: number,
    private readonly maxKeys: number
  ) {}

  public setHealthy(isHealthy: boolean): void {
    this.healthy = isHealthy;
  }

  public consume(key: string, nowMs = Date.now()): { allowed: true } | { allowed: false; status: 429 | 503; retryAfterSec?: number } {
    if (!this.healthy) {
      return { allowed: false, status: 503 };
    }

    const existing = this.store.get(key);
    if (existing && nowMs < existing.resetAtMs) {
      // Refresh LRU insertion order
      this.store.delete(key);
      this.store.set(key, existing);
      if (existing.count >= this.maxRequests) {
        const retryAfterSec = Math.max(1, Math.ceil((existing.resetAtMs - nowMs) / 1000));
        return { allowed: false, status: 429, retryAfterSec };
      }
      existing.count += 1;
      return { allowed: true };
    }

    if (existing) {
      this.store.delete(key);
    }

    if (this.store.size >= this.maxKeys) {
      // Evict oldest entry (LRU) and emit saturation warning
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
      logger.warn('RATE_LIMIT_MAP_SATURATED', { limiter: this.name, maxKeys: this.maxKeys });
    } else if (this.store.size >= Math.floor(this.maxKeys * 0.8)) {
      logger.warn('RATE_LIMIT_MAP_HIGH_OCCUPANCY', { limiter: this.name, size: this.store.size, maxKeys: this.maxKeys });
    }

    this.store.set(key, { count: 1, resetAtMs: nowMs + this.windowMs });
    return { allowed: true };
  }
}

export function hashCookieForRateLimit(rawToken: string): string {
  return createHash('sha256').update(rawToken, 'utf8').digest('hex');
}

export function isValidRefreshTokenFormat(rawToken: unknown): rawToken is string {
  // DEC-12 SEC-04: >= 256-bit CSPRNG opaque token (base64url/hex, 32-128 chars)
  return typeof rawToken === 'string' && /^[A-Za-z0-9_-]{32,128}$/.test(rawToken);
}

export function createRefreshPreDbRateLimitMiddleware(
  ipLimiter: BoundedMemoryRateLimiter,
  cookieLimiter: BoundedMemoryRateLimiter,
  cookieName = '__Host-onmatch_rt'
) {
  return function refreshPreDbRateLimit(req: Request, res: Response, next: NextFunction): void {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const ipResult = ipLimiter.consume(clientIp);
    if (!ipResult.allowed) {
      if (ipResult.status === 503) {
        res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Rate limiter unavailable' } });
        return;
      }
      res.setHeader('Retry-After', String(ipResult.retryAfterSec ?? 60));
      res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests' } });
      return;
    }

    const rawCookie = (req.cookies as Record<string, unknown> | undefined)?.[cookieName];
    if (!isValidRefreshTokenFormat(rawCookie)) {
      // Reject missing/malformed cookie BEFORE Cookie-Hash map allocation
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
      return;
    }

    const cookieHash = hashCookieForRateLimit(rawCookie);
    const cookieResult = cookieLimiter.consume(cookieHash);
    if (!cookieResult.allowed) {
      if (cookieResult.status === 503) {
        res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Rate limiter unavailable' } });
        return;
      }
      res.setHeader('Retry-After', String(cookieResult.retryAfterSec ?? 60));
      res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests' } });
      return;
    }

    next();
  };
}
