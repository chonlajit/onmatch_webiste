import React from 'react';

export type CropDevice = 'desktop' | 'tablet' | 'mobile';

export interface ImageCropTransform {
  /** Horizontal focal position in percentage (0 - 100, default 50) */
  x: number;
  /** Vertical focal position in percentage (0 - 100, default 50) */
  y: number;
  /** Zoom / scale factor (0.5 - 3, default 1) */
  zoom: number;
}

export type ImageTransformMap = Record<string, ImageCropTransform>;

export const DEFAULT_IMAGE_TRANSFORM: ImageCropTransform = {
  x: 50,
  y: 50,
  zoom: 1,
};

export function getScopedTransformKey(baseKey: string, device: CropDevice): string {
  if (device === 'tablet') return `${baseKey}@tablet`;
  if (device === 'mobile') return `${baseKey}@mobile`;
  return baseKey;
}

export function hasDeviceTransformOverride(
  transforms: ImageTransformMap | undefined,
  baseKey: string,
  device: CropDevice
): boolean {
  if (!transforms || device === 'desktop') return false;
  return Boolean(transforms[getScopedTransformKey(baseKey, device)]);
}

export function resolveImageTransform(
  transforms: ImageTransformMap | undefined,
  baseKey: string,
  device: CropDevice
): ImageCropTransform {
  if (!transforms) return DEFAULT_IMAGE_TRANSFORM;
  const scoped = transforms[getScopedTransformKey(baseKey, device)];
  if (scoped) return clampImageTransform(scoped);
  const fallback = transforms[baseKey];
  if (fallback) return clampImageTransform(fallback);
  return DEFAULT_IMAGE_TRANSFORM;
}

export function clampImageTransform(input: Partial<ImageCropTransform>): ImageCropTransform {
  const x = typeof input.x === 'number' && Number.isFinite(input.x) ? Math.min(100, Math.max(0, input.x)) : 50;
  const y = typeof input.y === 'number' && Number.isFinite(input.y) ? Math.min(100, Math.max(0, input.y)) : 50;
  const zoom =
    typeof input.zoom === 'number' && Number.isFinite(input.zoom)
      ? Math.min(3, Math.max(0.5, Math.round(input.zoom * 100) / 100))
      : 1;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, zoom };
}

function toTransformCss(t?: ImageCropTransform): string | null {
  if (!t) return null;
  const { x, y, zoom } = clampImageTransform(t);
  if (x === 50 && y === 50 && zoom === 1) return null;
  const tx = Math.round((x - 50) * 10) / 10;
  const ty = Math.round((y - 50) * 10) / 10;
  return `translate(${tx}%, ${ty}%) scale(${zoom})`;
}

export function getImageCropStyle(
  transforms?: ImageTransformMap,
  key?: string
): React.CSSProperties | undefined {
  if (!transforms || !key) return undefined;
  const desktopRaw = transforms[key];
  const tabletRaw = transforms[`${key}@tablet`];
  const mobileRaw = transforms[`${key}@mobile`];
  if (!desktopRaw && !tabletRaw && !mobileRaw) return undefined;

  const desktopCss = toTransformCss(desktopRaw) ?? 'none';
  const tabletCss = tabletRaw ? (toTransformCss(tabletRaw) ?? 'none') : desktopCss;
  const mobileCss = mobileRaw ? (toTransformCss(mobileRaw) ?? 'none') : desktopCss;

  if (desktopCss === 'none' && tabletCss === 'none' && mobileCss === 'none') {
    return undefined;
  }

  return {
    ['--crop-desktop' as string]: desktopCss,
    ['--crop-tablet' as string]: tabletCss,
    ['--crop-mobile' as string]: mobileCss,
    transformOrigin: 'center center',
    willChange: 'transform',
  } as React.CSSProperties;
}
