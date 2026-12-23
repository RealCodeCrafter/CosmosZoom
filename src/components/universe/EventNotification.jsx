// EventNotification — subtle non-intrusive toast when a cosmic event starts/stops
import React, { useEffect, useState } from 'react';
import { cosmicEventEngine } from '@/lib/cosmicEventEngine';
import { getEventType } from '@/data/cosmicEventTypes';

export default function EventNotification({ lang = 'en' }) {
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const unsub = cosmicEventEngine.subscribe((event, type) => {
      if (type === 'start' && event) {
        const def = getEventType(event.eventType);
        if (def) {
          setNotification({
            icon: def.icon,
            label: def.label[lang] || def.label.en,
            sourceName: event.sourceObject?.name || '',
            id: Date.now(),
          });
          // Auto-dismiss after 4 seconds
          setTimeout(() => setNotification(n => (n && n.id === Date.now() ? null : n)), 4000);
        }
      } else if (type === 'stop') {
        setNotification(null);
      }
    });
    return unsub;
  }, [lang]);

  if (!notification) return null;

  const text = lang === 'uz'
    ? `${notification.label} simulyatsiyasi boshlandi`
    : `${notification.label} simulation started`;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none fade-in">
      <div className="glass-panel rounded-full px-4 py-2 flex items-center gap-2.5 border border-blue-500/30 glow-blue">
        <span className="text-base">{notification.icon}</span>
        <div className="flex flex-col">
          <span className="text-[10px] text-blue-400 font-heading font-bold uppercase tracking-widest">
            {lang === 'uz' ? 'Kosmik hodisa' : 'Cosmic event'}
          </span>
          <span className="text-xs text-white font-medium">
            {text}
          </span>
        </div>
      </div>
    </div>
  );
}