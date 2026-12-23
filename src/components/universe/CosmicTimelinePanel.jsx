import React, { useMemo, useState } from 'react';
import { X, ChevronRight, Loader2 } from 'lucide-react';
import { COSMIC_TIMELINE, TIMELINE_CATEGORIES } from '../../data/cosmicTimeline';
import { timelineUI, timelineList, timelineDetail } from '../../data/catalogueUz';
import { useAutoTranslate } from '../../lib/autoTranslate';

const UI_EN = {
  title: 'COSMIC TIMELINE',
  subtitle: 'Big Bang to the far future',
  search: 'Search timeline events...',
  allEras: 'All Eras',
  footer: 'cosmic events · From t=0 to 10¹⁰⁰ years',
  when: 'When',
  whatHappened: 'WHAT HAPPENED',
  deeper: 'DEEPER CONTEXT',
  keyFacts: 'KEY FACTS',
  translating: 'Translating…',
  categories: TIMELINE_CATEGORIES.map(c => c.label),
};

// List view text is translated in one block; long details per event on demand.
const LIST_EN = COSMIC_TIMELINE.map(e => ({
  title: e.title || '',
  description: e.description || '',
  ageLabel: e.ageLabel || '',
  era: e.era || '',
}));

const UI_UZ = timelineUI(TIMELINE_CATEGORIES);
const LIST_UZ = timelineList(COSMIC_TIMELINE);

export default function CosmicTimelinePanel({ onClose, lang = 'en' }) {
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQ, setSearchQ] = useState('');

  const { data: uiData, loading: uiLoading, failed: uiFailed } = useAutoTranslate('tl_ui_v1', UI_EN, lang, UI_UZ);
  const { data: listTr, loading: listLoading, failed: listFailed } = useAutoTranslate('tl_list_v1', LIST_EN, lang, LIST_UZ);
  const ui = { ...UI_EN, ...(uiData || {}) };
  const catLabels = Array.isArray(ui.categories) && ui.categories.length === TIMELINE_CATEGORIES.length ? ui.categories : UI_EN.categories;
  const loading = lang !== 'en' && (uiLoading || listLoading);

  const events = useMemo(() => COSMIC_TIMELINE.map((e, i) => {
    const t = Array.isArray(listTr) ? listTr[i] : null;
    if (!t) return e;
    return {
      ...e,
      title: t.title || e.title,
      description: t.description || e.description,
      ageLabel: t.ageLabel || e.ageLabel,
      era: t.era || e.era,
    };
  }), [listTr]);

  const filtered = events.filter(e => {
    const matchCat = activeCategory === 'all' || e.category === activeCategory;
    const matchSearch = !searchQ || e.title.toLowerCase().includes(searchQ.toLowerCase()) ||
      e.description.toLowerCase().includes(searchQ.toLowerCase());
    return matchCat && matchSearch;
  });

  if (selectedIdx !== null && events[selectedIdx]) {
    return (
      <TimelineEventDetail
        event={events[selectedIdx]}
        source={COSMIC_TIMELINE[selectedIdx]}
        ui={ui}
        lang={lang}
        onBack={() => setSelectedIdx(null)}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="fixed inset-y-0 right-0 z-30 w-full max-w-md slide-in-right flex flex-col">
      <div className="glass-panel h-full flex flex-col border-l border-amber-500/20">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 flex-shrink-0">
          <div>
            <h2 className="font-heading font-bold text-lg text-white tracking-wider">⏳ {ui.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              {ui.subtitle}
              {(uiFailed || listFailed) && <span role="status">Translation unavailable · English</span>}
              {loading && <><Loader2 className="w-3 h-3 animate-spin" /> {ui.translating}</>}
            </p>
          </div>
          <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-white/5 flex-shrink-0">
          <input
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder={ui.search}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-500/40"
          />
        </div>

        {/* Category Filter */}
        <div className="p-3 border-b border-white/5 flex-shrink-0 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-2 py-1 rounded-lg text-xs font-heading font-bold whitespace-nowrap transition-all ${
                activeCategory === 'all' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'text-slate-400 hover:text-white bg-white/5'
              }`}
            >
              ⏳ {ui.allEras}
            </button>
            {TIMELINE_CATEGORIES.map((cat, ci) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2 py-1 rounded-lg text-xs font-heading font-bold whitespace-nowrap transition-all ${
                  activeCategory === cat.id ? 'border' : 'text-slate-400 hover:text-white bg-white/5'
                }`}
                style={activeCategory === cat.id ? { background: `${cat.color}20`, color: cat.color, borderColor: `${cat.color}40` } : {}}
              >
                {cat.icon} {catLabels[ci] || cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-amber-500/60 via-blue-500/40 to-violet-500/20" />

            <div className="space-y-4">
              {filtered.map((event, idx) => (
                <button
                  key={event.id}
                  onClick={() => setSelectedIdx(events.indexOf(event))}
                  className="w-full text-left flex gap-4 group"
                >
                  {/* Timeline node */}
                  <div className="flex-shrink-0 relative z-10 mt-1">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 transition-all group-hover:scale-110"
                      style={{ background: `${event.color}20`, borderColor: `${event.color}60`, boxShadow: `0 0 10px ${event.color}40` }}
                    >
                      {event.icon}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pb-4 border-b border-white/5 last:border-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-xs font-heading tracking-wider" style={{ color: event.color }}>{event.ageLabel}</p>
                        <p className="text-white text-sm font-medium mt-0.5 group-hover:text-blue-300 transition-colors">{event.title}</p>
                        <p className="text-slate-500 text-xs leading-relaxed mt-1 line-clamp-2">{event.description}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-600 flex-shrink-0 mt-2 group-hover:text-slate-400 transition-colors" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-white/5 flex-shrink-0">
          <p className="text-slate-600 text-xs text-center">{COSMIC_TIMELINE.length} {ui.footer}</p>
        </div>
      </div>
    </div>
  );
}

function TimelineEventDetail({ event: listEvent, source, ui, lang, onBack, onClose }) {
  const detailEn = useMemo(() => ({
    details: source.details || '',
    facts: Array.isArray(source.facts) && source.facts.length ? source.facts : [''],
  }), [source]);
  const { data: detailTr, loading } = useAutoTranslate(`tl_ev_${source.id}_v1`, detailEn, lang, timelineDetail(source.id));
  const event = {
    ...listEvent,
    details: (detailTr && detailTr.details) || source.details,
    facts: (detailTr && Array.isArray(detailTr.facts) && detailTr.facts.length > 0) ? detailTr.facts : (source.facts || []),
  };

  return (
    <div className="fixed inset-y-0 right-0 z-30 w-full max-w-md slide-in-right flex flex-col">
      <div className="glass-panel h-full flex flex-col border-l border-amber-500/20">
        <div className="flex items-center gap-2 p-4 border-b border-white/5 flex-shrink-0">
          <button onClick={onBack} aria-label="Orqaga / Back" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-slate-400">←</button>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-heading tracking-wider" style={{ color: event.color }}>{event.ageLabel}</p>
            <h2 className="font-heading font-bold text-white text-sm truncate">{event.title}</h2>
          </div>
          <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Hero icon */}
          <div className="flex justify-center py-4">
            <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl" style={{ background: `${event.color}15`, border: `1px solid ${event.color}30`, boxShadow: `0 0 30px ${event.color}30` }}>
              {event.icon}
            </div>
          </div>

          {/* Era */}
          <div className="p-3 rounded-xl text-center" style={{ background: `${event.color}10`, border: `1px solid ${event.color}25` }}>
            <p className="text-xs text-slate-400 mb-1">{ui.when}</p>
            <p className="font-heading font-bold" style={{ color: event.color }}>{event.era}</p>
            <p className="text-slate-300 text-sm mt-1">{event.ageLabel}</p>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">{ui.whatHappened}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{event.description}</p>
          </div>

          {/* Details */}
          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2 flex items-center gap-1.5">{ui.deeper}{loading && lang !== 'en' && <Loader2 className="w-3 h-3 animate-spin" />}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{event.details}</p>
          </div>

          {/* Facts */}
          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">{ui.keyFacts}</h3>
            <div className="space-y-2">
              {event.facts.map((fact, i) => (
                <div key={i} className="flex gap-2 text-xs text-slate-400 py-1 border-b border-white/5 last:border-0">
                  <span style={{ color: event.color }}>•</span>
                  <span>{fact}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
