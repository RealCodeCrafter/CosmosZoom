import React, { useState } from 'react';
import { Navigation, ZoomIn, ZoomOut, Crosshair, HelpCircle, X } from 'lucide-react';
import { useTranslation } from '../../lib/translations';

export default function ControlsHUD({ isFreeFlight, onToggleFreeFlight, onZoomIn, onZoomOut, lang = 'en' }) {
  const [showHelp, setShowHelp] = useState(false);
  const t = useTranslation(lang);
  const help = Array.isArray(t.helpControls) ? t.helpControls : [];

  return (
    <div className="flex flex-col gap-2 items-end">
      {/* Controls */}
      <div className="flex gap-2">
        {/* Zoom in */}
        <button
          onClick={onZoomIn}
          className="glass-panel w-9 h-9 rounded-full flex items-center justify-center hover:bg-blue-500/20 transition-colors glow-blue"
          title={t.zoomIn}
          aria-label={t.zoomIn}
        >
          <ZoomIn className="w-4 h-4 text-blue-400" />
        </button>

        {/* Zoom out */}
        <button
          onClick={onZoomOut}
          className="glass-panel w-9 h-9 rounded-full flex items-center justify-center hover:bg-blue-500/20 transition-colors glow-blue"
          title={t.zoomOut}
          aria-label={t.zoomOut}
        >
          <ZoomOut className="w-4 h-4 text-blue-400" />
        </button>

        {/* Free flight toggle */}
        <button
          onClick={onToggleFreeFlight}
          className={`glass-panel px-3 h-9 rounded-full flex items-center gap-2 transition-all ${
            isFreeFlight
              ? 'bg-amber-500/20 border-amber-500/40 glow-amber'
              : 'hover:bg-white/5'
          }`}
          title={t.freeFlightMode}
        >
          {isFreeFlight ? (
            <Crosshair className="w-4 h-4 text-amber-400" />
          ) : (
            <Navigation className="w-4 h-4 text-slate-400" />
          )}
          <span className={`text-xs font-heading ${isFreeFlight ? 'text-amber-400' : 'text-slate-400'}`}>
            {isFreeFlight ? (t.freeFlightShort || 'FREE FLIGHT') : (t.orbit || 'ORBIT')}
          </span>
        </button>

        {/* Help */}
        <button
          onClick={() => setShowHelp(!showHelp)}
          aria-label={t.controls}
          title={t.controls}
          className="glass-panel w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors"
        >
          {showHelp ? <X className="w-4 h-4 text-slate-400" /> : <HelpCircle className="w-4 h-4 text-slate-500" />}
        </button>
      </div>

      {/* Help panel */}
      {showHelp && (
        <div className="glass-panel rounded-2xl p-4 text-xs text-slate-400 space-y-2 fade-in min-w-52">
          <p className="text-white font-heading font-semibold text-xs mb-3 tracking-wide uppercase">{t.controls}</p>
          <div className="space-y-1.5">
            {help.map(({ key, action }) => (
              <div key={key} className="flex justify-between gap-4">
                <span>{key}</span>
                <span className="text-slate-300 text-right">{action}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}