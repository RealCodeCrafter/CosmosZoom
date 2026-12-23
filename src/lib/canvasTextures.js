import * as THREE from 'three';

// ─── Canvas helpers ───────────────────────────────────────────────────────────
export function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  return c;
}

export function canvasToTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// ─── Solar System Body Textures ───────────────────────────────────────────────
export function createSunTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
  g.addColorStop(0,   '#ffffff');
  g.addColorStop(0.15,'#fff5a0');
  g.addColorStop(0.4, '#FFD700');
  g.addColorStop(0.7, '#FF8C00');
  g.addColorStop(0.9, '#FF4500');
  g.addColorStop(1,   '#cc2200');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);

  // Seeded RNG for deterministic solar surface
  let seed = 98765;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // Convection granulation cells
  for (let i = 0; i < 4000; i++) {
    const x = rng() * size, y = rng() * size;
    const r = 2 + rng() * 8;
    const bright = rng() > 0.4;
    const cg = ctx.createRadialGradient(x, y, 0, x, y, r);
    if (bright) {
      cg.addColorStop(0, 'rgba(255,255,200,0.3)');
      cg.addColorStop(1, 'rgba(255,200,50,0)');
    } else {
      cg.addColorStop(0, 'rgba(200,80,0,0.25)');
      cg.addColorStop(1, 'rgba(150,40,0,0)');
    }
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Sunspots
  for (let i = 0; i < 4; i++) {
    const x = size * (0.2 + rng() * 0.6), y = size * (0.2 + rng() * 0.6), r = 8 + rng() * 18;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, r);
    sg.addColorStop(0, 'rgba(80,30,0,0.8)');
    sg.addColorStop(0.5, 'rgba(120,50,0,0.4)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Coronal flares
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + rng() * 0.3;
    const x2 = size/2 + Math.cos(angle) * size * 0.55;
    const y2 = size/2 + Math.sin(angle) * size * 0.55;
    const flare = ctx.createLinearGradient(size/2, size/2, x2, y2);
    flare.addColorStop(0, 'rgba(255,255,100,0.0)');
    flare.addColorStop(0.4, 'rgba(255,200,50,0.2)');
    flare.addColorStop(1, 'rgba(255,150,0,0)');
    ctx.strokeStyle = flare;
    ctx.lineWidth = 12 + rng() * 20;
    ctx.beginPath(); ctx.moveTo(size/2, size/2); ctx.lineTo(x2, y2); ctx.stroke();
  }
  return c;
}

export function createEarthTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = 31415;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  ctx.fillStyle = '#1565C0'; ctx.fillRect(0, 0, size, size);
  const atmo = ctx.createLinearGradient(0, 0, 0, size);
  atmo.addColorStop(0, 'rgba(100,180,255,0.3)');
  atmo.addColorStop(0.5, 'rgba(20,80,180,0.1)');
  atmo.addColorStop(1, 'rgba(0,30,80,0.4)');
  ctx.fillStyle = atmo; ctx.fillRect(0, 0, size, size);
  // Continents — green landmasses
  ctx.fillStyle = '#2E7D32';
  const continents = [[180,180,120,80],[280,160,90,70],[360,170,100,80],[390,280,60,40],[230,80,70,30],[250,310,50,25]];
  for (const [x, y, w, h] of continents) {
    ctx.beginPath(); ctx.ellipse(x, y, w, h, rng()*0.5, 0, Math.PI*2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(x+(rng()-0.5)*w*1.2, y+(rng()-0.5)*h*1.2, 5+rng()*20, 5+rng()*15, 0, 0, Math.PI*2);
      ctx.fill();
    }
  }
  // Mountain ranges — brown on continents
  ctx.fillStyle = 'rgba(120,90,50,0.4)';
  for (let i = 0; i < 15; i++) {
    const x = rng()*size, y = rng()*size;
    ctx.beginPath(); ctx.ellipse(x, y, 8+rng()*20, 3+rng()*8, rng()*Math.PI, 0, Math.PI*2); ctx.fill();
  }
  // Cloud cover
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 40; i++) {
    const cx = rng()*size, cy = rng()*size;
    ctx.beginPath(); ctx.ellipse(cx, cy, 30+rng()*80, 10+rng()*25, rng(), 0, Math.PI*2); ctx.fill();
  }
  // Polar ice caps
  ctx.fillStyle = 'rgba(230,240,255,0.85)';
  ctx.beginPath(); ctx.ellipse(size/2, 0, size*0.45, size*0.12, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size/2, size, size*0.4, size*0.10, 0, 0, Math.PI*2); ctx.fill();
  return c;
}

export function createMarsTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = 16180;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const g = ctx.createRadialGradient(size*0.4, size*0.4, 0, size/2, size/2, size*0.7);
  g.addColorStop(0, '#D2691E'); g.addColorStop(0.5, '#C1440E'); g.addColorStop(1, '#8B2500');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  // Surface variation — dusty plains and dark regions
  for (let i = 0; i < 200; i++) {
    const x = rng()*size, y = rng()*size, r = 5+rng()*60;
    const tc = ctx.createRadialGradient(x,y,0,x,y,r);
    const bright = rng() > 0.5;
    tc.addColorStop(0, bright ? 'rgba(220,130,60,0.5)' : 'rgba(100,30,0,0.4)');
    tc.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tc; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  // Valles Marineris — giant canyon system
  ctx.strokeStyle = 'rgba(80,20,0,0.7)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(150,260); ctx.bezierCurveTo(220,255,320,270,400,260); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(155,268); ctx.bezierCurveTo(225,263,325,278,395,268); ctx.stroke();
  // Polar ice caps
  ctx.fillStyle = 'rgba(245,245,255,0.9)';
  ctx.beginPath(); ctx.ellipse(size/2, 15, size*0.3, size*0.06, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(size/2, size-15, size*0.2, size*0.05, 0, 0, Math.PI*2); ctx.fill();
  // Olympus Mons — largest volcano in Solar System
  const om = ctx.createRadialGradient(130, 190, 0, 130, 190, 40);
  om.addColorStop(0, 'rgba(200,100,50,0.8)'); om.addColorStop(0.5, 'rgba(180,80,30,0.4)'); om.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = om; ctx.beginPath(); ctx.arc(130,190,40,0,Math.PI*2); ctx.fill();
  // Impact craters
  for (let i = 0; i < 30; i++) {
    const x = rng()*size, y = rng()*size, r = 2+rng()*8;
    const cg = ctx.createRadialGradient(x,y,0,x,y,r);
    cg.addColorStop(0, 'rgba(60,20,0,0.6)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  return c;
}

export function createJupiterTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  // Seeded RNG for deterministic texture
  let seed = 13579;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  ctx.fillStyle = '#C9A96E'; ctx.fillRect(0, 0, size, size);
  const bands = [
    { y:0.05,h:0.06,color:'#8B6914'},{y:0.12,h:0.05,color:'#D4AA70'},{y:0.18,h:0.08,color:'#7B5A2C'},
    { y:0.27,h:0.06,color:'#C4944A'},{y:0.34,h:0.04,color:'#5C3D11'},{y:0.39,h:0.07,color:'#A67C52'},
    { y:0.47,h:0.05,color:'#8B6914'},{y:0.53,h:0.08,color:'#D4AA70'},{y:0.62,h:0.06,color:'#7B5A2C'},
    { y:0.69,h:0.04,color:'#C4944A'},{y:0.74,h:0.07,color:'#5C3D11'},{y:0.82,h:0.06,color:'#A67C52'},
    { y:0.89,h:0.05,color:'#8B6914'},{y:0.95,h:0.05,color:'#D4AA70'},
  ];
  for (const b of bands) {
    // Wavy band fill — simulates atmospheric turbulence
    for (let x = 0; x < size; x += 4) {
      const wave = Math.sin(x * 0.03 + rng() * 3) * b.h * size * 0.3;
      ctx.fillStyle = b.color;
      ctx.fillRect(x, b.y * size + wave, 5, b.h * size);
    }
    // Turbulent swirls at band boundaries
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = b.color;
    for (let x = 0; x < size; x += 20) {
      const wy = b.y * size + Math.sin(x * 0.05 + rng() * 4) * 6;
      ctx.beginPath();
      ctx.ellipse(x, wy, 12, 4, rng() * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Great Red Spot — detailed with swirl
  const grsX = 160, grsY = 310, grsRx = 50, grsRy = 30;
  for (let r = grsRx; r > 0; r -= 3) {
    const t = r / grsRx;
    const hue = `rgba(${200 - t*60}, ${40 + t*30}, ${0}, ${0.9 - t*0.1})`;
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.ellipse(grsX + Math.sin(r * 0.1) * 2, grsY, r, r * (grsRy/grsRx), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Storm vortices
  for (let i = 0; i < 8; i++) {
    const sx = rng()*size, sy = rng()*size, sr = 6+rng()*18;
    const sg = ctx.createRadialGradient(sx,sy,0,sx,sy,sr);
    const bright = rng() > 0.5;
    sg.addColorStop(0, bright ? 'rgba(255,220,180,0.6)' : 'rgba(120,70,20,0.5)');
    sg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(sx,sy,sr,sr*0.6,rng()*Math.PI,0,Math.PI*2); ctx.fill();
  }
  return c;
}

export function createSaturnTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = 97531;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0,'#C8A050'); g.addColorStop(0.25,'#E8C87A'); g.addColorStop(0.5,'#D4A84B'); g.addColorStop(0.75,'#C49040'); g.addColorStop(1,'#A87830');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  const bands = [[0.08,0.04,'#B8942A'],[0.15,0.03,'#F0D890'],[0.22,0.05,'#A88020'],[0.30,0.04,'#DEB855'],[0.38,0.03,'#987020'],[0.44,0.05,'#E8C870'],[0.52,0.04,'#B8942A'],[0.60,0.03,'#F0D880'],[0.67,0.05,'#A88020'],[0.75,0.04,'#DEB850'],[0.83,0.03,'#987020'],[0.89,0.05,'#E8C870'],[0.96,0.04,'#B8942A']];
  for (const [y, h, color] of bands) {
    for (let x = 0; x < size; x += 4) {
      const wave = Math.sin(x * 0.025 + rng() * 3) * h * size * 0.2;
      ctx.fillStyle = color;
      ctx.fillRect(x, y * size + wave, 5, h * size);
    }
  }
  return c;
}

export function createSaturnRingTexture() {
  const w = 512, h = 64;
  const c = makeCanvas(w); c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0,'rgba(180,160,120,0)'); g.addColorStop(0.05,'rgba(180,160,120,0.15)');
  g.addColorStop(0.10,'rgba(200,180,140,0.3)'); g.addColorStop(0.20,'rgba(220,200,160,0.55)');
  g.addColorStop(0.35,'rgba(240,220,180,0.85)'); g.addColorStop(0.45,'rgba(250,235,200,0.95)');
  g.addColorStop(0.50,'rgba(100,80,60,0.15)'); g.addColorStop(0.52,'rgba(230,210,170,0.88)');
  g.addColorStop(0.65,'rgba(220,200,160,0.75)'); g.addColorStop(0.78,'rgba(200,180,140,0.5)');
  g.addColorStop(0.88,'rgba(180,160,120,0.25)'); g.addColorStop(0.95,'rgba(160,140,100,0.1)');
  g.addColorStop(1.0,'rgba(140,120,80,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  let ringSeed = 84217;
  const ringRng = () => { ringSeed = (ringSeed * 16807) % 2147483647; return (ringSeed - 1) / 2147483646; };
  ctx.strokeStyle = 'rgba(255,240,200,0.12)';
  for (let i = 0; i < 30; i++) {
    const x = ringRng()*w; ctx.lineWidth = 0.5+ringRng()*1;
    ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke();
  }
  return c;
}

export function createVenusTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = 86420;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const g = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,'#FFE070'); g.addColorStop(0.4,'#F0C040'); g.addColorStop(0.8,'#D4A020'); g.addColorStop(1,'#B08010');
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
  // Swirling cloud bands — dense atmosphere
  for (let y = 0; y < size; y += 8) {
    const alpha = 0.1 + rng()*0.3;
    const cloudColor = rng() > 0.5 ? `rgba(255,230,100,${alpha})` : `rgba(200,160,40,${alpha*0.7})`;
    ctx.strokeStyle = cloudColor;
    ctx.lineWidth = 4 + rng()*12;
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x < size; x += 12) {
      ctx.lineTo(x, y + Math.sin(x*0.03 + rng()*2) * 15 + Math.cos(x*0.01) * 8);
    }
    ctx.stroke();
  }
  // Vortices
  for (let i = 0; i < 4; i++) {
    const cx = rng()*size, cy = rng()*size, r = 15+rng()*30;
    const vg = ctx.createRadialGradient(cx,cy,0,cx,cy,r);
    vg.addColorStop(0,'rgba(255,240,150,0.4)'); vg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = vg; ctx.beginPath(); ctx.ellipse(cx,cy,r,r*0.5,rng()*Math.PI,0,Math.PI*2); ctx.fill();
  }
  return c;
}

export function createMercuryTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = 44444;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const g = ctx.createRadialGradient(size*0.4, size*0.35, 0, size/2, size/2, size*0.7);
  g.addColorStop(0, '#A0A0A0'); g.addColorStop(0.5, '#8C8C8C'); g.addColorStop(1, '#5A5A5A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  // Cratered surface — Mercury is heavily cratered like the Moon
  for (let i = 0; i < 150; i++) {
    const x = rng()*size, y = rng()*size, r = 3+rng()*30;
    const cg = ctx.createRadialGradient(x-r*0.3, y-r*0.3, 0, x, y, r);
    cg.addColorStop(0,'rgba(50,50,50,0.8)'); cg.addColorStop(0.6,'rgba(100,100,100,0.4)');
    cg.addColorStop(0.9,'rgba(160,160,160,0.5)'); cg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  }
  // Rays from major impacts
  for (let i = 0; i < 3; i++) {
    const cx = rng()*size, cy = rng()*size;
    ctx.strokeStyle = 'rgba(200,200,200,0.15)';
    for (let r = 0; r < 12; r++) {
      const angle = (r / 12) * Math.PI * 2 + rng() * 0.3;
      const len = 30 + rng() * 60;
      ctx.lineWidth = 1 + rng() * 2;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
      ctx.stroke();
    }
  }
  return c;
}

export function createMoonTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = 77777;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const g = ctx.createRadialGradient(size*0.4, size*0.35, 0, size/2, size/2, size*0.7);
  g.addColorStop(0, '#B0B0B0'); g.addColorStop(0.5, '#9E9E9E'); g.addColorStop(1, '#6A6A6A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  // Lunar maria — dark basaltic plains
  const mares = [[200,200,100,80],[300,150,70,60],[150,350,80,60],[350,320,60,50],[120,180,50,40]];
  for (const [x, y, w, h] of mares) {
    const mg = ctx.createRadialGradient(x, y, 0, x, y, w);
    mg.addColorStop(0, 'rgba(70,70,70,0.7)'); mg.addColorStop(0.7, 'rgba(90,90,90,0.4)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(x, y, w, h, rng()*0.5, 0, Math.PI*2); ctx.fill();
  }
  // Craters — heavily cratered surface
  for (let i = 0; i < 120; i++) {
    const x = rng()*size, y = rng()*size, r = 3+rng()*25;
    const cg = ctx.createRadialGradient(x-r*0.3, y-r*0.3, 0, x, y, r);
    cg.addColorStop(0,'rgba(50,50,50,0.7)'); cg.addColorStop(0.7,'rgba(120,120,120,0.3)');
    cg.addColorStop(0.9,'rgba(210,210,210,0.5)'); cg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  }
  // Tycho-like bright ray craters
  for (let i = 0; i < 2; i++) {
    const cx = rng()*size, cy = rng()*size;
    ctx.strokeStyle = 'rgba(220,220,220,0.2)';
    for (let r = 0; r < 16; r++) {
      const angle = (r / 16) * Math.PI * 2 + rng() * 0.2;
      const len = 40 + rng() * 80;
      ctx.lineWidth = 1 + rng() * 2;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
      ctx.stroke();
    }
  }
  return c;
}

function createIceGiantTexture(color1, color2, seedBase) {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = seedBase || 11111;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const g = ctx.createRadialGradient(size*0.4,size*0.35,0,size/2,size/2,size*0.6);
  g.addColorStop(0,color1); g.addColorStop(0.6,color2); g.addColorStop(1,'#0a1a2a');
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
  // Methane cloud bands — subtle latitudinal stripes with turbulence
  for (let y = 0; y < size; y += 12) {
    const alpha = 0.04 + rng() * 0.08;
    ctx.fillStyle = `rgba(200,230,255,${alpha})`;
    for (let x = 0; x < size; x += 6) {
      const wave = Math.sin(x * 0.02 + rng() * 2) * 4;
      ctx.fillRect(x, y + wave, 8, 4 + rng() * 8);
    }
  }
  // Dark storm vortices
  for (let i = 0; i < 3; i++) {
    const x = rng() * size, y = rng() * size, r = 15 + rng() * 25;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, r);
    sg.addColorStop(0, 'rgba(0,10,40,0.5)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  // Bright cirrus clouds
  for (let i = 0; i < 8; i++) {
    const x = rng() * size, y = rng() * size, r = 8 + rng() * 20;
    const cg = ctx.createRadialGradient(x, y, 0, x, y, r);
    cg.addColorStop(0, 'rgba(220,240,255,0.3)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

export function createNeptuneTexture() { return createIceGiantTexture('#1565C0', '#0D47A1', 22222); }
export function createUranusTexture() { return createIceGiantTexture('#4DD0E1', '#00838F', 33333); }

// Shared granulation renderer — adds surface detail to any star
function addStarGranulation(ctx, size, rng, coreColor, midColor) {
  // Convection cell granulation
  const cellCount = Math.floor(size * size / 80);
  for (let i = 0; i < cellCount; i++) {
    const x = rng() * size, y = rng() * size, r = 1 + rng() * 3;
    const bright = rng() > 0.6;
    ctx.fillStyle = bright
      ? `rgba(255,255,255,${0.06 + rng() * 0.12})`
      : `rgba(255,200,100,${0.04 + rng() * 0.08})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Bright flare spots
  for (let i = 0; i < 6; i++) {
    const x = rng() * size, y = rng() * size, r = 4 + rng() * 12;
    const fg = ctx.createRadialGradient(x, y, 0, x, y, r);
    fg.addColorStop(0, 'rgba(255,255,255,0.5)');
    fg.addColorStop(0.5, `${midColor}66`);
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Solar prominences — thin arcs near the limb
  for (let i = 0; i < 5; i++) {
    const angle = rng() * Math.PI * 2;
    const cx = size/2 + Math.cos(angle) * size * 0.42;
    const cy = size/2 + Math.sin(angle) * size * 0.42;
    const pr = 8 + rng() * 20;
    const pg = ctx.createRadialGradient(cx, cy, 0, cx, cy, pr);
    pg.addColorStop(0, `${midColor}99`);
    pg.addColorStop(0.5, `${coreColor}44`);
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.fill();
  }
}

export function createRedStarTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,'#ffeedd'); g.addColorStop(0.3,'#FF8050'); g.addColorStop(0.6,'#E03010'); g.addColorStop(0.85,'#A01000'); g.addColorStop(1,'#660000');
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
  // Seeded RNG for deterministic texture
  let seed = 12345;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  addStarGranulation(ctx, size, rng, '#ffddcc', '#FF6030');
  return c;
}
export function createBlueStarTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.2,'#ddeeff'); g.addColorStop(0.5,'#88BBff'); g.addColorStop(0.8,'#3377dd'); g.addColorStop(1,'#1122aa');
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
  let seed = 67890;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  addStarGranulation(ctx, size, rng, '#ffffff', '#ccddff');
  return c;
}
export function createYellowStarTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.2,'#fff8dd'); g.addColorStop(0.5,'#FFD040'); g.addColorStop(0.8,'#FF8800'); g.addColorStop(1,'#aa6600');
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
  let seed = 24680;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  addStarGranulation(ctx, size, rng, '#ffffff', '#fffacc');
  return c;
}

export function createPlutoTexture() {
  const size = 512;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  let seed = 55555;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // Base icy surface
  const g = ctx.createRadialGradient(size*0.4, size*0.35, 0, size/2, size/2, size*0.7);
  g.addColorStop(0, '#D4B896'); g.addColorStop(0.5, '#C4A882'); g.addColorStop(1, '#8A7050');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  // Tombaugh Regio — heart-shaped nitrogen ice plain
  ctx.fillStyle = 'rgba(245,240,225,0.85)';
  ctx.beginPath();
  ctx.ellipse(size*0.55, size*0.5, 70, 55, -0.3, 0, Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size*0.45, size*0.45, 35, 30, 0.4, 0, Math.PI*0.8);
  ctx.fill();
  // Water ice mountains — dark patches
  for (let i = 0; i < 12; i++) {
    const x = rng()*size, y = rng()*size, r = 5 + rng()*18;
    const mg = ctx.createRadialGradient(x, y, 0, x, y, r);
    mg.addColorStop(0, 'rgba(80,60,40,0.6)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  }
  // Tholin reddish-brown patches
  for (let i = 0; i < 20; i++) {
    const x = rng()*size, y = rng()*size, r = 8 + rng()*25;
    const tg = ctx.createRadialGradient(x, y, 0, x, y, r);
    tg.addColorStop(0, 'rgba(160,100,50,0.3)'); tg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  }
  // Impact craters
  for (let i = 0; i < 15; i++) {
    const x = rng()*size, y = rng()*size, r = 3 + rng()*12;
    const cg = ctx.createRadialGradient(x-r*0.3, y-r*0.3, 0, x, y, r);
    cg.addColorStop(0, 'rgba(60,50,35,0.7)'); cg.addColorStop(0.7, 'rgba(120,100,75,0.3)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
  }
  return c;
}

export function createGenericColorTexture(hexColor) {
  const size = 128;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const r = parseInt(hexColor.slice(1,3),16), g2 = parseInt(hexColor.slice(3,5),16), b = parseInt(hexColor.slice(5,7),16);
  const gr = ctx.createRadialGradient(size*0.4,size*0.4,0,size/2,size/2,size*0.6);
  gr.addColorStop(0,`rgba(${Math.min(r+80,255)},${Math.min(g2+80,255)},${Math.min(b+80,255)},1)`);
  gr.addColorStop(0.5,hexColor);
  gr.addColorStop(1,`rgba(${Math.max(r-60,0)},${Math.max(g2-60,0)},${Math.max(b-60,0)},1)`);
  ctx.fillStyle = gr; ctx.fillRect(0,0,size,size);
  return c;
}

// ─── Glow Sprites ─────────────────────────────────────────────────────────────
export function createSunGlowSprite(radius) {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,'rgba(255,255,220,1.0)'); g.addColorStop(0.15,'rgba(255,220,100,0.9)');
  g.addColorStop(0.35,'rgba(255,160,30,0.6)'); g.addColorStop(0.6,'rgba(255,100,0,0.25)');
  g.addColorStop(0.85,'rgba(255,60,0,0.08)'); g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map:tex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(radius*6, radius*6, 1);
  return sprite;
}

export function createGlowSprite(obj, radius) {
  const size = 128;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const glowColor = obj.glowColor || '#3B82F6';
  const g = ctx.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0, glowColor + 'FF'); g.addColorStop(0.3, glowColor + '88');
  g.addColorStop(0.7, glowColor + '33'); g.addColorStop(1, glowColor + '00');
  ctx.fillStyle = g; ctx.fillRect(0,0,size,size);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map:tex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, opacity:0.4 });
  const sprite = new THREE.Sprite(mat);
  const s = radius * 2.5;
  sprite.scale.set(s, s, 1);
  return sprite;
}