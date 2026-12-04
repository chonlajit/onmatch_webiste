import React, { useEffect, useMemo, useState } from 'react';
import {
  adminProductService,
  PRODUCTS_CHANGED_EVENT,
} from '../../services/adminProductService';
import { ProductEntity, ProductStatus } from '../../types/product';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface AdminProductsPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

type StatusFilter = 'all' | ProductStatus;
type SortOption = 'order-asc' | 'order-desc' | 'name-asc' | 'name-desc';

interface PendingAction {
  type: 'status' | 'archive' | 'reset';
  product?: ProductEntity;
  nextStatus?: ProductStatus;
}

const STATUS_LABELS: Record<ProductStatus, string> = {
  published: 'Published (เผยแพร่แล้ว)',
  draft: 'Draft (ฉบับร่าง)',
  archived: 'Archived (จัดเก็บแล้ว)',
};

export const AdminProductsPage: React.FC<AdminProductsPageProps> = ({
  currentPath,
  onNavigate,
}) => {
  const [products, setProducts] = useState<ProductEntity[]>(() =>
    adminProductService.getAllProducts()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('order-asc');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  useEffect(() => {
    const syncProducts = () => {
      setProducts(adminProductService.getAllProducts());
    };
    window.addEventListener(PRODUCTS_CHANGED_EVENT, syncProducts);
    window.addEventListener('storage', syncProducts);
    return () => {
      window.removeEventListener(PRODUCTS_CHANGED_EVENT, syncProducts);
      window.removeEventListener('storage', syncProducts);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'order-desc':
          return b.order - a.order || a.name.localeCompare(b.name);
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'order-asc':
        default:
          return a.order - b.order || a.name.localeCompare(b.name);
      }
    });
  }, [products, searchQuery, statusFilter, sortBy]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    if (pendingAction.type === 'reset') {
      const defaults = await adminProductService.resetToDefaults();
      setProducts(defaults);
      setFeedback({
        type: 'success',
        message: 'รีเซ็ตข้อมูลผลิตภัณฑ์กลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว',
      });
      setPendingAction(null);
      return;
    }

    if (pendingAction.type === 'archive' && pendingAction.product) {
      const result = await adminProductService.archiveProduct(pendingAction.product.slug);
      if (result.ok) {
        setFeedback({
          type: 'success',
          message: `จัดเก็บผลิตภัณฑ์ "${pendingAction.product.name}" (Archived) เรียบร้อยแล้ว และซ่อนจากเว็บไซต์สาธารณะ`,
        });
      } else {
        setFeedback({ type: 'error', message: result.error });
      }
      setPendingAction(null);
      return;
    }

    if (
      pendingAction.type === 'status' &&
      pendingAction.product &&
      pendingAction.nextStatus
    ) {
      const result = await adminProductService.updateProductStatus(
        pendingAction.product.slug,
        pendingAction.nextStatus
      );
      if (result.ok) {
        setFeedback({
          type: 'success',
          message: `เปลี่ยนสถานะ "${pendingAction.product.name}" เป็น ${STATUS_LABELS[pendingAction.nextStatus]} เรียบร้อยแล้ว`,
        });
      } else {
        setFeedback({ type: 'error', message: result.error });
      }
      setPendingAction(null);
    }
  };

  const getDialogProps = () => {
    if (!pendingAction) {
      return {
        open: false,
        title: '',
        message: '',
        confirmLabel: 'ยืนยัน',
        variant: 'primary' as const,
      };
    }

    if (pendingAction.type === 'reset') {
      return {
        open: true,
        title: 'รีเซ็ตข้อมูลผลิตภัณฑ์เป็นค่าเริ่มต้น?',
        message:
          'ข้อมูลที่แก้ไขหรือเพิ่มใหม่ใน localStorage จะถูกล้างและแทนที่ด้วยข้อมูลเริ่มต้น (DEFAULT_PRODUCTS) คุณต้องการดำเนินการต่อหรือไม่?',
        confirmLabel: 'รีเซ็ตข้อมูล',
        variant: 'danger' as const,
      };
    }

    if (pendingAction.type === 'archive' && pendingAction.product) {
      return {
        open: true,
        title: `จัดเก็บผลิตภัณฑ์ "${pendingAction.product.name}"?`,
        message:
          'เมื่อเปลี่ยนเป็น Archived ผลิตภัณฑ์นี้จะถูกซ่อนออกจากเว็บไซต์สาธารณะทันที แต่ยังคงอยู่ในระบบ Admin และสามารถกู้คืนภายหลังได้',
        confirmLabel: 'ยืนยันจัดเก็บ (Archive)',
        variant: 'danger' as const,
      };
    }

    if (
      pendingAction.type === 'status' &&
      pendingAction.product &&
      pendingAction.nextStatus
    ) {
      const isPublishing = pendingAction.nextStatus === 'published';
      return {
        open: true,
        title: `เปลี่ยนสถานะเป็น ${pendingAction.nextStatus.toUpperCase()}?`,
        message: isPublishing
          ? `ผลิตภัณฑ์ "${pendingAction.product.name}" จะแสดงผลบนเว็บไซต์สาธารณะ (/products/${pendingAction.product.slug}) ทันที`
          : `ผลิตภัณฑ์ "${pendingAction.product.name}" จะถูกเปลี่ยนสถานะเป็น ${STATUS_LABELS[pendingAction.nextStatus]} และจะไม่แสดงผลบนเว็บไซต์สาธารณะ`,
        confirmLabel: 'ยืนยันเปลี่ยนสถานะ',
        variant:
          pendingAction.nextStatus === 'archived'
            ? ('danger' as const)
            : ('primary' as const),
      };
    }

    return {
      open: false,
      title: '',
      message: '',
      confirmLabel: 'ยืนยัน',
      variant: 'primary' as const,
    };
  };

  const dialogProps = getDialogProps();

  return (
    <AdminLayout
      currentPath={currentPath}
      title="จัดการผลิตภัณฑ์ (Product Management)"
      subtitle={`ทั้งหมด ${products.length} รายการ — แสดงผล ${filteredProducts.length} รายการ`}
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => setPendingAction({ type: 'reset' })}
          >
            รีเซ็ตข้อมูลตัวอย่าง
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
      {feedback && (
        <div
          className={`admin-alert ${
            feedback.type === 'error' ? 'admin-alert--error' : 'admin-alert--success'
          }`}
          role="status"
        >
          <span>{feedback.message}</span>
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

      <section className="admin-card" aria-label="รายการผลิตภัณฑ์ทั้งหมด">
        <div className="admin-toolbar">
          <div className="admin-toolbar__filters">
            <input
              type="search"
              className="admin-input"
              style={{ maxWidth: 280 }}
              placeholder="ค้นหาชื่อผลิตภัณฑ์, slug หรือ tagline..."
              aria-label="ค้นหาผลิตภัณฑ์"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              className="admin-select"
              style={{ maxWidth: 200 }}
              aria-label="กรองตามสถานะ"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            >
              <option value="all">ทุกสถานะ ({products.length})</option>
              <option value="published">
                Published ({products.filter((p) => p.status === 'published').length})
              </option>
              <option value="draft">
                Draft ({products.filter((p) => p.status === 'draft').length})
              </option>
              <option value="archived">
                Archived ({products.filter((p) => p.status === 'archived').length})
              </option>
            </select>
            <select
              className="admin-select"
              style={{ maxWidth: 200 }}
              aria-label="เรียงลำดับ"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="order-asc">ลำดับ (น้อย → มาก)</option>
              <option value="order-desc">ลำดับ (มาก → น้อย)</option>
              <option value="name-asc">ชื่อ (A → Z)</option>
              <option value="name-desc">ชื่อ (Z → A)</option>
            </select>
          </div>
          {(searchQuery || statusFilter !== 'all') && (
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
            >
              ล้างตัวกรอง
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="admin-empty">
            {products.length === 0 ? (
              <>
                <p>ยังไม่มีข้อมูลผลิตภัณฑ์ในระบบ</p>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  onClick={() => onNavigate('/admin/products/new')}
                >
                  ＋ เพิ่มผลิตภัณฑ์แรก
                </button>
              </>
            ) : (
              <>
                <p>ไม่พบผลิตภัณฑ์ที่ตรงกับเงื่อนไขการค้นหาหรือตัวกรอง</p>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                >
                  แสดงทั้งหมด
                </button>
              </>
            )}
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
                  <th>เปลี่ยนสถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>{product.order}</td>
                    <td>
                      <div className="admin-product-cell">
                        <span
                          className="admin-color-dot"
                          style={{ backgroundColor: product.themeColor || '#ffca24' }}
                          aria-hidden="true"
                        />
                        <div>
                          <strong>{product.name}</strong>
                          <div style={{ fontSize: 12, color: '#6b7280' }}>
                            {product.tagline}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code className="admin-slug-code">/{product.slug}</code>
                    </td>
                    <td>
                      <span className={`admin-badge admin-badge--${product.status}`}>
                        {product.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="admin-select"
                        style={{ minWidth: 132, padding: '6px 10px', fontSize: 13 }}
                        aria-label={`เปลี่ยนสถานะของ ${product.name}`}
                        value={product.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as ProductStatus;
                          if (nextStatus !== product.status) {
                            setPendingAction({
                              type: 'status',
                              product,
                              nextStatus,
                            });
                          }
                        }}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--dark admin-btn--sm"
                          onClick={() =>
                            onNavigate(`/admin/products/${encodeURIComponent(product.slug)}`)
                          }
                        >
                          แก้ไข
                        </button>
                        {product.status === 'published' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() =>
                              onNavigate(`/products/${encodeURIComponent(product.slug)}`)
                            }
                          >
                            ดูหน้าเว็บ ↗
                          </button>
                        )}
                        {product.status !== 'archived' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--danger admin-btn--sm"
                            onClick={() =>
                              setPendingAction({
                                type: 'archive',
                                product,
                              })
                            }
                          >
                            Archive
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

      <ConfirmDialog
        open={dialogProps.open}
        title={dialogProps.title}
        message={dialogProps.message}
        confirmLabel={dialogProps.confirmLabel}
        variant={dialogProps.variant}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingAction(null)}
      />
    </AdminLayout>
  );
};
