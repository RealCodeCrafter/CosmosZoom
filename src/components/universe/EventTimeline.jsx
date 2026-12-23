// EventTimeline — visual stage progression for an active cosmic event
import React from 'react';
import { getEventType } from '@/data/cosmicEventTypes';

export default function EventTimeline({ eventType, progress, lang = 'en' }) {
  const def = getEventType(eventType);
  if (!def) return null;

  return (
    <div className="space-y-2">
      {/* Stage labels */}
      <div className="flex justify-between items-center gap-1">
        {def.stages.map((stage, i) => {
          const isActive = progress >= stage.range[0] && progress < stage.range[1];
          const isPast = progress >= stage.range[1];
          return (
            <div key={stage.id} className="flex flex-col items-center flex-1 min-w-0">
              <div className={`w-2 h-2 rounded-full transition-all ${
                isActive ? 'bg-blue-400 scale-150 shadow-[0_0_8px_rgba(59,130,246,0.8)]' :
                isPast ? 'bg-blue-400/40' : 'bg-white/10'
              }`} />
              <span className={`text-[8px] mt-1 text-center leading-tight truncate w-full ${
                isActive ? 'text-blue-300 font-bold' : 'text-slate-500'
              }`}>
                {(stage.label[lang] || stage.label.en).split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>
      {/* Progress bar */}
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-300"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}