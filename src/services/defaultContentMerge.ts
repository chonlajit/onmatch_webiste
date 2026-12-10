/**
 * ONMATCH Default Media & Content Merge Helpers
 *
 * Preserves the original Landing Page and CarMatch Product Template images & videos
 * bundled in the project as defaults; any non-empty data from MongoDB overrides them.
 */

import { DEFAULT_LANDING_CONTENT } from '../data/landing';
import { DEFAULT_PRODUCTS } from '../data/products';
import { CompanyInfo } from '../types/company';
import { LandingPageContent } from '../types/landing';
import { NewsEntity } from '../types/news';
import { ProductEntity } from '../types/product';

export function nonEmptyStr(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback;
}

export function nonEmptyOpt(value: unknown, fallback?: string): string | undefined {
  if (typeof value === 'string' && value.trim().length > 0) return value;
  return fallback;
}

export function normalizeMongoId(doc: Record<string, unknown>, fallbackId: string): string {
  if (typeof doc.id === 'string' && doc.id.trim()) return doc.id;
  if (typeof doc._id === 'string' && doc._id.trim()) return doc._id;
  if (doc._id && typeof doc._id === 'object' && 'toString' in doc._id) {
    const str = String(doc._id);
    if (str && str !== '[object Object]') return str;
  }
  return fallbackId;
}

/**
 * Merges a Product document from MongoDB with project default media
 * (matching slug template first, then CarMatch template as the baseline fallback).
 */
export function mergeProductWithDefaults(raw: Record<string, unknown>): ProductEntity {
  const slug = typeof raw.slug === 'string' ? raw.slug : '';
  const carMatchTemplate = DEFAULT_PRODUCTS['car-match'];
  const slugDefault = (slug && DEFAULT_PRODUCTS[slug]) || carMatchTemplate;

  const orderVal =
    typeof raw.order === 'number' && Number.isFinite(raw.order)
      ? raw.order
      : typeof raw.displayOrder === 'number' && Number.isFinite(raw.displayOrder)
        ? raw.displayOrder
        : slugDefault.order;

  const rawVideos = Array.isArray(raw.videos) && raw.videos.length > 0 ? raw.videos : slugDefault.videos;
  const rawRoleTabs = Array.isArray(raw.roleTabs) && raw.roleTabs.length > 0 ? raw.roleTabs : slugDefault.roleTabs;

  return {
    ...JSON.parse(JSON.stringify(slugDefault)),
    ...(raw as Partial<ProductEntity>),
    id: normalizeMongoId(raw, slugDefault.id),
    slug: slug || slugDefault.slug,
    order: orderVal,
    heroImage: nonEmptyOpt(raw.heroImage, slugDefault.heroImage || carMatchTemplate.heroImage),
    aboutImage: nonEmptyOpt(raw.aboutImage, slugDefault.aboutImage || carMatchTemplate.aboutImage),
    cardImage: nonEmptyOpt(raw.cardImage, slugDefault.cardImage || carMatchTemplate.cardImage),
    overviewPhoneImage: nonEmptyOpt(
      raw.overviewPhoneImage,
      slugDefault.overviewPhoneImage || carMatchTemplate.overviewPhoneImage
    ),
    videoArtworkImage: nonEmptyOpt(
      raw.videoArtworkImage,
      slugDefault.videoArtworkImage || carMatchTemplate.videoArtworkImage
    ),
    advantagesPhoneImage: nonEmptyOpt(
      raw.advantagesPhoneImage,
      slugDefault.advantagesPhoneImage || carMatchTemplate.advantagesPhoneImage
    ),
    videoUrl: nonEmptyOpt(raw.videoUrl, slugDefault.videoUrl || carMatchTemplate.videoUrl),
    videos: rawVideos as ProductEntity['videos'],
    roleTabs: rawRoleTabs as ProductEntity['roleTabs'],
    storeUrls: {
      appStore: nonEmptyStr(
        (raw.storeUrls as Record<string, unknown> | undefined)?.appStore,
        slugDefault.storeUrls.appStore
      ),
      googlePlay: nonEmptyStr(
        (raw.storeUrls as Record<string, unknown> | undefined)?.googlePlay,
        slugDefault.storeUrls.googlePlay
      ),
    },
    statistics: {
      ...slugDefault.statistics,
      ...((raw.statistics as Partial<ProductEntity['statistics']>) || {}),
    },
  };
}

/**
 * Merges a LandingPageContent document from MongoDB with project defaults
 * so original hero/about/products/news images & videos remain intact unless overridden in DB.
 */
export function mergeLandingWithDefaults(raw: unknown): LandingPageContent {
  const def = JSON.parse(JSON.stringify(DEFAULT_LANDING_CONTENT)) as LandingPageContent;
  const defHeroBg = def.hero.backgroundImage || '/images/landingpage/hero__background-image.png';
  const defHeroOverlay = def.hero.overlayImage || '/images/landingpage/hero__contrast-overlay.png';
  const defAboutImg = def.about.image || '/images/landingpage/aboutus/about__image.png';

  if (!raw || typeof raw !== 'object') {
    return {
      ...def,
      hero: { ...def.hero, backgroundImage: defHeroBg, overlayImage: defHeroOverlay },
      about: { ...def.about, image: defAboutImg },
    };
  }

  const parsed = raw as Partial<LandingPageContent>;
  const mergedProductsItems =
    Array.isArray(parsed.products?.items) && parsed.products.items.length > 0
      ? parsed.products.items.map((item, idx) => {
          const fallbackItem = def.products.items.find((d) => d.slug === item.slug) || def.products.items[idx];
          return {
            ...fallbackItem,
            ...item,
            image: nonEmptyOpt(item.image, fallbackItem?.image),
            videoUrl: nonEmptyOpt(item.videoUrl, fallbackItem?.videoUrl),
            videoPoster: nonEmptyOpt(item.videoPoster, fallbackItem?.videoPoster),
          };
        })
      : def.products.items;

  const mergedNewsItems =
    Array.isArray(parsed.news?.items) && parsed.news.items.length > 0
      ? parsed.news.items.map((item, idx) => {
          const fallbackItem = def.news.items[idx] || def.news.items[0];
          return {
            ...fallbackItem,
            ...item,
            image: nonEmptyOpt(item.image, fallbackItem?.image || '/images/landingpage/news/news-content__image.png'),
            videoUrl: nonEmptyOpt(item.videoUrl, fallbackItem?.videoUrl),
            videoPoster: nonEmptyOpt(item.videoPoster, fallbackItem?.videoPoster),
          };
        })
      : def.news.items;

  return {
    hero: {
      ...def.hero,
      ...(parsed.hero || {}),
      backgroundImage: nonEmptyStr(parsed.hero?.backgroundImage, defHeroBg),
      overlayImage: nonEmptyStr(parsed.hero?.overlayImage, defHeroOverlay),
    },
    about: {
      ...def.about,
      ...(parsed.about || {}),
      image: nonEmptyStr(parsed.about?.image, defAboutImg),
      statistics:
        Array.isArray(parsed.about?.statistics) && parsed.about.statistics.length > 0
          ? parsed.about.statistics
          : def.about.statistics,
    },
    mission: {
      ...def.mission,
      ...(parsed.mission || {}),
      pillars:
        Array.isArray(parsed.mission?.pillars) && parsed.mission.pillars.length > 0
          ? parsed.mission.pillars
          : def.mission.pillars,
    },
    products: {
      ...def.products,
      ...(parsed.products || {}),
      items: mergedProductsItems,
    },
    news: {
      ...def.news,
      ...(parsed.news || {}),
      items: mergedNewsItems,
    },
    contact: {
      ...def.contact,
      ...(parsed.contact || {}),
    },
    sections: Array.isArray(parsed.sections) && parsed.sections.length > 0 ? parsed.sections : def.sections,
    imageTransforms: parsed.imageTransforms && typeof parsed.imageTransforms === 'object' ? parsed.imageTransforms : def.imageTransforms,
    textScales: parsed.textScales && typeof parsed.textScales === 'object' ? parsed.textScales : def.textScales,
    translations: parsed.translations && typeof parsed.translations === 'object' ? parsed.translations : def.translations,
  };
}

export function mergeCompanyWithDefaults(raw: unknown, defaults: Readonly<CompanyInfo>): CompanyInfo {
  const def = JSON.parse(JSON.stringify(defaults)) as CompanyInfo;
  if (!raw || typeof raw !== 'object') return def;
  const parsed = raw as Partial<CompanyInfo>;
  return {
    profile: { ...def.profile, ...(parsed.profile || {}) },
    contact: { ...def.contact, ...(parsed.contact || {}) },
    socialLinks: Array.isArray(parsed.socialLinks) ? parsed.socialLinks : def.socialLinks,
    externalLinks: Array.isArray(parsed.externalLinks) ? parsed.externalLinks : def.externalLinks,
    updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
  };
}

export function mergeNewsWithDefaults(raw: Record<string, unknown>, fallbackCover = '/images/landingpage/news/news-content__image.png'): NewsEntity {
  return {
    id: normalizeMongoId(raw, `news-${Date.now()}`),
    slug: String(raw.slug || ''),
    titleTh: String(raw.titleTh || ''),
    titleEn: String(raw.titleEn || ''),
    shortDescription: String(raw.shortDescription || ''),
    category: String(raw.category || 'Company Update'),
    tags: Array.isArray(raw.tags) ? (raw.tags as string[]) : [],
    contentTh: String(raw.contentTh || ''),
    contentEn: String(raw.contentEn || ''),
    coverImage: nonEmptyStr(raw.coverImage, fallbackCover),
    additionalImages: Array.isArray(raw.additionalImages) ? (raw.additionalImages as NewsEntity['additionalImages']) : [],
    videoUrl: String(raw.videoUrl || ''),
    status: (raw.status as NewsEntity['status']) || 'draft',
    publishDate: String(raw.publishDate || new Date().toISOString().slice(0, 10)),
    displayOrder: typeof raw.displayOrder === 'number' ? raw.displayOrder : 1,
    featured: Boolean(raw.featured),
    seoTitle: String(raw.seoTitle || ''),
    seoDescription: String(raw.seoDescription || ''),
    externalLinks: Array.isArray(raw.externalLinks) ? (raw.externalLinks as NewsEntity['externalLinks']) : [],
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}
