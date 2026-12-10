import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ProductTemplate } from '../../components/ProductTemplate';
import { CorporateLandingPage } from '../../pages/CorporateLandingPage';
import { adminLandingService } from '../../services/adminLandingService';
import {
  adminProductService,
  createEmptyProductDraft,
  ensureSectionConfigs,
  slugifyProductName,
  validateProductEntity,
} from '../../services/adminProductService';
import {
  AudienceBenefitGroup,
  ProductBenefitItem,
  ProductEntity,
  ProductFeature,
  ProductRoleTab,
  ProductSectionConfig,
  ProductStatus,
  ProductVideoItem,
  RoleGuideStep,
} from '../../types/product';
import { ImageCropTransform, ImageTransformMap } from '../../types/mediaTransform';
import { TextScaleMap } from '../../types/textScale';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LivePreviewFrame, PreviewViewport } from '../components/LivePreviewFrame';
import { MediaUploadButton } from '../components/MediaUploadButton';
import { IconPickerField } from '../components/IconPickerField';
import { SectionEditorModal } from '../components/SectionEditorModal';
import { TranslationManagerPanel } from '../components/TranslationManagerPanel';

interface AdminProductEditorPageProps {
  mode: 'create' | 'edit';
  slug?: string;
  currentPath: string;
  onNavigate: (path: string) => void;
}

type LayoutMode = 'split' | 'form' | 'preview';

const PLATFORM_PRESETS = ['IPHONE', 'ANDROID', 'WEB'];

const SECTION_LABELS: Record<ProductSectionConfig['id'], string> = {
  hero: 'Hero (ส่วนหัว)',
  about: 'About (เกี่ยวกับผลิตภัณฑ์)',
  benefits: 'Benefits (จุดเด่น)',
  features: 'Features (ฟีเจอร์หลัก)',
  guide: 'How It Works / Guide (ขั้นตอนการใช้งาน)',
  video: 'Video (วิดีโอ)',
  advantages: 'Advantages (ข้อดี / ทำไมต้องเลือกเรา)',
  download: 'Download (ดาวน์โหลดแอป)',
};

function hydrateRoleTabs(product: ProductEntity): ProductRoleTab[] {
  if (product.roleTabs && product.roleTabs.length > 0) {
    return product.roleTabs.map((tab) => ({
      ...tab,
      steps: tab.steps.map((s) => ({ ...s })),
    }));
  }

  const tabs: ProductRoleTab[] = [];
  if (product.buyerGuideSteps && product.buyerGuideSteps.length > 0) {
    tabs.push({
      key: 'buyer',
      tabLabel: 'ผู้ซื้อ',
      heading: 'สำหรับผู้ซื้อ',
      steps: product.buyerGuideSteps.map((s) => ({ ...s })),
    });
  }
  if (product.sellerGuideSteps && product.sellerGuideSteps.length > 0) {
    tabs.push({
      key: 'seller',
      tabLabel: 'ผู้ขาย',
      heading: 'สำหรับผู้ขาย',
      steps: product.sellerGuideSteps.map((s) => ({ ...s })),
    });
  }
  if (tabs.length === 0 && product.roleGuideSteps && product.roleGuideSteps.length > 0) {
    tabs.push({
      key: 'default',
      tabLabel: product.name || 'ผู้ใช้งาน',
      heading: product.name || 'สำหรับผู้ใช้งาน',
      steps: product.roleGuideSteps.map((s) => ({ ...s })),
    });
  }
  return tabs;
}

function hydrateProductForEditor(product: ProductEntity): ProductEntity {
  return {
    ...product,
    platformBadges: Array.isArray(product.platformBadges) ? [...product.platformBadges] : [],
    coreBenefits: Array.isArray(product.coreBenefits)
      ? product.coreBenefits.map((b) => ({ ...b }))
      : [],
    features: Array.isArray(product.features)
      ? product.features.map((f) => ({ ...f }))
      : [],
    processSteps: Array.isArray(product.processSteps)
      ? product.processSteps.map((p) => ({ ...p }))
      : [],
    roleTabs: hydrateRoleTabs(product),
    videos: Array.isArray(product.videos)
      ? product.videos.map((v) => ({
          ...v,
          extraImages: Array.isArray(v.extraImages) ? [...v.extraImages] : undefined,
        }))
      : [],
    audienceBenefits: Array.isArray(product.audienceBenefits)
      ? product.audienceBenefits.map((group) => ({
          ...group,
          steps: group.steps.map((s) => ({ ...s })),
        }))
      : [],
    sections: ensureSectionConfigs(product.sections),
    storeUrls: { ...product.storeUrls },
    statistics: { ...product.statistics },
  };
}

interface AccordionSectionProps {
  id: string;
  title: string;
  badge?: string;
  open: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}

const PRODUCT_PREVIEW_TARGETS: Record<string, { selector: string; label: string }> = {
  basic: { selector: '#hero', label: 'กำลังแก้ไข: Basic Info / Hero' },
  hero: { selector: '#hero', label: 'กำลังแก้ไข: Hero Section' },
  about: { selector: '#about', label: 'กำลังแก้ไข: About Section' },
  benefits: { selector: '#benefits', label: 'กำลังแก้ไข: Benefits' },
  features: { selector: '#features', label: 'กำลังแก้ไข: Key Features' },
  guide: { selector: '#guide', label: 'กำลังแก้ไข: How It Works' },
  video: { selector: '#video', label: 'กำลังแก้ไข: Video Showcase' },
  advantages: { selector: '#advantages', label: 'กำลังแก้ไข: Why Us / Advantages' },
  download: { selector: '#download', label: 'กำลังแก้ไข: Download & Store' },
  statistics: { selector: '#about', label: 'กำลังแก้ไข: Statistics (สถิติการใช้งาน)' },
  landingCard: { selector: '#products', label: 'กำลังแก้ไข: การ์ดบนหน้าแรก (การ์ดที่แก้ + Published)' },
};

interface ProductSectionModalCtxValue {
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
  renderPreview: (sectionId: string) => React.ReactNode;
}

const ProductSectionModalCtx = createContext<ProductSectionModalCtxValue | null>(null);

const AccordionSection: React.FC<AccordionSectionProps> = ({
  id,
  title,
  badge,
  children,
}) => {
  const ctx = useContext(ProductSectionModalCtx);
  const isEditing = ctx?.editingId === id;
  const isLater = Boolean(ctx?.laterIds.has(id));
  const previewTarget = PRODUCT_PREVIEW_TARGETS[id];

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
            <span>
              {title}{' '}
              {badge ? (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: '#6b7280',
                    marginLeft: 6,
                  }}
                >
                  ({badge})
                </span>
              ) : null}
            </span>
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
          previewTitle={`Product Preview — ${title}`}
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
          previewContent={ctx.renderPreview(id)}
        />
      )}
    </>
  );
};

export const AdminProductEditorPage: React.FC<AdminProductEditorPageProps> = ({
  mode,
  slug,
  currentPath,
  onNavigate,
}) => {
  const [draft, setDraft] = useState<ProductEntity | null>(() => {
    if (mode === 'create') {
      return createEmptyProductDraft(adminProductService.getAllProducts());
    }
    if (slug) {
      const existing = adminProductService.getProductBySlug(slug);
      return existing ? hydrateProductForEditor(existing) : null;
    }
    return null;
  });

  const [initialStatus, setInitialStatus] = useState<ProductStatus>(() => {
    if (mode === 'edit' && slug) {
      return adminProductService.getProductBySlug(slug)?.status ?? 'draft';
    }
    return 'draft';
  });

  const [isDirty, setIsDirty] = useState(false);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split');
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    basic: true,
    hero: true,
    about: false,
    benefits: false,
    features: false,
    guide: false,
    video: false,
    advantages: false,
    download: false,
    navigation: false,
    statistics: false,
    publishing: true,
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  useEffect(() => {
    setFieldErrors({});
    setFeedback(null);
    setIsDirty(false);
    if (mode === 'create') {
      const fresh = createEmptyProductDraft(adminProductService.getAllProducts());
      setDraft(fresh);
      setInitialStatus('draft');
    } else if (slug) {
      const existing = adminProductService.getProductBySlug(slug);
      if (existing) {
        setDraft(hydrateProductForEditor(existing));
        setInitialStatus(existing.status);
      } else {
        setDraft(null);
      }
    }
  }, [mode, slug]);

  const slugDuplicateWarning = useMemo(() => {
    if (!draft || !draft.slug.trim()) return null;
    const taken = adminProductService.isSlugTaken(
      draft.slug,
      mode === 'edit' ? draft.id : undefined
    );
    return taken ? `Slug "${draft.slug.trim().toLowerCase()}" ถูกใช้งานแล้ว กรุณาเปลี่ยนใหม่` : null;
  }, [draft, mode]);

  const [activePreviewSection, setActivePreviewSection] = useState<string>('hero');
  const [editingModalId, setEditingModalId] = useState<string | null>(null);
  const [laterSections, setLaterSections] = useState<Set<string>>(() => new Set());
  const [savingModal, setSavingModal] = useState(false);
  const modalDraftSnapshotRef = useRef<ProductEntity | null>(null);

  const openSectionModal = (id: string) => {
    if (draft) {
      modalDraftSnapshotRef.current = JSON.parse(JSON.stringify(draft)) as ProductEntity;
    }
    if (PRODUCT_PREVIEW_TARGETS[id]) {
      setActivePreviewSection(id);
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
      message: 'เก็บการแก้ไขชั่วคราวไว้แล้ว (Later) — ตรวจสอบภาพรวมด้านขวาแล้วกด "บันทึกการเปลี่ยนแปลง" เพื่อบันทึกทั้งหมด',
    });
  };

  const toggleSection = (id: string) => {
    setOpenSections((prev) => {
      const nextOpen = !prev[id];
      if (nextOpen && PRODUCT_PREVIEW_TARGETS[id]) {
        setActivePreviewSection(id);
      }
      return { ...prev, [id]: nextOpen };
    });
  };

  const updateDraft = (updater: (prev: ProductEntity) => ProductEntity) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return updater(prev);
    });
    setIsDirty(true);
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const performSave = async (): Promise<boolean> => {
    if (!draft) return false;

    setSavingModal(true);
    try {
      const payload: ProductEntity = {
        ...draft,
        slug: draft.slug.trim().toLowerCase(),
        name: draft.name.trim(),
        sections: ensureSectionConfigs(draft.sections),
      };

      const result =
        mode === 'create'
          ? await adminProductService.createProduct(payload)
          : await adminProductService.updateProduct(slug || payload.slug, payload);

      if (!result.ok) {
        setFieldErrors(result.fieldErrors || {});
        setFeedback({ type: 'error', message: result.error });
        if (result.fieldErrors) {
          setOpenSections((prev) => ({
            ...prev,
            basic: Boolean(result.fieldErrors?.name || result.fieldErrors?.slug) || prev.basic,
            hero:
              Boolean(
                result.fieldErrors?.tagline ||
                  result.fieldErrors?.headline ||
                  result.fieldErrors?.description
              ) || prev.hero,
            about:
              Boolean(result.fieldErrors?.aboutTitle || result.fieldErrors?.aboutDescription) ||
              prev.about,
            statistics: Boolean(result.fieldErrors?.['statistics.rating']) || prev.statistics,
            publishing:
              Boolean(result.fieldErrors?.status || result.fieldErrors?.order) || prev.publishing,
          }));
        }
        return false;
      }

      setFieldErrors({});
      setIsDirty(false);
      setLaterSections(new Set());
      setInitialStatus(result.data.status);
      setDraft(hydrateProductForEditor(result.data));
      setFeedback({
        type: 'success',
        message:
          mode === 'create'
            ? `สร้างผลิตภัณฑ์ "${result.data.name}" เรียบร้อยแล้ว`
            : `บันทึกการแก้ไข "${result.data.name}" เรียบร้อยแล้ว`,
      });
      if (mode === 'create' || (slug && result.data.slug !== slug)) {
        onNavigate(`/admin/products/${encodeURIComponent(result.data.slug)}`);
      }
      return true;
    } finally {
      setSavingModal(false);
    }
  };

  const saveNowSectionModal = async () => {
    const ok = await performSave();
    if (ok) {
      modalDraftSnapshotRef.current = null;
      setEditingModalId(null);
    }
  };

  const handleRequestSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;

    const existingProducts = adminProductService.getAllProducts();
    const validation = validateProductEntity(
      draft,
      existingProducts,
      mode === 'edit' ? draft.id : undefined
    );

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setFeedback({
        type: 'error',
        message: 'กรุณาตรวจสอบข้อมูลที่ยังไม่ครบถ้วนหรือซ้ำซ้อนก่อนบันทึก',
      });
      setOpenSections((prev) => ({
        ...prev,
        basic: Boolean(validation.errors.name || validation.errors.slug) || prev.basic,
        hero:
          Boolean(
            validation.errors.tagline ||
              validation.errors.headline ||
              validation.errors.description
          ) || prev.hero,
        about:
          Boolean(validation.errors.aboutTitle || validation.errors.aboutDescription) ||
          prev.about,
        statistics: Boolean(validation.errors['statistics.rating']) || prev.statistics,
        publishing:
          Boolean(validation.errors.status || validation.errors.order) || prev.publishing,
      }));
      return;
    }

    const statusChangedToSensitive =
      (mode === 'create' && (draft.status === 'published' || draft.status === 'archived')) ||
      (mode === 'edit' &&
        draft.status !== initialStatus &&
        (draft.status === 'published' || draft.status === 'archived'));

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
        title="ไม่พบผลิตภัณฑ์ที่ต้องการแก้ไข"
        subtitle={slug ? `Slug: ${slug}` : undefined}
        onNavigate={onNavigate}
        actions={
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/admin/products')}
          >
            ← กลับไปหน้ารายการผลิตภัณฑ์
          </button>
        }
      >
        <div className="admin-card">
          <div className="admin-empty">
            <p>ไม่พบข้อมูลผลิตภัณฑ์สำหรับ slug "{slug}" ในระบบ</p>
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={() => onNavigate('/admin/products')}
            >
              กลับไปหน้ารายการผลิตภัณฑ์
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const layoutClass =
    layoutMode === 'form'
      ? 'admin-editor-layout admin-editor-layout--form-only'
      : layoutMode === 'preview'
        ? 'admin-editor-layout admin-editor-layout--preview-only'
        : 'admin-editor-layout';

  const coreBenefits = draft.coreBenefits ?? [];
  const roleTabs = draft.roleTabs ?? [];
  const videos = draft.videos ?? [];
  const sections = ensureSectionConfigs(draft.sections);

  return (
    <AdminLayout
      currentPath={currentPath}
      title={mode === 'create' ? 'เพิ่มผลิตภัณฑ์ใหม่' : `แก้ไขผลิตภัณฑ์: ${draft.name || slug}`}
      subtitle={
        mode === 'create'
          ? 'กรอกข้อมูลผ่านฟอร์มและดู Live Preview แบบเรียลไทม์ก่อนบันทึก'
          : `Slug: /products/${draft.slug || '—'} · สถานะปัจจุบัน: ${draft.status}`
      }
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/admin/products')}
          >
            ← รายการผลิตภัณฑ์
          </button>
          {mode === 'edit' && initialStatus === 'published' && (
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => onNavigate(`/products/${encodeURIComponent(draft.slug)}`)}
            >
              เปิดหน้าเว็บจริง ↗
            </button>
          )}
          <button
            type="submit"
            form="admin-product-editor-form"
            className="admin-btn admin-btn--primary"
          >
            {mode === 'create' ? 'สร้างผลิตภัณฑ์' : 'บันทึกการเปลี่ยนแปลง'}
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
          <span className={`admin-badge admin-badge--${draft.status}`}>{draft.status}</span>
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
          <ProductSectionModalCtx.Provider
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
                if (PRODUCT_PREVIEW_TARGETS[id]) setActivePreviewSection(id);
              },
              cancelEdit: cancelSectionModal,
              saveLater: saveLaterSectionModal,
              saveNow: saveNowSectionModal,
              renderPreview: (sectionId: string) => {
                if (sectionId === 'landingCard') {
                  const others = adminProductService
                    .getPublishedProducts()
                    .filter((p) => p.id !== draft.id && p.slug !== draft.slug);
                  const publishedCardsForPreview = [...others, draft].sort(
                    (a, b) => a.order - b.order
                  );
                  return (
                    <CorporateLandingPage
                      content={adminLandingService.getPublishedLandingContent()}
                      publishedProducts={publishedCardsForPreview}
                      publishedNews={[]}
                      onNavigate={() => {}}
                      previewMode
                    />
                  );
                }
                return <ProductTemplate product={draft} onNavigate={() => {}} previewMode />;
              },
            }}
          >
          <form
            id="admin-product-editor-form"
            className="admin-editor-form-pane"
            onSubmit={handleRequestSave}
            onFocusCapture={(e) => {
              const panelId = (e.target as HTMLElement | null)
                ?.closest?.('[data-section-panel]')
                ?.getAttribute('data-section-panel');
              if (panelId && PRODUCT_PREVIEW_TARGETS[panelId]) {
                setActivePreviewSection(panelId);
              }
            }}
            noValidate
          >
            {/* 1. Basic Information */}
            <AccordionSection
              id="basic"
              title="1. Basic Information (ข้อมูลพื้นฐาน)"
              open={openSections.basic}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-name">
                    ชื่อผลิตภัณฑ์ (Product Name)<span className="admin-field__required">*</span>
                  </label>
                  <input
                    id="field-name"
                    type="text"
                    className={`admin-input ${fieldErrors.name ? 'admin-input--error' : ''}`}
                    placeholder="เช่น JOB MATCH"
                    value={draft.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      clearFieldError('name');
                      updateDraft((prev) => ({
                        ...prev,
                        name: nextName,
                        slug:
                          mode === 'create' && !prev.slug
                            ? slugifyProductName(nextName)
                            : prev.slug,
                      }));
                    }}
                  />
                  {fieldErrors.name && (
                    <span className="admin-field__error">{fieldErrors.name}</span>
                  )}
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-slug">
                    URL Slug<span className="admin-field__required">*</span>
                  </label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      id="field-slug"
                      type="text"
                      className={`admin-input ${
                        fieldErrors.slug || slugDuplicateWarning ? 'admin-input--error' : ''
                      }`}
                      placeholder="เช่น job-match"
                      value={draft.slug}
                      onChange={(e) => {
                        clearFieldError('slug');
                        updateDraft((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
                      }}
                    />
                    <button
                      type="button"
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      onClick={() => {
                        clearFieldError('slug');
                        updateDraft((prev) => ({
                          ...prev,
                          slug: slugifyProductName(prev.name),
                        }));
                      }}
                    >
                      สร้างจากชื่อ
                    </button>
                  </div>
                  <span className="admin-field__hint">
                    URL หน้าสาธารณะ: <code>/products/{draft.slug || 'your-slug'}</code>
                  </span>
                  {(fieldErrors.slug || slugDuplicateWarning) && (
                    <span className="admin-field__error">
                      {fieldErrors.slug || slugDuplicateWarning}
                    </span>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-themeKey">
                    Theme Key
                  </label>
                  <input
                    id="field-themeKey"
                    type="text"
                    className="admin-input"
                    value={draft.themeKey}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, themeKey: e.target.value }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-themeColor">
                    Theme Color
                  </label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="color"
                      aria-label="เลือกสี Theme Color"
                      value={
                        /^#[0-9a-fA-F]{6}$/.test(draft.themeColor)
                          ? draft.themeColor
                          : '#ffca24'
                      }
                      onChange={(e) =>
                        updateDraft((prev) => ({ ...prev, themeColor: e.target.value }))
                      }
                      style={{
                        width: 42,
                        height: 38,
                        padding: 2,
                        border: '1px solid #d1d5db',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    />
                    <input
                      id="field-themeColor"
                      type="text"
                      className="admin-input"
                      value={draft.themeColor}
                      onChange={(e) =>
                        updateDraft((prev) => ({ ...prev, themeColor: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="admin-field admin-form-grid--full">
                  <span className="admin-field__label">Platform Badges</span>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                    {PLATFORM_PRESETS.map((badge) => {
                      const checked = draft.platformBadges.includes(badge);
                      return (
                        <label key={badge} className="admin-checkbox-row">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              updateDraft((prev) => {
                                const next = e.target.checked
                                  ? [...prev.platformBadges, badge]
                                  : prev.platformBadges.filter((b) => b !== badge);
                                return { ...prev, platformBadges: next };
                              });
                            }}
                          />
                          <span>{badge}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </AccordionSection>

            {/* 2. Hero Section */}
            <AccordionSection
              id="hero"
              title="2. Hero Section"
              open={openSections.hero}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-tagline">
                    Tagline<span className="admin-field__required">*</span>
                  </label>
                  <input
                    id="field-tagline"
                    type="text"
                    className={`admin-input ${fieldErrors.tagline ? 'admin-input--error' : ''}`}
                    value={draft.tagline}
                    onChange={(e) => {
                      clearFieldError('tagline');
                      updateDraft((prev) => ({ ...prev, tagline: e.target.value }));
                    }}
                  />
                  {fieldErrors.tagline && (
                    <span className="admin-field__error">{fieldErrors.tagline}</span>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-headline">
                    Headline<span className="admin-field__required">*</span>
                  </label>
                  <input
                    id="field-headline"
                    type="text"
                    className={`admin-input ${fieldErrors.headline ? 'admin-input--error' : ''}`}
                    value={draft.headline}
                    onChange={(e) => {
                      clearFieldError('headline');
                      updateDraft((prev) => ({ ...prev, headline: e.target.value }));
                    }}
                  />
                  {fieldErrors.headline && (
                    <span className="admin-field__error">{fieldErrors.headline}</span>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-heroHeadlineAccent">
                    Headline Accent (ข้อความเน้น)
                  </label>
                  <input
                    id="field-heroHeadlineAccent"
                    type="text"
                    className="admin-input"
                    value={draft.heroHeadlineAccent || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, heroHeadlineAccent: e.target.value }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-heroCtaText">
                    Hero CTA Text
                  </label>
                  <input
                    id="field-heroCtaText"
                    type="text"
                    className="admin-input"
                    value={draft.heroCtaText || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, heroCtaText: e.target.value }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-heroImage">
                    Hero Image Path / URL
                  </label>
                  <input
                    id="field-heroImage"
                    type="text"
                    className="admin-input"
                    placeholder="/images/products/car-match/hero.png"
                    value={draft.heroImage || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, heroImage: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) => updateDraft((prev) => ({ ...prev, heroImage: url }))}
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-description">
                    คำอธิบาย (Description)<span className="admin-field__required">*</span>
                  </label>
                  <textarea
                    id="field-description"
                    className={`admin-textarea ${
                      fieldErrors.description ? 'admin-textarea--error' : ''
                    }`}
                    value={draft.description}
                    onChange={(e) => {
                      clearFieldError('description');
                      updateDraft((prev) => ({ ...prev, description: e.target.value }));
                    }}
                  />
                  {fieldErrors.description && (
                    <span className="admin-field__error">{fieldErrors.description}</span>
                  )}
                </div>
              </div>
            </AccordionSection>

            {/* 3. About Section */}
            <AccordionSection
              id="about"
              title="3. About Section (เกี่ยวกับผลิตภัณฑ์)"
              open={openSections.about}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-aboutEyebrow">
                    About Eyebrow
                  </label>
                  <input
                    id="field-aboutEyebrow"
                    type="text"
                    className="admin-input"
                    value={draft.aboutEyebrow || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, aboutEyebrow: e.target.value }))
                    }
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-aboutTitle">
                    About Title<span className="admin-field__required">*</span>
                  </label>
                  <input
                    id="field-aboutTitle"
                    type="text"
                    className={`admin-input ${fieldErrors.aboutTitle ? 'admin-input--error' : ''}`}
                    value={draft.aboutTitle}
                    onChange={(e) => {
                      clearFieldError('aboutTitle');
                      updateDraft((prev) => ({ ...prev, aboutTitle: e.target.value }));
                    }}
                  />
                  {fieldErrors.aboutTitle && (
                    <span className="admin-field__error">{fieldErrors.aboutTitle}</span>
                  )}
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-aboutDescription">
                    About Description<span className="admin-field__required">*</span>
                  </label>
                  <textarea
                    id="field-aboutDescription"
                    className={`admin-textarea ${
                      fieldErrors.aboutDescription ? 'admin-textarea--error' : ''
                    }`}
                    value={draft.aboutDescription}
                    onChange={(e) => {
                      clearFieldError('aboutDescription');
                      updateDraft((prev) => ({ ...prev, aboutDescription: e.target.value }));
                    }}
                  />
                  {fieldErrors.aboutDescription && (
                    <span className="admin-field__error">{fieldErrors.aboutDescription}</span>
                  )}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-aboutImage">
                    Logo / About Image
                  </label>
                  <input
                    id="field-aboutImage"
                    type="text"
                    className="admin-input"
                    value={draft.aboutImage || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, aboutImage: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) => updateDraft((prev) => ({ ...prev, aboutImage: url }))}
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-overviewPhoneImage">
                    Overview Phone Showcase Image
                  </label>
                  <input
                    id="field-overviewPhoneImage"
                    type="text"
                    className="admin-input"
                    value={draft.overviewPhoneImage || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, overviewPhoneImage: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) =>
                      updateDraft((prev) => ({ ...prev, overviewPhoneImage: url }))
                    }
                  />
                </div>
              </div>
            </AccordionSection>

            {/* 4. Benefits */}
            <AccordionSection
              id="benefits"
              title="4. Benefits (จุดเด่นหลัก)"
              badge={`${coreBenefits.length} รายการ`}
              open={openSections.benefits}
              onToggle={toggleSection}
            >
              <div className="admin-field">
                <label className="admin-field__label" htmlFor="field-benefitsHeadline">
                  Benefits Headline
                </label>
                <input
                  id="field-benefitsHeadline"
                  type="text"
                  className="admin-input"
                  value={draft.benefitsHeadline || ''}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, benefitsHeadline: e.target.value }))
                  }
                />
              </div>

              {coreBenefits.map((benefit, idx) => (
                <div key={benefit.id} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">Benefit #{idx + 1}</span>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          coreBenefits: (prev.coreBenefits ?? []).filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      ลบ
                    </button>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">หัวข้อ</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={benefit.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: ProductBenefitItem[] = [...(prev.coreBenefits ?? [])];
                            next[idx] = { ...next[idx], title: val };
                            return { ...prev, coreBenefits: next };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field admin-form-grid--full">
                      <IconPickerField
                        label="ไอคอน (Preset / .SVG / URL)"
                        value={benefit.iconName || 'search'}
                        onChange={(val) => {
                          updateDraft((prev) => {
                            const next: ProductBenefitItem[] = [...(prev.coreBenefits ?? [])];
                            next[idx] = { ...next[idx], iconName: val };
                            return { ...prev, coreBenefits: next };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field admin-form-grid--full">
                      <label className="admin-field__label">รายละเอียด</label>
                      <textarea
                        className="admin-textarea"
                        value={benefit.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: ProductBenefitItem[] = [...(prev.coreBenefits ?? [])];
                            next[idx] = { ...next[idx], description: val };
                            return { ...prev, coreBenefits: next };
                          });
                        }}
                      />
                    </div>
                    <label className="admin-checkbox-row admin-form-grid--full">
                      <input
                        type="checkbox"
                        checked={Boolean(benefit.isAccent)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          updateDraft((prev) => {
                            const next: ProductBenefitItem[] = [...(prev.coreBenefits ?? [])];
                            next[idx] = { ...next[idx], isAccent: checked };
                            return { ...prev, coreBenefits: next };
                          });
                        }}
                      />
                      <span>ไฮไลต์การ์ดนี้ด้วยสี Accent</span>
                    </label>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    coreBenefits: [
                      ...(prev.coreBenefits ?? []),
                      {
                        id: `benefit-${Date.now().toString(36)}`,
                        iconName: 'search',
                        title: 'จุดเด่นใหม่',
                        description: 'คำอธิบายจุดเด่นของผลิตภัณฑ์',
                        isAccent: false,
                      },
                    ],
                  }))
                }
              >
                ＋ เพิ่ม Benefit
              </button>
            </AccordionSection>

            {/* 5. Features */}
            <AccordionSection
              id="features"
              title="5. Features (ฟีเจอร์หลัก)"
              badge={`${draft.features.length} รายการ`}
              open={openSections.features}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-featuresEyebrow">
                    Features Eyebrow
                  </label>
                  <input
                    id="field-featuresEyebrow"
                    type="text"
                    className="admin-input"
                    value={draft.featuresEyebrow || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, featuresEyebrow: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-featuresTitle">
                    Features Title
                  </label>
                  <input
                    id="field-featuresTitle"
                    type="text"
                    className="admin-input"
                    value={draft.featuresTitle || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, featuresTitle: e.target.value }))
                    }
                  />
                </div>
              </div>

              {draft.features.map((feat, idx) => (
                <div key={feat.id} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">Feature #{idx + 1}</span>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          features: prev.features.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      ลบ
                    </button>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">ชื่อฟีเจอร์</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={feat.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: ProductFeature[] = [...prev.features];
                            next[idx] = { ...next[idx], title: val };
                            return { ...prev, features: next };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field admin-form-grid--full">
                      <IconPickerField
                        label="ไอคอน (Preset / .SVG / URL)"
                        value={String(feat.iconName || 'search')}
                        onChange={(val) => {
                          updateDraft((prev) => {
                            const next: ProductFeature[] = [...prev.features];
                            next[idx] = { ...next[idx], iconName: val };
                            return { ...prev, features: next };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field admin-form-grid--full">
                      <label className="admin-field__label">คำอธิบายฟีเจอร์</label>
                      <textarea
                        className="admin-textarea"
                        value={feat.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: ProductFeature[] = [...prev.features];
                            next[idx] = { ...next[idx], description: val };
                            return { ...prev, features: next };
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    features: [
                      ...prev.features,
                      {
                        id: `feat-${Date.now().toString(36)}`,
                        iconName: 'search',
                        title: 'ฟีเจอร์ใหม่',
                        description: 'รายละเอียดการทำงานของฟีเจอร์',
                      },
                    ],
                  }))
                }
              >
                ＋ เพิ่ม Feature
              </button>
            </AccordionSection>

            {/* 6. How It Works / Guide */}
            <AccordionSection
              id="guide"
              title="6. How It Works / Guide (ขั้นตอนการใช้งาน)"
              badge={`${roleTabs.length} Role Tabs`}
              open={openSections.guide}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-roleGuideEyebrow">
                    Guide Eyebrow
                  </label>
                  <input
                    id="field-roleGuideEyebrow"
                    type="text"
                    className="admin-input"
                    value={draft.roleGuideEyebrow || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, roleGuideEyebrow: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-roleGuideTitle">
                    Guide Title
                  </label>
                  <input
                    id="field-roleGuideTitle"
                    type="text"
                    className="admin-input"
                    value={draft.roleGuideTitle || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, roleGuideTitle: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-roleGuideSelectorLabel">
                    Role Selector Label
                  </label>
                  <input
                    id="field-roleGuideSelectorLabel"
                    type="text"
                    className="admin-input"
                    value={draft.roleGuideSelectorLabel || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, roleGuideSelectorLabel: e.target.value }))
                    }
                  />
                </div>
              </div>

              {roleTabs.map((tab, tabIdx) => (
                <div key={`${tab.key}-${tabIdx}`} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">
                      Role Tab #{tabIdx + 1}: {tab.tabLabel}
                    </span>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          roleTabs: (prev.roleTabs ?? []).filter((_, i) => i !== tabIdx),
                        }))
                      }
                    >
                      ลบ Tab
                    </button>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">Key (ภาษาอังกฤษ)</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={tab.key}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next = [...(prev.roleTabs ?? [])];
                            next[tabIdx] = { ...next[tabIdx], key: val };
                            return { ...prev, roleTabs: next };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label className="admin-field__label">ชื่อปุ่ม Tab</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={tab.tabLabel}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next = [...(prev.roleTabs ?? [])];
                            next[tabIdx] = { ...next[tabIdx], tabLabel: val };
                            return { ...prev, roleTabs: next };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field admin-form-grid--full">
                      <label className="admin-field__label">หัวข้อส่วนนี้ (Heading)</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={tab.heading}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next = [...(prev.roleTabs ?? [])];
                            next[tabIdx] = { ...next[tabIdx], heading: val };
                            return { ...prev, roleTabs: next };
                          });
                        }}
                      />
                    </div>
                  </div>

                  {tab.steps.map((step, stepIdx) => (
                    <div
                      key={`${tab.key}-step-${stepIdx}`}
                      style={{
                        border: '1px dashed #d1d5db',
                        borderRadius: 8,
                        padding: 10,
                        backgroundColor: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div className="admin-repeater-item__head">
                        <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                          Step {step.step || stepIdx + 1}
                        </span>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            updateDraft((prev) => {
                              const nextTabs = [...(prev.roleTabs ?? [])];
                              nextTabs[tabIdx] = {
                                ...nextTabs[tabIdx],
                                steps: nextTabs[tabIdx].steps.filter((_, i) => i !== stepIdx),
                              };
                              return { ...prev, roleTabs: nextTabs };
                            })
                          }
                        >
                          ลบ Step
                        </button>
                      </div>
                      <div className="admin-form-grid">
                        <div className="admin-field">
                          <label className="admin-field__label">เลข Step</label>
                          <input
                            type="text"
                            className="admin-input"
                            value={step.step}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const nextTabs = [...(prev.roleTabs ?? [])];
                                const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                nextSteps[stepIdx] = { ...nextSteps[stepIdx], step: val };
                                nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                return { ...prev, roleTabs: nextTabs };
                              });
                            }}
                          />
                        </div>
                        <div className="admin-field">
                          <label className="admin-field__label">ชื่อขั้นตอน</label>
                          <input
                            type="text"
                            className="admin-input"
                            value={step.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const nextTabs = [...(prev.roleTabs ?? [])];
                                const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                nextSteps[stepIdx] = { ...nextSteps[stepIdx], title: val };
                                nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                return { ...prev, roleTabs: nextTabs };
                              });
                            }}
                          />
                        </div>
                        <div className="admin-field">
                          <label className="admin-field__label">ภาพประกอบหลัก (Image)</label>
                          <input
                            type="text"
                            className="admin-input"
                            value={step.image}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const nextTabs = [...(prev.roleTabs ?? [])];
                                const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                nextSteps[stepIdx] = { ...nextSteps[stepIdx], image: val };
                                nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                return { ...prev, roleTabs: nextTabs };
                              });
                            }}
                          />
                          <MediaUploadButton
                            kind="image"
                            onUploaded={(url) => {
                              updateDraft((prev) => {
                                const nextTabs = [...(prev.roleTabs ?? [])];
                                const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                nextSteps[stepIdx] = { ...nextSteps[stepIdx], image: url };
                                nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                return { ...prev, roleTabs: nextTabs };
                              });
                            }}
                          />
                        </div>
                        <div className="admin-field">
                          <label className="admin-field__label">ภาพหน้าจอเสริม (Screenshots)</label>
                          <input
                            type="text"
                            className="admin-input"
                            value={step.screenshotsImage || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const nextTabs = [...(prev.roleTabs ?? [])];
                                const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                nextSteps[stepIdx] = {
                                  ...nextSteps[stepIdx],
                                  screenshotsImage: val,
                                };
                                nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                return { ...prev, roleTabs: nextTabs };
                              });
                            }}
                          />
                          <MediaUploadButton
                            kind="image"
                            onUploaded={(url) => {
                              updateDraft((prev) => {
                                const nextTabs = [...(prev.roleTabs ?? [])];
                                const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                nextSteps[stepIdx] = {
                                  ...nextSteps[stepIdx],
                                  screenshotsImage: url,
                                };
                                nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                return { ...prev, roleTabs: nextTabs };
                              });
                            }}
                          />
                        </div>

                        <div className="admin-field admin-form-grid--full">
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8,
                              flexWrap: 'wrap',
                              marginBottom: 6,
                            }}
                          >
                            <label className="admin-field__label" style={{ margin: 0 }}>
                              รูปเสริมเพิ่มเติม ({(step.extraImages ?? []).length} รูป)
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <select
                                className="admin-select"
                                style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                                value={step.extraImagesLayout ?? 'row'}
                                onChange={(e) => {
                                  const layout = e.target.value as 'row' | 'column';
                                  updateDraft((prev) => {
                                    const nextTabs = [...(prev.roleTabs ?? [])];
                                    const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                    nextSteps[stepIdx] = {
                                      ...nextSteps[stepIdx],
                                      extraImagesLayout: layout,
                                    };
                                    nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                    return { ...prev, roleTabs: nextTabs };
                                  });
                                }}
                              >
                                <option value="row">เรียงแนวนอน (Row)</option>
                                <option value="column">เรียงแนวตั้ง (Column)</option>
                              </select>
                              <button
                                type="button"
                                className="admin-btn admin-btn--secondary admin-btn--sm"
                                onClick={() =>
                                  updateDraft((prev) => {
                                    const nextTabs = [...(prev.roleTabs ?? [])];
                                    const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                    nextSteps[stepIdx] = {
                                      ...nextSteps[stepIdx],
                                      extraImages: [...(nextSteps[stepIdx].extraImages ?? []), ''],
                                    };
                                    nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                    return { ...prev, roleTabs: nextTabs };
                                  })
                                }
                              >
                                ＋ เพิ่มรูปเสริม
                              </button>
                            </div>
                          </div>

                          {(step.extraImages ?? []).map((extraUrl, extraIdx) => (
                            <div
                              key={`extra-${extraIdx}`}
                              style={{
                                border: '1px solid #e5e5e0',
                                borderRadius: 6,
                                padding: 8,
                                marginBottom: 6,
                                backgroundColor: '#fafaf8',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  marginBottom: 6,
                                }}
                              >
                                <span style={{ fontSize: 12, fontWeight: 600 }}>
                                  รูปเสริม #{extraIdx + 1}
                                </span>
                                <div style={{ display: 'flex', gap: 4 }}>
                                  <button
                                    type="button"
                                    className="admin-btn admin-btn--secondary admin-btn--sm"
                                    disabled={extraIdx === 0}
                                    onClick={() =>
                                      updateDraft((prev) => {
                                        const nextTabs = [...(prev.roleTabs ?? [])];
                                        const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                        const arr = [...(nextSteps[stepIdx].extraImages ?? [])];
                                        const [moved] = arr.splice(extraIdx, 1);
                                        arr.splice(extraIdx - 1, 0, moved);
                                        nextSteps[stepIdx] = { ...nextSteps[stepIdx], extraImages: arr };
                                        nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                        return { ...prev, roleTabs: nextTabs };
                                      })
                                    }
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-btn admin-btn--secondary admin-btn--sm"
                                    disabled={extraIdx === (step.extraImages ?? []).length - 1}
                                    onClick={() =>
                                      updateDraft((prev) => {
                                        const nextTabs = [...(prev.roleTabs ?? [])];
                                        const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                        const arr = [...(nextSteps[stepIdx].extraImages ?? [])];
                                        const [moved] = arr.splice(extraIdx, 1);
                                        arr.splice(extraIdx + 1, 0, moved);
                                        nextSteps[stepIdx] = { ...nextSteps[stepIdx], extraImages: arr };
                                        nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                        return { ...prev, roleTabs: nextTabs };
                                      })
                                    }
                                  >
                                    ↓
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-btn admin-btn--danger admin-btn--sm"
                                    onClick={() =>
                                      updateDraft((prev) => {
                                        const nextTabs = [...(prev.roleTabs ?? [])];
                                        const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                        const arr = (nextSteps[stepIdx].extraImages ?? []).filter(
                                          (_, i) => i !== extraIdx
                                        );
                                        nextSteps[stepIdx] = { ...nextSteps[stepIdx], extraImages: arr };
                                        nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                        return { ...prev, roleTabs: nextTabs };
                                      })
                                    }
                                  >
                                    ลบ
                                  </button>
                                </div>
                              </div>
                              <input
                                type="text"
                                className="admin-input"
                                placeholder="/uploads/... หรือ /images/..."
                                value={extraUrl}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  updateDraft((prev) => {
                                    const nextTabs = [...(prev.roleTabs ?? [])];
                                    const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                    const arr = [...(nextSteps[stepIdx].extraImages ?? [])];
                                    arr[extraIdx] = val;
                                    nextSteps[stepIdx] = { ...nextSteps[stepIdx], extraImages: arr };
                                    nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                    return { ...prev, roleTabs: nextTabs };
                                  });
                                }}
                              />
                              <MediaUploadButton
                                kind="image"
                                onUploaded={(url) => {
                                  updateDraft((prev) => {
                                    const nextTabs = [...(prev.roleTabs ?? [])];
                                    const nextSteps: RoleGuideStep[] = [...nextTabs[tabIdx].steps];
                                    const arr = [...(nextSteps[stepIdx].extraImages ?? [])];
                                    arr[extraIdx] = url;
                                    nextSteps[stepIdx] = { ...nextSteps[stepIdx], extraImages: arr };
                                    nextTabs[tabIdx] = { ...nextTabs[tabIdx], steps: nextSteps };
                                    return { ...prev, roleTabs: nextTabs };
                                  });
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary admin-btn--sm"
                    onClick={() =>
                      updateDraft((prev) => {
                        const nextTabs = [...(prev.roleTabs ?? [])];
                        const nextStepNum = String(nextTabs[tabIdx].steps.length + 1).padStart(
                          2,
                          '0'
                        );
                        nextTabs[tabIdx] = {
                          ...nextTabs[tabIdx],
                          steps: [
                            ...nextTabs[tabIdx].steps,
                            {
                              step: nextStepNum,
                              title: `ขั้นตอนที่ ${nextStepNum}`,
                              description: 'รายละเอียดขั้นตอนการใช้งาน',
                              image: '/images/products/car-match/guide/buyer/step-1.png',
                            },
                          ],
                        };
                        return { ...prev, roleTabs: nextTabs };
                      })
                    }
                  >
                    ＋ เพิ่ม Step ใน {tab.tabLabel}
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    roleTabs: [
                      ...(prev.roleTabs ?? []),
                      {
                        key: `role-${Date.now().toString(36)}`,
                        tabLabel: 'บทบาทใหม่',
                        heading: 'สำหรับผู้ใช้งาน',
                        steps: [
                          {
                            step: '01',
                            title: 'เริ่มต้นใช้งาน',
                            description: 'คำอธิบายขั้นตอนแรก',
                            image: '/images/products/car-match/guide/buyer/step-1.png',
                          },
                        ],
                      },
                    ],
                  }))
                }
              >
                ＋ เพิ่ม Role Tab
              </button>
            </AccordionSection>

            {/* 7. Video */}
            <AccordionSection
              id="video"
              title="7. Video (วิดีโอแนะนำ)"
              badge={`${videos.length} วิดีโอ`}
              open={openSections.video}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-videoEyebrow">
                    Video Eyebrow
                  </label>
                  <input
                    id="field-videoEyebrow"
                    type="text"
                    className="admin-input"
                    value={draft.videoEyebrow || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, videoEyebrow: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-videoArtworkImage">
                    Video Artwork / Thumbnail Path
                  </label>
                  <input
                    id="field-videoArtworkImage"
                    type="text"
                    className="admin-input"
                    value={draft.videoArtworkImage || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, videoArtworkImage: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) =>
                      updateDraft((prev) => ({ ...prev, videoArtworkImage: url }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-videoUrl">
                    Primary Video URL (MP4 / Embed)
                  </label>
                  <input
                    id="field-videoUrl"
                    type="text"
                    className="admin-input"
                    value={draft.videoUrl || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, videoUrl: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="video"
                    onUploaded={(url) => updateDraft((prev) => ({ ...prev, videoUrl: url }))}
                  />
                </div>
              </div>

              {videos.map((vid, idx) => {
                const postType = vid.postType ?? 'video_only';
                const mediaType = vid.mediaType ?? 'video';
                const moveVideo = (targetIdx: number) => {
                  updateDraft((prev) => {
                    const list = [...(prev.videos ?? [])];
                    if (targetIdx < 0 || targetIdx >= list.length) return prev;
                    const [moved] = list.splice(idx, 1);
                    list.splice(targetIdx, 0, moved);
                    return { ...prev, videos: list };
                  });
                };

                return (
                  <div key={vid.id} className="admin-repeater-item">
                    <div className="admin-repeater-item__head">
                      <span className="admin-repeater-item__title">
                        #{idx + 1}{' '}
                        {postType === 'media_post'
                          ? mediaType === 'image'
                            ? 'โพสต์รูปภาพ + แคปชั่น'
                            : 'โพสต์วิดีโอ + แคปชั่น'
                          : 'วิดีโออย่างเดียว'}
                      </span>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <button
                          type="button"
                          className="admin-btn admin-btn--secondary admin-btn--sm"
                          disabled={idx === 0}
                          title="เลื่อนขึ้น"
                          onClick={() => moveVideo(idx - 1)}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--secondary admin-btn--sm"
                          disabled={idx === videos.length - 1}
                          title="เลื่อนลง"
                          onClick={() => moveVideo(idx + 1)}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              videos: (prev.videos ?? []).filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          ลบ
                        </button>
                      </div>
                    </div>

                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label className="admin-field__label">รูปแบบโพสต์</label>
                        <select
                          className="admin-select"
                          value={postType}
                          onChange={(e) => {
                            const nextType = e.target.value as 'video_only' | 'media_post';
                            updateDraft((prev) => {
                              const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                              next[idx] = {
                                ...next[idx],
                                postType: nextType,
                                mediaType: next[idx].mediaType ?? 'video',
                              };
                              return { ...prev, videos: next };
                            });
                          }}
                        >
                          <option value="video_only">วิดีโออย่างเดียว (แบบเดิม)</option>
                          <option value="media_post">โพสต์ รูป/วิดีโอ + แคปชั่น</option>
                        </select>
                      </div>

                      {postType === 'media_post' && (
                        <div className="admin-field">
                          <label className="admin-field__label">ชนิดสื่อของโพสต์</label>
                          <select
                            className="admin-select"
                            value={mediaType}
                            onChange={(e) => {
                              const nextMedia = e.target.value as 'image' | 'video';
                              updateDraft((prev) => {
                                const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                next[idx] = { ...next[idx], mediaType: nextMedia };
                                return { ...prev, videos: next };
                              });
                            }}
                          >
                            <option value="image">รูปภาพ (Image)</option>
                            <option value="video">วิดีโอ (Video)</option>
                          </select>
                        </div>
                      )}

                      <div className="admin-field admin-form-grid--full">
                        <label className="admin-field__label">
                          {postType === 'media_post' ? 'หัวข้อโพสต์ (Title)' : 'ชื่อวิดีโอ'}
                        </label>
                        <input
                          type="text"
                          className="admin-input"
                          value={vid.title || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => {
                              const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                              next[idx] = { ...next[idx], title: val };
                              return { ...prev, videos: next };
                            });
                          }}
                        />
                      </div>

                      {postType === 'media_post' && mediaType === 'image' ? (
                        <div className="admin-field admin-form-grid--full">
                          <label className="admin-field__label">รูปภาพหลัก (Image URL)</label>
                          <input
                            type="text"
                            className="admin-input"
                            placeholder="/uploads/... หรือ /images/..."
                            value={vid.imageUrl || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                next[idx] = { ...next[idx], imageUrl: val };
                                return { ...prev, videos: next };
                              });
                            }}
                          />
                          <MediaUploadButton
                            kind="image"
                            onUploaded={(url) => {
                              updateDraft((prev) => {
                                const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                next[idx] = { ...next[idx], imageUrl: url };
                                return { ...prev, videos: next };
                              });
                            }}
                          />

                          <div
                            style={{
                              marginTop: 14,
                              paddingTop: 12,
                              borderTop: '1px dashed #e5e7eb',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 8,
                                marginBottom: 8,
                              }}
                            >
                              <label className="admin-field__label" style={{ margin: 0 }}>
                                รูปภาพเพิ่มเติมในโพสต์นี้ ({(vid.extraImages ?? []).length} รูป)
                              </label>
                              <button
                                type="button"
                                className="admin-btn admin-btn--secondary admin-btn--sm"
                                onClick={() =>
                                  updateDraft((prev) => {
                                    const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                    next[idx] = {
                                      ...next[idx],
                                      extraImages: [...(next[idx].extraImages ?? []), ''],
                                    };
                                    return { ...prev, videos: next };
                                  })
                                }
                              >
                                ＋ เพิ่มรูปในโพสต์
                              </button>
                            </div>

                            {(vid.extraImages ?? []).map((extraImg, extraIdx) => (
                              <div
                                key={`vid-${vid.id}-extra-${extraIdx}`}
                                style={{
                                  border: '1px solid #e5e7eb',
                                  borderRadius: 8,
                                  padding: 10,
                                  marginBottom: 8,
                                  backgroundColor: '#fafaf8',
                                }}
                              >
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: 6,
                                  }}
                                >
                                  <span style={{ fontSize: 12, fontWeight: 600 }}>
                                    รูปที่ {extraIdx + 2}
                                  </span>
                                  <div style={{ display: 'flex', gap: 4 }}>
                                    <button
                                      type="button"
                                      className="admin-btn admin-btn--secondary admin-btn--sm"
                                      disabled={extraIdx === 0}
                                      onClick={() =>
                                        updateDraft((prev) => {
                                          const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                          const arr = [...(next[idx].extraImages ?? [])];
                                          if (extraIdx <= 0) return prev;
                                          [arr[extraIdx - 1], arr[extraIdx]] = [
                                            arr[extraIdx],
                                            arr[extraIdx - 1],
                                          ];
                                          next[idx] = { ...next[idx], extraImages: arr };
                                          return { ...prev, videos: next };
                                        })
                                      }
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      className="admin-btn admin-btn--secondary admin-btn--sm"
                                      disabled={extraIdx === (vid.extraImages ?? []).length - 1}
                                      onClick={() =>
                                        updateDraft((prev) => {
                                          const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                          const arr = [...(next[idx].extraImages ?? [])];
                                          if (extraIdx >= arr.length - 1) return prev;
                                          [arr[extraIdx + 1], arr[extraIdx]] = [
                                            arr[extraIdx],
                                            arr[extraIdx + 1],
                                          ];
                                          next[idx] = { ...next[idx], extraImages: arr };
                                          return { ...prev, videos: next };
                                        })
                                      }
                                    >
                                      ↓
                                    </button>
                                    <button
                                      type="button"
                                      className="admin-btn admin-btn--danger admin-btn--sm"
                                      onClick={() =>
                                        updateDraft((prev) => {
                                          const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                          const arr = (next[idx].extraImages ?? []).filter(
                                            (_, i) => i !== extraIdx
                                          );
                                          next[idx] = { ...next[idx], extraImages: arr };
                                          return { ...prev, videos: next };
                                        })
                                      }
                                    >
                                      ลบ
                                    </button>
                                  </div>
                                </div>
                                <input
                                  type="text"
                                  className="admin-input"
                                  placeholder="/uploads/... หรือ /images/..."
                                  value={extraImg}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    updateDraft((prev) => {
                                      const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                      const arr = [...(next[idx].extraImages ?? [])];
                                      arr[extraIdx] = val;
                                      next[idx] = { ...next[idx], extraImages: arr };
                                      return { ...prev, videos: next };
                                    });
                                  }}
                                />
                                <MediaUploadButton
                                  kind="image"
                                  onUploaded={(url) => {
                                    updateDraft((prev) => {
                                      const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                      const arr = [...(next[idx].extraImages ?? [])];
                                      arr[extraIdx] = url;
                                      next[idx] = { ...next[idx], extraImages: arr };
                                      return { ...prev, videos: next };
                                    });
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="admin-field">
                            <label className="admin-field__label">Video URL</label>
                            <input
                              type="text"
                              className="admin-input"
                              value={vid.url || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateDraft((prev) => {
                                  const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                  next[idx] = { ...next[idx], url: val };
                                  return { ...prev, videos: next };
                                });
                              }}
                            />
                            <MediaUploadButton
                              kind="video"
                              onUploaded={(url) => {
                                updateDraft((prev) => {
                                  const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                  next[idx] = { ...next[idx], url };
                                  return { ...prev, videos: next };
                                });
                              }}
                            />
                          </div>
                          <div className="admin-field">
                            <label className="admin-field__label">Thumbnail URL</label>
                            <input
                              type="text"
                              className="admin-input"
                              value={vid.thumbnail || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateDraft((prev) => {
                                  const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                  next[idx] = { ...next[idx], thumbnail: val };
                                  return { ...prev, videos: next };
                                });
                              }}
                            />
                            <MediaUploadButton
                              kind="image"
                              onUploaded={(url) => {
                                updateDraft((prev) => {
                                  const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                  next[idx] = { ...next[idx], thumbnail: url };
                                  return { ...prev, videos: next };
                                });
                              }}
                            />
                          </div>
                        </>
                      )}

                      {postType === 'media_post' && (
                        <div className="admin-field admin-form-grid--full">
                          <label className="admin-field__label">แคปชั่น (Caption)</label>
                          <textarea
                            className="admin-textarea"
                            rows={3}
                            placeholder="เขียนรายละเอียดหรือคำอธิบายประกอบโพสต์..."
                            value={vid.caption || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateDraft((prev) => {
                                const next: ProductVideoItem[] = [...(prev.videos ?? [])];
                                next[idx] = { ...next[idx], caption: val };
                                return { ...prev, videos: next };
                              });
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      videos: [
                        ...(prev.videos ?? []),
                        {
                          id: `vid-${Date.now().toString(36)}`,
                          postType: 'video_only',
                          mediaType: 'video',
                          title: 'วิดีโอแนะนำผลิตภัณฑ์',
                          url: '',
                          thumbnail: prev.videoArtworkImage || '',
                        },
                      ],
                    }))
                  }
                >
                  ＋ เพิ่มวิดีโอ (แบบเดิม)
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary admin-btn--sm"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      videos: [
                        ...(prev.videos ?? []),
                        {
                          id: `post-${Date.now().toString(36)}`,
                          postType: 'media_post',
                          mediaType: 'image',
                          title: 'ไฮไลต์การใช้งาน',
                          caption: '',
                          imageUrl: '',
                          url: '',
                          thumbnail: '',
                        },
                      ],
                    }))
                  }
                >
                  ＋ เพิ่มโพสต์ (รูป/วิดีโอ + แคปชั่น)
                </button>
              </div>
            </AccordionSection>

            {/* 8. Advantages */}
            <AccordionSection
              id="advantages"
              title="8. Advantages (ข้อดี / กลุ่มเป้าหมาย)"
              badge={`${draft.audienceBenefits.length} กลุ่ม`}
              open={openSections.advantages}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-whyEyebrow">
                    Why Eyebrow
                  </label>
                  <input
                    id="field-whyEyebrow"
                    type="text"
                    className="admin-input"
                    value={draft.whyEyebrow || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, whyEyebrow: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-whyTitle">
                    Why Title
                  </label>
                  <input
                    id="field-whyTitle"
                    type="text"
                    className="admin-input"
                    value={draft.whyTitle || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, whyTitle: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-whyDescription">
                    Why Description
                  </label>
                  <textarea
                    id="field-whyDescription"
                    className="admin-textarea"
                    value={draft.whyDescription || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, whyDescription: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-advantagesPhoneImage">
                    Advantages Showcase Image
                  </label>
                  <input
                    id="field-advantagesPhoneImage"
                    type="text"
                    className="admin-input"
                    value={draft.advantagesPhoneImage || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, advantagesPhoneImage: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) =>
                      updateDraft((prev) => ({ ...prev, advantagesPhoneImage: url }))
                    }
                  />
                </div>
              </div>

              {draft.audienceBenefits.map((group, gIdx) => (
                <div key={`aud-${gIdx}`} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">
                      กลุ่มเป้าหมาย #{gIdx + 1}
                    </span>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          audienceBenefits: prev.audienceBenefits.filter((_, i) => i !== gIdx),
                        }))
                      }
                    >
                      ลบกลุ่ม
                    </button>
                  </div>
                  <div className="admin-field">
                    <label className="admin-field__label">ชื่อกลุ่มเป้าหมาย</label>
                    <input
                      type="text"
                      className="admin-input"
                      value={group.targetAudience}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => {
                          const next: AudienceBenefitGroup[] = [...prev.audienceBenefits];
                          next[gIdx] = { ...next[gIdx], targetAudience: val };
                          return { ...prev, audienceBenefits: next };
                        });
                      }}
                    />
                  </div>

                  {group.steps.map((item, sIdx) => (
                    <div
                      key={`aud-${gIdx}-item-${sIdx}`}
                      style={{
                        border: '1px dashed #d1d5db',
                        borderRadius: 8,
                        padding: 10,
                        backgroundColor: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div className="admin-repeater-item__head">
                        <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                          ข้อดี #{sIdx + 1}
                        </span>
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            updateDraft((prev) => {
                              const next: AudienceBenefitGroup[] = [...prev.audienceBenefits];
                              next[gIdx] = {
                                ...next[gIdx],
                                steps: next[gIdx].steps.filter((_, i) => i !== sIdx),
                              };
                              return { ...prev, audienceBenefits: next };
                            })
                          }
                        >
                          ลบ
                        </button>
                      </div>
                      <input
                        type="text"
                        className="admin-input"
                        placeholder="หัวข้อข้อดี"
                        value={item.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: AudienceBenefitGroup[] = [...prev.audienceBenefits];
                            const nextSteps = [...next[gIdx].steps];
                            nextSteps[sIdx] = { ...nextSteps[sIdx], title: val };
                            next[gIdx] = { ...next[gIdx], steps: nextSteps };
                            return { ...prev, audienceBenefits: next };
                          });
                        }}
                      />
                      <textarea
                        className="admin-textarea"
                        placeholder="รายละเอียดข้อดี"
                        value={item.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next: AudienceBenefitGroup[] = [...prev.audienceBenefits];
                            const nextSteps = [...next[gIdx].steps];
                            nextSteps[sIdx] = { ...nextSteps[sIdx], description: val };
                            next[gIdx] = { ...next[gIdx], steps: nextSteps };
                            return { ...prev, audienceBenefits: next };
                          });
                        }}
                      />
                    </div>
                  ))}

                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary admin-btn--sm"
                    onClick={() =>
                      updateDraft((prev) => {
                        const next: AudienceBenefitGroup[] = [...prev.audienceBenefits];
                        next[gIdx] = {
                          ...next[gIdx],
                          steps: [
                            ...next[gIdx].steps,
                            { title: 'ข้อดีใหม่', description: 'รายละเอียดข้อดี' },
                          ],
                        };
                        return { ...prev, audienceBenefits: next };
                      })
                    }
                  >
                    ＋ เพิ่มข้อดีในกลุ่มนี้
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    audienceBenefits: [
                      ...prev.audienceBenefits,
                      {
                        targetAudience: 'กลุ่มเป้าหมายใหม่',
                        steps: [{ title: 'ข้อดีหลัก', description: 'คำอธิบายข้อดี' }],
                      },
                    ],
                  }))
                }
              >
                ＋ เพิ่มกลุ่มเป้าหมาย
              </button>
            </AccordionSection>

            {/* 9. Download Section */}
            <AccordionSection
              id="download"
              title="9. Download Section (ลิงก์ดาวน์โหลด)"
              open={openSections.download}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-downloadHeadlinePrefix">
                    Download Headline Prefix
                  </label>
                  <input
                    id="field-downloadHeadlinePrefix"
                    type="text"
                    className="admin-input"
                    value={draft.downloadHeadlinePrefix || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        downloadHeadlinePrefix: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-appStore">
                    Apple App Store URL
                  </label>
                  <input
                    id="field-appStore"
                    type="url"
                    className="admin-input"
                    value={draft.storeUrls.appStore}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        storeUrls: { ...prev.storeUrls, appStore: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-googlePlay">
                    Google Play Store URL
                  </label>
                  <input
                    id="field-googlePlay"
                    type="url"
                    className="admin-input"
                    value={draft.storeUrls.googlePlay}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        storeUrls: { ...prev.storeUrls, googlePlay: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </AccordionSection>

            {/* 10. Navigation & Section Visibility */}
            <AccordionSection
              id="navigation"
              title="10. Navigation & Section Visibility"
              open={openSections.navigation}
              onToggle={toggleSection}
            >
              <IconPickerField
                label="Navigation Icon (Preset / .SVG / URL)"
                value={draft.navIcon || 'car'}
                onChange={(val) =>
                  updateDraft((prev) => ({
                    ...prev,
                    navIcon: val,
                  }))
                }
              />

              {sections.map((sec, idx) => (
                <div key={sec.id} className="admin-repeater-item">
                  <div className="admin-repeater-item__head">
                    <span className="admin-repeater-item__title">
                      {SECTION_LABELS[sec.id]}
                    </span>
                    <label className="admin-checkbox-row">
                      <input
                        type="checkbox"
                        checked={sec.visible !== false}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          updateDraft((prev) => {
                            const next = ensureSectionConfigs(prev.sections);
                            next[idx] = { ...next[idx], visible: checked };
                            return { ...prev, sections: next };
                          });
                        }}
                      />
                      <span>แสดงส่วนนี้</span>
                    </label>
                  </div>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label className="admin-field__label">Nav Label</label>
                      <input
                        type="text"
                        className="admin-input"
                        value={sec.navLabel || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => {
                            const next = ensureSectionConfigs(prev.sections);
                            next[idx] = { ...next[idx], navLabel: val };
                            return { ...prev, sections: next };
                          });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label className="admin-field__label">Display Order</label>
                      <input
                        type="number"
                        min={1}
                        className="admin-input"
                        value={sec.displayOrder ?? idx + 1}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          updateDraft((prev) => {
                            const next = ensureSectionConfigs(prev.sections);
                            next[idx] = {
                              ...next[idx],
                              displayOrder: Number.isFinite(val) ? val : idx + 1,
                            };
                            return { ...prev, sections: next };
                          });
                        }}
                      />
                    </div>
                    <label className="admin-checkbox-row admin-form-grid--full">
                      <input
                        type="checkbox"
                        checked={Boolean(sec.showInNav)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          updateDraft((prev) => {
                            const next = ensureSectionConfigs(prev.sections);
                            next[idx] = { ...next[idx], showInNav: checked };
                            return { ...prev, sections: next };
                          });
                        }}
                      />
                      <span>แสดงใน Navigation Bar ของหน้าผลิตภัณฑ์</span>
                    </label>
                  </div>
                </div>
              ))}
            </AccordionSection>

            {/* 11. Statistics */}
            <AccordionSection
              id="statistics"
              title="11. Statistics (สถิติการใช้งาน)"
              open={openSections.statistics}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-downloads">
                    Downloads (เช่น 1,000+)
                  </label>
                  <input
                    id="field-downloads"
                    type="text"
                    className="admin-input"
                    value={draft.statistics.downloads}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        statistics: { ...prev.statistics, downloads: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-rating">
                    Rating (0.0 – 5.0)
                  </label>
                  <input
                    id="field-rating"
                    type="number"
                    step="0.1"
                    min={0}
                    max={5}
                    className={`admin-input ${
                      fieldErrors['statistics.rating'] ? 'admin-input--error' : ''
                    }`}
                    value={draft.statistics.rating}
                    onChange={(e) => {
                      clearFieldError('statistics.rating');
                      updateDraft((prev) => ({
                        ...prev,
                        statistics: {
                          ...prev.statistics,
                          rating: Number(e.target.value),
                        },
                      }));
                    }}
                  />
                  {fieldErrors['statistics.rating'] && (
                    <span className="admin-field__error">
                      {fieldErrors['statistics.rating']}
                    </span>
                  )}
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-reviewCount">
                    Review Count
                  </label>
                  <input
                    id="field-reviewCount"
                    type="number"
                    min={0}
                    className="admin-input"
                    value={draft.statistics.reviewCount ?? 0}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        statistics: {
                          ...prev.statistics,
                          reviewCount: Number(e.target.value),
                        },
                      }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-statSource">
                    Data Source
                  </label>
                  <select
                    id="field-statSource"
                    className="admin-select"
                    value={draft.statistics.source}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        statistics: {
                          ...prev.statistics,
                          source: e.target.value as ProductEntity['statistics']['source'],
                        },
                      }))
                    }
                  >
                    <option value="BASELINE_MOCK">BASELINE_MOCK</option>
                    <option value="PUBLIC_STORE">PUBLIC_STORE</option>
                    <option value="OFFICIAL_API">OFFICIAL_API</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  marginTop: 16,
                  padding: 14,
                  borderRadius: 8,
                  border: '1px solid #e5e5e0',
                  backgroundColor: '#fafaf8',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: '#20201e', marginBottom: 4 }}>
                  การเชื่อมต่อ API สถิติจริง (Android / iOS — รองรับอนาคต)
                </div>
                <p className="admin-field__hint" style={{ marginTop: 0, marginBottom: 12 }}>
                  ระบุ App ID ของ Google Play และ App Store ไว้ล่วงหน้า เพื่อให้ระบบ Backend ดึงยอดดาวน์โหลดและคะแนนรีวิวจริงอัตโนมัติได้ทันทีเมื่อเปิดเชื่อมต่อ API
                </p>
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label className="admin-field__label" htmlFor="field-androidPackageId">
                      Android Package ID (Google Play)
                    </label>
                    <input
                      id="field-androidPackageId"
                      type="text"
                      className="admin-input"
                      placeholder="เช่น com.onmatch.carmatch"
                      value={draft.statistics.androidPackageId || ''}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          statistics: {
                            ...prev.statistics,
                            androidPackageId: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label className="admin-field__label" htmlFor="field-iosAppId">
                      iOS App Store ID (Apple)
                    </label>
                    <input
                      id="field-iosAppId"
                      type="text"
                      className="admin-input"
                      placeholder="เช่น 6502849123"
                      value={draft.statistics.iosAppId || ''}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          statistics: {
                            ...prev.statistics,
                            iosAppId: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="admin-field admin-form-grid--full">
                    <label className="admin-field__label" htmlFor="field-syncEndpointUrl">
                      Stats Sync API Endpoint (Optional)
                    </label>
                    <input
                      id="field-syncEndpointUrl"
                      type="text"
                      className="admin-input"
                      placeholder="https://api.example.com/v1/app-stats (เว้นว่างได้)"
                      value={draft.statistics.syncEndpointUrl || ''}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          statistics: {
                            ...prev.statistics,
                            syncEndpointUrl: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="admin-field admin-form-grid--full">
                    <label className="admin-checkbox-row">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.statistics.autoSyncEnabled)}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            statistics: {
                              ...prev.statistics,
                              autoSyncEnabled: e.target.checked,
                            },
                          }))
                        }
                      />
                      <span>เปิดใช้งาน Auto-Sync สถิติจริงจาก Android / iOS เมื่อพร้อมเชื่อมต่อ API</span>
                    </label>
                  </div>
                </div>
              </div>
            </AccordionSection>

            {/* 12. Publishing Settings */}
            <AccordionSection
              id="publishing"
              title="12. Publishing Settings (การเผยแพร่)"
              open={openSections.publishing}
              onToggle={toggleSection}
            >
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-status">
                    สถานะผลิตภัณฑ์ (Status)
                  </label>
                  <select
                    id="field-status"
                    className="admin-select"
                    value={draft.status}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        status: e.target.value as ProductStatus,
                      }))
                    }
                  >
                    <option value="draft">Draft (ฉบับร่าง — ซ่อนจากเว็บสาธารณะ)</option>
                    <option value="published">Published (เผยแพร่บนเว็บสาธารณะ)</option>
                    <option value="archived">Archived (จัดเก็บ — ซ่อนจากเว็บสาธารณะ)</option>
                  </select>
                </div>
                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-order">
                    ลำดับการแสดงผล (Display Order)
                  </label>
                  <input
                    id="field-order"
                    type="number"
                    min={0}
                    className={`admin-input ${fieldErrors.order ? 'admin-input--error' : ''}`}
                    value={draft.order}
                    onChange={(e) => {
                      clearFieldError('order');
                      updateDraft((prev) => ({
                        ...prev,
                        order: Number(e.target.value),
                      }));
                    }}
                  />
                  {fieldErrors.order && (
                    <span className="admin-field__error">{fieldErrors.order}</span>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                  marginTop: 8,
                }}
              >
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  onClick={() => onNavigate('/admin/products')}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="admin-btn admin-btn--primary">
                  {mode === 'create' ? 'สร้างผลิตภัณฑ์' : 'บันทึกการเปลี่ยนแปลง'}
                </button>
              </div>
            </AccordionSection>

            {/* 13. Landing Page Product Card */}
            <AccordionSection
              id="landingCard"
              title="13. Landing Page Card (การ์ดบนหน้าแรก)"
              badge={draft.status === 'published' ? 'แสดงบนหน้าแรก' : 'ซ่อนอยู่ (ยังไม่ Publish)'}
              open={Boolean(openSections.landingCard)}
              onToggle={toggleSection}
            >
              {draft.status !== 'published' && (
                <div
                  role="status"
                  style={{
                    backgroundColor: '#fef9c3',
                    color: '#854d0e',
                    border: '1px solid #fde047',
                    borderRadius: 8,
                    padding: '10px 12px',
                    fontSize: 13,
                    marginBottom: 14,
                  }}
                >
                  ผลิตภัณฑ์นี้กำลังอยู่ในสถานะ <strong>{draft.status}</strong> — Preview ด้านขวาแสดงตัวอย่างการ์ดที่กำลังแก้ไขร่วมกับการ์ดที่ <strong>Published</strong> แล้ว (การ์ดนี้จะแสดงบนหน้าเว็บจริงเมื่อเปลี่ยนสถานะเป็น Published ในข้อ 12)
                </div>
              )}

              <div className="admin-form-grid">
                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-cardDisplayOrder">
                    ลำดับการแสดงผลบนหน้าแรก (เลขน้อยขึ้นก่อน)
                  </label>
                  {(() => {
                    const otherPublished = adminProductService
                      .getPublishedProducts()
                      .filter((p) => p.id !== draft.id && p.slug !== draft.slug);
                    const minOtherOrder =
                      otherPublished.length > 0
                        ? Math.min(...otherPublished.map((p) => p.order))
                        : 1;
                    const maxOtherOrder =
                      otherPublished.length > 0
                        ? Math.max(...otherPublished.map((p) => p.order))
                        : 1;
                    const previewOrderList = [...otherPublished, draft].sort(
                      (a, b) => a.order - b.order || a.name.localeCompare(b.name)
                    );
                    return (
                      <>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <input
                            id="field-cardDisplayOrder"
                            type="number"
                            min={0}
                            step={1}
                            className="admin-input"
                            style={{ width: 110 }}
                            value={draft.order}
                            onChange={(e) => {
                              clearFieldError('order');
                              const parsed = Number.parseInt(e.target.value, 10);
                              updateDraft((prev) => ({
                                ...prev,
                                order: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
                              }));
                            }}
                          />
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() =>
                              updateDraft((prev) => ({
                                ...prev,
                                order: Math.max(0, minOtherOrder - 1),
                              }))
                            }
                          >
                            ⬆️ ตั้งเป็นอันแรก
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() =>
                              updateDraft((prev) => ({
                                ...prev,
                                order: maxOtherOrder + 1,
                              }))
                            }
                          >
                            ⬇️ ย้ายไปท้ายสุด
                          </button>
                        </div>
                        <span className="admin-field__hint">
                          ลำดับปัจจุบัน:{' '}
                          {previewOrderList
                            .map(
                              (p, idx) =>
                                `${idx + 1}. ${p.name || p.slug} (ลำดับ ${p.order})${
                                  p.slug === draft.slug ? ' ← กำลังแก้' : ''
                                }`
                            )
                            .join('  →  ')}
                        </span>
                      </>
                    );
                  })()}
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-cardImage">
                    รูปภาพการ์ด (Card Image)
                  </label>
                  <input
                    id="field-cardImage"
                    type="text"
                    className="admin-input"
                    placeholder="/images/products/car-match/card.png"
                    value={draft.cardImage || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, cardImage: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="image"
                    onUploaded={(url) => updateDraft((prev) => ({ ...prev, cardImage: url }))}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-field__label" htmlFor="field-cardHoverVideoUrl">
                    วิดีโอเมื่อ Hover (Hover Video URL)
                  </label>
                  <input
                    id="field-cardHoverVideoUrl"
                    type="text"
                    className="admin-input"
                    placeholder="/uploads/... หรือ /videos/..."
                    value={draft.cardHoverVideoUrl || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, cardHoverVideoUrl: e.target.value }))
                    }
                  />
                  <MediaUploadButton
                    kind="video"
                    onUploaded={(url) =>
                      updateDraft((prev) => ({ ...prev, cardHoverVideoUrl: url }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-cardBadge">
                    ป้ายกำกับบนการ์ด (Card Badge)
                  </label>
                  <input
                    id="field-cardBadge"
                    type="text"
                    className="admin-input"
                    placeholder="เช่น Official Release, New"
                    value={draft.cardBadge || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, cardBadge: e.target.value }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-cardShortDescription">
                    รายละเอียดแบบย่อ (แสดงปกติบนการ์ดหน้าแรก)
                  </label>
                  <textarea
                    id="field-cardShortDescription"
                    className="admin-textarea"
                    rows={3}
                    placeholder="คำอธิบายสั้นๆ ที่แสดงบนการ์ดก่อน hover (ถ้าเว้นว่างจะใช้ Description หลัก)"
                    value={draft.cardShortDescription || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        cardShortDescription: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="admin-field admin-form-grid--full">
                  <label className="admin-field__label" htmlFor="field-cardHoverDescription">
                    รายละเอียดแบบเต็มเมื่อ Hover (Hover Description)
                  </label>
                  <textarea
                    id="field-cardHoverDescription"
                    className="admin-textarea"
                    rows={4}
                    placeholder="คำอธิบายแบบเต็มที่แสดงเมื่อเอาเมาส์ชี้ที่การ์ดบนหน้าแรก (ถ้าเว้นว่างจะใช้ About Description)"
                    value={draft.cardHoverDescription || ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        cardHoverDescription: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </AccordionSection>

            {/* 14. Multi-language EN / ZH Translations */}
            <AccordionSection
              id="translations"
              title="14. แปลภาษา EN / 中文 (AI Auto-Translate)"
              badge="TH · EN · 中文"
              open={Boolean(openSections.translations)}
              onToggle={toggleSection}
            >
              <TranslationManagerPanel
                translations={draft.translations}
                onChange={(next) => updateDraft((prev) => ({ ...prev, translations: next }))}
                fields={[
                  { key: 'hero.tagline', label: 'Hero Tagline', sourceText: draft.tagline },
                  { key: 'hero.headline', label: 'Hero Headline', sourceText: draft.headline },
                  { key: 'hero.headlineAccent', label: 'Hero Headline Accent', sourceText: draft.heroHeadlineAccent || '' },
                  { key: 'hero.description', label: 'Hero Description', sourceText: draft.description, multiline: true },
                  { key: 'about.title', label: 'About Title', sourceText: draft.aboutTitle },
                  { key: 'about.description', label: 'About Description', sourceText: draft.aboutDescription, multiline: true },
                  { key: 'benefits.headline', label: 'Benefits Headline', sourceText: draft.benefitsHeadline || '', multiline: true },
                  { key: 'features.title', label: 'Features Section Title', sourceText: draft.featuresTitle || 'ฟีเจอร์หลัก' },
                  { key: 'guide.title', label: 'How It Works Title', sourceText: draft.roleGuideTitle || 'เริ่มต้นง่าย ๆ เพียงไม่กี่ขั้นตอน' },
                  { key: 'advantages.title', label: 'Why Us Title', sourceText: draft.whyTitle || `ทำไมต้อง ${draft.name}?` },
                  { key: 'advantages.description', label: 'Why Us Description', sourceText: draft.whyDescription || draft.description, multiline: true },
                  { key: 'download.prefix', label: 'Download Headline Prefix', sourceText: draft.downloadHeadlinePrefix || 'เริ่มต้นใช้งานแพลตฟอร์มได้ง่ายยิ่งขึ้นด้วย', multiline: true },
                ]}
              />
            </AccordionSection>
          </form>
          </ProductSectionModalCtx.Provider>
        )}

        {layoutMode !== 'form' && (
          <aside className="admin-preview-pane" aria-label="Live Product Preview">
            <div className="admin-preview-pane__toolbar">
              <div className="admin-preview-pane__label">
                <span className="admin-preview-pane__dot" aria-hidden="true" />
                <span>Live Preview (Shared ProductTemplate · ไม่ส่ง Analytics)</span>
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
                title={`Live Preview - ${draft.name || draft.slug || 'Product'}`}
                activeSectionSelector={PRODUCT_PREVIEW_TARGETS[activePreviewSection]?.selector ?? null}
                activeSectionLabel={PRODUCT_PREVIEW_TARGETS[activePreviewSection]?.label ?? null}
              >
                <ProductTemplate product={draft} onNavigate={() => {}} previewMode />
              </LivePreviewFrame>
            </div>
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={confirmSaveOpen}
        title={
          draft.status === 'published'
            ? `ยืนยันการเผยแพร่ "${draft.name}"?`
            : `ยืนยันการจัดเก็บ "${draft.name}" (Archived)?`
        }
        message={
          draft.status === 'published'
            ? `ผลิตภัณฑ์ "${draft.name}" จะแสดงผลบนเว็บไซต์สาธารณะที่ /products/${draft.slug} ทันทีหลังบันทึก`
            : `ผลิตภัณฑ์ "${draft.name}" จะถูกซ่อนออกจากเว็บไซต์สาธารณะทันทีหลังบันทึก`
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
