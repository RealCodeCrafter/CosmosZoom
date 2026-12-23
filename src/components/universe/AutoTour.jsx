import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, X } from 'lucide-react';
import { findObjectById } from '../../data/cosmicObjects';
import { useTranslation } from '../../lib/translations';

// The guided tour stops — object id + narration text + dwell time (ms)
export const TOUR_STOPS = [
  {
    id: 'earth',
    title: 'Home — Planet Earth',
    narration: 'Our journey begins on Earth — the only known world harboring life. From up here you can see the blue oceans that cover 71% of the surface and the thin veil of atmosphere protecting all life below.',
    dwell: 8000,
    emoji: '🌍',
  },
  {
    id: 'moon',
    title: 'The Moon',
    narration: 'Just 384,400 km away, our Moon stabilizes Earth\'s axial tilt and drives the ocean tides. Twelve humans have walked its dusty surface — the last in 1972.',
    dwell: 7000,
    emoji: '🌕',
  },
  {
    id: 'sun',
    title: 'The Sun',
    narration: 'The Sun contains 99.86% of all mass in the Solar System. Its core fuses 600 million tonnes of hydrogen into helium every second — the energy that drives all life on Earth.',
    dwell: 8000,
    emoji: '☀️',
  },
  {
    id: 'saturn',
    title: 'Saturn\'s Rings',
    narration: 'Saturn\'s ring system stretches 282,000 km wide yet averages only 20 metres thick. Made of countless ice and rock particles, they are one of the most spectacular sights in the Solar System.',
    dwell: 9000,
    emoji: '🪐',
  },
  {
    id: 'neptune',
    title: 'Neptune — Edge of the Solar System',
    narration: 'At 4.5 billion km from the Sun, Neptune marks the outer boundary of our planetary system. Its winds reach 2,100 km/h — the fastest of any planet — and a single year lasts 165 Earth years.',
    dwell: 7000,
    emoji: '💙',
  },
  {
    id: 'proxima-centauri',
    title: 'Proxima Centauri',
    narration: 'The nearest star to our Sun, 4.24 light-years away. Even at the speed of light, the journey would take over four years. It hosts a planet in its habitable zone — Proxima b.',
    dwell: 8000,
    emoji: '⭐',
  },
  {
    id: 'betelgeuse',
    title: 'Betelgeuse — A Dying Giant',
    narration: 'This red supergiant is so enormous it would swallow Jupiter\'s orbit if placed at our Sun. It is a dying star that will explode as a brilliant supernova within the next 100,000 years.',
    dwell: 8000,
    emoji: '🔴',
  },
  {
    id: 'sagittarius-a',
    title: 'Sagittarius A* — Galactic Core',
    narration: 'At the heart of the Milky Way lurks a supermassive black hole 4 million times the mass of our Sun. In 2022 the Event Horizon Telescope captured its first image — a glowing ring of light around infinite darkness.',
    dwell: 9000,
    emoji: '🌀',
  },
  {
    id: 'pillars-of-creation',
    title: 'Pillars of Creation',
    narration: 'Inside these towering columns of gas and dust, new stars are being born right now. Immortalised by Hubble in 1995 and re-revealed by the James Webb Space Telescope in 2022, they stand 5 light-years tall.',
    dwell: 9000,
    emoji: '✨',
  },
  {
    id: 'orion-nebula',
    title: 'Orion Nebula — Star Nursery',
    narration: 'One of the most studied objects in the sky, the Orion Nebula is a stellar nursery 1,344 light-years away containing over 700 young stars in various stages of formation. Visible to the naked eye.',
    dwell: 8000,
    emoji: '🌸',
  },
  {
    id: 'andromeda',
    title: 'Andromeda Galaxy',
    narration: 'The most distant object visible to the naked eye — 2.5 million light-years away. The Andromeda Galaxy is on a collision course with the Milky Way. In 4.5 billion years these two galaxies will merge into one.',
    dwell: 9000,
    emoji: '🌌',
  },
  {
    id: 'm87',
    title: 'Messier 87 — The Black Hole Galaxy',
    narration: 'At the heart of the giant elliptical galaxy M87 sits a black hole 6.5 billion times the mass of our Sun. This was the first black hole ever directly photographed — by the Event Horizon Telescope in 2019.',
    dwell: 9000,
    emoji: '⚫',
  },
  {
    id: 'laniakea',
    title: 'Laniakea Supercluster',
    narration: 'Our home supercluster — 520 million light-years across, containing 100,000 galaxies including our own Milky Way. All the matter within Laniakea flows toward a gravitational focal point called the Great Attractor.',
    dwell: 8000,
    emoji: '🌠',
  },
  {
    id: 'observable-universe',
    title: 'The Observable Universe',
    narration: 'Our journey ends here — the full extent of what humanity can observe. 93 billion light-years across, containing 2 trillion galaxies and 10²⁴ stars. And yet the universe itself may stretch infinitely beyond this horizon.',
    dwell: 10000,
    emoji: '🔭',
  },
];

export default function AutoTour({ onNavigate, onClose, lang = 'en' }) {
  const t = useTranslation(lang);
  const [stopIndex, setStopIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const progressStartRef = useRef(Date.now());
  const dwellRef = useRef(TOUR_STOPS[0].dwell);

  const stop = TOUR_STOPS[stopIndex];

  // Navigate to a stop
  const goToStop = useCallback((index) => {
    if (index < 0 || index >= TOUR_STOPS.length) return;
    setIsTransitioning(true);
    setProgress(0);
    setStopIndex(index);

    const obj = findObjectById(TOUR_STOPS[index].id);
    if (obj) onNavigate(obj);

    // Brief transition pause before countdown starts
    setTimeout(() => setIsTransitioning(false), 1800);
  }, [onNavigate]);

  // Auto-advance timer
  useEffect(() => {
    clearInterval(timerRef.current);
    clearInterval(progressRef.current);

    if (!isPlaying || isTransitioning) return;

    const dwell = stop.dwell;
    dwellRef.current = dwell;
    progressStartRef.current = Date.now();

    progressRef.current = setInterval(() => {
      const elapsed = Date.now() - progressStartRef.current;
      setProgress(Math.min(elapsed / dwell, 1));
    }, 50);

    timerRef.current = setTimeout(() => {
      if (stopIndex < TOUR_STOPS.length - 1) {
        goToStop(stopIndex + 1);
      } else {
        setIsPlaying(false);
        setProgress(1);
      }
    }, dwell);

    return () => {
      clearTimeout(timerRef.current);
      clearInterval(progressRef.current);
    };
  }, [isPlaying, stopIndex, isTransitioning, stop.dwell, goToStop]);

  // Navigate on mount to first stop
  useEffect(() => {
    const obj = findObjectById(TOUR_STOPS[0].id);
    if (obj) onNavigate(obj);
  }, []);

  const handlePrev = () => { setIsPlaying(false); goToStop(stopIndex - 1); };
  const handleNext = () => { setIsPlaying(false); goToStop(stopIndex + 1); };
  const handlePlayPause = () => {
    if (!isPlaying) {
      progressStartRef.current = Date.now() - progress * stop.dwell;
    }
    setIsPlaying(p => !p);
  };

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      {/* Vignette overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Tour label — top center */}
      <div className="absolute top-20 left-0 right-0 flex justify-center pointer-events-none">
        <div className="glass-panel rounded-full px-5 py-1.5 border border-amber-500/30 fade-in">
          <p className="text-amber-400 text-xs font-heading tracking-widest">{t.guidedTour}</p>
        </div>
      </div>

      {/* Main narration card — bottom */}
      <div className="absolute bottom-0 left-0 right-0 px-4 pb-6 flex justify-center pointer-events-auto">
        <div
          className="glass-panel rounded-3xl p-5 w-full max-w-xl border border-white/10 fade-in"
          style={{ boxShadow: '0 -20px 60px rgba(0,0,0,0.5)' }}
        >
          {/* Progress bar */}
          <div className="w-full h-0.5 bg-white/10 rounded-full mb-4 overflow-hidden">
            <div
              className="h-full rounded-full transition-none"
              style={{
                width: `${progress * 100}%`,
                background: 'linear-gradient(90deg, #3B82F6, #8B5CF6)',
              }}
            />
          </div>

          {/* Stop counter */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{stop.emoji}</span>
              <div>
                <p className="text-white font-heading font-bold text-sm">{stop.title}</p>
                <p className="text-slate-500 text-xs">{stopIndex + 1} {t.tourOf} {TOUR_STOPS.length}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Narration */}
          <p
            key={stopIndex}
            className="text-slate-300 text-sm leading-relaxed mb-4 fade-in"
          >
            {isTransitioning ? (
              <span className="text-slate-500 italic">{t.flyingTo}</span>
            ) : stop.narration}
          </p>

          {/* Dot indicators */}
          <div className="flex items-center justify-center gap-1 mb-3">
            {TOUR_STOPS.map((_, i) => (
              <button
                key={i}
                onClick={() => { setIsPlaying(false); goToStop(i); }}
                className="rounded-full transition-all"
                style={{
                  width: i === stopIndex ? 16 : 6,
                  height: 6,
                  background: i === stopIndex
                    ? 'linear-gradient(90deg,#3B82F6,#8B5CF6)'
                    : i < stopIndex ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.15)',
                }}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handlePrev}
              disabled={stopIndex === 0}
              className="w-9 h-9 rounded-full glass-panel flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-30"
            >
              <SkipBack className="w-4 h-4 text-white" />
            </button>

            <button
              onClick={handlePlayPause}
              className="w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg,#3B82F6,#8B5CF6)',
                boxShadow: '0 0 20px rgba(59,130,246,0.4)',
              }}
            >
              {isPlaying
                ? <Pause className="w-5 h-5 text-white" />
                : <Play className="w-5 h-5 text-white ml-0.5" />
              }
            </button>

            <button
              onClick={handleNext}
              disabled={stopIndex === TOUR_STOPS.length - 1}
              className="w-9 h-9 rounded-full glass-panel flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-30"
            >
              <SkipForward className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}