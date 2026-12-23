// ─── 3D Galaxy Cluster Renderer ─────────────────────────────────────────────
// A galaxy cluster is a collection of INDIVIDUAL GALAXIES distributed through
// enormous 3D space — NOT a cloud of identical particles. Each galaxy is a
// billboard sprite with a distinct spiral / elliptical / irregular texture,
// different size, brightness, color, and orientation. Galaxies are denser
// toward the center (cluster core) with subgroups and a sparse outer halo.
//
// Performance: 40 galaxies on mobile, 100 on desktop. Shared textures.
// One draw call per galaxy (sprites are cheap). Plus a faint IGM haze sprite.

import * as THREE from 'three';

// ─── Shared galaxy textures (256×256 for better detail) ─────────────────────
let _spiralTex = null, _ellipticalTex = null, _irregularTex = null, _edgeOnTex = null;

function createSpiralTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Central bulge — bright warm
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 50);
  g.addColorStop(0, 'rgba(255,245,210,1)');
  g.addColorStop(0.3, 'rgba(255,220,160,0.7)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Disk halo
  const dg = ctx.createRadialGradient(128, 128, 20, 128, 128, 120);
  dg.addColorStop(0, 'rgba(200,200,255,0.15)');
  dg.addColorStop(0.5, 'rgba(150,160,255,0.08)');
  dg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = dg;
  ctx.fillRect(0, 0, 256, 256);
  // Spiral arms — 2 logarithmic arms with star-forming knots
  for (let arm = 0; arm < 2; arm++) {
    ctx.beginPath();
    for (let t = 0; t < Math.PI * 3.5; t += 0.04) {
      const r = t * 16;
      const a = t + arm * Math.PI;
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r * 0.45; // inclined disk
      if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(180,200,255,0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220,220,255,0.15)';
    ctx.lineWidth = 8;
    ctx.stroke();
  }
  // Star-forming knots along arms
  for (let i = 0; i < 30; i++) {
    const t = Math.random() * Math.PI * 3;
    const arm = Math.floor(Math.random() * 2) * Math.PI;
    const r = t * 16;
    const a = t + arm;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r * 0.45;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, 5);
    sg.addColorStop(0, 'rgba(255,240,220,0.6)');
    sg.addColorStop(1, 'rgba(255,240,220,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - 5, y - 5, 10, 10);
  }
  return new THREE.CanvasTexture(c);
}

function createEllipticalTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Bright core, smooth falloff — elliptical galaxies are featureless
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 110);
  g.addColorStop(0, 'rgba(255,240,200,1)');
  g.addColorStop(0.1, 'rgba(255,230,180,0.85)');
  g.addColorStop(0.3, 'rgba(255,210,140,0.4)');
  g.addColorStop(0.6, 'rgba(220,190,130,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function createIrregularTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Asymmetric blob — off-center
  const g = ctx.createRadialGradient(110, 100, 0, 120, 110, 100);
  g.addColorStop(0, 'rgba(255,240,200,0.9)');
  g.addColorStop(0.3, 'rgba(200,200,255,0.35)');
  g.addColorStop(0.7, 'rgba(150,150,200,0.1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Bright star-forming spots
  for (let i = 0; i < 8; i++) {
    const x = 60 + Math.random() * 136;
    const y = 60 + Math.random() * 136;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, 10);
    sg.addColorStop(0, 'rgba(255,255,255,0.5)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - 10, y - 10, 20, 20);
  }
  return new THREE.CanvasTexture(c);
}

function createEdgeOnTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Thin edge-on disk with central bulge + dust lane
  const g = ctx.createLinearGradient(0, 128, 256, 128);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.2, 'rgba(200,200,255,0.1)');
  g.addColorStop(0.5, 'rgba(255,240,200,0.5)');
  g.addColorStop(0.8, 'rgba(200,200,255,0.1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 100, 256, 56);
  // Central bulge
  const bg = ctx.createRadialGradient(128, 128, 0, 128, 128, 40);
  bg.addColorStop(0, 'rgba(255,240,200,0.8)');
  bg.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 88, 256, 80);
  return new THREE.CanvasTexture(c);
}

function getTex(name) {
  if (name === 'spiral' && !_spiralTex) _spiralTex = createSpiralTexture();
  if (name === 'elliptical' && !_ellipticalTex) _ellipticalTex = createEllipticalTexture();
  if (name === 'irregular' && !_irregularTex) _irregularTex = createIrregularTexture();
  if (name === 'edgeOn' && !_edgeOnTex) _edgeOnTex = createEdgeOnTexture();
  if (name === 'spiral') return _spiralTex;
  if (name === 'elliptical') return _ellipticalTex;
  if (name === 'irregular') return _irregularTex;
  return _edgeOnTex;
}

// ─── Seeded PRNG ────────────────────────────────────────────────────────────
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Main export ────────────────────────────────────────────────────────────
export function createGalaxyClusterVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'galaxycluster'));
  const extent = radius * 1.6;
  const galaxyCount = isMobile ? 40 : 100;

  const group = new THREE.Group();

  for (let i = 0; i < galaxyCount; i++) {
    // Radial distribution — bias toward center with subgroups
    let r;
    const roll = rng();
    if (roll < 0.55) {
      r = extent * Math.pow(rng(), 0.35); // core
    } else if (roll < 0.80) {
      const subR = extent * (0.3 + rng() * 0.4);
      r = subR + (rng() - 0.5) * extent * 0.15; // subgroups
    } else {
      r = extent * (0.5 + rng() * 0.5); // outer halo
    }
    r = Math.max(0.5, r);

    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);

    // Galaxy size — luminosity function: few giant, many dwarf
    const sizeRoll = rng();
    let size;
    if (sizeRoll < 0.04) size = radius * (0.14 + rng() * 0.08); // giant
    else if (sizeRoll < 0.18) size = radius * (0.07 + rng() * 0.04); // large
    else size = radius * (0.025 + rng() * 0.03); // normal/small

    // Galaxy type — spiral, elliptical, irregular, or edge-on
    const typeRoll = rng();
    let texName;
    if (typeRoll < 0.30) texName = 'spiral';
    else if (typeRoll < 0.55) texName = 'elliptical';
    else if (typeRoll < 0.80) texName = 'irregular';
    else texName = 'edgeOn';

    // Color variation — different stellar populations
    const colorRoll = rng();
    let color;
    if (colorRoll < 0.25) color = new THREE.Color(0xFDE68A); // yellow — old
    else if (colorRoll < 0.45) color = new THREE.Color(0xC4B5FD); // purple
    else if (colorRoll < 0.60) color = new THREE.Color(0xFCA5A5); // red
    else if (colorRoll < 0.80) color = new THREE.Color(0x93C5FD); // blue — young
    else color = new THREE.Color(0xFCD34D); // amber

    // Brightness — central galaxies brighter
    const distFromCenter = Math.sqrt(x * x + y * y + z * z);
    const brightnessFactor = Math.max(0.3, 1 - distFromCenter / extent);
    const opacity = (0.35 + rng() * 0.5) * brightnessFactor;

    const mat = new THREE.SpriteMaterial({
      map: getTex(texName), color, transparent: true, opacity,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x, y, z);
    sprite.scale.set(size, size, 1);
    sprite.userData = { isClusterGalaxy: true, cosmicId: obj.id };
    group.add(sprite);
  }

  // Intergalactic medium haze — very large, very faint
  const hazeMat = new THREE.SpriteMaterial({
    map: getTex('elliptical'),
    color: new THREE.Color(obj.glowColor || '#FCA5A5'),
    transparent: true, opacity: 0.05,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const haze = new THREE.Sprite(hazeMat);
  haze.scale.set(extent * 2.5, extent * 2.5, 1);
  haze.userData = { isClusterHaze: true, cosmicId: obj.id };
  group.add(haze);

  group.userData = { isGalaxyCluster: true, extent, cosmicId: obj.id };
  return group;
}