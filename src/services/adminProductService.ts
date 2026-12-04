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
import { authClient } from './authClient';
import { mergeProductWithDefaults } from './defaultContentMerge';

const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';
const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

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

function dispatchProductsChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PRODUCTS_CHANGED_EVENT));
  }
}

let productCache: ProductEntity[] = getDefaultProductList();

function setProductCache(products: ProductEntity[]): ProductEntity[] {
  productCache = [...products]
    .map((item) => cloneData(item))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  dispatchProductsChanged();
  return productCache.map((item) => cloneData(item));
}

function readCachedProducts(): ProductEntity[] {
  return productCache.map((item) => cloneData(item));
}

function toBackendProductPayload(product: ProductEntity): Record<string, unknown> {
  const { id: _id, ...rest } = cloneData(product);
  return {
    ...rest,
    displayOrder: product.order,
  };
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
  async hydrateFromServer(): Promise<ProductEntity[]> {
    try {
      const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/products`);
      if (!res.ok) return readCachedProducts();
      const body = (await res.json()) as { data?: Array<Record<string, unknown>> };
      const raw = body.data;
      const mergedBySlug = new Map<string, ProductEntity>();
      for (const def of getDefaultProductList()) {
        mergedBySlug.set(def.slug.toLowerCase(), def);
      }
      if (Array.isArray(raw)) {
        for (const item of raw) {
          const merged = mergeProductWithDefaults(item);
          mergedBySlug.set(merged.slug.toLowerCase(), merged);
        }
      }
      return setProductCache(Array.from(mergedBySlug.values()));
    } catch (err) {
      console.warn('[AdminProductService] Failed to hydrate products from server:', err);
      return readCachedProducts();
    }
  }

  getAllProducts(): ProductEntity[] {
    return readCachedProducts();
  }

  getPublishedProducts(): ProductEntity[] {
    return readCachedProducts().filter((item) => item.status === 'published');
  }

  getProductBySlug(slug: string): ProductEntity | null {
    const normalized = slug.trim().toLowerCase();
    const found = readCachedProducts().find((item) => item.slug.toLowerCase() === normalized);
    return found ? cloneData(found) : null;
  }

  isSlugTaken(slug: string, excludeProductId?: string): boolean {
    const normalized = slug.trim().toLowerCase();
    return readCachedProducts().some(
      (item) => item.slug.toLowerCase() === normalized && item.id !== excludeProductId
    );
  }

  async createProduct(input: ProductEntity): Promise<ServiceMutationResult<ProductEntity>> {
    const products = readCachedProducts();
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

    try {
      const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toBackendProductPayload(normalized)),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({})) as { error?: { message?: string } };
        return { ok: false, error: errBody?.error?.message || `บันทึกผลิตภัณฑ์ไม่สำเร็จ (${res.status})` };
      }
      const body = (await res.json()) as { data: Record<string, unknown> };
      const saved = mergeProductWithDefaults(body.data);
      setProductCache([...products.filter((p) => p.slug !== saved.slug), saved]);
      return { ok: true, data: cloneData(saved) };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อบันทึกผลิตภัณฑ์ได้' };
    }
  }

  async updateProduct(
    originalSlug: string,
    input: ProductEntity
  ): Promise<ServiceMutationResult<ProductEntity>> {
    const products = readCachedProducts();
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

    try {
      const isPersisted = OBJECT_ID_REGEX.test(existing.id);
      const url = isPersisted
        ? `${API_BASE_URL}/admin/products/${encodeURIComponent(existing.id)}`
        : `${API_BASE_URL}/admin/products`;
      const method = isPersisted ? 'PUT' : 'POST';

      const res = await authClient.fetchWithAuth(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toBackendProductPayload(normalized)),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({})) as { error?: { message?: string } };
        return { ok: false, error: errBody?.error?.message || `อัปเดตผลิตภัณฑ์ไม่สำเร็จ (${res.status})` };
      }
      const body = (await res.json()) as { data: Record<string, unknown> };
      const saved = mergeProductWithDefaults(body.data);
      const nextList = [...products];
      nextList[targetIdx] = saved;
      setProductCache(nextList);
      return { ok: true, data: cloneData(saved) };
    } catch {
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่ออัปเดตผลิตภัณฑ์ได้' };
    }
  }

  async updateProductStatus(
    slug: string,
    status: ProductStatus
  ): Promise<ServiceMutationResult<ProductEntity>> {
    if (!VALID_STATUSES.includes(status)) {
      return { ok: false, error: 'สถานะผลิตภัณฑ์ไม่ถูกต้อง' };
    }

    const existing = this.getProductBySlug(slug);
    if (!existing) {
      return { ok: false, error: `ไม่พบผลิตภัณฑ์ "${slug}" ในระบบ` };
    }

    return this.updateProduct(slug, {
      ...existing,
      status,
    });
  }

  async archiveProduct(slug: string): Promise<ServiceMutationResult<ProductEntity>> {
    return this.updateProductStatus(slug, 'archived');
  }

  async resetToDefaults(): Promise<ProductEntity[]> {
    const defaults = getDefaultProductList();
    return setProductCache(defaults);
  }
}

export const adminProductService = new AdminProductService();
