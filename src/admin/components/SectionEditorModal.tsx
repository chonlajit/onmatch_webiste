import React, { useEffect, useState } from 'react';
import { LivePreviewFrame, PreviewViewport } from './LivePreviewFrame';
import {
  clampImageTransform,
  DEFAULT_IMAGE_TRANSFORM,
  ImageCropTransform,
  ImageTransformMap,
} from '../../types/mediaTransform';

interface SectionEditorModalProps {
  open: boolean;
  sectionTitle: string;
  sectionSubtitle?: string;
  previewTitle: string;
  sectionSelector?: string | null;
  sectionLabel?: string | null;
  saving?: boolean;
  saveLabel?: string;
  imageTransforms?: ImageTransformMap;
  onImageTransformChange?: (key: string, next: ImageCropTransform) => void;
  onCancel: () => void;
  onSaveLater: () => void;
  onSaveNow: () => void | Promise<void>;
  formContent: React.ReactNode;
  previewContent: React.ReactNode;
}

export const SectionEditorModal: React.FC<SectionEditorModalProps> = ({
  open,
  sectionTitle,
  sectionSubtitle,
  previewTitle,
  sectionSelector = null,
  sectionLabel = null,
  saving = false,
  saveLabel = 'บันทึกเลย',
  imageTransforms,
  onImageTransformChange,
  onCancel,
  onSaveLater,
  onSaveNow,
  formContent,
  previewContent,
}) => {
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [isolateSection, setIsolateSection] = useState<boolean>(true);
  const [previewExpanded, setPreviewExpanded] = useState<boolean>(false);
  const [selectedCropKey, setSelectedCropKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPreviewExpanded(false);
    setIsolateSection(Boolean(sectionSelector));
    setSelectedCropKey(null);
  }, [open, sectionSelector]);

  const activeTransform =
    (selectedCropKey && imageTransforms?.[selectedCropKey]) || DEFAULT_IMAGE_TRANSFORM;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSaveLater();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onSaveLater]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={sectionTitle}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: '#f5f4f0',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Modal Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          padding: '12px 20px',
          backgroundColor: '#20201e',
          color: '#ffffff',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          flexShrink: 0,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              backgroundColor: '#ffca24',
              color: '#20201e',
              fontSize: '12px',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '6px',
            }}
          >
            แก้ไข Section
          </span>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700 }}>{sectionTitle}</div>
            {sectionSubtitle && (
              <div style={{ fontSize: '12px', color: '#c7c7c2' }}>{sectionSubtitle}</div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={onCancel}
            disabled={saving}
          >
            ยกเลิกการแก้รอบนี้
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            style={{
              backgroundColor: '#363632',
              color: '#ffffff',
              borderColor: '#52524c',
            }}
            onClick={onSaveLater}
            disabled={saving}
          >
            เก็บไว้ก่อน (Later)
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary admin-btn--sm"
            onClick={() => {
              void onSaveNow();
            }}
            disabled={saving}
          >
            {saving ? 'กำลังบันทึก...' : saveLabel}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: previewExpanded ? '1fr' : 'minmax(420px, 46%) 1fr',
          gap: '0',
          overflow: 'hidden',
        }}
      >
        {/* Left: Form Fields */}
        {!previewExpanded && (
          <div
            style={{
              overflowY: 'auto',
              padding: '20px 24px 40px',
              backgroundColor: '#ffffff',
              borderRight: '1px solid #e5e5e0',
            }}
          >
            {formContent}
          </div>
        )}

        {/* Right: Section Live Preview */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            backgroundColor: '#ebeae4',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '10px 16px',
              backgroundColor: '#f8f7f4',
              borderBottom: '1px solid #e5e5e0',
              flexWrap: 'wrap',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '13px', color: '#20201e' }}>
                {isolateSection && sectionSelector ? 'Preview เฉพาะ Section นี้' : 'Preview เต็มหน้า'}
              </strong>
              {sectionSelector && (
                <button
                  type="button"
                  className={`admin-btn admin-btn--sm ${
                    isolateSection ? 'admin-btn--dark' : 'admin-btn--secondary'
                  }`}
                  onClick={() => setIsolateSection((prev) => !prev)}
                >
                  {isolateSection ? 'ดูภาพรวมทั้งหน้า' : 'โฟกัสเฉพาะ Section นี้'}
                </button>
              )}
              <button
                type="button"
                className={`admin-btn admin-btn--sm ${
                  previewExpanded ? 'admin-btn--primary' : 'admin-btn--secondary'
                }`}
                onClick={() => setPreviewExpanded((prev) => !prev)}
              >
                {previewExpanded ? '⤡ กลับสู่โหมดแก้ไข' : '⤢ ขยาย Preview เต็มจอ'}
              </button>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              {(['desktop', 'tablet', 'mobile'] as PreviewViewport[]).map((vp) => {
                const isActive = viewport === vp;
                return (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => setViewport(vp)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: isActive ? '1px solid #ffca24' : '1px solid #d4d4d0',
                      backgroundColor: isActive ? '#ffca24' : '#ffffff',
                      color: '#20201e',
                    }}
                  >
                    {vp === 'desktop' ? 'Desktop' : vp === 'tablet' ? 'Tablet 768' : 'Mobile 390'}
                  </button>
                );
              })}
            </div>
          </div>

          {onImageTransformChange && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '8px 16px',
                backgroundColor: '#20201e',
                color: '#ffffff',
                fontSize: '12px',
                flexWrap: 'wrap',
                flexShrink: 0,
              }}
            >
              {selectedCropKey ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        backgroundColor: '#ffca24',
                        color: '#20201e',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      จัดกรอบรูป: {selectedCropKey}
                    </span>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <span>ซูม {Math.round(activeTransform.zoom * 100)}%</span>
                      <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.05}
                        value={activeTransform.zoom}
                        onChange={(e) =>
                          onImageTransformChange(
                            selectedCropKey,
                            clampImageTransform({
                              ...activeTransform,
                              zoom: Number(e.target.value),
                            })
                          )
                        }
                        style={{ width: '120px', accentColor: '#ffca24' }}
                      />
                    </label>
                    <span style={{ color: '#c7c7c2' }}>
                      ตำแหน่ง X: {Math.round(activeTransform.x)}% · Y: {Math.round(activeTransform.y)}%
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      onClick={() =>
                        onImageTransformChange(selectedCropKey, { ...DEFAULT_IMAGE_TRANSFORM })
                      }
                    >
                      รีเซ็ตรูปนี้
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      onClick={() => setSelectedCropKey(null)}
                    >
                      เสร็จสิ้น
                    </button>
                  </div>
                </>
              ) : (
                <span style={{ color: '#d4d4d0' }}>
                  💡 คลิกและลากบนรูปภาพใน Preview เพื่อเคลื่อนตำแหน่ง / เลื่อนล้อเมาส์หรือใช้แถบซูมเพื่อขยาย-ครอปได้ทันที
                </span>
              )}
            </div>
          )}

          <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '12px' }}>
            <LivePreviewFrame
              viewport={viewport}
              title={previewTitle}
              activeSectionSelector={!isolateSection ? sectionSelector : null}
              activeSectionLabel={sectionLabel}
              isolateSectionSelector={isolateSection ? sectionSelector : null}
              imageTransforms={imageTransforms}
              selectedCropKey={selectedCropKey}
              onSelectCropKey={setSelectedCropKey}
              onImageTransformChange={onImageTransformChange}
            >
              {previewContent}
            </LivePreviewFrame>
          </div>
        </div>
      </div>
    </div>
  );
};
