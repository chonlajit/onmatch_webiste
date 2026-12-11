import express, { Router } from 'express';
import { Db } from 'mongodb';
import { AppConfig } from '../config/env.js';
import { AppError } from '../middleware/errors.js';
import { createOriginGuard } from '../middleware/security.js';
import { BoundedMemoryRateLimiter } from '../middleware/rateLimit.js';
import { AuthenticatedRequest, createRequireAdminAuth } from '../auth/authMiddleware.js';
import { createRequirePermission } from '../auth/rbac.js';
import { JwtKeyConfig } from '../auth/jwt.js';
import { CmsService } from './cmsService.js';
import {
  adminTranslateFieldsSchema,
  analyticsEventSchema,
  companyPayloadSchema,
  contactInquirySchema,
  landingPayloadSchema,
  newsPayloadSchema,
  productPayloadSchema,
  translateBatchSchema
} from './validation.js';

export function createCmsRouter(
  config: AppConfig,
  cmsService: CmsService,
  jwtConfig: JwtKeyConfig,
  db?: Db
): Router {
  const router = Router();
  const originGuard = createOriginGuard(config.corsAllowedOrigins);
  const requireAdminAuth = createRequireAdminAuth(jwtConfig);
  const requireProductsRead = createRequirePermission(db, ['products', 'dashboard']);
  const requireProductsWrite = createRequirePermission(db, 'products');
  const requireLandingRead = createRequirePermission(db, ['landing', 'dashboard']);
  const requireLandingWrite = createRequirePermission(db, 'landing');
  const requireCompanyRead = createRequirePermission(db, ['company', 'dashboard']);
  const requireCompanyWrite = createRequirePermission(db, 'company');
  const requireNewsRead = createRequirePermission(db, ['news', 'dashboard']);
  const requireNewsWrite = createRequirePermission(db, 'news');
  const requireAnalyticsRead = createRequirePermission(db, ['analytics', 'dashboard']);
  const requireAnyContentWrite = createRequirePermission(db, ['products', 'landing', 'company', 'news']);

  const publicWriteLimiter = new BoundedMemoryRateLimiter('public_write_ip', 60, 60_000, config.rateLimit.maxKeys);
  const contactLimiter = new BoundedMemoryRateLimiter('public_contact_ip', 10, 60_000, config.rateLimit.maxKeys);

  // ==================== PUBLIC READ APIs ====================
  router.get('/api/v1/public/products', async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.listPublishedProducts() });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/public/products/:slug', async (req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.getPublishedProductBySlug(String(req.params.slug)) });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/public/landing', async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.getLanding() });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/public/company', async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.getCompanyInfo() });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/public/news', async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.listPublishedNews() });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/public/news/:slug', async (req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.getPublishedNewsBySlug(String(req.params.slug)) });
    } catch (err) {
      next(err);
    }
  });

  // ==================== PUBLIC TRACKING & CONTACT APIs ====================
  router.post('/api/v1/public/analytics/events', async (req, res, next) => {
    try {
      const limit = publicWriteLimiter.consume(req.ip || 'unknown');
      if (!limit.allowed) {
        if (limit.status === 503) throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Rate limiter unavailable');
        res.setHeader('Retry-After', String(limit.retryAfterSec ?? 60));
        throw new AppError(429, 'TOO_MANY_REQUESTS', 'Too many requests');
      }
      const parsed = analyticsEventSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid analytics event payload');
      await cmsService.recordAnalyticsEvent(parsed.data, req.ip);
      res.status(202).json({ data: { recorded: true } });
    } catch (err) {
      next(err);
    }
  });

  router.post('/api/v1/public/contact', async (req, res, next) => {
    try {
      const limit = contactLimiter.consume(req.ip || 'unknown');
      if (!limit.allowed) {
        if (limit.status === 503) throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Rate limiter unavailable');
        res.setHeader('Retry-After', String(limit.retryAfterSec ?? 60));
        throw new AppError(429, 'TOO_MANY_REQUESTS', 'Too many requests');
      }
      const parsed = contactInquirySchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid contact inquiry payload');
      const result = await cmsService.recordContactInquiry(parsed.data, req.ip);
      res.status(201).json({ data: result });
    } catch (err) {
      next(err);
    }
  });

  router.post('/api/v1/public/translate', async (req, res, next) => {
    try {
      const limit = publicWriteLimiter.consume(req.ip || 'unknown');
      if (!limit.allowed) {
        if (limit.status === 503) throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Rate limiter unavailable');
        res.setHeader('Retry-After', String(limit.retryAfterSec ?? 60));
        throw new AppError(429, 'TOO_MANY_REQUESTS', 'Too many requests');
      }
      const parsed = translateBatchSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid translate payload');
      const translations = await cmsService.translateTexts(parsed.data.targetLang, parsed.data.texts);
      res.status(200).json({ data: { translations } });
    } catch (err) {
      next(err);
    }
  });

  // ==================== ADMIN PROTECTED CMS APIs ====================
  router.get('/api/v1/admin/products', requireAdminAuth, requireProductsRead, async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.listAllProducts() });
    } catch (err) {
      next(err);
    }
  });

  router.post('/api/v1/admin/products', originGuard, requireAdminAuth, requireProductsWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = productPayloadSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid product payload');
      const created = await cmsService.createProduct(parsed.data, { userId: req.adminClaims!.sub, clientIp: req.ip });
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  });

  router.put('/api/v1/admin/products/:id', originGuard, requireAdminAuth, requireProductsWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = productPayloadSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid product payload');
      const updated = await cmsService.updateProduct(String(req.params.id), parsed.data, {
        userId: req.adminClaims!.sub,
        clientIp: req.ip
      });
      res.status(200).json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/api/v1/admin/products/:id', originGuard, requireAdminAuth, requireProductsWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      await cmsService.deleteProduct(String(req.params.id), { userId: req.adminClaims!.sub, clientIp: req.ip });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/admin/landing', requireAdminAuth, requireLandingRead, async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.getLanding() });
    } catch (err) {
      next(err);
    }
  });

  router.put('/api/v1/admin/landing', originGuard, requireAdminAuth, requireLandingWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = landingPayloadSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid landing payload');
      const updated = await cmsService.upsertLanding(parsed.data, { userId: req.adminClaims!.sub, clientIp: req.ip });
      res.status(200).json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/admin/company', requireAdminAuth, requireCompanyRead, async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.getCompanyInfo() });
    } catch (err) {
      next(err);
    }
  });

  router.put('/api/v1/admin/company', originGuard, requireAdminAuth, requireCompanyWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = companyPayloadSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid company payload');
      const updated = await cmsService.upsertCompanyInfo(parsed.data, { userId: req.adminClaims!.sub, clientIp: req.ip });
      res.status(200).json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/admin/news', requireAdminAuth, requireNewsRead, async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.listAllNews() });
    } catch (err) {
      next(err);
    }
  });

  router.post('/api/v1/admin/news', originGuard, requireAdminAuth, requireNewsWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = newsPayloadSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid news payload');
      const created = await cmsService.createNews(parsed.data, { userId: req.adminClaims!.sub, clientIp: req.ip });
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  });

  router.put('/api/v1/admin/news/:id', originGuard, requireAdminAuth, requireNewsWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = newsPayloadSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid news payload');
      const updated = await cmsService.updateNews(String(req.params.id), parsed.data, {
        userId: req.adminClaims!.sub,
        clientIp: req.ip
      });
      res.status(200).json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/api/v1/admin/news/:id', originGuard, requireAdminAuth, requireNewsWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      await cmsService.deleteNews(String(req.params.id), { userId: req.adminClaims!.sub, clientIp: req.ip });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  // Media Upload (DEC-02 / DEC-11: LocalDiskMediaStorage, <= 10MB image / <= 50MB video, SVG blocked)
  router.post(
    '/api/v1/admin/media/upload',
    originGuard,
    requireAdminAuth,
    requireAnyContentWrite,
    express.raw({ type: ['image/*', 'video/*'], limit: '50mb' }),
    async (req: AuthenticatedRequest, res, next) => {
      try {
        if (!Buffer.isBuffer(req.body)) {
          throw new AppError(400, 'BAD_REQUEST', 'Binary media body required');
        }
        const mimeType = String(req.headers['content-type'] ?? '');
        const originalName = String(req.headers['x-file-name'] ?? 'upload');
        const asset = await cmsService.uploadMedia(req.body, mimeType, originalName, {
          userId: req.adminClaims!.sub,
          clientIp: req.ip
        });
        res.status(201).json({ data: asset });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/api/v1/admin/media', requireAdminAuth, requireAnyContentWrite, async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.listMedia() });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/api/v1/admin/media/:id', originGuard, requireAdminAuth, requireAnyContentWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      await cmsService.deleteMedia(String(req.params.id), { userId: req.adminClaims!.sub, clientIp: req.ip });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  router.post('/api/v1/admin/translate', originGuard, requireAdminAuth, requireAnyContentWrite, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = adminTranslateFieldsSchema.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, 'BAD_REQUEST', 'Invalid admin translate payload');
      const entries = Object.entries(parsed.data.fields).filter(([, v]) => v.trim().length > 0);
      const uniqueValues = Array.from(new Set(entries.map(([, v]) => v)));
      const translatedBySource = await cmsService.translateTexts(parsed.data.targetLang, uniqueValues);
      const translatedFields: Record<string, string> = {};
      for (const [key, src] of entries) {
        if (translatedBySource[src]) {
          translatedFields[key] = translatedBySource[src];
        }
      }
      res.status(200).json({ data: { fields: translatedFields } });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/admin/analytics/summary', requireAdminAuth, requireAnalyticsRead, async (_req, res, next) => {
    try {
      res.status(200).json({ data: await cmsService.getAnalyticsSummary() });
    } catch (err) {
      next(err);
    }
  });

  router.get('/api/v1/admin/analytics/events', requireAdminAuth, requireAnalyticsRead, async (req, res, next) => {
    try {
      const rawLimit = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 1500;
      const limit = Number.isFinite(rawLimit) ? rawLimit : 1500;
      res.status(200).json({ data: await cmsService.listAnalyticsEvents(limit) });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
