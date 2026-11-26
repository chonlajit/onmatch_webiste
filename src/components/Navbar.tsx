import React, { useState } from 'react';
import { trackContactClick } from '../analytics/gtm';
import { CarIcon } from './icons/ProductIcons';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const isProductPage = currentPath.startsWith('/products/');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleContactClick = () => {
    trackContactClick(currentPath, 'navbar');
    onNavigate('/contact');
  };

  const handleDownloadClick = () => {
    const el = document.getElementById('download');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="site-header">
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
              {/* ปุ่ม Product: คลิกข้อความ → scroll ไปบน, คลิกลูกศร → dropdown */}
              <div
                className="site-header__nav-item site-header__nav-item--dropdown"
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <span className="site-header__product-btn">
                  <a
                    href="#hero"
                    className="site-header__nav-link"
                    onClick={(e) => {
                      e.preventDefault();
                      setDropdownOpen(false);
                      const el = document.getElementById('hero');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Product
                  </a>
                  <button
                    type="button"
                    className="site-header__dropdown-arrow"
                    aria-label="เลือก Product อื่น"
                    onClick={() => setDropdownOpen((v) => !v)}
                  >
                    ▾
                  </button>
                </span>

                {dropdownOpen && (
                  <div className="site-header__dropdown-menu">
                    <a
                      href="/products/car-match"
                      className="site-header__dropdown-item"
                      onClick={(e) => {
                        e.preventDefault();
                        setDropdownOpen(false);
                        onNavigate('/products/car-match');
                      }}
                    >
                      <CarIcon size={16} color="currentColor" style={{ flexShrink: 0 }} />
                      CAR MATCH
                    </a>
                    {/* เพิ่มสินค้าอื่นที่นี่เมื่อพร้อม */}
                  </div>
                )}
              </div>

              <div className="site-header__nav-item">
                <a
                  href="#features"
                  className="site-header__nav-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleScrollTo('features');
                  }}
                >
                  Features
                </a>
              </div>

              <div className="site-header__nav-item">
                <a
                  href="#guide"
                  className="site-header__nav-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleScrollTo('guide');
                  }}
                >
                  How it works
                </a>
              </div>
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
