import React, { useRef, useState } from 'react';
import {
  getAcceptForMediaKind,
  MediaKind,
  uploadAdminMedia,
} from '../../services/mediaUploadService';
import { ImageCropModal } from './ImageCropModal';

interface MediaUploadButtonProps {
  kind: MediaKind;
  onUploaded: (url: string) => void;
  label?: string;
}

export const MediaUploadButton: React.FC<MediaUploadButtonProps> = ({
  kind,
  onUploaded,
  label,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);

  const defaultLabel =
    kind === 'image' ? '📁 อัปโหลดรูปจากเครื่อง' : '🎬 อัปโหลดวิดีโอจากเครื่อง';

  const performUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const asset = await uploadAdminMedia(file, kind);
      onUploaded(asset.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'อัปโหลดไฟล์ไม่สำเร็จ');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    if (kind === 'image') {
      setError(null);
      setPendingCropFile(file);
      return;
    }

    await performUpload(file);
  };

  return (
    <div style={{ marginTop: '6px' }}>
      <input
        ref={inputRef}
        type="file"
        accept={getAcceptForMediaKind(kind)}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="admin-btn admin-btn--secondary admin-btn--sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'กำลังอัปโหลด...' : label || defaultLabel}
        </button>
        <span className="admin-field__hint" style={{ margin: 0 }}>
          {kind === 'image' ? 'JPEG, PNG, WebP (≤ 10 MB)' : 'MP4, WebM (≤ 50 MB)'}
        </span>
      </div>
      {error && (
        <span className="admin-field__error" role="alert" style={{ display: 'block', marginTop: '4px' }}>
          {error}
        </span>
      )}
      {kind === 'image' && (
        <ImageCropModal
          file={pendingCropFile}
          onCancel={() => setPendingCropFile(null)}
          onUploadOriginal={(origFile) => {
            setPendingCropFile(null);
            void performUpload(origFile);
          }}
          onConfirmCrop={(croppedFile) => {
            setPendingCropFile(null);
            void performUpload(croppedFile);
          }}
        />
      )}
    </div>
  );
};
