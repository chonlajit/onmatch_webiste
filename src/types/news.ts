/**
 * ONMATCH News & Updates Data Model Specification
 * Covers Admin CMS CRUD, Public News Cards, and /news/:slug Detail Page.
 */

export type NewsStatus = 'draft' | 'published' | 'archived';

export type NewsExternalLinkType =
  | 'facebook_post'
  | 'facebook_page'
  | 'youtube'
  | 'external_website'
  | 'related_article'
  | 'custom';

export interface NewsImageItem {
  id: string;
  url: string;
  caption?: string;
  displayOrder: number;
}

export interface NewsExternalLink {
  id: string;
  type: NewsExternalLinkType;
  label: string;
  url: string;
  displayOrder: number;
  enabled: boolean;
}

export interface NewsEntity {
  id: string;
  slug: string;
  titleTh: string;
  titleEn: string;
  shortDescription: string;
  category: string;
  tags: string[];
  contentTh: string;
  contentEn: string;
  coverImage: string;
  additionalImages: NewsImageItem[];
  videoUrl: string;
  status: NewsStatus;
  publishDate: string; // YYYY-MM-DD
  displayOrder: number;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  externalLinks: NewsExternalLink[];
  updatedAt: string;
}
