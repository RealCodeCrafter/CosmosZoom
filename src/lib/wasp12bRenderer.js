// ─── WASP-12b Disintegrating Hot Jupiter Renderer ───────────────────────────
// Creates an ultra-hot Jupiter with atmospheric escape visualization.
//
// Structure:
//   - Dark, heated planet sphere (day side glowing, night side dark)
//   - Atmospheric escape: particle tail flowing away from the host star
//   - Tail is curved (Roche lobe overflow + orbital motion)
//   - Particles fade with distance — gas, not fire or magic
//   - Stellar irradiation glow on the star-facing side
//
// The tail direction is updated in the animate loop to always point away
// from the host star as the planet orbits.
//
// IMPORTANT: The gas tail represents escaping atmosphere (hydrogen/helium),
// NOT fire, smoke, lava, or magic energy.

import * as THREE from 'three';
import { createPointMaterial, hashSeed, mulberry32 } from './pointShader';
import { canvasToTexture, makeCanvas } from './canvasTextures';

// ─── Hot Jupiter surface texture ────────────────────────────────────────────
function createHotJupiterTexture(obj) {
  const c = makeCanvas(256);
  const ctx = c.getContext('2d');
  const rng = mulberry32(hashSeed(obj.id || 'wasp12b'));

  // Dark base — deep red-brown (heated carbon-rich atmosphere)
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#1a0805');
  bg.addColorStop(0.5, '#2d100a');
  bg.addColorStop(1, '#1a0805');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Atmospheric bands — dark red/orange stripes
  const bandCount = 10 + Math.floor(rng() * 6);
  for (let i = 0; i < bandCount; i++) {
    const y = (i / bandCount) * 256;
    const h = (256 / bandCount) * (0.5 + rng() * 0.8);
    const heat = rng();
    ctx.fillStyle = `rgba(${100 + heat * 80},${30 + heat * 40},${10 + heat * 20},${0.4 + rng() * 0.3})`;
    ctx.fillRect(0, y, 256, h);
  }

  // Glowing hot spots — day-side heating (right hemisphere)
  for (let i = 0; i < 15; i++) {
    const x = 128 + (rng() - 0.5) * 180;
    const y = rng() * 256;
    const r = 8 + rng() * 20;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,${100 + rng() * 80},20,0.6)`);
    g.addColorStop(0.5, 'rgba(200,60,10,0.3)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cracks / fissures from thermal stress
  ctx.strokeStyle = 'rgba(255,80,20,0.25)';
  for (let i = 0; i < 12; i++) {
    ctx.lineWidth = 0.5 + rng() * 1.5;
    let x = rng() * 256, y = rng() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (rng() - 0.5) * 40;
      y += (rng() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return c;
}

// ─── Atmospheric escape tail ────────────────────────────────────────────────
// Particles flow from the planet's star-facing side, curving away in a tail.
// The tail is generated in local space pointing in +X (away from star at
// the initial position). The animate loop rotates the tail group to always
// point radially outward from the host star.
function genEscapeTail(radius, count, rng) {
  const pos = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const col = new Float32Array(count * 3);
  const opacity = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const t = rng();
    // Distance along the tail — exponential distribution (denser near planet)
    const dist = radius * (0.8 + t * t * 5);

    // Curved tail — starts at planet, curves in orbital direction
    const curve = t * t * radius * 1.5;
    const spread = radius * 0.3 * t;

    pos[i * 3] = dist + (rng() - 0.5) * spread; // along tail (away from star)
    pos[i * 3 + 1] = (rng() - 0.5) * spread * 0.6 + curve * 0.15; // vertical
    pos[i * 3 + 2] = (rng() - 0.5) * spread + curve * 0.5; // orbital curve

    // Size — small gas particles, larger near planet
    size[i] = (2 + rng() * 3) * (1 - t * 0.5);

    // Color — hot gas near planet (orange-red), cooler further away (dark red)
    const heat = 1 - t;
    col[i * 3] = 0.9 + heat * 0.1;
    col[i * 3 + 1] = 0.3 + heat * 0.3;
    col[i * 3 + 2] = 0.1 + heat * 0.1;

    // Opacity — fades with distance
    opacity[i] = (1 - t) * (0.4 + rng() * 0.4);
  }
  return { pos, size, col, opacity };
}

// ─── Main export ───────────────────────────────────────────────────────────
export function createWasp12bVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'wasp12b'));
  const group = new THREE.Group();

  // ── Planet body ──────────────────────────────────────────────────────────
  const planetGeo = new THREE.SphereGeometry(radius, 48, 48);
  const planetTex = canvasToTexture(createHotJupiterTexture(obj));
  const planetMat = new THREE.MeshStandardMaterial({
    map: planetTex,
    roughness: 0.7,
    metalness: 0.0,
    emissive: new THREE.Color('#FF3300'),
    emissiveIntensity: 0.15,
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  planet.userData = { isWasp12bPlanet: true, spinSpeed: 0.3 };
  group.add(planet);

  // ── Heated day-side glow ─────────────────────────────────────────────────
  // A subtle emissive hemisphere on the star-facing side (+X in local space)
  const dayGlowGeo = new THREE.SphereGeometry(radius * 1.06, 32, 32);
  const dayGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FF4500'),
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dayGlow = new THREE.Mesh(dayGlowGeo, dayGlowMat);
  dayGlow.userData = { isDayGlow: true };
  group.add(dayGlow);

  // ── Atmospheric escape tail ──────────────────────────────────────────────
  const tailCount = isMobile ? 800 : 2000;
  const { pos, size, col, opacity } = genEscapeTail(radius, tailCount, rng);

  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  tailGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  tailGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  tailGeo.setAttribute('aOpacity', new THREE.BufferAttribute(opacity, 1));

  const tailMat = createPointMaterial(THREE.AdditiveBlending, false);
  const tail = new THREE.Points(tailGeo, tailMat);
  tail.userData = { isEscapeTail: true };
  group.add(tail);

  // ── Near-planet gas stream (denser, brighter) ────────────────────────────
  const streamCount = isMobile ? 300 : 800;
  const streamPos = new Float32Array(streamCount * 3);
  const streamSize = new Float32Array(streamCount);
  const streamCol = new Float32Array(streamCount * 3);
  const streamOpacity = new Float32Array(streamCount);
  for (let i = 0; i < streamCount; i++) {
    const t = rng();
    const dist = radius * (0.5 + t * 1.5);
    const spread = radius * 0.2 * (1 - t * 0.5);
    streamPos[i * 3] = dist + (rng() - 0.5) * spread;
    streamPos[i * 3 + 1] = (rng() - 0.5) * spread * 0.5;
    streamPos[i * 3 + 2] = (rng() - 0.5) * spread + t * radius * 0.3;
    streamSize[i] = 3 + rng() * 4;
    streamCol[i * 3] = 1.0;
    streamCol[i * 3 + 1] = 0.4 + (1 - t) * 0.3;
    streamCol[i * 3 + 2] = 0.15;
    streamOpacity[i] = (1 - t * 0.7) * (0.5 + rng() * 0.4);
  }
  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute('position', new THREE.BufferAttribute(streamPos, 3));
  streamGeo.setAttribute('aSize', new THREE.BufferAttribute(streamSize, 1));
  streamGeo.setAttribute('aColor', new THREE.BufferAttribute(streamCol, 3));
  streamGeo.setAttribute('aOpacity', new THREE.BufferAttribute(streamOpacity, 1));
  const streamMat = createPointMaterial(THREE.AdditiveBlending, false);
  const stream = new THREE.Points(streamGeo, streamMat);
  stream.userData = { isEscapeStream: true };
  group.add(stream);

  group.userData = {
    isWasp12b: true,
    tailExtent: radius * 5,
    planet,
    tail,
    stream,
    dayGlow,
    cosmicId: obj.id,
  };
  return group;
}