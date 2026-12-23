// ─── Stellar Evolution Stage Definitions ────────────────────────────────────
// Data-driven stellar evolution registry. Defines evolutionary stages, mass-
// dependent paths, stellar physics approximations, internal structure, nuclear
// fusion sequences, and educational text (Uzbek primary, English secondary).
//
// All physics values are educational approximations based on standard stellar
// evolution theory. Real stars have additional dependencies (metallicity,
// rotation, mass loss, binarity) — the UI always labels projections as
// "Educational evolutionary model".

// ─── Evolutionary Stages ─────────────────────────────────────────────────────
export const STAGES = {
  molecular_cloud: {
    id: 'molecular_cloud',
    label: { uz: 'Molekulyar bulut', en: 'Molecular Cloud' },
    icon: '☁️',
    color: '#9966FF',
    description: {
      uz: "Molekulyar bulut — sovuq, zich gaz va chang bulutidir. Gravitatsiya taʼsirida bulut zichlasha boshlaydi va markazda protayulduz hosil boʻladi.",
      en: "A molecular cloud is a cold, dense cloud of gas and dust. Under gravity, the cloud begins to concentrate, forming a protostar at its center.",
    },
    physics: {
      temperature: '10–30 K',
      radius: 'light-years across',
      luminosity: 'negligible',
    },
  },
  protostar: {
    id: 'protostar',
    label: { uz: 'Protayulduz', en: 'Protostar' },
    icon: '🔥',
    color: '#FF8844',
    description: {
      uz: "Protayulduz — zichlashayotgan gaz bulutining markazida hosil boʻladigan yosh obyekt. U hali toʻliq yulduz emas — yadroda termoyadroviy reaksiya boshlanmagan. Akkrasiya diski orqali modda yigʻilib boradi.",
      en: "A protostar is a young object forming at the center of a collapsing cloud. It is not yet a true star — core fusion has not ignited. Matter accretes through a disk.",
    },
    physics: {
      temperature: '~3,000 K',
      radius: 'expanding',
      luminosity: 'increasing',
    },
  },
  main_sequence: {
    id: 'main_sequence',
    label: { uz: 'Asosiy ketma-ketlik', en: 'Main Sequence' },
    icon: '⭐',
    color: '#FFDD44',
    description: {
      uz: "Asosiy ketma-ketlik — yulduz hayotining eng uzoq davom etadigan asosiy bosqichi. Bu davrda yadroda vodorod geliyga aylanadi (termoyadroviy sintez). Yulduz barqaror va yorqin boʻladi.",
      en: "The main sequence is the longest stage of a star's life. Hydrogen fuses into helium in the core (nuclear fusion). The star is stable and luminous.",
    },
    physics: {
      temperature: 'mass-dependent',
      radius: 'mass-dependent',
      luminosity: 'mass-dependent',
    },
  },
  red_giant: {
    id: 'red_giant',
    label: { uz: 'Qizil gigant', en: 'Red Giant' },
    icon: '🔴',
    color: '#FF4422',
    description: {
      uz: "Qizil gigant — past va oʻrta massali yulduzlarning keyingi bosqichi. Yadrodagi vodorod tugagach, tashqi qatlamlar kengayadi va soviy. Yulduz kattalashadi va qizil rangga kiradi.",
      en: "A red giant is the next stage for low/intermediate-mass stars. After core hydrogen is exhausted, outer layers expand and cool. The star grows larger and redder.",
    },
    physics: {
      temperature: '~3,000–4,000 K',
      radius: '~100× original',
      luminosity: '~1,000× original',
    },
  },
  supergiant: {
    id: 'supergiant',
    label: { uz: 'Supergigant', en: 'Supergiant' },
    icon: '🌟',
    color: '#FF6622',
    description: {
      uz: "Supergigant — massiv yulduzlarning keyingi bosqichi. Yadroda ogʻir elementlar sintezi davom etadi. Yulduz juda katta va yorqin boʻladi, lekin qisqa umr koʻradi.",
      en: "A supergiant is the next stage for massive stars. Heavier element fusion continues in the core. The star becomes extremely large and luminous, but short-lived.",
    },
    physics: {
      temperature: '~3,500–5,000 K',
      radius: '~1,000× original',
      luminosity: '~100,000× original',
    },
  },
  planetary_nebula: {
    id: 'planetary_nebula',
    label: { uz: 'Sayyora tumanligi', en: 'Planetary Nebula' },
    icon: '🌸',
    color: '#66DDFF',
    description: {
      uz: "Sayyora tumanligi — oʻrta massali yulduzning tashqi qatlamlari kosmosga uchib chiqqanda hosil boʻladigan gaz qobigʻi. BU SAYYORA EMAS — nomi tarixiy sabablardan kelib chiqqan. Markazda oq mitti yulduz qoladi.",
      en: "A planetary nebula is a shell of gas ejected by an intermediate-mass star. IT IS NOT A PLANET — the name is historical. A white dwarf remains at the center.",
    },
    physics: {
      temperature: '~10,000 K (shell)',
      radius: 'expanding',
      luminosity: 'fading',
    },
  },
  white_dwarf: {
    id: 'white_dwarf',
    label: { uz: 'Oq mitti', en: 'White Dwarf' },
    icon: '⚪',
    color: '#DDEEFF',
    description: {
      uz: "Oq mitti — past va oʻrta massali yulduzlarning qoldigʻi. Juda ixcham, issiq, lekin yadroda termoyadroviy reaksiya yoʻq. Vaqt oʻtib soviy va qorongʻi boʻladi.",
      en: "A white dwarf is the remnant of low/intermediate-mass stars. Very compact, hot, but with no core fusion. It gradually cools and dims over time.",
    },
    physics: {
      temperature: '~100,000 K → cooling',
      radius: '~Earth-sized',
      luminosity: 'fading',
    },
  },
  supernova: {
    id: 'supernova',
    label: { uz: 'Supernova', en: 'Supernova' },
    icon: '💥',
    color: '#FFFFFF',
    description: {
      uz: "Supernova — massiv yulduzning yadrosi qulaganda sodir boʻladigan ulkan portlash. Tashqi qatlamlari kosmosga ulkan tezlikda uchib chiqadi. Qoldiq neytron yulduzi yoki qora tuynuk boʻladi.",
      en: "A supernova is a colossal explosion when a massive star's core collapses. Outer layers are ejected at enormous speeds. The remnant becomes a neutron star or black hole.",
    },
    physics: {
      temperature: '~10^9 K (peak)',
      radius: 'expanding',
      luminosity: '~10^9× original (peak)',
    },
  },
  neutron_star: {
    id: 'neutron_star',
    label: { uz: 'Neytron yulduzi', en: 'Neutron Star' },
    icon: '🔵',
    color: '#A5F3FC',
    description: {
      uz: "Neytron yulduzi — supernova qoldigʻi. Massasi Quyoshnikiga yaqin, lekin radiusi atigi ~10 km. Haddan tashqari zich. Tez aylanadi va kuchli magnit maydonga ega. Pulsar boʻlishi mumkin.",
      en: "A neutron star is a supernova remnant. Mass near the Sun's, but radius only ~10 km. Extremely dense. Rotates rapidly with a strong magnetic field. May be a pulsar.",
    },
    physics: {
      temperature: '~10^6 K',
      radius: '~10 km',
      density: '~10^17 kg/m³',
    },
  },
  black_hole: {
    id: 'black_hole',
    label: { uz: 'Qora tuynuk', en: 'Black Hole' },
    icon: '⚫',
    color: '#1A0A2A',
    description: {
      uz: "Qora tuynuk — eng massiv yulduzlarning supernova qoldigʻi. Gravitatsiya shunchalik kuchliki, hatto yorugʻlik ham qocholmaydi. Voqeadan oldingi chiziq (event horizon) ichkarisiga hech narsa qaytmaydi.",
      en: "A black hole is the remnant of the most massive stars after supernova. Gravity is so strong that not even light escapes. Nothing returns from inside the event horizon.",
    },
    physics: {
      temperature: 'n/a (event horizon)',
      radius: '~Schwarzschild radius',
      density: 'singularity',
    },
  },
};

// ─── Mass-Dependent Evolutionary Paths ───────────────────────────────────────
export const EVOLUTION_PATHS = [
  {
    id: 'very_low_mass',
    massRange: [0.08, 0.5],
    label: { uz: 'Juda past massali yulduz', en: 'Very low-mass star' },
    stages: ['molecular_cloud', 'protostar', 'main_sequence', 'red_giant', 'white_dwarf'],
    stageFractions: [0.02, 0.03, 0.90, 0.04, 0.01],
    finalRemnant: 'white_dwarf',
    lifetimeYears: (m) => 1e12 * Math.pow(m, -2.5),
  },
  {
    id: 'low_mass',
    massRange: [0.5, 1.5],
    label: { uz: "Past massali yulduz (Quyoshga oʻxshash)", en: 'Low-mass star (Sun-like)' },
    stages: ['molecular_cloud', 'protostar', 'main_sequence', 'red_giant', 'planetary_nebula', 'white_dwarf'],
    stageFractions: [0.02, 0.03, 0.85, 0.06, 0.02, 0.02],
    finalRemnant: 'white_dwarf',
    lifetimeYears: (m) => 1e10 * Math.pow(m, -2.5),
  },
  {
    id: 'intermediate_mass',
    massRange: [1.5, 8],
    label: { uz: "Oʻrta massali yulduz", en: 'Intermediate-mass star' },
    stages: ['molecular_cloud', 'protostar', 'main_sequence', 'red_giant', 'planetary_nebula', 'white_dwarf'],
    stageFractions: [0.01, 0.02, 0.82, 0.08, 0.04, 0.03],
    finalRemnant: 'white_dwarf',
    lifetimeYears: (m) => 1e10 * Math.pow(m, -2.5),
  },
  {
    id: 'high_mass',
    massRange: [8, 25],
    label: { uz: 'Massiv yulduz', en: 'High-mass star' },
    stages: ['molecular_cloud', 'protostar', 'main_sequence', 'supergiant', 'supernova', 'neutron_star'],
    stageFractions: [0.01, 0.02, 0.70, 0.15, 0.05, 0.07],
    finalRemnant: 'neutron_star',
    lifetimeYears: (m) => 1e7 * Math.pow(m / 10, -1.5),
  },
  {
    id: 'very_high_mass',
    massRange: [25, 100],
    label: { uz: 'Juda massiv yulduz', en: 'Very high-mass star' },
    stages: ['molecular_cloud', 'protostar', 'main_sequence', 'supergiant', 'supernova', 'black_hole'],
    stageFractions: [0.01, 0.02, 0.65, 0.17, 0.05, 0.10],
    finalRemnant: 'black_hole',
    lifetimeYears: (m) => 5e6 * Math.pow(m / 25, -1.5),
  },
];

// ─── Get the evolutionary path for a given mass ──────────────────────────────
export function getEvolutionPath(mass) {
  for (const path of EVOLUTION_PATHS) {
    if (mass >= path.massRange[0] && mass < path.massRange[1]) return path;
  }
  return EVOLUTION_PATHS[EVOLUTION_PATHS.length - 1];
}

// ─── Get the stage at a given progress (0-1) ────────────────────────────────
export function getStageAtProgress(path, progress) {
  let cumulative = 0;
  for (let i = 0; i < path.stages.length; i++) {
    cumulative += path.stageFractions[i];
    if (progress < cumulative) {
      const stageStart = cumulative - path.stageFractions[i];
      const localProgress = (progress - stageStart) / path.stageFractions[i];
      return {
        stageId: path.stages[i],
        stageIndex: i,
        localProgress: Math.max(0, Math.min(1, localProgress)),
      };
    }
  }
  const lastIdx = path.stages.length - 1;
  return { stageId: path.stages[lastIdx], stageIndex: lastIdx, localProgress: 1 };
}

// ─── Calculate stellar lifetime in years ────────────────────────────────────
export function calculateStellarLifetime(mass) {
  const path = getEvolutionPath(mass);
  return path.lifetimeYears(mass);
}

// ─── Format years for display ───────────────────────────────────────────────
export function formatYears(years) {
  if (years >= 1e12) return `~${(years / 1e12).toFixed(1)} trillion yil`;
  if (years >= 1e9) return `~${(years / 1e9).toFixed(1)} milliard yil`;
  if (years >= 1e6) return `~${(years / 1e6).toFixed(1)} million yil`;
  if (years >= 1e3) return `~${(years / 1e3).toFixed(0)} ming yil`;
  return `~${years.toFixed(0)} yil`;
}

// ─── Internal Structure Definitions ─────────────────────────────────────────
export const INTERNAL_STRUCTURES = {
  molecular_cloud: [
    { name: { uz: 'Gaz va chang', en: 'Gas and dust' }, radius: 1.0, color: '#9966FF' },
  ],
  protostar: [
    { name: { uz: 'Akkrasiya diski', en: 'Accretion disk' }, radius: 1.0, color: '#FF8844' },
    { name: { uz: 'Protayulduz yadrosi', en: 'Protostellar core' }, radius: 0.3, color: '#FFDDAA' },
  ],
  main_sequence_low: [
    { name: { uz: 'Fotosfera', en: 'Photosphere' }, radius: 1.0, color: '#FFDD44' },
    { name: { uz: 'Konvektiv mintaqa', en: 'Convective zone' }, radius: 0.7, color: '#FFAA22' },
    { name: { uz: 'Radiativ mintaqa', en: 'Radiative zone' }, radius: 0.25, color: '#FF8800' },
    { name: { uz: 'Yadro (H→He)', en: 'Core (H→He fusion)' }, radius: 0.1, color: '#FF4400' },
  ],
  main_sequence_high: [
    { name: { uz: 'Fotosfera', en: 'Photosphere' }, radius: 1.0, color: '#AADDFF' },
    { name: { uz: 'Radiativ mintaqa', en: 'Radiative zone' }, radius: 0.6, color: '#88CCFF' },
    { name: { uz: 'Konvektiv yadro', en: 'Convective core' }, radius: 0.2, color: '#FF4400' },
  ],
  red_giant: [
    { name: { uz: 'Kengaygan qatlam', en: 'Expanded envelope' }, radius: 1.0, color: '#FF4422' },
    { name: { uz: 'Konvektiv mintaqa', en: 'Convective zone' }, radius: 0.5, color: '#FF6622' },
    { name: { uz: 'Inert geliy yadrosi', en: 'Inert helium core' }, radius: 0.05, color: '#FFDDAA' },
  ],
  supergiant: [
    { name: { uz: 'Kengaygan qatlam', en: 'Expanded envelope' }, radius: 1.0, color: '#FF6622' },
    { name: { uz: 'Konvektiv mintaqa', en: 'Convective zone' }, radius: 0.4, color: '#FF8844' },
    { name: { uz: 'Ogʻir elementlar yadrosi', en: 'Heavy element core' }, radius: 0.08, color: '#FF2200' },
  ],
  white_dwarf: [
    { name: { uz: 'Sirt (issiq)', en: 'Surface (hot)' }, radius: 1.0, color: '#DDEEFF' },
    { name: { uz: 'Degeneratsiyalangan yadro', en: 'Degenerate core' }, radius: 0.8, color: '#AACCFF' },
  ],
  neutron_star: [
    { name: { uz: 'Qattiq qobiq', en: 'Solid crust' }, radius: 1.0, color: '#A5F3FC' },
    { name: { uz: 'Neytron suyuqligi', en: 'Neutron fluid' }, radius: 0.7, color: '#67E8F9' },
    { name: { uz: 'Yadro', en: 'Core' }, radius: 0.3, color: '#FFFFFF' },
  ],
  black_hole: [
    { name: { uz: 'Voqeadan oldingi chiziq', en: 'Event horizon' }, radius: 1.0, color: '#000000' },
    { name: { uz: 'Singulyarlik', en: 'Singularity' }, radius: 0.01, color: '#1A0A2A' },
  ],
};

// ─── Nuclear Fusion Sequences ───────────────────────────────────────────────
export const FUSION_SEQUENCES = {
  low_mass: {
    label: { uz: 'Vodorod sintezi (proton-proton zanjiri)', en: 'Hydrogen fusion (proton-proton chain)' },
    steps: [
      { input: '4 ¹H (vodorod)', output: '¹He (geliy) + energiya', note: { uz: 'Asosiy reaksiya', en: 'Primary reaction' } },
    ],
    description: {
      uz: "Quyosh massali yulduzlarda proton-proton zanjiri orqali vodorod geliyga aylanadi. Bu yulduzning asosiy energiya manbai.",
      en: "In Sun-mass stars, hydrogen fuses into helium via the proton-proton chain. This is the star's primary energy source.",
    },
  },
  high_mass: {
    label: { uz: 'CNO sikli va ogʻir elementlar sintezi', en: 'CNO cycle and heavy element fusion' },
    steps: [
      { input: '¹H (vodorod)', output: '¹He (geliy)', note: { uz: 'CNO sikli', en: 'CNO cycle' } },
      { input: '³He (geliy)', output: '¹²C (uglerod)', note: { uz: 'Uchlik-alfa', en: 'Triple-alpha' } },
      { input: '¹²C (uglerod)', output: '¹⁶O (kislorod)', note: { uz: 'Uglerod yonishi', en: 'Carbon burning' } },
      { input: '¹⁶O (kislorod)', output: '²⁸Si (kremniy)', note: { uz: 'Kislorod yonishi', en: 'Oxygen burning' } },
      { input: '²⁸Si (kremniy)', output: '⁵⁶Fe (temir)', note: { uz: 'Kremniy yonishi', en: 'Silicon burning' } },
    ],
    description: {
      uz: "Massiv yulduzlarda CNO sikli vodorodni geliyga aylantiradi. Keyin geliy, uglerod, kislorod va kremniy ketma-ket yonib, oxirida temir hosil boʻladi. Temirdan ogʻirroq elementlar faqat supernovada hosil boʻladi.",
      en: "In massive stars, the CNO cycle converts hydrogen to helium. Then helium, carbon, oxygen, and silicon burn sequentially, producing iron. Elements heavier than iron form only in supernovae.",
    },
  },
};

// ─── Mass Presets ────────────────────────────────────────────────────────────
export const MASS_PRESETS = [
  { value: 0.1, label: '0.1 M☉', desc: { uz: 'Qizil mitti', en: 'Red dwarf' } },
  { value: 1, label: '1 M☉', desc: { uz: 'Quyosh', en: 'Sun' } },
  { value: 5, label: '5 M☉', desc: { uz: "Oʻrta massiv", en: 'Intermediate' } },
  { value: 10, label: '10 M☉', desc: { uz: 'Massiv', en: 'Massive' } },
  { value: 20, label: '20 M☉', desc: { uz: 'Yuqori massiv', en: 'High mass' } },
  { value: 50, label: '50 M☉', desc: { uz: 'Juda massiv', en: 'Very massive' } },
];

// ─── Time Scale Presets ──────────────────────────────────────────────────────
export const TIME_SCALES = [
  { value: 1, label: '1×' },
  { value: 1000, label: '1K×' },
  { value: 1000000, label: '1M×' },
  { value: 1000000000, label: '1B×' },
];

// ─── Metallicity Options ────────────────────────────────────────────────────
export const METALLICITY_OPTIONS = [
  { value: 'low', label: { uz: 'Past', en: 'Low' }, desc: { uz: "Kam metallar — kuchli shamol, massani yoʻqotish", en: 'Few metals — strong winds, mass loss' } },
  { value: 'solar', label: { uz: "Quyoshga oʻxshash", en: 'Solar-like' }, desc: { uz: "Oʻrtacha metallar", en: 'Moderate metals' } },
  { value: 'high', label: { uz: 'Yuqori', en: 'High' }, desc: { uz: "Koʻp metallar — zaif shamol", en: 'Many metals — weak winds' } },
];

// ─── Rotation Options ────────────────────────────────────────────────────────
export const ROTATION_OPTIONS = [
  { value: 'slow', label: { uz: 'Sekin', en: 'Slow' }, desc: { uz: 'Kam aralashish', en: 'Less mixing' } },
  { value: 'medium', label: { uz: "Oʻrta", en: 'Medium' }, desc: { uz: "Oʻrtacha aralashish", en: 'Moderate mixing' } },
  { value: 'fast', label: { uz: 'Tez', en: 'Fast' }, desc: { uz: "Kuchli aralashish — massani yoʻqotish", en: 'Strong mixing — mass loss' } },
];