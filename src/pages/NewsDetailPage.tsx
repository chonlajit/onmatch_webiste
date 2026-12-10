import React, { useEffect, useState } from 'react';
import { newsService } from '../services/api';
import {
  NEWS_CHANGED_EVENT,
  NEWS_STORAGE_KEY,
} from '../services/adminNewsService';
import { NewsEntity } from '../types/news';
import { trackPageView } from '../analytics/gtm';
import { analyticsService } from '../services/analyticsService';
import { useLanguage } from '../i18n/LanguageContext';

interface NewsDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  previewNews?: NewsEntity;
  previewMode?: boolean;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.replace('/', '').trim();
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    return null;
  } catch {
    return null;
  }
}

export const NewsDetailPage: React.FC<NewsDetailPageProps> = ({
  slug,
  onNavigate,
  previewNews,
  previewMode = false,
}) => {
  const { lang, t, localize } = useLanguage();
  const [news, setNews] = useState<NewsEntity | null>(() => (previewMode ? previewNews ?? null : null));
  const [loading, setLoading] = useState(!previewMode);

  useEffect(() => {
    if (previewMode) {
      setNews(previewNews ?? null);
      setLoading(false);
      return;
    }
    let active = true;
    const loadNews = () => {
      setLoading(true);
      newsService
        .getNewsBySlug(slug)
        .then((item) => {
          if (!active) return;
          setNews(item);
          if (item) {
            trackPageView('news_detail', `${item.titleTh || item.titleEn} — ONMATCH`);
          }
        })
        .catch(() => {
          if (active) setNews(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === NEWS_STORAGE_KEY) {
        loadNews();
      }
    };

    loadNews();
    window.scrollTo(0, 0);
    window.addEventListener(NEWS_CHANGED_EVENT, loadNews);
    window.addEventListener('storage', handleStorage);
    return () => {
      active = false;
      window.removeEventListener(NEWS_CHANGED_EVENT, loadNews);
      window.removeEventListener('storage', handleStorage);
    };
  }, [slug, previewMode, previewNews]);

  if (loading) {
    return (
      <div className="container section" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <p className="body-lead">กำลังโหลดรายละเอียดข่าวสาร...</p>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="container section" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <h1 className="heading-section">404 — ไม่พบข่าวสารที่คุณต้องการ</h1>
        <p className="body-lead" style={{ margin: '16px 0 24px 0' }}>
          ข่าวสารนี้อาจถูกซ่อน ยังไม่เผยแพร่ หรือไม่มีอยู่ในระบบ
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => onNavigate('/')}
        >
          กลับสู่หน้าหลัก
        </button>
      </div>
    );
  }

  const youtubeEmbed = news.videoUrl ? getYouTubeEmbedUrl(news.videoUrl) : null;
  const enabledLinks = [...news.externalLinks]
    .filter((l) => l.enabled && l.url.trim().length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const galleryImages = [...news.additionalImages]
    .filter((img) => img.url.trim().length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <article className="news-detail-page" data-theme="corporate">
      <div className="container" style={{ maxWidth: 920, paddingTop: 32, paddingBottom: 80 }}>
        <div style={{ marginBottom: 24 }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('/#news')}
            style={{
              background: 'transparent',
              border: '1px solid #d1d5db',
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontWeight: 600,
              color: '#20201e',
            }}
          >
            {t('news.backToAll')}
          </button>
        </div>

        <header style={{ marginBottom: 28 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 12,
              fontSize: 13.5,
              color: '#6b7280',
              fontWeight: 600,
            }}
          >
            {news.featured && (
              <span
                style={{
                  backgroundColor: '#ffca24',
                  color: '#20201e',
                  padding: '3px 10px',
                  borderRadius: 999,
                  fontSize: 12,
                }}
              >
                ★ Featured
              </span>
            )}
            <span>{news.category}</span>
            <span>·</span>
            <time dateTime={news.publishDate}>{news.publishDate}</time>
          </div>

          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              lineHeight: 1.25,
              margin: '0 0 12px',
              color: '#20201e',
              fontWeight: 700,
            }}
          >
            {lang === 'en' && news.titleEn.trim()
              ? news.titleEn
              : localize(news.titleTh || news.titleEn)}
          </h1>

          {lang === 'th' && news.titleTh && news.titleEn && (
            <p
              style={{
                fontSize: 18,
                color: '#52524c',
                margin: '0 0 12px',
                fontWeight: 500,
              }}
            >
              {news.titleEn}
            </p>
          )}

          <p style={{ fontSize: 17, lineHeight: 1.65, color: '#4b5563', margin: 0 }}>
            {localize(news.shortDescription)}
          </p>
        </header>

        {news.coverImage && (
          <div
            style={{
              marginBottom: 32,
              borderRadius: 16,
              overflow: 'hidden',
              border: '1px solid #e5e7eb',
            }}
          >
            <img
              src={news.coverImage}
              alt={news.titleTh || news.titleEn}
              style={{ width: '100%', maxHeight: 520, objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        <div
          style={{
            fontSize: 16.5,
            lineHeight: 1.85,
            color: '#20201e',
            whiteSpace: 'pre-wrap',
            marginBottom: 32,
          }}
        >
          {lang === 'en' && news.contentEn.trim()
            ? news.contentEn
            : localize(news.contentTh || news.contentEn)}
        </div>

        {lang === 'th' && news.contentEn && (
          <div
            style={{
              fontSize: 15.5,
              lineHeight: 1.8,
              color: '#4b5563',
              whiteSpace: 'pre-wrap',
              paddingTop: 20,
              borderTop: '1px solid #e5e7eb',
              marginBottom: 32,
            }}
          >
            {news.contentEn}
          </div>
        )}

        {news.videoUrl && (
          <section style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 20, margin: '0 0 14px', color: '#20201e' }}>
              วิดีโอที่เกี่ยวข้อง
            </h2>
            {youtubeEmbed ? (
              <div
                style={{
                  position: 'relative',
                  paddingBottom: '56.25%',
                  height: 0,
                  borderRadius: 12,
                  overflow: 'hidden',
                }}
              >
                <iframe
                  src={youtubeEmbed}
                  title={news.titleTh || news.titleEn}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 0,
                  }}
                />
              </div>
            ) : (
              <video
                src={news.videoUrl}
                controls
                playsInline
                style={{
                  width: '100%',
                  borderRadius: 12,
                  backgroundColor: '#111',
                }}
              />
            )}
          </section>
        )}

        {galleryImages.length > 0 && (
          <section style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 20, margin: '0 0 16px', color: '#20201e' }}>
              ภาพประกอบเพิ่มเติม
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 16,
              }}
            >
              {galleryImages.map((img) => (
                <figure
                  key={img.id}
                  style={{
                    margin: 0,
                    borderRadius: 12,
                    overflow: 'hidden',
                    border: '1px solid #e5e7eb',
                    backgroundColor: '#fafafa',
                  }}
                >
                  <img
                    src={img.url}
                    alt={img.caption || news.titleTh || news.titleEn}
                    style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }}
                  />
                  {img.caption && (
                    <figcaption
                      style={{
                        padding: '10px 12px',
                        fontSize: 13.5,
                        color: '#4b5563',
                      }}
                    >
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {enabledLinks.length > 0 && (
          <section
            style={{
              padding: 24,
              borderRadius: 16,
              backgroundColor: '#f7f7f2',
              border: '1px solid #e5e5dc',
              marginBottom: 28,
            }}
          >
            <h2 style={{ fontSize: 18, margin: '0 0 14px', color: '#20201e' }}>
              ลิงก์และช่องทางเพิ่มเติม
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {enabledLinks.map((link) => {
                const isFacebook =
                  link.type === 'facebook_post' || link.type === 'facebook_page';
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      analyticsService.trackExternalLinkClick(link.label, link.url)
                    }
                    className={isFacebook ? 'btn-primary' : undefined}
                    style={
                      isFacebook
                        ? { textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }
                        : {
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '10px 18px',
                            borderRadius: 10,
                            backgroundColor: '#20201e',
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: 14,
                          }
                    }
                  >
                    <span>{link.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {news.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {news.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: 12.5,
                  padding: '4px 12px',
                  borderRadius: 999,
                  backgroundColor: '#f3f4f6',
                  color: '#374151',
                  fontWeight: 500,
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};
