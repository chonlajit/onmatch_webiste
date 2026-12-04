import React, { useEffect, useState } from 'react';
import {
  adminCompanyService,
  COMPANY_INFO_CHANGED_EVENT,
} from '../../services/adminCompanyService';
import {
  CompanyExternalLink,
  CompanyInfo,
  SocialLinkItem,
  SocialPlatform,
} from '../../types/company';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { MediaUploadButton } from '../components/MediaUploadButton';

interface AdminCompanyPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const SOCIAL_PLATFORM_OPTIONS: ReadonlyArray<{
  value: SocialPlatform;
  label: string;
  icon: string;
}> = [
  { value: 'facebook', label: 'Facebook', icon: 'FB' },
  { value: 'instagram', label: 'Instagram', icon: 'IG' },
  { value: 'tiktok', label: 'TikTok', icon: 'TT' },
  { value: 'youtube', label: 'YouTube', icon: 'YT' },
  { value: 'line', label: 'LINE', icon: 'LINE' },
  { value: 'linkedin', label: 'LinkedIn', icon: 'IN' },
  { value: 'x', label: 'X (Twitter)', icon: 'X' },
  { value: 'other', label: 'Other / Custom', icon: 'WEB' },
];

type PendingDialog =
  | { type: 'delete-social'; index: number; label: string }
  | { type: 'delete-external'; index: number; label: string }
  | { type: 'reset' };

function reorderItems<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (toIndex < 0 || toIndex >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export const AdminCompanyPage: React.FC<AdminCompanyPageProps> = ({
  currentPath,
  onNavigate,
}) => {
  const [form, setForm] = useState<CompanyInfo>(() =>
    adminCompanyService.getCompanyInfo()
  );
  const [isDirty, setIsDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [pendingDialog, setPendingDialog] = useState<PendingDialog | null>(null);

  useEffect(() => {
    const handleExternalSync = () => {
      if (!isDirty) {
        setForm(adminCompanyService.getCompanyInfo());
      }
    };
    window.addEventListener(COMPANY_INFO_CHANGED_EVENT, handleExternalSync);
    window.addEventListener('storage', handleExternalSync);
    return () => {
      window.removeEventListener(COMPANY_INFO_CHANGED_EVENT, handleExternalSync);
      window.removeEventListener('storage', handleExternalSync);
    };
  }, [isDirty]);

  const clearError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateForm = (updater: (prev: CompanyInfo) => CompanyInfo) => {
    setForm((prev) => updater(prev));
    setIsDirty(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await adminCompanyService.saveCompanyInfo(form);
    if (!result.ok) {
      setFieldErrors(result.fieldErrors || {});
      setFeedback({ type: 'error', message: result.error });
      return;
    }

    setFieldErrors({});
    setForm(result.data);
    setIsDirty(false);
    setFeedback({
      type: 'success',
      message:
        'บันทึกข้อมูลบริษัทเรียบร้อยแล้ว — Public Footer และหน้า Contact อัปเดตข้อมูลล่าสุดทันที',
    });
  };

  const handleConfirmDialog = async () => {
    if (!pendingDialog) return;

    if (pendingDialog.type === 'delete-social') {
      updateForm((prev) => ({
        ...prev,
        socialLinks: prev.socialLinks
          .filter((_, idx) => idx !== pendingDialog.index)
          .map((item, idx) => ({ ...item, displayOrder: idx + 1 })),
      }));
      setPendingDialog(null);
      return;
    }

    if (pendingDialog.type === 'delete-external') {
      updateForm((prev) => ({
        ...prev,
        externalLinks: prev.externalLinks
          .filter((_, idx) => idx !== pendingDialog.index)
          .map((item, idx) => ({ ...item, displayOrder: idx + 1 })),
      }));
      setPendingDialog(null);
      return;
    }

    if (pendingDialog.type === 'reset') {
      const defaults = await adminCompanyService.resetToDefaults();
      setForm(defaults);
      setFieldErrors({});
      setIsDirty(false);
      setFeedback({
        type: 'success',
        message: 'รีเซ็ตข้อมูลบริษัทกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว',
      });
      setPendingDialog(null);
    }
  };

  const addSocialLink = () => {
    const newItem: SocialLinkItem = {
      id: `social-${Date.now().toString(36)}`,
      platform: 'facebook',
      displayName: 'Facebook',
      url: '',
      icon: 'FB',
      displayOrder: form.socialLinks.length + 1,
      enabled: true,
    };
    updateForm((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, newItem],
    }));
  };

  const addExternalLink = () => {
    const newItem: CompanyExternalLink = {
      id: `ext-${Date.now().toString(36)}`,
      label: '',
      url: '',
      displayOrder: form.externalLinks.length + 1,
      enabled: true,
    };
    updateForm((prev) => ({
      ...prev,
      externalLinks: [...prev.externalLinks, newItem],
    }));
  };

  return (
    <AdminLayout
      currentPath={currentPath}
      title="ข้อมูลบริษัท (Company Information)"
      subtitle="ศูนย์กลางข้อมูลบริษัท (Single Source of Truth) เชื่อมต่อกับ Footer, หน้า Contact และ Landing Page"
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => setPendingDialog({ type: 'reset' })}
          >
            รีเซ็ตค่าเริ่มต้น
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/contact')}
          >
            ดูหน้า Contact ↗
          </button>
          <button
            type="submit"
            form="admin-company-form"
            className="admin-btn admin-btn--primary"
          >
            บันทึกข้อมูลบริษัท
          </button>
        </>
      }
    >
      {feedback && (
        <div
          className={`admin-alert ${
            feedback.type === 'error' ? 'admin-alert--error' : 'admin-alert--success'
          }`}
          role="status"
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={() => setFeedback(null)}
            aria-label="ปิดการแจ้งเตือน"
          >
            ×
          </button>
        </div>
      )}

      <form
        id="admin-company-form"
        onSubmit={handleSave}
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 980 }}
      >
        {/* 5.1 Company Profile */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">1. ข้อมูลโปรไฟล์บริษัท (Company Profile)</h2>
            {isDirty && (
              <span className="admin-badge admin-badge--draft">ยังไม่บันทึก</span>
            )}
          </div>
          <div style={{ padding: 20 }} className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-name-th">
                ชื่อบริษัท (ภาษาไทย)
              </label>
              <input
                id="co-name-th"
                type="text"
                className={`admin-input ${
                  fieldErrors['profile.nameTh'] ? 'admin-input--error' : ''
                }`}
                value={form.profile.nameTh}
                onChange={(e) => {
                  clearError('profile.nameTh');
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, nameTh: e.target.value },
                  }));
                }}
              />
              {fieldErrors['profile.nameTh'] && (
                <span className="admin-field__error">{fieldErrors['profile.nameTh']}</span>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-name-en">
                Company Name (English)
              </label>
              <input
                id="co-name-en"
                type="text"
                className="admin-input"
                value={form.profile.nameEn}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, nameEn: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="co-tagline">
                Company Tagline
              </label>
              <input
                id="co-tagline"
                type="text"
                className="admin-input"
                value={form.profile.tagline}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, tagline: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="co-desc-th">
                คำอธิบายบริษัท (ภาษาไทย — แสดงใน Footer)
              </label>
              <textarea
                id="co-desc-th"
                className="admin-textarea"
                value={form.profile.descriptionTh}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, descriptionTh: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="co-desc-en">
                Company Description (English)
              </label>
              <textarea
                id="co-desc-en"
                className="admin-textarea"
                value={form.profile.descriptionEn}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, descriptionEn: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="co-about">
                About Company (เกี่ยวกับบริษัท)
              </label>
              <textarea
                id="co-about"
                className="admin-textarea"
                value={form.profile.aboutCompany}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, aboutCompany: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-logo">
                Company Logo Path / URL
              </label>
              <input
                id="co-logo"
                type="text"
                className="admin-input"
                placeholder="/images/logo.png"
                value={form.profile.logoUrl}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, logoUrl: e.target.value },
                  }))
                }
              />
              <MediaUploadButton
                kind="image"
                onUploaded={(url) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, logoUrl: url },
                  }))
                }
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-cover">
                Company Cover Image Path / URL
              </label>
              <input
                id="co-cover"
                type="text"
                className="admin-input"
                placeholder="/images/landingpage/hero__background-image.png"
                value={form.profile.coverImageUrl}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, coverImageUrl: e.target.value },
                  }))
                }
              />
              <MediaUploadButton
                kind="image"
                onUploaded={(url) =>
                  updateForm((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, coverImageUrl: url },
                  }))
                }
              />
            </div>
          </div>
        </section>

        {/* 5.2 Contact Information */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">2. ข้อมูลติดต่อ (Contact Information)</h2>
          </div>
          <div style={{ padding: 20 }} className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-phone-1">
                Primary Phone (เบอร์โทรหลัก)
              </label>
              <input
                id="co-phone-1"
                type="text"
                className="admin-input"
                value={form.contact.primaryPhone}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, primaryPhone: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-phone-2">
                Secondary Phone (เบอร์โทรสำรอง)
              </label>
              <input
                id="co-phone-2"
                type="text"
                className="admin-input"
                value={form.contact.secondaryPhone}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, secondaryPhone: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-email-1">
                Primary Email
              </label>
              <input
                id="co-email-1"
                type="email"
                className={`admin-input ${
                  fieldErrors['contact.primaryEmail'] ? 'admin-input--error' : ''
                }`}
                value={form.contact.primaryEmail}
                onChange={(e) => {
                  clearError('contact.primaryEmail');
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, primaryEmail: e.target.value },
                  }));
                }}
              />
              {fieldErrors['contact.primaryEmail'] && (
                <span className="admin-field__error">
                  {fieldErrors['contact.primaryEmail']}
                </span>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-email-2">
                Contact Email (อีเมลรับเรื่องติดต่อ)
              </label>
              <input
                id="co-email-2"
                type="email"
                className={`admin-input ${
                  fieldErrors['contact.contactEmail'] ? 'admin-input--error' : ''
                }`}
                value={form.contact.contactEmail}
                onChange={(e) => {
                  clearError('contact.contactEmail');
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, contactEmail: e.target.value },
                  }));
                }}
              />
              {fieldErrors['contact.contactEmail'] && (
                <span className="admin-field__error">
                  {fieldErrors['contact.contactEmail']}
                </span>
              )}
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="co-addr-th">
                ที่อยู่ (ภาษาไทย)
              </label>
              <textarea
                id="co-addr-th"
                className="admin-textarea"
                value={form.contact.addressTh}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, addressTh: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="co-addr-en">
                Address (English)
              </label>
              <textarea
                id="co-addr-en"
                className="admin-textarea"
                value={form.contact.addressEn}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, addressEn: e.target.value },
                  }))
                }
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-maps">
                Google Maps URL
              </label>
              <input
                id="co-maps"
                type="url"
                className={`admin-input ${
                  fieldErrors['contact.googleMapsUrl'] ? 'admin-input--error' : ''
                }`}
                placeholder="https://maps.google.com/..."
                value={form.contact.googleMapsUrl}
                onChange={(e) => {
                  clearError('contact.googleMapsUrl');
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, googleMapsUrl: e.target.value },
                  }));
                }}
              />
              {fieldErrors['contact.googleMapsUrl'] && (
                <span className="admin-field__error">
                  {fieldErrors['contact.googleMapsUrl']}
                </span>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="co-hours">
                เวลาทำการ (Business Hours)
              </label>
              <input
                id="co-hours"
                type="text"
                className="admin-input"
                value={form.contact.businessHours}
                onChange={(e) =>
                  updateForm((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, businessHours: e.target.value },
                  }))
                }
              />
            </div>
          </div>
        </section>

        {/* 5.3 Social Media Management */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">
              3. ช่องทางโซเชียลมีเดีย (Social Media — {form.socialLinks.length} รายการ)
            </h2>
            <button
              type="button"
              className="admin-btn admin-btn--dark admin-btn--sm"
              onClick={addSocialLink}
            >
              ＋ เพิ่ม Social Media
            </button>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {form.socialLinks.length === 0 ? (
              <div className="admin-empty" style={{ padding: '24px 12px' }}>
                <p>ยังไม่มีรายการ Social Media — กด "＋ เพิ่ม Social Media" เพื่อเพิ่ม Facebook, Instagram, LINE, YouTube ฯลฯ</p>
              </div>
            ) : (
              form.socialLinks.map((item, idx) => (
                <div key={item.id} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">
                      #{idx + 1} · {item.displayName || item.platform}
                    </span>
                    <div className="admin-row-actions">
                      <label className="admin-checkbox-row" style={{ marginRight: 6 }}>
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            updateForm((prev) => {
                              const next = [...prev.socialLinks];
                              next[idx] = { ...next[idx], enabled: checked };
                              return { ...prev, socialLinks: next };
                            });
                          }}
                        />
                        <span>แสดงผล</span>
                      </label>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        disabled={idx === 0}
                        onClick={() =>
                          updateForm((prev) => ({
                            ...prev,
                            socialLinks: reorderItems(prev.socialLinks, idx, idx - 1).map(
                              (s, i) => ({ ...s, displayOrder: i + 1 })
                            ),
                          }))
                        }
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        disabled={idx === form.socialLinks.length - 1}
                        onClick={() =>
                          updateForm((prev) => ({
                            ...prev,
                            socialLinks: reorderItems(prev.socialLinks, idx, idx + 1).map(
                              (s, i) => ({ ...s, displayOrder: i + 1 })
                            ),
                          }))
                        }
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger admin-btn--sm"
                        onClick={() =>
                          setPendingDialog({
                            type: 'delete-social',
                            index: idx,
                            label: item.displayName || item.platform,
                          })
                        }
                      >
                        ลบ
                      </button>
                    </div>
                  </div>

                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">Platform</label>
                      <select
                        className="admin-select"
                        value={item.platform}
                        onChange={(e) => {
                          const nextPlatform = e.target.value as SocialPlatform;
                          const matched = SOCIAL_PLATFORM_OPTIONS.find(
                            (p) => p.value === nextPlatform
                          );
                          updateForm((prev) => {
                            const next = [...prev.socialLinks];
                            next[idx] = {
                              ...next[idx],
                              platform: nextPlatform,
                              icon: matched?.icon || 'WEB',
                              displayName: next[idx].displayName || matched?.label || '',
                            };
                            return { ...prev, socialLinks: next };
                          });
                        }}
                      >
                        {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="admin-field">
                      <label className="admin-field__label">
                        Display Name<span className="admin-field__required">*</span>
                      </label>
                      <input
                        type="text"
                        className={`admin-input ${
                          fieldErrors[`socialLinks.${idx}.displayName`]
                            ? 'admin-input--error'
                            : ''
                        }`}
                        placeholder="เช่น Facebook ONMATCH"
                        value={item.displayName}
                        onChange={(e) => {
                          clearError(`socialLinks.${idx}.displayName`);
                          const val = e.target.value;
                          updateForm((prev) => {
                            const next = [...prev.socialLinks];
                            next[idx] = { ...next[idx], displayName: val };
                            return { ...prev, socialLinks: next };
                          });
                        }}
                      />
                      {fieldErrors[`socialLinks.${idx}.displayName`] && (
                        <span className="admin-field__error">
                          {fieldErrors[`socialLinks.${idx}.displayName`]}
                        </span>
                      )}
                    </div>

                    <div className="admin-field admin-form-grid--full">
                      <label className="admin-field__label">
                        URL<span className="admin-field__required">*</span>
                      </label>
                      <input
                        type="url"
                        className={`admin-input ${
                          fieldErrors[`socialLinks.${idx}.url`] ? 'admin-input--error' : ''
                        }`}
                        placeholder="https://www.facebook.com/..."
                        value={item.url}
                        onChange={(e) => {
                          clearError(`socialLinks.${idx}.url`);
                          const val = e.target.value;
                          updateForm((prev) => {
                            const next = [...prev.socialLinks];
                            next[idx] = { ...next[idx], url: val };
                            return { ...prev, socialLinks: next };
                          });
                        }}
                      />
                      {fieldErrors[`socialLinks.${idx}.url`] && (
                        <span className="admin-field__error">
                          {fieldErrors[`socialLinks.${idx}.url`]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 5.4 External Links */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">
              4. ลิงก์ภายนอกของบริษัท (External Links — {form.externalLinks.length} รายการ)
            </h2>
            <button
              type="button"
              className="admin-btn admin-btn--dark admin-btn--sm"
              onClick={addExternalLink}
            >
              ＋ เพิ่ม External Link
            </button>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {form.externalLinks.length === 0 ? (
              <div className="admin-empty" style={{ padding: '24px 12px' }}>
                <p>ยังไม่มีลิงก์ภายนอกเพิ่มเติม — สามารถเพิ่ม Official Website, Partner Website หรือลิงก์ดาวน์โหลดได้</p>
              </div>
            ) : (
              form.externalLinks.map((link, idx) => (
                <div key={link.id} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">
                      Link #{idx + 1} {link.label ? `· ${link.label}` : ''}
                    </span>
                    <div className="admin-row-actions">
                      <label className="admin-checkbox-row" style={{ marginRight: 6 }}>
                        <input
                          type="checkbox"
                          checked={link.enabled}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            updateForm((prev) => {
                              const next = [...prev.externalLinks];
                              next[idx] = { ...next[idx], enabled: checked };
                              return { ...prev, externalLinks: next };
                            });
                          }}
                        />
                        <span>แสดงผล</span>
                      </label>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        disabled={idx === 0}
                        onClick={() =>
                          updateForm((prev) => ({
                            ...prev,
                            externalLinks: reorderItems(prev.externalLinks, idx, idx - 1).map(
                              (l, i) => ({ ...l, displayOrder: i + 1 })
                            ),
                          }))
                        }
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        disabled={idx === form.externalLinks.length - 1}
                        onClick={() =>
                          updateForm((prev) => ({
                            ...prev,
                            externalLinks: reorderItems(prev.externalLinks, idx, idx + 1).map(
                              (l, i) => ({ ...l, displayOrder: i + 1 })
                            ),
                          }))
                        }
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger admin-btn--sm"
                        onClick={() =>
                          setPendingDialog({
                            type: 'delete-external',
                            index: idx,
                            label: link.label || link.url || `Link #${idx + 1}`,
                          })
                        }
                      >
                        ลบ
                      </button>
                    </div>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">
                        Label<span className="admin-field__required">*</span>
                      </label>
                      <input
                        type="text"
                        className={`admin-input ${
                          fieldErrors[`externalLinks.${idx}.label`]
                            ? 'admin-input--error'
                            : ''
                        }`}
                        placeholder="เช่น Official Partner Portal"
                        value={link.label}
                        onChange={(e) => {
                          clearError(`externalLinks.${idx}.label`);
                          const val = e.target.value;
                          updateForm((prev) => {
                            const next = [...prev.externalLinks];
                            next[idx] = { ...next[idx], label: val };
                            return { ...prev, externalLinks: next };
                          });
                        }}
                      />
                      {fieldErrors[`externalLinks.${idx}.label`] && (
                        <span className="admin-field__error">
                          {fieldErrors[`externalLinks.${idx}.label`]}
                        </span>
                      )}
                    </div>
                    <div className="admin-field">
                      <label className="admin-field__label">
                        URL<span className="admin-field__required">*</span>
                      </label>
                      <input
                        type="url"
                        className={`admin-input ${
                          fieldErrors[`externalLinks.${idx}.url`] ? 'admin-input--error' : ''
                        }`}
                        placeholder="https://..."
                        value={link.url}
                        onChange={(e) => {
                          clearError(`externalLinks.${idx}.url`);
                          const val = e.target.value;
                          updateForm((prev) => {
                            const next = [...prev.externalLinks];
                            next[idx] = { ...next[idx], url: val };
                            return { ...prev, externalLinks: next };
                          });
                        }}
                      />
                      {fieldErrors[`externalLinks.${idx}.url`] && (
                        <span className="admin-field__error">
                          {fieldErrors[`externalLinks.${idx}.url`]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="submit"
            className="admin-btn admin-btn--primary"
          >
            บันทึกข้อมูลบริษัททั้งหมด
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={Boolean(pendingDialog)}
        title={
          pendingDialog?.type === 'reset'
            ? 'รีเซ็ตข้อมูลบริษัทเป็นค่าเริ่มต้น?'
            : `ยืนยันการลบ "${pendingDialog?.label || ''}"?`
        }
        message={
          pendingDialog?.type === 'reset'
            ? 'ข้อมูลบริษัท, Social Media และ External Links ที่แก้ไขไว้จะกลับสู่ค่าเริ่มต้นของเว็บไซต์'
            : 'รายการนี้จะถูกลบออกจากฟอร์ม (กด "บันทึกข้อมูลบริษัท" เพื่อยืนยันลงระบบ)'
        }
        confirmLabel={pendingDialog?.type === 'reset' ? 'รีเซ็ตข้อมูล' : 'ยืนยันการลบ'}
        variant="danger"
        onConfirm={handleConfirmDialog}
        onCancel={() => setPendingDialog(null)}
      />
    </AdminLayout>
  );
};
