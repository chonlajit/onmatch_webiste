import React, { useState, useEffect } from 'react';
import { trackPageView, trackEvent } from '../analytics/gtm';
import { productService } from '../services/api';

interface ContactPageProps {
  onNavigate: (path: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = () => {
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

      // Track contact form submission (Zero-PII compliant)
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

  return (
    <div className="contact-page-desktop" data-theme="corporate">
      {/* Contact Section matching Figma 261:2413 / 303:702 */}
      <section className="contact-section">
        <div className="container contact-section__container">
          {/* Left Column: Contact Intro & Details (Figma 346:1185 & 346:1186) */}
          <div className="contact-intro-col">
            <span className="eyebrow contact-content__eyebrow">CONTACT US</span>
            <h1 className="contact-content__title">
              เริ่มต้นการเติบโตและสร้างโอกาสใหม่ไปกับ ONMATCH
            </h1>
            <p className="contact-content__description">
              ติดต่อทีมงาน ONMATCH เพื่อสอบถามข้อมูลเพิ่มเติม ร่วมงาน หรือเป็นพันธมิตรทางธุรกิจ เราพร้อมให้คำปรึกษาและสนับสนุนทุกเป้าหมายของคุณ
            </p>

            <div className="contact-details-block">
              <div className="contact-detail-item">
                <span className="contact-detail-item__label">EMAIL US</span>
                <a href="mailto:contact@onmatch.io" className="contact-detail-item__value">
                  contact@onmatch.io
                </a>
              </div>

              <div className="contact-detail-item">
                <span className="contact-detail-item__label">CALL US</span>
                <span className="contact-detail-item__value">+66 (0) 2 123 4567</span>
              </div>

              <div className="contact-detail-item">
                <span className="contact-detail-item__label">BUSINESS HOURS</span>
                <span className="contact-detail-item__value">จันทร์ - ศุกร์ 09:00 - 18:00 น. (UTC+7)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form (Figma 346:1187, 610x541px) */}
          <div className="contact-form-col">
            <form onSubmit={handleFormSubmit} className="contact-form-card">
              {formFeedback && (
                <div className="contact-form__feedback">
                  {formFeedback}
                </div>
              )}

              {/* Row 1: Full Name & Company */}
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

              {/* Row 2: Email */}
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

              {/* Row 3: Message */}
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

              {/* Row 4: Submit Button (260x65px) */}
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
