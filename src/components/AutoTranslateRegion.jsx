// Translates the visible UI text of the panels inside it into the chosen
// language. Used for panels whose labels are hard-coded in a single language
// (Observatory = Uzbek, Solar System / Exoplanets = English, ...).
//
// How it works: after React renders, it walks text nodes and the title /
// placeholder / aria-label attributes, sends any strings it has not seen
// before to the AI in one batch, caches the answers in localStorage and
// swaps the text in place. A MutationObserver keeps newly rendered text
// translated too. Each string is translated once per language per device.
import React, { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { labelsUz } from '../data/localUz';
import { LANG_NAMES } from '@/lib/autoTranslate';

const ATTRS = ['title', 'placeholder', 'aria-label'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'CANVAS', 'svg', 'SVG']);
const CHUNK = 60;

// Shared across renders and language switches: node -> original / applied text.
const originalText = new WeakMap();
const appliedText = new WeakMap();
const originalAttr = new WeakMap(); // element -> { attr: original }
const appliedAttr = new WeakMap();  // element -> { attr: applied }

const caches = {};
const storeKey = lang => `cz_ui_tr_v1_${lang}`;
function cacheFor(lang) {
  if (!caches[lang]) {
    let m = {};
    try { m = JSON.parse(localStorage.getItem(storeKey(lang)) || '{}'); } catch { m = {}; }
    caches[lang] = m;
  }
  return caches[lang];
}
function persist(lang) {
  try { localStorage.setItem(storeKey(lang), JSON.stringify(caches[lang])); } catch { /* ignore */ }
}

const worthTranslating = s => {
  const t = (s || '').trim();
  return t.length >= 2 && t.length <= 400 && /\p{L}{2,}/u.test(t);
};

async function translateBatch(strings, lang) {
  const langName = LANG_NAMES[lang] || lang;
  const res = await base44.integrations.Core.InvokeLLM({
    prompt: `Translate each user-interface string of an astronomy education app into ${langName}.
The strings may be in English or Uzbek.
Rules:
- Return exactly ${strings.length} strings, in the same order.
- If a string is already in ${langName}, or is only a proper name, code, unit or abbreviation (NASA, WASD, TRAPPIST-1, Kepler-452b, ISO 12312-2), return it unchanged.
- Keep emojis, numbers, units, symbols and punctuation. Keep ALL-CAPS strings in capitals.
- Use correct astronomy terminology${lang === 'uz' ? ' and standard literary Uzbek in Latin script' : ''}.

Strings (JSON array):
${JSON.stringify(strings)}`,
    response_json_schema: {
      type: 'object',
      properties: { translations: { type: 'array', items: { type: 'string' } } },
      required: ['translations'],
    },
  });
  return Array.isArray(res?.translations) ? res.translations : [];
}

export default function AutoTranslateRegion({ lang = 'en', skipLangs = ['en'], children }) {
  const ref = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    setFallback(false);
    const missed = new Set();
    const active = !skipLangs.includes(lang);
    const cache = active ? cacheFor(lang) : null;
    const queue = new Set();
    let timer = null;
    let stopped = false;

    // Text the node should be based on: our own replacement maps back to the
    // original; anything else means React rendered new source text.
    const sourceOfText = node => {
      const cur = node.nodeValue;
      if (appliedText.get(node) === cur && originalText.has(node)) return originalText.get(node);
      originalText.set(node, cur);
      return cur;
    };

    const setText = (node, value) => {
      appliedText.set(node, value);
      if (node.nodeValue !== value) node.nodeValue = value;
    };

    const handleText = node => {
      const src = sourceOfText(node);
      if (!active) { if (node.nodeValue !== src) setText(node, src); return; }
      if (!worthTranslating(src)) return;
      const key = src.trim();
      const tr = (lang === "uz" && Object.hasOwn(labelsUz, key)) ? labelsUz[key] : cache[key];
      if (tr === undefined) { if (!missed.has(key)) queue.add(key); setText(node, src); return; }
      const lead = src.match(/^\s*/)[0];
      const trail = src.match(/\s*$/)[0];
      setText(node, lead + tr + trail);
    };

    const handleAttr = (el, attr) => {
      const cur = el.getAttribute(attr);
      if (cur == null) return;
      const orig = originalAttr.get(el) || {};
      const applied = appliedAttr.get(el) || {};
      let src = cur;
      if (applied[attr] === cur && orig[attr] !== undefined) src = orig[attr];
      else { orig[attr] = cur; originalAttr.set(el, orig); }
      let next = src;
      if (active && worthTranslating(src)) {
        const key = src.trim();
        const tr = (lang === "uz" && Object.hasOwn(labelsUz, key)) ? labelsUz[key] : cache[key];
        if (tr === undefined) { if (!missed.has(key)) queue.add(key); if (cur !== src) el.setAttribute(attr, src); return; }
        next = tr;
      }
      applied[attr] = next;
      appliedAttr.set(el, applied);
      if (cur !== next) el.setAttribute(attr, next);
    };

    const walk = start => {
      if (!start) return;
      if (start.nodeType === Node.TEXT_NODE) { handleText(start); return; }
      if (start.nodeType !== Node.ELEMENT_NODE || SKIP_TAGS.has(start.tagName)) return;
      ATTRS.forEach(a => handleAttr(start, a));
      const tw = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode: n => {
          if (n.nodeType === Node.ELEMENT_NODE && SKIP_TAGS.has(n.tagName)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      let n = tw.nextNode();
      while (n) {
        if (n.nodeType === Node.TEXT_NODE) handleText(n);
        else ATTRS.forEach(a => handleAttr(n, a));
        n = tw.nextNode();
      }
    };

    const flush = async () => {
      timer = null;
      const list = [...queue].filter(k => cache[k] === undefined);
      queue.clear();
      for (let i = 0; i < list.length && !stopped; i += CHUNK) {
        const chunk = list.slice(i, i + CHUNK);
        try {
          if (!navigator.onLine) throw new Error("offline");
          const out = await translateBatch(chunk, lang);
          if (out.length !== chunk.length || out.some(v => typeof v !== "string" || !v.trim())) throw new Error("incomplete translation");
          chunk.forEach((k, j) => {
            const v = out[j];
            cache[k] = typeof v === 'string' && v.trim() ? v.trim() : k;
          });
          persist(lang);
        } catch {
          // Network/AI failure: keep original text for this session only.
          chunk.forEach(k => missed.add(k));
          if (!stopped) setFallback(true);
        }
      }
      if (!stopped) walk(root);
    };

    const schedule = () => {
      if (active && queue.size && !timer) timer = setTimeout(flush, 250);
    };

    walk(root);
    schedule();

    const observer = new MutationObserver(mutations => {
      if (stopped) return;
      mutations.forEach(m => {
        if (m.type === 'characterData') handleText(m.target);
        else if (m.type === 'attributes') handleAttr(m.target, m.attributeName);
        else m.addedNodes.forEach(walk);
      });
      schedule();
    });
    observer.observe(root, {
      subtree: true, childList: true, characterData: true,
      attributes: true, attributeFilter: ATTRS,
    });

    const retry = () => { missed.clear(); setFallback(false); walk(root); schedule(); };
    window.addEventListener('online', retry);
    return () => {
      window.removeEventListener('online', retry);
      stopped = true;
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [lang, skipLangs.join(',')]);

  return <><div ref={ref} style={{ display: 'contents' }}>{children}</div>
    {fallback && <p role="status" className="fixed bottom-2 left-2 z-50 max-w-xs rounded bg-slate-950/95 px-2 py-1 text-xs text-slate-300 pointer-events-none">
      {lang === 'uz' ? 'Ayrim matnlar asl tilida ko‘rsatilgan.' : 'Translation unavailable for some text. Showing the original.'}
    </p>}
  </>;
}

