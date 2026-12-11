import fs from 'node:fs';
import path from 'node:path';
import express, { Express, Router } from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppConfig } from './config/env.js';
import { MongoHandle } from './db/mongo.js';
import { ReadableMediaStorage } from './cms/mediaStorage.js';
import { createCorsMiddleware } from './middleware/security.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';

export interface AppRouters {
  authRouter?: Router;
  cmsRouter?: Router;
  adminManagementRouter?: Router;
  uploadDir?: string;
  mediaStorage?: ReadableMediaStorage;
  frontendDistDir?: string;
}

export function createApp(
  config: AppConfig,
  mongo: Pick<MongoHandle, 'checkReadiness'>,
  routers: AppRouters = {}
): Express {
  const app = express();

  // DEC-12 SEC-09: strictly configured trust proxy (never boolean true)
  app.set('trust proxy', config.trustProxy);

  app.use(
    helmet({
      referrerPolicy: { policy: 'same-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'https:', 'data:', 'blob:'],
          mediaSrc: ["'self'", 'https:', 'blob:'],
          frameSrc: ["'self'", 'https://www.youtube.com', 'https://www.youtube-nocookie.com'],
          frameAncestors: ["'self'"],
          objectSrc: ["'none'"]
        }
      }
    })
  );
  app.use(createCorsMiddleware(config.corsAllowedOrigins));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Persistent GridFS media serving with HTTP Range support & nosniff (DEC-02 / DEC-11)
  if (routers.mediaStorage) {
    const mediaStorage = routers.mediaStorage;
    app.get('/uploads/:storageKey', async (req, res, next) => {
      try {
        const storageKey = req.params.storageKey;
        const meta = await mediaStorage.getFileMeta(storageKey);
        if (!meta) {
          next();
          return;
        }

        res.setHeader('Content-Type', meta.mimeType);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

        const rangeHeader = req.headers.range;
        if (typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
          const [rawStart, rawEnd] = rangeHeader.replace(/^bytes=/, '').split('-');
          const start = rawStart ? Number.parseInt(rawStart, 10) : 0;
          const end = rawEnd ? Number.parseInt(rawEnd, 10) : meta.sizeBytes - 1;
          if (
            Number.isNaN(start) ||
            Number.isNaN(end) ||
            start < 0 ||
            end >= meta.sizeBytes ||
            start > end
          ) {
            res.status(416).setHeader('Content-Range', `bytes */${meta.sizeBytes}`).end();
            return;
          }
          res.status(206);
          res.setHeader('Content-Range', `bytes ${start}-${end}/${meta.sizeBytes}`);
          res.setHeader('Content-Length', String(end - start + 1));
          const stream = mediaStorage.openReadStream(storageKey, { start, end });
          stream.on('error', (err) => {
            if (!res.headersSent) next(err);
            else res.destroy();
          });
          stream.pipe(res);
          return;
        }

        res.status(200);
        res.setHeader('Content-Length', String(meta.sizeBytes));
        const stream = mediaStorage.openReadStream(storageKey);
        stream.on('error', (err) => {
          if (!res.headersSent) next(err);
          else res.destroy();
        });
        stream.pipe(res);
      } catch (err) {
        next(err);
      }
    });
  }

  // Static media serving fallback with nosniff (DEC-02 / DEC-11)
  if (routers.uploadDir) {
    app.use(
      '/uploads',
      express.static(path.resolve(routers.uploadDir), {
        setHeaders: (res) => {
          res.setHeader('X-Content-Type-Options', 'nosniff');
        }
      })
    );
  }

  app.get('/api/v1/health', async (_req, res) => {
    const dbStatus = await mongo.checkReadiness();
    if (!dbStatus.ok) {
      res.status(503).json({
        status: 'degraded',
        timestamp: new Date().toISOString(),
        database: { status: 'unavailable' }
      });
      return;
    }
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: { status: 'ready', replicaSet: dbStatus.replicaSet }
    });
  });

  if (routers.authRouter) {
    app.use(routers.authRouter);
  }
  if (routers.adminManagementRouter) {
    app.use(routers.adminManagementRouter);
  }
  if (routers.cmsRouter) {
    app.use(routers.cmsRouter);
  }

  // Single-server mode: serve built React SPA from frontendDistDir when present
  if (routers.frontendDistDir) {
    const resolvedDist = path.resolve(routers.frontendDistDir);
    const indexHtmlPath = path.join(resolvedDist, 'index.html');
    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(resolvedDist));
      app.get(/^(?!\/api\/|\/uploads\/).*/, (_req, res) => {
        res.sendFile(indexHtmlPath);
      });
    }
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
