// ═══════════════════════════════════════════════════════════════════════════
// CosmosZoom Cinematic Audio Engine
// Web Audio API — no external assets, no integration credits required.
// All sounds are synthesized procedurally: drones, pads, UI clicks, rumbles.
// ═══════════════════════════════════════════════════════════════════════════

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this._initialized = false;
    this._muted = false;
    this._volume = 0.6;
    this._ambientNodes = [];
    this._currentObjectRumble = null;
  }

  init() {
    if (this._initialized) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this._volume;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.35;
      this.ambientGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.masterGain);

      this._initialized = true;
    } catch (e) {
      console.warn('AudioEngine init failed:', e);
    }
  }

  // Must be called from a user gesture (click/touch) — browser autoplay policy
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // ─── Ambient Deep-Space Drone ─────────────────────────────────────────────
  startAmbient() {
    if (!this._initialized || this._ambientNodes.length > 0) return;

    // Deep sub-bass drone — the "hum of the void"
    this._addDrone(55, 0.15, 'sine');    // A1
    this._addDrone(82.4, 0.08, 'sine');  // E2
    this._addDrone(110, 0.05, 'triangle'); // A2

    // Subtle synth pad — shimmering high frequencies
    const padOsc = this.ctx.createOscillator();
    padOsc.type = 'sine';
    padOsc.frequency.value = 440;
    const padGain = this.ctx.createGain();
    padGain.gain.value = 0.02;
    const padFilter = this.ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 800;
    padFilter.Q.value = 2;
    // LFO for slow shimmer
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.1;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    padOsc.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(this.ambientGain);
    padOsc.start();
    lfo.start();
    this._ambientNodes.push(padOsc, lfo, padGain, lfoGain, padFilter);

    // Slow noise wash — cosmic microwave background
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 200;
    noiseFilter.Q.value = 0.5;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.015;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ambientGain);
    noise.start();
    this._ambientNodes.push(noise, noiseFilter, noiseGain);
  }

  _addDrone(freq, gain, type) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    // Slow detune drift for organic feel
    const detuneLfo = this.ctx.createOscillator();
    detuneLfo.frequency.value = 0.05 + Math.random() * 0.08;
    const detuneGain = this.ctx.createGain();
    detuneGain.gain.value = 3;
    detuneLfo.connect(detuneGain);
    detuneGain.connect(osc.detune);
    osc.connect(g);
    g.connect(this.ambientGain);
    osc.start();
    detuneLfo.start();
    this._ambientNodes.push(osc, detuneLfo, g, detuneGain);
  }

  stopAmbient() {
    this._ambientNodes.forEach(n => {
      try { if (n.stop) n.stop(); } catch (e) {}
      try { n.disconnect(); } catch (e) {}
    });
    this._ambientNodes = [];
  }

  // ─── UI Sound Effects ─────────────────────────────────────────────────────
  playClick() {
    if (!this._initialized || this._muted) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.05);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playHover() {
    if (!this._initialized || this._muted) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.03, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playSelect() {
    if (!this._initialized || this._muted) return;
    const now = this.ctx.currentTime;
    // Two-tone ascending chime — "discovery" feel
    [880, 1320].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      const start = now + i * 0.06;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(0.15, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  }

  playZoom() {
    if (!this._initialized || this._muted) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.2);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.05, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  // ─── Object-Specific Ambient Sounds ──────────────────────────────────────
  setObjectAmbience(obj) {
    if (!this._initialized) return;
    // Stop previous object rumble
    if (this._currentObjectRumble) {
      try { this._currentObjectRumble.osc?.stop(); } catch (e) {}
      try { this._currentObjectRumble.interval && clearInterval(this._currentObjectRumble.interval); } catch (e) {}
      this._currentObjectRumble = null;
    }

    if (!obj || this._muted) return;

    let freq = 0, gain = 0;
    const tt = obj.textureType || '';

    if (tt === 'black_hole') { freq = 20; gain = 0.25; }           // Deep sub-bass rumble
    else if (tt === 'sun' || (obj.spectralClass && obj.spectralClass.startsWith('O'))) { freq = 60; gain = 0.12; } // Solar wind
    else if (tt === 'gas_giant') { freq = 80; gain = 0.08; }       // Atmospheric drone
    else if (tt === 'nebula' || tt.startsWith('nebula')) { freq = 120; gain = 0.06; } // Diffuse
    else if (obj.type && obj.type.includes('Pulsar')) { this._startPulsar(); return; }
    else if (obj.type && obj.type.includes('Neutron')) { freq = 200; gain = 0.05; }
    else if (tt === 'galaxy' || tt === 'supercluster') { freq = 40; gain = 0.1; }
    else return; // Silent for planets without notable audio signature

    if (freq > 0) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(gain, this.ctx.currentTime + 1.0);
      osc.connect(g);
      g.connect(this.ambientGain);
      osc.start();
      this._currentObjectRumble = { osc, gain: g };
    }
  }

  _startPulsar() {
    if (!this._initialized || this._muted) return;
    // Pulsar — rhythmic radio pulse
    const interval = setInterval(() => {
      if (!this._currentObjectRumble || this._muted || !this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 1500;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.1, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    }, 700);
    this._currentObjectRumble = { interval };
  }

  // ─── Volume & Mute ────────────────────────────────────────────────────────
  setVolume(v) {
    this._volume = Math.max(0, Math.min(1, v));
    if (this.masterGain) {
      this.masterGain.gain.linearRampToValueAtTime(this._volume, this.ctx.currentTime + 0.1);
    }
  }

  toggleMute() {
    this._muted = !this._muted;
    if (this.masterGain) {
      this.masterGain.gain.linearRampToValueAtTime(this._muted ? 0 : this._volume, this.ctx.currentTime + 0.1);
    }
    return this._muted;
  }

  get isMuted() { return this._muted; }
  get volume() { return this._volume; }
  get isInitialized() { return this._initialized; }

  dispose() {
    this.stopAmbient();
    if (this._currentObjectRumble) {
      if (this._currentObjectRumble.interval) clearInterval(this._currentObjectRumble.interval);
      try { this._currentObjectRumble.osc?.stop(); } catch (e) {}
    }
    if (this.ctx) {
      try { this.ctx.close(); } catch (e) {}
    }
    this._initialized = false;
  }
}

// Singleton
export const audioEngine = new AudioEngine();