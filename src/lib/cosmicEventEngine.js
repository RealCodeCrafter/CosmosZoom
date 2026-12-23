// ─── CosmicEventEngine ─────────────────────────────────────────────────────
// Central event orchestrator. Manages the lifecycle of cosmic events and
// integrates with the existing CelestialMotionEngine (shared simulation clock).
//
// Events advance using the motion engine's RAF loop — no independent timers.
// Event progress only advances when the simulation is NOT paused.
//
// Active event state:
//   { eventType, sourceObjectId, affectedObjectIds, startTime, duration,
//     intensity, progress, currentStage, visualizationMode, scientificStatus,
//     dataSource, cameraFollow }

import { motionEngine } from './celestialMotionEngine';
import { getEventType, getEventStage, EVENT_DATA_SOURCES } from '../data/cosmicEventTypes';

class CosmicEventEngine {
  constructor() {
    this.activeEvent = null;
    this.listeners = new Set();
    this.intensity = 1.0;
    this.cameraFollow = true;
    this._lastStage = null;

    // Subscribe to the shared simulation clock — events advance with it
    this._unsubMotion = motionEngine.subscribe((simTime, deltaSec) => {
      if (!this.activeEvent || motionEngine.isPaused) return;
      this._advance(deltaSec);
    });
  }

  _advance(deltaSec) {
    const ev = this.activeEvent;
    ev.progress += deltaSec / ev.duration;
    if (ev.progress >= 1) {
      ev.progress = 1;
      this._notify('complete');
      // Auto-clear after a brief moment so the UI can show "completed" state
      setTimeout(() => {
        if (this.activeEvent === ev) this.stopEvent();
      }, 1500);
      return;
    }
    const stage = getEventStage(ev.eventType, ev.progress);
    if (stage && stage.id !== this._lastStage) {
      this._lastStage = stage.id;
      ev.currentStage = stage.id;
      this._notify('stage');
    }
    this._notify('progress');
  }

  _notify(type) {
    this.listeners.forEach((fn) => fn(this.activeEvent, type));
  }

  /** Start a new cosmic event on a source object. */
  startEvent(eventType, sourceObject, options = {}) {
    const def = getEventType(eventType);
    if (!def) return;
    // Don't start if one is already running
    if (this.activeEvent) this.stopEvent();

    const affectedIds = options.affectedObjectIds || [sourceObject.id];
    this.activeEvent = {
      eventId: `${eventType}_${Date.now()}`,
      eventType,
      sourceObjectId: sourceObject.id,
      sourceObject,
      affectedObjectIds: affectedIds,
      startTime: Date.now(),
      duration: options.duration || def.defaultDuration,
      intensity: options.intensity ?? this.intensity,
      progress: 0,
      currentStage: def.stages[0].id,
      visualizationMode: def.visualConfig.mode,
      scientificStatus: def.dataSource,
      dataSource: def.dataSource,
      cameraFollow: this.cameraFollow,
    };
    this._lastStage = def.stages[0].id;
    this._notify('start');
  }

  stopEvent() {
    if (!this.activeEvent) return;
    this._notify('stop');
    this.activeEvent = null;
    this._lastStage = null;
  }

  /** Jump to a specific progress point (0-1) — for timeline scrubbing. */
  setProgress(p) {
    if (!this.activeEvent) return;
    this.activeEvent.progress = Math.max(0, Math.min(1, p));
    const stage = getEventStage(this.activeEvent.eventType, this.activeEvent.progress);
    if (stage) {
      this.activeEvent.currentStage = stage.id;
      this._lastStage = stage.id;
    }
    this._notify('progress');
  }

  setIntensity(v) { this.intensity = v; if (this.activeEvent) this.activeEvent.intensity = v; this._notify('config'); }
  setCameraFollow(v) { this.cameraFollow = v; if (this.activeEvent) this.activeEvent.cameraFollow = v; this._notify('config'); }

  /** Subscribe to event state changes. Returns unsubscribe fn. */
  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.activeEvent, 'init');
    return () => this.listeners.delete(fn);
  }

  getActiveEvent() { return this.activeEvent; }
  isEventActive() { return !!this.activeEvent; }
}

// Singleton — one event engine for the entire app
export const cosmicEventEngine = new CosmicEventEngine();