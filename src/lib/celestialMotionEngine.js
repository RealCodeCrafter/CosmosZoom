// ─── CelestialMotionEngine ──────────────────────────────────────────────────
// Universal simulation clock for all celestial motion in the app.
// ONE central clock drives ALL animated objects — planets, moons, stars,
// pulsars, black holes, galaxies, nebulae. No independent per-object timers.
//
// Concepts:
//   simulationTime  — simulated time in DAYS (accumulates with timeScale)
//   timeScale       — simulated days per real second (1× = 1 day/sec)
//   isPaused        — when true, simulationTime stops advancing
//
// At 1×: 1 real second = 1 simulated day  (Earth rotates once/sec, orbits in 365 sec)
// At 100×: 1 real second = 100 days        (Earth orbits in 3.65 sec)
// At 1,000,000×: inner galaxy rotation becomes visible
//
// All renderers read motionEngine.getTime() in their own RAF loops.
// The engine runs its own lightweight RAF loop to advance time.

// Axial tilt (degrees) — NASA/IAU values for solar system bodies
const AXIAL_TILTS = {
  sun: 7.25, mercury: 0.03, venus: 177.4, earth: 23.44,
  mars: 25.19, jupiter: 3.13, saturn: 26.73,
  uranus: 97.77, neptune: 28.32, pluto: 122.53,
  moon: 6.68, ceres: 4.0, vesta: 29.0,
};

// Default rotation periods (days) — used when no real data exists.
// Labelled as "Illustrative rotation" in the UI.
const DEFAULT_ROTATION_PERIODS = {
  sun: 25.38,
  'gas_giant': 0.41, 'ice': 0.67, 'terrestrial': 1.0,
  'lava': 1.0, 'super_earth': 1.0, 'desert': 1.0, 'barren': 1.0, 'ocean': 1.0,
  pulsar: 0.0014, neutron_star: 0.001, magnetar: 0.01,
  black_hole: 0.1,
};

// Parse orbital period string/number to days
function parsePeriodDays(val) {
  if (!val) return null;
  if (typeof val === 'number') return val;
  const s = String(val).toLowerCase().replace(/,/g, '');
  const m = s.match(/[\d.]+/);
  if (!m) return null;
  const num = parseFloat(m[0]);
  return s.includes('year') ? num * 365 : num;
}

/**
 * Generate a motion profile from any celestial object's data.
 * Works with both solar system data (numeric fields) and cosmic object data (strings).
 */
export function getMotionProfile(obj) {
  const profile = {
    rotationPeriodDays: null,
    orbitalPeriodDays: null,
    axialTilt: 0,
    eccentricity: obj.eccentricity || 0,
    inclination: obj.inclination || 0,
    direction: 1,
    tidalLock: false,
  };

  // ─── Rotation period ───────────────────────────────────────────────────
  if (obj.rotationPeriodHours) {
    profile.rotationPeriodDays = Math.abs(obj.rotationPeriodHours) / 24;
    profile.direction = obj.rotationPeriodHours < 0 ? -1 : 1;
  } else if (obj.rotationPeriod && typeof obj.rotationPeriod === 'number') {
    profile.rotationPeriodDays = Math.abs(obj.rotationPeriod) / 24;
    profile.direction = obj.rotationPeriod < 0 ? -1 : 1;
  }

  if (!profile.rotationPeriodDays) {
    const key = obj.id || obj.textureType || '';
    profile.rotationPeriodDays =
      DEFAULT_ROTATION_PERIODS[key] ||
      DEFAULT_ROTATION_PERIODS[obj.textureType] ||
      1.0; // illustrative default
  }

  // ─── Axial tilt ────────────────────────────────────────────────────────
  profile.axialTilt = AXIAL_TILTS[obj.id] || obj.axialTilt || 0;

  // ─── Orbital period ────────────────────────────────────────────────────
  if (obj.orbitalPeriod) {
    profile.orbitalPeriodDays =
      typeof obj.orbitalPeriod === 'number'
        ? obj.orbitalPeriod
        : parsePeriodDays(obj.orbitalPeriod);
  }

  // ─── Tidal locking — moons are typically tidally locked ────────────────
  if (
    obj.objectType === 'Natural Satellite' ||
    (obj.parentBody && obj.parentBody !== 'Sun' && obj.parentBody !== 'sun')
  ) {
    profile.tidalLock = true;
    if (profile.orbitalPeriodDays) {
      profile.rotationPeriodDays = profile.orbitalPeriodDays;
    }
  }

  return profile;
}

class CelestialMotionEngine {
  constructor() {
    this.simulationTime = 0; // days
    this.timeScale = 10; // days per real second (default 10× — orbits visible)
    this.isPaused = false;
    this.listeners = new Set();
    this._lastFrame = performance.now();
    this._rafId = null;
    this._loop = this._loop.bind(this);
    this._rafId = requestAnimationFrame(this._loop);
  }

  _loop(now) {
    const deltaMs = now - this._lastFrame;
    this._lastFrame = now;
    const deltaSec = Math.min(deltaMs / 1000, 0.1); // cap at 100ms (tab switch)

    if (!this.isPaused) {
      this.simulationTime += deltaSec * this.timeScale;
    }

    this.listeners.forEach((fn) => fn(this.simulationTime, deltaSec));
    this._rafId = requestAnimationFrame(this._loop);
  }

  /** Subscribe to time updates (called every frame). Returns unsubscribe fn. */
  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.simulationTime, 0);
    return () => this.listeners.delete(fn);
  }

  setTimeScale(scale) { this.timeScale = scale; }
  setPaused(paused) { this.isPaused = paused; }
  togglePause() { this.isPaused = !this.isPaused; }
  reset() { this.simulationTime = 0; }
  getTime() { return this.simulationTime; }

  /** Orbital angle (radians) from simulation time. */
  getOrbitalAngle(periodDays, phase = 0) {
    if (!periodDays || !isFinite(periodDays) || periodDays === 0) return phase;
    return (this.simulationTime / periodDays) * Math.PI * 2 + phase;
  }

  /** Rotation angle (radians) from simulation time. */
  getRotationAngle(rotationPeriodDays, direction = 1) {
    if (!rotationPeriodDays || !isFinite(rotationPeriodDays) || rotationPeriodDays === 0) return 0;
    return direction * (this.simulationTime / rotationPeriodDays) * Math.PI * 2;
  }
}

// Singleton — one clock for the entire app
export const motionEngine = new CelestialMotionEngine();