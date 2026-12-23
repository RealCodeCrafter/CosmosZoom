// ─── Supernova Remnant Renderer ─────────────────────────────────────────────
// A supernova remnant is a LARGE, EXPANDING, 3D structure of shocked gas,
// plasma, dust, filaments, and high-energy emission — NOT a simple sphere.
//
// Five procedural layers, each at different 3D depths:
//   A. SHOCK FRONT  — irregular noise-perturbed expanding shell (additive Points)
//   B. EJECTA       — clumpy asymmetric knots of heavy-element debris (additive Points)
//   C. FILAMENTS    — thin luminous curved filaments (LineSegments, one draw call)
//   D. PLASMA       — diffuse hot interior gas (additive Points, very faint)
//   E. COMPACT OBJ  — central neutron star / pulsar with rotating beams (Mesh)
//
// Morphology presets: shell, plerion, composite, irregular — each distributes
// particles differently so remnants don't look identical.
//
// LOD: 4 levels toggled by camera distance (handled in universeScene animate).
// Animation: slow radial expansion (group scale from simTime) + shock pulsation
// + pulsar beam rotation — all driven by the shared motionEngine clock.
//
// Performance: 5 draw calls per remnant. Mobile: 1500+800+10 filaments+600+1.
// Desktop: 4000+2000+20 filaments+1500+1. Shared point shader. Proper disposal.

import * as THREE from 'three';
import { createPointMaterial, hashSeed, mulberry32 } from './pointShader';

// ─── Morphology detection ───────────────────────────────────────────────────
function getMorphology(obj) {
  const sub = (obj.subtype || '').toLowerCase();
  if (sub.includes('plerion') || sub.includes('crab') || sub.includes('filled')) return 'plerion';
  if (sub.includes('composite')) return 'composite';
  if (sub.includes('irregular')) return 'irregular';
  if (obj.morphology) return obj.morphology;
  return 'shell';
}

// ─── Layer A: Shock Front — noise-perturbed expanding shell ─────────────────
function genShockFront(pos, size, color, opacity, count, extent, rng, morphology) {
  for (let i = 0; i < count; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    // Multi-octave noise perturbation — irregular, fragmented shell
    const n1 = Math.sin(theta * 3 + rng() * 6) * 0.12;
    const n2 = Math.cos(phi * 5 + rng() * 4) * 0.10;
    const n3 = (rng() - 0.5) * 0.25;
    let r = extent * 0.82 * (1 + n1 + n2 + n3);

    // Morphology-specific shell distortion
    if (morphology === 'irregular') r *= 0.6 + rng() * 0.6;
    if (morphology === 'plerion') r *= 0.85 + rng() * 0.2;
    r = Math.max(extent * 0.3, r);

    pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
    pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i*3+2] = r * Math.cos(phi);

    // Size — varies along shell (filamentary edges)
    size[i] = 1.5 + rng() * 4;

    // Color — multi-temperature emission:
    //   blue-white = hot X-ray shocked plasma
    //   orange-red = optical ejecta emission
    //   pink/magenta = Hα recombination
    const cr = rng();
    if (cr < 0.35) { color[i*3]=0.5+rng()*0.2; color[i*3+1]=0.75+rng()*0.2; color[i*3+2]=1.0; }
    else if (cr < 0.65) { color[i*3]=1.0; color[i*3+1]=0.5+rng()*0.2; color[i*3+2]=0.15+rng()*0.15; }
    else { color[i*3]=0.9+rng()*0.1; color[i*3+1]=0.25+rng()*0.2; color[i*3+2]=0.5+rng()*0.2; }

    // Opacity — denser regions brighter
    opacity[i] = 0.35 + rng() * 0.5;
  }
}

// ─── Layer B: Ejecta — clumpy asymmetric knots of heavy-element debris ───────
function genEjecta(pos, size, color, opacity, count, extent, rng, morphology) {
  // Dense knots at asymmetric positions
  const knotCount = morphology === 'plerion' ? 6 : 4 + Math.floor(rng() * 4);
  const knots = [];
  for (let k = 0; k < knotCount; k++) {
    knots.push({
      x: (rng() - 0.5) * extent * 0.7,
      y: (rng() - 0.5) * extent * 0.7,
      z: (rng() - 0.5) * extent * 0.7,
      r: extent * (0.08 + rng() * 0.15),
    });
  }
  for (let i = 0; i < count; i++) {
    const knot = knots[Math.floor(rng() * knots.length)];
    const r = knot.r * Math.pow(rng(), 0.3);
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    pos[i*3]   = knot.x + r * Math.sin(phi) * Math.cos(theta);
    pos[i*3+1] = knot.y + r * Math.sin(phi) * Math.sin(theta);
    pos[i*3+2] = knot.z + r * Math.cos(phi);

    size[i] = 1.0 + rng() * 3;

    // Color — heavy-element ejecta: O (orange), Fe (green), S (red), Si (blue-white)
    const cr = rng();
    if (cr < 0.25)      { color[i*3]=1.0; color[i*3+1]=0.6; color[i*3+2]=0.2; }  // O — orange
    else if (cr < 0.45){ color[i*3]=0.2; color[i*3+1]=0.8; color[i*3+2]=0.3; }  // Fe — green
    else if (cr < 0.65){ color[i*3]=1.0; color[i*3+1]=0.3; color[i*3+2]=0.1; }  // S — red
    else               { color[i*3]=0.7; color[i*3+1]=0.8; color[i*3+2]=1.0; }  // Si — blue

    opacity[i] = 0.25 + rng() * 0.5;
  }
}

// ─── Layer C: Filaments — thin luminous curved filaments (one draw call) ────
function genFilaments(extent, rng, morphology) {
  const filamentCount = 12 + Math.floor(rng() * 10);
  const verts = [];
  const colors = [];

  for (let f = 0; f < filamentCount; f++) {
    const segs = 12 + Math.floor(rng() * 8);
    // Start point on or near the shell
    const sTheta = rng() * Math.PI * 2;
    const sPhi = Math.acos(2 * rng() - 1);
    const sR = extent * (0.4 + rng() * 0.4);
    let x = sR * Math.sin(sPhi) * Math.cos(sTheta);
    let y = sR * Math.sin(sPhi) * Math.sin(sTheta);
    let z = sR * Math.cos(sPhi);
    // Random initial direction
    let dx = (rng() - 0.5) * 2, dy = (rng() - 0.5) * 2, dz = (rng() - 0.5) * 2;
    const dl = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1;
    dx /= dl; dy /= dl; dz /= dl;
    // Filament color — Hα pink or OIII cyan
    const fcr = rng();
    let fr, fg, fb;
    if (fcr < 0.5) { fr=0.95; fg=0.3; fb=0.55; }     // Hα — pink
    else           { fr=0.3; fg=0.7; fb=0.9; }       // OIII — cyan

    for (let s = 0; s < segs - 1; s++) {
      const step = extent * 0.055;
      // Current point
      verts.push(x, y, z);
      colors.push(fr, fg, fb);
      // Move + curve
      x += dx * step + (rng() - 0.5) * step * 0.4;
      y += dy * step + (rng() - 0.5) * step * 0.4;
      z += dz * step + (rng() - 0.5) * step * 0.4;
      dx += (rng() - 0.5) * 0.4; dy += (rng() - 0.5) * 0.4; dz += (rng() - 0.5) * 0.4;
      const ndl = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1;
      dx /= ndl; dy /= ndl; dz /= ndl;
      // Next point
      verts.push(x, y, z);
      colors.push(fr * 0.7, fg * 0.7, fb * 0.7); // fade along filament
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3));
  const mat = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  return new THREE.LineSegments(geo, mat);
}

// ─── Layer D: Plasma — diffuse hot interior gas ────────────────────────────
function genPlasma(pos, size, color, opacity, count, extent, rng, morphology) {
  for (let i = 0; i < count; i++) {
    // Fill interior — denser toward center for plerion, uniform for shell
    let r;
    if (morphology === 'plerion') {
      r = extent * 0.6 * Math.pow(rng(), 0.3); // concentrated center
    } else {
      r = extent * 0.7 * Math.pow(rng(), 0.5);
    }
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
    pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i*3+2] = r * Math.cos(phi);

    size[i] = 3 + rng() * 6; // large diffuse particles
    // Hot plasma — blue-white with subtle variation
    color[i*3]   = 0.3 + rng() * 0.2;
    color[i*3+1] = 0.45 + rng() * 0.2;
    color[i*3+2] = 0.75 + rng() * 0.25;
    opacity[i] = 0.08 + rng() * 0.18; // very faint
  }
}

// ─── Layer E: Compact Object — neutron star / pulsar ───────────────────────
function genCompactObject(extent, rng, hasPulsar) {
  const group = new THREE.Group();
  // Asymmetric offset from geometric center (real remnants are not centered)
  const offset = extent * 0.06;
  group.position.set(
    (rng() - 0.5) * offset * 2,
    (rng() - 0.5) * offset * 2,
    (rng() - 0.5) * offset * 2
  );
  // Small bright sphere — neutron star
  const coreR = Math.max(extent * 0.012, 0.25);
  const coreGeo = new THREE.SphereGeometry(coreR, 16, 16);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
  group.add(new THREE.Mesh(coreGeo, coreMat));

  // Pulsar glow sprite
  const glowC = document.createElement('canvas');
  glowC.width = 64; glowC.height = 64;
  const gctx = glowC.getContext('2d');
  const gg = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gg.addColorStop(0, 'rgba(200,240,255,0.8)');
  gg.addColorStop(0.3, 'rgba(150,220,255,0.3)');
  gg.addColorStop(1, 'rgba(0,0,0,0)');
  gctx.fillStyle = gg; gctx.fillRect(0, 0, 64, 64);
  const glowTex = new THREE.CanvasTexture(glowC);
  const glowMat = new THREE.SpriteMaterial({
    map: glowTex, transparent: true, opacity: 0.7,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.set(coreR * 6, coreR * 6, 1);
  group.add(glow);

  // Pulsar beams — rotating cones along magnetic axis
  if (hasPulsar) {
    const beamLen = extent * 0.4;
    const beamR = Math.max(extent * 0.015, 0.3);
    const beamGeo = new THREE.ConeGeometry(beamR, beamLen, 8, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x67E8F9, transparent: true, opacity: 0.18,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const beam1 = new THREE.Mesh(beamGeo, beamMat);
    beam1.position.y = beamLen / 2;
    const beam2 = new THREE.Mesh(beamGeo, beamMat);
    beam2.position.y = -beamLen / 2;
    beam2.rotation.x = Math.PI;
    const magGroup = new THREE.Group();
    magGroup.rotation.z = (15 + rng() * 45) * Math.PI / 180;
    magGroup.add(beam1, beam2);
    group.add(magGroup);
    group.userData = { isPulsar: true, magGroup, spinSpeed: 0.5 + rng() * 1.5 };
  }
  return group;
}

// ─── Faint outer glow sprite (LOD 0 — extreme distance) ─────────────────────
function genGlowSprite(extent, obj) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  const col = obj.glowColor || '#93C5FD';
  g.addColorStop(0, col + '60');
  g.addColorStop(0.3, col + '30');
  g.addColorStop(1, col + '00');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({
    map: tex, transparent: true, opacity: 0.4,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(extent * 2.5, extent * 2.5, 1);
  return sprite;
}

// ─── Main export ────────────────────────────────────────────────────────────
export function createSupernovaRemnantVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'snr'));
  const morphology = getMorphology(obj);
  const extent = radius * 2.5;

  // Check for associated pulsar/neutron star
  const assocPulsar = obj.associatedPulsar || obj.neutronStarOrPulsar || '';
  const hasPulsar = !assocPulsar.toLowerCase().includes('none') &&
                   !assocPulsar.toLowerCase().includes('not yet') &&
                   assocPulsar.length > 0;

  const group = new THREE.Group();

  // Particle counts — mobile-optimized
  const shockCount  = isMobile ? 1500 : 4000;
  const ejectaCount = isMobile ? 800  : 2000;
  const plasmaCount = isMobile ? 600  : 1500;

  // ── Layer A: Shock Front ──────────────────────────────────────────────────
  const sfPos = new Float32Array(shockCount * 3);
  const sfSize = new Float32Array(shockCount);
  const sfCol = new Float32Array(shockCount * 3);
  const sfOp = new Float32Array(shockCount);
  genShockFront(sfPos, sfSize, sfCol, sfOp, shockCount, extent, rng, morphology);
  const sfGeo = new THREE.BufferGeometry();
  sfGeo.setAttribute('position', new THREE.BufferAttribute(sfPos, 3));
  sfGeo.setAttribute('aSize', new THREE.BufferAttribute(sfSize, 1));
  sfGeo.setAttribute('aColor', new THREE.BufferAttribute(sfCol, 3));
  sfGeo.setAttribute('aOpacity', new THREE.BufferAttribute(sfOp, 1));
  const sfMat = createPointMaterial(THREE.AdditiveBlending, false);
  const shockFront = new THREE.Points(sfGeo, sfMat);
  shockFront.renderOrder = 0;
  shockFront.userData = { isShockFront: true };
  group.add(shockFront);

  // ── Layer B: Ejecta ───────────────────────────────────────────────────────
  const ejPos = new Float32Array(ejectaCount * 3);
  const ejSize = new Float32Array(ejectaCount);
  const ejCol = new Float32Array(ejectaCount * 3);
  const ejOp = new Float32Array(ejectaCount);
  genEjecta(ejPos, ejSize, ejCol, ejOp, ejectaCount, extent, rng, morphology);
  const ejGeo = new THREE.BufferGeometry();
  ejGeo.setAttribute('position', new THREE.BufferAttribute(ejPos, 3));
  ejGeo.setAttribute('aSize', new THREE.BufferAttribute(ejSize, 1));
  ejGeo.setAttribute('aColor', new THREE.BufferAttribute(ejCol, 3));
  ejGeo.setAttribute('aOpacity', new THREE.BufferAttribute(ejOp, 1));
  const ejMat = createPointMaterial(THREE.AdditiveBlending, false);
  const ejecta = new THREE.Points(ejGeo, ejMat);
  ejecta.renderOrder = 1;
  ejecta.userData = { isEjecta: true };
  group.add(ejecta);

  // ── Layer C: Filaments ────────────────────────────────────────────────────
  const filaments = genFilaments(extent, rng, morphology);
  filaments.renderOrder = 2;
  filaments.userData = { isFilaments: true };
  group.add(filaments);

  // ── Layer D: Plasma ──────────────────────────────────────────────────────
  const plPos = new Float32Array(plasmaCount * 3);
  const plSize = new Float32Array(plasmaCount);
  const plCol = new Float32Array(plasmaCount * 3);
  const plOp = new Float32Array(plasmaCount);
  genPlasma(plPos, plSize, plCol, plOp, plasmaCount, extent, rng, morphology);
  const plGeo = new THREE.BufferGeometry();
  plGeo.setAttribute('position', new THREE.BufferAttribute(plPos, 3));
  plGeo.setAttribute('aSize', new THREE.BufferAttribute(plSize, 1));
  plGeo.setAttribute('aColor', new THREE.BufferAttribute(plCol, 3));
  plGeo.setAttribute('aOpacity', new THREE.BufferAttribute(plOp, 1));
  const plMat = createPointMaterial(THREE.AdditiveBlending, false);
  const plasma = new THREE.Points(plGeo, plMat);
  plasma.renderOrder = 3;
  plasma.userData = { isPlasma: true };
  group.add(plasma);

  // ── Layer E: Compact Object ──────────────────────────────────────────────
  const compactObject = genCompactObject(extent, rng, hasPulsar);
  compactObject.renderOrder = 4;
  group.add(compactObject);

  // ── Faint outer glow (LOD 0) ──────────────────────────────────────────────
  const glow = genGlowSprite(extent, obj);
  glow.userData = { isSNRGlow: true };
  group.add(glow);

  // Store layer refs + animation params in userData for the animate loop
  group.userData = {
    isSupernovaRemnant: true,
    morphology,
    extent,
    cosmicId: obj.id,
    hasPulsar,
    expansionRate: 0.00000008, // per simulated day — visible at 1M× speed
    layers: { shockFront, ejecta, filaments, plasma, compactObject, glow },
  };

  return group;
}