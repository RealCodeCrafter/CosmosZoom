// Procedural texture engine — every planet & star gets a unique, scientifically-flavored
// surface generated from its real data (type, temperature, atmosphere, habitability).
// No two objects ever reuse the same texture; everything is seeded from the object's id.

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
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

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  return c;
}

function parseTemp(str) {
  if (!str) return null;
  const m = String(str).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16) || 120,
    g: parseInt(h.substring(2, 4), 16) || 120,
    b: parseInt(h.substring(4, 6), 16) || 120,
  };
}
function shade(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}
// shade with alpha — returns rgba() string (shade() returns rgb(), so appending hex alpha is invalid)
function shadeA(hex, amt, alpha) {
  const { r, g, b } = hexToRgb(hex);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgba(${c(r)},${c(g)},${c(b)},${alpha})`;
}

// ─── Category inference ────────────────────────────────────────────────────
export function getPlanetCategory(obj) {
  const pt = (obj.planetType || obj.subtype || obj.type || '').toLowerCase();
  const temp = parseTemp(obj.surfaceTemp);
  const massEarth = parseFloat(obj.mass_earth) || 0;

  // Gas giants first
  if (pt.includes('gas giant') || pt.includes('hot jupiter') || pt.includes('jupiter') ||
      pt.includes('neptune-like') || pt.includes('mini-neptune') || massEarth > 50) return 'gas_giant';

  // Lava worlds — explicit type or extreme heat
  if (pt.includes('lava') || pt.includes('magma')) return 'lava';
  if (temp !== null && temp > 400) return 'lava';

  // Ice worlds — explicit or very cold
  if (pt.includes('ice') || pt.includes('frozen')) return 'ice';
  if (temp !== null && temp < -100) return 'ice';

  // Ocean worlds — habitable zone with liquid water potential and good ESI
  if (obj.liquidWaterPossible && obj.inHabitableZone && (obj.esi || 0) > 0.55) return 'ocean';
  if (pt.includes('ocean')) return 'ocean';

  // Super-Earths in or near habitable zone
  if ((massEarth > 3 && massEarth < 50) && obj.inHabitableZone) return 'super_earth';

  // Desert worlds — warm but not lava, dry
  if (pt.includes('desert') || (temp !== null && temp > 60 && temp < 400)) return 'desert';

  // Barren worlds — heavily cratered, no atmosphere
  if (pt.includes('sub-earth') || pt.includes('barren') || pt.includes('frozen') ||
      pt.includes('cold') || (obj.esi !== undefined && obj.esi < 0.25)) return 'barren';

  return 'rocky';
}

export function isStarObject(obj) {
  if (obj.textureType && obj.textureType.startsWith('star_')) return true;
  const t = (obj.type || '').toLowerCase();
  return t.includes('star') || t.includes('dwarf star') || t.includes('supergiant');
}

// ─── Planet surface generators ─────────────────────────────────────────────
function drawCraters(ctx, size, rng, count, baseColor, darken) {
  for (let i = 0; i < count; i++) {
    const x = rng() * size, y = rng() * size, r = 3 + rng() * size * 0.06;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
    g.addColorStop(0, shade(baseColor, darken * 0.4));
    g.addColorStop(0.6, shade(baseColor, darken));
    g.addColorStop(0.85, shade(baseColor, -darken * 0.3));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRidges(ctx, size, rng, count, color) {
  ctx.strokeStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.lineWidth = 1 + rng() * 3;
    ctx.globalAlpha = 0.2 + rng() * 0.3;
    let x = rng() * size, y = rng() * size;
    ctx.beginPath(); ctx.moveTo(x, y);
    const segs = 4 + Math.floor(rng() * 4);
    for (let s = 0; s < segs; s++) {
      x += (rng() - 0.5) * size * 0.25;
      y += (rng() - 0.5) * size * 0.25;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function genRocky(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size * 0.35, size * 0.35, 0, size / 2, size / 2, size * 0.7);
  g.addColorStop(0, shade(baseColor, 40));
  g.addColorStop(0.5, baseColor);
  g.addColorStop(1, shade(baseColor, -60));
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  drawCraters(ctx, size, rng, 40 + Math.floor(rng() * 60), baseColor, -60);
  drawRidges(ctx, size, rng, 8 + Math.floor(rng() * 10), shade(baseColor, -80));
  // occasional polar caps
  if (rng() > 0.5) {
    ctx.fillStyle = 'rgba(240,245,255,0.5)';
    ctx.beginPath(); ctx.ellipse(size / 2, 5, size * 0.35, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

function genBarren(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = shade(baseColor, -20); ctx.fillRect(0, 0, size, size);
  drawCraters(ctx, size, rng, 70 + Math.floor(rng() * 80), baseColor, -50);
  // dust streaks
  ctx.fillStyle = 'rgba(180,160,130,0.08)';
  for (let i = 0; i < 30; i++) {
    const x = rng() * size, y = rng() * size, w = 20 + rng() * 60, h = 3 + rng() * 6;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * Math.PI);
    ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
  }
  return c;
}

function genOcean(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  // Ocean gradient — deeper blue to surface
  const og = ctx.createRadialGradient(size * 0.35, size * 0.35, 0, size / 2, size / 2, size * 0.7);
  og.addColorStop(0, shade(baseColor, 30));
  og.addColorStop(0.5, baseColor);
  og.addColorStop(1, shade(baseColor, -40));
  ctx.fillStyle = og; ctx.fillRect(0, 0, size, size);
  // Wave shimmer
  for (let i = 0; i < 30; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    const y0 = rng() * size;
    ctx.beginPath(); ctx.moveTo(0, y0);
    for (let x = 0; x < size; x += 8) ctx.lineTo(x, y0 + Math.sin(x * 0.08) * 3);
    ctx.stroke();
  }
  // continents
  const landColor = '#3a7d3a';
  const nCont = 3 + Math.floor(rng() * 4);
  for (let i = 0; i < nCont; i++) {
    ctx.fillStyle = landColor;
    const x = rng() * size, y = rng() * size, w = 20 + rng() * 50, h = 15 + rng() * 35;
    ctx.beginPath(); ctx.ellipse(x, y, w, h, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 25; i++) {
    const x = rng() * size, y = rng() * size, w = 15 + rng() * 40, h = 6 + rng() * 12;
    ctx.beginPath(); ctx.ellipse(x, y, w, h, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  // polar ice
  ctx.fillStyle = 'rgba(230,240,255,0.8)';
  ctx.beginPath(); ctx.ellipse(size / 2, 4, size * 0.4, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size / 2, size - 4, size * 0.35, size * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  return c;
}

function genIce(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size * 0.4, size * 0.4, 0, size / 2, size / 2, size * 0.7);
  g.addColorStop(0, '#f0faff');
  g.addColorStop(0.5, baseColor || '#cfe8f5');
  g.addColorStop(1, shade(baseColor || '#a8d0e6', -60));
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  // ice cracks
  ctx.strokeStyle = 'rgba(80,140,180,0.4)';
  for (let i = 0; i < 15; i++) {
    ctx.lineWidth = 0.5 + rng() * 1.5;
    let x = rng() * size, y = rng() * size;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rng() - 0.5) * 40; y += (rng() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // frost patches
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  for (let i = 0; i < 20; i++) {
    const x = rng() * size, y = rng() * size, r = 5 + rng() * 15;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

function genLava(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1a0a05'; ctx.fillRect(0, 0, size, size);
  // rocky base variation
  for (let i = 0; i < 40; i++) {
    const x = rng() * size, y = rng() * size, r = 5 + rng() * 20;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(50,25,15,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // glowing magma rivers
  const rivers = 4 + Math.floor(rng() * 5);
  for (let i = 0; i < rivers; i++) {
    ctx.strokeStyle = rng() > 0.5 ? '#FF6A00' : '#FFCC00';
    ctx.lineWidth = 2 + rng() * 5;
    ctx.shadowColor = '#FF4500'; ctx.shadowBlur = 8;
    let x = rng() * size, y = rng() * size;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (rng() - 0.5) * 45; y += (rng() - 0.5) * 45;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  // volcanic glow spots
  for (let i = 0; i < 8; i++) {
    const x = rng() * size, y = rng() * size, r = 4 + rng() * 10;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,220,120,0.9)'); g.addColorStop(0.5, 'rgba(255,90,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

function genGasGiant(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  // Base atmosphere gradient
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, shade(baseColor, -20));
  bg.addColorStop(0.5, baseColor);
  bg.addColorStop(1, shade(baseColor, -30));
  ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size);
  // Cloud band system
  const bandCount = 12 + Math.floor(rng() * 8);
  for (let i = 0; i < bandCount; i++) {
    const y = (i / bandCount) * size;
    const h = (size / bandCount) * (0.6 + rng() * 0.8);
    const bright = rng() > 0.45;
    ctx.fillStyle = shade(baseColor, bright ? 30 + rng() * 35 : -(20 + rng() * 40));
    ctx.fillRect(0, y, size, h);
    // Wavy turbulence on band edges
    ctx.globalAlpha = 0.35 + rng() * 0.3;
    ctx.fillStyle = shade(baseColor, bright ? 50 : -55);
    for (let x = 0; x < size; x += 12) {
      const wave = Math.sin(x * 0.06 + rng() * 6) * h * 0.45;
      ctx.fillRect(x, y + wave - 2, 10, 4);
    }
    ctx.globalAlpha = 1;
  }
  // Great Red Spot-like storm
  const stormCount = 1 + Math.floor(rng() * 2);
  for (let s = 0; s < stormCount; s++) {
    const sx = size * (0.15 + rng() * 0.7);
    const sy = size * (0.2 + rng() * 0.6);
    const srx = 18 + rng() * 30, sry = (18 + rng() * 30) * 0.55;
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, srx);
    sg.addColorStop(0, 'rgba(200,80,40,0.9)');
    sg.addColorStop(0.4, shadeA(baseColor, -80, 0.73));
    sg.addColorStop(0.8, shadeA(baseColor, -40, 0.4));
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.ellipse(sx, sy, srx, sry, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Polar haze
  ctx.fillStyle = 'rgba(255,255,220,0.12)';
  ctx.beginPath(); ctx.ellipse(size / 2, 10, size * 0.45, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size / 2, size - 10, size * 0.45, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  return c;
}

function genDesert(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  // Sandy base
  const g = ctx.createRadialGradient(size * 0.35, size * 0.35, 0, size / 2, size / 2, size * 0.75);
  g.addColorStop(0, shade(baseColor, 45));
  g.addColorStop(0.55, baseColor);
  g.addColorStop(1, shade(baseColor, -50));
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  // Dune patterns
  for (let i = 0; i < 22; i++) {
    ctx.strokeStyle = shade(baseColor, -35);
    ctx.lineWidth = 1 + rng() * 2.5;
    ctx.globalAlpha = 0.25 + rng() * 0.35;
    const y0 = rng() * size;
    ctx.beginPath(); ctx.moveTo(0, y0);
    for (let x = 0; x < size; x += 10) {
      ctx.lineTo(x, y0 + Math.sin(x * 0.035 + rng() * 4) * 10);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Rocky outcrops
  for (let i = 0; i < 18; i++) {
    const x = rng() * size, y = rng() * size, r = 2 + rng() * 10;
    ctx.fillStyle = shade(baseColor, -55);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.4 + rng() * 0.4), rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  // Sparse impact craters (wind-eroded)
  drawCraters(ctx, size, rng, 8 + Math.floor(rng() * 10), baseColor, -40);
  // Thin atmosphere haze
  ctx.fillStyle = 'rgba(255,220,180,0.06)';
  ctx.fillRect(0, 0, size, size);
  return c;
}

function genSuperEarth(rng, baseColor) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  // Deep ocean base
  ctx.fillStyle = '#0d3d6e'; ctx.fillRect(0, 0, size, size);
  // Ocean depth variation
  for (let i = 0; i < 20; i++) {
    const x = rng() * size, y = rng() * size, r = 20 + rng() * 50;
    const og = ctx.createRadialGradient(x, y, 0, x, y, r);
    og.addColorStop(0, 'rgba(20,80,140,0.4)'); og.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Continents — large, irregular
  const landBase = baseColor || '#4a6e3a';
  ctx.fillStyle = landBase;
  const nCont = 2 + Math.floor(rng() * 4);
  for (let i = 0; i < nCont; i++) {
    const cx = rng() * size, cy = rng() * size, w = 35 + rng() * 65, h = 25 + rng() * 45;
    ctx.beginPath(); ctx.ellipse(cx, cy, w, h, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
    // Mountain ranges
    ctx.strokeStyle = shade(landBase, -45);
    ctx.lineWidth = 1.5; ctx.globalAlpha = 0.6;
    for (let m = 0; m < 3; m++) {
      let mx = cx + (rng() - 0.5) * w * 1.2, my = cy + (rng() - 0.5) * h * 1.2;
      ctx.beginPath(); ctx.moveTo(mx, my);
      for (let s = 0; s < 6; s++) { mx += (rng() - 0.5) * 30; my += (rng() - 0.5) * 30; ctx.lineTo(mx, my); }
      ctx.stroke();
    }
    // Highlands on continent
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = shade(landBase, 20);
    ctx.beginPath(); ctx.ellipse(cx - 5, cy - 5, w * 0.4, h * 0.4, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Dense cloud cover (super-Earths often have thick atmospheres)
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 35; i++) {
    const cx = rng() * size, cy = rng() * size, cw = 18 + rng() * 55, ch = 7 + rng() * 18;
    ctx.beginPath(); ctx.ellipse(cx, cy, cw, ch, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  // Polar ice caps
  ctx.fillStyle = 'rgba(235,248,255,0.92)';
  ctx.beginPath(); ctx.ellipse(size / 2, 5, size * 0.45, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size / 2, size - 5, size * 0.38, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  return c;
}

// ─── Planet dispatcher ─────────────────────────────────────────────────────
export function generateProceduralPlanetTexture(obj) {
  const rng = mulberry32(hashSeed(obj.id || obj.name || 'planet'));
  const baseColor = obj.color || '#8899aa';
  const category = getPlanetCategory(obj);
  switch (category) {
    case 'gas_giant':   return genGasGiant(rng, baseColor);
    case 'lava':        return genLava(rng, baseColor);
    case 'ice':         return genIce(rng, baseColor);
    case 'ocean':       return genOcean(rng, baseColor);
    case 'barren':      return genBarren(rng, baseColor);
    case 'desert':      return genDesert(rng, baseColor);
    case 'super_earth': return genSuperEarth(rng, baseColor);
    default:            return genRocky(rng, baseColor);
  }
}

// ─── Star generator ─────────────────────────────────────────────────────────
function starColorFromClass(obj) {
  const sc = (obj.spectralClass || '').toUpperCase();
  const tt = obj.textureType || '';
  if (sc.startsWith('O') || sc.startsWith('B')) return { core: '#eaf2ff', mid: '#9ec2ff', edge: '#3a6fd8' };
  if (sc.startsWith('A')) return { core: '#ffffff', mid: '#dbe8ff', edge: '#7fa8ef' };
  if (sc.startsWith('F')) return { core: '#fffdf0', mid: '#fff2c0', edge: '#e0c060' };
  if (sc.startsWith('G')) return { core: '#ffffff', mid: '#fff5a0', edge: '#ff8c00' };
  if (sc.startsWith('K')) return { core: '#ffe9c8', mid: '#ffb060', edge: '#cc5500' };
  if (sc.startsWith('M')) return { core: '#ffcdb0', mid: '#ff6b40', edge: '#8a1c10' };
  if (tt === 'star_blue') return { core: '#eaf2ff', mid: '#9ec2ff', edge: '#3a6fd8' };
  if (tt === 'star_yellow') return { core: '#ffffff', mid: '#fff5a0', edge: '#ff8c00' };
  return { core: '#ffcdb0', mid: '#ff6b40', edge: '#8a1c10' };
}

export function generateProceduralStarTexture(obj) {
  const rng = mulberry32(hashSeed(obj.id || obj.name || 'star'));
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const { core, mid, edge } = starColorFromClass(obj);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, core);
  g.addColorStop(0.35, mid);
  g.addColorStop(0.75, edge);
  g.addColorStop(1, shade(edge, -60));
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  // granulation
  const isSupergiant = /supergiant|giant/i.test(obj.subtype || obj.type || '');
  const flareCount = isSupergiant ? 14 : 6 + Math.floor(rng() * 6);
  for (let i = 0; i < 1200; i++) {
    const x = rng() * size, y = rng() * size, r = 1 + rng() * 4;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + rng() * 0.15})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // flares
  for (let i = 0; i < flareCount; i++) {
    const angle = rng() * Math.PI * 2;
    const len = size * (0.35 + rng() * 0.3);
    const x2 = size / 2 + Math.cos(angle) * len, y2 = size / 2 + Math.sin(angle) * len;
    const flare = ctx.createLinearGradient(size / 2, size / 2, x2, y2);
    flare.addColorStop(0, 'rgba(255,255,255,0)');
    flare.addColorStop(0.5, `${mid}55`);
    flare.addColorStop(1, 'rgba(255,150,0,0)');
    ctx.strokeStyle = flare;
    ctx.lineWidth = 6 + rng() * 14;
    ctx.beginPath(); ctx.moveTo(size / 2, size / 2); ctx.lineTo(x2, y2); ctx.stroke();
  }
  return c;
}