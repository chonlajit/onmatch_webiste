import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  SupportedLanguage,
  UI_TRANSLATIONS,
  UiTranslationKey,
} from './translations';

const LANG_STORAGE_KEY = 'onmatch_lang_v1';
const API_BASE_URL: string = import.meta.env?.VITE_API_BASE_URL || '/api/v1';

export type ContentTranslationMap = Partial<Record<'en' | 'zh', Record<string, string>>>;

interface LanguageContextValue {
  lang: SupportedLanguage;
  setLang: (next: SupportedLanguage) => void;
  t: (key: UiTranslationKey) => string;
  /**
   * Resolves a CMS text field for the active language:
   * 1. If lang === 'th' -> returns original text.
   * 2. If savedTranslations?.[lang]?.[fieldKey] is non-empty -> returns saved admin translation immediately.
   * 3. If auto-translated cache has this text -> returns cached AI translation.
   * 4. Otherwise queues a batched background AI translation call and returns original text until ready.
   */
  localize: (
    text: string | undefined | null,
    savedTranslations?: ContentTranslationMap,
    fieldKey?: string
  ) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'th',
  setLang: () => {},
  t: (key) => UI_TRANSLATIONS.th[key] || key,
  localize: (text) => text || '',
});

function readInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'th';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'th' || saved === 'en' || saved === 'zh') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'th';
}

function getCacheKey(lang: 'en' | 'zh', source: string): string {
  return `${lang}::${source}`;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<SupportedLanguage>(readInitialLanguage);
  const [autoCache, setAutoCache] = useState<Record<string, string>>({});
  const pendingRef = useRef<Set<string>>(new Set());
  const queueRef = useRef<Array<{ lang: 'en' | 'zh'; text: string }>>([]);
  const timerRef = useRef<number | null>(null);

  const setLang = useCallback((next: SupportedLanguage) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    }
  }, [lang]);

  const flushQueue = useCallback(() => {
    timerRef.current = null;
    const batch = queueRef.current.splice(0, queueRef.current.length);
    if (batch.length === 0) return;

    const byLang: Record<'en' | 'zh', string[]> = { en: [], zh: [] };
    for (const item of batch) {
      if (!byLang[item.lang].includes(item.text)) {
        byLang[item.lang].push(item.text);
      }
    }

    (['en', 'zh'] as const).forEach((targetLang) => {
      const texts = byLang[targetLang];
      if (texts.length === 0) return;

      void fetch(`${API_BASE_URL}/public/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetLang, texts }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((body: { data?: { translations?: Record<string, string> } } | null) => {
          const translatedMap = body?.data?.translations;
          if (!translatedMap || typeof translatedMap !== 'object') return;
          setAutoCache((prev) => {
            const next = { ...prev };
            for (const [src, translated] of Object.entries(translatedMap)) {
              if (typeof translated === 'string' && translated.trim()) {
                next[getCacheKey(targetLang, src)] = translated;
              }
            }
            return next;
          });
        })
        .catch(() => undefined)
        .finally(() => {
          for (const src of texts) {
            pendingRef.current.delete(getCacheKey(targetLang, src));
          }
        });
    });
  }, []);

  const scheduleAutoTranslate = useCallback(
    (targetLang: 'en' | 'zh', source: string) => {
      const trimmed = source.trim();
      if (!trimmed || trimmed.length > 4000) return;
      // Skip pure numbers, URLs, or symbols
      if (/^[\d\s.,+%★/:-]+$/.test(trimmed) || /^https?:\/\//i.test(trimmed)) return;

      const key = getCacheKey(targetLang, source);
      if (pendingRef.current.has(key)) return;
      pendingRef.current.add(key);
      queueRef.current.push({ lang: targetLang, text: source });

      if (timerRef.current === null && typeof window !== 'undefined') {
        timerRef.current = window.setTimeout(flushQueue, 80);
      }
    },
    [flushQueue]
  );

  const t = useCallback(
    (key: UiTranslationKey): string => UI_TRANSLATIONS[lang]?.[key] || UI_TRANSLATIONS.th[key] || key,
    [lang]
  );

  const localize = useCallback(
    (
      text: string | undefined | null,
      savedTranslations?: ContentTranslationMap,
      fieldKey?: string
    ): string => {
      const source = text ?? '';
      if (!source || lang === 'th') return source;

      if (fieldKey) {
        const manual = savedTranslations?.[lang]?.[fieldKey];
        if (typeof manual === 'string' && manual.trim().length > 0) {
          return manual;
        }
      }

      const cached = autoCache[getCacheKey(lang, source)];
      if (cached) return cached;

      scheduleAutoTranslate(lang, source);
      return source;
    },
    [lang, autoCache, scheduleAutoTranslate]
  );

  const value = useMemo(
    () => ({ lang, setLang, t, localize }),
    [lang, setLang, t, localize]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
