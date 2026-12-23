// AstronomicalEventsPanel — Compact event controller integrated into Solar System
// Allows users to discover and simulate astronomical events.
// Uses the existing glass-panel design language.

import React, { useState, useEffect } from 'react';
import { X, ChevronRight, Play, Square, Radio, Moon, Eye, Sparkles, Globe, Zap } from 'lucide-react';
import { EVENT_TYPES, EVENT_TYPE_LIST, METEOR_SHOWERS } from '../../data/solarSystem/astronomicalEvents';
import { COMETS } from '../../data/solarSystem/smallBodies';
import { astroEventEngine } from '../../lib/astronomicalEventEngine';
import { motionEngine } from '../../lib/celestialMotionEngine';

const EVENT_ICONS = {
  solar_eclipse: Moon,
  lunar_eclipse: Eye,
  moon_phase: Moon,
  meteor_shower: Sparkles,
  planetary_transit: Globe,
  comet: Zap,
};

export default function AstronomicalEventsPanel({ onClose, onTriggerEvent, activeEvent, lang = 'en' }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [simTime, setSimTime] = useState(0);
  const [eventState, setEventState] = useState(null);

  // Poll simulation time and event state
  useEffect(() => {
    const interval = setInterval(() => {
      setSimTime(motionEngine.getTime());
      setEventState(astroEventEngine.getEventState(motionEngine.getTime()));
    }, 200);
    return () => clearInterval(interval);
  }, []);

  const t = (en, uz) => lang === 'uz' ? uz : en;

  // Get current event status for the selected category
  const getCurrentStatus = () => {
    if (!eventState) return null;
    switch (selectedCategory) {
      case 'solar_eclipse':
        return eventState.solarEclipse;
      case 'lunar_eclipse':
        return eventState.lunarEclipse;
      case 'moon_phase':
        return eventState.moonPhase;
      case 'planetary_transit':
        return { mercury: eventState.mercuryTransit, venus: eventState.venusTransit };
      case 'meteor_shower':
        return eventState.activeShowers;
      case 'comet':
        return eventState.comets;
      default:
        return null;
    }
  };

  const currentStatus = getCurrentStatus();

  const handleTrigger = (eventType, subtype) => {
    onTriggerEvent(eventType, subtype);
  };

  const handleStop = () => {
    astroEventEngine.clearActiveEvent();
    onTriggerEvent(null, null);
  };

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      <div className="absolute top-0 right-0 bottom-0 w-80 glass-panel rounded-none border-l border-white/10 pointer-events-auto slide-in-right overflow-y-auto">
        {/* Glow bar */}
        <div className="h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />

        {/* Header */}
        <div className="px-5 pt-5 pb-4 border-b border-white/5 sticky top-0 bg-[rgba(8,12,26,0.9)] backdrop-blur-xl z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-blue-400" />
              <h2 className="text-white font-heading font-bold text-sm tracking-wide">
                {t('ASTRONOMICAL EVENTS', 'ASTRONOMIK HODISALAR')}
              </h2>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Event categories */}
        <div className="p-4 space-y-2">
          {EVENT_TYPE_LIST.map(eventType => {
            const Icon = EVENT_ICONS[eventType.id] || Radio;
            const isSelected = selectedCategory === eventType.id;
            return (
              <button
                key={eventType.id}
                onClick={() => setSelectedCategory(isSelected ? null : eventType.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 transition-all text-left group ${
                  isSelected ? 'bg-blue-500/15 border border-blue-500/30' : 'bg-white/3 hover:bg-white/8 border border-transparent'
                }`}
              >
                <span className="text-lg flex-shrink-0">{eventType.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-heading font-bold ${isSelected ? 'text-blue-300' : 'text-slate-200'}`}>
                    {eventType.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{eventType.geometry}</p>
                </div>
                <ChevronRight className={`w-4 h-4 text-slate-600 transition-transform ${isSelected ? 'rotate-90 text-blue-400' : ''}`} />
              </button>
            );
          })}
        </div>

        {/* Selected category details */}
        {selectedCategory && currentStatus && (
          <div className="px-4 pb-4 space-y-3 fade-in">
            <div className="border-t border-white/5 pt-3">
              {/* Solar Eclipse */}
              {selectedCategory === 'solar_eclipse' && (
                <EventDetailCard
                  title={t('Solar Eclipse', 'Quyosh Tutilishi')}
                  status={currentStatus}
                  type="eclipse"
                  onTrigger={() => handleTrigger('solar_eclipse', 'simulate')}
                  onStop={handleStop}
                  isActive={activeEvent?.type === 'solar_eclipse'}
                  lang={lang}
                />
              )}

              {/* Lunar Eclipse */}
              {selectedCategory === 'lunar_eclipse' && (
                <EventDetailCard
                  title={t('Lunar Eclipse', 'Oy Tutilishi')}
                  status={currentStatus}
                  type="eclipse"
                  onTrigger={() => handleTrigger('lunar_eclipse', 'simulate')}
                  onStop={handleStop}
                  isActive={activeEvent?.type === 'lunar_eclipse'}
                  lang={lang}
                />
              )}

              {/* Moon Phases */}
              {selectedCategory === 'moon_phase' && (
                <div className="bg-white/3 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-slate-300 relative overflow-hidden flex-shrink-0"
                      style={{ boxShadow: '0 0 12px rgba(200,200,200,0.3)' }}>
                      <MoonPhaseVisual fraction={currentStatus.illuminatedFraction} waxing={currentStatus.waxing} />
                    </div>
                    <div>
                      <p className="text-white text-sm font-heading font-bold">{currentStatus.phaseName}</p>
                      <p className="text-slate-400 text-xs">
                        {t('Illuminated', 'Yoritilgan')}: {Math.round(currentStatus.illuminatedFraction * 100)}%
                      </p>
                    </div>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {t('Elongation', 'Elongatsiya')}: {currentStatus.elongationDeg.toFixed(1)}°
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {EVENT_TYPES.MOON_PHASE.phases.map(phase => (
                      <span key={phase.id} className={`text-xs px-2 py-1 rounded-full ${
                        currentStatus.phaseId === phase.id ? 'bg-blue-500/20 text-blue-300' : 'bg-white/5 text-slate-500'
                      }`}>
                        {phase.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Planetary Transits */}
              {selectedCategory === 'planetary_transit' && (
                <div className="space-y-2">
                  <TransitCard
                    name={t('Mercury Transit', 'Merkuriy Tranziti')}
                    status={currentStatus.mercury}
                    onTrigger={() => handleTrigger('planetary_transit', 'mercury')}
                    onStop={handleStop}
                    isActive={activeEvent?.type === 'planetary_transit' && activeEvent?.subtype === 'mercury'}
                    lang={lang}
                  />
                  <TransitCard
                    name={t('Venus Transit', 'Venera Tranziti')}
                    status={currentStatus.venus}
                    onTrigger={() => handleTrigger('planetary_transit', 'venus')}
                    onStop={handleStop}
                    isActive={activeEvent?.type === 'planetary_transit' && activeEvent?.subtype === 'venus'}
                    lang={lang}
                  />
                </div>
              )}

              {/* Meteor Showers */}
              {selectedCategory === 'meteor_shower' && (
                <div className="space-y-2">
                  {METEOR_SHOWERS.map(shower => {
                    const showerState = (currentStatus || []).find(s => s.shower.id === shower.id);
                    const activity = showerState?.activity || 0;
                    return (
                      <MeteorShowerCard
                        key={shower.id}
                        shower={shower}
                        activity={activity}
                        onTrigger={() => handleTrigger('meteor_shower', shower.id)}
                        onStop={handleStop}
                        isActive={activeEvent?.type === 'meteor_shower' && activeEvent?.subtype === shower.id}
                        lang={lang}
                      />
                    );
                  })}
                </div>
              )}

              {/* Comets */}
              {selectedCategory === 'comet' && (
                <div className="space-y-2">
                  {COMETS.map(comet => {
                    const cometState = currentStatus?.[comet.id];
                    if (!cometState) return null;
                    return (
                      <CometCard
                        key={comet.id}
                        comet={comet}
                        cometState={cometState}
                        onTrigger={() => handleTrigger('comet', comet.id)}
                        onStop={handleStop}
                        isActive={activeEvent?.type === 'comet' && activeEvent?.subtype === comet.id}
                        lang={lang}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Active event indicator */}
        {activeEvent && (
          <div className="px-4 pb-4">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl px-4 py-3 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              <p className="text-blue-300 text-xs font-heading font-bold">
                {t('EVENT ACTIVE', 'HODISA FAOL')}
              </p>
              <button onClick={handleStop} className="ml-auto w-7 h-7 rounded-full bg-red-500/20 hover:bg-red-500/30 flex items-center justify-center">
                <Square className="w-3 h-3 text-red-400" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function EventDetailCard({ title, status, type, onTrigger, onStop, isActive, lang }) {
  const t = (en, uz) => lang === 'uz' ? uz : en;
  const isEclipse = type === 'eclipse';
  const alignment = status.alignment || 0;
  const isEclipseActive = status.isEclipse;

  return (
    <div className="bg-white/3 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-white text-sm font-heading font-bold">{title}</p>
        {isEclipseActive && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-bold">
            {t('ACTIVE', 'FAOL')}
          </span>
        )}
      </div>

      {/* Alignment bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>{t('Alignment', 'Moslashish')}</span>
          <span>{Math.round(alignment * 100)}%</span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${alignment * 100}%`,
              background: alignment > 0.85 ? 'rgba(74, 222, 128, 0.6)' : 'rgba(96, 165, 250, 0.6)',
            }}
          />
        </div>
      </div>

      {/* Phase */}
      <div>
        <p className="text-slate-500 text-xs">{t('Phase', 'Faza')}</p>
        <p className="text-white text-sm font-medium">{status.phaseName}</p>
      </div>

      {/* Geometry */}
      <div className="bg-black/20 rounded-lg px-3 py-2">
        <p className="text-slate-400 text-xs font-mono">
          {isEclipse ? EVENT_TYPES[type === 'eclipse' && status.umbralDepth !== undefined ? 'lunar_eclipse' : 'solar_eclipse']?.geometry : ''}
        </p>
      </div>

      {/* Action button */}
      {!isActive ? (
        <button
          onClick={onTrigger}
          className="w-full flex items-center justify-center gap-2 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 rounded-lg px-4 py-2.5 transition-all"
        >
          <Play className="w-4 h-4 text-blue-400" />
          <span className="text-blue-300 text-sm font-heading font-bold">{t('SIMULATE', 'SIMULYATSIYA')}</span>
        </button>
      ) : (
        <button
          onClick={onStop}
          className="w-full flex items-center justify-center gap-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 rounded-lg px-4 py-2.5 transition-all"
        >
          <Square className="w-4 h-4 text-red-400" />
          <span className="text-red-300 text-sm font-heading font-bold">{t('STOP', 'TO\'XTATISH')}</span>
        </button>
      )}
    </div>
  );
}

function TransitCard({ name, status, onTrigger, onStop, isActive, lang }) {
  const t = (en, uz) => lang === 'uz' ? uz : en;
  return (
    <div className="bg-white/3 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-white text-sm font-heading font-bold">{name}</p>
        {status.isTransit && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-bold">
            {t('TRANSIT', 'TRANZIT')}
          </span>
        )}
      </div>
      <p className="text-slate-500 text-xs">
        {t('Alignment', 'Moslashish')}: {Math.round(status.alignment * 100)}% · {status.phaseName}
      </p>
      {!isActive ? (
        <button
          onClick={onTrigger}
          className="w-full flex items-center justify-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 rounded-lg px-3 py-2 transition-all"
        >
          <Play className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-blue-300 text-xs font-heading font-bold">{t('SIMULATE', 'SIMULYATSIYA')}</span>
        </button>
      ) : (
        <button
          onClick={onStop}
          className="w-full flex items-center justify-center gap-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 rounded-lg px-3 py-2 transition-all"
        >
          <Square className="w-3.5 h-3.5 text-red-400" />
          <span className="text-red-300 text-xs font-heading font-bold">{t('STOP', 'TO\'XTATISH')}</span>
        </button>
      )}
    </div>
  );
}

function MeteorShowerCard({ shower, activity, onTrigger, onStop, isActive, lang }) {
  const t = (en, uz) => lang === 'uz' ? uz : en;
  const isActiveShower = activity > 0.1;
  return (
    <div className="bg-white/3 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white text-sm font-heading font-bold">{shower.name}</p>
          <p className="text-slate-500 text-xs">{shower.parentBody}</p>
        </div>
        {isActiveShower && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-bold">
            {t('ACTIVE', 'FAOL')}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 text-xs text-slate-400">
        <span>ZHR: {shower.zhr}</span>
        <span>·</span>
        <span>{shower.radiantConstellation}</span>
      </div>
      {/* Activity bar */}
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${activity * 100}%`, background: shower.color + '80' }}
        />
      </div>
      {!isActive ? (
        <button
          onClick={onTrigger}
          className="w-full flex items-center justify-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 rounded-lg px-3 py-2 transition-all"
        >
          <Play className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-blue-300 text-xs font-heading font-bold">{t('SIMULATE', 'SIMULYATSIYA')}</span>
        </button>
      ) : (
        <button
          onClick={onStop}
          className="w-full flex items-center justify-center gap-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 rounded-lg px-3 py-2 transition-all"
        >
          <Square className="w-3.5 h-3.5 text-red-400" />
          <span className="text-red-300 text-xs font-heading font-bold">{t('STOP', 'TO\'XTATISH')}</span>
        </button>
      )}
    </div>
  );
}

function CometCard({ comet, cometState, onTrigger, onStop, isActive, lang }) {
  const t = (en, uz) => lang === 'uz' ? uz : en;
  return (
    <div className="bg-white/3 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-white text-sm font-heading font-bold">{comet.name}</p>
        {cometState.activityLevel > 0.05 && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold">
            {t('ACTIVE', 'FAOL')}
          </span>
        )}
      </div>
      <p className="text-slate-500 text-xs">
        {t('Distance', 'Masofa')}: {cometState.distToSun.toFixed(2)} AU · {cometState.phaseName}
      </p>
      {/* Activity bar */}
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${cometState.activityLevel * 100}%`, background: 'rgba(245, 158, 11, 0.6)' }}
        />
      </div>
      {!isActive ? (
        <button
          onClick={onTrigger}
          className="w-full flex items-center justify-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 rounded-lg px-3 py-2 transition-all"
        >
          <Play className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-blue-300 text-xs font-heading font-bold">{t('SIMULATE', 'SIMULYATSIYA')}</span>
        </button>
      ) : (
        <button
          onClick={onStop}
          className="w-full flex items-center justify-center gap-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 rounded-lg px-3 py-2 transition-all"
        >
          <Square className="w-3.5 h-3.5 text-red-400" />
          <span className="text-red-300 text-xs font-heading font-bold">{t('STOP', 'TO\'XTATISH')}</span>
        </button>
      )}
    </div>
  );
}

// Mini moon phase visual for the panel
function MoonPhaseVisual({ fraction, waxing }) {
  // Simple CSS-based phase representation
  if (fraction > 0.99) return <div className="w-full h-full bg-slate-200 rounded-full" />;
  if (fraction < 0.02) return <div className="w-full h-full bg-slate-700 rounded-full" />;

  const shadowSide = waxing ? 'right' : 'left';
  const shadowWidth = (1 - fraction) * 100;

  return (
    <div className="w-full h-full relative overflow-hidden rounded-full bg-slate-200">
      <div
        className="absolute top-0 h-full bg-slate-700"
        style={{
          [shadowSide]: 0,
          width: `${shadowWidth}%`,
          borderRadius: shadowWidth > 50 ? '50%' : '0',
          transform: shadowWidth > 50 ? `translateX(${shadowWidth > 50 ? -((shadowWidth - 50) / 2) : 0}%)` : 'none',
        }}
      />
    </div>
  );
}