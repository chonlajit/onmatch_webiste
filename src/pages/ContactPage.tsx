import React, { useState, useEffect } from 'react';
import { trackPageView, trackEvent } from '../analytics/gtm';
import { analyticsService } from '../services/analyticsService';
import { productService } from '../services/api';
import { CompanyInfo } from '../types/company';
import { DEFAULT_COMPANY_INFO } from '../services/adminCompanyService';

interface ContactPageProps {
  onNavigate: (path: string) => void;
  companyInfo?: CompanyInfo;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  companyInfo = DEFAULT_COMPANY_INFO,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  useEffect(() => {
    trackPageView('contact_page', 'Contact Us — ONMATCH');
    window.scrollTo(0, 0);
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    setIsSubmitting(true);
    setFormFeedback(null);

    try {
      const res = await productService.submitContactInquiry(formData);
      setFormFeedback(res.message);
      setFormData({ name: '', company: '', email: '', message: '' });

      trackEvent({
        event: 'form_submit',
        form_id: 'contact_page_form',
        form_type: 'contact_inquiry',
        product_slug: 'corporate',
        status: 'success',
      });
    } catch {
      setFormFeedback('เกิดข้อผิดพลาดในการส่งข้อความ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayEmail =
    companyInfo.contact.contactEmail || companyInfo.contact.primaryEmail;
  const primaryPhone = companyInfo.contact.primaryPhone;
  const secondaryPhone = companyInfo.contact.secondaryPhone;
  const address =
    companyInfo.contact.addressTh || companyInfo.contact.addressEn;
  const businessHours = companyInfo.contact.businessHours;
  const enabledSocials = [...companyInfo.socialLinks]
    .filter((s) => s.enabled && s.url.trim().length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="contact-page-desktop" data-theme="corporate">
      <section className="contact-section">
        <div className="container contact-section__container">
          <div className="contact-intro-col">
            <span className="eyebrow contact-content__eyebrow">CONTACT US</span>
            <h1 className="contact-content__title">
              เริ่มต้นการเติบโตและสร้างโอกาสใหม่ไปกับ {companyInfo.profile.nameTh || 'ONMATCH'}
            </h1>
            <p className="contact-content__description">
              ติดต่อทีมงาน {companyInfo.profile.nameTh || 'ONMATCH'} เพื่อสอบถามข้อมูลเพิ่มเติม ร่วมงาน หรือเป็นพันธมิตรทางธุรกิจ เราพร้อมให้คำปรึกษาและสนับสนุนทุกเป้าหมายของคุณ
            </p>

            <div className="contact-details-block">
              {displayEmail && (
                <div className="contact-detail-item">
                  <span className="contact-detail-item__label">EMAIL US</span>
                  <a href={`mailto:${displayEmail}`} className="contact-detail-item__value">
                    {displayEmail}
                  </a>
                </div>
              )}

              {primaryPhone && (
                <div className="contact-detail-item">
                  <span className="contact-detail-item__label">CALL US</span>
                  <span className="contact-detail-item__value">
                    {primaryPhone}
                    {secondaryPhone ? ` / ${secondaryPhone}` : ''}
                  </span>
                </div>
              )}

              {businessHours && (
                <div className="contact-detail-item">
                  <span className="contact-detail-item__label">BUSINESS HOURS</span>
                  <span className="contact-detail-item__value">{businessHours}</span>
                </div>
              )}

              {address && (
                <div className="contact-detail-item">
                  <span className="contact-detail-item__label">ADDRESS</span>
                  {companyInfo.contact.googleMapsUrl ? (
                    <a
                      href={companyInfo.contact.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-detail-item__value"
                    >
                      {address} (Google Maps ↗)
                    </a>
                  ) : (
                    <span className="contact-detail-item__value">{address}</span>
                  )}
                </div>
              )}

              {enabledSocials.length > 0 && (
                <div className="contact-detail-item">
                  <span className="contact-detail-item__label">SOCIAL MEDIA</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                    {enabledSocials.map((social) => (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          analyticsService.trackExternalLinkClick(
                            social.displayName,
                            social.url
                          )
                        }
                        className="contact-detail-item__value"
                        style={{ textDecoration: 'underline' }}
                      >
                        {social.displayName} ↗
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="contact-form-col">
            <form onSubmit={handleFormSubmit} className="contact-form-card">
              {formFeedback && (
                <div className="contact-form__feedback">{formFeedback}</div>
              )}

              <div className="contact-form__row-split">
                <div className="contact-form__field">
                  <label className="contact-form__label">ชื่อ-นามสกุล *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="กรอกชื่อ-นามสกุลของคุณ"
                    className="contact-form__input"
                  />
                </div>

                <div className="contact-form__field">
                  <label className="contact-form__label">บริษัท / องค์กร</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="ชื่อบริษัทหรือหน่วยงาน"
                    className="contact-form__input"
                  />
                </div>
              </div>

              <div className="contact-form__field">
                <label className="contact-form__label">อีเมลติดต่อ *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                  className="contact-form__input"
                />
              </div>

              <div className="contact-form__field">
                <label className="contact-form__label">ข้อความ / รายละเอียด *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="พิมพ์ข้อความหรือคำถามที่คุณต้องการสอบถาม..."
                  className="contact-form__textarea"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="contact-form__submit-btn"
              >
                {isSubmitting ? 'กำลังส่งข้อมูล...' : 'ส่งข้อความ (Send message)'}
              </button>

              <p className="contact-form__disclaimer">
                ข้อมูลของคุณจะได้รับการปกป้องตามนโยบายความเป็นส่วนตัว (PDPA) ของ ONMATCH
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
