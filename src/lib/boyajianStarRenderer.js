// ─── Boyajian's Star (KIC 8462852) Renderer ─────────────────────────────────
// Creates an F-type variable star with circumstellar dust clouds that
// periodically occult the star, causing the observed brightness dips.
//
// Structure:
//   - F-type star sphere with realistic granulation texture
//   - 4–5 semi-transparent dust cloud sprites at different orbits
//   - Clouds slowly orbit the star at different speeds and inclinations
//   - When a cloud passes between the star and camera, brightness drops
//   - Brightness is tracked in userData for the InfoPanel simulation
//
// IMPORTANT: The dust clouds are a SCIENTIFIC INTERPRETATION / VISUALIZATION
// of the dimming hypothesis. They are not directly imaged structures.
// The dimming mechanism is under active scientific investigation.

import * as THREE from 'three';
import { canvasToTexture, makeCanvas } from './canvasTextures';
import { hashSeed, mulberry32 } from './pointShader';

// ─── F-type star surface texture ────────────────────────────────────────────
function createFStarTexture(obj) {
  const c = makeCanvas(256);
  const ctx = c.getContext('2d');
  const rng = mulberry32(hashSeed(obj.id || 'boyajian'));

  // F-type star: hot yellow-white with subtle green tint
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#fffdf0');
  g.addColorStop(0.3, '#fff5c0');
  g.addColorStop(0.7, '#ffe890');
  g.addColorStop(1, '#e0c060');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Granulation — small bright cells (convection)
  for (let i = 0; i < 2000; i++) {
    const x = rng() * 256, y = rng() * 256, r = 1 + rng() * 3;
    ctx.fillStyle = `rgba(255,255,255,${0.04 + rng() * 0.12})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Darker intergranular lanes
  for (let i = 0; i < 800; i++) {
    const x = rng() * 256, y = rng() * 256, r = 0.5 + rng() * 1.5;
    ctx.fillStyle = `rgba(200,180,100,${0.06 + rng() * 0.1})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle starspots (cooler regions)
  for (let i = 0; i < 5; i++) {
    const x = rng() * 256, y = rng() * 256, r = 4 + rng() * 8;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, r);
    sg.addColorStop(0, 'rgba(200,170,80,0.4)');
    sg.addColorStop(1, 'rgba(200,170,80,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

// ─── Dust cloud texture ─────────────────────────────────────────────────────
function createDustCloudTexture(seed) {
  const c = makeCanvas(128);
  const ctx = c.getContext('2d');
  const rng = mulberry32(seed);

  // Irregular semi-transparent cloud
  for (let i = 0; i < 30; i++) {
    const x = 64 + (rng() - 0.5) * 80;
    const y = 64 + (rng() - 0.5) * 80;
    const r = 15 + rng() * 35;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const opacity = 0.15 + rng() * 0.25;
    g.addColorStop(0, `rgba(60,50,40,${opacity})`);
    g.addColorStop(0.5, `rgba(50,40,30,${opacity * 0.6})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return c;
}

// ─── Main export ───────────────────────────────────────────────────────────
export function createBoyajianStarVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'boyajian'));
  const group = new THREE.Group();

  // ── Star sphere ──────────────────────────────────────────────────────────
  const starGeo = new THREE.SphereGeometry(radius, 48, 48);
  const starTex = canvasToTexture(createFStarTexture(obj));
  const starMat = new THREE.MeshBasicMaterial({ map: starTex });
  const star = new THREE.Mesh(starGeo, starMat);
  star.userData = { isBoyajianStar: true, spinSpeed: 0.08 };
  group.add(star);

  // ── Subtle corona glow ───────────────────────────────────────────────────
  const coronaGeo = new THREE.SphereGeometry(radius * 1.15, 32, 32);
  const coronaMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FFF5C0'),
    transparent: true,
    opacity: 0.06,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  group.add(new THREE.Mesh(coronaGeo, coronaMat));

  // ── Dust clouds — orbiting the star at different distances ───────────────
  const cloudCount = isMobile ? 3 : 5;
  const dustClouds = [];
  for (let i = 0; i < cloudCount; i++) {
    const orbitRadius = radius * (2.0 + i * 0.8 + rng() * 0.5);
    const cloudSize = radius * (1.5 + rng() * 2.0);
    const inclination = (rng() - 0.5) * 0.6;
    const phase = rng() * Math.PI * 2;
    const speed = 0.02 + rng() * 0.04;

    const tex = canvasToTexture(createDustCloudTexture(hashSeed(obj.id + '_cloud' + i)));
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.5,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const cloud = new THREE.Sprite(mat);
    cloud.scale.set(cloudSize, cloudSize, 1);
    cloud.userData = {
      isDustCloud: true,
      orbitRadius,
      inclination,
      phase,
      speed,
      cloudSize,
    };
    group.add(cloud);
    dustClouds.push(cloud);
  }

  group.userData = {
    isBoyajianStar: true,
    star,
    dustClouds,
    brightness: 1.0, // current brightness (1.0 = full, <1.0 = dimmed)
    cosmicId: obj.id,
  };
  return group;
}