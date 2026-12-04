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
  NewsStatus,
} from '../types/news';
import { isValidHttpUrl } from './adminCompanyService';
import { authClient } from './authClient';
import { mergeNewsWithDefaults } from './defaultContentMerge';

const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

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

export function getDefaultNewsList(): NewsEntity[] {
  return buildDefaultNewsList();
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

let newsCache: NewsEntity[] = sortNewsList(buildDefaultNewsList());

function readCachedNews(): NewsEntity[] {
  return newsCache.map((item) => cloneData(item));
}

function setCachedNews(items: NewsEntity[]): NewsEntity[] {
  newsCache = sortNewsList(items.map((item) => cloneData(item)));
  dispatchNewsChanged();
  return readCachedNews();
}

function toBackendNewsPayload(item: NewsEntity): Record<string, unknown> {
  const { id: _id, updatedAt: _updatedAt, ...rest } = cloneData(item);
  return rest;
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
  async hydrateFromServer(): Promise<NewsEntity[]> {
    try {
      const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/news`);
      if (!res.ok) return readCachedNews();
      const body = (await res.json()) as { data?: Array<Record<string, unknown>> };
      const mergedBySlug = new Map<string, NewsEntity>();
      for (const def of buildDefaultNewsList()) {
        mergedBySlug.set(def.slug.toLowerCase(), def);
      }
      if (Array.isArray(body.data)) {
        for (const item of body.data) {
          const merged = mergeNewsWithDefaults(item);
          mergedBySlug.set(merged.slug.toLowerCase(), merged);
        }
      }
      return setCachedNews(Array.from(mergedBySlug.values()));
    } catch (err) {
      console.warn('[AdminNewsService] Failed to hydrate news from server:', err);
      return readCachedNews();
    }
  }

  getAllNews(): NewsEntity[] {
    return readCachedNews();
  }

  getPublishedNews(): NewsEntity[] {
    return readCachedNews().filter((item) => item.status === 'published');
  }

  getNewsById(id: string): NewsEntity | null {
    const found = readCachedNews().find((item) => item.id === id);
    return found ? cloneData(found) : null;
  }

  getNewsBySlug(slug: string): NewsEntity | null {
    const normalized = slug.trim().toLowerCase();
    const found = readCachedNews().find((item) => item.slug.toLowerCase() === normalized);
    return found ? cloneData(found) : null;
  }

  isSlugTaken(slug: string, excludeId?: string): boolean {
    const normalized = slug.trim().toLowerCase();
    return readCachedNews().some(
      (item) => item.slug.toLowerCase() === normalized && item.id !== excludeId
    );
  }

  async createNews(input: NewsEntity): Promise<NewsMutationResult<NewsEntity>> {
    const list = readCachedNews();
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

    try {
      const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/news`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toBackendNewsPayload(normalized)),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({})) as { error?: { message?: string } };
        return { ok: false, error: errBody?.error?.message || `บันทึกข่าวไม่สำเร็จ (${res.status})` };
      }
      const body = (await res.json()) as { data: Record<string, unknown> };
      const saved = mergeNewsWithDefaults(body.data);
      setCachedNews([...list.filter((n) => n.slug !== saved.slug), saved]);
      return { ok: true, data: cloneData(saved) };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อบันทึกข่าวได้' };
    }
  }

  async updateNews(id: string, input: NewsEntity): Promise<NewsMutationResult<NewsEntity>> {
    const list = readCachedNews();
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

    try {
      const isPersisted = OBJECT_ID_REGEX.test(existing.id);
      const url = isPersisted
        ? `${API_BASE_URL}/admin/news/${encodeURIComponent(existing.id)}`
        : `${API_BASE_URL}/admin/news`;
      const method = isPersisted ? 'PUT' : 'POST';

      const res = await authClient.fetchWithAuth(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toBackendNewsPayload(normalized)),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({})) as { error?: { message?: string } };
        return { ok: false, error: errBody?.error?.message || `อัปเดตข่าวไม่สำเร็จ (${res.status})` };
      }
      const body = (await res.json()) as { data: Record<string, unknown> };
      const saved = mergeNewsWithDefaults(body.data);
      const nextList = [...list];
      nextList[targetIdx] = saved;
      setCachedNews(nextList);
      return { ok: true, data: cloneData(saved) };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่ออัปเดตข่าวได้' };
    }
  }

  async updateNewsStatus(id: string, status: NewsStatus): Promise<NewsMutationResult<NewsEntity>> {
    if (!VALID_STATUSES.includes(status)) {
      return { ok: false, error: 'สถานะข่าวไม่ถูกต้อง' };
    }

    const existing = this.getNewsById(id);
    if (!existing) {
      return { ok: false, error: `ไม่พบข่าวรหัส "${id}" ในระบบ` };
    }

    return this.updateNews(id, { ...existing, status });
  }

  async archiveNews(id: string): Promise<NewsMutationResult<NewsEntity>> {
    return this.updateNewsStatus(id, 'archived');
  }

  async deleteNews(id: string): Promise<NewsMutationResult<{ id: string }>> {
    const list = readCachedNews();
    const exists = list.some((item) => item.id === id);
    if (!exists) {
      return { ok: false, error: `ไม่พบข่าวรหัส "${id}" ในระบบ` };
    }

    try {
      if (OBJECT_ID_REGEX.test(id)) {
        const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/news/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok && res.status !== 204) {
          return { ok: false, error: `ลบข่าวไม่สำเร็จ (${res.status})` };
        }
      }
      setCachedNews(list.filter((item) => item.id !== id));
      return { ok: true, data: { id } };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อลบข่าวได้' };
    }
  }

  async resetToDefaults(): Promise<NewsEntity[]> {
    return setCachedNews(buildDefaultNewsList());
  }
}

export const adminNewsService = new AdminNewsService();
