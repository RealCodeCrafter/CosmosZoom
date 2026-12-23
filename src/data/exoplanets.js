// Exoplanet Database — Real confirmed exoplanets
// Sources: NASA Exoplanet Archive, ESA, published papers (2024)

export const EXOPLANETS = [

  // ═══════════════════════════════════════════════
  // PROXIMA CENTAURI SYSTEM — 4.24 ly
  // ═══════════════════════════════════════════════
  {
    id: "proxima-b",
    name: "Proxima Centauri b",
    type: "Exoplanet", subtype: "Terrestrial (Confirmed)",
    scaleZone: 4,
    position: { x: 82, y: -10, z: 21 },
    radius: 0.45, color: "#5B9E6E", emissive: "#1A4A30", glowColor: "#86EFAC",
    textureType: "rocky", parentStar: "proxima-centauri", parentStarName: "Proxima Centauri",
    distanceFromEarth: "4.24 light-years", discoveryYear: 2016, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "11.2 days", radius_earth: 1.07, mass_earth: "≥1.27",
    surfaceTemp: "-39°C (estimated)", atmosphere: "Unknown — possible thin atmosphere",
    habitabilityScore: 0.87, esi: 0.87, liquidWaterPossible: true, inHabitableZone: true,
    size: "~1.07 Earth radii", mass: "≥1.27 Earth masses", age: "4.85 billion years",
    gravity: "~1.1g (estimated)", planetType: "Rocky Super-Earth",
    description: "Proxima Centauri b is the closest known exoplanet to Earth, orbiting in the habitable zone of the nearest star to the Sun. Despite being in the habitable zone, it faces intense stellar flares that may strip its atmosphere. One of the top candidates in the search for life beyond Earth.",
    facts: [
      "Closest known exoplanet — 4.24 light-years away",
      "Orbits in the habitable zone of Proxima Centauri",
      "Subject to intense X-ray and UV flares from host star",
      "Tidally locked — one side always faces the star",
      "Earth Similarity Index (ESI): 0.87 — one of the most Earth-like known"
    ],
    wikiQuery: "Proxima Centauri b", nasaQuery: "Proxima Centauri b exoplanet",
    related: ["proxima-centauri", "proxima-c", "proxima-d", "trappist-1e"]
  },
  {
    id: "proxima-c",
    name: "Proxima Centauri c",
    type: "Exoplanet", subtype: "Super-Earth / Mini-Neptune (Candidate)",
    scaleZone: 4,
    position: { x: 82.5, y: -10.5, z: 21.5 },
    radius: 0.4, color: "#94A3B8", emissive: "#334155", glowColor: "#CBD5E1",
    textureType: "rocky", parentStar: "proxima-centauri", parentStarName: "Proxima Centauri",
    distanceFromEarth: "4.24 light-years", discoveryYear: 2019, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "1,928 days (5.28 years)", radius_earth: "~1.5", mass_earth: "~7",
    surfaceTemp: "~-200°C (extremely cold)", atmosphere: "Unknown",
    habitabilityScore: 0.05, esi: 0.15, liquidWaterPossible: false, inHabitableZone: false,
    size: "~1.5 Earth radii (estimated)", mass: "~7 Earth masses", age: "4.85 billion years",
    gravity: "~3g (estimated)", planetType: "Super-Earth",
    description: "Proxima Centauri c is a candidate super-Earth orbiting far outside the habitable zone at 1.49 AU. It was directly imaged by the Hubble Space Telescope, making it one of the few exoplanets with direct imaging confirmation. At 5+ years orbital period, it's very cold and unlikely to be habitable.",
    facts: [
      "Claimed direct imaging detection by Hubble Space Telescope",
      "Orbits far outside the habitable zone — extremely cold",
      "5.28-year orbital period — one of the longest for nearby exoplanets",
      "If confirmed, one of the closest super-Earths directly imaged",
      "Announced 2019 by Damasso et al. — confirmation ongoing"
    ],
    wikiQuery: "Proxima Centauri c", nasaQuery: "Proxima Centauri c exoplanet",
    related: ["proxima-centauri", "proxima-b", "proxima-d"]
  },
  {
    id: "proxima-d",
    name: "Proxima Centauri d",
    type: "Exoplanet", subtype: "Sub-Earth (Confirmed)",
    scaleZone: 4,
    position: { x: 81, y: -9.5, z: 20 },
    radius: 0.3, color: "#94A3B8", emissive: "#334155", glowColor: "#CBD5E1",
    textureType: "rocky", parentStar: "proxima-centauri", parentStarName: "Proxima Centauri",
    distanceFromEarth: "4.24 light-years", discoveryYear: 2022, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "5.12 days", radius_earth: "~0.81", mass_earth: "~0.26",
    surfaceTemp: "~87°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.28, esi: 0.28, liquidWaterPossible: false, inHabitableZone: false,
    size: "~0.81 Earth radii", mass: "~0.26 Earth masses", age: "4.85 billion years",
    gravity: "~0.4g (estimated)", planetType: "Sub-Earth",
    description: "Proxima d is one of the lightest exoplanets ever detected, orbiting very close to Proxima Centauri. Discovered in 2022 through ultra-precise radial velocity measurements, it's too hot and close to its star for liquid water, but represents an important discovery about the diversity of the Proxima system.",
    facts: [
      "One of the lightest exoplanets ever detected (~0.26 Earth masses)",
      "Discovered 2022 via ultra-precise ESPRESSO spectrograph",
      "Too close to host star — likely too hot for liquid water",
      "Orbits every 5.12 days — extremely fast",
      "Third confirmed planet in the nearest stellar system"
    ],
    wikiQuery: "Proxima Centauri d", nasaQuery: "Proxima Centauri d exoplanet",
    related: ["proxima-centauri", "proxima-b", "proxima-c"]
  },

  // ═══════════════════════════════════════════════
  // TRAPPIST-1 SYSTEM — 40.7 ly (7 planets)
  // ═══════════════════════════════════════════════
  {
    id: "trappist-1b",
    name: "TRAPPIST-1b",
    type: "Exoplanet", subtype: "Rocky/Terrestrial",
    scaleZone: 4, position: { x: -95, y: 22, z: -35 },
    radius: 0.45, color: "#EF4444", emissive: "#7F1D1D", glowColor: "#FCA5A5",
    textureType: "rocky", parentStar: "trappist-1", parentStarName: "TRAPPIST-1",
    distanceFromEarth: "40.7 light-years", discoveryYear: 2016, discoveryMethod: "Transit",
    orbitalPeriod: "1.51 days", radius_earth: 1.12, mass_earth: 1.02,
    surfaceTemp: "~395°C", atmosphere: "No thick atmosphere (JWST 2023)",
    habitabilityScore: 0.11, esi: 0.60, liquidWaterPossible: false, inHabitableZone: false,
    size: "1.12 Earth radii", mass: "1.02 Earth masses", age: "~7.6 billion years",
    gravity: "~0.9g", planetType: "Rocky Terrestrial",
    description: "TRAPPIST-1b is the innermost planet of the remarkable 7-planet TRAPPIST-1 system. Too close to its star for liquid water (surface ~395°C), JWST observed it in 2023, finding no evidence of a thick atmosphere. It marks the inner boundary of the most studied multi-planet system in exoplanet science.",
    facts: [
      "Innermost of 7 Earth-sized planets in the TRAPPIST-1 system",
      "JWST 2023: no significant atmosphere detected",
      "Surface temperature ~395°C — too hot for liquid water",
      "Tidally locked — permanent day and night hemispheres",
      "Earth-sized but orbital period only 1.51 days"
    ],
    wikiQuery: "TRAPPIST-1b", nasaQuery: "TRAPPIST-1b exoplanet JWST",
    related: ["trappist-1", "trappist-1c", "trappist-1d", "trappist-1e"]
  },
  {
    id: "trappist-1c",
    name: "TRAPPIST-1c",
    type: "Exoplanet", subtype: "Rocky/Terrestrial",
    scaleZone: 4, position: { x: -95.5, y: 22.2, z: -35.2 },
    radius: 0.43, color: "#F97316", emissive: "#9A3412", glowColor: "#FDBA74",
    textureType: "rocky", parentStar: "trappist-1", parentStarName: "TRAPPIST-1",
    distanceFromEarth: "40.7 light-years", discoveryYear: 2016, discoveryMethod: "Transit",
    orbitalPeriod: "2.42 days", radius_earth: 1.10, mass_earth: 1.19,
    surfaceTemp: "~345°C", atmosphere: "Thin at most (JWST 2023)",
    habitabilityScore: 0.15, esi: 0.58, liquidWaterPossible: false, inHabitableZone: false,
    size: "1.10 Earth radii", mass: "1.19 Earth masses", age: "~7.6 billion years",
    gravity: "~0.98g", planetType: "Rocky Terrestrial",
    description: "TRAPPIST-1c is the second planet in the system. JWST measured its thermal emission in 2023 and found no CO2 in its atmosphere, suggesting a Venus-like bare rocky world or a thin CO2 atmosphere. It receives about 2.25 times Earth's solar flux.",
    facts: [
      "Second planet from TRAPPIST-1",
      "JWST 2023: no CO2 detected — possibly bare rocky world",
      "Receives 2.25× Earth's solar flux — Venus-like conditions",
      "Slightly larger than Earth in both size and mass",
      "Part of the record 7-planet Earth-sized system"
    ],
    wikiQuery: "TRAPPIST-1c", nasaQuery: "TRAPPIST-1c exoplanet JWST",
    related: ["trappist-1", "trappist-1b", "trappist-1d"]
  },
  {
    id: "trappist-1d",
    name: "TRAPPIST-1d",
    type: "Exoplanet", subtype: "Rocky/Terrestrial",
    scaleZone: 4, position: { x: -96, y: 22.5, z: -35.5 },
    radius: 0.4, color: "#F97316", emissive: "#9A3412", glowColor: "#FDBA74",
    textureType: "rocky", parentStar: "trappist-1", parentStarName: "TRAPPIST-1",
    distanceFromEarth: "40.7 light-years", discoveryYear: 2017, discoveryMethod: "Transit",
    orbitalPeriod: "4.05 days", radius_earth: 0.79, mass_earth: 0.39,
    surfaceTemp: "~288°C (inner edge)", atmosphere: "Possible thin atmosphere",
    habitabilityScore: 0.35, esi: 0.71, liquidWaterPossible: false, inHabitableZone: false,
    size: "0.79 Earth radii", mass: "0.39 Earth masses", age: "~7.6 billion years",
    gravity: "~0.64g", planetType: "Sub-Earth Rocky",
    description: "TRAPPIST-1d sits at the inner edge of the system's habitable zone. It's one of the least massive exoplanets with a precisely measured density, confirming its rocky nature. Rocky, with density similar to iron-rich worlds, it receives slightly more irradiation than Earth.",
    facts: [
      "Receives 1.14× Earth's solar flux — near habitable zone boundary",
      "Rocky composition confirmed by density measurements",
      "One of the least massive exoplanets with a precisely known density",
      "Part of a gravitational resonance chain with all 7 TRAPPIST planets",
      "Orbital period of just 4 days"
    ],
    wikiQuery: "TRAPPIST-1d", nasaQuery: "TRAPPIST-1d exoplanet",
    related: ["trappist-1", "trappist-1c", "trappist-1e"]
  },
  {
    id: "trappist-1e",
    name: "TRAPPIST-1e",
    type: "Exoplanet", subtype: "Potentially Habitable Rocky World",
    scaleZone: 4, position: { x: -97, y: 23, z: -36 },
    radius: 0.43, color: "#22C55E", emissive: "#14532D", glowColor: "#86EFAC",
    textureType: "rocky", parentStar: "trappist-1", parentStarName: "TRAPPIST-1",
    distanceFromEarth: "40.7 light-years", discoveryYear: 2017, discoveryMethod: "Transit",
    orbitalPeriod: "6.10 days", radius_earth: 0.92, mass_earth: 0.77,
    surfaceTemp: "~-25°C (estimated with greenhouse)", atmosphere: "Unknown — possible Earth-like",
    habitabilityScore: 0.85, esi: 0.85, liquidWaterPossible: true, inHabitableZone: true,
    size: "0.92 Earth radii", mass: "0.77 Earth masses", age: "~7.6 billion years",
    gravity: "~0.93g", planetType: "Potentially Habitable Rocky",
    description: "TRAPPIST-1e is considered one of the best candidates for habitability in the known universe. It sits squarely in the habitable zone, is nearly Earth-sized, and has a density implying a rocky composition. It receives about 66% of Earth's solar flux — slightly cooler but potentially compensated by greenhouse warming.",
    facts: [
      "Best habitable zone candidate in TRAPPIST-1 system",
      "Earth Similarity Index: 0.85 — remarkably Earth-like",
      "Receives about 66% of Earth's sunlight",
      "Rocky composition with density similar to Earth",
      "JWST actively studying — top priority for biosignature searches"
    ],
    wikiQuery: "TRAPPIST-1e", nasaQuery: "TRAPPIST-1e habitable exoplanet",
    related: ["trappist-1", "trappist-1d", "trappist-1f", "proxima-b", "lhs-1140b"]
  },
  {
    id: "trappist-1f",
    name: "TRAPPIST-1f",
    type: "Exoplanet", subtype: "Rocky — Possible Ocean World",
    scaleZone: 4, position: { x: -97.5, y: 23.5, z: -36.5 },
    radius: 0.43, color: "#3B82F6", emissive: "#1E3A8A", glowColor: "#93C5FD",
    textureType: "rocky", parentStar: "trappist-1", parentStarName: "TRAPPIST-1",
    distanceFromEarth: "40.7 light-years", discoveryYear: 2017, discoveryMethod: "Transit",
    orbitalPeriod: "9.21 days", radius_earth: 1.05, mass_earth: 0.93,
    surfaceTemp: "-45°C (without greenhouse effect)", atmosphere: "Unknown",
    habitabilityScore: 0.67, esi: 0.68, liquidWaterPossible: true, inHabitableZone: true,
    size: "1.05 Earth radii", mass: "0.93 Earth masses", age: "~7.6 billion years",
    gravity: "~0.84g", planetType: "Habitable Zone Rocky",
    description: "TRAPPIST-1f sits on the outer edge of the habitable zone. Its low density suggests it may be rich in water — possibly a global ice or ocean world. With the right greenhouse warming, liquid water could exist beneath its icy surface, similar to Europa or Enceladus.",
    facts: [
      "Possible global ocean or ice world — low density suggests water",
      "Outer habitable zone — needs greenhouse warming",
      "Could host liquid water under ice like Europa",
      "Earth-sized but may have vastly different composition",
      "Part of the gravitationally resonant 7-planet chain"
    ],
    wikiQuery: "TRAPPIST-1f", nasaQuery: "TRAPPIST-1f exoplanet",
    related: ["trappist-1", "trappist-1e", "trappist-1g"]
  },
  {
    id: "trappist-1g",
    name: "TRAPPIST-1g",
    type: "Exoplanet", subtype: "Rocky — Cold World",
    scaleZone: 4, position: { x: -98, y: 24, z: -37 },
    radius: 0.45, color: "#A5F3FC", emissive: "#0E7490", glowColor: "#CFFAFE",
    textureType: "rocky", parentStar: "trappist-1", parentStarName: "TRAPPIST-1",
    distanceFromEarth: "40.7 light-years", discoveryYear: 2017, discoveryMethod: "Transit",
    orbitalPeriod: "12.35 days", radius_earth: 1.13, mass_earth: 1.15,
    surfaceTemp: "-68°C (without greenhouse)", atmosphere: "Unknown",
    habitabilityScore: 0.45, esi: 0.58, liquidWaterPossible: false, inHabitableZone: false,
    size: "1.13 Earth radii", mass: "1.15 Earth masses", age: "~7.6 billion years",
    gravity: "~0.90g", planetType: "Cold Rocky World",
    description: "TRAPPIST-1g is just outside the outer edge of the classical habitable zone. Slightly larger than Earth, it could potentially be habitable with a dense greenhouse atmosphere. JWST studies are probing its atmospheric properties in search of CO2 or other gases.",
    facts: [
      "Just outside the outer edge of the habitable zone",
      "Slightly larger than Earth in both size and mass",
      "Dense greenhouse atmosphere could potentially warm it",
      "Part of the remarkable 7-planet resonance chain",
      "JWST probing for CO2 and atmospheric indicators"
    ],
    wikiQuery: "TRAPPIST-1g", nasaQuery: "TRAPPIST-1g exoplanet",
    related: ["trappist-1", "trappist-1f", "trappist-1h"]
  },
  {
    id: "trappist-1h",
    name: "TRAPPIST-1h",
    type: "Exoplanet", subtype: "Rocky — Frozen World",
    scaleZone: 4, position: { x: -98.5, y: 24.5, z: -37.5 },
    radius: 0.38, color: "#C8E8F5", emissive: "#0284C7", glowColor: "#BAE6FD",
    textureType: "ice", parentStar: "trappist-1", parentStarName: "TRAPPIST-1",
    distanceFromEarth: "40.7 light-years", discoveryYear: 2017, discoveryMethod: "Transit (K2)",
    orbitalPeriod: "18.77 days", radius_earth: 0.77, mass_earth: 0.33,
    surfaceTemp: "~-100°C or colder", atmosphere: "Unknown — likely thin if any",
    habitabilityScore: 0.12, esi: 0.40, liquidWaterPossible: false, inHabitableZone: false,
    size: "0.77 Earth radii", mass: "0.33 Earth masses", age: "~7.6 billion years",
    gravity: "~0.56g", planetType: "Frozen Rocky World",
    description: "TRAPPIST-1h is the outermost of the 7 TRAPPIST-1 planets, discovered via K2 data in 2017. The smallest and coldest of the system, it's likely frozen and inhospitable. Its existence completes a near-perfect orbital resonance chain: 24:15:9:6:4:3:2.",
    facts: [
      "Outermost and coldest of the 7 TRAPPIST-1 planets",
      "Smallest planet in the system — 0.77 Earth radii",
      "Part of a near-perfect orbital resonance: 24:15:9:6:4:3:2",
      "Discovered via K2 extended Kepler mission",
      "Likely frozen — too far from star for liquid water"
    ],
    wikiQuery: "TRAPPIST-1h", nasaQuery: "TRAPPIST-1h exoplanet K2",
    related: ["trappist-1", "trappist-1g", "trappist-1f"]
  },

  // ═══════════════════════════════════════════════
  // TEEGARDEN'S STAR SYSTEM — 12.5 ly
  // ═══════════════════════════════════════════════
  {
    id: "teegarden-b",
    name: "Teegarden's Star b",
    type: "Exoplanet", subtype: "Terrestrial — Habitable Zone",
    scaleZone: 4, position: { x: -70, y: 45, z: 61 },
    radius: 0.42, color: "#4ADE80", emissive: "#166534", glowColor: "#86EFAC",
    textureType: "rocky", parentStar: "teegardens-star", parentStarName: "Teegarden's Star",
    distanceFromEarth: "12.5 light-years", discoveryYear: 2019, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "4.91 days", radius_earth: "~1.02", mass_earth: "≥1.05",
    surfaceTemp: "~28°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.95, esi: 0.95, liquidWaterPossible: true, inHabitableZone: true,
    size: "~1.02 Earth radii", mass: "≥1.05 Earth masses", age: "~8 billion years",
    gravity: "~1.0g", planetType: "Terrestrial",
    description: "Teegarden's Star b holds one of the highest Earth Similarity Index scores ever measured at 0.95. Discovered in 2019, it orbits squarely in the habitable zone and is nearly the same size and mass as Earth. Its host star is quiet and old, making this one of the most tantalizing nearby exoplanets.",
    facts: [
      "ESI of 0.95 — highest of any confirmed exoplanet",
      "Nearly identical size and mass to Earth",
      "Orbits in the habitable zone of a quiet red dwarf",
      "12.5 light-years away — close enough for future direct imaging",
      "Discovered 2019 from Calar Alto Observatory, Spain"
    ],
    wikiQuery: "Teegarden's Star b", nasaQuery: "Teegarden b exoplanet habitable",
    related: ["teegardens-star", "teegarden-c", "proxima-b", "trappist-1e"]
  },
  {
    id: "teegarden-c",
    name: "Teegarden's Star c",
    type: "Exoplanet", subtype: "Terrestrial — Outer Habitable Zone",
    scaleZone: 4, position: { x: -70.5, y: 45.5, z: 61.5 },
    radius: 0.4, color: "#86EFAC", emissive: "#14532D", glowColor: "#4ADE80",
    textureType: "rocky", parentStar: "teegardens-star", parentStarName: "Teegarden's Star",
    distanceFromEarth: "12.5 light-years", discoveryYear: 2019, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "11.4 days", radius_earth: "~1.04", mass_earth: "≥1.11",
    surfaceTemp: "~-47°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.68, esi: 0.68, liquidWaterPossible: true, inHabitableZone: true,
    size: "~1.04 Earth radii", mass: "≥1.11 Earth masses", age: "~8 billion years",
    gravity: "~1.0g", planetType: "Terrestrial",
    description: "Teegarden's Star c is the outer planet of the Teegarden system, also Earth-sized and in the habitable zone. It's cooler than planet b (estimated -47°C mean temperature) but with a greenhouse atmosphere could be warmer. It was discovered simultaneously with planet b in 2019.",
    facts: [
      "Earth-sized outer planet in the habitable zone",
      "Estimated surface temperature -47°C — colder than b",
      "Discovered simultaneously with Teegarden b in 2019",
      "Two habitable zone Earth-sized planets in one nearby system",
      "ESI of 0.68 — good habitability score"
    ],
    wikiQuery: "Teegarden's Star c", nasaQuery: "Teegarden c exoplanet",
    related: ["teegardens-star", "teegarden-b", "trappist-1e"]
  },

  // ═══════════════════════════════════════════════
  // TAU CETI SYSTEM — 11.9 ly
  // ═══════════════════════════════════════════════
  {
    id: "tau-ceti-e",
    name: "Tau Ceti e",
    type: "Exoplanet", subtype: "Super-Earth — Inner Habitable Zone",
    scaleZone: 4, position: { x: -95.5, y: -30, z: 65.5 },
    radius: 0.48, color: "#FCD34D", emissive: "#92400E", glowColor: "#FDE68A",
    textureType: "rocky", parentStar: "tau-ceti", parentStarName: "Tau Ceti",
    distanceFromEarth: "11.9 light-years", discoveryYear: 2017, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "162.9 days", radius_earth: "~1.7", mass_earth: "≥3.93",
    surfaceTemp: "~68°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.60, esi: 0.77, liquidWaterPossible: true, inHabitableZone: true,
    size: "~1.7 Earth radii", mass: "≥3.93 Earth masses", age: "5.8 billion years",
    gravity: "~1.4g", planetType: "Super-Earth",
    description: "Tau Ceti e is one of the nearest candidate habitable exoplanets at 11.9 light-years. It orbits on the inner edge of the habitable zone around a Sun-like star. However, the system has 10× more debris than ours, meaning frequent comet impacts could be a major hazard for any life.",
    facts: [
      "One of the nearest habitable zone exoplanets around a Sun-like star",
      "11.9 light-years — visible star (Tau Ceti) to naked eye",
      "System has 10× more asteroid/comet debris than Solar System",
      "Inner habitable zone — possibly Earth-like surface temperatures",
      "Confirmed via HARPS and HIRES spectrographs"
    ],
    wikiQuery: "Tau Ceti e", nasaQuery: "Tau Ceti e exoplanet habitable",
    related: ["tau-ceti", "tau-ceti-f", "epsilon-eridani"]
  },
  {
    id: "tau-ceti-f",
    name: "Tau Ceti f",
    type: "Exoplanet", subtype: "Super-Earth — Outer Habitable Zone",
    scaleZone: 4, position: { x: -96, y: -30.5, z: 66 },
    radius: 0.48, color: "#60A5FA", emissive: "#1E40AF", glowColor: "#93C5FD",
    textureType: "rocky", parentStar: "tau-ceti", parentStarName: "Tau Ceti",
    distanceFromEarth: "11.9 light-years", discoveryYear: 2017, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "636.1 days", radius_earth: "~1.7", mass_earth: "≥3.93",
    surfaceTemp: "~-40°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.55, esi: 0.70, liquidWaterPossible: true, inHabitableZone: true,
    size: "~1.7 Earth radii", mass: "≥3.93 Earth masses", age: "5.8 billion years",
    gravity: "~1.4g", planetType: "Super-Earth",
    description: "Tau Ceti f orbits on the outer edge of the habitable zone with a 636-day year. It's cold without significant greenhouse warming but could potentially host liquid water with the right atmosphere. It makes Tau Ceti one of the few nearby systems with two habitable zone candidates.",
    facts: [
      "Outer habitable zone super-Earth — 636-day orbital period",
      "Tau Ceti system has two habitable zone candidates (e and f)",
      "11.9 light-years — host star visible to naked eye",
      "Would need greenhouse warming for liquid surface water",
      "One of the most massive nearby habitable zone candidates"
    ],
    wikiQuery: "Tau Ceti f", nasaQuery: "Tau Ceti f exoplanet",
    related: ["tau-ceti", "tau-ceti-e", "kepler-452b"]
  },

  // ═══════════════════════════════════════════════
  // KEPLER SYSTEMS
  // ═══════════════════════════════════════════════
  {
    id: "kepler-452b",
    name: "Kepler-452b",
    type: "Exoplanet", subtype: "Super-Earth — Earth's Cousin",
    scaleZone: 5, position: { x: -160, y: 45, z: -70 },
    radius: 0.5, color: "#4ADE80", emissive: "#166534", glowColor: "#86EFAC",
    textureType: "rocky", parentStar: "kepler-452", parentStarName: "Kepler-452",
    distanceFromEarth: "1,402 light-years", discoveryYear: 2015, discoveryMethod: "Transit (Kepler)",
    orbitalPeriod: "384.8 days", radius_earth: 1.63, mass_earth: "~5",
    surfaceTemp: "~260°C (estimated — uncertain)", atmosphere: "Possible thick atmosphere",
    habitabilityScore: 0.83, esi: 0.83, liquidWaterPossible: true, inHabitableZone: true,
    size: "1.63 Earth radii", mass: "~5 Earth masses", age: "~6 billion years",
    gravity: "~1.9g (estimated)", planetType: "Super-Earth",
    description: "Kepler-452b was dubbed 'Earth's Cousin' — a super-Earth orbiting a Sun-like star in the habitable zone, with an orbital period of 385 days nearly matching Earth's year. Its star is 6 billion years old, giving any potential life 1.5 billion extra years compared to Earth. At 1,402 light-years, detailed atmospheric study is currently beyond our capabilities.",
    facts: [
      "Called 'Earth's Cousin' — orbits a Sun-like star in habitable zone",
      "Orbital period of 384.8 days — close to Earth's year",
      "Host star 6 billion years old — older than Sun by 1.5 billion years",
      "1,402 light-years from Earth — too far for current atmospheric study",
      "Discovered by NASA Kepler Space Telescope, announced July 2015"
    ],
    wikiQuery: "Kepler-452b", nasaQuery: "Kepler-452b Earth cousin exoplanet",
    related: ["kepler-22b", "trappist-1e", "proxima-b"]
  },
  {
    id: "kepler-22b",
    name: "Kepler-22b",
    type: "Exoplanet", subtype: "Super-Earth / Mini-Neptune",
    scaleZone: 5, position: { x: 170, y: 55, z: -80 },
    radius: 0.55, color: "#60A5FA", emissive: "#1E40AF", glowColor: "#93C5FD",
    textureType: "rocky", parentStar: "kepler-22", parentStarName: "Kepler-22",
    distanceFromEarth: "620 light-years", discoveryYear: 2011, discoveryMethod: "Transit (Kepler)",
    orbitalPeriod: "289.9 days", radius_earth: 2.4, mass_earth: "Unknown",
    surfaceTemp: "~22°C (estimated)", atmosphere: "Unknown — possible ocean world",
    habitabilityScore: 0.72, esi: 0.72, liquidWaterPossible: true, inHabitableZone: true,
    size: "2.4 Earth radii", mass: "Unknown", age: "~4 billion years",
    gravity: "Unknown", planetType: "Super-Earth / Mini-Neptune",
    description: "Kepler-22b was the first exoplanet confirmed by Kepler in the habitable zone of a Sun-like star. Its estimated surface temperature of 22°C makes it remarkably Earth-temperate. Scientists remain uncertain whether it is a rocky super-Earth, a water world, or a mini-Neptune with a thick hydrogen-helium atmosphere.",
    facts: [
      "First Kepler planet confirmed in the habitable zone (2011)",
      "Estimated surface temperature: ~22°C — remarkably comfortable",
      "2.4× Earth's radius — possibly a 'water world'",
      "Orbits a Sun-like star every 290 days",
      "620 light-years away in Cygnus"
    ],
    wikiQuery: "Kepler-22b", nasaQuery: "Kepler-22b habitable zone",
    related: ["kepler-452b", "trappist-1e", "proxima-b"]
  },

  // ═══════════════════════════════════════════════
  // TOI SYSTEMS
  // ═══════════════════════════════════════════════
  {
    id: "toi-700d",
    name: "TOI 700 d",
    type: "Exoplanet", subtype: "Earth-sized — Habitable Zone",
    scaleZone: 4, position: { x: -130, y: 40, z: 70 },
    radius: 0.42, color: "#4ADE80", emissive: "#166534", glowColor: "#86EFAC",
    textureType: "rocky", parentStar: "toi-700", parentStarName: "TOI 700",
    distanceFromEarth: "102 light-years", discoveryYear: 2020, discoveryMethod: "Transit (TESS)",
    orbitalPeriod: "37.4 days", radius_earth: 1.19, mass_earth: "~2.1",
    surfaceTemp: "~-15°C (estimated mean)", atmosphere: "Unknown — models suggest dense CO2",
    habitabilityScore: 0.75, esi: 0.75, liquidWaterPossible: true, inHabitableZone: true,
    size: "1.19 Earth radii", mass: "~2.1 Earth masses", age: "~1.5 billion years",
    gravity: "~1.5g", planetType: "Earth-sized Terrestrial",
    description: "TOI 700 d was the first Earth-sized planet in a habitable zone discovered by NASA's TESS mission. Tidally locked, with one side perpetually facing its star, climate models show it could sustain liquid water under certain atmospheric conditions. Confirmed by the Spitzer Space Telescope before its retirement.",
    facts: [
      "First Earth-sized habitable-zone planet found by TESS (2020)",
      "Confirmed by Spitzer Space Telescope before its retirement",
      "Tidally locked — permanent day and night hemispheres",
      "102 light-years away — close enough for future atmospheric study",
      "Climate models suggest liquid water possible with CO2 atmosphere"
    ],
    wikiQuery: "TOI 700 d", nasaQuery: "TOI 700d TESS habitable exoplanet",
    related: ["toi-700", "toi-700e", "trappist-1e", "proxima-b"]
  },
  {
    id: "toi-700e",
    name: "TOI 700 e",
    type: "Exoplanet", subtype: "Earth-sized — Inner Habitable Zone",
    scaleZone: 4, position: { x: -130.5, y: 40.5, z: 70.5 },
    radius: 0.41, color: "#86EFAC", emissive: "#14532D", glowColor: "#4ADE80",
    textureType: "rocky", parentStar: "toi-700", parentStarName: "TOI 700",
    distanceFromEarth: "102 light-years", discoveryYear: 2023, discoveryMethod: "Transit (TESS)",
    orbitalPeriod: "27.8 days", radius_earth: 0.95, mass_earth: "~1.1",
    surfaceTemp: "~20°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.80, esi: 0.80, liquidWaterPossible: true, inHabitableZone: true,
    size: "~0.95 Earth radii", mass: "~1.1 Earth masses", age: "~1.5 billion years",
    gravity: "~1.2g", planetType: "Earth-sized Terrestrial",
    description: "TOI 700 e was discovered in 2023, making the TOI 700 system even more remarkable — two Earth-sized habitable zone planets in one system. Slightly smaller than Earth, TOI 700 e orbits between planets c and d, sitting in the inner habitable zone. It has one of the best size matches to Earth among all confirmed exoplanets.",
    facts: [
      "Discovered 2023 — TOI 700 now has two Earth-sized habitable zone planets",
      "Nearly identical size to Earth — 0.95 Earth radii",
      "Orbits in the inner habitable zone between TOI 700 c and d",
      "Among the best Earth-size matches of any confirmed exoplanet",
      "102 light-years in Dorado constellation"
    ],
    wikiQuery: "TOI 700 e", nasaQuery: "TOI 700e TESS exoplanet habitable",
    related: ["toi-700", "toi-700d", "trappist-1e", "lhs-1140b"]
  },

  // ═══════════════════════════════════════════════
  // LHS 1140 b
  // ═══════════════════════════════════════════════
  {
    id: "lhs-1140b",
    name: "LHS 1140 b",
    type: "Exoplanet", subtype: "Super-Earth — Prime Habitable Candidate",
    scaleZone: 4, position: { x: 115, y: -42, z: 65 },
    radius: 0.52, color: "#38BDF8", emissive: "#075985", glowColor: "#7DD3FC",
    textureType: "rocky", parentStar: "lhs-1140", parentStarName: "LHS 1140",
    distanceFromEarth: "41 light-years", discoveryYear: 2017, discoveryMethod: "Transit",
    orbitalPeriod: "24.7 days", radius_earth: 1.73, mass_earth: 6.98,
    surfaceTemp: "~-60°C (estimated)", atmosphere: "Possible nitrogen-rich — JWST 2024 hints",
    habitabilityScore: 0.86, esi: 0.86, liquidWaterPossible: true, inHabitableZone: true,
    size: "1.73 Earth radii", mass: "6.98 Earth masses", age: "~5 billion years",
    gravity: "~2.3g", planetType: "Super-Earth",
    description: "LHS 1140 b is one of the top-ranked habitable zone exoplanets, consistently cited as a prime target for JWST atmospheric study. In 2024, JWST observations provided tantalizing hints of a possible nitrogen-rich atmosphere — a potential biosignature-bearing marker. Its dense, rocky nature and quiet host star make it exceptional.",
    facts: [
      "One of the top targets for JWST atmospheric biosignature searches",
      "2024 JWST data hinted at possible nitrogen-rich atmosphere",
      "Dense rocky body — 6.98 Earth masses in 1.73× radius",
      "Host star unusually quiet — fewer flares than typical red dwarfs",
      "ESI: 0.86 — extremely Earth-like in habitability potential"
    ],
    wikiQuery: "LHS 1140 b", nasaQuery: "LHS 1140b JWST habitable exoplanet",
    related: ["lhs-1140", "trappist-1e", "proxima-b", "toi-700d"]
  },

  // ═══════════════════════════════════════════════
  // ROSS 128 b
  // ═══════════════════════════════════════════════
  {
    id: "ross-128b",
    name: "Ross 128 b",
    type: "Exoplanet", subtype: "Super-Earth — Temperate",
    scaleZone: 4, position: { x: 88, y: 28, z: -45 },
    radius: 0.45, color: "#FCD34D", emissive: "#92400E", glowColor: "#FDE68A",
    textureType: "rocky", parentStar: "ross-128", parentStarName: "Ross 128",
    distanceFromEarth: "11 light-years", discoveryYear: 2017, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "9.9 days", radius_earth: "~1.1", mass_earth: "≥1.35",
    surfaceTemp: "~-60°C to 20°C (estimated range)", atmosphere: "Unknown",
    habitabilityScore: 0.56, esi: 0.86, liquidWaterPossible: true, inHabitableZone: true,
    size: "~1.1 Earth radii", mass: "≥1.35 Earth masses", age: "~9.4 billion years",
    gravity: "~1.1g", planetType: "Temperate Super-Earth",
    description: "Ross 128 b is a temperate super-Earth orbiting one of the quietest red dwarf stars known. At 11 light-years, it's the second closest known temperate exoplanet. Its host star is far less active than Proxima Centauri, improving habitability prospects. In ~71,000 years, Ross 128 will be the nearest star to Earth.",
    facts: [
      "Second closest known temperate exoplanet — 11 light-years",
      "Host star Ross 128 is unusually quiet — few stellar flares",
      "Discovered 2017 by HARPS spectrograph at ESO La Silla",
      "ESI: 0.86 — highly Earth-similar",
      "Will be Earth's nearest exoplanet in ~71,000 years as Ross 128 approaches"
    ],
    wikiQuery: "Ross 128 b", nasaQuery: "Ross 128b exoplanet temperate",
    related: ["ross-128", "proxima-b", "wolf-1061c", "lhs-1140b"]
  },

  // ═══════════════════════════════════════════════
  // WOLF 1061 c
  // ═══════════════════════════════════════════════
  {
    id: "wolf-1061c",
    name: "Wolf 1061c",
    type: "Exoplanet", subtype: "Super-Earth — Habitable Zone",
    scaleZone: 4, position: { x: -120, y: -30, z: 60 },
    radius: 0.48, color: "#A3E635", emissive: "#3F6212", glowColor: "#BEF264",
    textureType: "rocky", parentStar: "wolf-1061", parentStarName: "Wolf 1061",
    distanceFromEarth: "14 light-years", discoveryYear: 2015, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "17.9 days", radius_earth: 1.66, mass_earth: 4.3,
    surfaceTemp: "Unknown", atmosphere: "Unknown",
    habitabilityScore: 0.61, esi: 0.61, liquidWaterPossible: true, inHabitableZone: true,
    size: "1.66 Earth radii", mass: "4.3 Earth masses", age: "~3-6 billion years",
    gravity: "~1.6g", planetType: "Super-Earth",
    description: "Wolf 1061c is one of the nearest potentially habitable exoplanets at 14 light-years. It's the middle planet of a 3-planet system. Its proximity makes it a prime target for direct imaging with next-generation extremely large telescopes. It sits in the middle of the habitable zone of its red dwarf host.",
    facts: [
      "One of the nearest potentially habitable exoplanets — 14 light-years",
      "Middle planet in a 3-planet system (b, c, d)",
      "In the habitable zone — could support liquid water",
      "Near enough for future direct imaging missions",
      "Discovered 2015 via HARPS radial velocity method"
    ],
    wikiQuery: "Wolf 1061c", nasaQuery: "Wolf 1061c exoplanet habitable",
    related: ["wolf-1061", "proxima-b", "trappist-1e", "gliese-667cc"]
  },

  // ═══════════════════════════════════════════════
  // GLIESE 667 Cc
  // ═══════════════════════════════════════════════
  {
    id: "gliese-667cc",
    name: "Gliese 667Cc",
    type: "Exoplanet", subtype: "Super-Earth — Habitable Zone",
    scaleZone: 4, position: { x: 105, y: -35, z: 55 },
    radius: 0.5, color: "#22D3EE", emissive: "#0E7490", glowColor: "#67E8F9",
    textureType: "rocky", parentStar: "gliese-667c", parentStarName: "Gliese 667 C",
    distanceFromEarth: "23.6 light-years", discoveryYear: 2011, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "28.1 days", radius_earth: "~1.77", mass_earth: 3.8,
    surfaceTemp: "~4.3°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.84, esi: 0.84, liquidWaterPossible: true, inHabitableZone: true,
    size: "~1.77 Earth radii", mass: "3.8 Earth masses", age: "~6 billion years",
    gravity: "~1.4g", planetType: "Super-Earth",
    description: "Gliese 667Cc is a super-Earth in the habitable zone of a red dwarf in a triple star system. It receives about 90% of Earth's sunlight. With an ESI of 0.84, it was once among the top habitable zone exoplanets. The triple star system makes for extraordinary skies with multiple suns.",
    facts: [
      "ESI of 0.84 — highly Earth-like habitability score",
      "Orbits in a remarkable triple star system",
      "Receives ~90% of Earth's solar flux",
      "23.6 light-years away in Scorpius",
      "Discovered via HARPS ultra-precise spectroscopy"
    ],
    wikiQuery: "Gliese 667Cc", nasaQuery: "Gliese 667Cc habitable exoplanet",
    related: ["gliese-667c", "proxima-b", "trappist-1e", "wolf-1061c"]
  },

  // ═══════════════════════════════════════════════
  // GLIESE 581 c
  // ═══════════════════════════════════════════════
  {
    id: "gliese-581c",
    name: "Gliese 581c",
    type: "Exoplanet", subtype: "Super-Earth — Inner Habitable Zone",
    scaleZone: 4, position: { x: -110, y: -45, z: -80 },
    radius: 0.46, color: "#FB923C", emissive: "#C2410C", glowColor: "#FDBA74",
    textureType: "rocky", parentStar: "gliese-581", parentStarName: "Gliese 581",
    distanceFromEarth: "20.3 light-years", discoveryYear: 2007, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "12.9 days", radius_earth: 1.5, mass_earth: 5.6,
    surfaceTemp: "~0°C to 40°C (estimated)", atmosphere: "Unknown",
    habitabilityScore: 0.50, esi: 0.70, liquidWaterPossible: true, inHabitableZone: true,
    size: "1.5 Earth radii", mass: "5.6 Earth masses", age: "~7-11 billion years",
    gravity: "~2.2g", planetType: "Super-Earth",
    description: "Gliese 581c was one of the first super-Earths discovered in or near a habitable zone, causing enormous excitement in 2007. While it may be too hot for liquid water (inner edge of habitable zone), its discovery opened the modern era of habitable exoplanet searches and proved that Earth-mass planets orbiting habitable zone red dwarfs are common.",
    facts: [
      "One of the first habitable zone super-Earths discovered (2007)",
      "Ignited the modern era of habitable exoplanet research",
      "Located at the inner edge of the habitable zone — possibly too warm",
      "20.3 light-years in Libra constellation",
      "Part of a system that sparked major debate about stellar activity signals"
    ],
    wikiQuery: "Gliese 581c", nasaQuery: "Gliese 581c exoplanet habitable",
    related: ["gliese-581", "proxima-b", "tau-ceti-e"]
  },

  // ═══════════════════════════════════════════════
  // EPSILON ERIDANI b
  // ═══════════════════════════════════════════════
  {
    id: "epsilon-eridani-b",
    name: "Epsilon Eridani b",
    type: "Exoplanet", subtype: "Jupiter-like Gas Giant",
    scaleZone: 4, position: { x: 90, y: -35, z: -61 },
    radius: 0.6, color: "#D4A030", emissive: "#7A4000", glowColor: "#FFD070",
    textureType: "gas_giant", parentStar: "epsilon-eridani", parentStarName: "Epsilon Eridani",
    distanceFromEarth: "10.5 light-years", discoveryYear: 2000, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "~7.4 years", radius_earth: "~8 (Jupiter-like)", mass_earth: "≥304",
    surfaceTemp: "Unknown — Jupiter-like", atmosphere: "Hydrogen-helium (Jupiter-type)",
    habitabilityScore: 0.0, esi: 0.02, liquidWaterPossible: false, inHabitableZone: false,
    size: "~1.0 Jupiter radii", mass: "≥0.95 Jupiter masses", age: "~0.4-0.8 billion years",
    gravity: "Unknown", planetType: "Gas Giant",
    description: "Epsilon Eridani b is a confirmed Jupiter-like exoplanet orbiting the nearest young Sun-like star — the 10th closest star to Earth. Despite its gas giant nature, the system's structure (with debris belts similar to our Solar System) suggests it may host smaller terrestrial planets that remain undetected.",
    facts: [
      "Confirmed Jupiter-like planet around one of the nearest stars",
      "System has two debris belts similar to our asteroid and Kuiper belts",
      "Host star Epsilon Eridani is very young — only 0.4-0.8 billion years",
      "10.5 light-years — among the nearest confirmed planetary systems",
      "System may resemble an early version of our Solar System"
    ],
    wikiQuery: "Epsilon Eridani b", nasaQuery: "Epsilon Eridani b exoplanet",
    related: ["epsilon-eridani", "tau-ceti", "sirius"]
  },

  // ═══════════════════════════════════════════════
  // MORE FAMOUS EXOPLANETS
  // ═══════════════════════════════════════════════
  {
    id: "55-cancri-e",
    name: "55 Cancri e",
    type: "Exoplanet", subtype: "Super-Earth — Lava World",
    scaleZone: 4, position: { x: -145, y: 50, z: -65 },
    radius: 0.5, color: "#CC3300", emissive: "#5C1500", glowColor: "#FF7755",
    textureType: "lava", parentStar: "55-cancri-a", parentStarName: "55 Cancri A",
    distanceFromEarth: "41 light-years", discoveryYear: 2004, discoveryMethod: "Radial Velocity",
    orbitalPeriod: "0.74 days", radius_earth: 1.94, mass_earth: 7.99,
    surfaceTemp: "~1,726°C — molten lava surface", atmosphere: "Possible volcanic atmosphere",
    habitabilityScore: 0.0, esi: 0.37, liquidWaterPossible: false, inHabitableZone: false,
    size: "1.94 Earth radii", mass: "7.99 Earth masses", age: "~8 billion years",
    gravity: "~2.1g", planetType: "Lava World Super-Earth",
    description: "55 Cancri e is an extreme super-Earth with a surface of molten lava. Its year lasts only 18 hours — so close to its star that lead would be liquid on its surface. JWST observed it in 2023, detecting thermal emission variations consistent with a volcanic atmosphere — possibly molten rock being lofted as vapor.",
    facts: [
      "Year lasts only 18 hours — extremely tight orbit",
      "Surface temperature ~1,726°C — completely molten",
      "JWST 2023: possible volcanic atmosphere detected",
      "May have a magma ocean on its permanent day side",
      "One of the most intensively studied super-Earths"
    ],
    wikiQuery: "55 Cancri e", nasaQuery: "55 Cancri e super-Earth JWST",
    related: ["kepler-452b", "trappist-1b"]
  },
  {
    id: "hot-jupiter-hd209458b",
    name: "HD 209458 b (Osiris)",
    type: "Exoplanet", subtype: "Hot Jupiter — Evaporating",
    scaleZone: 4, position: { x: 155, y: -60, z: 80 },
    radius: 0.6, color: "#E8A030", emissive: "#7A4000", glowColor: "#FFD070",
    textureType: "gas_giant", parentStar: "hd-209458", parentStarName: "HD 209458",
    distanceFromEarth: "159 light-years", discoveryYear: 1999, discoveryMethod: "Transit",
    orbitalPeriod: "3.52 days", radius_earth: 15.6, mass_earth: 220,
    surfaceTemp: "~1,000°C", atmosphere: "Hydrogen-helium — actively evaporating into space",
    habitabilityScore: 0.0, esi: 0.0, liquidWaterPossible: false, inHabitableZone: false,
    size: "1.38 Jupiter radii", mass: "0.69 Jupiter masses", age: "~4 billion years",
    gravity: "~9.4g", planetType: "Hot Jupiter",
    description: "HD 209458 b, nicknamed 'Osiris', was the first exoplanet detected via the transit method and the first to have its atmosphere characterized. It's a hot Jupiter whose atmosphere is so heated that hydrogen is literally escaping into space — a comet-like tail has been observed streaming away from it.",
    facts: [
      "First exoplanet detected by the transit method",
      "First exoplanet with atmospheric spectroscopy",
      "Atmosphere actively evaporating — losing ~10,000 tonnes per second",
      "First exoplanet with detected water vapor",
      "Nicknamed 'Osiris' after the Egyptian god"
    ],
    wikiQuery: "HD 209458 b", nasaQuery: "HD 209458 b Osiris hot Jupiter",
    related: ["kepler-452b", "55-cancri-e"]
  }
];

export const searchExoplanets = (query) => {
  const q = query.toLowerCase().trim().replace(/[-\s]/g, '');
  if (!q) return [];
  return EXOPLANETS.filter(p => {
    const name = p.name.toLowerCase().replace(/[-\s]/g, '');
    const normalQ = q.replace(/\s/g, '');
    return name.includes(normalQ) ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.type.toLowerCase().includes(query.toLowerCase()) ||
      p.subtype?.toLowerCase().includes(query.toLowerCase()) ||
      p.parentStarName?.toLowerCase().includes(query.toLowerCase()) ||
      p.id.toLowerCase().includes(q);
  }).slice(0, 8);
};

export const getHabitableExoplanets = () =>
  EXOPLANETS.filter(p => p.inHabitableZone && p.esi > 0.6)
    .sort((a, b) => b.esi - a.esi);