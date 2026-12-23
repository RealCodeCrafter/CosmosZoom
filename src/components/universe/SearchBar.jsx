import React, { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { searchObjects } from '../../data/cosmicObjects';
import { searchExoplanets } from '../../data/exoplanets';
import { searchStars } from '../../data/starSystems';
import { searchSolarSystem } from '../../data/solarSystem';
import { searchMilkyWay } from '../../data/milkyWay';
import { searchExtremePhenomena } from '../../data/extremePhenomena';
import { findCatalogObject } from '../../data/findCatalogObject';
import { findAliasIds } from '../../data/searchAliases';

// Normalize a search query for fuzzy matching (e.g. "trappist1e" → "trappist-1e")
function normalizeQuery(q) {
  return q.toLowerCase().trim();
}

const TYPE_COLORS = {
  'Planet': 'text-blue-400',
  'Natural Satellite': 'text-gray-400',
  'G-type Main Sequence Star': 'text-yellow-400',
  'K-type Main Sequence Star': 'text-orange-400',
  'Red Dwarf Star': 'text-red-400',
  'Blue Supergiant Star': 'text-blue-300',
  'Red Supergiant Star': 'text-red-300',
  'Binary Star System': 'text-yellow-300',
  'Dwarf Planet': 'text-amber-400',
  'Emission Nebula': 'text-pink-400',
  'Supernova Remnant': 'text-blue-400',
  'Planetary Nebula': 'text-cyan-400',
  'Spiral Galaxy': 'text-purple-400',
  'Elliptical Galaxy': 'text-yellow-400',
  'Globular Star Cluster': 'text-yellow-300',
  'Open Star Cluster': 'text-blue-200',
  'Supermassive Black Hole': 'text-violet-400',
  'Galaxy Cluster': 'text-red-300',
  'Supercluster': 'text-orange-400',
  'Gas Giant': 'text-amber-400',
  'Ice Giant': 'text-cyan-400',
  'Terrestrial Planet': 'text-blue-400',
  'Exoplanet': 'text-green-400',
  'Dwarf Planet': 'text-amber-400',
  'Asteroid': 'text-stone-400',
  'Comet': 'text-cyan-400',
  'Centaur': 'text-orange-400',
  'Trans-Neptunian Object': 'text-indigo-400',
  'Region': 'text-purple-400',
  'Star': 'text-yellow-400',
  'Pulsar': 'text-cyan-300',
  'Magnetar': 'text-red-300',
  'Neutron Star': 'text-cyan-200',
  'Variable Star': 'text-yellow-200',
  'Ultra-hot Jupiter': 'text-red-400',
  'Candidate Giant Planet / Substellar Companion': 'text-amber-400',
};

const CATEGORY_ICONS = {
  cosmic: '🌌',
  star: '⭐',
  exoplanet: '🪐',
  solar: '☀️',
  pulsar: '📡',
  magnetar: '🧲',
  neutron_star: '🔵',
  snr: '💥',
  nebula: '☁️',
  cluster: '✨',
  blackhole: '🕳️',
  region: '🗺️',
};

export default function SearchBar({ onSelectObject, lang }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [total, setTotal] = useState(0);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (query.length < 2) { setResults([]); setTotal(0); setIsOpen(false); return; }

    const q = normalizeQuery(query);
    const all = runSearch(q);
    // Alternative names (Uzbek etc.) → catalog ids, placed first
    const aliasHits = findAliasIds(q)
      .map(id => findCatalogObject(id))
      .filter(Boolean);
    const aliasIds = new Set(aliasHits.map(o => o.id));
    const merged = [...aliasHits, ...all.filter(o => !aliasIds.has(o.id))];
    setTotal(merged.length);
    setResults(merged.slice(0, 30));
    setActive(0);
    setIsOpen(true);
  }, [query]);

  useEffect(() => {
    if (isOpen) document.getElementById('cz-option-' + active)?.scrollIntoView({ block: 'nearest' });
  }, [active, isOpen]);

  function runSearch(q) {
    // Search all databases
    const cosmicResults = searchObjects(q).map(o => ({ ...o, _source: 'cosmic' }));
    const starResults = searchStars(q).map(s => ({ ...s, _source: 'star' }));
    const exoResults = searchExoplanets(q).map(p => ({
      ...p,
      type: p.subtype || p.type || 'Exoplanet',
      distanceFromEarth: p.distanceFromEarth,
      isExoplanet: true,
      _source: 'exoplanet',
    }));

    const ssResults = searchSolarSystem(q).map(o => ({ ...o, _source: 'solar' }));

    // Search expanded Milky Way database (stars, clusters, nebulae, pulsars, BHs, SNRs, regions)
    const mwResults = searchMilkyWay(q).map(o => ({ ...o, _source: o._source || 'milkyway' }));

    // Search extreme phenomena (J1407b, Boyajian's Star, WASP-12b)
    const extremeResults = searchExtremePhenomena(q).map(o => ({ ...o, _source: 'extreme' }));

    // Merge, deduplicate by id, prioritize exact name matches first
    const allRaw = [...cosmicResults, ...starResults, ...exoResults, ...ssResults, ...mwResults, ...extremeResults];
    const seen = new Set();
    const all = allRaw.filter(o => { if (seen.has(o.id)) return false; seen.add(o.id); return true; });

    // Sort: exact matches first, then startsWith, then includes
    const lower = q.replace(/[-\s]/g, '');
    all.sort((a, b) => {
      const an = a.name.toLowerCase().replace(/[-\s]/g, '');
      const bn = b.name.toLowerCase().replace(/[-\s]/g, '');
      const aExact = an === lower ? 0 : an.startsWith(lower) ? 1 : 2;
      const bExact = bn === lower ? 0 : bn.startsWith(lower) ? 1 : 2;
      return aExact - bExact;
    });
    return all;
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') { setIsOpen(false); return; }
    if (!results.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setIsOpen(true); setActive(a => Math.min(results.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(0, a - 1)); }
    else if (e.key === 'Enter' && isOpen) { e.preventDefault(); handleSelect(results[active]); }
  };

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (obj) => {
    setQuery('');
    setIsOpen(false);
    onSelectObject(obj);
    inputRef.current?.blur();
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md mx-auto">
      <div className="glass-panel rounded-full px-4 py-3 flex items-center gap-3 glow-blue transition-all duration-300 focus-within:border-blue-500/40">
        <Search className="w-4 h-4 text-blue-400 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={lang === "uz" ? "Yulduz, sayyora yoki galaktika izlang…" : "Search stars, planets and galaxies…"}
          className="bg-transparent text-white text-sm placeholder-slate-500 outline-none flex-1 font-body"
          onFocus={() => results.length > 0 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          aria-label={lang === "uz" ? "Obyekt qidirish" : "Search objects"}
          aria-controls="cosmos-results"
          aria-autocomplete="list"
          aria-activedescendant={isOpen && results[active] ? "cz-option-" + active : undefined}
          role="combobox"
          aria-expanded={isOpen}
        />
        {query && (
          <button aria-label={lang === "uz" ? "Qidiruvni tozalash" : "Clear search"} onClick={() => { setQuery(''); setIsOpen(false); }}>
            <X className="w-4 h-4 text-slate-500 hover:text-white transition-colors" />
          </button>
        )}
      </div>

      {isOpen && (
        <div id="cosmos-results" role="listbox" className="absolute top-full mt-2 left-0 right-0 glass-panel rounded-2xl overflow-hidden z-50 fade-in border border-blue-500/20 max-h-96 overflow-y-auto">
          {results.length === 0 && (
            <div className="px-4 py-4 text-sm text-slate-400 text-center">
              {lang === "uz" ? "“" + query + "” bo‘yicha natija topilmadi." : "No results for “" + query + "”."}
            </div>
          )}
          {results.map((obj, idx) => {
            const typeColor = TYPE_COLORS[obj.type] || (obj._source === 'exoplanet' ? 'text-green-400' : obj._source === 'star' ? 'text-yellow-300' : 'text-slate-400');
            const categoryIcon = CATEGORY_ICONS[obj._source] || '🌌';
            const subtitle = obj._source === 'exoplanet' 
              ? `${obj.parentStarName ? `Orbits ${obj.parentStarName} · ` : ''}${obj.distanceFromEarth}`
              : obj.distanceFromEarth;

            return (
              <button
                key={obj.id} id={"cz-option-" + idx} role="option" aria-selected={idx === active} tabIndex={-1}
                onClick={() => handleSelect(obj)}
                onMouseEnter={() => setActive(idx)}
                className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-blue-500/10 transition-colors border-b border-white/5 last:border-0 text-left ${idx === active ? 'bg-blue-500/10' : ''}`}
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: obj.color || '#888', boxShadow: `0 0 8px ${obj.glowColor || obj.color || '#888'}` }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate font-heading">{obj.name}</p>
                  <p className={`text-xs truncate ${typeColor}`}>
                    <span className="mr-1">{categoryIcon}</span>
                    {obj.type}
                    {obj._source === 'exoplanet' && obj.esi ? ` · ESI ${obj.esi}` : ''}
                    {obj._source === 'exoplanet' && obj.inHabitableZone ? ' · 🟢 Habitable Zone' : ''}
                  </p>
                </div>
                <p className="text-slate-500 text-xs flex-shrink-0 text-right max-w-24 truncate">{subtitle}</p>
              </button>
            );
          })}
          {results.length > 0 && (
            <div className="px-4 py-2 text-xs text-slate-600 text-center border-t border-white/5">
              {results.length < total ? `${results.length} / ${total}` : total} {lang === "uz" ? "natija" : "results"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
