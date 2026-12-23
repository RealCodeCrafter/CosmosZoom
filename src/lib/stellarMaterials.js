// ─── Physically-inspired materials for stars, atmospheres and comets ────────
//
// Stars:   colour from effective temperature (black-body approximation),
//          limb darkening (edges dimmer and redder, as observed on the Sun),
//          animated convective granulation. Supergiants get a few huge
//          convection cells, as seen on Betelgeuse (VLT/ALMA images).
// Atmos:   Fresnel rim glow — bright thin limb, transparent centre.
// Comets:  ion tail (straight, blue, points exactly away from the star) and
//          dust tail (curved, yellow-white, lags behind the orbit).
//
// All shaders include three.js log-depth chunks because the renderer uses
// a logarithmic depth buffer.

import * as THREE from 'three';
import { createPointMaterial, hashSeed, mulberry32 } from './pointShader';

// ─── Temperature helpers ────────────────────────────────────────────────────
const CLASS_TEMP = { O: 35000, B: 18000, A: 9000, F: 6800, G: 5600, K: 4400, M: 3300, L: 2000, T: 1200 };

export function starTemperature(obj) {
  const raw = String(obj.temperature || obj.surfaceTemp || '').replace(/[,\s]/g, '');
  const m = raw.match(/(\d+(?:\.\d+)?)K/i) || raw.match(/^(\d{3,6})/);
  if (m) {
    const t = parseFloat(m[1]);
    if (t >= 1000 && t <= 60000) return t;
  }
  const sc = (obj.spectralClass || '').trim().toUpperCase();
  if (sc && CLASS_TEMP[sc[0]]) return CLASS_TEMP[sc[0]];
  const tt = obj.textureType || '';
  if (tt === 'star_blue') return 15000;
  if (tt === 'star_yellow') return 5700;
  if (tt === 'star_red') return 3400;
  return 5700;
}

// Black-body colour approximation (Tanner Helland), returns linear-ish RGB 0..1
export function kelvinToRGB(kelvin) {
  const t = Math.min(40000, Math.max(1000, kelvin)) / 100;
  let r, g, b;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  const c = v => Math.min(255, Math.max(0, v)) / 255;
  return new THREE.Color(c(r), c(g), c(b));
}

// ─── Shared GLSL noise ──────────────────────────────────────────────────────
const NOISE_GLSL = `
float hash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
                 mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
                 mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; }
  return v;
}
`;

// ─── Star material ──────────────────────────────────────────────────────────
export function createStarMaterial(obj) {
  const temp = starTemperature(obj);
  const color = kelvinToRGB(temp);
  const text = `${obj.type || ''} ${obj.subtype || ''} ${obj.spectralClass || ''}`.toLowerCase();
  const isSupergiant = /supergiant|hypergiant|\bia\b|iab/.test(text);
  const isGiant = !isSupergiant && /giant|\biii\b/.test(text);
  const isWhiteDwarf = /white dwarf/.test(text);
  const seed = (hashSeed(obj.id || 'star') % 1000) / 10.0;

  // Convection cell scale: supergiants have a handful of giant cells,
  // dwarfs have fine granulation.
  const cellScale = isSupergiant ? 2.2 : isGiant ? 5.0 : isWhiteDwarf ? 30.0 : 14.0;
  const contrast = isSupergiant ? 0.55 : isGiant ? 0.35 : isWhiteDwarf ? 0.05 : 0.22;
  // Limb darkening coefficient: stronger for cool stars, weaker for hot ones
  const limbU = temp < 4500 ? 0.75 : temp < 7000 ? 0.6 : 0.4;

  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color },
      uTime: { value: 0 },
      uSeed: { value: seed },
      uCell: { value: cellScale },
      uContrast: { value: contrast },
      uLimb: { value: limbU },
    },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vObj;
      void main() {
        vObj = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uColor;
      uniform float uTime, uSeed, uCell, uContrast, uLimb;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vObj;
      ${NOISE_GLSL}
      void main() {
        #include <logdepthbuf_fragment>
        float mu = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
        // Linear limb-darkening law: I(mu) = 1 - u (1 - mu)
        float limb = 1.0 - uLimb * (1.0 - mu);
        vec3 p = vObj * uCell + vec3(uSeed);
        float n = fbm(p + vec3(0.0, uTime * 0.03, uTime * 0.02));
        float cells = 1.0 + uContrast * (n - 0.5) * 2.0;
        vec3 col = uColor * limb * cells;
        // Limb is cooler -> redder
        col = mix(col, col * vec3(1.0, 0.72, 0.5), (1.0 - mu) * 0.6);
        // Hot core boost so the disc does not look flat
        col += uColor * pow(mu, 3.0) * 0.25;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// ─── Atmosphere rim (Fresnel) ───────────────────────────────────────────────
export function createAtmosphereMaterial(colorHex, strength = 1.0) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(colorHex) }, uStrength: { value: strength } },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        #include <logdepthbuf_fragment>
        float f = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
        float rim = pow(f, 3.0) * uStrength;
        gl_FragColor = vec4(uColor * rim, rim);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

// ─── Comet tails ────────────────────────────────────────────────────────────
// `awayFromStar` is a unit vector in the comet group's local space.
export function createCometTails(obj, radius, awayFromStar, isMobile) {
  const rng = mulberry32(hashSeed(obj.id || 'comet'));
  const group = new THREE.Group();
  const dir = awayFromStar.clone().normalize();
  // A perpendicular vector for the dust-tail curvature (lags behind orbit)
  const side = new THREE.Vector3(0, 1, 0).cross(dir);
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  side.normalize();

  const len = radius * 40;
  const n = isMobile ? 1500 : 4000;

  const build = (count, fn) => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const opa = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const p = fn(i, pos, col);
      size[i] = p.size; opa[i] = p.opa;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aOpacity', new THREE.BufferAttribute(opa, 1));
    return new THREE.Points(geo, createPointMaterial(THREE.AdditiveBlending, false));
  };

  // Ion (plasma) tail — straight, narrow, blue (CO+ emission)
  const ion = build(Math.floor(n * 0.45), (i, pos, col) => {
    const t = Math.pow(rng(), 0.6);
    const w = radius * (0.3 + t * 1.6);
    const p = dir.clone().multiplyScalar(t * len * 1.1)
      .add(new THREE.Vector3((rng() - 0.5) * w, (rng() - 0.5) * w, (rng() - 0.5) * w));
    pos.set([p.x, p.y, p.z], i * 3);
    col.set([0.45, 0.7, 1.0], i * 3);
    return { size: radius * (0.5 - t * 0.2), opa: 0.42 * (1 - t) };
  });

  // Dust tail — broader, curved, yellow-white (reflected sunlight)
  const dust = build(Math.floor(n * 0.55), (i, pos, col) => {
    const t = Math.pow(rng(), 0.7);
    const curve = t * t * len * 0.35;
    const w = radius * (0.5 + t * 4.0);
    const p = dir.clone().multiplyScalar(t * len * 0.8)
      .add(side.clone().multiplyScalar(curve))
      .add(new THREE.Vector3((rng() - 0.5) * w, (rng() - 0.5) * w * 0.5, (rng() - 0.5) * w));
    pos.set([p.x, p.y, p.z], i * 3);
    col.set([1.0, 0.93, 0.78], i * 3);
    return { size: radius * (0.7 - t * 0.25), opa: 0.32 * (1 - t) };
  });

  // Coma — diffuse cloud around the nucleus
  const coma = build(isMobile ? 300 : 700, (i, pos, col) => {
    const r = Math.abs((rng() + rng() + rng()) / 3 - 0.5) * radius * 8 + radius * 1.1;
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
    col.set([0.8, 0.95, 1.0], i * 3);
    return { size: radius * 0.45, opa: 0.12 };
  });

  group.add(coma, ion, dust);
  group.userData = { isCometTail: true };
  return group;
}

// Irregular dark nucleus (comet nuclei have albedo ~0.04 — darker than coal)
export function createCometNucleus(obj, radius) {
  const geo = new THREE.IcosahedronGeometry(radius, 5);
  const rng = mulberry32(hashSeed(obj.id || 'nucleus'));
  const pos = geo.attributes.position;
  const k = [0.6 + rng() * 0.6, 0.6 + rng() * 0.6, 0.6 + rng() * 0.6];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const bump = 1 + 0.12 * Math.sin(x * 5 * k[0] / radius) * Math.cos(y * 4 * k[1] / radius) + 0.05 * Math.sin(z * 9 * k[2] / radius);
    pos.setXYZ(i, x * bump * 1.3, y * bump * 0.85, z * bump);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 1, metalness: 0 });
  return new THREE.Mesh(geo, mat);
}
