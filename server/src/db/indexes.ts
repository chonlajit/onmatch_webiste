import { Db } from 'mongodb';
import { logger } from '../utils/logger.js';

export const COLLECTIONS = {
  ADMIN_USERS: 'admin_users',
  REFRESH_SESSIONS: 'refresh_sessions',
  REFRESH_TOKENS: 'refresh_tokens',
  REFRESH_OPERATIONS: 'refresh_operations',
  SECURITY_AUDIT_EVENTS: 'security_audit_events',
  PRODUCTS: 'products',
  LANDING_PAGES: 'landing_pages',
  COMPANY_INFO: 'company_info',
  NEWS_POSTS: 'news_posts',
  MEDIA_ASSETS: 'media_assets',
  ANALYTICS_EVENTS: 'analytics_events',
  CONTACT_INQUIRIES: 'contact_inquiries'
} as const;

/**
 * Explicitly pre-creates all auth/session collections and indexes prior to serving transactions (F12-DEC-07).
 * Strictly implements Approved Approach B for refresh_operations (3 indexes only — zero Approach C indexes).
 */
export async function initializeDatabaseSchema(db: Db): Promise<void> {
  const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name));

  for (const colName of Object.values(COLLECTIONS)) {
    if (!existing.has(colName)) {
      await db.createCollection(colName);
      logger.info('Pre-created collection', { collection: colName });
    }
  }

  // 1. admin_users (unique email + singleton super_admin partial unique index)
  await db.collection(COLLECTIONS.ADMIN_USERS).createIndexes([
    { key: { email: 1 }, name: 'ux_admin_users_email', unique: true },
    {
      key: { adminLevel: 1 },
      name: 'ux_admin_users_single_super_admin',
      unique: true,
      partialFilterExpression: { adminLevel: 'super_admin' }
    }
  ]);

  // 2. refresh_sessions (DEC-12 v0.5 §5.3)
  await db.collection(COLLECTIONS.REFRESH_SESSIONS).createIndexes([
    { key: { tokenFamilyId: 1 }, name: 'ux_refresh_sessions_family', unique: true },
    { key: { userId: 1, sessionStatus: 1 }, name: 'ix_refresh_sessions_user_status' },
    { key: { cleanupAfter: 1 }, name: 'ttl_refresh_sessions_cleanup', expireAfterSeconds: 0 }
  ]);

  // 3. refresh_tokens (DEC-12 v0.5 §5.3)
  await db.collection(COLLECTIONS.REFRESH_TOKENS).createIndexes([
    { key: { tokenHash: 1 }, name: 'ux_refresh_tokens_hash', unique: true },
    { key: { tokenFamilyId: 1, tokenStatus: 1 }, name: 'ix_refresh_tokens_family_status' },
    { key: { cleanupAfter: 1 }, name: 'ttl_refresh_tokens_cleanup', expireAfterSeconds: 0 }
  ]);

  // 4. refresh_operations (Approved Approach B — exact 3 indexes, zero Approach C indexes)
  await db.collection(COLLECTIONS.REFRESH_OPERATIONS).createIndexes([
    { key: { parentTokenHash: 1 }, name: 'ux_refresh_op_parent', unique: true },
    {
      key: { sessionId: 1 },
      name: 'ux_refresh_op_active_session',
      unique: true,
      partialFilterExpression: { state: { $in: ['IN_PROGRESS', 'INDETERMINATE_PENDING'] } }
    },
    { key: { cleanupAfter: 1 }, name: 'ttl_refresh_op_cleanup', expireAfterSeconds: 0 }
  ]);

  // 5. security_audit_events (DEC-09 v1.0 — immutable 90-day retention)
  await db.collection(COLLECTIONS.SECURITY_AUDIT_EVENTS).createIndexes([
    { key: { eventType: 1, timestamp: -1 }, name: 'ix_audit_events_type_ts' },
    { key: { cleanupAfter: 1 }, name: 'ttl_audit_events_cleanup', expireAfterSeconds: 0 }
  ]);

  // 6. CMS Collections (Phase M — NFR-009 / NFR-016)
  await db.collection(COLLECTIONS.PRODUCTS).createIndexes([
    { key: { slug: 1 }, name: 'ux_products_slug', unique: true },
    { key: { status: 1, displayOrder: 1 }, name: 'ix_products_status_order' }
  ]);

  await db.collection(COLLECTIONS.LANDING_PAGES).createIndex(
    { key: 1 },
    { name: 'ux_landing_key', unique: true }
  );

  await db.collection(COLLECTIONS.COMPANY_INFO).createIndex(
    { key: 1 },
    { name: 'ux_company_key', unique: true }
  );

  await db.collection(COLLECTIONS.NEWS_POSTS).createIndexes([
    { key: { slug: 1 }, name: 'ux_news_slug', unique: true },
    { key: { status: 1, displayOrder: 1, publishDate: -1 }, name: 'ix_news_status_order' }
  ]);

  await db.collection(COLLECTIONS.MEDIA_ASSETS).createIndex(
    { storageKey: 1 },
    { name: 'ux_media_storage_key', unique: true }
  );

  await db.collection(COLLECTIONS.ANALYTICS_EVENTS).createIndexes([
    { key: { eventType: 1, timestamp: -1 }, name: 'ix_analytics_type_ts' },
    { key: { productSlug: 1, timestamp: -1 }, name: 'ix_analytics_slug_ts' }
  ]);

  await db.collection(COLLECTIONS.CONTACT_INQUIRIES).createIndex(
    { createdAt: -1 },
    { name: 'ix_inquiries_created' }
  );

  logger.info('Database collections and indexes initialized cleanly');
}
