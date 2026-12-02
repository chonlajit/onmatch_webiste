/**
 * ONMATCH API Service Layer
 * Abstracts data access to support seamless switching between
 * local mock CMS storage and future backend / MongoDB REST APIs.
 */

import { ProductEntity } from '../types/product';
import { LandingPageContent } from '../types/landing';
import { CompanyInfo } from '../types/company';
import { NewsEntity } from '../types/news';
import { DEFAULT_PRODUCTS } from '../data/products';
import { DEFAULT_LANDING_CONTENT } from '../data/landing';
import { adminProductService } from './adminProductService';
import { adminCompanyService, DEFAULT_COMPANY_INFO } from './adminCompanyService';
import { adminLandingService } from './adminLandingService';
import { adminNewsService } from './adminNewsService';

export interface ApiServiceConfig {
  useMock: boolean;
  apiBaseUrl?: string;
}

const config: ApiServiceConfig = {
  useMock: true, // Default to local mock CMS persistence
  apiBaseUrl: import.meta.env?.VITE_API_BASE_URL || '/api/v1',
};

/**
 * Single Source of Truth predicate for public product visibility.
 */
export function isPublishedProduct(product?: ProductEntity | null): product is ProductEntity {
  return Boolean(product && product.status === 'published');
}

/**
 * Single Source of Truth predicate for public news visibility.
 */
export function isPublishedNews(news?: NewsEntity | null): news is NewsEntity {
  return Boolean(news && news.status === 'published');
}

class ProductService {
  async getPublishedProducts(): Promise<ProductEntity[]> {
    if (config.useMock) {
      return adminProductService
        .getPublishedProducts()
        .filter(isPublishedProduct)
        .sort((a, b) => a.order - b.order);
    }

    try {
      const res = await fetch(`${config.apiBaseUrl}/products?status=published`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const data: ProductEntity[] = await res.json();
      return Array.isArray(data)
        ? data.filter(isPublishedProduct).sort((a, b) => a.order - b.order)
        : [];
    } catch (err) {
      console.warn('[ProductService] Failed to fetch live products, falling back to default:', err);
      return Object.values(DEFAULT_PRODUCTS)
        .filter(isPublishedProduct)
        .sort((a, b) => a.order - b.order);
    }
  }

  async getProductBySlug(slug: string): Promise<ProductEntity | null> {
    if (config.useMock) {
      const product = adminProductService.getProductBySlug(slug);
      return isPublishedProduct(product) ? product : null;
    }

    try {
      const res = await fetch(`${config.apiBaseUrl}/products/${slug}`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const data: ProductEntity = await res.json();
      return isPublishedProduct(data) ? data : null;
    } catch (err) {
      console.warn(`[ProductService] Failed to fetch product "${slug}", falling back to default:`, err);
      const fallback = DEFAULT_PRODUCTS[slug];
      return isPublishedProduct(fallback) ? fallback : null;
    }
  }

  async submitContactInquiry(payload: {
    name: string;
    email: string;
    company?: string;
    message: string;
    productSlug?: string;
  }): Promise<{ success: boolean; message: string }> {
    if (config.useMock) {
      console.log('[ProductService] Mock contact submission recorded:', payload);
      return { success: true, message: 'ข้อความของคุณถูกส่งเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด' };
    }

    const res = await fetch(`${config.apiBaseUrl}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error('Failed to submit contact inquiry');
    }

    return res.json();
  }
}

class LandingService {
  async getLandingContent(): Promise<LandingPageContent> {
    if (config.useMock) {
      return adminLandingService.getPublishedLandingContent();
    }

    try {
      const res = await fetch(`${config.apiBaseUrl}/content/landing`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[LandingService] Failed to fetch live landing content, using default:', err);
      return DEFAULT_LANDING_CONTENT;
    }
  }
}

class CompanyService {
  async getCompanyInfo(): Promise<CompanyInfo> {
    if (config.useMock) {
      return adminCompanyService.getCompanyInfo();
    }

    try {
      const res = await fetch(`${config.apiBaseUrl}/content/company`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn('[CompanyService] Failed to fetch company info, using default:', err);
      return JSON.parse(JSON.stringify(DEFAULT_COMPANY_INFO)) as CompanyInfo;
    }
  }
}

class NewsService {
  async getPublishedNews(): Promise<NewsEntity[]> {
    if (config.useMock) {
      return adminNewsService.getPublishedNews().filter(isPublishedNews);
    }

    try {
      const res = await fetch(`${config.apiBaseUrl}/news?status=published`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const data: NewsEntity[] = await res.json();
      return Array.isArray(data) ? data.filter(isPublishedNews) : [];
    } catch (err) {
      console.warn('[NewsService] Failed to fetch live news, falling back to local defaults:', err);
      return adminNewsService.getPublishedNews().filter(isPublishedNews);
    }
  }

  async getNewsBySlug(slug: string): Promise<NewsEntity | null> {
    if (config.useMock) {
      const item = adminNewsService.getNewsBySlug(slug);
      return isPublishedNews(item) ? item : null;
    }

    try {
      const res = await fetch(`${config.apiBaseUrl}/news/${slug}`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const data: NewsEntity = await res.json();
      return isPublishedNews(data) ? data : null;
    } catch (err) {
      console.warn(`[NewsService] Failed to fetch news "${slug}":`, err);
      return null;
    }
  }
}

export const productService = new ProductService();
export const landingService = new LandingService();
export const companyService = new CompanyService();
export const newsService = new NewsService();
