// SolarSystemCanvas — Lightweight 2D Canvas renderer for the Solar System
// NO WebGL required — uses Canvas 2D only. Works on all modern mobile browsers.
// Renders: Sun, planets on elliptical orbits, moons, asteroid belt, Kuiper Belt.
// Touch: pinch-zoom, drag-pan, tap-to-select. Mouse: wheel-zoom, drag-pan, click.

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { PLANETS, SUN, getMoonsOfParent, DWARF_PLANETS, MAIN_BELT_ASTEROIDS, TRANS_NEPTUNIAN_OBJECTS } from '../../data/solarSystem';
import { motionEngine } from '../../lib/celestialMotionEngine';
import { astroEventEngine } from '../../lib/astronomicalEventEngine';
import {
  renderSolarEclipse, renderLunarEclipse, renderMoonPhase, renderComet,
  renderMeteorShowerStream, renderMeteors, renderPlanetaryTransit,
} from '../../lib/solarSystemEventRenderer';

// ─── Orbital position calculation ────────────────────────────────────────────
// Simplified Keplerian: angle = (time / period) * 2π + phase
// Eccentric orbit: x = a*(cos(E) - e), y = b*sin(E) where b = a*sqrt(1-e²)
function getOrbitalPosition(orbitalRadius, orbitalPeriod, eccentricity, inclination, time, phase = 0) {
  const angle = (time / Math.abs(orbitalPeriod)) * Math.PI * 2 + phase;
  const e = eccentricity || 0;
  const a = orbitalRadius;
  const b = a * Math.sqrt(1 - e * e);
  const x = a * (Math.cos(angle) - e);
  const y = b * Math.sin(angle);
  // Apply inclination as a slight Y-axis squish (2D top-down view)
  const incRad = (inclination || 0) * Math.PI / 180;
  return { x, y: y * Math.cos(incRad) };
}

// Logarithmic scale: maps AU to display pixels so all planets are visible
function auToPixels(au, maxRadius) {
  if (au <= 0) return 0;
  // log scale: Mercury (0.39 AU) and Neptune (30 AU) both visible
  return Math.log(au * 10 + 1) / Math.log(301) * maxRadius;
}

class SolarSystemRenderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onObjectSelect = options.onObjectSelect || (() => {});
    this.onLabelsUpdate = options.onLabelsUpdate || (() => {});

    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    // simulationTime, timeSpeed, and isPaused are now managed by the shared motionEngine
    this.selectedId = null;
    this.hoveredId = null;
    this.showOrbits = true;
    this.showTrails = true;
    this.trails = new Map();
    this.trailMaxLength = 60;
    this.showBeltGlow = false;
    this.eventState = null;
    this.activeEvent = null;

    this.isDragging = false;
    this.lastTouch = { x: 0, y: 0 };
    this.lastTouchDist = 0;
    this.touchStart = null;

    // Pre-generate asteroid belt particles (lightweight — 250 particles)
    this.asteroidBelt = this.generateAsteroidBelt();
    this.kuiperBelt = this.generateKuiperBelt();
    this.scatteredDisk = this.generateScatteredDisk();
    this.oortCloud = this.generateOortCloud();

    // Orbital phases for planets (deterministic)
    this.planetPhases = {};
    PLANETS.forEach((p, i) => { this.planetPhases[p.id] = i * 0.7; });
    // Phases for dwarf planets and named asteroids
    this.dwarfPhases = {};
    DWARF_PLANETS.forEach((d, i) => { this.dwarfPhases[d.id] = i * 1.3 + 0.4; });
    this.asteroidPhases = {};
    MAIN_BELT_ASTEROIDS.forEach((a, i) => { this.asteroidPhases[a.id] = i * 0.9 + 0.2; });
    this.tnoPhases = {};
    TRANS_NEPTUNIAN_OBJECTS.forEach((t, i) => { this.tnoPhases[t.id] = i * 1.7 + 0.5; });

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.resize();
    this.bindEvents();
    this.animate = this.animate.bind(this);
    this.animationId = requestAnimationFrame(this.animate);
  }

  generateAsteroidBelt() {
    const particles = [];
    for (let i = 0; i < 250; i++) {
      const au = 2.1 + Math.random() * 1.2;
      const phase = Math.random() * Math.PI * 2;
      const speed = (0.3 + Math.random() * 0.4) / Math.sqrt(au);
      const eccentricity = Math.random() * 0.15;
      const inclination = (Math.random() - 0.5) * 0.3;
      const size = 0.5 + Math.random() * 1.5;
      particles.push({ au, phase, speed, eccentricity, inclination, size });
    }
    return particles;
  }

  generateKuiperBelt() {
    const particles = [];
    for (let i = 0; i < 150; i++) {
      const au = 30 + Math.random() * 20;
      const phase = Math.random() * Math.PI * 2;
      const speed = (0.1 + Math.random() * 0.2) / Math.sqrt(au);
      const eccentricity = Math.random() * 0.1;
      const inclination = (Math.random() - 0.5) * 0.5;
      const size = 0.5 + Math.random() * 1;
      particles.push({ au, phase, speed, eccentricity, inclination, size });
    }
    return particles;
  }

  // Scattered Disc — highly eccentric orbits, larger range than Kuiper Belt.
  // Distinct from the Kuiper Belt: higher eccentricity (0.25–0.85) and
  // perihelion beyond 30 AU but aphelion reaching hundreds of AU.
  generateScatteredDisk() {
    const particles = [];
    for (let i = 0; i < 80; i++) {
      const au = 35 + Math.random() * 65; // 35–100 AU semi-major axis
      const phase = Math.random() * Math.PI * 2;
      const speed = (0.05 + Math.random() * 0.15) / Math.sqrt(au);
      const eccentricity = 0.25 + Math.random() * 0.6; // high eccentricity
      const inclination = (Math.random() - 0.5) * 1.2; // wider inclination spread
      const size = 0.4 + Math.random() * 0.8;
      particles.push({ au, phase, speed, eccentricity, inclination, size });
    }
    return particles;
  }

  // Oort Cloud — conceptual spherical shell, extremely distant.
  // Rendered as a faint, sparse circular halo at the display edge.
  // Individual objects are NOT directly observed — this is a conceptual visualization.
  generateOortCloud() {
    const particles = [];
    // Spherical shell — project onto 2D as a ring at the display boundary.
    // Use a large AU value that maps to the outer edge of the log scale.
    const shellAU = 2000; // conceptual inner edge
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radiusJitter = 0.85 + Math.random() * 0.15;
      const size = 0.3 + Math.random() * 0.5;
      const alpha = 0.05 + Math.random() * 0.08;
      particles.push({ angle, radiusFactor: radiusJitter, size, alpha, au: shellAU });
    }
    return particles;
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    this.width = w;
    this.height = h;
  }

  // Convert screen coordinates to world (AU) coordinates
  screenToWorld(sx, sy) {
    const cx = this.width / 2 + this.panX;
    const cy = this.height / 2 + this.panY;
    const maxRadius = Math.min(this.width, this.height) * 0.42 * this.zoom;
    const dx = sx - cx;
    const dy = sy - cy;
    // Inverse of auToPixels
    const pixelDist = Math.sqrt(dx * dx + dy * dy);
    const au = (Math.exp(pixelDist / maxRadius * Math.log(301)) - 1) / 10;
    return { au, angle: Math.atan2(dy, dx) };
  }

  // Convert AU orbital position to screen coordinates
  auToScreen(auX, auY) {
    const cx = this.width / 2 + this.panX;
    const cy = this.height / 2 + this.panY;
    const maxRadius = Math.min(this.width, this.height) * 0.42 * this.zoom;
    // Apply log scale to the distance
    const dist = Math.sqrt(auX * auX + auY * auY);
    if (dist === 0) return { x: cx, y: cy };
    const scaledDist = auToPixels(dist, maxRadius);
    const ratio = scaledDist / dist;
    return { x: cx + auX * ratio, y: cy + auY * ratio };
  }

  bindEvents() {
    this._onTouchStart = this.onTouchStart.bind(this);
    this._onTouchMove = this.onTouchMove.bind(this);
    this._onTouchEnd = this.onTouchEnd.bind(this);
    this._onMouseDown = this.onMouseDown.bind(this);
    this._onMouseMove = this.onMouseMove.bind(this);
    this._onMouseUp = this.onMouseUp.bind(this);
    this._onWheel = this.onWheel.bind(this);
    this._onResize = this.onResize.bind(this);

    this.canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this._onTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this._onTouchEnd);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('mouseup', this._onMouseUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    window.addEventListener('resize', this._onResize);
  }

  onResize() {
    this.resize();
  }

  onTouchStart(e) {
    e.preventDefault();
    if (e.touches.length === 2) {
      this.lastTouchDist = Math.hypot(
        e.touches[1].clientX - e.touches[0].clientX,
        e.touches[1].clientY - e.touches[0].clientY
      );
    } else {
      this.lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.isDragging = false;
    }
  }

  onTouchMove(e) {
    e.preventDefault();
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[1].clientX - e.touches[0].clientX,
        e.touches[1].clientY - e.touches[0].clientY
      );
      const delta = (dist - this.lastTouchDist) * 0.01;
      this.zoom = Math.max(0.3, Math.min(20, this.zoom + delta));
      this.lastTouchDist = dist;
    } else if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - this.lastTouch.x;
      const dy = e.touches[0].clientY - this.lastTouch.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this.isDragging = true;
      this.panX += dx;
      this.panY += dy;
      this.lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }

  onTouchEnd(e) {
    if (!this.isDragging && this.touchStart && e.changedTouches.length === 1) {
      const t = e.changedTouches[0];
      const dist = Math.hypot(t.clientX - this.touchStart.x, t.clientY - this.touchStart.y);
      if (dist < 15) {
        this.handleTap(t.clientX, t.clientY);
      }
    }
    this.isDragging = false;
    this.touchStart = null;
  }

  onMouseDown(e) {
    this.isDragging = false;
    this.lastTouch = { x: e.clientX, y: e.clientY };
    this.touchStart = { x: e.clientX, y: e.clientY };
  }

  onMouseMove(e) {
    if (e.buttons === 1) {
      const dx = e.clientX - this.lastTouch.x;
      const dy = e.clientY - this.lastTouch.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this.isDragging = true;
      this.panX += dx;
      this.panY += dy;
      this.lastTouch = { x: e.clientX, y: e.clientY };
    }
  }

  onMouseUp(e) {
    if (!this.isDragging && this.touchStart) {
      const dist = Math.hypot(e.clientX - this.touchStart.x, e.clientY - this.touchStart.y);
      if (dist < 8) this.handleTap(e.clientX, e.clientY);
    }
    this.isDragging = false;
    this.touchStart = null;
  }

  onWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    this.zoom = Math.max(0.3, Math.min(20, this.zoom + delta));
  }

  handleTap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Hit test: check planets first (they're the biggest targets)
    let closest = null;
    let closestDist = Infinity;
    const hitRadius = 25;

    // Check Sun
    const sunScreen = this.auToScreen(0, 0);
    const distToSun = Math.hypot(x - sunScreen.x, y - sunScreen.y);
    if (distToSun < 30) {
      this.onObjectSelect(SUN);
      this.selectedId = 'sun';
      return;
    }

    // Check planets
    const simTime = motionEngine.getTime();
    for (const planet of PLANETS) {
      const pos = getOrbitalPosition(
        planet.orbitalRadius, planet.orbitalPeriod,
        planet.eccentricity, planet.inclination,
        simTime, this.planetPhases[planet.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);
      const dist = Math.hypot(x - screen.x, y - screen.y);
      if (dist < hitRadius && dist < closestDist) {
        closest = planet;
        closestDist = dist;
      }
    }

    if (closest) {
      this.selectedId = closest.id;
      this.onObjectSelect(closest);
      return;
    }

    // Check dwarf planets (Ceres in belt, Pluto/Eris/Haumea/Makemake in outer system)
    for (const dwarf of DWARF_PLANETS) {
      if (!dwarf.orbitalRadius || !dwarf.orbitalPeriod) continue;
      const pos = getOrbitalPosition(
        dwarf.orbitalRadius, dwarf.orbitalPeriod,
        dwarf.eccentricity, dwarf.inclination,
        simTime, this.dwarfPhases[dwarf.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);
      const dist = Math.hypot(x - screen.x, y - screen.y);
      if (dist < hitRadius && dist < closestDist) {
        closest = dwarf;
        closestDist = dist;
      }
    }
    if (closest) {
      this.selectedId = closest.id;
      this.onObjectSelect(closest);
      return;
    }

    // Check named main-belt asteroids (Vesta, Pallas, Hygiea, Psyche...)
    for (const ast of MAIN_BELT_ASTEROIDS) {
      if (!ast.orbitalRadius || !ast.orbitalPeriod) continue;
      const pos = getOrbitalPosition(
        ast.orbitalRadius, ast.orbitalPeriod,
        ast.eccentricity, ast.inclination,
        simTime, this.asteroidPhases[ast.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);
      const dist = Math.hypot(x - screen.x, y - screen.y);
      if (dist < hitRadius && dist < closestDist) {
        closest = ast;
        closestDist = dist;
      }
    }
    if (closest) {
      this.selectedId = closest.id;
      this.onObjectSelect(closest);
      return;
    }

    // Check trans-Neptunian objects (Sedna, Quaoar, Orcus, Gonggong, Salacia)
    for (const tno of TRANS_NEPTUNIAN_OBJECTS) {
      if (!tno.orbitalRadius || !tno.orbitalPeriod) continue;
      const pos = getOrbitalPosition(
        tno.orbitalRadius, tno.orbitalPeriod,
        tno.eccentricity, tno.inclination,
        simTime, this.tnoPhases[tno.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);
      const dist = Math.hypot(x - screen.x, y - screen.y);
      if (dist < hitRadius && dist < closestDist) {
        closest = tno;
        closestDist = dist;
      }
    }
    if (closest) {
      this.selectedId = closest.id;
      this.onObjectSelect(closest);
    }
  }

  // ─── Orbit trail system — fading paths showing each object's recent journey ──
  _recordTrail(id, auX, auY) {
    if (!this.showTrails) return;
    let trail = this.trails.get(id);
    if (!trail) { trail = []; this.trails.set(id, trail); }
    trail.push({ auX, auY });
    if (trail.length > this.trailMaxLength) trail.shift();
  }

  _recordAngleTrail(id, angle) {
    if (!this.showTrails) return;
    let trail = this.trails.get(id);
    if (!trail) { trail = []; this.trails.set(id, trail); }
    trail.push({ angle });
    if (trail.length > this.trailMaxLength) trail.shift();
  }

  _drawTrail(id, color) {
    if (!this.showTrails) return;
    const trail = this.trails.get(id);
    if (!trail || trail.length < 2) return;
    const hex = (color || '#888').replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const ctx = this.ctx;
    for (let i = 1; i < trail.length; i++) {
      const p1 = this.auToScreen(trail[i - 1].auX, trail[i - 1].auY);
      const p2 = this.auToScreen(trail[i].auX, trail[i].auY);
      const alpha = (i / trail.length) * 0.55;
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }

  _drawAngleTrail(id, centerScreen, orbitRadius, color) {
    if (!this.showTrails) return;
    const trail = this.trails.get(id);
    if (!trail || trail.length < 2) return;
    const hex = (color || '#aaa').replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const ctx = this.ctx;
    for (let i = 1; i < trail.length; i++) {
      const x1 = centerScreen.x + Math.cos(trail[i - 1].angle) * orbitRadius;
      const y1 = centerScreen.y + Math.sin(trail[i - 1].angle) * orbitRadius;
      const x2 = centerScreen.x + Math.cos(trail[i].angle) * orbitRadius;
      const y2 = centerScreen.y + Math.sin(trail[i].angle) * orbitRadius;
      const alpha = (i / trail.length) * 0.45;
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  setShowTrails(show) {
    this.showTrails = show;
    if (!show) this.trails.clear();
  }

  // ─── Belt glow — volumetric highlight for asteroid & Kuiper belts ──────────
  _drawBeltGlow() {
    if (!this.showBeltGlow) return;
    const ctx = this.ctx;
    const cx = this.width / 2 + this.panX;
    const cy = this.height / 2 + this.panY;
    const maxRadius = Math.min(this.width, this.height) * 0.42 * this.zoom;
    const pulse = 0.85 + Math.sin(performance.now() * 0.0008) * 0.15;

    // Asteroid Belt — warm amber volumetric glow (2.1–3.3 AU)
    const abInner = auToPixels(2.1, maxRadius);
    const abOuter = auToPixels(3.3, maxRadius);
    const abGrad = ctx.createRadialGradient(cx, cy, abInner * 0.85, cx, cy, abOuter * 1.15);
    abGrad.addColorStop(0, 'rgba(200, 170, 110, 0)');
    abGrad.addColorStop(0.15, `rgba(200, 170, 110, ${0.10 * pulse})`);
    abGrad.addColorStop(0.5, `rgba(220, 180, 120, ${0.14 * pulse})`);
    abGrad.addColorStop(0.85, `rgba(200, 170, 110, ${0.08 * pulse})`);
    abGrad.addColorStop(1, 'rgba(200, 170, 110, 0)');
    ctx.fillStyle = abGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, abOuter * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Kuiper Belt — cool cyan volumetric glow (30–50 AU)
    if (this.zoom < 5) {
      const kbInner = auToPixels(30, maxRadius);
      const kbOuter = auToPixels(50, maxRadius);
      const kbGrad = ctx.createRadialGradient(cx, cy, kbInner * 0.85, cx, cy, kbOuter * 1.15);
      kbGrad.addColorStop(0, 'rgba(100, 160, 220, 0)');
      kbGrad.addColorStop(0.15, `rgba(100, 160, 220, ${0.08 * pulse})`);
      kbGrad.addColorStop(0.5, `rgba(120, 180, 240, ${0.12 * pulse})`);
      kbGrad.addColorStop(0.85, `rgba(100, 160, 220, ${0.06 * pulse})`);
      kbGrad.addColorStop(1, 'rgba(100, 160, 220, 0)');
      ctx.fillStyle = kbGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, kbOuter * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  setShowBeltGlow(show) {
    this.showBeltGlow = show;
  }

  setActiveEvent(event) {
    this.activeEvent = event;
  }

  animate() {
    this.animationId = requestAnimationFrame(this.animate);
    // simulationTime is advanced by the shared motionEngine — just read it
    this.render();
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Clear with deep space background
    ctx.fillStyle = '#03040a';
    ctx.fillRect(0, 0, w, h);

    // Draw faint background stars (static — pre-computed positions)
    if (!this._stars) {
      this._stars = [];
      for (let i = 0; i < 100; i++) {
        this._stars.push({
          x: Math.random(), y: Math.random(),
          size: 0.5 + Math.random() * 1.5,
          alpha: 0.2 + Math.random() * 0.4,
        });
      }
    }
    for (const star of this._stars) {
      ctx.fillStyle = `rgba(255,255,255,${star.alpha})`;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.size, 0, Math.PI * 2);
      ctx.fill();
    }

    const cx = w / 2 + this.panX;
    const cy = h / 2 + this.panY;
    const maxRadius = Math.min(w, h) * 0.42 * this.zoom;

    // ─── Draw orbital paths ──────────────────────────────────────────────────
    if (this.showOrbits) {
      for (const planet of PLANETS) {
        const r = auToPixels(planet.orbitalRadius, maxRadius);
        ctx.strokeStyle = this.selectedId === planet.id
          ? 'rgba(100, 180, 255, 0.4)'
          : 'rgba(100, 150, 200, 0.12)';
        ctx.lineWidth = this.selectedId === planet.id ? 1.5 : 1;
        ctx.beginPath();
        // Draw elliptical orbit
        const e = planet.eccentricity || 0;
        const a = r;
        const b = r * Math.sqrt(1 - e * e);
        const offsetX = -r * e; // shift center for eccentricity
        ctx.ellipse(cx + offsetX, cy, a, b, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Dwarf planet orbits (faint, dashed-style)
      for (const dwarf of DWARF_PLANETS) {
        if (!dwarf.orbitalRadius) continue;
        const r = auToPixels(dwarf.orbitalRadius, maxRadius);
        ctx.strokeStyle = this.selectedId === dwarf.id
          ? 'rgba(180, 140, 220, 0.4)'
          : 'rgba(160, 130, 200, 0.10)';
        ctx.lineWidth = this.selectedId === dwarf.id ? 1.2 : 0.7;
        ctx.beginPath();
        const e = dwarf.eccentricity || 0;
        const a = r;
        const b = r * Math.sqrt(1 - e * e);
        const offsetX = -r * e;
        ctx.ellipse(cx + offsetX, cy, a, b, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // ─── Belt glow — volumetric highlight (drawn before particles) ──────────
    this._drawBeltGlow();

    // ─── Draw asteroid belt ──────────────────────────────────────────────────
    const simTime = motionEngine.getTime();

    // ─── Astronomical event state ────────────────────────────────────────────
    this.eventState = astroEventEngine.getEventState(simTime);
    for (const p of this.asteroidBelt) {
      const angle = simTime * p.speed * 0.01 + p.phase;
      const e = p.eccentricity;
      const a = p.au;
      const b = a * Math.sqrt(1 - e * e);
      const auX = a * (Math.cos(angle) - e);
      const auY = b * Math.sin(angle) * Math.cos(p.inclination);
      const screen = this.auToScreen(auX, auY);
      ctx.fillStyle = `rgba(180, 160, 120, 0.4)`;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // ─── Draw Kuiper Belt (faint) ────────────────────────────────────────────
    if (this.zoom < 5) {
      for (const p of this.kuiperBelt) {
        const angle = simTime * p.speed * 0.01 + p.phase;
        const e = p.eccentricity;
        const a = p.au;
        const b = a * Math.sqrt(1 - e * e);
        const auX = a * (Math.cos(angle) - e);
        const auY = b * Math.sin(angle) * Math.cos(p.inclination);
        const screen = this.auToScreen(auX, auY);
        ctx.fillStyle = `rgba(100, 150, 200, 0.15)`;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ─── Draw Scattered Disc (distinct from Kuiper Belt) ─────────────────────
    // Higher eccentricity, wider inclination spread. Rendered in a violet hue
    // to visually distinguish it from the cyan Kuiper Belt.
    if (this.zoom < 4) {
      for (const p of this.scatteredDisk) {
        const angle = simTime * p.speed * 0.01 + p.phase;
        const e = p.eccentricity;
        const a = p.au;
        const b = a * Math.sqrt(1 - e * e);
        const auX = a * (Math.cos(angle) - e);
        const auY = b * Math.sin(angle) * Math.cos(p.inclination);
        const screen = this.auToScreen(auX, auY);
        ctx.fillStyle = `rgba(160, 110, 200, 0.18)`;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ─── Draw Oort Cloud (conceptual spherical shell) ─────────────────────────
    // Extremely distant — rendered as a faint sparse halo at the display edge.
    // This is a CONCEPTUAL visualization; individual objects are not observed.
    if (this.zoom < 1.5) {
      const haloRadius = maxRadius * 0.98;
      for (const p of this.oortCloud) {
        const r = haloRadius * p.radiusFactor;
        const px = cx + Math.cos(p.angle) * r;
        const py = cy + Math.sin(p.angle) * r;
        ctx.fillStyle = `rgba(180, 150, 220, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ─── Draw Sun ────────────────────────────────────────────────────────────
    const sunRadius = Math.max(8, 15 * Math.sqrt(this.zoom));
    const sunGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, sunRadius * 3);
    sunGradient.addColorStop(0, 'rgba(255, 255, 200, 1)');
    sunGradient.addColorStop(0.2, 'rgba(255, 220, 100, 0.9)');
    sunGradient.addColorStop(0.5, 'rgba(255, 160, 30, 0.4)');
    sunGradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.fillStyle = sunGradient;
    ctx.beginPath();
    ctx.arc(cx, cy, sunRadius * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFE060';
    ctx.beginPath();
    ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2);
    ctx.fill();

    // ─── Planetary transit — planet crossing Sun's disk ──────────────────────
    if (this.eventState) {
      const transitType = this.activeEvent?.type === 'planetary_transit' ? this.activeEvent.subtype : null;
      const mercuryT = this.eventState.mercuryTransit;
      const venusT = this.eventState.venusTransit;
      if (mercuryT?.isTransit && (transitType === 'mercury' || transitType === null)) {
        renderPlanetaryTransit(ctx, mercuryT, { x: cx, y: cy }, sunRadius);
      }
      if (venusT?.isTransit && (transitType === 'venus' || transitType === null)) {
        renderPlanetaryTransit(ctx, venusT, { x: cx, y: cy }, sunRadius);
      }
    }

    // ─── Draw planets ────────────────────────────────────────────────────────
    const labels = [];
    for (const planet of PLANETS) {
      const pos = getOrbitalPosition(
        planet.orbitalRadius, planet.orbitalPeriod,
        planet.eccentricity, planet.inclination,
        simTime, this.planetPhases[planet.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);

      // Orbit trail — fading path showing recent journey
      this._recordTrail(planet.id, pos.x, pos.y);
      this._drawTrail(planet.id, planet.color || '#888');

      // Planet size — logarithmic so all planets are visible
      const baseSize = Math.max(3, Math.log(planet.diameter / 1000 + 1) * 4);
      const planetSize = baseSize * Math.sqrt(this.zoom);

      // Glow
      const glowGradient = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, planetSize * 2.5);
      glowGradient.addColorStop(0, (planet.glowColor || planet.color) + '60');
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, planetSize * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Planet body
      ctx.fillStyle = planet.color || '#888';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, planetSize, 0, Math.PI * 2);
      ctx.fill();

      // Solar eclipse — Moon's shadow on Earth
      if (planet.id === 'earth' && this.eventState?.solarEclipse?.isEclipse) {
        renderSolarEclipse(ctx, this.eventState.solarEclipse, screen, planetSize);
      }

      // Rings — Saturn gets a detailed multi-band system with Cassini Division;
      // other ringed planets (Jupiter, Uranus, Neptune) get a simple faint ring.
      if (planet.hasRings && planet.id === 'saturn') {
        ctx.save();
        ctx.translate(screen.x, screen.y);
        ctx.rotate(0.3);
        // A-ring (outer), B-ring (bright), C-ring (inner, faint) + Cassini Division gap
        const ringBands = [
          { inner: 1.25, outer: 1.55, color: 'rgba(200, 180, 130, 0.25)' }, // C-ring
          { inner: 1.55, outer: 1.95, color: 'rgba(230, 210, 160, 0.55)' }, // B-ring (brightest)
          { inner: 1.95, outer: 2.02, color: 'rgba(80, 70, 50, 0.05)' },     // Cassini Division (gap)
          { inner: 2.02, outer: 2.35, color: 'rgba(200, 180, 130, 0.35)' }, // A-ring
          { inner: 2.35, outer: 2.42, color: 'rgba(210, 190, 140, 0.20)' }, // F-ring
        ];
        for (const band of ringBands) {
          ctx.strokeStyle = band.color;
          ctx.lineWidth = Math.max(0.8, (band.outer - band.inner) * planetSize);
          ctx.beginPath();
          ctx.ellipse(0, 0, (band.inner + band.outer) / 2 * planetSize,
            (band.inner + band.outer) / 2 * planetSize * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (planet.hasRings) {
        ctx.strokeStyle = (planet.color || '#888') + '50';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(screen.x, screen.y, planetSize * 1.7, planetSize * 0.4, 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Selected highlight
      if (this.selectedId === planet.id) {
        ctx.strokeStyle = 'rgba(100, 180, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, planetSize + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Label
      labels.push({
        id: planet.id,
        name: planet.name,
        x: screen.x,
        y: screen.y - planetSize - 8,
        visible: true,
        type: planet.objectType,
      });

      // Draw moons when zoomed in enough
      if (this.zoom > 2) {
        const moons = getMoonsOfParent(planet.id);
        // Only render the major moons (Galilean, Titan, Triton, Charon, etc.)
        // to keep the view clean — limit to moons with diameter > 500 km
        const majorMoons = moons.filter(m => (m.diameter || 0) > 500);
        for (const moon of majorMoons) {
          if (!moon.orbitalRadius || !moon.orbitalPeriod) continue;
          // Moon orbital radius is in km — convert to AU for display
          const moonAu = moon.orbitalRadius / 149.6e6;
          // Scale moon orbit to be visible relative to planet
          const moonOrbitRadius = Math.max(planetSize + 5, Math.min(planetSize * 4, moonAu * 500 * this.zoom));
          const moonAngle = (simTime / Math.abs(moon.orbitalPeriod)) * Math.PI * 2;
          const moonX = screen.x + Math.cos(moonAngle) * moonOrbitRadius;
          const moonY = screen.y + Math.sin(moonAngle) * moonOrbitRadius;

          // Moon orbit trail — fading angular path around planet
          this._recordAngleTrail(moon.id, moonAngle);
          this._drawAngleTrail(moon.id, screen, moonOrbitRadius, moon.color || '#aaa');

          // Moon orbit path
          if (this.showOrbits) {
            ctx.strokeStyle = 'rgba(150, 180, 220, 0.08)';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.arc(screen.x, screen.y, moonOrbitRadius, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Moon body
          const moonSize = Math.max(1.5, Math.min(4, Math.log(moon.diameter + 1) * 0.6));
          ctx.fillStyle = moon.color || '#aaa';
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonSize, 0, Math.PI * 2);
          ctx.fill();

          // Moon phase — shadow showing illuminated portion
          if (this.eventState?.moonPhase && moon.id === 'moon') {
            renderMoonPhase(ctx, this.eventState.moonPhase.illuminatedFraction,
              this.eventState.moonPhase.waxing, moonX, moonY, moonSize);
          }

          // Lunar eclipse — Earth's shadow on the Moon
          if (moon.id === 'moon' && this.eventState?.lunarEclipse?.isEclipse) {
            renderLunarEclipse(ctx, this.eventState.lunarEclipse, { x: moonX, y: moonY }, moonSize);
          }

          // Moon label when zoomed in further
          if (this.zoom > 4) {
            labels.push({
              id: moon.id,
              name: moon.name,
              x: moonX,
              y: moonY - moonSize - 5,
              visible: true,
              type: moon.objectType,
            });
          }
        }
      }
    }

    // ─── Draw dwarf planets ──────────────────────────────────────────────────
    for (const dwarf of DWARF_PLANETS) {
      if (!dwarf.orbitalRadius || !dwarf.orbitalPeriod) continue;
      const pos = getOrbitalPosition(
        dwarf.orbitalRadius, dwarf.orbitalPeriod,
        dwarf.eccentricity, dwarf.inclination,
        simTime, this.dwarfPhases[dwarf.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);

      // Orbit trail
      this._recordTrail(dwarf.id, pos.x, pos.y);
      this._drawTrail(dwarf.id, dwarf.color || '#aaa');

      const dwarfSize = Math.max(2.5, Math.log(dwarf.diameter / 100 + 1) * 3) * Math.sqrt(this.zoom);

      // Glow
      const dGlow = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, dwarfSize * 2);
      dGlow.addColorStop(0, (dwarf.glowColor || dwarf.color) + '50');
      dGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = dGlow;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, dwarfSize * 2, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = dwarf.color || '#aaa';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, dwarfSize, 0, Math.PI * 2);
      ctx.fill();

      // Selected highlight
      if (this.selectedId === dwarf.id) {
        ctx.strokeStyle = 'rgba(180, 140, 220, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, dwarfSize + 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      labels.push({
        id: dwarf.id, name: dwarf.name,
        x: screen.x, y: screen.y - dwarfSize - 6,
        visible: true, type: 'Dwarf Planet',
      });

      // Pluto-Charon binary: render Charon as a companion when zoomed in
      if (dwarf.id === 'pluto' && this.zoom > 3) {
        const charon = getMoonsOfParent('pluto').find(m => m.id === 'charon');
        if (charon && charon.orbitalRadius && charon.orbitalPeriod) {
          const charonAu = charon.orbitalRadius / 149.6e6;
          const charonOrbitR = Math.max(dwarfSize + 4, Math.min(dwarfSize * 3, charonAu * 500 * this.zoom));
          const charonAngle = (simTime / Math.abs(charon.orbitalPeriod)) * Math.PI * 2;
          const charonX = screen.x + Math.cos(charonAngle) * charonOrbitR;
          const charonY = screen.y + Math.sin(charonAngle) * charonOrbitR;
          const charonSize = Math.max(1.5, Math.min(3, Math.log(charon.diameter + 1) * 0.5));
          ctx.fillStyle = charon.color || '#999';
          ctx.beginPath();
          ctx.arc(charonX, charonY, charonSize, 0, Math.PI * 2);
          ctx.fill();
          if (this.showOrbits) {
            ctx.strokeStyle = 'rgba(180, 160, 200, 0.12)';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.arc(screen.x, screen.y, charonOrbitR, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (this.zoom > 5) {
            labels.push({ id: 'charon', name: 'Charon', x: charonX, y: charonY - charonSize - 4, visible: true, type: 'Natural Satellite' });
          }
        }
      }
    }

    // ─── Draw named major asteroids (Vesta, Pallas, Hygiea, Psyche) ──────────
    for (const ast of MAIN_BELT_ASTEROIDS) {
      if (!ast.orbitalRadius || !ast.orbitalPeriod) continue;
      const pos = getOrbitalPosition(
        ast.orbitalRadius, ast.orbitalPeriod,
        ast.eccentricity, ast.inclination,
        simTime, this.asteroidPhases[ast.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);

      // Orbit trail
      this._recordTrail(ast.id, pos.x, pos.y);
      this._drawTrail(ast.id, ast.color || '#b0a080');

      const astSize = Math.max(2, Math.log(ast.diameter / 50 + 1) * 2.5) * Math.sqrt(this.zoom);

      // Glow
      ctx.fillStyle = (ast.glowColor || ast.color) + '40';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, astSize * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = ast.color || '#b0a080';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, astSize, 0, Math.PI * 2);
      ctx.fill();

      // Selected highlight
      if (this.selectedId === ast.id) {
        ctx.strokeStyle = 'rgba(220, 180, 120, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, astSize + 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Label only when zoomed in enough to see the belt
      if (this.zoom > 1.5) {
        labels.push({
          id: ast.id, name: ast.name,
          x: screen.x, y: screen.y - astSize - 5,
          visible: true, type: 'Asteroid',
        });
      }
    }

    // ─── Draw trans-Neptunian objects (Sedna, Quaoar, Orcus...) ──────────────
    for (const tno of TRANS_NEPTUNIAN_OBJECTS) {
      if (!tno.orbitalRadius || !tno.orbitalPeriod) continue;
      const pos = getOrbitalPosition(
        tno.orbitalRadius, tno.orbitalPeriod,
        tno.eccentricity, tno.inclination,
        simTime, this.tnoPhases[tno.id]
      );
      const screen = this.auToScreen(pos.x, pos.y);

      // Orbit trail
      this._recordTrail(tno.id, pos.x, pos.y);
      this._drawTrail(tno.id, tno.color || '#888');

      const tnoSize = Math.max(2, Math.log(tno.diameter / 100 + 1) * 2.5) * Math.sqrt(this.zoom);

      ctx.fillStyle = (tno.glowColor || tno.color) + '40';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, tnoSize * 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = tno.color || '#888';
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, tnoSize, 0, Math.PI * 2);
      ctx.fill();

      if (this.selectedId === tno.id) {
        ctx.strokeStyle = 'rgba(160, 130, 200, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, tnoSize + 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (this.zoom > 1) {
        labels.push({
          id: tno.id, name: tno.name,
          x: screen.x, y: screen.y - tnoSize - 5,
          visible: true, type: 'Trans-Neptunian Object',
        });
      }
    }

    // ─── Draw comets with coma and tails ─────────────────────────────────────
    if (this.eventState?.comets) {
      const sunScreen = { x: cx, y: cy };
      const pixelPerAU = auToPixels(2, maxRadius) - auToPixels(1, maxRadius);
      for (const [cometId, cometState] of Object.entries(this.eventState.comets)) {
        if (cometState.activityLevel < 0.02) continue;
        const cometScreen = this.auToScreen(cometState.pos.x, cometState.pos.y);
        renderComet(ctx, cometState, cometScreen, sunScreen, pixelPerAU);
        if (cometState.activityLevel > 0.1) {
          labels.push({
            id: cometId, name: cometState.comet.name,
            x: cometScreen.x, y: cometScreen.y - 8,
            visible: true, type: 'Comet',
          });
        }
      }
    }

    // ─── Meteor shower — stream and meteors ──────────────────────────────────
    if (this.eventState) {
      const activeShowerId = this.activeEvent?.type === 'meteor_shower' ? this.activeEvent.subtype : null;
      if (activeShowerId) {
        const showerState = astroEventEngine.getMeteorShowerState(simTime, activeShowerId);
        if (showerState) {
          renderMeteorShowerStream(ctx, showerState, cx, cy, auToPixels, maxRadius, simTime);
        }
      }
      this.eventState.activeShowers?.forEach(({ shower, activity }) => {
        if (activity > 0.1 && shower.id !== activeShowerId) {
          renderMeteorShowerStream(ctx, { shower, activity, isActive: true }, cx, cy, auToPixels, maxRadius, simTime);
        }
      });

      // Individual meteors when zoomed in on Earth
      if (this.zoom > 3) {
        const earthPlanet = PLANETS.find(p => p.id === 'earth');
        if (earthPlanet) {
          const earthPos = getOrbitalPosition(
            earthPlanet.orbitalRadius, earthPlanet.orbitalPeriod,
            earthPlanet.eccentricity, earthPlanet.inclination,
            simTime, this.planetPhases.earth
          );
          const earthScreen = this.auToScreen(earthPos.x, earthPos.y);
          const earthSize = Math.max(3, Math.log(earthPlanet.diameter / 1000 + 1) * 4) * Math.sqrt(this.zoom);

          if (activeShowerId) {
            const showerState = astroEventEngine.getMeteorShowerState(simTime, activeShowerId);
            if (showerState?.isActive) {
              renderMeteors(ctx, showerState, earthScreen, earthSize, simTime);
            }
          }
          this.eventState.activeShowers?.forEach(({ shower, activity }) => {
            if (activity > 0.3 && shower.id !== activeShowerId) {
              renderMeteors(ctx, { shower, activity, isActive: true }, earthScreen, earthSize, simTime);
            }
          });
        }
      }
    }

    // Update labels — throttled to ~3fps to avoid React re-render overhead
    this._frameCount = (this._frameCount || 0) + 1;
    if (this._frameCount % 20 === 0) {
      this.onLabelsUpdate(labels);
    }
  }

  setTimeSpeed(speed) {
    motionEngine.setTimeScale(speed);
  }

  setPaused(paused) {
    motionEngine.setPaused(paused);
  }

  setShowOrbits(show) {
    this.showOrbits = show;
  }

  setSelected(id) {
    this.selectedId = id;
  }

  dispose() {
    cancelAnimationFrame(this.animationId);
    this.canvas.removeEventListener('touchstart', this._onTouchStart);
    this.canvas.removeEventListener('touchmove', this._onTouchMove);
    this.canvas.removeEventListener('touchend', this._onTouchEnd);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mouseup', this._onMouseUp);
    this.canvas.removeEventListener('wheel', this._onWheel);
    window.removeEventListener('resize', this._onResize);
  }
}

const SolarSystemCanvas = forwardRef(({ onObjectSelect, onLabelsUpdate, timeSpeed = 1, isPaused = false, selectedId = null, showOrbits = true, showTrails = true, showBeltGlow = false }, ref) => {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);

  useImperativeHandle(ref, () => ({
    setSelected: (id) => rendererRef.current?.setSelected(id),
    setTimeSpeed: (speed) => rendererRef.current?.setTimeSpeed(speed),
    setPaused: (paused) => rendererRef.current?.setPaused(paused),
    setShowOrbits: (show) => rendererRef.current?.setShowOrbits(show),
    setShowTrails: (show) => rendererRef.current?.setShowTrails(show),
    setShowBeltGlow: (show) => rendererRef.current?.setShowBeltGlow(show),
    setActiveEvent: (event) => rendererRef.current?.setActiveEvent(event),
  }));

  useEffect(() => {
    if (!canvasRef.current || rendererRef.current) return;

    const renderer = new SolarSystemRenderer(canvasRef.current, {
      onObjectSelect: onObjectSelect || (() => {}),
      onLabelsUpdate: onLabelsUpdate || (() => {}),
    });
    rendererRef.current = renderer;

    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
  }, []);

  // Sync props to renderer
  useEffect(() => {
    rendererRef.current?.setTimeSpeed(timeSpeed);
  }, [timeSpeed]);

  useEffect(() => {
    rendererRef.current?.setPaused(isPaused);
  }, [isPaused]);

  useEffect(() => {
    rendererRef.current?.setSelected(selectedId);
  }, [selectedId]);

  useEffect(() => {
    rendererRef.current?.setShowOrbits(showOrbits);
  }, [showOrbits]);

  useEffect(() => {
    rendererRef.current?.setShowTrails(showTrails);
  }, [showTrails]);

  useEffect(() => {
    rendererRef.current?.setShowBeltGlow(showBeltGlow);
  }, [showBeltGlow]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full touch-none"
      style={{ display: 'block' }}
    />
  );
});

SolarSystemCanvas.displayName = 'SolarSystemCanvas';
export default SolarSystemCanvas;