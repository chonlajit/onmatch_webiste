import React, { useEffect, useMemo, useState } from 'react';
import {
  adminNewsService,
  createEmptyNewsDraft,
  slugifyNewsTitle,
  validateNewsEntity,
} from '../../services/adminNewsService';
import {
  NewsEntity,
  NewsExternalLink,
  NewsExternalLinkType,
  NewsImageItem,
  NewsStatus,
} from '../../types/news';
import { adminLandingService } from '../../services/adminLandingService';
import { adminProductService } from '../../services/adminProductService';
import { CorporateLandingPage } from '../../pages/CorporateLandingPage';
import { NewsDetailPage } from '../../pages/NewsDetailPage';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LivePreviewFrame, PreviewViewport } from '../components/LivePreviewFrame';
import { MediaUploadButton } from '../components/MediaUploadButton';

interface AdminNewsEditorPageProps {
  mode: 'create' | 'edit';
  newsId?: string;
  currentPath: string;
  onNavigate: (path: string) => void;
}

const LINK_TYPE_OPTIONS: ReadonlyArray<{
  value: NewsExternalLinkType;
  label: string;
  defaultLabel: string;
}> = [
  {
    value: 'facebook_post',
    label: 'Facebook Page Post',
    defaultLabel: 'อ่านข่าวเพิ่มเติมบน Facebook',
  },
  {
    value: 'facebook_page',
    label: 'Facebook Page',
    defaultLabel: 'ติดตาม Facebook Page ของ ONMATCH',
  },
  {
    value: 'youtube',
    label: 'YouTube',
    defaultLabel: 'ดูวิดีโอเพิ่มเติมบน YouTube',
  },
  {
    value: 'external_website',
    label: 'External Website',
    defaultLabel: 'เยี่ยมชมเว็บไซต์ที่เกี่ยวข้อง',
  },
  {
    value: 'related_article',
    label: 'Related Article',
    defaultLabel: 'อ่านรายละเอียดเพิ่มเติม',
  },
  {
    value: 'custom',
    label: 'Custom Link',
    defaultLabel: 'เปิดลิงก์เพิ่มเติม',
  },
];

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export const AdminNewsEditorPage: React.FC<AdminNewsEditorPageProps> = ({
  mode,
  newsId,
  currentPath,
  onNavigate,
}) => {
  const [draft, setDraft] = useState<NewsEntity | null>(() => {
    if (mode === 'create') {
      return createEmptyNewsDraft(adminNewsService.getAllNews());
    }
    if (newsId) {
      return adminNewsService.getNewsById(newsId);
    }
    return null;
  });

  const [initialStatus, setInitialStatus] = useState<NewsStatus>(() => {
    if (mode === 'edit' && newsId) {
      return adminNewsService.getNewsById(newsId)?.status ?? 'draft';
    }
    return 'draft';
  });

  const [tagsText, setTagsText] = useState<string>(() =>
    draft ? draft.tags.join(', ') : ''
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'split' | 'form' | 'preview'>('split');
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const [previewTab, setPreviewTab] = useState<'landing' | 'detail'>('landing');

  useEffect(() => {
    setFieldErrors({});
    setFeedback(null);
    if (mode === 'create') {
      const fresh = createEmptyNewsDraft(adminNewsService.getAllNews());
      setDraft(fresh);
      setTagsText('');
      setInitialStatus('draft');
    } else if (newsId) {
      const existing = adminNewsService.getNewsById(newsId);
      setDraft(existing);
      setTagsText(existing ? existing.tags.join(', ') : '');
      setInitialStatus(existing?.status ?? 'draft');
    }
  }, [mode, newsId]);

  const slugDuplicateWarning = useMemo(() => {
    if (!draft || !draft.slug.trim()) return null;
    const taken = adminNewsService.isSlugTaken(
      draft.slug,
      mode === 'edit' ? draft.id : undefined
    );
    return taken ? `Slug "${draft.slug.trim().toLowerCase()}" ถูกใช้งานแล้ว` : null;
  }, [draft, mode]);

  const updateDraft = (updater: (prev: NewsEntity) => NewsEntity) => {
    setDraft((prev) => (prev ? updater(prev) : prev));
  };

  const clearError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const buildPayload = (source: NewsEntity): NewsEntity => ({
    ...source,
    slug: source.slug.trim().toLowerCase(),
    tags: tagsText
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0),
  });

  const performSave = async () => {
    if (!draft) return;
    const payload = buildPayload(draft);
    const res =
      mode === 'create'
        ? await adminNewsService.createNews(payload)
        : await adminNewsService.updateNews(payload.id, payload);

    if (!res.ok) {
      setFieldErrors(res.fieldErrors || {});
      setFeedback({ type: 'error', message: res.error });
      return;
    }

    setFieldErrors({});
    setDraft(res.data);
    setTagsText(res.data.tags.join(', '));
    setInitialStatus(res.data.status);
    setFeedback({
      type: 'success',
      message:
        mode === 'create'
          ? `สร้างข่าว "${res.data.titleTh || res.data.titleEn}" เรียบร้อยแล้ว`
          : `บันทึกการแก้ไขข่าว "${res.data.titleTh || res.data.titleEn}" เรียบร้อยแล้ว`,
    });

    if (mode === 'create') {
      onNavigate(`/admin/news/${encodeURIComponent(res.data.id)}`);
    }
  };

  const handleRequestSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    const payload = buildPayload(draft);
    const validation = validateNewsEntity(
      payload,
      adminNewsService.getAllNews(),
      mode === 'edit' ? payload.id : undefined
    );

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setFeedback({
        type: 'error',
        message: 'กรุณาตรวจสอบข้อมูลที่ยังไม่ครบถ้วนหรือไม่ถูกต้องก่อนบันทึก',
      });
      return;
    }

    const statusChangedToSensitive =
      (mode === 'create' &&
        (payload.status === 'published' || payload.status === 'archived')) ||
      (mode === 'edit' &&
        payload.status !== initialStatus &&
        (payload.status === 'published' || payload.status === 'archived'));

    if (statusChangedToSensitive) {
      setConfirmSaveOpen(true);
      return;
    }

    performSave();
  };

  if (!draft) {
    return (
      <AdminLayout
        currentPath={currentPath}
        title="ไม่พบข่าวที่ต้องการแก้ไข"
        onNavigate={onNavigate}
        actions={
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/admin/news')}
          >
            ← กลับไปหน้ารายการข่าว
          </button>
        }
      >
        <div className="admin-card">
          <div className="admin-empty">
            <p>ไม่พบข่าวรหัส "{newsId}" ในระบบ</p>
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={() => onNavigate('/admin/news')}
            >
              กลับไปหน้ารายการข่าว
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      currentPath={currentPath}
      title={
        mode === 'create'
          ? 'สร้างข่าวใหม่ (Create News)'
          : `แก้ไขข่าว: ${draft.titleTh || draft.titleEn}`
      }
      subtitle={`URL สาธารณะ: /news/${draft.slug || 'your-news-slug'} · สถานะ: ${draft.status}`}
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/admin/news')}
          >
            ← รายการข่าว
          </button>
          {mode === 'edit' && initialStatus === 'published' && (
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => onNavigate(`/news/${encodeURIComponent(draft.slug)}`)}
            >
              ดูหน้าข่าวสาธารณะ ↗
            </button>
          )}
          <button
            type="submit"
            form="admin-news-editor-form"
            className="admin-btn admin-btn--primary"
          >
            {mode === 'create' ? 'สร้างข่าว' : 'บันทึกการแก้ไข'}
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

      <div
        style={
          layoutMode === 'split'
            ? {
                display: 'grid',
                gridTemplateColumns: 'minmax(400px, 1fr) minmax(420px, 1.05fr)',
                gap: 20,
                alignItems: 'start',
              }
            : { display: 'block' }
        }
      >
      <form
        id="admin-news-editor-form"
        className="admin-editor-form-pane"
        onSubmit={handleRequestSave}
        noValidate
        style={{
          display: layoutMode === 'preview' ? 'none' : 'flex',
          flexDirection: 'column',
          gap: 20,
          minWidth: 0,
        }}
      >
        {/* 1. Basic Information */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">1. ข้อมูลพื้นฐาน (Basic Information)</h2>
            <span className={`admin-badge admin-badge--${draft.status}`}>{draft.status}</span>
          </div>
          <div style={{ padding: 20 }} className="admin-form-grid">
            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="news-title-th">
                หัวข้อข่าว (ภาษาไทย)<span className="admin-field__required">*</span>
              </label>
              <input
                id="news-title-th"
                type="text"
                className={`admin-input ${fieldErrors.titleTh ? 'admin-input--error' : ''}`}
                value={draft.titleTh}
                onChange={(e) => {
                  clearError('titleTh');
                  updateDraft((prev) => ({ ...prev, titleTh: e.target.value }));
                }}
              />
              {fieldErrors.titleTh && (
                <span className="admin-field__error">{fieldErrors.titleTh}</span>
              )}
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="news-title-en">
                Title (English)
              </label>
              <input
                id="news-title-en"
                type="text"
                className="admin-input"
                value={draft.titleEn}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, titleEn: e.target.value }))
                }
              />
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="news-slug">
                URL Slug<span className="admin-field__required">*</span>
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="news-slug"
                  type="text"
                  className={`admin-input ${
                    fieldErrors.slug || slugDuplicateWarning ? 'admin-input--error' : ''
                  }`}
                  placeholder="เช่น onmatch-launch-2026"
                  value={draft.slug}
                  onChange={(e) => {
                    clearError('slug');
                    updateDraft((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
                  }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={() => {
                    clearError('slug');
                    updateDraft((prev) => ({
                      ...prev,
                      slug: slugifyNewsTitle(prev.titleEn || prev.titleTh),
                    }));
                  }}
                >
                  สร้าง Slug
                </button>
              </div>
              {(fieldErrors.slug || slugDuplicateWarning) && (
                <span className="admin-field__error">
                  {fieldErrors.slug || slugDuplicateWarning}
                </span>
              )}
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="news-short-desc">
                คำอธิบายสั้น (Short Description)<span className="admin-field__required">*</span>
              </label>
              <textarea
                id="news-short-desc"
                className={`admin-textarea ${
                  fieldErrors.shortDescription ? 'admin-textarea--error' : ''
                }`}
                value={draft.shortDescription}
                onChange={(e) => {
                  clearError('shortDescription');
                  updateDraft((prev) => ({ ...prev, shortDescription: e.target.value }));
                }}
              />
              {fieldErrors.shortDescription && (
                <span className="admin-field__error">{fieldErrors.shortDescription}</span>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="news-category">
                หมวดหมู่ (Category)
              </label>
              <input
                id="news-category"
                type="text"
                className="admin-input"
                placeholder="เช่น Company Update, Product Milestone"
                value={draft.category}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, category: e.target.value }))
                }
              />
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="news-tags">
                Tags (คั่นด้วยเครื่องหมายจุลภาค ,)
              </label>
              <input
                id="news-tags"
                type="text"
                className="admin-input"
                placeholder="ONMATCH, CAR MATCH, Announcement"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* 2. Content & Media */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">2. เนื้อหา รูปภาพ และวิดีโอ (Content &amp; Media)</h2>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="admin-field">
              <label className="admin-field__label" htmlFor="news-content-th">
                เนื้อหาข่าว (ภาษาไทย)<span className="admin-field__required">*</span>
              </label>
              <textarea
                id="news-content-th"
                rows={6}
                className={`admin-textarea ${
                  fieldErrors.contentTh ? 'admin-textarea--error' : ''
                }`}
                value={draft.contentTh}
                onChange={(e) => {
                  clearError('contentTh');
                  updateDraft((prev) => ({ ...prev, contentTh: e.target.value }));
                }}
              />
              {fieldErrors.contentTh && (
                <span className="admin-field__error">{fieldErrors.contentTh}</span>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="news-content-en">
                Article Content (English)
              </label>
              <textarea
                id="news-content-en"
                rows={4}
                className="admin-textarea"
                value={draft.contentEn}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, contentEn: e.target.value }))
                }
              />
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label className="admin-field__label" htmlFor="news-cover">
                  Cover Image Path / URL
                </label>
                <input
                  id="news-cover"
                  type="text"
                  className="admin-input"
                  value={draft.coverImage}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, coverImage: e.target.value }))
                  }
                />
                <MediaUploadButton
                  kind="image"
                  onUploaded={(url) => updateDraft((prev) => ({ ...prev, coverImage: url }))}
                />
              </div>

              <div className="admin-field">
                <label className="admin-field__label" htmlFor="news-video">
                  Video URL (MP4 / YouTube URL)
                </label>
                <input
                  id="news-video"
                  type="text"
                  className={`admin-input ${fieldErrors.videoUrl ? 'admin-input--error' : ''}`}
                  placeholder="https://www.youtube.com/watch?v=... หรือ /videos/..."
                  value={draft.videoUrl}
                  onChange={(e) => {
                    clearError('videoUrl');
                    updateDraft((prev) => ({ ...prev, videoUrl: e.target.value }));
                  }}
                />
                {fieldErrors.videoUrl && (
                  <span className="admin-field__error">{fieldErrors.videoUrl}</span>
                )}
                <MediaUploadButton
                  kind="video"
                  onUploaded={(url) => {
                    clearError('videoUrl');
                    updateDraft((prev) => ({ ...prev, videoUrl: url }));
                  }}
                />
              </div>
            </div>

            {/* Additional Images */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
              <strong style={{ fontSize: 14 }}>
                รูปภาพเพิ่มเติม (Additional Images — {draft.additionalImages.length} รูป)
              </strong>
              <button
                type="button"
                className="admin-btn admin-btn--dark admin-btn--sm"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    additionalImages: [
                      ...prev.additionalImages,
                      {
                        id: `nimg-${Date.now().toString(36)}`,
                        url: '',
                        caption: '',
                        displayOrder: prev.additionalImages.length + 1,
                      },
                    ],
                  }))
                }
              >
                ＋ เพิ่มรูปภาพ
              </button>
            </div>

            {draft.additionalImages.map((img, idx) => (
              <div key={img.id} className="admin-repeater-item">
                <div className="admin-repeater-item__head">
                  <span className="admin-repeater-item__title">รูปที่ #{idx + 1}</span>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      disabled={idx === 0}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          additionalImages: moveItem(prev.additionalImages, idx, idx - 1).map(
                            (im, i) => ({ ...im, displayOrder: i + 1 })
                          ),
                        }))
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      disabled={idx === draft.additionalImages.length - 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          additionalImages: moveItem(prev.additionalImages, idx, idx + 1).map(
                            (im, i) => ({ ...im, displayOrder: i + 1 })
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
                        updateDraft((prev) => ({
                          ...prev,
                          additionalImages: prev.additionalImages.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      ลบ
                    </button>
                  </div>
                </div>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-field__label">Image Path / URL</label>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="/images/..."
                      value={img.url}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => {
                          const next: NewsImageItem[] = [...prev.additionalImages];
                          next[idx] = { ...next[idx], url: val };
                          return { ...prev, additionalImages: next };
                        });
                      }}
                    />
                    <MediaUploadButton
                      kind="image"
                      onUploaded={(url) => {
                        updateDraft((prev) => {
                          const next: NewsImageItem[] = [...prev.additionalImages];
                          next[idx] = { ...next[idx], url };
                          return { ...prev, additionalImages: next };
                        });
                      }}
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-field__label">คำบรรยายภาพ (Caption)</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={img.caption || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => {
                          const next: NewsImageItem[] = [...prev.additionalImages];
                          next[idx] = { ...next[idx], caption: val };
                          return { ...prev, additionalImages: next };
                        });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. External Links (Facebook, YouTube, External Website, etc.) */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">
              3. ลิงก์ภายนอกของข่าว (External Links &amp; Facebook — {draft.externalLinks.length} ลิงก์)
            </h2>
            <button
              type="button"
              className="admin-btn admin-btn--dark admin-btn--sm"
              onClick={() =>
                updateDraft((prev) => ({
                  ...prev,
                  externalLinks: [
                    ...prev.externalLinks,
                    {
                      id: `nlink-${Date.now().toString(36)}`,
                      type: 'facebook_post',
                      label: 'อ่านข่าวเพิ่มเติมบน Facebook',
                      url: '',
                      displayOrder: prev.externalLinks.length + 1,
                      enabled: true,
                    },
                  ],
                }))
              }
            >
              ＋ เพิ่ม External Link
            </button>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {draft.externalLinks.length === 0 ? (
              <div className="admin-empty" style={{ padding: '20px 12px' }}>
                <p>ยังไม่มีลิงก์แนบ — สามารถเพิ่มลิงก์ Facebook Post, YouTube หรือเว็บไซต์ที่เกี่ยวข้องได้</p>
              </div>
            ) : (
              draft.externalLinks.map((link, idx) => (
                <div key={link.id} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">
                      Link #{idx + 1} · {link.label || link.type}
                    </span>
                    <div className="admin-row-actions">
                      <label className="admin-checkbox-row" style={{ marginRight: 6 }}>
                        <input
                          type="checkbox"
                          checked={link.enabled}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            updateDraft((prev) => {
                              const next: NewsExternalLink[] = [...prev.externalLinks];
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
                          updateDraft((prev) => ({
                            ...prev,
                            externalLinks: moveItem(prev.externalLinks, idx, idx - 1).map(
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
                        disabled={idx === draft.externalLinks.length - 1}
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            externalLinks: moveItem(prev.externalLinks, idx, idx + 1).map(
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
                          updateDraft((prev) => ({
                            ...prev,
                            externalLinks: prev.externalLinks.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        ลบ
                      </button>
                    </div>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">Link Type</label>
                      <select
                        className="admin-select"
                        value={link.type}
                        onChange={(e) => {
                          const nextType = e.target.value as NewsExternalLinkType;
                          const matched = LINK_TYPE_OPTIONS.find(
                            (o) => o.value === nextType
                          );
                          updateDraft((prev) => {
                            const next: NewsExternalLink[] = [...prev.externalLinks];
                            next[idx] = {
                              ...next[idx],
                              type: nextType,
                              label: next[idx].label || matched?.defaultLabel || '',
                            };
                            return { ...prev, externalLinks: next };
                          });
                        }}
                      >
                        {LINK_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="admin-field">
                      <label className="admin-field__label">
                        Display Label<span className="admin-field__required">*</span>
                      </label>
                      <input
                        type="text"
                        className={`admin-input ${
                          fieldErrors[`externalLinks.${idx}.label`]
                            ? 'admin-input--error'
                            : ''
                        }`}
                        value={link.label}
                        onChange={(e) => {
                          clearError(`externalLinks.${idx}.label`);
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: NewsExternalLink[] = [...prev.externalLinks];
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

                    <div className="admin-field admin-form-grid--full">
                      <label className="admin-field__label">
                        URL<span className="admin-field__required">*</span>
                      </label>
                      <input
                        type="url"
                        className={`admin-input ${
                          fieldErrors[`externalLinks.${idx}.url`] ? 'admin-input--error' : ''
                        }`}
                        placeholder="https://www.facebook.com/..."
                        value={link.url}
                        onChange={(e) => {
                          clearError(`externalLinks.${idx}.url`);
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: NewsExternalLink[] = [...prev.externalLinks];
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

        {/* 4. Publishing & SEO */}
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">4. การเผยแพร่และ SEO (Publishing &amp; SEO)</h2>
          </div>
          <div style={{ padding: 20 }} className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-field__label" htmlFor="news-status">
                สถานะ (Status)
              </label>
              <select
                id="news-status"
                className="admin-select"
                value={draft.status}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    status: e.target.value as NewsStatus,
                  }))
                }
              >
                <option value="draft">Draft (ฉบับร่าง — ซ่อนจากเว็บสาธารณะ)</option>
                <option value="published">Published (เผยแพร่บนเว็บสาธารณะ)</option>
                <option value="archived">Archived (จัดเก็บ — ซ่อนจากเว็บสาธารณะ)</option>
              </select>
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="news-publish-date">
                วันที่เผยแพร่ (Publish Date)<span className="admin-field__required">*</span>
              </label>
              <input
                id="news-publish-date"
                type="date"
                className={`admin-input ${fieldErrors.publishDate ? 'admin-input--error' : ''}`}
                value={draft.publishDate}
                onChange={(e) => {
                  clearError('publishDate');
                  updateDraft((prev) => ({ ...prev, publishDate: e.target.value }));
                }}
              />
              {fieldErrors.publishDate && (
                <span className="admin-field__error">{fieldErrors.publishDate}</span>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-field__label" htmlFor="news-order">
                ลำดับการแสดงผล (Display Order)
              </label>
              <input
                id="news-order"
                type="number"
                min={0}
                className={`admin-input ${fieldErrors.displayOrder ? 'admin-input--error' : ''}`}
                value={draft.displayOrder}
                onChange={(e) => {
                  clearError('displayOrder');
                  updateDraft((prev) => ({
                    ...prev,
                    displayOrder: Number(e.target.value),
                  }));
                }}
              />
              {fieldErrors.displayOrder && (
                <span className="admin-field__error">{fieldErrors.displayOrder}</span>
              )}
            </div>

            <div className="admin-field" style={{ justifyContent: 'center' }}>
              <label className="admin-checkbox-row" style={{ marginTop: 18 }}>
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, featured: e.target.checked }))
                  }
                />
                <span>ตั้งเป็นข่าวเด่น (Featured News)</span>
              </label>
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="news-seo-title">
                SEO Title
              </label>
              <input
                id="news-seo-title"
                type="text"
                className="admin-input"
                value={draft.seoTitle}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, seoTitle: e.target.value }))
                }
              />
            </div>

            <div className="admin-field admin-form-grid--full">
              <label className="admin-field__label" htmlFor="news-seo-desc">
                SEO Description
              </label>
              <textarea
                id="news-seo-desc"
                className="admin-textarea"
                value={draft.seoDescription}
                onChange={(e) =>
                  updateDraft((prev) => ({ ...prev, seoDescription: e.target.value }))
                }
              />
            </div>
          </div>
        </section>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/admin/news')}
          >
            ยกเลิก
          </button>
          <button type="submit" className="admin-btn admin-btn--primary">
            {mode === 'create' ? 'สร้างข่าว' : 'บันทึกการแก้ไข'}
          </button>
        </div>
      </form>

      {layoutMode !== 'form' && (
        <aside
          className="admin-editor-preview-pane"
          aria-label="Live News Preview"
          style={{
            position: layoutMode === 'split' ? 'sticky' : 'static',
            top: 16,
            height: layoutMode === 'preview' ? 'calc(100vh - 140px)' : 'calc(100vh - 120px)',
            minHeight: 560,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 12,
            padding: 12,
            overflow: 'hidden',
          }}
        >
          <div className="admin-preview-toolbar" style={{ flexWrap: 'wrap', gap: 8, flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`admin-btn admin-btn--sm ${
                  previewTab === 'landing' ? 'admin-btn--primary' : 'admin-btn--secondary'
                }`}
                onClick={() => setPreviewTab('landing')}
              >
                การ์ดบนหน้าแรก (Landing)
              </button>
              <button
                type="button"
                className={`admin-btn admin-btn--sm ${
                  previewTab === 'detail' ? 'admin-btn--primary' : 'admin-btn--secondary'
                }`}
                onClick={() => setPreviewTab('detail')}
              >
                หน้าอ่านข่าวเต็ม
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              {(['desktop', 'tablet', 'mobile'] as PreviewViewport[]).map((vp) => (
                <button
                  key={vp}
                  type="button"
                  className={`admin-btn admin-btn--sm ${
                    previewViewport === vp ? 'admin-btn--primary' : 'admin-btn--secondary'
                  }`}
                  onClick={() => setPreviewViewport(vp)}
                >
                  {vp === 'desktop' ? 'Desktop' : vp === 'tablet' ? 'Tablet 768' : 'Mobile 390'}
                </button>
              ))}
              <button
                type="button"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={() => setLayoutMode((m) => (m === 'preview' ? 'split' : 'preview'))}
              >
                {layoutMode === 'preview' ? 'ย่อกลับ' : 'ขยายเต็มจอ'}
              </button>
            </div>
          </div>

          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <LivePreviewFrame
            viewport={previewViewport}
            title="Live News Preview"
            isolateSectionSelector={previewTab === 'landing' ? '#news' : null}
            activeSectionSelector={previewTab === 'landing' ? '#news' : null}
            activeSectionLabel={
              previewTab === 'landing' ? 'ตัวอย่างการ์ดข่าวบนหน้าแรก (Landing Page)' : null
            }
          >
            {previewTab === 'landing' ? (
              (() => {
                const draftPayload: NewsEntity = {
                  ...buildPayload(draft),
                  status: 'published',
                };
                const otherPublished = adminNewsService
                  .getPublishedNews()
                  .filter((n) => n.id !== draft.id && n.slug !== draft.slug);
                const previewNewsList = [draftPayload, ...otherPublished];
                return (
                  <CorporateLandingPage
                    content={adminLandingService.getPublishedLandingContent()}
                    publishedProducts={adminProductService.getPublishedProducts()}
                    publishedNews={previewNewsList}
                    onNavigate={() => {}}
                    previewMode
                  />
                );
              })()
            ) : (
              <NewsDetailPage
                slug={draft.slug || 'preview'}
                previewNews={buildPayload(draft)}
                onNavigate={() => {}}
                previewMode
              />
            )}
          </LivePreviewFrame>
          </div>
        </aside>
      )}
      </div>

      <ConfirmDialog
        open={confirmSaveOpen}
        title={
          draft.status === 'published'
            ? `ยืนยันการเผยแพร่ข่าว "${draft.titleTh || draft.titleEn}"?`
            : `ยืนยันการจัดเก็บข่าว "${draft.titleTh || draft.titleEn}" (Archived)?`
        }
        message={
          draft.status === 'published'
            ? `ข่าวนี้จะแสดงบนเว็บไซต์สาธารณะที่ /news/${draft.slug} ทันทีหลังบันทึก`
            : 'ข่าวนี้จะถูกซ่อนออกจากเว็บไซต์สาธารณะทันทีหลังบันทึก'
        }
        confirmLabel={draft.status === 'published' ? 'ยืนยันเผยแพร่' : 'ยืนยันจัดเก็บ'}
        variant={draft.status === 'archived' ? 'danger' : 'primary'}
        onConfirm={() => {
          setConfirmSaveOpen(false);
          performSave();
        }}
        onCancel={() => setConfirmSaveOpen(false)}
      />
    </AdminLayout>
  );
};
