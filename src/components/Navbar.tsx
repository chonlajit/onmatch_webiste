import React, { useEffect, useMemo, useRef, useState } from 'react';
import { trackContactClick } from '../analytics/gtm';
import { ProductEntity } from '../types/product';
import { resolveProductSections } from '../utils/productAssets';
import { ProductIcon } from './icons/ProductIcons';
import { FlagIcon } from './icons/FlagIcon';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  products: ProductEntity[];
  productsLoading?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  products,
  productsLoading = false,
}) => {
  const isProductPage = currentPath.startsWith('/products/');
  const currentSlug = isProductPage
    ? currentPath.replace('/products/', '').split('/')[0]
    : '';

  const currentProduct = useMemo(
    () => products.find((p) => p.slug === currentSlug) || null,
    [products, currentSlug]
  );

  const productNavSections = useMemo(() => {
    const sections = resolveProductSections(currentProduct);
    return sections.filter((sec) => sec.showInNav !== false && sec.id !== 'hero');
  }, [currentProduct]);

  const { lang, setLang, t } = useLanguage();
  const activeLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === lang) || LANGUAGE_OPTIONS[0];
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProductsExpanded, setMobileProductsExpanded] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const headerRef = useRef<HTMLElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setDropdownOpen(false);
    setLangDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileProductsExpanded(false);
    setActiveSectionId('hero');
  }, [currentPath]);

  useEffect(() => {
    if (!langDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [langDropdownOpen]);

  // Close mobile drawer when resizing above tablet/mobile drawer breakpoint (>1024px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

  // FIND-02 Remediation: Reset Mobile Drawer accordion whenever drawer closes
  useEffect(() => {
    if (!mobileMenuOpen) {
      setMobileProductsExpanded(false);
    }
  }, [mobileMenuOpen]);

  // Body scroll lock & Escape key handling for mobile slide-over drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [dropdownOpen]);

  // Dynamic IntersectionObserver for Product Page sections (supports scroll up & down)
  useEffect(() => {
    if (!isProductPage) return;

    const observedIds = ['hero', ...productNavSections.map((s) => s.id)];
    const elements = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const headerHeight = headerRef.current?.getBoundingClientRect().height || 94;
    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(entry.target.id);
          }
        });

        if (visibleRatios.size > 0) {
          let topId = '';
          let bestRatio = -1;
          for (const [id, ratio] of visibleRatios.entries()) {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              topId = id;
            }
          }
          if (topId) setActiveSectionId(topId);
        }
      },
      {
        rootMargin: `-${Math.round(headerHeight)}px 0px -35% 0px`,
        threshold: [0.1, 0.3, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [isProductPage, currentSlug, productNavSections]);

  const handleContactClick = () => {
    trackContactClick(currentPath, 'navbar');
    setMobileMenuOpen(false);
    onNavigate('/contact');
  };

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSectionId(id);
    setMobileMenuOpen(false);
    const headerHeight = headerRef.current?.getBoundingClientRect().height || 0;
    const targetTop = el.getBoundingClientRect().top + window.scrollY - headerHeight;
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  };

  const handleDownloadClick = () => {
    handleScrollTo('download');
  };

  const handleMobileNavigate = (path: string) => {
    setMobileMenuOpen(false);
    setMobileProductsExpanded(false);
    onNavigate(path);
  };

  return (
    <>
      <header ref={headerRef} className="site-header">
        <div className="container site-header__container">
          {/* Brand Logo & Text — Shared across both pages (tapping returns Home per DD-01) */}
          <a
            href="/"
            className="site-header__brand-link"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNavigate('/');
            }}
          >
            <img
              src="/images/common/site-header__logo-image.png"
              alt="ONMATCH Logo"
              className="site-header__logo-img"
            />
            <span className="site-header__brand-text">ONMATCH</span>
          </a>

          {/* Desktop Navigation (>1024px) — Contextual according to Figma 104:535 vs 223:554 */}
          <nav className="site-header__nav-list" aria-label="Main navigation">
            {isProductPage ? (
              /* Product Page Nav Items (Figma 223:554) */
              <>
                <div
                  className="site-header__nav-item site-header__nav-item--dropdown"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <span className="site-header__product-btn">
                    <a
                      href="#hero"
                      className={`site-header__nav-link ${activeSectionId === 'hero' ? 'active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setDropdownOpen(false);
                        handleScrollTo('hero');
                      }}
                    >
                      Product
                    </a>
                    <button
                      type="button"
                      className="site-header__dropdown-arrow"
                      aria-label="เลือก Product อื่น"
                      aria-expanded={dropdownOpen}
                      onClick={() => setDropdownOpen((v) => !v)}
                    >
                      ▾
                    </button>
                  </span>

                  {dropdownOpen && (
                    <div className="site-header__dropdown-menu" role="menu">
                      {productsLoading ? (
                        <span className="site-header__dropdown-empty">กำลังโหลด...</span>
                      ) : products.length === 0 ? (
                        <span className="site-header__dropdown-empty">
                          ยังไม่มีผลิตภัณฑ์ที่เปิดเผยแพร่
                        </span>
                      ) : (
                        products.map((prod) => {
                          const isActiveProd = prod.slug === currentSlug;
                          return (
                            <a
                              key={prod.id}
                              href={`/products/${prod.slug}`}
                              role="menuitem"
                              className={`site-header__dropdown-item ${
                                isActiveProd ? 'site-header__dropdown-item--active' : ''
                              }`}
                              onClick={(e) => {
                                e.preventDefault();
                                setDropdownOpen(false);
                                onNavigate(`/products/${prod.slug}`);
                              }}
                            >
                              <ProductIcon
                                name={prod.navIcon}
                                size={16}
                                color="currentColor"
                                style={{ flexShrink: 0 }}
                              />
                              {prod.name}
                            </a>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>

                {productNavSections.map((sec) => (
                  <div key={sec.id} className="site-header__nav-item">
                    <a
                      href={`#${sec.id}`}
                      className={`site-header__nav-link ${
                        activeSectionId === sec.id ? 'active' : ''
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleScrollTo(sec.id);
                      }}
                    >
                      {sec.navLabel || sec.id}
                    </a>
                  </div>
                ))}
              </>
            ) : (
              /* Corporate Landing Page Nav Items (Figma 104:535) */
              <>
                <div className="site-header__nav-item">
                  <a
                    href="/"
                    className={`site-header__nav-link ${currentPath === '/' ? 'active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/');
                    }}
                  >
                    Home
                  </a>
                </div>

                <div className="site-header__nav-item">
                  <a
                    href="/#about"
                    className="site-header__nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/#about');
                    }}
                  >
                    About us
                  </a>
                </div>

                <div className="site-header__nav-item">
                  <a
                    href="/#products"
                    className={`site-header__nav-link ${currentPath.startsWith('/products') ? 'active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/#products');
                    }}
                  >
                    Products
                  </a>
                </div>

                <div className="site-header__nav-item">
                  <a
                    href="/#news"
                    className="site-header__nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/#news');
                    }}
                  >
                    News
                  </a>
                </div>
              </>
            )}
          </nav>

          {/* Desktop Action Button (>1024px) — Hidden on <=1024px per DG-01 & DG-02 */}
          <div className="site-header__actions">
            <div ref={langDropdownRef} className="site-header__lang-wrap">
              <button
                type="button"
                className="site-header__lang-trigger"
                aria-label={`${t('nav.selectLanguage')}: ${activeLangOption.nativeLabel}`}
                title={activeLangOption.nativeLabel}
                aria-expanded={langDropdownOpen}
                onClick={() => setLangDropdownOpen((v) => !v)}
              >
                <FlagIcon lang={activeLangOption.code} />
                <span className="site-header__lang-caret" aria-hidden="true">▾</span>
              </button>
              {langDropdownOpen && (
                <div className="site-header__lang-menu" role="menu" aria-label={t('nav.selectLanguage')}>
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const isActive = opt.code === lang;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="menuitem"
                        className={`site-header__lang-item ${
                          isActive ? 'site-header__lang-item--active' : ''
                        }`}
                        onClick={() => {
                          setLang(opt.code);
                          setLangDropdownOpen(false);
                        }}
                      >
                        <FlagIcon lang={opt.code} />
                        <span>{opt.nativeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {isProductPage ? (
              <button
                type="button"
                className="btn-primary site-header__contact-button site-header__download-button"
                onClick={handleDownloadClick}
              >
                {t('nav.download')}
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary site-header__contact-button"
                onClick={handleContactClick}
              >
                {t('nav.contactUs')}
              </button>
            )}
          </div>

          {/* Mobile / Tablet Hamburger Trigger (<=1024px, 44x44 touch target) */}
          <button
            ref={hamburgerRef}
            type="button"
            className="site-header__hamburger-btn"
            aria-label={mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            <span className="site-header__hamburger-line" />
            <span className="site-header__hamburger-line" />
            <span className="site-header__hamburger-line" />
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Slide-over Drawer (<=1024px, DG-01, DG-02, DD-01) */}
      <div
        className={`mobile-drawer ${mobileMenuOpen ? 'mobile-drawer--open' : ''}`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="mobile-drawer__backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          id="mobile-nav-drawer"
          className="mobile-drawer__panel"
          role="dialog"
          aria-modal="true"
          aria-label={isProductPage ? 'เมนูนำทางผลิตภัณฑ์' : 'เมนูนำทางหลัก'}
        >
          {/* Drawer Top Bar (72px): ONMATCH Logo (links to /) + Close Button */}
          <div className="mobile-drawer__header">
            <a
              href="/"
              className="mobile-drawer__brand-link"
              onClick={(e) => {
                e.preventDefault();
                handleMobileNavigate('/');
              }}
            >
              <img
                src="/images/common/site-header__logo-image.png"
                alt="ONMATCH Logo"
                className="mobile-drawer__logo-img"
              />
              <span className="mobile-drawer__brand-text">ONMATCH</span>
            </a>
            <button
              type="button"
              className="mobile-drawer__close-btn"
              aria-label="ปิดเมนู"
              onClick={() => {
                setMobileMenuOpen(false);
                hamburgerRef.current?.focus();
              }}
            >
              ✕
            </button>
          </div>

          <div className="mobile-drawer__body">
            {isProductPage ? (
              /* Product Mobile Drawer (DG-01) */
              <>
                <div className="mobile-drawer__switcher">
                  <button
                    type="button"
                    className="mobile-drawer__switcher-trigger"
                    aria-expanded={mobileProductsExpanded}
                    onClick={() => setMobileProductsExpanded((v) => !v)}
                  >
                    <span className="mobile-drawer__switcher-meta">
                      <span className="mobile-drawer__switcher-eyebrow">SWITCH PRODUCT</span>
                      <span className="mobile-drawer__switcher-active">
                        <span className="mobile-drawer__switcher-dot" aria-hidden="true" />
                        {currentProduct?.name || 'Products'}
                      </span>
                    </span>
                    <span className="mobile-drawer__chevron" aria-hidden="true">
                      {mobileProductsExpanded ? '▴' : '▾'}
                    </span>
                  </button>

                  {mobileProductsExpanded && (
                    <div className="mobile-drawer__switcher-list" role="menu">
                      {productsLoading ? (
                        <span className="mobile-drawer__empty">กำลังโหลด...</span>
                      ) : products.length === 0 ? (
                        <span className="mobile-drawer__empty">ยังไม่มีผลิตภัณฑ์ที่เปิดเผยแพร่</span>
                      ) : (
                        products.map((prod) => {
                          const isActiveProd = prod.slug === currentSlug;
                          return (
                            <a
                              key={prod.id}
                              href={`/products/${prod.slug}`}
                              role="menuitem"
                              className={`mobile-drawer__switcher-item ${
                                isActiveProd ? 'mobile-drawer__switcher-item--active' : ''
                              }`}
                              onClick={(e) => {
                                e.preventDefault();
                                handleMobileNavigate(`/products/${prod.slug}`);
                              }}
                            >
                              <span className="mobile-drawer__switcher-item-left">
                                <ProductIcon
                                  name={prod.navIcon}
                                  size={16}
                                  color="currentColor"
                                  style={{ flexShrink: 0 }}
                                />
                                <span>
                                  <strong className="mobile-drawer__switcher-item-name">
                                    {prod.name}
                                  </strong>
                                  {prod.tagline && (
                                    <span className="mobile-drawer__switcher-item-tag">
                                      {prod.tagline}
                                    </span>
                                  )}
                                </span>
                              </span>
                              {isActiveProd && (
                                <span className="mobile-drawer__active-pill">Active</span>
                              )}
                            </a>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>

                <span className="mobile-drawer__section-label">PRODUCT SECTIONS</span>
                <nav className="mobile-drawer__nav" aria-label="Product sections">
                  <a
                    href="#hero"
                    className={`mobile-drawer__nav-link ${
                      activeSectionId === 'hero' ? 'mobile-drawer__nav-link--active' : ''
                    }`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleScrollTo('hero');
                    }}
                  >
                    Product
                  </a>
                  {productNavSections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className={`mobile-drawer__nav-link ${
                        activeSectionId === sec.id ? 'mobile-drawer__nav-link--active' : ''
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleScrollTo(sec.id);
                      }}
                    >
                      {sec.navLabel || sec.id}
                    </a>
                  ))}
                </nav>
              </>
            ) : (
              /* Corporate Mobile Drawer (DG-02 & DD-01: NO separate Home item; Logo returns to /) */
              <nav className="mobile-drawer__nav" aria-label="Corporate navigation">
                <a
                  href="/#about"
                  className="mobile-drawer__nav-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleMobileNavigate('/#about');
                  }}
                >
                  About us
                </a>

                <div className="mobile-drawer__accordion">
                  <button
                    type="button"
                    className={`mobile-drawer__nav-link mobile-drawer__accordion-trigger ${
                      mobileProductsExpanded ? 'mobile-drawer__accordion-trigger--open' : ''
                    }`}
                    aria-expanded={mobileProductsExpanded}
                    onClick={() => setMobileProductsExpanded((v) => !v)}
                  >
                    <span>Products</span>
                    <span className="mobile-drawer__chevron" aria-hidden="true">
                      {mobileProductsExpanded ? '▴' : '▾'}
                    </span>
                  </button>

                  {mobileProductsExpanded && (
                    <div className="mobile-drawer__sublist">
                      {productsLoading ? (
                        <span className="mobile-drawer__empty">กำลังโหลด...</span>
                      ) : products.length === 0 ? (
                        <span className="mobile-drawer__empty">ยังไม่มีผลิตภัณฑ์ที่เปิดเผยแพร่</span>
                      ) : (
                        products.map((prod) => (
                          <a
                            key={prod.id}
                            href={`/products/${prod.slug}`}
                            className="mobile-drawer__sublist-item"
                            onClick={(e) => {
                              e.preventDefault();
                              handleMobileNavigate(`/products/${prod.slug}`);
                            }}
                          >
                            <span className="mobile-drawer__switcher-item-left">
                              <ProductIcon
                                name={prod.navIcon}
                                size={16}
                                color="currentColor"
                                style={{ flexShrink: 0 }}
                              />
                              <span>
                                <strong className="mobile-drawer__switcher-item-name">
                                  {prod.name}
                                </strong>
                                {prod.tagline && (
                                  <span className="mobile-drawer__switcher-item-tag">
                                    {prod.tagline}
                                  </span>
                                )}
                              </span>
                            </span>
                            <span aria-hidden="true">→</span>
                          </a>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <a
                  href="/#news"
                  className="mobile-drawer__nav-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleMobileNavigate('/#news');
                  }}
                >
                  News
                </a>

                <a
                  href="/contact"
                  className={`mobile-drawer__nav-link ${
                    currentPath === '/contact' ? 'mobile-drawer__nav-link--active' : ''
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleContactClick();
                  }}
                >
                  Contact us
                </a>
              </nav>
            )}
          </div>

          {/* Drawer Footer CTA (DG-01 Download / DG-02 Contact us .) */}
          <div className="mobile-drawer__footer">
            {isProductPage ? (
              <>
                <button
                  type="button"
                  className="btn-primary mobile-drawer__cta-btn"
                  onClick={handleDownloadClick}
                >
                  Download
                </button>
                <a
                  href="/"
                  className="mobile-drawer__back-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleMobileNavigate('/');
                  }}
                >
                  ← Back to ONMATCH Corporate
                </a>
              </>
            ) : (
              <button
                type="button"
                className="btn-primary mobile-drawer__cta-btn"
                onClick={handleContactClick}
              >
                Contact us .
              </button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
};
