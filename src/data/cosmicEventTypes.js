// ─── Cosmic Event Type Definitions ─────────────────────────────────────────
// Data-driven event registry. Each event type defines its stages, scientific
// explanation (Uzbek primary, English secondary), data-source classification,
// and visual configuration. Adding a new event type only requires adding an
// entry here — no engine rewrite needed.

// Data source classifications:
//   'educational_simulation'  — physics-inspired visualization, not a real event
//   'illustrative_visualization' — simplified visual, labeled as illustrative
//   'observed_event' — based on real observational data

export const EVENT_DATA_SOURCES = {
  educational_simulation: {
    uz: "Taʼlimiy simulyatsiya",
    en: "Educational simulation",
  },
  illustrative_visualization: {
    uz: "Illyustrativ vizualizatsiya",
    en: "Illustrative visualization",
  },
  observed_event: {
    uz: "Kuzatilgan hodisa",
    en: "Observed event",
  },
};

// Helper: determine which events an object can trigger
export function getApplicableEvents(obj) {
  if (!obj) return [];
  const events = [];
  const tt = obj.textureType || '';
  const type = obj.type || '';
  const cat = obj.category || '';

  const isStar = tt === 'sun' || (type && type.includes('Star') &&
    !type.includes('Neutron') && !type.includes('Pulsar') && !type.includes('Magnetar') && !type.includes('White Dwarf'));
  if (isStar) {
    events.push('supernova');
    if (type && type.includes('Binary')) events.push('binary_interaction');
  }
  if (type && (type.includes('White Dwarf') || type.includes('Binary'))) {
    events.push('nova');
  }
  if (tt === 'magnetar' || cat === 'magnetar' || type === 'Magnetar') {
    events.push('magnetar_flare');
  }
  if (tt === 'pulsar' || cat === 'pulsar' || type === 'Pulsar') {
    events.push('pulsar_glitch');
  }
  if (tt === 'neutron_star' || cat === 'neutron_star' || type === 'Neutron Star') {
    events.push('stellar_merger');
  }
  if (tt === 'black_hole' || type.includes('Black Hole')) {
    events.push('black_hole_accretion');
    events.push('stellar_merger');
  }
  if (tt.startsWith('nebula') || type.includes('Nebula') || type.includes('Molecular Cloud')) {
    events.push('star_formation');
  }
  if (type === 'Periodic Comet' || tt === 'comet' || type.includes('Comet')) {
    events.push('comet_pass');
  }
  if (obj.id === 'earth' || type === 'Planet' || type === 'Terrestrial Planet') {
    events.push('meteor_shower');
  }
  return events;
}

export const COSMIC_EVENT_TYPES = {
  // ─── 1. SUPERNOVA ───────────────────────────────────────────────────────
  supernova: {
    id: 'supernova',
    label: { uz: 'Supernova', en: 'Supernova' },
    icon: '💥',
    category: 'stellar',
    dataSource: 'educational_simulation',
    defaultDuration: 10,
    stages: [
      { id: 'stable',       label: { uz: 'Barqaror yulduz', en: 'Stable star' },           range: [0.00, 0.08] },
      { id: 'instability',  label: { uz: 'Beqarorlik', en: 'Stellar instability' },       range: [0.08, 0.18] },
      { id: 'brightening',  label: { uz: 'Tez yorqinlashish', en: 'Rapid brightening' },   range: [0.18, 0.30] },
      { id: 'collapse',     label: { uz: 'Yadro qulashi', en: 'Core collapse' },           range: [0.30, 0.38] },
      { id: 'explosion',    label: { uz: 'Portlash', en: 'Explosive outburst' },           range: [0.38, 0.52] },
      { id: 'ejecta',       label: { uz: 'Ajralib chiqish', en: 'Expanding ejecta' },      range: [0.52, 0.72] },
      { id: 'remnant',      label: { uz: 'Qoldiq', en: 'Supernova remnant' },              range: [0.72, 1.00] },
    ],
    scientificExplanation: {
      uz: "Supernova — massiv yulduzlarning hayotining oxirida sodir boʻladigan juda kuchli yulduz portlashi. Yulduzning yadrosi qulaganda, tashqi qatlamlari kosmosga ulkan tezlikda uchib chiqadi va supernova qoldigʻini hosil qiladi.",
      en: "A supernova is a powerful stellar explosion at the end of a massive star's life. When the stellar core collapses, the outer layers are ejected into space at enormous speeds, forming a supernova remnant.",
    },
    advancedInfo: {
      uz: "Yulduz massasiga qarab, qoldiq neytron yulduzi yoki qora tuynuk boʻlishi mumkin. Massasi Quyoshnikidan 8-25 baravar boʻlgan yulduzlar neytron yulduzga, undan kattalari qora tuynukqa aylanadi.",
      en: "Depending on the star's mass, the remnant becomes a neutron star or a black hole. Stars 8-25 solar masses form neutron stars; more massive ones form black holes.",
    },
    visualConfig: {
      mode: 'explosion',
      particleCount: 600,
      colorStages: ['#FFFFFF', '#FFEECC', '#FFAA44', '#FF4422', '#882200'],
      shockwaveColor: '#FFEECC',
      flashColor: '#FFFFFF',
      remnantType: 'auto',
    },
  },

  // ─── 2. NOVA ────────────────────────────────────────────────────────────
  nova: {
    id: 'nova',
    label: { uz: 'Nova', en: 'Nova' },
    icon: '✨',
    category: 'stellar',
    dataSource: 'educational_simulation',
    defaultDuration: 7,
    stages: [
      { id: 'stable',     label: { uz: 'Barqaror', en: 'Stable' },                range: [0.00, 0.15] },
      { id: 'buildup',    label: { uz: 'Modda toʻplanishi', en: 'Mass buildup' },  range: [0.15, 0.40] },
      { id: 'ignition',   label: { uz: 'Yonish', en: 'Thermonuclear ignition' },   range: [0.40, 0.55] },
      { id: 'peak',       label: { uz: 'Choʻqqi', en: 'Peak brightness' },         range: [0.55, 0.70] },
      { id: 'decline',    label: { uz: 'Soʻnish', en: 'Decline' },                  range: [0.70, 1.00] },
    ],
    scientificExplanation: {
      uz: "Nova — oq mitti yulduzning yuzasida toʻplangan vodorodning termoyadroviy portlashi. Bu supernovadan kuchsizroq va yulduz butunlay vayron boʻlmaydi.",
      en: "A nova is a thermonuclear explosion of accreted hydrogen on a white dwarf's surface. It is less energetic than a supernova and does not destroy the star.",
    },
    visualConfig: {
      mode: 'explosion',
      particleCount: 250,
      colorStages: ['#FFFFFF', '#AAEEFF', '#4488FF', '#224488'],
      shockwaveColor: '#AAEEFF',
      flashColor: '#DDFFFF',
      remnantType: 'none',
      intensity: 0.4,
    },
  },

  // ─── 3. MAGNETAR FLARE ──────────────────────────────────────────────────
  magnetar_flare: {
    id: 'magnetar_flare',
    label: { uz: 'Magnitar chaqnashi', en: 'Magnetar flare' },
    icon: '🧲',
    category: 'magnetic',
    dataSource: 'educational_simulation',
    defaultDuration: 6,
    stages: [
      { id: 'quiescent',  label: { uz: 'Tinch holat', en: 'Quiescent' },                range: [0.00, 0.15] },
      { id: 'stress',     label: { uz: 'Magnit maydon kuchlanishi', en: 'Field stress' }, range: [0.15, 0.35] },
      { id: 'release',    label: { uz: 'Energiya chiqarishi', en: 'Energy release' },     range: [0.35, 0.50] },
      { id: 'flash',      label: { uz: 'Yuqori energiya chaqnashi', en: 'High-energy flash' }, range: [0.50, 0.65] },
      { id: 'relaxation', label: { uz: 'Maydon boʻshashishi', en: 'Field relaxation' }, range: [0.65, 1.00] },
    ],
    scientificExplanation: {
      uz: "Magnitar chaqnashi — magnitarning juda kuchli magnit maydonining qayta tuzlanishi natijasida chiqarilgan ulkan energiya. Bu portlash emas, balki elektromagnit energiya chiqarishdir.",
      en: "A magnetar flare is a massive release of energy from the reconfiguration of a magnetar's extremely strong magnetic field. This is not an explosion but an electromagnetic energy release.",
    },
    visualConfig: {
      mode: 'flare',
      particleCount: 200,
      colorStages: ['#FF4444', '#FF8844', '#FFCCAA'],
      ringColor: '#FF4444',
      flashColor: '#FF6644',
      electromagnetic: true,
    },
  },

  // ─── 4. PULSAR GLITCH ───────────────────────────────────────────────────
  pulsar_glitch: {
    id: 'pulsar_glitch',
    label: { uz: 'Pulsar glitch', en: 'Pulsar glitch' },
    icon: '📡',
    category: 'magnetic',
    dataSource: 'educational_simulation',
    defaultDuration: 8,
    stages: [
      { id: 'normal',      label: { uz: 'Normal aylanish', en: 'Normal rotation' },              range: [0.00, 0.25] },
      { id: 'glitch',      label: { uz: "Toʻsatdan aylanish oʻzgarishi", en: 'Sudden rotational change' }, range: [0.25, 0.35] },
      { id: 'new_state',   label: { uz: 'Yangi aylanish holati', en: 'New rotation state' },     range: [0.35, 0.60] },
      { id: 'recovery',    label: { uz: 'Tiklanish', en: 'Recovery' },                           range: [0.60, 1.00] },
    ],
    scientificExplanation: {
      uz: "Pulsar glitch — neytron yulduz ichki tuzilmasining qayta tuzlanishi natijasida aylanish tezligining toʻsatdan ortishi. Bu pulsar signalining oʻzgarishiga olib keladi.",
      en: "A pulsar glitch is a sudden increase in rotation speed caused by internal structure rearrangement within the neutron star. This changes the pulsar's signal.",
    },
    visualConfig: {
      mode: 'glitch',
      speedChangeFactor: 1.8,
      flashColor: '#67E8F9',
    },
  },

  // ─── 5. BLACK HOLE ACCRETION ────────────────────────────────────────────
  black_hole_accretion: {
    id: 'black_hole_accretion',
    label: { uz: 'Akkrasiya hodisasi', en: 'Accretion event' },
    icon: '🕳️',
    category: 'gravitational',
    dataSource: 'educational_simulation',
    defaultDuration: 10,
    stages: [
      { id: 'approach',    label: { uz: 'Modda yaqinlashishi', en: 'Matter approaches' },        range: [0.00, 0.20] },
      { id: 'intensify',   label: { uz: 'Disk kuchayishi', en: 'Disk intensifies' },           range: [0.20, 0.45] },
      { id: 'hot_inner',   label: { uz: 'Ichki disk yorqinlashishi', en: 'Inner disk brightens' }, range: [0.45, 0.70] },
      { id: 'infall',      label: { uz: 'Modda tushishi', en: 'Material falls inward' },         range: [0.70, 0.90] },
      { id: 'relativistic', label: { uz: 'Relativistik effektlar', en: 'Relativistic effects' }, range: [0.90, 1.00] },
    ],
    scientificExplanation: {
      uz: "Akkrasiya — moddaning qora tuynuk atrofida aylanib, ichkariga tushishi. Modda akkrasiya diskida isiydi va qora tuynukka tushganda rentgen nurlari chiqaradi.",
      en: "Accretion is matter spiraling around a black hole and falling inward. Material heats up in the accretion disk and emits X-rays as it falls toward the black hole.",
    },
    visualConfig: {
      mode: 'accretion',
      particleCount: 300,
      infallColor: '#FFEECC',
      diskBoost: 2.5,
    },
  },

  // ─── 6. BINARY STAR INTERACTION ─────────────────────────────────────────
  binary_interaction: {
    id: 'binary_interaction',
    label: { uz: "Ikkilik yulduzlararo oʻzaro taʼsir", en: 'Binary star interaction' },
    icon: '💫',
    category: 'stellar',
    dataSource: 'educational_simulation',
    defaultDuration: 10,
    stages: [
      { id: 'normal',      label: { uz: 'Normal ikkilik', en: 'Normal binary' },        range: [0.00, 0.15] },
      { id: 'tidal',       label: { uz: 'Maraziy buzilish', en: 'Tidal distortion' },   range: [0.15, 0.40] },
      { id: 'transfer',    label: { uz: "Massa oʻtkazma", en: 'Mass transfer' },       range: [0.40, 0.70] },
      { id: 'accretion',   label: { uz: 'Akkrasiya', en: 'Accretion behavior' },        range: [0.70, 1.00] },
    ],
    scientificExplanation: {
      uz: "Ikkilik yulduzlararo oʻzaro taʼsir — ikki yulduz yaqinlashganda bir-biriga modda oʻtkazishi. Bu maraziy buzilish va massa oʻtkazmasiga olib keladi.",
      en: "Binary star interaction occurs when two stars approach and transfer matter between them, causing tidal distortion and mass transfer.",
    },
    visualConfig: {
      mode: 'tidal',
      particleCount: 150,
      streamColor: '#FFAA66',
    },
  },

  // ─── 7. STAR FORMATION ──────────────────────────────────────────────────
  star_formation: {
    id: 'star_formation',
    label: { uz: 'Yulduz hosil boʻlishi', en: 'Star formation' },
    icon: '🌱',
    category: 'formation',
    dataSource: 'illustrative_visualization',
    defaultDuration: 12,
    stages: [
      { id: 'cloud',       label: { uz: 'Molekulyar bulut', en: 'Molecular cloud' },        range: [0.00, 0.15] },
      { id: 'density',     label: { uz: 'Zichlik ortishi', en: 'Density concentration' },    range: [0.15, 0.35] },
      { id: 'collapse',    label: { uz: 'Gravitatsion qulash', en: 'Gravitational collapse' }, range: [0.35, 0.55] },
      { id: 'protostar',   label: { uz: 'Protayulduz', en: 'Protostar' },                   range: [0.55, 0.75] },
      { id: 'young_star',  label: { uz: 'Yosh yulduz', en: 'Young star' },                  range: [0.75, 1.00] },
    ],
    scientificExplanation: {
      uz: "Yulduz hosil boʻlishi — molekulyar bulutning gravitatsiyaviy qulashi natijasida protayulduz va keyin yosh yulduz hosil boʻlishi. Gaz va chang zichlashib, markazda yulduz paydo boʻladi.",
      en: "Star formation is the gravitational collapse of a molecular cloud into a protostar and then a young star. Gas and dust concentrate, forming a star at the center.",
    },
    visualConfig: {
      mode: 'formation',
      particleCount: 400,
      gasColor: '#9966FF',
      protostarColor: '#FFDDAA',
    },
  },

  // ─── 8. COMET CLOSE PASS ─────────────────────────────────────────────────
  comet_pass: {
    id: 'comet_pass',
    label: { uz: 'Yaqin quyosh uchishi', en: 'Close solar pass' },
    icon: '☄️',
    category: 'orbital',
    dataSource: 'illustrative_visualization',
    defaultDuration: 10,
    stages: [
      { id: 'approach',   label: { uz: 'Yaqinlashish', en: 'Approaching Sun' },     range: [0.00, 0.30] },
      { id: 'perihelion', label: { uz: 'Perigeliy', en: 'Perihelion (closest)' },   range: [0.30, 0.50] },
      { id: 'peak',       label: { uz: 'Maksimal faollik', en: 'Peak activity' },    range: [0.50, 0.65] },
      { id: 'recede',     label: { uz: 'Uzoqlashish', en: 'Receding' },             range: [0.65, 1.00] },
    ],
    scientificExplanation: {
      uz: "Kometaning yaqin quyosh uchishi — kometaning Quyoshga eng yaqin kelganda komasi va dumi eng yorqin boʻladigan davri. Dum Quyoshdan uzoqlashga yoʻnalgan boʻladi.",
      en: "A comet's close solar pass is when it is nearest the Sun and its coma and tail are brightest. The tail always points away from the Sun.",
    },
    visualConfig: {
      mode: 'comet',
      particleCount: 350,
      tailColor: '#AAEEFF',
      comaColor: '#FFFFFF',
    },
  },

  // ─── 9. METEOR SHOWER ────────────────────────────────────────────────────
  meteor_shower: {
    id: 'meteor_shower',
    label: { uz: 'Meteor yomgʻiri', en: 'Meteor shower' },
    icon: '🌠',
    category: 'atmospheric',
    dataSource: 'illustrative_visualization',
    defaultDuration: 8,
    stages: [
      { id: 'onset',    label: { uz: 'Boshlanish', en: 'Onset' },       range: [0.00, 0.20] },
      { id: 'peak',     label: { uz: 'Choʻqqi', en: 'Peak' },            range: [0.20, 0.70] },
      { id: 'decline',  label: { uz: 'Soʻnish', en: 'Decline' },        range: [0.70, 1.00] },
    ],
    scientificExplanation: {
      uz: "Meteor yomgʻiri — Yer kometadan qolgan chang zarralari bilan toʻqnashganda bir yoʻnalishdan (radiant) keladigan meteorlarning koʻrinishi. Barcha meteorlar bir nuqtadan keladi.",
      en: "A meteor shower occurs when Earth passes through comet debris, with meteors appearing to radiate from a single point (the radiant). All meteors come from the same direction.",
    },
    visualConfig: {
      mode: 'meteor',
      particleCount: 120,
      meteorColor: '#FFEECC',
      radiantDirection: { x: 0.3, y: 0.8, z: -0.5 },
    },
  },

  // ─── 10. STELLAR MERGER ──────────────────────────────────────────────────
  stellar_merger: {
    id: 'stellar_merger',
    label: { uz: 'Yulduzlar birlashishi', en: 'Stellar merger' },
    icon: '🌀',
    category: 'gravitational',
    dataSource: 'educational_simulation',
    defaultDuration: 12,
    stages: [
      { id: 'inspiral',  label: { uz: 'Orbital yaqinlashish', en: 'Orbital inspiral' },  range: [0.00, 0.35] },
      { id: 'close',     label: { uz: 'Yaqin yaqinlashish', en: 'Close approach' },       range: [0.35, 0.55] },
      { id: 'merger',    label: { uz: 'Birlashish', en: 'Merger' },                       range: [0.55, 0.70] },
      { id: 'energy',    label: { uz: 'Energiya chiqarishi', en: 'Energy release' },      range: [0.70, 0.85] },
      { id: 'remnant',   label: { uz: 'Qoldiq', en: 'Remnant' },                           range: [0.85, 1.00] },
    ],
    scientificExplanation: {
      uz: "Yulduzlar birlashishi — ikki ixcham obyekt (neytron yulduzlari yoki qora tuynuklar) orbital yaqinlashib birlashishi. Bu gravitatsion toʻlqinlar va yuqori energiya nurlanishini chiqaradi.",
      en: "A stellar merger is the inspiral and coalescence of two compact objects (neutron stars or black holes). This emits gravitational waves and high-energy radiation.",
    },
    advancedInfo: {
      uz: "Neytron yulduzlari birlashuvi kilonova deb ataladigan hodisani yuzaga keltiradi — bu juda qisqa davom etadigan yorqin elektromagnit portlash.",
      en: "Neutron star mergers produce a kilonova — a brief but extremely bright electromagnetic explosion.",
    },
    visualConfig: {
      mode: 'merger',
      particleCount: 500,
      colorStages: ['#FFFFFF', '#FFDDAA', '#FF6644', '#882244'],
      shockwaveColor: '#FFEECC',
      flashColor: '#FFFFFF',
      gravitationalWaves: true,
    },
  },
};

export function getEventType(eventTypeId) {
  return COSMIC_EVENT_TYPES[eventTypeId] || null;
}

export function getEventStage(eventTypeId, progress) {
  const def = COSMIC_EVENT_TYPES[eventTypeId];
  if (!def) return null;
  for (const stage of def.stages) {
    if (progress >= stage.range[0] && progress < stage.range[1]) return stage;
  }
  return def.stages[def.stages.length - 1];
}