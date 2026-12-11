import React, { useEffect, useState } from 'react';
import { ProductEntity } from '../../types/product';
import { NewsEntity } from '../../types/news';
import { CompanyInfo } from '../../types/company';
import { LandingCmsRecord } from '../../types/landing';
import {
  adminProductService,
  PRODUCTS_CHANGED_EVENT,
} from '../../services/adminProductService';
import {
  adminNewsService,
  NEWS_CHANGED_EVENT,
} from '../../services/adminNewsService';
import {
  adminCompanyService,
  COMPANY_INFO_CHANGED_EVENT,
} from '../../services/adminCompanyService';
import {
  adminLandingService,
  LANDING_CONTENT_CHANGED_EVENT,
} from '../../services/adminLandingService';
import {
  ANALYTICS_CHANGED_EVENT,
  analyticsService,
} from '../../services/analyticsService';
import { AdminLayout } from '../components/AdminLayout';

interface AdminDashboardPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  currentPath,
  onNavigate,
}) => {
  const [products, setProducts] = useState<ProductEntity[]>([]);
  const [newsList, setNewsList] = useState<NewsEntity[]>([]);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(() =>
    adminCompanyService.getCompanyInfo()
  );
  const [landingRecord, setLandingRecord] = useState<LandingCmsRecord>(() =>
    adminLandingService.getRecord()
  );
  const [analyticsCount, setAnalyticsCount] = useState<number>(() =>
    analyticsService.getAllEvents().filter((e) => e.eventType === 'page_view').length
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const refresh = () => {
      setProducts(adminProductService.getAllProducts());
      setNewsList(adminNewsService.getAllNews());
      setCompanyInfo(adminCompanyService.getCompanyInfo());
      setLandingRecord(adminLandingService.getRecord());
      setAnalyticsCount(
        analyticsService.getAllEvents().filter((e) => e.eventType === 'page_view').length
      );
      setLoading(false);
    };
    refresh();
    window.addEventListener(PRODUCTS_CHANGED_EVENT, refresh);
    window.addEventListener(NEWS_CHANGED_EVENT, refresh);
    window.addEventListener(COMPANY_INFO_CHANGED_EVENT, refresh);
    window.addEventListener(LANDING_CONTENT_CHANGED_EVENT, refresh);
    window.addEventListener(ANALYTICS_CHANGED_EVENT, refresh);
    return () => {
      window.removeEventListener(PRODUCTS_CHANGED_EVENT, refresh);
      window.removeEventListener(NEWS_CHANGED_EVENT, refresh);
      window.removeEventListener(COMPANY_INFO_CHANGED_EVENT, refresh);
      window.removeEventListener(LANDING_CONTENT_CHANGED_EVENT, refresh);
      window.removeEventListener(ANALYTICS_CHANGED_EVENT, refresh);
    };
  }, []);

  const totalCount = products.length;
  const publishedCount = products.filter((p) => p.status === 'published').length;
  const draftCount = products.filter((p) => p.status === 'draft').length;
  const archivedCount = products.filter((p) => p.status === 'archived').length;

  const publishedNewsCount = newsList.filter((n) => n.status === 'published').length;
  const draftNewsCount = newsList.filter((n) => n.status === 'draft').length;

  const recentProducts = [...products]
    .sort((a, b) => {
      const timeA = a.statistics.updatedAt ? Date.parse(a.statistics.updatedAt) : 0;
      const timeB = b.statistics.updatedAt ? Date.parse(b.statistics.updatedAt) : 0;
      return timeB - timeA || a.order - b.order;
    })
    .slice(0, 6);

  return (
    <AdminLayout
      currentPath={currentPath}
      title="Admin Dashboard"
      subtitle="ภาพรวม ONMATCH Corporate CMS (Products · Landing Page · Company Info · News)"
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => onNavigate('/admin/news/new')}
          >
            ＋ สร้างข่าวใหม่
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            onClick={() => onNavigate('/admin/products/new')}
          >
            ＋ เพิ่มผลิตภัณฑ์ใหม่
          </button>
        </>
      }
    >
      <div className="admin-stats-grid">
        <div className="admin-stat-card admin-stat-card--accent">
          <p className="admin-stat-card__label">Total Products</p>
          <p className="admin-stat-card__value">{totalCount}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Published Products</p>
          <p className="admin-stat-card__value">{publishedCount}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Draft Products</p>
          <p className="admin-stat-card__value">{draftCount}</p>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-card__label">Archived Products</p>
          <p className="admin-stat-card__value">{archivedCount}</p>
        </div>
      </div>

      {/* Corporate CMS Modules Overview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div className="admin-stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 15 }}>🏠 Landing Page</strong>
            <span className={`admin-badge admin-badge--${landingRecord.status}`}>
              {landingRecord.status}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
            จัดการ Hero, About, Mission, Products และ News Section พร้อม Live Preview
          </p>
          <div>
            <button
              type="button"
              className="admin-btn admin-btn--dark admin-btn--sm"
              onClick={() => onNavigate('/admin/landing')}
            >
              จัดการหน้า Landing Page →
            </button>
          </div>
        </div>

        <div className="admin-stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 15 }}>🏢 Company Information</strong>
            <span className="admin-badge admin-badge--published">Shared</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
            {companyInfo.profile.nameTh || companyInfo.profile.nameEn} · Social{' '}
            {companyInfo.socialLinks.length} ช่องทาง · External Links{' '}
            {companyInfo.externalLinks.length} รายการ
          </p>
          <div>
            <button
              type="button"
              className="admin-btn admin-btn--dark admin-btn--sm"
              onClick={() => onNavigate('/admin/company')}
            >
              แก้ไขข้อมูลบริษัท →
            </button>
          </div>
        </div>

        <div className="admin-stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 15 }}>📰 News &amp; Updates</strong>
            <span className="admin-badge admin-badge--published">
              {publishedNewsCount} Published
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
            ทั้งหมด {newsList.length} ข่าว (Published {publishedNewsCount} · Draft {draftNewsCount})
          </p>
          <div>
            <button
              type="button"
              className="admin-btn admin-btn--dark admin-btn--sm"
              onClick={() => onNavigate('/admin/news')}
            >
              จัดการข่าวสารทั้งหมด →
            </button>
          </div>
        </div>

        <div className="admin-stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 15 }}>📈 Website Analytics</strong>
            <span className="admin-badge admin-badge--draft">Local Dev</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>
            บันทึก Page Views ในเบราว์เซอร์นี้แล้ว {analyticsCount} ครั้ง (ไม่ใช่สถิติ Production)
          </p>
          <div>
            <button
              type="button"
              className="admin-btn admin-btn--dark admin-btn--sm"
              onClick={() => onNavigate('/admin/analytics')}
            >
              เปิดรายงาน Analytics →
            </button>
          </div>
        </div>
      </div>

      <section className="admin-card" aria-label="Recent Products">
        <div className="admin-card__header">
          <h2 className="admin-card__title">ผลิตภัณฑ์ล่าสุด (Recent Products)</h2>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={() => onNavigate('/admin/products')}
          >
            ดูทั้งหมด →
          </button>
        </div>

        {loading ? (
          <div className="admin-empty">กำลังโหลดข้อมูลผลิตภัณฑ์...</div>
        ) : recentProducts.length === 0 ? (
          <div className="admin-empty">
            <p>ยังไม่มีข้อมูลผลิตภัณฑ์ในระบบ</p>
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={() => onNavigate('/admin/products/new')}
            >
              ＋ เพิ่มผลิตภัณฑ์แรก
            </button>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ลำดับ</th>
                  <th>ผลิตภัณฑ์</th>
                  <th>Slug</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {recentProducts.map((item) => (
                  <tr key={item.id}>
                    <td>{item.order}</td>
                    <td>
                      <div className="admin-product-cell">
                        <span
                          className="admin-color-dot"
                          style={{ backgroundColor: item.themeColor }}
                          aria-hidden="true"
                        />
                        <strong>{item.name}</strong>
                      </div>
                    </td>
                    <td>
                      <code className="admin-slug-code">{item.slug}</code>
                    </td>
                    <td>
                      <span className={`admin-badge admin-badge--${item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--secondary admin-btn--sm"
                          onClick={() => onNavigate(`/admin/products/${item.slug}`)}
                        >
                          แก้ไข
                        </button>
                        {item.status === 'published' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--dark admin-btn--sm"
                            onClick={() => onNavigate(`/products/${item.slug}`)}
                          >
                            ดูหน้าเว็บ ↗
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminLayout>
  );
};
