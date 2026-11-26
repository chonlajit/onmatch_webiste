import { ProductEntity } from '../types/product';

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
  getStepImage: (role: 'buyer' | 'seller', index: number) => string;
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
    getStepImage: (role: 'buyer' | 'seller', index: number) => {
      return `${basePath}/guide/${role}/step-${index + 1}.png`;
    },
  };
}
