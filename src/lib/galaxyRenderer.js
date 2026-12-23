// ─── Particle galaxy + cosmic-web renderer ──────────────────────────────────
// Replaces the old flat "radial gradient card" galaxies with 3D particle
// structures whose shape follows the galaxy's morphology:
//
//   spiral      — bulge + exponential disk + logarithmic arms, dust lanes,
//                 pink H II regions; optional central bar
//   elliptical  — smooth triaxial ellipsoid of old, yellow-orange stars with
//                 a halo of globular clusters; no arms, no dust
//   irregular   — clumpy, blue star-forming knots, no symmetry
//   edge-on     — Sombrero-type: huge bright bulge + thin disk + dark dust ring
//
//   cosmic web  — superclusters / large-scale structure / observable universe:
//                 galaxy nodes joined by filaments around empty voids
//
// These are scientifically informed visualisations (structure, colours and
// proportions follow observations), not photographs of the specific object.
// All geometry is built once; one draw call per layer.

import * as THREE from 'three';
import { createPointMaterial, hashSeed, mulberry32 } from './pointShader';

// Viewing inclination (degrees from face-on) for well-known galaxies.
// Values from published photometry; others get a seeded inclination.
const KNOWN_INCLINATION = {
  andromeda: 77,
  'triangulum-galaxy': 55,
  'whirlpool-galaxy': 22,
  'sombrero-galaxy': 84,
  'pinwheel-galaxy': 18,
  'large-magellanic-cloud': 35,
  'small-magellanic-cloud': 60,
};

const BARRED_IDS = new Set(['large-magellanic-cloud', 'ngc-1300', 'milky-way']);

function gaussian(rng) {
  // Box–Muller
  const u = Math.max(1e-9, rng());
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Small helper that accumulates particles for one layer.
class Layer {
  constructor() { this.pos = []; this.col = []; this.size = []; this.opa = []; }
  add(x, y, z, c, s, o) {
    this.pos.push(x, y, z);
    this.col.push(c[0], c[1], c[2]);
    this.size.push(s);
    this.opa.push(o);
  }
  get count() { return this.size.length; }
  build(blending = THREE.AdditiveBlending) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(this.size, 1));
    geo.setAttribute('aOpacity', new THREE.Float32BufferAttribute(this.opa, 1));
    geo.computeBoundingSphere();
    const pts = new THREE.Points(geo, createPointMaterial(blending, false));
    pts.frustumCulled = true;
    return pts;
  }
}

// Mix two RGB triplets
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const OLD_STARS = [1.0, 0.82, 0.58];   // bulge / elliptical — K giants
const DISK_STARS = [1.0, 0.94, 0.84];  // mixed disk population
const YOUNG_STARS = [0.68, 0.80, 1.0]; // O/B associations in arms
const HII = [1.0, 0.42, 0.62];         // H-alpha emission regions
const DUST = [0.10, 0.06, 0.035];      // absorbing dust (normal blending)

function morphologyOf(obj) {
  const tt = obj.textureType || '';
  const text = `${obj.type || ''} ${obj.name || ''} ${obj.galaxyType || ''}`.toLowerCase();
  if (tt === 'galaxy_elliptical' || text.includes('elliptical')) return 'elliptical';
  if (tt === 'galaxy_irregular' || text.includes('irregular')) return 'irregular';
  if (tt === 'galaxy_edge' || text.includes('sombrero') || text.includes('edge-on')) return 'edgeon';
  return 'spiral';
}

// ─── Spiral (optionally barred) ─────────────────────────────────────────────
function buildSpiral(R, rng, n, opts) {
  const stars = new Layer();
  const dust = new Layer();
  const { arms, pitchDeg, barred, bulgeFrac } = opts;
  const tanPitch = Math.tan((pitchDeg * Math.PI) / 180);
  const barLen = barred ? R * 0.28 : 0;
  const r0 = barred ? barLen : R * 0.08;
  const Rd = R * 0.32; // disk scale length

  // Bulge — flattened, warm, bright
  const nBulge = Math.floor(n * bulgeFrac);
  for (let i = 0; i < nBulge; i++) {
    const r = Math.abs(gaussian(rng)) * R * 0.09;
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    const x = r * Math.sin(ph) * Math.cos(th);
    const z = r * Math.sin(ph) * Math.sin(th);
    const y = r * Math.cos(ph) * 0.6;
    const t = Math.min(1, r / (R * 0.2));
    stars.add(x, y, z, mix([1, 0.92, 0.75], OLD_STARS, t), R * (0.05 - 0.025 * t), 0.55 - 0.25 * t);
  }

  // Bar — elongated old-star structure
  if (barred) {
    const nBar = Math.floor(n * 0.08);
    for (let i = 0; i < nBar; i++) {
      const x = (rng() * 2 - 1) * barLen;
      const w = R * 0.045 * (1 - Math.abs(x) / barLen * 0.5);
      stars.add(x, gaussian(rng) * w * 0.4, gaussian(rng) * w, OLD_STARS, R * 0.03, 0.4);
    }
  }

  // Disk + arms
  const nDisk = n - nBulge;
  for (let i = 0; i < nDisk; i++) {
    let r = -Rd * Math.log(Math.max(1e-6, rng()));
    if (r > R) r = R * (0.6 + rng() * 0.4);
    if (r < r0 * 0.6) r = r0 * 0.6 + rng() * R * 0.1;
    const inArm = rng() < 0.72 && r > r0 * 0.8;
    let theta;
    if (inArm) {
      const arm = Math.floor(rng() * arms);
      theta = (arm / arms) * Math.PI * 2 + Math.log(Math.max(r, r0) / r0) / tanPitch;
      theta += gaussian(rng) * (0.12 + 0.18 * (r / R)); // arm width grows outward
    } else {
      theta = rng() * Math.PI * 2;
    }
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    const thickness = R * (0.012 + 0.02 * (r / R));
    const y = gaussian(rng) * thickness;
    const fade = 1 - Math.min(1, r / R) * 0.65;

    if (inArm) {
      const roll = rng();
      if (roll < 0.035 && r > R * 0.2) {
        stars.add(x, y, z, HII, R * 0.045, 0.55 * fade); // H II region
      } else if (roll < 0.55) {
        stars.add(x, y, z, YOUNG_STARS, R * 0.022, 0.5 * fade);
      } else {
        stars.add(x, y, z, DISK_STARS, R * 0.018, 0.38 * fade);
      }
      // Dust lane on the inner (concave) side of the arm
      if (rng() < 0.22 && r > r0 && r < R * 0.85) {
        const dt = theta - 0.06;
        dust.add(Math.cos(dt) * r * 0.985, y * 0.5, Math.sin(dt) * r * 0.985, DUST, R * 0.05, 0.28);
      }
    } else {
      stars.add(x, y, z, mix(DISK_STARS, OLD_STARS, 0.3), R * 0.016, 0.22 * fade);
    }
  }
  return { stars, dust };
}

// ─── Elliptical ─────────────────────────────────────────────────────────────
function buildElliptical(R, rng, n) {
  const stars = new Layer();
  const q = 0.65 + rng() * 0.3; // axis ratios (triaxial)
  const p = 0.55 + rng() * 0.3;
  for (let i = 0; i < n; i++) {
    // de Vaucouleurs-like concentration: many stars near the centre
    const u = Math.max(1e-6, rng());
    let r = R * 0.12 * Math.pow(-Math.log(u), 2.2);
    if (r > R) r = R * (0.7 + rng() * 0.3);
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    const x = r * Math.sin(ph) * Math.cos(th);
    const y = r * Math.cos(ph) * p;
    const z = r * Math.sin(ph) * Math.sin(th) * q;
    const t = Math.min(1, r / R);
    stars.add(x, y, z, mix([1, 0.9, 0.72], OLD_STARS, t), R * (0.045 - 0.025 * t), 0.5 - 0.3 * t);
  }
  // Globular-cluster halo — sparse, compact bright points
  const nGc = Math.floor(n * 0.012);
  for (let i = 0; i < nGc; i++) {
    const r = R * (0.3 + rng() * 0.9);
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    stars.add(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th), [1, 0.9, 0.7], R * 0.03, 0.55);
  }
  return { stars, dust: null };
}

// ─── Irregular ──────────────────────────────────────────────────────────────
function buildIrregular(R, rng, n) {
  const stars = new Layer();
  const clumps = [];
  const nClumps = 5 + Math.floor(rng() * 4);
  for (let i = 0; i < nClumps; i++) {
    clumps.push({
      x: gaussian(rng) * R * 0.35, y: gaussian(rng) * R * 0.08, z: gaussian(rng) * R * 0.3,
      s: R * (0.08 + rng() * 0.18), w: 0.5 + rng(),
    });
  }
  const wSum = clumps.reduce((a, c) => a + c.w, 0);
  for (let i = 0; i < n; i++) {
    let pick = rng() * wSum;
    let c = clumps[0];
    for (const cl of clumps) { pick -= cl.w; if (pick <= 0) { c = cl; break; } }
    const x = c.x + gaussian(rng) * c.s;
    const y = c.y + gaussian(rng) * c.s * 0.35;
    const z = c.z + gaussian(rng) * c.s;
    const roll = rng();
    if (roll < 0.05) stars.add(x, y, z, HII, R * 0.05, 0.55);
    else if (roll < 0.6) stars.add(x, y, z, YOUNG_STARS, R * 0.025, 0.45);
    else stars.add(x, y, z, DISK_STARS, R * 0.02, 0.3);
  }
  return { stars, dust: null };
}

// ─── Edge-on / Sombrero-type ────────────────────────────────────────────────
function buildEdgeOn(R, rng, n) {
  const stars = new Layer();
  const dust = new Layer();
  const nBulge = Math.floor(n * 0.45);
  for (let i = 0; i < nBulge; i++) {
    const r = Math.abs(gaussian(rng)) * R * 0.2;
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    const t = Math.min(1, r / (R * 0.45));
    stars.add(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.78, r * Math.sin(ph) * Math.sin(th),
      mix([1, 0.93, 0.78], OLD_STARS, t), R * (0.04 - 0.02 * t), 0.22 - 0.1 * t);
  }
  for (let i = nBulge; i < n; i++) {
    const r = R * (0.2 + Math.pow(rng(), 0.7) * 0.8);
    const th = rng() * Math.PI * 2;
    stars.add(Math.cos(th) * r, gaussian(rng) * R * 0.015, Math.sin(th) * r, DISK_STARS, R * 0.018, 0.3 * (1 - r / R * 0.5));
  }
  // Prominent dust ring
  const nDust = Math.floor(n * 0.3);
  for (let i = 0; i < nDust; i++) {
    const r = R * (0.55 + rng() * 0.22);
    const th = rng() * Math.PI * 2;
    dust.add(Math.cos(th) * r, gaussian(rng) * R * 0.012, Math.sin(th) * r, DUST, R * 0.05, 0.6);
  }
  return { stars, dust };
}

// ─── Public: galaxy ─────────────────────────────────────────────────────────
export function createGalaxyVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'galaxy'));
  const morph = morphologyOf(obj);
  const n = isMobile ? 5000 : 14000;

  let built;
  if (morph === 'elliptical') built = buildElliptical(radius, rng, Math.floor(n * 0.8));
  else if (morph === 'irregular') built = buildIrregular(radius, rng, Math.floor(n * 0.6));
  else if (morph === 'edgeon') built = buildEdgeOn(radius, rng, n);
  else {
    const text = `${obj.type || ''} ${obj.name || ''}`.toLowerCase();
    const barred = BARRED_IDS.has(obj.id) || text.includes('barred');
    const grand = obj.id === 'whirlpool-galaxy' || text.includes('grand design');
    built = buildSpiral(radius, rng, n, {
      arms: grand || barred ? 2 : (rng() < 0.5 ? 2 : 4),
      pitchDeg: 12 + rng() * 10,
      barred,
      bulgeFrac: obj.id === 'triangulum-galaxy' ? 0.04 : 0.14,
    });
  }

  // Disk sub-group rotates slowly about its own axis; outer group sets the
  // viewing inclination so we see the galaxy from the right angle.
  const disk = new THREE.Group();
  disk.add(built.stars.build(THREE.AdditiveBlending));
  if (built.dust && built.dust.count) disk.add(built.dust.build(THREE.NormalBlending));

  const group = new THREE.Group();
  const incl = obj.inclination ?? KNOWN_INCLINATION[obj.id] ?? (20 + rng() * 50);
  // The disk is built in the XZ plane (normal = +Y). The fly-to camera looks
  // roughly along -Z, so tilting by (90° − i) about X gives an observed
  // inclination of i (0° = face-on, 90° = edge-on).
  group.rotation.x = ((90 - incl) * Math.PI) / 180;
  group.rotation.y = rng() * Math.PI * 2;
  group.add(disk);
  group.userData = { isGalaxyVolume: true, disk, morphology: morph, spin: morph === 'elliptical' ? 0 : 0.01 };
  return group;
}

// ─── Public: cosmic web (superclusters, large-scale structure, universe) ───
export function createCosmicWebVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'cosmicweb'));
  const isUniverse = obj.textureType === 'universe';
  const isSupercluster = obj.textureType === 'supercluster';
  const total = isMobile ? 6000 : 16000;
  const R = radius;

  // Nodes = galaxy clusters at filament intersections
  const nodeCount = isUniverse ? 45 : 22;
  const nodes = [];
  for (let i = 0; i < nodeCount; i++) {
    let x, y, z;
    do { x = rng() * 2 - 1; y = rng() * 2 - 1; z = rng() * 2 - 1; } while (x * x + y * y + z * z > 1);
    const flat = isSupercluster ? 0.55 : 1; // superclusters are flattened sheets
    nodes.push({ x: x * R * 0.9, y: y * R * 0.9 * flat, z: z * R * 0.9, m: 0.4 + Math.pow(rng(), 3) * 2 });
  }
  if (isSupercluster) { nodes[0] = { x: 0, y: 0, z: 0, m: 4 }; } // Great Attractor-like core

  // Filaments: link each node to its 2–3 nearest neighbours
  const edges = [];
  const seen = new Set();
  nodes.forEach((a, i) => {
    const near = nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 }))
      .filter(e => e.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2 + Math.floor(rng() * 2));
    near.forEach(({ j }) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) { seen.add(key); edges.push([i, j]); }
    });
  });

  const layer = new Layer();
  const WARM = [1.0, 0.86, 0.7];
  const COOL = [0.75, 0.83, 1.0];
  const nodeShare = Math.floor(total * 0.22);
  const massSum = nodes.reduce((s, nd) => s + nd.m, 0);

  // Clusters (nodes)
  for (let i = 0; i < nodeShare; i++) {
    let pick = rng() * massSum;
    let nd = nodes[0];
    for (const c of nodes) { pick -= c.m; if (pick <= 0) { nd = c; break; } }
    const s = R * 0.018 * Math.sqrt(nd.m);
    layer.add(nd.x + gaussian(rng) * s, nd.y + gaussian(rng) * s, nd.z + gaussian(rng) * s, WARM, R * 0.02, 0.5);
  }
  // Filaments
  const filShare = total - nodeShare;
  for (let i = 0; i < filShare; i++) {
    const [ia, ib] = edges[Math.floor(rng() * edges.length)];
    const a = nodes[ia], b = nodes[ib];
    const t = rng();
    const w = R * 0.011;
    layer.add(
      a.x + (b.x - a.x) * t + gaussian(rng) * w,
      a.y + (b.y - a.y) * t + gaussian(rng) * w,
      a.z + (b.z - a.z) * t + gaussian(rng) * w,
      mix(COOL, WARM, Math.abs(t - 0.5) * 1.2), R * 0.016, 0.32,
    );
  }

  const group = new THREE.Group();
  group.add(layer.build(THREE.AdditiveBlending));

  // Observable universe: faint shell marking the particle horizon / CMB.
  if (isUniverse) {
    const shell = new Layer();
    const nShell = isMobile ? 2500 : 7000;
    for (let i = 0; i < nShell; i++) {
      const th = rng() * Math.PI * 2;
      const ph = Math.acos(2 * rng() - 1);
      const r = R * (1.02 + rng() * 0.01);
      // CMB anisotropies are ~1 part in 100,000; colours here are exaggerated
      // only to make the shell visible (as in Planck sky maps).
      const tint = rng() < 0.5 ? [1.0, 0.62, 0.35] : [0.45, 0.62, 1.0];
      shell.add(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th), tint, R * 0.02, 0.16);
    }
    group.add(shell.build(THREE.AdditiveBlending));
  }

  group.userData = { isCosmicWeb: true, spin: 0.004 };
  return group;
}
