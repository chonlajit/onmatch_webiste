import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { adminAccessService } from '../../services/adminAccessService';
import { AdminAuditLogItem } from '../../types/adminAuth';

interface AdminAuditPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

type AuditCategory = 'all' | 'auth' | 'users' | 'cms';

const EVENT_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  LOGIN_SUCCESS: { label: 'เข้าสู่ระบบสำเร็จ', color: '#166534', bg: '#dcfce7' },
  LOGIN_FAILED: { label: 'เข้าสู่ระบบไม่สำเร็จ', color: '#991b1b', bg: '#fee2e2' },
  LOGOUT: { label: 'ออกจากระบบ', color: '#374151', bg: '#f3f4f6' },
  ADMIN_PASSWORD_CHANGED_CLI: { label: 'เปลี่ยนรหัสผ่าน (CLI)', color: '#92400e', bg: '#fef3c7' },
  ADMIN_USER_CREATED: { label: 'สร้างผู้ใช้ใหม่', color: '#1e40af', bg: '#dbeafe' },
  ADMIN_USER_UPDATED: { label: 'แก้ไขสิทธิ์ผู้ใช้', color: '#1e40af', bg: '#dbeafe' },
  ADMIN_USER_STATUS_CHANGED: { label: 'เปลี่ยนสถานะผู้ใช้', color: '#92400e', bg: '#fef3c7' },
  ADMIN_USER_DELETED: { label: 'ลบบัญชีผู้ใช้', color: '#991b1b', bg: '#fee2e2' },
  CMS_PRODUCT_CREATED: { label: 'สร้างผลิตภัณฑ์', color: '#065f46', bg: '#d1fae5' },
  CMS_PRODUCT_UPDATED: { label: 'แก้ไขผลิตภัณฑ์', color: '#065f46', bg: '#d1fae5' },
  CMS_PRODUCT_DELETED: { label: 'ลบผลิตภัณฑ์', color: '#991b1b', bg: '#fee2e2' },
  CMS_LANDING_UPDATED: { label: 'แก้ไขหน้า Landing', color: '#065f46', bg: '#d1fae5' },
  CMS_COMPANY_UPDATED: { label: 'แก้ไขข้อมูลบริษัท', color: '#065f46', bg: '#d1fae5' },
  CMS_NEWS_CREATED: { label: 'สร้างข่าวสาร', color: '#065f46', bg: '#d1fae5' },
  CMS_NEWS_UPDATED: { label: 'แก้ไขข่าวสาร', color: '#065f46', bg: '#d1fae5' },
  CMS_NEWS_DELETED: { label: 'ลบข่าวสาร', color: '#991b1b', bg: '#fee2e2' },
  CMS_MEDIA_UPLOADED: { label: 'อัปโหลดสื่อ', color: '#374151', bg: '#f3f4f6' },
  CMS_MEDIA_DELETED: { label: 'ลบสื่อ', color: '#991b1b', bg: '#fee2e2' },
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

function summarizeDetails(details: Record<string, unknown>): string {
  const entries = Object.entries(details).filter(
    ([, v]) => v !== undefined && v !== null && v !== ''
  );
  if (entries.length === 0) return '-';
  return entries
    .map(([k, v]) => {
      if (typeof v === 'object') return `${k}: ${JSON.stringify(v)}`;
      return `${k}: ${String(v)}`;
    })
    .join(' · ');
}

export const AdminAuditPage: React.FC<AdminAuditPageProps> = ({ currentPath, onNavigate }) => {
  const [logs, setLogs] = useState<AdminAuditLogItem[]>([]);
  const [category, setCategory] = useState<AuditCategory>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async (cat: AuditCategory) => {
    setLoading(true);
    setError(null);
    try {
      const items = await adminAccessService.listAuditLogs(cat, 250);
      setLogs(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลด Audit Log ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLogs(category);
  }, [category, loadLogs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((item) => {
      const hay = [
        item.eventType,
        item.outcome,
        item.actorEmail || '',
        item.actorName || '',
        item.clientIp || '',
        summarizeDetails(item.details),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [logs, search]);

  return (
    <AdminLayout
      currentPath={currentPath}
      title="Admin Audit Log"
      subtitle="บันทึกประวัติการเข้าสู่ระบบ การจัดการสิทธิ์ และการแก้ไขเนื้อหาทั้งหมด (เก็บรักษา 90 วัน · เฉพาะ Super Admin)"
      onNavigate={onNavigate}
      actions={
        <button
          type="button"
          className="admin-btn admin-btn--secondary"
          onClick={() => void loadLogs(category)}
        >
          ↻ รีเฟรชบันทึก
        </button>
      }
    >
      {error && (
        <div
          className="admin-card"
          style={{
            borderColor: '#dc2626',
            backgroundColor: '#fef2f2',
            color: '#991b1b',
            marginBottom: '16px',
            padding: '14px 18px',
          }}
        >
          ⚠️ {error}
        </div>
      )}

      <div className="admin-card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(
              [
                { key: 'all', label: 'ทั้งหมด' },
                { key: 'auth', label: 'การเข้าสู่ระบบ / ความปลอดภัย' },
                { key: 'users', label: 'จัดการผู้ใช้และสิทธิ์' },
                { key: 'cms', label: 'แก้ไขเนื้อหา CMS' },
              ] as { key: AuditCategory; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`admin-btn ${
                  category === tab.key ? 'admin-btn--primary' : 'admin-btn--secondary'
                }`}
                onClick={() => setCategory(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="admin-input"
            style={{ width: '260px', maxWidth: '100%' }}
            placeholder="ค้นหาอีเมล, เหตุการณ์, IP..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div style={{ padding: '28px', textAlign: 'center', color: '#6b7280' }}>
            กำลังโหลดบันทึก Audit Log...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ padding: '28px', textAlign: 'center', color: '#6b7280' }}>
            ไม่พบบันทึกเหตุการณ์ที่ตรงกับเงื่อนไข
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb', textAlign: 'left', color: '#4b5563' }}>
                  <th style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>วัน-เวลา</th>
                  <th style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>ผู้ดำเนินการ</th>
                  <th style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>เหตุการณ์</th>
                  <th style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>ผลลัพธ์</th>
                  <th style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>IP</th>
                  <th style={{ padding: '10px 12px' }}>รายละเอียด</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((item) => {
                  const badge = EVENT_LABELS[item.eventType] || {
                    label: item.eventType,
                    color: '#374151',
                    bg: '#f3f4f6',
                  };
                  const isErrorOutcome =
                    item.outcome.includes('FAIL') ||
                    item.outcome.includes('INVALID') ||
                    item.outcome.includes('DENIED') ||
                    item.outcome.includes('REUSE');
                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', color: '#4b5563' }}>
                        {formatTime(item.timestamp)}
                      </td>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        {item.actorEmail ? (
                          <div>
                            <div style={{ fontWeight: 600, color: '#20201e' }}>
                              {item.actorName || item.actorEmail}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#6b7280' }}>
                              {item.actorEmail}
                              {item.actorLevel === 'super_admin' ? ' · 👑 Super' : ''}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: '#9ca3af' }}>ระบบ / ไม่ระบุตัวตน</span>
                        )}
                      </td>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 9px',
                            borderRadius: '999px',
                            fontWeight: 700,
                            fontSize: '11.5px',
                            color: badge.color,
                            backgroundColor: badge.bg,
                          }}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            fontWeight: 600,
                            color: isErrorOutcome ? '#b91c1c' : '#15803d',
                          }}
                        >
                          {item.outcome}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', color: '#6b7280' }}>
                        {item.clientIp || '-'}
                      </td>
                      <td
                        style={{
                          padding: '10px 12px',
                          color: '#374151',
                          maxWidth: '380px',
                          wordBreak: 'break-word',
                        }}
                      >
                        {summarizeDetails(item.details)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
