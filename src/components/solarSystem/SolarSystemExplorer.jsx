// SolarSystemExplorer — Full-screen interactive Solar System panel
// Uses the lightweight 2D Canvas renderer (no WebGL required)
// Includes: time controls, search, object details, zoom controls

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X, Search, Sun as SunIcon, Orbit, Route, Sparkles, Radio } from 'lucide-react';
import SolarSystemCanvas from './SolarSystemCanvas';
import ObjectDetailPanel from './ObjectDetailPanel';
import AstronomicalEventsPanel from './AstronomicalEventsPanel';
import SimulationControls from '../universe/SimulationControls';
import { searchSolarSystem, getSolarSystemObjectById, SUN, PLANETS } from '../../data/solarSystem';

export default function SolarSystemExplorer({ onClose, initialObjectId, onSelectionChange, lang = 'en' }) {
  const canvasRef = useRef(null);
  const [selectedObject, setSelectedObject] = useState(null);
  const [labels, setLabels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showTrails, setShowTrails] = useState(true);
  const [showBeltGlow, setShowBeltGlow] = useState(false);
  const [showEvents, setShowEvents] = useState(false);
  const [activeEvent, setActiveEvent] = useState(null);

  const handleObjectSelect = useCallback((obj) => {
    setSelectedObject(obj);
    onSelectionChange?.(obj?.id);
  }, [onSelectionChange]);

  const handleLabelsUpdate = useCallback((newLabels) => {
    setLabels(newLabels);
  }, []);

  const handleNavigate = useCallback((obj) => {
    setSelectedObject(obj);
    canvasRef.current?.setSelected(obj.id);
    onSelectionChange?.(obj.id);
  }, [onSelectionChange]);

  const handleTriggerEvent = useCallback((eventType, subtype) => {
    if (eventType === null) {
      setActiveEvent(null);
      canvasRef.current?.setActiveEvent(null);
    } else {
      const event = { type: eventType, subtype };
      setActiveEvent(event);
      canvasRef.current?.setActiveEvent(event);
    }
  }, []);

  // Search
  useEffect(() => {
    if (searchQuery.length < 1) {
      setSearchResults([]);
      return;
    }
    const results = searchSolarSystem(searchQuery).slice(0, 10);
    setSearchResults(results);
  }, [searchQuery]);

  // Earth → Sky → Space transition: navigate to the initial object when
  // the explorer is opened from the Observatory with a specific object.
  useEffect(() => {
    if (initialObjectId) {
      const obj = getSolarSystemObjectById(initialObjectId);
      if (obj) {
        setSelectedObject(obj);
        canvasRef.current?.setSelected(obj.id);
      }
    }
  }, [initialObjectId]);

  const handleSearchSelect = (obj) => {
    handleNavigate(obj);
    setSearchQuery('');
    setShowSearch(false);
  };

  return (
    <div className="fixed inset-0 z-30 bg-black overflow-hidden">
      {/* 2D Canvas — lightweight, no WebGL */}
      <SolarSystemCanvas
        ref={canvasRef}
        onObjectSelect={handleObjectSelect}
        onLabelsUpdate={handleLabelsUpdate}
        selectedId={selectedObject?.id}
        showOrbits={showOrbits}
        showTrails={showTrails}
        showBeltGlow={showBeltGlow}
      />

      {/* Object labels overlay */}
      <div className="absolute inset-0 pointer-events-none z-10">
        {labels.map(label => {
          const isSelected = selectedObject?.id === label.id;
          const typeColor = {
            'Dwarf Planet': '#C4A882',
            'Asteroid': '#D0A070',
            'Trans-Neptunian Object': '#A080C0',
            'Natural Satellite': '#9090A0',
            'Planet': '#60A5FA',
          }[label.type] || 'rgba(255,255,255,0.5)';
          return (
            <button
              key={label.id}
              onClick={() => {
                const obj = getSolarSystemObjectById(label.id);
                if (obj) handleNavigate(obj);
              }}
              className="absolute text-xs font-heading font-bold tracking-wider transition-opacity pointer-events-auto cursor-pointer hover:scale-110"
              style={{
                left: `${label.x}px`,
                top: `${label.y}px`,
                transform: 'translate(-50%, -100%)',
                color: isSelected ? '#60A5FA' : typeColor,
                textShadow: '0 0 4px rgba(0,0,0,0.8)',
              }}
            >
              {label.name}
            </button>
          );
        })}
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-20 p-3 sm:p-4 flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
        <button
          onClick={onClose}
          aria-label="Yopish / Close"
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        {/* Search */}
        <div className="flex-1 min-w-[10rem] max-w-md relative">
          <div className="glass-panel rounded-full px-4 py-2.5 flex items-center gap-2">
            <Search className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowSearch(true); }}
              onFocus={() => setShowSearch(true)}
              placeholder="Search planets, moons, asteroids..."
              className="bg-transparent text-white text-sm placeholder-slate-500 outline-none flex-1 font-body"
            />
            {searchQuery && (
              <button aria-label="Qidiruvni tozalash / Clear search" onClick={() => { setSearchQuery(''); setSearchResults([]); }}>
                <X className="w-4 h-4 text-slate-500 hover:text-white" />
              </button>
            )}
          </div>

          {/* Search results dropdown */}
          {showSearch && searchResults.length > 0 && (
            <div className="absolute top-full mt-2 left-0 right-0 glass-panel rounded-2xl overflow-hidden max-h-80 overflow-y-auto z-50 fade-in">
              {searchResults.map(obj => (
                <button
                  key={obj.id}
                  onClick={() => handleSearchSelect(obj)}
                  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-blue-500/10 transition-colors border-b border-white/5 last:border-0 text-left"
                >
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: obj.color || '#888' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate font-heading">{obj.name}</p>
                    <p className="text-xs text-slate-400 truncate">{obj.objectType}</p>
                  </div>
                  {obj.parentBody && (
                    <span className="text-xs text-slate-500 flex-shrink-0">{obj.parentBody}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sun info button */}
        <button
          onClick={() => handleNavigate(SUN)}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
          title="Sun"
        >
          <SunIcon className="w-5 h-5 text-amber-400" />
        </button>

        {/* Show orbits toggle */}
        <button
          onClick={() => setShowOrbits(s => !s)}
          className={`glass-panel h-10 px-3 rounded-full flex items-center gap-2 flex-shrink-0 transition-all ${
            showOrbits ? 'bg-blue-500/20 border-blue-500/40' : 'hover:bg-white/10'
          }`}
          title="Toggle orbital paths"
        >
          <Orbit className={`w-4 h-4 ${showOrbits ? 'text-blue-400' : 'text-slate-500'}`} />
          <span className={`hidden sm:inline text-xs font-heading font-bold tracking-wider ${showOrbits ? 'text-blue-300' : 'text-slate-500'}`}>
            ORBITS
          </span>
        </button>

        {/* Show trails toggle */}
        <button
          onClick={() => setShowTrails(s => !s)}
          className={`glass-panel h-10 px-3 rounded-full flex items-center gap-2 flex-shrink-0 transition-all ${
            showTrails ? 'bg-cyan-500/20 border-cyan-500/40' : 'hover:bg-white/10'
          }`}
          title="Toggle orbit trails"
        >
          <Route className={`w-4 h-4 ${showTrails ? 'text-cyan-400' : 'text-slate-500'}`} />
          <span className={`hidden sm:inline text-xs font-heading font-bold tracking-wider ${showTrails ? 'text-cyan-300' : 'text-slate-500'}`}>
            TRAILS
          </span>
        </button>

        {/* Belt glow toggle */}
        <button
          onClick={() => setShowBeltGlow(s => !s)}
          className={`glass-panel h-10 px-3 rounded-full flex items-center gap-2 flex-shrink-0 transition-all ${
            showBeltGlow ? 'bg-amber-500/20 border-amber-500/40' : 'hover:bg-white/10'
          }`}
          title="Highlight asteroid & Kuiper belts"
        >
          <Sparkles className={`w-4 h-4 ${showBeltGlow ? 'text-amber-400' : 'text-slate-500'}`} />
          <span className={`hidden sm:inline text-xs font-heading font-bold tracking-wider ${showBeltGlow ? 'text-amber-300' : 'text-slate-500'}`}>
            BELTS
          </span>
        </button>

        {/* Astronomical events toggle */}
        <button
          onClick={() => setShowEvents(s => !s)}
          className={`glass-panel h-10 px-3 rounded-full flex items-center gap-2 flex-shrink-0 transition-all ${
            showEvents ? 'bg-cyan-500/20 border-cyan-500/40' : 'hover:bg-white/10'
          }`}
          title="Astronomical Events"
        >
          <Radio className={`w-4 h-4 ${showEvents ? 'text-cyan-400' : 'text-slate-500'}`} />
          <span className={`hidden sm:inline text-xs font-heading font-bold tracking-wider ${showEvents ? 'text-cyan-300' : 'text-slate-500'}`}>
            EVENTS
          </span>
        </button>
      </div>

      {/* Bottom controls — shared simulation clock */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-4 flex items-center justify-center gap-3">
        <SimulationControls />
      </div>

      {/* Quick planet access bar (bottom left) */}
      <div className="absolute bottom-20 left-2 right-2 sm:right-auto sm:left-4 z-20">
        <div className="glass-panel rounded-2xl p-2 flex flex-row sm:flex-col gap-1 overflow-x-auto">
          {PLANETS.map(planet => (
            <button
              key={planet.id}
              onClick={() => handleNavigate(planet)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors flex-shrink-0"
            >
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: planet.color, boxShadow: `0 0 6px ${planet.glowColor || planet.color}` }}
              />
              <span className="text-xs text-slate-300 font-body">{planet.name}</span>
              {planet.moonCount > 0 && (
                <span className="text-xs text-slate-600">{planet.moonCount}🪐</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Object detail panel */}
      {selectedObject && (
        <ObjectDetailPanel
          object={selectedObject}
          onClose={() => { setSelectedObject(null); onSelectionChange?.(null); }}
          onNavigate={handleNavigate}
          lang={lang}
        />
      )}

      {/* Astronomical events panel */}
      {showEvents && (
        <AstronomicalEventsPanel
          onClose={() => setShowEvents(false)}
          onTriggerEvent={handleTriggerEvent}
          activeEvent={activeEvent}
          lang={lang}
        />
      )}
    </div>
  );
}
