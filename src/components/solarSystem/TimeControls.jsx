// TimeControls — Simulation speed and pause controls for the Solar System
import React from 'react';
import { Pause, Play, Rewind, FastForward } from 'lucide-react';

const SPEEDS = [1, 10, 100, 1000];

export default function TimeControls({ timeSpeed, isPaused, onSpeedChange, onTogglePause }) {
  return (
    <div className="glass-panel rounded-full px-3 py-2 flex items-center gap-2">
      <button
        onClick={onTogglePause}
        className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors"
        title={isPaused ? 'Play' : 'Pause'}
      >
        {isPaused ? (
          <Play className="w-4 h-4 text-blue-400" fill="currentColor" />
        ) : (
          <Pause className="w-4 h-4 text-blue-400" fill="currentColor" />
        )}
      </button>

      <div className="w-px h-5 bg-white/10" />

      <div className="flex items-center gap-1">
        {SPEEDS.map(speed => (
          <button
            key={speed}
            onClick={() => onSpeedChange(speed)}
            className={`px-2 py-1 rounded-full text-xs font-heading font-bold transition-all ${
              timeSpeed === speed && !isPaused
                ? 'bg-blue-500/30 text-blue-300 border border-blue-500/40'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {speed}×
          </button>
        ))}
      </div>

      <div className="w-px h-5 bg-white/10" />

      <div className="flex items-center gap-1 text-slate-500">
        <Rewind className="w-3 h-3" />
        <span className="text-xs font-body">Time</span>
        <FastForward className="w-3 h-3" />
      </div>
    </div>
  );
}