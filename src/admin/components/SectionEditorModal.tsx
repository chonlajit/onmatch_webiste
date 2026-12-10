import React, { useEffect, useState } from 'react';
import { LivePreviewFrame, PreviewViewport } from './LivePreviewFrame';
import {
  clampImageTransform,
  DEFAULT_IMAGE_TRANSFORM,
  getScopedTransformKey,
  hasDeviceTransformOverride,
  ImageCropTransform,
  ImageTransformMap,
  resolveImageTransform,
} from '../../types/mediaTransform';
import {
  clampTextScale,
  DEFAULT_TEXT_SCALE,
  MAX_TEXT_SCALE,
  MIN_TEXT_SCALE,
  TextScaleMap,
} from '../../types/textScale';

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
  textScales?: TextScaleMap;
  onTextScaleChange?: (key: string, nextScale: number) => void;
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
  textScales,
  onTextScaleChange,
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
  const [availableCropKeys, setAvailableCropKeys] = useState<string[]>([]);
  const [selectedTextKey, setSelectedTextKey] = useState<string | null>(null);
  const [availableTextKeys, setAvailableTextKeys] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setPreviewExpanded(false);
    setIsolateSection(Boolean(sectionSelector));
    setSelectedCropKey(null);
    setAvailableCropKeys([]);
    setSelectedTextKey(null);
    setAvailableTextKeys([]);
  }, [open, sectionSelector]);

  const handleAvailableCropKeys = (keys: string[]) => {
    setAvailableCropKeys(keys);
    setSelectedCropKey((prev) => {
      if (prev && keys.includes(prev)) return prev;
      return keys[0] ?? null;
    });
  };

  const handleAvailableTextKeys = (keys: string[]) => {
    setAvailableTextKeys(keys);
    setSelectedTextKey((prev) => {
      if (prev && keys.includes(prev)) return prev;
      return keys[0] ?? null;
    });
  };

  const activeTextScale =
    selectedTextKey && typeof textScales?.[selectedTextKey] === 'number'
      ? clampTextScale(textScales[selectedTextKey])
      : DEFAULT_TEXT_SCALE;

  const scopedCropKey = selectedCropKey ? getScopedTransformKey(selectedCropKey, viewport) : null;
  const activeTransform = selectedCropKey
    ? resolveImageTransform(imageTransforms, selectedCropKey, viewport)
    : DEFAULT_IMAGE_TRANSFORM;
  const isDeviceOverride = Boolean(
    selectedCropKey && hasDeviceTransformOverride(imageTransforms, selectedCropKey, viewport)
  );
  const deviceLabel =
    viewport === 'desktop' ? 'Desktop (ค่าหลัก)' : viewport === 'tablet' ? 'Tablet' : 'Mobile';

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
                    {availableCropKeys.length > 1 ? (
                      <select
                        value={selectedCropKey}
                        onChange={(e) => setSelectedCropKey(e.target.value)}
                        style={{
                          backgroundColor: '#ffca24',
                          color: '#20201e',
                          fontWeight: 700,
                          fontSize: '12px',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          border: 'none',
                        }}
                      >
                        {availableCropKeys.map((k) => (
                          <option key={k} value={k}>
                            รูป: {k}
                          </option>
                        ))}
                      </select>
                    ) : (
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
                    )}
                    <span
                      style={{
                        background: viewport === 'desktop' ? '#333330' : isDeviceOverride ? '#ffca24' : '#333330',
                        color: viewport === 'desktop' ? '#f5f5f3' : isDeviceOverride ? '#20201e' : '#d4d4d0',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                      }}
                    >
                      {viewport === 'desktop'
                        ? deviceLabel
                        : isDeviceOverride
                          ? `${deviceLabel} · แยกเฉพาะอุปกรณ์`
                          : `${deviceLabel} · ใช้ค่า Desktop`}
                    </span>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <span>ซูม {Math.round(activeTransform.zoom * 100)}%</span>
                      <input
                        type="range"
                        min={0.5}
                        max={3}
                        step={0.05}
                        value={activeTransform.zoom}
                        onChange={(e) =>
                          scopedCropKey &&
                          onImageTransformChange(
                            scopedCropKey,
                            clampImageTransform({
                              ...activeTransform,
                              zoom: Number(e.target.value),
                            })
                          )
                        }
                        style={{ width: '100px', accentColor: '#ffca24' }}
                      />
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <span>X: {Math.round(activeTransform.x)}%</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={activeTransform.x}
                        onChange={(e) =>
                          scopedCropKey &&
                          onImageTransformChange(
                            scopedCropKey,
                            clampImageTransform({
                              ...activeTransform,
                              x: Number(e.target.value),
                            })
                          )
                        }
                        style={{ width: '75px', accentColor: '#ffca24' }}
                      />
                    </label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <span>Y: {Math.round(activeTransform.y)}%</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={activeTransform.y}
                        onChange={(e) =>
                          scopedCropKey &&
                          onImageTransformChange(
                            scopedCropKey,
                            clampImageTransform({
                              ...activeTransform,
                              y: Number(e.target.value),
                            })
                          )
                        }
                        style={{ width: '75px', accentColor: '#ffca24' }}
                      />
                    </label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      onClick={() =>
                        scopedCropKey &&
                        onImageTransformChange(scopedCropKey, { ...DEFAULT_IMAGE_TRANSFORM })
                      }
                    >
                      รีเซ็ต ({viewport})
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

          {onTextScaleChange && selectedTextKey && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '7px 14px',
                backgroundColor: '#272724',
                color: '#f5f5f3',
                borderBottom: '1px solid #353531',
                fontSize: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {availableTextKeys.length > 1 ? (
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        background: '#38bdf8',
                        color: '#0c1929',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      ขนาดข้อความ:
                    </span>
                    <select
                      value={selectedTextKey}
                      onChange={(e) => setSelectedTextKey(e.target.value)}
                      style={{
                        background: '#20201e',
                        color: '#ffffff',
                        border: '1px solid #444440',
                        borderRadius: '4px',
                        padding: '2px 6px',
                        fontSize: '12px',
                        maxWidth: '200px',
                      }}
                    >
                      {availableTextKeys.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <span
                    style={{
                      background: '#38bdf8',
                      color: '#0c1929',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    ขนาดข้อความ: {selectedTextKey}
                  </span>
                )}

                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={() =>
                    onTextScaleChange(selectedTextKey, clampTextScale(activeTextScale - 0.05))
                  }
                  disabled={activeTextScale <= MIN_TEXT_SCALE}
                >
                  A−
                </button>
                <input
                  type="range"
                  min={MIN_TEXT_SCALE}
                  max={MAX_TEXT_SCALE}
                  step={0.05}
                  value={activeTextScale}
                  onChange={(e) =>
                    onTextScaleChange(selectedTextKey, clampTextScale(Number(e.target.value)))
                  }
                  style={{ width: '95px', accentColor: '#38bdf8' }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={() =>
                    onTextScaleChange(selectedTextKey, clampTextScale(activeTextScale + 0.05))
                  }
                  disabled={activeTextScale >= MAX_TEXT_SCALE}
                >
                  A+
                </button>
                <span style={{ fontWeight: 700, minWidth: '38px' }}>
                  {Math.round(activeTextScale * 100)}%
                </span>
              </div>

              <button
                type="button"
                className="admin-btn admin-btn--secondary admin-btn--sm"
                onClick={() => onTextScaleChange(selectedTextKey, DEFAULT_TEXT_SCALE)}
              >
                รีเซ็ตขนาด
              </button>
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
              onAvailableCropKeysChange={handleAvailableCropKeys}
              onImageTransformChange={onImageTransformChange}
              selectedTextKey={selectedTextKey}
              onSelectTextKey={setSelectedTextKey}
              onAvailableTextKeysChange={handleAvailableTextKeys}
            >
              {previewContent}
            </LivePreviewFrame>
          </div>
        </div>
      </div>
    </div>
  );
};
