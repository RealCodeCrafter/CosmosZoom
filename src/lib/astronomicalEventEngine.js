// Astronomical Event Engine — calculates event geometry from orbital positions
// Uses the same simulation clock (motionEngine) as the Solar System canvas.
// Detects solar/lunar eclipses, moon phases, planetary transits, and comet activity.
// Provides rendering data to the canvas via getEventState().

import { motionEngine } from './celestialMotionEngine';
import { PLANETS } from '../data/solarSystem/planets';
import { COMETS } from '../data/solarSystem/smallBodies';
import {
  EVENT_TYPES, METEOR_SHOWERS, COMET_ACTIVITY,
  simTimeToDayOfYear, getActiveMeteorShowers, getShowerActivity,
} from '../data/solarSystem/astronomicalEvents';

// ─── Orbital position (same formula as SolarSystemCanvas) ────────────────────
function getOrbitalPosition(orbitalRadius, orbitalPeriod, eccentricity, inclination, time, phase = 0) {
  const angle = (time / Math.abs(orbitalPeriod)) * Math.PI * 2 + phase;
  const e = eccentricity || 0;
  const a = orbitalRadius;
  const b = a * Math.sqrt(1 - e * e);
  const x = a * (Math.cos(angle) - e);
  const y = b * Math.sin(angle);
  const incRad = (inclination || 0) * Math.PI / 180;
  return { x, y: y * Math.cos(incRad) };
}

// Moon orbital radius in AU (384,400 km / 149,600,000 km)
const MOON_ORBIT_AU = 384400 / 149.6e6;

// Orbital phases (must match SolarSystemCanvas)
const EARTH_PHASE = 2 * 0.7; // index 2 in PLANETS
const MOON_PHASE = 0;
const MERCURY_PHASE = 0;
const VENUS_PHASE = 1 * 0.7;

// Eclipse alignment threshold (radians) — how close to perfect alignment
const ECLIPSE_THRESHOLD = 0.12; // ~7° — generous for 2D visualization

class AstronomicalEventEngine {
  constructor() {
    this.activeEvent = null; // { type, subtype, label, ... }
    this.subscribers = [];
    this.lastState = null;
  }

  // ─── Core: calculate all positions at current sim time ──────────────────
  getPositions(simTime) {
    const earth = getOrbitalPosition(1.0, 365.25, 0.0167, 0, simTime, EARTH_PHASE);
    const moonOffset = getOrbitalPosition(MOON_ORBIT_AU, 27.32, 0.0549, 5.145, simTime, MOON_PHASE);
    const moon = { x: earth.x + moonOffset.x, y: earth.y + moonOffset.y };
    const mercury = getOrbitalPosition(0.387, 87.97, 0.2056, 7.005, simTime, MERCURY_PHASE);
    const venus = getOrbitalPosition(0.723, 224.7, 0.0068, 3.395, simTime, VENUS_PHASE);

    return { earth, moon, moonOffset, mercury, venus, sun: { x: 0, y: 0 } };
  }

  // ─── Elongation: angle at Earth between Sun and Moon ─────────────────────
  getElongation(pos) {
    const sunDir = { x: -pos.earth.x, y: -pos.earth.y };
    const moonDir = { x: pos.moonOffset.x, y: pos.moonOffset.y };
    const sunMag = Math.hypot(sunDir.x, sunDir.y);
    const moonMag = Math.hypot(moonDir.x, moonDir.y);
    if (sunMag < 1e-10 || moonMag < 1e-10) return 0;
    const dot = (sunDir.x * moonDir.x + sunDir.y * moonDir.y) / (sunMag * moonMag);
    return Math.acos(Math.max(-1, Math.min(1, dot)));
  }

  // ─── Waxing or waning? Cross product of Sun→Earth and Earth→Moon ────────
  isWaxing(pos) {
    const cross = pos.earth.x * pos.moonOffset.y - pos.earth.y * pos.moonOffset.x;
    return cross < 0;
  }

  // ─── Moon phase calculation ──────────────────────────────────────────────
  getMoonPhase(simTime) {
    const pos = this.getPositions(simTime);
    const elongation = this.getElongation(pos);
    const waxing = this.isWaxing(pos);
    const illuminatedFraction = (1 - Math.cos(elongation)) / 2;
    const elongationDeg = elongation * 180 / Math.PI;

    let phaseId, phaseName;
    if (elongationDeg < 10) { phaseId = 'new'; phaseName = 'New Moon'; }
    else if (elongationDeg > 170) { phaseId = 'full'; phaseName = 'Full Moon'; }
    else if (elongationDeg < 80) {
      phaseId = waxing ? 'waxing_crescent' : 'waning_crescent';
      phaseName = waxing ? 'Waxing Crescent' : 'Waning Crescent';
    } else if (elongationDeg > 100) {
      phaseId = waxing ? 'waxing_gibbous' : 'waning_gibbous';
      phaseName = waxing ? 'Waxing Gibbous' : 'Waning Gibbous';
    } else {
      phaseId = waxing ? 'first_quarter' : 'third_quarter';
      phaseName = waxing ? 'First Quarter' : 'Third Quarter';
    }

    return { phaseId, phaseName, illuminatedFraction, waxing, elongationDeg };
  }

  // ─── Solar eclipse detection ─────────────────────────────────────────────
  // Solar eclipse: Moon between Sun and Earth (elongation near 0)
  getSolarEclipseState(simTime) {
    const pos = this.getPositions(simTime);
    const elongation = this.getElongation(pos);

    // Alignment: 1 = perfect (elongation = 0), 0 = no eclipse
    const alignment = Math.max(0, 1 - elongation / ECLIPSE_THRESHOLD);
    const isEclipse = elongation < ECLIPSE_THRESHOLD;

    // Umbra position on Earth (lateral offset from Earth's center)
    // The Moon's offset perpendicular to the Sun-Earth line
    const sunEarthDist = Math.hypot(pos.earth.x, pos.earth.y);
    const sunEarthDirX = pos.earth.x / sunEarthDist;
    const sunEarthDirY = pos.earth.y / sunEarthDist;
    // Perpendicular direction
    const perpX = -sunEarthDirY;
    const perpY = sunEarthDirX;
    // Moon's perpendicular offset (in AU)
    const moonPerp = pos.moonOffset.x * perpX + pos.moonOffset.y * perpY;

    // Phase
    let phaseId = 'pre', phaseName = 'Pre-Eclipse';
    if (isEclipse) {
      if (alignment > 0.85) { phaseId = 'totality'; phaseName = 'Totality'; }
      else { phaseId = 'partial'; phaseName = 'Partial'; }
    }

    return {
      isEclipse,
      alignment,
      elongationDeg: elongation * 180 / Math.PI,
      moonPerpAU: moonPerp,
      phaseId,
      phaseName,
      positions: pos,
    };
  }

  // ─── Lunar eclipse detection ─────────────────────────────────────────────
  // Lunar eclipse: Earth between Sun and Moon (elongation near π)
  getLunarEclipseState(simTime) {
    const pos = this.getPositions(simTime);
    const elongation = this.getElongation(pos);
    const deviation = Math.abs(elongation - Math.PI);

    // Alignment: 1 = perfect (deviation = 0), 0 = no eclipse
    const alignment = Math.max(0, 1 - deviation / ECLIPSE_THRESHOLD);
    const isEclipse = deviation < ECLIPSE_THRESHOLD;

    // Umbral depth: how deep the Moon is in Earth's umbra
    const umbralDepth = isEclipse ? alignment : 0;

    let phaseId = 'penumbra', phaseName = 'Penumbra';
    if (isEclipse) {
      if (alignment > 0.85) { phaseId = 'totality'; phaseName = 'Totality'; }
      else if (alignment > 0.5) { phaseId = 'umbra_entry'; phaseName = 'Umbra Entry'; }
    }

    return {
      isEclipse,
      alignment,
      umbralDepth,
      elongationDeg: elongation * 180 / Math.PI,
      phaseId,
      phaseName,
      positions: pos,
    };
  }

  // ─── Planetary transit detection (Mercury or Venus) ───────────────────────
  getTransitState(simTime, planetId) {
    const pos = this.getPositions(simTime);
    const planet = planetId === 'mercury' ? pos.mercury : pos.venus;

    // Transit: planet between Earth and Sun (planet on Sun-facing side of Earth)
    // Check if the planet is roughly between Sun and Earth
    const sunEarthDir = { x: -pos.earth.x, y: -pos.earth.y };
    const sunEarthMag = Math.hypot(sunEarthDir.x, sunEarthDir.y);
    const earthPlanetDir = { x: planet.x - pos.earth.x, y: planet.y - pos.earth.y };
    const earthPlanetMag = Math.hypot(earthPlanetDir.x, earthPlanetDir.y);

    if (sunEarthMag < 1e-10 || earthPlanetMag < 1e-10) return { isTransit: false };

    // Dot product: positive means planet is on the Sun side of Earth
    const dot = (sunEarthDir.x * earthPlanetDir.x + sunEarthDir.y * earthPlanetDir.y) / (sunEarthMag * earthPlanetMag);
    const elongation = Math.acos(Math.max(-1, Math.min(1, dot)));

    // Transit when elongation is near 0 (planet in same direction as Sun from Earth)
    const alignment = Math.max(0, 1 - elongation / 0.08); // tighter threshold for transits
    const isTransit = elongation < 0.08 && dot > 0;

    // Planet's position on the Sun's disk (from Earth's perspective)
    // Perpendicular offset of the planet from the Sun-Earth line
    const sunEarthDirN = { x: sunEarthDir.x / sunEarthMag, y: sunEarthDir.y / sunEarthMag };
    const perpX = -sunEarthDirN.y;
    const perpY = sunEarthDirN.x;
    const planetPerp = earthPlanetDir.x * perpX + earthPlanetDir.y * perpY;

    let phaseId = 'pre', phaseName = 'Pre-Transit';
    if (isTransit) {
      if (alignment > 0.8) { phaseId = 'midpoint'; phaseName = 'Midpoint'; }
      else if (dot > 0 && planetPerp > 0) { phaseId = 'ingress'; phaseName = 'Ingress'; }
      else { phaseId = 'egress'; phaseName = 'Egress'; }
    }

    return {
      isTransit,
      alignment,
      planetPerpAU: planetPerp,
      planetId,
      elongationDeg: elongation * 180 / Math.PI,
      phaseId,
      phaseName,
      positions: pos,
    };
  }

  // ─── Comet activity state ────────────────────────────────────────────────
  getCometState(simTime, cometId) {
    const comet = COMETS.find(c => c.id === cometId);
    if (!comet) return null;
    const activity = COMET_ACTIVITY[cometId] || { activityDistance: 2.0, maxTailLength: 0.5, dustColor: '#D0C0A0', ionColor: '#90B0FF' };

    const pos = getOrbitalPosition(
      comet.orbitalRadius, comet.orbitalPeriod,
      comet.eccentricity, comet.inclination,
      simTime, 0
    );
    const distToSun = Math.hypot(pos.x, pos.y);

    // Activity: 0 (far from Sun) to 1 (at perihelion)
    const activityLevel = Math.max(0, 1 - distToSun / activity.activityDistance);
    // Tail length: proportional to activity, in AU
    const tailLength = activity.maxTailLength * activityLevel;
    // Direction away from Sun
    const sunDir = distToSun > 1e-10 ? { x: pos.x / distToSun, y: pos.y / distToSun } : { x: 1, y: 0 };

    let phaseId = 'inactive', phaseName = 'Inactive';
    if (activityLevel > 0.05) {
      if (activityLevel > 0.8) { phaseId = 'perihelion'; phaseName = 'Near Perihelion'; }
      else if (distToSun < comet.orbitalRadius * (1 - comet.eccentricity) * 1.5) { phaseId = 'approach'; phaseName = 'Approaching Sun'; }
      else { phaseId = 'receding'; phaseName = 'Receding'; }
    }

    return {
      comet,
      activity,
      pos,
      distToSun,
      activityLevel,
      tailLength,
      tailDir: sunDir,
      phaseId,
      phaseName,
    };
  }

  // ─── Meteor shower state ─────────────────────────────────────────────────
  getMeteorShowerState(simTime, showerId) {
    const shower = METEOR_SHOWERS.find(s => s.id === showerId);
    if (!shower) return null;

    const dayOfYear = simTimeToDayOfYear(simTime);
    const activity = getShowerActivity(shower, dayOfYear);
    const isActive = activity > 0.1;

    // Stream orbit: generate particles along an elliptical orbit
    // that crosses Earth's orbit at 1 AU
    const streamOrbit = {
      a: shower.streamAU,
      e: shower.streamEcc,
    };

    return {
      shower,
      activity,
      isActive,
      dayOfYear,
      streamOrbit,
      phaseId: activity > 0.7 ? 'peak' : activity > 0.4 ? 'entry' : activity > 0.1 ? 'approach' : 'fade',
      phaseName: activity > 0.7 ? 'Peak Activity' : activity > 0.4 ? 'Atmospheric Entry' : activity > 0.1 ? 'Stream Approach' : 'Fade',
    };
  }

  // ─── Get all active meteor showers ───────────────────────────────────────
  getActiveShowers(simTime) {
    const dayOfYear = simTimeToDayOfYear(simTime);
    return getActiveMeteorShowers(dayOfYear).map(s => ({
      shower: s,
      activity: getShowerActivity(s, dayOfYear),
    }));
  }

  // ─── Full event state for rendering ──────────────────────────────────────
  getEventState(simTime) {
    const moonPhase = this.getMoonPhase(simTime);
    const solarEclipse = this.getSolarEclipseState(simTime);
    const lunarEclipse = this.getLunarEclipseState(simTime);
    const mercuryTransit = this.getTransitState(simTime, 'mercury');
    const venusTransit = this.getTransitState(simTime, 'venus');
    const activeShowers = this.getActiveShowers(simTime);

    // Comet states for all comets
    const comets = {};
    COMETS.forEach(c => { comets[c.id] = this.getCometState(simTime, c.id); });

    return {
      moonPhase,
      solarEclipse,
      lunarEclipse,
      mercuryTransit,
      venusTransit,
      activeShowers,
      comets,
      activeEvent: this.activeEvent,
    };
  }

  // ─── Event management ────────────────────────────────────────────────────
  setActiveEvent(event) {
    this.activeEvent = event;
    this.notify();
  }

  clearActiveEvent() {
    this.activeEvent = null;
    this.notify();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  notify() {
    this.subscribers.forEach(cb => cb(this.activeEvent));
  }
}

export const astroEventEngine = new AstronomicalEventEngine();