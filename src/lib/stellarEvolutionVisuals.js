// ─── Stellar Evolution Visuals ──────────────────────────────────────────────
// Three.js visual controller for stellar evolution stages. Self-contained scene
// with its own canvas, camera, and renderer — does not interfere with the main
// universe scene. Uses the shared motionEngine clock for animation.
//
// Performance:
//   - Particle pooling (single BufferGeometry per system)
//   - Mobile-adaptive particle counts
//   - Only renders the active stage + transition effects
//   - Disposes all geometries/materials on cleanup
//
// Each stage has a distinct visual representation. Transitions between stages
// use crossfade (old fades out, new fades in) for smooth morphing.

import * as THREE from 'three';
import { motionEngine } from './celestialMotionEngine';
import { STAGES, getEvolutionPath, getStageAtProgress } from '../data/stellarEvolutionStages';

const isMobile = typeof window !== 'undefined' &&
  (window.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent));
const PARTICLE_SCALE = isMobile ? 0.4 : 1.0;

// ─── Helper: create a radial glow texture ────────────────────────────────────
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

// ─── Helper: create a star surface texture ───────────────────────────────────
function createStarTexture(baseColor, hotSpots = false) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(baseColor);
  const r = Math.round(col.r * 255), gC = Math.round(col.g * 255), b = Math.round(col.b * 255);
  // Base
  ctx.fillStyle = `rgb(${r},${gC},${b})`;
  ctx.fillRect(0, 0, 256, 256);
  // Granulation pattern
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const radius = 5 + Math.random() * 15;
    const brightness = 0.7 + Math.random() * 0.3;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, `rgba(${Math.min(255, r + 30)},${Math.min(255, gC + 20)},${Math.min(255, b + 10)},${brightness * 0.4})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
  if (hotSpots) {
    for (let i = 0; i < 8; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const radius = 10 + Math.random() * 20;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, 'rgba(255,255,200,0.6)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    }
  }
  return new THREE.CanvasTexture(c);
}

// ─── Pooled particle system ─────────────────────────────────────────────────
class EvoParticles {
  constructor(count, color, size = 0.5) {
    this.count = Math.floor(count * PARTICLE_SCALE);
    this.geo = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    this.colors = new Float32Array(this.count * 3);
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
      this.positions[i * 3] = 999999;
      this.life[i] = 0;
    }
    this.geo.attributes.position.needsUpdate = true;
  }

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
    for (let i = 0; i < this.count; i++) {
      if (this.life[i] > 0) {
        this.life[i] -= deltaSec;
        this.positions[i * 3] += this.velocities[i * 3] * deltaSec;
        this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * deltaSec;
        this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * deltaSec;
        this.colors[i * 3] *= 0.995;
        this.colors[i * 3 + 1] *= 0.995;
        this.colors[i * 3 + 2] *= 0.995;
        if (this.life[i] <= 0) this.positions[i * 3] = 999999;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
  }

  dispose() {
    this.geo.dispose();
    this.points.material.dispose();
  }
}

// ─── Main Stellar Evolution Scene ────────────────────────────────────────────
export class StellarEvolutionScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.spherical = new THREE.Spherical(8, Math.PI / 2.2, 0);
    this.targetSpherical = new THREE.Spherical(8, Math.PI / 2.2, 0);
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this._lastTouchDist = 0;

    this.currentStageId = null;
    this.stageGroup = null;
    this.transitionGroup = null; // old stage fading out
    this._transitionAlpha = 0;
    this.interiorMode = false;
    this._emitIdx = 0;
    this._currentMass = 1;

    this.init();
  }

  init() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x03040a);

    this.camera = new THREE.PerspectiveCamera(50, w / h, 0.01, 10000);
    this.camera.position.set(0, 2, 8);

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas, antialias: true,
        powerPreference: 'high-performance',
        logarithmicDepthBuffer: true,
      });
    } catch (e) {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas });
    }
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    this.scene.add(new THREE.AmbientLight(0x223344, 0.4));
    this.scene.add(new THREE.HemisphereLight(0x224488, 0x442210, 0.3));

    this._createStarfield();
    this._bindEvents();

    this._motionUnsub = motionEngine.subscribe((simTime, deltaSec) => {
      this._animate(deltaSec);
    });
  }

  _createStarfield() {
    const count = Math.floor(3000 * PARTICLE_SCALE);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 200 + Math.random() * 800;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      const b = 0.4 + Math.random() * 0.6;
      col[i * 3] = b; col[i * 3 + 1] = b * 0.95; col[i * 3 + 2] = b * 0.9;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, opacity: 0.8, sizeAttenuation: false });
    this.scene.add(new THREE.Points(geo, mat));
  }

  // ─── Stage transition ──────────────────────────────────────────────────────
  setStage(stageId, localProgress, mass) {
    if (stageId === this.currentStageId) return;
    this._currentMass = mass || 1;
    // Move current to transition (fade out)
    if (this.stageGroup) {
      if (this.transitionGroup) this._disposeGroup(this.transitionGroup);
      this.transitionGroup = this.stageGroup;
      this._transitionAlpha = 1;
    }
    this.currentStageId = stageId;
    this.stageGroup = this._buildStage(stageId, mass);
    if (this.stageGroup) this.scene.add(this.stageGroup);
  }

  // ─── Build visual for a stage ──────────────────────────────────────────────
  _buildStage(stageId, mass) {
    const group = new THREE.Group();
    const stage = STAGES[stageId];
    if (!stage) return group;

    switch (stageId) {
      case 'molecular_cloud': this._buildMolecularCloud(group, stage); break;
      case 'protostar': this._buildProtostar(group, stage); break;
      case 'main_sequence': this._buildMainSequence(group, stage, mass); break;
      case 'red_giant': this._buildRedGiant(group, stage); break;
      case 'supergiant': this._buildSupergiant(group, stage); break;
      case 'planetary_nebula': this._buildPlanetaryNebula(group, stage); break;
      case 'white_dwarf': this._buildWhiteDwarf(group, stage); break;
      case 'supernova': this._buildSupernova(group, stage); break;
      case 'neutron_star': this._buildNeutronStar(group, stage); break;
      case 'black_hole': this._buildBlackHole(group, stage); break;
    }
    return group;
  }

  // ─── Molecular Cloud ────────────────────────────────────────────────────────
  _buildMolecularCloud(group, stage) {
    const count = Math.floor(500 * PARTICLE_SCALE);
    const particles = new EvoParticles(count, '#9966FF', 0.4);
    group.add(particles.points);
    group.userData.particles = particles;
    // Pre-emit gas cloud
    for (let i = 0; i < particles.count; i++) {
      const r = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const px = r * Math.sin(phi) * Math.cos(theta);
      const py = r * Math.sin(phi) * Math.sin(theta);
      const pz = r * Math.cos(phi);
      particles.emit(i, px, py, pz, -px * 0.05, -py * 0.05, -pz * 0.05, 999, '#9966FF');
    }
    // Soft glow
    const glowTex = createGlowTexture('#9966FF');
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(8);
    group.add(glow);
    group.userData.glow = glow;
  }

  // ─── Protostar ──────────────────────────────────────────────────────────────
  _buildProtostar(group, stage) {
    // Bright core
    const coreTex = createStarTexture('#FF8844', true);
    const coreMat = new THREE.MeshBasicMaterial({ map: coreTex });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), coreMat);
    group.add(core);
    group.userData.core = core;

    // Accretion disk
    const diskGeo = new THREE.RingGeometry(0.7, 2.5, 64, 2);
    const diskMat = new THREE.MeshBasicMaterial({
      color: 0xFF6622, transparent: true, opacity: 0.4,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const disk = new THREE.Mesh(diskGeo, diskMat);
    disk.rotation.x = Math.PI * 0.4;
    group.add(disk);
    group.userData.disk = disk;

    // Inflowing particles
    const count = Math.floor(200 * PARTICLE_SCALE);
    const particles = new EvoParticles(count, '#FFAA66', 0.15);
    group.add(particles.points);
    group.userData.particles = particles;
    group.userData.emitIdx = 0;

    // Glow
    const glowTex = createGlowTexture('#FF8844');
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(3);
    group.add(glow);
  }

  // ─── Main Sequence ──────────────────────────────────────────────────────────
  _buildMainSequence(group, stage, mass) {
    const isHighMass = mass >= 8;
    const color = isHighMass ? '#AADDFF' : '#FFDD44';
    const radius = isHighMass ? 1.5 : 1.0;

    const tex = createStarTexture(color, true);
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const star = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 48), mat);
    group.add(star);
    group.userData.star = star;

    // Corona glow
    const glowTex = createGlowTexture(color);
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(radius * 4);
    group.add(glow);
    group.userData.glow = glow;

    // Point light for high-mass stars
    if (isHighMass) {
      const light = new THREE.PointLight(0xAADDFF, 2, 0);
      group.add(light);
    }
  }

  // ─── Red Giant ──────────────────────────────────────────────────────────────
  _buildRedGiant(group, stage) {
    const tex = createStarTexture('#FF4422', true);
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const star = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 48), mat);
    group.add(star);
    group.userData.star = star;

    const glowTex = createGlowTexture('#FF4422');
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(8);
    group.add(glow);
    group.userData.glow = glow;
  }

  // ─── Supergiant ──────────────────────────────────────────────────────────────
  _buildSupergiant(group, stage) {
    const tex = createStarTexture('#FF6622', true);
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const star = new THREE.Mesh(new THREE.SphereGeometry(4.5, 48, 48), mat);
    group.add(star);
    group.userData.star = star;

    const glowTex = createGlowTexture('#FF6622');
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(12);
    group.add(glow);
    group.userData.glow = glow;
  }

  // ─── Planetary Nebula ───────────────────────────────────────────────────────
  _buildPlanetaryNebula(group, stage) {
    // Central white dwarf
    const dwarfTex = createStarTexture('#DDEEFF');
    const dwarfMat = new THREE.MeshBasicMaterial({ map: dwarfTex });
    const dwarf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 32), dwarfMat);
    group.add(dwarf);
    group.userData.star = dwarf;

    // Expanding shell — ring
    const shellGeo = new THREE.RingGeometry(1.5, 2.5, 64, 2);
    const shellC = document.createElement('canvas');
    shellC.width = 256; shellC.height = 16;
    const sctx = shellC.getContext('2d');
    const sg = sctx.createLinearGradient(0, 0, 256, 0);
    sg.addColorStop(0, 'rgba(102,221,255,0)');
    sg.addColorStop(0.5, 'rgba(102,221,255,0.6)');
    sg.addColorStop(1, 'rgba(102,221,255,0)');
    sctx.fillStyle = sg; sctx.fillRect(0, 0, 256, 16);
    const shellTex = new THREE.CanvasTexture(shellC);
    const shellMat = new THREE.MeshBasicMaterial({ map: shellTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.7, blending: THREE.AdditiveBlending });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.rotation.x = Math.PI / 2;
    group.add(shell);
    group.userData.shell = shell;

    // Glow
    const glowTex = createGlowTexture('#66DDFF');
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(5);
    group.add(glow);
  }

  // ─── White Dwarf ────────────────────────────────────────────────────────────
  _buildWhiteDwarf(group, stage) {
    const tex = createStarTexture('#DDEEFF');
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const star = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 32), mat);
    group.add(star);
    group.userData.star = star;

    const glowTex = createGlowTexture('#DDEEFF');
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(2);
    group.add(glow);
    group.userData.glow = glow;
  }

  // ─── Supernova ──────────────────────────────────────────────────────────────
  _buildSupernova(group, stage) {
    // Flash
    const flashTex = createGlowTexture('#FFFFFF');
    const flashMat = new THREE.SpriteMaterial({ map: flashTex, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
    const flash = new THREE.Sprite(flashMat);
    flash.scale.setScalar(15);
    group.add(flash);
    group.userData.flash = flash;

    // Shockwave
    const shockGeo = new THREE.SphereGeometry(1, 32, 32);
    const shockMat = new THREE.MeshBasicMaterial({ color: 0xFFEECC, transparent: true, opacity: 0.6, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const shock = new THREE.Mesh(shockGeo, shockMat);
    group.add(shock);
    group.userData.shock = shock;

    // Ejecta particles
    const count = Math.floor(400 * PARTICLE_SCALE);
    const particles = new EvoParticles(count, '#FFFFFF', 0.3);
    group.add(particles.points);
    group.userData.particles = particles;
    group.userData.emitted = false;

    // Emit burst immediately
    for (let i = 0; i < particles.count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3 + Math.random() * 4;
      particles.emit(i, 0, 0, 0,
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        Math.cos(phi) * speed,
        3 + Math.random() * 2,
        ['#FFFFFF', '#FFEECC', '#FFAA44'][Math.floor(Math.random() * 3)]);
    }
  }

  // ─── Neutron Star ──────────────────────────────────────────────────────────
  _buildNeutronStar(group, stage) {
    // Small bright core
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xA5F3FC });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 24), coreMat);
    group.add(core);
    group.userData.star = core;

    // Magnetic axis group (tilted)
    const magGroup = new THREE.Group();
    magGroup.rotation.z = 0.4;
    // Two beams
    const beamGeo = new THREE.ConeGeometry(0.08, 2.5, 12, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x67E8F9, transparent: true, opacity: 0.3, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const beam1 = new THREE.Mesh(beamGeo, beamMat);
    beam1.position.y = 1.3;
    const beam2 = new THREE.Mesh(beamGeo, beamMat);
    beam2.position.y = -1.3;
    beam2.rotation.x = Math.PI;
    magGroup.add(beam1, beam2);
    group.add(magGroup);
    group.userData.magGroup = magGroup;

    // Glow
    const glowTex = createGlowTexture('#A5F3FC');
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(2);
    group.add(glow);
  }

  // ─── Black Hole ──────────────────────────────────────────────────────────────
  _buildBlackHole(group, stage) {
    // Event horizon
    const horizonMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const horizon = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), horizonMat);
    group.add(horizon);
    group.userData.star = horizon;

    // Photon ring
    const photonGeo = new THREE.RingGeometry(0.52, 0.6, 64);
    const photonMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.8, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const photon = new THREE.Mesh(photonGeo, photonMat);
    photon.rotation.x = Math.PI / 2;
    group.add(photon);

    // Accretion disk
    const diskGroup = new THREE.Group();
    diskGroup.rotation.x = -Math.PI * 0.38;
    const diskC = document.createElement('canvas');
    diskC.width = 256; diskC.height = 32;
    const dctx = diskC.getContext('2d');
    const dg = dctx.createLinearGradient(0, 0, 256, 0);
    dg.addColorStop(0, 'rgba(0,0,0,0)');
    dg.addColorStop(0.1, 'rgba(140,180,255,0.4)');
    dg.addColorStop(0.3, 'rgba(255,255,255,1)');
    dg.addColorStop(0.5, 'rgba(255,200,100,0.9)');
    dg.addColorStop(0.8, 'rgba(255,100,30,0.5)');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = dg; dctx.fillRect(0, 0, 256, 32);
    const diskTex = new THREE.CanvasTexture(diskC);
    const layers = [{ inner: 0.7, outer: 1.2, opacity: 0.9 }, { inner: 1.2, outer: 2.0, opacity: 0.7 }, { inner: 2.0, outer: 2.8, opacity: 0.4 }];
    layers.forEach(layer => {
      const ringGeo = new THREE.RingGeometry(layer.inner, layer.outer, 64, 2);
      const posAttr = ringGeo.attributes.position;
      const uvAttr = ringGeo.attributes.uv;
      for (let j = 0; j < posAttr.count; j++) {
        const x = posAttr.getX(j), y = posAttr.getY(j);
        const r = Math.sqrt(x * x + y * y);
        uvAttr.setXY(j, (r - layer.inner) / (layer.outer - layer.inner), 0.5);
      }
      uvAttr.needsUpdate = true;
      const ringMat = new THREE.MeshBasicMaterial({ map: diskTex, side: THREE.DoubleSide, transparent: true, opacity: layer.opacity, depthWrite: false, blending: THREE.AdditiveBlending });
      diskGroup.add(new THREE.Mesh(ringGeo, ringMat));
    });
    group.add(diskGroup);
    group.userData.disk = diskGroup;
  }

  // ─── Interior view (cutaway) ────────────────────────────────────────────────
  setInteriorMode(enabled) {
    this.interiorMode = enabled;
    if (!this.stageGroup) return;
    // Toggle visibility of star mesh vs interior
    const star = this.stageGroup.userData.star;
    if (star) star.visible = !enabled;
    if (enabled && !this.stageGroup.userData.interior) {
      this._buildInterior(this.stageGroup);
    }
    if (this.stageGroup.userData.interior) {
      this.stageGroup.userData.interior.visible = enabled;
    }
  }

  _buildInterior(group) {
    const stageId = this.currentStageId;
    const mass = this._currentMass || 1;
    let structureKey = stageId;
    if (stageId === 'main_sequence') {
      structureKey = mass >= 8 ? 'main_sequence_high' : 'main_sequence_low';
    }
    const structures = {
      molecular_cloud: [{ name: 'Gas', radius: 1.0, color: '#9966FF' }],
      protostar: [{ name: 'Disk', radius: 1.0, color: '#FF8844' }, { name: 'Core', radius: 0.3, color: '#FFDDAA' }],
      main_sequence_low: [
        { name: 'Photo', radius: 1.0, color: '#FFDD44' },
        { name: 'Conv', radius: 0.7, color: '#FFAA22' },
        { name: 'Rad', radius: 0.25, color: '#FF8800' },
        { name: 'Core', radius: 0.1, color: '#FF4400' },
      ],
      main_sequence_high: [
        { name: 'Photo', radius: 1.0, color: '#AADDFF' },
        { name: 'Rad', radius: 0.6, color: '#88CCFF' },
        { name: 'Core', radius: 0.2, color: '#FF4400' },
      ],
      red_giant: [
        { name: 'Envelope', radius: 1.0, color: '#FF4422' },
        { name: 'Conv', radius: 0.5, color: '#FF6622' },
        { name: 'He Core', radius: 0.05, color: '#FFDDAA' },
      ],
      supergiant: [
        { name: 'Envelope', radius: 1.0, color: '#FF6622' },
        { name: 'Conv', radius: 0.4, color: '#FF8844' },
        { name: 'Core', radius: 0.08, color: '#FF2200' },
      ],
      white_dwarf: [
        { name: 'Surface', radius: 1.0, color: '#DDEEFF' },
        { name: 'Core', radius: 0.8, color: '#AACCFF' },
      ],
      neutron_star: [
        { name: 'Crust', radius: 1.0, color: '#A5F3FC' },
        { name: 'Fluid', radius: 0.7, color: '#67E8F9' },
        { name: 'Core', radius: 0.3, color: '#FFFFFF' },
      ],
      black_hole: [
        { name: 'Horizon', radius: 1.0, color: '#000000' },
        { name: 'Singularity', radius: 0.01, color: '#1A0A2A' },
      ],
    };
    const layers = structures[structureKey] || structures.molecular_cloud;
    const interiorGroup = new THREE.Group();
    const baseRadius = stageId === 'red_giant' ? 3 : stageId === 'supergiant' ? 4.5 : 1;
    layers.forEach((layer, i) => {
      const r = baseRadius * layer.radius;
      const geo = new THREE.SphereGeometry(r, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.55); // hemisphere cutaway
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(layer.color),
        transparent: true, opacity: 0.4 - i * 0.05,
        side: THREE.DoubleSide, depthWrite: false,
      });
      interiorGroup.add(new THREE.Mesh(geo, mat));
      // Wireframe edge
      const wireGeo = new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
      const wireMat = new THREE.LineBasicMaterial({ color: new THREE.Color(layer.color), transparent: true, opacity: 0.5 });
      interiorGroup.add(new THREE.LineSegments(new THREE.WireframeGeometry(wireGeo), wireMat));
    });
    group.add(interiorGroup);
    group.userData.interior = interiorGroup;
  }

  // ─── Animation loop ─────────────────────────────────────────────────────────
  _animate(deltaSec) {
    const elapsed = this.clock.getElapsedTime();

    // Camera orbit
    if (!this.isDragging) {
      this.spherical.theta += deltaSec * 0.05;
    }
    this.spherical.phi += (this.targetSpherical.phi - this.spherical.phi) * 0.1;
    const camPos = new THREE.Vector3().setFromSpherical(this.spherical);
    this.camera.position.copy(camPos);
    this.camera.lookAt(0, 0, 0);

    // Animate current stage
    if (this.stageGroup) {
      this._animateStage(this.stageGroup, this.currentStageId, elapsed, deltaSec);
    }

    // Transition fade
    if (this.transitionGroup && this._transitionAlpha > 0) {
      this._transitionAlpha -= deltaSec * 1.5;
      this.transitionGroup.traverse(child => {
        if (child.material) child.material.opacity = Math.max(0, (child.material.opacity || 1) * this._transitionAlpha);
      });
      if (this._transitionAlpha <= 0) {
        this._disposeGroup(this.transitionGroup);
        this.transitionGroup = null;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  _animateStage(group, stageId, elapsed, deltaSec) {
    switch (stageId) {
      case 'molecular_cloud':
        if (group.userData.particles) group.userData.particles.update(deltaSec);
        if (group.userData.glow) group.userData.glow.material.opacity = 0.3 + Math.sin(elapsed * 0.5) * 0.05;
        break;
      case 'protostar':
        if (group.userData.core) group.userData.core.rotation.y += deltaSec * 0.3;
        if (group.userData.disk) group.userData.disk.rotation.z += deltaSec * 0.5;
        if (group.userData.particles) {
          // Emit inflowing particles
          const emitPerFrame = Math.floor(3 * PARTICLE_SCALE);
          for (let i = 0; i < emitPerFrame; i++) {
            const idx = group.userData.emitIdx % group.userData.particles.count;
            group.userData.emitIdx++;
            const angle = Math.random() * Math.PI * 2;
            const r = 2.5;
            group.userData.particles.emit(idx,
              Math.cos(angle) * r, (Math.random() - 0.5) * 0.3, Math.sin(angle) * r,
              -Math.cos(angle) * 0.8, 0, -Math.sin(angle) * 0.8,
              2, '#FFAA66');
          }
          group.userData.particles.update(deltaSec);
        }
        break;
      case 'main_sequence':
        if (group.userData.star) group.userData.star.rotation.y += deltaSec * 0.1;
        if (group.userData.glow) group.userData.glow.material.opacity = 0.4 + Math.sin(elapsed * 1.5) * 0.05;
        break;
      case 'red_giant':
        if (group.userData.star) {
          group.userData.star.rotation.y += deltaSec * 0.05;
          const pulse = 1 + Math.sin(elapsed * 0.5) * 0.03;
          group.userData.star.scale.setScalar(pulse);
        }
        if (group.userData.glow) group.userData.glow.material.opacity = 0.5 + Math.sin(elapsed * 0.8) * 0.08;
        break;
      case 'supergiant':
        if (group.userData.star) {
          group.userData.star.rotation.y += deltaSec * 0.03;
          const pulse = 1 + Math.sin(elapsed * 0.3) * 0.05;
          group.userData.star.scale.setScalar(pulse);
        }
        break;
      case 'planetary_nebula':
        if (group.userData.shell) {
          const expand = 1 + elapsed * 0.1;
          group.userData.shell.scale.setScalar(expand);
          group.userData.shell.material.opacity = Math.max(0, 0.7 - elapsed * 0.02);
        }
        if (group.userData.star) group.userData.star.rotation.y += deltaSec * 0.5;
        break;
      case 'white_dwarf':
        if (group.userData.star) group.userData.star.rotation.y += deltaSec * 0.2;
        if (group.userData.glow) group.userData.glow.material.opacity = 0.6 - Math.min(0.3, elapsed * 0.005);
        break;
      case 'supernova':
        if (group.userData.flash) {
          group.userData.flash.material.opacity = Math.max(0, 1 - elapsed * 0.3);
        }
        if (group.userData.shock) {
          const scale = 1 + elapsed * 3;
          group.userData.shock.scale.setScalar(scale);
          group.userData.shock.material.opacity = Math.max(0, 0.6 - elapsed * 0.1);
        }
        if (group.userData.particles) group.userData.particles.update(deltaSec);
        break;
      case 'neutron_star':
        if (group.userData.magGroup) group.userData.magGroup.rotation.y += deltaSec * 2;
        break;
      case 'black_hole':
        if (group.userData.disk) group.userData.disk.rotation.y += deltaSec * 0.5;
        break;
    }
  }

  _disposeGroup(group) {
    if (!group) return;
    group.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (child.material.map) child.material.map.dispose();
        child.material.dispose();
      }
    });
    if (group.parent) group.parent.remove(group);
  }

  _bindEvents() {
    this._bMD = (e) => this._onMouseDown(e);
    this._bMM = (e) => this._onMouseMove(e);
    this._bMU = () => this._onMouseUp();
    this._bW = (e) => this._onWheel(e);
    this._bTS = (e) => this._onTouchStart(e);
    this._bTM = (e) => this._onTouchMove(e);
    this._bTE = () => this._onTouchEnd();
    this._bR = () => this._onResize();
    this.canvas.addEventListener('mousedown', this._bMD);
    this.canvas.addEventListener('mousemove', this._bMM);
    this.canvas.addEventListener('mouseup', this._bMU);
    this.canvas.addEventListener('wheel', this._bW, { passive: false });
    this.canvas.addEventListener('touchstart', this._bTS, { passive: false });
    this.canvas.addEventListener('touchmove', this._bTM, { passive: false });
    this.canvas.addEventListener('touchend', this._bTE);
    window.addEventListener('resize', this._bR);
  }

  _onMouseDown(e) { this.isDragging = true; this.lastMouse = { x: e.clientX, y: e.clientY }; }
  _onMouseMove(e) {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastMouse.x, dy = e.clientY - this.lastMouse.y;
    this.targetSpherical.theta -= dx * 0.005;
    this.targetSpherical.phi = Math.max(0.15, Math.min(Math.PI - 0.15, this.targetSpherical.phi - dy * 0.005));
    this.spherical.theta = this.targetSpherical.theta;
    this.spherical.phi = this.targetSpherical.phi;
    this.lastMouse = { x: e.clientX, y: e.clientY };
  }
  _onMouseUp() { this.isDragging = false; }
  _onWheel(e) {
    e.preventDefault();
    this.spherical.radius = Math.max(3, Math.min(50, this.spherical.radius + e.deltaY * 0.01));
    this.targetSpherical.radius = this.spherical.radius;
  }
  _onTouchStart(e) {
    if (e.touches.length === 2) {
      this._lastTouchDist = Math.hypot(e.touches[1].clientX - e.touches[0].clientX, e.touches[1].clientY - e.touches[0].clientY);
    } else {
      this.isDragging = true;
      this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }
  _onTouchMove(e) {
    e.preventDefault();
    if (e.touches.length === 2) {
      const dist = Math.hypot(e.touches[1].clientX - e.touches[0].clientX, e.touches[1].clientY - e.touches[0].clientY);
      this.spherical.radius = Math.max(3, Math.min(50, this.spherical.radius + (this._lastTouchDist - dist) * 0.05));
      this._lastTouchDist = dist;
    } else if (e.touches.length === 1 && this.isDragging) {
      const dx = e.touches[0].clientX - this.lastMouse.x, dy = e.touches[0].clientY - this.lastMouse.y;
      this.targetSpherical.theta -= dx * 0.005;
      this.targetSpherical.phi = Math.max(0.15, Math.min(Math.PI - 0.15, this.targetSpherical.phi - dy * 0.005));
      this.spherical.theta = this.targetSpherical.theta;
      this.spherical.phi = this.targetSpherical.phi;
      this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }
  _onTouchEnd() { this.isDragging = false; }
  _onResize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  dispose() {
    if (this._motionUnsub) this._motionUnsub();
    this.canvas.removeEventListener('mousedown', this._bMD);
    this.canvas.removeEventListener('mousemove', this._bMM);
    this.canvas.removeEventListener('mouseup', this._bMU);
    this.canvas.removeEventListener('wheel', this._bW);
    this.canvas.removeEventListener('touchstart', this._bTS);
    this.canvas.removeEventListener('touchmove', this._bTM);
    this.canvas.removeEventListener('touchend', this._bTE);
    window.removeEventListener('resize', this._bR);
    this._disposeGroup(this.stageGroup);
    this._disposeGroup(this.transitionGroup);
    this.renderer.dispose();
    const gl = this.renderer.getContext();
    if (gl && gl.getExtension) {
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    }
  }
}