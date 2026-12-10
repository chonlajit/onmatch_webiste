/**
 * ONMATCH Corporate Landing Page Data Model Specification
 */

import { ImageTransformMap } from './mediaTransform';
import { TextScaleMap } from './textScale';
import { ContentTranslationMap } from '../i18n/LanguageContext';

export type LandingSectionId = 'hero' | 'about' | 'mission' | 'products' | 'news';

export interface LandingSectionConfig {
  id: LandingSectionId;
  enabled: boolean;
  displayOrder: number;
}

export interface HeroSectionContent {
  title: string;
  subtitle: string;
  tagline: string;
  ctaText: string;
  ctaLink: string;
  backgroundImage?: string;
  overlayImage?: string;
  secondaryCtaText?: string;
}

export interface AboutSectionContent {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  narrativeHeading?: string;
  narrativeSubBrand?: string;
  narrativeText?: string;
  visionHeading?: string;
  visionSubBrand?: string;
  visionTitle?: string;
  visionText?: string;
  ecosystemBadge?: string;
  ecosystemDesc?: string;
  commitmentTitle?: string;
  commitmentText?: string;
  statistics: Array<{
    value: string;
    label: string;
  }>;
}

export interface MissionPillar {
  number: string; // "01", "02", "03", "04"
  title: string;
  description: string;
}

export interface MissionSectionContent {
  eyebrow: string;
  title: string;
  description: string;
  pillars: MissionPillar[];
}

export interface ProductTeaser {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  hoverDescription?: string;
  link: string;
  step?: string;
  badge?: string;
  image?: string;
  videoUrl?: string;
  videoPoster?: string;
}

export interface ProductsSectionContent {
  eyebrow: string;
  title: string;
  description: string;
  bottomTagline?: string;
  /** Ordered list of Product slugs to display (pulls live from Product Management) */
  selectedProductSlugs?: string[];
  items: ProductTeaser[];
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  link: string;
  image?: string;
  videoUrl?: string;
  videoPoster?: string;
}

export interface NewsSectionContent {
  eyebrow: string;
  title: string;
  items: NewsItem[];
}

export interface ContactSectionContent {
  title: string;
  subtitle: string;
  email: string;
  phone: string;
  address: string;
}

export interface LandingPageContent {
  hero: HeroSectionContent;
  about: AboutSectionContent;
  mission: MissionSectionContent;
  products: ProductsSectionContent;
  news: NewsSectionContent;
  contact: ContactSectionContent;
  sections?: LandingSectionConfig[];
  imageTransforms?: ImageTransformMap;
  textScales?: TextScaleMap;
  translations?: ContentTranslationMap;
}

export type LandingPublishStatus = 'draft' | 'published';

export interface LandingCmsRecord {
  draft: LandingPageContent;
  published: LandingPageContent;
  status: LandingPublishStatus;
  updatedAt: string;
  publishedAt?: string;
}
