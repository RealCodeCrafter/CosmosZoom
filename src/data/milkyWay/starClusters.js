// Star Clusters — Real open and globular clusters
// Sources: SIMBAD, Messier Catalog, NGC Catalog, published papers

export const ADDITIONAL_STAR_CLUSTERS = [
  // ═══════════════════════════════════════════════
  // OPEN CLUSTERS
  // ═══════════════════════════════════════════════
  {
    id: 'hyades',
    name: 'Hyades',
    type: 'Open Star Cluster',
    subtype: 'Melotte 25',
    scaleZone: 7,
    position: { x: 15, y: 18, z: -22 },
    radius: 2.2,
    color: '#FCD34D', emissive: '#92400E', glowColor: '#FDE68A',
    textureType: 'cluster',
    distanceFromEarth: '153 light-years',
    size: '~10 light-years across',
    mass: '~300–400 solar masses',
    age: '~625 million years',
    constellation: 'Taurus',
    galacticRegion: 'orion-spur',
    description: 'The Hyades is the nearest open star cluster to Earth and the closest cluster to the Solar System. It forms the V-shaped face of Taurus the Bull. Its proximity makes it a fundamental calibrator for stellar evolution models and the cosmic distance ladder.',
    descriptionUz: 'Hyades — Yerga eng yaqin ochiq yulduz klasteri. U Taurus yulduz turkumining V shaklidagi yuzini hosil qiladi.',
    facts: [
      'Nearest open cluster to Earth — 153 light-years',
      'Forms the V-shaped face of Taurus the Bull',
      'Contains hundreds of stars',
      'Fundamental calibrator for stellar evolution',
      'Moving cluster — stars share common motion'
    ],
    wikiQuery: 'Hyades star cluster', nasaQuery: 'Hyades open cluster Taurus',
    related: ['pleiades', 'aldebaran', 'praesepe']
  },
  {
    id: 'praesepe',
    name: 'Beehive Cluster (M44 / Praesepe)',
    type: 'Open Star Cluster',
    subtype: 'Messier 44',
    scaleZone: 7,
    position: { x: 60, y: 25, z: -15 },
    radius: 2.0,
    color: '#DBEAFE', emissive: '#1D4ED8', glowColor: '#93C5FD',
    textureType: 'cluster',
    distanceFromEarth: '577 light-years',
    size: '~15 light-years across',
    mass: '~500–600 solar masses',
    age: '~600–700 million years',
    constellation: 'Cancer',
    galacticRegion: 'orion-spur',
    description: 'The Beehive Cluster (M44) is one of the nearest open clusters and among the brightest. Visible to the naked eye as a fuzzy patch, it was known since ancient times. Galileo was the first to resolve it into individual stars with his telescope in 1609.',
    descriptionUz: 'Asalari Uyasi Klaster (M44) — eng yaqin ochiq klasterlardan biri va eng yorqinlaridan biri. Qadim zamonlardan beri ma\'lum.',
    facts: [
      'One of the nearest open clusters — 577 light-years',
      'Visible to the naked eye as a fuzzy patch',
      'Galileo first resolved it into stars (1609)',
      'Contains ~1,000 stars',
      'Similar age to the Hyades — ~600 million years'
    ],
    wikiQuery: 'Beehive Cluster M44', nasaQuery: 'Praesepe M44 open cluster',
    related: ['hyades', 'pleiades', 'double-cluster']
  },
  {
    id: 'double-cluster',
    name: 'Double Cluster (h & chi Persei)',
    type: 'Open Star Cluster',
    subtype: 'NGC 869 + NGC 884',
    scaleZone: 7,
    position: { x: -130, y: 40, z: -90 },
    radius: 2.5,
    color: '#DBEAFE', emissive: '#1D4ED8', glowColor: '#93C5FD',
    textureType: 'cluster',
    distanceFromEarth: '~7,500 light-years',
    size: '~60 light-years each',
    mass: '~20,000 solar masses combined',
    age: '~12–14 million years',
    constellation: 'Perseus',
    galacticRegion: 'spiral-arm-perseus',
    description: 'The Double Cluster consists of two brilliant open clusters (NGC 869 and NGC 884) visible to the naked eye in Perseus. These young, hot blue stars are among the most spectacular objects in the night sky and lie in the Perseus spiral arm.',
    descriptionUz: 'Qo\'sh Klaster — Perseus yulduz turkumida quruq ko\'z bilan ko\'rinadigan ikkita yorqin ochiq klasterdan iborat. Ular Persey spiral shox\'ida joylashgan.',
    facts: [
      'Two spectacular clusters visible to naked eye',
      'Located in the Perseus spiral arm',
      'Very young — only 12–14 million years old',
      'Contains hundreds of hot blue supergiants',
      'One of the most beautiful sights in amateur astronomy'
    ],
    wikiQuery: 'Double Cluster h chi Persei', nasaQuery: 'Double Cluster NGC 869 884',
    related: ['hyades', 'pleiades', 'spiral-arm-perseus']
  },
  {
    id: 'm45-pleiades-detailed',
    name: 'Pleiades — Detailed View',
    type: 'Open Star Cluster',
    subtype: 'M45 — Seven Sisters (Detailed)',
    scaleZone: 7,
    position: { x: 180, y: 50, z: -100 },
    radius: 2.0,
    color: '#DBEAFE', emissive: '#1D4ED8', glowColor: '#93C5FD',
    textureType: 'cluster',
    distanceFromEarth: '444 light-years',
    size: '~43 light-years across',
    mass: '~800 solar masses',
    age: '~100 million years',
    constellation: 'Taurus',
    galacticRegion: 'orion-spur',
    description: 'The Pleiades is one of the most famous and beautiful star clusters. Its brightest stars are hot blue B-type stars surrounded by reflection nebulosity. The cluster contains over 1,000 confirmed members and is passing through a cloud of interstellar dust.',
    descriptionUz: 'Pleiades — eng mashhur va go\'zal yulduz klasterlaridan biri. Eng yorqin yulduzlari qaytish tumanligi bilan o\'ralgan issiq ko\'k B-tipidagi yulduzlardir.',
    facts: [
      'Over 1,000 confirmed members',
      'Hot blue B-type stars with reflection nebulosity',
      'Named after the Seven Sisters of Greek mythology',
      'Passing through interstellar dust cloud',
      '444 light-years in Taurus'
    ],
    wikiQuery: 'Pleiades M45', nasaQuery: 'Pleiades M45 Seven Sisters',
    related: ['hyades', 'aldebaran', 'praesepe']
  },

  // ═══════════════════════════════════════════════
  // GLOBULAR CLUSTERS
  // ═══════════════════════════════════════════════
  {
    id: 'm13-hercules',
    name: 'M13 (Great Hercules Cluster)',
    type: 'Globular Star Cluster',
    subtype: 'NGC 6205',
    scaleZone: 7,
    position: { x: 160, y: 70, z: -50 },
    radius: 2.8,
    color: '#FDE68A', emissive: '#D97706', glowColor: '#FCD34D',
    textureType: 'cluster',
    distanceFromEarth: '22,200 light-years',
    size: '~145 light-years across',
    mass: '~600,000 solar masses',
    age: '~12 billion years',
    constellation: 'Hercules',
    galacticRegion: 'stellar-halo',
    description: 'M13 is one of the most famous globular clusters, visible to the naked eye in dark skies. It contains several hundred thousand stars densely packed into a sphere. In 1974, the Arecibo message was sent toward M13 as humanity\'s first interstellar radio message.',
    descriptionUz: 'M13 — eng mashhur globulyar klasterlardan biri. Unda bir necha yuz ming yulduz zich joylashgan. 1974-yilda unga insoniyatning birinchi yulduzlararo radio xabari yuborilgan.',
    facts: [
      'One of the most famous globular clusters',
      'Contains ~300,000 stars',
      'Arecibo message sent toward M13 in 1974',
      '22,200 light-years in Hercules',
      '~12 billion years old — among the oldest objects'
    ],
    wikiQuery: 'M13 Hercules Cluster', nasaQuery: 'M13 globular cluster Hercules',
    related: ['omega-centauri', 'm3-cluster', 'm5-cluster']
  },
  {
    id: 'm3-cluster',
    name: 'M3 (NGC 5272)',
    type: 'Globular Star Cluster',
    subtype: 'NGC 5272',
    scaleZone: 7,
    position: { x: 140, y: 60, z: 30 },
    radius: 2.5,
    color: '#FDE68A', emissive: '#D97706', glowColor: '#FCD34D',
    textureType: 'cluster',
    distanceFromEarth: '33,900 light-years',
    size: '~180 light-years across',
    mass: '~450,000 solar masses',
    age: '~12.7 billion years',
    constellation: 'Canes Venatici',
    galacticRegion: 'stellar-halo',
    description: 'M3 is one of the largest and most massive globular clusters. It contains about 500,000 stars and is one of the most studied clusters for variable stars. It has more variable stars than any other known globular cluster.',
    descriptionUz: 'M3 — eng yirik va eng massiv globulyar klasterlardan biri. Unda taxminan 500,000 yulduz mavjud.',
    facts: [
      'One of the largest globular clusters',
      'Contains ~500,000 stars',
      'Most variable stars of any globular cluster',
      '33,900 light-years in Canes Venatici',
      '12.7 billion years old'
    ],
    wikiQuery: 'M3 globular cluster', nasaQuery: 'M3 NGC 5272 globular cluster',
    related: ['m13-hercules', 'm5-cluster', 'omega-centauri']
  },
  {
    id: 'm5-cluster',
    name: 'M5 (NGC 5904)',
    type: 'Globular Star Cluster',
    subtype: 'NGC 5904',
    scaleZone: 7,
    position: { x: -100, y: 50, z: 60 },
    radius: 2.4,
    color: '#FDE68A', emissive: '#D97706', glowColor: '#FCD34D',
    textureType: 'cluster',
    distanceFromEarth: '24,500 light-years',
    size: '~165 light-years across',
    mass: '~350,000 solar masses',
    age: '~13 billion years',
    constellation: 'Serpens',
    galacticRegion: 'stellar-halo',
    description: 'M5 is one of the oldest known globular clusters at ~13 billion years. It contains over 100,000 stars and is considered one of the most beautiful globular clusters visible from the Northern Hemisphere.',
    descriptionUz: 'M5 — ~13 milliard yoshdagi eng qadimgi globulyar klasterlardan biri. Unda 100,000 dan ortiq yulduz mavjud.',
    facts: [
      'One of the oldest globular clusters — ~13 billion years',
      'Contains 100,000+ stars',
      'One of the most beautiful globular clusters',
      '24,500 light-years in Serpens',
      'Contains a pulsar (M5 PSR)'
    ],
    wikiQuery: 'M5 globular cluster', nasaQuery: 'M5 NGC 5904 globular cluster',
    related: ['m13-hercules', 'm3-cluster', 'm15-cluster']
  },
  {
    id: 'm15-cluster',
    name: 'M15 (NGC 7078)',
    type: 'Globular Star Cluster',
    subtype: 'NGC 7078 — Core-Collapsed',
    scaleZone: 7,
    position: { x: 180, y: -20, z: 80 },
    radius: 2.3,
    color: '#FDE68A', emissive: '#D97706', glowColor: '#FCD34D',
    textureType: 'cluster',
    distanceFromEarth: '33,600 light-years',
    size: '~175 light-years across',
    mass: '~560,000 solar masses',
    age: '~12 billion years',
    constellation: 'Pegasus',
    galacticRegion: 'stellar-halo',
    description: 'M15 is a core-collapsed globular cluster with an extremely dense center. It may contain an intermediate-mass black hole at its core. It also hosts the planetary nebula Pease 1 — one of only four known planetary nebulae in globular clusters.',
    descriptionUz: 'M15 — juda zich markazga ega yadrosi qulagan globulyar klaster. Uning markazida oraliq massali qora tuynuk bo\'lishi mumkin.',
    facts: [
      'Core-collapsed — extremely dense center',
      'May contain an intermediate-mass black hole',
      'Hosts planetary nebula Pease 1 — rare in globulars',
      '33,600 light-years in Pegasus',
      'Contains over 100,000 stars'
    ],
    wikiQuery: 'M15 globular cluster', nasaQuery: 'M15 NGC 7078 globular cluster',
    related: ['m13-hercules', 'm3-cluster', 'm5-cluster']
  },
  {
    id: '47-tucanae',
    name: '47 Tucanae (NGC 104)',
    type: 'Globular Star Cluster',
    subtype: 'NGC 104 — Second Brightest Globular',
    scaleZone: 7,
    position: { x: -150, y: -60, z: 100 },
    radius: 2.6,
    color: '#FDE68A', emissive: '#D97706', glowColor: '#FCD34D',
    textureType: 'cluster',
    distanceFromEarth: '13,000 light-years',
    size: '~120 light-years across',
    mass: '~700,000 solar masses',
    age: '~12.5 billion years',
    constellation: 'Tucana',
    galacticRegion: 'stellar-halo',
    description: '47 Tucanae is the second brightest globular cluster after Omega Centauri. It contains millions of stars and has a very dense core. It hosts numerous pulsars and is a key target for studying stellar dynamics in dense environments.',
    descriptionUz: '47 Tucanae — Omega Centauri dan keyin ikkinchi eng yorqin globulyar klaster. Unda millionlab yulduz mavjud.',
    facts: [
      'Second brightest globular cluster',
      'Contains millions of stars',
      'Hosts numerous millisecond pulsars',
      '13,000 light-years in Tucana',
      'Very dense core — stars packed tightly'
    ],
    wikiQuery: '47 Tucanae', nasaQuery: '47 Tucanae NGC 104 globular cluster',
    related: ['omega-centauri', 'm13-hercules', 'm15-cluster']
  }
];

export const searchAdditionalClusters = (query) => {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return ADDITIONAL_STAR_CLUSTERS.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.type.toLowerCase().includes(q) ||
    c.subtype?.toLowerCase().includes(q) ||
    c.constellation?.toLowerCase().includes(q)
  ).slice(0, 10);
};