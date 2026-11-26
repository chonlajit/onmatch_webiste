import React, { useEffect, useState } from 'react';
import { ProductEntity } from '../types/product';
import { trackProductView, trackCtaClick, trackStoreClick } from '../analytics/gtm';
import { getProductAssets } from '../utils/productAssets';
import {
  SearchIcon,
  MatchingIcon,
  ChatIcon,
  CarIcon,
  SwipeIcon,
  FilterIcon,
  ShieldIcon,
  PlayIcon,
} from './icons/ProductIcons';

interface ProductTemplateProps {
  product: ProductEntity;
  onNavigate: (path: string) => void;
}

export const ProductTemplate: React.FC<ProductTemplateProps> = ({ product }) => {
  const assets = getProductAssets(product);
  const [activeRole, setActiveRole] = useState<'buyer' | 'seller'>('buyer');
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);
  const [hoveredBenefit, setHoveredBenefit] = useState<string | null>(null);

  const currentSteps = activeRole === 'buyer'
    ? (product.buyerGuideSteps || product.roleGuideSteps || [])
    : (product.sellerGuideSteps || product.roleGuideSteps || []);

  useEffect(() => {
    trackProductView(product.slug, product.name, 'product_page');
    window.scrollTo(0, 0);
  }, [product]);

  const handleFeaturesClick = () => {
    trackCtaClick(product.slug, 'features_cta', 'hero', 'Features');
    const el = document.getElementById('features');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStoreClick = (platform: 'apple_app_store' | 'google_play_store', url: string) => {
    trackStoreClick(product.slug, platform, 'download_section', url);
  };

  return (
    <div className="product-page" data-theme={product.themeKey}>

      {/* ====================================================================
          SECTION 1: Hero Section (Figma 223:440 — 1821w x 874h, left offset -270px)
          Content area: 1440px wide, text left col 100px from container start
          ==================================================================== */}
      <section id="hero" className="prd-hero">
        {/* Right side photo — Figma 223:441: 986×811px */}
        <div className="prd-hero__photo-wrap">
          <img
            src={assets.hero}
            alt={product.name}
            className="prd-hero__photo"
          />
        </div>

        {/* Left text content — Figma I280:375;223:445/444/443/446/447 */}
        <div className="container prd-hero__inner">
          <div className="prd-hero__text">
            {/* Tagline badge — text-[#ffca24] font-15 bold */}
            <p className="prd-hero__tagline">Your Digital Showroom</p>

            {/* Headline — font-85 bold, two colors */}
            <h1 className="prd-hero__headline">
              Matching with <span className="prd-hero__headline--accent">Digital Showroom .</span>
            </h1>

            {/* Sub description — font-23 regular, text-black */}
            <p className="prd-hero__desc">
              เปลี่ยนรถทุกคันให้เป็นโชว์รูมดิจิทัลของตัวเอง ค้นหารถที่ใช่ เชื่อมต่อผู้ซื้อและผู้ขายได้ง่ายขึ้น
              พร้อมประสบการณ์การซื้อขายรถยนต์ที่สะดวก รวดเร็ว และปลอดภัย
            </p>

            {/* CTA Button — 202×44px rounded-[29px] bg-[#ffca24] */}
            <button
              type="button"
              className="prd-hero__cta-btn"
              onClick={handleFeaturesClick}
            >
              Features ↗
            </button>

            {/* Platform labels — IPHONE / ANDROID with clean SVGs */}
            <div className="prd-hero__platforms">
              <span className="prd-hero__platform-pill">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83zM15.97 6.37c.61-.75 1.04-1.8 1.01-2.87-.96.04-2.07.65-2.73 1.41-.57.65-.99 1.7-1 2.76 1.05.08 2.11-.55 2.72-1.3z" />
                </svg>
                IPHONE
              </span>
              <span className="prd-hero__platform-pill">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.52 15.34c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m-11.05 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1m11.4-6.02 2-3.46a.42.42 0 0 0-.15-.57.42.42 0 0 0-.57.15L17.13 8.87C15.59 8.41 13.85 8.08 12 8.08s-3.59.33-5.14.86L4.84 5.44a.42.42 0 0 0-.57-.15.42.42 0 0 0-.15.57l2 3.46C2.69 11.19.34 14.66 0 18.76h24c-.34-4.1-2.69-7.57-6.13-9.44" />
                </svg>
                ANDROID
              </span>
            </div>
          </div>
        </div>

        {/* Yellow Brand Strip (Figma 223:448 — 1440×44px, bg-[#ffca24]) */}
        <div className="prd-hero__yellow-strip">
          <span className="prd-hero__strip-left">ONMATCH  /  CONNECTING POSSIBILITIES</span>
          <span className="prd-hero__strip-right">สร้างเทคโนโลยี เชื่อมต่อทุกความเป็นไปได้</span>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2: Product Overview Wrapper (Figma 223:406 — 1440w × 2105h)
          Left: About + Benefits + Key Features (1070px wide)
          Right: Large Smartphone Showcase (Figma 223:407 — 814×1851px at top: 313px)
          ==================================================================== */}
      <div className="prd-overview-wrapper">
        {/* Large Smartphone Showcase — spans Benefits and Features on the right side */}
        <div className="prd-overview__right-phone-wrap" aria-hidden="true">
          <img
            src={assets.overviewPhone}
            alt={`${product.name} App Interface`}
            className="prd-overview__phone-img"
          />
        </div>

        {/* ====================================================================
            SECTION 2a: Product About (Figma 280:421 — About header with dark bg)
            Dark panel bg-[#242421], rounded-bl-[50px] rounded-br-[50px]
            ==================================================================== */}
        <section id="about" className="prd-about">
          <div className="prd-about__dark-bg">
            <div className="container prd-about__inner">

              {/* Brand Artwork block — Figma I280:421;223:408/409/410: yellow 184×184 with app logo */}
              <div className="prd-about__brand-art">
                <div className="prd-about__brand-circle">
                  <img
                    src={assets.logo}
                    alt={product.name}
                    className="prd-about__brand-img"
                  />
                </div>
                <span className="prd-about__product-label">{product.name}</span>
              </div>

              {/* Text content */}
              <div className="prd-about__text-wrap">
                <p className="prd-about__eyebrow">ABOUT CAR MATCH</p>
                <h2 className="prd-about__title">
                  เปลี่ยนการซื้อขายรถยนต์ ให้เป็นเรื่องง่ายด้วย Digital Showroom
                </h2>
                <p className="prd-about__desc">
                  แพลตฟอร์มดิจิทัลที่ช่วยให้การซื้อขายรถยนต์เป็นเรื่องง่าย ด้วยระบบ Matching ที่เชื่อมต่อผู้ซื้อและผู้ขายเข้าด้วยกัน
                  ให้คุณค้นหารถที่ตรงใจ หรือนำรถของคุณมาแสดงบนโชว์รูมออนไลน์ได้อย่างสะดวก
                </p>
              </div>

              {/* Stats badges — right side: Downloads bg-[#ffca24], Rating bg-[#eaeaea] */}
              <div className="prd-about__stats">
                <div className="prd-about__stat-badge prd-about__stat-badge--yellow">
                  <span className="prd-about__stat-num">{product.statistics.downloads}</span>
                  <span className="prd-about__stat-label">Downloads</span>
                </div>
                <div className="prd-about__stat-badge prd-about__stat-badge--light">
                  <span className="prd-about__stat-rating">{product.statistics.rating} ★</span>
                  <span className="prd-about__stat-label">Rating</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            SECTION 2b: Benefits Row (Figma 280:460 — 3 benefit cards, 1070px wide)
            Cards: 300×260px each, bg-[#30302c] with hover yellow drawer
            ICONS: Vector SVGs (NO emojis)
            ==================================================================== */}
        <section id="benefits" className="prd-benefits">
          <div className="prd-benefits__dark-panel">
            {/* Section headline — font-50 bold yellow, centered */}
            <h2 className="prd-benefits__headline">
              ค้นหารถที่ใช่ พบรถที่ตรงใจ และเริ่มต้นการเป็น<br />
              เจ้าของรถในฝันได้ง่ายกว่าที่เคย
            </h2>

            {/* 3 Cards row (ค้นหา / จับคู่ / เชื่อมต่อ) */}
            <div className="prd-benefits__cards">
              {/* Card 1: ค้นหารถที่ใช่ */}
              <div
                className={`prd-benefit-card ${hoveredBenefit === 'search' ? 'prd-benefit-card--hovered' : ''}`}
                onMouseEnter={() => setHoveredBenefit('search')}
                onMouseLeave={() => setHoveredBenefit(null)}
              >
                <div className="prd-benefit-card__front">
                  <span className="prd-benefit-card__icon prd-benefit-card__icon--svg">
                    <SearchIcon size={64} color="#ffca24" />
                  </span>
                  <h3 className="prd-benefit-card__title">ค้นหารถที่ใช่</h3>
                  <p className="prd-benefit-card__desc">ค้นหารถยนต์ที่ตรงกับความต้องการ พร้อมตัวเลือกที่หลากหลาย</p>
                </div>
                <div className="prd-benefit-card__drawer">
                  <span className="prd-benefit-card__drawer-label">รายละเอียด</span>
                  <strong className="prd-benefit-card__drawer-title">ค้นหารถที่ใช่</strong>
                  <p className="prd-benefit-card__drawer-desc">ค้นหารถยนต์ที่ตรงกับความต้องการ พร้อมตัวเลือกที่หลากหลาย</p>
                </div>
              </div>

              {/* Card 2: จับคู่ตรงใจ */}
              <div
                className={`prd-benefit-card ${hoveredBenefit === 'match' ? 'prd-benefit-card--hovered' : ''}`}
                onMouseEnter={() => setHoveredBenefit('match')}
                onMouseLeave={() => setHoveredBenefit(null)}
              >
                <div className="prd-benefit-card__front">
                  <span className="prd-benefit-card__icon prd-benefit-card__icon--svg">
                    <MatchingIcon size={64} color="#ffca24" />
                  </span>
                  <h3 className="prd-benefit-card__title">จับคู่ตรงใจ</h3>
                  <p className="prd-benefit-card__desc">ระบบ Matching ช่วยเชื่อมต่อผู้ซื้อและผู้ขายที่มีความสนใจตรงกัน</p>
                </div>
                <div className="prd-benefit-card__drawer">
                  <span className="prd-benefit-card__drawer-label">รายละเอียด</span>
                  <strong className="prd-benefit-card__drawer-title">จับคู่ตรงใจ</strong>
                  <p className="prd-benefit-card__drawer-desc">ระบบ Matching ช่วยเชื่อมต่อผู้ซื้อและผู้ขายที่มีความสนใจตรงกัน</p>
                </div>
              </div>

              {/* Card 3: เชื่อมต่อโดยตรง */}
              <div
                className={`prd-benefit-card prd-benefit-card--accent ${hoveredBenefit === 'chat' ? 'prd-benefit-card--hovered' : ''}`}
                onMouseEnter={() => setHoveredBenefit('chat')}
                onMouseLeave={() => setHoveredBenefit(null)}
              >
                <div className="prd-benefit-card__front">
                  <span className="prd-benefit-card__icon prd-benefit-card__icon--svg">
                    <ChatIcon size={64} color="#ffca24" />
                  </span>
                  <h3 className="prd-benefit-card__title">เชื่อมต่อโดยตรง</h3>
                  <p className="prd-benefit-card__desc">ติดต่อพูดคุย สอบถามรายละเอียด และเจรจากับเจ้าของรถได้ง่ายขึ้น</p>
                </div>
                <div className="prd-benefit-card__drawer">
                  <span className="prd-benefit-card__drawer-label">รายละเอียด</span>
                  <strong className="prd-benefit-card__drawer-title">เชื่อมต่อโดยตรง</strong>
                  <p className="prd-benefit-card__drawer-desc">ติดต่อพูดคุย สอบถามรายละเอียด และเจรจากับเจ้าของรถได้ง่ายขึ้น</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            SECTION 2c: Key Features Grid (Figma 280:518)
            Dark panel bg-[#242421] rounded-tr/br-[50px], 1070px wide
            6 feature cards 400×250px each, bg-[#30302c], 2 cols x 3 rows
            Hover: drawer slides from right bg-[#ffca24]
            ICONS: Vector SVGs (NO emojis)
            ==================================================================== */}
        <section id="features" className="prd-features">
          <div className="prd-features__dark-panel">
            <div className="prd-features__header">
              <p className="prd-features__eyebrow">key features</p>
              <h2 className="prd-features__title">ฟีเจอร์หลัก</h2>
            </div>

            <div className="prd-features__grid">
              {[
                {
                  id: 'car-search',
                  icon: <SearchIcon size={52} color="#ffca24" />,
                  title: 'ค้นหารถยนต์',
                  desc: 'ค้นหารถที่ตรงกับความต้องการ พร้อมสำรวจตัวเลือกที่หลากหลาย',
                },
                {
                  id: 'swipe-matching',
                  icon: <SwipeIcon size={52} color="#ffca24" />,
                  title: 'Swipe Matching',
                  desc: 'เชื่อมต่อผู้ซื้อและผู้ขายที่มีความสนใจตรงกัน ผ่านระบบ Matching',
                },
                {
                  id: 'car-listing',
                  icon: <CarIcon size={52} color="#ffca24" />,
                  title: 'ลงประกาศขายรถ',
                  desc: 'นำรถของคุณมาแสดงบนโชว์รูมออนไลน์ เพื่อให้ผู้ซื้อค้นหาและติดต่อได้สะดวก',
                },
                {
                  id: 'realtime-chat',
                  icon: <ChatIcon size={52} color="#ffca24" />,
                  title: 'Real-time Chat',
                  desc: 'พูดคุย สอบถามรายละเอียด และเจรจากับเจ้าของรถได้โดยตรง',
                },
                {
                  id: 'search-filters',
                  icon: <FilterIcon size={52} color="#ffca24" />,
                  title: 'ค้นหาด้วยตัวกรอง',
                  desc: 'เลือกตัวกรองเพื่อช่วยค้นหารถที่ตรงกับความต้องการของคุณ',
                },
                {
                  id: 'safety',
                  icon: <ShieldIcon size={52} color="#ffca24" />,
                  title: 'รับประกันความปลอดภัย',
                  desc: 'ตรวจสอบข้อมูลรถและสอบถามรายละเอียดให้ครบถ้วนก่อนตัดสินใจซื้อขาย',
                },
              ].map((feature) => (
                <div
                  key={feature.id}
                  className={`prd-feature-card ${hoveredFeature === feature.id ? 'prd-feature-card--hovered' : ''}`}
                  onMouseEnter={() => setHoveredFeature(feature.id)}
                  onMouseLeave={() => setHoveredFeature(null)}
                >
                  <div className="prd-feature-card__front">
                    <span className="prd-feature-card__icon prd-feature-card__icon--svg" aria-hidden="true">
                      {feature.icon}
                    </span>
                    <h3 className="prd-feature-card__title">{feature.title}</h3>
                  </div>
                  <div className="prd-feature-card__drawer">
                    <span className="prd-feature-card__drawer-label">รายละเอียด</span>
                    <strong className="prd-feature-card__drawer-title">{feature.title}</strong>
                    <p className="prd-feature-card__drawer-desc">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ====================================================================
          SECTION 3: How It Works — Role Guide (Figma 223:457 / I280:604;223:471)
          Two-column grid layout matching Figma:
          Top: Yellow banner with title + role switcher pill
          Below: Big role heading ("สำหรับผู้ซื้อ" / "สำหรับผู้ขาย")
          Steps: 2-column grid (Left: Step 1, 3, 5; Right: Step 2, 4)
          ==================================================================== */}
      <section id="guide" className="prd-guide">
        {/* Yellow top banner spanning full width */}
        <div className="prd-guide__yellow-banner">
          <div className="container prd-guide__banner-inner">
            {/* Left: Section titles */}
            <div className="prd-guide__header">
              <p className="prd-guide__eyebrow">HOW IT WORKS</p>
              <h2 className="prd-guide__title">เริ่มต้นง่าย ๆ เพียงไม่กี่ขั้นตอน</h2>
            </div>

            {/* Right: Role switcher pill (Figma I280:604;223:471;137:1733) */}
            <div className="prd-guide__role-selector">
              <span className="prd-guide__role-label">คุณเป็นใคร</span>
              <div className="prd-guide__role-tabs">
                <button
                  type="button"
                  className={`prd-guide__role-tab ${activeRole === 'buyer' ? 'prd-guide__role-tab--active' : ''}`}
                  onClick={() => setActiveRole('buyer')}
                >
                  ผู้ซื้อ
                </button>
                <span className="prd-guide__role-divider" />
                <button
                  type="button"
                  className={`prd-guide__role-tab ${activeRole === 'seller' ? 'prd-guide__role-tab--active' : ''}`}
                  onClick={() => setActiveRole('seller')}
                >
                  ผู้ขาย
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content container below yellow strip */}
        <div className="container prd-guide__inner">
          {/* Big Role Heading (Figma 137:1740 — 80px bold text) */}
          <h2 className="prd-guide__role-heading">
            {activeRole === 'buyer' ? 'สำหรับผู้ซื้อ' : 'สำหรับผู้ขาย'}
          </h2>

          {/* 2-Column Steps Grid (Figma 223:471 — Left: Step 1, 3, 5; Right: Step 2, 4) */}
          <div className="prd-guide__grid">
            {currentSteps.map((step, idx) => (
              <div
                key={step.step || idx}
                className={`prd-guide-card prd-guide-card--step-${step.step}`}
              >
                {/* Step Header: Yellow number circle + Title */}
                <div className="prd-guide-card__header">
                  <div className="prd-guide-card__badge">
                    <span className="prd-guide-card__num">{step.step}</span>
                  </div>
                  <h3 className="prd-guide-card__title">{step.title}</h3>
                </div>

                {/* Step Image Box (Figma rounded-[50px]) */}
                <div className="prd-guide-card__img-box">
                  <img
                    src={step.image || assets.getStepImage(activeRole, idx)}
                    alt={step.title}
                    className="prd-guide-card__main-img"
                  />
                  {step.screenshotsImage && (
                    <img
                      src={step.screenshotsImage}
                      alt="UI screenshot"
                      className="prd-guide-card__sub-img"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 4: Video Section (Figma 280:669 — 1440×831px)
          bg-[#20201e] (Charcoal), video artwork placeholder
          ==================================================================== */}
      <section id="video" className="prd-video">
        <div className="container prd-video__inner">
          <div className="prd-video__header">
            <p className="prd-video__eyebrow">Video</p>
            <h2 className="prd-video__title">วีดีโอข้อมูลการใช้งานเพิ่มเติม</h2>
          </div>

          {/* Video container — matches Figma 223:462 path frame + image */}
          <div className="prd-video__player-wrap">
            <img
              src={assets.videoArtwork}
              alt="Video thumbnail"
              className="prd-video__thumb"
            />
            <div className="prd-video__overlay">
              {/* Play button — left side Figma 223:469: Vector play icon */}
              <button
                type="button"
                className="prd-video__play-btn"
                aria-label="เล่นวิดีโอ"
              >
                <span className="prd-video__play-circle">
                  <PlayIcon size={32} color="#20201e" />
                </span>
              </button>
              <span className="prd-video__label">Video</span>
            </div>

            {/* Pagination dots (Figma 223:465–468) */}
            <div className="prd-video__dots">
              <span className="prd-video__dot prd-video__dot--large" />
              <span className="prd-video__dot" />
              <span className="prd-video__dot" />
              <span className="prd-video__dot" />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 5: Why CAR MATCH? / Product Advantages (Figma 223:473 / 280:725)
          Top: Yellow banner with title, desc + right rotating phone image
          Bottom: Two side-by-side black panels for Buyer and Seller
          ==================================================================== */}
      <section id="advantages" className="prd-advantages">
        <div className="prd-advantages__yellow-bg" aria-hidden="true" />

        <div className="container prd-advantages__inner">
          {/* Top Row: Left text on yellow bg + Right rotating phone image */}
          <div className="prd-advantages__header-row">
            <div className="prd-advantages__header-text">
              <p className="prd-advantages__eyebrow">WHY CAR MATCH?</p>
              <h2 className="prd-advantages__title">ทำไมต้อง CAR MATCH?</h2>
              <p className="prd-advantages__desc">
                CAR MATCH ช่วยเปลี่ยนประสบการณ์การซื้อขายรถยนต์แบบเดิม ให้กลายเป็น Digital Showroom
                ที่รวมการค้นหา การจับคู่ และการติดต่อระหว่างผู้ซื้อและผู้ขายไว้ในแพลตฟอร์มเดียว
              </p>
            </div>

            {/* Right side: decorative phone image (Figma 280:725) */}
            <div className="prd-advantages__img-col" aria-hidden="true">
              <img
                src={assets.advantagesPhone}
                alt=""
                className="prd-advantages__phone-img"
              />
            </div>
          </div>

          {/* Bottom Row: Two dark panels side-by-side (Buyer vs Seller — Figma 280:1268 & 280:1253) */}
          <div className="prd-advantages__dual-panels">
            {/* Buyer Dark Panel (Figma 280:1268, w: 655px, bg-black) */}
            <div className="prd-advantages__panel">
              <h3 className="prd-advantages__steps-label">สำหรับผู้ซื้อ (Buyer)</h3>
              <div className="prd-advantages__step-cards">
                {[
                  { num: '01', title: 'ค้นหารถยนต์', desc: 'สำรวจรถที่ตรงกับความต้องการของคุณ' },
                  { num: '02', title: 'Swipe Matching', desc: 'ค้นหารถที่ถูกใจผ่านระบบ Matching' },
                  { num: '03', title: 'ติดต่อเจ้าของรถ', desc: 'สอบถามข้อมูลและเจรจากับเจ้าของรถ' },
                ].map((step) => (
                  <div key={step.num} className="prd-adv-card">
                    <div className="prd-adv-card__front">
                      <span className="prd-adv-card__num">{step.num}</span>
                      <p className="prd-adv-card__label">{step.title}</p>
                    </div>
                    <div className="prd-adv-card__drawer">
                      <span className="prd-adv-card__drawer-label">รายละเอียด</span>
                      <strong className="prd-adv-card__drawer-title">{step.title}</strong>
                      <p className="prd-adv-card__drawer-desc">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Seller Dark Panel (Figma 280:1253, w: 655px, bg-black) */}
            <div className="prd-advantages__panel">
              <h3 className="prd-advantages__steps-label">สำหรับผู้ขาย (Seller)</h3>
              <div className="prd-advantages__step-cards">
                {[
                  { num: '01', title: 'ลงประกาศรถ', desc: 'นำรถของคุณมาแสดงบนโชว์รูมออนไลน์' },
                  { num: '02', title: 'รับการจับคู่', desc: 'เชื่อมต่อกับผู้ซื้อที่มีความสนใจตรงกัน' },
                  { num: '03', title: 'เจรจาซื้อขาย', desc: 'พูดคุยรายละเอียดกับผู้ซื้อโดยตรง' },
                ].map((step) => (
                  <div key={step.num} className="prd-adv-card">
                    <div className="prd-adv-card__front">
                      <span className="prd-adv-card__num">{step.num}</span>
                      <p className="prd-adv-card__label">{step.title}</p>
                    </div>
                    <div className="prd-adv-card__drawer">
                      <span className="prd-adv-card__drawer-label">รายละเอียด</span>
                      <strong className="prd-adv-card__drawer-title">{step.title}</strong>
                      <p className="prd-adv-card__drawer-desc">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 6: App Download (Figma 280:799 — 1440×335px)
          Store badge buttons: App Store + Google Play
          ==================================================================== */}
      <section id="download" className="prd-download">
        <div className="container prd-download__inner">
          <div className="prd-download__text">
            <p className="prd-download__eyebrow">START NOW</p>
            <h2 className="prd-download__title">ดาวน์โหลด {product.name}<br />บนสมาร์ตโฟนของคุณ</h2>
          </div>

          <div className="prd-download__badges">
            <a
              href={product.storeUrls.appStore}
              target="_blank"
              rel="noopener noreferrer"
              className="prd-store-badge"
              onClick={() => handleStoreClick('apple_app_store', product.storeUrls.appStore)}
            >
              {/* App Store icon SVG */}
              <svg className="prd-store-badge__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83zM15.97 6.37c.61-.75 1.04-1.8 1.01-2.87-.96.04-2.07.65-2.73 1.41-.57.65-.99 1.7-1 2.76 1.05.08 2.11-.55 2.72-1.3z" />
              </svg>
              <div className="prd-store-badge__text">
                <span className="prd-store-badge__sub">Download on the</span>
                <span className="prd-store-badge__name">App Store</span>
              </div>
            </a>

            <a
              href={product.storeUrls.googlePlay}
              target="_blank"
              rel="noopener noreferrer"
              className="prd-store-badge"
              onClick={() => handleStoreClick('google_play_store', product.storeUrls.googlePlay)}
            >
              <svg className="prd-store-badge__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 20.5v-17c0-.83.94-1.3 1.6-.8l14 8.5c.6.37.6 1.23 0 1.6l-14 8.5c-.66.5-1.6.03-1.6-.8z" />
              </svg>
              <div className="prd-store-badge__text">
                <span className="prd-store-badge__sub">Get it on</span>
                <span className="prd-store-badge__name">Google Play</span>
              </div>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
