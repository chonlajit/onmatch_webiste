import { mkdtemp, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { isSafeUrl, productPayloadSchema, newsPayloadSchema, contactInquirySchema } from '../cms/validation.js';
import { LocalDiskMediaStorage, MAX_IMAGE_BYTES, validateMediaUpload } from '../cms/mediaStorage.js';
import { parseConfig } from '../config/env.js';
import { connectMongo, MongoHandle } from '../db/mongo.js';
import { initializeDatabaseSchema } from '../db/indexes.js';
import { CmsService } from '../cms/cmsService.js';

const RUN_MONGO = process.env.RUN_MONGO_TESTS === '1';

describe('Phase M CMS Validation & MediaStorage Unit Tests (NFR-003/004, DEC-02/11)', () => {
  it('blocks unsafe URL schemes (javascript:, data:, vbscript:) per NFR-004', () => {
    expect(isSafeUrl('https://onmatch.co.th/products/car-match')).toBe(true);
    expect(isSafeUrl('/uploads/abc.png')).toBe(true);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('vbscript:msgbox(1)')).toBe(false);

    expect(
      productPayloadSchema.safeParse({
        slug: 'car-match',
        name: 'CAR MATCH',
        heroImage: 'javascript:alert(1)'
      }).success
    ).toBe(false);
  });

  it('validates News & Contact schemas strictly', () => {
    expect(
      newsPayloadSchema.safeParse({
        slug: 'launch-2026',
        titleTh: 'เปิดตัว ONMATCH',
        publishDate: '2026-12-03',
        status: 'published'
      }).success
    ).toBe(true);
    expect(contactInquirySchema.safeParse({ name: 'A', email: 'not-an-email', subject: 'Hi', message: 'Test' }).success).toBe(false);
  });

  it('blocks SVG uploads and oversized images, and saves/deletes valid PNG via LocalDiskMediaStorage', async () => {
    expect(() => validateMediaUpload(Buffer.from('<svg></svg>'), 'image/svg+xml')).toThrow(/UNSUPPORTED_MEDIA_TYPE|Unsupported/i);
    expect(() => validateMediaUpload(Buffer.alloc(MAX_IMAGE_BYTES + 1), 'image/png')).toThrow(/exceeds maximum/i);

    const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'onmatch-media-'));
    try {
      const storage = new LocalDiskMediaStorage(tmpDir, '/uploads');
      const saved = await storage.save(Buffer.from([0x89, 0x50, 0x4e, 0x47]), 'image/png');
      expect(saved.kind).toBe('image');
      expect(saved.publicUrl).toMatch(/^\/uploads\/[a-f0-9-]+\.png$/);
      const st = await stat(path.join(tmpDir, saved.storageKey));
      expect(st.size).toBe(4);
      await storage.delete(saved.storageKey);
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});

describe.skipIf(!RUN_MONGO)('Phase M CMS Live MongoDB 8.2 Integration Tests', () => {
  let mongo: MongoHandle;
  let cmsService: CmsService;
  let tmpUploadDir: string;

  beforeAll(async () => {
    tmpUploadDir = await mkdtemp(path.join(os.tmpdir(), 'onmatch-cms-uploads-'));
    const config = parseConfig({
      NODE_ENV: 'test',
      PORT: '4000',
      MONGODB_URI: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27099/onmatch_cms_test?replicaSet=rs0',
      MONGODB_DB_NAME: 'onmatch_cms_test',
      CORS_ALLOWED_ORIGINS: 'https://admin.example.com',
      TRUST_PROXY_CONFIG: 'false'
    });
    mongo = await connectMongo(config);
    await mongo.db.dropDatabase();
    await initializeDatabaseSchema(mongo.db);
    cmsService = new CmsService(mongo.db, new LocalDiskMediaStorage(tmpUploadDir, '/uploads'), 90);
  });

  afterAll(async () => {
    if (mongo) {
      await mongo.db.dropDatabase().catch(() => undefined);
      await mongo.close();
    }
    if (tmpUploadDir) {
      await rm(tmpUploadDir, { recursive: true, force: true });
    }
  });

  it('handles Products CRUD, duplicate slug 409, Landing/Company singletons, News, Media, Analytics, and Contact', async () => {
    const actor = { userId: 'admin-1', clientIp: '127.0.0.1' };

    // Product create + duplicate slug rejection
    const p1 = await cmsService.createProduct({ slug: 'car-match', name: 'CAR MATCH', status: 'published', displayOrder: 1 }, actor);
    expect(p1?.slug).toBe('car-match');
    await expect(cmsService.createProduct({ slug: 'car-match', name: 'DUP', status: 'draft', displayOrder: 2 }, actor)).rejects.toMatchObject({
      statusCode: 409,
      code: 'DUPLICATE_SLUG'
    });

    const pubProducts = await cmsService.listPublishedProducts();
    expect(pubProducts).toHaveLength(1);

    // Landing & Company singletons
    const landing = await cmsService.upsertLanding({ hero: { title: 'ONMATCH' }, about: {}, mission: {}, products: {}, news: {}, contact: {} }, actor);
    expect((landing?.hero as Record<string, unknown>)?.title).toBe('ONMATCH');

    const company = await cmsService.upsertCompanyInfo({ profile: { nameEn: 'ONMATCH' }, contact: {}, socialLinks: [], externalLinks: [] }, actor);
    expect((company?.profile as Record<string, unknown>)?.nameEn).toBe('ONMATCH');

    // News create & public query
    const n1 = await cmsService.createNews({ slug: 'news-1', titleTh: 'ข่าว 1', status: 'published', publishDate: '2026-12-03', displayOrder: 1 }, actor);
    expect(n1?.slug).toBe('news-1');
    expect(await cmsService.listPublishedNews()).toHaveLength(1);

    // Media upload & delete
    const asset = await cmsService.uploadMedia(Buffer.from([0x89, 0x50, 0x4e, 0x47]), 'image/png', 'banner.png', actor);
    expect(asset?.url).toMatch(/^\/uploads\/[a-f0-9-]+\.png$/);
    await cmsService.deleteMedia(String(asset?._id), actor);

    // Analytics & Contact inquiry persistence
    await cmsService.recordAnalyticsEvent({ eventType: 'product_view', pagePath: '/products/car-match', productSlug: 'car-match' }, '127.0.0.1');
    const summary = await cmsService.getAnalyticsSummary();
    expect(summary.byType[0]?._id).toBe('product_view');

    const inquiry = await cmsService.recordContactInquiry({ name: 'Test', email: 'test@example.com', subject: 'Hello', message: 'World' }, '127.0.0.1');
    expect(inquiry.id).toBeTruthy();
  });
});
