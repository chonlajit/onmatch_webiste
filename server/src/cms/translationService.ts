import { createHash } from 'node:crypto';
import { AnyBulkWriteOperation, Db, Document } from 'mongodb';
import { logger } from '../utils/logger.js';

export type TargetTranslateLang = 'en' | 'zh';

const TRANSLATION_CACHE_COLLECTION = 'translation_cache';

function hashSource(targetLang: TargetTranslateLang, sourceText: string): string {
  return createHash('sha256').update(`${targetLang}::${sourceText}`).digest('hex');
}

async function translateBatchViaGemini(
  apiKey: string,
  targetLang: TargetTranslateLang,
  texts: string[]
): Promise<Record<string, string> | null> {
  const langName = targetLang === 'zh' ? 'Simplified Chinese (简体中文)' : 'English';
  const prompt = [
    `Translate the following Thai/mixed corporate website strings into natural, professional ${langName}.`,
    'Preserve line breaks, indentation, brand names (ONMATCH, JOB MATCH, CAR MATCH), and numbers.',
    'Return ONLY a valid JSON array of translated strings in the exact same order and length as the input JSON array.',
    `Input JSON array:\n${JSON.stringify(texts)}`
  ].join('\n');

  const model = process.env.GEMINI_TRANSLATE_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = body.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText) as unknown;
    if (!Array.isArray(parsed) || parsed.length !== texts.length) return null;

    const map: Record<string, string> = {};
    for (let i = 0; i < texts.length; i += 1) {
      const translated = parsed[i];
      if (typeof translated === 'string' && translated.trim()) {
        map[texts[i]!] = translated;
      }
    }
    return map;
  } catch (err) {
    logger.warn('Gemini translation fallback triggered', {
      error: err instanceof Error ? err.message : String(err)
    });
    return null;
  }
}

async function translateSingleViaGoogleFree(
  targetLang: TargetTranslateLang,
  text: string
): Promise<string | null> {
  const tl = targetLang === 'zh' ? 'zh-CN' : 'en';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const segments = data[0] as Array<unknown>;
    let combined = '';
    for (const seg of segments) {
      if (Array.isArray(seg) && typeof seg[0] === 'string') {
        combined += seg[0];
      }
    }
    return combined.trim() ? combined : null;
  } catch {
    return null;
  }
}

export class TranslationService {
  constructor(private readonly db: Db) {}

  public async translateTexts(
    targetLang: TargetTranslateLang,
    rawTexts: string[]
  ): Promise<Record<string, string>> {
    const uniqueTexts = Array.from(
      new Set(
        rawTexts
          .filter((t): t is string => typeof t === 'string' && t.trim().length > 0 && t.length <= 4000)
          .slice(0, 60)
      )
    );
    if (uniqueTexts.length === 0) return {};

    const result: Record<string, string> = {};
    const hashes = uniqueTexts.map((text) => ({ text, hash: hashSource(targetLang, text) }));

    // 1. Lookup existing translations from MongoDB cache
    const cachedDocs = await this.db
      .collection(TRANSLATION_CACHE_COLLECTION)
      .find({ hash: { $in: hashes.map((h) => h.hash) } })
      .toArray();
    const cachedByHash = new Map<string, string>();
    for (const doc of cachedDocs) {
      if (typeof doc.hash === 'string' && typeof doc.translatedText === 'string') {
        cachedByHash.set(doc.hash, doc.translatedText);
      }
    }

    const missing: Array<{ text: string; hash: string }> = [];
    for (const item of hashes) {
      const hit = cachedByHash.get(item.hash);
      if (hit) {
        result[item.text] = hit;
      } else {
        missing.push(item);
      }
    }

    if (missing.length === 0) return result;

    // 2. Translate missing strings (Gemini API when configured, else free Google Translate fallback)
    const missingTexts = missing.map((m) => m.text);
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    let freshlyTranslated: Record<string, string> | null = null;

    if (geminiKey) {
      freshlyTranslated = await translateBatchViaGemini(geminiKey, targetLang, missingTexts);
    }

    if (!freshlyTranslated) {
      freshlyTranslated = {};
      // Concurrency-bounded parallel fallback (max 5 at a time)
      const chunkSize = 5;
      for (let i = 0; i < missingTexts.length; i += chunkSize) {
        const chunk = missingTexts.slice(i, i + chunkSize);
        const settled = await Promise.all(
          chunk.map(async (src) => ({
            src,
            translated: await translateSingleViaGoogleFree(targetLang, src)
          }))
        );
        for (const item of settled) {
          if (item.translated) {
            freshlyTranslated[item.src] = item.translated;
          }
        }
      }
    }

    // 3. Persist new translations in MongoDB cache
    const bulkOps: AnyBulkWriteOperation<Document>[] = [];
    for (const item of missing) {
      const translatedText = freshlyTranslated[item.text];
      if (!translatedText) continue;
      result[item.text] = translatedText;
      bulkOps.push({
        updateOne: {
          filter: { hash: item.hash },
          update: {
            $set: {
              hash: item.hash,
              targetLang,
              sourceText: item.text,
              translatedText,
              provider: geminiKey ? 'gemini' : 'google_free'
            },
            $currentDate: { updatedAt: true as const }
          },
          upsert: true
        }
      });
    }

    if (bulkOps.length > 0) {
      await this.db
        .collection(TRANSLATION_CACHE_COLLECTION)
        .bulkWrite(bulkOps, { ordered: false })
        .catch(() => undefined);
    }

    return result;
  }
}
