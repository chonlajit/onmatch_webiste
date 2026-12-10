import { Db, MongoError, ObjectId } from 'mongodb';
import { COLLECTIONS } from '../db/indexes.js';
import { AppError } from '../middleware/errors.js';
import { recordSecurityAuditEvent } from '../auth/audit.js';
import { MediaStorage } from './mediaStorage.js';
import { TargetTranslateLang, TranslationService } from './translationService.js';

export interface AdminActor {
  userId: string;
  clientIp?: string;
}

function toObjectId(id: string): ObjectId {
  if (!ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid resource identifier');
  }
  return new ObjectId(id);
}

function handleDuplicateSlug(err: unknown, label: string): never {
  if (err instanceof MongoError && err.code === 11000) {
    throw new AppError(409, 'DUPLICATE_SLUG', `${label} slug already exists`);
  }
  throw err;
}

function stripServerManagedFields(payload: Record<string, unknown>): Record<string, unknown> {
  const { _id: _omitId, createdAt: _omitCreated, updatedAt: _omitUpdated, ...rest } = payload;
  return rest;
}

export class CmsService {
  private readonly translationService: TranslationService;

  constructor(
    private readonly db: Db,
    private readonly mediaStorage: MediaStorage,
    private readonly auditRetentionDays = 90
  ) {
    this.translationService = new TranslationService(db);
  }

  public async translateTexts(targetLang: TargetTranslateLang, texts: string[]) {
    return this.translationService.translateTexts(targetLang, texts);
  }

  // ==================== PRODUCTS ====================
  public async listPublishedProducts() {
    return this.db
      .collection(COLLECTIONS.PRODUCTS)
      .find({ status: 'published' })
      .sort({ displayOrder: 1, updatedAt: -1 })
      .toArray();
  }

  public async getPublishedProductBySlug(slug: string) {
    const doc = await this.db.collection(COLLECTIONS.PRODUCTS).findOne({ slug, status: 'published' });
    if (!doc) throw new AppError(404, 'NOT_FOUND', 'Product not found');
    return doc;
  }

  public async listAllProducts() {
    return this.db.collection(COLLECTIONS.PRODUCTS).find({}).sort({ displayOrder: 1, updatedAt: -1 }).toArray();
  }

  public async createProduct(payload: Record<string, unknown>, actor: AdminActor) {
    const _id = new ObjectId();
    const cleanPayload = stripServerManagedFields(payload);
    try {
      const created = await this.db.collection(COLLECTIONS.PRODUCTS).findOneAndUpdate(
        { _id },
        { $set: cleanPayload, $currentDate: { createdAt: true, updatedAt: true } },
        { upsert: true, returnDocument: 'after' }
      );
      await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
        eventType: 'CMS_PRODUCT_CREATED',
        outcome: 'SUCCESS',
        userId: actor.userId,
        clientIp: actor.clientIp,
        details: { productId: _id.toHexString(), slug: payload.slug }
      });
      return created;
    } catch (err) {
      handleDuplicateSlug(err, 'Product');
    }
  }

  public async updateProduct(id: string, payload: Record<string, unknown>, actor: AdminActor) {
    const _id = toObjectId(id);
    const cleanPayload = stripServerManagedFields(payload);
    try {
      const updated = await this.db.collection(COLLECTIONS.PRODUCTS).findOneAndUpdate(
        { _id },
        { $set: cleanPayload, $currentDate: { updatedAt: true } },
        { returnDocument: 'after' }
      );
      if (!updated) throw new AppError(404, 'NOT_FOUND', 'Product not found');
      await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
        eventType: 'CMS_PRODUCT_UPDATED',
        outcome: 'SUCCESS',
        userId: actor.userId,
        clientIp: actor.clientIp,
        details: { productId: id }
      });
      return updated;
    } catch (err) {
      handleDuplicateSlug(err, 'Product');
    }
  }

  public async deleteProduct(id: string, actor: AdminActor) {
    const _id = toObjectId(id);
    const res = await this.db.collection(COLLECTIONS.PRODUCTS).deleteOne({ _id });
    if (res.deletedCount === 0) throw new AppError(404, 'NOT_FOUND', 'Product not found');
    await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
      eventType: 'CMS_PRODUCT_DELETED',
      outcome: 'SUCCESS',
      userId: actor.userId,
      clientIp: actor.clientIp,
      details: { productId: id }
    });
  }

  // ==================== LANDING PAGE (SINGLETON) ====================
  public async getLanding() {
    return this.db.collection(COLLECTIONS.LANDING_PAGES).findOne({ key: 'corporate_landing' });
  }

  public async upsertLanding(payload: Record<string, unknown>, actor: AdminActor) {
    const cleanPayload = stripServerManagedFields(payload);
    const updated = await this.db.collection(COLLECTIONS.LANDING_PAGES).findOneAndUpdate(
      { key: 'corporate_landing' },
      { $set: { key: 'corporate_landing', ...cleanPayload }, $currentDate: { updatedAt: true } },
      { upsert: true, returnDocument: 'after' }
    );
    await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
      eventType: 'CMS_LANDING_UPDATED',
      outcome: 'SUCCESS',
      userId: actor.userId,
      clientIp: actor.clientIp
    });
    return updated;
  }

  // ==================== COMPANY INFO (SINGLETON) ====================
  public async getCompanyInfo() {
    return this.db.collection(COLLECTIONS.COMPANY_INFO).findOne({ key: 'company_profile' });
  }

  public async upsertCompanyInfo(payload: Record<string, unknown>, actor: AdminActor) {
    const cleanPayload = stripServerManagedFields(payload);
    const updated = await this.db.collection(COLLECTIONS.COMPANY_INFO).findOneAndUpdate(
      { key: 'company_profile' },
      { $set: { key: 'company_profile', ...cleanPayload }, $currentDate: { updatedAt: true } },
      { upsert: true, returnDocument: 'after' }
    );
    await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
      eventType: 'CMS_COMPANY_UPDATED',
      outcome: 'SUCCESS',
      userId: actor.userId,
      clientIp: actor.clientIp
    });
    return updated;
  }

  // ==================== NEWS POSTS ====================
  public async listPublishedNews() {
    return this.db
      .collection(COLLECTIONS.NEWS_POSTS)
      .find({ status: 'published' })
      .sort({ displayOrder: 1, publishDate: -1 })
      .toArray();
  }

  public async getPublishedNewsBySlug(slug: string) {
    const doc = await this.db.collection(COLLECTIONS.NEWS_POSTS).findOne({ slug, status: 'published' });
    if (!doc) throw new AppError(404, 'NOT_FOUND', 'News post not found');
    return doc;
  }

  public async listAllNews() {
    return this.db.collection(COLLECTIONS.NEWS_POSTS).find({}).sort({ displayOrder: 1, publishDate: -1 }).toArray();
  }

  public async createNews(payload: Record<string, unknown>, actor: AdminActor) {
    const _id = new ObjectId();
    const cleanPayload = stripServerManagedFields(payload);
    try {
      const created = await this.db.collection(COLLECTIONS.NEWS_POSTS).findOneAndUpdate(
        { _id },
        { $set: cleanPayload, $currentDate: { createdAt: true, updatedAt: true } },
        { upsert: true, returnDocument: 'after' }
      );
      await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
        eventType: 'CMS_NEWS_CREATED',
        outcome: 'SUCCESS',
        userId: actor.userId,
        clientIp: actor.clientIp,
        details: { newsId: _id.toHexString(), slug: payload.slug }
      });
      return created;
    } catch (err) {
      handleDuplicateSlug(err, 'News');
    }
  }

  public async updateNews(id: string, payload: Record<string, unknown>, actor: AdminActor) {
    const _id = toObjectId(id);
    const cleanPayload = stripServerManagedFields(payload);
    try {
      const updated = await this.db.collection(COLLECTIONS.NEWS_POSTS).findOneAndUpdate(
        { _id },
        { $set: cleanPayload, $currentDate: { updatedAt: true } },
        { returnDocument: 'after' }
      );
      if (!updated) throw new AppError(404, 'NOT_FOUND', 'News post not found');
      await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
        eventType: 'CMS_NEWS_UPDATED',
        outcome: 'SUCCESS',
        userId: actor.userId,
        clientIp: actor.clientIp,
        details: { newsId: id }
      });
      return updated;
    } catch (err) {
      handleDuplicateSlug(err, 'News');
    }
  }

  public async deleteNews(id: string, actor: AdminActor) {
    const _id = toObjectId(id);
    const res = await this.db.collection(COLLECTIONS.NEWS_POSTS).deleteOne({ _id });
    if (res.deletedCount === 0) throw new AppError(404, 'NOT_FOUND', 'News post not found');
    await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
      eventType: 'CMS_NEWS_DELETED',
      outcome: 'SUCCESS',
      userId: actor.userId,
      clientIp: actor.clientIp,
      details: { newsId: id }
    });
  }

  // ==================== MEDIA ASSETS (DEC-02 / DEC-11) ====================
  public async uploadMedia(buffer: Buffer, mimeType: string, originalName: string, actor: AdminActor) {
    const stored = await this.mediaStorage.save(buffer, mimeType);
    const _id = new ObjectId();
    const doc = await this.db.collection(COLLECTIONS.MEDIA_ASSETS).findOneAndUpdate(
      { _id },
      [
        {
          $set: {
            storageKey: stored.storageKey,
            url: stored.publicUrl,
            mimeType: stored.mimeType,
            kind: stored.kind,
            sizeBytes: stored.sizeBytes,
            originalName: originalName.slice(0, 200),
            uploadedBy: actor.userId,
            createdAt: '$$NOW'
          }
        }
      ],
      { upsert: true, returnDocument: 'after' }
    );
    await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
      eventType: 'CMS_MEDIA_UPLOADED',
      outcome: 'SUCCESS',
      userId: actor.userId,
      clientIp: actor.clientIp,
      details: { mediaId: _id.toHexString(), mimeType: stored.mimeType, sizeBytes: stored.sizeBytes }
    });
    return doc;
  }

  public async listMedia() {
    return this.db.collection(COLLECTIONS.MEDIA_ASSETS).find({}).sort({ createdAt: -1 }).toArray();
  }

  public async deleteMedia(id: string, actor: AdminActor) {
    const _id = toObjectId(id);
    const doc = await this.db.collection(COLLECTIONS.MEDIA_ASSETS).findOneAndDelete({ _id });
    if (!doc) throw new AppError(404, 'NOT_FOUND', 'Media asset not found');
    if (typeof doc.storageKey === 'string') {
      await this.mediaStorage.delete(doc.storageKey);
    }
    await recordSecurityAuditEvent(this.db, this.auditRetentionDays, {
      eventType: 'CMS_MEDIA_DELETED',
      outcome: 'SUCCESS',
      userId: actor.userId,
      clientIp: actor.clientIp,
      details: { mediaId: id }
    });
  }

  // ==================== ANALYTICS & CONTACT INQUIRIES ====================
  public async recordAnalyticsEvent(payload: Record<string, unknown>, clientIp?: string) {
    const cleanPayload = stripServerManagedFields(payload);
    await this.db.collection(COLLECTIONS.ANALYTICS_EVENTS).updateOne(
      { _id: new ObjectId() },
      { $set: { ...cleanPayload, clientIp: clientIp ?? null }, $currentDate: { timestamp: true } },
      { upsert: true }
    );
  }

  public async listAnalyticsEvents(limit = 1500) {
    const safeLimit = Math.min(3000, Math.max(1, Math.floor(limit)));
    return this.db
      .collection(COLLECTIONS.ANALYTICS_EVENTS)
      .find({}, { projection: { clientIp: 0 } })
      .sort({ timestamp: -1 })
      .limit(safeLimit)
      .toArray();
  }

  public async getAnalyticsSummary() {
    const byType = await this.db
      .collection(COLLECTIONS.ANALYTICS_EVENTS)
      .aggregate([{ $group: { _id: '$eventType', count: { $sum: 1 } } }])
      .toArray();
    const byProduct = await this.db
      .collection(COLLECTIONS.ANALYTICS_EVENTS)
      .aggregate([
        { $match: { productSlug: { $exists: true, $ne: null } } },
        { $group: { _id: '$productSlug', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
      .toArray();
    return { byType, byProduct };
  }

  public async recordContactInquiry(payload: Record<string, unknown>, clientIp?: string) {
    const _id = new ObjectId();
    await this.db.collection(COLLECTIONS.CONTACT_INQUIRIES).updateOne(
      { _id },
      [{ $set: { ...payload, clientIp: clientIp ?? null, status: 'new', createdAt: '$$NOW' } }],
      { upsert: true }
    );
    return { id: _id.toHexString() };
  }
}
