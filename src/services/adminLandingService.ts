/**
 * ONMATCH Admin Landing Page Service (Local Development Mock Persistence)
 *
 * Maintains separate `draft` and `published` snapshots so Admin edits and
 * Live Preview never affect the Public Website until explicitly published.
 *
 * SECURITY BOUNDARY NOTICE:
 * Local development mock persistence only (localStorage). Not an authentication
 * or production database layer.
 */

import { DEFAULT_LANDING_CONTENT } from '../data/landing';
import {
  LandingCmsRecord,
  LandingPageContent,
  LandingSectionConfig,
  LandingSectionId,
} from '../types/landing';
import { authClient } from './authClient';
import { mergeLandingWithDefaults } from './defaultContentMerge';

const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

export const LANDING_CONTENT_STORAGE_KEY = 'onmatch_landing_content_v1';
export const LANDING_CONTENT_CHANGED_EVENT = 'onmatch:landing-content-changed';

export interface LandingValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export type LandingMutationResult =
  | { ok: true; data: LandingCmsRecord }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export const DEFAULT_LANDING_SECTIONS: ReadonlyArray<LandingSectionConfig> = [
  { id: 'hero', enabled: true, displayOrder: 1 },
  { id: 'about', enabled: true, displayOrder: 2 },
  { id: 'mission', enabled: true, displayOrder: 3 },
  { id: 'products', enabled: true, displayOrder: 4 },
  { id: 'news', enabled: true, displayOrder: 5 },
];

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function ensureLandingSections(
  sections?: LandingSectionConfig[]
): LandingSectionConfig[] {
  const existingMap = new Map<LandingSectionId, LandingSectionConfig>();
  if (Array.isArray(sections)) {
    sections.forEach((sec) => {
      if (sec && typeof sec.id === 'string') {
        existingMap.set(sec.id, sec);
      }
    });
  }

  return DEFAULT_LANDING_SECTIONS.map((def) => {
    const existing = existingMap.get(def.id);
    if (!existing) return { ...def };
    return {
      id: def.id,
      enabled: existing.enabled !== false,
      displayOrder:
        typeof existing.displayOrder === 'number' && Number.isFinite(existing.displayOrder)
          ? existing.displayOrder
          : def.displayOrder,
    };
  }).sort((a, b) => a.displayOrder - b.displayOrder);
}

function buildDefaultLandingContent(): LandingPageContent {
  const base = cloneData(DEFAULT_LANDING_CONTENT);
  return {
    ...base,
    hero: {
      ...base.hero,
      backgroundImage: base.hero.backgroundImage || '/images/landingpage/hero__background-image.png',
      overlayImage: base.hero.overlayImage || '/images/landingpage/hero__contrast-overlay.png',
      secondaryCtaText: base.hero.secondaryCtaText || 'Learn more →',
    },
    about: {
      ...base.about,
      image: base.about.image || '/images/landingpage/aboutus/about__image.png',
      narrativeHeading:
        base.about.narrativeHeading || 'ผู้นำด้านการสร้างสรรค์แพลตฟอร์มจับคู่อัจฉริยะ',
      narrativeSubBrand: base.about.narrativeSubBrand || 'ONMATCH CORPORATION',
      narrativeText:
        base.about.narrativeText ||
        'เราเชื่อมั่นว่าเทคโนโลยีที่ดีที่สุดคือเทคโนโลยีที่ช่วยให้ชีวิตของผู้คนง่ายขึ้น ปลอดภัยขึ้น และมีประสิทธิภาพสูงสุด แพลตฟอร์มของเราจึงถูกออกแบบด้วยมาตรฐานระดับสากล เพื่อเชื่อมต่อทุกความเป็นไปได้ในสังคมดิจิทัล',
      visionHeading: base.about.visionHeading || 'วิสัยทัศน์สู่อนาคต',
      visionSubBrand: base.about.visionSubBrand || 'VISION & COMMITMENT',
      visionTitle:
        base.about.visionTitle || 'Connecting People, Opportunities, and Tomorrow',
      visionText:
        base.about.visionText ||
        'มุ่งมั่นพัฒนาและขยายขอบเขตการให้บริการในทุกมิติของชีวิตอย่างไม่หยุดยั้ง เพื่อเป็นโครงสร้างพื้นฐานดิจิทัลที่ทุกคนสามารถเข้าถึงและไว้วางใจได้ในทุกช่วงเวลา',
      ecosystemBadge: base.about.ecosystemBadge || 'ONMATCH ECOSYSTEM',
      ecosystemDesc:
        base.about.ecosystemDesc ||
        'ครอบคลุมความต้องการในชีวิตประจำวัน ด้วยแพลตฟอร์มจับคู่ดิจิทัลที่ใช้งานง่าย รวดเร็ว และโปร่งใส',
      commitmentTitle: base.about.commitmentTitle || 'ความมุ่งมั่นของเราต่อผู้ใช้งาน',
      commitmentText:
        base.about.commitmentText ||
        'เราให้ความสำคัญสูงสุดกับความปลอดภัย ความถูกต้องของข้อมูล และความพึงพอใจของผู้ใช้งานทุกคน พร้อมทีมงานดูแลและพัฒนาระบบตลอด 24 ชั่วโมง',
    },
    products: {
      ...base.products,
      selectedProductSlugs: base.products.selectedProductSlugs ?? [],
    },
    sections: ensureLandingSections(base.sections),
  };
}

function mergeLandingContent(raw: unknown): LandingPageContent {
  const defaults = buildDefaultLandingContent();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const parsed = raw as Partial<LandingPageContent>;
  return {
    hero: { ...defaults.hero, ...(parsed.hero || {}) },
    about: {
      ...defaults.about,
      ...(parsed.about || {}),
      statistics:
        Array.isArray(parsed.about?.statistics) && parsed.about.statistics.length > 0
          ? parsed.about.statistics.map((s) => ({
              value: String(s.value ?? ''),
              label: String(s.label ?? ''),
            }))
          : defaults.about.statistics,
    },
    mission: {
      ...defaults.mission,
      ...(parsed.mission || {}),
      pillars:
        Array.isArray(parsed.mission?.pillars) && parsed.mission.pillars.length > 0
          ? parsed.mission.pillars.map((p) => ({
              number: String(p.number ?? ''),
              title: String(p.title ?? ''),
              description: String(p.description ?? ''),
            }))
          : defaults.mission.pillars,
    },
    products: {
      ...defaults.products,
      ...(parsed.products || {}),
      selectedProductSlugs: Array.isArray(parsed.products?.selectedProductSlugs)
        ? parsed.products.selectedProductSlugs.filter(
            (s): s is string => typeof s === 'string' && s.trim().length > 0
          )
        : defaults.products.selectedProductSlugs,
      items: Array.isArray(parsed.products?.items)
        ? parsed.products.items
        : defaults.products.items,
    },
    news: {
      ...defaults.news,
      ...(parsed.news || {}),
      items: Array.isArray(parsed.news?.items) ? parsed.news.items : defaults.news.items,
    },
    contact: { ...defaults.contact, ...(parsed.contact || {}) },
    sections: ensureLandingSections(parsed.sections),
    imageTransforms: parsed.imageTransforms
      ? cloneData(parsed.imageTransforms)
      : defaults.imageTransforms,
    textScales: parsed.textScales
      ? cloneData(parsed.textScales)
      : defaults.textScales,
    translations: parsed.translations
      ? cloneData(parsed.translations)
      : defaults.translations,
  };
}

function createDefaultRecord(): LandingCmsRecord {
  const initial = buildDefaultLandingContent();
  const now = new Date().toISOString();
  return {
    draft: cloneData(initial),
    published: cloneData(initial),
    status: 'published',
    updatedAt: now,
    publishedAt: now,
  };
}

export function validateLandingContent(
  content: LandingPageContent
): LandingValidationResult {
  const errors: Record<string, string> = {};

  if (!content.hero.title.trim()) {
    errors['hero.title'] = 'กรุณาระบุ Hero Headline';
  }
  if (!content.hero.subtitle.trim()) {
    errors['hero.subtitle'] = 'กรุณาระบุ Hero Description';
  }
  if (!content.hero.ctaText.trim()) {
    errors['hero.ctaText'] = 'กรุณาระบุข้อความปุ่ม CTA';
  }
  if (!content.about.title.trim()) {
    errors['about.title'] = 'กรุณาระบุหัวข้อ About Us';
  }
  if (!content.about.description.trim()) {
    errors['about.description'] = 'กรุณาระบุคำอธิบาย About Us';
  }
  if (!content.products.title.trim()) {
    errors['products.title'] = 'กรุณาระบุหัวข้อส่วน Products';
  }
  if (!content.news.title.trim()) {
    errors['news.title'] = 'กรุณาระบุหัวข้อส่วน News';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function dispatchLandingChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LANDING_CONTENT_CHANGED_EVENT));
  }
}

let landingRecordCache: LandingCmsRecord | null = null;

function readCachedRecord(): LandingCmsRecord {
  if (!landingRecordCache) {
    landingRecordCache = createDefaultRecord();
  }
  return cloneData(landingRecordCache);
}

function setCachedRecord(record: LandingCmsRecord): LandingCmsRecord {
  landingRecordCache = cloneData(record);
  dispatchLandingChanged();
  return cloneData(landingRecordCache);
}

async function persistLandingToServer(record: LandingCmsRecord): Promise<boolean> {
  const payload = {
    ...record.published,
    draft: record.draft,
    published: record.published,
    status: record.status,
    publishedAt: record.publishedAt,
  };
  const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/landing`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

class AdminLandingService {
  async hydrateFromServer(): Promise<LandingCmsRecord> {
    try {
      const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/landing`);
      if (!res.ok) return readCachedRecord();
      const body = (await res.json()) as { data?: Record<string, unknown> | null };
      const raw = body.data;
      if (!raw) {
        return setCachedRecord(createDefaultRecord());
      }
      const published = mergeLandingWithDefaults(raw.published ?? raw);
      const draft = mergeLandingWithDefaults(raw.draft ?? published);
      return setCachedRecord({
        draft,
        published,
        status: raw.status === 'draft' ? 'draft' : 'published',
        updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
        publishedAt: typeof raw.publishedAt === 'string' ? raw.publishedAt : undefined,
      });
    } catch (err) {
      console.warn('[AdminLandingService] Failed to hydrate landing content from server:', err);
      return readCachedRecord();
    }
  }

  getRecord(): LandingCmsRecord {
    return readCachedRecord();
  }

  getPublishedLandingContent(): LandingPageContent {
    return cloneData(readCachedRecord().published);
  }

  getDraftLandingContent(): LandingPageContent {
    return cloneData(readCachedRecord().draft);
  }

  async saveDraft(input: LandingPageContent): Promise<LandingMutationResult> {
    const normalized = mergeLandingContent(input);
    const validation = validateLandingContent(normalized);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนก่อนบันทึก Draft',
        fieldErrors: validation.errors,
      };
    }

    const current = readCachedRecord();
    const nextRecord: LandingCmsRecord = {
      ...current,
      draft: cloneData(normalized),
      status: 'draft',
      updatedAt: new Date().toISOString(),
    };

    try {
      const ok = await persistLandingToServer(nextRecord);
      if (!ok) {
        return { ok: false, error: 'ไม่สามารถบันทึก Draft ลงฐานข้อมูลได้' };
      }
      return { ok: true, data: setCachedRecord(nextRecord) };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อบันทึก Draft ได้' };
    }
  }

  async publishDraft(input: LandingPageContent): Promise<LandingMutationResult> {
    const normalized = mergeLandingContent(input);
    const validation = validateLandingContent(normalized);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนก่อนเผยแพร่ (Publish)',
        fieldErrors: validation.errors,
      };
    }

    const now = new Date().toISOString();
    const nextRecord: LandingCmsRecord = {
      draft: cloneData(normalized),
      published: cloneData(normalized),
      status: 'published',
      updatedAt: now,
      publishedAt: now,
    };

    try {
      const ok = await persistLandingToServer(nextRecord);
      if (!ok) {
        return { ok: false, error: 'ไม่สามารถเผยแพร่ข้อมูล Landing Page ลงฐานข้อมูลได้' };
      }
      return { ok: true, data: setCachedRecord(nextRecord) };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อเผยแพร่ข้อมูลได้' };
    }
  }

  async resetToDefaults(): Promise<LandingCmsRecord> {
    const def = createDefaultRecord();
    try {
      await persistLandingToServer(def);
    } catch {
      // Keep local view reset even if offline
    }
    return setCachedRecord(def);
  }
}

export const adminLandingService = new AdminLandingService();
