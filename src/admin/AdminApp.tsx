import React from 'react';
import '../styles/admin.css';
import { AdminLayout } from './components/AdminLayout';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminProductEditorPage } from './pages/AdminProductEditorPage';
import { AdminProductsPage } from './pages/AdminProductsPage';
import { AdminLandingPage } from './pages/AdminLandingPage';
import { AdminCompanyPage } from './pages/AdminCompanyPage';
import { AdminNewsPage } from './pages/AdminNewsPage';
import { AdminNewsEditorPage } from './pages/AdminNewsEditorPage';
import { AdminAnalyticsPage } from './pages/AdminAnalyticsPage';

interface AdminAppProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({ currentPath, onNavigate }) => {
  const normalizedPath =
    currentPath.length > 1 && currentPath.endsWith('/')
      ? currentPath.slice(0, -1)
      : currentPath;

  if (normalizedPath === '/admin') {
    return <AdminDashboardPage currentPath={normalizedPath} onNavigate={onNavigate} />;
  }

  if (normalizedPath === '/admin/products') {
    return <AdminProductsPage currentPath={normalizedPath} onNavigate={onNavigate} />;
  }

  if (normalizedPath === '/admin/products/new') {
    return (
      <AdminProductEditorPage
        mode="create"
        currentPath={normalizedPath}
        onNavigate={onNavigate}
      />
    );
  }

  if (normalizedPath.startsWith('/admin/products/')) {
    const rawSlug = normalizedPath.slice('/admin/products/'.length).split('/')[0];
    if (rawSlug) {
      let decodedSlug = rawSlug;
      try {
        decodedSlug = decodeURIComponent(rawSlug);
      } catch {
        decodedSlug = rawSlug;
      }
      return (
        <AdminProductEditorPage
          mode="edit"
          slug={decodedSlug}
          currentPath={normalizedPath}
          onNavigate={onNavigate}
        />
      );
    }
  }

  if (normalizedPath === '/admin/landing') {
    return <AdminLandingPage currentPath={normalizedPath} onNavigate={onNavigate} />;
  }

  if (normalizedPath === '/admin/company') {
    return <AdminCompanyPage currentPath={normalizedPath} onNavigate={onNavigate} />;
  }

  if (normalizedPath === '/admin/analytics') {
    return <AdminAnalyticsPage currentPath={normalizedPath} onNavigate={onNavigate} />;
  }

  if (normalizedPath === '/admin/news') {
    return <AdminNewsPage currentPath={normalizedPath} onNavigate={onNavigate} />;
  }

  if (normalizedPath === '/admin/news/new') {
    return (
      <AdminNewsEditorPage
        mode="create"
        currentPath={normalizedPath}
        onNavigate={onNavigate}
      />
    );
  }

  if (normalizedPath.startsWith('/admin/news/')) {
    const rawId = normalizedPath.slice('/admin/news/'.length).split('/')[0];
    if (rawId) {
      let decodedId = rawId;
      try {
        decodedId = decodeURIComponent(rawId);
      } catch {
        decodedId = rawId;
      }
      return (
        <AdminNewsEditorPage
          mode="edit"
          newsId={decodedId}
          currentPath={normalizedPath}
          onNavigate={onNavigate}
        />
      );
    }
  }

  return (
    <AdminLayout
      currentPath={normalizedPath}
      title="ไม่พบหน้าในระบบ Admin (404)"
      subtitle={`เส้นทาง: ${normalizedPath}`}
      onNavigate={onNavigate}
      actions={
        <button
          type="button"
          className="admin-btn admin-btn--primary"
          onClick={() => onNavigate('/admin')}
        >
          กลับสู่ Admin Dashboard
        </button>
      }
    >
      <div className="admin-card">
        <div className="admin-empty">
          <p>ไม่พบเส้นทาง "{normalizedPath}" ในระบบ ONMATCH Admin CMS</p>
          <button
            type="button"
            className="admin-btn admin-btn--dark"
            onClick={() => onNavigate('/admin/products')}
          >
            ไปที่หน้าจัดการผลิตภัณฑ์
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};
