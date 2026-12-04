import React from 'react';

export interface ImageCropTransform {
  /** Horizontal focal position in percentage (0 - 100, default 50) */
  x: number;
  /** Vertical focal position in percentage (0 - 100, default 50) */
  y: number;
  /** Zoom / scale factor (1 - 3, default 1) */
  zoom: number;
}

export type ImageTransformMap = Record<string, ImageCropTransform>;

export const DEFAULT_IMAGE_TRANSFORM: ImageCropTransform = {
  x: 50,
  y: 50,
  zoom: 1,
};

export function clampImageTransform(input: Partial<ImageCropTransform>): ImageCropTransform {
  const x = typeof input.x === 'number' && Number.isFinite(input.x) ? Math.min(100, Math.max(0, input.x)) : 50;
  const y = typeof input.y === 'number' && Number.isFinite(input.y) ? Math.min(100, Math.max(0, input.y)) : 50;
  const zoom =
    typeof input.zoom === 'number' && Number.isFinite(input.zoom)
      ? Math.min(3, Math.max(0.5, Math.round(input.zoom * 100) / 100))
      : 1;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, zoom };
}

export function getImageCropStyle(
  transforms?: ImageTransformMap,
  key?: string
): React.CSSProperties | undefined {
  if (!transforms || !key) return undefined;
  const t = transforms[key];
  if (!t) return undefined;
  const { x, y, zoom } = clampImageTransform(t);
  if (x === 50 && y === 50 && zoom === 1) return undefined;
  const tx = Math.round((x - 50) * 10) / 10;
  const ty = Math.round((y - 50) * 10) / 10;
  return {
    transform: `translate(${tx}%, ${ty}%) scale(${zoom})`,
    transformOrigin: 'center center',
    willChange: 'transform',
  };
}
