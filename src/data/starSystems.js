// Star Systems Database — Real confirmed nearby star systems
// Sources: NASA Exoplanet Archive, SIMBAD, Gaia DR3, ESA, published papers
// All objects are scientifically confirmed or officially recognized

export const STAR_SYSTEMS = [
  // ═══════════════════════════════════════════════
  // PROXIMA CENTAURI SYSTEM — 4.24 ly
  // ═══════════════════════════════════════════════
  {
    id: "proxima-centauri",
    name: "Proxima Centauri",
    type: "Red Dwarf Star",
    subtype: "M5.5Ve Flare Star",
    scaleZone: 4,
    position: { x: 80, y: -10, z: 20 },
    radius: 0.6,
    color: "#EF4444",
    emissive: "#991B1B",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "4.24 light-years",
    size: "0.1542 solar radii (214,900 km diameter)",
    mass: "0.1221 solar masses",
    age: "4.85 billion years",
    spectralClass: "M5.5Ve",
    luminosity: "0.00155 solar luminosities",
    temperature: "3,042 K",
    constellation: "Centaurus",
    description: "Proxima Centauri is the closest known star to Earth at 4.24 light-years. This red dwarf is part of the Alpha Centauri triple system and hosts at least 3 confirmed exoplanets, including Proxima b in the habitable zone. Despite being our nearest stellar neighbor, it emits powerful flares that may challenge planetary habitability.",
    facts: [
      "Closest star to the Sun — 4.24 light-years away",
      "Part of the Alpha Centauri triple star system",
      "Hosts 3 confirmed exoplanets (b, c, d)",
      "Red dwarfs can live for trillions of years — far longer than the Sun",
      "Emits powerful stellar flares that could strip planetary atmospheres"
    ],
    planets: ["proxima-b", "proxima-c", "proxima-d"],
    wikiQuery: "Proxima Centauri",
    nasaQuery: "Proxima Centauri exoplanet",
    related: ["alpha-centauri-a", "alpha-centauri-b", "barnard-star"]
  },

  // ═══════════════════════════════════════════════
  // ALPHA CENTAURI A — 4.37 ly
  // ═══════════════════════════════════════════════
  {
    id: "alpha-centauri-a",
    name: "Alpha Centauri A",
    type: "G-type Main Sequence Star",
    subtype: "G2V — Sun-like",
    scaleZone: 4,
    position: { x: 85, y: -8, z: 18 },
    radius: 0.9,
    color: "#FEF3C7",
    emissive: "#D97706",
    glowColor: "#FDE68A",
    textureType: "star_yellow",
    distanceFromEarth: "4.37 light-years",
    size: "1.2175 solar radii",
    mass: "1.0788 solar masses",
    age: "5.3 billion years",
    spectralClass: "G2V",
    luminosity: "1.519 solar luminosities",
    temperature: "5,790 K",
    constellation: "Centaurus",
    description: "Alpha Centauri A is the largest and brightest component of the nearest star system to Earth. Nearly identical to the Sun in mass and spectral type, it orbits Alpha Centauri B with a period of ~80 years. No confirmed exoplanets orbit Alpha Cen A as of 2024, though searches continue.",
    facts: [
      "Nearest star system to Earth — 4.37 light-years",
      "Nearly identical to our Sun in size and temperature",
      "Orbits Alpha Centauri B every ~80 years",
      "Third brightest star in the night sky (combined with B)",
      "Target of Breakthrough Starshot laser sail mission"
    ],
    wikiQuery: "Alpha Centauri A",
    nasaQuery: "Alpha Centauri A star",
    related: ["alpha-centauri-b", "proxima-centauri", "sun"]
  },

  // ═══════════════════════════════════════════════
  // ALPHA CENTAURI B — 4.37 ly
  // ═══════════════════════════════════════════════
  {
    id: "alpha-centauri-b",
    name: "Alpha Centauri B",
    type: "K-type Main Sequence Star",
    subtype: "K1V Orange Dwarf",
    scaleZone: 4,
    position: { x: 86, y: -7.5, z: 17.5 },
    radius: 0.75,
    color: "#FB923C",
    emissive: "#C2410C",
    glowColor: "#FDBA74",
    textureType: "star_red",
    distanceFromEarth: "4.37 light-years",
    size: "0.8591 solar radii",
    mass: "0.9092 solar masses",
    age: "5.3 billion years",
    spectralClass: "K1V",
    luminosity: "0.4981 solar luminosities",
    temperature: "5,260 K",
    constellation: "Centaurus",
    description: "Alpha Centauri B is a K-type orange dwarf slightly smaller and cooler than the Sun, gravitationally bound to Alpha Centauri A. A claimed planet Alpha Centauri Bb was reported in 2012 but later retracted. Ongoing searches with high-precision spectrographs continue to probe this system for Earth-like planets.",
    facts: [
      "Orange dwarf slightly smaller and cooler than the Sun",
      "Orbits Alpha Centauri A with 80-year period",
      "No confirmed planets as of 2024",
      "Part of the nearest multi-star system to Earth",
      "Could have habitable zone planets — searches ongoing with ESPRESSO"
    ],
    wikiQuery: "Alpha Centauri B",
    nasaQuery: "Alpha Centauri B star",
    related: ["alpha-centauri-a", "proxima-centauri", "sun"]
  },

  // ═══════════════════════════════════════════════
  // BARNARD'S STAR — 5.96 ly
  // ═══════════════════════════════════════════════
  {
    id: "barnard-star",
    name: "Barnard's Star",
    type: "Red Dwarf Star",
    subtype: "M4Ve — High Proper Motion",
    scaleZone: 4,
    position: { x: -72, y: 18, z: -30 },
    radius: 0.5,
    color: "#DC2626",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "5.96 light-years",
    size: "0.196 solar radii",
    mass: "0.144 solar masses",
    age: "~10 billion years",
    spectralClass: "M4Ve",
    luminosity: "0.0035 solar luminosities",
    temperature: "3,134 K",
    constellation: "Ophiuchus",
    description: "Barnard's Star is the second-closest star system to Earth (after Alpha Centauri) and has the highest proper motion of any known star — it visibly moves against background stars over decades. A candidate super-Earth was announced in 2018 but remains unconfirmed. It's one of the oldest known stars at ~10 billion years.",
    facts: [
      "Second closest star system to Earth — 5.96 light-years",
      "Fastest moving star in the sky — crosses the full Moon's width every 170 years",
      "One of the oldest stars known — ~10 billion years old",
      "Candidate planet Barnard's Star b announced 2018, still unconfirmed",
      "Will become the nearest star to Earth in ~10,000 years"
    ],
    wikiQuery: "Barnard's Star",
    nasaQuery: "Barnard's Star exoplanet",
    related: ["proxima-centauri", "alpha-centauri-a", "wolf-359"]
  },

  // ═══════════════════════════════════════════════
  // TRAPPIST-1 — 40.7 ly
  // ═══════════════════════════════════════════════
  {
    id: "trappist-1",
    name: "TRAPPIST-1",
    type: "Red Dwarf Star",
    subtype: "M8V Ultracool Dwarf",
    scaleZone: 4,
    position: { x: -95, y: 22, z: -35 },
    radius: 0.55,
    color: "#B91C1C",
    emissive: "#450a0a",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "40.7 light-years",
    size: "0.1192 solar radii",
    mass: "0.0898 solar masses",
    age: "~7.6 billion years",
    spectralClass: "M8V",
    luminosity: "0.000525 solar luminosities",
    temperature: "2,566 K",
    constellation: "Aquarius",
    description: "TRAPPIST-1 is an ultracool red dwarf star hosting the most remarkable planetary system known — 7 Earth-sized rocky planets, with 3 firmly in the habitable zone. Discovered by the TRAPPIST telescope and confirmed by Spitzer and Hubble, this system is the top target for James Webb Space Telescope atmospheric studies.",
    facts: [
      "Hosts 7 confirmed Earth-sized rocky planets — a record",
      "3 planets (e, f, g) are in the habitable zone",
      "All 7 planets are closer to star than Mercury is to Sun",
      "Planets are in resonant orbital chains — gravitationally linked",
      "Top priority target for JWST atmospheric biosignature searches"
    ],
    planets: ["trappist-1b", "trappist-1c", "trappist-1d", "trappist-1e", "trappist-1f", "trappist-1g", "trappist-1h"],
    wikiQuery: "TRAPPIST-1",
    nasaQuery: "TRAPPIST-1 seven planets",
    related: ["proxima-centauri", "lhs-1140", "ross-128"]
  },

  // ═══════════════════════════════════════════════
  // WOLF 359 — 7.86 ly
  // ═══════════════════════════════════════════════
  {
    id: "wolf-359",
    name: "Wolf 359",
    type: "Red Dwarf Star",
    subtype: "M6.5Ve Flare Star",
    scaleZone: 4,
    position: { x: -65, y: 25, z: 40 },
    radius: 0.45,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "7.86 light-years",
    size: "0.144 solar radii",
    mass: "0.09 solar masses",
    age: "Unknown (young flare star)",
    spectralClass: "M6.5Ve",
    luminosity: "0.0013 solar luminosities",
    temperature: "2,800 K",
    constellation: "Leo",
    description: "Wolf 359 is a red dwarf flare star and one of the closest stars to Earth. It gained pop culture fame as the site of the Battle of Wolf 359 in Star Trek: The Next Generation. It's a faint, dim star — despite being 7.86 light-years away, it's only the 6th closest star system.",
    facts: [
      "One of the 10 nearest stars to Earth — 7.86 light-years",
      "Famous as the Battle of Wolf 359 site in Star Trek",
      "Extremely faint — absolute magnitude of +16.7",
      "Active flare star with regular intense outbursts",
      "No confirmed exoplanets as of 2024"
    ],
    wikiQuery: "Wolf 359",
    nasaQuery: "Wolf 359 star",
    related: ["barnard-star", "proxima-centauri", "sirius"]
  },

  // ═══════════════════════════════════════════════
  // LALANDE 21185 — 8.31 ly
  // ═══════════════════════════════════════════════
  {
    id: "lalande-21185",
    name: "Lalande 21185",
    type: "Red Dwarf Star",
    subtype: "M2V",
    scaleZone: 4,
    position: { x: 55, y: 35, z: -50 },
    radius: 0.46,
    color: "#F87171",
    emissive: "#991B1B",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "8.31 light-years",
    size: "0.392 solar radii",
    mass: "0.386 solar masses",
    age: "~7-9 billion years",
    spectralClass: "M2V",
    luminosity: "0.0216 solar luminosities",
    temperature: "3,828 K",
    constellation: "Ursa Major",
    description: "Lalande 21185 is the fourth-nearest star system to Earth. A 2019 study announced two candidate planets, Lalande 21185b and c, though confirmation is ongoing. It's too dim to see with the naked eye despite being only 8.3 light-years away.",
    facts: [
      "4th nearest star system — 8.31 light-years",
      "Two candidate planets announced in 2019",
      "Invisible to the naked eye despite proximity",
      "Moving toward our solar system — will be closest in ~20,000 years",
      "Named after French astronomer Jérôme Lalande"
    ],
    wikiQuery: "Lalande 21185",
    nasaQuery: "Lalande 21185 star",
    related: ["barnard-star", "wolf-359", "ross-128"]
  },

  // ═══════════════════════════════════════════════
  // SIRIUS — 8.6 ly
  // ═══════════════════════════════════════════════
  {
    id: "sirius",
    name: "Sirius",
    type: "Binary Star System",
    subtype: "A1V + White Dwarf",
    scaleZone: 4,
    position: { x: -90, y: 15, z: -25 },
    radius: 1.4,
    color: "#DBEAFE",
    emissive: "#1D4ED8",
    glowColor: "#93C5FD",
    textureType: "star_blue",
    distanceFromEarth: "8.6 light-years",
    size: "1.711 solar radii (Sirius A)",
    mass: "2.063 solar masses (Sirius A)",
    age: "242 million years",
    spectralClass: "A1V",
    luminosity: "25.4 solar luminosities",
    temperature: "9,940 K",
    constellation: "Canis Major",
    description: "Sirius is the brightest star in the night sky, appearing nearly twice as bright as any other star. It's a binary system: Sirius A (a bright blue-white A-type star) and Sirius B (a white dwarf). Ancient Egyptians tracked it as the herald of the Nile floods. No confirmed exoplanets.",
    facts: [
      "Brightest star in the night sky — magnitude -1.46",
      "Binary system: Sirius A + Sirius B (white dwarf)",
      "25.4× more luminous than the Sun",
      "Ancient Egyptians tracked its heliacal rising to predict Nile floods",
      "8.6 light-years away in Canis Major constellation"
    ],
    wikiQuery: "Sirius star",
    nasaQuery: "Sirius star binary",
    related: ["sun", "proxima-centauri", "alpha-centauri-a", "betelgeuse"]
  },

  // ═══════════════════════════════════════════════
  // ROSS 154 — 9.7 ly
  // ═══════════════════════════════════════════════
  {
    id: "ross-154",
    name: "Ross 154",
    type: "Red Dwarf Star",
    subtype: "M3.5Ve Flare Star",
    scaleZone: 4,
    position: { x: 75, y: -40, z: 55 },
    radius: 0.42,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "9.7 light-years",
    size: "0.24 solar radii",
    mass: "0.17 solar masses",
    age: "Unknown (young active star)",
    spectralClass: "M3.5Ve",
    luminosity: "0.0038 solar luminosities",
    temperature: "3,340 K",
    constellation: "Sagittarius",
    description: "Ross 154 is an active flare star and one of the ten nearest stars to Earth. It is notable for its intense flare activity and is young for a red dwarf. No confirmed planets have been detected around it as of 2024.",
    facts: [
      "One of the 10 nearest stars — 9.7 light-years",
      "Active flare star with intense X-ray outbursts",
      "Young and active compared to most nearby red dwarfs",
      "No confirmed exoplanets as of 2024",
      "Located in Sagittarius constellation"
    ],
    wikiQuery: "Ross 154",
    nasaQuery: "Ross 154 star",
    related: ["barnard-star", "ross-128", "proxima-centauri"]
  },

  // ═══════════════════════════════════════════════
  // ROSS 248 — 10.3 ly
  // ═══════════════════════════════════════════════
  {
    id: "ross-248",
    name: "Ross 248",
    type: "Red Dwarf Star",
    subtype: "M5.5Ve",
    scaleZone: 4,
    position: { x: -60, y: 50, z: -70 },
    radius: 0.38,
    color: "#F87171",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "10.3 light-years",
    size: "0.213 solar radii",
    mass: "0.136 solar masses",
    age: "Unknown",
    spectralClass: "M5.5Ve",
    luminosity: "0.00173 solar luminosities",
    temperature: "2,799 K",
    constellation: "Andromeda",
    description: "Ross 248 is the 9th closest star system and will become Earth's nearest stellar neighbor in approximately 36,000 years when it passes at only 3.024 light-years. The Voyager 2 spacecraft will pass within 1.76 light-years of this star in about 40,000 years.",
    facts: [
      "9th nearest star — 10.3 light-years",
      "Will be Earth's nearest star in ~36,000 years",
      "Voyager 2 will pass within 1.76 light-years in ~40,000 years",
      "Active flare star — occasional intense outbursts",
      "No confirmed exoplanets as of 2024"
    ],
    wikiQuery: "Ross 248",
    nasaQuery: "Ross 248 star",
    related: ["barnard-star", "proxima-centauri", "epsilon-eridani"]
  },

  // ═══════════════════════════════════════════════
  // EPSILON ERIDANI — 10.5 ly
  // ═══════════════════════════════════════════════
  {
    id: "epsilon-eridani",
    name: "Epsilon Eridani",
    type: "K-type Main Sequence Star",
    subtype: "K2V Orange Dwarf",
    scaleZone: 4,
    position: { x: 90, y: -35, z: -60 },
    radius: 0.65,
    color: "#FB923C",
    emissive: "#C2410C",
    glowColor: "#FDBA74",
    textureType: "star_red",
    distanceFromEarth: "10.5 light-years",
    size: "0.735 solar radii",
    mass: "0.832 solar masses",
    age: "~0.4–0.8 billion years",
    spectralClass: "K2V",
    luminosity: "0.34 solar luminosities",
    temperature: "5,084 K",
    constellation: "Eridanus",
    description: "Epsilon Eridani is the 10th closest star system, and hosts the confirmed planet Epsilon Eridani b — a Jupiter-like world. It has two dust belts (similar to our asteroid and Kuiper belts), suggesting a structured planetary system. Being young and Sun-like, it may represent an early Solar System analog.",
    facts: [
      "10th nearest star — 10.5 light-years",
      "Hosts confirmed planet Epsilon Eridani b (Jupiter-like)",
      "Has two debris disks — similar to asteroid and Kuiper belts",
      "Youngest nearby star — only 0.4-0.8 billion years old",
      "Used as a destination in many science fiction works"
    ],
    planets: ["epsilon-eridani-b"],
    wikiQuery: "Epsilon Eridani",
    nasaQuery: "Epsilon Eridani exoplanet",
    related: ["tau-ceti", "barnard-star", "sirius"]
  },

  // ═══════════════════════════════════════════════
  // TAU CETI — 11.9 ly
  // ═══════════════════════════════════════════════
  {
    id: "tau-ceti",
    name: "Tau Ceti",
    type: "G-type Main Sequence Star",
    subtype: "G8.5V — Metal Poor Sun-like",
    scaleZone: 4,
    position: { x: -95, y: -30, z: 65 },
    radius: 0.6,
    color: "#FEF3C7",
    emissive: "#D97706",
    glowColor: "#FDE68A",
    textureType: "star_yellow",
    distanceFromEarth: "11.9 light-years",
    size: "0.793 solar radii",
    mass: "0.783 solar masses",
    age: "5.8 billion years",
    spectralClass: "G8.5V",
    luminosity: "0.52 solar luminosities",
    temperature: "5,344 K",
    constellation: "Cetus",
    description: "Tau Ceti is the nearest Sun-like (G-type) star beyond the Alpha Centauri system and is visible to the naked eye. It hosts 4-5 confirmed or candidate exoplanets, including Tau Ceti e and f in or near the habitable zone. It has 10× more debris (asteroids/comets) than our Solar System, which could impact habitability.",
    facts: [
      "Nearest naked-eye Sun-like star beyond Alpha Centauri — 11.9 light-years",
      "Hosts 4-5 candidate/confirmed exoplanets",
      "Tau Ceti e and f are habitable zone candidates",
      "Has 10× more debris than our Solar System — high impact rate",
      "Featured in Project Ozma — first radio search for extraterrestrial life (1960)"
    ],
    planets: ["tau-ceti-e", "tau-ceti-f"],
    wikiQuery: "Tau Ceti",
    nasaQuery: "Tau Ceti exoplanets habitable",
    related: ["epsilon-eridani", "sirius", "sun"]
  },

  // ═══════════════════════════════════════════════
  // ROSS 128 — 11 ly
  // ═══════════════════════════════════════════════
  {
    id: "ross-128",
    name: "Ross 128",
    type: "Red Dwarf Star",
    subtype: "M4V Quiet Red Dwarf",
    scaleZone: 4,
    position: { x: 88, y: 28, z: -45 },
    radius: 0.48,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "11 light-years",
    size: "0.1967 solar radii",
    mass: "0.168 solar masses",
    age: "~9.4 billion years",
    spectralClass: "M4V",
    luminosity: "0.00362 solar luminosities",
    temperature: "3,192 K",
    constellation: "Virgo",
    description: "Ross 128 hosts a temperate super-Earth, Ross 128 b, in its habitable zone. Crucially, this red dwarf is unusually quiet — far fewer flares than typical M-dwarfs — making it one of the best candidates for habitability studies. In ~71,000 years, Ross 128 will overtake Proxima Centauri as our nearest stellar neighbor.",
    facts: [
      "Hosts Ross 128 b — a temperate super-Earth",
      "Unusually quiet red dwarf — far fewer stellar flares",
      "Will become Earth's nearest star in ~71,000 years",
      "11 light-years away in Virgo constellation",
      "9.4 billion years old — one of the older nearby stars"
    ],
    planets: ["ross-128b"],
    wikiQuery: "Ross 128",
    nasaQuery: "Ross 128 star exoplanet",
    related: ["trappist-1", "proxima-centauri", "lhs-1140"]
  },

  // ═══════════════════════════════════════════════
  // TEEGARDEN'S STAR — 12.5 ly
  // ═══════════════════════════════════════════════
  {
    id: "teegardens-star",
    name: "Teegarden's Star",
    type: "Red Dwarf Star",
    subtype: "M7V Ultracool Dwarf",
    scaleZone: 4,
    position: { x: -70, y: 45, z: 60 },
    radius: 0.43,
    color: "#B91C1C",
    emissive: "#450a0a",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "12.5 light-years",
    size: "0.107 solar radii",
    mass: "0.089 solar masses",
    age: "Unknown (estimated ~8 billion years)",
    spectralClass: "M7V",
    luminosity: "0.000073 solar luminosities",
    temperature: "2,904 K",
    constellation: "Aries",
    description: "Teegarden's Star is a nearby dim red dwarf hosting two confirmed super-Earths: Teegarden b and c. Both planets are in or near the habitable zone, and Teegarden b holds one of the highest Earth Similarity Index scores of any known exoplanet at 0.95 — remarkably Earth-like on paper.",
    facts: [
      "Hosts Teegarden b (ESI 0.95) — one of the most Earth-like planets known",
      "Two confirmed habitable-zone planets: b and c",
      "Discovered in 2019 from Calar Alto Observatory, Spain",
      "One of the faintest stars visible from Earth",
      "12.5 light-years away — relatively close stellar neighbor"
    ],
    planets: ["teegarden-b", "teegarden-c"],
    wikiQuery: "Teegarden's Star",
    nasaQuery: "Teegarden's Star exoplanet habitable",
    related: ["trappist-1", "proxima-centauri", "ross-128"]
  },

  // ═══════════════════════════════════════════════
  // GLIESE 667 C — 23.6 ly
  // ═══════════════════════════════════════════════
  {
    id: "gliese-667c",
    name: "Gliese 667 C",
    type: "Red Dwarf Star",
    subtype: "M1.5V — Triple System Member",
    scaleZone: 4,
    position: { x: 105, y: -35, z: 55 },
    radius: 0.5,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "23.6 light-years",
    size: "0.42 solar radii",
    mass: "0.31 solar masses",
    age: "~6 billion years",
    spectralClass: "M1.5V",
    luminosity: "0.014 solar luminosities",
    temperature: "3,700 K",
    constellation: "Scorpius",
    description: "Gliese 667 C is the third member of a triple star system and hosts Gliese 667Cc — a super-Earth in the habitable zone with an ESI of 0.84. The system is unique: the two brighter stars (A and B) are K-dwarfs that orbit each other, while C, a red dwarf, orbits the pair from a distance.",
    facts: [
      "Part of a triple star system — G667A, B, and C",
      "Hosts Gliese 667Cc with ESI of 0.84 — highly habitable",
      "Up to 3 planets may be in or near the habitable zone",
      "23.6 light-years from Earth",
      "Discovered via HARPS ultra-precise spectroscopy"
    ],
    planets: ["gliese-667cc"],
    wikiQuery: "Gliese 667",
    nasaQuery: "Gliese 667C exoplanet habitable",
    related: ["proxima-centauri", "trappist-1", "wolf-1061"]
  },

  // ═══════════════════════════════════════════════
  // WOLF 1061 — 14.1 ly
  // ═══════════════════════════════════════════════
  {
    id: "wolf-1061",
    name: "Wolf 1061",
    type: "Red Dwarf Star",
    subtype: "M3V",
    scaleZone: 4,
    position: { x: -120, y: -30, z: 60 },
    radius: 0.48,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "14.1 light-years",
    size: "0.310 solar radii",
    mass: "0.294 solar masses",
    age: "Unknown",
    spectralClass: "M3V",
    luminosity: "0.011 solar luminosities",
    temperature: "3,342 K",
    constellation: "Ophiuchus",
    description: "Wolf 1061 is a nearby red dwarf with three confirmed planets. Wolf 1061c sits in the habitable zone and is one of the nearest potentially habitable exoplanets to Earth at 14.1 light-years. Its proximity makes it a prime candidate for direct imaging with next-generation telescopes.",
    facts: [
      "Hosts 3 confirmed planets (b, c, d)",
      "Wolf 1061c is in the habitable zone — nearest to Earth",
      "14.1 light-years away — close enough for future direct imaging",
      "Red dwarf with moderate activity level",
      "Planet c has Earth Similarity Index of 0.61"
    ],
    planets: ["wolf-1061c"],
    wikiQuery: "Wolf 1061",
    nasaQuery: "Wolf 1061 exoplanet habitable",
    related: ["gliese-667c", "ross-128", "lhs-1140"]
  },

  // ═══════════════════════════════════════════════
  // GLIESE 581 — 20.3 ly
  // ═══════════════════════════════════════════════
  {
    id: "gliese-581",
    name: "Gliese 581",
    type: "Red Dwarf Star",
    subtype: "M2.5V",
    scaleZone: 4,
    position: { x: -110, y: -45, z: -80 },
    radius: 0.46,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "20.3 light-years",
    size: "0.299 solar radii",
    mass: "0.307 solar masses",
    age: "~7-11 billion years",
    spectralClass: "M2.5V",
    luminosity: "0.013 solar luminosities",
    temperature: "3,480 K",
    constellation: "Libra",
    description: "Gliese 581 became famous in the 2000s as the first system thought to have confirmed habitable zone planets. While some original candidates were later disputed, Gliese 581c, d, and e remain confirmed. This system sparked enormous debate about stellar activity masquerading as planets in radial velocity data.",
    facts: [
      "Once claimed to host the first habitable exoplanets",
      "3 confirmed planets (b, c, e) — d and g remain disputed",
      "Sparked major debate about radial velocity vs stellar activity",
      "20.3 light-years in Libra constellation",
      "One of the most intensively studied red dwarf systems"
    ],
    planets: ["gliese-581c"],
    wikiQuery: "Gliese 581",
    nasaQuery: "Gliese 581 exoplanet habitable",
    related: ["gliese-667c", "trappist-1", "tau-ceti"]
  },

  // ═══════════════════════════════════════════════
  // LHS 1140 — 41 ly
  // ═══════════════════════════════════════════════
  {
    id: "lhs-1140",
    name: "LHS 1140",
    type: "Red Dwarf Star",
    subtype: "M4.5V Quiet Red Dwarf",
    scaleZone: 4,
    position: { x: 115, y: -42, z: 65 },
    radius: 0.46,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "41 light-years",
    size: "0.214 solar radii",
    mass: "0.179 solar masses",
    age: "~5 billion years",
    spectralClass: "M4.5V",
    luminosity: "0.003 solar luminosities",
    temperature: "3,216 K",
    constellation: "Cetus",
    description: "LHS 1140 hosts LHS 1140 b — consistently ranked as one of the top habitable zone super-Earths in the galaxy. In 2024, JWST observations provided compelling hints of a possible nitrogen-rich atmosphere. The host star is notably quiet with few flares, greatly improving habitability prospects.",
    facts: [
      "Hosts LHS 1140 b — one of the top habitable zone super-Earths",
      "2024 JWST data hinted at possible nitrogen-rich atmosphere",
      "Star has unusually low flare activity — good for habitability",
      "41 light-years away — accessible for future study",
      "ESI of 0.86 — very Earth-like"
    ],
    planets: ["lhs-1140b"],
    wikiQuery: "LHS 1140",
    nasaQuery: "LHS 1140 JWST habitable exoplanet",
    related: ["trappist-1", "ross-128", "proxima-centauri"]
  },

  // ═══════════════════════════════════════════════
  // TOI 700 — 102 ly
  // ═══════════════════════════════════════════════
  {
    id: "toi-700",
    name: "TOI 700",
    type: "Red Dwarf Star",
    subtype: "M2V Quiet Red Dwarf",
    scaleZone: 4,
    position: { x: -130, y: 40, z: 70 },
    radius: 0.46,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "102 light-years",
    size: "0.420 solar radii",
    mass: "0.416 solar masses",
    age: "~1.5 billion years",
    spectralClass: "M2V",
    luminosity: "0.023 solar luminosities",
    temperature: "3,480 K",
    constellation: "Dorado",
    description: "TOI 700 is a quiet red dwarf star with the most known Earth-sized planets in the habitable zone from TESS data. TOI 700 d was the first Earth-sized habitable-zone planet discovered by TESS (2020), and TOI 700 e was added in 2023, making this system one of the most important TESS discoveries.",
    facts: [
      "Hosts TOI 700 d — first Earth-sized TESS habitable-zone planet (2020)",
      "TOI 700 e confirmed 2023 — system has 4 total planets",
      "Quiet star — low flare activity",
      "102 light-years in Dorado constellation",
      "Key benchmark for future Habitable Worlds Observatory studies"
    ],
    planets: ["toi-700d", "toi-700e"],
    wikiQuery: "TOI 700",
    nasaQuery: "TOI 700 TESS habitable exoplanet",
    related: ["trappist-1", "lhs-1140", "kepler-452b"]
  },

  // ═══════════════════════════════════════════════
  // KEPLER-22 — 620 ly
  // ═══════════════════════════════════════════════
  {
    id: "kepler-22",
    name: "Kepler-22",
    type: "G-type Main Sequence Star",
    subtype: "G5V Sun-like",
    scaleZone: 5,
    position: { x: 170, y: 55, z: -80 },
    radius: 0.55,
    color: "#FEF3C7",
    emissive: "#D97706",
    glowColor: "#FDE68A",
    textureType: "star_yellow",
    distanceFromEarth: "620 light-years",
    size: "0.979 solar radii",
    mass: "0.970 solar masses",
    age: "~4 billion years",
    spectralClass: "G5V",
    luminosity: "0.79 solar luminosities",
    temperature: "5,518 K",
    constellation: "Cygnus",
    description: "Kepler-22 is a Sun-like star hosting Kepler-22b — the first exoplanet found by Kepler in the habitable zone of a Sun-like star. At 620 light-years, it's more distant than nearby targets, but its discovery in 2011 was a landmark moment in exoplanet science.",
    facts: [
      "Sun-like star hosting the landmark Kepler-22b",
      "Kepler-22b was the first Kepler planet confirmed in habitable zone",
      "620 light-years away in Cygnus constellation",
      "Star slightly smaller and cooler than our Sun",
      "System age ~4 billion years — mature planetary system"
    ],
    planets: ["kepler-22b"],
    wikiQuery: "Kepler-22",
    nasaQuery: "Kepler-22 exoplanet star",
    related: ["kepler-452", "trappist-1", "tau-ceti"]
  },

  // ═══════════════════════════════════════════════
  // KEPLER-452 — 1402 ly
  // ═══════════════════════════════════════════════
  {
    id: "kepler-452",
    name: "Kepler-452",
    type: "G-type Main Sequence Star",
    subtype: "G2V — Earth's Sun Twin",
    scaleZone: 5,
    position: { x: -160, y: 45, z: -70 },
    radius: 0.52,
    color: "#FEF3C7",
    emissive: "#D97706",
    glowColor: "#FDE68A",
    textureType: "star_yellow",
    distanceFromEarth: "1,402 light-years",
    size: "1.11 solar radii",
    mass: "1.037 solar masses",
    age: "~6 billion years",
    spectralClass: "G2V",
    luminosity: "1.2 solar luminosities",
    temperature: "5,757 K",
    constellation: "Cygnus",
    description: "Kepler-452 is a near-twin of our Sun hosting Kepler-452b — 'Earth's Cousin'. The star is 6 billion years old (1.5 billion older than the Sun), and if life exists there, it has had extra time to evolve. 1,402 light-years away makes direct study difficult but not impossible for future space telescopes.",
    facts: [
      "Near-twin of our Sun — similar mass, temperature, luminosity",
      "Hosts Kepler-452b — 'Earth's Cousin' in the habitable zone",
      "6 billion years old — older than the Sun by 1.5 billion years",
      "1,402 light-years in Cygnus — too far for current atmospheric studies",
      "Discovered by NASA's Kepler Space Telescope in 2015"
    ],
    planets: ["kepler-452b"],
    wikiQuery: "Kepler-452",
    nasaQuery: "Kepler-452 Earth cousin exoplanet",
    related: ["kepler-22", "tau-ceti", "trappist-1"]
  },

  // ═══════════════════════════════════════════════
  // FAMOUS STARS
  // ═══════════════════════════════════════════════
  {
    id: "betelgeuse",
    name: "Betelgeuse",
    type: "Red Supergiant Star",
    subtype: "M1-2 Ia-Iab Supergiant",
    scaleZone: 4,
    position: { x: 100, y: 30, z: 40 },
    radius: 2.5,
    color: "#EF4444",
    emissive: "#7F1D1D",
    glowColor: "#FCA5A5",
    textureType: "star_red",
    distanceFromEarth: "700 light-years (approx)",
    size: "~764 solar radii (1.06 billion km diameter)",
    mass: "~16.5–19 solar masses",
    age: "8–8.5 million years",
    spectralClass: "M1-2 Ia-Iab",
    luminosity: "~126,000 solar luminosities",
    temperature: "3,500 K",
    constellation: "Orion",
    description: "Betelgeuse is one of the largest and most luminous stars visible to the naked eye — a red supergiant so vast it would extend past Jupiter's orbit. It's a dying star expected to explode as a magnificent supernova within the next 100,000 years. The 2019-2020 'Great Dimming' event caused worldwide speculation about imminent explosion.",
    facts: [
      "Would extend to Jupiter's orbit if placed at the Sun's position",
      "Will explode as a supernova within ~100,000 years",
      "The Great Dimming of 2019–2020 caused global attention",
      "Marks the left shoulder of Orion constellation",
      "~126,000× more luminous than the Sun"
    ],
    wikiQuery: "Betelgeuse star",
    nasaQuery: "Betelgeuse supergiant dimming",
    related: ["rigel", "sirius", "orion-nebula"]
  },
  {
    id: "rigel",
    name: "Rigel",
    type: "Blue Supergiant Star",
    subtype: "B8 Ia Supergiant",
    scaleZone: 4,
    position: { x: -110, y: -20, z: 50 },
    radius: 2.0,
    color: "#DBEAFE",
    emissive: "#1D4ED8",
    glowColor: "#93C5FD",
    textureType: "star_blue",
    distanceFromEarth: "860 light-years",
    size: "78.9 solar radii",
    mass: "21 solar masses",
    age: "8 million years",
    spectralClass: "B8 Ia",
    luminosity: "~120,000 solar luminosities",
    temperature: "12,100 K",
    constellation: "Orion",
    description: "Rigel is the brightest star in Orion and the 7th brightest in the sky. This blue supergiant is ~120,000 times more luminous than the Sun. Despite being 860 light-years away, it outshines virtually everything. It will eventually explode as a supernova, leaving behind a neutron star or black hole.",
    facts: [
      "7th brightest star in the night sky",
      "~120,000× more luminous than the Sun",
      "Surface temperature ~12,100°C — blazing blue-white",
      "Marks the left foot of Orion constellation",
      "Will become a supernova in the cosmically near future"
    ],
    wikiQuery: "Rigel star",
    nasaQuery: "Rigel blue supergiant",
    related: ["betelgeuse", "orion-nebula", "sirius"]
  }
];

// Merge star systems into COSMIC_OBJECTS format for the scene
export const STAR_SYSTEM_OBJECTS = STAR_SYSTEMS.map(s => ({
  ...s,
  // Ensure required fields
  distanceFromEarth: s.distanceFromEarth,
  size: s.size,
  mass: s.mass,
  age: s.age,
}));

export const findStarById = (id) => STAR_SYSTEMS.find(s => s.id === id);
export const searchStars = (query) => {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return STAR_SYSTEMS.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.type.toLowerCase().includes(q) ||
    s.subtype?.toLowerCase().includes(q) ||
    s.constellation?.toLowerCase().includes(q)
  ).slice(0, 8);
};