// Astronomical Events — Event type definitions and meteor shower catalog
// Sources: NASA, IMO (International Meteor Organization), JPL
// Scientific data for meteor showers, eclipse geometry, and comet activity.

// ─── Event Type Definitions ─────────────────────────────────────────────────
export const EVENT_TYPES = {
  SOLAR_ECLIPSE: {
    id: 'solar_eclipse',
    name: 'Solar Eclipse',
    icon: '🌑',
    geometry: 'Sun → Moon → Earth',
    description: 'The Moon passes between the Sun and Earth, casting a shadow on Earth\'s surface. The umbra produces totality; the penumbra produces a partial eclipse.',
    phases: [
      { id: 'pre', name: 'Pre-Eclipse' },
      { id: 'partial', name: 'Partial' },
      { id: 'totality', name: 'Totality' },
      { id: 'partial_end', name: 'Partial' },
      { id: 'end', name: 'End' },
    ],
    scientificStatus: 'calculated',
  },
  LUNAR_ECLIPSE: {
    id: 'lunar_eclipse',
    name: 'Lunar Eclipse',
    icon: '🌕',
    geometry: 'Sun → Earth → Moon',
    description: 'Earth passes between the Sun and Moon, casting its shadow on the Moon. During totality, the Moon may appear reddish due to Rayleigh scattering of sunlight through Earth\'s atmosphere.',
    phases: [
      { id: 'penumbra', name: 'Penumbra' },
      { id: 'umbra_entry', name: 'Umbra Entry' },
      { id: 'totality', name: 'Totality' },
      { id: 'umbra_exit', name: 'Umbra Exit' },
      { id: 'penumbra_exit', name: 'Penumbra Exit' },
    ],
    scientificStatus: 'calculated',
  },
  MOON_PHASE: {
    id: 'moon_phase',
    name: 'Moon Phases',
    icon: '🌓',
    geometry: 'Sun – Earth – Moon angle',
    description: 'The Moon\'s illuminated portion changes as it orbits Earth, determined by the Sun-Earth-Moon angle. Phases: New, Waxing Crescent, First Quarter, Waxing Gibbous, Full, Waning Gibbous, Third Quarter, Waning Crescent.',
    phases: [
      { id: 'new', name: 'New Moon' },
      { id: 'waxing_crescent', name: 'Waxing Crescent' },
      { id: 'first_quarter', name: 'First Quarter' },
      { id: 'waxing_gibbous', name: 'Waxing Gibbous' },
      { id: 'full', name: 'Full Moon' },
      { id: 'waning_gibbous', name: 'Waning Gibbous' },
      { id: 'third_quarter', name: 'Third Quarter' },
      { id: 'waning_crescent', name: 'Waning Crescent' },
    ],
    scientificStatus: 'calculated',
  },
  METEOR_SHOWER: {
    id: 'meteor_shower',
    name: 'Meteor Shower',
    icon: '☄️',
    geometry: 'Earth → meteoroid stream → atmosphere',
    description: 'When Earth passes through the debris trail left by a comet or asteroid, meteoroids enter the atmosphere at high speed, producing luminous trails. Meteors appear to radiate from a common radiant point.',
    phases: [
      { id: 'approach', name: 'Stream Approach' },
      { id: 'entry', name: 'Atmospheric Entry' },
      { id: 'peak', name: 'Peak Activity' },
      { id: 'fade', name: 'Fade' },
    ],
    scientificStatus: 'calculated',
  },
  PLANETARY_TRANSIT: {
    id: 'planetary_transit',
    name: 'Planetary Transit',
    icon: '☿️',
    geometry: 'Sun → Planet → Observer (Earth)',
    description: 'When Mercury or Venus passes between Earth and the Sun, the planet appears as a small dark dot crossing the solar disk. Transits are rare and follow predictable cycles.',
    phases: [
      { id: 'pre', name: 'Pre-Transit' },
      { id: 'ingress', name: 'Ingress' },
      { id: 'midpoint', name: 'Midpoint' },
      { id: 'egress', name: 'Egress' },
      { id: 'end', name: 'End' },
    ],
    scientificStatus: 'calculated',
  },
  COMET: {
    id: 'comet',
    name: 'Comet',
    icon: '🌠',
    geometry: 'Sun ← comet nucleus → tail (away from Sun)',
    description: 'As a comet approaches the Sun, solar heating sublimates ices, creating a coma and tails. The dust tail curves along the orbit; the ion tail points directly away from the Sun.',
    phases: [
      { id: 'inactive', name: 'Inactive' },
      { id: 'approach', name: 'Approaching Sun' },
      { id: 'perihelion', name: 'Near Perihelion' },
      { id: 'receding', name: 'Receding' },
    ],
    scientificStatus: 'calculated',
  },
};

export const EVENT_TYPE_LIST = Object.values(EVENT_TYPES);

// ─── Meteor Shower Catalog ──────────────────────────────────────────────────
// Data from the IMO (International Meteor Organization) and NASA.
// streamAU: approximate semi-major axis of the meteoroid stream orbit.
// streamEcc: approximate eccentricity of the stream orbit.
// activeStartDay / activeEndDay: day of year for active period (1-365).
// peakDay: day of year for peak activity.
export const METEOR_SHOWERS = [
  {
    id: 'quadrantids',
    name: 'Quadrantids',
    parentBody: '2003 EH1 (minor planet)',
    radiantConstellation: 'Boötes',
    radiantRA: 15.47, radiantDec: 50.0,
    activeStartDay: 1, activeEndDay: 10, peakDay: 4,
    zhr: 80, speed: 41,
    streamAU: 3.0, streamEcc: 0.7,
    color: '#80C0FF',
    description: 'One of the strongest annual showers, with sharp peak lasting only a few hours. Best viewed from the Northern Hemisphere.',
  },
  {
    id: 'lyrids',
    name: 'Lyrids',
    parentBody: 'Comet Thatcher (C/1861 G1)',
    radiantConstellation: 'Lyra',
    radiantRA: 18.13, radiantDec: 33.0,
    activeStartDay: 16, activeEndDay: 25, peakDay: 22,
    zhr: 18, speed: 49,
    streamAU: 2.5, streamEcc: 0.6,
    color: '#A0D0FF',
    description: 'One of the oldest known meteor showers, observed for over 2,700 years. Occasional outbursts can produce up to 100 meteors per hour.',
  },
  {
    id: 'eta_aquariids',
    name: 'Eta Aquariids',
    parentBody: 'Comet Halley (1P/Halley)',
    radiantConstellation: 'Aquarius',
    radiantRA: 22.53, radiantDec: -1.0,
    activeStartDay: 119, activeEndDay: 140, peakDay: 126,
    zhr: 50, speed: 66,
    streamAU: 2.8, streamEcc: 0.75,
    color: '#90B0FF',
    description: 'One of two showers produced by Halley\'s Comet. Best viewed from the Southern Hemisphere.',
  },
  {
    id: 'delta_aquariids',
    name: 'Delta Aquariids',
    parentBody: 'Comet 96P/Machholz',
    radiantConstellation: 'Aquarius',
    radiantRA: 22.60, radiantDec: -16.0,
    activeStartDay: 197, activeEndDay: 217, peakDay: 211,
    zhr: 20, speed: 41,
    streamAU: 2.6, streamEcc: 0.75,
    color: '#90C0E0',
    description: 'A Southern Hemisphere shower best viewed from tropical latitudes. Often overlaps with the Perseids.',
  },
  {
    id: 'perseids',
    name: 'Perseids',
    parentBody: 'Comet Swift-Tuttle (109P/Swift-Tuttle)',
    radiantConstellation: 'Perseus',
    radiantRA: 3.07, radiantDec: 58.0,
    activeStartDay: 198, activeEndDay: 236, peakDay: 224,
    zhr: 100, speed: 59,
    streamAU: 2.5, streamEcc: 0.85,
    color: '#C0E0FF',
    description: 'The most popular and reliable annual meteor shower, with high rates and warm summer viewing conditions. Peak around August 12–13.',
  },
  {
    id: 'orionids',
    name: 'Orionids',
    parentBody: 'Comet Halley (1P/Halley)',
    radiantConstellation: 'Orion',
    radiantRA: 6.0, radiantDec: 15.0,
    activeStartDay: 285, activeEndDay: 300, peakDay: 294,
    zhr: 20, speed: 66,
    streamAU: 2.8, streamEcc: 0.75,
    color: '#A0C0E0',
    description: 'The second shower produced by Halley\'s Comet. Fast meteors, some producing persistent trains.',
  },
  {
    id: 'leonids',
    name: 'Leonids',
    parentBody: 'Comet Tempel-Tuttle (55P/Tempel-Tuttle)',
    radiantConstellation: 'Leo',
    radiantRA: 10.13, radiantDec: 21.0,
    activeStartDay: 300, activeEndDay: 320, peakDay: 317,
    zhr: 15, speed: 71,
    streamAU: 2.2, streamEcc: 0.9,
    color: '#D0E0FF',
    description: 'Known for spectacular meteor storms roughly every 33 years. Normal rates are modest, but storms can produce thousands per hour.',
  },
  {
    id: 's_taurids',
    name: 'Southern Taurids',
    parentBody: 'Comet 2P/Encke',
    radiantConstellation: 'Taurus',
    radiantRA: 2.0, radiantDec: 10.0,
    activeStartDay: 295, activeEndDay: 320, peakDay: 309,
    zhr: 5, speed: 27,
    streamAU: 2.2, streamEcc: 0.8,
    color: '#D0C0A0',
    description: 'A long-lasting shower with low rates but occasional bright fireballs. Southern branch of the Taurid complex.',
  },
  {
    id: 'n_taurids',
    name: 'Northern Taurids',
    parentBody: 'Comet 2P/Encke',
    radiantConstellation: 'Taurus',
    radiantRA: 3.87, radiantDec: 22.0,
    activeStartDay: 305, activeEndDay: 330, peakDay: 316,
    zhr: 5, speed: 29,
    streamAU: 2.2, streamEcc: 0.8,
    color: '#D0C0A0',
    description: 'Northern branch of the Taurid complex. Known for producing occasional bright fireballs.',
  },
  {
    id: 'geminids',
    name: 'Geminids',
    parentBody: '3200 Phaethon (asteroid)',
    radiantConstellation: 'Gemini',
    radiantRA: 7.47, radiantDec: 32.0,
    activeStartDay: 340, activeEndDay: 360, peakDay: 347,
    zhr: 120, speed: 35,
    streamAU: 2.0, streamEcc: 0.5,
    color: '#E0F0FF',
    description: 'The strongest annual meteor shower. Uniquely produced by an asteroid rather than a comet. Peak around December 13–14.',
  },
  {
    id: 'ursids',
    name: 'Ursids',
    parentBody: 'Comet Tuttle (8P/Tuttle)',
    radiantConstellation: 'Ursa Minor',
    radiantRA: 14.47, radiantDec: 75.0,
    activeStartDay: 355, activeEndDay: 366, peakDay: 358,
    zhr: 10, speed: 33,
    streamAU: 2.5, streamEcc: 0.65,
    color: '#B0C0E0',
    description: 'A minor shower near the December solstice. Occasional outbursts can produce higher rates.',
  },
];

// ─── Comet activity data ────────────────────────────────────────────────────
// Comets from the existing COMETS array, with activity parameters for rendering.
// activityDistance: AU at which the coma becomes visible
// maxTailLength: maximum tail length in AU (at perihelion)
export const COMET_ACTIVITY = {
  halley:   { activityDistance: 3.0, maxTailLength: 0.8, dustColor: '#E0D0A0', ionColor: '#80A0FF' },
  encke:    { activityDistance: 1.5, maxTailLength: 0.3, dustColor: '#D0C090', ionColor: '#A0C0FF' },
  tempel1:  { activityDistance: 2.5, maxTailLength: 0.4, dustColor: '#C0B080', ionColor: '#90B0E0' },
  halebopp: { activityDistance: 5.0, maxTailLength: 1.5, dustColor: '#E0E0C0', ionColor: '#80C0FF' },
  neowise:  { activityDistance: 4.0, maxTailLength: 1.0, dustColor: '#C0D0E0', ionColor: '#A0D0FF' },
};

// ─── Helper: day of year from simulation time ──────────────────────────────
// simTime is in days (from motionEngine.getTime())
// Day 1 = January 1
export function simTimeToDayOfYear(simTime) {
  // simTime starts at 0 → day 1
  // Modulo 365.25 to wrap around the year
  return ((simTime % 365.25) + 365.25) % 365.25 + 1;
}

// ─── Helper: get active meteor showers for a given day ──────────────────────
export function getActiveMeteorShowers(dayOfYear) {
  return METEOR_SHOWERS.filter(s => {
    if (s.activeStartDay <= s.activeEndDay) {
      return dayOfYear >= s.activeStartDay && dayOfYear <= s.activeEndDay;
    }
    // Wraps around year boundary (e.g., Ursids: 355-366)
    return dayOfYear >= s.activeStartDay || dayOfYear <= s.activeEndDay;
  });
}

// ─── Helper: get shower activity level (0-1) for a given day ─────────────────
export function getShowerActivity(shower, dayOfYear) {
  const peak = shower.peakDay;
  const range = (shower.activeEndDay - shower.activeStartDay + 365) % 365 || 1;
  const dist = Math.min(
    Math.abs(dayOfYear - peak),
    365 - Math.abs(dayOfYear - peak)
  );
  return Math.max(0, 1 - dist / (range / 2));
}