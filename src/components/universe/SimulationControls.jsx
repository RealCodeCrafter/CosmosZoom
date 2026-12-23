// SimulationControls — Global simulation clock controls (play/pause/reset/speed)
// Shared across the 3D universe scene and the 2D Solar System explorer.
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';
import { motionEngine } from '@/lib/celestialMotionEngine';

const SPEEDS = [1, 10, 100, 1000, 10000, 1000000];

function formatSpeed(s) {
  if (s >= 1000000) return '1M×';
  if (s >= 1000) return `${s / 1000}K×`;
  return `${s}×`;
}

export default function SimulationControls({ compact = false }) {
  const [, forceUpdate] = useState(0);
  const isPausedRef = useRef(motionEngine.isPaused);
  const timeScaleRef = useRef(motionEngine.timeScale);

  // Re-render when engine state changes (subscribed at ~60fps, but we only
  // need to re-render when pause/speed actually changes — check refs)
  useEffect(() => {
    const unsub = motionEngine.subscribe(() => {
      if (
        motionEngine.isPaused !== isPausedRef.current ||
        motionEngine.timeScale !== timeScaleRef.current
      ) {
        isPausedRef.current = motionEngine.isPaused;
        timeScaleRef.current = motionEngine.timeScale;
        forceUpdate((n) => n + 1);
      }
    });
    return unsub;
  }, []);

  const handleTogglePause = () => {
    motionEngine.togglePause();
    forceUpdate((n) => n + 1);
  };

  const handleSpeedChange = (speed) => {
    motionEngine.setTimeScale(speed);
    motionEngine.setPaused(false);
    forceUpdate((n) => n + 1);
  };

  const handleReset = () => {
    motionEngine.reset();
    forceUpdate((n) => n + 1);
  };

  const isPaused = motionEngine.isPaused;
  const timeScale = motionEngine.timeScale;

  if (compact) {
    // Compact mode for the 3D scene — smaller, fits in the top bar
    return (
      <div className="glass-panel rounded-full px-2.5 py-1.5 flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={handleTogglePause}
          className="w-7 h-7 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors"
          title={isPaused ? 'Simulyatsiyani boshlash / Play' : 'Simulyatsiyani to‘xtatish / Pause'}
          aria-label={isPaused ? 'Simulyatsiyani boshlash / Play' : 'Simulyatsiyani to‘xtatish / Pause'}
        >
          {isPaused ? (
            <Play className="w-3.5 h-3.5 text-blue-400" fill="currentColor" />
          ) : (
            <Pause className="w-3.5 h-3.5 text-blue-400" fill="currentColor" />
          )}
        </button>
        <button
          onClick={handleReset}
          className="w-7 h-7 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors"
          title="Vaqtni qayta o‘rnatish / Reset time"
          aria-label="Vaqtni qayta o‘rnatish / Reset time"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
        </button>
        <div className="w-px h-4 bg-white/10" />
        <div className="flex items-center gap-0.5">
          {SPEEDS.map((speed) => (
            <button
              key={speed}
              onClick={() => handleSpeedChange(speed)}
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-heading font-bold transition-all ${
                timeScale === speed && !isPaused
                  ? 'bg-blue-500/30 text-blue-300 border border-blue-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {formatSpeed(speed)}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Full mode for the Solar System explorer
  return (
    <div className="glass-panel rounded-full px-3 py-2 flex items-center gap-2">
      <button
        onClick={handleTogglePause}
        className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors"
        title={isPaused ? 'Boshlash / Play' : 'To‘xtatish / Pause'}
        aria-label={isPaused ? 'Boshlash / Play' : 'To‘xtatish / Pause'}
      >
        {isPaused ? (
          <Play className="w-4 h-4 text-blue-400" fill="currentColor" />
        ) : (
          <Pause className="w-4 h-4 text-blue-400" fill="currentColor" />
        )}
      </button>
      <button
        onClick={handleReset}
        className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors"
        title="Vaqtni boshiga qaytarish / Reset time" aria-label="Vaqtni boshiga qaytarish / Reset time"
      >
        <RotateCcw className="w-4 h-4 text-slate-400" />
      </button>
      <div className="w-px h-5 bg-white/10" />
      <div className="flex items-center gap-1">
        {SPEEDS.map((speed) => (
          <button
            key={speed}
            onClick={() => handleSpeedChange(speed)}
            className={`px-2 py-1 rounded-full text-xs font-heading font-bold transition-all ${
              timeScale === speed && !isPaused
                ? 'bg-blue-500/30 text-blue-300 border border-blue-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {formatSpeed(speed)}
          </button>
        ))}
      </div>
      <div className="w-px h-5 bg-white/10" />
      <div className="flex items-center gap-1 text-slate-500">
        <Clock className="w-3 h-3" />
        <span className="text-xs font-body">
          {isPaused ? 'Paused' : `${formatSpeed(timeScale)}`}
        </span>
      </div>
    </div>
  );
}
