// SkyCanvas — 2D Canvas renderer for Earth-based sky observation
// Renders: sky gradient, horizon, stars, constellations, Sun, Moon, planets, meteors
// No WebGL — pure Canvas 2D for maximum Android compatibility.
// Touch: drag to rotate camera, pinch to zoom. Mouse: drag + wheel.

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import {
  dateToJD, lst, equatorialToHorizontal, sunPosition, moonPosition, moonPhase,
  planetPosition, getSkyColors, checkSolarEclipse, checkLunarEclipse,
} from '../../lib/skyAstronomy';
import { STARS, CONSTELLATIONS, SPECTRAL_COLORS } from '../../data/constellations';
import { METEOR_SHOWERS, getShowerActivity } from '../../data/solarSystem/astronomicalEvents';

const PLANET_IDS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

class SkyRenderer {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onEventUpdate = options.onEventUpdate || (() => {});
    this.onObjectTap = options.onObjectTap || (() => {});

    // Camera tracking — follow a specific object or celestial position
    this.trackingObject = null; // 'sun', 'moon', planet id, or null
    this.trackingRA = null; // for radiant tracking
    this.trackingDec = null;

    // Observer state
    this.observerLat = options.lat || 42.78;
    this.observerLon = options.lon || 59.06;
    this.simDateTime = options.dateTime || new Date();
    this.timeSpeed = 1; // seconds per real second
    this.isPaused = false;

    // Camera state
    this.centerAz = 0; // 0 = North
    this.centerAlt = 45; // 45° = halfway up
    this.fov = 140; // horizontal FOV in degrees

    // Toggles
    this.showConstellations = true;
    this.showLabels = true;
    this.showHorizon = true;
    this.showLandscape = true;
    this.activeShower = null;
    this.meteorIntensity = 1;

    // Meteors
    this.meteors = [];
    this.lastMeteorTime = 0;

    // Interaction
    this.isDragging = false;
    this.lastTouch = { x: 0, y: 0 };
    this.lastTouchDist = 0;
    this.touchStart = null;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.resize();
    this.bindEvents();
    this._lastFrame = performance.now();
    this.animate = this.animate.bind(this);
    this.animationId = requestAnimationFrame(this.animate);
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.width = w;
    this.height = h;
  }

  // ─── Projection: alt/az → screen coordinates ──────────────────────────────
  project(alt, az) {
    let relAz = az - this.centerAz;
    relAz = ((relAz + 540) % 360) - 180; // normalize to -180..180
    const relAlt = alt - this.centerAlt;

    const hFOV = this.fov;
    const vFOV = Math.min(this.fov * (this.height / this.width), 150);

    if (Math.abs(relAz) > hFOV / 2 || Math.abs(relAlt) > vFOV / 2) return null;

    const x = (relAz / (hFOV / 2) * 0.5 + 0.5) * this.width;
    const y = (0.5 - relAlt / (vFOV / 2) * 0.5) * this.height;
    return { x, y };
  }

  // ─── Main animation loop ──────────────────────────────────────────────────
  animate(now) {
    this.animationId = requestAnimationFrame(this.animate);
    const deltaMs = now - this._lastFrame;
    this._lastFrame = now;
    const deltaSec = Math.min(deltaMs / 1000, 0.1);

    if (!this.isPaused) {
      this.simDateTime = new Date(this.simDateTime.getTime() + deltaSec * this.timeSpeed * 1000);
    }

    this.render();
  }

  render() {
    const ctx = this.ctx;
    const w = this.width, h = this.height;

    // ─── Camera tracking — follow the tracked object across the sky ─────────
    const jd = dateToJD(this.simDateTime);
    if (this.trackingObject) {
      const lstHours = lst(jd, this.observerLon);
      let eqPos;
      if (this.trackingObject === 'sun') eqPos = sunPosition(jd);
      else if (this.trackingObject === 'moon') eqPos = moonPosition(jd);
      else eqPos = planetPosition(this.trackingObject, jd);
      if (eqPos) {
        const altAz = equatorialToHorizontal(eqPos.ra, eqPos.dec, this.observerLat, lstHours);
        this.centerAlt = altAz.alt;
        this.centerAz = altAz.az;
      }
    } else if (this.trackingRA != null) {
      const lstHours = lst(jd, this.observerLon);
      const altAz = equatorialToHorizontal(this.trackingRA, this.trackingDec, this.observerLat, lstHours);
      this.centerAlt = altAz.alt;
      this.centerAz = altAz.az;
    }
    const lstHours = lst(jd, this.observerLon);
    const sunEq = sunPosition(jd);
    const sunAltAz = equatorialToHorizontal(sunEq.ra, sunEq.dec, this.observerLat, lstHours);
    const moonEq = moonPosition(jd);
    const moonAltAz = equatorialToHorizontal(moonEq.ra, moonEq.dec, this.observerLat, lstHours);
    const phase = moonPhase(jd);
    const sky = getSkyColors(sunAltAz.alt);

    // ─── Sky gradient ───────────────────────────────────────────────────────
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, sky.zenith);
    grad.addColorStop(1, sky.horizon);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // ─── Stars ───────────────────────────────────────────────────────────────
    const starOpacity = sky.starOpacity;
    if (starOpacity > 0.01) {
      const starPositions = [];
      for (const star of STARS) {
        const altAz = equatorialToHorizontal(star.ra, star.dec, this.observerLat, lstHours);
        if (altAz.alt < -1) continue;
        const screen = this.project(altAz.alt, altAz.az);
        if (!screen) continue;
        const size = Math.max(0.5, 3 - star.mag * 0.5);
        const color = SPECTRAL_COLORS[star.spec] || '#ffffff';
        const opacity = starOpacity * Math.min(1, (altAz.alt + 5) / 10);

        // Bright star glow
        if (star.mag < 1.5) {
          const glowGrad = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, size * 4);
          glowGrad.addColorStop(0, color + Math.floor(opacity * 80).toString(16).padStart(2, '0'));
          glowGrad.addColorStop(1, color + '00');
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, size * 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = color;
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        starPositions.push({ star, screen, altAz });
      }

      // ─── Constellation lines ────────────────────────────────────────────────
      if (this.showConstellations) {
        ctx.strokeStyle = `rgba(100, 180, 255, ${starOpacity * 0.25})`;
        ctx.lineWidth = 1;
        for (const con of CONSTELLATIONS) {
          for (const [id1, id2] of con.lines) {
            const s1 = starPositions.find(sp => sp.star.id === id1);
            const s2 = starPositions.find(sp => sp.star.id === id2);
            if (s1 && s2) {
              ctx.beginPath();
              ctx.moveTo(s1.screen.x, s1.screen.y);
              ctx.lineTo(s2.screen.x, s2.screen.y);
              ctx.stroke();
            }
          }
        }
      }

      // ─── Star labels ──────────────────────────────────────────────────────────
      if (this.showLabels) {
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'left';
        for (const sp of starPositions) {
          if (sp.star.mag > 2.0) continue;
          ctx.fillStyle = `rgba(200, 220, 255, ${starOpacity * 0.6})`;
          ctx.fillText(sp.star.name, sp.screen.x + 5, sp.screen.y + 3);
        }

        // Constellation labels
        if (this.showConstellations) {
          ctx.font = 'bold 11px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          for (const con of CONSTELLATIONS) {
            const conStars = starPositions.filter(sp => sp.star.con === con.id);
            if (conStars.length < 2) continue;
            const cx = conStars.reduce((s, sp) => s + sp.screen.x, 0) / conStars.length;
            const cy = conStars.reduce((s, sp) => s + sp.screen.y, 0) / conStars.length;
            ctx.fillStyle = `rgba(100, 180, 255, ${starOpacity * 0.4})`;
            ctx.fillText(con.nameUz, cx, cy - 15);
          }
        }
      }
    }

    // ─── Sun ─────────────────────────────────────────────────────────────────
    if (sunAltAz.alt > -2) {
      const sunScreen = this.project(sunAltAz.alt, sunAltAz.alt > 0 ? sunAltAz.az : sunAltAz.az);
      if (sunScreen) {
        const sunSize = Math.max(8, 15 * (1 - Math.abs(sunAltAz.alt) / 90));
        // Atmospheric color near horizon
        let sunColor = '#FFE060';
        if (sunAltAz.alt < 10) sunColor = '#FF9040';
        if (sunAltAz.alt < 3) sunColor = '#FF6020';

        // Glow
        const glowGrad = ctx.createRadialGradient(sunScreen.x, sunScreen.y, 0, sunScreen.x, sunScreen.y, sunSize * 3);
        glowGrad.addColorStop(0, sunColor + '80');
        glowGrad.addColorStop(1, sunColor + '00');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(sunScreen.x, sunScreen.y, sunSize * 3, 0, Math.PI * 2);
        ctx.fill();

        // Disk
        ctx.fillStyle = sunColor;
        ctx.beginPath();
        ctx.arc(sunScreen.x, sunScreen.y, sunSize, 0, Math.PI * 2);
        ctx.fill();

        // Solar eclipse — Moon's disk on Sun
        const eclipse = checkSolarEclipse(jd, this.observerLat, this.observerLon);
        if (eclipse.isEclipse) {
          const moonScreen = this.project(eclipse.moonAltAz.alt, eclipse.moonAltAz.az);
          if (moonScreen) {
            const moonDiskSize = Math.max(6, sunSize * (eclipse.moonSize / eclipse.sunSize));
            if (eclipse.type === 'total') {
              // Corona
              const coronaGrad = ctx.createRadialGradient(sunScreen.x, sunScreen.y, moonDiskSize, sunScreen.x, sunScreen.y, moonDiskSize * 3);
              coronaGrad.addColorStop(0, 'rgba(255, 255, 220, 0.6)');
              coronaGrad.addColorStop(0.5, 'rgba(200, 200, 255, 0.2)');
              coronaGrad.addColorStop(1, 'rgba(100, 100, 255, 0)');
              ctx.fillStyle = coronaGrad;
              ctx.beginPath();
              ctx.arc(sunScreen.x, sunScreen.y, moonDiskSize * 3, 0, Math.PI * 2);
              ctx.fill();
            }
            // Moon's dark disk
            ctx.fillStyle = '#1a1a1a';
            ctx.beginPath();
            ctx.arc(moonScreen.x, moonScreen.y, moonDiskSize, 0, Math.PI * 2);
            ctx.fill();
          }
          this.onEventUpdate({ type: 'solar_eclipse', ...eclipse });
        }

        if (this.showLabels) {
          ctx.font = 'bold 10px Orbitron, sans-serif';
          ctx.fillStyle = 'rgba(255, 200, 100, 0.7)';
          ctx.textAlign = 'left';
          ctx.fillText('Quyosh', sunScreen.x + sunSize + 4, sunScreen.y + 3);
        }
      }
    }

    // ─── Moon ────────────────────────────────────────────────────────────────
    if (moonAltAz.alt > -2) {
      const moonScreen = this.project(moonAltAz.alt, moonAltAz.az);
      if (moonScreen) {
        const moonSize = Math.max(6, 12 * (1 - Math.abs(moonAltAz.alt) / 90));

        // Glow
        const glowGrad = ctx.createRadialGradient(moonScreen.x, moonScreen.y, 0, moonScreen.x, moonScreen.y, moonSize * 2.5);
        glowGrad.addColorStop(0, 'rgba(220, 220, 240, 0.3)');
        glowGrad.addColorStop(1, 'rgba(220, 220, 240, 0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(moonScreen.x, moonScreen.y, moonSize * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Moon disk
        ctx.fillStyle = '#D0D0D8';
        ctx.beginPath();
        ctx.arc(moonScreen.x, moonScreen.y, moonSize, 0, Math.PI * 2);
        ctx.fill();

        // Moon phase shadow
        this.drawMoonPhase(ctx, phase.illuminatedFraction, phase.isWaxing, moonScreen.x, moonScreen.y, moonSize);

        // Lunar eclipse darkening
        const lunarEclipse = checkLunarEclipse(jd, this.observerLat, this.observerLon);
        if (lunarEclipse.isEclipse) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(moonScreen.x, moonScreen.y, moonSize, 0, Math.PI * 2);
          ctx.clip();
          const darkness = lunarEclipse.umbralDepth * 0.7;
          ctx.fillStyle = `rgba(15, 10, 20, ${darkness})`;
          ctx.fillRect(moonScreen.x - moonSize, moonScreen.y - moonSize, moonSize * 2, moonSize * 2);
          if (lunarEclipse.umbralDepth > 0.6) {
            ctx.fillStyle = `rgba(130, 40, 25, ${(lunarEclipse.umbralDepth - 0.6) * 0.5})`;
            ctx.fillRect(moonScreen.x - moonSize, moonScreen.y - moonSize, moonSize * 2, moonSize * 2);
          }
          ctx.restore();
          this.onEventUpdate({ type: 'lunar_eclipse', ...lunarEclipse });
        }

        if (this.showLabels) {
          ctx.font = 'bold 10px Orbitron, sans-serif';
          ctx.fillStyle = 'rgba(220, 220, 240, 0.7)';
          ctx.textAlign = 'left';
          ctx.fillText(`Oy (${phase.phaseName})`, moonScreen.x + moonSize + 4, moonScreen.y + 3);
        }
      }
    }

    // ─── Planets ─────────────────────────────────────────────────────────────
    for (const pid of PLANET_IDS) {
      const planet = planetPosition(pid, jd);
      if (!planet) continue;
      const altAz = equatorialToHorizontal(planet.ra, planet.dec, this.observerLat, lstHours);
      if (altAz.alt < 0) continue;
      const screen = this.project(altAz.alt, altAz.az);
      if (!screen) continue;

      const size = Math.max(2, 4 - Math.abs(planet.magnitude) * 0.5);
      const opacity = Math.min(1, starOpacity + 0.3);

      // Glow
      const glowGrad = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, size * 3);
      glowGrad.addColorStop(0, planet.color + Math.floor(opacity * 60).toString(16).padStart(2, '0'));
      glowGrad.addColorStop(1, planet.color + '00');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, size * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = planet.color;
      ctx.globalAlpha = Math.max(0.4, opacity);
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (this.showLabels) {
        ctx.font = '9px Inter, sans-serif';
        ctx.fillStyle = `rgba(200, 200, 255, ${opacity * 0.7})`;
        ctx.textAlign = 'left';
        ctx.fillText(planet.name, screen.x + size + 3, screen.y + 2);
      }
    }

    // ─── Meteor shower ──────────────────────────────────────────────────────
    this.updateMeteors(jd, lstHours);

    // ─── Horizon & cardinal directions ───────────────────────────────────────
    if (this.showHorizon) {
      this.drawHorizon(ctx, w, h);
    }

    // ─── Twilight phase label ────────────────────────────────────────────────
    ctx.font = 'bold 10px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(150, 180, 220, 0.5)';
    ctx.fillText(sky.phase, w / 2, 20);
  }

  // ─── Moon phase shadow drawing ─────────────────────────────────────────────
  drawMoonPhase(ctx, illuminatedFraction, isWaxing, x, y, r) {
    if (illuminatedFraction > 0.99) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();

    if (illuminatedFraction < 0.02) {
      ctx.fillStyle = 'rgba(15, 15, 25, 0.85)';
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.restore();
      return;
    }

    const cosPhase = 1 - 2 * illuminatedFraction;
    const termWidth = Math.abs(r * cosPhase);
    ctx.fillStyle = 'rgba(15, 15, 25, 0.78)';

    ctx.beginPath();
    if (isWaxing) {
      ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, true);
      if (illuminatedFraction < 0.5) {
        ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, false);
      } else {
        ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, true);
      }
    } else {
      ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false);
      if (illuminatedFraction < 0.5) {
        ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, true);
      } else {
        ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, false);
      }
    }
    ctx.fill();
    ctx.restore();
  }

  // ─── Horizon and cardinal directions ───────────────────────────────────────
  drawHorizon(ctx, w, h) {
    const vFOV = Math.min(this.fov * (this.height / this.width), 150);
    const horizonY = (0.5 + this.centerAlt / (vFOV / 2) * 0.5) * h;

    if (horizonY > h || horizonY < 0) return;

    // Horizon line
    ctx.strokeStyle = 'rgba(100, 150, 200, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();

    // Landscape silhouette
    if (this.showLandscape) {
      ctx.fillStyle = 'rgba(5, 8, 15, 0.9)';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const peaks = 12;
      for (let i = 0; i <= peaks; i++) {
        const x = (i / peaks) * w;
        const peakHeight = 15 + Math.sin(i * 2.3) * 10 + Math.cos(i * 1.7) * 8;
        ctx.lineTo(x, horizonY + peakHeight);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    }

    // Cardinal directions
    const dirs = [
      { label: 'Shimol', az: 0 },
      { label: 'Sharq', az: 90 },
      { label: 'Janub', az: 180 },
      { label: 'G\'arbiy', az: 270 },
    ];
    ctx.font = 'bold 11px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    for (const dir of dirs) {
      const screen = this.project(0, dir.az);
      if (screen && screen.y < h && screen.y > 0) {
        ctx.fillStyle = 'rgba(100, 180, 255, 0.5)';
        ctx.fillText(dir.label, screen.x, Math.min(h - 5, screen.y + 15));
      }
    }
  }

  // ─── Meteor shower system ──────────────────────────────────────────────────
  updateMeteors(jd, lstHours) {
    const ctx = this.ctx;
    const now = performance.now();

    // Generate new meteors
    let shower = null;
    let activity = 0;

    if (this.activeShower) {
      shower = METEOR_SHOWERS.find(s => s.id === this.activeShower);
      if (shower) {
        const dayOfYear = ((jd - 2451545.0) % 365.25 + 365.25) % 365.25 + 1;
        activity = getShowerActivity(shower, dayOfYear);
      }
    } else {
      // Auto-detect active showers
      const dayOfYear = ((jd - 2451545.0) % 365.25 + 365.25) % 365.25 + 1;
      const active = METEOR_SHOWERS.filter(s => {
        const a = getShowerActivity(s, dayOfYear);
        return a > 0.3;
      });
      if (active.length > 0) {
        shower = active[0];
        activity = getShowerActivity(shower, dayOfYear);
      }
    }

    if (shower && activity > 0.1) {
      // Calculate radiant position
      const radiantAltAz = equatorialToHorizontal(shower.radiantRA, shower.radiantDec, this.observerLat, lstHours);
      const radiantScreen = this.project(radiantAltAz.alt, radiantAltAz.az);

      // Generate meteors at a rate based on ZHR and intensity
      const rate = (shower.zhr * activity * this.meteorIntensity) / 3600; // per second
      const expectedMeteors = rate * ((now - this.lastMeteorTime) / 1000);
      if (Math.random() < expectedMeteors) {
        this.spawnMeteor(radiantAltAz, radiantScreen);
      }
      this.lastMeteorTime = now;

      // Update and render meteors
      this.meteors = this.meteors.filter(m => {
        m.age += 0.016; // ~60fps
        if (m.age > m.lifetime) return false;

        const t = m.age / m.lifetime;
        const startScreen = this.project(m.startAlt, m.startAz);
        const endScreen = this.project(m.endAlt, m.endAz);

        if (startScreen && endScreen) {
          const alpha = (1 - t) * m.brightness;
          const grad = ctx.createLinearGradient(startScreen.x, startScreen.y, endScreen.x, endScreen.y);
          grad.addColorStop(0, `rgba(255, 255, 240, ${alpha})`);
          grad.addColorStop(0.3, `rgba(200, 220, 255, ${alpha * 0.7})`);
          grad.addColorStop(1, 'rgba(200, 220, 255, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = m.isFireball ? 2.5 : 1.2;
          ctx.beginPath();
          ctx.moveTo(startScreen.x, startScreen.y);
          ctx.lineTo(endScreen.x, endScreen.y);
          ctx.stroke();

          // Bright head
          if (t < 0.3) {
            ctx.fillStyle = `rgba(255, 255, 240, ${alpha})`;
            ctx.beginPath();
            ctx.arc(startScreen.x, startScreen.y, m.isFireball ? 2 : 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        return true;
      });

      // Radiant marker
      if (radiantScreen) {
        ctx.strokeStyle = `rgba(255, 200, 100, 0.3)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(radiantScreen.x, radiantScreen.y, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '9px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255, 200, 100, 0.5)';
        ctx.textAlign = 'left';
        ctx.fillText(`${shower.name} radiant`, radiantScreen.x + 18, radiantScreen.y);
      }
    } else {
      this.meteors = [];
    }
  }

  spawnMeteor(radiantAltAz, radiantScreen) {
    // Random direction away from radiant
    const angle = Math.random() * Math.PI * 2;
    const dist = 5 + Math.random() * 20; // degrees
    const startOffset = Math.random() * 5; // small offset from radiant

    // Start near radiant
    const startAlt = radiantAltAz.alt + Math.sin(angle) * startOffset;
    let startAz = radiantAltAz.az + Math.cos(angle) * startOffset;

    // End point — away from radiant
    const endAlt = radiantAltAz.alt + Math.sin(angle) * (startOffset + dist);
    let endAz = radiantAltAz.az + Math.cos(angle) * (startOffset + dist);

    // Clamp
    if (startAlt < 0 || endAlt < 0) return;

    const isFireball = Math.random() < 0.05;
    const brightness = isFireball ? 0.8 + Math.random() * 0.2 : 0.3 + Math.random() * 0.5;

    this.meteors.push({
      startAlt, startAz, endAlt, endAz,
      age: 0,
      lifetime: 0.5 + Math.random() * 1.5,
      brightness,
      isFireball,
    });
  }

  // ─── Event handlers ───────────────────────────────────────────────────────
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

  onResize() { this.resize(); }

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
      this.fov = Math.max(40, Math.min(180, this.fov - delta * 10));
      this.lastTouchDist = dist;
    } else if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - this.lastTouch.x;
      const dy = e.touches[0].clientY - this.lastTouch.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this.isDragging = true;
      this.centerAz -= dx * 0.15;
      this.centerAlt = Math.max(-10, Math.min(90, this.centerAlt + dy * 0.1));
      this.centerAz = ((this.centerAz % 360) + 360) % 360;
      this.lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }

  onTouchEnd(e) {
    if (!this.isDragging && this.touchStart && e.changedTouches.length === 1) {
      const t = e.changedTouches[0];
      const dist = Math.hypot(t.clientX - this.touchStart.x, t.clientY - this.touchStart.y);
      if (dist < 15) this.handleTap(t.clientX, t.clientY);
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
      this.centerAz -= dx * 0.15;
      this.centerAlt = Math.max(-10, Math.min(90, this.centerAlt + dy * 0.1));
      this.centerAz = ((this.centerAz % 360) + 360) % 360;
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
    const delta = e.deltaY > 0 ? 5 : -5;
    this.fov = Math.max(40, Math.min(180, this.fov + delta));
  }

  // ─── Tap detection — identify which sky object was tapped ──────────────────
  handleTap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const jd = dateToJD(this.simDateTime);
    const lstHours = lst(jd, this.observerLon);

    // Check Sun
    const sunEq = sunPosition(jd);
    const sunAltAz = equatorialToHorizontal(sunEq.ra, sunEq.dec, this.observerLat, lstHours);
    if (sunAltAz.alt > -2) {
      const sunScreen = this.project(sunAltAz.alt, sunAltAz.az);
      if (sunScreen) {
        const dist = Math.hypot(x - sunScreen.x, y - sunScreen.y);
        if (dist < 35) { this.onObjectTap('sun', 'sun'); return; }
      }
    }

    // Check Moon
    const moonEq = moonPosition(jd);
    const moonAltAz = equatorialToHorizontal(moonEq.ra, moonEq.dec, this.observerLat, lstHours);
    if (moonAltAz.alt > -2) {
      const moonScreen = this.project(moonAltAz.alt, moonAltAz.az);
      if (moonScreen) {
        const dist = Math.hypot(x - moonScreen.x, y - moonScreen.y);
        if (dist < 30) { this.onObjectTap('moon', 'moon'); return; }
      }
    }

    // Check planets
    for (const pid of PLANET_IDS) {
      const planet = planetPosition(pid, jd);
      if (!planet) continue;
      const altAz = equatorialToHorizontal(planet.ra, planet.dec, this.observerLat, lstHours);
      if (altAz.alt < 0) continue;
      const screen = this.project(altAz.alt, altAz.az);
      if (!screen) continue;
      const dist = Math.hypot(x - screen.x, y - screen.y);
      if (dist < 25) { this.onObjectTap(pid, 'planet'); return; }
    }
  }

  setTrackingObject(id) { this.trackingObject = id; this.trackingRA = null; this.trackingDec = null; }
  setTrackingPosition(ra, dec) { this.trackingRA = ra; this.trackingDec = dec; this.trackingObject = null; }
  clearTracking() { this.trackingObject = null; this.trackingRA = null; this.trackingDec = null; }

  // ─── Setters ──────────────────────────────────────────────────────────────
  setObserver(lat, lon) { this.observerLat = lat; this.observerLon = lon; }
  setDateTime(date) { this.simDateTime = new Date(date); }
  setTimeSpeed(speed) { this.timeSpeed = speed; }
  setPaused(paused) { this.isPaused = paused; }
  setCenterAz(az) { this.centerAz = ((az % 360) + 360) % 360; }
  setCenterAlt(alt) { this.centerAlt = Math.max(-10, Math.min(90, alt)); }
  setFov(fov) { this.fov = Math.max(40, Math.min(180, fov)); }
  setShowConstellations(show) { this.showConstellations = show; }
  setShowLabels(show) { this.showLabels = show; }
  setShowLandscape(show) { this.showLandscape = show; }
  setActiveShower(id) { this.activeShower = id; this.meteors = []; }
  setMeteorIntensity(intensity) { this.meteorIntensity = intensity; }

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

const SkyCanvas = forwardRef(({ lat, lon, dateTime, onEventUpdate, onObjectTap }, ref) => {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);

  useImperativeHandle(ref, () => ({
    setObserver: (lat, lon) => rendererRef.current?.setObserver(lat, lon),
    setDateTime: (date) => rendererRef.current?.setDateTime(date),
    setTimeSpeed: (speed) => rendererRef.current?.setTimeSpeed(speed),
    setPaused: (paused) => rendererRef.current?.setPaused(paused),
    setShowConstellations: (show) => rendererRef.current?.setShowConstellations(show),
    setShowLabels: (show) => rendererRef.current?.setShowLabels(show),
    setShowLandscape: (show) => rendererRef.current?.setShowLandscape(show),
    setActiveShower: (id) => rendererRef.current?.setActiveShower(id),
    setMeteorIntensity: (intensity) => rendererRef.current?.setMeteorIntensity(intensity),
    setTrackingObject: (id) => rendererRef.current?.setTrackingObject(id),
    setTrackingPosition: (ra, dec) => rendererRef.current?.setTrackingPosition(ra, dec),
    clearTracking: () => rendererRef.current?.clearTracking(),
    getDateTime: () => rendererRef.current?.simDateTime,
  }));

  useEffect(() => {
    if (!canvasRef.current || rendererRef.current) return;
    const renderer = new SkyRenderer(canvasRef.current, {
      lat, lon, dateTime, onEventUpdate, onObjectTap,
    });
    rendererRef.current = renderer;
    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full touch-none" style={{ display: 'block' }} />;
});

SkyCanvas.displayName = 'SkyCanvas';
export default SkyCanvas;