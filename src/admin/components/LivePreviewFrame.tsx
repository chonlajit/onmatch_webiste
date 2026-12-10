import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  clampImageTransform,
  getScopedTransformKey,
  ImageCropTransform,
  ImageTransformMap,
  resolveImageTransform,
} from '../../types/mediaTransform';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface LivePreviewFrameProps {
  viewport: PreviewViewport;
  title?: string;
  activeSectionSelector?: string | null;
  activeSectionLabel?: string | null;
  isolateSectionSelector?: string | null;
  imageTransforms?: ImageTransformMap;
  selectedCropKey?: string | null;
  onSelectCropKey?: (key: string | null) => void;
  onAvailableCropKeysChange?: (keys: string[]) => void;
  onImageTransformChange?: (key: string, next: ImageCropTransform) => void;
  selectedTextKey?: string | null;
  onSelectTextKey?: (key: string | null) => void;
  onAvailableTextKeysChange?: (keys: string[]) => void;
  children: React.ReactNode;
}

const VIEWPORT_TARGET_WIDTH: Record<PreviewViewport, number> = {
  desktop: 1480,
  tablet: 768,
  mobile: 390,
};

const IFRAME_SRC_DOC = `<!DOCTYPE html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0;padding:0;background:#ffffff;">
    <div id="preview-root"></div>
  </body>
</html>`;

function ensureBaseTag(targetDoc: Document): void {
  if (!targetDoc.head || typeof window === 'undefined') return;
  if (targetDoc.head.querySelector('base[data-preview-base="true"]')) return;
  const baseEl = targetDoc.createElement('base');
  baseEl.setAttribute('data-preview-base', 'true');
  baseEl.href = `${window.location.origin}/`;
  targetDoc.head.prepend(baseEl);
}

function syncHeadStyles(targetDoc: Document): void {
  const targetHead = targetDoc.head;
  if (!targetHead) return;
  ensureBaseTag(targetDoc);

  targetHead
    .querySelectorAll('[data-preview-synced="true"]')
    .forEach((node) => node.remove());

  const sourceNodes = document.head.querySelectorAll(
    'link[rel="stylesheet"], link[rel="preconnect"], style'
  );

  sourceNodes.forEach((node) => {
    const clone = node.cloneNode(true) as HTMLElement;
    clone.setAttribute('data-preview-synced', 'true');
    targetHead.appendChild(clone);
  });
}

const PREVIEW_HIGHLIGHT_CSS = `
[data-preview-active-section="true"] {
  outline: 4px solid #ffca24 !important;
  outline-offset: -4px !important;
  box-shadow: inset 0 0 0 4px rgba(255, 202, 36, 0.25) !important;
  transition: outline-color 0.2s ease, box-shadow 0.2s ease;
}
#preview-active-badge {
  position: absolute;
  z-index: 99999;
  background: #ffca24;
  color: #20201e;
  font-family: sans-serif;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
  padding: 6px 12px;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  pointer-events: none;
  white-space: nowrap;
}
body[data-preview-isolated-mode="true"] section:not([data-preview-isolated="true"]),
body[data-preview-isolated-mode="true"] header:not([data-preview-isolated="true"]),
body[data-preview-isolated-mode="true"] footer:not([data-preview-isolated="true"]),
body[data-preview-isolated-mode="true"] nav:not([data-preview-isolated="true"]) {
  display: none !important;
}
body[data-preview-isolated-mode="true"] .prd-overview-wrapper:has(> #about:not([data-preview-isolated="true"])) > .prd-overview__right-phone-wrap {
  top: 20px;
}
body[data-preview-crop-enabled="true"] [data-crop-key] {
  cursor: grab !important;
  pointer-events: auto !important;
  user-select: none !important;
  -webkit-user-drag: none !important;
}
body[data-preview-crop-enabled="true"] [data-crop-key]:hover {
  outline: 2px dashed #ffca24 !important;
  outline-offset: -2px !important;
}
body[data-preview-crop-enabled="true"] [data-crop-selected="true"] {
  outline: 3px solid #ffca24 !important;
  outline-offset: -3px !important;
}
body[data-preview-crop-dragging="true"] [data-crop-key] {
  cursor: grabbing !important;
}
[data-text-selected="true"] {
  outline: 2px dashed #38bdf8 !important;
  outline-offset: 2px !important;
  border-radius: 4px;
}
`;

function ensureHighlightStyle(targetDoc: Document): void {
  if (!targetDoc.head) return;
  if (targetDoc.head.querySelector('[data-preview-highlight-style="true"]')) return;
  const styleEl = targetDoc.createElement('style');
  styleEl.setAttribute('data-preview-highlight-style', 'true');
  styleEl.textContent = PREVIEW_HIGHLIGHT_CSS;
  targetDoc.head.appendChild(styleEl);
}

export const LivePreviewFrame: React.FC<LivePreviewFrameProps> = ({
  viewport,
  title = 'ONMATCH Product Live Preview',
  activeSectionSelector = null,
  activeSectionLabel = null,
  isolateSectionSelector = null,
  imageTransforms,
  selectedCropKey = null,
  onSelectCropKey,
  onAvailableCropKeysChange,
  onImageTransformChange,
  selectedTextKey = null,
  onSelectTextKey,
  onAvailableTextKeysChange,
  children,
}) => {
  const transformsRef = useRef<ImageTransformMap | undefined>(imageTransforms);
  transformsRef.current = imageTransforms;
  const onTransformRef = useRef(onImageTransformChange);
  onTransformRef.current = onImageTransformChange;
  const onSelectCropRef = useRef(onSelectCropKey);
  onSelectCropRef.current = onSelectCropKey;
  const onAvailableKeysRef = useRef(onAvailableCropKeysChange);
  onAvailableKeysRef.current = onAvailableCropKeysChange;
  const onSelectTextRef = useRef(onSelectTextKey);
  onSelectTextRef.current = onSelectTextKey;
  const onAvailableTextKeysRef = useRef(onAvailableTextKeysChange);
  onAvailableTextKeysRef.current = onAvailableTextKeysChange;
  const selectedCropKeyRef = useRef<string | null>(selectedCropKey);
  selectedCropKeyRef.current = selectedCropKey;
  const viewportRef = useRef<PreviewViewport>(viewport);
  viewportRef.current = viewport;
  const hasCropHandler = Boolean(onImageTransformChange);
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: 680,
  });

  const attachIframeDocument = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!doc) return;

    syncHeadStyles(doc);
    ensureHighlightStyle(doc);
    const root = doc.getElementById('preview-root');
    if (root) {
      setMountNode(root);
    }
  }, []);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc && doc.readyState === 'complete' && doc.getElementById('preview-root')) {
      attachIframeDocument();
    }
  }, [attachIframeDocument]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize({
          width: Math.floor(rect.width),
          height: Math.floor(rect.height),
        });
      }
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        syncHeadStyles(doc);
      }
    });

    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc || !mountNode) return;

    ensureHighlightStyle(doc);
    doc.querySelectorAll('[data-preview-active-section="true"]').forEach((el) => {
      el.removeAttribute('data-preview-active-section');
    });
    doc.querySelectorAll('[data-preview-isolated="true"]').forEach((el) => {
      el.removeAttribute('data-preview-isolated');
    });
    doc.body.removeAttribute('data-preview-isolated-mode');
    doc.getElementById('preview-active-badge')?.remove();

    const effectiveSelector = isolateSectionSelector || activeSectionSelector;
    if (!effectiveSelector) return;

    const timer = window.setTimeout(() => {
      const target = doc.querySelector(effectiveSelector) as HTMLElement | null;
      if (target) {
        if (isolateSectionSelector) {
          doc.body.setAttribute('data-preview-isolated-mode', 'true');
          target.setAttribute('data-preview-isolated', 'true');
          doc.defaultView?.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          target.setAttribute('data-preview-active-section', 'true');
          target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

          const rect = target.getBoundingClientRect();
          const win = doc.defaultView;
          const badge = doc.createElement('div');
          badge.id = 'preview-active-badge';
          badge.textContent = activeSectionLabel || 'กำลังแก้ไขส่วนนี้';
          badge.style.top = `${Math.max(8, Math.round(rect.top + (win?.scrollY ?? 0) + 12))}px`;
          badge.style.right = '16px';
          doc.body.appendChild(badge);
        }

        // Report editable [data-crop-key] images inside this active section
        const sectionKeys = Array.from(target.querySelectorAll('[data-crop-key]'))
          .map((el) => el.getAttribute('data-crop-key'))
          .filter((k): k is string => Boolean(k));
        onAvailableKeysRef.current?.(Array.from(new Set(sectionKeys)));

        // Report editable [data-text-key] text elements inside this active section
        const sectionTextKeys = Array.from(target.querySelectorAll('[data-text-key]'))
          .map((el) => el.getAttribute('data-text-key'))
          .filter((k): k is string => Boolean(k));
        onAvailableTextKeysRef.current?.(Array.from(new Set(sectionTextKeys)));
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [activeSectionSelector, activeSectionLabel, isolateSectionSelector, mountNode, viewport]);

  // Sync selected crop outline without tearing down active drag listeners
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc || !mountNode) return;
    doc.querySelectorAll('[data-crop-selected="true"]').forEach((el) => {
      el.removeAttribute('data-crop-selected');
    });
    if (selectedCropKey) {
      doc
        .querySelectorAll(`[data-crop-key="${CSS.escape(selectedCropKey)}"]`)
        .forEach((el) => el.setAttribute('data-crop-selected', 'true'));
    }
  }, [mountNode, selectedCropKey]);

  // Sync selected text outline & click-to-select [data-text-key]
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc || !mountNode) return;
    doc.querySelectorAll('[data-text-selected="true"]').forEach((el) => {
      el.removeAttribute('data-text-selected');
    });
    if (selectedTextKey) {
      doc
        .querySelectorAll(`[data-text-key="${CSS.escape(selectedTextKey)}"]`)
        .forEach((el) => el.setAttribute('data-text-selected', 'true'));
    }
  }, [mountNode, selectedTextKey]);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc || !mountNode) return;
    const handleTextClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-text-key]') as HTMLElement | null;
      if (!target) return;
      const key = target.getAttribute('data-text-key');
      if (key) onSelectTextRef.current?.(key);
    };
    doc.addEventListener('click', handleTextClick, true);
    return () => doc.removeEventListener('click', handleTextClick, true);
  }, [mountNode]);

  // Interactive drag-to-pan and wheel-to-zoom on [data-crop-key] images inside preview iframe
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc || !mountNode) return;

    if (!hasCropHandler) {
      doc.body.removeAttribute('data-preview-crop-enabled');
      return;
    }

    ensureHighlightStyle(doc);
    doc.body.setAttribute('data-preview-crop-enabled', 'true');

    const findCropTargetAtPoint = (
      rawTarget: EventTarget | null,
      clientX: number,
      clientY: number
    ): HTMLElement | null => {
      const direct = (rawTarget as HTMLElement | null)?.closest?.('[data-crop-key]') as HTMLElement | null;
      if (direct) return direct;

      // Fallback hit-test for background images covered by text containers (e.g. Hero banner)
      const candidates = Array.from(doc.querySelectorAll('[data-crop-key]')) as HTMLElement[];
      for (let i = candidates.length - 1; i >= 0; i -= 1) {
        const el = candidates[i];
        const rect = el.getBoundingClientRect();
        if (
          rect.width > 0 &&
          rect.height > 0 &&
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom
        ) {
          return el;
        }
      }
      return null;
    };

    let dragging: {
      key: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      zoom: number;
      width: number;
      height: number;
    } | null = null;

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement | null)?.closest?.('button, a, input, select, textarea')) {
        return;
      }
      const target = findCropTargetAtPoint(e.target, e.clientX, e.clientY);
      if (!target) return;
      const key = target.getAttribute('data-crop-key');
      if (!key) return;
      e.preventDefault();
      e.stopPropagation();

      onSelectCropRef.current?.(key);
      const activeViewport = viewportRef.current;
      const scopedKey = getScopedTransformKey(key, activeViewport);
      const current = resolveImageTransform(transformsRef.current, key, activeViewport);
      const rect = target.getBoundingClientRect();
      dragging = {
        key: scopedKey,
        startX: e.clientX,
        startY: e.clientY,
        origX: current.x,
        origY: current.y,
        zoom: current.zoom,
        width: Math.max(80, rect.width),
        height: Math.max(80, rect.height),
      };
      doc.body.setAttribute('data-preview-crop-dragging', 'true');
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragging) return;
      e.preventDefault();
      const dx = e.clientX - dragging.startX;
      const dy = e.clientY - dragging.startY;
      // Direct 1:1 drag direction (drag right -> image shifts right)
      const deltaXPercent = (dx / dragging.width) * 100;
      const deltaYPercent = (dy / dragging.height) * 100;
      const next = clampImageTransform({
        x: dragging.origX + deltaXPercent,
        y: dragging.origY + deltaYPercent,
        zoom: dragging.zoom,
      });
      onTransformRef.current?.(dragging.key, next);
    };

    const handleMouseUp = () => {
      if (!dragging) return;
      dragging = null;
      doc.body.removeAttribute('data-preview-crop-dragging');
    };

    const handleWheel = (e: WheelEvent) => {
      const target = findCropTargetAtPoint(e.target, e.clientX, e.clientY);
      if (!target) return;
      const key = target.getAttribute('data-crop-key');
      if (!key) return;
      // Allow wheel zoom when Ctrl/Alt held or when this image is currently selected
      if (!e.ctrlKey && !e.altKey && selectedCropKeyRef.current !== key) {
        return;
      }
      e.preventDefault();
      onSelectCropRef.current?.(key);
      const activeViewport = viewportRef.current;
      const scopedKey = getScopedTransformKey(key, activeViewport);
      const current = resolveImageTransform(transformsRef.current, key, activeViewport);
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      const next = clampImageTransform({
        x: current.x,
        y: current.y,
        zoom: current.zoom + step,
      });
      onTransformRef.current?.(scopedKey, next);
    };

    doc.addEventListener('mousedown', handleMouseDown, true);
    doc.addEventListener('mousemove', handleMouseMove, true);
    doc.addEventListener('mouseup', handleMouseUp, true);
    window.addEventListener('mouseup', handleMouseUp, true);
    doc.addEventListener('wheel', handleWheel, { passive: false, capture: true });

    return () => {
      doc.removeEventListener('mousedown', handleMouseDown, true);
      doc.removeEventListener('mousemove', handleMouseMove, true);
      doc.removeEventListener('mouseup', handleMouseUp, true);
      window.removeEventListener('mouseup', handleMouseUp, true);
      doc.removeEventListener('wheel', handleWheel, true);
      doc.body.removeAttribute('data-preview-crop-dragging');
    };
  }, [mountNode, hasCropHandler]);

  const targetWidth = VIEWPORT_TARGET_WIDTH[viewport];
  const availableWidth = Math.max(240, containerSize.width);
  const availableHeight = Math.max(420, containerSize.height);

  const iframeWidth =
    viewport === 'desktop' && availableWidth > targetWidth ? availableWidth : targetWidth;
  const scale = iframeWidth > availableWidth ? availableWidth / iframeWidth : 1;
  const displayWidth = Math.floor(iframeWidth * scale);
  const iframeHeight = Math.ceil(availableHeight / scale);

  return (
    <div ref={containerRef} className="admin-preview-frame-host">
      <div
        className={`admin-preview-stage admin-preview-stage--${viewport}`}
        style={{
          width: displayWidth,
          height: availableHeight,
        }}
      >
        <iframe
          ref={iframeRef}
          title={title}
          srcDoc={IFRAME_SRC_DOC}
          onLoad={attachIframeDocument}
          className="admin-preview-iframe"
          style={{
            width: iframeWidth,
            height: iframeHeight,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
        />
      </div>
      {mountNode ? createPortal(children, mountNode) : null}
    </div>
  );
};
