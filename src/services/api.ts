/**
 * ONMATCH Public API Service Layer (Live Backend Only — Zero Mock Mode)
 *
 * Always fetches from Express 5 / MongoDB REST APIs (/api/v1/public/*).
 * Preserves project default Landing Page & CarMatch Product Template images/videos
 * when MongoDB has no override yet; any data stored in MongoDB overrides the defaults.
 */

import { ProductEntity } from '../types/product';
import { LandingPageContent } from '../types/landing';
import { CompanyInfo } from '../types/company';
import { NewsEntity } from '../types/news';
import { DEFAULT_PRODUCTS } from '../data/products';
import { DEFAULT_COMPANY_INFO } from './adminCompanyService';
import { getDefaultNewsList } from './adminNewsService';
import {
  mergeCompanyWithDefaults,
  mergeLandingWithDefaults,
  mergeNewsWithDefaults,
  mergeProductWithDefaults,
} from './defaultContentMerge';

export const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

function unwrapApiData<T>(json: unknown): T {
  if (json && typeof json === 'object' && 'data' in json) {
    return (json as { data: T }).data;
  }
  return json as T;
}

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
    try {
      const res = await fetch(`${API_BASE_URL}/public/products`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const raw = unwrapApiData<Array<Record<string, unknown>>>(await res.json());
      const mergedBySlug = new Map<string, ProductEntity>();
      for (const def of Object.values(DEFAULT_PRODUCTS)) {
        mergedBySlug.set(def.slug.toLowerCase(), def);
      }
      if (Array.isArray(raw)) {
        for (const item of raw) {
          const merged = mergeProductWithDefaults(item);
          mergedBySlug.set(merged.slug.toLowerCase(), merged);
        }
      }
      return Array.from(mergedBySlug.values())
        .filter(isPublishedProduct)
        .sort((a, b) => a.order - b.order);
    } catch (err) {
      console.warn('[ProductService] Live API unavailable, using project defaults:', err);
      return Object.values(DEFAULT_PRODUCTS)
        .filter(isPublishedProduct)
        .sort((a, b) => a.order - b.order);
    }
  }

  async getProductBySlug(slug: string): Promise<ProductEntity | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/public/products/${encodeURIComponent(slug)}`);
      if (res.status === 404) {
        const fallback = DEFAULT_PRODUCTS[slug];
        return isPublishedProduct(fallback) ? fallback : null;
      }
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const raw = unwrapApiData<Record<string, unknown> | null>(await res.json());
      if (!raw) {
        const fallback = DEFAULT_PRODUCTS[slug];
        return isPublishedProduct(fallback) ? fallback : null;
      }
      const merged = mergeProductWithDefaults(raw);
      return isPublishedProduct(merged) ? merged : null;
    } catch (err) {
      console.warn(`[ProductService] Failed to fetch product "${slug}", using project default:`, err);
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
    const res = await fetch(`${API_BASE_URL}/public/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        subject: payload.company || payload.productSlug || 'General Inquiry',
        message: payload.message,
      }),
    });

    if (!res.ok) {
      throw new Error(`Failed to submit contact inquiry (${res.status})`);
    }

    return {
      success: true,
      message: 'ข้อความของคุณถูกส่งเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด',
    };
  }
}

class LandingService {
  async getLandingContent(): Promise<LandingPageContent> {
    try {
      const res = await fetch(`${API_BASE_URL}/public/landing`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const raw = unwrapApiData<Record<string, unknown> | null>(await res.json());
      if (!raw) return mergeLandingWithDefaults(null);
      // If CMS stored { published, draft }, serve published snapshot to public website
      const publicSnapshot = raw.published && typeof raw.published === 'object' ? raw.published : raw;
      return mergeLandingWithDefaults(publicSnapshot);
    } catch (err) {
      console.warn('[LandingService] Live API unavailable, using project defaults:', err);
      return mergeLandingWithDefaults(null);
    }
  }
}

class CompanyService {
  async getCompanyInfo(): Promise<CompanyInfo> {
    try {
      const res = await fetch(`${API_BASE_URL}/public/company`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const raw = unwrapApiData<Record<string, unknown> | null>(await res.json());
      return mergeCompanyWithDefaults(raw, DEFAULT_COMPANY_INFO);
    } catch (err) {
      console.warn('[CompanyService] Live API unavailable, using project defaults:', err);
      return mergeCompanyWithDefaults(null, DEFAULT_COMPANY_INFO);
    }
  }
}

class NewsService {
  async getPublishedNews(): Promise<NewsEntity[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/public/news`);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const raw = unwrapApiData<Array<Record<string, unknown>>>(await res.json());
      const mergedBySlug = new Map<string, NewsEntity>();
      for (const def of getDefaultNewsList()) {
        mergedBySlug.set(def.slug.toLowerCase(), def);
      }
      if (Array.isArray(raw)) {
        for (const item of raw) {
          const merged = mergeNewsWithDefaults(item);
          mergedBySlug.set(merged.slug.toLowerCase(), merged);
        }
      }
      return Array.from(mergedBySlug.values()).filter(isPublishedNews);
    } catch (err) {
      console.warn('[NewsService] Live API unavailable, using project defaults:', err);
      return getDefaultNewsList().filter(isPublishedNews);
    }
  }

  async getNewsBySlug(slug: string): Promise<NewsEntity | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/public/news/${encodeURIComponent(slug)}`);
      if (res.status === 404) {
        const fallback = getDefaultNewsList().find((n) => n.slug === slug) ?? null;
        return isPublishedNews(fallback) ? fallback : null;
      }
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const raw = unwrapApiData<Record<string, unknown> | null>(await res.json());
      if (!raw) return null;
      const merged = mergeNewsWithDefaults(raw);
      return isPublishedNews(merged) ? merged : null;
    } catch (err) {
      console.warn(`[NewsService] Failed to fetch news "${slug}":`, err);
      const fallback = getDefaultNewsList().find((n) => n.slug === slug) ?? null;
      return isPublishedNews(fallback) ? fallback : null;
    }
  }
}

export const productService = new ProductService();
export const landingService = new LandingService();
export const companyService = new CompanyService();
export const newsService = new NewsService();
