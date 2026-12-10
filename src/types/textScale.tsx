import React from 'react';

export type TextScaleMap = Record<string, number>;

export const DEFAULT_TEXT_SCALE = 1;
export const MIN_TEXT_SCALE = 0.6;
export const MAX_TEXT_SCALE = 1.8;

export function clampTextScale(value: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_TEXT_SCALE;
  const clamped = Math.min(MAX_TEXT_SCALE, Math.max(MIN_TEXT_SCALE, value));
  return Math.round(clamped * 100) / 100;
}

interface ScaledTextProps {
  scales?: TextScaleMap;
  textKey: string;
  children: React.ReactNode;
}

/**
 * Renders CMS text while preserving exact spaces, indentation, and line breaks (`pre-wrap`),
 * and applies optional per-field font-size scaling (`0.6em` .. `1.8em`) relative to parent CSS size.
 */
export const ScaledText: React.FC<ScaledTextProps> = ({ scales, textKey, children }) => {
  const raw = scales?.[textKey];
  const scale = typeof raw === 'number' && Number.isFinite(raw) ? clampTextScale(raw) : 1;
  return (
    <span
      data-text-key={textKey}
      style={{
        fontSize: scale !== 1 ? `${scale}em` : undefined,
        whiteSpace: 'pre-wrap',
        tabSize: 4,
      }}
    >
      {children}
    </span>
  );
};
