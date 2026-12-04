/**
 * ONMATCH Admin Media Upload Service
 * Uploads binary images/videos to POST /api/v1/admin/media/upload
 * (LocalDiskMediaStorage: JPEG/PNG/WebP <= 10 MB, MP4/WebM <= 50 MB, SVG blocked, zero Base64 in MongoDB).
 */

import { authClient } from './authClient';

const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

export type MediaKind = 'image' | 'video';

export interface UploadedMediaAsset {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
}

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function getAcceptForMediaKind(kind: MediaKind): string {
  return kind === 'image' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm';
}

export async function uploadAdminMedia(
  file: File,
  kind: MediaKind
): Promise<UploadedMediaAsset> {
  const mime = (file.type || '').toLowerCase();

  if (mime === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    throw new Error('ไม่อนุญาตให้อัปโหลดไฟล์ SVG เพื่อความปลอดภัย (รองรับ JPEG, PNG, WebP)');
  }

  if (kind === 'image') {
    if (!IMAGE_MIME_TYPES.has(mime)) {
      throw new Error('รองรับเฉพาะไฟล์รูปภาพ JPEG, PNG หรือ WebP เท่านั้น');
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('ขนาดรูปภาพต้องไม่เกิน 10 MB');
    }
  } else {
    if (!VIDEO_MIME_TYPES.has(mime)) {
      throw new Error('รองรับเฉพาะไฟล์วิดีโอ MP4 หรือ WebM เท่านั้น');
    }
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error('ขนาดวิดีโอต้องไม่เกิน 50 MB');
    }
  }

  const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/media/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': mime,
      'X-File-Name': encodeURIComponent(file.name),
    },
    body: file,
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new Error(errBody?.error?.message || `อัปโหลดไฟล์ไม่สำเร็จ (${res.status})`);
  }

  const body = (await res.json()) as { data: UploadedMediaAsset };
  if (!body?.data?.url) {
    throw new Error('เซิร์ฟเวอร์ไม่ได้ส่ง URL ของไฟล์ที่อัปโหลดกลับมา');
  }
  return body.data;
}
