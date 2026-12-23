// TonightPanel — "Bugun osmonda nimalarni ko'rish mumkin?"
// Analyzes the current date/time and observer location to show:
// Moon phase, visible planets, active meteor showers, upcoming eclipses, Sun rise/set.
// Presented as an educational observation assistant in Uzbek.

import React, { useMemo } from 'react';
import { X, Moon, Sun, Sparkles, AlertTriangle, Eye, Compass } from 'lucide-react';
import {
  dateToJD, lst, moonPhase,
  planetPosition, equatorialToHorizontal,
} from '../../lib/skyAstronomy';
import { METEOR_SHOWERS, getShowerActivity } from '../../data/solarSystem/astronomicalEvents';

import { ECLIPSES } from '../../data/observatoryCalendar';
import { localInput, sunRiseSet } from '../../lib/observerTime';

const PLANET_IDS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

export default function TonightPanel({ dateTime, location, onClose, onSetDateTime }) {
  const data = useMemo(() => {
    const jd = dateToJD(dateTime);
    const lstHours = lst(jd, location.lon);
    const phase = moonPhase(jd);
    // Visible planets
    const planets = PLANET_IDS.map(pid => {
      const planet = planetPosition(pid, jd);
      if (!planet) return null;
      const altAz = equatorialToHorizontal(planet.ra, planet.dec, location.lat, lstHours);
      return { ...planet, id: pid, altAz };
    }).filter(p => p && p.altAz.alt > 0);

    // Active meteor showers
    const dayOfYear = Math.floor((dateTime - Date.UTC(dateTime.getUTCFullYear(), 0, 1)) / 86400000) + 1;
    const showers = METEOR_SHOWERS.map(s => ({
      ...s,
      activity: getShowerActivity(s, dayOfYear),
    })).filter(s => s.activity > 0.1);

    return { phase, planets, showers };
  }, [dateTime, location]);
  const localDay = localInput(dateTime, location.timeZone).slice(0, 10);
  const { rise, set } = useMemo(() => sunRiseSet(dateTime, location), [localDay, location]);
  const formatTime = instant => instant ? localInput(instant, location.timeZone).slice(11) : '—';
  const now = dateTime.getTime();
  const eclipses = ECLIPSES.map(e => ({ ...e, instant: new Date(e.date + 'T' + e.time + ':00Z') }))
    .filter(e => +e.instant >= now && +e.instant < now + 60 * 86400000);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/60">
      <div className="glass-panel rounded-2xl max-w-md w-full max-h-[85vh] overflow-y-auto fade-in">
        <div className="h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-cyan-400" />
              <h2 className="text-white font-heading font-bold text-sm">BUGUN OSMONDA NIMA KO'RINADI?</h2>
            </div>
            <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            📍 {location.name} · 📅 {localDay}
          </p>

          {/* Sun rise/set */}
          <div className="bg-white/3 rounded-xl p-3 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-heading text-amber-300">QUYOSH</span>
              <span className="text-[10px] text-slate-500 ml-auto">mahalliy vaqt · {location.timeZone}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-300">
              <span>Chiqish: <span className="text-amber-400">{formatTime(rise)}</span></span>
              <span>Botish: <span className="text-amber-400">{formatTime(set)}</span></span>
            </div>
          </div>

          {/* Moon phase */}
          <div className="bg-white/3 rounded-xl p-3 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <Moon className="w-4 h-4 text-blue-300" />
              <span className="text-sm font-heading text-blue-300">OY</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-lg">
                {data.phase.illuminatedFraction > 0.99 ? '🌕' :
                 data.phase.illuminatedFraction < 0.02 ? '🌑' :
                 data.phase.isWaxing ?
                   (data.phase.illuminatedFraction < 0.5 ? '🌒' : '🌔') :
                   (data.phase.illuminatedFraction < 0.5 ? '🌘' : '🌖')}
              </div>
              <div>
                <p className="text-sm text-white">{data.phase.phaseName}</p>
                <p className="text-xs text-slate-400">Yoritilgan: {(data.phase.illuminatedFraction * 100).toFixed(0)}%</p>
              </div>
            </div>
          </div>

          {/* Visible planets */}
          {data.planets.length > 0 && (
            <div className="bg-white/3 rounded-xl p-3 mb-3">
              <div className="flex items-center gap-2 mb-2">
                <Compass className="w-4 h-4 text-green-400" />
                <span className="text-sm font-heading text-green-300">KO'RINADIGAN SAYYORALAR</span>
              </div>
              <div className="space-y-1.5">
                {data.planets.map(p => (
                  <div key={p.id} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: p.color }} />
                    <span className="text-white flex-1">{p.name}</span>
                    <span className="text-slate-400">bal. {p.altAz.alt.toFixed(0)}°</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active meteor showers */}
          {data.showers.length > 0 && (
            <div className="bg-white/3 rounded-xl p-3 mb-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-heading text-amber-300">FAOL METEOR YOMG'IRLARI</span>
              </div>
              <div className="space-y-1.5">
                {data.showers.map(s => (
                  <div key={s.id} className="flex items-center gap-2 text-xs">
                    <span className="text-white flex-1">{s.name}</span>
                    <span className="text-amber-400">{(s.activity * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming eclipses */}
          {eclipses.length > 0 && (
            <div className="bg-white/3 rounded-xl p-3 mb-3 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-heading text-amber-300">DUNYO BO‘YICHA YAQIN TUTILISHLAR</span>
              </div>
              <div className="space-y-1.5">
                {eclipses.slice(0, 3).map((e, i) => (
                  <button
                    key={i}
                    onClick={() => onSetDateTime(e.instant)}
                    className="w-full flex items-center gap-2 text-xs hover:bg-white/5 rounded-lg p-1.5 transition-colors text-left"
                  >
                    <span className="text-lg">{e.type === 'solar' ? '🌑' : '🌕'}</span>
                    <span className="text-white flex-1">
                      {e.name}
                    </span>
                    <span className="text-slate-400">{localInput(e.instant, location.timeZone).replace('T', ' ')}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {data.planets.length === 0 && data.showers.length === 0 && eclipses.length === 0 && (
            <div className="text-center py-6 text-slate-500 text-sm">
              Hozircha ayniqsa hodisalar ko'rinmayapti. Vaqtni o'zgartirib ko'ring!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
