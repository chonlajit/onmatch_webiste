/**
 * ONMATCH Admin Company Information Service (Local Development Mock Persistence)
 *
 * Single Source of Truth for corporate profile, contact details, social media,
 * and external links. Consumed by Footer, Contact Page, Landing Page, and Admin CMS.
 *
 * SECURITY BOUNDARY NOTICE:
 * Local development mock persistence only (localStorage). Not an authentication
 * or production database layer.
 */

import {
  CompanyExternalLink,
  CompanyInfo,
  SocialLinkItem,
  SocialPlatform,
} from '../types/company';
import { authClient } from './authClient';

const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

export const COMPANY_INFO_STORAGE_KEY = 'onmatch_company_info_v1';
export const COMPANY_INFO_CHANGED_EVENT = 'onmatch:company-info-changed';

export interface CompanyValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export type CompanyMutationResult =
  | { ok: true; data: CompanyInfo }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const VALID_PLATFORMS: ReadonlyArray<SocialPlatform> = [
  'facebook',
  'instagram',
  'tiktok',
  'youtube',
  'line',
  'linkedin',
  'x',
  'other',
];

/**
 * Seeded strictly from existing website content (Footer.tsx, ContactPage.tsx,
 * data/landing.ts, index.html). Unknown fields remain empty — no fabricated data.
 */
export const DEFAULT_COMPANY_INFO: Readonly<CompanyInfo> = {
  profile: {
    nameTh: 'ONMATCH',
    nameEn: 'ONMATCH Corporation',
    descriptionTh:
      'ระบบนิเวศดิจิทัลแพลตฟอร์มที่เชื่อมโยงผู้คน โอกาส และอนาคตเข้าไว้ด้วยกันอย่างชาญฉลาด รวดเร็ว และปลอดภัย',
    descriptionEn: '',
    logoUrl: '',
    coverImageUrl: '',
    tagline: 'Connecting Possibilities',
    aboutCompany:
      'เราพัฒนาแพลตฟอร์มที่ตอบสนองความต้องการในชีวิตประจำวัน ตั้งแต่การหางาน การค้นหายานยนต์ ไปจนถึงที่อยู่อาศัย ด้วยเทคโนโลยีอัจฉริยะและการออกแบบที่คำนึงถึงผู้ใช้เป็นศูนย์กลาง',
  },
  contact: {
    primaryPhone: '+66 (0) 2 123 4567',
    secondaryPhone: '',
    primaryEmail: 'contact@onmatch.io',
    contactEmail: 'contact@onmatch.io',
    addressTh: '',
    addressEn: 'Bangkok, Thailand',
    googleMapsUrl: '',
    businessHours: 'จันทร์ - ศุกร์ 09:00 - 18:00 น. (UTC+7)',
  },
  socialLinks: [],
  externalLinks: [],
  updatedAt: '2026-12-01T00:00:00.000Z',
};

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function sanitizeSocialLinks(raw: unknown): SocialLinkItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Partial<SocialLinkItem> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `social-${idx + 1}`,
      platform: VALID_PLATFORMS.includes(item.platform as SocialPlatform)
        ? (item.platform as SocialPlatform)
        : 'other',
      displayName: typeof item.displayName === 'string' ? item.displayName : '',
      url: typeof item.url === 'string' ? item.url : '',
      icon: typeof item.icon === 'string' ? item.icon : undefined,
      displayOrder:
        typeof item.displayOrder === 'number' && Number.isFinite(item.displayOrder)
          ? item.displayOrder
          : idx + 1,
      enabled: item.enabled !== false,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

function sanitizeExternalLinks(raw: unknown): CompanyExternalLink[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Partial<CompanyExternalLink> => Boolean(item && typeof item === 'object')
    )
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `ext-${idx + 1}`,
      label: typeof item.label === 'string' ? item.label : '',
      url: typeof item.url === 'string' ? item.url : '',
      displayOrder:
        typeof item.displayOrder === 'number' && Number.isFinite(item.displayOrder)
          ? item.displayOrder
          : idx + 1,
      enabled: item.enabled !== false,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

function mergeWithDefaults(raw: unknown): CompanyInfo {
  const defaults = cloneData(DEFAULT_COMPANY_INFO);
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const parsed = raw as Partial<CompanyInfo>;
  const profile = (parsed.profile ?? {}) as Partial<CompanyInfo['profile']>;
  const contact = (parsed.contact ?? {}) as Partial<CompanyInfo['contact']>;

  return {
    profile: {
      nameTh: typeof profile.nameTh === 'string' ? profile.nameTh : defaults.profile.nameTh,
      nameEn: typeof profile.nameEn === 'string' ? profile.nameEn : defaults.profile.nameEn,
      descriptionTh:
        typeof profile.descriptionTh === 'string'
          ? profile.descriptionTh
          : defaults.profile.descriptionTh,
      descriptionEn:
        typeof profile.descriptionEn === 'string'
          ? profile.descriptionEn
          : defaults.profile.descriptionEn,
      logoUrl: typeof profile.logoUrl === 'string' ? profile.logoUrl : defaults.profile.logoUrl,
      coverImageUrl:
        typeof profile.coverImageUrl === 'string'
          ? profile.coverImageUrl
          : defaults.profile.coverImageUrl,
      tagline: typeof profile.tagline === 'string' ? profile.tagline : defaults.profile.tagline,
      aboutCompany:
        typeof profile.aboutCompany === 'string'
          ? profile.aboutCompany
          : defaults.profile.aboutCompany,
    },
    contact: {
      primaryPhone:
        typeof contact.primaryPhone === 'string'
          ? contact.primaryPhone
          : defaults.contact.primaryPhone,
      secondaryPhone:
        typeof contact.secondaryPhone === 'string'
          ? contact.secondaryPhone
          : defaults.contact.secondaryPhone,
      primaryEmail:
        typeof contact.primaryEmail === 'string'
          ? contact.primaryEmail
          : defaults.contact.primaryEmail,
      contactEmail:
        typeof contact.contactEmail === 'string'
          ? contact.contactEmail
          : defaults.contact.contactEmail,
      addressTh:
        typeof contact.addressTh === 'string' ? contact.addressTh : defaults.contact.addressTh,
      addressEn:
        typeof contact.addressEn === 'string' ? contact.addressEn : defaults.contact.addressEn,
      googleMapsUrl:
        typeof contact.googleMapsUrl === 'string'
          ? contact.googleMapsUrl
          : defaults.contact.googleMapsUrl,
      businessHours:
        typeof contact.businessHours === 'string'
          ? contact.businessHours
          : defaults.contact.businessHours,
    },
    socialLinks: sanitizeSocialLinks(parsed.socialLinks),
    externalLinks: sanitizeExternalLinks(parsed.externalLinks),
    updatedAt:
      typeof parsed.updatedAt === 'string' && parsed.updatedAt
        ? parsed.updatedAt
        : defaults.updatedAt,
  };
}

export function validateCompanyInfo(info: CompanyInfo): CompanyValidationResult {
  const errors: Record<string, string> = {};

  if (!info.profile.nameTh.trim() && !info.profile.nameEn.trim()) {
    errors['profile.nameTh'] = 'กรุณาระบุชื่อบริษัทอย่างน้อย 1 ภาษา (ไทยหรืออังกฤษ)';
  }

  if (info.contact.primaryEmail.trim() && !isValidEmail(info.contact.primaryEmail)) {
    errors['contact.primaryEmail'] = 'รูปแบบ Primary Email ไม่ถูกต้อง';
  }

  if (info.contact.contactEmail.trim() && !isValidEmail(info.contact.contactEmail)) {
    errors['contact.contactEmail'] = 'รูปแบบ Contact Email ไม่ถูกต้อง';
  }

  if (info.contact.googleMapsUrl.trim() && !isValidHttpUrl(info.contact.googleMapsUrl)) {
    errors['contact.googleMapsUrl'] = 'Google Maps URL ต้องขึ้นต้นด้วย http:// หรือ https://';
  }

  const seenSocialUrls = new Set<string>();
  info.socialLinks.forEach((item, idx) => {
    const keyBase = `socialLinks.${idx}`;
    if (!item.displayName.trim()) {
      errors[`${keyBase}.displayName`] = 'กรุณาระบุชื่อที่แสดง (Display Name)';
    }
    if (!isValidHttpUrl(item.url)) {
      errors[`${keyBase}.url`] = 'URL ต้องขึ้นต้นด้วย http:// หรือ https://';
    } else {
      const normalizedUrl = item.url.trim().toLowerCase();
      if (seenSocialUrls.has(normalizedUrl)) {
        errors[`${keyBase}.url`] = 'URL Social Media นี้ซ้ำกับรายการอื่น';
      } else {
        seenSocialUrls.add(normalizedUrl);
      }
    }
  });

  const seenExternalUrls = new Set<string>();
  info.externalLinks.forEach((item, idx) => {
    const keyBase = `externalLinks.${idx}`;
    if (!item.label.trim()) {
      errors[`${keyBase}.label`] = 'กรุณาระบุชื่อลิงก์ (Label)';
    }
    if (!isValidHttpUrl(item.url)) {
      errors[`${keyBase}.url`] = 'URL ต้องขึ้นต้นด้วย http:// หรือ https://';
    } else {
      const normalizedUrl = item.url.trim().toLowerCase();
      if (seenExternalUrls.has(normalizedUrl)) {
        errors[`${keyBase}.url`] = 'URL ลิงก์ภายนอกนี้ซ้ำกับรายการอื่น';
      } else {
        seenExternalUrls.add(normalizedUrl);
      }
    }
  });

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function dispatchCompanyChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COMPANY_INFO_CHANGED_EVENT));
  }
}

let companyInfoCache: CompanyInfo = cloneData(DEFAULT_COMPANY_INFO);

function readCachedCompanyInfo(): CompanyInfo {
  return cloneData(companyInfoCache);
}

function setCachedCompanyInfo(info: CompanyInfo): CompanyInfo {
  companyInfoCache = cloneData(info);
  dispatchCompanyChanged();
  return cloneData(companyInfoCache);
}

async function persistCompanyToServer(info: CompanyInfo): Promise<boolean> {
  const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/company`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      profile: info.profile,
      contact: info.contact,
      socialLinks: info.socialLinks,
      externalLinks: info.externalLinks,
    }),
  });
  return res.ok;
}

class AdminCompanyService {
  async hydrateFromServer(): Promise<CompanyInfo> {
    try {
      const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/company`);
      if (!res.ok) return readCachedCompanyInfo();
      const body = (await res.json()) as { data?: unknown };
      if (!body.data) return setCachedCompanyInfo(cloneData(DEFAULT_COMPANY_INFO));
      return setCachedCompanyInfo(mergeWithDefaults(body.data));
    } catch (err) {
      console.warn('[AdminCompanyService] Failed to hydrate company info from server:', err);
      return readCachedCompanyInfo();
    }
  }

  getCompanyInfo(): CompanyInfo {
    return readCachedCompanyInfo();
  }

  async saveCompanyInfo(input: CompanyInfo): Promise<CompanyMutationResult> {
    const normalized: CompanyInfo = {
      profile: {
        nameTh: input.profile.nameTh.trim(),
        nameEn: input.profile.nameEn.trim(),
        descriptionTh: input.profile.descriptionTh.trim(),
        descriptionEn: input.profile.descriptionEn.trim(),
        logoUrl: input.profile.logoUrl.trim(),
        coverImageUrl: input.profile.coverImageUrl.trim(),
        tagline: input.profile.tagline.trim(),
        aboutCompany: input.profile.aboutCompany.trim(),
      },
      contact: {
        primaryPhone: input.contact.primaryPhone.trim(),
        secondaryPhone: input.contact.secondaryPhone.trim(),
        primaryEmail: input.contact.primaryEmail.trim(),
        contactEmail: input.contact.contactEmail.trim(),
        addressTh: input.contact.addressTh.trim(),
        addressEn: input.contact.addressEn.trim(),
        googleMapsUrl: input.contact.googleMapsUrl.trim(),
        businessHours: input.contact.businessHours.trim(),
      },
      socialLinks: input.socialLinks
        .map((item, idx) => ({
          ...item,
          displayName: item.displayName.trim(),
          url: item.url.trim(),
          displayOrder: idx + 1,
        })),
      externalLinks: input.externalLinks
        .map((item, idx) => ({
          ...item,
          label: item.label.trim(),
          url: item.url.trim(),
          displayOrder: idx + 1,
        })),
      updatedAt: new Date().toISOString(),
    };

    const validation = validateCompanyInfo(normalized);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'ข้อมูลบางรายการไม่ถูกต้องหรือซ้ำซ้อน กรุณาตรวจสอบฟิลด์ที่แจ้งเตือน',
        fieldErrors: validation.errors,
      };
    }

    try {
      const ok = await persistCompanyToServer(normalized);
      if (!ok) {
        return { ok: false, error: 'ไม่สามารถบันทึกข้อมูลบริษัทลงฐานข้อมูลได้' };
      }
      return { ok: true, data: setCachedCompanyInfo(normalized) };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อบันทึกข้อมูลบริษัทได้' };
    }
  }

  async resetToDefaults(): Promise<CompanyInfo> {
    const defaults = cloneData(DEFAULT_COMPANY_INFO);
    try {
      await persistCompanyToServer(defaults);
    } catch {
      // Keep local reset even if offline
    }
    return setCachedCompanyInfo(defaults);
  }
}

export const adminCompanyService = new AdminCompanyService();
