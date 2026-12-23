import React, { useRef, useEffect, useState } from 'react';

/**
 * Real-time Pulse Signal Graph — 2D canvas
 * Shows a scrolling time series of pulse detections.
 * Each spike corresponds to the pulsar beam crossing the observer's line of sight.
 * The displayed pulse period matches the object's actual rotation period (with time acceleration).
 */
export default function PulseSignalGraph({ object, pulseEvents, timeAccel }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [pulseCount, setPulseCount] = useState(0);
  const pulseCountRef = useRef(0);
  const eventQueueRef = useRef([]);

  const periodMs = object?.rotationPeriodMs;
  const realPeriodSec = periodMs ? periodMs / 1000 : 1.337;
  const displayPeriod = Math.max(0.5, Math.min(4, realPeriodSec));
  const realFreq = realPeriodSec > 0 ? (1 / realPeriodSec).toFixed(2) : '—';

  // Listen for pulse events
  useEffect(() => {
    if (pulseEvents === undefined) return;
    eventQueueRef.current.push(performance.now());
    pulseCountRef.current++;
    setPulseCount(pulseCountRef.current);
  }, [pulseEvents]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const baseline = H - 10;
    const scrollSpeed = 80; // px per second

    let lastTime = performance.now();
    let offset = 0;
    const pulseHistory = []; // {x, time}

    const draw = () => {
      animRef.current = requestAnimationFrame(draw);
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      offset += scrollSpeed * dt;

      // Clear
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = 'rgba(59,130,246,0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = baseline - (i * (baseline - 10)) / 4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Baseline
      ctx.strokeStyle = 'rgba(100,116,139,0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, baseline);
      ctx.lineTo(W, baseline);
      ctx.stroke();

      // Add new pulses from queue
      while (eventQueueRef.current.length > 0) {
        pulseHistory.push({ x: W, time: now });
        eventQueueRef.current.shift();
      }

      // Draw pulse trace
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#67E8F9';
      ctx.beginPath();

      const points = [];
      for (let x = 0; x <= W; x += 2) {
        let y = baseline;
        // Check each pulse — spike shape
        for (const p of pulseHistory) {
          const px = p.x - offset;
          if (px < -20) continue;
          const dist = Math.abs(x - px);
          if (dist < 25) {
            // Spike shape: sharp rise, exponential decay
            const spikeHeight = 60 * Math.exp(-dist * 0.3);
            y = Math.min(y, baseline - spikeHeight);
          }
        }
        points.push({ x, y });
      }

      // Draw trace
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Remove old pulses that have scrolled off
      while (pulseHistory.length > 0 && pulseHistory[0].x - offset < -30) {
        pulseHistory.shift();
      }

      // Labels
      ctx.fillStyle = 'rgba(100,116,139,0.6)';
      ctx.font = '9px monospace';
      ctx.fillText('SIGNAL', 4, 12);
      ctx.fillText('TIME →', W - 40, H - 2);
    };
    draw();

    return () => cancelAnimationFrame(animRef.current);
  }, [object?.id]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest">Pulse Signal</p>
        <div className="flex gap-3 text-xs">
          <span className="text-cyan-400">
            {object?.frequency || realFreq + ' Hz'}
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400">
            Pulses: {pulseCount}
          </span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={280}
        height={70}
        className="w-full rounded-lg border border-cyan-500/20"
        style={{ background: '#050508' }}
      />
      <p className="text-slate-500 text-xs">
        Each spike = one beam crossing the observer's line of sight. Period: {object?.rotationPeriod || 'Data unavailable'}
      </p>
    </div>
  );
}