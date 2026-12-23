// Additional Nebulae — Real catalogued nebulae of all types
// Sources: SIMBAD, Messier Catalog, NGC Catalog, published papers

export const ADDITIONAL_NEBULAE = [
  // ═══════════════════════════════════════════════
  // EMISSION NEBULAE
  // ═══════════════════════════════════════════════
  {
    id: 'lagoon-nebula',
    name: 'Lagoon Nebula (M8)',
    type: 'Emission Nebula',
    subtype: 'H II Region + Open Cluster',
    scaleZone: 6,
    position: { x: 80, y: -30, z: 50 },
    radius: 3.0,
    color: '#EC4899', emissive: '#831843', glowColor: '#F9A8D4',
    textureType: 'nebula_pink',
    distanceFromEarth: '4,100 light-years',
    size: '~110 × 50 light-years',
    mass: '~1,800 solar masses',
    age: '~2 million years (active star formation)',
    constellation: 'Sagittarius',
    galacticRegion: 'spiral-arm-sagittarius',
    description: 'The Lagoon Nebula is a giant H II region in the Sagittarius arm. It contains an open cluster (NGC 6530) and is an active star-forming region. JWST revealed stunning "cosmic hourglass" structures within it in 2022.',
    descriptionUz: 'Lagun tumanligi — Sagittarius shox\'idagi yirik H II mintaqa. U faol yulduz shakllanish mintaqasi bo\'lib, JWST 2022-yilda unda kosmik qum soat tuzilmalarini aniqladi.',
    facts: [
      'Giant H II region in Sagittarius arm',
      'Contains open cluster NGC 6530',
      'JWST 2022: cosmic hourglass structures',
      'Active star formation ongoing',
      '4,100 light-years away'
    ],
    wikiQuery: 'Lagoon Nebula M8', nasaQuery: 'Lagoon Nebula M8 JWST',
    related: ['trifid-nebula', 'orion-nebula', 'eagle-nebula']
  },
  {
    id: 'trifid-nebula',
    name: 'Trifid Nebula (M20)',
    type: 'Emission/Reflection Nebula',
    subtype: 'H II + Reflection + Dark Nebula',
    scaleZone: 6,
    position: { x: 82, y: -28, z: 52 },
    radius: 2.5,
    color: '#EC4899', emissive: '#831843', glowColor: '#F9A8D4',
    textureType: 'nebula_pink',
    distanceFromEarth: '5,200 light-years',
    size: '~40 light-years across',
    mass: '~2,000 solar masses',
    age: '~200,000 years',
    constellation: 'Sagittarius',
    galacticRegion: 'spiral-arm-sagittarius',
    description: 'The Trifid Nebula is a stunning three-lobed nebula combining emission (red), reflection (blue), and dark (dust lanes) components. Its name comes from the Latin for "three-fold" due to its three-lobed appearance.',
    descriptionUz: 'Trifid tumanligi — emissiya (qizil), qaytish (ko\'k) va qora (chang) komponentlarini birlashtirgan uch lobli tumanlik.',
    facts: [
      'Three-lobed nebula — emission + reflection + dark',
      'Name from Latin "trifidus" meaning three-fold',
      'Contains dark dust lanes dividing it',
      '5,200 light-years in Sagittarius',
      'Young star-forming region'
    ],
    wikiQuery: 'Trifid Nebula M20', nasaQuery: 'Trifid Nebula M20',
    related: ['lagoon-nebula', 'orion-nebula', 'eagle-nebula']
  },
  {
    id: 'rosette-nebula',
    name: 'Rosette Nebula',
    type: 'Emission Nebula',
    subtype: 'H II Region + Open Cluster',
    scaleZone: 6,
    position: { x: 130, y: 20, z: -70 },
    radius: 3.2,
    color: '#EC4899', emissive: '#831843', glowColor: '#F9A8D4',
    textureType: 'nebula_pink',
    distanceFromEarth: '5,200 light-years',
    size: '~130 light-years across',
    mass: '~10,000 solar masses',
    age: '~2 million years',
    constellation: 'Monoceros',
    galacticRegion: 'orion-spur',
    description: 'The Rosette Nebula is a large H II region resembling a rose. Its central cavity was carved by stellar winds from the hot young stars of the NGC 2244 cluster at its center. It is one of the most photogenic nebulae in the sky.',
    descriptionUz: 'Roza tumanligi — atirgulga o\'xshash katta H II mintaqa. Uning markaziy bo\'shlig\'i markazdagi yosh yulduzlarning yulduz shamollari bilan o\'yilgan.',
    facts: [
      'Resembles a cosmic rose',
      'Central cavity carved by stellar winds',
      'Contains open cluster NGC 2244',
      '130 light-years across — very large',
      '5,200 light-years in Monoceros'
    ],
    wikiQuery: 'Rosette Nebula', nasaQuery: 'Rosette Nebula NGC 2237',
    related: ['orion-nebula', 'lagoon-nebula', 'eagle-nebula']
  },

  // ═══════════════════════════════════════════════
  // PLANETARY NEBULAE
  // ═══════════════════════════════════════════════
  {
    id: 'ring-nebula',
    name: 'Ring Nebula (M57)',
    type: 'Planetary Nebula',
    subtype: 'Bipolar Planetary Nebula',
    scaleZone: 6,
    position: { x: 145, y: 30, z: -40 },
    radius: 2.0,
    color: '#67E8F9', emissive: '#0E7490', glowColor: '#A5F3FC',
    textureType: 'nebula_blue',
    distanceFromEarth: '2,283 light-years',
    size: '~1.3 × 1 light-years',
    mass: '~0.6 solar masses',
    age: '~7,000 years',
    constellation: 'Lyra',
    galacticRegion: 'orion-spur',
    description: 'The Ring Nebula is one of the most famous planetary nebulae — the glowing remnant of a dying Sun-like star. The central white dwarf illuminates the surrounding shells of expelled gas. JWST 2023 revealed stunning new details of its structure.',
    descriptionUz: 'Halqa tumanligi — eng mashhur sayyora tumanliklaridan biri. U o\'layotgan Quyoshga o\'xshash yulduzning yorqin qoldig\'i.',
    facts: [
      'One of the most famous planetary nebulae',
      'Central white dwarf illuminates the gas',
      'JWST 2023 revealed new structural details',
      '2,283 light-years in Lyra',
      '~7,000 years old'
    ],
    wikiQuery: 'Ring Nebula M57', nasaQuery: 'Ring Nebula M57 JWST',
    related: ['helix-nebula', 'cats-eye-nebula', 'dumbbell-nebula']
  },
  {
    id: 'cats-eye-nebula',
    name: 'Cat\'s Eye Nebula (NGC 6543)',
    type: 'Planetary Nebula',
    subtype: 'Complex Bipolar Planetary Nebula',
    scaleZone: 6,
    position: { x: 100, y: 40, z: 60 },
    radius: 1.8,
    color: '#67E8F9', emissive: '#0E7490', glowColor: '#A5F3FC',
    textureType: 'nebula_blue',
    distanceFromEarth: '3,300 light-years',
    size: '~0.2 light-years (inner) / ~2.5 light-years (outer halo)',
    mass: '~0.5 solar masses',
    age: '~1,000 years',
    constellation: 'Draco',
    galacticRegion: 'orion-spur',
    description: 'The Cat\'s Eye Nebula is one of the most structurally complex planetary nebulae known. It has multiple shells, jets, and concentric rings. Hubble images revealed stunning detail, and it remains one of the most studied planetary nebulae.',
    descriptionUz: 'Mushuk Ko\'zi tumanligi — eng murakkab tuzilishga ega sayyora tumanliklaridan biri. Unda bir nechta qobiq, oqim va konsentrik halqalar mavjud.',
    facts: [
      'One of the most complex planetary nebulae',
      'Multiple shells, jets, and rings',
      'Stunning Hubble images',
      '3,300 light-years in Draco',
      'Central star is a Wolf-Rayet type'
    ],
    wikiQuery: 'Cat\'s Eye Nebula', nasaQuery: 'NGC 6543 Cat Eye Nebula',
    related: ['ring-nebula', 'helix-nebula', 'dumbbell-nebula']
  },
  {
    id: 'dumbbell-nebula',
    name: 'Dumbbell Nebula (M27)',
    type: 'Planetary Nebula',
    subtype: 'Bipolar Planetary Nebula',
    scaleZone: 6,
    position: { x: 150, y: 25, z: -55 },
    radius: 2.2,
    color: '#67E8F9', emissive: '#0E7490', glowColor: '#A5F3FC',
    textureType: 'nebula_blue',
    distanceFromEarth: '1,360 light-years',
    size: '~3 light-years across',
    mass: '~0.1 solar masses',
    age: '~14,600 years',
    constellation: 'Vulpecula',
    galacticRegion: 'orion-spur',
    description: 'The Dumbbell Nebula was the first planetary nebula ever discovered (1764). Its distinctive dumbbell shape comes from the bipolar structure of the expelled gas. It is one of the brightest planetary nebulae visible from Earth.',
    descriptionUz: 'Gantel tumanligi — kashf etilgan birinchi sayyora tumanligi (1764). Uning gantel shakli gazning bipolyar tuzilishidan kelib chiqadi.',
    facts: [
      'First planetary nebula ever discovered (1764)',
      'Distinctive dumbbell/bipolar shape',
      'One of the brightest planetary nebulae',
      '1,360 light-years in Vulpecula',
      'Central white dwarf visible'
    ],
    wikiQuery: 'Dumbbell Nebula M27', nasaQuery: 'M27 Dumbbell Nebula',
    related: ['ring-nebula', 'cats-eye-nebula', 'helix-nebula']
  },

  // ═══════════════════════════════════════════════
  // DARK NEBULAE
  // ═══════════════════════════════════════════════
  {
    id: 'horsehead-nebula',
    name: 'Horsehead Nebula (Barnard 33)',
    type: 'Dark Nebula',
    subtype: 'Dark Cloud in IC 434',
    scaleZone: 6,
    position: { x: 125, y: 35, z: -65 },
    radius: 1.8,
    color: '#1E1B2E', emissive: '#0F0A1E', glowColor: '#4C1D95',
    textureType: 'nebula_purple',
    distanceFromEarth: '1,375 light-years',
    size: '~3.5 light-years across',
    mass: '~50 solar masses',
    age: '~2 million years (current shape)',
    constellation: 'Orion',
    galacticRegion: 'orion-spur',
    description: 'The Horsehead Nebula is one of the most iconic dark nebulae — a cloud of dust silhouetted against the bright IC 434 emission nebula behind it. Its distinctive horse head shape is temporary in cosmic terms and will erode away within ~5 million years.',
    descriptionUz: 'Ot Bosh tumanligi — eng mashhur qora tumanliklardan biri. U orqasidagi yorqin IC 434 emissiya tumanligiga qarshi ko\'rinadigan chang bulutidir.',
    facts: [
      'One of the most iconic dark nebulae',
      'Silhouetted against IC 434 emission nebula',
      'Horse head shape is temporary — eroding away',
      '1,375 light-years in Orion',
      'Will disappear in ~5 million years'
    ],
    wikiQuery: 'Horsehead Nebula', nasaQuery: 'Horsehead Nebula Barnard 33',
    related: ['orion-nebula', 'flame-nebula', 'pillars-of-creation']
  },
  {
    id: 'coalsack',
    name: 'Coalsack Nebula',
    type: 'Dark Nebula',
    subtype: 'Large Dark Cloud',
    scaleZone: 6,
    position: { x: -140, y: -50, z: 80 },
    radius: 2.5,
    color: '#0F0A1E', emissive: '#0F0A1E', glowColor: '#1E1B2E',
    textureType: 'nebula_purple',
    distanceFromEarth: '600 light-years',
    size: '~30–60 light-years across',
    mass: '~3,500 solar masses',
    age: 'Unknown',
    constellation: 'Crux',
    galacticRegion: 'orion-spur',
    description: 'The Coalsack is the most prominent dark nebula visible from Earth, appearing as a dark patch in the Milky Way near the Southern Cross. It was known to ancient southern hemisphere observers and was one of the first dark nebulae recognized.',
    descriptionUz: 'Koalsak — Yerdan ko\'rinadigan eng ko\'zga ko\'ringan qora tumanlik. U Somon Yo\'lida Janubiy Xoch yonida qora dog\' sifatida ko\'rinadi.',
    facts: [
      'Most prominent dark nebula visible from Earth',
      'Appears as a dark patch in the Milky Way',
      'Near the Southern Cross (Crux)',
      '600 light-years away',
      'Known to ancient southern observers'
    ],
    wikiQuery: 'Coalsack Nebula', nasaQuery: 'Coalsack dark nebula',
    related: ['horsehead-nebula', 'orion-nebula']
  },

  // ═══════════════════════════════════════════════
  // REFLECTION NEBULAE
  // ═══════════════════════════════════════════════
  {
    id: 'witch-head-nebula',
    name: 'Witch Head Nebula (IC 2118)',
    type: 'Reflection Nebula',
    subtype: 'Reflection Nebula',
    scaleZone: 6,
    position: { x: -120, y: -40, z: 30 },
    radius: 2.5,
    color: '#3B82F6', emissive: '#1E3A8A', glowColor: '#93C5FD',
    textureType: 'nebula_blue',
    distanceFromEarth: '~900 light-years',
    size: '~50 light-years across',
    mass: '~Unknown',
    age: 'Unknown',
    constellation: 'Eridanus',
    galacticRegion: 'orion-spur',
    description: 'The Witch Head Nebula is a faint reflection nebula illuminated by the nearby bright star Rigel. Its blue color comes from starlight reflecting off dust grains. The nebula\'s shape resembles a witch\'s profile, giving it its popular name.',
    descriptionUz: 'Jodugar Bosh tumanligi — yaqin atrofdagi yorqin yulduz Rigel tomonidan yoritilgan zaif qaytish tumanligi.',
    facts: [
      'Reflection nebula illuminated by Rigel',
      'Blue color from dust-reflected starlight',
      'Shape resembles a witch\'s profile',
      '~900 light-years in Eridanus',
      'Faint — requires long-exposure photography'
    ],
    wikiQuery: 'Witch Head Nebula', nasaQuery: 'IC 2118 Witch Head Nebula',
    related: ['rigel', 'orion-nebula', 'horsehead-nebula']
  },

  // ═══════════════════════════════════════════════
  // MOLECULAR CLOUDS
  // ═══════════════════════════════════════════════
  {
    id: 'rho-ophiuchi',
    name: 'Rho Ophiuchi Cloud Complex',
    type: 'Molecular Cloud',
    subtype: 'Star-Forming Region',
    scaleZone: 6,
    position: { x: 90, y: 20, z: -40 },
    radius: 3.0,
    color: '#A78BFA', emissive: '#5B21B6', glowColor: '#C4B5FD',
    textureType: 'nebula_purple',
    distanceFromEarth: '460 light-years',
    size: '~14 light-years across',
    mass: '~3,000 solar masses',
    age: 'Active star formation',
    constellation: 'Ophiuchus',
    galacticRegion: 'orion-spur',
    description: 'The Rho Ophiuchi complex is one of the closest star-forming regions to Earth. This colorful molecular cloud contains dense cores where new stars are being born. JWST images in 2023 revealed stunning detail of protostars forming within.',
    descriptionUz: 'Rho Ophiuchi kompleksi — Yerga eng yaqin yulduz shakllanish mintaqalaridan biri. JWST 2023 unda protyulduzlarning ajoyib tafsilotlarini aniqladi.',
    facts: [
      'One of the closest star-forming regions — 460 ly',
      'Colorful molecular cloud complex',
      'JWST 2023: stunning protostar images',
      'Contains dense cores forming new stars',
      'One of the most photographed regions'
    ],
    wikiQuery: 'Rho Ophiuchi', nasaQuery: 'Rho Ophiuchi cloud complex JWST',
    related: ['orion-nebula', 'pillars-of-creation', 'lagoon-nebula']
  },
  {
    id: 'flame-nebula',
    name: 'Flame Nebula (NGC 2024)',
    type: 'Emission Nebula',
    subtype: 'H II Region',
    scaleZone: 6,
    position: { x: 127, y: 36, z: -67 },
    radius: 2.3,
    color: '#F59E0B', emissive: '#92400E', glowColor: '#FCD34D',
    textureType: 'nebula_pink',
    distanceFromEarth: '1,375 light-years',
    size: '~30 light-years across',
    mass: 'Unknown',
    age: 'Active star formation',
    constellation: 'Orion',
    galacticRegion: 'orion-spur',
    description: 'The Flame Nebula is an emission nebula near the Horsehead Nebula, illuminated by the O-type star Alnitak. Its bright glow is partially obscured by a dark dust lane running through its center, giving it a flame-like appearance.',
    descriptionUz: 'Alanga tumanligi — Ot Bosh tumanligi yaqinidagi emissiya tumanligi bo\'lib, Alnitak tomonidan yoritiladi.',
    facts: [
      'Emission nebula near the Horsehead Nebula',
      'Illuminated by Alnitak (Orion\'s Belt)',
      'Dark dust lane through center',
      '1,375 light-years in Orion',
      'Active star formation region'
    ],
    wikiQuery: 'Flame Nebula', nasaQuery: 'NGC 2024 Flame Nebula',
    related: ['horsehead-nebula', 'alnitak', 'orion-nebula']
  }
];

export const searchAdditionalNebulae = (query) => {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return ADDITIONAL_NEBULAE.filter(n =>
    n.name.toLowerCase().includes(q) ||
    n.type.toLowerCase().includes(q) ||
    n.subtype?.toLowerCase().includes(q) ||
    n.constellation?.toLowerCase().includes(q)
  ).slice(0, 10);
};