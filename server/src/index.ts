import fs from 'node:fs';
import path from 'node:path';
import { parseConfig } from './config/env.js';
import { connectMongo } from './db/mongo.js';
import { initializeDatabaseSchema } from './db/indexes.js';
import { createApp } from './app.js';
import { AuthService } from './auth/authService.js';
import { createAuthRouter } from './auth/authRoutes.js';
import { createAdminManagementRouter } from './auth/adminManagementRoutes.js';
import { ensureSingleSuperAdmin } from './auth/rbac.js';
import { GridFsMediaStorage } from './cms/mediaStorage.js';
import { CmsService } from './cms/cmsService.js';
import { createCmsRouter } from './cms/cmsRoutes.js';
import { logger } from './utils/logger.js';

async function bootstrap(): Promise<void> {
  const config = parseConfig();
  const mongo = await connectMongo(config);
  await initializeDatabaseSchema(mongo.db);
  await ensureSingleSuperAdmin(mongo.db);

  const uploadDir = path.resolve(process.cwd(), 'uploads');
  const mediaStorage = new GridFsMediaStorage(mongo.db, '/uploads');
  const cmsService = new CmsService(mongo.db, mediaStorage, config.retention.auditLogRetentionDays);

  let authRouter;
  let cmsRouter;
  let adminManagementRouter;
  if (config.auth.jwtActiveKid && config.auth.jwtPrivateKeyPem && config.auth.csrfActiveKeyId) {
    const jwtConfig = {
      activeKid: config.auth.jwtActiveKid,
      privateKeyPem: config.auth.jwtPrivateKeyPem,
      publicKeysByKid: config.auth.jwtPublicKeysByKid,
      issuer: config.auth.jwtIssuer,
      audience: config.auth.jwtAudience
    };
    const authService = new AuthService(
      mongo.client,
      mongo.db,
      config,
      jwtConfig,
      config.auth.csrfActiveKeyId,
      config.auth.csrfKeysById
    );
    authRouter = createAuthRouter(config, authService, jwtConfig, mongo.db);
    adminManagementRouter = createAdminManagementRouter(config, mongo.db, jwtConfig);
    cmsRouter = createCmsRouter(config, cmsService, jwtConfig, mongo.db);
  }

  const candidateDistDir = process.env.FRONTEND_DIST_DIR
    ? path.resolve(process.env.FRONTEND_DIST_DIR)
    : path.resolve(process.cwd(), '../dist');
  const frontendDistDir = fs.existsSync(path.join(candidateDistDir, 'index.html'))
    ? candidateDistDir
    : undefined;

  const app = createApp(config, mongo, {
    authRouter,
    adminManagementRouter,
    cmsRouter,
    uploadDir,
    mediaStorage,
    frontendDistDir
  });
  const server = app.listen(config.port, () => {
    logger.info('ONMATCH backend listening', {
      port: config.port,
      env: config.nodeEnv,
      servingFrontendSpa: Boolean(frontendDistDir)
    });
  });

  const shutdown = async (signal: string) => {
    logger.info('Graceful shutdown initiated', { signal });
    server.close(async () => {
      await mongo.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  logger.error('Backend bootstrap failed', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
