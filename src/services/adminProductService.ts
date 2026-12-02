/**
 * ONMATCH Admin Product Service (Local Development Mock Persistence)
 *
 * SECURITY BOUNDARY NOTICE:
 * This service uses browser localStorage strictly as a local development mock
 * persistence layer. It does NOT provide authentication, authorization, or
 * server-side security. Replace with authenticated Express 5 / MongoDB REST
 * endpoints once Phase 4 Backend Implementation Authorization is granted.
 */

import { DEFAULT_PRODUCTS } from '../data/products';
import {
  ProductEntity,
  ProductSectionConfig,
  ProductSectionId,
  ProductStatus,
} from '../types/product';

export const ADMIN_PRODUCTS_STORAGE_KEY = 'onmatch_admin_products_v1';
export const PRODUCTS_CHANGED_EVENT = 'onmatch:products-changed';

export interface ProductValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export type ServiceMutationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const VALID_STATUSES: ReadonlyArray<ProductStatus> = ['draft', 'published', 'archived'];
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const DEFAULT_SECTION_CONFIGS: ProductSectionConfig[] = [
  { id: 'hero', navLabel: 'Overview', showInNav: true, visible: true, displayOrder: 1 },
  { id: 'about', navLabel: 'About', showInNav: true, visible: true, displayOrder: 2 },
  { id: 'benefits', navLabel: 'Benefits', showInNav: false, visible: true, displayOrder: 3 },
  { id: 'features', navLabel: 'Features', showInNav: true, visible: true, displayOrder: 4 },
  { id: 'guide', navLabel: 'How It Works', showInNav: true, visible: true, displayOrder: 5 },
  { id: 'video', navLabel: 'Video', showInNav: true, visible: true, displayOrder: 6 },
  { id: 'advantages', navLabel: 'Why Us', showInNav: true, visible: true, displayOrder: 7 },
  { id: 'download', navLabel: 'Download', showInNav: true, visible: true, displayOrder: 8 },
];

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function getDefaultProductList(): ProductEntity[] {
  return Object.values(DEFAULT_PRODUCTS)
    .map((item) => cloneData(item))
    .sort((a, b) => a.order - b.order);
}

function isValidProductRecord(item: unknown): item is ProductEntity {
  if (!item || typeof item !== 'object') return false;
  const rec = item as Partial<ProductEntity>;
  return (
    typeof rec.id === 'string' &&
    rec.id.trim().length > 0 &&
    typeof rec.slug === 'string' &&
    SLUG_REGEX.test(rec.slug) &&
    typeof rec.name === 'string' &&
    rec.name.trim().length > 0 &&
    typeof rec.status === 'string' &&
    VALID_STATUSES.includes(rec.status as ProductStatus) &&
    typeof rec.order === 'number' &&
    Number.isFinite(rec.order)
  );
}

function dispatchProductsChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PRODUCTS_CHANGED_EVENT));
  }
}

function readStorageProducts(): ProductEntity[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return getDefaultProductList();
  }

  try {
    const raw = window.localStorage.getItem(ADMIN_PRODUCTS_STORAGE_KEY);
    if (!raw) {
      const defaults = getDefaultProductList();
      window.localStorage.setItem(ADMIN_PRODUCTS_STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored product data is not an array');
    }

    const validItems = parsed.filter(isValidProductRecord);
    if (validItems.length === 0) {
      const defaults = getDefaultProductList();
      window.localStorage.setItem(ADMIN_PRODUCTS_STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }

    return validItems
      .map((item) => cloneData(item))
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  } catch (err) {
    console.warn('[AdminProductService] Corrupted localStorage detected, restoring defaults:', err);
    const defaults = getDefaultProductList();
    try {
      window.localStorage.setItem(ADMIN_PRODUCTS_STORAGE_KEY, JSON.stringify(defaults));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
    return defaults;
  }
}

function writeStorageProducts(products: ProductEntity[]): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const sorted = [...products]
      .map((item) => cloneData(item))
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    window.localStorage.setItem(ADMIN_PRODUCTS_STORAGE_KEY, JSON.stringify(sorted));
    dispatchProductsChanged();
    return true;
  } catch (err) {
    console.error('[AdminProductService] Failed to persist products to localStorage:', err);
    return false;
  }
}

export function slugifyProductName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function validateProductEntity(
  product: ProductEntity,
  existingProducts: ProductEntity[],
  excludeProductId?: string
): ProductValidationResult {
  const errors: Record<string, string> = {};

  if (!product.name.trim()) {
    errors.name = 'กรุณาระบุชื่อผลิตภัณฑ์ (Product Name)';
  }

  const normalizedSlug = product.slug.trim().toLowerCase();
  if (!normalizedSlug) {
    errors.slug = 'กรุณาระบุ Slug (เช่น job-match)';
  } else if (!SLUG_REGEX.test(normalizedSlug)) {
    errors.slug = 'Slug ต้องใช้เฉพาะตัวอักษรภาษาอังกฤษพิมพ์เล็ก ตัวเลข และขีดกลาง (-) เท่านั้น';
  } else {
    const duplicate = existingProducts.find(
      (item) => item.slug.toLowerCase() === normalizedSlug && item.id !== excludeProductId
    );
    if (duplicate) {
      errors.slug = `Slug "${normalizedSlug}" ถูกใช้งานแล้วโดยผลิตภัณฑ์ "${duplicate.name}"`;
    }
  }

  if (!product.tagline.trim()) {
    errors.tagline = 'กรุณาระบุ Tagline ในส่วน Hero';
  }

  if (!product.headline.trim()) {
    errors.headline = 'กรุณาระบุ Headline ในส่วน Hero';
  }

  if (!product.description.trim()) {
    errors.description = 'กรุณาระบุคำอธิบายผลิตภัณฑ์ในส่วน Hero';
  }

  if (!product.aboutTitle.trim()) {
    errors.aboutTitle = 'กรุณาระบุหัวข้อในส่วน About';
  }

  if (!product.aboutDescription.trim()) {
    errors.aboutDescription = 'กรุณาระบุรายละเอียดในส่วน About';
  }

  if (!VALID_STATUSES.includes(product.status)) {
    errors.status = 'สถานะผลิตภัณฑ์ไม่ถูกต้อง';
  }

  if (!Number.isFinite(product.order) || product.order < 0) {
    errors.order = 'ลำดับการแสดงผลต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป';
  }

  if (
    !Number.isFinite(product.statistics.rating) ||
    product.statistics.rating < 0 ||
    product.statistics.rating > 5
  ) {
    errors['statistics.rating'] = 'คะแนนรีวิวต้องอยู่ระหว่าง 0.0 ถึง 5.0';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createEmptyProductDraft(existingProducts: ProductEntity[]): ProductEntity {
  const maxOrder = existingProducts.reduce((max, item) => Math.max(max, item.order), 0);
  const uniqueSuffix = Date.now().toString(36);

  return {
    id: `prod-${uniqueSuffix}`,
    slug: '',
    name: '',
    themeKey: 'car-match',
    themeColor: '#ffca24',
    tagline: 'Your Next Digital Platform',
    headline: 'Matching with ',
    heroHeadlineAccent: 'Smart Platform .',
    heroCtaText: 'Features ↗',
    description: 'คำอธิบายสั้นๆ ของผลิตภัณฑ์ที่ช่วยเชื่อมต่อผู้ใช้งานได้อย่างสะดวก รวดเร็ว และปลอดภัย',
    platformBadges: ['IPHONE', 'ANDROID'],
    heroImage: '/images/products/car-match/hero.png',
    aboutEyebrow: 'ABOUT PRODUCT',
    aboutTitle: 'ยกระดับประสบการณ์การใช้งานด้วยแพลตฟอร์มดิจิทัล',
    aboutDescription: 'รายละเอียดแนะนำผลิตภัณฑ์ จุดเด่น และแนวคิดการออกแบบสำหรับกลุ่มเป้าหมาย',
    aboutImage: '/images/products/car-match/logo.png',
    cardImage: '/images/products/car-match/card.png',
    overviewPhoneImage: '/images/products/car-match/overview-phone.png',
    videoArtworkImage: '/images/products/car-match/video-thumbnail.png',
    advantagesPhoneImage: '/images/products/car-match/advantages-showcase.png?v=2',
    navIcon: 'car',
    benefitsHeadline: 'จุดเด่นที่ช่วยให้การใช้งานง่ายและตอบโจทย์มากยิ่งขึ้น',
    coreBenefits: [
      {
        id: `benefit-${uniqueSuffix}-1`,
        iconName: 'search',
        title: 'ค้นหาได้ตรงใจ',
        description: 'คัดกรองข้อมูลและตัวเลือกที่ตรงกับความต้องการได้อย่างรวดเร็ว',
      },
      {
        id: `benefit-${uniqueSuffix}-2`,
        iconName: 'matching',
        title: 'จับคู่อย่างแม่นยำ',
        description: 'เชื่อมต่อความต้องการของทั้งสองฝั่งอย่างมีประสิทธิภาพ',
      },
      {
        id: `benefit-${uniqueSuffix}-3`,
        iconName: 'chat',
        title: 'ติดต่อสื่อสารโดยตรง',
        description: 'พูดคุยและสอบถามรายละเอียดได้ทันทีภายในแพลตฟอร์ม',
        isAccent: true,
      },
    ],
    storeUrls: {
      appStore: 'https://apps.apple.com/app/example/id000000000',
      googlePlay: 'https://play.google.com/store/apps/details?id=com.onmatch.example',
    },
    statistics: {
      downloads: '1,000+',
      rating: 4.5,
      reviewCount: 0,
      source: 'BASELINE_MOCK',
      updatedAt: new Date().toISOString(),
    },
    featuresEyebrow: 'key features',
    featuresTitle: 'ฟีเจอร์หลัก',
    features: [
      {
        id: `feat-${uniqueSuffix}-1`,
        iconName: 'search',
        title: 'ค้นหาอัจฉริยะ',
        description: 'รองรับการกรองข้อมูลที่หลากหลายเพื่อผลลัพธ์ที่แม่นยำ',
      },
      {
        id: `feat-${uniqueSuffix}-2`,
        iconName: 'matching',
        title: 'ระบบจับคู่',
        description: 'แนะนำตัวเลือกที่เหมาะสมกับความต้องการของผู้ใช้งาน',
      },
    ],
    processSteps: [
      { step: '01', title: 'เริ่มต้นใช้งาน', description: 'สร้างโปรไฟล์และระบุความต้องการของคุณ' },
      { step: '02', title: 'ค้นหาและจับคู่', description: 'รับคำแนะนำที่ตรงกับเงื่อนไขของคุณ' },
      { step: '03', title: 'เชื่อมต่อทันที', description: 'ติดต่อพูดคุยและดำเนินการต่อได้อย่างสะดวก' },
    ],
    roleGuideEyebrow: 'How it works',
    roleGuideTitle: 'ขั้นตอนการใช้งาน',
    roleGuideSelectorLabel: 'เลือกบทบาทการใช้งาน',
    roleTabs: [
      {
        key: 'user',
        tabLabel: 'ผู้ใช้งานทั่วไป',
        heading: 'สำหรับผู้ใช้งาน',
        steps: [
          {
            step: '01',
            title: 'สมัครสมาชิกและตั้งค่าความต้องการ',
            description: 'ระบุเงื่อนไขและรายละเอียดที่คุณมองหาในไม่กี่ขั้นตอน',
            image: '/images/products/car-match/guide/buyer/step-1.png',
          },
        ],
      },
    ],
    audienceBenefits: [
      {
        targetAudience: 'สำหรับผู้ใช้งาน',
        steps: [
          {
            title: 'ใช้งานง่ายและรวดเร็ว',
            description: 'ลดขั้นตอนที่ยุ่งยากและเข้าถึงข้อมูลสำคัญได้ทันที',
          },
        ],
      },
    ],
    videoEyebrow: 'Product Video',
    videoTitle: 'วิดีโอแนะนำผลิตภัณฑ์',
    videoUrl: '',
    videos: [],
    whyEyebrow: 'Why Choose Us',
    whyTitle: 'จุดเด่นที่แตกต่าง',
    whyDescription: 'ออกแบบมาเพื่อตอบโจทย์การใช้งานจริงด้วยความโปร่งใสและปลอดภัย',
    downloadHeadlinePrefix: 'ดาวน์โหลด',
    sections: cloneData(DEFAULT_SECTION_CONFIGS),
    status: 'draft',
    order: maxOrder + 1,
  };
}

export function ensureSectionConfigs(sections?: ProductSectionConfig[]): ProductSectionConfig[] {
  const existingMap = new Map<ProductSectionId, ProductSectionConfig>();
  if (Array.isArray(sections)) {
    sections.forEach((sec) => existingMap.set(sec.id, sec));
  }

  return DEFAULT_SECTION_CONFIGS.map((def) => {
    const existing = existingMap.get(def.id);
    if (!existing) return { ...def };
    return {
      ...def,
      ...existing,
      visible: existing.visible !== false,
      showInNav: existing.showInNav ?? def.showInNav,
      displayOrder: existing.displayOrder ?? def.displayOrder,
    };
  });
}

class AdminProductService {
  getAllProducts(): ProductEntity[] {
    return readStorageProducts();
  }

  getPublishedProducts(): ProductEntity[] {
    return readStorageProducts().filter((item) => item.status === 'published');
  }

  getProductBySlug(slug: string): ProductEntity | null {
    const normalized = slug.trim().toLowerCase();
    const found = readStorageProducts().find((item) => item.slug.toLowerCase() === normalized);
    return found ? cloneData(found) : null;
  }

  isSlugTaken(slug: string, excludeProductId?: string): boolean {
    const normalized = slug.trim().toLowerCase();
    return readStorageProducts().some(
      (item) => item.slug.toLowerCase() === normalized && item.id !== excludeProductId
    );
  }

  createProduct(input: ProductEntity): ServiceMutationResult<ProductEntity> {
    const products = readStorageProducts();
    const normalized: ProductEntity = {
      ...cloneData(input),
      id: input.id.trim() || `prod-${Date.now().toString(36)}`,
      slug: input.slug.trim().toLowerCase(),
      name: input.name.trim(),
      statistics: {
        ...input.statistics,
        updatedAt: new Date().toISOString(),
      },
    };

    const validation = validateProductEntity(normalized, products);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'ข้อมูลไม่ครบถ้วนหรือไม่ถูกต้อง กรุณาตรวจสอบฟิลด์ที่แจ้งเตือน',
        fieldErrors: validation.errors,
      };
    }

    const updatedList = [...products, normalized];
    if (!writeStorageProducts(updatedList)) {
      return { ok: false, error: 'ไม่สามารถบันทึกข้อมูลลง localStorage ได้' };
    }

    return { ok: true, data: cloneData(normalized) };
  }

  updateProduct(
    originalSlug: string,
    input: ProductEntity
  ): ServiceMutationResult<ProductEntity> {
    const products = readStorageProducts();
    const targetIdx = products.findIndex(
      (item) => item.slug.toLowerCase() === originalSlug.trim().toLowerCase()
    );

    if (targetIdx === -1) {
      return { ok: false, error: `ไม่พบผลิตภัณฑ์ "${originalSlug}" ในระบบ` };
    }

    const existing = products[targetIdx];
    const normalized: ProductEntity = {
      ...cloneData(existing),
      ...cloneData(input),
      id: existing.id,
      slug: input.slug.trim().toLowerCase(),
      name: input.name.trim(),
      statistics: {
        ...existing.statistics,
        ...input.statistics,
        updatedAt: new Date().toISOString(),
      },
    };

    const validation = validateProductEntity(normalized, products, existing.id);
    if (!validation.valid) {
      return {
        ok: false,
        error: 'ข้อมูลไม่ครบถ้วนหรือไม่ถูกต้อง กรุณาตรวจสอบฟิลด์ที่แจ้งเตือน',
        fieldErrors: validation.errors,
      };
    }

    const nextList = [...products];
    nextList[targetIdx] = normalized;
    if (!writeStorageProducts(nextList)) {
      return { ok: false, error: 'ไม่สามารถบันทึกการเปลี่ยนแปลงลง localStorage ได้' };
    }

    return { ok: true, data: cloneData(normalized) };
  }

  updateProductStatus(
    slug: string,
    status: ProductStatus
  ): ServiceMutationResult<ProductEntity> {
    if (!VALID_STATUSES.includes(status)) {
      return { ok: false, error: 'สถานะผลิตภัณฑ์ไม่ถูกต้อง' };
    }

    const products = readStorageProducts();
    const targetIdx = products.findIndex(
      (item) => item.slug.toLowerCase() === slug.trim().toLowerCase()
    );

    if (targetIdx === -1) {
      return { ok: false, error: `ไม่พบผลิตภัณฑ์ "${slug}" ในระบบ` };
    }

    const updated: ProductEntity = {
      ...cloneData(products[targetIdx]),
      status,
      statistics: {
        ...products[targetIdx].statistics,
        updatedAt: new Date().toISOString(),
      },
    };

    const nextList = [...products];
    nextList[targetIdx] = updated;

    if (!writeStorageProducts(nextList)) {
      return { ok: false, error: 'ไม่สามารถอัปเดตสถานะลง localStorage ได้' };
    }

    return { ok: true, data: cloneData(updated) };
  }

  archiveProduct(slug: string): ServiceMutationResult<ProductEntity> {
    return this.updateProductStatus(slug, 'archived');
  }

  resetToDefaults(): ProductEntity[] {
    const defaults = getDefaultProductList();
    writeStorageProducts(defaults);
    return defaults;
  }
}

export const adminProductService = new AdminProductService();
