// EventCalendar — Astronomical event timeline/calendar
// Shows upcoming meteor showers, eclipses, solstices, and equinoxes.
// Selecting an event sets the simulation date/time.

import React, { useMemo, useState } from 'react';
import { X, Calendar as CalIcon } from 'lucide-react';

import { ALL_EVENTS, formatDateUz } from '../../data/observatoryCalendar';

const EVENT_ICONS = {
  meteor: '☄️',
  solar: '🌑',
  lunar: '🌕',
  season: '🌿',
};

const EVENT_COLORS = {
  meteor: 'text-amber-400',
  solar: 'text-orange-400',
  lunar: 'text-blue-300',
  season: 'text-green-400',
};

export default function EventCalendar({ dateTime, onClose, onSetDateTime }) {
  const [filter, setFilter] = useState('all');

  // Filter events: show upcoming (after current date) + a few past
  const now = dateTime.getTime();
  const events = useMemo(() => {
    let filtered = ALL_EVENTS;
    if (filter !== 'all') {
      filtered = ALL_EVENTS.filter(e => e.type === filter);
    }
    return filtered.filter(e => {
      const eventTime = new Date(`${e.date}T${e.time}:00Z`).getTime();
      return eventTime > now - 30 * 86400000; // show events from 30 days ago onward
    }).slice(0, 40);
  }, [filter, now]);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/60">
      <div className="glass-panel rounded-2xl max-w-md w-full max-h-[85vh] overflow-y-auto fade-in">
        <div className="h-0.5 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalIcon className="w-5 h-5 text-purple-400" />
              <h2 className="text-white font-heading font-bold text-sm">ASTRONOMIK HODISALAR KALENDARI</h2>
            </div>
            <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Filter tabs */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {[
              { id: 'all', label: 'Hammasi' },
              { id: 'meteor', label: '☄️ Meteorlar' },
              { id: 'solar', label: '🌑 Quyosh' },
              { id: 'lunar', label: '🌕 Oy' },
              { id: 'season', label: '🌿 Fasllar' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                  filter === f.id ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-white/5 text-slate-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Event list */}
          <div className="space-y-2">
            {events.map((e, i) => {
              const eventDate = new Date(`${e.date}T${e.time}:00Z`);
              const isPast = eventDate.getTime() < now;
              const isUpcoming = eventDate.getTime() > now && eventDate.getTime() < now + 7 * 86400000;
              return (
                <button
                  key={i}
                  onClick={() => {
                    onSetDateTime(eventDate);
                    onClose();
                  }}
                  className={`w-full rounded-xl p-3 text-left transition-all ${
                    isUpcoming ? 'bg-purple-500/10 border border-purple-500/20' : 'bg-white/3 hover:bg-white/5'
                  } ${isPast ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg flex-shrink-0">{EVENT_ICONS[e.type]}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${EVENT_COLORS[e.type]}`}>{e.name}</p>
                      <p className="text-xs text-slate-500 truncate">{e.desc}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-slate-300">{formatDateUz(eventDate)} {e.approximate ? "· taxminiy kun" : e.time + " UTC"}</p>
                      {isUpcoming && <p className="text-xs text-purple-400">yaqin</p>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {events.length === 0 && (
            <div className="text-center py-6 text-slate-500 text-sm">
              Tanlangan davrda hodisalar topilmadi.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
