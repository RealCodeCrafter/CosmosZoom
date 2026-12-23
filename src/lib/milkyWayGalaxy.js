import * as THREE from 'three';

// ─── Seeded PRNG (deterministic galaxy) ────────────────────
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rng) {
  const u1 = Math.max(rng(), 1e-6);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// ─── Shaders ──────────────────────────────────────────────
// Per-vertex size + color + brightness soft circular points
const STAR_VERT = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aBrightness;
  varying vec3 vColor;
  varying float vBrightness;
  void main() {
    vColor = aColor;
    vBrightness = aBrightness;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * (400.0 / max(-mvPos.z, 1.0)), 1.0, 18.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_FRAG = `
  uniform float uFade;
  varying vec3 vColor;
  varying float vBrightness;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float alpha = pow(core, 2.2);
    // Subtle diffraction spike for brighter stars
    float spike = max(0.0, 1.0 - abs(uv.x) * 8.0) * max(0.0, 1.0 - abs(uv.y) * 8.0);
    spike = smoothstep(0.5, 0.0, d) * spike * vBrightness * 0.3;
    alpha += spike;
    vec3 col = vColor * vBrightness;
    gl_FragColor = vec4(col, alpha * uFade);
  }
`;

const DUST_VERT = `
  attribute float aSize;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * (400.0 / max(-mvPos.z, 1.0)), 2.0, 60.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAG = `
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.0, d) * 0.32;
    gl_FragColor = vec4(0.008, 0.004, 0.0, alpha);
  }
`;

// ─── Blackbody-inspired stellar colors ────────────────────
function tempToColor(tempK) {
  let r, g, b;
  if (tempK >= 30000) { r = 0.60; g = 0.72; b = 1.00; }
  else if (tempK >= 10000) { r = 0.78; g = 0.88; b = 1.00; }
  else if (tempK >= 7500) { r = 0.92; g = 0.96; b = 1.00; }
  else if (tempK >= 6000) { r = 1.00; g = 1.00; b = 0.94; }
  else if (tempK >= 5200) { r = 1.00; g = 0.94; b = 0.78; }
  else if (tempK >= 3700) { r = 1.00; g = 0.78; b = 0.48; }
  else { r = 1.00; g = 0.62; b = 0.36; }
  return [r, g, b];
}

// ─── Galaxy Parameters (scene units) ──────────────────────
const R_DISK = 6000;
const R_BULGE = 850;
const BAR_LEN = 1700;
const BAR_WID = 420;
const R_HALO = 8500;
const NUM_ARMS = 4;
const SPIRAL_B = 0.235;
const SPIRAL_A = 110;
const DISK_SCALE = 2600;
const THIN_H = 75;
const THICK_H = 220;

// ─── Main Galaxy Generator ────────────────────────────────
export function createMilkyWayGalaxy(isMobile = false) {
  const rng = mulberry32(2024);
  const group = new THREE.Group();
  group.name = 'MilkyWayGalaxy';

  // Scale down particle counts on mobile for performance
  const sf = isMobile ? 0.55 : 1.0;

  const starMat = new THREE.ShaderMaterial({
    uniforms: { uFade: { value: 1 } },
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
  });

  const dustMat = new THREE.ShaderMaterial({
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    transparent: true,
    blending: THREE.NormalBlending,
    depthWrite: false,
    depthTest: true,
  });

  function makeStarPoints(positions, colors, sizes, brightness) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(colors), 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(sizes), 1));
    geo.setAttribute('aBrightness', new THREE.BufferAttribute(new Float32Array(brightness), 1));
    const pts = new THREE.Points(geo, starMat);
    pts.frustumCulled = false;
    return pts;
  }

  // ─── 1. BULGE — dense, warm, old Population II ──────────
  {
    const count = Math.floor(25000 * sf);
    const pos = [], col = [], siz = [], bri = [];
    for (let i = 0; i < count; i++) {
      const r = R_BULGE * Math.pow(rng(), 0.45);
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      pos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) * 0.65,
        r * Math.cos(phi),
      );
      const t = rng();
      const [cr, cg, cb] = tempToColor(3500 + t * 2800);
      col.push(cr, cg, cb);
      bri.push(0.3 + Math.pow(rng(), 3) * 0.7);
      siz.push(0.8 + Math.pow(rng(), 5) * 2.2);
    }
    group.add(makeStarPoints(pos, col, siz, bri));
  }

  // ─── 2. CENTRAL BAR — elongated, warm ───────────────────
  {
    const count = Math.floor(9000 * sf);
    const pos = [], col = [], siz = [], bri = [];
    for (let i = 0; i < count; i++) {
      const x = gauss(rng) * BAR_LEN;
      const z = gauss(rng) * BAR_WID;
      const y = gauss(rng) * THIN_H * 1.8;
      const falloff = Math.exp(-Math.abs(x) / (BAR_LEN * 0.65));
      pos.push(x * falloff, y, z * falloff);
      const t = rng();
      const [cr, cg, cb] = tempToColor(3800 + t * 2400);
      col.push(cr, cg, cb);
      bri.push(0.3 + Math.pow(rng(), 3) * 0.6);
      siz.push(0.8 + Math.pow(rng(), 5) * 2.0);
    }
    group.add(makeStarPoints(pos, col, siz, bri));
  }

  // ─── 3. SPIRAL ARMS — young blue stars, density variation ─
  {
    const count = Math.floor(48000 * sf);
    const pos = [], col = [], siz = [], bri = [];
    for (let i = 0; i < count; i++) {
      const armIdx = Math.floor(rng() * NUM_ARMS);
      const armOffset = (armIdx / NUM_ARMS) * Math.PI * 2;
      const theta = Math.pow(rng(), 0.65) * 3.6 * Math.PI;
      const r = SPIRAL_A * Math.exp(SPIRAL_B * theta);
      if (r > R_DISK) continue;
      const armWidth = 140 + r * 0.045;
      const perpScatter = gauss(rng) * armWidth;
      const radialScatter = gauss(rng) * armWidth * 0.5;
      const armX = Math.cos(theta + armOffset);
      const armZ = Math.sin(theta + armOffset);
      const perpX = -armZ, perpZ = armX;
      const finalR = r + radialScatter;
      const x = finalR * armX + perpScatter * perpX;
      const z = finalR * armZ + perpScatter * perpZ;
      const flare = 1 + (r / R_DISK) * 0.6;
      const y = gauss(rng) * THIN_H * flare;
      pos.push(x, y, z);
      // Young population in arms: 35% blue O/B/A, rest older
      const isYoung = rng() < 0.35;
      const temp = isYoung ? 8000 + rng() * 22000 : 4000 + rng() * 4000;
      const [cr, cg, cb] = tempToColor(temp);
      col.push(cr, cg, cb);
      bri.push(isYoung ? 0.5 + rng() * 0.5 : 0.2 + Math.pow(rng(), 2) * 0.4);
      siz.push(0.6 + Math.pow(rng(), 4) * 2.8);
    }
    group.add(makeStarPoints(pos, col, siz, bri));
  }

  // ─── 4. STAR-FORMING CLUMPS / H II regions along arms ───
  {
    const clumpCount = Math.floor(70 * sf);
    const starsPerClump = 160;
    const pos = [], col = [], siz = [], bri = [];
    for (let c = 0; c < clumpCount; c++) {
      const armIdx = Math.floor(rng() * NUM_ARMS);
      const armOffset = (armIdx / NUM_ARMS) * Math.PI * 2;
      const theta = 0.4 + rng() * 3.1 * Math.PI;
      const r = SPIRAL_A * Math.exp(SPIRAL_B * theta);
      if (r > R_DISK * 0.92) continue;
      const cx = r * Math.cos(theta + armOffset);
      const cz = r * Math.sin(theta + armOffset);
      for (let s = 0; s < starsPerClump; s++) {
        const spread = 55 + rng() * 90;
        pos.push(cx + gauss(rng) * spread, gauss(rng) * THIN_H * 0.5, cz + gauss(rng) * spread);
        if (rng() < 0.12) {
          // H II emission — pinkish-red
          col.push(1.0, 0.45, 0.42);
          bri.push(0.6 + rng() * 0.4);
          siz.push(1.5 + rng() * 2.5);
        } else {
          const [cr, cg, cb] = tempToColor(10000 + rng() * 20000);
          col.push(cr, cg, cb);
          bri.push(0.5 + rng() * 0.5);
          siz.push(0.8 + rng() * 2.2);
        }
      }
    }
    group.add(makeStarPoints(pos, col, siz, bri));
  }

  // ─── 5. DISK FIELD STARS — exponential falloff ──────────
  {
    const count = Math.floor(22000 * sf);
    const pos = [], col = [], siz = [], bri = [];
    for (let i = 0; i < count; i++) {
      const r = Math.abs(DISK_SCALE * gauss(rng) * 1.6);
      if (r > R_DISK) continue;
      const theta = rng() * Math.PI * 2;
      const flare = 1 + (r / R_DISK) * 0.6;
      const isThick = rng() < 0.18;
      const y = gauss(rng) * (isThick ? THICK_H : THIN_H) * flare;
      pos.push(r * Math.cos(theta), y, r * Math.sin(theta));
      const t = rng();
      const [cr, cg, cb] = tempToColor(4000 + t * 4000);
      col.push(cr, cg, cb);
      bri.push(0.2 + Math.pow(rng(), 2) * 0.4);
      siz.push(0.5 + Math.pow(rng(), 4) * 1.6);
    }
    group.add(makeStarPoints(pos, col, siz, bri));
  }

  // ─── 6. GALACTIC HALO — sparse, old, spherical ──────────
  {
    const count = Math.floor(13000 * sf);
    const pos = [], col = [], siz = [], bri = [];
    for (let i = 0; i < count; i++) {
      const r = R_HALO * Math.pow(rng(), 1.6);
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      pos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      );
      const [cr, cg, cb] = tempToColor(3800 + rng() * 2200);
      col.push(cr, cg, cb);
      bri.push(0.12 + rng() * 0.22);
      siz.push(0.5 + rng() * 1.0);
    }
    group.add(makeStarPoints(pos, col, siz, bri));
  }

  // ─── 7. DUST LANES — dark obscuring particles ───────────
  {
    const count = Math.floor(14000 * sf);
    const pos = [], siz = [];
    for (let i = 0; i < count; i++) {
      const armIdx = Math.floor(rng() * NUM_ARMS);
      const armOffset = (armIdx / NUM_ARMS) * Math.PI * 2;
      const theta = 0.25 + rng() * 3.3 * Math.PI;
      const r = SPIRAL_A * Math.exp(SPIRAL_B * theta);
      if (r > R_DISK) continue;
      const armX = Math.cos(theta + armOffset);
      const armZ = Math.sin(theta + armOffset);
      const perpX = -armZ, perpZ = armX;
      // Dust offset toward inner edge of arm + irregular scatter
      const offset = -70 - rng() * 140;
      const scatter = gauss(rng) * 110;
      pos.push(
        r * armX + (offset + scatter) * perpX,
        gauss(rng) * THIN_H * 0.9,
        r * armZ + (offset + scatter) * perpZ,
      );
      siz.push(3.0 + rng() * 6.0);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(siz), 1));
    const dustPts = new THREE.Points(geo, dustMat);
    dustPts.frustumCulled = false;
    dustPts.renderOrder = 1;
    group.add(dustPts);
  }

  // ─── 8. CENTRAL BULGE GLOW ──────────────────────────────
  {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255, 225, 170, 0.85)');
    g.addColorStop(0.15, 'rgba(255, 210, 150, 0.55)');
    g.addColorStop(0.4, 'rgba(255, 190, 120, 0.22)');
    g.addColorStop(0.7, 'rgba(255, 170, 90, 0.08)');
    g.addColorStop(1, 'rgba(255, 150, 70, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, blending: THREE.AdditiveBlending,
      depthWrite: false, opacity: 0.75,
    });
    const glow = new THREE.Sprite(mat);
    glow.scale.set(R_BULGE * 4.5, R_BULGE * 4.5, 1);
    glow.userData.isGalaxyGlow = true;
    group.add(glow);
  }

  // ─── 9. SOLAR SYSTEM "YOU ARE HERE" MARKER ───────────────
  // Sun is ~26,000 ly from center in Orion Spur (~62% of disk radius)
  {
    const sunR = R_DISK * 0.62;
    const sunTheta = 0.65;
    const sunX = sunR * Math.cos(sunTheta);
    const sunZ = sunR * Math.sin(sunTheta);
    const sunY = gauss(rng) * THIN_H * 0.3;

    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.15, 'rgba(180, 220, 255, 0.9)');
    g.addColorStop(0.4, 'rgba(100, 160, 255, 0.4)');
    g.addColorStop(1, 'rgba(80, 130, 255, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    // Crosshair ring
    ctx.strokeStyle = 'rgba(150, 200, 255, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(64, 64, 20, 0, Math.PI * 2); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, blending: THREE.AdditiveBlending,
      depthWrite: false, opacity: 0.85,
    });
    const marker = new THREE.Sprite(mat);
    marker.scale.set(80, 80, 1);
    marker.position.set(sunX, sunY, sunZ);
    marker.userData.isSolarMarker = true;
    group.add(marker);

    group.userData.solarPosition = { x: sunX, y: sunY, z: sunZ };
  }

  // Slight tilt for 3D depth perception
  group.rotation.x = 0.18;

  group.userData.starMat = starMat;
  return group;
}

// When the camera is deep inside the bulge (e.g. viewing Sagittarius A* or
// nearby pulsars) tens of thousands of additive stars plus the bulge glow
// filled the screen with white. Dim them smoothly as the camera approaches
// the centre; far away nothing changes.
export function updateMilkyWayFade(group, camera) {
  if (!group) return;
  const d = camera.position.distanceTo(group.position);
  const t = Math.min(1, Math.max(0, (d - R_BULGE * 0.4) / (R_BULGE * 2.6)));
  const fade = 0.18 + 0.82 * t * t * (3 - 2 * t);
  if (group.userData.starMat) group.userData.starMat.uniforms.uFade.value = fade;
  group.children.forEach(child => {
    if (child.userData?.isGalaxyGlow) child.userData.fade = fade;
  });
}