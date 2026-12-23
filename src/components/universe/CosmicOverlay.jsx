import React, { useEffect, useRef, useState } from 'react';

/**
 * Cinematic atmospheric overlay — sits above the 3D canvas, below the UI.
 * Provides parallax star layers, drifting nebula glow, cosmic dust, and
 * occasional meteor streaks. Purely decorative — pointer-events: none.
 *
 * Robustness:
 * - If 2D canvas context fails, falls back to a static CSS starfield.
 * - Particle count adapts to screen size for mobile performance.
 * - No mix-blend-mode (mobile-incompatible).
 * - No full-screen vignette (was darkening the viewport).
 * - Clean cancellation on unmount — no memory leaks.
 */
export default function CosmicOverlay() {
  const canvasRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx;
    try {
      ctx = canvas.getContext('2d');
      if (!ctx) { setFailed(true); return; }
    } catch (e) {
      setFailed(true);
      return;
    }

    let animationId;
    let stars = [];
    let dust = [];
    let meteors = [];
    let lastMeteorTime = 0;
    let nextMeteorGap = 4000;

    const isMobile = window.innerWidth < 768;
    const starCount = isMobile ? 60 : 120;
    const dustCount = isMobile ? 15 : 35;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      const w = window.innerWidth, h = window.innerHeight;
      stars = [];
      for (let i = 0; i < starCount; i++) {
        const layer = i < starCount * 0.5 ? 0 : i < starCount * 0.8 ? 1 : 2;
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: layer === 0 ? 0.4 + Math.random() * 0.4 : layer === 1 ? 0.6 + Math.random() * 0.6 : 0.8 + Math.random() * 1.0,
          opacity: layer === 0 ? 0.2 + Math.random() * 0.2 : layer === 1 ? 0.3 + Math.random() * 0.3 : 0.4 + Math.random() * 0.4,
          twinkleSpeed: 0.003 + Math.random() * 0.015,
          twinklePhase: Math.random() * Math.PI * 2,
          driftX: (Math.random() - 0.5) * (0.02 + layer * 0.02),
          driftY: (Math.random() - 0.5) * (0.02 + layer * 0.02),
          layer,
          color: Math.random() > 0.7 ? '200,210,255' : Math.random() > 0.5 ? '255,240,220' : '220,230,255',
        });
      }
      dust = [];
      for (let i = 0; i < dustCount; i++) {
        dust.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 0.3 + Math.random() * 0.5,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.15,
          opacity: 0.08 + Math.random() * 0.15,
        });
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const animate = (time) => {
      const w = window.innerWidth, h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.twinklePhase += s.twinkleSpeed;
        const twinkle = 0.4 + Math.sin(s.twinklePhase) * 0.6;
        const alpha = s.opacity * twinkle;

        s.x += s.driftX;
        s.y += s.driftY;
        if (s.x < 0) s.x = w; else if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h; else if (s.y > h) s.y = 0;

        ctx.fillStyle = `rgba(${s.color},${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();

        if (s.layer === 2 && twinkle > 0.75) {
          ctx.fillStyle = `rgba(${s.color},${alpha * 0.15})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0) d.x = w; else if (d.x > w) d.x = 0;
        if (d.y < 0) d.y = h; else if (d.y > h) d.y = 0;
        ctx.fillStyle = `rgba(160,190,255,${d.opacity})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (time - lastMeteorTime > nextMeteorGap) {
        lastMeteorTime = time;
        nextMeteorGap = 3500 + Math.random() * 6000;
        const startX = Math.random() * w * 0.7;
        const angle = 0.2 + Math.random() * 0.25;
        const speed = 7 + Math.random() * 5;
        meteors.push({
          x: startX, y: -30,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 1, trailLen: 50 + Math.random() * 60,
        });
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.008;
        if (m.life <= 0 || m.x > w + 100 || m.y > h + 100) {
          meteors.splice(i, 1);
          continue;
        }
        const tailX = m.x - m.vx * (m.trailLen / 10);
        const tailY = m.y - m.vy * (m.trailLen / 10);
        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255,255,255,${m.life * 0.85})`);
        grad.addColorStop(0.3, `rgba(200,220,255,${m.life * 0.4})`);
        grad.addColorStop(1, 'rgba(150,180,255,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255,255,255,${m.life * 0.5})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      animationId = requestAnimationFrame(animate);
    };

    animate(0);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // CSS fallback if canvas 2D context is unavailable
  if (failed) {
    return <div className="cosmic-fallback" />;
  }

  return (
    <>
      <div className="cosmic-nebula-layer">
        <div className="nebula-blob nebula-1" />
        <div className="nebula-blob nebula-2" />
        <div className="nebula-blob nebula-3" />
      </div>
      <canvas ref={canvasRef} className="cosmic-overlay-canvas" />
    </>
  );
}