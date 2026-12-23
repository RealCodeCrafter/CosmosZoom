import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

// ─── Occultation / Dust Cloud Simulation ────────────────────────────────────
// An interactive 2D canvas visualization of the Boyajian's Star dimming
// phenomenon. Dust clouds pass in front of the star, causing brightness to
// drop. The brightness bar updates in real time.
//
// This is a MODEL / SIMULATION — not a directly observed structure.
// Purpose: demonstrate unusual stellar variability, not claim certainty.

export default function OccultationSimulation({ lang = 'en' }) {
  const canvasRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const playingRef = useRef(true);
  const animRef = useRef(null);
  const tRef = useRef(0);
  const drawRef = useRef(null);

  useEffect(() => {
    playingRef.current = playing;
    if (playing && drawRef.current && animRef.current === null) drawRef.current();
    if (!playing && animRef.current !== null) { cancelAnimationFrame(animRef.current); animRef.current = null; }
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;
    const starR = 45;

    // Dust clouds — irregular shapes at different orbits
    const clouds = [
      { orbitR: 80, speed: 0.6, phase: 0, size: 35, opacity: 0.7, shape: [0.8, 1.2, 0.9, 1.1] },
      { orbitR: 110, speed: 0.4, phase: 1.5, size: 50, opacity: 0.55, shape: [1.3, 0.7, 1.0, 1.4] },
      { orbitR: 95, speed: 0.8, phase: 3.0, size: 28, opacity: 0.6, shape: [0.9, 1.1, 0.8, 1.0] },
      { orbitR: 130, speed: 0.3, phase: 4.5, size: 60, opacity: 0.4, shape: [1.5, 0.9, 1.2, 0.8] },
    ];

    function drawCloud(cxPos, cyPos, size, opacity, shape) {
      ctx.save();
      ctx.translate(cxPos, cyPos);
      ctx.globalAlpha = opacity;
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const r = size * shape[i % shape.length] * 0.5;
        const x = Math.cos(angle) * r * 0.6;
        const y = Math.sin(angle) * r * 0.6;
        const g = ctx.createRadialGradient(x, y, 0, x, y, size * 0.5);
        g.addColorStop(0, 'rgba(50,40,30,0.8)');
        g.addColorStop(0.5, 'rgba(40,35,25,0.4)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    let lastTimestamp;
    function frame(now) {
      animRef.current = null;
      if (playingRef.current && Number.isFinite(now) && Number.isFinite(lastTimestamp)) {
        tRef.current += Math.min((now - lastTimestamp) / 1000, 0.1);
      }
      lastTimestamp = now;
      const t = tRef.current;

      // Clear
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, W, H);

      // Background stars
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      for (let i = 0; i < 30; i++) {
        const sx = (i * 37 + 13) % W;
        const sy = (i * 53 + 7) % H;
        ctx.fillRect(sx, sy, 1, 1);
      }

      // Compute cloud positions and check occlusion
      let occludedArea = 0;
      const cloudPositions = clouds.map(c => {
        const angle = c.phase + t * c.speed;
        // Cloud orbits in a plane tilted relative to view — project to 2D
        const x = cx + Math.cos(angle) * c.orbitR;
        const y = cy + Math.sin(angle) * c.orbitR * 0.3; // tilted orbit
        const inFront = Math.sin(angle) > 0; // front half of orbit
        return { ...c, x, y, inFront };
      });

      // Draw back clouds (behind star)
      cloudPositions.filter(c => !c.inFront).forEach(c => {
        drawCloud(c.x, c.y, c.size, c.opacity * 0.3, c.shape);
      });

      // Draw star
      const starGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, starR);
      starGrad.addColorStop(0, '#fffdf0');
      starGrad.addColorStop(0.5, '#fff5c0');
      starGrad.addColorStop(0.8, '#ffe890');
      starGrad.addColorStop(1, '#e0c060');
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, starR, 0, Math.PI * 2);
      ctx.fill();

      // Star glow
      const glowGrad = ctx.createRadialGradient(cx, cy, starR, cx, cy, starR * 1.8);
      glowGrad.addColorStop(0, 'rgba(255,245,192,0.2)');
      glowGrad.addColorStop(1, 'rgba(255,245,192,0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, starR * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Draw front clouds (in front of star) and compute occlusion
      cloudPositions.filter(c => c.inFront).forEach(c => {
        // Compute overlap with star disk
        const dx = c.x - cx, dy = c.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < starR + c.size * 0.5) {
          // Approximate occluded area
          const overlap = Math.max(0, (starR + c.size * 0.5 - dist) / (starR + c.size * 0.5));
          occludedArea += overlap * c.opacity * 0.3;
        }
        drawCloud(c.x, c.y, c.size, c.opacity, c.shape);
      });

      // Brightness = 100% - occluded fraction
      const bright = Math.max(20, Math.round((1 - Math.min(0.8, occludedArea)) * 100));
      setBrightness(bright);

      if (playingRef.current) animRef.current = requestAnimationFrame(frame);
    }

    drawRef.current = frame;
    frame();
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
      animRef.current = null;
      drawRef.current = null;
    };
  }, []);

  const brightColor = brightness > 80 ? '#4ADE80' : brightness > 50 ? '#FCD34D' : '#F87171';

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5">
        <span className="text-lg">🔬</span>
        <div>
          <p className="text-amber-400 text-xs font-heading font-bold uppercase tracking-widest">
            {lang === 'uz' ? 'MODEL / SIMULYATSIYA' : 'MODEL / SIMULATION'}
          </p>
          <p className="text-slate-400 text-xs mt-0.5">
            {lang === 'uz'
              ? "Chang bulutlari yulduz oldidan oʻtib, yorqinlikni pasaytiradi"
              : 'Dust clouds pass in front of the star, reducing observed brightness'}
          </p>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-white/10">
        <canvas ref={canvasRef} width={280} height={180} className="w-full" />
      </div>

      {/* Brightness indicator */}
      <div className="bg-white/5 rounded-xl px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest">
            {lang === 'uz' ? 'Yorqinlik' : 'Brightness'}
          </span>
          <span className="text-xs font-mono font-bold" style={{ color: brightColor }}>
            {brightness}%
          </span>
        </div>
        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${brightness}%`,
              background: `linear-gradient(90deg, #F87171, #FCD34D, #4ADE80)`,
            }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setPlaying(p => !p)}
          className="flex items-center gap-2 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 rounded-lg px-3 py-2 text-xs text-blue-300 transition-colors"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {playing ? (lang === 'uz' ? 'Pauza' : 'Pause') : (lang === 'uz' ? 'Davom ettirish' : 'Play')}
        </button>
        <button
          onClick={() => { if (animRef.current !== null) cancelAnimationFrame(animRef.current); playingRef.current = false; tRef.current = 0; setPlaying(false); drawRef.current?.(); }}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'uz' ? 'Boshiga qaytarish' : 'Reset'}
        </button>
      </div>

      <p className="text-slate-600 text-[10px] leading-relaxed">
        {lang === 'uz'
          ? "Bu taʼlimiy simulyatsiya. Chang bulutlari geometriyasi toʻgʻridan-toʻgʻri tasvirlanmagan — u xiralashuvni modellashtirish uchun yaratilgan."
          : 'This is an educational simulation. The dust cloud geometry is not directly imaged — it models the dimming phenomenon for educational purposes.'}
      </p>
    </div>
  );
}
