// EventCenter — "ASTRONOMIK HODISALAR" — integrated event center
// Shows event categories with "Real Time" vs "Simulation" buttons.
// Includes "I want to see..." shortcuts for immediate simulation.
// Students NEVER have to wait — simulation is always available.

import React, { useState, useMemo } from 'react';
import { X, Play, Sparkles } from 'lucide-react';
import {
  KNOWN_LUNAR_ECLIPSES, KNOWN_SOLAR_ECLIPSES,
  checkSolarEclipse, checkLunarEclipse, dateToJD, moonPhase,
} from '../../lib/skyAstronomy';
import { METEOR_SHOWERS, getShowerActivity } from '../../data/solarSystem/astronomicalEvents';

export default function EventCenter({ dateTime, location, onClose, onSimulateEclipse, onSimulateMeteorShower, onWatchRealTime }) {
  const [category, setCategory] = useState('shortcuts');

  const jd = dateToJD(dateTime);
  const dayOfYear = Math.floor((dateTime - Date.UTC(dateTime.getUTCFullYear(), 0, 1)) / 86400000) + 1;

  // Check what's active right now
  const activeShowers = useMemo(() => {
    return METEOR_SHOWERS.map(s => ({ ...s, activity: getShowerActivity(s, dayOfYear) })).filter(s => s.activity > 0.3);
  }, [dayOfYear]);

  const currentSolarEclipse = useMemo(() => {
    const e = checkSolarEclipse(jd, location.lat, location.lon);
    return e.isEclipse && e.magnitude > 0.1 ? e : null;
  }, [jd, location]);

  const currentLunarEclipse = useMemo(() => {
    const e = checkLunarEclipse(jd, location.lat, location.lon);
    return e.isEclipse && e.umbralDepth > 0.1 ? e : null;
  }, [jd, location]);

  const phase = useMemo(() => moonPhase(jd), [jd]);

  const handleShortcut = (type) => {
    if (type === 'lunar') {
      onSimulateEclipse('lunar', KNOWN_LUNAR_ECLIPSES[0].date);
    } else if (type === 'solar') {
      onSimulateEclipse('solar', KNOWN_SOLAR_ECLIPSES[2].date); // 2026-08-12 total
    } else if (type === 'meteor') {
      onSimulateMeteorShower('perseids');
    }
    onClose();
  };

  const categories = [
    { id: 'shortcuts', label: 'Tezkor', icon: '⚡' },
    { id: 'meteor', label: 'Meteorlar', icon: '☄️' },
    { id: 'solar', label: 'Quyosh', icon: '🌑' },
    { id: 'lunar', label: 'Oy', icon: '🌕' },
    { id: 'moon', label: 'Oy fazalari', icon: '🌙' },
  ];

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/60">
      <div className="glass-panel rounded-2xl max-w-md w-full max-h-[85vh] overflow-y-auto fade-in">
        <div className="h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <h2 className="text-white font-heading font-bold text-sm">ASTRONOMIK HODISALAR</h2>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Category tabs */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                  category === c.id ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-slate-400'
                }`}
              >
                {c.icon} {c.label}
              </button>
            ))}
          </div>

          {/* ─── Shortcuts: "I want to see..." ─── */}
          {category === 'shortcuts' && (
            <div className="space-y-2">
              <p className="text-slate-400 text-xs mb-2">Men ko'rmoqchiman:</p>
              <button
                onClick={() => handleShortcut('lunar')}
                className="w-full glass-panel rounded-xl p-3 flex items-center gap-3 hover:bg-blue-500/10 transition-all text-left border border-blue-500/20"
              >
                <span className="text-2xl">🌕</span>
                <div className="flex-1">
                  <p className="text-white text-sm font-heading font-bold">OY TUTILISHINI</p>
                  <p className="text-slate-400 text-xs">Hoziroq simulyatsiya qilish</p>
                </div>
                <Play className="w-4 h-4 text-blue-400" />
              </button>
              <button
                onClick={() => handleShortcut('solar')}
                className="w-full glass-panel rounded-xl p-3 flex items-center gap-3 hover:bg-orange-500/10 transition-all text-left border border-orange-500/20"
              >
                <span className="text-2xl">🌑</span>
                <div className="flex-1">
                  <p className="text-white text-sm font-heading font-bold">QUYOSH TUTILISHINI</p>
                  <p className="text-slate-400 text-xs">Hoziroq simulyatsiya qilish</p>
                </div>
                <Play className="w-4 h-4 text-orange-400" />
              </button>
              <button
                onClick={() => handleShortcut('meteor')}
                className="w-full glass-panel rounded-xl p-3 flex items-center gap-3 hover:bg-amber-500/10 transition-all text-left border border-amber-500/20"
              >
                <span className="text-2xl">☄️</span>
                <div className="flex-1">
                  <p className="text-white text-sm font-heading font-bold">METEOR YOMG'IRINI</p>
                  <p className="text-slate-400 text-xs">Hoziroq simulyatsiya qilish</p>
                </div>
                <Play className="w-4 h-4 text-amber-400" />
              </button>

              {/* Current status */}
              <div className="mt-4 pt-3 border-t border-white/5">
                <p className="text-slate-400 text-xs mb-2">Hozirgi holat:</p>
                {activeShowers.length > 0 && (
                  <p className="text-green-400 text-xs">🟢 Faol meteor yomg'iri: {activeShowers[0].name}</p>
                )}
                {currentSolarEclipse && (
                  <p className="text-orange-400 text-xs">🟠 Hozir quyosh tutilishi davom etmoqda</p>
                )}
                {currentLunarEclipse && (
                  <p className="text-blue-400 text-xs">🔵 Hozir oy tutilishi davom etmoqda</p>
                )}
                {!activeShowers.length && !currentSolarEclipse && !currentLunarEclipse && (
                  <p className="text-slate-500 text-xs">⚪ Hozir maxsus hodisa yo'q — simulyatsiyani boshlang!</p>
                )}
              </div>
            </div>
          )}

          {/* ─── Meteor showers ─── */}
          {category === 'meteor' && (
            <div className="space-y-2">
              {METEOR_SHOWERS.map(shower => {
                const activity = getShowerActivity(shower, dayOfYear);
                const isActive = activity > 0.3;
                return (
                  <div key={shower.id} className="glass-panel rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-white text-sm font-heading font-bold">{shower.name}</p>
                      {isActive
                        ? <span className="text-green-400 text-xs">🟢 HOZIR FAOL</span>
                        : <span className="text-slate-500 text-xs">⚪ Hozir faol emas</span>}
                    </div>
                    <p className="text-slate-400 text-xs mb-2">{shower.parentBody} · Radiant: {shower.radiantConstellation}</p>
                    <div className="flex gap-2">
                      {isActive && (
                        <button
                          onClick={() => { onWatchRealTime(); onClose(); }}
                          className="flex-1 bg-green-500/15 hover:bg-green-500/25 border border-green-500/30 rounded-lg px-3 py-1.5 text-green-300 text-xs font-bold transition-all"
                        >
                          🟢 REAL VAQTDA
                        </button>
                      )}
                      <button
                        onClick={() => { onSimulateMeteorShower(shower.id); onClose(); }}
                        className="flex-1 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-lg px-3 py-1.5 text-amber-300 text-xs font-bold transition-all"
                      >
                        🔵 SIMULYATSIYA
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ─── Solar eclipses ─── */}
          {category === 'solar' && (
            <div className="space-y-2">
              {currentSolarEclipse && (
                <div className="glass-panel rounded-xl p-3 border border-orange-500/20">
                  <p className="text-orange-400 text-xs font-bold mb-1">🟠 HOZIR DAVOM ETMOQDA</p>
                  <button
                    onClick={() => { onWatchRealTime(); onClose(); }}
                    className="w-full bg-green-500/15 hover:bg-green-500/25 border border-green-500/30 rounded-lg px-3 py-1.5 text-green-300 text-xs font-bold transition-all"
                  >
                    🟢 REAL VAQTDA KUZATISH
                  </button>
                </div>
              )}
              {KNOWN_SOLAR_ECLIPSES.map(e => (
                <div key={e.date} className="glass-panel rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-white text-sm font-heading font-bold">{e.name}</p>
                    <span className={`text-xs ${e.type === 'total' ? 'text-orange-400' : e.type === 'annular' ? 'text-amber-400' : 'text-slate-400'}`}>
                      {e.type === 'total' ? 'To\'liq' : e.type === 'annular' ? 'Halqasimon' : 'Qisman'}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mb-2">📅 {new Date(e.date + 'T12:00:00Z').toLocaleDateString('uz', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <button
                    onClick={() => { onSimulateEclipse('solar', e.date); onClose(); }}
                    className="w-full bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 rounded-lg px-3 py-1.5 text-orange-300 text-xs font-bold transition-all"
                  >
                    🔵 SIMULYATSIYANI BOSHLASH
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ─── Lunar eclipses ─── */}
          {category === 'lunar' && (
            <div className="space-y-2">
              {currentLunarEclipse && (
                <div className="glass-panel rounded-xl p-3 border border-blue-500/20">
                  <p className="text-blue-400 text-xs font-bold mb-1">🔵 HOZIR DAVOM ETMOQDA</p>
                  <button
                    onClick={() => { onWatchRealTime(); onClose(); }}
                    className="w-full bg-green-500/15 hover:bg-green-500/25 border border-green-500/30 rounded-lg px-3 py-1.5 text-green-300 text-xs font-bold transition-all"
                  >
                    🟢 REAL VAQTDA KUZATISH
                  </button>
                </div>
              )}
              {KNOWN_LUNAR_ECLIPSES.map(e => (
                <div key={e.date} className="glass-panel rounded-xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-white text-sm font-heading font-bold">{e.name}</p>
                    <span className={`text-xs ${e.type === 'total' ? 'text-blue-400' : 'text-slate-400'}`}>
                      {e.type === 'total' ? 'To\'liq' : 'Qisman'}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mb-2">📅 {new Date(e.date + 'T12:00:00Z').toLocaleDateString('uz', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <button
                    onClick={() => { onSimulateEclipse('lunar', e.date); onClose(); }}
                    className="w-full bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 rounded-lg px-3 py-1.5 text-blue-300 text-xs font-bold transition-all"
                  >
                    🔵 SIMULYATSIYANI BOSHLASH
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ─── Moon phases ─── */}
          {category === 'moon' && (
            <div className="glass-panel rounded-xl p-4 text-center">
              <div className="text-4xl mb-2">
                {phase.illuminatedFraction > 0.99 ? '🌕' :
                 phase.illuminatedFraction < 0.02 ? '🌑' :
                 phase.isWaxing ?
                   (phase.illuminatedFraction < 0.5 ? '🌒' : '🌔') :
                   (phase.illuminatedFraction < 0.5 ? '🌘' : '🌖')}
              </div>
              <p className="text-white text-sm font-heading font-bold mb-1">{phase.phaseName}</p>
              <p className="text-slate-400 text-xs">Yoritilgan: {(phase.illuminatedFraction * 100).toFixed(0)}%</p>
              <p className="text-slate-500 text-xs mt-2">Oy fazalari 29.5 kunda takrorlanadi.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
