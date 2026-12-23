// CosmicEventsPanel — event discovery and active-event detail panel
// Integrates with the existing cosmicEventEngine. Shows available events for
// the selected object, and when an event is active, shows the detail view with
// timeline, stage, scientific explanation, and data status.
import React, { useState, useEffect } from 'react';
import { X, Square, ChevronRight, Info, Activity, Zap, Camera, AlertCircle } from 'lucide-react';
import { cosmicEventEngine } from '@/lib/cosmicEventEngine';
import { COSMIC_EVENT_TYPES, getEventType, EVENT_DATA_SOURCES, getApplicableEvents } from '@/data/cosmicEventTypes';
import EventTimeline from './EventTimeline';

export default function CosmicEventsPanel({ selectedObject, onClose, lang = 'en', onCameraFollow }) {
  const [activeEvent, setActiveEvent] = useState(cosmicEventEngine.getActiveEvent());
  const [progress, setProgress] = useState(activeEvent?.progress || 0);
  const [intensity, setIntensity] = useState(cosmicEventEngine.intensity);
  const [cameraFollow, setCameraFollow] = useState(cosmicEventEngine.cameraFollow);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const isMobile = window.innerWidth < 768;

  useEffect(() => {
    const unsub = cosmicEventEngine.subscribe((event, type) => {
      setActiveEvent(event ? { ...event } : null);
      if (event) setProgress(event.progress);
    });
    return unsub;
  }, []);

  // Poll progress while event is active
  useEffect(() => {
    if (!activeEvent) return;
    const interval = setInterval(() => {
      const ev = cosmicEventEngine.getActiveEvent();
      if (ev) setProgress(ev.progress);
    }, 100);
    return () => clearInterval(interval);
  }, [activeEvent?.eventId]);

  const applicableEventIds = selectedObject ? getApplicableEvents(selectedObject) : [];
  const applicableEvents = applicableEventIds.map(id => COSMIC_EVENT_TYPES[id]).filter(Boolean);

  const handleStartEvent = (eventType) => {
    if (!selectedObject) return;
    cosmicEventEngine.startEvent(eventType, selectedObject, { intensity, cameraFollow });
  };

  const handleStop = () => cosmicEventEngine.stopEvent();

  const handleIntensityChange = (v) => {
    setIntensity(v);
    cosmicEventEngine.setIntensity(v);
  };

  const handleCameraFollowChange = (v) => {
    setCameraFollow(v);
    cosmicEventEngine.setCameraFollow(v);
    if (onCameraFollow) onCameraFollow(v);
  };

  const t = lang === 'uz' ? {
    title: 'Kosmik hodisalar',
    subtitle: 'Fizik hodisalarni simulyatsiya qiling',
    available: "Mavjud simulyatsiyalar",
    noObject: "Hodisani boshlash uchun obyektni tanlang",
    activeEvent: "Faol hodisa",
    stage: "Bosqich",
    timeScale: "Vaqt masshtabi",
    dataSource: "Maʼlumot holati",
    scientificExplanation: "Ilmiy izoh",
    advancedInfo: "Qoʻshimcha maʼlumot",
    intensity: "Intensivlik",
    cameraFollow: "Kamera kuzatuvi",
    stop: "Toʻxtatish",
    noEvents: "Bu obyekt uchun simulyatsiyalar mavjud emas",
    selectObject: "Obyekt tanlang",
  } : {
    title: 'Cosmic Events',
    subtitle: 'Simulate physical phenomena',
    available: "Available simulations",
    noObject: "Select an object to start an event",
    activeEvent: "Active event",
    stage: "Stage",
    timeScale: "Time scale",
    dataSource: "Data status",
    scientificExplanation: "Scientific explanation",
    advancedInfo: "Advanced information",
    intensity: "Intensity",
    cameraFollow: "Camera follow",
    stop: "Stop",
    noEvents: "No simulations available for this object",
    selectObject: "Select an object",
  };

  return (
    <>
      <div className="fixed inset-0 md:hidden bg-black/50 z-40" onClick={onClose} />
      <div className={`fixed z-50 glass-panel overflow-hidden ${
        isMobile
          ? 'bottom-0 left-0 right-0 rounded-t-3xl slide-in-up max-h-[80vh]'
          : 'top-4 right-4 bottom-4 rounded-2xl slide-in-right w-96'
      }`}>
        {/* Glow bar */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />

        {/* Header */}
        <div className="px-5 pt-5 pb-4 border-b border-white/5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-blue-500/10 border border-blue-500/30">
                <Activity className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h2 className="text-white font-heading font-bold text-base">{t.title}</h2>
                <p className="text-slate-400 text-xs mt-0.5">{t.subtitle}</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center flex-shrink-0">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: isMobile ? '65vh' : 'calc(100% - 80px)' }}>
          {/* ─── ACTIVE EVENT DETAIL ─────────────────────────────────────────── */}
          {activeEvent ? (
            <ActiveEventDetail
              event={activeEvent}
              progress={progress}
              lang={lang}
              t={t}
              intensity={intensity}
              cameraFollow={cameraFollow}
              onIntensityChange={handleIntensityChange}
              onCameraFollowChange={handleCameraFollowChange}
              onStop={handleStop}
              showAdvanced={showAdvanced}
              onToggleAdvanced={() => setShowAdvanced(!showAdvanced)}
            />
          ) : (
            /* ─── EVENT DISCOVERY LIST ─────────────────────────────────────── */
            <div className="p-5 space-y-4">
              {selectedObject ? (
                <>
                  <div className="bg-white/3 rounded-xl px-4 py-3">
                    <p className="text-slate-500 text-xs">{lang === 'uz' ? 'Tanlangan obyekt' : 'Selected object'}</p>
                    <p className="text-white text-sm font-medium mt-0.5">{selectedObject.name}</p>
                    <p className="text-slate-400 text-xs">{selectedObject.type}</p>
                  </div>

                  {applicableEvents.length > 0 ? (
                    <>
                      <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest">{t.available}</h3>
                      <div className="space-y-2">
                        {applicableEvents.map(ev => (
                          <button
                            key={ev.id}
                            onClick={() => handleStartEvent(ev.id)}
                            className="w-full flex items-center gap-3 bg-white/5 hover:bg-blue-500/10 rounded-xl px-4 py-3 transition-colors text-left group border border-transparent hover:border-blue-500/20"
                          >
                            <span className="text-xl flex-shrink-0">{ev.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-medium font-heading">{ev.label[lang] || ev.label.en}</p>
                              <p className="text-slate-500 text-xs truncate mt-0.5">
                                {ev.scientificExplanation[lang] || ev.scientificExplanation.en}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-500">
                      <AlertCircle className="w-8 h-8 opacity-40" />
                      <p className="text-sm text-center">{t.noEvents}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-500">
                  <Info className="w-8 h-8 opacity-40" />
                  <p className="text-sm text-center">{t.noObject}</p>
                </div>
              )}

              {/* All event types reference */}
              <div className="pt-2 border-t border-white/5">
                <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">
                  {lang === 'uz' ? "Barcha hodisa turlari" : "All event types"}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(COSMIC_EVENT_TYPES).map(ev => (
                    <div key={ev.id} className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-2">
                      <span className="text-sm">{ev.icon}</span>
                      <span className="text-slate-400 text-xs font-medium truncate">{ev.label[lang] || ev.label.en}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Active Event Detail Sub-component ───────────────────────────────────────
function ActiveEventDetail({ event, progress, lang, t, intensity, cameraFollow, onIntensityChange, onCameraFollowChange, onStop, showAdvanced, onToggleAdvanced }) {
  const def = getEventType(event.eventType);
  if (!def) return null;

  const dataSourceLabel = EVENT_DATA_SOURCES[event.dataSource]?.[lang] || EVENT_DATA_SOURCES[event.dataSource]?.en;
  const currentStage = def.stages.find(s => progress >= s.range[0] && progress < s.range[1]) || def.stages[def.stages.length - 1];
  const stageLabel = currentStage?.label[lang] || currentStage?.label.en;

  return (
    <div className="p-5 space-y-4">
      {/* Event header */}
      <div className="flex items-center gap-3">
        <span className="text-2xl">{def.icon}</span>
        <div className="flex-1">
          <h3 className="text-white font-heading font-bold">{def.label[lang] || def.label.en}</h3>
          <p className="text-slate-400 text-xs">{event.sourceObject?.name}</p>
        </div>
        <button
          onClick={onStop}
          className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-full px-3 py-1.5 transition-colors"
        >
          <Square className="w-3 h-3 text-red-400" fill="currentColor" />
          <span className="text-xs text-red-400 font-medium">{t.stop}</span>
        </button>
      </div>

      {/* Data source badge */}
      <div className={`flex items-center gap-2 rounded-xl px-4 py-2.5 border ${
        event.dataSource === 'observed_event' ? 'bg-green-500/10 border-green-500/30' :
        event.dataSource === 'educational_simulation' ? 'bg-blue-500/10 border-blue-500/30' :
        'bg-amber-500/10 border-amber-500/30'
      }`}>
        {event.dataSource === 'observed_event' ? <span className="text-base">✓</span> :
         event.dataSource === 'educational_simulation' ? <Activity className="w-4 h-4 text-blue-400" /> :
         <Info className="w-4 h-4 text-amber-400" />
        }
        <div>
          <p className={`text-xs font-heading font-bold ${
            event.dataSource === 'observed_event' ? 'text-green-400' :
            event.dataSource === 'educational_simulation' ? 'text-blue-400' : 'text-amber-400'
          }`}>
            {dataSourceLabel?.toUpperCase()}
          </p>
          <p className="text-slate-400 text-xs">
            {event.dataSource === 'observed_event'
              ? (lang === 'uz' ? 'Haqiqiy kuzatuv maʼlumotlari' : 'Based on real observational data')
              : (lang === 'uz' ? 'Bu haqiqiy hodisa emas' : 'This is not a real event')}
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest">{t.stage}</span>
          <span className="text-blue-300 text-xs font-medium">{stageLabel}</span>
        </div>
        <EventTimeline eventType={event.eventType} progress={progress} lang={lang} />
      </div>

      {/* Scientific explanation */}
      <div>
        <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">{t.scientificExplanation}</h3>
        <p className="text-slate-300 text-sm leading-relaxed">
          {def.scientificExplanation[lang] || def.scientificExplanation.en}
        </p>
      </div>

      {/* Advanced info (expandable) */}
      {def.advancedInfo && (
        <div>
          <button
            onClick={onToggleAdvanced}
            className="flex items-center gap-1.5 text-blue-400 text-xs hover:text-blue-300 transition-colors"
          >
            <ChevronRight className={`w-3 h-3 transition-transform ${showAdvanced ? 'rotate-90' : ''}`} />
            {t.advancedInfo}
          </button>
          {showAdvanced && (
            <p className="text-slate-400 text-xs leading-relaxed mt-2 pl-4 border-l border-blue-500/20">
              {def.advancedInfo[lang] || def.advancedInfo.en}
            </p>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="space-y-3 pt-2 border-t border-white/5">
        {/* Intensity slider */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-slate-400 text-xs flex items-center gap-1.5">
              <Zap className="w-3 h-3" /> {t.intensity}
            </span>
            <span className="text-blue-300 text-xs font-medium">{Math.round(intensity * 100)}%</span>
          </div>
          <input
            type="range" min="0.3" max="1.5" step="0.1" value={intensity}
            onChange={(e) => onIntensityChange(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Camera follow toggle */}
        <button
          onClick={() => onCameraFollowChange(!cameraFollow)}
          className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 transition-colors border ${
            cameraFollow ? 'bg-blue-500/10 border-blue-500/30' : 'bg-white/3 border-white/5'
          }`}
        >
          <span className="text-slate-300 text-xs flex items-center gap-2">
            <Camera className="w-3.5 h-3.5" /> {t.cameraFollow}
          </span>
          <div className={`w-9 h-5 rounded-full transition-colors relative ${cameraFollow ? 'bg-blue-500' : 'bg-white/10'}`}>
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${cameraFollow ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </div>
        </button>
      </div>
    </div>
  );
}