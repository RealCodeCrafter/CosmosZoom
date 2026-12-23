// Additional Confirmed Exoplanets — Real data from NASA Exoplanet Archive
// These are NEW exoplanets not already in exoplanets.js — no duplicates

export const ADDITIONAL_EXOPLANETS = [
  {
    id: 'aldebaran-b',
    name: 'Aldebaran b',
    type: 'Exoplanet', subtype: 'Gas Giant — Confirmed',
    scaleZone: 4, position: { x: 16, y: 20.5, z: -25.5 },
    radius: 0.6, color: '#D4A030', emissive: '#7A4000', glowColor: '#FFD070',
    textureType: 'gas_giant', parentStar: 'aldebaran-star', parentStarName: 'Aldebaran',
    distanceFromEarth: '65.3 light-years', discoveryYear: 2015, discoveryMethod: 'Radial Velocity',
    orbitalPeriod: '629 days', radius_earth: '~11 (Jupiter-like)', mass_earth: '~2,028 (6.47 Jupiter)',
    surfaceTemp: '~800°C (estimated)', atmosphere: 'Hydrogen-helium (gas giant)',
    habitabilityScore: 0.0, esi: 0.0, liquidWaterPossible: false, inHabitableZone: false,
    size: '~1.2 Jupiter radii', mass: '6.47 Jupiter masses', age: '~6.6 billion years',
    gravity: 'Unknown', planetType: 'Gas Giant',
    description: 'Aldebaran b is a gas giant orbiting the orange giant star Aldebaran. Discovered via radial velocity, it was one of the first planets found around an evolved giant star. Its discovery helps us understand planetary systems around dying stars.',
    descriptionUz: 'Aldebaran b — to\'q sariq gigant Aldebaran atrofida aylanuvchi gaz gigant. U evolyutsiyalangan gigant yulduzlar atrofida topilgan birinchi sayyoralardan biri.',
    facts: [
      'Gas giant orbiting an orange giant star',
      'Discovered via radial velocity (1993/2015)',
      '629-day orbital period',
      '6.47 Jupiter masses',
      'One of the first planets found around an evolved star'
    ],
    wikiQuery: 'Aldebaran b', nasaQuery: 'Aldebaran b exoplanet',
    related: ['aldebaran-star', 'aldebaran', '55-cancri-e']
  },
  {
    id: 'groombridge-34-ab',
    name: 'Groombridge 34 Ab (GJ 15 Ab)',
    type: 'Exoplanet', subtype: 'Super-Earth — Confirmed',
    scaleZone: 4, position: { x: 35.5, y: 45.5, z: -20.5 },
    radius: 0.42, color: '#94A3B8', emissive: '#334155', glowColor: '#CBD5E1',
    textureType: 'rocky', parentStar: 'groombridge-34', parentStarName: 'Groombridge 34 A',
    distanceFromEarth: '11.62 light-years', discoveryYear: 2014, discoveryMethod: 'Radial Velocity',
    orbitalPeriod: '11.4 days', radius_earth: 'Unknown', mass_earth: '~5.2',
    surfaceTemp: '~145°C (estimated)', atmosphere: 'Unknown',
    habitabilityScore: 0.15, esi: 0.30, liquidWaterPossible: false, inHabitableZone: false,
    size: 'Unknown', mass: '~5.2 Earth masses', age: '~3.6 billion years',
    gravity: 'Unknown', planetType: 'Super-Earth',
    description: 'Groombridge 34 Ab is one of the nearest known exoplanets at only 11.6 light-years. It orbits a red dwarf in a binary system. Its proximity makes it a potential target for future direct imaging studies.',
    descriptionUz: 'Groombridge 34 Ab — 11.6 yorug\'lik yili uzoqlikda joylashgan ma\'lum bo\'lgan eng yaqin ekzoplanetlardan biri.',
    facts: [
      'One of the nearest known exoplanets — 11.62 light-years',
      'Discovered 2014 via radial velocity',
      'Orbits a red dwarf in a binary system',
      'Super-Earth — ~5.2 Earth masses',
      'Potential target for future direct imaging'
    ],
    wikiQuery: 'Groombridge 34 Ab', nasaQuery: 'GJ 15 Ab exoplanet',
    related: ['groombridge-34', 'proxima-b', 'barnard-star']
  },
  {
    id: 'pi-mensae-c',
    name: 'Pi Mensae c (HD 39091 c)',
    type: 'Exoplanet', subtype: 'Super-Earth — TESS Discovery',
    scaleZone: 5, position: { x: 130, y: -40, z: 50 },
    radius: 0.45, color: '#94A3B8', emissive: '#334155', glowColor: '#CBD5E1',
    textureType: 'rocky', parentStar: 'pi-mensae', parentStarName: 'Pi Mensae',
    distanceFromEarth: '59.9 light-years', discoveryYear: 2018, discoveryMethod: 'Transit (TESS)',
    orbitalPeriod: '6.27 days', radius_earth: 2.14, mass_earth: '~4.82',
    surfaceTemp: '~700°C (estimated)', atmosphere: 'Unknown — possibly thick',
    habitabilityScore: 0.0, esi: 0.25, liquidWaterPossible: false, inHabitableZone: false,
    size: '2.14 Earth radii', mass: '~4.82 Earth masses', age: '~3.4 billion years',
    gravity: '~1.1g', planetType: 'Super-Earth',
    description: 'Pi Mensae c was one of the first exoplanets discovered by TESS. It orbits very close to its Sun-like host star, making it extremely hot. The system also contains a massive long-period gas giant (Pi Mensae b).',
    descriptionUz: 'Pi Mensae c — TESS tomonidan kashf etilgan birinchi ekzoplanetlardan biri. U Quyoshga o\'xshash yulduzga juda yaqin aylanadi.',
    facts: [
      'One of the first TESS exoplanet discoveries',
      'Orbits very close to Sun-like star — extremely hot',
      'System also has a massive gas giant (Pi Mensae b)',
      '2.14 Earth radii — super-Earth',
      '59.9 light-years away'
    ],
    wikiQuery: 'Pi Mensae c', nasaQuery: 'Pi Mensae c TESS exoplanet',
    related: ['toi-700d', '55-cancri-e', 'lhs-1140b']
  },
  {
    id: 'k2-18b',
    name: 'K2-18b',
    type: 'Exoplanet', subtype: 'Super-Earth — Habitable Zone (Water Vapor Detected)',
    scaleZone: 5, position: { x: -135, y: 30, z: 55 },
    radius: 0.5, color: '#60A5FA', emissive: '#1E40AF', glowColor: '#93C5FD',
    textureType: 'ocean', parentStar: 'k2-18', parentStarName: 'K2-18',
    distanceFromEarth: '124 light-years', discoveryYear: 2015, discoveryMethod: 'Transit (K2)',
    orbitalPeriod: '33 days', radius_earth: 2.61, mass_earth: 8.63,
    surfaceTemp: '~0°C to ~40°C (estimated)', atmosphere: 'Hydrogen-helium with water vapor (Hubble/JWST)',
    habitabilityScore: 0.73, esi: 0.73, liquidWaterPossible: true, inHabitableZone: true,
    size: '2.61 Earth radii', mass: '8.63 Earth masses', age: '~2.4 billion years',
    gravity: '~1.3g', planetType: 'Super-Earth / Mini-Neptune',
    description: 'K2-18b is one of the most exciting habitable zone exoplanets. In 2019, Hubble detected water vapor in its atmosphere — the first detection of water vapor on a habitable zone exoplanet. JWST 2023 observations detected carbon-bearing molecules, further characterizing this potentially habitable world.',
    descriptionUz: 'K2-18b — eng hayajonli yashash mintaqasi ekzoplanetlaridan biri. 2019-yilda Hubble uning atmosferasida suv bug\'ini aniqladi — yashash mintaqasidagi ekzoplanetda suv bug\'ining birinchi aniqlanishi.',
    facts: [
      'First habitable zone exoplanet with detected water vapor (2019)',
      'JWST 2023 detected carbon-bearing molecules',
      '124 light-years in Leo constellation',
      'Could be a "Hycean" world — ocean with hydrogen atmosphere',
      '2.61 Earth radii — between super-Earth and mini-Neptune'
    ],
    wikiQuery: 'K2-18b', nasaQuery: 'K2-18b water vapor habitable exoplanet',
    related: ['toi-700d', 'trappist-1e', 'lhs-1140b']
  },
  {
    id: 'wasp-12b',
    name: 'WASP-12b',
    type: 'Exoplanet', subtype: 'Hot Jupiter — Being Torn Apart',
    scaleZone: 5, position: { x: 145, y: 35, z: -65 },
    radius: 0.65, color: '#1a1a2e', emissive: '#0f0f1e', glowColor: '#4a4a6e',
    textureType: 'gas_giant', parentStar: 'wasp-12', parentStarName: 'WASP-12',
    distanceFromEarth: '1,410 light-years', discoveryYear: 2008, discoveryMethod: 'Transit',
    orbitalPeriod: '1.09 days', radius_earth: '~20 (Jupiter-like)', mass_earth: '~1,390 (44 Jupiter)',
    surfaceTemp: '~2,200°C', atmosphere: 'Carbon-rich — actively being stripped',
    habitabilityScore: 0.0, esi: 0.0, liquidWaterPossible: false, inHabitableZone: false,
    size: '~2 Jupiter radii (inflated)', mass: '1.47 Jupiter masses', age: '~2 billion years',
    gravity: '~1.1g', planetType: 'Hot Jupiter',
    description: 'WASP-12b is a doomed hot Jupiter being torn apart by its star. It orbits in just 26 hours and is so close that tidal forces are stretching it into an egg shape. The planet is being consumed — it will be completely destroyed within ~10 million years. It is also one of the darkest planets known.',
    descriptionUz: 'WASP-12b — yulduzi tomonidan yirtilayotgan fojiali issiq Yupiter. U 26 soatda aylanadi va shu qadar yaqinki, okean shaklida cho\'zilgan.',
    facts: [
      'Being torn apart by its host star',
      'Orbits in just 26 hours — extremely close',
      'Will be completely destroyed in ~10 million years',
      'One of the darkest planets known — absorbs 94% of light',
      'Carbon-rich — may have diamonds in its atmosphere'
    ],
    wikiQuery: 'WASP-12b', nasaQuery: 'WASP-12b hot Jupiter',
    related: ['hot-jupiter-hd209458b', '55-cancri-e']
  },
  {
    id: 'kepler-186f',
    name: 'Kepler-186f',
    type: 'Exoplanet', subtype: 'Earth-sized — Habitable Zone',
    scaleZone: 5, position: { x: -155, y: -50, z: 75 },
    radius: 0.42, color: '#22C55E', emissive: '#14532D', glowColor: '#86EFAC',
    textureType: 'rocky', parentStar: 'kepler-186', parentStarName: 'Kepler-186',
    distanceFromEarth: '582 light-years', discoveryYear: 2014, discoveryMethod: 'Transit (Kepler)',
    orbitalPeriod: '129.9 days', radius_earth: 1.17, mass_earth: 'Unknown',
    surfaceTemp: '~-85°C (estimated, no greenhouse)', atmosphere: 'Unknown',
    habitabilityScore: 0.64, esi: 0.64, liquidWaterPossible: true, inHabitableZone: true,
    size: '1.17 Earth radii', mass: 'Unknown', age: '~4 billion years',
    gravity: 'Unknown', planetType: 'Earth-sized Terrestrial',
    description: 'Kepler-186f was the first Earth-sized planet discovered in the habitable zone of another star. It orbits a red dwarf ~582 light-years away. Its size is very close to Earth\'s, making it a key target in the search for potentially habitable worlds.',
    descriptionUz: 'Kepler-186f — boshqa yulduzning yashash mintaqasida topilgan birinchi Yer o\'lchamidagi sayyora. U Yer o\'lchamiga juda yaqin.',
    facts: [
      'First Earth-sized planet in a habitable zone (2014)',
      '1.17 Earth radii — very close to Earth size',
      '582 light-years in Cygnus constellation',
      'Orbits a red dwarf star',
      '130-day orbital period'
    ],
    wikiQuery: 'Kepler-186f', nasaQuery: 'Kepler-186f habitable exoplanet',
    related: ['kepler-452b', 'kepler-22b', 'trappist-1e']
  },
  {
    id: 'kepler-1649c',
    name: 'Kepler-1649c',
    type: 'Exoplanet', subtype: 'Earth-sized — Habitable Zone',
    scaleZone: 5, position: { x: 165, y: 40, z: -70 },
    radius: 0.42, color: '#4ADE80', emissive: '#166534', glowColor: '#86EFAC',
    textureType: 'rocky', parentStar: 'kepler-1649', parentStarName: 'Kepler-1649',
    distanceFromEarth: '301 light-years', discoveryYear: 2020, discoveryMethod: 'Transit (Kepler)',
    orbitalPeriod: '19.5 days', radius_earth: 1.06, mass_earth: 'Unknown',
    surfaceTemp: '~-39°C to 0°C (estimated)', atmosphere: 'Unknown',
    habitabilityScore: 0.85, esi: 0.85, liquidWaterPossible: true, inHabitableZone: true,
    size: '1.06 Earth radii', mass: 'Unknown', age: 'Unknown',
    gravity: 'Unknown', planetType: 'Earth-sized Terrestrial',
    description: 'Kepler-1649c is one of the most Earth-like exoplanets known. Initially misidentified by automated algorithms, it was re-discovered by human review in 2020. It receives ~75% of the light Earth gets and is almost exactly Earth-sized.',
    descriptionUz: 'Kepler-1649c — eng Yerga o\'xshash ekzoplanetlardan biri. Dastlab avtomatik algoritmlar tomonidan noto\'g\'ri aniqlangan, 2020-yilda odamlar tomonidan qayta topilgan.',
    facts: [
      'One of the most Earth-like exoplanets — ESI 0.85',
      'Initially missed by algorithms, found by human review',
      '1.06 Earth radii — nearly identical to Earth',
      'Receives 75% of Earth\'s sunlight',
      '301 light-years in Lyra constellation'
    ],
    wikiQuery: 'Kepler-1649c', nasaQuery: 'Kepler-1649c habitable exoplanet',
    related: ['kepler-186f', 'kepler-452b', 'trappist-1e']
  },
  {
    id: 'hr-8799',
    name: 'HR 8799 System',
    type: 'Exoplanet System', subtype: 'Multi-Planet Direct Imaging System',
    scaleZone: 5, position: { x: -140, y: 55, z: 85 },
    radius: 0.7, color: '#D4A030', emissive: '#7A4000', glowColor: '#FFD070',
    textureType: 'gas_giant', parentStar: 'hr-8799-star', parentStarName: 'HR 8799',
    distanceFromEarth: '129 light-years', discoveryYear: 2008, discoveryMethod: 'Direct Imaging',
    orbitalPeriod: 'Multiple planets — 170+ years each', radius_earth: '~13 (Jupiter-like)', mass_earth: '~2,280–3,180',
    surfaceTemp: '~900°C (estimated)', atmosphere: 'Hydrogen-helium',
    habitabilityScore: 0.0, esi: 0.0, liquidWaterPossible: false, inHabitableZone: false,
    size: '~1.2–1.3 Jupiter radii', mass: '7–10 Jupiter masses each', age: '~30 million years',
    gravity: 'Unknown', planetType: 'Gas Giants (4 planets)',
    description: 'HR 8799 was the first planetary system directly imaged — 4 gas giants visible orbiting their star. This landmark 2008 discovery proved that direct imaging of exoplanets was possible. The four planets (b, c, d, e) are massive gas giants at large orbital distances.',
    descriptionUz: 'HR 8799 — to\'g\'ridan-to\'g\'ri tasvirlangan birinchi sayyora tizimi. 2008-yilda 4 ta gaz giganti ko\'rinadigan tarzda tasvirlangan.',
    facts: [
      'First planetary system directly imaged (2008)',
      '4 gas giants visible orbiting HR 8799',
      '129 light-years in Pegasus constellation',
      'Planets b, c, d, e at 15–68 AU',
      'Young system — only ~30 million years old'
    ],
    wikiQuery: 'HR 8799', nasaQuery: 'HR 8799 directly imaged exoplanets',
    related: ['kepler-452b', 'wasp-12b', '55-cancri-e']
  },
  {
    id: 'gj-1214b',
    name: 'GJ 1214 b',
    type: 'Exoplanet', subtype: 'Super-Earth / Mini-Neptune — Water World',
    scaleZone: 5, position: { x: 120, y: -30, z: -55 },
    radius: 0.48, color: '#3B82F6', emissive: '#1E3A8A', glowColor: '#93C5FD',
    textureType: 'ocean', parentStar: 'gj-1214', parentStarName: 'GJ 1214',
    distanceFromEarth: '47.5 light-years', discoveryYear: 2009, discoveryMethod: 'Transit',
    orbitalPeriod: '1.58 days', radius_earth: 2.74, mass_earth: 6.55,
    surfaceTemp: '~200°C (estimated)', atmosphere: 'Thick — possibly water-rich or hydrogen envelope',
    habitabilityScore: 0.20, esi: 0.40, liquidWaterPossible: false, inHabitableZone: false,
    size: '2.74 Earth radii', mass: '6.55 Earth masses', age: '~6 billion years',
    gravity: '~0.87g', planetType: 'Super-Earth / Mini-Neptune',
    description: 'GJ 1214 b is one of the best-studied mini-Neptunes. JWST 2023 observations suggest it may be a "water world" — a planet with a thick atmosphere over a massive ocean. It is a key target for understanding the transition between rocky planets and gas giants.',
    descriptionUz: 'GJ 1214 b — eng yaxshi o\'rganilgan mini-Neptunlardan biri. JWST 2023 kuzatishlari uni "suv olami" bo\'lishi mumkinligini ko\'rsatadi.',
    facts: [
      'One of the best-studied mini-Neptunes',
      'JWST 2023: possibly a "water world"',
      'Key target for rocky-to-gas transition understanding',
      '47.5 light-years in Ophiuchus',
      'Thick atmosphere — composition still debated'
    ],
    wikiQuery: 'GJ 1214 b', nasaQuery: 'GJ 1214b water world JWST',
    related: ['k2-18b', 'kepler-22b', '55-cancri-e']
  },
  {
    id: 'wasp-39b',
    name: 'WASP-39 b',
    type: 'Exoplanet', subtype: 'Hot Saturn — CO2 Detected',
    scaleZone: 5, position: { x: 130, y: 45, z: -60 },
    radius: 0.6, color: '#FCD34D', emissive: '#92400E', glowColor: '#FDE68A',
    textureType: 'gas_giant', parentStar: 'wasp-39', parentStarName: 'WASP-39',
    distanceFromEarth: '700 light-years', discoveryYear: 2011, discoveryMethod: 'Transit',
    orbitalPeriod: '4.05 days', radius_earth: '~14 (Saturn-like)', mass_earth: '~91 (0.28 Jupiter)',
    surfaceTemp: '~900°C', atmosphere: 'Hydrogen-helium with CO2 (JWST detected)',
    habitabilityScore: 0.0, esi: 0.0, liquidWaterPossible: false, inHabitableZone: false,
    size: '~1.27 Jupiter radii (inflated)', mass: '0.28 Jupiter masses', age: '~9 billion years',
    gravity: '~0.17g', planetType: 'Hot Saturn',
    description: 'WASP-39 b made headlines in 2022 when JWST detected carbon dioxide in its atmosphere — the first clear detection of CO2 on any exoplanet. This "hot Saturn" is a key benchmark for atmospheric chemistry studies.',
    descriptionUz: 'WASP-39 b — 2022-yilda JWST uning atmosferasida karbonat angidridni aniqlaganida yangiliklar sarlavhasiga chiqdi. Bu har qanday ekzoplanetda CO2 ning birinchi aniqlanishi edi.',
    facts: [
      'First clear CO2 detection on an exoplanet (JWST 2022)',
      '"Hot Saturn" — low density, puffy atmosphere',
      '700 light-years in Virgo constellation',
      'Key benchmark for atmospheric chemistry',
      'Also detected water vapor and sulfur dioxide'
    ],
    wikiQuery: 'WASP-39 b', nasaQuery: 'WASP-39b JWST CO2 exoplanet',
    related: ['wasp-12b', 'hot-jupiter-hd209458b', 'k2-18b']
  }
];

export const searchAdditionalExoplanets = (query) => {
  const q = query.toLowerCase().trim().replace(/[-\s]/g, '');
  if (!q) return [];
  return ADDITIONAL_EXOPLANETS.filter(p => {
    const name = p.name.toLowerCase().replace(/[-\s]/g, '');
    return name.includes(q) ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.type.toLowerCase().includes(query.toLowerCase()) ||
      p.subtype?.toLowerCase().includes(query.toLowerCase()) ||
      p.parentStarName?.toLowerCase().includes(query.toLowerCase());
  }).slice(0, 10);
};