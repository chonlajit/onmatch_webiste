import React, { useCallback, useEffect, useState } from 'react';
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
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminAuditPage } from './pages/AdminAuditPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { authClient } from '../services/authClient';
import { adminAccessService } from '../services/adminAccessService';
import { AdminPermission } from '../types/adminAuth';
import { adminProductService } from '../services/adminProductService';
import { adminLandingService } from '../services/adminLandingService';
import { adminCompanyService } from '../services/adminCompanyService';
import { adminNewsService } from '../services/adminNewsService';
import { analyticsService } from '../services/analyticsService';

interface AdminAppProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({ currentPath, onNavigate }) => {
  const [authState, setAuthState] = useState<'checking' | 'authenticated' | 'unauthenticated'>(() =>
    authClient.getAccessToken() ? 'authenticated' : 'checking'
  );
  const [hydrating, setHydrating] = useState(false);

  const hydrateAll = useCallback(async () => {
    setHydrating(true);
    try {
      const profile = await adminAccessService.hydrateProfile();
      const isSuper = profile?.adminLevel === 'super_admin';
      const perms = new Set(profile?.permissions ?? []);
      const tasks: Promise<unknown>[] = [];

      if (isSuper || perms.has('dashboard') || perms.has('products')) {
        tasks.push(adminProductService.hydrateFromServer());
      }
      if (isSuper || perms.has('dashboard') || perms.has('landing')) {
        tasks.push(adminLandingService.hydrateFromServer());
      }
      if (isSuper || perms.has('dashboard') || perms.has('company')) {
        tasks.push(adminCompanyService.hydrateFromServer());
      }
      if (isSuper || perms.has('dashboard') || perms.has('news')) {
        tasks.push(adminNewsService.hydrateFromServer());
      }
      if (isSuper || perms.has('dashboard') || perms.has('analytics')) {
        tasks.push(analyticsService.hydrateFromServer());
      }

      await Promise.all(tasks);
    } finally {
      setHydrating(false);
    }
  }, []);

  useEffect(() => {
    authClient.setOnForceLogin(() => {
      adminAccessService.clearProfile();
      setAuthState('unauthenticated');
    });

    let active = true;
    if (authClient.getAccessToken()) {
      setAuthState('authenticated');
      void hydrateAll();
    } else {
      authClient.refresh().then((ok) => {
        if (!active) return;
        if (ok) {
          setAuthState('authenticated');
          void hydrateAll();
        } else {
          setAuthState('unauthenticated');
        }
      });
    }

    return () => {
      active = false;
    };
  }, [hydrateAll]);

  const handleLoginSuccess = useCallback(() => {
    setAuthState('authenticated');
    void hydrateAll();
  }, [hydrateAll]);

  if (authState === 'checking' || (authState === 'authenticated' && hydrating)) {
    return (
      <div
        className="admin-shell"
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#20201e',
          color: '#ffffff',
          fontSize: '15px',
        }}
      >
        กำลังตรวจสอบสิทธิ์และโหลดข้อมูลระบบผู้ดูแล...
      </div>
    );
  }

  if (authState === 'unauthenticated') {
    return (
      <AdminLoginPage
        onLoginSuccess={handleLoginSuccess}
        onNavigateHome={() => onNavigate('/')}
      />
    );
  }

  const normalizedPath =
    currentPath.length > 1 && currentPath.endsWith('/')
      ? currentPath.slice(0, -1)
      : currentPath;

  const renderForbidden = (requiredLabel: string) => {
    const fallbackRoute = adminAccessService.getFirstAllowedRoute();
    return (
      <AdminLayout
        currentPath={normalizedPath}
        title="ไม่มีสิทธิ์เข้าถึงหน้านี้ (403)"
        subtitle={`บัญชีของคุณไม่ได้รับอนุญาตให้เข้าถึงส่วน ${requiredLabel}`}
        onNavigate={onNavigate}
      >
        <div className="admin-card">
          <div className="admin-empty">
            <p>หากต้องการสิทธิ์เพิ่มเติม กรุณาติดต่อ Super Admin เพื่อปรับสิทธิ์บัญชีของคุณ</p>
            {fallbackRoute !== normalizedPath && (
              <button
                type="button"
                className="admin-btn admin-btn--primary"
                onClick={() => onNavigate(fallbackRoute)}
              >
                ไปยังหน้าที่คุณมีสิทธิ์เข้าถึง
              </button>
            )}
          </div>
        </div>
      </AdminLayout>
    );
  };

  const requirePerm = (perm: AdminPermission, label: string, element: React.ReactElement) =>
    adminAccessService.hasPermission(perm) ? element : renderForbidden(label);

  if (normalizedPath === '/admin') {
    if (!adminAccessService.hasPermission('dashboard')) {
      const firstAllowed = adminAccessService.getFirstAllowedRoute();
      if (firstAllowed !== '/admin') {
        onNavigate(firstAllowed);
        return null;
      }
      return renderForbidden('Dashboard');
    }
    return <AdminDashboardPage currentPath={normalizedPath} onNavigate={onNavigate} />;
  }

  if (normalizedPath === '/admin/users') {
    return adminAccessService.isSuperAdmin() ? (
      <AdminUsersPage currentPath={normalizedPath} onNavigate={onNavigate} />
    ) : (
      renderForbidden('User & Permissions (Super Admin เท่านั้น)')
    );
  }

  if (normalizedPath === '/admin/audit') {
    return adminAccessService.isSuperAdmin() ? (
      <AdminAuditPage currentPath={normalizedPath} onNavigate={onNavigate} />
    ) : (
      renderForbidden('Admin Audit Log (Super Admin เท่านั้น)')
    );
  }

  if (normalizedPath === '/admin/products') {
    return requirePerm(
      'products',
      'Product Management',
      <AdminProductsPage currentPath={normalizedPath} onNavigate={onNavigate} />
    );
  }

  if (normalizedPath === '/admin/products/new') {
    return requirePerm(
      'products',
      'Product Management',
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
      return requirePerm(
        'products',
        'Product Management',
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
    return requirePerm(
      'landing',
      'Landing Page',
      <AdminLandingPage currentPath={normalizedPath} onNavigate={onNavigate} />
    );
  }

  if (normalizedPath === '/admin/company') {
    return requirePerm(
      'company',
      'Company Information',
      <AdminCompanyPage currentPath={normalizedPath} onNavigate={onNavigate} />
    );
  }

  if (normalizedPath === '/admin/analytics') {
    return requirePerm(
      'analytics',
      'Website Analytics',
      <AdminAnalyticsPage currentPath={normalizedPath} onNavigate={onNavigate} />
    );
  }

  if (normalizedPath === '/admin/news') {
    return requirePerm(
      'news',
      'News & Updates',
      <AdminNewsPage currentPath={normalizedPath} onNavigate={onNavigate} />
    );
  }

  if (normalizedPath === '/admin/news/new') {
    return requirePerm(
      'news',
      'News & Updates',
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
      return requirePerm(
        'news',
        'News & Updates',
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
