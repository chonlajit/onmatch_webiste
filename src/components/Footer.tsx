import React from 'react';
import { trackContactClick } from '../analytics/gtm';
import { ProductEntity } from '../types/product';

interface FooterProps {
  onNavigate: (path: string) => void;
  products: ProductEntity[];
  productsLoading?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  products,
  productsLoading = false,
}) => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <div className="site-footer__brand-title">ONMATCH</div>
            <p className="site-footer__brand-desc">
              ระบบนิเวศดิจิทัลแพลตฟอร์มที่เชื่อมโยงผู้คน โอกาส และอนาคตเข้าไว้ด้วยกันอย่างชาญฉลาด รวดเร็ว และปลอดภัย
            </p>
          </div>

          <div>
            <h4 className="site-footer__heading">Navigation</h4>
            <div className="site-footer__links">
              <a
                href="/"
                className="site-footer__link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
              >
                Home
              </a>
              <a
                href="/#about"
                className="site-footer__link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/#about');
                }}
              >
                About us
              </a>
              <a
                href="/#news"
                className="site-footer__link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/#news');
                }}
              >
                News & Insights
              </a>
            </div>
          </div>

          <div>
            <h4 className="site-footer__heading">Products</h4>
            <div className="site-footer__links">
              {productsLoading ? (
                <span className="site-footer__link">กำลังโหลด...</span>
              ) : products.length === 0 ? (
                <span className="site-footer__link">เร็วๆ นี้</span>
              ) : (
                products.map((prod) => (
                  <a
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    className="site-footer__link"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/products/${prod.slug}`);
                    }}
                  >
                    {prod.name}
                  </a>
                ))
              )}
            </div>
          </div>

          <div>
            <h4 className="site-footer__heading">Contact</h4>
            <div className="site-footer__links">
              <a
                href="/contact"
                className="site-footer__link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
              >
                Contact Form & Inquiries →
              </a>
              <a
                href="mailto:contact@onmatch.io"
                className="site-footer__link"
                onClick={() => trackContactClick('footer', 'footer')}
              >
                Email: contact@onmatch.io
              </a>
              <span className="site-footer__link">Tel: +66 (0) 2 123 4567</span>
              <span className="site-footer__link">Bangkok, Thailand</span>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>&copy; {new Date().getFullYear()} ONMATCH Corporation. All rights reserved.</span>
          <span>Privacy Policy · Terms of Service · Cookie Preferences</span>
        </div>
      </div>
    </footer>
  );
};
