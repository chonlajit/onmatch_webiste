import React, { useState } from 'react';
import { authClient } from '../../services/authClient';
import { ContentTranslationMap } from '../../i18n/LanguageContext';

const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

export interface TranslatableFieldDef {
  key: string;
  label: string;
  sourceText: string;
  multiline?: boolean;
}

interface TranslationManagerPanelProps {
  fields: TranslatableFieldDef[];
  translations?: ContentTranslationMap;
  onChange: (next: ContentTranslationMap) => void;
}

export const TranslationManagerPanel: React.FC<TranslationManagerPanelProps> = ({
  fields,
  translations,
  onChange,
}) => {
  const [activeLang, setActiveLang] = useState<'en' | 'zh'>('en');
  const [translating, setTranslating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const currentMap = translations?.[activeLang] || {};
  const nonEmptyFields = fields.filter((f) => f.sourceText.trim().length > 0);

  const handleFieldChange = (fieldKey: string, val: string) => {
    const nextLangMap = { ...currentMap };
    if (val.trim().length === 0) {
      delete nextLangMap[fieldKey];
    } else {
      nextLangMap[fieldKey] = val;
    }
    onChange({
      ...(translations || {}),
      [activeLang]: nextLangMap,
    });
  };

  const handleAutoTranslate = async (overwriteAll: boolean) => {
    const targetFields: Record<string, string> = {};
    for (const f of nonEmptyFields) {
      const existing = currentMap[f.key]?.trim();
      if (overwriteAll || !existing) {
        targetFields[f.key] = f.sourceText;
      }
    }

    const keysCount = Object.keys(targetFields).length;
    if (keysCount === 0) {
      setStatusMsg('ทุกช่องมีคำแปลครบแล้ว (กด "แปลใหม่ทั้งหมด" หากต้องการเขียนทับ)');
      return;
    }

    setTranslating(true);
    setStatusMsg(null);
    try {
      const res = await authClient.fetchWithAuth(`${API_BASE_URL}/admin/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLang: activeLang,
          fields: targetFields,
        }),
      });
      if (!res.ok) {
        setStatusMsg(`แปลอัตโนมัติไม่สำเร็จ (${res.status})`);
        return;
      }
      const body = (await res.json()) as { data?: { fields?: Record<string, string> } };
      const translated = body.data?.fields || {};
      const translatedCount = Object.keys(translated).length;
      if (translatedCount === 0) {
        setStatusMsg('ไม่สามารถแปลข้อความได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
        return;
      }

      onChange({
        ...(translations || {}),
        [activeLang]: {
          ...currentMap,
          ...translated,
        },
      });
      setStatusMsg(
        `แปลอัตโนมัติสำเร็จ ${translatedCount} ช่อง (${activeLang === 'en' ? 'English' : '中文'}) — อย่าลืมกดบันทึกการแก้ไข`
      );
    } catch {
      setStatusMsg('เชื่อมต่อระบบแปลภาษาไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          padding: '10px 12px',
          backgroundColor: '#fafaf8',
          border: '1px solid #e5e7eb',
          borderRadius: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={`admin-btn admin-btn--sm ${
              activeLang === 'en' ? 'admin-btn--primary' : 'admin-btn--secondary'
            }`}
            onClick={() => {
              setActiveLang('en');
              setStatusMsg(null);
            }}
          >
            🇬🇧 English (EN)
          </button>
          <button
            type="button"
            className={`admin-btn admin-btn--sm ${
              activeLang === 'zh' ? 'admin-btn--primary' : 'admin-btn--secondary'
            }`}
            onClick={() => {
              setActiveLang('zh');
              setStatusMsg(null);
            }}
          >
            🇨🇳 简体中文 (ZH)
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="admin-btn admin-btn--primary admin-btn--sm"
            disabled={translating}
            onClick={() => void handleAutoTranslate(false)}
          >
            {translating ? 'กำลังแปล...' : '✨ แปลอัตโนมัติ (เฉพาะช่องว่าง)'}
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            disabled={translating}
            onClick={() => void handleAutoTranslate(true)}
          >
            🔄 แปลใหม่ทั้งหมด
          </button>
        </div>
      </div>

      <p className="admin-field__hint" style={{ margin: 0 }}>
        💡 หากเว้นว่างไว้ ระบบหน้าเว็บจะแปลอัตโนมัติจากภาษาไทยให้ทันทีเมื่อผู้ชมสลับภาษา — หรือกด &ldquo;✨ แปลอัตโนมัติ&rdquo; เพื่อเติมและปรับแต่งคำแปลเองได้ที่นี่
      </p>

      {statusMsg && (
        <div
          role="status"
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}

      <div className="admin-form-grid">
        {nonEmptyFields.map((field) => (
          <div key={`${activeLang}-${field.key}`} className="admin-field admin-form-grid--full">
            <label className="admin-field__label">
              {field.label} ({activeLang.toUpperCase()})
            </label>
            <span className="admin-field__hint" style={{ marginBottom: 4 }}>
              ต้นฉบับ (TH): {field.sourceText.slice(0, 120)}
              {field.sourceText.length > 120 ? '...' : ''}
            </span>
            {field.multiline ? (
              <textarea
                className="admin-textarea"
                rows={2}
                placeholder={`เว้นว่างเพื่อให้ AI แปลอัตโนมัติเป็น ${activeLang === 'en' ? 'English' : '中文'}`}
                value={currentMap[field.key] || ''}
                onChange={(e) => handleFieldChange(field.key, e.target.value)}
              />
            ) : (
              <input
                type="text"
                className="admin-input"
                placeholder={`เว้นว่างเพื่อให้ AI แปลอัตโนมัติเป็น ${activeLang === 'en' ? 'English' : '中文'}`}
                value={currentMap[field.key] || ''}
                onChange={(e) => handleFieldChange(field.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
