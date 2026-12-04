import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getImageCropStyle } from '../types/mediaTransform';
import { getAutoGridStyle } from '../utils/autoGrid';
import { ProductEntity, ProductRoleTab, ProductVideoItem } from '../types/product';
import { trackProductView, trackCtaClick, trackStoreClick } from '../analytics/gtm';
import {
  getProductAssets,
  isPlaceholderStoreUrl,
  resolveProductSections,
} from '../utils/productAssets';
import { PlayIcon, ProductIcon } from './icons/ProductIcons';

interface ProductTemplateProps {
  product: ProductEntity;
  onNavigate: (path: string) => void;
  /** When true (Admin Live Preview), suppresses analytics events and window scroll side effects */
  previewMode?: boolean;
}

/**
 * Resolves Role Tabs with priority:
 * 1. product.roleTabs
 * 2. Legacy buyerGuideSteps / sellerGuideSteps / roleGuideSteps
 * 3. Empty array (section hidden)
 */
function resolveRoleTabs(product: ProductEntity): ProductRoleTab[] {
  if (product.roleTabs && product.roleTabs.length > 0) {
    return product.roleTabs;
  }

  const legacyTabs: ProductRoleTab[] = [];
  if (product.buyerGuideSteps && product.buyerGuideSteps.length > 0) {
    legacyTabs.push({
      key: 'buyer',
      tabLabel: 'ผู้ซื้อ',
      heading: 'สำหรับผู้ซื้อ',
      steps: product.buyerGuideSteps,
    });
  }
  if (product.sellerGuideSteps && product.sellerGuideSteps.length > 0) {
    legacyTabs.push({
      key: 'seller',
      tabLabel: 'ผู้ขาย',
      heading: 'สำหรับผู้ขาย',
      steps: product.sellerGuideSteps,
    });
  }
  if (legacyTabs.length === 0 && product.roleGuideSteps && product.roleGuideSteps.length > 0) {
    legacyTabs.push({
      key: 'default',
      tabLabel: product.name,
      heading: product.name,
      steps: product.roleGuideSteps,
    });
  }

  return legacyTabs;
}

const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = 'none';
};

const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.display = '';
};

export const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  previewMode = false,
}) => {
  const assets = useMemo(() => getProductAssets(product), [product]);
  const visibleSections = useMemo(() => resolveProductSections(product), [product]);
  const visibleSectionIds = useMemo(
    () => new Set(visibleSections.map((s) => s.id)),
    [visibleSections]
  );

  const roleTabs = useMemo(() => resolveRoleTabs(product), [product]);
  const [activeRoleKey, setActiveRoleKey] = useState<string>(roleTabs[0]?.key || '');
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);
  const [hoveredBenefit, setHoveredBenefit] = useState<string | null>(null);
  const [activeAdvCard, setActiveAdvCard] = useState<string | null>(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [activePostImageIndex, setActivePostImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [hasStartedVideo, setHasStartedVideo] = useState(false);
  const [failedVideoIds, setFailedVideoIds] = useState<Set<string>>(() => new Set());
  const [failedThumbIds, setFailedThumbIds] = useState<Set<string>>(() => new Set());
  const [portraitMediaIds, setPortraitMediaIds] = useState<Record<string, boolean>>({});
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoTouchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!previewMode) {
      trackProductView(product.slug, product.name, 'product_page');
      window.scrollTo(0, 0);
      setActiveRoleKey(roleTabs[0]?.key || '');
      setActiveVideoIndex(0);
      setHasStartedVideo(false);
    } else {
      setActiveRoleKey((prev) =>
        roleTabs.some((tab) => tab.key === prev) ? prev : roleTabs[0]?.key || ''
      );
    }
    setFailedVideoIds(new Set());
    setFailedThumbIds(new Set());
  }, [product, roleTabs, previewMode]);

  const activeRoleTab =
    roleTabs.find((tab) => tab.key === activeRoleKey) || roleTabs[0] || null;
  const currentSteps = activeRoleTab?.steps || [];

  const videoItems: ProductVideoItem[] = useMemo(() => {
    if (product.videos && product.videos.length > 0) {
      return product.videos;
    }
    if (product.videoUrl?.trim() || assets.videoArtwork?.trim()) {
      return [
        {
          id: `${product.slug}-video-0`,
          title: product.name,
          url: product.videoUrl?.trim() || undefined,
          thumbnail: assets.videoArtwork?.trim() || undefined,
        },
      ];
    }
    return [];
  }, [product.videos, product.videoUrl, product.slug, product.name, assets.videoArtwork]);

  const activeVideo = videoItems[activeVideoIndex] || videoItems[0];
  const activeVideoId = activeVideo?.id || '';
  const activePostType = activeVideo?.postType ?? 'video_only';
  const activeMediaType = activeVideo?.mediaType ?? 'video';
  const isMediaPost = activePostType === 'media_post';
  const isImagePost = isMediaPost && activeMediaType === 'image';
  const activeVideoUrl = activeVideo?.url?.trim() || '';
  const activeImageUrl =
    activeVideo?.imageUrl?.trim() ||
    activeVideo?.thumbnail?.trim() ||
    assets.videoArtwork?.trim() ||
    '';
  const activeVideoThumbnail = activeVideo?.thumbnail?.trim() || assets.videoArtwork?.trim() || '';
  const activePostImages = useMemo(() => {
    if (!isImagePost) return [];
    const list: string[] = [];
    if (activeImageUrl) list.push(activeImageUrl);
    if (Array.isArray(activeVideo?.extraImages)) {
      for (const raw of activeVideo.extraImages) {
        const trimmed = typeof raw === 'string' ? raw.trim() : '';
        if (trimmed) list.push(trimmed);
      }
    }
    return list;
  }, [isImagePost, activeImageUrl, activeVideo?.extraImages]);

  useEffect(() => {
    setActivePostImageIndex(0);
    setLightboxOpen(false);
    setLightboxZoomed(false);
  }, [activeVideoId, activeVideoIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setLightboxZoomed(false);
      } else if (activePostImages.length > 1 && e.key === 'ArrowRight') {
        setActivePostImageIndex((prev) => (prev < activePostImages.length - 1 ? prev + 1 : 0));
        setLightboxZoomed(false);
      } else if (activePostImages.length > 1 && e.key === 'ArrowLeft') {
        setActivePostImageIndex((prev) => (prev > 0 ? prev - 1 : activePostImages.length - 1));
        setLightboxZoomed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, activePostImages.length]);

  const safePostImageIdx =
    activePostImages.length > 0 ? Math.min(activePostImageIndex, activePostImages.length - 1) : 0;
  const activeGalleryImageUrl =
    isImagePost && activePostImages.length > 0 ? activePostImages[safePostImageIdx] : activeImageUrl;
  const activePortraitKey = isImagePost
    ? `${activeVideoId}:${safePostImageIdx}`
    : activeVideoId;
  const activeImageCropKey =
    isImagePost && safePostImageIdx > 0
      ? `video.${activeVideoId || 'primary'}.img.${safePostImageIdx}`
      : `video.${activeVideoId || 'primary'}`;
  const hasPlayableVideo = Boolean(!isImagePost && activeVideoUrl && !failedVideoIds.has(activeVideoId));
  const hasDisplayableThumb = Boolean(
    (isImagePost ? activeGalleryImageUrl : activeVideoThumbnail) && !failedThumbIds.has(activeVideoId)
  );

  const hasDisplayableVideoContent = useMemo(
    () =>
      videoItems.some((item) => {
        const itemUrl = item.url?.trim() || '';
        const itemImage = item.imageUrl?.trim() || '';
        const itemThumb = item.thumbnail?.trim() || assets.videoArtwork?.trim() || '';
        const itemCaption = item.caption?.trim() || '';
        const itemHasVideo = Boolean(itemUrl && !failedVideoIds.has(item.id));
        const itemHasThumb = Boolean((itemImage || itemThumb) && !failedThumbIds.has(item.id));
        return itemHasVideo || itemHasThumb || Boolean(itemCaption);
      }),
    [videoItems, assets.videoArtwork, failedVideoIds, failedThumbIds]
  );

  const handleFeaturesClick = () => {
    if (!previewMode) {
      trackCtaClick(product.slug, 'features_cta', 'hero', product.heroCtaText || 'Features');
      const el = document.getElementById('features');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleVideo = () => {
    if (!hasPlayableVideo || !videoRef.current) return;
    if (videoRef.current.paused) {
      setHasStartedVideo(true);
      videoRef.current
        .play()
        .catch(() => setHasStartedVideo(false));
    } else {
      videoRef.current.pause();
    }
  };

  const handleSelectVideoSlide = (idx: number) => {
    if (idx >= videoItems.length) return;
    setActiveVideoIndex(idx);
    setHasStartedVideo(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handleStoreClick = (
    platform: 'apple_app_store' | 'google_play_store',
    url: string,
    event?: React.MouseEvent<HTMLAnchorElement>
  ) => {
    if (previewMode) {
      event?.preventDefault();
      return;
    }
    if (isPlaceholderStoreUrl(url)) return;
    trackStoreClick(product.slug, platform, 'download_section', url);
  };

  const renderStoreBadge = (
    platform: 'google_play_store' | 'apple_app_store',
    url: string | undefined,
    subText: string,
    title: string,
    iconPath: string
  ) => {
    const isPlaceholder = isPlaceholderStoreUrl(url);
    const badgeContent = (
      <>
        <svg className="prd-store-badge__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={iconPath} />
        </svg>
        <div className="prd-store-badge__text">
          <span className="prd-store-badge__sub">
            {isPlaceholder ? 'เร็วๆ นี้ (Coming Soon)' : subText}
          </span>
          <span className="prd-store-badge__name">{title}</span>
        </div>
      </>
    );

    if (isPlaceholder || !url) {
      return (
        <div
          key={platform}
          className="prd-store-badge prd-store-badge--disabled"
          aria-disabled="true"
          title="กำลังเตรียมเปิดให้บริการ"
        >
          {badgeContent}
        </div>
      );
    }

    return (
      <a
        key={platform}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="prd-store-badge"
        onClick={(e) => handleStoreClick(platform, url, e)}
      >
        {badgeContent}
      </a>
    );
  };

  const showOverviewWrapper =
    visibleSectionIds.has('about') ||
    visibleSectionIds.has('benefits') ||
    visibleSectionIds.has('features');

  return (
    <div className="product-page" data-theme={product.themeKey}>
      {/* ====================================================================
          SECTION 1: Hero Section (Figma 223:440)
          ==================================================================== */}
      {visibleSectionIds.has('hero') && (
        <section id="hero" className="prd-hero">
          <div className="prd-hero__photo-wrap">
            <img
              key={assets.hero}
              src={assets.hero}
              alt={product.name}
              className="prd-hero__photo"
              data-crop-key="heroImage"
              style={getImageCropStyle(product.imageTransforms, 'heroImage')}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
          </div>

          <div className="container prd-hero__inner">
            <div className="prd-hero__text">
              <p className="prd-hero__tagline">{product.tagline}</p>

              <h1 className="prd-hero__headline">
                {product.headline}
                {product.heroHeadlineAccent && (
                  <span className="prd-hero__headline--accent">
                    {product.heroHeadlineAccent}
                  </span>
                )}
              </h1>

              <p className="prd-hero__desc">{product.description}</p>

              <button
                type="button"
                className="prd-hero__cta-btn"
                onClick={handleFeaturesClick}
              >
                {product.heroCtaText || 'Features ↗'}
              </button>

              {product.platformBadges && product.platformBadges.length > 0 && (
                <div className="prd-hero__platforms">
                  {product.platformBadges.map((badge) => {
                    const upper = badge.toUpperCase();
                    return (
                      <span key={badge} className="prd-hero__platform-pill">
                        {upper === 'IPHONE' || upper === 'IOS' ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83zM15.97 6.37c.61-.75 1.04-1.8 1.01-2.87-.96.04-2.07.65-2.73 1.41-.57.65-.99 1.7-1 2.76 1.05.08 2.11-.55 2.72-1.3z" />
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M17.52 15.34c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m-11.05 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m11.4-6.02 2-3.46a.42.42 0 0 0-.15-.57.42.42 0 0 0-.57.15L17.13 8.87C15.59 8.41 13.85 8.08 12 8.08s-3.59.33-5.14.86L4.84 5.44a.42.42 0 0 0-.57-.15.42.42 0 0 0-.15.57l2 3.46C2.69 11.19.34 14.66 0 18.76h24c-.34-4.1-2.69-7.57-6.13-9.44" />
                          </svg>
                        )}
                        {badge}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="prd-hero__yellow-strip">
            <span className="prd-hero__strip-left">ONMATCH  /  CONNECTING POSSIBILITIES</span>
            <span className="prd-hero__strip-right">สร้างเทคโนโลยี เชื่อมต่อทุกความเป็นไปได้</span>
          </div>
        </section>
      )}

      {/* ====================================================================
          SECTION 2: Product Overview Wrapper (Figma 223:406)
          ==================================================================== */}
      {showOverviewWrapper && (
        <div className="prd-overview-wrapper">
          {/* SECTION 2a: Product About */}
          {visibleSectionIds.has('about') && (
            <section id="about" className="prd-about">
              <div className="prd-about__dark-bg">
                <div className="container prd-about__inner">
                  <div className="prd-about__brand-art">
                    <div className="prd-about__brand-circle">
                      <img
                        key={assets.logo}
                        src={assets.logo}
                        alt={product.name}
                        className="prd-about__brand-img"
                        data-crop-key="aboutImage"
                        style={getImageCropStyle(product.imageTransforms, 'aboutImage')}
                        onLoad={handleImageLoad}
                        onError={handleImageError}
                      />
                    </div>
                    <span className="prd-about__product-label">{product.name}</span>
                  </div>

                  <div className="prd-about__text-wrap">
                    <p className="prd-about__eyebrow">
                      {product.aboutEyebrow || `ABOUT ${product.name}`}
                    </p>
                    <h2 className="prd-about__title">{product.aboutTitle}</h2>
                    <p className="prd-about__desc">{product.aboutDescription}</p>
                  </div>

                  {product.statistics && (
                    <div className="prd-about__stats" data-stat-source={product.statistics.source}>
                      <div className="prd-about__stat-badge prd-about__stat-badge--yellow">
                        <span className="prd-about__stat-num">{product.statistics.downloads}</span>
                        <span className="prd-about__stat-label">Downloads</span>
                      </div>
                      <div className="prd-about__stat-badge prd-about__stat-badge--light">
                        <span className="prd-about__stat-rating">{product.statistics.rating} ★</span>
                        <span className="prd-about__stat-label">
                          {product.statistics.reviewCount && product.statistics.reviewCount > 0
                            ? `Rating (${product.statistics.reviewCount.toLocaleString()} รีวิว)`
                            : 'Rating'}
                        </span>
                      </div>
                      {product.statistics.source === 'BASELINE_MOCK' && (
                        <span className="prd-about__stat-source-note">
                          * ข้อมูลอ้างอิงเบื้องต้น (BASELINE_MOCK)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Overview Phone Visual — Absolute right on Desktop (>1024px), Inline Centered between #about & #benefits on <=1024px / DD-02 */}
          <div className="prd-overview__right-phone-wrap" aria-hidden="true">
            <img
              key={assets.overviewPhone}
              src={assets.overviewPhone}
              alt={`${product.name} App Interface`}
              className="prd-overview__phone-img"
              data-crop-key="overviewPhoneImage"
              style={getImageCropStyle(product.imageTransforms, 'overviewPhoneImage')}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
          </div>

          {/* SECTION 2b: Benefits Row */}
          {visibleSectionIds.has('benefits') &&
            product.coreBenefits &&
            product.coreBenefits.length > 0 && (
              <section id="benefits" className="prd-benefits">
                <div className="prd-benefits__dark-panel">
                  {product.benefitsHeadline && (
                    <h2 className="prd-benefits__headline" style={{ whiteSpace: 'pre-line' }}>
                      {product.benefitsHeadline}
                    </h2>
                  )}
                  <p className="prd-mobile-tap-hint">แตะการ์ดเพื่อดูรายละเอียด</p>

                  <div
                    className="prd-benefits__cards"
                    style={getAutoGridStyle(product.coreBenefits.length, 3)}
                  >
                    {product.coreBenefits.map((benefit) => {
                      const isOpen = hoveredBenefit === benefit.id;
                      return (
                        <div
                          key={benefit.id}
                          role="button"
                          tabIndex={0}
                          aria-expanded={isOpen}
                          className={`prd-benefit-card ${benefit.isAccent ? 'prd-benefit-card--accent' : ''} ${isOpen ? 'prd-benefit-card--hovered' : ''
                            }`}
                          onMouseEnter={() => setHoveredBenefit(benefit.id)}
                          onMouseLeave={() => setHoveredBenefit(null)}
                          onClick={() => setHoveredBenefit((cur) => (cur === benefit.id ? null : benefit.id))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setHoveredBenefit((cur) => (cur === benefit.id ? null : benefit.id));
                            }
                          }}
                        >
                          <div className="prd-benefit-card__front">
                            <span className="prd-benefit-card__icon prd-benefit-card__icon--svg">
                              <ProductIcon name={benefit.iconName} size={64} color="#ffca24" />
                            </span>
                            <h3 className="prd-benefit-card__title">{benefit.title}</h3>
                          </div>
                          <div className="prd-benefit-card__drawer">
                            <span className="prd-benefit-card__drawer-label">รายละเอียด</span>
                            <strong className="prd-benefit-card__drawer-title">{benefit.title}</strong>
                            <p className="prd-benefit-card__drawer-desc">{benefit.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

          {/* SECTION 2c: Key Features Grid */}
          {visibleSectionIds.has('features') &&
            product.features &&
            product.features.length > 0 && (
              <section id="features" className="prd-features">
                <div className="prd-features__dark-panel">
                  <div className="prd-features__header">
                    <p className="prd-features__eyebrow">
                      {product.featuresEyebrow || 'key features'}
                    </p>
                    <h2 className="prd-features__title">
                      {product.featuresTitle || 'ฟีเจอร์หลัก'}
                    </h2>
                    <p className="prd-mobile-tap-hint prd-mobile-tap-hint--dark">
                      แตะการ์ดเพื่อดูรายละเอียด
                    </p>
                  </div>

                  <div
                    className="prd-features__grid"
                    style={getAutoGridStyle(product.features.length, 3)}
                  >
                    {product.features.map((feature) => {
                      const isOpen = hoveredFeature === feature.id;
                      return (
                        <div
                          key={feature.id}
                          role="button"
                          tabIndex={0}
                          aria-expanded={isOpen}
                          className={`prd-feature-card ${isOpen ? 'prd-feature-card--hovered' : ''
                            }`}
                          onMouseEnter={() => setHoveredFeature(feature.id)}
                          onMouseLeave={() => setHoveredFeature(null)}
                          onClick={() => setHoveredFeature((cur) => (cur === feature.id ? null : feature.id))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setHoveredFeature((cur) => (cur === feature.id ? null : feature.id));
                            }
                          }}
                        >
                          <div className="prd-feature-card__front">
                            <span
                              className="prd-feature-card__icon prd-feature-card__icon--svg"
                              aria-hidden="true"
                            >
                              <ProductIcon name={feature.iconName} size={52} color="#ffca24" />
                            </span>
                            <h3 className="prd-feature-card__title">{feature.title}</h3>
                          </div>
                          <div className="prd-feature-card__drawer">
                            <span className="prd-feature-card__drawer-label">รายละเอียด</span>
                            <strong className="prd-feature-card__drawer-title">{feature.title}</strong>
                            <p className="prd-feature-card__drawer-desc">{feature.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
        </div>
      )}

      {/* ====================================================================
          SECTION 3: How It Works — Dynamic Role Guide (Figma 223:457)
          ==================================================================== */}
      {visibleSectionIds.has('guide') && roleTabs.length > 0 && activeRoleTab && (
        <section id="guide" className="prd-guide">
          <div className="prd-guide__yellow-banner">
            <div className="container prd-guide__banner-inner">
              <div className="prd-guide__header">
                <p className="prd-guide__eyebrow">
                  {product.roleGuideEyebrow || 'HOW IT WORKS'}
                </p>
                <h2 className="prd-guide__title">
                  {product.roleGuideTitle || 'เริ่มต้นง่าย ๆ เพียงไม่กี่ขั้นตอน'}
                </h2>
              </div>

              {roleTabs.length > 1 && (
                <div className="prd-guide__role-selector">
                  <span className="prd-guide__role-label">
                    {product.roleGuideSelectorLabel || 'คุณเป็นใคร'}
                  </span>
                  <div className="prd-guide__role-tabs">
                    {roleTabs.map((tab, tabIdx) => (
                      <React.Fragment key={tab.key}>
                        {tabIdx > 0 && <span className="prd-guide__role-divider" />}
                        <button
                          type="button"
                          className={`prd-guide__role-tab ${activeRoleTab.key === tab.key ? 'prd-guide__role-tab--active' : ''
                            }`}
                          onClick={() => setActiveRoleKey(tab.key)}
                        >
                          {tab.tabLabel}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="container prd-guide__inner">
            <h2 className="prd-guide__role-heading">{activeRoleTab.heading}</h2>

            <div className="prd-guide__grid">
              {currentSteps.map((step, idx) => {
                const extraList = (step.extraImages ?? []).filter(Boolean);
                const hasSubImages = Boolean(step.screenshotsImage) || extraList.length > 0;
                const isRowSpanStep = hasSubImages && step.extraImagesLayout !== 'column';
                return (
                <div
                  key={`${activeRoleTab.key}-${step.step || idx}`}
                  className={`prd-guide-card prd-guide-card--step-${step.step}${
                    isRowSpanStep ? ' prd-guide-card--full-row' : ''
                  }`}
                >
                  <div className="prd-guide-card__header">
                    <div className="prd-guide-card__badge">
                      <span className="prd-guide-card__num">{step.step}</span>
                    </div>
                    <h3 className="prd-guide-card__title">{step.title}</h3>
                  </div>

                  <div className="prd-guide-card__img-box">
                    <img
                      key={step.image || assets.getStepImage(activeRoleTab.key, idx)}
                      src={step.image || assets.getStepImage(activeRoleTab.key, idx)}
                      alt={step.title}
                      className="prd-guide-card__main-img"
                      data-crop-key={`guide.${activeRoleTab.key}.${idx}`}
                      style={getImageCropStyle(product.imageTransforms, `guide.${activeRoleTab.key}.${idx}`)}
                      onLoad={handleImageLoad}
                      onError={handleImageError}
                    />
                    {step.screenshotsImage && (
                      <img
                        key={step.screenshotsImage}
                        src={step.screenshotsImage}
                        alt={`${step.title} preview`}
                        className="prd-guide-card__sub-img"
                        data-crop-key={`guide.${activeRoleTab.key}.${idx}.sub`}
                        style={getImageCropStyle(
                          product.imageTransforms,
                          `guide.${activeRoleTab.key}.${idx}.sub`
                        )}
                        onLoad={handleImageLoad}
                        onError={handleImageError}
                      />
                    )}
                    {extraList.length > 0 &&
                      (isRowSpanStep ? (
                        extraList.map((extraSrc, extraIdx) => {
                          const extraKey = `guide.${activeRoleTab.key}.${idx}.extra.${extraIdx}`;
                          return (
                            <img
                              key={`${extraKey}-${extraSrc}`}
                              src={extraSrc}
                              alt={`${step.title} extra ${extraIdx + 1}`}
                              className="prd-guide-card__sub-img"
                              data-crop-key={extraKey}
                              style={{
                                display: 'block',
                                height: 'auto',
                                ...getImageCropStyle(product.imageTransforms, extraKey),
                              }}
                              onLoad={handleImageLoad}
                              onError={handleImageError}
                            />
                          );
                        })
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                            alignItems: 'center',
                            marginTop: '12px',
                            width: '100%',
                          }}
                        >
                          {extraList.map((extraSrc, extraIdx) => {
                            const extraKey = `guide.${activeRoleTab.key}.${idx}.extra.${extraIdx}`;
                            return (
                              <img
                                key={`${extraKey}-${extraSrc}`}
                                src={extraSrc}
                                alt={`${step.title} extra ${extraIdx + 1}`}
                                className="prd-guide-card__sub-img"
                                data-crop-key={extraKey}
                                style={{
                                  display: 'block',
                                  height: 'auto',
                                  ...getImageCropStyle(product.imageTransforms, extraKey),
                                }}
                                onLoad={handleImageLoad}
                                onError={handleImageError}
                              />
                            );
                          })}
                        </div>
                      ))}
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          SECTION 4: Video Section (Figma 280:669)
          ==================================================================== */}
      {visibleSectionIds.has('video') && videoItems.length > 0 && hasDisplayableVideoContent && (
        <section id="video" className="prd-video">
          <div className="container prd-video__inner">
            <div className="prd-video__header">
              <p className="prd-video__eyebrow">{product.videoEyebrow || 'Video'}</p>
              {activeVideo?.title?.trim() && (
                <h2 className="prd-video__title">{activeVideo.title.trim()}</h2>
              )}
            </div>

            <div
              className="prd-video__stage"
              onTouchStart={(e) => {
                if (videoItems.length <= 1 || e.touches.length !== 1) return;
                const touch = e.touches[0];
                videoTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
              }}
              onTouchEnd={(e) => {
                const start = videoTouchStartRef.current;
                videoTouchStartRef.current = null;
                if (!start || videoItems.length <= 1 || e.changedTouches.length === 0) return;
                const touch = e.changedTouches[0];
                const dx = touch.clientX - start.x;
                const dy = touch.clientY - start.y;
                if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                  if (dx < 0) {
                    handleSelectVideoSlide((activeVideoIndex + 1) % videoItems.length);
                  } else {
                    handleSelectVideoSlide(
                      activeVideoIndex > 0 ? activeVideoIndex - 1 : videoItems.length - 1
                    );
                  }
                }
              }}
            >
              {videoItems.length > 1 && (
                <button
                  type="button"
                  className="prd-video__nav-btn"
                  aria-label="รายการก่อนหน้า"
                  onClick={() =>
                    handleSelectVideoSlide(
                      activeVideoIndex > 0 ? activeVideoIndex - 1 : videoItems.length - 1
                    )
                  }
                >
                  ‹
                </button>
              )}

              <div
                className={`prd-video__player-wrap${
                  portraitMediaIds[activePortraitKey] ? ' prd-video__player-wrap--portrait' : ''
                }`}
              >
                {hasPlayableVideo ? (
                  <video
                    key={activeVideoId}
                    ref={videoRef}
                    src={activeVideoUrl}
                    poster={hasDisplayableThumb ? activeVideoThumbnail : undefined}
                    playsInline
                    preload="metadata"
                    controls={hasStartedVideo}
                    className="prd-video__video"
                    data-crop-key={`video.${activeVideoId || 'primary'}`}
                    style={getImageCropStyle(
                      product.imageTransforms,
                      `video.${activeVideoId || 'primary'}`
                    )}
                    onLoadedMetadata={(e) => {
                      const v = e.currentTarget;
                      if (v.videoWidth > 0 && v.videoHeight > 0 && activeVideoId) {
                        const isPortrait = v.videoHeight > v.videoWidth;
                        setPortraitMediaIds((prev) =>
                          prev[activeVideoId] === isPortrait ? prev : { ...prev, [activeVideoId]: isPortrait }
                        );
                      }
                    }}
                    onPlay={() => setHasStartedVideo(true)}
                    onEnded={() => setHasStartedVideo(false)}
                    onError={() => {
                      if (activeVideoId) {
                        setFailedVideoIds((prev) => {
                          const next = new Set(prev);
                          next.add(activeVideoId);
                          return next;
                        });
                      }
                      setHasStartedVideo(false);
                    }}
                  />
                ) : hasDisplayableThumb ? (
                  <img
                    key={`${activeVideoId}-${safePostImageIdx}-${isImagePost ? activeGalleryImageUrl : activeVideoThumbnail}`}
                    src={isImagePost ? activeGalleryImageUrl : activeVideoThumbnail}
                    alt={activeVideo?.title || `${product.name} preview`}
                    className="prd-video__thumb"
                    data-crop-key={activeImageCropKey}
                    style={{
                      ...getImageCropStyle(product.imageTransforms, activeImageCropKey),
                      cursor: isImagePost && !previewMode ? 'zoom-in' : undefined,
                    }}
                    onClick={
                      isImagePost && !previewMode
                        ? () => {
                            setLightboxZoomed(false);
                            setLightboxOpen(true);
                          }
                        : undefined
                    }
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth > 0 && img.naturalHeight > 0 && activePortraitKey) {
                        const isPortrait = img.naturalHeight > img.naturalWidth;
                        setPortraitMediaIds((prev) =>
                          prev[activePortraitKey] === isPortrait
                            ? prev
                            : { ...prev, [activePortraitKey]: isPortrait }
                        );
                      }
                    }}
                    onError={() => {
                      if (activeVideoId) {
                        setFailedThumbIds((prev) => {
                          const next = new Set(prev);
                          next.add(activeVideoId);
                          return next;
                        });
                      }
                    }}
                  />
                ) : null}

                {hasPlayableVideo && !hasStartedVideo && hasDisplayableThumb && (
                  <img
                    key={`thumb-${activeVideoId}-${activeVideoThumbnail}`}
                    src={activeVideoThumbnail}
                    alt={activeVideo?.title || `${product.name} thumbnail`}
                    className="prd-video__thumb"
                    data-crop-key={`video.${activeVideoId || 'primary'}.thumb`}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 2,
                      ...getImageCropStyle(
                        product.imageTransforms,
                        `video.${activeVideoId || 'primary'}.thumb`
                      ),
                    }}
                    onLoad={handleImageLoad}
                    onError={() => {
                      if (activeVideoId) {
                        setFailedThumbIds((prev) => {
                          const next = new Set(prev);
                          next.add(activeVideoId);
                          return next;
                        });
                      }
                    }}
                  />
                )}

                {hasPlayableVideo && !hasStartedVideo && (
                  <div
                    className="prd-video__overlay"
                    style={{
                      zIndex: 3,
                      pointerEvents: previewMode ? 'none' : 'auto',
                    }}
                    onClick={previewMode ? undefined : handleToggleVideo}
                  >
                    <button
                      type="button"
                      className="prd-video__play-btn"
                      aria-label="เล่นวิดีโอ"
                      style={{ pointerEvents: 'auto' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleVideo();
                      }}
                    >
                      <span className="prd-video__play-circle">
                        <PlayIcon size={32} color="#20201e" />
                      </span>
                    </button>
                  </div>
                )}

                {isImagePost && hasDisplayableThumb && (
                  <button
                    type="button"
                    aria-label="ขยายดูรูปเต็มจอ"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxZoomed(false);
                      setLightboxOpen(true);
                    }}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      bottom: '12px',
                      zIndex: 5,
                      backgroundColor: 'rgba(32, 32, 30, 0.85)',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
                    }}
                  >
                    ⛶ ขยายเต็มจอ
                  </button>
                )}

                {isImagePost && activePostImages.length > 1 && (
                  <>
                    <div
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        zIndex: 5,
                        backgroundColor: 'rgba(32, 32, 30, 0.82)',
                        color: '#ffffff',
                        borderRadius: '999px',
                        padding: '4px 10px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {safePostImageIdx + 1} / {activePostImages.length}
                    </div>
                    <button
                      type="button"
                      aria-label="รูปก่อนหน้าในโพสต์"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePostImageIndex((prev) =>
                          prev > 0 ? prev - 1 : activePostImages.length - 1
                        );
                      }}
                      style={{
                        position: 'absolute',
                        left: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 5,
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        border: 'none',
                        backgroundColor: 'rgba(32, 32, 30, 0.72)',
                        color: '#ffffff',
                        fontSize: '20px',
                        lineHeight: 1,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      aria-label="รูปถัดไปในโพสต์"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePostImageIndex((prev) =>
                          prev < activePostImages.length - 1 ? prev + 1 : 0
                        );
                      }}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 5,
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        border: 'none',
                        backgroundColor: 'rgba(32, 32, 30, 0.72)',
                        color: '#ffffff',
                        fontSize: '20px',
                        lineHeight: 1,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ›
                    </button>
                  </>
                )}

                {previewMode && hasPlayableVideo && hasStartedVideo && hasDisplayableThumb && (
                  <button
                    type="button"
                    onClick={() => {
                      if (videoRef.current) {
                        videoRef.current.pause();
                        videoRef.current.currentTime = 0;
                      }
                      setHasStartedVideo(false);
                    }}
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      zIndex: 5,
                      backgroundColor: '#ffca24',
                      color: '#20201e',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    }}
                  >
                    🎯 จัดรูป Thumbnail
                  </button>
                )}
              </div>

              {videoItems.length > 1 && (
                <button
                  type="button"
                  className="prd-video__nav-btn"
                  aria-label="รายการถัดไป"
                  onClick={() =>
                    handleSelectVideoSlide(
                      activeVideoIndex < videoItems.length - 1 ? activeVideoIndex + 1 : 0
                    )
                  }
                >
                  ›
                </button>
              )}
            </div>

            {isImagePost && activePostImages.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  margin: '14px auto 0',
                  maxWidth: '920px',
                }}
              >
                {activePostImages.map((imgUrl, thumbIdx) => {
                  const isActiveThumb = thumbIdx === safePostImageIdx;
                  return (
                    <button
                      key={`${activeVideoId}-thumb-${thumbIdx}`}
                      type="button"
                      aria-label={`ดูรูปที่ ${thumbIdx + 1}`}
                      onClick={() => setActivePostImageIndex(thumbIdx)}
                      style={{
                        padding: 0,
                        width: '56px',
                        height: '56px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: isActiveThumb ? '2px solid #ffca24' : '2px solid rgba(255,255,255,0.2)',
                        backgroundColor: '#141412',
                        cursor: 'pointer',
                        opacity: isActiveThumb ? 1 : 0.65,
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`รูปที่ ${thumbIdx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {isMediaPost && activeVideo?.caption?.trim() && (
              <div
                style={{
                  width: '100%',
                  maxWidth: '920px',
                  margin: '20px auto 0',
                  padding: '20px 24px',
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid rgba(32, 32, 30, 0.08)',
                  textAlign: 'left',
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontSize: '15px',
                    lineHeight: 1.7,
                    color: '#4b4b47',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {activeVideo.caption}
                </p>
              </div>
            )}

            <div className="prd-video__dots" aria-hidden={videoItems.length <= 1}>
              {(videoItems.length > 1 ? videoItems : [0, 1, 2, 3]).map((item, idx) => {
                const isActive = idx === activeVideoIndex;
                const isInteractive = videoItems.length > 1;
                return isInteractive ? (
                  <button
                    key={typeof item === 'number' ? idx : item.id}
                    type="button"
                    aria-label={`รายการที่ ${idx + 1}`}
                    className={`prd-video__dot ${isActive ? 'prd-video__dot--large' : ''}`}
                    onClick={() => handleSelectVideoSlide(idx)}
                  />
                ) : (
                  <span
                    key={idx}
                    className={`prd-video__dot ${idx === 0 ? 'prd-video__dot--large' : ''}`}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          SECTION 5: Why [Product]? / Product Advantages (Figma 223:473 / 280:725)
          ==================================================================== */}
      {visibleSectionIds.has('advantages') && (
        <section id="advantages" className="prd-advantages">
          <div className="prd-advantages__yellow-bg" aria-hidden="true" />

          <div className="container prd-advantages__inner">
            <div className="prd-advantages__header-row">
              <div className="prd-advantages__header-text">
                <p className="prd-advantages__eyebrow">
                  {product.whyEyebrow || `WHY ${product.name}?`}
                </p>
                <h2 className="prd-advantages__title">
                  {product.whyTitle || `ทำไมต้อง ${product.name}?`}
                </h2>
                <p className="prd-advantages__desc">
                  {product.whyDescription || product.description}
                </p>
              </div>

              <div className="prd-advantages__img-col" aria-hidden="true">
                <img
                  key={assets.advantagesPhone}
                  src={assets.advantagesPhone}
                  alt=""
                  className="prd-advantages__phone-img"
                  data-crop-key="advantagesPhoneImage"
                  style={getImageCropStyle(product.imageTransforms, 'advantagesPhoneImage')}
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
              </div>
            </div>

            {product.audienceBenefits && product.audienceBenefits.length > 0 && (
              <div
                className="prd-advantages__dual-panels"
                style={getAutoGridStyle(product.audienceBenefits.length, 3)}
              >
                {product.audienceBenefits.map((group) => (
                  <div key={group.targetAudience} className="prd-advantages__panel">
                    <h3 className="prd-advantages__steps-label">{group.targetAudience}</h3>
                    <div className="prd-advantages__step-cards">
                      {group.steps.map((step, idx) => {
                        const stepNum = String(idx + 1).padStart(2, '0');
                        const cardKey = `${group.targetAudience}-${stepNum}`;
                        const isOpen = activeAdvCard === cardKey;
                        return (
                          <div
                            key={cardKey}
                            role="button"
                            tabIndex={0}
                            aria-expanded={isOpen}
                            className={`prd-adv-card ${isOpen ? 'prd-adv-card--hovered' : ''}`}
                            onClick={() => setActiveAdvCard((cur) => (cur === cardKey ? null : cardKey))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setActiveAdvCard((cur) => (cur === cardKey ? null : cardKey));
                              }
                            }}
                          >
                            <div className="prd-adv-card__front">
                              <span className="prd-adv-card__num">{stepNum}</span>
                              <p className="prd-adv-card__label">{step.title}</p>
                            </div>
                            <div className="prd-adv-card__drawer">
                              <span className="prd-adv-card__drawer-label">รายละเอียด</span>
                              <strong className="prd-adv-card__drawer-title">{step.title}</strong>
                              <p className="prd-adv-card__drawer-desc">{step.description}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ====================================================================
          SECTION 6: App Download (Figma 280:799 — white bg, vertical badges)
          ==================================================================== */}
      {visibleSectionIds.has('download') && (
        <section id="download" className="prd-download">
          <div className="container prd-download__inner">
            <div className="prd-download__text">
              <h2 className="prd-download__title" style={{ whiteSpace: 'pre-line' }}>
                {product.downloadHeadlinePrefix || 'เริ่มต้นใช้งานแพลตฟอร์มได้ง่ายยิ่งขึ้นด้วย'}{' '}
                <span className="prd-download__title-accent">{product.name}</span>
              </h2>
            </div>

            <div className="prd-download__badges">
              {renderStoreBadge(
                'google_play_store',
                product.storeUrls?.googlePlay,
                'GET IT ON',
                'Google Play',
                'M3 20.5v-17c0-.83.94-1.3 1.6-.8l14 8.5c.6.37.6 1.23 0 1.6l-14 8.5c-.66.5-1.6.03-1.6-.8z'
              )}

              {renderStoreBadge(
                'apple_app_store',
                product.storeUrls?.appStore,
                'Download on the',
                'App Store',
                'M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83zM15.97 6.37c.61-.75 1.04-1.8 1.01-2.87-.96.04-2.07.65-2.73 1.41-.57.65-.99 1.7-1 2.76 1.05.08 2.11-.55 2.72-1.3z'
              )}
            </div>
          </div>
        </section>
      )}
      {lightboxOpen && isImagePost && activeGalleryImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ดูโพสต์เต็มจอ"
          onClick={() => {
            setLightboxOpen(false);
            setLightboxZoomed(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(16, 16, 14, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(1260px, 95vw)',
              height: 'min(88vh, 840px)',
              display: 'flex',
              flexDirection: 'row',
              borderRadius: '14px',
              overflow: 'hidden',
              backgroundColor: '#141412',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
            }}
          >
            {/* Left Pane: Full Image Viewer */}
            <div
              style={{
                flex: '1 1 0',
                minWidth: 0,
                height: '100%',
                position: 'relative',
                backgroundColor: '#0e0e0d',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Top Controls inside Image Pane */}
              <div
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  right: '14px',
                  zIndex: 5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pointerEvents: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
                  {activePostImages.length > 1 && (
                    <span
                      style={{
                        backgroundColor: 'rgba(32, 32, 30, 0.85)',
                        color: '#ffffff',
                        borderRadius: '999px',
                        padding: '5px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {safePostImageIdx + 1} / {activePostImages.length}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
                  <button
                    type="button"
                    onClick={() => setLightboxZoomed((z) => !z)}
                    style={{
                      backgroundColor: lightboxZoomed ? '#ffca24' : 'rgba(32, 32, 30, 0.85)',
                      color: lightboxZoomed ? '#20201e' : '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.22)',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {lightboxZoomed ? '🔍 พอดีจอ' : '🔍 ซูมอ่าน'}
                  </button>
                  {!(activeVideo?.title?.trim() || activeVideo?.caption?.trim()) && (
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxOpen(false);
                        setLightboxZoomed(false);
                      }}
                      style={{
                        backgroundColor: '#ffca24',
                        color: '#20201e',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      ✕ ปิด
                    </button>
                  )}
                </div>
              </div>

              {activePostImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="รูปก่อนหน้า"
                    onClick={() => {
                      setActivePostImageIndex((prev) =>
                        prev > 0 ? prev - 1 : activePostImages.length - 1
                      );
                      setLightboxZoomed(false);
                    }}
                    style={{
                      position: 'absolute',
                      left: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 5,
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      backgroundColor: 'rgba(32, 32, 30, 0.82)',
                      color: '#ffffff',
                      fontSize: '24px',
                      lineHeight: 1,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="รูปถัดไป"
                    onClick={() => {
                      setActivePostImageIndex((prev) =>
                        prev < activePostImages.length - 1 ? prev + 1 : 0
                      );
                      setLightboxZoomed(false);
                    }}
                    style={{
                      position: 'absolute',
                      right: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 5,
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      backgroundColor: 'rgba(32, 32, 30, 0.82)',
                      color: '#ffffff',
                      fontSize: '24px',
                      lineHeight: 1,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ›
                  </button>
                </>
              )}

              {/* Scrollable / Centered Image Canvas */}
              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflow: lightboxZoomed ? 'auto' : 'hidden',
                  display: 'flex',
                  alignItems: lightboxZoomed ? 'flex-start' : 'center',
                  justifyContent: 'center',
                  padding: '16px',
                }}
              >
                <img
                  src={activeGalleryImageUrl}
                  alt={activeVideo?.title || `${product.name} fullscreen`}
                  onClick={() => setLightboxZoomed((z) => !z)}
                  style={{
                    display: 'block',
                    maxWidth: lightboxZoomed ? 'none' : '100%',
                    maxHeight: lightboxZoomed ? 'none' : '100%',
                    width: lightboxZoomed ? 'min(1100px, 145%)' : 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    borderRadius: '6px',
                    cursor: lightboxZoomed ? 'zoom-out' : 'zoom-in',
                  }}
                />
              </div>

              {/* Thumbnail Strip inside Left Pane */}
              {activePostImages.length > 1 && (
                <div
                  style={{
                    flexShrink: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    backgroundColor: '#161614',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    overflowX: 'auto',
                  }}
                >
                  {activePostImages.map((imgUrl, thumbIdx) => {
                    const isActiveThumb = thumbIdx === safePostImageIdx;
                    return (
                      <button
                        key={`lb-thumb-${thumbIdx}`}
                        type="button"
                        onClick={() => {
                          setActivePostImageIndex(thumbIdx);
                          setLightboxZoomed(false);
                        }}
                        style={{
                          padding: 0,
                          width: '48px',
                          height: '48px',
                          flexShrink: 0,
                          borderRadius: '6px',
                          overflow: 'hidden',
                          border: isActiveThumb
                            ? '2px solid #ffca24'
                            : '2px solid rgba(255, 255, 255, 0.2)',
                          backgroundColor: '#0e0e0d',
                          cursor: 'pointer',
                          opacity: isActiveThumb ? 1 : 0.6,
                        }}
                      >
                        <img
                          src={imgUrl}
                          alt={`รูปที่ ${thumbIdx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Pane: Facebook-Style Caption Panel */}
            {(activeVideo?.title?.trim() || activeVideo?.caption?.trim()) && (
              <div
                style={{
                  width: '380px',
                  maxWidth: '40%',
                  flexShrink: 0,
                  height: '100%',
                  backgroundColor: '#ffffff',
                  color: '#20201e',
                  display: 'flex',
                  flexDirection: 'column',
                  borderLeft: '1px solid rgba(32, 32, 30, 0.1)',
                }}
              >
                <div
                  style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid rgba(32, 32, 30, 0.08)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#20201e',
                        backgroundColor: '#ffca24',
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        marginBottom: '6px',
                      }}
                    >
                      {product.name}
                    </div>
                    {activeVideo?.title?.trim() && (
                      <h3
                        style={{
                          margin: 0,
                          fontSize: '18px',
                          fontWeight: 700,
                          lineHeight: 1.35,
                          color: '#20201e',
                        }}
                      >
                        {activeVideo.title.trim()}
                      </h3>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="ปิดหน้าต่าง"
                    onClick={() => {
                      setLightboxOpen(false);
                      setLightboxZoomed(false);
                    }}
                    style={{
                      flexShrink: 0,
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: 'none',
                      backgroundColor: '#f3f3f0',
                      color: '#20201e',
                      fontSize: '16px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ✕
                  </button>
                </div>

                <div
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    padding: '18px 20px',
                    textAlign: 'left',
                  }}
                >
                  {activeVideo?.caption?.trim() ? (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '15px',
                        lineHeight: 1.75,
                        color: '#20201e',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {activeVideo.caption.trim()}
                    </p>
                  ) : (
                    <p style={{ margin: 0, fontSize: '14px', color: '#787873' }}>
                      ไม่มีข้อความเพิ่มเติม
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {lightboxOpen && isImagePost && activeGalleryImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ดูโพสต์เต็มจอ"
          onClick={() => {
            setLightboxOpen(false);
            setLightboxZoomed(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(16, 16, 14, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(1260px, 95vw)',
              height: 'min(88vh, 840px)',
              display: 'flex',
              flexDirection: 'row',
              borderRadius: '14px',
              overflow: 'hidden',
              backgroundColor: '#141412',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
            }}
          >
            {/* Left Pane: Full Image Viewer */}
            <div
              style={{
                flex: '1 1 0',
                minWidth: 0,
                height: '100%',
                position: 'relative',
                backgroundColor: '#0e0e0d',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Top Controls inside Image Pane */}
              <div
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  right: '14px',
                  zIndex: 5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pointerEvents: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
                  {activePostImages.length > 1 && (
                    <span
                      style={{
                        backgroundColor: 'rgba(32, 32, 30, 0.85)',
                        color: '#ffffff',
                        borderRadius: '999px',
                        padding: '5px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {safePostImageIdx + 1} / {activePostImages.length}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
                  <button
                    type="button"
                    onClick={() => setLightboxZoomed((z) => !z)}
                    style={{
                      backgroundColor: lightboxZoomed ? '#ffca24' : 'rgba(32, 32, 30, 0.85)',
                      color: lightboxZoomed ? '#20201e' : '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.22)',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {lightboxZoomed ? '🔍 พอดีจอ' : '🔍 ซูมอ่าน'}
                  </button>
                  {!(activeVideo?.title?.trim() || activeVideo?.caption?.trim()) && (
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxOpen(false);
                        setLightboxZoomed(false);
                      }}
                      style={{
                        backgroundColor: '#ffca24',
                        color: '#20201e',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      ✕ ปิด
                    </button>
                  )}
                </div>
              </div>

              {activePostImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="รูปก่อนหน้า"
                    onClick={() => {
                      setActivePostImageIndex((prev) =>
                        prev > 0 ? prev - 1 : activePostImages.length - 1
                      );
                      setLightboxZoomed(false);
                    }}
                    style={{
                      position: 'absolute',
                      left: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 5,
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      backgroundColor: 'rgba(32, 32, 30, 0.82)',
                      color: '#ffffff',
                      fontSize: '24px',
                      lineHeight: 1,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="รูปถัดไป"
                    onClick={() => {
                      setActivePostImageIndex((prev) =>
                        prev < activePostImages.length - 1 ? prev + 1 : 0
                      );
                      setLightboxZoomed(false);
                    }}
                    style={{
                      position: 'absolute',
                      right: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 5,
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      backgroundColor: 'rgba(32, 32, 30, 0.82)',
                      color: '#ffffff',
                      fontSize: '24px',
                      lineHeight: 1,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ›
                  </button>
                </>
              )}

              {/* Scrollable / Centered Image Canvas */}
              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflow: lightboxZoomed ? 'auto' : 'hidden',
                  display: 'flex',
                  alignItems: lightboxZoomed ? 'flex-start' : 'center',
                  justifyContent: 'center',
                  padding: '16px',
                }}
              >
                <img
                  src={activeGalleryImageUrl}
                  alt={activeVideo?.title || `${product.name} fullscreen`}
                  onClick={() => setLightboxZoomed((z) => !z)}
                  style={{
                    display: 'block',
                    maxWidth: lightboxZoomed ? 'none' : '100%',
                    maxHeight: lightboxZoomed ? 'none' : '100%',
                    width: lightboxZoomed ? 'min(1100px, 145%)' : 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    borderRadius: '6px',
                    cursor: lightboxZoomed ? 'zoom-out' : 'zoom-in',
                  }}
                />
              </div>

              {/* Thumbnail Strip inside Left Pane */}
              {activePostImages.length > 1 && (
                <div
                  style={{
                    flexShrink: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    backgroundColor: '#161614',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    overflowX: 'auto',
                  }}
                >
                  {activePostImages.map((imgUrl, thumbIdx) => {
                    const isActiveThumb = thumbIdx === safePostImageIdx;
                    return (
                      <button
                        key={`lb-thumb-${thumbIdx}`}
                        type="button"
                        onClick={() => {
                          setActivePostImageIndex(thumbIdx);
                          setLightboxZoomed(false);
                        }}
                        style={{
                          padding: 0,
                          width: '48px',
                          height: '48px',
                          flexShrink: 0,
                          borderRadius: '6px',
                          overflow: 'hidden',
                          border: isActiveThumb
                            ? '2px solid #ffca24'
                            : '2px solid rgba(255, 255, 255, 0.2)',
                          backgroundColor: '#0e0e0d',
                          cursor: 'pointer',
                          opacity: isActiveThumb ? 1 : 0.6,
                        }}
                      >
                        <img
                          src={imgUrl}
                          alt={`รูปที่ ${thumbIdx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Pane: Facebook-Style Caption Panel */}
            {(activeVideo?.title?.trim() || activeVideo?.caption?.trim()) && (
              <div
                style={{
                  width: '380px',
                  maxWidth: '40%',
                  flexShrink: 0,
                  height: '100%',
                  backgroundColor: '#ffffff',
                  color: '#20201e',
                  display: 'flex',
                  flexDirection: 'column',
                  borderLeft: '1px solid rgba(32, 32, 30, 0.1)',
                }}
              >
                <div
                  style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid rgba(32, 32, 30, 0.08)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#20201e',
                        backgroundColor: '#ffca24',
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        marginBottom: '6px',
                      }}
                    >
                      {product.name}
                    </div>
                    {activeVideo?.title?.trim() && (
                      <h3
                        style={{
                          margin: 0,
                          fontSize: '18px',
                          fontWeight: 700,
                          lineHeight: 1.35,
                          color: '#20201e',
                        }}
                      >
                        {activeVideo.title.trim()}
                      </h3>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="ปิดหน้าต่าง"
                    onClick={() => {
                      setLightboxOpen(false);
                      setLightboxZoomed(false);
                    }}
                    style={{
                      flexShrink: 0,
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: 'none',
                      backgroundColor: '#f3f3f0',
                      color: '#20201e',
                      fontSize: '16px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ✕
                  </button>
                </div>

                <div
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    padding: '18px 20px',
                    textAlign: 'left',
                  }}
                >
                  {activeVideo?.caption?.trim() ? (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '15px',
                        lineHeight: 1.75,
                        color: '#20201e',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {activeVideo.caption.trim()}
                    </p>
                  ) : (
                    <p style={{ margin: 0, fontSize: '14px', color: '#787873' }}>
                      ไม่มีข้อความเพิ่มเติม
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
