// ─── CosmicEventVisuals ─────────────────────────────────────────────────────
// 3D visual controllers for cosmic events. Each event type has a distinct
// visual behavior driven by its config. Uses the shared simulation clock's
// pause state — no independent timers.
//
// Performance: particle systems use a single THREE.Points with BufferGeometry.
// Particle counts adapt to device capability (mobile = fewer particles).
// All visuals are added to the scene as children of the source object's group
// and disposed when the event ends.

import * as THREE from 'three';

// Detect mobile for particle count scaling
const isMobile = typeof window !== 'undefined' &&
  (window.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent));
const PARTICLE_SCALE = isMobile ? 0.5 : 1.0;

// ─── Helper: create a soft glow sprite ──────────────────────────────────────
function createGlowTexture(color) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  const col = new THREE.Color(color);
  const r = Math.round(col.r * 255), gC = Math.round(col.g * 255), b = Math.round(col.b * 255);
  g.addColorStop(0, `rgba(${r},${gC},${b},1)`);
  g.addColorStop(0.3, `rgba(${r},${gC},${b},0.5)`);
  g.addColorStop(1, `rgba(${r},${gC},${b},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// ─── Pooled particle system ─────────────────────────────────────────────────
class EventParticles {
  constructor(count, color, size = 0.5) {
    this.count = Math.floor(count * PARTICLE_SCALE);
    this.geo = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    this.colors = new Float32Array(this.count * 3);
    this.sizes = new Float32Array(this.count);
    this.life = new Float32Array(this.count);
    this.maxLife = new Float32Array(this.count);

    this.geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    const mat = new THREE.PointsMaterial({
      size, vertexColors: true, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    this.points = new THREE.Points(this.geo, mat);
    this.points.frustumCulled = false;
    this._baseColor = new THREE.Color(color);
    this.reset();
  }

  reset() {
    for (let i = 0; i < this.count; i++) {
      this.positions[i * 3] = 0;
      this.positions[i * 3 + 1] = 0;
      this.positions[i * 3 + 2] = 0;
      this.life[i] = 0;
      this.maxLife[i] = 1;
      this.colors[i * 3] = this._baseColor.r;
      this.colors[i * 3 + 1] = this._baseColor.g;
      this.colors[i * 3 + 2] = this._baseColor.b;
    }
  }

  // Emit a particle at a position with a velocity
  emit(idx, px, py, pz, vx, vy, vz, life, color) {
    if (idx >= this.count) return;
    this.positions[idx * 3] = px;
    this.positions[idx * 3 + 1] = py;
    this.positions[idx * 3 + 2] = pz;
    this.velocities[idx * 3] = vx;
    this.velocities[idx * 3 + 1] = vy;
    this.velocities[idx * 3 + 2] = vz;
    this.life[idx] = life;
    this.maxLife[idx] = life;
    if (color) {
      const c = new THREE.Color(color);
      this.colors[idx * 3] = c.r;
      this.colors[idx * 3 + 1] = c.g;
      this.colors[idx * 3 + 2] = c.b;
    }
  }

  update(deltaSec) {
    let anyAlive = false;
    for (let i = 0; i < this.count; i++) {
      if (this.life[i] > 0) {
        anyAlive = true;
        this.life[i] -= deltaSec;
        const f = Math.max(0, this.life[i] / this.maxLife[i]);
        this.positions[i * 3] += this.velocities[i * 3] * deltaSec;
        this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * deltaSec;
        this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * deltaSec;
        // Fade by scaling color toward 0 (additive blending → dimmer)
        this.colors[i * 3] *= 0.99;
        this.colors[i * 3 + 1] *= 0.99;
        this.colors[i * 3 + 2] *= 0.99;
        if (this.life[i] <= 0) {
          this.positions[i * 3] = 999999; // hide
        }
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
    return anyAlive;
  }

  dispose() {
    this.geo.dispose();
    this.points.material.dispose();
  }
}

// ─── Shockwave mesh ─────────────────────────────────────────────────────────
class ShockWave {
  constructor(color, maxRadius) {
    const geo = new THREE.SphereGeometry(1, 32, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color), transparent: true, opacity: 0,
      side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this._maxRadius = maxRadius;
    this._progress = 0;
  }
  setProgress(p) {
    this._progress = p;
    const r = this._maxRadius * p;
    this.mesh.scale.setScalar(Math.max(0.01, r));
    this.mesh.material.opacity = (1 - p) * 0.6;
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

// ─── Flash sprite ───────────────────────────────────────────────────────────
class FlashSprite {
  constructor(color, maxScale) {
    const tex = createGlowTexture(color);
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.sprite = new THREE.Sprite(mat);
    this.sprite.frustumCulled = false;
    this._maxScale = maxScale;
  }
  setIntensity(i) {
    this.sprite.material.opacity = Math.max(0, i);
    const s = this._maxScale * (0.5 + i * 0.5);
    this.sprite.scale.setScalar(Math.max(0.01, s));
  }
  dispose() {
    if (this.sprite.material.map) this.sprite.material.map.dispose();
    this.sprite.material.dispose();
  }
}

// ─── Main Visual Controller ──────────────────────────────────────────────────
export class CosmicEventVisual {
  constructor(eventDef, sourceGroup, sourceObject, scene, scaledRadius) {
    this.def = eventDef;
    this.config = eventDef.visualConfig;
    this.sourceGroup = sourceGroup;
    this.sourceObject = sourceObject;
    this.scene = scene;
    this.radius = scaledRadius;
    this.progress = 0;
    this._elements = [];
    this._emitted = false;
    this._build();
  }

  _build() {
    const mode = this.config.mode;
    if (mode === 'explosion' || mode === 'merger') this._buildExplosion();
    else if (mode === 'flare') this._buildFlare();
    else if (mode === 'glitch') this._buildGlitch();
    else if (mode === 'accretion') this._buildAccretion();
    else if (mode === 'tidal') this._buildTidal();
    else if (mode === 'formation') this._buildFormation();
    else if (mode === 'comet') this._buildComet();
    else if (mode === 'meteor') this._buildMeteor();
  }

  // ─── EXPLOSION (supernova, nova, merger) ──────────────────────────────────
  _buildExplosion() {
    const count = Math.floor((this.config.particleCount || 500) * PARTICLE_SCALE);
    this.particles = new EventParticles(count, '#FFFFFF', this.radius * 0.3);
    this.sourceGroup.add(this.particles.points);
    this._elements.push(this.particles);

    this.shockwave = new ShockWave(this.config.shockwaveColor, this.radius * 15);
    this.sourceGroup.add(this.shockwave.mesh);
    this._elements.push(this.shockwave);

    this.flash = new FlashSprite(this.config.flashColor, this.radius * 8);
    this.sourceGroup.add(this.flash.sprite);
    this._elements.push(this.flash);

    // Remnant (appears at end) — for supernova
    if (this.config.remnantType && this.config.remnantType !== 'none') {
      this._remnantCreated = false;
    }
    this._emitIdx = 0;
  }

  _updateExplosion(progress, stage, deltaSec) {
    const stages = this.def.stages;
    const colors = this.config.colorStages || ['#FFFFFF', '#FFAA44', '#FF2200'];

    // Brightening stage — flash grows
    if (stage === 'brightening') {
      const localP = this._stageLocal(progress, 'brightening');
      this.flash.setIntensity(localP * 0.6);
    }
    // Collapse — flash peaks then dims slightly
    else if (stage === 'collapse') {
      const localP = this._stageLocal(progress, 'collapse');
      this.flash.setIntensity(0.6 + localP * 0.4);
    }
    // Explosion — massive flash + shockwave starts + particle burst
    else if (stage === 'explosion') {
      const localP = this._stageLocal(progress, 'explosion');
      this.flash.setIntensity(1.0 - localP * 0.5);
      this.shockwave.setProgress(localP * 0.5);
      if (!this._emitted) {
        this._emitted = true;
        this._emitBurst(colors[1] || '#FFAA44');
      }
    }
    // Ejecta — particles expand, shockwave continues, flash fades
    else if (stage === 'ejecta') {
      const localP = this._stageLocal(progress, 'ejecta');
      this.flash.setIntensity(0.5 * (1 - localP));
      this.shockwave.setProgress(0.5 + localP * 0.5);
    }
    // Remnant — particles fade, shockwave fades, remnant appears
    else if (stage === 'remnant') {
      const localP = this._stageLocal(progress, 'remnant');
      this.flash.setIntensity(0);
      this.shockwave.setProgress(1);
      this.shockwave.mesh.material.opacity = (1 - localP) * 0.3;
      if (!this._remnantCreated && this.config.remnantType !== 'none') {
        this._remnantCreated = true;
        this._createRemnant();
      }
    }
    // Stable / instability — subtle pulsing
    else if (stage === 'stable' || stage === 'instability') {
      const pulse = 0.1 + Math.sin(progress * 50) * 0.05;
      this.flash.setIntensity(stage === 'instability' ? pulse * 2 : pulse);
    }

    if (this.particles) this.particles.update(deltaSec);
  }

  _emitBurst(color) {
    const count = this.particles.count;
    const speed = this.radius * 3;
    const palette = this.config.colorStages || [color];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const vx = Math.sin(phi) * Math.cos(theta) * speed * (0.5 + Math.random() * 0.5);
      const vy = Math.sin(phi) * Math.sin(theta) * speed * (0.5 + Math.random() * 0.5);
      const vz = Math.cos(phi) * speed * (0.5 + Math.random() * 0.5);
      const life = 3 + Math.random() * 2;
      const c = palette[Math.floor(Math.random() * palette.length)] || color;
      this.particles.emit(i, 0, 0, 0, vx, vy, vz, life, c);
    }
  }

  _createRemnant() {
    const remnantType = this.config.remnantType === 'auto' ? 'neutron_star' : this.config.remnantType;
    if (remnantType === 'neutron_star' || remnantType === 'black_hole') {
      // Small bright remnant core
      const remnantColor = remnantType === 'black_hole' ? '#000000' : '#A5F3FC';
      const glow = new FlashSprite(remnantType === 'black_hole' ? '#FF4400' : '#A5F3FC', this.radius * 3);
      glow.setIntensity(0.8);
      this.sourceGroup.add(glow.sprite);
      this._elements.push(glow);
      this._remnantGlow = glow;
    } else if (remnantType === 'nebula') {
      // Expanding nebula glow
      const nebGlow = new FlashSprite('#FF66AA', this.radius * 6);
      nebGlow.setIntensity(0.4);
      this.sourceGroup.add(nebGlow.sprite);
      this._elements.push(nebGlow);
    }
  }

  // ─── FLARE (magnetar) ─────────────────────────────────────────────────────
  _buildFlare() {
    const count = Math.floor((this.config.particleCount || 200) * PARTICLE_SCALE);
    this.particles = new EventParticles(count, this.config.flashColor, this.radius * 0.2);
    this.sourceGroup.add(this.particles.points);
    this._elements.push(this.particles);

    // Multiple ring waves for electromagnetic pulse
    this.rings = [];
    for (let i = 0; i < 3; i++) {
      const ring = new ShockWave(this.config.ringColor, this.radius * 8);
      ring._delay = i * 0.15;
      this.sourceGroup.add(ring.mesh);
      this._elements.push(ring);
      this.rings.push(ring);
    }

    this.flash = new FlashSprite(this.config.flashColor, this.radius * 6);
    this.sourceGroup.add(this.flash.sprite);
    this._elements.push(this.flash);
    this._emitIdx = 0;
  }

  _updateFlare(progress, stage, deltaSec) {
    if (stage === 'quiescent' || stage === 'stress') {
      const localP = this._stageLocal(progress, stage);
      this.flash.setIntensity(stage === 'stress' ? localP * 0.3 : 0.05);
    } else if (stage === 'release' || stage === 'flash') {
      const localP = this._stageLocal(progress, stage);
      const intensity = stage === 'flash' ? 1.0 - localP * 0.3 : 0.5 + localP * 0.5;
      this.flash.setIntensity(intensity);
      // Emit electromagnetic particles — radial but not explosive
      if (stage === 'release' || stage === 'flash') {
        this._emitFlareParticles(intensity);
      }
      // Rings expand
      this.rings.forEach((ring, i) => {
        const ringP = Math.max(0, localP - ring._delay);
        ring.setProgress(ringP);
      });
    } else if (stage === 'relaxation') {
      const localP = this._stageLocal(progress, 'relaxation');
      this.flash.setIntensity(0.7 * (1 - localP));
      this.rings.forEach(r => r.setProgress(1));
      this.rings.forEach(r => r.mesh.material.opacity *= 0.95);
    }
    if (this.particles) this.particles.update(deltaSec);
  }

  _emitFlareParticles(intensity) {
    if (!this.particles) return;
    // Emit a few particles per frame — electromagnetic, not explosive
    const emitPerFrame = Math.floor(3 * intensity);
    for (let i = 0; i < emitPerFrame; i++) {
      const idx = this._emitIdx % this.particles.count;
      this._emitIdx++;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = this.radius * 1.5 * (0.3 + Math.random() * 0.4);
      const c = this.config.colorStages[Math.floor(Math.random() * this.config.colorStages.length)];
      this.particles.emit(idx,
        0, 0, 0,
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        Math.cos(phi) * speed,
        1.5, c);
    }
  }

  // ─── GLITCH (pulsar) ──────────────────────────────────────────────────────
  _buildGlitch() {
    this.flash = new FlashSprite(this.config.flashColor, this.radius * 5);
    this.sourceGroup.add(this.flash.sprite);
    this._elements.push(this.flash);
    // Signal pulse ring
    this.signalRing = new ShockWave(this.config.flashColor, this.radius * 6);
    this.sourceGroup.add(this.signalRing.mesh);
    this._elements.push(this.signalRing);
    this._originalSpinSpeed = this.sourceGroup.userData?.spinSpeed || 0.5;
  }

  _updateGlitch(progress, stage, deltaSec) {
    if (stage === 'normal') {
      this.flash.setIntensity(0);
      if (this.sourceGroup.userData) this.sourceGroup.userData.spinSpeed = this._originalSpinSpeed;
    } else if (stage === 'glitch') {
      const localP = this._stageLocal(progress, 'glitch');
      this.flash.setIntensity(localP);
      this.signalRing.setProgress(localP);
      // Speed up rotation
      if (this.sourceGroup.userData) {
        this.sourceGroup.userData.spinSpeed = this._originalSpinSpeed * this.config.speedChangeFactor;
      }
    } else if (stage === 'new_state') {
      const localP = this._stageLocal(progress, 'new_state');
      this.flash.setIntensity(0.3 * (1 - localP));
      this.signalRing.setProgress(1);
      this.signalRing.mesh.material.opacity = (1 - localP) * 0.4;
      // Maintain new speed
      if (this.sourceGroup.userData) {
        this.sourceGroup.userData.spinSpeed = this._originalSpinSpeed * (1 + (this.config.speedChangeFactor - 1) * (1 - localP * 0.3));
      }
    } else if (stage === 'recovery') {
      const localP = this._stageLocal(progress, 'recovery');
      this.flash.setIntensity(0);
      // Gradually return to near-original speed
      if (this.sourceGroup.userData) {
        this.sourceGroup.userData.spinSpeed = this._originalSpinSpeed * (1 + (this.config.speedChangeFactor - 1) * 0.1 * (1 - localP));
      }
    }
  }

  // ─── ACCRETION (black hole) ───────────────────────────────────────────────
  _buildAccretion() {
    const count = Math.floor((this.config.particleCount || 300) * PARTICLE_SCALE);
    this.particles = new EventParticles(count, this.config.infallColor, this.radius * 0.15);
    this.sourceGroup.add(this.particles.points);
    this._elements.push(this.particles);

    // Store original disk opacities to restore later
    this._originalDiskOpacities = [];
    this.sourceGroup.traverse(child => {
      if (child.userData?.isDiskRing) {
        this._originalDiskOpacities.push({ mesh: child, opacity: child.material.opacity });
      }
    });
    this._emitIdx = 0;
  }

  _updateAccretion(progress, stage, deltaSec) {
    const boost = this.config.diskBoost || 2.5;
    let intensity = 0;
    if (stage === 'approach') intensity = 0.2 * this._stageLocal(progress, stage);
    else if (stage === 'intensify') intensity = 0.2 + 0.4 * this._stageLocal(progress, stage);
    else if (stage === 'hot_inner') intensity = 0.6 + 0.4 * this._stageLocal(progress, stage);
    else if (stage === 'infall') intensity = 1.0;
    else if (stage === 'relativistic') intensity = 1.0;

    // Brighten disk rings
    this._originalDiskOpacities.forEach(({ mesh, opacity }) => {
      mesh.material.opacity = opacity * (1 + intensity * (boost - 1));
    });

    // Emit infalling particles — spiral inward
    if (intensity > 0.3) {
      const emitPerFrame = Math.floor(5 * intensity);
      for (let i = 0; i < emitPerFrame; i++) {
        const idx = this._emitIdx % this.particles.count;
        this._emitIdx++;
        const angle = Math.random() * Math.PI * 2;
        const r = this.radius * (2 + Math.random() * 2);
        const px = Math.cos(angle) * r;
        const py = (Math.random() - 0.5) * this.radius * 0.3;
        const pz = Math.sin(angle) * r;
        // Velocity toward center + tangential (spiral)
        const tangent = 0.5;
        const vx = -Math.cos(angle) * 0.8 + Math.sin(angle) * tangent;
        const vy = -py * 0.3;
        const vz = -Math.sin(angle) * 0.8 - Math.cos(angle) * tangent;
        const speed = this.radius * 1.5;
        this.particles.emit(idx, px, py, pz, vx * speed, vy * speed, vz * speed, 2, this.config.infallColor);
      }
    }
    if (this.particles) this.particles.update(deltaSec);
  }

  // ─── TIDAL (binary interaction) ───────────────────────────────────────────
  _buildTidal() {
    const count = Math.floor((this.config.particleCount || 150) * PARTICLE_SCALE);
    this.particles = new EventParticles(count, this.config.streamColor, this.radius * 0.2);
    this.sourceGroup.add(this.particles.points);
    this._elements.push(this.particles);
    this._emitIdx = 0;
  }

  _updateTidal(progress, stage, deltaSec) {
    let intensity = 0;
    if (stage === 'normal') intensity = 0;
    else if (stage === 'tidal') intensity = 0.3 * this._stageLocal(progress, stage);
    else if (stage === 'transfer') intensity = 0.5 + 0.5 * this._stageLocal(progress, stage);
    else if (stage === 'accretion') intensity = 1.0;

    if (intensity > 0.2) {
      const emitPerFrame = Math.floor(4 * intensity);
      for (let i = 0; i < emitPerFrame; i++) {
        const idx = this._emitIdx % this.particles.count;
        this._emitIdx++;
        // Stream from one side to the other
        const angle = Math.random() * Math.PI * 2;
        const r = this.radius * 0.8;
        const px = Math.cos(angle) * r;
        const py = (Math.random() - 0.5) * this.radius * 0.5;
        const pz = Math.sin(angle) * r;
        const vx = -Math.cos(angle) * this.radius * 1.5;
        const vz = -Math.sin(angle) * this.radius * 1.5;
        this.particles.emit(idx, px, py, pz, vx, 0, vz, 2, this.config.streamColor);
      }
    }
    if (this.particles) this.particles.update(deltaSec);
  }

  // ─── FORMATION (star formation) ───────────────────────────────────────────
  _buildFormation() {
    const count = Math.floor((this.config.particleCount || 400) * PARTICLE_SCALE);
    this.particles = new EventParticles(count, this.config.gasColor, this.radius * 0.25);
    this.sourceGroup.add(this.particles.points);
    this._elements.push(this.particles);

    this.protostar = new FlashSprite(this.config.protostarColor, this.radius * 2);
    this.sourceGroup.add(this.protostar.sprite);
    this._elements.push(this.protostar);

    // Pre-emit gas particles in a cloud
    for (let i = 0; i < this.particles.count; i++) {
      const r = this.radius * (2 + Math.random() * 3);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const px = r * Math.sin(phi) * Math.cos(theta);
      const py = r * Math.sin(phi) * Math.sin(theta);
      const pz = r * Math.cos(phi);
      // Slow inward velocity
      const vx = -px * 0.1;
      const vy = -py * 0.1;
      const vz = -pz * 0.1;
      this.particles.emit(i, px, py, pz, vx, vy, vz, 20, this.config.gasColor);
    }
  }

  _updateFormation(progress, stage, deltaSec) {
    if (stage === 'cloud' || stage === 'density') {
      this.protostar.setIntensity(0);
    } else if (stage === 'collapse') {
      const localP = this._stageLocal(progress, 'collapse');
      this.protostar.setIntensity(localP * 0.2);
    } else if (stage === 'protostar') {
      const localP = this._stageLocal(progress, 'protostar');
      this.protostar.setIntensity(0.2 + localP * 0.5);
    } else if (stage === 'young_star') {
      const localP = this._stageLocal(progress, 'young_star');
      this.protostar.setIntensity(0.7 + localP * 0.3);
    }
    if (this.particles) this.particles.update(deltaSec);
  }

  // ─── COMET (close pass) ───────────────────────────────────────────────────
  _buildComet() {
    const count = Math.floor((this.config.particleCount || 350) * PARTICLE_SCALE);
    this.particles = new EventParticles(count, this.config.tailColor, this.radius * 0.2);
    this.sourceGroup.add(this.particles.points);
    this._elements.push(this.particles);

    this.coma = new FlashSprite(this.config.comaColor, this.radius * 3);
    this.sourceGroup.add(this.coma.sprite);
    this._elements.push(this.coma);
    this._emitIdx = 0;
  }

  _updateComet(progress, stage, deltaSec) {
    let tailIntensity = 0;
    if (stage === 'approach') tailIntensity = 0.2 * this._stageLocal(progress, stage);
    else if (stage === 'perihelion') tailIntensity = 0.5 + 0.5 * this._stageLocal(progress, stage);
    else if (stage === 'peak') tailIntensity = 1.0;
    else if (stage === 'recede') tailIntensity = 1.0 - 0.7 * this._stageLocal(progress, stage);

    this.coma.setIntensity(tailIntensity * 0.6);

    // Emit tail particles — oriented away from Sun (origin in local space)
    if (tailIntensity > 0.1) {
      const emitPerFrame = Math.floor(8 * tailIntensity);
      for (let i = 0; i < emitPerFrame; i++) {
        const idx = this._emitIdx % this.particles.count;
        this._emitIdx++;
        // Tail direction = away from origin (Sun is at origin in scene space)
        // In local space, away from Sun = outward from center
        const angle = Math.random() * Math.PI * 2;
        const spread = 0.3;
        const px = (Math.random() - 0.5) * this.radius * 0.5;
        const py = (Math.random() - 0.5) * this.radius * 0.5;
        const pz = (Math.random() - 0.5) * this.radius * 0.5;
        // Velocity away from Sun (along -Z in local if Sun is at +Z, but we use radial)
        const dir = new THREE.Vector3(px, py, pz + this.radius).normalize();
        const speed = this.radius * 2 * tailIntensity;
        this.particles.emit(idx, px, py, pz,
          dir.x * speed + (Math.random() - 0.5) * spread,
          dir.y * speed + (Math.random() - 0.5) * spread,
          dir.z * speed,
          1.5, this.config.tailColor);
      }
    }
    if (this.particles) this.particles.update(deltaSec);
  }

  // ─── METEOR (shower) ──────────────────────────────────────────────────────
  _buildMeteor() {
    const count = Math.floor((this.config.particleCount || 120) * PARTICLE_SCALE);
    this.particles = new EventParticles(count, this.config.meteorColor, this.radius * 0.1);
    this.sourceGroup.add(this.particles.points);
    this._elements.push(this.particles);

    // Radiant direction (normalized)
    const rd = this.config.radiantDirection;
    const len = Math.hypot(rd.x, rd.y, rd.z) || 1;
    this._radiant = { x: rd.x / len, y: rd.y / len, z: rd.z / len };
    this._emitIdx = 0;
  }

  _updateMeteor(progress, stage, deltaSec) {
    let rate = 0;
    if (stage === 'onset') rate = 0.3 * this._stageLocal(progress, stage);
    else if (stage === 'peak') rate = 1.0;
    else if (stage === 'decline') rate = 1.0 - this._stageLocal(progress, stage);

    // Emit meteors from radiant direction — all parallel
    const emitPerFrame = Math.floor(5 * rate);
    for (let i = 0; i < emitPerFrame; i++) {
      const idx = this._emitIdx % this.particles.count;
      this._emitIdx++;
      // Start position: above the "planet" surface, offset by radiant
      const startR = this.radius * 2.5;
      const offsetAngle = Math.random() * Math.PI * 2;
      const offsetR = this.radius * 1.5;
      const px = Math.cos(offsetAngle) * offsetR + this._radiant.x * startR;
      const py = this.radius * 1.2 + Math.sin(offsetAngle) * offsetR * 0.3 + this._radiant.y * startR;
      const pz = Math.sin(offsetAngle) * offsetR + this._radiant.z * startR;
      // Velocity: along radiant direction (all meteors parallel)
      const speed = this.radius * 4;
      const vx = -this._radiant.x * speed;
      const vy = -this._radiant.y * speed;
      const vz = -this._radiant.z * speed;
      this.particles.emit(idx, px, py, pz, vx, vy, vz, 1.0, this.config.meteorColor);
    }
    if (this.particles) this.particles.update(deltaSec);
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────
  _stageLocal(progress, stageId) {
    const stage = this.def.stages.find(s => s.id === stageId);
    if (!stage) return 0;
    return Math.max(0, Math.min(1, (progress - stage.range[0]) / (stage.range[1] - stage.range[0])));
  }

  update(progress, deltaSec) {
    this.progress = progress;
    const stage = this.def.stages.find(s => progress >= s.range[0] && progress < s.range[1]);
    const stageId = stage ? stage.id : this.def.stages[this.def.stages.length - 1].id;

    const mode = this.config.mode;
    if (mode === 'explosion' || mode === 'merger') this._updateExplosion(progress, stageId, deltaSec);
    else if (mode === 'flare') this._updateFlare(progress, stageId, deltaSec);
    else if (mode === 'glitch') this._updateGlitch(progress, stageId, deltaSec);
    else if (mode === 'accretion') this._updateAccretion(progress, stageId, deltaSec);
    else if (mode === 'tidal') this._updateTidal(progress, stageId, deltaSec);
    else if (mode === 'formation') this._updateFormation(progress, stageId, deltaSec);
    else if (mode === 'comet') this._updateComet(progress, stageId, deltaSec);
    else if (mode === 'meteor') this._updateMeteor(progress, stageId, deltaSec);
  }

  dispose() {
    // Restore original disk opacities for black hole
    if (this._originalDiskOpacities) {
      this._originalDiskOpacities.forEach(({ mesh, opacity }) => {
        mesh.material.opacity = opacity;
      });
    }
    // Restore pulsar spin speed
    if (this._originalSpinSpeed !== undefined && this.sourceGroup.userData) {
      this.sourceGroup.userData.spinSpeed = this._originalSpinSpeed;
    }
    this._elements.forEach(el => {
      if (el.dispose) el.dispose();
    });
    // Remove all added children from source group
    this._elements.forEach(el => {
      const obj = el.points || el.mesh || el.sprite;
      if (obj && obj.parent) obj.parent.remove(obj);
    });
    this._elements = [];
  }
}