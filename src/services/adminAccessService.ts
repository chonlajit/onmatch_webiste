import { authClient } from './authClient';
import {
  AdminAuditLogItem,
  AdminPermission,
  AdminProfile,
  AdminUserRecord,
} from '../types/adminAuth';

let currentProfile: AdminProfile | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((fn) => fn());
}

export const adminAccessService = {
  getProfile(): AdminProfile | null {
    return currentProfile;
  },

  clearProfile(): void {
    currentProfile = null;
    notify();
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  isSuperAdmin(): boolean {
    return currentProfile?.adminLevel === 'super_admin';
  },

  hasPermission(perm: AdminPermission): boolean {
    if (!currentProfile) return false;
    if (currentProfile.adminLevel === 'super_admin') return true;
    return currentProfile.permissions.includes(perm);
  },

  getFirstAllowedRoute(): string {
    if (!currentProfile) return '/admin';
    if (currentProfile.adminLevel === 'super_admin') return '/admin';
    if (currentProfile.permissions.includes('dashboard')) return '/admin';
    if (currentProfile.permissions.includes('products')) return '/admin/products';
    if (currentProfile.permissions.includes('landing')) return '/admin/landing';
    if (currentProfile.permissions.includes('company')) return '/admin/company';
    if (currentProfile.permissions.includes('news')) return '/admin/news';
    if (currentProfile.permissions.includes('analytics')) return '/admin/analytics';
    return '/admin';
  },

  async hydrateProfile(): Promise<AdminProfile | null> {
    try {
      const res = await authClient.fetchWithAuth('/api/v1/admin/me');
      if (!res.ok) {
        currentProfile = null;
        notify();
        return null;
      }
      const json = (await res.json()) as { data?: AdminProfile };
      currentProfile = json.data ?? null;
      notify();
      return currentProfile;
    } catch {
      currentProfile = null;
      notify();
      return null;
    }
  },

  async listUsers(): Promise<AdminUserRecord[]> {
    const res = await authClient.fetchWithAuth('/api/v1/admin/users');
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      throw new Error(errJson.error?.message || `โหลดรายชื่อผู้ใช้ไม่สำเร็จ (${res.status})`);
    }
    const json = (await res.json()) as { data?: AdminUserRecord[] };
    return Array.isArray(json.data) ? json.data : [];
  },

  async createSubAdmin(payload: {
    email: string;
    displayName: string;
    password: string;
    permissions: AdminPermission[];
  }): Promise<AdminUserRecord> {
    const res = await authClient.fetchWithAuth('/api/v1/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      throw new Error(errJson.error?.message || `สร้างผู้ใช้ไม่สำเร็จ (${res.status})`);
    }
    const json = (await res.json()) as { data: AdminUserRecord };
    return json.data;
  },

  async updateSubAdmin(
    id: string,
    payload: {
      displayName?: string;
      permissions?: AdminPermission[];
      accountStatus?: 'active' | 'disabled';
    }
  ): Promise<AdminUserRecord> {
    const res = await authClient.fetchWithAuth(`/api/v1/admin/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      throw new Error(errJson.error?.message || `อัปเดตสิทธิ์ผู้ใช้ไม่สำเร็จ (${res.status})`);
    }
    const json = (await res.json()) as { data: AdminUserRecord };
    return json.data;
  },

  async deleteSubAdmin(id: string): Promise<void> {
    const res = await authClient.fetchWithAuth(`/api/v1/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      throw new Error(errJson.error?.message || `ลบผู้ใช้ไม่สำเร็จ (${res.status})`);
    }
  },

  async listAuditLogs(category: 'all' | 'auth' | 'users' | 'cms' = 'all', limit = 200): Promise<AdminAuditLogItem[]> {
    const params = new URLSearchParams({ category, limit: String(limit) });
    const res = await authClient.fetchWithAuth(`/api/v1/admin/audit-logs?${params.toString()}`);
    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      throw new Error(errJson.error?.message || `โหลด Audit Log ไม่สำเร็จ (${res.status})`);
    }
    const json = (await res.json()) as { data?: AdminAuditLogItem[] };
    return Array.isArray(json.data) ? json.data : [];
  },
};
