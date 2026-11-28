import { ProductEntity, ProductSectionConfig } from '../types/product';

/**
 * Standardized Product Asset Contract
 *
 * Each product folder under `/images/products/${slug}/` follows a clean,
 * consistent convention so that adding a new product only requires dropping
 * files with these exact names:
 *
 * - hero.png               -> Hero banner right mockup
 * - logo.png               -> App icon in About section
 * - card.png               -> Preview card on Corporate Landing page
 * - overview-phone.png     -> Large smartphone showcase spanning Section 2
 * - video-thumbnail.png    -> Video block cover artwork
 * - advantages.png         -> Phone mockup in "Why [Product]?" section
 * - guide/step-1.png       -> Role guide step 1
 * - guide/step-2.png       -> Role guide step 2
 * - guide/step-3.png       -> Role guide step 3
 * - guide/step-3-screens.png -> Role guide step 3 sub-screenshots (optional)
 * - guide/step-4.png       -> Role guide step 4
 * - guide/step-5.png       -> Role guide step 5
 */
export interface ProductAssets {
  /** Hero banner showcase image (desktop right) */
  hero: string;
  /** App brand icon / logo (About section yellow box) */
  logo: string;
  /** Product preview card image (Corporate landing & teasers) */
  card: string;
  /** Large smartphone showcase (Section 2: Overview / Benefits / Features) */
  overviewPhone: string;
  /** Video section artwork / thumbnail */
  videoArtwork: string;
  /** Phone mockup in "Why [Product]?" section */
  advantagesPhone: string;
  /** Helper to get role guide step image */
  getStepImage: (roleKey: string, index: number) => string;
}

/**
 * Single shared default configuration for the 8 Product Template sections.
 */
export const DEFAULT_PRODUCT_SECTIONS: ProductSectionConfig[] = [
  { id: 'hero', navLabel: 'Product', showInNav: true, visible: true, displayOrder: 1 },
  { id: 'about', showInNav: false, visible: true, displayOrder: 2 },
  { id: 'benefits', showInNav: false, visible: true, displayOrder: 3 },
  { id: 'features', navLabel: 'Features', showInNav: true, visible: true, displayOrder: 4 },
  { id: 'guide', navLabel: 'How it works', showInNav: true, visible: true, displayOrder: 5 },
  { id: 'video', showInNav: false, visible: true, displayOrder: 6 },
  { id: 'advantages', showInNav: false, visible: true, displayOrder: 7 },
  { id: 'download', showInNav: false, visible: true, displayOrder: 8 },
];

/**
 * Resolves visible Product Sections from a single shared source of truth.
 */
export function resolveProductSections(
  product?: Partial<ProductEntity> | null
): ProductSectionConfig[] {
  const configured = product?.sections;
  if (!configured || configured.length === 0) {
    return DEFAULT_PRODUCT_SECTIONS.filter((sec) => sec.visible !== false);
  }

  const byId = new Map(configured.map((sec) => [sec.id, sec]));
  return DEFAULT_PRODUCT_SECTIONS.map((def) => {
    const override = byId.get(def.id);
    return override ? { ...def, ...override } : def;
  })
    .filter((sec) => sec.visible !== false)
    .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
}

/**
 * Validates whether a store URL is a genuine external URL rather than a mock/placeholder.
 */
export function isPlaceholderStoreUrl(url?: string): boolean {
  if (!url) return true;
  const normalized = url.trim().toLowerCase();
  if (!normalized || normalized === '#') return true;
  if (normalized.includes('id000000000') || normalized.includes('example.com')) {
    return true;
  }
  return false;
}

/**
 * Returns resolved image paths for any product.
 * If custom paths are specified on the entity, they take priority;
 * otherwise it defaults to the standard convention: `/images/products/${slug}/${assetName}.png`
 */
export function getProductAssets(product: Partial<ProductEntity> & { slug: string }): ProductAssets {
  const slug = product.slug;
  const basePath = `/images/products/${slug}`;

  return {
    hero: product.heroImage || `${basePath}/hero.png`,
    logo: product.aboutImage || `${basePath}/logo.png`,
    card: product.cardImage || `${basePath}/card.png`,
    overviewPhone: product.overviewPhoneImage || `${basePath}/overview-phone.png`,
    videoArtwork: product.videoArtworkImage || `${basePath}/video-thumbnail.png`,
    advantagesPhone: product.advantagesPhoneImage || `${basePath}/advantages.png`,
    getStepImage: (roleKey: string, index: number) => {
      return `${basePath}/guide/${roleKey}/step-${index + 1}.png`;
    },
  };
}
