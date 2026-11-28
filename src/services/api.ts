/**
 * ONMATCH API Service Layer
 * Abstracts data access to support seamless switching between
 * static default content and future backend / MongoDB REST APIs.
 */

import { ProductEntity } from '../types/product';
import { LandingPageContent } from '../types/landing';
import { DEFAULT_PRODUCTS } from '../data/products';
import { DEFAULT_LANDING_CONTENT } from '../data/landing';

export interface ApiServiceConfig {
  useMock: boolean;
  apiBaseUrl?: string;
}

const config: ApiServiceConfig = {
  useMock: true, // Default to embedded mock content
  apiBaseUrl: import.meta.env?.VITE_API_BASE_URL || '/api/v1',
};

/**
 * Single Source of Truth predicate for public product visibility.
 * Shared across Navbar, Footer, and Public ProductPage so draft/archived
 * products are consistently excluded from public access.
 */
export function isPublishedProduct(product?: ProductEntity | null): product is ProductEntity {
  return Boolean(product && product.status === 'published');
}

class ProductService {
  /**
   * Fetch all published products ordered by product order
   */
  async getPublishedProducts(): Promise<ProductEntity[]> {
    if (config.useMock) {
      return Object.values(DEFAULT_PRODUCTS)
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

  /**
   * Fetch published product details by slug (public access only)
   */
  async getProductBySlug(slug: string): Promise<ProductEntity | null> {
    if (config.useMock) {
      const product = DEFAULT_PRODUCTS[slug];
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

  /**
   * Submit Contact / Lead Inquiry
   */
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
  /**
   * Fetch Corporate Landing Page content
   */
  async getLandingContent(): Promise<LandingPageContent> {
    if (config.useMock) {
      return DEFAULT_LANDING_CONTENT;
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

export const productService = new ProductService();
export const landingService = new LandingService();
