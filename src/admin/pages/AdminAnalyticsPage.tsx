import React, { useEffect, useMemo, useState } from 'react';
import {
  ANALYTICS_CHANGED_EVENT,
  analyticsService,
  computeAnalyticsReport,
} from '../../services/analyticsService';
import {
  adminProductService,
  PRODUCTS_CHANGED_EVENT,
} from '../../services/adminProductService';
import { ProductEntity } from '../../types/product';
import {
  AnalyticsDateRangePreset,
  AnalyticsGranularity,
  AnalyticsSourceFilter,
  VisitorAnalyticsEvent,
} from '../../types/visitorAnalytics';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface AdminAnalyticsPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0s';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export const AdminAnalyticsPage: React.FC<AdminAnalyticsPageProps> = ({
  currentPath,
  onNavigate,
}) => {
  const [events, setEvents] = useState<VisitorAnalyticsEvent[]>(() =>
    analyticsService.getAllEvents()
  );
  const [products, setProducts] = useState<ProductEntity[]>(() =>
    adminProductService.getAllProducts()
  );
  const [trackingEnabled, setTrackingEnabled] = useState<boolean>(() =>
    analyticsService.isTrackingEnabled()
  );

  const [preset, setPreset] = useState<AnalyticsDateRangePreset>('30d');
  const [customStart, setCustomStart] = useState<string>(() => {
    const d = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [customEnd, setCustomEnd] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [granularity, setGranularity] = useState<AnalyticsGranularity>('daily');
  const sourceFilter: AnalyticsSourceFilter = 'live';

  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmMode, setConfirmMode] = useState<'clear-all' | null>(null);

  useEffect(() => {
    const syncAnalytics = () => {
      setEvents(analyticsService.getAllEvents());
      setTrackingEnabled(analyticsService.isTrackingEnabled());
    };
    const syncProducts = () => setProducts(adminProductService.getAllProducts());

    window.addEventListener(ANALYTICS_CHANGED_EVENT, syncAnalytics);
    window.addEventListener(PRODUCTS_CHANGED_EVENT, syncProducts);
    window.addEventListener('storage', syncAnalytics);
    return () => {
      window.removeEventListener(ANALYTICS_CHANGED_EVENT, syncAnalytics);
      window.removeEventListener(PRODUCTS_CHANGED_EVENT, syncProducts);
      window.removeEventListener('storage', syncAnalytics);
    };
  }, []);

  useEffect(() => {
    void analyticsService.hydrateFromServer();
  }, []);

  const report = useMemo(
    () =>
      computeAnalyticsReport(events, products, {
        preset,
        customStart,
        customEnd,
        granularity,
        sourceFilter,
      }),
    [events, products, preset, customStart, customEnd, granularity, sourceFilter]
  );

  const handleConfirmClear = () => {
    if (confirmMode === 'clear-all') {
      analyticsService.clearAllAnalytics();
      setFeedback('ล้างข้อมูลแคชในหน้านี้เรียบร้อยแล้ว (กดรีเฟรชเพื่อโหลดข้อมูลจริงจากเซิร์ฟเวอร์อีกครั้ง)');
    }
    setConfirmMode(null);
  };

  const handleToggleTracking = () => {
    const next = !trackingEnabled;
    analyticsService.setTrackingEnabled(next);
    setTrackingEnabled(next);
    setFeedback(
      next
        ? 'เปิดใช้งาน Local Visitor Tracking บนหน้าเว็บสาธารณะแล้ว'
        : 'ปิดใช้งาน Local Visitor Tracking ชั่วคราวแล้ว'
    );
  };

  const maxTimeSeriesViews = Math.max(
    1,
    ...report.timeSeries.map((pt) => pt.pageViews)
  );

  return (
    <AdminLayout
      currentPath={currentPath}
      title="Website Analytics"
      subtitle="ติดตามสถิติการเข้าชมจริง พฤติกรรมผู้ใช้งาน และความนิยมของผลิตภัณฑ์ (Live MongoDB Analytics)"
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => {
              void analyticsService.hydrateFromServer().then(() => {
                setFeedback('อัปเดตข้อมูลสถิติล่าสุดจากเซิร์ฟเวอร์เรียบร้อยแล้ว');
              });
            }}
          >
            🔄 รีเฟรชข้อมูลจริง
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={handleToggleTracking}
          >
            {trackingEnabled ? '🟢 Tracking: ON' : '⚪ Tracking: OFF'}
          </button>
        </>
      }
    >
      {/* Live MongoDB Analytics Status Banner */}
      <div
        role="note"
        style={{
          backgroundColor: '#ecfdf5',
          border: '1px solid #a7f3d0',
          color: '#065f46',
          padding: '12px 16px',
          borderRadius: 12,
          marginBottom: 16,
          fontSize: 13.5,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <span>
          🟢 Live Analytics (MongoDB) — บันทึกการเข้าชมจริงแบบไม่ระบุตัวตน (ไม่นับหน้า /admin และ Live Preview)
        </span>
        <span style={{ fontSize: 12, fontWeight: 600 }}>
          Live Events: {report.liveEventsCount}
        </span>
      </div>

      {feedback && (
        <div className="admin-alert admin-alert--success" role="status">
          <span>{feedback}</span>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={() => setFeedback(null)}
            aria-label="ปิดการแจ้งเตือน"
          >
            ×
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="admin-editor-bar">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="admin-select"
            style={{ width: 'auto', minWidth: 160 }}
            aria-label="เลือกช่วงเวลา"
            value={preset}
            onChange={(e) => setPreset(e.target.value as AnalyticsDateRangePreset)}
          >
            <option value="today">Today (วันนี้)</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="custom">Custom Date Range</option>
          </select>

          {preset === 'custom' && (
            <>
              <input
                type="date"
                className="admin-input"
                style={{ width: 'auto' }}
                aria-label="วันที่เริ่มต้น"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
              />
              <span style={{ fontSize: 13, color: '#6b7280' }}>ถึง</span>
              <input
                type="date"
                className="admin-input"
                style={{ width: 'auto' }}
                aria-label="วันที่สิ้นสุด"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
              />
            </>
          )}

          <select
            className="admin-select"
            style={{ width: 'auto', minWidth: 130 }}
            aria-label="เลือกความละเอียดกราฟ"
            value={granularity}
            onChange={(e) => setGranularity(e.target.value as AnalyticsGranularity)}
          >
            <option value="daily">Daily Visits</option>
            <option value="weekly">Weekly Visits</option>
            <option value="monthly">Monthly Visits</option>
          </select>
        </div>

        <button
          type="button"
          className="admin-btn admin-btn--secondary admin-btn--sm"
          onClick={() => setConfirmMode('clear-all')}
          disabled={events.length === 0}
        >
          ล้าง Event ทั้งหมด
        </button>
      </div>

      {/* Overview Metrics */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card admin-stat-card--accent">
          <p className="admin-stat-card__label">Total Page Views</p>
          <p className="admin-stat-card__value">{report.overview.totalPageViews}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Unique Visitors (Anon)</p>
          <p className="admin-stat-card__value">{report.overview.uniqueVisitors}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Total Sessions</p>
          <p className="admin-stat-card__value">{report.overview.totalSessions}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Avg. Session Duration</p>
          <p className="admin-stat-card__value">
            {formatDuration(report.overview.avgSessionDurationSec)}
          </p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Bounce Rate</p>
          <p className="admin-stat-card__value" style={{ fontSize: report.overview.bounceRate === null ? 18 : 32 }}>
            {report.overview.bounceRate !== null
              ? `${report.overview.bounceRate}%`
              : 'ข้อมูลไม่เพียงพอ'}
          </p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">CTA Clicks</p>
          <p className="admin-stat-card__value">{report.overview.ctaClicks}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Product Page Views</p>
          <p className="admin-stat-card__value">{report.overview.productPageViews}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Download Clicks (iOS / Android)</p>
          <p className="admin-stat-card__value">{report.overview.storeClicks}</p>
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
            iOS: <strong>{report.overview.iosStoreClicks}</strong> · Android:{' '}
            <strong>{report.overview.androidStoreClicks}</strong>
          </p>
        </div>
      </div>

      {/* Visits Over Time Chart */}
      <section className="admin-card" style={{ marginBottom: 20 }}>
        <div className="admin-card__header">
          <h2 className="admin-card__title">
            Website Visits Over Time ({granularity.toUpperCase()})
          </h2>
          <span style={{ fontSize: 12.5, color: '#6b7280' }}>
            Page Views vs. Unique Visitors
          </span>
        </div>
        <div style={{ padding: 20 }}>
          {report.timeSeries.length === 0 ? (
            <div className="admin-empty" style={{ padding: '24px 12px' }}>
              <p>ยังไม่มีข้อมูลการเข้าชมในช่วงเวลานี้ — เมื่อมีผู้ใช้งานเข้าชมหน้าเว็บสาธารณะ ข้อมูลจะถูกบันทึกและแสดงที่นี่โดยอัตโนมัติ</p>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: 10,
                height: 220,
                overflowX: 'auto',
                paddingBottom: 8,
              }}
            >
              {report.timeSeries.map((pt) => {
                const heightPct = Math.max(8, Math.round((pt.pageViews / maxTimeSeriesViews) * 100));
                return (
                  <div
                    key={pt.bucketKey}
                    style={{
                      flex: '1 0 42px',
                      maxWidth: 64,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                      gap: 6,
                    }}
                    title={`${pt.label}: ${pt.pageViews} page views, ${pt.uniqueVisitors} unique visitors`}
                  >
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: '#20201e' }}>
                      {pt.pageViews}
                    </span>
                    <div
                      style={{
                        width: '100%',
                        height: `${heightPct}%`,
                        backgroundColor: '#20201e',
                        borderTop: '4px solid #ffca24',
                        borderRadius: '6px 6px 2px 2px',
                        minHeight: 12,
                      }}
                    />
                    <span style={{ fontSize: 11, color: '#6b7280', whiteSpace: 'nowrap' }}>
                      {pt.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Device Distribution & Traffic Sources */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: 20,
          marginBottom: 20,
        }}
      >
        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">Device Distribution</h2>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {report.deviceDistribution.map((item) => (
              <div key={item.label}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13.5,
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  <span>{item.label}</span>
                  <span>
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
                <div
                  style={{
                    height: 10,
                    backgroundColor: '#ecece6',
                    borderRadius: 999,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${item.percentage}%`,
                      height: '100%',
                      backgroundColor: '#ffca24',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__header">
            <h2 className="admin-card__title">Traffic Sources</h2>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {report.trafficSources.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13.5, color: '#6b7280' }}>
                ยังไม่มีข้อมูลแหล่งที่มาในช่วงเวลานี้
              </p>
            ) : (
              report.trafficSources.map((src) => (
                <div key={src.label}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 13.5,
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    <span>{src.label}</span>
                    <span>
                      {src.count} ({src.percentage}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: 10,
                      backgroundColor: '#ecece6',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${src.percentage}%`,
                        height: '100%',
                        backgroundColor: '#20201e',
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Product Analytics */}
      <section className="admin-card" style={{ marginBottom: 20 }}>
        <div className="admin-card__header">
          <h2 className="admin-card__title">
            Product Analytics (ดึงชื่อผลิตภัณฑ์จาก Product Service)
          </h2>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Product Page Views</th>
                <th>CTA Clicks</th>
                <th>iOS (App Store)</th>
                <th>Android (Google Play)</th>
                <th>รวม Download</th>
                <th>Relative Popularity</th>
              </tr>
            </thead>
            <tbody>
              {report.productAnalytics.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#6b7280' }}>
                    ยังไม่มีข้อมูลสถิติผลิตภัณฑ์
                  </td>
                </tr>
              ) : (
                report.productAnalytics.map((prod) => (
                  <tr key={prod.productSlug}>
                    <td>
                      <strong>{prod.productName}</strong>{' '}
                      <code className="admin-slug-code">/{prod.productSlug}</code>
                    </td>
                    <td>{prod.productViews}</td>
                    <td>{prod.ctaClicks}</td>
                    <td>
                      <strong>{prod.iosStoreClicks}</strong>
                    </td>
                    <td>
                      <strong>{prod.androidStoreClicks}</strong>
                    </td>
                    <td>{prod.storeClicks}</td>
                    <td style={{ minWidth: 160 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          style={{
                            flex: 1,
                            height: 8,
                            backgroundColor: '#ecece6',
                            borderRadius: 999,
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${prod.relativePopularity}%`,
                              height: '100%',
                              backgroundColor: '#ffca24',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600, minWidth: 36 }}>
                          {prod.relativePopularity}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Top Pages */}
      <section className="admin-card">
        <div className="admin-card__header">
          <h2 className="admin-card__title">Top Viewed Pages</h2>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Page Path</th>
                <th>Page Title</th>
                <th>Page Views</th>
                <th>Unique Visitors</th>
                <th>% of Total Views</th>
              </tr>
            </thead>
            <tbody>
              {report.topPages.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#6b7280' }}>
                    ยังไม่มีข้อมูลการเข้าชมหน้าเว็บในช่วงเวลานี้
                  </td>
                </tr>
              ) : (
                report.topPages.map((pg) => (
                  <tr key={pg.pagePath}>
                    <td>
                      <code className="admin-slug-code">{pg.pagePath}</code>
                    </td>
                    <td>{pg.pageTitle}</td>
                    <td>{pg.pageViews}</td>
                    <td>{pg.uniqueVisitors}</td>
                    <td>{pg.percentageOfTotal}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(confirmMode)}
        title="ยืนยันการล้างข้อมูลแคช Analytics?"
        message="ระบบจะล้างแคช Analytics ในหน้านี้ชั่วคราว (ข้อมูลจริงใน MongoDB จะยังอยู่ครบ และสามารถกดรีเฟรชเพื่อโหลดกลับมาได้)"
        confirmLabel="ยืนยันการล้างข้อมูล"
        variant="danger"
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmMode(null)}
      />
    </AdminLayout>
  );
};
