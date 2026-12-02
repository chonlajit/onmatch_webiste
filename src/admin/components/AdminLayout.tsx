import React, { useState } from 'react';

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
          <div className="admin-sidebar__section-label">ภาพรวม</div>
          <button
            type="button"
            className={`admin-nav-btn ${isDashboard ? 'admin-nav-btn--active' : ''}`}
            onClick={() => go('/admin')}
          >
            <span>📊</span>
            <span>Dashboard</span>
          </button>

          <div className="admin-sidebar__section-label">จัดการเนื้อหา (Corporate CMS)</div>
          <button
            type="button"
            className={`admin-nav-btn ${isProducts ? 'admin-nav-btn--active' : ''}`}
            onClick={() => go('/admin/products')}
          >
            <span>📦</span>
            <span>Product Management</span>
          </button>

          <button
            type="button"
            className={`admin-nav-btn ${isLanding ? 'admin-nav-btn--active' : ''}`}
            onClick={() => go('/admin/landing')}
          >
            <span>🏠</span>
            <span>Landing Page</span>
          </button>

          <button
            type="button"
            className={`admin-nav-btn ${isCompany ? 'admin-nav-btn--active' : ''}`}
            onClick={() => go('/admin/company')}
          >
            <span>🏢</span>
            <span>Company Information</span>
          </button>

          <button
            type="button"
            className={`admin-nav-btn ${isNews ? 'admin-nav-btn--active' : ''}`}
            onClick={() => go('/admin/news')}
          >
            <span>📰</span>
            <span>News &amp; Updates</span>
          </button>

          <div className="admin-sidebar__section-label">สถิติและรายงาน</div>
          <button
            type="button"
            className={`admin-nav-btn ${isAnalytics ? 'admin-nav-btn--active' : ''}`}
            onClick={() => go('/admin/analytics')}
          >
            <span>📈</span>
            <span>Website Analytics</span>
          </button>
        </nav>

        <div className="admin-sidebar__footer">
          <button
            type="button"
            className="admin-nav-btn"
            onClick={() => go('/')}
          >
            <span>↗</span>
            <span>กลับสู่เว็บไซต์สาธารณะ</span>
          </button>
        </div>
      </aside>

      <div className="admin-workspace">
        <div className="admin-prototype-banner" role="status">
          <span className="admin-prototype-banner__badge">Local Prototype</span>
          <span>
            <strong>Local Development Prototype Only:</strong> จัดเก็บข้อมูลชั่วคราวด้วย{' '}
            <code>localStorage</code> ไม่มีระบบ Authentication / Backend API และห้ามเปิดใช้งานสาธารณะใน Production
          </span>
        </div>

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
