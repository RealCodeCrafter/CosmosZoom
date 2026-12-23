import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Volume1 } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

export default function AudioControls({ onAnyClick }) {
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [showSlider, setShowSlider] = useState(false);
  const [started, setStarted] = useState(false);

  const handleFirstInteraction = () => {
    if (started) return;
    audioEngine.init();
    audioEngine.resume();
    audioEngine.startAmbient();
    setStarted(true);
    if (onAnyClick) onAnyClick();
  };

  // Attach a one-time listener to start audio on any user gesture
  useEffect(() => {
    const handler = () => handleFirstInteraction();
    window.addEventListener('click', handler, { once: true });
    window.addEventListener('touchstart', handler, { once: true });
    return () => {
      window.removeEventListener('click', handler);
      window.removeEventListener('touchstart', handler);
    };
  }, [started]);

  const handleToggleMute = (e) => {
    e.stopPropagation();
    if (!started) { handleFirstInteraction(); return; }
    const m = audioEngine.toggleMute();
    setMuted(m);
  };

  const handleVolumeChange = (e) => {
    e.stopPropagation();
    handleFirstInteraction();
    const v = parseFloat(e.target.value);
    setVolume(v);
    audioEngine.setVolume(v);
    if (muted && v > 0) {
      setMuted(false);
      audioEngine._muted = false;
    }
  };

  const silent = !started || muted || volume === 0;
  const Icon = silent ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const label = !started
    ? 'Ovozni boshlash / Start audio'
    : muted ? 'Ovozni yoqish / Unmute' : 'Ovozni o‘chirish / Mute';

  return (
    <div
      className="relative pointer-events-auto"
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      <button
        onClick={handleToggleMute}
        className="glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-white/10 transition-all"
        title={label}
        aria-label={label}
      >
        <Icon className={`w-4 h-4 ${silent ? 'text-slate-500' : 'text-blue-400'}`} />
      </button>

      {showSlider && (
        <div className="absolute top-12 right-0 z-30 glass-panel rounded-2xl p-3 fade-in border border-blue-500/20 w-36">
          <div className="flex items-center gap-2">
            <Volume1 className="w-3 h-3 text-slate-400" />
            <input
              type="range" aria-label="Ovoz balandligi / Volume"
              min="0"
              max="1"
              step="0.05"
              value={muted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-full h-1 accent-blue-400 cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <p className="text-xs text-slate-500 text-center mt-1.5 font-body">
            {Math.round((muted ? 0 : volume) * 100)}%
          </p>
        </div>
      )}
    </div>
  );
}
