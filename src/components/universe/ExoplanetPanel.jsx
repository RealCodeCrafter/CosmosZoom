import { uzObject } from '../../data/localUz';
import React, { useState } from 'react';
import { X, Droplets, Thermometer, Clock, Star, Zap, ChevronRight } from 'lucide-react';
import { EXOPLANETS } from '../../data/exoplanets';

const ESI_COLOR = (esi) => {
  if (esi >= 0.8) return '#22C55E';
  if (esi >= 0.6) return '#F59E0B';
  if (esi >= 0.4) return '#F97316';
  return '#EF4444';
};

const ESI_LABEL = (esi) => {
  if (esi >= 0.8) return 'High Similarity';
  if (esi >= 0.6) return 'Moderate';
  if (esi >= 0.4) return 'Low';
  return 'Very Low';
};

const SYSTEM_GROUPS = [
  { id: 'trappist', label: 'TRAPPIST-1', filter: p => p.parentStarName === 'TRAPPIST-1', color: '#3B82F6', icon: '🔵' },
  { id: 'proxima', label: 'Proxima Centauri', filter: p => p.parentStar === 'proxima-centauri', color: '#EF4444', icon: '🔴' },
  { id: 'kepler', label: 'Kepler Systems', filter: p => p.parentStarName?.startsWith('Kepler'), color: '#F59E0B', icon: '🟡' },
  { id: 'habitable', label: 'Most Habitable', filter: p => p.esi >= 0.75, color: '#22C55E', icon: '🟢' },
  { id: 'all', label: 'All Exoplanets', filter: () => true, color: '#A78BFA', icon: '🪐' },
];

export default function ExoplanetPanel({ onClose, lang }) {
  const [selectedGroup, setSelectedGroup] = useState('habitable');
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [searchQ, setSearchQ] = useState('');

  const group = SYSTEM_GROUPS.find(g => g.id === selectedGroup);
  const filtered = EXOPLANETS.filter(p => {
    const matchGroup = group.filter(p);
    const matchSearch = !searchQ || p.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      p.parentStarName?.toLowerCase().includes(searchQ.toLowerCase());
    return matchGroup && matchSearch;
  }).sort((a, b) => b.esi - a.esi);

  if (selectedPlanet) {
    return <ExoplanetDetail lang={lang} planet={selectedPlanet} onBack={() => setSelectedPlanet(null)} onClose={onClose} />;
  }

  return (
    <div className="fixed inset-y-0 right-0 z-30 w-full max-w-md slide-in-right flex flex-col">
      <div className="glass-panel h-full flex flex-col border-l border-blue-500/20">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 flex-shrink-0">
          <div>
            <h2 className="font-heading font-bold text-lg text-white tracking-wider">🪐 EXOPLANET DATABASE</h2>
            <p className="text-xs text-slate-400 mt-0.5">{EXOPLANETS.length} discovered worlds</p>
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
            placeholder="Search exoplanets or star systems..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/40"
          />
        </div>

        {/* Group Filters */}
        <div className="p-3 flex gap-2 flex-wrap flex-shrink-0 border-b border-white/5">
          {SYSTEM_GROUPS.map(g => (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g.id)}
              className={`px-2 py-1 rounded-lg text-xs font-heading font-bold tracking-wide transition-all ${
                selectedGroup === g.id
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white bg-white/5'
              }`}
              style={selectedGroup === g.id ? { background: `${g.color}30`, border: `1px solid ${g.color}60`, color: g.color } : {}}
            >
              {g.icon} {g.label}
            </button>
          ))}
        </div>

        {/* Habitable Zone Info Banner */}
        {selectedGroup === 'habitable' && (
          <div className="mx-3 mt-3 p-3 rounded-xl flex-shrink-0" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
            <p className="text-green-400 text-xs font-medium">🌱 Life Potential Explorer</p>
            <p className="text-slate-400 text-xs mt-1">Planets with Earth Similarity Index ≥ 0.75 in or near their star's habitable zone. ESI measures radius, density, escape velocity, and surface temperature similarity to Earth.</p>
          </div>
        )}

        {/* Planet List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-sm">No planets match your search</div>
          )}
          {filtered.map(planet => (
            <button
              key={planet.id}
              onClick={() => setSelectedPlanet(planet)}
              className="w-full text-left p-3 rounded-xl border border-white/5 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: planet.color, boxShadow: `0 0 8px ${planet.glowColor}` }} />
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium font-heading truncate">{planet.name}</p>
                    <p className="text-slate-500 text-xs">{planet.parentStarName} · {planet.distanceFromEarth}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {planet.inHabitableZone && (
                    <span className="text-green-400" title="In habitable zone">💧</span>
                  )}
                  <div className="text-right">
                    <p className="text-xs font-bold" style={{ color: ESI_COLOR(planet.esi) }}>{(planet.esi * 100).toFixed(0)}%</p>
                    <p className="text-slate-600 text-xs">ESI</p>
                  </div>
                  <ChevronRight className="w-3 h-3 text-slate-600" />
                </div>
              </div>

              {/* ESI bar */}
              <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${planet.esi * 100}%`, background: ESI_COLOR(planet.esi) }}
                />
              </div>

              <div className="mt-1.5 flex gap-3 text-xs text-slate-500">
                {planet.orbitalPeriod && <span>⏱ {planet.orbitalPeriod}</span>}
                {planet.discoveryYear && <span>📅 {planet.discoveryYear}</span>}
                {planet.discoveryMethod && <span>🔬 {planet.discoveryMethod}</span>}
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/5 flex-shrink-0">
          <p className="text-slate-600 text-xs text-center">Sources: NASA Exoplanet Archive · ESA · Published Papers</p>
        </div>
      </div>
    </div>
  );
}

function ExoplanetDetail({ planet, onBack, onClose, lang }) {
  const local = lang === 'uz' ? uzObject(planet) : planet;
  const summary = lang === 'uz' && planet.parentStarName ? planet.name + ' — ' + planet.parentStarName + ' yulduzi atrofida aylanuvchi ekzosayyora.' : '';

  return (
    <div className="fixed inset-y-0 right-0 z-30 w-full max-w-md slide-in-right flex flex-col">
      <div className="glass-panel h-full flex flex-col border-l border-blue-500/20">
        <div className="flex items-center gap-2 p-4 border-b border-white/5 flex-shrink-0">
          <button onClick={onBack} aria-label="Orqaga / Back" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 text-slate-400">←</button>
          <div className="flex-1">
            <h2 className="font-heading font-bold text-white">{planet.name}</h2>
            <p className="text-xs text-slate-500">{planet.subtype}</p>
          </div>
          <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* ESI Gauge */}
          <div className="p-4 rounded-xl" style={{ background: `${ESI_COLOR(planet.esi)}12`, border: `1px solid ${ESI_COLOR(planet.esi)}30` }}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium" style={{ color: ESI_COLOR(planet.esi) }}>Earth Similarity Index (ESI)</p>
              <p className="font-heading font-bold text-xl" style={{ color: ESI_COLOR(planet.esi) }}>{(planet.esi * 100).toFixed(0)}%</p>
            </div>
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${planet.esi * 100}%`, background: `linear-gradient(90deg, ${ESI_COLOR(planet.esi)}, ${ESI_COLOR(planet.esi)}aa)` }} />
            </div>
            <p className="text-xs text-slate-400 mt-1">{ESI_LABEL(planet.esi)} Earth similarity · {planet.inHabitableZone ? '✅ In habitable zone' : '❌ Outside habitable zone'}</p>
          </div>

          {/* Habitability */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-xl bg-white/3 border border-white/5">
              <Droplets className="w-4 h-4 text-blue-400 mb-1" />
              <p className="text-xs text-slate-500">Liquid Water</p>
              <p className={`text-sm font-medium ${planet.liquidWaterPossible ? 'text-green-400' : 'text-red-400'}`}>
                {planet.liquidWaterPossible ? 'Possible' : 'Unlikely'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/3 border border-white/5">
              <Thermometer className="w-4 h-4 text-orange-400 mb-1" />
              <p className="text-xs text-slate-500">Surface Temp</p>
              <p className="text-sm font-medium text-white">{planet.surfaceTemp || 'Unknown'}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/3 border border-white/5">
              <Clock className="w-4 h-4 text-purple-400 mb-1" />
              <p className="text-xs text-slate-500">Orbital Period</p>
              <p className="text-sm font-medium text-white">{planet.orbitalPeriod}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/3 border border-white/5">
              <Star className="w-4 h-4 text-yellow-400 mb-1" />
              <p className="text-xs text-slate-500">Parent Star</p>
              <p className="text-sm font-medium text-white truncate">{planet.parentStarName}</p>
            </div>
          </div>

          {/* Physical Data */}
          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">PHYSICAL DATA</h3>
            <div className="space-y-1.5">
              {[
                ['Size', `${planet.radius_earth} Earth radii`],
                ['Mass', `${planet.mass_earth} Earth masses`],
                ['Distance', planet.distanceFromEarth],
                ['Discovery', `${planet.discoveryYear} via ${planet.discoveryMethod}`],
                ['Atmosphere', planet.atmosphere],
              ].map(([label, value]) => value && (
                <div key={label} className="flex justify-between text-sm py-1 border-b border-white/5">
                  <span className="text-slate-500">{label}</span>
                  <span className="text-white text-right max-w-[60%] text-xs">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">ABOUT</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{summary && <span className="block mb-1">{summary}</span>}{lang === 'uz' ? local.descriptionUz : planet.description}</p>
          </div>

          {/* Facts */}
          <div>
            <h3 className="text-xs text-slate-500 font-heading tracking-wider mb-2">KEY FACTS</h3>
            <div className="space-y-1.5">
              {(lang === 'uz' ? local.factsUz : planet.facts || []).map((fact, i) => (
                <div key={i} className="flex gap-2 text-xs text-slate-400">
                  <Zap className="w-3 h-3 text-blue-400 flex-shrink-0 mt-0.5" />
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
