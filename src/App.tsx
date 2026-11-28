import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CorporateLandingPage } from './pages/CorporateLandingPage';
import { ProductPage } from './pages/ProductPage';
import { ContactPage } from './pages/ContactPage';
import { landingService, productService } from './services/api';
import { LandingPageContent } from './types/landing';
import { ProductEntity } from './types/product';
import { DEFAULT_LANDING_CONTENT } from './data/landing';
import './styles/global.css';
import './styles/components.css';

export function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
  const [landingContent, setLandingContent] = useState<LandingPageContent>(DEFAULT_LANDING_CONTENT);
  const [publishedProducts, setPublishedProducts] = useState<ProductEntity[]>([]);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Listen for browser forward/back buttons
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);

    let isMounted = true;

    // Fetch initial landing content and published products once at application level
    landingService
      .getLandingContent()
      .then((content) => {
        if (isMounted) setLandingContent(content);
      })
      .catch(() => {});

    productService
      .getPublishedProducts()
      .then((items) => {
        if (isMounted) setPublishedProducts(Array.isArray(items) ? items : []);
      })
      .catch(() => {
        if (isMounted) setPublishedProducts([]);
      })
      .finally(() => {
        if (isMounted) setProductsLoading(false);
      });

    return () => {
      isMounted = false;
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleNavigate = (path: string) => {
    // Handle hash anchors on the same page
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

  // Determine which page to render based on path
  const renderContent = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <CorporateLandingPage
          content={landingContent}
          onNavigate={handleNavigate}
        />
      );
    }

    if (currentPath === '/contact') {
      return <ContactPage onNavigate={handleNavigate} />;
    }

    if (currentPath.startsWith('/products/')) {
      const slug = currentPath.replace('/products/', '').split('/')[0];
      return <ProductPage slug={slug} onNavigate={handleNavigate} />;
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
      <main id="main-content">
        {renderContent()}
      </main>
      <Footer
        onNavigate={handleNavigate}
        products={publishedProducts}
        productsLoading={productsLoading}
      />
    </div>
  );
}

export default App;
