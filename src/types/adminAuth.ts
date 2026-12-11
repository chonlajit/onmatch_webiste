export type AdminLevel = 'super_admin' | 'sub_admin';

export type AdminPermission =
  | 'dashboard'
  | 'products'
  | 'landing'
  | 'company'
  | 'news'
  | 'analytics';

export interface PermissionMeta {
  key: AdminPermission;
  label: string;
  description: string;
  route: string;
}

export const ALL_ADMIN_PERMISSIONS: PermissionMeta[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    description: 'ดูภาพรวมระบบและสรุปจำนวนเนื้อหา',
    route: '/admin',
  },
  {
    key: 'products',
    label: 'Product Management',
    description: 'เพิ่ม แก้ไข ลบ และเผยแพร่ผลิตภัณฑ์',
    route: '/admin/products',
  },
  {
    key: 'landing',
    label: 'Landing Page',
    description: 'แก้ไขเนื้อหาและรูปภาพหน้าแรกบริษัท',
    route: '/admin/landing',
  },
  {
    key: 'company',
    label: 'Company Information',
    description: 'แก้ไขข้อมูลบริษัท ช่องทางติดต่อ และโซเชียล',
    route: '/admin/company',
  },
  {
    key: 'news',
    label: 'News & Updates',
    description: 'สร้าง แก้ไข และเผยแพร่ข่าวสารประชาสัมพันธ์',
    route: '/admin/news',
  },
  {
    key: 'analytics',
    label: 'Website Analytics',
    description: 'ดูสถิติผู้เข้าชมและยอดคลิกดาวน์โหลด',
    route: '/admin/analytics',
  },
];

export interface AdminProfile {
  sub: string;
  role: 'admin';
  email: string;
  displayName: string;
  adminLevel: AdminLevel;
  permissions: AdminPermission[];
}

export interface AdminUserRecord {
  id: string;
  email: string;
  displayName: string;
  adminLevel: AdminLevel;
  permissions: AdminPermission[];
  accountStatus: 'active' | 'disabled' | string;
  lastLoginAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminAuditLogItem {
  id: string;
  eventType: string;
  outcome: string;
  userId: string | null;
  actorEmail: string | null;
  actorName: string | null;
  actorLevel: string | null;
  clientIp: string | null;
  details: Record<string, unknown>;
  timestamp: string;
}
