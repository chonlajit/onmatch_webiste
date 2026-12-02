/**
 * ONMATCH Admin News & Updates Service (Local Development Mock Persistence)
 *
 * SECURITY BOUNDARY NOTICE:
 * Local development mock persistence only (localStorage). Not an authentication
 * or production database layer.
 */

import { DEFAULT_LANDING_CONTENT } from '../data/landing';
import {
  NewsEntity,
  NewsExternalLink,
  NewsExternalLinkType,
  NewsImageItem,
  NewsStatus,
} from '../types/news';
import { isValidHttpUrl } from './adminCompanyService';

export const NEWS_STORAGE_KEY = 'onmatch_news_v1';
export const NEWS_CHANGED_EVENT = 'onmatch:news-changed';

export interface NewsValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export type NewsMutationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const VALID_STATUSES: ReadonlyArray<NewsStatus> = ['draft', 'published', 'archived'];
const VALID_LINK_TYPES: ReadonlyArray<NewsExternalLinkType> = [
  'facebook_post',
  'facebook_page',
  'youtube',
  'external_website',
  'related_article',
  'custom',
];
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function slugifyNewsTitle(input: string): string {
  const ascii = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return ascii || `news-${Date.now().toString(36)}`;
}

function buildDefaultNewsList(): NewsEntity[] {
  const seedDates = ['2026-11-17', '2026-11-10', '2026-11-02'];
  const seedSlugs = [
    'onmatch-master-design-system-v1-1-0',
    'car-match-q4-download-milestone',
    'job-match-ai-match-score-preview',
  ];

  return DEFAULT_LANDING_CONTENT.news.items.map((item, idx) => ({
    id: item.id || `news-${idx + 1}`,
    slug: seedSlugs[idx] || `onmatch-news-${idx + 1}`,
    titleTh: item.title,
    titleEn: '',
    shortDescription: item.summary,
    category: item.category || 'Company Update',
    tags: [item.category || 'ONMATCH'],
    contentTh: `${item.summary}\n\nติดตามความคืบหน้าและประกาศสำคัญจาก ONMATCH ได้อย่างต่อเนื่องผ่านช่องทางอย่างเป็นทางการของบริษัท`,
    contentEn: '',
    coverImage: item.image || '/images/landingpage/news/news-content__image.png',
    additionalImages: [],
    videoUrl: item.videoUrl || '',
    status: 'published',
    publishDate: seedDates[idx] || '2026-11-01',
    displayOrder: idx + 1,
    featured: idx === 0,
    seoTitle: item.title,
    seoDescription: item.summary,
    externalLinks: [],
    updatedAt: '2026-12-01T00:00:00.000Z',
  }));
}

function sanitizeImages(raw: unknown): NewsImageItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((img): img is Partial<NewsImageItem> => Boolean(img && typeof img === 'object'))
    .map((img, idx) => ({
      id: typeof img.id === 'string' && img.id.trim() ? img.id.trim() : `img-${idx + 1}`,
      url: typeof img.url === 'string' ? img.url : '',
      caption: typeof img.caption === 'string' ? img.caption : '',
      displayOrder:
        typeof img.displayOrder === 'number' && Number.isFinite(img.displayOrder)
          ? img.displayOrder
          : idx + 1,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

function sanitizeExternalLinks(raw: unknown): NewsExternalLink[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((l): l is Partial<NewsExternalLink> => Boolean(l && typeof l === 'object'))
    .map((l, idx) => ({
      id: typeof l.id === 'string' && l.id.trim() ? l.id.trim() : `nlink-${idx + 1}`,
      type: VALID_LINK_TYPES.includes(l.type as NewsExternalLinkType)
        ? (l.type as NewsExternalLinkType)
        : 'custom',
      label: typeof l.label === 'string' ? l.label : '',
      url: typeof l.url === 'string' ? l.url : '',
      displayOrder:
        typeof l.displayOrder === 'number' && Number.isFinite(l.displayOrder)
          ? l.displayOrder
          : idx + 1,
      enabled: l.enabled !== false,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

function sanitizeNewsRecord(raw: unknown, fallbackIdx: number): NewsEntity | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as Partial<NewsEntity>;
  if (typeof rec.id !== 'string' || !rec.id.trim()) return null;
  if (typeof rec.slug !== 'string' || !SLUG_REGEX.test(rec.slug.trim())) return null;

  return {
    id: rec.id.trim(),
    slug: rec.slug.trim().toLowerCase(),
    titleTh: typeof rec.titleTh === 'string' ? rec.titleTh : '',
    titleEn: typeof rec.titleEn === 'string' ? rec.titleEn : '',
    shortDescription: typeof rec.shortDescription === 'string' ? rec.shortDescription : '',
    category: typeof rec.category === 'string' ? rec.category : 'Company Update',
    tags: Array.isArray(rec.tags)
      ? rec.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
      : [],
    contentTh: typeof rec.contentTh === 'string' ? rec.contentTh : '',
    contentEn: typeof rec.contentEn === 'string' ? rec.contentEn : '',
    coverImage:
      typeof rec.coverImage === 'string' && rec.coverImage.trim()
        ? rec.coverImage
        : '/images/landingpage/news/news-content__image.png',
    additionalImages: sanitizeImages(rec.additionalImages),
    videoUrl: typeof rec.videoUrl === 'string' ? rec.videoUrl : '',
    status: VALID_STATUSES.includes(rec.status as NewsStatus)
      ? (rec.status as NewsStatus)
      : 'draft',
    publishDate:
      typeof rec.publishDate === 'string' && rec.publishDate
        ? rec.publishDate
        : new Date().toISOString().slice(0, 10),
    displayOrder:
      typeof rec.displayOrder === 'number' && Number.isFinite(rec.displayOrder)
        ? rec.displayOrder
        : fallbackIdx + 1,
    featured: Boolean(rec.featured),
    seoTitle: typeof rec.seoTitle === 'string' ? rec.seoTitle : '',
    seoDescription: typeof rec.seoDescription === 'string' ? rec.seoDescription : '',
    externalLinks: sanitizeExternalLinks(rec.externalLinks),
    updatedAt:
      typeof rec.updatedAt === 'string' && rec.updatedAt
        ? rec.updatedAt
        : new Date().toISOString(),
  };
}

function sortNewsList(items: NewsEntity[]): NewsEntity[] {
  return [...items].sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return b.publishDate.localeCompare(a.publishDate);
  });
}

function dispatchNewsChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NEWS_CHANGED_EVENT));
  }
}

function readStorageNews(): NewsEntity[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return sortNewsList(buildDefaultNewsList());
  }

  try {
    const raw = window.localStorage.getItem(NEWS_STORAGE_KEY);
    if (!raw) {
      const defaults = sortNewsList(buildDefaultNewsList());
      window.localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored news payload is not an array');
    }

    const valid = parsed
      .map((item, idx) => sanitizeNewsRecord(item, idx))
      .filter((item): item is NewsEntity => item !== null);

    return sortNewsList(valid.map((item) => cloneData(item)));
  } catch (err) {
    console.warn('[AdminNewsService] Corrupted localStorage detected, restoring defaults:', err);
    const defaults = sortNewsList(buildDefaultNewsList());
    try {
      window.localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(defaults));
    } catch {
      // Ignore storage quota errors
    }
    return defaults;
  }
}

function writeStorageNews(items: NewsEntity[]): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const sorted = sortNewsList(items.map((item) => cloneData(item)));
    window.localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(sorted));
    dispatchNewsChanged();
    return true;
  } catch (err) {
    console.error('[AdminNewsService] Failed to persist news:', err);
    return false;
  }
}

export function validateNewsEntity(
  news: NewsEntity,
  existingList: NewsEntity[],
  excludeId?: string
): NewsValidationResult {
  const errors: Record<string, string> = {};

  if (!news.titleTh.trim() && !news.titleEn.trim()) {
    errors.titleTh = 'กรุณาระบุหัวข้อข่าวอย่างน้อย 1 ภาษา (ไทยหรืออังกฤษ)';
  }

  const normalizedSlug = news.slug.trim().toLowerCase();
  if (!normalizedSlug) {
    errors.slug = 'กรุณาระบุ URL Slug (เช่น onmatch-launch-2026)';
  } else if (!SLUG_REGEX.test(normalizedSlug)) {
    errors.slug = 'Slug ต้องใช้เฉพาะตัวอักษรภาษาอังกฤษพิมพ์เล็ก ตัวเลข และขีดกลาง (-) เท่านั้น';
  } else {
    const duplicate = existingList.find(
      (item) => item.slug.toLowerCase() === normalizedSlug && item.id !== excludeId
    );
    if (duplicate) {
      errors.slug = `Slug "${normalizedSlug}" ถูกใช้งานแล้วโดยข่าว "${duplicate.titleTh || duplicate.titleEn}"`;
    }
  }

  if (!news.shortDescription.trim()) {
    errors.shortDescription = 'กรุณาระบุคำอธิบายสั้น (Short Description)';
  }

  if (!news.contentTh.trim() && !news.contentEn.trim()) {
    errors.contentTh = 'กรุณาระบุเนื้อหาข่าว (Article Content)';
  }

  if (!news.publishDate.trim()) {
    errors.publishDate = 'กรุณาระบุวันที่เผยแพร่ (Publish Date)';
  }

  if (!Number.isFinite(news.displayOrder) || news.displayOrder < 0) {
    errors.displayOrder = 'ลำดับการแสดงผลต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
  }

  if (
    news.videoUrl.trim() &&
    !news.videoUrl.trim().startsWith('/') &&
    !isValidHttpUrl(news.videoUrl)
  ) {
    errors.videoUrl = 'Video URL ต้องเป็น path (เช่น /videos/...) หรือขึ้นต้นด้วย http:// / https://';
  }

  news.externalLinks.forEach((link, idx) => {
    if (!link.label.trim()) {
      errors[`externalLinks.${idx}.label`] = 'กรุณาระบุข้อความปุ่มลิงก์ (Display Label)';
    }
    if (!isValidHttpUrl(link.url)) {
      errors[`externalLinks.${idx}.url`] = 'URL ต้องขึ้นต้นด้วย http:// หรือ https://';
    }
  });

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createEmptyNewsDraft(existingList: NewsEntity[]): NewsEntity {
  const maxOrder = existingList.reduce((max, item) => Math.max(max, item.displayOrder), 0);
  const today = new Date().toISOString().slice(0, 10);

  return {
    id: `news-${Date.now().toString(36)}`,
    slug: '',
    titleTh: '',
    titleEn: '',
    shortDescription: '',
    category: 'Company Update',
    tags: [],
    contentTh: '',
    contentEn: '',
    coverImage: '/images/landingpage/news/news-content__image.png',
    additionalImages: [],
    videoUrl: '',
    status: 'draft',
    publishDate: today,
    displayOrder: maxOrder + 1,
    featured: false,
    seoTitle: '',
    seoDescription: '',
    externalLinks: [],
    updatedAt: new Date().toISOString(),
  };
}

class AdminNewsService {
  getAllNews(): NewsEntity[] {
    return readStorageNews();
  }

  getPublishedNews(): NewsEntity[] {
    return readStorageNews().filter((item) => item.status === 'published');
  }

  getNewsById(id: string): NewsEntity | null {
    const found = readStorageNews().find((item) => item.id === id);
    return found ? cloneData(found) : null;
  }

  getNewsBySlug(slug: string): NewsEntity | null {
    const normalized = slug.trim().toLowerCase();
    const found = readStorageNews().find((item) => item.slug.toLowerCase() === normalized);
    return found ? cloneData(found) : null;
  }

  isSlugTaken(slug: string, excludeId?: string): boolean {
    const normalized = slug.trim().toLowerCase();
    return readStorageNews().some(
      (item) => item.slug.toLowerCase() === normalized && item.id !== excludeId
    );
  }

  createNews(input: NewsEntity): NewsMutationResult<NewsEntity> {
    const list = readStorageNews();
    const normalized: NewsEntity = {
      ...cloneData(input),
      id: input.id.trim() || `news-${Date.now().toString(36)}`,
      slug: input.slug.trim().toLowerCase(),
      titleTh: input.titleTh.trim(),
      titleEn: input.titleEn.trim(),
      shortDescription: input.shortDescription.trim(),
      category: input.category.trim() || 'Company Update',
      additionalImages: input.additionalImages
        .filter((img) => img.url.trim().length > 0)
        .map((img, idx) => ({
          ...img,
          url: img.url.trim(),
          caption: (img.caption || '').trim(),
          displayOrder: idx + 1,
        })),
      externalLinks: input.externalLinks.map((link, idx) => ({
        ...link,
        label: link.label.trim(),
        url: link.url.trim(),
        displayOrder: idx + 1,
      })),
      updatedAt: new Date().toISOString(),
    };

    const validation = validateNewsEntity(normalized, list);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'ข้อมูลข่าวไม่ครบถ้วนหรือไม่ถูกต้อง กรุณาตรวจสอบฟิลด์ที่แจ้งเตือน',
        fieldErrors: validation.errors,
      };
    }

    if (!writeStorageNews([...list, normalized])) {
      return { ok: false, error: 'ไม่สามารถบันทึกข่าวลง localStorage ได้' };
    }

    return { ok: true, data: cloneData(normalized) };
  }

  updateNews(id: string, input: NewsEntity): NewsMutationResult<NewsEntity> {
    const list = readStorageNews();
    const targetIdx = list.findIndex((item) => item.id === id);
    if (targetIdx === -1) {
      return { ok: false, error: `ไม่พบข่าวรหัส "${id}" ในระบบ` };
    }

    const existing = list[targetIdx];
    const normalized: NewsEntity = {
      ...cloneData(existing),
      ...cloneData(input),
      id: existing.id,
      slug: input.slug.trim().toLowerCase(),
      titleTh: input.titleTh.trim(),
      titleEn: input.titleEn.trim(),
      shortDescription: input.shortDescription.trim(),
      category: input.category.trim() || 'Company Update',
      additionalImages: input.additionalImages
        .filter((img) => img.url.trim().length > 0)
        .map((img, idx) => ({
          ...img,
          url: img.url.trim(),
          caption: (img.caption || '').trim(),
          displayOrder: idx + 1,
        })),
      externalLinks: input.externalLinks.map((link, idx) => ({
        ...link,
        label: link.label.trim(),
        url: link.url.trim(),
        displayOrder: idx + 1,
      })),
      updatedAt: new Date().toISOString(),
    };

    const validation = validateNewsEntity(normalized, list, existing.id);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'ข้อมูลข่าวไม่ครบถ้วนหรือไม่ถูกต้อง กรุณาตรวจสอบฟิลด์ที่แจ้งเตือน',
        fieldErrors: validation.errors,
      };
    }

    const nextList = [...list];
    nextList[targetIdx] = normalized;
    if (!writeStorageNews(nextList)) {
      return { ok: false, error: 'ไม่สามารถบันทึกการแก้ไขข่าวลง localStorage ได้' };
    }

    return { ok: true, data: cloneData(normalized) };
  }

  updateNewsStatus(id: string, status: NewsStatus): NewsMutationResult<NewsEntity> {
    if (!VALID_STATUSES.includes(status)) {
      return { ok: false, error: 'สถานะข่าวไม่ถูกต้อง' };
    }

    const list = readStorageNews();
    const targetIdx = list.findIndex((item) => item.id === id);
    if (targetIdx === -1) {
      return { ok: false, error: `ไม่พบข่าวรหัส "${id}" ในระบบ` };
    }

    const updated: NewsEntity = {
      ...cloneData(list[targetIdx]),
      status,
      updatedAt: new Date().toISOString(),
    };

    const nextList = [...list];
    nextList[targetIdx] = updated;
    if (!writeStorageNews(nextList)) {
      return { ok: false, error: 'ไม่สามารถอัปเดตสถานะข่าวลง localStorage ได้' };
    }

    return { ok: true, data: cloneData(updated) };
  }

  archiveNews(id: string): NewsMutationResult<NewsEntity> {
    return this.updateNewsStatus(id, 'archived');
  }

  deleteNews(id: string): NewsMutationResult<{ id: string }> {
    const list = readStorageNews();
    const exists = list.some((item) => item.id === id);
    if (!exists) {
      return { ok: false, error: `ไม่พบข่าวรหัส "${id}" ในระบบ` };
    }

    const nextList = list.filter((item) => item.id !== id);
    if (!writeStorageNews(nextList)) {
      return { ok: false, error: 'ไม่สามารถลบข่าวออกจาก localStorage ได้' };
    }

    return { ok: true, data: { id } };
  }

  resetToDefaults(): NewsEntity[] {
    const defaults = sortNewsList(buildDefaultNewsList());
    writeStorageNews(defaults);
    return defaults;
  }
}

export const adminNewsService = new AdminNewsService();
