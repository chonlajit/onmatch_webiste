import React, { useEffect, useState } from 'react';
import { ProductEntity } from '../types/product';
import { isPublishedProduct, productService } from '../services/api';
import { ProductTemplate } from '../components/ProductTemplate';

interface ProductPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({ slug, onNavigate }) => {
  const [product, setProduct] = useState<ProductEntity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    productService
      .getProductBySlug(slug)
      .then((data) => {
        if (isMounted) {
          setProduct(isPublishedProduct(data) ? data : null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setProduct(null);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container section" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <p className="body-lead">กำลังโหลดข้อมูลผลิตภัณฑ์...</p>
      </div>
    );
  }

  if (!isPublishedProduct(product)) {
    return (
      <div className="container section" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <h2 className="heading-section">ไม่พบผลิตภัณฑ์ที่คุณต้องการ</h2>
        <p className="body-lead" style={{ margin: '16px 0 24px 0' }}>
          ผลิตภัณฑ์ที่ระบุไม่มีอยู่ในระบบหรืออยู่ระหว่างการพัฒนา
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

  return <ProductTemplate product={product} onNavigate={onNavigate} />;
};
