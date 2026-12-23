// Shared per-vertex point shader + texture + PRNG helpers.
// Used by nebulaRenderer and starClusterRenderer so both get
// per-particle size, color, and opacity in a single draw call.
import * as THREE from 'three';

// ─── Shared soft circular point texture ─────────────────────────────────────
let _pointTex = null;
export function getPointTexture() {
  if (_pointTex) return _pointTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.15, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  _pointTex = new THREE.CanvasTexture(c);
  _pointTex.needsUpdate = true;
  return _pointTex;
}

// ─── Shaders ────────────────────────────────────────────────────────────────
// aSize / aColor / aOpacity avoid colliding with three.js built-in attributes.
// gl_PointSize is perspective-scaled and clamped to 120px (Android max point size).
// The renderer uses a logarithmic depth buffer, so these shaders include the
// logdepth chunks; without them particles were depth-tested against the wrong
// depth and could vanish behind (or show through) solid objects.
export const pointVertexShader = `
#include <common>
#include <logdepthbuf_pars_vertex>
attribute float aSize;
attribute vec3 aColor;
attribute float aOpacity;
varying vec3 vColor;
varying float vOpacity;
void main() {
  vColor = aColor;
  vOpacity = aOpacity;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * (400.0 / -mvPosition.z), 0.0, 120.0);
  // Sub-pixel particles fade out instead of popping/aliasing
  if (gl_PointSize < 1.0) { vOpacity *= gl_PointSize; gl_PointSize = 1.0; }
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
}
`;

export const pointFragmentShader = `
#include <logdepthbuf_pars_fragment>
varying vec3 vColor;
varying float vOpacity;
uniform sampler2D uTex;
uniform float uFade; // whole-layer fade (e.g. camera inside a nebula)
void main() {
  #include <logdepthbuf_fragment>
  vec4 tex = texture2D(uTex, gl_PointCoord);
  gl_FragColor = vec4(vColor, tex.a * vOpacity * uFade);
  if (gl_FragColor.a < 0.01) discard;
}
`;

export function createPointMaterial(blending = THREE.AdditiveBlending, depthWrite = false) {
  return new THREE.ShaderMaterial({
    vertexShader: pointVertexShader,
    fragmentShader: pointFragmentShader,
    uniforms: { uTex: { value: getPointTexture() }, uFade: { value: 1 } },
    transparent: true,
    blending,
    depthWrite,
    depthTest: true,
  });
}

// ─── Seeded PRNG ────────────────────────────────────────────────────────────
export function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}