import React, { useEffect, useState, useRef } from 'react';
import { LandingPageContent } from '../types/landing';
import { YellowUtilityStrip } from '../components/YellowUtilityStrip';
import { trackPageView, trackCtaClick } from '../analytics/gtm';

interface CorporateLandingPageProps {
  content: LandingPageContent;
  onNavigate: (path: string) => void;
}

interface ProductCardItemProps {
  prod: LandingPageContent['products']['items'][0];
  onNavigate: (link: string) => void;
}

const ProductCardItem: React.FC<ProductCardItemProps> = ({ prod, onNavigate }) => {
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

  return (
    <div
      className={`landing-product-card ${isHovered ? 'landing-product-card--hovered' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onNavigate(prod.link)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNavigate(prod.link);
        }
      }}
    >
      <div className="landing-product-card__image-box">
        {/* Cover Photo */}
        <img
          src={prod.image || '/images/products/car-match/card.png'}
          alt={prod.name}
          className={`landing-product-card__img ${isHovered && prod.videoUrl ? 'landing-product-card__img--hidden' : ''}`}
        />

        {/* Hover Video Player */}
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

        {/* Video Playing Indicator on Hover */}
        {prod.videoUrl && isHovered && (
          <span className="landing-product-card__video-indicator">
            <span className="landing-product-card__video-dot" />
            VIDEO PREVIEW
          </span>
        )}

        {/* Official Release Badge */}
        {prod.badge && (
          <span className="landing-product-card__badge">{prod.badge}</span>
        )}
      </div>

      <div className="landing-product-card__body">
        {prod.step && (
          <span className="landing-product-card__step">{prod.step}</span>
        )}
        <h3 className="landing-product-card__name">{prod.name}</h3>
        <h4 className="landing-product-card__subtitle">{prod.tagline}</h4>
        
        <p className="landing-product-card__desc">
          {isHovered && prod.hoverDescription ? prod.hoverDescription : prod.description}
        </p>

        {isHovered && (
          <p className="landing-product-card__hint">
            รายละเอียดเพิ่มเติม คลิกด้านล่าง
          </p>
        )}

        <div className="landing-product-card__divider" />

        <button
          type="button"
          className="landing-product-card__link-btn"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(prod.link);
          }}
        >
          สำรวจ {prod.name} →
        </button>
      </div>
    </div>
  );
};

export const CorporateLandingPage: React.FC<CorporateLandingPageProps> = ({
  content,
  onNavigate,
}) => {
  const [currentNewsSlide, setCurrentNewsSlide] = useState(0);
  const [isNewsHovered, setIsNewsHovered] = useState(false);
  const [isNewsPaused, setIsNewsPaused] = useState(false);
  const [selectedNews, setSelectedNews] = useState<LandingPageContent['news']['items'][0] | null>(null);
  const newsVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    trackPageView('corporate_landing', 'ONMATCH — Connecting Possibilities');
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setIsNewsHovered(false);
    setIsNewsPaused(false);
    if (newsVideoRef.current) {
      newsVideoRef.current.pause();
      newsVideoRef.current.currentTime = 0;
    }
  }, [currentNewsSlide]);

  useEffect(() => {
    if (!selectedNews) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedNews(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedNews]);

  const handleExploreProductsClick = () => {
    trackCtaClick('corporate', 'explore_products', 'hero', 'Explore Products');
    const el = document.getElementById('products');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNextNews = () => {
    setCurrentNewsSlide((prev) => (prev + 1) % content.news.items.length);
  };

  const handlePrevNews = () => {
    setCurrentNewsSlide((prev) => (prev - 1 + content.news.items.length) % content.news.items.length);
  };

  const activeNews = content.news.items[currentNewsSlide] || content.news.items[0];
  const activeNewsImage = activeNews.image || '/images/landingpage/news/news-content__image.png';

  const handleNewsMediaEnter = () => {
    if (!activeNews.videoUrl) return;
    setIsNewsHovered(true);
    setIsNewsPaused(false);
    if (newsVideoRef.current) {
      newsVideoRef.current.currentTime = 0;
      newsVideoRef.current.play().catch(() => {});
    }
  };

  const handleNewsMediaLeave = () => {
    if (!activeNews.videoUrl) return;
    setIsNewsHovered(false);
    setIsNewsPaused(false);
    if (newsVideoRef.current) {
      newsVideoRef.current.pause();
      newsVideoRef.current.currentTime = 0;
    }
  };

  const handleNewsMediaClick = () => {
    if (!activeNews.videoUrl || !newsVideoRef.current) return;
    if (newsVideoRef.current.paused) {
      newsVideoRef.current.play().catch(() => {});
      setIsNewsPaused(false);
    } else {
      newsVideoRef.current.pause();
      setIsNewsPaused(true);
    }
  };

  const handleReadMoreNews = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (activeNews.link && activeNews.link !== '#') {
      return;
    }
    e.preventDefault();
    setSelectedNews(activeNews);
  };

  return (
    <div className="corporate-landing-page" data-theme="corporate">
      {/* ====================================================================
          1. Hero Section (Figma 261:2176 / 261:2153, 1440 x 873 px)
          ==================================================================== */}
      <section className="landing-hero">
        <div className="landing-hero__bg-wrap">
          <img
            src="/images/landingpage/hero__background-image.png"
            alt="Hero Background"
            className="landing-hero__bg-img"
          />
          <img
            src="/images/landingpage/hero__contrast-overlay.png"
            alt=""
            aria-hidden="true"
            className="landing-hero__overlay-img"
          />
        </div>

        <div className="container landing-hero__container">
          <div className="landing-hero__content-box">
            <span className="eyebrow landing-hero__eyebrow">
              {content.hero.tagline}
            </span>
            <h1 className="landing-hero__title">
              {content.hero.title}
            </h1>
            <p className="landing-hero__description">
              {content.hero.subtitle}
            </p>

            <div className="landing-hero__actions">
              <button
                type="button"
                className="btn-primary landing-hero__cta-btn"
                onClick={handleExploreProductsClick}
              >
                {content.hero.ctaText}
              </button>
              <button
                type="button"
                className="landing-hero__details-link"
                onClick={() => {
                  const el = document.getElementById('about');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Learn more →
              </button>
            </div>

            <div className="landing-hero__divider" />

            <div className="landing-hero__quick-products">
              {content.products.items.map((prod, idx) => (
                <span
                  key={prod.id}
                  className={`landing-hero__product-tag ${idx === 0 ? 'landing-hero__product-tag--active' : ''}`}
                >
                  {String(idx + 1).padStart(2, '0')}  {prod.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Yellow Brand Strip (Figma 112:553, h=44px at bottom of hero) */}
        <div className="landing-hero__strip-wrap">
          <YellowUtilityStrip />
        </div>
      </section>

      {/* ====================================================================
          2. About Section (Figma 261:2221 / 261:2195, 1440 x 1177 px)
          ==================================================================== */}
      <section id="about" className="landing-about">
        <div className="container">
          {/* Header Row: Eyebrow + Title + Divider + Description */}
          <div className="landing-about__header-row">
            <div className="landing-about__title-col">
              <span className="eyebrow">{content.about.eyebrow}</span>
              <h2 className="landing-about__title">
                {content.about.title}
              </h2>
            </div>
            <div className="landing-about__vertical-divider" />
            <div className="landing-about__desc-col">
              <p className="landing-about__description">
                {content.about.description}
              </p>
            </div>
          </div>

          {/* Body Row: Artwork & Stats on Left (580px) + Narrative on Right */}
          <div className="landing-about__content-grid">
            {/* Left Column: Artwork Showcase (Full Infographic) */}
            <div className="landing-about__artwork-col">
              <div className="landing-about__images-wrap">
                <img
                  src="/images/landingpage/aboutus/about__image.png"
                  alt="About ONMATCH"
                  className="landing-about__primary-img"
                />
              </div>
            </div>

            {/* Right Column: Mission & Vision Editorial */}
            <div className="landing-about__narrative-col">
              <div className="landing-about__narrative-block">
                <h3 className="landing-about__block-heading">
                  ผู้นำด้านการสร้างสรรค์แพลตฟอร์มจับคู่อัจฉริยะ
                </h3>
                <span className="landing-about__sub-brand">ONMATCH CORPORATION</span>
                <p className="landing-about__block-text">
                  เราเชื่อมั่นว่าเทคโนโลยีที่ดีที่สุดคือเทคโนโลยีที่ช่วยให้ชีวิตของผู้คนง่ายขึ้น ปลอดภัยขึ้น และมีประสิทธิภาพสูงสุด แพลตฟอร์มของเราจึงถูกออกแบบด้วยมาตรฐานระดับสากล เพื่อเชื่อมต่อทุกความเป็นไปได้ในสังคมดิจิทัล
                </p>
              </div>

              <div className="landing-about__horizontal-divider" />

              <div className="landing-about__narrative-block">
                <h3 className="landing-about__block-heading">วิสัยทัศน์สู่อนาคต</h3>
                <span className="landing-about__sub-brand">VISION & COMMITMENT</span>
                <h4 className="landing-about__vision-title">
                  Connecting People, Opportunities, and Tomorrow
                </h4>
                <p className="landing-about__block-text">
                  มุ่งมั่นพัฒนาและขยายขอบเขตการให้บริการในทุกมิติของชีวิตอย่างไม่หยุดยั้ง เพื่อเป็นโครงสร้างพื้นฐานดิจิทัลที่ทุกคนสามารถเข้าถึงและไว้วางใจได้ในทุกช่วงเวลา
                </p>
              </div>

              {/* Ecosystem & Stats Highlight Card */}
              <div className="landing-about__ecosystem-card">
                <div className="landing-about__ecosystem-content">
                  <span className="landing-about__ecosystem-badge">ONMATCH ECOSYSTEM</span>
                  <h4 className="landing-about__ecosystem-title">
                    เชื่อมต่อทุกโอกาส ผ่าน {content.products.items.length} บริการหลัก
                  </h4>
                  <p className="landing-about__ecosystem-desc">
                    ครอบคลุมความต้องการในชีวิตประจำวัน ด้วยแพลตฟอร์มจับคู่ดิจิทัลที่ใช้งานง่าย รวดเร็ว และโปร่งใส
                  </p>
                  <div className="landing-about__stats-row" data-stat-source="BASELINE_MOCK">
                    <div className="landing-about__stat-item">
                      <span className="landing-about__stat-item-num">{content.products.items.length}</span>
                      <span className="landing-about__stat-item-label">Digital Product</span>
                    </div>
                    <div className="landing-about__stat-item">
                      <span className="landing-about__stat-item-num">10K+</span>
                      <span className="landing-about__stat-item-label">Active Users</span>
                    </div>
                    <div className="landing-about__stat-item">
                      <span className="landing-about__stat-item-num">98%</span>
                      <span className="landing-about__stat-item-label">Satisfaction</span>
                    </div>
                  </div>
                  <span className="landing-about__stat-source-note">
                    * ข้อมูลอ้างอิงเบื้องต้น (BASELINE_MOCK)
                  </span>
                </div>
              </div>

              {/* Commitment Card (Moved under ecosystem card to fill dead space) */}
              <div className="landing-about__commitment-banner">
                <h4 className="landing-about__commitment-title">
                  ความมุ่งมั่นของเราต่อผู้ใช้งาน
                </h4>
                <p className="landing-about__commitment-text">
                  เราให้ความสำคัญสูงสุดกับความปลอดภัย ความถูกต้องของข้อมูล และความพึงพอใจของผู้ใช้งานทุกคน พร้อมทีมงานดูแลและพัฒนาระบบตลอด 24 ชั่วโมง
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. Mission 4 Pillars (Figma 261:2267 / 261:2243, 1440 x 700 px)
          ==================================================================== */}
      <section className="landing-mission">
        <div className="container">
          <div className="landing-mission__header">
            <span className="eyebrow landing-mission__eyebrow">
              {content.mission.eyebrow}
            </span>
            <h2 className="landing-mission__title">
              {content.mission.title}
            </h2>
          </div>

          <div className="landing-mission__pillars-grid">
            {content.mission.pillars.map((pillar) => (
              <div key={pillar.number} className="mission-pillar-card">
                <span className="mission-pillar-card__num">{pillar.number}</span>
                <h3 className="mission-pillar-card__title">{pillar.title}</h3>
                <p className="mission-pillar-card__desc">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. Products Section (Figma 261:2320 / 261:2287, 1440 x 1039 px)
          ==================================================================== */}
      <section id="products" className="landing-products">
        <div className="container">
          <div className="landing-products__header-row">
            <div className="landing-products__title-col">
              <span className="eyebrow landing-products__eyebrow">{content.products.eyebrow}</span>
              <h2 className="landing-products__title">
                {content.products.title}
              </h2>
            </div>
            <div className="landing-products__vertical-divider" />
            <div className="landing-products__desc-col">
              <p className="landing-products__description">
                {content.products.description}
              </p>
            </div>
          </div>

          {/* Product Cards Container (Figma 112:582 baseline) */}
          <div className="landing-products__cards-wrap">
            {content.products.items.map((prod) => (
              <ProductCardItem
                key={prod.id}
                prod={prod}
                onNavigate={onNavigate}
              />
            ))}
          </div>

          {content.products.bottomTagline && (
            <div className="landing-products__bottom-tagline">
              {content.products.bottomTagline}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          5. News Section (Figma 261:2369 / 261:2355, 1439 x 915 px)
          ==================================================================== */}
      <section id="news" className="landing-news">
        <div className="container">
          <div className="landing-news__header">
            <span className="eyebrow">{content.news.eyebrow}</span>
            <h2 className="landing-news__title">{content.news.title}</h2>
          </div>

          {/* Featured Article Card Container (Figma 76:376, 1386 x 577 px) */}
          <div className="landing-news__featured-card">
            <div className="landing-news__featured-grid">
              <div
                className={`landing-news__image-col ${activeNews.videoUrl ? 'landing-news__image-col--has-video' : ''}`}
                onMouseEnter={handleNewsMediaEnter}
                onMouseLeave={handleNewsMediaLeave}
                onClick={handleNewsMediaClick}
              >
                <img
                  src={activeNewsImage}
                  alt={activeNews.title}
                  className={`landing-news__article-img ${isNewsHovered && activeNews.videoUrl ? 'landing-news__article-img--hidden' : ''}`}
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
                      className={`landing-news__video ${isNewsHovered ? 'landing-news__video--active' : ''}`}
                    />
                    {isNewsHovered && (
                      <span className="landing-news__video-status">
                        {isNewsPaused ? 'PAUSED · คลิกเพื่อเล่นต่อ' : 'PLAYING · คลิกเพื่อหยุดชั่วคราว'}
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="landing-news__content-col">
                <span className="landing-news__meta">
                  {activeNews.category} · {activeNews.date}
                </span>
                <h3 className="landing-news__article-title">
                  {activeNews.title}
                </h3>
                <p className="landing-news__article-desc">
                  {activeNews.summary}
                </p>

                <div className="landing-news__action-row">
                  <a
                    href={activeNews.link}
                    className="btn-primary landing-news__read-more-btn"
                    onClick={handleReadMoreNews}
                  >
                    อ่านบทความฉบับเต็ม →
                  </a>
                </div>
              </div>
            </div>

            {/* Slider Controls (Prev / Next & Counter) */}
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
                0{currentNewsSlide + 1} / 0{content.news.items.length}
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
          </div>
        </div>
      </section>

      {selectedNews && (
        <div
          className="news-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={() => setSelectedNews(null)}
        >
          <div className="news-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="news-modal__close"
              onClick={() => setSelectedNews(null)}
              aria-label="ปิดหน้าต่างข่าว"
            >
              ✕
            </button>
            <img
              src={selectedNews.image || '/images/landingpage/news/news-content__image.png'}
              alt={selectedNews.title}
              className="news-modal__img"
            />
            <span className="landing-news__meta">
              {selectedNews.category} · {selectedNews.date}
            </span>
            <h3 id="news-modal-title" className="news-modal__title">
              {selectedNews.title}
            </h3>
            <p className="news-modal__desc">{selectedNews.summary}</p>
          </div>
        </div>
      )}
    </div>
  );
};
