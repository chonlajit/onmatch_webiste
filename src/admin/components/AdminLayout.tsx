import React, { useEffect, useState } from 'react';
import { authClient } from '../../services/authClient';
import { adminAccessService } from '../../services/adminAccessService';
import { AdminPermission, AdminProfile } from '../../types/adminAuth';

interface AdminLayoutProps {
  currentPath: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentPath,
  title,
  subtitle,
  actions,
  onNavigate,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState<AdminProfile | null>(() => adminAccessService.getProfile());

  useEffect(() => {
    return adminAccessService.subscribe(() => {
      setProfile(adminAccessService.getProfile());
    });
  }, []);

  const isSuperAdmin = profile?.adminLevel === 'super_admin';
  const can = (perm: AdminPermission) =>
    isSuperAdmin || Boolean(profile?.permissions.includes(perm));

  const go = (path: string) => {
    setSidebarOpen(false);
    onNavigate(path);
  };

  const isDashboard = currentPath === '/admin' || currentPath === '/admin/';
  const isProducts =
    currentPath === '/admin/products' || currentPath.startsWith('/admin/products/');
  const isLanding = currentPath === '/admin/landing';
  const isCompany = currentPath === '/admin/company';
  const isNews =
    currentPath === '/admin/news' || currentPath.startsWith('/admin/news/');
  const isAnalytics = currentPath === '/admin/analytics';
  const isUsers = currentPath === '/admin/users';
  const isAudit = currentPath === '/admin/audit';
  const hasAnyCms = can('products') || can('landing') || can('company') || can('news');

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <div
          className="admin-sidebar__backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar ${sidebarOpen ? 'admin-sidebar--open' : ''}`}
        aria-label="Admin Navigation"
      >
        <div className="admin-sidebar__brand">
          <button
            type="button"
            className="admin-sidebar__logo"
            onClick={() => go('/admin')}
          >
            <span className="admin-sidebar__logo-mark">OM</span>
            <span>
              <span className="admin-sidebar__logo-title">ONMATCH</span>
              <span className="admin-sidebar__logo-sub">Admin CMS</span>
            </span>
          </button>
          <button
            type="button"
            className="admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="ปิดเมนู"
          >
            ×
          </button>
        </div>

        <nav className="admin-sidebar__nav">
          {can('dashboard') && (
            <>
              <div className="admin-sidebar__section-label">ภาพรวม</div>
              <button
                type="button"
                className={`admin-nav-btn ${isDashboard ? 'admin-nav-btn--active' : ''}`}
                onClick={() => go('/admin')}
              >
                <span>📊</span>
                <span>Dashboard</span>
              </button>
            </>
          )}

          {hasAnyCms && (
            <>
              <div className="admin-sidebar__section-label">จัดการเนื้อหา (Corporate CMS)</div>
              {can('products') && (
                <button
                  type="button"
                  className={`admin-nav-btn ${isProducts ? 'admin-nav-btn--active' : ''}`}
                  onClick={() => go('/admin/products')}
                >
                  <span>📦</span>
                  <span>Product Management</span>
                </button>
              )}

              {can('landing') && (
                <button
                  type="button"
                  className={`admin-nav-btn ${isLanding ? 'admin-nav-btn--active' : ''}`}
                  onClick={() => go('/admin/landing')}
                >
                  <span>🏠</span>
                  <span>Landing Page</span>
                </button>
              )}

              {can('company') && (
                <button
                  type="button"
                  className={`admin-nav-btn ${isCompany ? 'admin-nav-btn--active' : ''}`}
                  onClick={() => go('/admin/company')}
                >
                  <span>🏢</span>
                  <span>Company Information</span>
                </button>
              )}

              {can('news') && (
                <button
                  type="button"
                  className={`admin-nav-btn ${isNews ? 'admin-nav-btn--active' : ''}`}
                  onClick={() => go('/admin/news')}
                >
                  <span>📰</span>
                  <span>News &amp; Updates</span>
                </button>
              )}
            </>
          )}

          {can('analytics') && (
            <>
              <div className="admin-sidebar__section-label">สถิติและรายงาน</div>
              <button
                type="button"
                className={`admin-nav-btn ${isAnalytics ? 'admin-nav-btn--active' : ''}`}
                onClick={() => go('/admin/analytics')}
              >
                <span>📈</span>
                <span>Website Analytics</span>
              </button>
            </>
          )}

          {isSuperAdmin && (
            <>
              <div className="admin-sidebar__section-label">ผู้ดูแลและตรวจสอบระบบ</div>
              <button
                type="button"
                className={`admin-nav-btn ${isUsers ? 'admin-nav-btn--active' : ''}`}
                onClick={() => go('/admin/users')}
              >
                <span>👥</span>
                <span>User &amp; Permissions</span>
              </button>
              <button
                type="button"
                className={`admin-nav-btn ${isAudit ? 'admin-nav-btn--active' : ''}`}
                onClick={() => go('/admin/audit')}
              >
                <span>🛡️</span>
                <span>Admin Audit Log</span>
              </button>
            </>
          )}
        </nav>

        <div className="admin-sidebar__footer">
          {profile && (
            <div
              style={{
                padding: '10px 12px',
                marginBottom: '8px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                fontSize: '12px',
                lineHeight: 1.4,
              }}
            >
              <div style={{ fontWeight: 700, color: '#ffffff', wordBreak: 'break-word' }}>
                {profile.displayName || profile.email}
              </div>
              <div
                style={{
                  marginTop: '4px',
                  display: 'inline-block',
                  padding: '2px 7px',
                  borderRadius: '999px',
                  fontSize: '10.5px',
                  fontWeight: 700,
                  backgroundColor: isSuperAdmin ? '#ffca24' : 'rgba(255,255,255,0.16)',
                  color: isSuperAdmin ? '#20201e' : '#f3f4f6',
                }}
              >
                {isSuperAdmin ? '👑 Super Admin' : 'Sub-Admin'}
              </div>
            </div>
          )}
          <button
            type="button"
            className="admin-nav-btn"
            onClick={() => go('/')}
          >
            <span>↗</span>
            <span>กลับสู่เว็บไซต์สาธารณะ</span>
          </button>
          <button
            type="button"
            className="admin-nav-btn"
            onClick={() => {
              adminAccessService.clearProfile();
              void authClient.logout();
            }}
          >
            <span>⎋</span>
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="เปิดเมนูผู้ดูแลระบบ"
            >
              ☰
            </button>
            <div>
              <h1 className="admin-topbar__title">{title}</h1>
              {subtitle && <p className="admin-topbar__subtitle">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="admin-topbar__actions">{actions}</div>}
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
};
