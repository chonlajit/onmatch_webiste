import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { AppError } from '../middleware/errors.js';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB (DEC-02/DEC-11)
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB (DEC-02/DEC-11)

const ALLOWED_MEDIA_MIMES: Record<string, { ext: string; kind: 'image' | 'video'; maxBytes: number }> = {
  'image/jpeg': { ext: '.jpg', kind: 'image', maxBytes: MAX_IMAGE_BYTES },
  'image/png': { ext: '.png', kind: 'image', maxBytes: MAX_IMAGE_BYTES },
  'image/webp': { ext: '.webp', kind: 'image', maxBytes: MAX_IMAGE_BYTES },
  'video/mp4': { ext: '.mp4', kind: 'video', maxBytes: MAX_VIDEO_BYTES },
  'video/webm': { ext: '.webm', kind: 'video', maxBytes: MAX_VIDEO_BYTES }
};

export interface StoredMediaResult {
  storageKey: string;
  publicUrl: string;
  mimeType: string;
  kind: 'image' | 'video';
  sizeBytes: number;
}

export interface MediaStorage {
  save(buffer: Buffer, mimeType: string): Promise<StoredMediaResult>;
  delete(storageKey: string): Promise<void>;
}

/**
 * Validates allowed MIME types (SVG strictly blocked against XSS) and size bounds (FR-031 / DEC-02 / DEC-11).
 */
export function validateMediaUpload(buffer: Buffer, mimeType: string): { ext: string; kind: 'image' | 'video' } {
  const normalizedMime = mimeType.split(';')[0]?.trim().toLowerCase() ?? '';
  const spec = ALLOWED_MEDIA_MIMES[normalizedMime];
  if (!spec) {
    throw new AppError(400, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported or prohibited media type (JPEG/PNG/WebP/MP4/WebM only; SVG blocked)');
  }
  if (buffer.length === 0) {
    throw new AppError(400, 'EMPTY_FILE', 'Uploaded file cannot be empty');
  }
  if (buffer.length > spec.maxBytes) {
    throw new AppError(413, 'FILE_TOO_LARGE', `File exceeds maximum allowed size (${spec.maxBytes} bytes)`);
  }
  return { ext: spec.ext, kind: spec.kind };
}

/**
 * Release 1 Local Disk MediaStorage adapter (DEC-02 / DEC-11).
 * Uses UUID filenames and zero Base64 storage in MongoDB; pluggable interface ready for S3/R2.
 */
export class LocalDiskMediaStorage implements MediaStorage {
  constructor(
    private readonly uploadRootDir: string,
    private readonly publicBaseUrl = '/uploads'
  ) {}

  public async save(buffer: Buffer, mimeType: string): Promise<StoredMediaResult> {
    const normalizedMime = mimeType.split(';')[0]?.trim().toLowerCase() ?? '';
    const { ext, kind } = validateMediaUpload(buffer, normalizedMime);

    await mkdir(this.uploadRootDir, { recursive: true });
    const storageKey = `${randomUUID()}${ext}`;
    const fullPath = path.resolve(this.uploadRootDir, storageKey);
    if (!fullPath.startsWith(path.resolve(this.uploadRootDir))) {
      throw new AppError(400, 'INVALID_STORAGE_KEY', 'Invalid upload path');
    }

    await writeFile(fullPath, buffer);
    return {
      storageKey,
      publicUrl: `${this.publicBaseUrl}/${storageKey}`,
      mimeType: normalizedMime,
      kind,
      sizeBytes: buffer.length
    };
  }

  public async delete(storageKey: string): Promise<void> {
    if (!/^[a-f0-9-]+\.[a-z0-9]+$/i.test(storageKey)) {
      throw new AppError(400, 'INVALID_STORAGE_KEY', 'Invalid storage key');
    }
    const fullPath = path.resolve(this.uploadRootDir, storageKey);
    await unlink(fullPath).catch(() => undefined);
  }
}
