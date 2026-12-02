import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface LivePreviewFrameProps {
  viewport: PreviewViewport;
  title?: string;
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

export const LivePreviewFrame: React.FC<LivePreviewFrameProps> = ({
  viewport,
  title = 'ONMATCH Product Live Preview',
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
