// ─── Stellar Evolution Engine ────────────────────────────────────────────────
// Simulation state manager for stellar evolution. Uses the shared CelestialMotionEngine
// clock — no independent timers. Deterministic: same parameters → same evolution.
//
// State:
//   { stellarMass, metallicity, rotation, age, currentStage, simulationTime,
//     timeScale, finalOutcome, isPaused, progress }
//
// The engine advances progress (0-1) based on the motion engine's delta time
// and the current timeScale. Progress maps to evolutionary stages via the path.

import { motionEngine } from './celestialMotionEngine';
import {
  getEvolutionPath, getStageAtProgress, calculateStellarLifetime,
  STAGES, formatYears,
} from '../data/stellarEvolutionStages';

class StellarEvolutionEngine {
  constructor() {
    this.state = {
      stellarMass: 1.0,
      metallicity: 'solar',
      rotation: 'medium',
      progress: 0,
      timeScale: 1000,
      isPaused: false,
      currentStageId: null,
      currentStageIndex: 0,
      localProgress: 0,
      sourceObject: null, // real star being simulated (for reference)
      finalOutcome: null,
    };
    this.listeners = new Set();
    this._unsubMotion = null;
    this._simSpeed = 0.02; // progress per second at 1× — slow enough to see stages
  }

  _onMotionTick = (simTime, deltaSec) => {
    if (this.state.isPaused) return;
    // Advance progress — scaled by timeScale setting
    const advance = deltaSec * this._simSpeed * (this.state.timeScale / 1000);
    this.state.progress = Math.min(1, this.state.progress + advance);
    this._updateStage();
    this._notify();
  };

  _updateStage() {
    const path = getEvolutionPath(this.state.stellarMass);
    const { stageId, stageIndex, localProgress } = getStageAtProgress(path, this.state.progress);
    if (stageId !== this.state.currentStageId) {
      this.state.currentStageId = stageId;
      this.state.currentStageIndex = stageIndex;
      this._notify('stage');
    }
    this.state.localProgress = localProgress;
    this.state.finalOutcome = path.finalRemnant;
  }

  _notify(event = 'progress') {
    this.listeners.forEach((fn) => fn(this.state, event));
  }

  /** Initialize the engine with a source star object (optional). */
  initFromObject(obj) {
    this.state.sourceObject = obj;
    // Estimate mass from object data if available
    let mass = 1.0;
    if (obj?.mass) {
      const m = parseFloat(String(obj.mass).match(/[\d.]+/)?.[0] || '1');
      mass = m;
    }
    this.setMass(mass);
    this.reset();
  }

  setMass(mass) {
    this.state.stellarMass = Math.max(0.08, Math.min(100, mass));
    this._updateStage();
    this._notify('config');
  }

  setMetallicity(val) {
    this.state.metallicity = val;
    this._notify('config');
  }

  setRotation(val) {
    this.state.rotation = val;
    this._notify('config');
  }

  setProgress(p) {
    this.state.progress = Math.max(0, Math.min(1, p));
    this._updateStage();
    this._notify('scrub');
  }

  setTimeScale(scale) {
    this.state.timeScale = scale;
    this._notify('config');
  }

  play() {
    this.state.isPaused = false;
    this._notify('play');
  }

  pause() {
    this.state.isPaused = true;
    this._notify('pause');
  }

  togglePause() {
    this.state.isPaused = !this.state.isPaused;
    this._notify(this.state.isPaused ? 'pause' : 'play');
  }

  reset() {
    this.state.progress = 0;
    this.state.isPaused = false;
    this._updateStage();
    this._notify('reset');
  }

  /** Get the current evolutionary path definition. */
  getPath() {
    return getEvolutionPath(this.state.stellarMass);
  }

  /** Get the current stage definition. */
  getCurrentStage() {
    return STAGES[this.state.currentStageId] || STAGES.molecular_cloud;
  }

  /** Get estimated stellar lifetime in years. */
  getLifetimeYears() {
    return calculateStellarLifetime(this.state.stellarMass);
  }

  /** Get formatted lifetime string. */
  getFormattedLifetime() {
    return formatYears(this.getLifetimeYears());
  }

  /** Get simulated age in years at current progress. */
  getSimulatedAge() {
    const lifetime = this.getLifetimeYears();
    return this.state.progress * lifetime;
  }

  /** Get formatted simulated age. */
  getFormattedAge() {
    return formatYears(this.getSimulatedAge());
  }

  /** Subscribe to state changes. Returns unsubscribe fn. */
  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.state, 'init');
    // Start motion subscription on first listener
    if (!this._unsubMotion) {
      this._unsubMotion = motionEngine.subscribe(this._onMotionTick);
    }
    return () => {
      this.listeners.delete(fn);
      if (this.listeners.size === 0 && this._unsubMotion) {
        this._unsubMotion();
        this._unsubMotion = null;
      }
    };
  }

  /** Get the full evolutionary path stages with progress info. */
  getPathStages() {
    const path = this.getPath();
    let cumulative = 0;
    return path.stages.map((stageId, i) => {
      const fraction = path.stageFractions[i];
      const start = cumulative;
      cumulative += fraction;
      const end = cumulative;
      const isActive = this.state.progress >= start && this.state.progress < end;
      const isPast = this.state.progress >= end;
      return {
        stageId,
        stage: STAGES[stageId],
        start,
        end,
        fraction,
        isActive,
        isPast,
      };
    });
  }
}

// Singleton — one evolution engine for the entire app
export const stellarEvolutionEngine = new StellarEvolutionEngine();