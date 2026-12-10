import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getImageCropStyle } from '../types/mediaTransform';
import { ScaledText } from '../types/textScale';
import { useLanguage } from '../i18n/LanguageContext';
import { getAutoGridStyle } from '../utils/autoGrid';
import { LandingPageContent, LandingSectionId, ProductTeaser } from '../types/landing';
import { ProductEntity } from '../types/product';
import { NewsEntity } from '../types/news';
import { ensureLandingSections } from '../services/adminLandingService';
import { YellowUtilityStrip } from '../components/YellowUtilityStrip';
import { trackPageView, trackCtaClick } from '../analytics/gtm';

interface CorporateLandingPageProps {
  content: LandingPageContent;
  publishedProducts?: ProductEntity[];
  publishedNews?: NewsEntity[];
  onNavigate: (path: string) => void;
  /** When true (Admin Live Preview), suppresses analytics, window scroll, and external navigation */
  previewMode?: boolean;
}

interface ProductCardItemProps {
  prod: ProductTeaser;
  onNavigate: (link: string) => void;
  previewMode?: boolean;
}

const ProductCardItem: React.FC<ProductCardItemProps> = ({
  prod,
  onNavigate,
  previewMode = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handleOpen = () => {
    if (previewMode) return;
    onNavigate(prod.link);
  };

  return (
    <div
      className={`landing-product-card ${isHovered ? 'landing-product-card--hovered' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
    >
      <div className="landing-product-card__image-box">
        <img
          src={prod.image || '/images/products/car-match/card.png'}
          alt={prod.name}
          className={`landing-product-card__img ${isHovered && prod.videoUrl ? 'landing-product-card__img--hidden' : ''}`}
        />

        {prod.videoUrl && (
          <video
            ref={videoRef}
            src={prod.videoUrl}
            poster={prod.videoPoster || '/videos/products/car-match/poster.png'}
            muted
            loop
            playsInline
            preload="metadata"
            className={`landing-product-card__video ${isHovered ? 'landing-product-card__video--active' : ''}`}
          />
        )}

        {prod.videoUrl && isHovered && (
          <span className="landing-product-card__video-indicator">
            <span className="landing-product-card__video-dot" />
            VIDEO PREVIEW
          </span>
        )}

        {prod.badge && (
          <span className="landing-product-card__badge">{prod.badge}</span>
        )}
      </div>

      <div className="landing-product-card__body">
        {prod.step && <span className="landing-product-card__step">{prod.step}</span>}
        <h3 className="landing-product-card__name">{prod.name}</h3>
        <h4 className="landing-product-card__subtitle">{prod.tagline}</h4>

        <p className="landing-product-card__desc">
          {isHovered && prod.hoverDescription ? prod.hoverDescription : prod.description}
        </p>

        {isHovered && (
          <p className="landing-product-card__hint">รายละเอียดเพิ่มเติม คลิกด้านล่าง</p>
        )}

        <div className="landing-product-card__divider" />

        <button
          type="button"
          className="landing-product-card__link-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleOpen();
          }}
        >
          สำรวจ {prod.name} →
        </button>
      </div>
    </div>
  );
};

interface DisplayNewsCard {
  id: string;
  slug?: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  link: string;
  image?: string;
  videoUrl?: string;
  videoPoster?: string;
  featured?: boolean;
}

function mapProductToTeaser(
  product: ProductEntity,
  index: number,
  legacyItems: ProductTeaser[]
): ProductTeaser {
  const legacyMatch = legacyItems.find((item) => item.slug === product.slug);
  return {
    id: product.id,
    slug: product.slug,
    step: legacyMatch?.step || `${String(index + 1).padStart(2, '0')} / ${product.tagline}`,
    name: product.name,
    category: legacyMatch?.category || product.tagline,
    tagline: product.tagline,
    description:
      product.cardShortDescription?.trim() || product.description,
    hoverDescription:
      product.cardHoverDescription?.trim() ||
      legacyMatch?.hoverDescription ||
      product.aboutDescription,
    link: `/products/${product.slug}`,
    badge: product.cardBadge?.trim() || legacyMatch?.badge || 'Official Release',
    image: product.cardImage || product.heroImage || '/images/products/car-match/card.png',
    videoUrl: product.cardHoverVideoUrl?.trim() || legacyMatch?.videoUrl || undefined,
    videoPoster: product.cardImage || legacyMatch?.videoPoster || product.videoArtworkImage,
  };
}

function getMissionGridCols(count: number): number {
  if (count <= 1) return 1;
  if (count === 2) return 2;
  if (count === 3 || count === 5 || count === 6) return 3;
  return 4;
}

export const CorporateLandingPage: React.FC<CorporateLandingPageProps> = ({
  content,
  publishedProducts,
  publishedNews,
  onNavigate,
  previewMode = false,
}) => {
  const { t, localize } = useLanguage();
  const L = (text: string | undefined | null, key?: string) =>
    localize(text, content.translations, key);
  const [currentNewsSlide, setCurrentNewsSlide] = useState(0);
  const [isNewsHovered, setIsNewsHovered] = useState(false);
  const [isNewsPaused, setIsNewsPaused] = useState(false);
  const newsVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!previewMode) {
      trackPageView('corporate_landing', 'ONMATCH — Connecting Possibilities');
      window.scrollTo(0, 0);
    }
  }, [previewMode]);

  useEffect(() => {
    setIsNewsHovered(false);
    setIsNewsPaused(false);
    if (newsVideoRef.current) {
      newsVideoRef.current.pause();
      newsVideoRef.current.currentTime = 0;
    }
  }, [currentNewsSlide]);

  // Resolve Product Cards from Product Management (Single Source of Truth, sorted by order)
  const resolvedProductCards = useMemo<ProductTeaser[]>(() => {
    if (Array.isArray(publishedProducts)) {
      const orderedProducts = [...publishedProducts].sort(
        (a, b) => a.order - b.order || a.name.localeCompare(b.name)
      );

      return orderedProducts.map((prod, idx) =>
        mapProductToTeaser(prod, idx, content.products.items)
      );
    }

    return content.products.items;
  }, [publishedProducts, content.products.items]);

  // Resolve News Cards from News Management (only published news)
  const resolvedNewsCards = useMemo<DisplayNewsCard[]>(() => {
    if (Array.isArray(publishedNews)) {
      const sorted = [...publishedNews].sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
        return b.publishDate.localeCompare(a.publishDate);
      });

      return sorted.map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.titleTh || item.titleEn,
        date: item.publishDate,
        category: item.category,
        summary: item.shortDescription,
        link: `/news/${item.slug}`,
        image: item.coverImage || '/images/landingpage/news/news-content__image.png',
        videoUrl: item.videoUrl || undefined,
        featured: item.featured,
      }));
    }

    return content.news.items;
  }, [publishedNews, content.news.items]);

  useEffect(() => {
    if (currentNewsSlide >= resolvedNewsCards.length && resolvedNewsCards.length > 0) {
      setCurrentNewsSlide(0);
    }
  }, [currentNewsSlide, resolvedNewsCards.length]);

  const orderedSections = useMemo(
    () => ensureLandingSections(content.sections).filter((s) => s.enabled),
    [content.sections]
  );

  const handleExploreProductsClick = () => {
    if (previewMode) return;
    trackCtaClick('corporate', 'explore_products', 'hero', content.hero.ctaText);
    const link = content.hero.ctaLink || '#products';
    if (link.startsWith('#')) {
      const el = document.getElementById(link.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onNavigate(link);
  };

  const handleNextNews = () => {
    if (resolvedNewsCards.length === 0) return;
    setCurrentNewsSlide((prev) => (prev + 1) % resolvedNewsCards.length);
  };

  const handlePrevNews = () => {
    if (resolvedNewsCards.length === 0) return;
    setCurrentNewsSlide((prev) => (prev - 1 + resolvedNewsCards.length) % resolvedNewsCards.length);
  };

  const activeNews = resolvedNewsCards[currentNewsSlide] || resolvedNewsCards[0] || null;
  const activeNewsImage =
    activeNews?.image || '/images/landingpage/news/news-content__image.png';

  const handleNewsMediaEnter = () => {
    if (!activeNews?.videoUrl) return;
    setIsNewsHovered(true);
    setIsNewsPaused(false);
    if (newsVideoRef.current) {
      newsVideoRef.current.currentTime = 0;
      newsVideoRef.current.play().catch(() => {});
    }
  };

  const handleNewsMediaLeave = () => {
    if (!activeNews?.videoUrl) return;
    setIsNewsHovered(false);
    setIsNewsPaused(false);
    if (newsVideoRef.current) {
      newsVideoRef.current.pause();
      newsVideoRef.current.currentTime = 0;
    }
  };

  const handleNewsMediaClick = () => {
    if (!activeNews?.videoUrl || !newsVideoRef.current) return;
    if (newsVideoRef.current.paused) {
      newsVideoRef.current.play().catch(() => {});
      setIsNewsPaused(false);
    } else {
      newsVideoRef.current.pause();
      setIsNewsPaused(true);
    }
  };

  const handleOpenNewsDetail = (
    e: React.MouseEvent<HTMLAnchorElement>,
    news: DisplayNewsCard
  ) => {
    e.preventDefault();
    if (previewMode) return;
    if (news.slug) {
      onNavigate(`/news/${encodeURIComponent(news.slug)}`);
    } else if (news.link && news.link !== '#') {
      onNavigate(news.link);
    }
  };

  const renderSection = (sectionId: LandingSectionId) => {
    switch (sectionId) {
      case 'hero':
        return (
          <section key="hero" className="landing-hero">
            <div className="landing-hero__bg-wrap">
              <img
                src={
                  content.hero.backgroundImage ||
                  '/images/landingpage/hero__background-image.png'
                }
                alt="Hero Background"
                className="landing-hero__bg-img"
                data-crop-key="hero.backgroundImage"
                style={getImageCropStyle(content.imageTransforms, 'hero.backgroundImage')}
              />
              <img
                src={
                  content.hero.overlayImage ||
                  '/images/landingpage/hero__contrast-overlay.png'
                }
                alt=""
                aria-hidden="true"
                className="landing-hero__overlay-img"
                style={{ pointerEvents: 'none' }}
              />
            </div>

            <div className="container landing-hero__container">
              <div className="landing-hero__content-box">
                <span className="eyebrow landing-hero__eyebrow">
                  <ScaledText scales={content.textScales} textKey="hero.tagline">
                    {L(content.hero.tagline, 'hero.tagline')}
                  </ScaledText>
                </span>
                <h1 className="landing-hero__title">
                  <ScaledText scales={content.textScales} textKey="hero.title">
                    {L(content.hero.title, 'hero.title')}
                  </ScaledText>
                </h1>
                <p className="landing-hero__description">
                  <ScaledText scales={content.textScales} textKey="hero.subtitle">
                    {L(content.hero.subtitle, 'hero.subtitle')}
                  </ScaledText>
                </p>

                <div className="landing-hero__actions">
                  <button
                    type="button"
                    className="btn-primary landing-hero__cta-btn"
                    onClick={handleExploreProductsClick}
                  >
                    {L(content.hero.ctaText, 'hero.ctaText')}
                  </button>
                  <button
                    type="button"
                    className="landing-hero__details-link"
                    onClick={() => {
                      if (previewMode) return;
                      const el = document.getElementById('about');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    {content.hero.secondaryCtaText || 'Learn more →'}
                  </button>
                </div>

                <div className="landing-hero__divider" />

                <div className="landing-hero__quick-products">
                  {resolvedProductCards.map((prod, idx) => (
                    <span
                      key={prod.id}
                      className={`landing-hero__product-tag ${
                        idx === 0 ? 'landing-hero__product-tag--active' : ''
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}  {prod.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="landing-hero__strip-wrap">
              <YellowUtilityStrip />
            </div>
          </section>
        );

      case 'about': {
        const baseStats =
          content.about.statistics && content.about.statistics.length > 0
            ? content.about.statistics.slice(0, 3)
            : [
                { value: String(resolvedProductCards.length), label: 'Digital Product' },
                { value: '10K+', label: 'Active Users' },
                { value: '98%', label: 'Satisfaction' },
              ];
        const stats = baseStats.map((stat, idx) =>
          idx === 0 ? { ...stat, value: String(resolvedProductCards.length) } : stat
        );

        return (
          <section key="about" id="about" className="landing-about">
            <div className="landing-about__header-band">
              <div className="container">
                <div className="landing-about__header-row">
                  <div className="landing-about__title-col">
                    <span className="eyebrow">{L(content.about.eyebrow, 'about.eyebrow')}</span>
                    <h2 className="landing-about__title">
                      <ScaledText scales={content.textScales} textKey="about.title">
                        {L(content.about.title, 'about.title')}
                      </ScaledText>
                    </h2>
                  </div>
                  <div className="landing-about__vertical-divider" />
                  <div className="landing-about__desc-col">
                    <p className="landing-about__description">
                      <ScaledText scales={content.textScales} textKey="about.description">
                        {L(content.about.description, 'about.description')}
                      </ScaledText>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="container">
              <div className="landing-about__content-grid">
                <div className="landing-about__artwork-col">
                  <div className="landing-about__images-wrap">
                    <img
                      src={content.about.image || '/images/landingpage/aboutus/about__image.png'}
                      alt="About ONMATCH"
                      className="landing-about__primary-img"
                      data-crop-key="about.image"
                      style={getImageCropStyle(content.imageTransforms, 'about.image')}
                    />
                  </div>
                </div>

                <div className="landing-about__narrative-col">
                  <div className="landing-about__narrative-block">
                    <h3 className="landing-about__block-heading">
                      <ScaledText scales={content.textScales} textKey="about.narrativeHeading">
                        {L(
                          content.about.narrativeHeading ||
                            'ผู้นำด้านการสร้างสรรค์แพลตฟอร์มจับคู่อัจฉริยะ',
                          'about.narrativeHeading'
                        )}
                      </ScaledText>
                    </h3>
                    <span className="landing-about__sub-brand">
                      {L(content.about.narrativeSubBrand || 'ONMATCH CORPORATION', 'about.narrativeSubBrand')}
                    </span>
                    <p className="landing-about__block-text">
                      <ScaledText scales={content.textScales} textKey="about.narrativeText">
                        {L(
                          content.about.narrativeText ||
                            'เราเชื่อมั่นว่าเทคโนโลยีที่ดีที่สุดคือเทคโนโลยีที่ช่วยให้ชีวิตของผู้คนง่ายขึ้น ปลอดภัยขึ้น และมีประสิทธิภาพสูงสุด แพลตฟอร์มของเราจึงถูกออกแบบด้วยมาตรฐานระดับสากล เพื่อเชื่อมต่อทุกความเป็นไปได้ในสังคมดิจิทัล',
                          'about.narrativeText'
                        )}
                      </ScaledText>
                    </p>
                  </div>

                  <div className="landing-about__horizontal-divider" />

                  <div className="landing-about__narrative-block">
                    <h3 className="landing-about__block-heading">
                      <ScaledText scales={content.textScales} textKey="about.visionHeading">
                        {L(content.about.visionHeading || 'วิสัยทัศน์สู่อนาคต', 'about.visionHeading')}
                      </ScaledText>
                    </h3>
                    <span className="landing-about__sub-brand">
                      {L(content.about.visionSubBrand || 'VISION & COMMITMENT', 'about.visionSubBrand')}
                    </span>
                    <h4 className="landing-about__vision-title">
                      <ScaledText scales={content.textScales} textKey="about.visionTitle">
                        {L(
                          content.about.visionTitle ||
                            'Connecting People, Opportunities, and Tomorrow',
                          'about.visionTitle'
                        )}
                      </ScaledText>
                    </h4>
                    <p className="landing-about__block-text">
                      <ScaledText scales={content.textScales} textKey="about.visionText">
                        {L(
                          content.about.visionText ||
                            'มุ่งมั่นพัฒนาและขยายขอบเขตการให้บริการในทุกมิติของชีวิตอย่างไม่หยุดยั้ง เพื่อเป็นโครงสร้างพื้นฐานดิจิทัลที่ทุกคนสามารถเข้าถึงและไว้วางใจได้ในทุกช่วงเวลา',
                          'about.visionText'
                        )}
                      </ScaledText>
                    </p>
                  </div>

                  <div className="landing-about__ecosystem-card">
                    <div className="landing-about__ecosystem-content">
                      <span className="landing-about__ecosystem-badge">
                        {L(content.about.ecosystemBadge || 'ONMATCH ECOSYSTEM', 'about.ecosystemBadge')}
                      </span>
                      <h4 className="landing-about__ecosystem-title">
                        {t('landing.ecosystemTitlePrefix')} {resolvedProductCards.length}{' '}
                        {t('landing.ecosystemTitleSuffix')}
                      </h4>
                      <p className="landing-about__ecosystem-desc">
                        <ScaledText scales={content.textScales} textKey="about.ecosystemDesc">
                          {L(
                            content.about.ecosystemDesc ||
                              'ครอบคลุมความต้องการในชีวิตประจำวัน ด้วยแพลตฟอร์มจับคู่ดิจิทัลที่ใช้งานง่าย รวดเร็ว และโปร่งใส',
                            'about.ecosystemDesc'
                          )}
                        </ScaledText>
                      </p>
                    </div>

                    <div className="landing-about__ecosystem-stats-panel">
                      <div className="landing-about__stats-row" data-stat-source="BASELINE_MOCK">
                        {stats.map((stat, idx) => (
                          <div key={`${stat.label}-${idx}`} className="landing-about__stat-item">
                            <span className="landing-about__stat-item-num">{stat.value}</span>
                            <span className="landing-about__stat-item-label">
                              {L(stat.label, `about.stat.${idx}.label`)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <span className="landing-about__stat-source-note">
                        * ข้อมูลอ้างอิงเบื้องต้น (BASELINE_MOCK)
                      </span>
                    </div>
                  </div>

                  <div className="landing-about__commitment-banner">
                    <h4 className="landing-about__commitment-title">
                      <ScaledText scales={content.textScales} textKey="about.commitmentTitle">
                        {L(
                          content.about.commitmentTitle || 'ความมุ่งมั่นของเราต่อผู้ใช้งาน',
                          'about.commitmentTitle'
                        )}
                      </ScaledText>
                    </h4>
                    <p className="landing-about__commitment-text">
                      <ScaledText scales={content.textScales} textKey="about.commitmentText">
                        {L(
                          content.about.commitmentText ||
                            'เราให้ความสำคัญสูงสุดกับความปลอดภัย ความถูกต้องของข้อมูล และความพึงพอใจของผู้ใช้งานทุกคน พร้อมทีมงานดูแลและพัฒนาระบบตลอด 24 ชั่วโมง',
                          'about.commitmentText'
                        )}
                      </ScaledText>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      }

      case 'mission':
        return (
          <section key="mission" className="landing-mission">
            <div className="container">
              <div className="landing-mission__header">
                <span className="eyebrow landing-mission__eyebrow">
                  {content.mission.eyebrow}
                </span>
                <h2 className="landing-mission__title">
                  <ScaledText scales={content.textScales} textKey="mission.title">
                    {L(content.mission.title, 'mission.title')}
                  </ScaledText>
                </h2>
              </div>

              <div
                className="landing-mission__pillars-grid"
                style={
                  {
                    '--auto-cols': getMissionGridCols(content.mission.pillars.length),
                  } as React.CSSProperties
                }
              >
                {content.mission.pillars.map((pillar, idx) => (
                  <div key={pillar.number} className="mission-pillar-card">
                    <span className="mission-pillar-card__num">{pillar.number}</span>
                    <h3 className="mission-pillar-card__title">
                      <ScaledText scales={content.textScales} textKey={`mission.pillar.${idx}.title`}>
                        {L(pillar.title, `mission.pillar.${idx}.title`)}
                      </ScaledText>
                    </h3>
                    <p className="mission-pillar-card__desc">
                      <ScaledText scales={content.textScales} textKey={`mission.pillar.${idx}.desc`}>
                        {L(pillar.description, `mission.pillar.${idx}.desc`)}
                      </ScaledText>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'products':
        return (
          <section key="products" id="products" className="landing-products">
            <div className="container">
              <div className="landing-products__header-row">
                <div className="landing-products__title-col">
                  <span className="eyebrow landing-products__eyebrow">
                    {content.products.eyebrow}
                  </span>
                  <h2 className="landing-products__title">
                    <ScaledText scales={content.textScales} textKey="products.title">
                      {L(content.products.title, 'products.title')}
                    </ScaledText>
                  </h2>
                </div>
                <div className="landing-products__vertical-divider" />
                <div className="landing-products__desc-col">
                  <p className="landing-products__description">
                    <ScaledText scales={content.textScales} textKey="products.description">
                      {L(content.products.description, 'products.description')}
                    </ScaledText>
                  </p>
                </div>
              </div>

              <div
                className="landing-products__cards-wrap"
                style={getAutoGridStyle(resolvedProductCards.length, 3)}
              >
                {resolvedProductCards.length === 0 ? (
                  <p style={{ color: '#6b7280', textAlign: 'center', width: '100%' }}>
                    ยังไม่มีผลิตภัณฑ์ที่เผยแพร่ในขณะนี้
                  </p>
                ) : (
                  resolvedProductCards.map((prod) => (
                    <ProductCardItem
                      key={prod.id}
                      prod={prod}
                      onNavigate={onNavigate}
                      previewMode={previewMode}
                    />
                  ))
                )}
              </div>

              {content.products.bottomTagline && (
                <div className="landing-products__bottom-tagline">
                  {content.products.bottomTagline}
                </div>
              )}
            </div>
          </section>
        );

      case 'news':
        return (
          <section key="news" id="news" className="landing-news">
            <div className="container">
              <div className="landing-news__header">
                <span className="eyebrow">{content.news.eyebrow}</span>
                <h2 className="landing-news__title">
                  <ScaledText scales={content.textScales} textKey="news.title">
                    {L(content.news.title, 'news.title')}
                  </ScaledText>
                </h2>
              </div>

              {activeNews ? (
                <div className="landing-news__featured-card">
                  <div className="landing-news__featured-grid">
                    <div
                      className={`landing-news__image-col ${
                        activeNews.videoUrl ? 'landing-news__image-col--has-video' : ''
                      }`}
                      onMouseEnter={handleNewsMediaEnter}
                      onMouseLeave={handleNewsMediaLeave}
                      onClick={handleNewsMediaClick}
                    >
                      <img
                        src={activeNewsImage}
                        alt={activeNews.title}
                        className={`landing-news__article-img ${
                          isNewsHovered && activeNews.videoUrl
                            ? 'landing-news__article-img--hidden'
                            : ''
                        }`}
                      />
                      {activeNews.videoUrl && (
                        <>
                          <video
                            ref={newsVideoRef}
                            src={activeNews.videoUrl}
                            poster={activeNews.videoPoster || activeNewsImage}
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            className={`landing-news__video ${
                              isNewsHovered ? 'landing-news__video--active' : ''
                            }`}
                          />
                          {isNewsHovered && (
                            <span className="landing-news__video-status">
                              {isNewsPaused
                                ? 'PAUSED · คลิกเพื่อเล่นต่อ'
                                : 'PLAYING · คลิกเพื่อหยุดชั่วคราว'}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    <div className="landing-news__content-col">
                      <span className="landing-news__meta">
                        {activeNews.featured ? '★ Featured · ' : ''}
                        {activeNews.category} · {activeNews.date}
                      </span>
                      <h3 className="landing-news__article-title">{localize(activeNews.title)}</h3>
                      <p className="landing-news__article-desc">{localize(activeNews.summary)}</p>

                      <div className="landing-news__action-row">
                        <a
                          href={activeNews.link}
                          className="btn-primary landing-news__read-more-btn"
                          onClick={(e) => handleOpenNewsDetail(e, activeNews)}
                        >
                          {t('landing.readFullArticle')}
                        </a>
                      </div>
                    </div>
                  </div>

                  {resolvedNewsCards.length > 1 && (
                    <div className="landing-news__controls">
                      <button
                        type="button"
                        className="landing-news__arrow-btn"
                        onClick={handlePrevNews}
                        aria-label="Previous article"
                      >
                        ←
                      </button>
                      <span className="landing-news__counter">
                        {String(currentNewsSlide + 1).padStart(2, '0')} /{' '}
                        {String(resolvedNewsCards.length).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        className="landing-news__arrow-btn"
                        onClick={handleNextNews}
                        aria-label="Next article"
                      >
                        →
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="landing-news__featured-card" style={{ padding: 32, textAlign: 'center' }}>
                  <p style={{ color: '#6b7280', margin: 0 }}>ยังไม่มีข่าวสารที่เผยแพร่ในขณะนี้</p>
                </div>
              )}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="corporate-landing-page" data-theme="corporate">
      {orderedSections.map((sec) => renderSection(sec.id))}
    </div>
  );
};
