/**
 * Safe SVG Geometry Sanitizer & Serializer (Zero XSS, Automatic Brand Color Tinting)
 *
 * Parses a local .svg file using DOMParser and extracts ONLY whitelisted vector
 * geometry primitives (path, circle, rect, line, polyline, polygon, ellipse) and
 * numeric/path attributes. Strips all scripts, event handlers, styles, foreignObject,
 * and hardcoded colors so icons automatically inherit the standard ONMATCH brand color.
 */

export type AllowedSvgShapeTag =
  | 'path'
  | 'circle'
  | 'rect'
  | 'line'
  | 'polyline'
  | 'polygon'
  | 'ellipse';

export interface SafeSvgShape {
  t: AllowedSvgShapeTag;
  a: Record<string, string>;
  /** 'stroke' or 'fill' coloring mode */
  m: 'stroke' | 'fill';
}

export interface SafeSvgIconSpec {
  vb: string;
  s: SafeSvgShape[];
}

export const CUSTOM_SVG_PREFIX = 'svgjson:';
const MAX_SVG_FILE_BYTES = 150 * 1024; // 150 KB
const MAX_SHAPES = 120;

const ALLOWED_TAGS = new Set<AllowedSvgShapeTag>([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

const ALLOWED_ATTRS = new Set([
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'points',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'fill-rule',
  'clip-rule',
  'opacity',
]);

const SAFE_VIEWBOX_REGEX = /^-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+\d+(?:\.\d+)?\s+\d+(?:\.\d+)?$/;

export function isCustomSvgValue(value?: string): boolean {
  return Boolean(value && value.startsWith(CUSTOM_SVG_PREFIX));
}

export function isIconUrlValue(value?: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith(CUSTOM_SVG_PREFIX)) return false;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return false;
  }
  return (
    trimmed.startsWith('/') ||
    lower.startsWith('https://') ||
    lower.startsWith('http://')
  );
}

export function decodeSafeSvgIcon(value: string): SafeSvgIconSpec | null {
  if (!isCustomSvgValue(value)) return null;
  try {
    const parsed = JSON.parse(value.slice(CUSTOM_SVG_PREFIX.length)) as Partial<SafeSvgIconSpec>;
    if (!parsed || typeof parsed.vb !== 'string' || !Array.isArray(parsed.s)) return null;
    if (!SAFE_VIEWBOX_REGEX.test(parsed.vb.trim())) return null;
    const shapes = parsed.s.filter(
      (item): item is SafeSvgShape =>
        Boolean(item && ALLOWED_TAGS.has(item.t) && item.a && typeof item.a === 'object')
    );
    if (shapes.length === 0) return null;
    return { vb: parsed.vb.trim(), s: shapes.slice(0, MAX_SHAPES) };
  } catch {
    return null;
  }
}

export async function sanitizeLocalSvgFile(file: File): Promise<string> {
  if (!file.name.toLowerCase().endsWith('.svg') && file.type !== 'image/svg+xml') {
    throw new Error('กรุณาเลือกไฟล์ .svg เท่านั้น');
  }
  if (file.size > MAX_SVG_FILE_BYTES) {
    throw new Error('ไฟล์ .svg ต้องมีขนาดไม่เกิน 150 KB');
  }

  const text = await file.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');
  if (!svgEl || doc.querySelector('parsererror')) {
    throw new Error('ไม่สามารถอ่านไฟล์ .svg นี้ได้ กรุณาตรวจสอบความถูกต้องของไฟล์');
  }

  let vb = (svgEl.getAttribute('viewBox') || '').trim().replace(/,/g, ' ').replace(/\s+/g, ' ');
  if (!SAFE_VIEWBOX_REGEX.test(vb)) {
    const w = parseFloat(svgEl.getAttribute('width') || '24') || 24;
    const h = parseFloat(svgEl.getAttribute('height') || '24') || 24;
    vb = `0 0 ${w} ${h}`;
  }

  const rootFill = (svgEl.getAttribute('fill') || '').trim().toLowerCase();
  const rootStroke = (svgEl.getAttribute('stroke') || '').trim().toLowerCase();

  const shapes: SafeSvgShape[] = [];
  const allElements = svgEl.querySelectorAll('path, circle, rect, line, polyline, polygon, ellipse');
  allElements.forEach((el) => {
    if (shapes.length >= MAX_SHAPES) return;
    const tag = el.tagName.toLowerCase() as AllowedSvgShapeTag;
    if (!ALLOWED_TAGS.has(tag)) return;

    const attrs: Record<string, string> = {};
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (ALLOWED_ATTRS.has(name)) {
        attrs[name] = attr.value.trim();
      }
    }
    if (Object.keys(attrs).length === 0) return;

    const elFill = (el.getAttribute('fill') || '').trim().toLowerCase();
    const elStroke = (el.getAttribute('stroke') || '').trim().toLowerCase();

    const usesStroke =
      (elStroke && elStroke !== 'none') ||
      (elFill === 'none' && rootStroke !== 'none') ||
      (rootFill === 'none' && (!elFill || elFill === 'none'));

    shapes.push({
      t: tag,
      a: attrs,
      m: usesStroke ? 'stroke' : 'fill',
    });
  });

  if (shapes.length === 0) {
    throw new Error('ไม่พบเส้นเวกเตอร์ที่รองรับในไฟล์ .svg นี้');
  }

  const spec: SafeSvgIconSpec = { vb, s: shapes };
  return `${CUSTOM_SVG_PREFIX}${JSON.stringify(spec)}`;
}
