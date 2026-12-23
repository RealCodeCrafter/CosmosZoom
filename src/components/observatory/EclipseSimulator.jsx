// EclipseSimulator — On-demand eclipse simulation with timeline scrubbing,
// speed control, educational text in Uzbek, and camera tracking.
// Supports both lunar and solar eclipses.
// The student observes from Earth's surface — never switches to space view.

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { formatDateUz } from '../../data/observatoryCalendar';
import { KNOWN_SOLAR_ECLIPSES } from '../../lib/skyAstronomy';
import { Play, Pause, SkipBack, SkipForward, Crosshair, Info } from 'lucide-react';
import {
  calculateEclipseTimeline, getLunarEclipsePhaseText, getSolarEclipsePhaseText,
} from '../../lib/skyAstronomy';

const SPEEDS = [1, 10, 100, 1000];

export default function EclipseSimulator({ type, eclipseDate, skyCanvasRef, observerLat, observerLon, onClose }) {
  const [progress, setProgress] = useState(0); // 0-1
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(100);
  const [showInfo, setShowInfo] = useState(false);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);

  // Calculate eclipse timeline
  const timeline = useMemo(() => {
    return calculateEclipseTimeline(type, eclipseDate, observerLat, observerLon);
  }, [type, eclipseDate, observerLat, observerLon]);

  // Initialize: pause SkyCanvas time, set date to eclipse start, enable tracking
  useEffect(() => {
    if (!timeline || !skyCanvasRef.current) return;
    skyCanvasRef.current.setPaused(true);
    skyCanvasRef.current.setDateTime(timeline.start.time);
    if (type === 'lunar') skyCanvasRef.current.setTrackingObject('moon');
    else skyCanvasRef.current.setTrackingObject('sun');
  }, [timeline]);

  // Simulation loop — advance progress based on speed
  useEffect(() => {
    if (!isPlaying || !timeline) return;
    lastTimeRef.current = performance.now();
    const loop = (now) => {
      const delta = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const timelineDurationSec = timeline.duration * 86400; // in seconds
      const progressDelta = (delta * speed) / timelineDurationSec;
      setProgress(p => {
        const next = p + progressDelta;
        if (next >= 1) { setIsPlaying(false); return 1; }
        return next;
      });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, speed, timeline]);

  // Update SkyCanvas date/time based on progress
  useEffect(() => {
    if (!timeline || !skyCanvasRef.current) return;
    const simTime = new Date(timeline.start.time.getTime() + progress * (timeline.end.time.getTime() - timeline.start.time.getTime()));
    skyCanvasRef.current.setDateTime(simTime);
  }, [progress, timeline]);

  // Cleanup: resume SkyCanvas time, clear tracking
  useEffect(() => {
    return () => {
      if (skyCanvasRef.current) {
        skyCanvasRef.current.setPaused(false);
        skyCanvasRef.current.clearTracking();
      }
    };
  }, []);

  if (!timeline) {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/60">
        <div className="glass-panel rounded-2xl max-w-sm w-full p-5 text-center">
          <p className="text-amber-400 text-sm mb-3">Bu sanada tutilish topilmadi.</p>
          <p className="text-slate-400 text-xs mb-4">Boshqa sana tanlang yoki Event Center orqali tanlang.</p>
          <button onClick={onClose} className="bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg px-4 py-2 text-blue-300 text-sm font-heading font-bold transition-all">
            YOPISH
          </button>
        </div>
      </div>
    );
  }

  // Calculate current phase info — look up from timeline phases
  const currentPhaseIdx = Math.min(timeline.phases.length - 1, Math.floor(progress * timeline.phases.length));
  const currentPhase = timeline.phases[currentPhaseIdx] || timeline.phases[0];
  const lunarPhases = {
    penumbral: { phase: 'Yarim soyali bosqich', text: 'Oy Yerning yarim soyasidan o‘tmoqda. Xiralashuv kuchsiz bo‘lishi mumkin.' },
    partial: { phase: 'Qisman tutilish', text: 'Oy diskining bir qismi Yerning to‘liq soyasiga kirgan.' },
    total: { phase: 'To‘liq tutilish', text: 'Oy diski butunlay Yerning to‘liq soyasiga kirgan.' },
  };
  const solarClass = KNOWN_SOLAR_ECLIPSES.find(e => e.date === eclipseDate)?.type;
  const phaseInfo = type === 'lunar'
    ? (lunarPhases[currentPhase.type] || getLunarEclipsePhaseText(currentPhase.umbralDepth || 0))
    : getSolarEclipsePhaseText(currentPhase.magnitude || 0, solarClass || currentPhase.type || 'partial');

  const handleReset = () => { setProgress(0); setIsPlaying(true); };
  const handleEnd = () => { setProgress(1); setIsPlaying(false); };
  const handleTimelineChange = (e) => {
    setProgress(parseFloat(e.target.value));
    setIsPlaying(false);
  };

  const eclipseLabel = type === 'lunar' ? '🌕 OY TUTILISHI' : '🌑 QUYOSH TUTILISHI';
  const dateLabel = formatDateUz(new Date(eclipseDate + 'T12:00:00Z'));

  return (
    <>
      {/* Simulation badge — clearly labels this as simulation */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30">
        <div className="glass-panel rounded-full px-4 py-1.5 border border-cyan-500/30 fade-in flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <p className="text-cyan-300 text-xs font-heading tracking-widest">
            🔬 SIMULYATSIYA — {eclipseLabel}
          </p>
        </div>
      </div>

      {/* Educational text — synchronized with simulation */}
      <div className="absolute top-28 left-1/2 -translate-x-1/2 z-30 max-w-md w-[90%]">
        <div className="glass-panel rounded-xl px-4 py-2 fade-in text-center">
          <p className="text-white text-sm font-heading font-bold mb-0.5">{phaseInfo.phase}</p>
          <p className="text-slate-300 text-xs leading-relaxed">{phaseInfo.text}</p>
          {timeline.globalModel && <p className="text-slate-400 text-xs mt-1">Umumjahon hodisasi modeli. Mahalliy ko‘rinish kuzatuv joyiga bog‘liq. Maksimum {(timeline.cataloguePeak || timeline.max.time).toISOString().slice(11, 16)} UTC.</p>}
        </div>
      </div>

      {/* Info button */}
      <button
        onClick={() => setShowInfo(s => !s)}
        className="absolute top-16 right-3 z-30 glass-panel w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
        title="Ilmiy izoh"
      >
        <Info className="w-4 h-4 text-cyan-400" />
      </button>

      {/* Info panel */}
      {showInfo && (
        <div className="absolute top-28 right-3 z-30 w-72 glass-panel rounded-xl p-4 fade-in">
          <h3 className="text-white font-heading font-bold text-xs mb-2">ILMIY IZOHI</h3>
          <p className="text-slate-300 text-xs leading-relaxed mb-2">
            {type === 'lunar'
              ? "Oy tutilishi Yer Quyosh va Oy orasidan o'tib, o'z soyasini Oyga tushirganda sodir bo'ladi. To'liq tutilishda Oy qizg'ish rangga kiradi — Quyosh nuri Yer atmosferasidan o'tib sinadi (Reyley effekti)."
              : "Quyosh tutilishi Oy Quyosh va Yer orasidan o'tib, Quyosh nurini Yerga yetib bormasdan to'sganda sodir bo'ladi. To'liq tutilishda Quyosh koronasi ko'rinadi."}
          </p>
          <p className="text-amber-400 text-xs">⚠️ Bu o'quv simulyatsiyasi. Haqiqiy Quyosh tutilishini ko'z bilan kuzatish xavflidir!</p>
        </div>
      )}

      {/* Bottom control bar — timeline + playback */}
      <div className="absolute bottom-16 left-0 right-0 z-30 px-4">
        <div className="glass-panel rounded-2xl p-3 fade-in">
          {/* Date and tracking info */}
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-xs">📅 {dateLabel}</p>
            <button
              onClick={() => {
                if (type === 'lunar') skyCanvasRef.current?.setTrackingObject('moon');
                else skyCanvasRef.current?.setTrackingObject('sun');
              }}
              className="flex items-center gap-1 text-cyan-400 text-xs hover:text-cyan-300 transition-colors"
            >
              <Crosshair className="w-3 h-3" />
              {type === 'lunar' ? 'Oyni kuzatish' : 'Quyoshni kuzatish'}
            </button>
          </div>

          {/* Timeline slider */}
          <input
            type="range"
            min="0"
            max="1"
            step="0.001"
            value={progress}
            onChange={handleTimelineChange}
            className="w-full accent-cyan-500 mb-2"
          />

          {/* Phase markers */}
          <div className="flex justify-between text-xs text-slate-500 mb-3">
            <span>Boshlanish</span>
            <span className={progress > 0.45 && progress < 0.55 ? 'text-cyan-400' : ''}>Maksimum</span>
            <span>Tugash</span>
          </div>

          {/* Playback controls */}
          <div className="flex items-center justify-center gap-2">
            <button onClick={handleReset} className="glass-panel w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors" title="Boshiga qaytarish">
              <SkipBack className="w-4 h-4 text-slate-300" />
            </button>
            <button
              onClick={() => setIsPlaying(p => !p)}
              className="glass-panel w-11 h-11 rounded-full flex items-center justify-center bg-cyan-500/20 border-cyan-500/30 hover:bg-cyan-500/30 transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5 text-cyan-300" /> : <Play className="w-5 h-5 text-cyan-300" />}
            </button>
            <button onClick={handleEnd} className="glass-panel w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors" title="Oxiriga o'tish">
              <SkipForward className="w-4 h-4 text-slate-300" />
            </button>

            <div className="w-px h-6 bg-white/10 mx-1" />

            {/* Speed controls */}
            {SPEEDS.map(s => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2.5 py-1 rounded-full text-xs font-heading font-bold transition-all ${
                  speed === s ? 'bg-cyan-500/30 text-cyan-300' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute bottom-3 right-3 z-30 glass-panel px-3 py-1.5 rounded-full text-xs text-slate-400 hover:text-white hover:bg-white/10 transition-all"
      >
        Simulyatsiyadan chiqish
      </button>
    </>
  );
}
