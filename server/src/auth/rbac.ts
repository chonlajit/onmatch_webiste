import { NextFunction, Response } from 'express';
import { Db, ObjectId, ReadPreference } from 'mongodb';
import { COLLECTIONS } from '../db/indexes.js';
import { AuthenticatedRequest } from './authMiddleware.js';

export type AdminLevel = 'super_admin' | 'sub_admin';

export const ADMIN_PERMISSIONS = [
  'dashboard',
  'products',
  'landing',
  'company',
  'news',
  'analytics'
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export interface ResolvedAdminUser {
  id: string;
  email: string;
  displayName: string;
  adminLevel: AdminLevel;
  permissions: AdminPermission[];
  accountStatus: string;
}

export interface RbacRequest extends AuthenticatedRequest {
  adminUser?: ResolvedAdminUser;
}

export function normalizePermissions(raw: unknown): AdminPermission[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<string>(ADMIN_PERMISSIONS);
  return Array.from(
    new Set(raw.filter((item): item is AdminPermission => typeof item === 'string' && valid.has(item)))
  );
}

export function resolveAdminLevel(rawLevel: unknown): AdminLevel {
  if (rawLevel === 'sub_admin') return 'sub_admin';
  // Legacy single admin documents without adminLevel are treated as the singleton super_admin
  return 'super_admin';
}

/**
 * Ensures the legacy sole admin account is explicitly stamped as `super_admin`
 * if no super_admin exists yet, enforcing the singleton super_admin invariant.
 */
export async function ensureSingleSuperAdmin(db: Db): Promise<void> {
  const col = db.collection(COLLECTIONS.ADMIN_USERS);
  const existingSuper = await col.findOne(
    { adminLevel: 'super_admin' },
    { projection: { _id: 1 }, readPreference: ReadPreference.primary }
  );
  if (existingSuper) return;

  const oldestAdmin = await col.findOne(
    { adminLevel: { $ne: 'sub_admin' } },
    { sort: { createdAt: 1, _id: 1 }, readPreference: ReadPreference.primary }
  );
  if (!oldestAdmin) return;

  await col
    .updateOne(
      { _id: oldestAdmin._id, adminLevel: { $exists: false } },
      { $set: { adminLevel: 'super_admin', permissions: [...ADMIN_PERMISSIONS] } }
    )
    .catch(() => undefined);
}

export async function loadActiveAdminUser(db: Db, userIdHex: string): Promise<ResolvedAdminUser | null> {
  if (!ObjectId.isValid(userIdHex)) return null;
  const doc = await db.collection(COLLECTIONS.ADMIN_USERS).findOne(
    { _id: new ObjectId(userIdHex) },
    { readPreference: ReadPreference.primary }
  );
  if (!doc || doc.accountStatus !== 'active') return null;

  const adminLevel = resolveAdminLevel(doc.adminLevel);
  const permissions: AdminPermission[] =
    adminLevel === 'super_admin' ? [...ADMIN_PERMISSIONS] : normalizePermissions(doc.permissions);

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
    permissions,
    accountStatus: String(doc.accountStatus)
  };
}

/**
 * Express middleware factory enforcing live RBAC against `admin_users`.
 * - If `required` is `'super_admin'`, only the singleton super_admin is permitted.
 * - If `required` is an array of permissions, the user must be `super_admin` OR hold at least one listed permission.
 * - If `db` is undefined (isolated unit tests without DB), passes through cleanly after JWT auth.
 */
export function createRequirePermission(
  db: Db | undefined,
  required: 'super_admin' | AdminPermission | AdminPermission[]
) {
  return async function requirePermission(req: RbacRequest, res: Response, next: NextFunction): Promise<void> {
    if (!req.adminClaims?.sub) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
      return;
    }

    if (!db) {
      next();
      return;
    }

    try {
      const adminUser = req.adminUser ?? (await loadActiveAdminUser(db, req.adminClaims.sub));
      if (!adminUser) {
        res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Account is inactive or not found' } });
        return;
      }

      req.adminUser = adminUser;

      if (adminUser.adminLevel === 'super_admin') {
        next();
        return;
      }

      if (required === 'super_admin') {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'Super Admin privileges required' }
        });
        return;
      }

      const requiredList = Array.isArray(required) ? required : [required];
      const allowed = requiredList.some((perm) => adminUser.permissions.includes(perm));
      if (!allowed) {
        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'Insufficient permissions for this module' }
        });
        return;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
