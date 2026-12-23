// ─── Star Cluster Renderer ──────────────────────────────────────────────────
// Distinct visual systems for OPEN vs GLOBULAR clusters.
// Both use a custom per-vertex-size shader so individual stars have
// different apparent sizes, brightness, and colors — never a uniform
// particle ball.
//
// OPEN cluster: loosely distributed individual stars, irregular 3D shape,
//   blue/white/yellow stellar colors, a few bright stars + many dim ones.
// GLOBULAR cluster: dense Plummer-model core (1/r² density falloff),
//   warm yellow/orange old-population colors, extremely crowded center
//   thinning outward — individual points, not a fuzzy ball.
//
// Performance: 400–1000 stars (open), 1500–4000 (globular). One draw call.

import * as THREE from 'three';
import { createPointMaterial, hashSeed, mulberry32 } from './pointShader';

// ─── Open cluster — loose, irregular, young hot stars ───────────────────────
function generateOpen(pos, size, color, opacity, count, extent, rng) {
  // Elongated irregular volume — not a sphere
  const elongX = 1.3 + rng() * 0.6;
  const elongY = 0.5 + rng() * 0.3;
  const elongZ = 1.0 + rng() * 0.4;
  // A few clumping centers for substructure
  const clumps = [];
  for (let c = 0; c < 3 + Math.floor(rng() * 3); c++) {
    clumps.push({
      x: (rng() - 0.5) * extent * 0.6,
      y: (rng() - 0.5) * extent * 0.4,
      z: (rng() - 0.5) * extent * 0.6,
      r: extent * (0.1 + rng() * 0.12),
    });
  }
  for (let i = 0; i < count; i++) {
    let x, y, z;
    if (rng() < 0.35) {
      // Clumped substructure
      const cl = clumps[Math.floor(rng() * clumps.length)];
      const r = cl.r * Math.pow(rng(), 0.5);
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      x = cl.x + r * Math.sin(phi) * Math.cos(theta);
      y = cl.y + r * Math.sin(phi) * Math.sin(theta);
      z = cl.z + r * Math.cos(phi);
    } else {
      // Loose irregular distribution
      x = (rng() - 0.5) * extent * elongX;
      y = (rng() - 0.5) * extent * elongY;
      z = (rng() - 0.5) * extent * elongZ;
    }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;

    // Size — power law: few bright, many dim
    const sr = rng();
    if (sr < 0.03) size[i] = 9 + rng() * 6;       // brightest stars
    else if (sr < 0.12) size[i] = 4.5 + rng() * 3;
    else if (sr < 0.35) size[i] = 2.5 + rng() * 1.5;
    else size[i] = 1.2 + rng() * 1.2;              // dim majority

    // Color — young open cluster: mostly blue/white, some yellow/orange
    const cr = rng();
    if (cr < 0.45) { color[i*3]=0.65; color[i*3+1]=0.78; color[i*3+2]=1.0; } // blue-white
    else if (cr < 0.70) { color[i*3]=0.9; color[i*3+1]=0.92; color[i*3+2]=1.0; } // white
    else if (cr < 0.88) { color[i*3]=1.0; color[i*3+1]=0.92; color[i*3+2]=0.7; } // yellow
    else { color[i*3]=1.0; color[i*3+1]=0.78; color[i*3+2]=0.45; } // orange

    // Brightness variation
    opacity[i] = 0.5 + rng() * 0.5;
  }
}

// ─── Globular cluster — dense Plummer core, old warm stars ──────────────────
function generateGlobular(pos, size, color, opacity, count, extent, rng) {
  const a = extent * 0.12; // Plummer radius — small = very dense core
  for (let i = 0; i < count; i++) {
    // Plummer model inverse-CDF sampling:
    // r = a / sqrt(u^(-2/5) - 1),  u uniform in (0,1)
    let u = rng();
    if (u < 0.001) u = 0.001; // avoid singularity
    const r = a / Math.sqrt(Math.pow(u, -2.0 / 5.0) - 1.0);
    const rc = Math.min(r, extent); // clamp to volume
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    pos[i * 3] = rc * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = rc * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = rc * Math.cos(phi);

    // Size — mostly small dim stars, a few bright red giants
    const sr = rng();
    const distFrac = rc / extent;
    if (sr < 0.015) size[i] = 7 + rng() * 5;       // red giants (rare, bright)
    else if (sr < 0.06) size[i] = 3.5 + rng() * 2.5;
    else size[i] = 1.0 + rng() * 1.3 + (1.0 - distFrac) * 0.5; // slightly bigger in core

    // Color — old population II: warm yellow/orange, rare blue stragglers
    const cr = rng();
    if (cr < 0.55) { color[i*3]=1.0; color[i*3+1]=0.88; color[i*3+2]=0.55; } // yellow
    else if (cr < 0.80) { color[i*3]=1.0; color[i*3+1]=0.78; color[i*3+2]=0.35; } // orange
    else if (cr < 0.93) { color[i*3]=1.0; color[i*3+1]=0.6; color[i*3+2]=0.25; } // red giants
    else { color[i*3]=0.8; color[i*3+1]=0.88; color[i*3+2]=1.0; } // blue stragglers (rare)

    // Brightness — core stars slightly brighter
    opacity[i] = (0.6 + (1.0 - distFrac) * 0.4) * (0.5 + rng() * 0.5);
  }
}

// ─── Main export ────────────────────────────────────────────────────────────
export function createStarClusterVolume(obj, radius, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'cluster'));
  const type = (obj.type || '').toLowerCase();
  const isGlobular = type.includes('globular');

  const extent = radius * 2.2;
  const count = isMobile
    ? (isGlobular ? 1800 : 450)
    : (isGlobular ? 4000 : 1000);

  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const opacities = new Float32Array(count);

  if (isGlobular) {
    generateGlobular(positions, sizes, colors, opacities, count, extent, rng);
  } else {
    generateOpen(positions, sizes, colors, opacities, count, extent, rng);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));

  const mat = createPointMaterial(THREE.AdditiveBlending, false);
  const points = new THREE.Points(geo, mat);
  points.userData = { isStarCluster: true, cosmicId: obj.id };

  const group = new THREE.Group();
  group.add(points);
  group.userData = { isStarCluster: true, isGlobular, extent, cosmicId: obj.id };
  return group;
}