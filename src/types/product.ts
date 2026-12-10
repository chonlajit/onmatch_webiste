/**
 * ONMATCH Product Data Model Specification
 * Complies with Approved Baseline v1.3.0 and CAR MATCH Master Template (223:405)
 */

import { ImageTransformMap } from './mediaTransform';
import { TextScaleMap } from './textScale';
import { ContentTranslationMap } from '../i18n/LanguageContext';

export type ProductStatus = 'draft' | 'published' | 'archived';

export type ProductIconKey =
  | 'search'
  | 'matching'
  | 'chat'
  | 'car'
  | 'swipe'
  | 'filter'
  | 'shield'
  | 'play'
  | 'briefcase'
  | 'building'
  | 'users'
  | 'user-check'
  | 'award'
  | 'trending-up'
  | 'target'
  | 'clipboard'
  | 'home'
  | 'map-pin'
  | 'key'
  | 'compass'
  | 'zap'
  | 'sparkles'
  | 'cpu'
  | 'globe'
  | 'smartphone'
  | 'bell'
  | 'clock'
  | 'calendar'
  | 'heart'
  | 'star'
  | 'check-circle'
  | 'lock'
  | 'credit-card'
  | 'headset'
  | 'thumbs-up'
  | 'rocket';

export type ProductSectionId =
  | 'hero'
  | 'about'
  | 'benefits'
  | 'features'
  | 'guide'
  | 'video'
  | 'advantages'
  | 'download';

export interface ProductSectionConfig {
  id: ProductSectionId;
  navLabel?: string;
  showInNav?: boolean;
  visible?: boolean;
  displayOrder?: number;
}

export interface ProductBenefitItem {
  id: string;
  iconName?: ProductIconKey | string;
  title: string;
  description: string;
  isAccent?: boolean;
}

export interface ProductRoleTab {
  key: string;
  tabLabel: string;
  heading: string;
  steps: RoleGuideStep[];
}

export type ProductMediaPostType = 'video_only' | 'media_post';
export type ProductMediaKind = 'video' | 'image';

export interface ProductVideoItem {
  id: string;
  /** 'video_only' = video-only slide (default) | 'media_post' = image/video + caption post */
  postType?: ProductMediaPostType;
  /** Media kind when postType === 'media_post' */
  mediaType?: ProductMediaKind;
  title?: string;
  caption?: string;
  url?: string;
  thumbnail?: string;
  imageUrl?: string;
  /** Additional gallery images when postType === 'media_post' && mediaType === 'image' */
  extraImages?: string[];
}

export interface ProductStoreUrls {
  /** Apple App Store canonical direct product URL */
  appStore: string;
  /** Google Play Store canonical direct product URL */
  googlePlay: string;
}

export interface ProductStatistics {
  /** Formatted download milestone string (e.g. "1,000+") */
  downloads: string;
  /** Numerical score out of 5.0 (e.g. 4.4) */
  rating: number;
  /** Total user reviews count if available */
  reviewCount?: number;
  /** Attribution source indicator */
  source: 'BASELINE_MOCK' | 'PUBLIC_STORE' | 'OFFICIAL_API';
  /** ISO 8601 string of last data sync */
  updatedAt?: string;
  /** Future real-stats API integration: Google Play Package ID (e.g. com.onmatch.carmatch) */
  androidPackageId?: string;
  /** Future real-stats API integration: Apple App Store Numeric ID (e.g. 6502849123) */
  iosAppId?: string;
  /** Future real-stats API integration: Optional custom backend/webhook endpoint URL */
  syncEndpointUrl?: string;
  /** Toggle for future automated store statistics sync */
  autoSyncEnabled?: boolean;
}

export interface ProductFeature {
  id: string;
  title: string;
  description: string;
  iconName?: ProductIconKey | string;
}

export interface ProductProcessStep {
  step: string; // e.g. "01", "02", "03"
  title: string;
  description: string;
}

export interface AudienceBenefitGroup {
  targetAudience: string; // e.g. "สำหรับผู้ซื้อ (Buyer)" | "สำหรับผู้ขาย (Seller)"
  steps: Array<{
    title: string;
    description: string;
  }>;
}

export interface RoleGuideStep {
  step: string; // e.g. "01", "02", "03", "04", "05"
  title: string;
  description: string;
  image: string;
  screenshotsImage?: string;
  /** Additional supplementary images for this step */
  extraImages?: string[];
  /** Layout direction for supplementary images: 'row' (horizontal) or 'column' (vertical) */
  extraImagesLayout?: 'row' | 'column';
}

export interface ProductEntity {
  id: string;
  slug: string; // e.g. 'car-match', 'job-match', 'home-match'
  name: string; // e.g. 'CAR MATCH'
  themeKey: 'car-match' | 'job-match' | 'home-match' | string;
  themeColor: string; // e.g. '#FFCA24'
  tagline: string;
  headline: string;
  description: string;
  platformBadges: string[]; // e.g. ['IPHONE', 'ANDROID']
  heroImage?: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutImage?: string;
  cardImage?: string;
  /** Dedicated Landing Page Product Card fields */
  cardHoverVideoUrl?: string;
  cardShortDescription?: string;
  cardHoverDescription?: string;
  cardBadge?: string;
  overviewPhoneImage?: string;
  videoArtworkImage?: string;
  advantagesPhoneImage?: string;
  storeUrls: ProductStoreUrls;
  statistics: ProductStatistics;
  features: ProductFeature[];
  processSteps: ProductProcessStep[];
  roleGuideSteps?: RoleGuideStep[];
  buyerGuideSteps?: RoleGuideStep[];
  sellerGuideSteps?: RoleGuideStep[];
  audienceBenefits: AudienceBenefitGroup[];
  videoUrl?: string;
  status: ProductStatus;
  order: number;
  // Shared Product Template (v2.1) optional data-driven fields
  navIcon?: ProductIconKey | string;
  heroHeadlineAccent?: string;
  heroCtaText?: string;
  aboutEyebrow?: string;
  benefitsHeadline?: string;
  coreBenefits?: ProductBenefitItem[];
  featuresEyebrow?: string;
  featuresTitle?: string;
  roleGuideEyebrow?: string;
  roleGuideTitle?: string;
  roleGuideSelectorLabel?: string;
  roleTabs?: ProductRoleTab[];
  videoEyebrow?: string;
  videoTitle?: string;
  videos?: ProductVideoItem[];
  whyEyebrow?: string;
  whyTitle?: string;
  whyDescription?: string;
  downloadHeadlinePrefix?: string;
  sections?: ProductSectionConfig[];
  imageTransforms?: ImageTransformMap;
  textScales?: TextScaleMap;
  translations?: ContentTranslationMap;
}
