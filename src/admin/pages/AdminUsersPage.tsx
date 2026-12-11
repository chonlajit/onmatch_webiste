import React, { useCallback, useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { adminAccessService } from '../../services/adminAccessService';
import {
  ALL_ADMIN_PERMISSIONS,
  AdminPermission,
  AdminUserRecord,
} from '../../types/adminAuth';

interface AdminUsersPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

function generateStrongPassword(length = 14): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join('');
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'ยังไม่เคยเข้าสู่ระบบ';
  try {
    return new Date(iso).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const AdminUsersPage: React.FC<AdminUsersPageProps> = ({ currentPath, onNavigate }) => {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create Sub-Admin form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPerms, setSelectedPerms] = useState<AdminPermission[]>(['dashboard', 'news']);
  const [submitting, setSubmitting] = useState(false);

  // Edit Sub-Admin state
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [editName, setEditName] = useState('');
  const [editPerms, setEditPerms] = useState<AdminPermission[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation
  const [deletingUser, setDeletingUser] = useState<AdminUserRecord | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminAccessService.listUsers();
      setUsers(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรายชื่อผู้ใช้ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const togglePerm = (
    perm: AdminPermission,
    list: AdminPermission[],
    setter: React.Dispatch<React.SetStateAction<AdminPermission[]>>
  ) => {
    setter(list.includes(perm) ? list.filter((p) => p !== perm) : [...list, perm]);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (selectedPerms.length === 0) {
      setError('กรุณาเลือกสิทธิ์การใช้งานอย่างน้อย 1 โมดูล');
      return;
    }

    setSubmitting(true);
    try {
      await adminAccessService.createSubAdmin({
        email: email.trim(),
        displayName: displayName.trim(),
        password,
        permissions: selectedPerms,
      });
      setNotice(`สร้างบัญชีผู้ใช้ ${email.trim()} เรียบร้อยแล้ว`);
      setEmail('');
      setDisplayName('');
      setPassword('');
      setSelectedPerms(['dashboard', 'news']);
      setShowCreateForm(false);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'สร้างบัญชีผู้ใช้ไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (user: AdminUserRecord) => {
    setEditingUser(user);
    setEditName(user.displayName);
    setEditPerms([...user.permissions]);
    setError(null);
    setNotice(null);
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    if (editPerms.length === 0) {
      setError('ต้องมีสิทธิ์การใช้งานอย่างน้อย 1 โมดูล');
      return;
    }
    setSavingEdit(true);
    setError(null);
    try {
      await adminAccessService.updateSubAdmin(editingUser.id, {
        displayName: editName.trim() || editingUser.displayName,
        permissions: editPerms,
      });
      setNotice(`อัปเดตสิทธิ์ของ ${editingUser.email} เรียบร้อยแล้ว`);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'อัปเดตสิทธิ์ไม่สำเร็จ');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async (user: AdminUserRecord) => {
    const nextStatus = user.accountStatus === 'active' ? 'disabled' : 'active';
    setError(null);
    setNotice(null);
    try {
      await adminAccessService.updateSubAdmin(user.id, { accountStatus: nextStatus });
      setNotice(
        nextStatus === 'disabled'
          ? `ระงับการใช้งานบัญชี ${user.email} และยกเลิก Session เดิมทันที`
          : `เปิดใช้งานบัญชี ${user.email} อีกครั้งแล้ว`
      );
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เปลี่ยนสถานะบัญชีไม่สำเร็จ');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setError(null);
    setNotice(null);
    try {
      await adminAccessService.deleteSubAdmin(deletingUser.id);
      setNotice(`ลบบัญชี ${deletingUser.email} เรียบร้อยแล้ว`);
      setDeletingUser(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ลบบัญชีไม่สำเร็จ');
    }
  };

  const superAdmin = users.find((u) => u.adminLevel === 'super_admin') || null;
  const subAdmins = users.filter((u) => u.adminLevel !== 'super_admin');

  return (
    <AdminLayout
      currentPath={currentPath}
      title="User & Permissions"
      subtitle="จัดการระดับผู้ดูแลระบบ สร้างบัญชีผู้ใช้ใหม่ และกำหนดสิทธิ์เข้าถึงแต่ละโมดูล (เฉพาะ Super Admin)"
      onNavigate={onNavigate}
      actions={
        <button
          type="button"
          className="admin-btn admin-btn--primary"
          onClick={() => {
            setShowCreateForm((v) => !v);
            setError(null);
            setNotice(null);
          }}
        >
          {showCreateForm ? '✕ ปิดฟอร์มสร้างผู้ใช้' : '+ สร้างผู้ใช้ใหม่ (Sub-Admin)'}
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

      {notice && (
        <div
          className="admin-card"
          style={{
            borderColor: '#16a34a',
            backgroundColor: '#f0fdf4',
            color: '#166534',
            marginBottom: '16px',
            padding: '14px 18px',
          }}
        >
          ✅ {notice}
        </div>
      )}

      {/* Singleton Super Admin Card */}
      <div className="admin-card" style={{ marginBottom: '20px' }}>
        <div className="admin-card__header">
          <div>
            <h2 className="admin-card__title">👑 Super Admin (บัญชีผู้ดูแลสูงสุด — มีได้ 1 บัญชีเท่านั้น)</h2>
            <p className="admin-card__subtitle">
              ไม่สามารถสร้างเพิ่ม ลบ หรือแก้ไขรหัสผ่านผ่าน API หน้าเว็บได้ เพื่อความปลอดภัยสูงสุด
            </p>
          </div>
          <span
            style={{
              backgroundColor: '#ffca24',
              color: '#20201e',
              padding: '4px 12px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            SINGLETON SUPER ADMIN
          </span>
        </div>

        {superAdmin ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#20201e' }}>
                {superAdmin.displayName} <span style={{ color: '#6b7280', fontWeight: 500 }}>({superAdmin.email})</span>
              </div>
              <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                เข้าสู่ระบบล่าสุด: {formatDateTime(superAdmin.lastLoginAt)} · สิทธิ์: ทุกโมดูล + จัดการผู้ใช้ + ดู Audit Log
              </div>
            </div>
            <div
              style={{
                backgroundColor: '#f8f7f2',
                border: '1px solid #e5e2d9',
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '12.5px',
                color: '#374151',
              }}
            >
              🔒 เปลี่ยนรหัสผ่านผ่านสคริปต์บนเซิร์ฟเวอร์เท่านั้น:{' '}
              <code style={{ backgroundColor: '#20201e', color: '#ffca24', padding: '2px 6px', borderRadius: '4px' }}>
                npm run admin:set-password
              </code>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            {loading ? 'กำลังโหลดข้อมูล...' : 'ไม่พบข้อมูล Super Admin'}
          </div>
        )}
      </div>

      {/* Create Sub-Admin Form */}
      {showCreateForm && (
        <div className="admin-card" style={{ marginBottom: '20px', borderColor: '#ffca24' }}>
          <div className="admin-card__header">
            <div>
              <h2 className="admin-card__title">สร้างบัญชีผู้ใช้ระดับรอง (Sub-Admin)</h2>
              <p className="admin-card__subtitle">
                กำหนดอีเมล รหัสผ่านเริ่มต้น และสิทธิ์การเข้าถึงเฉพาะโมดูลที่ต้องการ
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateSubmit}>
            <div className="admin-form-grid" style={{ marginBottom: '16px' }}>
              <div className="admin-field">
                <label className="admin-label">อีเมลสำหรับเข้าสู่ระบบ *</label>
                <input
                  type="email"
                  className="admin-input"
                  required
                  placeholder="editor@onmatch.co.th"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label className="admin-label">ชื่อที่แสดง (Display Name) *</label>
                <input
                  type="text"
                  className="admin-input"
                  required
                  placeholder="เช่น ทีมการตลาด / Content Editor"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-field" style={{ marginBottom: '18px' }}>
              <label className="admin-label">รหัสผ่านเริ่มต้น (อย่างน้อย 8 ตัวอักษร) *</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="admin-input"
                  required
                  minLength={8}
                  style={{ flex: '1 1 200px', minWidth: 0 }}
                  placeholder="ตั้งรหัสผ่านที่คาดเดายาก"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'ซ่อนรหัส' : 'แสดงรหัส'}
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  onClick={() => {
                    setPassword(generateStrongPassword());
                    setShowPassword(true);
                  }}
                >
                  🎲 สุ่มรหัสผ่านปลอดภัย
                </button>
              </div>
            </div>

            <div className="admin-field" style={{ marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label className="admin-label" style={{ marginBottom: 0 }}>
                  กำหนดสิทธิ์เข้าถึงโมดูล *
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary"
                    style={{ padding: '4px 10px', fontSize: '12px' }}
                    onClick={() => setSelectedPerms(ALL_ADMIN_PERMISSIONS.map((p) => p.key))}
                  >
                    เลือกทั้งหมด
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary"
                    style={{ padding: '4px 10px', fontSize: '12px' }}
                    onClick={() => setSelectedPerms([])}
                  >
                    ล้างการเลือก
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
                  gap: '10px',
                }}
              >
                {ALL_ADMIN_PERMISSIONS.map((perm) => {
                  const checked = selectedPerms.includes(perm.key);
                  return (
                    <label
                      key={perm.key}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        border: checked ? '1.5px solid #20201e' : '1px solid #e5e7eb',
                        backgroundColor: checked ? '#fffbeb' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePerm(perm.key, selectedPerms, setSelectedPerms)}
                        style={{ marginTop: '3px' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#20201e' }}>{perm.label}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{perm.description}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="admin-btn admin-btn--secondary"
                onClick={() => setShowCreateForm(false)}
              >
                ยกเลิก
              </button>
              <button type="submit" className="admin-btn admin-btn--primary" disabled={submitting}>
                {submitting ? 'กำลังสร้างบัญชี...' : 'ยืนยันสร้างบัญชีผู้ใช้'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sub-Admin List */}
      <div className="admin-card">
        <div className="admin-card__header">
          <div>
            <h2 className="admin-card__title">บัญชีผู้ใช้ระดับรอง ({subAdmins.length})</h2>
            <p className="admin-card__subtitle">
              สามารถปรับสิทธิ์การเข้าถึงหรือระงับบัญชีได้ทันที (มีผลทันทีโดยไม่ต้องรอ Session หมดอายุ)
            </p>
          </div>
          <button type="button" className="admin-btn admin-btn--secondary" onClick={() => void loadUsers()}>
            ↻ รีเฟรช
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#6b7280' }}>กำลังโหลดรายชื่อผู้ใช้...</div>
        ) : subAdmins.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>
            ยังไม่มีบัญชีผู้ใช้ระดับรอง กดปุ่ม <strong>+ สร้างผู้ใช้ใหม่ (Sub-Admin)</strong> ด้านบนเพื่อเพิ่มทีมงาน
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {subAdmins.map((u) => {
              const isEditing = editingUser?.id === u.id;
              const isActive = u.accountStatus === 'active';
              return (
                <div
                  key={u.id}
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    padding: '16px',
                    backgroundColor: isActive ? '#ffffff' : '#f9fafb',
                    opacity: isActive ? 1 : 0.85,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '12px',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '15px', color: '#20201e' }}>{u.displayName}</strong>
                        <span style={{ fontSize: '13.5px', color: '#6b7280' }}>{u.email}</span>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '999px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            backgroundColor: isActive ? '#dcfce7' : '#fee2e2',
                            color: isActive ? '#166534' : '#991b1b',
                          }}
                        >
                          {isActive ? 'ใช้งานได้' : 'ถูกระงับ'}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                        เข้าสู่ระบบล่าสุด: {formatDateTime(u.lastLoginAt)}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary"
                        onClick={() => (isEditing ? setEditingUser(null) : startEdit(u))}
                      >
                        {isEditing ? 'ยกเลิกแก้ไข' : '✏️ แก้ไขสิทธิ์'}
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary"
                        onClick={() => void handleToggleStatus(u)}
                      >
                        {isActive ? '⏸ ระงับบัญชี' : '▶ เปิดใช้งาน'}
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn--danger"
                        onClick={() => setDeletingUser(u)}
                      >
                        🗑 ลบ
                      </button>
                    </div>
                  </div>

                  {/* Permission Badges */}
                  {!isEditing && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
                      {u.permissions.map((permKey) => {
                        const meta = ALL_ADMIN_PERMISSIONS.find((p) => p.key === permKey);
                        return (
                          <span
                            key={permKey}
                            style={{
                              backgroundColor: '#f3f4f6',
                              color: '#1f2937',
                              padding: '3px 10px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: 600,
                            }}
                          >
                            {meta?.label || permKey}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Inline Edit Panel */}
                  {isEditing && (
                    <div
                      style={{
                        marginTop: '14px',
                        paddingTop: '14px',
                        borderTop: '1px solid #e5e7eb',
                      }}
                    >
                      <div className="admin-field" style={{ marginBottom: '12px', maxWidth: '360px' }}>
                        <label className="admin-label">ชื่อที่แสดง</label>
                        <input
                          type="text"
                          className="admin-input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
                          gap: '8px',
                          marginBottom: '14px',
                        }}
                      >
                        {ALL_ADMIN_PERMISSIONS.map((perm) => {
                          const checked = editPerms.includes(perm.key);
                          return (
                            <label
                              key={perm.key}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 10px',
                                borderRadius: '8px',
                                border: checked ? '1.5px solid #20201e' : '1px solid #e5e7eb',
                                backgroundColor: checked ? '#fffbeb' : '#ffffff',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 600,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => togglePerm(perm.key, editPerms, setEditPerms)}
                              />
                              <span>{perm.label}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="admin-btn admin-btn--secondary"
                          onClick={() => setEditingUser(null)}
                        >
                          ยกเลิก
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary"
                          disabled={savingEdit}
                          onClick={() => void handleSaveEdit()}
                        >
                          {savingEdit ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deletingUser)}
        title="ยืนยันการลบบัญชีผู้ใช้"
        message={
          deletingUser
            ? `ต้องการลบบัญชี ${deletingUser.displayName} (${deletingUser.email}) ถาวรใช่หรือไม่? Session ที่ใช้งานอยู่จะถูกยกเลิกทันที`
            : ''
        }
        confirmLabel="ลบบัญชีถาวร"
        variant="danger"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingUser(null)}
      />
    </AdminLayout>
  );
};
