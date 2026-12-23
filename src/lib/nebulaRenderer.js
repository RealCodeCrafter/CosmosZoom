// ─── Volumetric Nebula Renderer ─────────────────────────────────────────────
// A nebula is rendered as THREE distinct layers at different 3D depths:
//   1. GAS  — additive, per-vertex size + region-based color (emission/reflection)
//   2. DUST — normal-blended dark particles that occlude gas, creating lanes/cavities
//   3. STARS — additive bright points at various depths (embedded / foreground / background)
//
// The shape is highly irregular (morphology-specific: emission, planetary,
// supernova remnant, molecular cloud, dark, reflection). The camera can
// travel through the volume and see different layers at different depths.
//
// Performance: 3 draw calls per nebula. Mobile: 2000 gas + 500 dust + 60 stars.
// Desktop: 5000 gas + 1200 dust + 150 stars. Shared point shader.

import * as THREE from 'three';
import { createPointMaterial, hashSeed, mulberry32 } from './pointShader';

// ─── Morphology detection ───────────────────────────────────────────────────
function getNebulaMorphology(obj) {
  const type = (obj.type || '').toLowerCase();
  const subtype = (obj.subtype || '').toLowerCase();
  if (type.includes('planetary')) return 'planetary';
  if (type.includes('supernova') || subtype.includes('snr')) return 'supernova_remnant';
  if (type.includes('dark')) return 'dark';
  if (type.includes('reflection')) return 'reflection';
  if (type.includes('molecular') || type.includes('nursery') || type.includes('pillars') || subtype.includes('star-forming')) return 'molecular_cloud';
  return 'emission';
}

// ─── Position generators (morphology-specific irregular shapes) ─────────────

function genEmission(pos, count, extent, rng) {
  const filaments = [];
  for (let f = 0; f < 6; f++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    filaments.push({
      dx: Math.sin(phi) * Math.cos(theta), dy: Math.sin(phi) * Math.sin(theta), dz: Math.cos(phi),
      length: extent * (0.4 + rng() * 0.5),
    });
  }
  for (let i = 0; i < count; i++) {
    const choice = rng();
    let x, y, z;
    if (choice < 0.35) {
      const r = extent * 0.3 * Math.pow(rng(), 0.5);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      x = r * Math.sin(phi) * Math.cos(theta);
      y = r * Math.sin(phi) * Math.sin(theta) * (0.7 + rng() * 0.3);
      z = r * Math.cos(phi);
    } else if (choice < 0.70) {
      const r = extent * (0.3 + rng() * 0.5);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      const noise = 1 + (rng() - 0.5) * 0.5;
      x = r * Math.sin(phi) * Math.cos(theta) * noise;
      y = r * Math.sin(phi) * Math.sin(theta) * noise * 0.8;
      z = r * Math.cos(phi) * noise;
    } else {
      const f = filaments[Math.floor(rng() * filaments.length)];
      const t = rng();
      const r = extent * 0.2 + t * f.length;
      const spread = extent * 0.08 * (1 - t);
      x = f.dx * r + (rng() - 0.5) * spread * 2;
      y = f.dy * r + (rng() - 0.5) * spread * 2;
      z = f.dz * r + (rng() - 0.5) * spread * 2;
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
  }
}

function genPlanetary(pos, count, extent, rng) {
  for (let i = 0; i < count; i++) {
    const choice = rng();
    let x, y, z;
    if (choice < 0.45) {
      const u = rng() * Math.PI * 2, v = (rng() - 0.5) * Math.PI * 2;
      const majorR = extent * 0.5, tubeR = extent * 0.16 * Math.pow(rng(), 0.4);
      const r = majorR + tubeR * Math.cos(v);
      x = r * Math.cos(u); y = tubeR * Math.sin(v) * 0.6; z = r * Math.sin(u);
    } else if (choice < 0.75) {
      const shellR = extent * (0.6 + rng() * 0.35);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      const noise = 1 + (rng() - 0.5) * 0.25;
      x = shellR * Math.sin(phi) * Math.cos(theta) * noise;
      y = shellR * Math.sin(phi) * Math.sin(theta) * noise * 0.5;
      z = shellR * Math.cos(phi) * noise;
    } else if (choice < 0.90) {
      const angle = rng() * Math.PI * 2;
      const height = (rng() - 0.5) * extent * 1.3;
      const coneR = extent * 0.07 * (1 - Math.abs(height) / (extent * 0.65));
      x = Math.max(0, coneR) * Math.cos(angle); y = height; z = Math.max(0, coneR) * Math.sin(angle);
    } else {
      const r = extent * Math.pow(rng(), 0.3);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      x = r * Math.sin(phi) * Math.cos(theta); y = r * Math.sin(phi) * Math.sin(theta); z = r * Math.cos(phi);
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
  }
}

function genSupernovaRemnant(pos, count, extent, rng) {
  for (let i = 0; i < count; i++) {
    const choice = rng();
    let x, y, z;
    if (choice < 0.65) {
      const shellR = extent * (0.7 + rng() * 0.25);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      const noise = 1 + Math.sin(theta * 6 + rng() * 3) * 0.1 + Math.cos(phi * 5) * 0.1;
      x = shellR * Math.sin(phi) * Math.cos(theta) * noise;
      y = shellR * Math.sin(phi) * Math.sin(theta) * noise;
      z = shellR * Math.cos(phi) * noise;
    } else if (choice < 0.88) {
      const shellR = extent * (0.75 + rng() * 0.2);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      const stretch = 1 + rng() * 0.3;
      x = shellR * Math.sin(phi) * Math.cos(theta) * stretch;
      y = shellR * Math.sin(phi) * Math.sin(theta);
      z = shellR * Math.cos(phi);
    } else {
      const r = extent * 0.5 * Math.pow(rng(), 0.5);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      x = r * Math.sin(phi) * Math.cos(theta); y = r * Math.sin(phi) * Math.sin(theta); z = r * Math.cos(phi);
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
  }
}

function genMolecularCloud(pos, count, extent, rng) {
  const pillarCount = 3 + Math.floor(rng() * 3);
  const pillars = [];
  for (let p = 0; p < pillarCount; p++) {
    const angle = (p / pillarCount) * Math.PI * 2 + rng() * 0.5;
    pillars.push({
      cx: Math.cos(angle) * extent * 0.3, cz: Math.sin(angle) * extent * 0.3,
      width: extent * (0.08 + rng() * 0.06), height: extent * (0.8 + rng() * 0.4),
      tilt: (rng() - 0.5) * 0.2,
    });
  }
  for (let i = 0; i < count; i++) {
    const choice = rng();
    let x, y, z;
    if (choice < 0.7) {
      const p = pillars[Math.floor(rng() * pillars.length)];
      const h = (rng() - 0.5) * p.height;
      const radial = p.width * Math.pow(rng(), 0.3);
      const angle = rng() * Math.PI * 2;
      x = p.cx + Math.cos(angle) * radial + h * p.tilt; y = h; z = p.cz + Math.sin(angle) * radial;
    } else {
      const r = extent * 0.6 * Math.pow(rng(), 0.4);
      const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
      x = r * Math.sin(phi) * Math.cos(theta); y = r * Math.sin(phi) * Math.sin(theta) * 0.5; z = r * Math.cos(phi);
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
  }
}

function genDark(pos, count, extent, rng) {
  for (let i = 0; i < count; i++) {
    const r = extent * 0.7 * Math.pow(rng(), 0.35);
    const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
    const noise = 1 + (rng() - 0.5) * 0.5;
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta) * noise;
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * noise * 0.7;
    pos[i * 3 + 2] = r * Math.cos(phi) * noise;
  }
}

function genReflection(pos, count, extent, rng) {
  const illumAngle = rng() * Math.PI * 2;
  const illumDx = Math.cos(illumAngle), illumDz = Math.sin(illumAngle);
  for (let i = 0; i < count; i++) {
    const r = extent * 0.6 * Math.pow(rng(), 0.4);
    const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta) * 0.7;
    const z = r * Math.cos(phi);
    // Bias toward illumination direction
    const dot = (x * illumDx + z * illumDz);
    if (dot < 0 && rng() < 0.5) {
      pos[i * 3] = -x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = -z;
    } else {
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    }
  }
}

// ─── Dust lane generator — dark particles in filamentary lanes ──────────────
// These use NORMAL blending so they occlude/darken the additive gas behind,
// creating realistic dark dust lanes and cavities.
function genDust(pos, size, color, opacity, count, extent, rng, morphology) {
  // Generate a few dust lane paths crossing the nebula
  const lanes = 3 + Math.floor(rng() * 3);
  const lanePaths = [];
  for (let l = 0; l < lanes; l++) {
    // Each lane is a curved path through the nebula
    const start = new THREE.Vector3(
      (rng() - 0.5) * extent * 1.5,
      (rng() - 0.5) * extent * 0.8,
      (rng() - 0.5) * extent * 1.5
    );
    const end = new THREE.Vector3(
      (rng() - 0.5) * extent * 1.5,
      (rng() - 0.5) * extent * 0.8,
      (rng() - 0.5) * extent * 1.5
    );
    const ctrl = new THREE.Vector3(
      (rng() - 0.5) * extent,
      (rng() - 0.5) * extent,
      (rng() - 0.5) * extent
    );
    lanePaths.push({ start, ctrl, end, width: extent * (0.06 + rng() * 0.08) });
  }

  for (let i = 0; i < count; i++) {
    const lane = lanePaths[Math.floor(rng() * lanePaths.length)];
    const t = rng();
    // Quadratic bezier along the lane
    const x = (1 - t) * (1 - t) * lane.start.x + 2 * (1 - t) * t * lane.ctrl.x + t * t * lane.end.x;
    const y = (1 - t) * (1 - t) * lane.start.y + 2 * (1 - t) * t * lane.ctrl.y + t * t * lane.end.y;
    const z = (1 - t) * (1 - t) * lane.start.z + 2 * (1 - t) * t * lane.ctrl.z + t * t * lane.end.z;
    // Spread perpendicular to the lane
    const spread = lane.width * Math.pow(rng(), 0.3);
    const ang1 = rng() * Math.PI * 2, ang2 = rng() * Math.PI * 2;
    pos[i * 3] = x + Math.cos(ang1) * spread;
    pos[i * 3 + 1] = y + Math.sin(ang1) * spread * 0.5;
    pos[i * 3 + 2] = z + Math.cos(ang2) * spread;

    // Size — dust particles are medium-large
    size[i] = 3 + rng() * 4;

    // Color — dark brown / reddish-brown (interstellar dust)
    const brownVar = rng();
    color[i * 3] = 0.08 + brownVar * 0.06;
    color[i * 3 + 1] = 0.04 + brownVar * 0.03;
    color[i * 3 + 2] = 0.02 + brownVar * 0.02;

    // Opacity — dense enough to create visible dark lanes
    opacity[i] = 0.55 + rng() * 0.35;
  }
}

// ─── Embedded stars — bright points at various depths ───────────────────────
function genEmbeddedStars(pos, size, color, opacity, count, extent, rng) {
  for (let i = 0; i < count; i++) {
    // Stars at various depths — some in front, some behind, some embedded
    const r = extent * (0.2 + rng() * 1.1);
    const theta = rng() * Math.PI * 2, phi = Math.acos(2 * rng() - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);

    // Size — a few bright, most small
    const sr = rng();
    size[i] = sr < 0.1 ? 5 + rng() * 4 : 1.5 + rng() * 2.5;

    // Color — white/blue/yellow stars
    const cr = rng();
    if (cr < 0.4) { color[i*3]=0.8; color[i*3+1]=0.9; color[i*3+2]=1.0; } // blue-white
    else if (cr < 0.7) { color[i*3]=1.0; color[i*3+1]=1.0; color[i*3+2]=0.95; } // white
    else if (cr < 0.9) { color[i*3]=1.0; color[i*3+1]=0.95; color[i*3+2]=0.7; } // yellow
    else { color[i*3]=1.0; color[i*3+1]=0.7; color[i*3+2]=0.4; } // orange

    opacity[i] = 0.7 + rng() * 0.3;
  }
}

// ─── Region-based color for gas particles ───────────────────────────────────
// Emission nebulae (Orion): greenish core (OIII), pink inner (Hα), blue outer (reflection).
// Other types use the object's base/glow colors with brightness variation.
function applyGasColor(colors, opacities, positions, count, extent, rng, obj, morphology) {
  const base = new THREE.Color(obj.color || '#EC4899');
  const glow = new THREE.Color(obj.glowColor || '#F9A8D4');

  for (let i = 0; i < count; i++) {
    const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
    const dist = Math.sqrt(x * x + y * y + z * z);
    const distFrac = Math.min(1, dist / extent);
    const noise = rng();

    if (morphology === 'emission') {
      // Orion-like: greenish core, pink inner, blue outer
      if (distFrac < 0.3) {
        colors[i*3]   = 0.55 + noise * 0.25;
        colors[i*3+1] = 0.85 + noise * 0.15;
        colors[i*3+2] = 0.55 + noise * 0.3;
      } else if (distFrac < 0.65) {
        colors[i*3]   = 0.85 + noise * 0.15;
        colors[i*3+1] = 0.25 + noise * 0.25;
        colors[i*3+2] = 0.45 + noise * 0.2;
      } else {
        colors[i*3]   = 0.25 + noise * 0.2;
        colors[i*3+1] = 0.45 + noise * 0.2;
        colors[i*3+2] = 0.8 + noise * 0.2;
      }
    } else if (morphology === 'reflection') {
      // Blue-dominated with subtle variation
      colors[i*3]   = (0.2 + noise * 0.2) * (1 - distFrac * 0.3);
      colors[i*3+1] = (0.4 + noise * 0.2) * (1 - distFrac * 0.3);
      colors[i*3+2] = (0.8 + noise * 0.2) * (1 - distFrac * 0.3);
    } else if (morphology === 'dark') {
      // Very dim — dark nebulae absorb light
      const edge = distFrac;
      colors[i*3]   = glow.r * edge * 0.15;
      colors[i*3+1] = glow.g * edge * 0.15;
      colors[i*3+2] = glow.b * edge * 0.15;
    } else {
      // Planetary, supernova, molecular — use base/glow blend with variation
      const mix = noise * 0.5;
      const bright = Math.max(0.1, 1.0 - distFrac) * (0.5 + noise * 0.5);
      colors[i*3]   = (base.r * (1 - mix) + glow.r * mix) * bright;
      colors[i*3+1] = (base.g * (1 - mix) + glow.g * mix) * bright;
      colors[i*3+2] = (base.b * (1 - mix) + glow.b * mix) * bright;
    }

    // Opacity — brighter in core, fading outward
    opacities[i] = Math.max(0.08, 1.0 - distFrac) * (0.5 + noise * 0.4);
  }
}

// ─── Per-particle size for gas ──────────────────────────────────────────────
function applyGasSize(sizes, positions, count, extent, baseSize, rng) {
  for (let i = 0; i < count; i++) {
    const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
    const dist = Math.sqrt(x * x + y * y + z * z);
    const distFrac = Math.min(1, dist / extent);
    // Small bright particles in core, large diffuse in outer
    sizes[i] = baseSize * (0.4 + distFrac * 2.5 + rng() * 0.5);
  }
}

// ─── Main export ────────────────────────────────────────────────────────────
export function createNebulaVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'nebula'));
  const morphology = getNebulaMorphology(obj);
  const extent = radius * 2.5;

  const gasCount = isMobile ? 2000 : 5000;
  const dustCount = isMobile ? 500 : 1200;
  const starCount = isMobile ? 60 : 150;

  const group = new THREE.Group();

  // ── GAS layer (additive) ──────────────────────────────────────────────────
  const gasPos = new Float32Array(gasCount * 3);
  const gasSize = new Float32Array(gasCount);
  const gasCol = new Float32Array(gasCount * 3);
  const gasOpacity = new Float32Array(gasCount);

  switch (morphology) {
    case 'planetary':         genPlanetary(gasPos, gasCount, extent, rng); break;
    case 'supernova_remnant': genSupernovaRemnant(gasPos, gasCount, extent, rng); break;
    case 'molecular_cloud':   genMolecularCloud(gasPos, gasCount, extent, rng); break;
    case 'dark':              genDark(gasPos, gasCount, extent, rng); break;
    case 'reflection':        genReflection(gasPos, gasCount, extent, rng); break;
    default:                  genEmission(gasPos, gasCount, extent, rng);
  }
  const baseSize = extent * 0.04;
  applyGasSize(gasSize, gasPos, gasCount, extent, baseSize, rng);
  applyGasColor(gasCol, gasOpacity, gasPos, gasCount, extent, rng, obj, morphology);

  const gasGeo = new THREE.BufferGeometry();
  gasGeo.setAttribute('position', new THREE.BufferAttribute(gasPos, 3));
  gasGeo.setAttribute('aSize', new THREE.BufferAttribute(gasSize, 1));
  gasGeo.setAttribute('aColor', new THREE.BufferAttribute(gasCol, 3));
  gasGeo.setAttribute('aOpacity', new THREE.BufferAttribute(gasOpacity, 1));
  const gasMat = createPointMaterial(THREE.AdditiveBlending, false);
  const gasPoints = new THREE.Points(gasGeo, gasMat);
  gasPoints.renderOrder = 0;
  gasPoints.userData = { isNebulaGas: true, cosmicId: obj.id };
  group.add(gasPoints);

  // ── DUST layer (normal blending — creates dark lanes) ─────────────────────
  const dustPos = new Float32Array(dustCount * 3);
  const dustSize = new Float32Array(dustCount);
  const dustCol = new Float32Array(dustCount * 3);
  const dustOpacity = new Float32Array(dustCount);
  genDust(dustPos, dustSize, dustCol, dustOpacity, dustCount, extent, rng, morphology);

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSize, 1));
  dustGeo.setAttribute('aColor', new THREE.BufferAttribute(dustCol, 3));
  dustGeo.setAttribute('aOpacity', new THREE.BufferAttribute(dustOpacity, 1));
  const dustMat = createPointMaterial(THREE.NormalBlending, false);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.renderOrder = 1; // render after gas so dust darkens gas
  dustPoints.userData = { isNebulaDust: true, cosmicId: obj.id };
  group.add(dustPoints);

  // ── EMBEDDED STARS layer (additive bright points) ──────────────────────────
  const starPos = new Float32Array(starCount * 3);
  const starSize = new Float32Array(starCount);
  const starCol = new Float32Array(starCount * 3);
  const starOpacity = new Float32Array(starCount);
  genEmbeddedStars(starPos, starSize, starCol, starOpacity, starCount, extent, rng);

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starCol, 3));
  starGeo.setAttribute('aOpacity', new THREE.BufferAttribute(starOpacity, 1));
  const starMat = createPointMaterial(THREE.AdditiveBlending, false);
  const starPoints = new THREE.Points(starGeo, starMat);
  starPoints.renderOrder = 2;
  starPoints.userData = { isNebulaStars: true, cosmicId: obj.id };
  group.add(starPoints);

  // Central star for planetary nebulae
  if (morphology === 'planetary') {
    const csGeo = new THREE.SphereGeometry(Math.max(radius * 0.04, 0.3), 16, 16);
    const csMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
    const cs = new THREE.Mesh(csGeo, csMat);
    cs.userData = { isNebulaCentralStar: true, cosmicId: obj.id };
    group.add(cs);
  }
  // Central pulsar for supernova remnants
  if (morphology === 'supernova_remnant') {
    const psGeo = new THREE.SphereGeometry(Math.max(radius * 0.025, 0.2), 12, 12);
    const psMat = new THREE.MeshBasicMaterial({ color: 0x00FFFF });
    const ps = new THREE.Mesh(psGeo, psMat);
    ps.userData = { isNebulaCentralStar: true, cosmicId: obj.id };
    group.add(ps);
  }

  group.userData = { isNebula: true, morphology, extent, cosmicId: obj.id };
  return group;
}