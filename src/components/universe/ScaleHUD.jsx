import React from 'react';
import { SCALE_ZONES } from '../../data/cosmicObjects';
import { useTranslation } from '../../lib/translations';

export default function ScaleHUD({ currentZone, zoomLevel, lang = 'en' }) {
  const t = useTranslation(lang);
  const zoneIdx = Math.max(0, SCALE_ZONES.findIndex(z => z.id === currentZone));
  const zone = SCALE_ZONES[zoneIdx] || SCALE_ZONES[0];
  const [label, description] = (t.zones && t.zones[zoneIdx]) || [zone.label, zone.description];

  const totalZones = SCALE_ZONES.length;
  const progress = Math.min(100, Math.max(0, ((zoomLevel || 0) / 11) * 100));

  return (
    <div className="glass-panel rounded-2xl px-4 py-3 w-[min(18rem,calc(100vw-2rem))]">
      {/* Zone label + step counter (e.g. 3 / 12) */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <p
          className="text-xs font-heading font-bold tracking-widest truncate"
          style={{ color: zone.color, textShadow: `0 0 10px ${zone.color}` }}
        >
          {label}
        </p>
        <span className="text-slate-500 text-xs font-mono flex-shrink-0">
          {zoneIdx + 1} / {totalZones}
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative w-full h-1.5 bg-white/5 rounded-full mb-2 overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            background: `linear-gradient(90deg, #3B82F6, ${zone.color})`,
            boxShadow: `0 0 8px ${zone.color}`,
          }}
        />
        {SCALE_ZONES.map((z, i) => (
          <div
            key={z.id}
            className="absolute top-0 w-px h-full bg-white/20"
            style={{ left: `${(i / totalZones) * 100}%` }}
          />
        ))}
      </div>

      <div className="flex justify-between text-slate-600 text-xs">
        <span>{t.earthLabel || 'Earth'}</span>
        <span>{t.universeLabel || 'Universe'}</span>
      </div>

      <p className="text-slate-400 text-xs mt-2 leading-relaxed">{description}</p>
    </div>
  );
}
