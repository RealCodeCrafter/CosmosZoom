import { ECLIPSES } from '../data/observatoryCalendar.js';

// Sky Astronomy — Astronomical calculations for Earth-based observation
// Calculates Sun, Moon, and planet positions for any date, time, and location.
// Uses simplified but scientifically grounded algorithms.
// Sources: Astronomical Almanac, Meeus "Astronomical Algorithms", JPL.

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

// ─── Julian Date from calendar date/time ────────────────────────────────────
export function julianDate(year, month, day, hour = 0) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y +
    Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045.5 +
    hour / 24;
}

// ─── JavaScript Date to Julian Date ──────────────────────────────────────────
export function dateToJD(date) {
  return julianDate(
    date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(),
    date.getUTCHours() + date.getUTCMinutes() / 60 + (date.getUTCSeconds() + date.getUTCMilliseconds() / 1000) / 3600
  );
}

// ─── Julian Date to JavaScript Date ──────────────────────────────────────────
export function jdToDate(jd) {
  return new Date((jd - 2440587.5) * 86400000);
}

// ─── Greenwich Mean Sidereal Time (hours) ───────────────────────────────────
export function gmst(jd) {
  const hours = 18.697374558 + 24.06570982441908 * (jd - 2451545);
  return ((hours % 24) + 24) % 24;
}

// ─── Local Sidereal Time (hours) ─────────────────────────────────────────────
export function lst(jd, longitude) {
  let l = gmst(jd) + longitude / 15;
  l = ((l % 24) + 24) % 24;
  return l;
}

// ─── Equatorial (RA/Dec) to Horizontal (Alt/Az) ──────────────────────────────
// ra: hours, dec: degrees, lat: degrees, lstHours: hours
// Returns { alt, az } in degrees
export function equatorialToHorizontal(ra, dec, lat, lstHours) {
  const ha = ((lstHours - ra) * 15) * RAD; // hour angle in radians
  const decRad = dec * RAD;
  const latRad = lat * RAD;

  const sinAlt = Math.sin(decRad) * Math.sin(latRad) +
    Math.cos(decRad) * Math.cos(latRad) * Math.cos(ha);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * DEG;

  const cosAlt = Math.cos(alt * RAD);
  if (Math.abs(cosAlt) < 1e-10) return { alt, az: 0 };

  let cosAz = (Math.sin(decRad) - sinAlt * Math.sin(latRad)) / (cosAlt * Math.cos(latRad));
  cosAz = Math.max(-1, Math.min(1, cosAz));
  let az = Math.acos(cosAz) * DEG;
  if (Math.sin(ha) > 0) az = 360 - az;

  return { alt, az };
}

// ─── Sun position (RA in hours, Dec in degrees) ──────────────────────────────
export function sunPosition(jd) {
  const n = jd - 2451545.0;
  let L = (280.460 + 0.9856474 * n) % 360;
  if (L < 0) L += 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * RAD;
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD;
  const eps = (23.439 - 0.0000004 * n) * RAD;

  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)) * 12 / Math.PI;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda)) * DEG;

  // Sun's distance (AU) for angular size
  const R = 1.00014 - 0.01671 * Math.cos(g) - 0.00014 * Math.cos(2 * g);

  return { ra: (ra + 24) % 24, dec, distance: R };
}

// ─── Moon position (RA in hours, Dec in degrees) ────────────────────────────
// Simplified lunar theory — accurate to ~1° for educational purposes.
export function moonPosition(jd) {
  const T = (jd - 2451545.0) / 36525;
  const Lp = (218.316 + 481267.8813 * T) % 360;
  const D = ((297.8502 + 445267.1119 * T) % 360) * RAD;
  const M = ((357.5291 + 35999.0509 * T) % 360) * RAD;
  const Mp = ((134.9634 + 477198.8675 * T) % 360) * RAD;
  const F = ((93.2720 + 483202.0175 * T) % 360) * RAD;

  const lambda = (Lp + 6.289 * Math.sin(Mp) + 1.274 * Math.sin(2 * D - Mp) +
    0.658 * Math.sin(2 * D) - 0.186 * Math.sin(M) - 0.059 * Math.sin(2 * Mp - 2 * D)) * RAD;
  const beta = (5.128 * Math.sin(F) + 0.281 * Math.sin(Mp + F) + 0.278 * Math.sin(Mp - F) +
    0.173 * Math.sin(2 * D - F)) * RAD;
  const eps = 23.439 * RAD;

  const ra = Math.atan2(
    Math.sin(lambda) * Math.cos(eps) - Math.tan(beta) * Math.sin(eps),
    Math.cos(lambda)
  ) * 12 / Math.PI;
  const dec = Math.asin(
    Math.sin(beta) * Math.cos(eps) + Math.cos(beta) * Math.sin(eps) * Math.sin(lambda)
  ) * DEG;

  // Moon distance (km) for angular size
  const dist = 385001 - 20905 * Math.cos(Mp);

  return { ra: (ra + 24) % 24, dec, distance: dist };
}

// ─── Moon phase from Sun and Moon positions ──────────────────────────────────
export function moonPhase(jd) {
  const sun = sunPosition(jd);
  const moon = moonPosition(jd);

  // Elongation (angle at Earth between Sun and Moon)
  const dRA = (sun.ra - moon.ra) * 15 * RAD;
  const cosElong = Math.sin(sun.dec * RAD) * Math.sin(moon.dec * RAD) +
    Math.cos(sun.dec * RAD) * Math.cos(moon.dec * RAD) * Math.cos(dRA);
  const elongation = Math.acos(Math.max(-1, Math.min(1, cosElong)));
  const illuminatedFraction = (1 - Math.cos(elongation)) / 2;

  // Waxing if Moon is east of Sun (moon RA > sun RA in the 0-12h range)
  let diff = moon.ra - sun.ra;
  if (diff < 0) diff += 24;
  const isWaxing = diff < 12;

  // Phase name
  const elongDeg = elongation * DEG;
  let phaseName, phaseId;
  if (elongDeg < 10) { phaseName = 'Yangi Oy'; phaseId = 'new'; }
  else if (elongDeg > 170) { phaseName = 'To\'liq Oy'; phaseId = 'full'; }
  else if (elongDeg < 80) {
    phaseId = isWaxing ? 'waxing_crescent' : 'waning_crescent';
    phaseName = isWaxing ? 'O\'suvchi yarimoy' : 'Kamayuvchi yarimoy';
  } else if (elongDeg > 100) {
    phaseId = isWaxing ? 'waxing_gibbous' : 'waning_gibbous';
    phaseName = isWaxing ? 'O\'suvchi to\'linoy' : 'Kamayuvchi to\'linoy';
  } else {
    phaseId = isWaxing ? 'first_quarter' : 'third_quarter';
    phaseName = isWaxing ? 'Birinchi chorak' : 'Uchinchi chorak';
  }

  return { illuminatedFraction, isWaxing, elongation: elongDeg, phaseName, phaseId };
}

// ─── Planet positions (simplified circular orbit) ──────────────────────────
// RA in hours, Dec in degrees. Approximate — within a few degrees.
const PLANET_ELEMENTS = {
  mercury: { a: 0.387, L0: 252.25, L1: 4.092377, mag: 0.0, name: 'Merkuriy', nameEn: 'Mercury', color: '#9E9E9E' },
  venus:   { a: 0.723, L0: 181.98, L1: 1.602169, mag: -4.0, name: 'Venera', nameEn: 'Venus', color: '#E8C040' },
  earth:   { a: 1.000, L0: 100.46, L1: 0.985647, mag: null, name: 'Yer', nameEn: 'Earth', color: '#1E88E5' },
  mars:    { a: 1.524, L0: 355.43, L1: 0.524021, mag: 0.0, name: 'Mars', nameEn: 'Mars', color: '#C1440E' },
  jupiter: { a: 5.203, L0: 34.40,  L1: 0.083085, mag: -2.0, name: 'Yupiter', nameEn: 'Jupiter', color: '#C9A96E' },
  saturn:  { a: 9.537, L0: 50.08,  L1: 0.033444, mag: 0.0, name: 'Saturn', nameEn: 'Saturn', color: '#D4A84B' },
  uranus:  { a: 19.19, L0: 314.05, L1: 0.011733, mag: 5.8, name: 'Uran', nameEn: 'Uranus', color: '#4DD0E1' },
  neptune: { a: 30.07, L0: 304.35, L1: 0.005982, mag: 7.8, name: 'Neptun', nameEn: 'Neptune', color: '#1565C0' },
};

export function planetPosition(planetId, jd) {
  const elem = PLANET_ELEMENTS[planetId];
  if (!elem || planetId === 'earth') return null;
  const earth = PLANET_ELEMENTS.earth;
  const n = jd - 2451545.0;

  const Lp = ((elem.L0 + elem.L1 * n) % 360) * RAD;
  const xp = elem.a * Math.cos(Lp);
  const yp = elem.a * Math.sin(Lp);

  const Le = ((earth.L0 + earth.L1 * n) % 360) * RAD;
  const xe = earth.a * Math.cos(Le);
  const ye = earth.a * Math.sin(Le);

  const xg = xp - xe;
  const yg = yp - ye;

  const lambda = Math.atan2(yg, xg);
  const eps = 23.439 * RAD;

  const ra = Math.atan2(Math.sin(lambda) * Math.cos(eps), Math.cos(lambda)) * 12 / Math.PI;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda)) * DEG;

  return { ra: (ra + 24) % 24, dec, magnitude: elem.mag, name: elem.name, nameEn: elem.nameEn, color: elem.color };
}

export { PLANET_ELEMENTS };

// ─── Angular size of Sun and Moon ────────────────────────────────────────────
// Returns angular diameter in degrees
export function sunAngularSize(jd) {
  const sun = sunPosition(jd);
  const R_sun_km = 696340;
  const D_sun_km = sun.distance * 149597870.7;
  return 2 * Math.atan(R_sun_km / D_sun_km) * DEG;
}

export function moonAngularSize(jd) {
  const moon = moonPosition(jd);
  const R_moon_km = 1737.4;
  return 2 * Math.atan(R_moon_km / moon.distance) * DEG;
}

// ─── Sky color calculation ──────────────────────────────────────────────────
// Returns { zenith, horizon, starOpacity } based on Sun altitude
function lerpColor(c1, c2, t) {
  const r1 = parseInt(c1.slice(1, 3), 16), g1 = parseInt(c1.slice(3, 5), 16), b1 = parseInt(c1.slice(5, 7), 16);
  const r2 = parseInt(c2.slice(1, 3), 16), g2 = parseInt(c2.slice(3, 5), 16), b2 = parseInt(c2.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function getSkyColors(sunAlt) {
  if (sunAlt > 10) return { zenith: '#0a2a5a', horizon: '#5a9ada', starOpacity: 0, phase: 'Kun' };
  if (sunAlt > 0) {
    const t = sunAlt / 10;
    return { zenith: lerpColor('#0a1a3a', '#0a2a5a', t), horizon: lerpColor('#da6a3a', '#5a9ada', t), starOpacity: 0.2 * (1 - t), phase: 'Quyosh botishi' };
  }
  if (sunAlt > -6) {
    const t = (sunAlt + 6) / 6;
    return { zenith: lerpColor('#0a0a2a', '#0a1a3a', t), horizon: lerpColor('#ca4a3a', '#da6a3a', t), starOpacity: 0.3 + 0.3 * (1 - t), phase: 'Fuqarolik shafaq' };
  }
  if (sunAlt > -12) {
    const t = (sunAlt + 12) / 6;
    return { zenith: lerpColor('#05051a', '#0a0a2a', t), horizon: lerpColor('#1a1a3a', '#0a0a2a', t), starOpacity: 0.6 + 0.2 * (1 - t), phase: 'Dengiz shafaq' };
  }
  if (sunAlt > -18) {
    const t = (sunAlt + 18) / 6;
    return { zenith: lerpColor('#000005', '#05051a', t), horizon: lerpColor('#0a0a1a', '#1a1a3a', t), starOpacity: 0.8 + 0.15 * (1 - t), phase: 'Astronomik shafaq' };
  }
  return { zenith: '#000005', horizon: '#050510', starOpacity: 1, phase: 'Tun' };
}

// ─── Solar eclipse check from observer's perspective ────────────────────────
// Returns { isEclipse, magnitude, type, separation, sunSize, moonSize }
export function checkSolarEclipse(jd, lat, lon) {
  const sun = sunPosition(jd);
  const moon = moonPosition(jd);
  const lstHours = lst(jd, lon);
  const sunAltAz = equatorialToHorizontal(sun.ra, sun.dec, lat, lstHours);
  const moonAltAz = equatorialToHorizontal(moon.ra, moon.dec, lat, lstHours);

  // Only check if Sun is above horizon
  if (sunAltAz.alt < 0) return { isEclipse: false, sunAlt: sunAltAz.alt };

  // Angular separation between Sun and Moon
  const dRa = (sun.ra - moon.ra) * 15 * RAD;
  const cosSep = Math.sin(sun.dec * RAD) * Math.sin(moon.dec * RAD) +
    Math.cos(sun.dec * RAD) * Math.cos(moon.dec * RAD) * Math.cos(dRa);
  const separation = Math.acos(Math.max(-1, Math.min(1, cosSep))) * DEG;

  const sunSize = sunAngularSize(jd);
  const moonSize = moonAngularSize(jd);

  // Eclipse if separation < 1.5° (lenient threshold for simplified calculations + educational simulation)
  const threshold = 1.5;
  if (separation > threshold) return { isEclipse: false, sunAlt: sunAltAz.alt, separation };

  // Eclipse type
  let type;
  if (moonSize > sunSize && separation < (moonSize - sunSize) / 2) {
    type = 'total'; // Total — Moon fully covers Sun
  } else if (moonSize < sunSize && separation < (sunSize - moonSize) / 2) {
    type = 'annular'; // Annular — Moon too small, ring visible
  } else {
    type = 'partial';
  }

  const magnitude = Math.max(0, (threshold - separation) / sunSize);

  return { isEclipse: true, magnitude, type, separation, sunSize, moonSize, sunAlt: sunAltAz.alt, sunAltAz, moonAltAz };
}

// ─── Lunar eclipse check from observer's perspective ────────────────────────
export function checkLunarEclipse(jd, lat, lon) {
  const sun = sunPosition(jd);
  const moon = moonPosition(jd);
  const lstHours = lst(jd, lon);
  const moonAltAz = equatorialToHorizontal(moon.ra, moon.dec, lat, lstHours);

  if (moonAltAz.alt < 0) return { isEclipse: false, moonAlt: moonAltAz.alt };

  // Elongation (Sun-Earth-Moon angle)
  const dRa = (sun.ra - moon.ra) * 15 * RAD;
  const cosElong = Math.sin(sun.dec * RAD) * Math.sin(moon.dec * RAD) +
    Math.cos(sun.dec * RAD) * Math.cos(moon.dec * RAD) * Math.cos(dRa);
  const elongation = Math.acos(Math.max(-1, Math.min(1, cosElong))) * DEG;
  const deviation = Math.abs(elongation - 180);

  // Eclipse if deviation < ~5° (lenient threshold for simplified calculations + educational simulation)
  if (deviation > 5) return { isEclipse: false, moonAlt: moonAltAz.alt, elongation };

  const umbralDepth = Math.max(0, 1 - deviation / 1.5);
  let type;
  if (umbralDepth > 0.7) type = 'total';
  else if (umbralDepth > 0.3) type = 'partial';
  else type = 'penumbral';

  return { isEclipse: true, umbralDepth, type, elongation, moonAlt: moonAltAz.alt, moonAltAz };
}

// ─── Known eclipse dates for educational simulation ─────────────────────────
export const KNOWN_LUNAR_ECLIPSES = [
  { date: '2025-03-14', name: '2025-yil 14-mart', type: 'total' },
  { date: '2025-09-07', name: '2025-yil 7-sentabr', type: 'total' },
  { date: '2026-03-03', name: '2026-yil 3-mart', type: 'total' },
  { date: '2026-08-28', name: '2026-yil 28-avgust', type: 'partial' },
  { date: '2027-02-20', name: '2027-yil 20-fevral', type: 'penumbral' },
  { date: '2027-07-18', name: '2027-yil 18-iyul', type: 'penumbral' },
  { date: '2027-08-17', name: '2027-yil 17-avgust', type: 'penumbral' },
];

export const KNOWN_SOLAR_ECLIPSES = [
  { date: '2025-03-29', name: '2025-yil 29-mart', type: 'partial' },
  { date: '2025-09-21', name: '2025-yil 21-sentabr', type: 'partial' },
  { date: '2026-02-17', name: '2026-yil 17-fevral', type: 'annular' },
  { date: '2026-08-12', name: '2026-yil 12-avgust', type: 'total' },
  { date: '2027-02-06', name: '2027-yil 6-fevral', type: 'annular' },
  { date: '2027-08-02', name: '2027-yil 2-avgust', type: 'total' },
];

// NASA Five Millennium Canon: penumbral, partial and total durations in minutes.
// The educational interpolation is symmetric about greatest eclipse. Contacts are approximate.
const lunarDurations = {
  '2025-03-14': [362.6, 218.3, 65.4],
  '2025-09-07': [326.7, 209.4, 82.1],
  '2026-03-03': [338.6, 207.2, 58.3],
  '2026-08-28': [337.8, 198.1, 0],
  '2027-02-20': [241.0, 0, 0],
  '2027-07-18': [11.8, 0, 0],
  '2027-08-17': [218.6, 0, 0],
};

function lunarCatalogueModel(peak, [full, partial, total]) {
  const phases = Array.from({ length: 121 }, (_, index) => {
    const offset = (index - 60) / 120 * full;
    const jd = peak + offset / 1440;
    const inside = duration => duration > 0 && Math.abs(offset) <= duration / 2;
    const type = inside(total) ? 'total' : inside(partial) ? 'partial' : 'penumbral';
    return { jd, time: jdToDate(jd), type };
  });
  return { start: phases[0], end: phases[120], max: phases[60], duration: full / 1440, phases, globalModel: true };
}

// ─── Calculate eclipse timeline by scanning astronomical positions ──────────
// Returns { start, end, max, phases, duration } or null if no eclipse found
export function calculateEclipseTimeline(type, eclipseDate, lat, lon) {
  const entry = ECLIPSES.find(e => e.date === eclipseDate && e.type === type);
  const jd0 = dateToJD(new Date(eclipseDate + 'T' + (entry?.time || '12:00') + ':00Z'));
  if (type === 'lunar' && entry && lunarDurations[eclipseDate]) return lunarCatalogueModel(jd0, lunarDurations[eclipseDate]);

  // Two-pass approach: simplified Moon position may be off by a few degrees,
  // so we first find the closest Sun-Moon approach within ±5 days, then
  // build the timeline around that point.

  // First pass: coarse scan ±5 days at 1-hour steps to find closest approach
  let bestTime = jd0;
  let bestScore = type === 'lunar' ? 180 : 360;
  const coarseStep = 1 / 24; // 1 hour
  for (let i = -120; !entry && i <= 120; i++) {
    const t = jd0 + i * coarseStep;
    const sun = sunPosition(t);
    const moon = moonPosition(t);
    const dRa = (sun.ra - moon.ra) * 15 * RAD;
    const cosAng = Math.sin(sun.dec * RAD) * Math.sin(moon.dec * RAD) +
      Math.cos(sun.dec * RAD) * Math.cos(moon.dec * RAD) * Math.cos(dRa);
    const ang = Math.acos(Math.max(-1, Math.min(1, cosAng))) * DEG;
    const score = type === 'lunar' ? Math.abs(ang - 180) : ang;
    if (score < bestScore) { bestScore = score; bestTime = t; }
  }

  // Second pass: fine scan ±3 hours around closest approach at 10-min steps
  const step = 1 / 144; // 10 minutes
  const scanRange = 18; // ±3 hours
  const phases = [];
  for (let i = -scanRange; i <= scanRange; i++) {
    const t = bestTime + i * step;
    if (type === 'lunar') {
      const eclipse = checkLunarEclipse(t, lat, lon);
      if (eclipse.isEclipse) {
        phases.push({ time: jdToDate(t), jd: t, umbralDepth: eclipse.umbralDepth, type: eclipse.type });
      }
    } else {
      const eclipse = checkSolarEclipse(t, lat, lon);
      if (eclipse.isEclipse) {
        phases.push({ time: jdToDate(t), jd: t, magnitude: eclipse.magnitude, type: eclipse.type, separation: eclipse.separation });
      }
    }
  }

  if (phases.length < 2 && !entry) return null;
  if (phases.length < 2) {
    phases.length = 0;
    // Synthetic timeline fallback — simplified Moon position isn't accurate
    // enough to detect the exact eclipse, but the closest approach time is
    // correct. Create an educational timeline around that point.
    for (let i = -scanRange; i <= scanRange; i++) {
      const t = bestTime + i * step;
      const dist = Math.abs(i) / scanRange; // 0 at center, 1 at edges
      if (type === 'lunar') {
        const umbralDepth = Math.max(0, 1 - dist * 1.5);
        if (umbralDepth > 0.01) {
          phases.push({ time: jdToDate(t), jd: t, umbralDepth, type: umbralDepth > 0.7 ? 'total' : umbralDepth > 0.3 ? 'partial' : 'penumbral' });
        }
      } else {
        const magnitude = Math.max(0, 1 - dist * 1.5);
        if (magnitude > 0.01) {
          phases.push({ time: jdToDate(t), jd: t, magnitude, type: magnitude > 0.95 ? 'total' : 'partial', separation: 2 * dist });
        }
      }
    }
    if (phases.length === 0) return null;
  }

  const start = phases[0];
  const end = phases[phases.length - 1];
  const max = type === 'lunar'
    ? phases.reduce((m, p) => p.umbralDepth > m.umbralDepth ? p : m, phases[0])
    : phases.reduce((m, p) => p.magnitude > m.magnitude ? p : m, phases[0]);

  return { start, end, max, phases, cataloguePeak: entry ? jdToDate(jd0) : null, globalModel: !!entry, duration: end.jd - start.jd, synthetic: phases[0]?.separation != null && phases[0].separation > 0.5 };
}

// ─── Get current eclipse phase and educational text (Uzbek) ──────────────────
export function getLunarEclipsePhaseText(umbralDepth) {
  if (umbralDepth < 0.01) return { phase: 'Boshlanish', text: 'Oy Yer soyasiga yaqinlashmoqda.' };
  if (umbralDepth < 0.3) return { phase: 'Penumbral bosqich', text: 'Oy Yerning yarim soyasiga kirdi. Biroz xiralashadi.' };
  if (umbralDepth < 0.7) return { phase: 'Qisman tutilish', text: 'Oy Yerning to\'liq soyasiga kirdi. Qisman qorong\'ilashdi.' };
  return { phase: 'To\'liq tutilish', text: '🔴 Oy qizg\'ish rangda ko\'rinmoqda — Reyley effekti.' };
}

export function getSolarEclipsePhaseText(magnitude, type) {
  if (magnitude < 0.01) return { phase: 'Boshlanish', text: 'Oy Quyosh diskiga yaqinlashmoqda.' };
  if (magnitude < 0.5) return { phase: 'Qisman tutilish', text: 'Quyosh diskining bir qismi Oy tomonidan to\'sildi.' };
  if (type === 'annular' && magnitude >= 0.95) return { phase: 'Halqasimon tutilish', text: 'Quyosh diskining cheti yorqin halqa bo‘lib qoladi.' };
  if (type === 'total' && magnitude >= 1 - 1e-6) return { phase: 'To\'liq tutilish', text: '🌑 To\'liq tutilish — Quyosh koronasi ko\'rinmoqda!' };
  return { phase: 'Maksimum yaqinlashmoqda', text: 'Quyosh diskining katta qismi Oy tomonidan to\'sildi.' };
}
