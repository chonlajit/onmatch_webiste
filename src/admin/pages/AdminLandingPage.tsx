import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { CorporateLandingPage } from '../../pages/CorporateLandingPage';
import {
  adminLandingService,
  ensureLandingSections,
  validateLandingContent,
} from '../../services/adminLandingService';
import {
  adminProductService,
  PRODUCTS_CHANGED_EVENT,
} from '../../services/adminProductService';
import { adminNewsService, NEWS_CHANGED_EVENT } from '../../services/adminNewsService';
import {
  LandingCmsRecord,
  LandingPageContent,
  LandingSectionId,
  MissionPillar,
} from '../../types/landing';
import { ProductEntity } from '../../types/product';
import { NewsEntity } from '../../types/news';
import { ImageCropTransform, ImageTransformMap } from '../../types/mediaTransform';
import { TextScaleMap } from '../../types/textScale';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LivePreviewFrame, PreviewViewport } from '../components/LivePreviewFrame';
import { MediaUploadButton } from '../components/MediaUploadButton';
import { SectionEditorModal } from '../components/SectionEditorModal';
import { TranslationManagerPanel } from '../components/TranslationManagerPanel';

interface AdminLandingPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

type LayoutMode = 'split' | 'form' | 'preview';

const SECTION_TITLES: Record<LandingSectionId, string> = {
  hero: 'Hero / Banner',
  about: 'About Us & Statistics',
  mission: 'Mission 4 Pillars',
  products: 'Products Showcase',
  news: 'News & Updates',
};

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

interface SectionAccordionProps {
  id: string;
  title: string;
  open: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}

const LANDING_PREVIEW_TARGETS: Record<string, { selector: string; label: string }> = {
  hero: { selector: '.landing-hero', label: 'กำลังแก้ไข: Hero Banner' },
  about: { selector: '#about', label: 'กำลังแก้ไข: About Us' },
  mission: { selector: '.landing-mission', label: 'กำลังแก้ไข: Mission & Pillars' },
  products: { selector: '#products', label: 'กำลังแก้ไข: Products Showcase' },
  news: { selector: '#news', label: 'กำลังแก้ไข: News & Updates' },
};

interface LandingSectionModalCtxValue {
  editingId: string | null;
  laterIds: Set<string>;
  saving: boolean;
  imageTransforms?: ImageTransformMap;
  onImageTransformChange: (key: string, next: ImageCropTransform) => void;
  textScales?: TextScaleMap;
  onTextScaleChange: (key: string, nextScale: number) => void;
  openSection: (id: string) => void;
  focusPreview: (id: string) => void;
  cancelEdit: () => void;
  saveLater: (id: string) => void;
  saveNow: () => Promise<void>;
  renderPreview: () => React.ReactNode;
}

const LandingSectionModalCtx = createContext<LandingSectionModalCtxValue | null>(null);

const SectionAccordion: React.FC<SectionAccordionProps> = ({
  id,
  title,
  children,
}) => {
  const ctx = useContext(LandingSectionModalCtx);
  const isEditing = ctx?.editingId === id;
  const isLater = Boolean(ctx?.laterIds.has(id));
  const previewTarget = LANDING_PREVIEW_TARGETS[id];

  return (
    <>
      <section
        className="admin-accordion"
        data-section-panel={id}
        onMouseEnter={() => ctx?.focusPreview(id)}
      >
        <div
          className="admin-accordion__trigger"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>{title}</span>
            {isLater && (
              <span
                style={{
                  backgroundColor: '#ffca24',
                  color: '#20201e',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                }}
              >
                แก้ไขชั่วคราว (Later)
              </span>
            )}
          </span>
          <button
            type="button"
            className="admin-btn admin-btn--primary admin-btn--sm"
            onClick={() => ctx?.openSection(id)}
          >
            ✎ แก้ไข
          </button>
        </div>
      </section>

      {ctx && (
        <SectionEditorModal
          open={isEditing}
          sectionTitle={title}
          sectionSubtitle="แก้ไขด้านซ้าย • ดู Preview ด้านขวา • กดบันทึกเลย หรือ Later เพื่อเก็บชั่วคราวแล้วดูภาพรวมข้างนอก"
          previewTitle={`Landing Preview — ${title}`}
          sectionSelector={previewTarget?.selector ?? null}
          sectionLabel={previewTarget?.label ?? null}
          saving={ctx.saving}
          saveLabel="บันทึกเลย (Save)"
          imageTransforms={ctx.imageTransforms}
          onImageTransformChange={ctx.onImageTransformChange}
          textScales={ctx.textScales}
          onTextScaleChange={ctx.onTextScaleChange}
          onCancel={ctx.cancelEdit}
          onSaveLater={() => ctx.saveLater(id)}
          onSaveNow={ctx.saveNow}
          formContent={children}
          previewContent={ctx.renderPreview()}
        />
      )}
    </>
  );
};

export const AdminLandingPage: React.FC<AdminLandingPageProps> = ({
  currentPath,
  onNavigate,
}) => {
  const [record, setRecord] = useState<LandingCmsRecord>(() =>
    adminLandingService.getRecord()
  );
  const [draft, setDraft] = useState<LandingPageContent>(() =>
    adminLandingService.getDraftLandingContent()
  );
  const [publishedProducts, setPublishedProducts] = useState<ProductEntity[]>(() =>
    adminProductService.getPublishedProducts()
  );
  const [publishedNews, setPublishedNews] = useState<NewsEntity[]>(() =>
    adminNewsService.getPublishedNews()
  );

  const [isDirty, setIsDirty] = useState(false);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split');
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({
    sections: true,
    hero: true,
    about: false,
    mission: false,
    products: false,
    news: false,
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmMode, setConfirmMode] = useState<'publish' | 'reset' | null>(null);

  useEffect(() => {
    const syncProducts = () => setPublishedProducts(adminProductService.getPublishedProducts());
    const syncNews = () => setPublishedNews(adminNewsService.getPublishedNews());
    window.addEventListener(PRODUCTS_CHANGED_EVENT, syncProducts);
    window.addEventListener(NEWS_CHANGED_EVENT, syncNews);
    return () => {
      window.removeEventListener(PRODUCTS_CHANGED_EVENT, syncProducts);
      window.removeEventListener(NEWS_CHANGED_EVENT, syncNews);
    };
  }, []);

  const [activePreviewPanel, setActivePreviewPanel] = useState<string>('hero');
  const [editingModalId, setEditingModalId] = useState<string | null>(null);
  const [laterSections, setLaterSections] = useState<Set<string>>(() => new Set());
  const [savingModal, setSavingModal] = useState(false);
  const modalDraftSnapshotRef = useRef<LandingPageContent | null>(null);

  const openSectionModal = (id: string) => {
    modalDraftSnapshotRef.current = JSON.parse(JSON.stringify(draft)) as LandingPageContent;
    if (LANDING_PREVIEW_TARGETS[id]) {
      setActivePreviewPanel(id);
    }
    setEditingModalId(id);
  };

  const cancelSectionModal = () => {
    if (modalDraftSnapshotRef.current) {
      setDraft(modalDraftSnapshotRef.current);
      modalDraftSnapshotRef.current = null;
    }
    setEditingModalId(null);
  };

  const saveLaterSectionModal = (id: string) => {
    modalDraftSnapshotRef.current = null;
    setLaterSections((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setIsDirty(true);
    setEditingModalId(null);
    setFeedback({
      type: 'success',
      message: 'เก็บการแก้ไขชั่วคราวไว้แล้ว (Later) — ตรวจสอบภาพรวมด้านขวาแล้วกด "บันทึก Draft" หรือ "Publish" เพื่อบันทึกทั้งหมด',
    });
  };

  const togglePanel = (id: string) => {
    setOpenPanels((prev) => {
      const nextOpen = !prev[id];
      if (nextOpen && LANDING_PREVIEW_TARGETS[id]) {
        setActivePreviewPanel(id);
      }
      return { ...prev, [id]: nextOpen };
    });
  };

  const updateDraft = (updater: (prev: LandingPageContent) => LandingPageContent) => {
    setDraft((prev) => updater(prev));
    setIsDirty(true);
  };

  const clearError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSaveDraft = async (): Promise<boolean> => {
    setSavingModal(true);
    try {
      const result = await adminLandingService.saveDraft(draft);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors || {});
        setFeedback({ type: 'error', message: result.error });
        return false;
      }
      setFieldErrors({});
      setRecord(result.data);
      setDraft(result.data.draft);
      setIsDirty(false);
      setLaterSections(new Set());
      setFeedback({
        type: 'success',
        message:
          'บันทึก Draft เรียบร้อยแล้ว — เว็บไซต์สาธารณะจะยังคงแสดงเวอร์ชันที่ Publish ไว้จนกว่าคุณจะกด Publish',
      });
      return true;
    } finally {
      setSavingModal(false);
    }
  };

  const saveNowSectionModal = async () => {
    const ok = await handleSaveDraft();
    if (ok) {
      modalDraftSnapshotRef.current = null;
      setEditingModalId(null);
    }
  };

  const handleRequestPublish = () => {
    const validation = validateLandingContent(draft);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setFeedback({
        type: 'error',
        message: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนก่อนเผยแพร่ (Publish)',
      });
      return;
    }
    setFieldErrors({});
    setConfirmMode('publish');
  };

  const handleConfirm = async () => {
    if (confirmMode === 'publish') {
      const result = await adminLandingService.publishDraft(draft);
      if (result.ok) {
        setRecord(result.data);
        setDraft(result.data.draft);
        setIsDirty(false);
        setLaterSections(new Set());
        setFeedback({
          type: 'success',
          message: 'เผยแพร่ Landing Page เรียบร้อยแล้ว — หน้าเว็บไซต์สาธารณะอัปเดตทันที',
        });
      } else {
        setFieldErrors(result.fieldErrors || {});
        setFeedback({ type: 'error', message: result.error });
      }
      setConfirmMode(null);
      return;
    }

    if (confirmMode === 'reset') {
      const def = await adminLandingService.resetToDefaults();
      setRecord(def);
      setDraft(def.draft);
      setFieldErrors({});
      setIsDirty(false);
      setFeedback({
        type: 'success',
        message: 'รีเซ็ตเนื้อหา Landing Page กลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว',
      });
      setConfirmMode(null);
    }
  };

  const sections = ensureLandingSections(draft.sections);

  const layoutClass =
    layoutMode === 'form'
      ? 'admin-editor-layout admin-editor-layout--form-only'
      : layoutMode === 'preview'
        ? 'admin-editor-layout admin-editor-layout--preview-only'
        : 'admin-editor-layout';

  return (
    <AdminLayout
      currentPath={currentPath}
      title="จัดการหน้าแรก (Landing Page Management)"
      subtitle={`สถานะล่าสุด: ${
        record.status === 'draft' ? 'มีฉบับร่างที่ยังไม่ Publish (Draft)' : 'เผยแพร่แล้ว (Published)'
      }`}
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => setConfirmMode('reset')}
          >
            รีเซ็ตค่าเริ่มต้น
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/')}
          >
            ดูหน้าเว็บจริง ↗
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--dark"
            onClick={handleSaveDraft}
          >
            บันทึก Draft
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            onClick={handleRequestPublish}
          >
            Publish ขึ้นเว็บจริง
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

      <div className="admin-editor-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className={`admin-badge admin-badge--${record.status}`}>
            {record.status === 'draft' ? 'Draft (รอเผยแพร่)' : 'Published'}
          </span>
          {isDirty && (
            <span
              style={{
                fontSize: 12.5,
                color: '#92400e',
                backgroundColor: '#fef3c7',
                padding: '3px 10px',
                borderRadius: 999,
                fontWeight: 600,
              }}
            >
              มีการแก้ไขที่ยังไม่บันทึก (แสดงใน Live Preview แล้ว)
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`admin-btn admin-btn--sm ${
              layoutMode === 'split' ? 'admin-btn--dark' : 'admin-btn--secondary'
            }`}
            onClick={() => setLayoutMode('split')}
          >
            Split View
          </button>
          <button
            type="button"
            className={`admin-btn admin-btn--sm ${
              layoutMode === 'form' ? 'admin-btn--dark' : 'admin-btn--secondary'
            }`}
            onClick={() => setLayoutMode('form')}
          >
            Form Only
          </button>
          <button
            type="button"
            className={`admin-btn admin-btn--sm ${
              layoutMode === 'preview' ? 'admin-btn--dark' : 'admin-btn--secondary'
            }`}
            onClick={() => setLayoutMode('preview')}
          >
            Preview Only
          </button>
        </div>
      </div>

      <div className={layoutClass}>
        {layoutMode !== 'preview' && (
          <LandingSectionModalCtx.Provider
            value={{
              editingId: editingModalId,
              laterIds: laterSections,
              saving: savingModal,
              imageTransforms: draft.imageTransforms,
              onImageTransformChange: (key, next) =>
                updateDraft((prev) => ({
                  ...prev,
                  imageTransforms: { ...(prev.imageTransforms || {}), [key]: next },
                })),
              textScales: draft.textScales,
              onTextScaleChange: (key, nextScale) =>
                updateDraft((prev) => {
                  const nextMap = { ...(prev.textScales || {}) };
                  if (nextScale === 1) {
                    delete nextMap[key];
                  } else {
                    nextMap[key] = nextScale;
                  }
                  return { ...prev, textScales: nextMap };
                }),
              openSection: openSectionModal,
              focusPreview: (id) => {
                if (LANDING_PREVIEW_TARGETS[id]) setActivePreviewPanel(id);
              },
              cancelEdit: cancelSectionModal,
              saveLater: saveLaterSectionModal,
              saveNow: saveNowSectionModal,
              renderPreview: () => (
                <CorporateLandingPage
                  content={draft}
                  publishedProducts={publishedProducts}
                  publishedNews={publishedNews}
                  onNavigate={() => {}}
                  previewMode
                />
              ),
            }}
          >
          <div
            className="admin-editor-form-pane"
            onFocusCapture={(e) => {
              const panelId = (e.target as HTMLElement | null)
                ?.closest?.('[data-section-panel]')
                ?.getAttribute('data-section-panel');
              if (panelId && LANDING_PREVIEW_TARGETS[panelId]) {
                setActivePreviewPanel(panelId);
              }
            }}
          >
            {/* Section Visibility & Order */}
            <SectionAccordion
              id="sections"
              title="การจัดลำดับและเปิด/ปิด Section"
              open={openPanels.sections}
              onToggle={togglePanel}
            >
              {sections.map((sec, idx) => (
                <div key={sec.id} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <label className="admin-checkbox-row">
                      <input
                        type="checkbox"
                        checked={sec.enabled}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          updateDraft((prev) => {
                            const next = ensureLandingSections(prev.sections).map((s) =>
                              s.id === sec.id ? { ...s, enabled: checked } : s
                            );
                            return { ...prev, sections: next };
                          });
                        }}
                      />
                      <strong>
                        {idx + 1}. {SECTION_TITLES[sec.id]}
                      </strong>
                    </label>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        disabled={idx === 0}
                        onClick={() =>
                          updateDraft((prev) => {
                            const moved = moveItem(
                              ensureLandingSections(prev.sections),
                              idx,
                              idx - 1
                            ).map((s, i) => ({ ...s, displayOrder: i + 1 }));
                            return { ...prev, sections: moved };
                          })
                        }
                      >
                        Move Up ↑
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        disabled={idx === sections.length - 1}
                        onClick={() =>
                          updateDraft((prev) => {
                            const moved = moveItem(
                              ensureLandingSections(prev.sections),
                              idx,
                              idx + 1
                            ).map((s, i) => ({ ...s, displayOrder: i + 1 }));
                            return { ...prev, sections: moved };
                          })
                        }
                      >
                        Move Down ↓
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </SectionAccordion>

            {/* 1. Hero / Banner */}
            <SectionAccordion
              id="hero"
              title="1. Hero / Banner"
              open={openPanels.hero}
              onToggle={togglePanel}
            >
              <div className="admin-form-grid">
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="lp-hero-tagline">
                    Subheadline / Eyebrow Tagline
                  </label>
                  <input
                    id="lp-hero-tagline"
                    type="text"
                    className="admin-input"
                    value={draft.hero.tagline}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, tagline: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="lp-hero-title">
                    Headline<span className="admin-field__required">*</span>
                  </label>
                  <input
                    id="lp-hero-title"
                    type="text"
                    className={`admin-input ${
                      fieldErrors['hero.title'] ? 'admin-input--error' : ''
                    }`}
                    value={draft.hero.title}
                    onChange={(e) => {
                      clearError('hero.title');
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, title: e.target.value },
                      }));
                    }}
                  />
                  {fieldErrors['hero.title'] && (
                    <span className="admin-field__error">{fieldErrors['hero.title']}</span>
                  )}
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="lp-hero-subtitle">
                    Description<span className="admin-field__required">*</span>
                  </label>
                  <textarea
                    id="lp-hero-subtitle"
                    className={`admin-textarea ${
                      fieldErrors['hero.subtitle'] ? 'admin-textarea--error' : ''
                    }`}
                    value={draft.hero.subtitle}
                    onChange={(e) => {
                      clearError('hero.subtitle');
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, subtitle: e.target.value },
                      }));
                    }}
                  />
                  {fieldErrors['hero.subtitle'] && (
                    <span className="admin-field__error">{fieldErrors['hero.subtitle']}</span>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="lp-hero-cta">
                    CTA Text<span className="admin-field__required">*</span>
                  </label>
                  <input
                    id="lp-hero-cta"
                    type="text"
                    className={`admin-input ${
                      fieldErrors['hero.ctaText'] ? 'admin-input--error' : ''
                    }`}
                    value={draft.hero.ctaText}
                    onChange={(e) => {
                      clearError('hero.ctaText');
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, ctaText: e.target.value },
                      }));
                    }}
                  />
                  {fieldErrors['hero.ctaText'] && (
                    <span className="admin-field__error">{fieldErrors['hero.ctaText']}</span>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="lp-hero-link">
                    CTA Link
                  </label>
                  <input
                    id="lp-hero-link"
                    type="text"
                    className="admin-input"
                    value={draft.hero.ctaLink}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, ctaLink: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="lp-hero-bg">
                    Banner Background Image
                  </label>
                  <input
                    id="lp-hero-bg"
                    type="text"
                    className="admin-input"
                    value={draft.hero.backgroundImage || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, backgroundImage: e.target.value },
                      }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, backgroundImage: url },
                      }))
                    }
                  />
                </div>
              </div>
            </SectionAccordion>

            {/* 2. About Us */}
            <SectionAccordion
              id="about"
              title="2. About Us & Statistics"
              open={openPanels.about}
              onToggle={togglePanel}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="lp-about-eyebrow">
                    Eyebrow
                  </label>
                  <input
                    id="lp-about-eyebrow"
                    type="text"
                    className="admin-input"
                    value={draft.about.eyebrow}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="lp-about-image">
                    About Image Path / URL
                  </label>
                  <input
                    id="lp-about-image"
                    type="text"
                    className="admin-input"
                    value={draft.about.image || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, image: e.target.value },
                      }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, image: url },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="lp-about-title">
                    Title<span className="admin-field__required">*</span>
                  </label>
                  <input
                    id="lp-about-title"
                    type="text"
                    className={`admin-input ${
                      fieldErrors['about.title'] ? 'admin-input--error' : ''
                    }`}
                    value={draft.about.title}
                    onChange={(e) => {
                      clearError('about.title');
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, title: e.target.value },
                      }));
                    }}
                  />
                  {fieldErrors['about.title'] && (
                    <span className="admin-field__error">{fieldErrors['about.title']}</span>
                  )}
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="lp-about-desc">
                    Description<span className="admin-field__required">*</span>
                  </label>
                  <textarea
                    id="lp-about-desc"
                    className={`admin-textarea ${
                      fieldErrors['about.description'] ? 'admin-textarea--error' : ''
                    }`}
                    value={draft.about.description}
                    onChange={(e) => {
                      clearError('about.description');
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, description: e.target.value },
                      }));
                    }}
                  />
                  {fieldErrors['about.description'] && (
                    <span className="admin-field__error">
                      {fieldErrors['about.description']}
                    </span>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label">หัวข้อหลักด้านขวา (Narrative Heading)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="ผู้นำด้านการสร้างสรรค์แพลตฟอร์มจับคู่อัจฉริยะ"
                    value={draft.about.narrativeHeading || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, narrativeHeading: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label">ป้ายกำกับแบรนด์ (Narrative Sub-Brand)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="ONMATCH CORPORATION"
                    value={draft.about.narrativeSubBrand || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, narrativeSubBrand: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label">เนื้อหาแนะนำองค์กร (Narrative Text)</label>
                  <textarea
                    className="admin-textarea"
                    placeholder="เราเชื่อมั่นว่าเทคโนโลยีที่ดีที่สุดคือเทคโนโลยีที่ช่วยให้ชีวิตของผู้คนง่ายขึ้น..."
                    value={draft.about.narrativeText || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, narrativeText: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label">หัวข้อวิสัยทัศน์ (Vision Heading)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="วิสัยทัศน์สู่อนาคต"
                    value={draft.about.visionHeading || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, visionHeading: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label">ป้ายกำกับวิสัยทัศน์ (Vision Sub-Brand)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="VISION & COMMITMENT"
                    value={draft.about.visionSubBrand || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, visionSubBrand: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label">Vision Title</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Connecting People, Opportunities, and Tomorrow"
                    value={draft.about.visionTitle || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, visionTitle: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label">รายละเอียดวิสัยทัศน์ (Vision Text)</label>
                  <textarea
                    className="admin-textarea"
                    placeholder="มุ่งมั่นพัฒนาและขยายขอบเขตการให้บริการในทุกมิติของชีวิตอย่างไม่หยุดยั้ง..."
                    value={draft.about.visionText || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, visionText: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label">ป้ายกล่อง Ecosystem (Ecosystem Badge)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="ONMATCH ECOSYSTEM"
                    value={draft.about.ecosystemBadge || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, ecosystemBadge: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label">หัวข้อความมุ่งมั่น (Commitment Title)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="ความมุ่งมั่นของเราต่อผู้ใช้งาน"
                    value={draft.about.commitmentTitle || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, commitmentTitle: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label">คำอธิบายกล่อง Ecosystem (Ecosystem Description)</label>
                  <textarea
                    className="admin-textarea"
                    placeholder="ครอบคลุมความต้องการในชีวิตประจำวัน ด้วยแพลตฟอร์มจับคู่ดิจิทัล..."
                    value={draft.about.ecosystemDesc || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, ecosystemDesc: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label">Commitment Text</label>
                  <textarea
                    className="admin-textarea"
                    value={draft.about.commitmentText || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, commitmentText: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
                Statistics (ตัวเลขไฮไลต์ 3 ช่องแรก)
              </div>
              {draft.about.statistics.map((stat, idx) => (
                <div key={`stat-${idx}`} className="admin-repeater-item">
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">
                        Value{idx === 0 ? ' (เชื่อมจำนวนผลิตภัณฑ์ที่ Publish อัตโนมัติ)' : ''}
                      </label>
                      {idx === 0 ? (
                        <input
                          type="text"
                          className="admin-input"
                          value={String(publishedProducts.length)}
                          readOnly
                          disabled
                          style={{ backgroundColor: '#f3f3f0', color: '#20201e', fontWeight: 700 }}
                        />
                      ) : (
                        <input
                          type="text"
                          className="admin-input"
                          value={stat.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => {
                              const next = [...prev.about.statistics];
                              next[idx] = { ...next[idx], value: val };
                              return { ...prev, about: { ...prev.about, statistics: next } };
                            });
                          }}
                        />
                      )}
                    </div>
                    <div className="admin-field">
                      <label className="admin-field__label">Label</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={stat.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next = [...prev.about.statistics];
                            next[idx] = { ...next[idx], label: val };
                            return { ...prev, about: { ...prev.about, statistics: next } };
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </SectionAccordion>

            {/* 3. Mission 4 Pillars */}
            <SectionAccordion
              id="mission"
              title="3. Mission 4 Pillars"
              open={openPanels.mission}
              onToggle={togglePanel}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label">Eyebrow</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={draft.mission.eyebrow}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        mission: { ...prev.mission, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label">Title</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={draft.mission.title}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        mission: { ...prev.mission, title: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              {draft.mission.pillars.map((pillar, idx) => (
                <div key={`pillar-${idx}`} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">
                      Pillar #{pillar.number}
                    </span>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">Number</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={pillar.number}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: MissionPillar[] = [...prev.mission.pillars];
                            next[idx] = { ...next[idx], number: val };
                            return { ...prev, mission: { ...prev.mission, pillars: next } };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label className="admin-field__label">Title</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={pillar.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: MissionPillar[] = [...prev.mission.pillars];
                            next[idx] = { ...next[idx], title: val };
                            return { ...prev, mission: { ...prev.mission, pillars: next } };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field admin-form-grid--full">
                      <label className="admin-field__label">Description</label>
                      <textarea
                        className="admin-textarea"
                        value={pillar.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: MissionPillar[] = [...prev.mission.pillars];
                            next[idx] = { ...next[idx], description: val };
                            return { ...prev, mission: { ...prev.mission, pillars: next } };
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </SectionAccordion>

            {/* 4. Products Section */}
            <SectionAccordion
              id="products"
              title="4. Products Section (ดึงจาก Product Management)"
              open={openPanels.products}
              onToggle={togglePanel}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label">Eyebrow</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={draft.products.eyebrow}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        products: { ...prev.products, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label">
                    Section Title<span className="admin-field__required">*</span>
                  </label>
                  <input
                    type="text"
                    className={`admin-input ${
                      fieldErrors['products.title'] ? 'admin-input--error' : ''
                    }`}
                    value={draft.products.title}
                    onChange={(e) => {
                      clearError('products.title');
                      updateDraft((prev) => ({
                        ...prev,
                        products: { ...prev.products, title: e.target.value },
                      }));
                    }}
                  />
                  {fieldErrors['products.title'] && (
                    <span className="admin-field__error">
                      {fieldErrors['products.title']}
                    </span>
                  )}
                </div>
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label">Section Description</label>
                  <textarea
                    className="admin-textarea"
                    value={draft.products.description}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        products: { ...prev.products, description: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label">Bottom Tagline</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={draft.products.bottomTagline || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        products: { ...prev.products, bottomTagline: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="admin-repeater-item">
                <span className="admin-repeater-item__title">
                  การ์ดผลิตภัณฑ์บนหน้าแรก (จัดการที่ Product Management)
                </span>
                <p className="admin-field__hint" style={{ margin: '4px 0 10px' }}>
                  ระบบดึงการ์ดผลิตภัณฑ์ที่มีสถานะ <strong>Published</strong> ({publishedProducts.length} รายการ) มาแสดงอัตโนมัติตามลำดับ Display Order — แก้ไขรูปภาพการ์ด, วิดีโอ Hover, รายละเอียดแบบย่อ และรายละเอียดแบบเต็มได้ที่เมนู <strong>Product Management → ข้อ 13. Landing Page Card</strong>
                </p>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={() => onNavigate('/admin/products')}
                >
                  ไปจัดการการ์ดผลิตภัณฑ์ทั้งหมด →
                </button>
              </div>
            </SectionAccordion>

            {/* 5. News Section */}
            <SectionAccordion
              id="news"
              title="5. News & Updates Section"
              open={openPanels.news}
              onToggle={togglePanel}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label">Eyebrow</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={draft.news.eyebrow}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        news: { ...prev.news, eyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label">
                    Section Title<span className="admin-field__required">*</span>
                  </label>
                  <input
                    type="text"
                    className={`admin-input ${
                      fieldErrors['news.title'] ? 'admin-input--error' : ''
                    }`}
                    value={draft.news.title}
                    onChange={(e) => {
                      clearError('news.title');
                      updateDraft((prev) => ({
                        ...prev,
                        news: { ...prev.news, title: e.target.value },
                      }));
                    }}
                  />
                  {fieldErrors['news.title'] && (
                    <span className="admin-field__error">{fieldErrors['news.title']}</span>
                  )}
                </div>
              </div>
              <p className="admin-field__hint" style={{ margin: 0 }}>
                ข่าวสารในส่วนนี้ดึงข้อมูลอัตโนมัติจากโมดูล News &amp; Updates (เฉพาะสถานะ Published: {publishedNews.length} ข่าว)
              </p>
              <div>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={() => onNavigate('/admin/news')}
                >
                  ไปจัดการข่าวสารทั้งหมด →
                </button>
              </div>
            </SectionAccordion>

            {/* 6. Multi-language EN / ZH Translations */}
            <SectionAccordion
              id="translations"
              title="6. แปลภาษา EN / 中文 (AI Auto-Translate)"
              open={Boolean(openPanels.translations)}
              onToggle={togglePanel}
            >
              <TranslationManagerPanel
                translations={draft.translations}
                onChange={(next) => updateDraft((prev) => ({ ...prev, translations: next }))}
                fields={[
                  { key: 'hero.tagline', label: 'Hero Tagline', sourceText: draft.hero.tagline },
                  { key: 'hero.title', label: 'Hero Title', sourceText: draft.hero.title, multiline: true },
                  { key: 'hero.subtitle', label: 'Hero Subtitle', sourceText: draft.hero.subtitle, multiline: true },
                  { key: 'hero.ctaText', label: 'Hero CTA Button', sourceText: draft.hero.ctaText },
                  { key: 'about.title', label: 'About Title', sourceText: draft.about.title },
                  { key: 'about.description', label: 'About Description', sourceText: draft.about.description, multiline: true },
                  { key: 'about.narrativeHeading', label: 'About Narrative Heading', sourceText: draft.about.narrativeHeading || 'ผู้นำด้านการสร้างสรรค์แพลตฟอร์มจับคู่อัจฉริยะ' },
                  { key: 'about.narrativeText', label: 'About Narrative Text', sourceText: draft.about.narrativeText || '', multiline: true },
                  { key: 'about.visionHeading', label: 'About Vision Heading', sourceText: draft.about.visionHeading || 'วิสัยทัศน์สู่อนาคต' },
                  { key: 'about.visionTitle', label: 'About Vision Title', sourceText: draft.about.visionTitle || '' },
                  { key: 'about.visionText', label: 'About Vision Text', sourceText: draft.about.visionText || '', multiline: true },
                  { key: 'about.ecosystemDesc', label: 'About Ecosystem Description', sourceText: draft.about.ecosystemDesc || '', multiline: true },
                  { key: 'about.commitmentTitle', label: 'About Commitment Title', sourceText: draft.about.commitmentTitle || 'ความมุ่งมั่นของเราต่อผู้ใช้งาน' },
                  { key: 'about.commitmentText', label: 'About Commitment Text', sourceText: draft.about.commitmentText || '', multiline: true },
                  { key: 'mission.title', label: 'Mission Section Title', sourceText: draft.mission.title },
                  ...draft.mission.pillars.flatMap((p, i) => [
                    { key: `mission.pillar.${i}.title`, label: `Mission #${p.number} Title`, sourceText: p.title },
                    { key: `mission.pillar.${i}.desc`, label: `Mission #${p.number} Description`, sourceText: p.description, multiline: true },
                  ]),
                  { key: 'products.title', label: 'Products Section Title', sourceText: draft.products.title },
                  { key: 'products.description', label: 'Products Section Description', sourceText: draft.products.description, multiline: true },
                  { key: 'news.title', label: 'News Section Title', sourceText: draft.news.title },
                ]}
              />
            </SectionAccordion>
          </div>
          </LandingSectionModalCtx.Provider>
        )}

        {layoutMode !== 'form' && (
          <aside className="admin-preview-pane" aria-label="Landing Page Live Preview">
            <div className="admin-preview-pane__toolbar">
              <div className="admin-preview-pane__label">
                <span className="admin-preview-pane__dot" aria-hidden="true" />
                <span>Live Preview (Shared CorporateLandingPage · ไม่ส่ง Analytics)</span>
              </div>
              <div className="admin-preview-pane__viewport-btns">
                {(['desktop', 'tablet', 'mobile'] as const).map((vp) => (
                  <button
                    key={vp}
                    type="button"
                    className={`admin-viewport-btn ${
                      previewViewport === vp ? 'admin-viewport-btn--active' : ''
                    }`}
                    onClick={() => setPreviewViewport(vp)}
                  >
                    {vp === 'desktop'
                      ? 'Desktop'
                      : vp === 'tablet'
                        ? 'Tablet 768'
                        : 'Mobile 390'}
                  </button>
                ))}
              </div>
            </div>
            <div className="admin-preview-pane__scroll">
              <LivePreviewFrame
                viewport={previewViewport}
                title="Landing Page Live Preview"
                activeSectionSelector={LANDING_PREVIEW_TARGETS[activePreviewPanel]?.selector ?? null}
                activeSectionLabel={LANDING_PREVIEW_TARGETS[activePreviewPanel]?.label ?? null}
              >
                <CorporateLandingPage
                  content={draft}
                  publishedProducts={publishedProducts}
                  publishedNews={publishedNews}
                  onNavigate={() => {}}
                  previewMode
                />
              </LivePreviewFrame>
            </div>
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmMode)}
        title={
          confirmMode === 'publish'
            ? 'ยืนยันการเผยแพร่ Landing Page ขึ้นหน้าเว็บจริง?'
            : 'รีเซ็ตเนื้อหา Landing Page เป็นค่าเริ่มต้น?'
        }
        message={
          confirmMode === 'publish'
            ? 'ข้อมูลฉบับร่างทั้งหมดใน Editor จะถูกเผยแพร่ไปยังหน้าแรกสาธารณะ (/) ทันที'
            : 'ข้อมูล Draft และ Published ของหน้า Landing Page จะถูกรีเซ็ตกลับเป็นค่าเริ่มต้น'
        }
        confirmLabel={confirmMode === 'publish' ? 'ยืนยันเผยแพร่ (Publish)' : 'รีเซ็ตข้อมูล'}
        variant={confirmMode === 'reset' ? 'danger' : 'primary'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmMode(null)}
      />
    </AdminLayout>
  );
};
