import React, { useEffect, useMemo, useState } from 'react';
import {
  adminNewsService,
  NEWS_CHANGED_EVENT,
} from '../../services/adminNewsService';
import { NewsEntity, NewsStatus } from '../../types/news';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface AdminNewsPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

type StatusFilter = 'all' | NewsStatus;
type SortOption = 'date-desc' | 'date-asc' | 'order-asc' | 'order-desc';

interface PendingAction {
  type: 'status' | 'archive' | 'delete' | 'reset';
  news?: NewsEntity;
  nextStatus?: NewsStatus;
}

function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const AdminNewsPage: React.FC<AdminNewsPageProps> = ({
  currentPath,
  onNavigate,
}) => {
  const [newsList, setNewsList] = useState<NewsEntity[]>(() =>
    adminNewsService.getAllNews()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  useEffect(() => {
    const syncNews = () => setNewsList(adminNewsService.getAllNews());
    window.addEventListener(NEWS_CHANGED_EVENT, syncNews);
    window.addEventListener('storage', syncNews);
    return () => {
      window.removeEventListener(NEWS_CHANGED_EVENT, syncNews);
      window.removeEventListener('storage', syncNews);
    };
  }, []);

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = newsList.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.titleTh.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.publishDate.localeCompare(b.publishDate);
        case 'order-asc':
          return a.displayOrder - b.displayOrder;
        case 'order-desc':
          return b.displayOrder - a.displayOrder;
        case 'date-desc':
        default:
          return b.publishDate.localeCompare(a.publishDate);
      }
    });
  }, [newsList, searchQuery, statusFilter, sortBy]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    if (pendingAction.type === 'reset') {
      const defaults = await adminNewsService.resetToDefaults();
      setNewsList(defaults);
      setFeedback({
        type: 'success',
        message: 'รีเซ็ตข้อมูลข่าวสารกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว',
      });
      setPendingAction(null);
      return;
    }

    if (pendingAction.type === 'archive' && pendingAction.news) {
      const res = await adminNewsService.archiveNews(pendingAction.news.id);
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: `จัดเก็บข่าว "${pendingAction.news.titleTh || pendingAction.news.titleEn}" เป็น Archived เรียบร้อยแล้ว`,
        });
      } else {
        setFeedback({ type: 'error', message: res.error });
      }
      setPendingAction(null);
      return;
    }

    if (pendingAction.type === 'delete' && pendingAction.news) {
      const res = await adminNewsService.deleteNews(pendingAction.news.id);
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: `ลบข่าว "${pendingAction.news.titleTh || pendingAction.news.titleEn}" เรียบร้อยแล้ว`,
        });
      } else {
        setFeedback({ type: 'error', message: res.error });
      }
      setPendingAction(null);
      return;
    }

    if (
      pendingAction.type === 'status' &&
      pendingAction.news &&
      pendingAction.nextStatus
    ) {
      const res = await adminNewsService.updateNewsStatus(
        pendingAction.news.id,
        pendingAction.nextStatus
      );
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: `เปลี่ยนสถานะข่าวเป็น ${pendingAction.nextStatus.toUpperCase()} เรียบร้อยแล้ว`,
        });
      } else {
        setFeedback({ type: 'error', message: res.error });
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
        title: 'รีเซ็ตข่าวสารเป็นค่าเริ่มต้น?',
        message: 'ข่าวที่เพิ่มหรือแก้ไขไว้จะถูกรีเซ็ตกลับเป็นข่าวตัวอย่างเริ่มต้นของระบบ',
        confirmLabel: 'รีเซ็ตข้อมูล',
        variant: 'danger' as const,
      };
    }

    const titleText =
      pendingAction.news?.titleTh || pendingAction.news?.titleEn || 'ข่าวนี้';

    if (pendingAction.type === 'delete') {
      return {
        open: true,
        title: `ยืนยันการลบข่าว "${titleText}"?`,
        message:
          'การลบข่าวจะนำข้อมูลออกจากระบบอย่างถาวร หากต้องการเพียงซ่อนจากเว็บไซต์แนะนำให้ใช้ Archive แทน',
        confirmLabel: 'ยืนยันลบข่าว',
        variant: 'danger' as const,
      };
    }

    if (pendingAction.type === 'archive') {
      return {
        open: true,
        title: `จัดเก็บข่าว "${titleText}" (Archive)?`,
        message: 'ข่าวนี้จะถูกซ่อนออกจากเว็บไซต์สาธารณะทันที แต่ยังคงเก็บไว้ใน Admin',
        confirmLabel: 'ยืนยัน Archive',
        variant: 'danger' as const,
      };
    }

    return {
      open: true,
      title: `เปลี่ยนสถานะข่าวเป็น ${pendingAction.nextStatus?.toUpperCase()}?`,
      message:
        pendingAction.nextStatus === 'published'
          ? `ข่าว "${titleText}" จะเผยแพร่บนเว็บไซต์สาธารณะ (/news/${pendingAction.news?.slug}) ทันที`
          : `ข่าว "${titleText}" จะถูกซ่อนจากเว็บไซต์สาธารณะ`,
      confirmLabel: 'ยืนยันเปลี่ยนสถานะ',
      variant:
        pendingAction.nextStatus === 'archived'
          ? ('danger' as const)
          : ('primary' as const),
    };
  };

  const dialogProps = getDialogProps();

  return (
    <AdminLayout
      currentPath={currentPath}
      title="ข่าวสารและอัปเดต (News & Updates)"
      subtitle={`ทั้งหมด ${newsList.length} ข่าว — แสดงผล ${filteredNews.length} ข่าว`}
      onNavigate={onNavigate}
      actions={
        <>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={() => setPendingAction({ type: 'reset' })}
          >
            รีเซ็ตข่าวตัวอย่าง
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            onClick={() => onNavigate('/admin/news/new')}
          >
            ＋ สร้างข่าวใหม่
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

      <section className="admin-card" aria-label="รายการข่าวสารทั้งหมด">
        <div className="admin-toolbar">
          <div className="admin-toolbar__filters">
            <input
              type="search"
              className="admin-input"
              style={{ maxWidth: 280 }}
              placeholder="ค้นหาหัวข้อข่าว, slug หรือหมวดหมู่..."
              aria-label="ค้นหาข่าว"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              className="admin-select"
              style={{ maxWidth: 200 }}
              aria-label="กรองตามสถานะข่าว"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            >
              <option value="all">ทุกสถานะ ({newsList.length})</option>
              <option value="published">
                Published ({newsList.filter((n) => n.status === 'published').length})
              </option>
              <option value="draft">
                Draft ({newsList.filter((n) => n.status === 'draft').length})
              </option>
              <option value="archived">
                Archived ({newsList.filter((n) => n.status === 'archived').length})
              </option>
            </select>
            <select
              className="admin-select"
              style={{ maxWidth: 200 }}
              aria-label="เรียงลำดับข่าว"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="date-desc">วันที่เผยแพร่ (ใหม่ → เก่า)</option>
              <option value="date-asc">วันที่เผยแพร่ (เก่า → ใหม่)</option>
              <option value="order-asc">ลำดับ (น้อย → มาก)</option>
              <option value="order-desc">ลำดับ (มาก → น้อย)</option>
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

        {filteredNews.length === 0 ? (
          <div className="admin-empty">
            <p>
              {newsList.length === 0
                ? 'ยังไม่มีข่าวสารในระบบ'
                : 'ไม่พบข่าวสารที่ตรงกับเงื่อนไขการค้นหา'}
            </p>
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              onClick={() => onNavigate('/admin/news/new')}
            >
              ＋ สร้างข่าวใหม่
            </button>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>รูปปก</th>
                  <th>หัวข้อข่าว</th>
                  <th>Slug</th>
                  <th>วันที่เผยแพร่</th>
                  <th>สถานะ</th>
                  <th>อัปเดตล่าสุด</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredNews.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <img
                        src={
                          item.coverImage ||
                          '/images/landingpage/news/news-content__image.png'
                        }
                        alt={item.titleTh || item.titleEn}
                        style={{
                          width: 64,
                          height: 44,
                          objectFit: 'cover',
                          borderRadius: 6,
                          border: '1px solid #e5e7eb',
                          display: 'block',
                        }}
                      />
                    </td>
                    <td>
                      <div style={{ maxWidth: 320 }}>
                        <strong>
                          {item.featured ? '★ ' : ''}
                          {item.titleTh || item.titleEn}
                        </strong>
                        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                          {item.category} · ลำดับ {item.displayOrder}
                        </div>
                      </div>
                    </td>
                    <td>
                      <code className="admin-slug-code">/{item.slug}</code>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{item.publishDate}</td>
                    <td>
                      <select
                        className="admin-select"
                        style={{ minWidth: 124, padding: '6px 8px', fontSize: 13 }}
                        aria-label={`เปลี่ยนสถานะข่าว ${item.titleTh || item.titleEn}`}
                        value={item.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as NewsStatus;
                          if (nextStatus !== item.status) {
                            setPendingAction({
                              type: 'status',
                              news: item,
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
                    <td style={{ whiteSpace: 'nowrap', fontSize: 13, color: '#6b7280' }}>
                      {formatDateTime(item.updatedAt)}
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn admin-btn--dark admin-btn--sm"
                          onClick={() =>
                            onNavigate(`/admin/news/${encodeURIComponent(item.id)}`)
                          }
                        >
                          แก้ไข
                        </button>
                        {item.status === 'published' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() =>
                              onNavigate(`/news/${encodeURIComponent(item.slug)}`)
                            }
                          >
                            ดูข่าว ↗
                          </button>
                        )}
                        {item.status !== 'archived' && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary admin-btn--sm"
                            onClick={() =>
                              setPendingAction({ type: 'archive', news: item })
                            }
                          >
                            Archive
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-btn admin-btn--danger admin-btn--sm"
                          onClick={() =>
                            setPendingAction({ type: 'delete', news: item })
                          }
                        >
                          ลบ
                        </button>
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
