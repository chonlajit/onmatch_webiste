import { z } from 'zod';

/**
 * NFR-004: Reject unsafe URL schemes (javascript:, data:, vbscript:).
 * Allows relative paths (/images/...), http://, https://, mailto:, tel:, or empty string when optional.
 */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return false;
  }
  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:')
  );
}

const safeUrlSchema = z.string().refine(isSafeUrl, 'Unsafe URL scheme is prohibited (NFR-004)');
const slugSchema = z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid URL slug format');

export const productPayloadSchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(160),
  themeKey: z.string().min(1).max(80).default('car-match'),
  themeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#FFCA24'),
  tagline: z.string().max(300).default(''),
  headline: z.string().max(300).default(''),
  description: z.string().max(4000).default(''),
  platformBadges: z.array(z.string().max(40)).max(10).default([]),
  heroImage: safeUrlSchema.optional(),
  aboutTitle: z.string().max(300).default(''),
  aboutDescription: z.string().max(4000).default(''),
  aboutImage: safeUrlSchema.optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  order: z.number().int().min(0).max(9999).optional(),
  cardImage: safeUrlSchema.optional(),
  cardHoverVideoUrl: safeUrlSchema.optional(),
  cardShortDescription: z.string().max(1000).optional(),
  cardHoverDescription: z.string().max(4000).optional(),
  cardBadge: z.string().max(80).optional(),
  overviewPhoneImage: safeUrlSchema.optional(),
  videoArtworkImage: safeUrlSchema.optional(),
  advantagesPhoneImage: safeUrlSchema.optional(),
  videoUrl: safeUrlSchema.optional(),
  sections: z.array(z.record(z.unknown())).optional(),
  benefits: z.array(z.record(z.unknown())).optional(),
  coreBenefits: z.array(z.record(z.unknown())).optional(),
  features: z.array(z.record(z.unknown())).optional(),
  processSteps: z.array(z.record(z.unknown())).optional(),
  roleGuideSteps: z.array(z.record(z.unknown())).optional(),
  buyerGuideSteps: z.array(z.record(z.unknown())).optional(),
  sellerGuideSteps: z.array(z.record(z.unknown())).optional(),
  audienceBenefits: z.array(z.record(z.unknown())).optional(),
  roleTabs: z.array(z.record(z.unknown())).optional(),
  videos: z.array(z.record(z.unknown())).optional(),
  advantages: z.array(z.record(z.unknown())).optional(),
  navIcon: z.string().max(8000).optional(),
  heroHeadlineAccent: z.string().max(300).optional(),
  heroCtaText: z.string().max(120).optional(),
  aboutEyebrow: z.string().max(200).optional(),
  benefitsHeadline: z.string().max(300).optional(),
  featuresEyebrow: z.string().max(200).optional(),
  featuresTitle: z.string().max(300).optional(),
  roleGuideEyebrow: z.string().max(200).optional(),
  roleGuideTitle: z.string().max(300).optional(),
  roleGuideSelectorLabel: z.string().max(200).optional(),
  videoEyebrow: z.string().max(200).optional(),
  videoTitle: z.string().max(300).optional(),
  whyEyebrow: z.string().max(200).optional(),
  whyTitle: z.string().max(300).optional(),
  whyDescription: z.string().max(4000).optional(),
  downloadHeadlinePrefix: z.string().max(200).optional(),
  storeUrls: z
    .object({
      appStore: safeUrlSchema.default(''),
      googlePlay: safeUrlSchema.default('')
    })
    .optional(),
  statistics: z.record(z.unknown()).optional(),
  imageTransforms: z.record(z.unknown()).optional(),
  textScales: z.record(z.number().min(0.5).max(2.5)).optional(),
  translations: z.record(z.record(z.string().max(20000))).optional()
});

export const landingPayloadSchema = z.object({
  hero: z.record(z.unknown()),
  about: z.record(z.unknown()),
  mission: z.record(z.unknown()),
  products: z.record(z.unknown()),
  news: z.record(z.unknown()),
  contact: z.record(z.unknown()),
  sections: z.array(z.record(z.unknown())).optional(),
  draft: z.record(z.unknown()).optional(),
  published: z.record(z.unknown()).optional(),
  status: z.enum(['draft', 'published']).optional(),
  publishedAt: z.string().max(60).optional(),
  imageTransforms: z.record(z.unknown()).optional(),
  textScales: z.record(z.number().min(0.5).max(2.5)).optional(),
  translations: z.record(z.record(z.string().max(20000))).optional()
});

export const companyPayloadSchema = z.object({
  profile: z.object({
    nameTh: z.string().max(200),
    nameEn: z.string().max(200),
    descriptionTh: z.string().max(2000),
    descriptionEn: z.string().max(2000),
    logoUrl: safeUrlSchema,
    coverImageUrl: safeUrlSchema,
    tagline: z.string().max(300),
    aboutCompany: z.string().max(4000)
  }),
  contact: z.object({
    primaryPhone: z.string().max(60),
    secondaryPhone: z.string().max(60).default(''),
    primaryEmail: z.string().max(160),
    contactEmail: z.string().max(160).default(''),
    addressTh: z.string().max(500),
    addressEn: z.string().max(500).default(''),
    googleMapsUrl: safeUrlSchema.default(''),
    businessHours: z.string().max(200).default('')
  }),
  socialLinks: z
    .array(
      z.object({
        id: z.string().min(1),
        platform: z.enum(['facebook', 'instagram', 'tiktok', 'youtube', 'line', 'linkedin', 'x', 'other']),
        displayName: z.string().max(100),
        url: safeUrlSchema,
        icon: z.string().max(100).optional(),
        displayOrder: z.number().int().min(0),
        enabled: z.boolean()
      })
    )
    .max(30),
  externalLinks: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().max(120),
        url: safeUrlSchema,
        displayOrder: z.number().int().min(0),
        enabled: z.boolean()
      })
    )
    .max(30)
});

export const newsPayloadSchema = z.object({
  slug: slugSchema,
  titleTh: z.string().min(1).max(300),
  titleEn: z.string().max(300).default(''),
  shortDescription: z.string().max(1000).default(''),
  category: z.string().max(100).default('General'),
  tags: z.array(z.string().max(50)).max(20).default([]),
  contentTh: z.string().max(20000).default(''),
  contentEn: z.string().max(20000).default(''),
  coverImage: safeUrlSchema.default(''),
  additionalImages: z
    .array(
      z.object({
        id: z.string().min(1),
        url: safeUrlSchema,
        caption: z.string().max(300).optional(),
        displayOrder: z.number().int().min(0)
      })
    )
    .max(20)
    .default([]),
  videoUrl: safeUrlSchema.default(''),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  publishDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'publishDate must be YYYY-MM-DD'),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  featured: z.boolean().default(false),
  seoTitle: z.string().max(160).default(''),
  seoDescription: z.string().max(320).default(''),
  externalLinks: z
    .array(
      z.object({
        id: z.string().min(1),
        type: z.enum(['facebook_post', 'facebook_page', 'youtube', 'external_website', 'related_article', 'custom']),
        label: z.string().max(120),
        url: safeUrlSchema,
        displayOrder: z.number().int().min(0),
        enabled: z.boolean()
      })
    )
    .max(20)
    .default([]),
  translations: z.record(z.record(z.string().max(20000))).optional()
});

export const translateBatchSchema = z.object({
  targetLang: z.enum(['en', 'zh']),
  texts: z.array(z.string().max(4000)).min(1).max(60)
});

export const adminTranslateFieldsSchema = z.object({
  targetLang: z.enum(['en', 'zh']),
  fields: z.record(z.string().max(4000))
});

export const analyticsEventSchema = z.object({
  eventType: z.enum([
    'session_start',
    'page_view',
    'product_view',
    'product_cta_click',
    'store_badge_click',
    'external_link_click',
    'news_view',
    'contact_submit'
  ]),
  pagePath: z.string().min(1).max(300),
  pageTitle: z.string().max(300).optional(),
  referrer: z.string().max(300).optional(),
  productSlug: z.string().max(120).optional(),
  newsSlug: z.string().max(120).optional(),
  targetUrl: safeUrlSchema.optional(),
  label: z.string().max(160).optional(),
  sessionAnonId: z.string().max(128).optional(),
  visitorAnonId: z.string().max(128).optional(),
  deviceCategory: z.enum(['desktop', 'tablet', 'mobile']).optional(),
  browserCategory: z.enum(['chrome', 'safari', 'firefox', 'edge', 'other']).optional(),
  utmSource: z.string().max(120).optional(),
  utmMedium: z.string().max(120).optional(),
  utmCampaign: z.string().max(160).optional()
});

export const contactInquirySchema = z.object({
  name: z.string().min(1).max(160),
  email: z.string().email().max(160),
  phone: z.string().max(40).optional(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(4000)
});
