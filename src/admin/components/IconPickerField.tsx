import React, { useRef, useState } from 'react';
import { PRESET_ICON_CATALOG, ProductIcon } from '../../components/icons/ProductIcons';
import {
  isCustomSvgValue,
  isIconUrlValue,
  sanitizeLocalSvgFile,
} from '../../utils/safeSvgIcon';

interface IconPickerFieldProps {
  label?: string;
  value?: string;
  onChange: (nextValue: string) => void;
}

export const IconPickerField: React.FC<IconPickerFieldProps> = ({
  label = 'ไอคอน (Icon)',
  value = 'search',
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState(() => (isIconUrlValue(value) ? value : ''));
  const [error, setError] = useState<string | null>(null);

  const isCustomSvg = isCustomSvgValue(value);
  const isUrl = isIconUrlValue(value);
  const activePreset = !isCustomSvg && !isUrl ? value : '';

  const handleSvgFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const encoded = await sanitizeLocalSvgFile(file);
      onChange(encoded);
      setUrlDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'นำเข้าไฟล์ .svg ไม่สำเร็จ');
    }
  };

  const handleApplyUrl = (rawUrl: string) => {
    setUrlDraft(rawUrl);
    setError(null);
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    if (!isIconUrlValue(trimmed)) {
      setError('URL ไอคอนต้องขึ้นต้นด้วย https://, http:// หรือ /');
      return;
    }
    onChange(trimmed);
  };

  return (
    <div className="admin-field">
      <label className="admin-field__label">{label}</label>

      {/* Current Icon Preview + Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            backgroundColor: '#20201e',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
          title="ตัวอย่างสีมาตรฐาน (#ffca24)"
        >
          <ProductIcon name={value || 'search'} size={26} color="#ffca24" />
        </div>

        <button
          type="button"
          className="admin-btn admin-btn--secondary admin-btn--sm"
          onClick={() => setPickerOpen((prev) => !prev)}
        >
          {pickerOpen ? 'ปิดรายการ Preset' : `เลือกจาก Preset (${PRESET_ICON_CATALOG.length})`}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".svg,image/svg+xml"
          onChange={handleSvgFileChange}
          style={{ display: 'none' }}
          aria-hidden="true"
        />
        <button
          type="button"
          className="admin-btn admin-btn--secondary admin-btn--sm"
          onClick={() => fileInputRef.current?.click()}
        >
          📁 นำเข้าไฟล์ .SVG
        </button>

        {isCustomSvg && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              backgroundColor: '#ffca24',
              color: '#20201e',
              padding: '2px 8px',
              borderRadius: 999,
            }}
          >
            ใช้ไฟล์ SVG (ปรับสีอัตโนมัติ)
          </span>
        )}
      </div>

      {/* Custom Icon URL Input */}
      <div style={{ marginTop: 8 }}>
        <input
          type="text"
          className="admin-input"
          placeholder="หรือวาง URL ไอคอน (.svg / .png / .webp) — ปรับสีอัตโนมัติ"
          value={isUrl ? value : urlDraft}
          onChange={(e) => handleApplyUrl(e.target.value)}
        />
      </div>

      {error && (
        <span className="admin-field__error" role="alert" style={{ display: 'block', marginTop: 4 }}>
          {error}
        </span>
      )}

      {/* Visual Preset Icon Grid */}
      {pickerOpen && (
        <div
          style={{
            marginTop: 8,
            padding: 10,
            border: '1px solid #d4d4d0',
            borderRadius: 8,
            backgroundColor: '#fafaf8',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))',
            gap: 6,
            maxHeight: 240,
            overflowY: 'auto',
          }}
        >
          {PRESET_ICON_CATALOG.map((item) => {
            const isSelected = activePreset === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onChange(item.key);
                  setUrlDraft('');
                  setError(null);
                  setPickerOpen(false);
                }}
                title={item.label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  padding: '8px 4px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  border: isSelected ? '2px solid #ffca24' : '1px solid #e5e5e0',
                  backgroundColor: isSelected ? '#20201e' : '#ffffff',
                  color: isSelected ? '#ffca24' : '#20201e',
                }}
              >
                <ProductIcon
                  name={item.key}
                  size={22}
                  color={isSelected ? '#ffca24' : '#20201e'}
                />
                <span
                  style={{
                    fontSize: 10,
                    lineHeight: 1.2,
                    textAlign: 'center',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '100%',
                  }}
                >
                  {item.key}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
