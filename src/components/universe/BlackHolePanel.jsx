import React, { useMemo, useState } from 'react';
import { X, Zap, Loader2 } from 'lucide-react';
import { BLACK_HOLES, BLACK_HOLE_TYPES } from '../../data/blackHoles';
import { bhUI, bhCatalogUz, bhTypesUz } from '../../data/catalogueUz';
import { useAutoTranslate } from '../../lib/autoTranslate';

// English source for every fixed label in this panel.
const UI_EN = {
  title: 'BLACK HOLE ENCYCLOPEDIA',
  subtitle: 'From stellar to ultramassive',
  catalog: 'Catalog',
  types: 'Types',
  whatIsTitle: 'What is a Black Hole?',
  whatIsText: 'A region of spacetime where gravity is so extreme that nothing — not even light — can escape. Defined by its event horizon: the point of no return. Time slows near black holes (gravitational time dilation).',
  accretionDisk: 'Accretion Disk',
  relJets: 'Rel. Jets',
  formation: 'Formation',
  physicsTitle: 'Key Black Hole Physics',
  physics: [
    { term: 'Event Horizon', def: 'The boundary where escape velocity equals the speed of light. Once crossed, nothing returns.' },
    { term: 'Singularity', def: 'The point of infinite density at the center. Our physics breaks down here.' },
    { term: 'Hawking Radiation', def: 'Stephen Hawking showed black holes slowly evaporate by emitting quantum radiation — they are not truly eternal.' },
    { term: 'Spaghettification', def: 'Near small black holes, tidal forces stretch infalling objects into long thin strands — like spaghetti.' },
    { term: 'Gravitational Lensing', def: 'Black holes bend light from objects behind them, acting as cosmic magnifying glasses.' },
    { term: 'Time Dilation', def: 'Time slows near extreme gravity. At the event horizon, time appears to stop for outside observers.' },
  ],
  mass: 'Mass',
  solarMasses: 'solar masses',
  eventHorizon: 'Event Horizon',
  distance: 'Distance',
  discovery: 'Discovery',
  activityStatus: 'Activity Status',
  jetLength: 'Jet length',
  about: 'ABOUT',
  formationUpper: 'FORMATION',
  keyFacts: 'KEY FACTS',
  translating: 'Translating…',
};

// Only defined, non-empty text fields are sent for translation.
const pickText = (obj, keys) => {
  const out = {};
  keys.forEach(k => {
    const v = obj[k];
    if (typeof v === 'string' && v.trim()) out[k] = v;
    else if (Array.isArray(v) && v.length && v.every(x => typeof x === 'string')) out[k] = v;
  });
  return out;
};

const CATALOG_EN = BLACK_HOLES.map(bh => pickText(bh, ['type', 'activity', 'description', 'formation', 'facts', 'distanceFromEarth', 'eventHorizonDiameter', 'jetLength']));
const TYPES_EN = BLACK_HOLE_TYPES.map(t => pickText(t, ['type', 'description', 'formation', 'massRange']));

const CATALOG_UZ = bhCatalogUz(BLACK_HOLES);
const TYPES_UZ = bhTypesUz(BLACK_HOLE_TYPES);

const merge = (orig, tr) => orig.map((o, i) => {
  const t = Array.isArray(tr) ? tr[i] : null;
  if (!t || typeof t !== 'object') return o;
  const out = { ...o };
  Object.keys(t).forEach(k => {
    if (typeof t[k] === 'string' && t[k].trim()) out[k] = t[k];
    if (Array.isArray(t[k]) && Array.isArray(o[k]) && t[k].length > 0) out[k] = t[k];
  });
  return out;
});

export default function BlackHolePanel({ onClose, lang = 'en' }) {
  const [tab, setTab] = useState('catalog');
  const [selectedIdx, setSelectedIdx] = useState(null);

  const { data: uiData, loading: uiLoading, failed: uiFailed } = useAutoTranslate('bh_ui_v1', UI_EN, lang, bhUI);
  const { data: catalogTr, loading: catLoading, failed: catFailed } = useAutoTranslate('bh_catalog_v1', CATALOG_EN, lang, CATALOG_UZ);
  const { data: typesTr } = useAutoTranslate('bh_types_v1', TYPES_EN, lang, TYPES_UZ);

  const ui = { ...UI_EN, ...(uiData || {}) };
  const physics = Array.isArray(ui.physics) && ui.physics.length === UI_EN.physics.length ? ui.physics : UI_EN.physics;
  const blackHoles = useMemo(() => merge(BLACK_HOLES, catalogTr), [catalogTr]);
  const bhTypes = useMemo(() => merge(BLACK_HOLE_TYPES, typesTr), [typesTr]);
  const loading = lang !== 'en' && (uiLoading || catLoading);

  if (selectedIdx !== null && blackHoles[selectedIdx]) {
    return <BlackHoleDetail bh={blackHoles[selectedIdx]} ui={ui} onBack={() => setSelectedIdx(null)} onClose={onClose} />;
  }

  return (
    <div className="fixed inset-y-0 right-0 z-30 w-full max-w-md slide-in-right flex flex-col">
      <div className="glass-panel h-full flex flex-col border-l border-violet-500/20">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 flex-shrink-0">
          <div>
            <h2 className="font-heading font-bold text-lg text-white tracking-wider">🕳️ {ui.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              {ui.subtitle}
              {(uiFailed || catFailed) && <span role="status">Translation unavailable · English</span>}
              {loading && <><Loader2 className="w-3 h-3 animate-spin" /> {ui.translating}</>}
            </p>
          </div>
          <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex p-3 gap-2 border-b border-white/5 flex-shrink-0">
          {[['catalog', `📋 ${ui.catalog}`], ['types', `📖 ${ui.types}`]].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 py-2 rounded-xl text-xs font-heading font-bold tracking-wide transition-all ${
                tab === id ? 'bg-violet-500/20 text-violet-400 border border-violet-500/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'catalog' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* Physics Banner */}
            <div className="p-3 rounded-xl" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <p className="text-violet-400 text-xs font-medium mb-1">{ui.whatIsTitle}</p>
              <p className="text-slate-400 text-xs leading-relaxed">{ui.whatIsText}</p>
            </div>

            {blackHoles.map((bh, idx) => (
              <button
                key={bh.id}
                onClick={() => setSelectedIdx(idx)}
                className="w-full text-left p-3 rounded-xl border border-white/5 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.3), black)', border: `1px solid ${bh.glowColor}40`, boxShadow: `0 0 12px ${bh.glowColor}60` }}>
                    <span className="text-lg">🕳️</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium font-heading">{bh.name}</p>
                    <p className="text-violet-400 text-xs">{bh.type}</p>
                    <div className="flex flex-wrap gap-x-3 mt-1 text-xs text-slate-500">
                      <span>⚖️ {bh.mass_solar} M☉</span>
                      <span>📍 {bh.distanceFromEarth}</span>
                    </div>
                    <div className="flex gap-2 mt-1">
                      {bh.accretionDisk && <span className="text-xs bg-orange-500/10 text-orange-400 px-1.5 py-0.5 rounded">{ui.accretionDisk}</span>}
                      {bh.relativistic_jets && <span className="text-xs bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded">{ui.relJets}</span>}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {tab === 'types' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {bhTypes.map((bht, i) => (
              <div key={BLACK_HOLE_TYPES[i].type} className="p-3 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{bht.icon}</span>
                  <div>
                    <p className="text-white text-sm font-medium">{bht.type}</p>
                    <p className="text-xs" style={{ color: bht.color }}>{bht.massRange}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-2">{bht.description}</p>
                <div className="mt-2">
                  <p className="text-xs text-slate-600 mb-1">{ui.formation}:</p>
                  <p className="text-xs text-slate-400">{bht.formation}</p>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(bht.examples || []).map(ex => (
                    <span key={ex} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-500">{ex}</span>
                  ))}
                </div>
              </div>
            ))}

            {/* Interactive Physics Section */}
            <div className="p-3 rounded-xl" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <p className="text-violet-400 text-xs font-medium mb-2">⚡ {ui.physicsTitle}</p>
              <div className="space-y-2">
                {physics.map(({ term, def }) => (
                  <div key={term} className="border-b border-white/5 pb-2 last:border-0">
                    <p className="text-white text-xs font-medium">{term}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{def}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BlackHoleDetail({ bh, ui, onBack, onClose }) {
  return (
    <div className="fixed inset-y-0 right-0 z-30 w-full max-w-md slide-in-right flex flex-col">
      <div className="glass-panel h-full flex flex-col border-l border-violet-500/20">
        <div className="flex items-center gap-2 p-4 border-b border-white/5 flex-shrink-0">
          <button onClick={onBack} aria-label="Orqaga / Back" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-slate-400">←</button>
          <div className="flex-1">
            <h2 className="font-heading font-bold text-white">{bh.name}</h2>
            <p className="text-xs text-violet-400">{bh.type}</p>
          </div>
          <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Visual Representation */}
          <div className="flex justify-center py-4">
            <div className="relative">
              {bh.accretionDisk && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="rounded-full" style={{ width: '110px', height: '110px', background: 'radial-gradient(ellipse, rgba(251,146,60,0.6) 0%, rgba(239,68,68,0.3) 40%, transparent 70%)', filter: 'blur(4px)' }} />
                </div>
              )}
              <div className="w-20 h-20 rounded-full flex items-center justify-center relative z-10" style={{ background: 'black', border: `2px solid ${bh.glowColor}`, boxShadow: `0 0 30px ${bh.glowColor}60, 0 0 60px ${bh.glowColor}30` }}>
                <span className="text-2xl">🕳️</span>
              </div>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 gap-2">
            {[
              [ui.mass, `${bh.mass_solar} ${ui.solarMasses}`],
              [ui.eventHorizon, bh.eventHorizonDiameter],
              [ui.distance, bh.distanceFromEarth],
              [ui.discovery, bh.discoveryYear],
            ].map(([label, value]) => (
              <div key={label} className="p-3 rounded-xl bg-white/3 border border-white/5">
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className="text-sm font-medium text-white leading-tight">{value}</p>
              </div>
            ))}
          </div>

          {/* Activity */}
          <div className="p-3 rounded-xl bg-white/3 border border-white/5">
            <p className="text-xs text-slate-500 mb-1">{ui.activityStatus}</p>
            <p className="text-sm text-white">{bh.activity}</p>
            {bh.jetLength && <p className="text-xs text-blue-400 mt-1">{ui.jetLength}: {bh.jetLength}</p>}
          </div>

          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">{ui.about}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{bh.description}</p>
          </div>

          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">{ui.formationUpper}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{bh.formation}</p>
          </div>

          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">{ui.keyFacts}</h3>
            <div className="space-y-1.5">
              {(bh.facts || []).map((fact, i) => (
                <div key={i} className="flex gap-2 text-xs text-slate-400">
                  <Zap className="w-3 h-3 text-violet-400 flex-shrink-0 mt-0.5" />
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

