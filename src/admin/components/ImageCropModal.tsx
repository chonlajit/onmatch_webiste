import React, { useEffect, useRef, useState } from 'react';

interface CropRect {
  /** All values normalized 0..1 relative to rendered image dimensions */
  x: number;
  y: number;
  w: number;
  h: number;
}

type AspectPreset = 'free' | '16:9' | '4:3' | '1:1' | '3:4';

interface ImageCropModalProps {
  file: File | null;
  onCancel: () => void;
  onUploadOriginal: (file: File) => void;
  onConfirmCrop: (croppedFile: File) => void;
}

const ASPECT_RATIO_VALUE: Record<AspectPreset, number | null> = {
  free: null,
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '1:1': 1,
  '3:4': 3 / 4,
};

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  file,
  onCancel,
  onUploadOriginal,
  onConfirmCrop,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [aspectPreset, setAspectPreset] = useState<AspectPreset>('free');
  const [crop, setCrop] = useState<CropRect>({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 });
  const [processing, setProcessing] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{
    mode: 'move' | 'nw' | 'ne' | 'sw' | 'se';
    startX: number;
    startY: number;
    orig: CropRect;
    stageW: number;
    stageH: number;
  } | null>(null);

  useEffect(() => {
    if (!file) {
      setImageUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setAspectPreset('free');
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const applyAspectPreset = (preset: AspectPreset) => {
    setAspectPreset(preset);
    const ratio = ASPECT_RATIO_VALUE[preset];
    if (!ratio || naturalSize.w === 0 || naturalSize.h === 0) {
      setCrop({ x: 0, y: 0, w: 1, h: 1 });
      return;
    }
    const imgRatio = naturalSize.w / naturalSize.h;
    // Normalized crop ratio: (w * naturalW) / (h * naturalH) = ratio => w / h = ratio / imgRatio
    const normRatio = ratio / imgRatio;
    let w = 0.9;
    let h = w / normRatio;
    if (h > 0.9) {
      h = 0.9;
      w = h * normRatio;
    }
    setCrop({
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      w: clamp(w, 0.1, 1),
      h: clamp(h, 0.1, 1),
    });
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const d = dragRef.current;
      if (!d) return;
      e.preventDefault();
      const dx = (e.clientX - d.startX) / d.stageW;
      const dy = (e.clientY - d.startY) / d.stageH;
      const minSize = 0.08;

      if (d.mode === 'move') {
        const nx = clamp(d.orig.x + dx, 0, 1 - d.orig.w);
        const ny = clamp(d.orig.y + dy, 0, 1 - d.orig.h);
        setCrop({ ...d.orig, x: nx, y: ny });
        return;
      }

      let { x, y, w, h } = d.orig;
      if (d.mode === 'se') {
        w = clamp(d.orig.w + dx, minSize, 1 - d.orig.x);
        h = clamp(d.orig.h + dy, minSize, 1 - d.orig.y);
      } else if (d.mode === 'sw') {
        const newX = clamp(d.orig.x + dx, 0, d.orig.x + d.orig.w - minSize);
        w = d.orig.x + d.orig.w - newX;
        x = newX;
        h = clamp(d.orig.h + dy, minSize, 1 - d.orig.y);
      } else if (d.mode === 'ne') {
        w = clamp(d.orig.w + dx, minSize, 1 - d.orig.x);
        const newY = clamp(d.orig.y + dy, 0, d.orig.y + d.orig.h - minSize);
        h = d.orig.y + d.orig.h - newY;
        y = newY;
      } else if (d.mode === 'nw') {
        const newX = clamp(d.orig.x + dx, 0, d.orig.x + d.orig.w - minSize);
        const newY = clamp(d.orig.y + dy, 0, d.orig.y + d.orig.h - minSize);
        w = d.orig.x + d.orig.w - newX;
        h = d.orig.y + d.orig.h - newY;
        x = newX;
        y = newY;
      }

      const ratio = ASPECT_RATIO_VALUE[aspectPreset];
      if (ratio && naturalSize.w > 0 && naturalSize.h > 0) {
        const normRatio = ratio / (naturalSize.w / naturalSize.h);
        h = clamp(w / normRatio, minSize, 1 - y);
        w = clamp(h * normRatio, minSize, 1 - x);
      }

      setCrop({ x, y, w, h });
    };

    const onUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [aspectPreset, naturalSize]);

  if (!file || !imageUrl) return null;

  const startDrag = (mode: 'move' | 'nw' | 'ne' | 'sw' | 'se', e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      orig: { ...crop },
      stageW: rect.width,
      stageH: rect.height,
    };
  };

  const handleConfirm = async () => {
    const img = imgRef.current;
    if (!img || naturalSize.w <= 0 || naturalSize.h <= 0) return;
    setProcessing(true);
    try {
      const sx = Math.round(crop.x * naturalSize.w);
      const sy = Math.round(crop.y * naturalSize.h);
      const sw = Math.max(1, Math.round(crop.w * naturalSize.w));
      const sh = Math.max(1, Math.round(crop.h * naturalSize.h));

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      const outputMime =
        file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg';
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputMime, 0.92)
      );
      if (!blob) throw new Error('Failed to generate cropped image');

      const croppedFile = new File([blob], file.name, { type: outputMime });
      onConfirmCrop(croppedFile);
    } finally {
      setProcessing(false);
    }
  };

  const outW = Math.round(crop.w * naturalSize.w);
  const outH = Math.round(crop.h * naturalSize.h);

  const handleStyle = (pos: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute',
    width: 14,
    height: 14,
    backgroundColor: '#ffca24',
    border: '2px solid #20201e',
    borderRadius: 3,
    ...pos,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ตัดรูปภาพก่อนอัปโหลด"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1400,
        backgroundColor: 'rgba(18, 18, 16, 0.82)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 820,
          maxHeight: '92vh',
          backgroundColor: '#ffffff',
          borderRadius: 12,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 18px 48px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            backgroundColor: '#20201e',
            color: '#ffffff',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong style={{ fontSize: 15 }}>✂️ ตัดกรอบรูปภาพก่อนอัปโหลด</strong>
            <div style={{ fontSize: 12, color: '#c7c7c2' }}>
              ลากกรอบเพื่อเลื่อน • ลากมุมสีเหลืองทั้ง 4 เพื่อย่อ/ขยายพื้นที่ตัด
              {outW > 0 && outH > 0 ? ` • ขนาดที่จะได้: ${outW} × ${outH} px` : ''}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['free', '16:9', '4:3', '1:1', '3:4'] as AspectPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => applyAspectPreset(p)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: aspectPreset === p ? '1px solid #ffca24' : '1px solid #52524c',
                  backgroundColor: aspectPreset === p ? '#ffca24' : '#363632',
                  color: aspectPreset === p ? '#20201e' : '#ffffff',
                }}
              >
                {p === 'free' ? 'อิสระ' : p}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 280,
            overflow: 'auto',
            backgroundColor: '#141413',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            ref={stageRef}
            style={{
              position: 'relative',
              display: 'inline-block',
              maxWidth: '100%',
              userSelect: 'none',
            }}
          >
            <img
              ref={imgRef}
              src={imageUrl}
              alt="Crop preview"
              draggable={false}
              onLoad={(e) =>
                setNaturalSize({
                  w: e.currentTarget.naturalWidth,
                  h: e.currentTarget.naturalHeight,
                })
              }
              style={{
                display: 'block',
                maxWidth: '100%',
                maxHeight: '58vh',
                userSelect: 'none',
              }}
            />

            {/* Crop Selection Box */}
            <div
              onMouseDown={(e) => startDrag('move', e)}
              style={{
                position: 'absolute',
                left: `${crop.x * 100}%`,
                top: `${crop.y * 100}%`,
                width: `${crop.w * 100}%`,
                height: `${crop.h * 100}%`,
                border: '2px solid #ffca24',
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
                cursor: 'move',
                boxSizing: 'border-box',
              }}
            >
              <div
                onMouseDown={(e) => startDrag('nw', e)}
                style={handleStyle({ left: -7, top: -7, cursor: 'nwse-resize' })}
              />
              <div
                onMouseDown={(e) => startDrag('ne', e)}
                style={handleStyle({ right: -7, top: -7, cursor: 'nesw-resize' })}
              />
              <div
                onMouseDown={(e) => startDrag('sw', e)}
                style={handleStyle({ left: -7, bottom: -7, cursor: 'nesw-resize' })}
              />
              <div
                onMouseDown={(e) => startDrag('se', e)}
                style={handleStyle({ right: -7, bottom: -7, cursor: 'nwse-resize' })}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            backgroundColor: '#f8f7f4',
            borderTop: '1px solid #e5e5e0',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={onCancel}
            disabled={processing}
          >
            ยกเลิก
          </button>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => onUploadOriginal(file)}
              disabled={processing}
            >
              ข้ามการตัด (อัปโหลดรูปเต็ม)
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={() => {
                void handleConfirm();
              }}
              disabled={processing}
            >
              {processing ? 'กำลังตัดรูป...' : '✂️ ตัดและอัปโหลดรูปนี้'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
