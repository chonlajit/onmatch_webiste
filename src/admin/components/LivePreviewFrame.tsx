import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface LivePreviewFrameProps {
  viewport: PreviewViewport;
  title?: string;
  activeSectionSelector?: string | null;
  activeSectionLabel?: string | null;
  isolateSectionSelector?: string | null;
  children: React.ReactNode;
}

const VIEWPORT_TARGET_WIDTH: Record<PreviewViewport, number> = {
  desktop: 1280,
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

function syncHeadStyles(targetDoc: Document): void {
  const targetHead = targetDoc.head;
  if (!targetHead) return;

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
  children,
}) => {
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
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [activeSectionSelector, activeSectionLabel, isolateSectionSelector, mountNode, viewport]);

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
