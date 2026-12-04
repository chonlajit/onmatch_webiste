import React from 'react';

/**
 * Balanced Auto-Layout Grid column resolver (max 3 columns by default):
 * - 1 item  -> 1 column  (1x1)
 * - 2 items -> 2 columns (2x1)
 * - 3 items -> 3 columns (3x1)
 * - 4 items -> 2 columns (2x2 — balanced grid instead of 3+1 orphan)
 * - 5+ items -> maxCols  (3x2, 3x3, ...)
 */
export function getAutoGridCols(count: number, maxCols = 3): number {
  const safeMax = Math.max(1, Math.min(3, maxCols));
  if (count <= 1) return 1;
  if (count === 2) return Math.min(2, safeMax);
  if (count === 3) return Math.min(3, safeMax);
  if (count === 4) return Math.min(2, safeMax);
  return safeMax;
}

export function getAutoGridStyle(count: number, maxCols = 3): React.CSSProperties {
  return {
    '--auto-cols': String(getAutoGridCols(count, maxCols)),
  } as React.CSSProperties;
}
