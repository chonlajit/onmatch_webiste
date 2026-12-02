import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CorporateLandingPage } from './pages/CorporateLandingPage';
import { ProductPage } from './pages/ProductPage';
import { ContactPage } from './pages/ContactPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { AdminApp } from './admin/AdminApp';
import {
  companyService,
  landingService,
  newsService,
  productService,
} from './services/api';
import {
  ADMIN_PRODUCTS_STORAGE_KEY,
  PRODUCTS_CHANGED_EVENT,
} from './services/adminProductService';
import {
  COMPANY_INFO_CHANGED_EVENT,
  COMPANY_INFO_STORAGE_KEY,
  DEFAULT_COMPANY_INFO,
} from './services/adminCompanyService';
import {
  LANDING_CONTENT_CHANGED_EVENT,
  LANDING_CONTENT_STORAGE_KEY,
} from './services/adminLandingService';
import {
  NEWS_CHANGED_EVENT,
  NEWS_STORAGE_KEY,
} from './services/adminNewsService';
import { LandingPageContent } from './types/landing';
import { ProductEntity } from './types/product';
import { CompanyInfo } from './types/company';
import { NewsEntity } from './types/news';
import { DEFAULT_LANDING_CONTENT } from './data/landing';
import './styles/global.css';
import './styles/components.css';

export function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
  const [landingContent, setLandingContent] = useState<LandingPageContent>(
    DEFAULT_LANDING_CONTENT
  );
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(DEFAULT_COMPANY_INFO);
  const [publishedProducts, setPublishedProducts] = useState<ProductEntity[]>([]);
  const [publishedNews, setPublishedNews] = useState<NewsEntity[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);

  const loadPublishedProducts = useCallback((isMountedCheck?: () => boolean) => {
    productService
      .getPublishedProducts()
      .then((items) => {
        if (!isMountedCheck || isMountedCheck()) {
          setPublishedProducts(Array.isArray(items) ? items : []);
        }
      })
      .catch(() => {
        if (!isMountedCheck || isMountedCheck()) {
          setPublishedProducts([]);
        }
      })
      .finally(() => {
        if (!isMountedCheck || isMountedCheck()) {
          setProductsLoading(false);
        }
      });
  }, []);

  const loadLandingContent = useCallback((isMountedCheck?: () => boolean) => {
    landingService
      .getLandingContent()
      .then((content) => {
        if (!isMountedCheck || isMountedCheck()) {
          setLandingContent(content);
        }
      })
      .catch(() => {});
  }, []);

  const loadCompanyInfo = useCallback((isMountedCheck?: () => boolean) => {
    companyService
      .getCompanyInfo()
      .then((info) => {
        if (!isMountedCheck || isMountedCheck()) {
          setCompanyInfo(info);
        }
      })
      .catch(() => {});
  }, []);

  const loadPublishedNews = useCallback((isMountedCheck?: () => boolean) => {
    newsService
      .getPublishedNews()
      .then((items) => {
        if (!isMountedCheck || isMountedCheck()) {
          setPublishedNews(Array.isArray(items) ? items : []);
        }
      })
      .catch(() => {
        if (!isMountedCheck || isMountedCheck()) {
          setPublishedNews([]);
        }
      });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);

    let isMounted = true;
    const isMountedCheck = () => isMounted;

    const handleProductsChanged = () => loadPublishedProducts(isMountedCheck);
    const handleLandingChanged = () => loadLandingContent(isMountedCheck);
    const handleCompanyChanged = () => loadCompanyInfo(isMountedCheck);
    const handleNewsChanged = () => loadPublishedNews(isMountedCheck);

    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === ADMIN_PRODUCTS_STORAGE_KEY) {
        loadPublishedProducts(isMountedCheck);
      }
      if (!event.key || event.key === LANDING_CONTENT_STORAGE_KEY) {
        loadLandingContent(isMountedCheck);
      }
      if (!event.key || event.key === COMPANY_INFO_STORAGE_KEY) {
        loadCompanyInfo(isMountedCheck);
      }
      if (!event.key || event.key === NEWS_STORAGE_KEY) {
        loadPublishedNews(isMountedCheck);
      }
    };

    window.addEventListener(PRODUCTS_CHANGED_EVENT, handleProductsChanged);
    window.addEventListener(LANDING_CONTENT_CHANGED_EVENT, handleLandingChanged);
    window.addEventListener(COMPANY_INFO_CHANGED_EVENT, handleCompanyChanged);
    window.addEventListener(NEWS_CHANGED_EVENT, handleNewsChanged);
    window.addEventListener('storage', handleStorage);

    loadLandingContent(isMountedCheck);
    loadCompanyInfo(isMountedCheck);
    loadPublishedProducts(isMountedCheck);
    loadPublishedNews(isMountedCheck);

    return () => {
      isMounted = false;
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener(PRODUCTS_CHANGED_EVENT, handleProductsChanged);
      window.removeEventListener(LANDING_CONTENT_CHANGED_EVENT, handleLandingChanged);
      window.removeEventListener(COMPANY_INFO_CHANGED_EVENT, handleCompanyChanged);
      window.removeEventListener(NEWS_CHANGED_EVENT, handleNewsChanged);
      window.removeEventListener('storage', handleStorage);
    };
  }, [
    loadPublishedProducts,
    loadLandingContent,
    loadCompanyInfo,
    loadPublishedNews,
  ]);

  const handleNavigate = (path: string) => {
    if (path.startsWith('/#')) {
      const hash = path.substring(2);
      if (currentPath !== '/') {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  // Dedicated Admin CMS layout — completely isolated from Public Navbar & Footer
  const isAdminRoute = currentPath === '/admin' || currentPath.startsWith('/admin/');
  if (isAdminRoute) {
    return <AdminApp currentPath={currentPath} onNavigate={handleNavigate} />;
  }

  const renderContent = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <CorporateLandingPage
          content={landingContent}
          publishedProducts={publishedProducts}
          publishedNews={publishedNews}
          onNavigate={handleNavigate}
        />
      );
    }

    if (currentPath === '/contact') {
      return (
        <ContactPage onNavigate={handleNavigate} companyInfo={companyInfo} />
      );
    }

    if (currentPath.startsWith('/products/')) {
      const slug = currentPath.replace('/products/', '').split('/')[0];
      return <ProductPage slug={slug} onNavigate={handleNavigate} />;
    }

    if (currentPath.startsWith('/news/')) {
      const rawSlug = currentPath.replace('/news/', '').split('/')[0];
      let decodedSlug = rawSlug;
      try {
        decodedSlug = decodeURIComponent(rawSlug);
      } catch {
        decodedSlug = rawSlug;
      }
      return <NewsDetailPage slug={decodedSlug} onNavigate={handleNavigate} />;
    }

    return (
      <div className="container section" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <h2 className="heading-section">404 — ไม่พบหน้าที่ต้องการ</h2>
        <p className="body-lead" style={{ margin: '16px 0 24px 0' }}>
          หน้านี้อาจถูกย้ายหรือไม่มีอยู่ในระบบ
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => handleNavigate('/')}
        >
          กลับสู่หน้าหลัก
        </button>
      </div>
    );
  };

  return (
    <div className="onmatch-app">
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        products={publishedProducts}
        productsLoading={productsLoading}
      />
      <main id="main-content">{renderContent()}</main>
      <Footer
        onNavigate={handleNavigate}
        products={publishedProducts}
        productsLoading={productsLoading}
        companyInfo={companyInfo}
      />
    </div>
  );
}

export default App;
