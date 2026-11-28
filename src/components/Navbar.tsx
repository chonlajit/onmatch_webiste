import React, { useEffect, useMemo, useRef, useState } from 'react';
import { trackContactClick } from '../analytics/gtm';
import { ProductEntity } from '../types/product';
import { resolveProductSections } from '../utils/productAssets';
import { ProductIcon } from './icons/ProductIcons';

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

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setDropdownOpen(false);
    setActiveSectionId('hero');
  }, [currentPath]);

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
    onNavigate('/contact');
  };

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSectionId(id);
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

  return (
    <header ref={headerRef} className="site-header">
      <div className="container site-header__container">
        {/* Brand Logo & Text — Shared across both pages */}
        <a
          href="/"
          className="site-header__brand-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <img
            src="/images/common/site-header__logo-image.png"
            alt="ONMATCH Logo"
            className="site-header__logo-img"
          />
          <span className="site-header__brand-text">ONMATCH</span>
        </a>

        {/* Navigation items — Contextual according to Figma 104:535 vs 223:554 */}
        <nav className="site-header__nav-list">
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

        {/* Action Button — Figma 104:547 (Contact us .) vs 223:561 (Download) */}
        <div className="site-header__actions">
          {isProductPage ? (
            <button
              type="button"
              className="btn-primary site-header__contact-button site-header__download-button"
              onClick={handleDownloadClick}
            >
              Download
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary site-header__contact-button"
              onClick={handleContactClick}
            >
              Contact us .
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
