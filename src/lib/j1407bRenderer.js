// ─── J1407b "Super-Saturn" Ring System Renderer ─────────────────────────────
// Scientifically inspired reconstruction of the INFERRED J1407b ring system.
//
// Structure:
//   - Single spherical gas-giant body (cream/amber/gold bands)
//   - Concentric ring system: RingGeometry mesh + radial canvas texture
//   - 30+ bands with real gaps (Cassini/Encke-like divisions)
//   - Planet shadow cast across the rings (the strongest depth cue)
//   - GPU-orbital particle system (Keplerian — inner particles faster)
//   - Correct depth: planet occludes back rings; front rings pass depth test
//   - Ring tilt ~27° (Saturn-like, NOT 75°)
//
// IMPORTANT: The ring architecture is INFERRED from transit photometry,
// not directly imaged. This is a scientifically inspired visual model.

import * as THREE from 'three';
import { hashSeed, mulberry32, getPointTexture, pointFragmentShader } from './pointShader';

// ─── Configurable ring scale (in planet radii) ──────────────────────────────
// Illustrative parameter — NOT a measured value. The inferred J1407b ring
// system is estimated at ~0.6 AU (~90 million km), roughly 200× Saturn's.
// We use 60 planet radii for a visually dramatic but framed composition.
// 12 planet radii (~5× Saturn's ring system). The earlier 60-radius version
// was larger than the companion's whole orbit in the scene, so the rings
// swallowed the host star and reached into neighbouring systems.
export const RING_OUTER_RADIUS_PR = 12;
const RING_INNER_RADIUS_PR = 1.25;

// ─── Ring band definitions (in planet radii) ───────────────────────────────
// tint: 'bright' (ice-rich, high albedo), 'mid', 'dark' (dusty, low albedo)
// density: 0–1, controls opacity. Near-zero density = a visible gap.
import { RING_BANDS } from '../data/j1407bBands';

const TINTS = {
  bright: [236, 227, 206],
  mid: [204, 190, 166],
  dark: [148, 134, 114],
};

// Smooth 1-D value noise. Per-pixel randomness averages away under
// minification (the rings turned into a flat pale sheet at a distance);
// smooth noise keeps visible structure at every zoom level.
function smoothNoise(x, seed) {
  const i = Math.floor(x);
  const f = x - i;
  const hash = (n) => {
    const s = Math.sin((n + seed) * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  const a = hash(i);
  const b = hash(i + 1);
  const t = f * f * (3 - 2 * f);
  return a + (b - a) * t;
}

// ─── Ring particle vertex shader — GPU Keplerian orbital motion ────────────
// Particles orbit in the XZ plane (ring plane). Position computed from
// aRadius, aAngle, aSpeed, and uTime — no CPU position updates needed.
const ringParticleVS = `
#include <common>
#include <logdepthbuf_pars_vertex>
attribute float aRadius;
attribute float aAngle;
attribute float aSpeed;
attribute float aSize;
attribute vec3 aColor;
attribute float aOpacity;
uniform float uTime;
varying vec3 vColor;
varying float vOpacity;

void main() {
  vColor = aColor;
  vOpacity = aOpacity;
  float angle = aAngle + uTime * aSpeed;
  vec3 pos = vec3(aRadius * cos(angle), 0.0, aRadius * sin(angle));
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = min(aSize * (400.0 / -mvPosition.z), 120.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
}
`;

// ─── Planet texture — soft cream/amber/gold gas giant ───────────────────────
function createJ1407bPlanetTexture(rng) {
  const w = 1024, h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Base gradient — warm tones from pole to equator
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0.0,  '#B0805A');  // north pole — muted brown
  baseGrad.addColorStop(0.12, '#C4986A');
  baseGrad.addColorStop(0.25, '#D4A574');
  baseGrad.addColorStop(0.35, '#E8C498');  // cream band
  baseGrad.addColorStop(0.45, '#D4A574');
  baseGrad.addColorStop(0.50, '#C4985A');  // amber equatorial
  baseGrad.addColorStop(0.55, '#D4A574');
  baseGrad.addColorStop(0.65, '#E8C498');  // cream band
  baseGrad.addColorStop(0.75, '#D4A574');
  baseGrad.addColorStop(0.88, '#C4986A');
  baseGrad.addColorStop(1.0,  '#B0805A');  // south pole
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft cloud belts with subtle turbulence
  for (let i = 0; i < 35; i++) {
    const y = rng() * h;
    const beltH = 8 + rng() * 22;
    const alpha = 0.04 + rng() * 0.08;
    const isLight = rng() < 0.5;
    ctx.fillStyle = isLight ? '#E8C498' : '#B08050';
    ctx.globalAlpha = alpha;

    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 8) {
      const wave = Math.sin(x * 0.015 + i * 1.7) * 4 + Math.sin(x * 0.04 + i) * 2;
      ctx.lineTo(x, y + wave);
    }
    for (let x = w; x >= 0; x -= 8) {
      const wave = Math.sin(x * 0.015 + i * 1.7) * 4 + Math.sin(x * 0.04 + i) * 2;
      ctx.lineTo(x, y + beltH + wave);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Fine noise for surface texture
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (rng() - 0.5) * 12;
    data[i]     = Math.max(0, Math.min(255, data[i]     + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas;
}

// ─── Ring texture — radial band profile mapped to a 1D texture ──────────────
// Canvas is W×4 pixels. X-axis = radius (inner→outer). Each column encodes
// the ring density, colour, and opacity at that radial distance.
function createRingTexture() {
  const w = 4096, h = 4;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;

  for (let x = 0; x < w; x++) {
    const rFrac = x / (w - 1);
    const r = RING_INNER_RADIUS_PR + rFrac * (RING_OUTER_RADIUS_PR - RING_INNER_RADIUS_PR);

    const band = RING_BANDS.find(b => r >= b.inner && r < b.outer);

    let R = 0, G = 0, B = 0, A = 0;
    if (band && band.density > 0) {
      let density = band.density;

      // Large-scale structure (bands a few planet radii wide)
      density *= 0.80 + 0.40 * smoothNoise(r * 1.7, 11);
      // Fine ringlets — the granularity that reads when you fly in close
      density *= 0.84 + 0.30 * smoothNoise(r * 7.0, 37);

      // Edge softening — fade at band boundaries so gaps read cleanly
      const edgeDist = Math.min(r - band.inner, band.outer - r);
      const edgeWidth = Math.min((band.outer - band.inner) * 0.12, 0.25);
      if (edgeDist < edgeWidth) density *= edgeDist / edgeWidth;

      density = Math.max(0, Math.min(1, density));

      const tint = TINTS[band.tint] || TINTS.mid;
      // Brightness varies with density (denser = brighter, more reflective)
      // and dims slightly outward as the ring thins out.
      const brightness = (0.72 + 0.34 * density) * (1 - 0.22 * rFrac);
      R = Math.min(255, tint[0] * brightness);
      G = Math.min(255, tint[1] * brightness);
      B = Math.min(255, tint[2] * brightness);
      A = Math.min(217, density * 235); // max ~0.85 alpha — rings stay translucent
    }

    for (let y = 0; y < h; y++) {
      const idx = (y * w + x) * 4;
      data[idx]     = R;
      data[idx + 1] = G;
      data[idx + 2] = B;
      data[idx + 3] = A;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// ─── Planet-shadow strip — soft-edged band cast across the rings ────────────
function createShadowTexture() {
  const w = 256, h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Across the strip: solid core, soft penumbra at both edges
  const vg = ctx.createLinearGradient(0, 0, 0, h);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(0.26, 'rgba(0,0,0,1)');
  vg.addColorStop(0.74, 'rgba(0,0,0,1)');
  vg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  // Along the strip: fade out at the outer end (penumbra widens with distance)
  const hg = ctx.createLinearGradient(0, 0, w, 0);
  hg.addColorStop(0, 'rgba(255,255,255,0.35)');
  hg.addColorStop(0.04, 'rgba(255,255,255,1)');
  hg.addColorStop(0.5, 'rgba(255,255,255,0.92)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, w, h);

  return canvas;
}

// ─── Fix RingGeometry UVs — U = radial fraction, V = 0.5 ───────────────────
function fixRingUVs(geo, innerR, outerR) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.sqrt(x * x + y * y);
    const u = (r - innerR) / (outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
}

// ─── Ring particle system — GPU-orbital particles in the ring plane ─────────
function createRingParticles(count, innerR, outerR, planetRadius, rng) {
  const positions = new Float32Array(count * 3); // initial pos (for bounding sphere)
  const radii = new Float32Array(count);
  const angles = new Float32Array(count);
  const speeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const opacities = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Distribute particles with bias toward denser bands
    const rFrac = rng();
    const r = innerR + rFrac * (outerR - innerR);
    const rInPR = r / planetRadius;

    const band = RING_BANDS.find(b => rInPR >= b.inner && rInPR < b.outer);

    if (!band || band.density < 0.08) {
      // Gap — very sparse particles
      opacities[i] = 0.02;
      colors[i * 3] = 0.7; colors[i * 3 + 1] = 0.65; colors[i * 3 + 2] = 0.55;
    } else {
      opacities[i] = band.density * (0.3 + rng() * 0.7);
      const tint = TINTS[band.tint] || TINTS.mid;
      colors[i * 3]     = tint[0] / 255;
      colors[i * 3 + 1] = tint[1] / 255;
      colors[i * 3 + 2] = tint[2] / 255;
    }

    radii[i] = r;
    angles[i] = rng() * Math.PI * 2;
    // Kepler's third law around one central mass: angular speed ω ∝ r^(-3/2)
    // (period ∝ r^(3/2)), so 4× the radius → 8× the period.
    speeds[i] = 0.12 / Math.pow(rInPR, 1.5);
    // Size is relative to the object's world size, otherwise the particles
    // are sub-pixel when the whole ring system is framed and never appear.
    sizes[i] = (0.8 + rng() * 2.0) * planetRadius * 0.12;

    // Initial position (for bounding sphere — shader overrides at runtime)
    positions[i * 3]     = r * Math.cos(angles[i]);
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = r * Math.sin(angles[i]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
  geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));

  // Set bounding sphere to avoid frustum culling when camera is far
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), outerR * 1.1);

  const material = new THREE.ShaderMaterial({
    vertexShader: ringParticleVS,
    fragmentShader: pointFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uTex: { value: getPointTexture() },
      uFade: { value: 1 },
    },
    transparent: true,
    blending: THREE.NormalBlending,
    depthWrite: false,
    depthTest: true,
  });

  const points = new THREE.Points(geo, material);
  points.renderOrder = 3;
  return { points, material };
}

// ─── Main export ───────────────────────────────────────────────────────────
export function createJ1407bVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'j1407b'));
  const group = new THREE.Group();

  const ringInner = radius * RING_INNER_RADIUS_PR;
  const ringOuter = radius * RING_OUTER_RADIUS_PR;

  // ── Planet body — gas giant with warm cream/amber tones ──────────────────
  const planetTex = new THREE.CanvasTexture(createJ1407bPlanetTexture(rng));
  planetTex.needsUpdate = true;
  const planetGeo = new THREE.SphereGeometry(radius, 48, 48);
  const planetMat = new THREE.MeshStandardMaterial({
    map: planetTex,
    roughness: 0.9,
    metalness: 0.0,
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  planet.userData = { spinSpeed: 0.03 };
  group.add(planet);

  // ── Ring system — concentric RingGeometry + radial texture ────────────────
  const ringGroup = new THREE.Group();
  // ~27° tilt (Saturn-like) — NOT 75° which made rings appear vertical
  ringGroup.rotation.x = -Math.PI * 0.15;

  // Main ring mesh — single annulus with high-res radial texture
  const ringTex = createRingTexture();
  const ringGeo = new THREE.RingGeometry(ringInner, ringOuter, 360, 4);
  fixRingUVs(ringGeo, ringInner, ringOuter);

  const ringMat = new THREE.MeshBasicMaterial({
    map: ringTex,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    depthTest: true,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  // RingGeometry is in XY plane — rotate to XZ (horizontal) within ring group
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.frustumCulled = false; // prevent incorrect culling of large ring
  ringMesh.renderOrder = 1;
  ringGroup.add(ringMesh);

  // ── Planet's shadow on the rings ──────────────────────────────────────────
  // A soft dark strip lying in the ring plane, pointing away from the star.
  // Its orientation is updated every frame in universeScene (the planet
  // orbits, so the shadow direction changes).
  const shadowLen = ringOuter - radius;
  const shadowGeo = new THREE.PlaneGeometry(shadowLen, radius * 2.6);
  shadowGeo.rotateX(-Math.PI / 2);
  shadowGeo.translate(radius + shadowLen / 2, 0, 0);
  const shadowTex = new THREE.CanvasTexture(createShadowTexture());
  shadowTex.needsUpdate = true;
  const shadowMesh = new THREE.Mesh(
    shadowGeo,
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
    })
  );
  shadowMesh.renderOrder = 2;
  shadowMesh.frustumCulled = false;
  ringGroup.add(shadowMesh);

  // ── GPU-orbital particle system — Keplerian motion in ring plane ──────────
  const particleCount = isMobile ? 3000 : 8000;
  const ringParticles = createRingParticles(particleCount, ringInner, ringOuter, radius, rng);
  ringGroup.add(ringParticles.points);

  group.add(ringGroup);

  // ── Subtle atmospheric limb glow ───────────────────────────────────────────
  const glowGeo = new THREE.SphereGeometry(radius * 1.05, 32, 32);
  const glowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(obj.glowColor || '#FDE68A'),
    transparent: true,
    opacity: 0.06,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(glowGeo, glowMat));

  group.userData = {
    isJ1407b: true,
    ringExtent: ringOuter,
    ringGroup,
    shadowMesh,
    planet,
    ringParticleMat: ringParticles.material,
    cosmicId: obj.id,
  };
  return group;
}
