import React from 'react';
import { trackContactClick } from '../analytics/gtm';
import { analyticsService } from '../services/analyticsService';
import { ProductEntity } from '../types/product';
import { CompanyInfo } from '../types/company';
import { DEFAULT_COMPANY_INFO } from '../services/adminCompanyService';

interface FooterProps {
  onNavigate: (path: string) => void;
  products: ProductEntity[];
  productsLoading?: boolean;
  companyInfo?: CompanyInfo;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  products,
  productsLoading = false,
  companyInfo = DEFAULT_COMPANY_INFO,
}) => {
  const brandTitle =
    companyInfo.profile.nameTh || companyInfo.profile.nameEn || 'ONMATCH';
  const brandDesc =
    companyInfo.profile.descriptionTh || companyInfo.profile.descriptionEn;
  const email =
    companyInfo.contact.contactEmail || companyInfo.contact.primaryEmail;
  const phone = companyInfo.contact.primaryPhone;
  const secondaryPhone = companyInfo.contact.secondaryPhone;
  const address =
    companyInfo.contact.addressTh || companyInfo.contact.addressEn;
  const enabledSocials = [...companyInfo.socialLinks]
    .filter((s) => s.enabled && s.url.trim().length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const enabledExternalLinks = [...companyInfo.externalLinks]
    .filter((l) => l.enabled && l.url.trim().length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <div className="site-footer__brand-title">{brandTitle}</div>
            {brandDesc && <p className="site-footer__brand-desc">{brandDesc}</p>}
            {enabledSocials.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginTop: 14,
                }}
              >
                {enabledSocials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      analyticsService.trackExternalLinkClick(social.displayName, social.url)
                    }
                    className="site-footer__link"
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: '1px solid rgba(255,255,255,0.2)',
                      fontSize: 12.5,
                    }}
                  >
                    {social.displayName} ↗
                  </a>
                ))}
              </div>
            )}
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
                News &amp; Insights
              </a>
              {enabledExternalLinks.map((ext) => (
                <a
                  key={ext.id}
                  href={ext.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    analyticsService.trackExternalLinkClick(ext.label, ext.url)
                  }
                  className="site-footer__link"
                >
                  {ext.label} ↗
                </a>
              ))}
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
                Contact Form &amp; Inquiries →
              </a>
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="site-footer__link"
                  onClick={() => trackContactClick('footer', 'footer')}
                >
                  Email: {email}
                </a>
              )}
              {phone && <span className="site-footer__link">Tel: {phone}</span>}
              {secondaryPhone && (
                <span className="site-footer__link">Tel 2: {secondaryPhone}</span>
              )}
              {address && (
                companyInfo.contact.googleMapsUrl ? (
                  <a
                    href={companyInfo.contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-footer__link"
                  >
                    {address} ↗
                  </a>
                ) : (
                  <span className="site-footer__link">{address}</span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>
            &copy; {new Date().getFullYear()}{' '}
            {companyInfo.profile.nameEn || companyInfo.profile.nameTh || 'ONMATCH Corporation'}. All
            rights reserved.
          </span>
          <span>Privacy Policy · Terms of Service · Cookie Preferences</span>
        </div>
      </div>
    </footer>
  );
};
