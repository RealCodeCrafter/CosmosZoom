// Auto-translation for content that only exists in English (black hole
// catalogue, cosmic timeline, ...). Translates a whole JSON block in one
// AI call and caches the result in memory + localStorage, so each block
// is translated only once per language per device.
import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export const LANG_NAMES = {
  en: 'English', uz: 'Uzbek (Latin script)', ru: 'Russian', tr: 'Turkish',
  ar: 'Arabic', fr: 'French', de: 'German', es: 'Spanish',
  zh: 'Simplified Chinese', ja: 'Japanese', ko: 'Korean', hi: 'Hindi',
};

const memoryCache = new Map();
const pending = new Map();

function schemaOf(value) {
  if (Array.isArray(value)) {
    return { type: 'array', items: value.length ? schemaOf(value[0]) : { type: 'string' } };
  }
  if (value && typeof value === 'object') {
    const properties = {};
    Object.keys(value).forEach(k => { properties[k] = schemaOf(value[k]); });
    return { type: 'object', properties, required: Object.keys(value) };
  }
  if (typeof value === 'number') return { type: 'number' };
  if (typeof value === 'boolean') return { type: 'boolean' };
  return { type: 'string' };
}

function readStore(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}

async function translateBlock(content, lang) {
  const langName = LANG_NAMES[lang] || lang;
  // Wrap in an object so arrays at the top level also get a valid schema.
  const wrapped = { content };
  const result = await base44.integrations.Core.InvokeLLM({
    prompt: `You are a professional translator of astronomy education material.
Translate every human-readable string value in the JSON below into ${langName}.

Rules:
- Keep the JSON structure, keys, numbers, units, symbols (M☉, ly, km) and emojis exactly as they are.
- Keep proper names of specific objects as they are commonly written in ${langName} (e.g. Sagittarius A*, M87*, Cygnus X-1).
- Use correct scientific terminology. For Uzbek use standard literary Uzbek in Latin script (black hole = "qora tuynuk", event horizon = "hodisalar gorizonti", light-year = "yorug'lik yili").
- Do not leave any English words that have a normal translation.
- Return only the JSON.

JSON:
${JSON.stringify(wrapped)}`,
    response_json_schema: schemaOf(wrapped),
  });
  return result && result.content !== undefined ? result.content : null;
}

/**
 * useAutoTranslate(cacheKey, content, lang)
 * Returns { data, loading }. `data` is the English content until the
 * translation arrives (or if it fails), so the UI never goes blank.
 * Bump the version inside cacheKey whenever the English source changes.
 */
export function useAutoTranslate(cacheKey, content, lang, localUz) {
  const bundled = lang === 'uz' && localUz;
  const [failed, setFailed] = useState(false);
  const fullKey = `cz_tr_${cacheKey}_${lang}`;
  const initial = bundled || (lang === 'en' ? content : (memoryCache.get(fullKey) || readStore(fullKey)));
  const [data, setData] = useState(initial || content);
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    setFailed(false);
    if (bundled) { setData(bundled); setLoading(false); return; }
    if (!content || lang === 'en') { setData(content); setLoading(false); return; }

    const cached = memoryCache.get(fullKey) || readStore(fullKey);
    if (cached) { memoryCache.set(fullKey, cached); setData(cached); setLoading(false); return; }

    let cancelled = false;
    setData(content);
    setLoading(true);

    let job = pending.get(fullKey);
    if (!job) {
      job = translateBlock(content, lang)
        .then(res => {
          if (res) { memoryCache.set(fullKey, res); writeStore(fullKey, res); }
          return res;
        })
        .finally(() => pending.delete(fullKey));
      pending.set(fullKey, job);
    }

    job
      .then(res => { if (!cancelled) { if (res) setData(res); else setFailed(true); } })
      .catch(() => { if (!cancelled) setFailed(true); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [fullKey]);

  return { data: bundled || data, loading: bundled ? false : loading, failed: !bundled && failed };
}

