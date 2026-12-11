import { Router } from 'express';
import { Db, MongoError, ObjectId, ReadPreference } from 'mongodb';
import { z } from 'zod';
import { AppConfig } from '../config/env.js';
import { COLLECTIONS } from '../db/indexes.js';
import { AppError } from '../middleware/errors.js';
import { createOriginGuard } from '../middleware/security.js';
import { createRequireAdminAuth } from './authMiddleware.js';
import { JwtKeyConfig } from './jwt.js';
import { hashPassword } from './crypto.js';
import { recordSecurityAuditEvent } from './audit.js';
import {
  ADMIN_PERMISSIONS,
  createRequirePermission,
  ensureSingleSuperAdmin,
  normalizePermissions,
  RbacRequest,
  resolveAdminLevel
} from './rbac.js';

const permissionEnum = z.enum(ADMIN_PERMISSIONS);

const createSubAdminSchema = z.object({
  email: z.string().trim().email().max(160),
  displayName: z.string().trim().min(1).max(120),
  password: z.string().min(8).max(128),
  permissions: z.array(permissionEnum).min(1)
});

const updateSubAdminSchema = z.object({
  displayName: z.string().trim().min(1).max(120).optional(),
  permissions: z.array(permissionEnum).min(1).optional(),
  accountStatus: z.enum(['active', 'disabled']).optional()
});

function serializeAdminUser(doc: Record<string, unknown>) {
  const adminLevel = resolveAdminLevel(doc.adminLevel);
  return {
    id: String(doc._id),
    email: typeof doc.email === 'string' ? doc.email : '',
    displayName:
      typeof doc.displayName === 'string' && doc.displayName.trim().length > 0
        ? doc.displayName.trim()
        : typeof doc.email === 'string'
        ? doc.email
        : 'Admin',
    adminLevel,
    permissions:
      adminLevel === 'super_admin' ? [...ADMIN_PERMISSIONS] : normalizePermissions(doc.permissions),
    accountStatus: typeof doc.accountStatus === 'string' ? doc.accountStatus : 'active',
    lastLoginAt: doc.lastLoginAt instanceof Date ? doc.lastLoginAt.toISOString() : null,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : null,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : null
  };
}

export function createAdminManagementRouter(
  config: AppConfig,
  db: Db,
  jwtConfig: JwtKeyConfig
): Router {
  const router = Router();
  const originGuard = createOriginGuard(config.corsAllowedOrigins);
  const requireAdminAuth = createRequireAdminAuth(jwtConfig);
  const requireSuperAdmin = createRequirePermission(db, 'super_admin');

  // ==================== ADMIN USER MANAGEMENT (SUPER ADMIN ONLY) ====================

  router.get(
    '/api/v1/admin/users',
    requireAdminAuth,
    requireSuperAdmin,
    async (_req, res, next) => {
      try {
        await ensureSingleSuperAdmin(db);
        const docs = await db
          .collection(COLLECTIONS.ADMIN_USERS)
          .find(
            {},
            {
              projection: { passwordHash: 0 },
              sort: { createdAt: 1, _id: 1 },
              readPreference: ReadPreference.primary
            }
          )
          .toArray();

        const users = docs
          .map((d) => serializeAdminUser(d as Record<string, unknown>))
          .sort((a, b) => {
            if (a.adminLevel === 'super_admin' && b.adminLevel !== 'super_admin') return -1;
            if (b.adminLevel === 'super_admin' && a.adminLevel !== 'super_admin') return 1;
            return a.email.localeCompare(b.email);
          });

        res.status(200).json({ data: users });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/api/v1/admin/users',
    originGuard,
    requireAdminAuth,
    requireSuperAdmin,
    async (req: RbacRequest, res, next) => {
      try {
        await ensureSingleSuperAdmin(db);

        // Explicitly reject any attempt to request super_admin creation
        if (
          req.body &&
          typeof req.body === 'object' &&
          'adminLevel' in req.body &&
          (req.body as Record<string, unknown>).adminLevel === 'super_admin'
        ) {
          throw new AppError(403, 'FORBIDDEN', 'Only one Super Admin is allowed in the system');
        }

        const parsed = createSubAdminSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new AppError(400, 'BAD_REQUEST', 'Invalid user payload (password must be >= 8 characters and at least 1 permission selected)');
        }

        const normalizedEmail = parsed.data.email.toLowerCase();
        const passwordHash = await hashPassword(parsed.data.password);
        const permissions = Array.from(new Set(parsed.data.permissions));
        const newId = new ObjectId();
        const now = new Date();

        try {
          await db.collection(COLLECTIONS.ADMIN_USERS).insertOne({
            _id: newId,
            email: normalizedEmail,
            displayName: parsed.data.displayName,
            passwordHash,
            role: 'admin',
            adminLevel: 'sub_admin',
            permissions,
            accountStatus: 'active',
            createdBy: req.adminUser?.id ?? req.adminClaims?.sub ?? null,
            createdAt: now,
            updatedAt: now
          });
        } catch (err) {
          if (err instanceof MongoError && err.code === 11000) {
            throw new AppError(409, 'CONFLICT', 'An admin account with this email already exists');
          }
          throw err;
        }

        await recordSecurityAuditEvent(db, config.retention.auditLogRetentionDays, {
          eventType: 'ADMIN_USER_CREATED',
          outcome: 'SUCCESS',
          userId: req.adminClaims?.sub ?? null,
          clientIp: req.ip,
          details: {
            actorEmail: req.adminUser?.email,
            targetUserId: newId.toHexString(),
            targetEmail: normalizedEmail,
            displayName: parsed.data.displayName,
            permissions
          }
        });

        const created = await db.collection(COLLECTIONS.ADMIN_USERS).findOne(
          { _id: newId },
          { projection: { passwordHash: 0 }, readPreference: ReadPreference.primary }
        );

        res.status(201).json({
          data: created ? serializeAdminUser(created as Record<string, unknown>) : null
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.put(
    '/api/v1/admin/users/:id',
    originGuard,
    requireAdminAuth,
    requireSuperAdmin,
    async (req: RbacRequest, res, next) => {
      try {
        const targetIdHex = String(req.params.id);
        if (!ObjectId.isValid(targetIdHex)) {
          throw new AppError(400, 'BAD_REQUEST', 'Invalid user ID');
        }

        // Explicitly forbid password modification via HTTP API
        if (
          req.body &&
          typeof req.body === 'object' &&
          ('password' in req.body || 'passwordHash' in req.body)
        ) {
          throw new AppError(
            403,
            'FORBIDDEN',
            'Passwords cannot be changed via API. Use the server CLI script (npm run admin:set-password).'
          );
        }

        const parsed = updateSubAdminSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new AppError(400, 'BAD_REQUEST', 'Invalid user update payload');
        }

        const targetId = new ObjectId(targetIdHex);
        const existing = await db.collection(COLLECTIONS.ADMIN_USERS).findOne(
          { _id: targetId },
          { projection: { passwordHash: 0 }, readPreference: ReadPreference.primary }
        );
        if (!existing) {
          throw new AppError(404, 'NOT_FOUND', 'Admin user not found');
        }

        if (resolveAdminLevel(existing.adminLevel) === 'super_admin') {
          throw new AppError(403, 'FORBIDDEN', 'Super Admin account cannot be modified via API');
        }

        const setFields: Record<string, unknown> = { updatedAt: new Date() };
        if (parsed.data.displayName !== undefined) {
          setFields.displayName = parsed.data.displayName;
        }
        if (parsed.data.permissions !== undefined) {
          setFields.permissions = Array.from(new Set(parsed.data.permissions));
        }
        if (parsed.data.accountStatus !== undefined) {
          setFields.accountStatus = parsed.data.accountStatus;
        }

        await db.collection(COLLECTIONS.ADMIN_USERS).updateOne({ _id: targetId }, { $set: setFields });

        let revokedSessions = 0;
        if (parsed.data.accountStatus === 'disabled') {
          const rev = await db.collection(COLLECTIONS.REFRESH_SESSIONS).updateMany(
            { userId: targetId, sessionStatus: 'active' },
            [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }]
          );
          revokedSessions = rev.modifiedCount;
        }

        await recordSecurityAuditEvent(db, config.retention.auditLogRetentionDays, {
          eventType:
            parsed.data.accountStatus && parsed.data.accountStatus !== existing.accountStatus
              ? 'ADMIN_USER_STATUS_CHANGED'
              : 'ADMIN_USER_UPDATED',
          outcome: 'SUCCESS',
          userId: req.adminClaims?.sub ?? null,
          clientIp: req.ip,
          details: {
            actorEmail: req.adminUser?.email,
            targetUserId: targetIdHex,
            targetEmail: existing.email,
            changes: {
              displayName: parsed.data.displayName,
              permissions: parsed.data.permissions,
              accountStatus: parsed.data.accountStatus
            },
            revokedSessions
          }
        });

        const updated = await db.collection(COLLECTIONS.ADMIN_USERS).findOne(
          { _id: targetId },
          { projection: { passwordHash: 0 }, readPreference: ReadPreference.primary }
        );

        res.status(200).json({
          data: updated ? serializeAdminUser(updated as Record<string, unknown>) : null
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/api/v1/admin/users/:id',
    originGuard,
    requireAdminAuth,
    requireSuperAdmin,
    async (req: RbacRequest, res, next) => {
      try {
        const targetIdHex = String(req.params.id);
        if (!ObjectId.isValid(targetIdHex)) {
          throw new AppError(400, 'BAD_REQUEST', 'Invalid user ID');
        }
        if (targetIdHex === req.adminClaims?.sub) {
          throw new AppError(403, 'FORBIDDEN', 'You cannot delete your own account');
        }

        const targetId = new ObjectId(targetIdHex);
        const existing = await db.collection(COLLECTIONS.ADMIN_USERS).findOne(
          { _id: targetId },
          { projection: { passwordHash: 0 }, readPreference: ReadPreference.primary }
        );
        if (!existing) {
          throw new AppError(404, 'NOT_FOUND', 'Admin user not found');
        }
        if (resolveAdminLevel(existing.adminLevel) === 'super_admin') {
          throw new AppError(403, 'FORBIDDEN', 'Super Admin account cannot be deleted');
        }

        await db.collection(COLLECTIONS.ADMIN_USERS).deleteOne({ _id: targetId });
        const rev = await db.collection(COLLECTIONS.REFRESH_SESSIONS).updateMany(
          { userId: targetId, sessionStatus: 'active' },
          [{ $set: { sessionStatus: 'revoked', revokedAt: '$$NOW', updatedAt: '$$NOW' } }]
        );

        await recordSecurityAuditEvent(db, config.retention.auditLogRetentionDays, {
          eventType: 'ADMIN_USER_DELETED',
          outcome: 'SUCCESS',
          userId: req.adminClaims?.sub ?? null,
          clientIp: req.ip,
          details: {
            actorEmail: req.adminUser?.email,
            targetUserId: targetIdHex,
            targetEmail: existing.email,
            revokedSessions: rev.modifiedCount
          }
        });

        res.status(204).end();
      } catch (err) {
        next(err);
      }
    }
  );

  // ==================== ADMIN AUDIT LOGS (SUPER ADMIN ONLY) ====================

  router.get(
    '/api/v1/admin/audit-logs',
    requireAdminAuth,
    requireSuperAdmin,
    async (req, res, next) => {
      try {
        const rawLimit = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 200;
        const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 500) : 200;
        const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : 'all';

        const filter: Record<string, unknown> = {};
        if (category === 'auth') {
          filter.eventType = { $regex: '^(LOGIN|LOGOUT|REFRESH|TOKEN|SESSION|ADMIN_PASSWORD)' };
        } else if (category === 'users') {
          filter.eventType = { $regex: '^ADMIN_USER_' };
        } else if (category === 'cms') {
          filter.eventType = { $regex: '^CMS_' };
        }

        const events = await db
          .collection(COLLECTIONS.SECURITY_AUDIT_EVENTS)
          .find(filter, { sort: { timestamp: -1, _id: -1 }, limit })
          .toArray();

        // Resolve user emails/names in one batch lookup
        const userDocs = await db
          .collection(COLLECTIONS.ADMIN_USERS)
          .find({}, { projection: { email: 1, displayName: 1, adminLevel: 1 } })
          .toArray();
        const userMap = new Map<string, { email: string; displayName: string; adminLevel: string }>();
        for (const u of userDocs) {
          userMap.set(String(u._id), {
            email: typeof u.email === 'string' ? u.email : '',
            displayName:
              typeof u.displayName === 'string' && u.displayName.trim()
                ? u.displayName.trim()
                : typeof u.email === 'string'
                ? u.email
                : 'Admin',
            adminLevel: resolveAdminLevel(u.adminLevel)
          });
        }

        const serialized = events.map((ev) => {
          const uid = ev.userId ? String(ev.userId) : null;
          const actor = uid ? userMap.get(uid) : undefined;
          const details =
            ev.details && typeof ev.details === 'object' ? (ev.details as Record<string, unknown>) : {};
          return {
            id: String(ev._id),
            eventType: String(ev.eventType ?? 'UNKNOWN'),
            outcome: String(ev.outcome ?? 'UNKNOWN'),
            userId: uid,
            actorEmail: actor?.email ?? (typeof details.actorEmail === 'string' ? details.actorEmail : null),
            actorName: actor?.displayName ?? null,
            actorLevel: actor?.adminLevel ?? null,
            clientIp: typeof ev.clientIp === 'string' ? ev.clientIp : null,
            details,
            timestamp: ev.timestamp instanceof Date ? ev.timestamp.toISOString() : new Date().toISOString()
          };
        });

        res.status(200).json({ data: serialized });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
