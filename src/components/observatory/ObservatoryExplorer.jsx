// ObservatoryExplorer — Earth-based astronomical observation panel
// Full-screen sky view with time controls, location selection, meteor showers,
// constellation toggles, and educational content in Uzbek.
// Uses 2D Canvas (no WebGL) for maximum Android compatibility.

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  X, Clock, Sparkles, BookOpen, AlertTriangle, ChevronRight,
  ChevronLeft, Play, Pause, Calendar, MapPin, Star, Eye, Zap,
} from 'lucide-react';
import { localInput, fromLocalInput } from '../../lib/observerTime';
import { ECLIPSES } from '../../data/observatoryCalendar';
import SkyCanvas from './SkyCanvas';
import TonightPanel from './TonightPanel';
import EventCalendar from './EventCalendar';
import EclipseSimulator from './EclipseSimulator';
import EventCenter from './EventCenter';
import {
  OBSERVER_LOCATIONS, EDUCATIONAL_CONTENT,
} from '../../data/constellations';
import { METEOR_SHOWERS, getShowerActivity } from '../../data/solarSystem/astronomicalEvents';

const TIME_SPEEDS = [
  { label: '1x', value: 1 },
  { label: '60x', value: 60 },
  { label: '1s', value: 3600 },
  { label: '1k', value: 86400 },
  { label: '1h', value: 604800 },
];

export default function ObservatoryExplorer({ onClose, onNavigateToObject, lang = 'uz' }) {
  const canvasRef = useRef(null);
  const [location, setLocation] = useState(OBSERVER_LOCATIONS[0]);
  const [dateTime, setDateTime] = useState(new Date());
  const [timeSpeed, setTimeSpeed] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [showConstellations, setShowConstellations] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showLandscape, setShowLandscape] = useState(true);
  const [activeShower, setActiveShower] = useState(null);
  const [meteorIntensity, setMeteorIntensity] = useState(1);
  const [showLocationPanel, setShowLocationPanel] = useState(false);
  const [showMeteorPanel, setShowMeteorPanel] = useState(false);
  const [showEduPanel, setShowEduPanel] = useState(false);
  const [eduTopic, setEduTopic] = useState('meteor_shower');
  const [showSafety, setShowSafety] = useState(false);
  const [showTonight, setShowTonight] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showEventCenter, setShowEventCenter] = useState(false);
  const [activeSimulation, setActiveSimulation] = useState(null);
  const [activeEvent, setActiveEvent] = useState(null);

  // Sync state to canvas
  useEffect(() => { canvasRef.current?.setObserver(location.lat, location.lon); }, [location]);
  useEffect(() => { canvasRef.current?.setDateTime(dateTime); }, [dateTime]);
  useEffect(() => { canvasRef.current?.setTimeSpeed(timeSpeed); }, [timeSpeed]);
  useEffect(() => { canvasRef.current?.setPaused(isPaused); }, [isPaused]);
  useEffect(() => { canvasRef.current?.setShowConstellations(showConstellations); }, [showConstellations]);
  useEffect(() => { canvasRef.current?.setShowLabels(showLabels); }, [showLabels]);
  useEffect(() => { canvasRef.current?.setShowLandscape(showLandscape); }, [showLandscape]);
  useEffect(() => { canvasRef.current?.setActiveShower(activeShower); }, [activeShower]);
  useEffect(() => { canvasRef.current?.setMeteorIntensity(meteorIntensity); }, [meteorIntensity]);

  const handleEventUpdate = useCallback((event) => {
    setActiveEvent(event);
  }, []);

  const handleObjectTap = useCallback((objectId, objectType) => {
    if (onNavigateToObject) {
      onNavigateToObject(objectId, objectType);
    }
  }, [onNavigateToObject]);

  // ─── On-demand eclipse simulation ──────────────────────────────────────────
  const handleSimulateEclipse = useCallback((type, eclipseDate) => {
    setActiveSimulation({ type: 'eclipse', eclipseType: type, date: eclipseDate });
    setShowEventCenter(false);
  }, []);

  // ─── On-demand meteor shower simulation ───────────────────────────────────
  const handleSimulateMeteorShower = useCallback((showerId) => {
    const shower = METEOR_SHOWERS.find(s => s.id === showerId);
    if (!shower) return;
    const peakDate = new Date(Date.UTC(dateTime.getUTCFullYear(), 0, 1));
    peakDate.setUTCDate(shower.peakDay);
    peakDate.setUTCHours(0, 0, 0, 0);
    setDateTime(peakDate);
    canvasRef.current?.setActiveShower(showerId);
    canvasRef.current?.setMeteorIntensity(5);
    canvasRef.current?.setTrackingPosition(shower.radiantRA, shower.radiantDec);
    setActiveSimulation({ type: 'meteor_shower', showerId });
    setShowEventCenter(false);
  }, [dateTime]);

  // ─── "Show me now" — auto-select a relevant phenomenon ─────────────────────
  const handleShowMeNow = useCallback(() => {
    const dayOfYear = Math.floor((dateTime - Date.UTC(dateTime.getUTCFullYear(), 0, 1)) / 86400000) + 1;
    const activeShower = METEOR_SHOWERS.find(s => getShowerActivity(s, dayOfYear) > 0.5);
    if (activeShower) { handleSimulateMeteorShower(activeShower.id); return; }
    const next = ECLIPSES.find(event => {
      const delta = Date.parse(event.date + 'T' + event.time + ':00Z') - dateTime.getTime();
      return delta >= 0 && delta < 7 * 86400000;
    });
    if (next) { handleSimulateEclipse(next.type, next.date); return; }
    setShowTonight(true);
  }, [dateTime, location, handleSimulateMeteorShower, handleSimulateEclipse]);

  const handleWatchRealTime = useCallback(() => {
    setActiveSimulation(null);
    setDateTime(new Date());
    setTimeSpeed(1);
    setIsPaused(false);
    canvasRef.current?.clearTracking();
    canvasRef.current?.setMeteorIntensity(1);
  }, []);

  const handleLocationSelect = (loc) => {
    setLocation(loc);
    setShowLocationPanel(false);
  };

  const handleShowerSelect = (id) => {
    setActiveShower(activeShower === id ? null : id);
  };

  const handleDateTimeChange = (e) => {
    const val = e.target.value;
    if (val) {
      const newDate = fromLocalInput(val, location.timeZone);
      if (newDate) setDateTime(newDate);
    }
  };



  const speedLabel = TIME_SPEEDS.find(s => s.value === timeSpeed)?.label || '1x';

  return (
    <div className="fixed inset-0 z-30 bg-black overflow-hidden">
      {/* Sky Canvas — 2D, no WebGL */}
      <SkyCanvas
        ref={canvasRef}
        lat={location.lat}
        lon={location.lon}
        dateTime={dateTime}
        onEventUpdate={handleEventUpdate}
        onObjectTap={handleObjectTap}
      />

      {/* ─── Top bar ─── */}
      <div className="absolute top-0 left-0 right-0 z-20 p-3 flex items-center gap-2">
        <button
          onClick={onClose}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        {/* Date/time display */}
        <div className="glass-panel rounded-full px-4 py-2 flex items-center gap-2 flex-1 max-w-xs">
          <Clock className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <input
            type="datetime-local"
            value={localInput(dateTime, location.timeZone)}
            aria-label={location.name + " mahalliy vaqti"}
            title={location.timeZone}
            onChange={handleDateTimeChange}
            className="bg-transparent text-white text-xs font-body outline-none flex-1"
            style={{ colorScheme: 'dark' }}
          />
        </div>

        {/* Location */}
        <button
          onClick={() => setShowLocationPanel(s => !s)}
          className="glass-panel h-10 px-3 rounded-full flex items-center gap-2 flex-shrink-0 hover:bg-white/10 transition-colors"
        >
          <MapPin className="w-4 h-4 text-green-400" />
          <span className="text-xs text-white font-body truncate max-w-[100px]">{location.name}</span>
        </button>
      </div>

      {/* ─── Right side floating buttons ─── */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
        <button
          onClick={() => setShowConstellations(s => !s)}
          className={`glass-panel w-10 h-10 rounded-full flex items-center justify-center transition-all ${showConstellations ? 'bg-blue-500/20 border-blue-500/40' : 'hover:bg-white/10'}`}
          title="Yulduz turkumlari"
        >
          <Star className={`w-5 h-5 ${showConstellations ? 'text-blue-400' : 'text-slate-500'}`} />
        </button>
        <button
          onClick={() => setShowLabels(s => !s)}
          className={`glass-panel w-10 h-10 rounded-full flex items-center justify-center transition-all ${showLabels ? 'bg-blue-500/20 border-blue-500/40' : 'hover:bg-white/10'}`}
          title="Yorliqlar"
        >
          <span className={`text-xs font-bold ${showLabels ? 'text-blue-400' : 'text-slate-500'}`}>Aa</span>
        </button>
        <button
          onClick={() => setShowMeteorPanel(s => !s)}
          className={`glass-panel w-10 h-10 rounded-full flex items-center justify-center transition-all ${showMeteorPanel ? 'bg-amber-500/20 border-amber-500/40' : 'hover:bg-white/10'}`}
          title="Meteor yomg'irlari"
        >
          <Sparkles className={`w-5 h-5 ${showMeteorPanel ? 'text-amber-400' : 'text-slate-500'}`} />
        </button>
        <button
          onClick={() => { setEduTopic('constellations'); setShowEduPanel(true); }}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
          title="Ta'limiy ma'lumot"
        >
          <BookOpen className="w-5 h-5 text-cyan-400" />
        </button>
        <button
          onClick={() => setShowSafety(true)}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
          title="Quyosh xavfsizligi"
        >
          <AlertTriangle className="w-5 h-5 text-amber-400" />
        </button>
        <button
          onClick={() => setShowTonight(s => !s)}
          className={`glass-panel w-10 h-10 rounded-full flex items-center justify-center transition-all ${showTonight ? 'bg-cyan-500/20 border-cyan-500/40' : 'hover:bg-white/10'}`}
          title="Bugun osmonda nima ko'rinadi?"
        >
          <Eye className={`w-5 h-5 ${showTonight ? 'text-cyan-400' : 'text-slate-500'}`} />
        </button>
        <button
          onClick={() => setShowCalendar(s => !s)}
          className={`glass-panel w-10 h-10 rounded-full flex items-center justify-center transition-all ${showCalendar ? 'bg-purple-500/20 border-purple-500/40' : 'hover:bg-white/10'}`}
          title="Hodisalar kalendari"
        >
          <Calendar className={`w-5 h-5 ${showCalendar ? 'text-purple-400' : 'text-slate-500'}`} />
        </button>
        <button
          onClick={() => setShowEventCenter(s => !s)}
          className={`glass-panel w-10 h-10 rounded-full flex items-center justify-center transition-all ${showEventCenter ? 'bg-cyan-500/20 border-cyan-500/40' : 'hover:bg-white/10'}`}
          title="Astronomik hodisalar"
        >
          <Zap className={`w-5 h-5 ${showEventCenter ? 'text-cyan-400' : 'text-slate-500'}`} />
        </button>
      </div>

      {/* ─── "Show me now" button — top center ─── */}
      <button
        onClick={handleShowMeNow}
        className="absolute top-14 left-1/2 -translate-x-1/2 z-20 glass-panel px-4 py-2 rounded-full flex items-center gap-2 hover:bg-cyan-500/10 transition-all border-cyan-500/20"
        title="Hozir ko'rsat"
      >
        <Zap className="w-4 h-4 text-cyan-400" />
        <span className="text-cyan-300 text-xs font-heading font-bold tracking-wider">HOZIR KO'RSAT</span>
      </button>

      {/* ─── Bottom bar — time controls ─── */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-3 flex items-center justify-center gap-2">
        <button
          onClick={() => setDateTime(d => new Date(d.getTime() - 3600000))}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          title="-1 soat"
        >
          <ChevronLeft className="w-5 h-5 text-slate-400" />
        </button>
        <button
          onClick={() => setIsPaused(p => !p)}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          {isPaused ? <Play className="w-5 h-5 text-green-400" /> : <Pause className="w-5 h-5 text-white" />}
        </button>
        <button
          onClick={() => setDateTime(d => new Date(d.getTime() + 3600000))}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          title="+1 soat"
        >
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>
        <div className="glass-panel rounded-full px-2 py-1.5 flex items-center gap-1">
          {TIME_SPEEDS.map(speed => (
            <button
              key={speed.value}
              onClick={() => setTimeSpeed(speed.value)}
              className={`px-2.5 py-1 rounded-full text-xs font-heading font-bold transition-all ${
                timeSpeed === speed.value
                  ? 'bg-blue-500/30 text-blue-300'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {speed.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setDateTime(new Date())}
          className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          title="Hozir"
        >
          <Calendar className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* ─── Active event badge ─── */}
      {activeEvent?.isEclipse && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20">
          <div className="glass-panel rounded-full px-4 py-1.5 border border-amber-500/30 fade-in">
            <p className="text-amber-400 text-xs font-heading tracking-widest">
              {activeEvent.type === 'solar_eclipse' ? '🌑 QUYOSH TUTILISHI' : '🌕 OY TUTILISHI'}
            </p>
          </div>
        </div>
      )}

      {/* ─── Location panel ─── */}
      {showLocationPanel && (
        <div className="absolute top-0 right-0 bottom-0 w-72 glass-panel rounded-none border-l border-white/10 z-30 slide-in-right overflow-y-auto">
          <div className="h-0.5 bg-gradient-to-r from-transparent via-green-500 to-transparent" />
          <div className="px-4 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-[rgba(8,12,26,0.9)]">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-400" />
              <h2 className="text-white font-heading font-bold text-sm">JOYLASHTIRISH</h2>
            </div>
            <button onClick={() => setShowLocationPanel(false)} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <div className="p-3 space-y-1">
            {OBSERVER_LOCATIONS.map(loc => (
              <button
                key={loc.id}
                onClick={() => handleLocationSelect(loc)}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all text-left ${
                  location.id === loc.id ? 'bg-green-500/15 border border-green-500/30' : 'hover:bg-white/5'
                }`}
              >
                <MapPin className={`w-4 h-4 flex-shrink-0 ${location.id === loc.id ? 'text-green-400' : 'text-slate-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${location.id === loc.id ? 'text-green-300' : 'text-slate-200'}`}>{loc.name}</p>
                  <p className="text-xs text-slate-500">{loc.country} · {loc.lat.toFixed(1)}°, {loc.lon.toFixed(1)}°</p>
                </div>
              </button>
            ))}
          </div>
          <div className="p-3 border-t border-white/5">
            <p className="text-xs text-slate-500 mb-2">Qo'lda koordinatalar:</p>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Lat"
                step="0.01"
                className="bg-white/5 rounded-lg px-2 py-1.5 text-xs text-white outline-none flex-1"
              />
              <input
                type="number"
                placeholder="Lon"
                step="0.01"
                className="bg-white/5 rounded-lg px-2 py-1.5 text-xs text-white outline-none flex-1"
              />
            </div>
          </div>
        </div>
      )}

      {/* ─── Meteor shower panel ─── */}
      {showMeteorPanel && (
        <div className="absolute top-0 right-0 bottom-0 w-72 glass-panel rounded-none border-l border-white/10 z-30 slide-in-right overflow-y-auto">
          <div className="h-0.5 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
          <div className="px-4 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-[rgba(8,12,26,0.9)]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-white font-heading font-bold text-sm">METEOR YOMG'IRLARI</h2>
            </div>
            <button onClick={() => setShowMeteorPanel(false)} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <div className="p-3 space-y-2">
            {/* Intensity slider */}
            <div className="bg-white/3 rounded-xl p-3">
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>Intensivlik</span>
                <span>{meteorIntensity}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={meteorIntensity}
                onChange={e => setMeteorIntensity(parseFloat(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            {METEOR_SHOWERS.map(shower => (
              <button
                key={shower.id}
                onClick={() => handleShowerSelect(shower.id)}
                className={`w-full rounded-xl p-3 text-left transition-all ${
                  activeShower === shower.id ? 'bg-amber-500/15 border border-amber-500/30' : 'bg-white/3 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className={`text-sm font-heading font-bold ${activeShower === shower.id ? 'text-amber-300' : 'text-slate-200'}`}>{shower.name}</p>
                  {activeShower === shower.id && <span className="text-xs text-amber-400">●</span>}
                </div>
                <p className="text-xs text-slate-500">{shower.parentBody}</p>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                  <span>ZHR: {shower.zhr}</span>
                  <span>·</span>
                  <span>{shower.radiantConstellation}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── Educational panel ─── */}
      {showEduPanel && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/60">
          <div className="glass-panel rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto fade-in">
            <div className="h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-cyan-400" />
                  <h2 className="text-white font-heading font-bold text-sm">TA'LIMIY MA'LUMOT</h2>
                </div>
                <button onClick={() => setShowEduPanel(false)} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              {/* Topic selector */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {Object.entries(EDUCATIONAL_CONTENT).map(([key, content]) => (
                  <button
                    key={key}
                    onClick={() => setEduTopic(key)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                      eduTopic === key ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {content.icon} {content.title}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="space-y-3">
                <h3 className="text-white font-heading font-bold text-base">
                  {EDUCATIONAL_CONTENT[eduTopic].icon} {EDUCATIONAL_CONTENT[eduTopic].title}
                </h3>
                <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                  {EDUCATIONAL_CONTENT[eduTopic].content}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Tonight panel ─── */}
      {showTonight && (
        <TonightPanel
          dateTime={dateTime}
          location={location}
          onClose={() => setShowTonight(false)}
          onSetDateTime={setDateTime}
        />
      )}

      {/* ─── Event calendar ─── */}
      {showCalendar && (
        <EventCalendar
          dateTime={dateTime}
          onClose={() => setShowCalendar(false)}
          onSetDateTime={setDateTime}
        />
      )}

      {/* ─── Event Center — on-demand astronomical events ─── */}
      {showEventCenter && (
        <EventCenter
          dateTime={dateTime}
          location={location}
          onClose={() => setShowEventCenter(false)}
          onSimulateEclipse={handleSimulateEclipse}
          onSimulateMeteorShower={handleSimulateMeteorShower}
          onWatchRealTime={handleWatchRealTime}
        />
      )}

      {/* ─── Eclipse Simulator — on-demand eclipse with timeline ─── */}
      {activeSimulation?.type === 'eclipse' && (
        <EclipseSimulator
          type={activeSimulation.eclipseType}
          eclipseDate={activeSimulation.date}
          skyCanvasRef={canvasRef}
          observerLat={location.lat}
          observerLon={location.lon}
          onClose={() => {
            setActiveSimulation(null);
            canvasRef.current?.setPaused(isPaused);
            canvasRef.current?.clearTracking();
          }}
        />
      )}
      {activeSimulation?.type === 'meteor_shower' && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30 glass-panel rounded-full px-4 py-2 flex items-center gap-3">
          <span className="text-xs text-amber-300">☄️ {METEOR_SHOWERS.find(s => s.id === activeSimulation.showerId)?.name}</span>
          <button aria-label="Simulyatsiyani tugatish" onClick={() => {
            setActiveSimulation(null);
            canvasRef.current?.clearTracking();
            canvasRef.current?.setMeteorIntensity(1);
            canvasRef.current?.setActiveShower(null);
          }}><X className="w-4 h-4" /></button>
        </div>
      )}
    </div>
  );
}
