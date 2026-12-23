// Extreme Phenomena Catalog — Extraordinary exoplanets & variable stars
// Each object includes scientificStatus and uncertainty fields to distinguish
// OBSERVED, ESTIMATED, INFERRED, MODELLED, and HYPOTHETICAL data.
// Sources: NASA Exoplanet Archive, published papers, EHT, TESS, Kepler.

export const EXTREME_PHENOMENA = [

  // ═══════════════════════════════════════════════
  // J1407 — HOST STAR (K-type pre-main-sequence)
  // ═══════════════════════════════════════════════
  {
    id: "j1407",
    name: "J1407 (V1400 Centauri)",
    type: "Star",
    subtype: "K-type Pre-Main Sequence Star",
    scaleZone: 4,
    position: { x: 72, y: 18, z: -42 },
    radius: 0.85,
    color: "#FCD34D",
    emissive: "#D97706",
    glowColor: "#FDE68A",
    textureType: "star_yellow",
    spectralClass: "K5Ve",
    distanceFromEarth: "434 light-years",
    size: "~1.0 solar radii (estimated)",
    mass: "~0.9 solar masses",
    age: "~16 million years (very young)",
    temperature: "~4,400 K (estimated)",
    description: "J1407 (also designated V1400 Centauri) is a young pre-main-sequence star in the constellation Centaurus. It is the host star of the candidate companion J1407b, whose inferred ring system represents one of the most extraordinary circum-object structures ever proposed. As a young stellar object, J1407 is still contracting toward the main sequence.",
    facts: [
      "Young pre-main-sequence K-type star (~16 million years old)",
      "Located 434 light-years from Earth in Centaurus",
      "Host of the candidate 'Super-Saturn' companion J1407b",
      "Exhibited a complex 56-day eclipse event in 2007 — interpreted as a ring transit",
      "Stellar variability complicates companion confirmation",
    ],
    wikiQuery: "V1400 Centauri",
    nasaQuery: "J1407 star",
    related: ["j1407b", "saturn", "wasp-12b"],
  },

  // ═══════════════════════════════════════════════
  // J1407b — THE "SUPER-SATURN" (candidate)
  // ═══════════════════════════════════════════════
  {
    id: "j1407b",
    name: "J1407b",
    commonName: "Super-Saturn",
    type: "Exoplanet",
    subtype: "Candidate Giant Planet / Substellar Companion",
    scientificStatus: "candidate",
    scaleZone: 4,
    position: { x: 75, y: 18, z: -43 },
    // Radius is in the same unit as its host star (solar radii): 1.5 R_Jup ≈ 0.15 R_Sun.
    // At 1.6 the companion rendered twice as large as the star it orbits.
    radius: 0.15,
    color: "#D4A574",
    emissive: "#92400E",
    glowColor: "#FDE68A",
    textureType: "j1407b",
    parentStar: "j1407",
    parentStarName: "J1407 (V1400 Centauri)",
    distanceFromEarth: "434 light-years",
    size: "~1.5 Jupiter radii (estimated)",
    mass: "~10–40 Jupiter masses (uncertain — possibly brown dwarf)",
    age: "~16 million years (same as host star)",
    temperature: "~1,500 K (estimated, from internal heat)",
    orbitalPeriod: "~13 years (inferred from 2007 transit)",
    discoveryYear: 2012,
    discoveryMethod: "Transit photometry (inferred ring system)",
    description: "J1407b is a candidate substellar companion to the young star J1407, inferred from a complex 56-day dimming event observed in 2007. The dimming pattern was modeled as a massive ring system — potentially 200× larger than Saturn's — orbiting an unseen companion. The ring architecture is inferred from photometric data, not directly imaged. The companion itself may be a giant planet or a brown dwarf. Its existence and ring system remain unconfirmed pending further observations.",
    visualizationNote: "Ilmiy asoslangan vizual model — bevosita olingan fotosurat emas.",
    uzbekNotice: "J1407b — ulkan halqa tizimi mavjud bo'lishi mumkinligi bilan mashhur astronomik obyekt. Tizimning tuzilishi J1407 yulduzining kuzatilgan xiralashish hodisalaridan kelib chiqib modellashtiriladi. Halqalarning aniq o'lchami, tuzilishi va hamroh obyektning tabiati hali to'liq tasdiqlanmagan.",
    facts: [
      "Ring system inferred from a 56-day transit event in 2007 — not directly imaged",
      "Estimated ring system spans ~0.6 AU (~90 million km) — 200× Saturn's rings",
      "Rings contain dozens of bands and gaps, suggesting forming exomoons",
      "Companion mass uncertain: 10–40 Jupiter masses (planet or brown dwarf)",
      "Proposed by Mamajek et al. (2012) — confirmation still pending",
    ],
    wikiQuery: "J1407b",
    nasaQuery: "J1407b super Saturn ring system",
    related: ["j1407", "saturn", "wasp-12b", "boyajian-star"],
    // Scientific uncertainty
    uncertainty: "Ring system architecture is INFERRED from transit photometry modeling. The companion has NOT been directly imaged. The ring dimensions, particle distribution, and even the companion's existence remain unconfirmed.",
    ringSystem: {
      inferred: true,
      estimatedRadius: "~0.6 AU (~90 million km)",
      comparison: "~200× larger than Saturn's ring system",
      structure: "30+ ring bands with gaps — possible exomoon formation regions",
      composition: "Inferred: dust, ice, and rock (not spectroscopically confirmed)",
    },
  },

  // ═══════════════════════════════════════════════
  // BOYAJIAN'S STAR — KIC 8462852
  // ═══════════════════════════════════════════════
  {
    id: "boyajian-star",
    name: "KIC 8462852",
    commonName: "Boyajian's Star",
    type: "Variable Star",
    subtype: "F-type Main Sequence Star",
    scientificStatus: "confirmed_star_unexplained_dimming",
    scaleZone: 4,
    position: { x: -88, y: 28, z: -48 },
    radius: 1.3,
    color: "#FEF3C7",
    emissive: "#F59E0B",
    glowColor: "#FDE68A",
    textureType: "boyajian_star",
    spectralClass: "F3 V/IV",
    distanceFromEarth: "1,470 light-years",
    size: "~1.58 solar radii",
    mass: "~1.43 solar masses",
    age: "~400–800 million years",
    temperature: "~6,750 K",
    description: "Boyajian's Star (KIC 8462852, also nicknamed 'Tabby's Star') is an F-type star in Cygnus that exhibited highly unusual brightness dips — up to 22% dimming — detected by the Kepler Space Telescope. The dimming pattern is irregular and does not match typical planetary transits. Current leading explanations involve circumstellar dust, debris from disrupted comets or planetesimals, or internal stellar variability. The star is a confirmed object, but the cause of its dimming remains an active area of scientific investigation.",
    facts: [
      "Experienced up to 22% brightness dips — far deeper than typical planet transits (~1%)",
      "Dimming pattern is irregular and aperiodic — unlike planetary transits",
      "Kepler data also showed a long-term brightness trend (~0.34% per year)",
      "Leading hypothesis: circumstellar dust or debris from disrupted bodies",
      "NOT caused by an alien megastructure — this has been ruled out by infrared observations",
    ],
    wikiQuery: "KIC 8462852",
    nasaQuery: "Boyajian's Star KIC 8462852",
    related: ["j1407b", "wasp-12b", "betelgeuse", "sirius"],
    uncertainty: "The dimming mechanism is under active scientific investigation. Dust/debris models are favored but not definitively confirmed. No megastructure exists — this has been ruled out by observations.",
    brightnessVariation: {
      maxDip: "~22% (Kepler observed)",
      pattern: "Irregular, aperiodic",
      leadingHypothesis: "Circumstellar dust / debris from disrupted comets or planetesimals",
      status: "Under investigation — not fully explained",
    },
  },

  // ═══════════════════════════════════════════════
  // WASP-12 — HOST STAR (G-type)
  // ═══════════════════════════════════════════════
  {
    id: "wasp-12",
    name: "WASP-12",
    type: "Star",
    subtype: "G-type Main Sequence Star",
    scaleZone: 4,
    position: { x: 62, y: -22, z: 52 },
    radius: 0.95,
    color: "#FDE68A",
    emissive: "#D97706",
    glowColor: "#FCD34D",
    textureType: "star_yellow",
    spectralClass: "G0V",
    distanceFromEarth: "1,410 light-years",
    size: "~1.66 solar radii",
    mass: "~1.43 solar masses",
    age: "~2 billion years",
    temperature: "~6,300 K",
    description: "WASP-12 is a G-type star in the constellation Auriga. It hosts the ultra-hot Jupiter WASP-12b, one of the most irradiated known exoplanets. The star's close proximity to its planet is gradually consuming the planet's atmosphere through extreme stellar radiation and tidal forces.",
    facts: [
      "Hosts WASP-12b — one of the hottest known exoplanets (~2,500 K)",
      "G-type star, slightly hotter and larger than our Sun",
      "1,410 light-years from Earth in Auriga",
      "Stellar radiation is stripping WASP-12b's atmosphere at ~10⁹ kg/s",
      "Will eventually consume WASP-12b entirely in ~10 million years",
    ],
    wikiQuery: "WASP-12",
    nasaQuery: "WASP-12 star",
    related: ["wasp-12b", "j1407b", "boyajian-star"],
  },

  // ═══════════════════════════════════════════════
  // WASP-12b — DISINTEGRATING HOT JUPITER
  // ═══════════════════════════════════════════════
  {
    id: "wasp-12b",
    name: "WASP-12b",
    type: "Exoplanet",
    subtype: "Ultra-hot Jupiter",
    scientificStatus: "confirmed",
    scaleZone: 4,
    position: { x: 63, y: -22, z: 52 },
    radius: 1.4,
    color: "#8B2500",
    emissive: "#FF4500",
    glowColor: "#FF6B40",
    textureType: "wasp12b",
    parentStar: "wasp-12",
    parentStarName: "WASP-12",
    distanceFromEarth: "1,410 light-years",
    size: "~1.74 Jupiter radii (inflated by heat)",
    mass: "~1.47 Jupiter masses",
    age: "~2 billion years",
    temperature: "~2,580 K (day side — one of the hottest known)",
    orbitalPeriod: "1.09 days (26 hours)",
    discoveryYear: 2008,
    discoveryMethod: "Transit",
    description: "WASP-12b is a confirmed ultra-hot Jupiter orbiting extremely close to its host star — just 0.023 AU, completing an orbit every 26 hours. The planet is so intensely irradiated that its atmosphere is being stripped away at an estimated rate of 10⁹ kg/s, creating a trailing gas tail. The planet is tidally locked, with a day side hot enough to vaporize heavy elements. WASP-12b is being slowly consumed by its star and will likely be fully destroyed within ~10 million years.",
    facts: [
      "Orbits its star every 26 hours — one of the shortest known periods",
      "Day-side temperature ~2,580 K — hot enough to vaporize metals",
      "Atmosphere escaping at ~10⁹ kg/s — forming a gas tail",
      "Tidally locked — one side always faces the star",
      "Will be consumed by its star in ~10 million years",
    ],
    wikiQuery: "WASP-12b",
    nasaQuery: "WASP-12b hot Jupiter atmospheric escape",
    related: ["wasp-12", "j1407b", "boyajian-star", "hd-209458b"],
    uncertainty: "Confirmed exoplanet. Atmospheric escape rate is estimated from observations. The gas tail morphology is modeled from transit observations and hydrodynamic simulations.",
    atmosphericEscape: {
      confirmed: true,
      rate: "~10⁹ kg/s (estimated from observations)",
      mechanism: "Extreme UV heating + Roche lobe overflow",
      tailDirection: "Away from host star (trailing in orbit)",
      timescale: "~10 million years until complete destruction",
    },
  },
];

export const searchExtremePhenomena = (query) => {
  const q = query.toLowerCase().trim().replace(/[-\s]/g, '');
  if (!q) return [];
  const normalQ = query.toLowerCase().trim();
  return EXTREME_PHENOMENA.filter(p => {
    const name = p.name.toLowerCase().replace(/[-\s]/g, '');
    const common = (p.commonName || '').toLowerCase().replace(/[-\s]/g, '');
    return name.includes(q) ||
      common.includes(q) ||
      p.name.toLowerCase().includes(normalQ) ||
      (p.commonName || '').toLowerCase().includes(normalQ) ||
      p.type.toLowerCase().includes(normalQ) ||
      p.subtype?.toLowerCase().includes(normalQ) ||
      p.id.toLowerCase().includes(q);
  }).slice(0, 8);
};