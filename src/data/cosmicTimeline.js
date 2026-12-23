// Cosmic Timeline — From Big Bang to the Far Future
// All times relative to the Big Bang (13.787 billion years ago)

export const COSMIC_TIMELINE = [
  {
    id: "big-bang",
    era: "t = 0",
    ageLabel: "0 seconds",
    title: "The Big Bang",
    icon: "💥",
    color: "#F97316",
    category: "origin",
    description: "The universe begins — all matter, energy, space, and time emerge from an infinitely hot, infinitely dense singularity. Physics as we know it breaks down at this moment.",
    details: "In the first Planck time (10⁻⁴³ seconds), gravity separates from other forces. By 10⁻³² seconds, the universe undergoes cosmic inflation — expanding from subatomic to cosmic scales in less than a second.",
    facts: [
      "Temperature: 10³² K — hotter than any star",
      "The entire observable universe was smaller than a proton",
      "All four fundamental forces were unified",
      "Time and space themselves were created",
      "Antimatter and matter nearly equal — tiny asymmetry saved the universe"
    ]
  },
  {
    id: "planck-epoch",
    era: "10⁻⁴³ seconds",
    ageLabel: "1 Planck Time",
    title: "Planck Epoch — Quantum Gravity",
    icon: "⚛️",
    color: "#EF4444",
    category: "origin",
    description: "The universe operates at the Planck scale where quantum gravity effects dominate. All four fundamental forces (gravity, electromagnetic, weak, strong nuclear) are unified into a single force.",
    details: "This epoch ends when gravity separates from the other forces — a moment we have no physics to describe. Quantum foam — a turbulent spacetime structure — may have created primordial density fluctuations that later became galaxies.",
    facts: [
      "Planck temperature: 1.416 × 10³² K",
      "Planck length: 1.616 × 10⁻³⁵ m — smallest meaningful distance",
      "All forces unified — a 'Theory of Everything' would describe this",
      "No Standard Model physics applies here",
      "Seeds of large-scale structure may have originated here"
    ]
  },
  {
    id: "inflation",
    era: "10⁻³⁶ seconds",
    ageLabel: "Cosmic Inflation",
    title: "Cosmic Inflation — The Universe Expands",
    icon: "🌐",
    color: "#F59E0B",
    category: "origin",
    description: "The universe undergoes exponential inflation, expanding by a factor of 10⁵⁰ or more in a tiny fraction of a second. Quantum fluctuations become macroscopic, seeding the large-scale structure of the universe.",
    details: "Inflation smooths out the universe's curvature (explaining why space is flat) and stretches quantum fluctuations into cosmic density variations that will form galaxies billions of years later.",
    facts: [
      "Universe expanded by factor of ~10⁵⁰ — faster than light",
      "Explains the cosmic microwave background's uniformity",
      "Quantum fluctuations become the seeds of galaxies",
      "Explains the flatness and horizon problems in cosmology",
      "Predicted and supported by CMB observations (Planck satellite)"
    ]
  },
  {
    id: "quark-epoch",
    era: "10⁻¹² – 10⁻⁶ seconds",
    ageLabel: "First microsecond",
    title: "Quark-Gluon Plasma",
    icon: "🔴",
    color: "#DC2626",
    category: "origin",
    description: "The universe is a hot soup of quarks, gluons, and leptons — too hot for protons or neutrons to form. This quark-gluon plasma is recreated in particle accelerators like the LHC today.",
    details: "As the universe cools below 10¹² K, the strong force confines quarks into hadrons (protons and neutrons). Baryogenesis — the slight preference for matter over antimatter — leaves a residue of 1 in 10⁹ matter particles to form everything we see.",
    facts: [
      "Temperature: 10¹² K at quark hadronization",
      "Quarks are confined into protons and neutrons",
      "Baryogenesis creates 1 extra matter particle per billion antimatter",
      "This tiny asymmetry is why the universe exists at all",
      "LHC recreates quark-gluon plasma in heavy-ion collisions"
    ]
  },
  {
    id: "nucleosynthesis",
    era: "3 minutes",
    ageLabel: "3 minutes after Big Bang",
    title: "Big Bang Nucleosynthesis",
    icon: "⚗️",
    color: "#16A34A",
    category: "origin",
    description: "The universe cools enough for protons and neutrons to fuse into the first atomic nuclei — hydrogen, helium, and tiny amounts of lithium. This process lasts only about 20 minutes.",
    details: "This brief window of primordial fusion produced ~75% hydrogen and ~25% helium by mass — the ratio we still observe in old stars today. All heavier elements were made later in stars.",
    facts: [
      "75% hydrogen, 25% helium — primordial ratio still seen in old stars",
      "Only elements up to lithium-7 formed",
      "Process lasted only ~20 minutes as universe cooled too fast",
      "All heavier elements (carbon, oxygen, iron) made in stars later",
      "Predictions matched by observations — major confirmation of Big Bang theory"
    ]
  },
  {
    id: "recombination",
    era: "380,000 years",
    ageLabel: "380,000 years",
    title: "Recombination — Universe Becomes Transparent",
    icon: "💡",
    color: "#0EA5E9",
    category: "structure",
    description: "The universe cools enough for electrons to combine with nuclei, forming neutral atoms. For the first time, light can travel freely. This ancient light is the Cosmic Microwave Background (CMB) we detect today.",
    details: "Before recombination, the universe was an opaque plasma — photons couldn't travel far before being scattered. After, the universe became transparent. The CMB is a snapshot of the universe at this moment — a baby photo of the cosmos.",
    facts: [
      "Temperature drops to ~3000 K — electrons captured by nuclei",
      "Universe becomes transparent for the first time",
      "The Cosmic Microwave Background is this ancient light, redshifted to microwaves",
      "CMB temperature today: 2.725 K — the coldest large-scale structure in nature",
      "Tiny temperature variations in CMB reveal the seeds of today's galaxies",
      "Mapped with incredible precision by COBE, WMAP, and Planck satellites"
    ]
  },
  {
    id: "dark-ages",
    era: "380,000 – 150 million years",
    ageLabel: "380,000 to 150 million years",
    title: "The Cosmic Dark Ages",
    icon: "🌑",
    color: "#374151",
    category: "structure",
    description: "No stars exist. The universe is dark, filled only with neutral hydrogen gas and dark matter. Gravity slowly draws gas into denser filaments — the web of structure that will host future galaxies.",
    details: "Dark matter halos grow as gravity amplifies the tiny density fluctuations from inflation. Gas cools and falls into these dark matter potential wells. The first stars are just beginning to form at the end of this era.",
    facts: [
      "No stars, no light — complete darkness",
      "Hydrogen gas filling the universe",
      "Dark matter halos forming through gravity",
      "Cosmic web structure emerging",
      "Lasted ~100 million years",
      "Ended when the first stars ignited — 'cosmic dawn'"
    ]
  },
  {
    id: "first-stars",
    era: "~200 million years",
    ageLabel: "200 million years",
    title: "First Stars — Cosmic Dawn",
    icon: "✨",
    color: "#FCD34D",
    category: "stars",
    description: "The first stars (Population III stars) ignite, ending the cosmic dark ages. These massive stars are made of only hydrogen and helium and are hundreds of times more massive than the Sun.",
    details: "Pop III stars lived fast and died young, exploding as supernovae and seeding the universe with the first heavy elements — carbon, oxygen, and iron. Without these stars, life could never have formed.",
    facts: [
      "First stars made of pure hydrogen and helium — no heavier elements",
      "Hundreds of times more massive than the Sun",
      "Lived only ~1–3 million years before exploding as supernovae",
      "Created first heavy elements in the universe",
      "Their supernovae re-ionized the universe — 'Epoch of Reionization'",
      "James Webb Space Telescope is searching for signals of these first stars"
    ]
  },
  {
    id: "first-galaxies",
    era: "~400 million years",
    ageLabel: "400–800 million years",
    title: "First Galaxies Form",
    icon: "🌌",
    color: "#7C3AED",
    category: "galaxies",
    description: "The first dwarf galaxies assemble as dark matter halos merge and gas accumulates. These small, irregular proto-galaxies will eventually merge into the grand spiral and elliptical galaxies we see today.",
    details: "James Webb Space Telescope has revolutionized our understanding by imaging galaxies less than 300 million years after the Big Bang — far earlier than expected. Some early galaxies appear surprisingly massive and well-structured.",
    facts: [
      "First observed by James Webb Space Telescope at z > 10",
      "Small, irregular 'proto-galaxies' initially",
      "Built up through mergers over billions of years",
      "Early galaxies form stars at extraordinary rates",
      "JWST found unexpected massive galaxies from 300M years post-Big Bang",
      "Challenges models of galaxy formation"
    ]
  },
  {
    id: "reionization",
    era: "~150 million – 1 billion years",
    ageLabel: "150 million to 1 billion years",
    title: "Epoch of Reionization",
    icon: "⚡",
    color: "#06B6D4",
    category: "structure",
    description: "Ultraviolet radiation from the first stars and quasars ionizes the neutral hydrogen gas filling the universe. The universe transforms from opaque to transparent for the second time — now becoming the clear cosmos we observe.",
    details: "This is one of the major phase transitions in cosmic history. The intergalactic medium is heated and ionized, and the pattern of structure we see today — filaments, voids, galaxy clusters — becomes clearly defined.",
    facts: [
      "Ultraviolet from first stars ionized neutral hydrogen gas",
      "Universe became transparent again for the second time",
      "Lasted ~900 million years",
      "Studied through quasar spectra — the Gunn-Peterson trough",
      "Marks the end of the 'cosmic dark ages' completely",
      "Observed indirectly through 21cm hydrogen line observations"
    ]
  },
  {
    id: "milky-way-formation",
    era: "~8 billion years after Big Bang",
    ageLabel: "5.8 billion years ago",
    title: "Milky Way Galaxy Forms",
    icon: "🌀",
    color: "#C4B5FD",
    category: "milky-way",
    description: "Our Milky Way galaxy assembles through mergers of smaller proto-galaxies and continuous gas accretion. The disk structure forms over billions of years, with the oldest stars in the halo and bulge.",
    details: "The Milky Way's thick disk formed ~10 billion years ago; the thin disk (where our Sun lives) formed ~8 billion years ago. The galactic bar structure is a relatively recent development.",
    facts: [
      "Oldest Milky Way stars are ~13.5 billion years old",
      "Disk formed from inside out over billions of years",
      "Contains 200–400 billion stars",
      "Has experienced major mergers — most recently with Gaia-Enceladus galaxy",
      "The galactic bar (central structure) formed ~8 billion years ago",
      "Continues to grow by accreting dwarf galaxies"
    ]
  },
  {
    id: "solar-system-formation",
    era: "~9.2 billion years after Big Bang",
    ageLabel: "4.6 billion years ago",
    title: "Solar System Forms",
    icon: "☀️",
    color: "#F59E0B",
    category: "solar-system",
    description: "A cloud of gas and dust collapses to form the Sun and the planets. The Solar System takes shape over the first 100 million years through accretion — rocky planets near the Sun, gas giants farther out.",
    details: "The Sun ignites at the center of the solar nebula. Gravity assembles planetesimals into proto-planets. The Late Heavy Bombardment (~4 billion years ago) hammers the inner planets with asteroids.",
    facts: [
      "Solar System formed from a collapsing molecular cloud",
      "The Sun formed from 99.86% of the mass",
      "Planets assembled over ~100 million years",
      "Late Heavy Bombardment carved craters on the Moon and Mercury",
      "Jupiter's gravitational influence shaped the asteroid belt",
      "Water delivered to Earth partly by asteroids and comets"
    ]
  },
  {
    id: "earth-forms",
    era: "~9.2 billion years after Big Bang",
    ageLabel: "4.543 billion years ago",
    title: "Earth Forms",
    icon: "🌍",
    color: "#3B82F6",
    category: "earth",
    description: "Earth accretes from the solar nebula. A massive impact with a Mars-sized body (Theia) ejects debris that forms the Moon. Earth's oceans form as the planet cools and comets deliver water.",
    details: "The Giant Impact Hypothesis explains the Moon's formation. Earth's early atmosphere was mostly CO2 and nitrogen. The Late Heavy Bombardment delivers water and organic molecules — potentially the raw ingredients for life.",
    facts: [
      "Giant Impact: proto-planet Theia collides with young Earth",
      "Debris from the impact forms the Moon",
      "Oceans form as Earth cools (~4.4 billion years ago)",
      "First continental crust appears ~4 billion years ago",
      "Late Heavy Bombardment delivers water ice from outer solar system",
      "Earth's magnetic field begins, protecting against solar wind"
    ]
  },
  {
    id: "first-life",
    era: "~9.6–10 billion years after Big Bang",
    ageLabel: "3.8–4.2 billion years ago",
    title: "First Life on Earth",
    icon: "🧬",
    color: "#22C55E",
    category: "life",
    description: "The first self-replicating molecules emerge in Earth's oceans. Microbial life — likely similar to today's archaea and bacteria — begins the 4-billion-year story of life on Earth.",
    details: "The origin of life (abiogenesis) is still being studied. Leading theories involve hydrothermal vents on the ocean floor where chemical gradients and mineral catalysts could have assembled the first self-replicating RNA molecules.",
    facts: [
      "Oldest chemical traces of life: ~4.1 billion years ago (carbon isotopes)",
      "Oldest definitive microfossils: ~3.5 billion years ago",
      "Life may have originated near hydrothermal vents",
      "RNA World hypothesis: RNA was first self-replicating molecule",
      "Life existed for 2 billion years before becoming complex",
      "First photosynthetic bacteria oxygenated Earth's atmosphere"
    ]
  },
  {
    id: "great-oxidation",
    era: "~11.3 billion years after Big Bang",
    ageLabel: "2.4 billion years ago",
    title: "Great Oxidation Event",
    icon: "💨",
    color: "#0EA5E9",
    category: "life",
    description: "Photosynthetic cyanobacteria flood Earth's atmosphere with oxygen for the first time. This 'Great Oxidation Event' was catastrophic for anaerobic life but eventually enabled complex, oxygen-breathing organisms.",
    details: "For billions of years, Earth's atmosphere had almost no free oxygen. Cyanobacteria evolved oxygenic photosynthesis, releasing oxygen as a byproduct. Iron in the oceans rusted and sank as banded iron formations, then O2 accumulated in the atmosphere.",
    facts: [
      "Atmospheric oxygen rose from <0.001% to >1% over millions of years",
      "Caused mass extinction of anaerobic microbes",
      "Banded iron formations record the oxygenation event in rocks",
      "Enabled evolution of eukaryotic cells (cells with nuclei)",
      "Without this event, complex multicellular life might never have evolved",
      "Preserved in geological record as 'Great Rusting' of oceans"
    ]
  },
  {
    id: "complex-life",
    era: "~13.2 billion years after Big Bang",
    ageLabel: "600 million years ago",
    title: "Complex Multicellular Life — Cambrian Explosion",
    icon: "🦕",
    color: "#84CC16",
    category: "life",
    description: "The Cambrian Explosion (~540 million years ago) sees a sudden diversification of complex animal life. Most major animal body plans appear in the fossil record within ~25 million years.",
    details: "Before the Cambrian, life was mostly microbial and simple. Then, in geological terms, almost overnight, eyes, shells, legs, nervous systems, and predation evolved. This period shaped the template for all subsequent animal life.",
    facts: [
      "~540 million years ago: most major animal phyla appear simultaneously",
      "Evolution of eyes is thought to have triggered an 'arms race'",
      "Burgess Shale preserves extraordinary Cambrian soft-bodied animals",
      "Preceded by Ediacaran multicellular organisms (~600 million years ago)",
      "First hard shells and skeletons appear",
      "Charles Darwin called this 'the abominable mystery'"
    ]
  },
  {
    id: "dinosaurs",
    era: "~13.55 billion years after Big Bang",
    ageLabel: "230 million years ago",
    title: "Age of Dinosaurs",
    icon: "🦖",
    color: "#65A30D",
    category: "life",
    description: "Dinosaurs dominate Earth for 165 million years, becoming the most successful large terrestrial animals in history. Small, feathered dinosaurs evolve into the birds we see today.",
    details: "The Triassic-Jurassic extinction cleared the way for dinosaur dominance. The Cretaceous-Paleogene extinction (asteroid impact 66 million years ago) ended non-avian dinosaurs but allowed mammals to flourish.",
    facts: [
      "Dinosaurs existed for 165 million years (humans: 300,000 years)",
      "Killed by 10km-wide asteroid impact 66 million years ago",
      "Birds are living dinosaurs — direct descendants of theropods",
      "Smallest dinosaurs were chicken-sized; largest were 30m long",
      "Chicxulub crater in Mexico marks the impact site",
      "Mammals survived and diversified after the extinction"
    ]
  },
  {
    id: "first-humans",
    era: "~13.787 billion years after Big Bang (minus 300,000 years)",
    ageLabel: "300,000 years ago",
    title: "Homo Sapiens Appears",
    icon: "👤",
    color: "#F59E0B",
    category: "humans",
    description: "Modern humans (Homo sapiens) evolve in Africa. We're part of the hominid family that diverged from chimpanzees ~6 million years ago. Our species spread across the globe within 200,000 years.",
    details: "Anatomically modern humans appear ~300,000 years ago in Morocco. Behavioral modernity — art, language, abstract thought — emerges ~70,000 years ago. The Out of Africa migration ~60,000 years ago populates the world.",
    facts: [
      "Homo sapiens evolved in Africa ~300,000 years ago",
      "Brain size roughly 3× that of our common ancestor with chimps",
      "Out of Africa migration ~60,000 years ago",
      "Coexisted with Neanderthals until ~40,000 years ago",
      "Interbreeding with Neanderthals — 1–4% of non-African DNA is Neanderthal",
      "Cave art appears ~40,000 years ago — evidence of symbolic thinking"
    ]
  },
  {
    id: "today",
    era: "13.787 billion years",
    ageLabel: "Now — 2024 CE",
    title: "Today — The Age of Astronomy",
    icon: "🔭",
    color: "#3B82F6",
    category: "humans",
    description: "Humanity has developed technology to peer back to the first moments of the universe. Telescopes like JWST observe the first galaxies. Gravitational wave detectors hear black hole mergers. We stand on the threshold of discovering life beyond Earth.",
    details: "In the last 100 years, we discovered that the universe is expanding, that it had a beginning, that dark matter and dark energy dominate its composition, and that billions of potentially habitable worlds exist. The golden age of astronomy is now.",
    facts: [
      "James Webb Space Telescope sees galaxies from 300 million years after the Big Bang",
      "Over 5,600 confirmed exoplanets, thousands more candidates",
      "Gravitational wave astronomy now routine — LIGO/Virgo/KAGRA",
      "Event Horizon Telescope imaged two black holes",
      "Mars is actively explored by rovers and orbiters",
      "Humanity is preparing to return to the Moon and go to Mars",
      "AI is accelerating astronomical discovery"
    ]
  },
  {
    id: "sun-red-giant",
    era: "~18.8 billion years (5 billion from now)",
    ageLabel: "5 billion years from now",
    title: "Sun Becomes a Red Giant",
    icon: "🔴",
    color: "#EF4444",
    category: "future",
    description: "The Sun exhausts its hydrogen fuel and swells into a red giant, expanding to engulf Mercury and Venus, and possibly Earth. The Solar System as we know it ends.",
    details: "As the Sun's core contracts and hydrogen shell burning begins, the outer layers expand enormously. Earth's oceans boil away long before this — about 1–2 billion years from now as the Sun gradually brightens.",
    facts: [
      "Occurs in ~5 billion years",
      "Sun will expand to ~100× its current size",
      "Mercury and Venus will be engulfed",
      "Earth's fate: likely engulfed or at least scorched",
      "The habitable zone will shift outward to where Jupiter is now",
      "Europa and Ganymede might become temporarily habitable!"
    ]
  },
  {
    id: "sun-white-dwarf",
    era: "~19.8 billion years",
    ageLabel: "~6 billion years from now",
    title: "Sun Becomes a White Dwarf",
    icon: "⚪",
    color: "#E2E8F0",
    category: "future",
    description: "After the red giant phase, the Sun ejects its outer layers as a beautiful planetary nebula, leaving behind a hot, dense white dwarf — a stellar corpse the size of Earth but 200,000× denser.",
    details: "The white dwarf will slowly cool over hundreds of billions of years. Eventually it becomes a black dwarf — a cold, dark remnant. The universe is too young for any black dwarfs to exist yet.",
    facts: [
      "White dwarf: Earth-sized but 200,000× denser",
      "1 teaspoon of white dwarf material weighs ~5 tons",
      "Will glow white-hot then slowly cool over billions of years",
      "Planetary nebula expelled — beautiful glowing shell of gas",
      "No fusion — shines from stored thermal energy alone",
      "Will eventually become a cold 'black dwarf' — none exist yet"
    ]
  },
  {
    id: "andromeda-collision",
    era: "~18.3 billion years",
    ageLabel: "4.5 billion years from now",
    title: "Milky Way Collides with Andromeda",
    icon: "💫",
    color: "#8B5CF6",
    category: "future",
    description: "The Andromeda and Milky Way galaxies collide and merge, creating a giant elliptical galaxy (sometimes called 'Milkomeda'). Stars rarely collide directly due to vast distances, but the galactic structure is completely reorganized.",
    details: "The collision will unfold over hundreds of millions of years. During the merger, star formation will surge as gas clouds collide. Our Solar System will likely be flung to the outskirts of the new galaxy.",
    facts: [
      "Collision begins in ~4.5 billion years",
      "Stars won't directly collide — space between them is too vast",
      "New galaxy called 'Milkomeda' or 'Andromedaway'",
      "Our Solar System likely flung to outskirts of the new galaxy",
      "Star formation rates will surge during the merger",
      "The merged galaxy will be elliptical, not spiral"
    ]
  },
  {
    id: "heat-death",
    era: "10¹⁰⁰ years",
    ageLabel: "10¹⁰⁰ years from now",
    title: "Heat Death of the Universe",
    icon: "❄️",
    color: "#1E293B",
    category: "future",
    description: "If dark energy continues accelerating expansion, the universe reaches maximum entropy — 'heat death'. All stars burn out, black holes evaporate via Hawking radiation, and the universe reaches a state of cold, dark, uniform nothingness.",
    details: "This is the most likely ultimate fate of the universe based on current cosmology. The timescales involved are incomprehensibly vast — a 1 followed by 100 zeros years. All structure, all complexity, all energy gradients disappear.",
    facts: [
      "All stars burn out in ~10¹⁴ years",
      "All black holes evaporate via Hawking radiation in ~10⁸³–10¹⁰⁰ years",
      "Universe reaches maximum entropy — no free energy for work",
      "Temperature approaches absolute zero uniformly",
      "The longest-lasting objects: iron stars from proton decay",
      "If protons decay (~10³⁴ years): all matter dissolves into radiation"
    ]
  }
];

export const getTimelineByCategory = (category) =>
  COSMIC_TIMELINE.filter(e => e.category === category);

export const TIMELINE_CATEGORIES = [
  { id: "origin", label: "Origin", icon: "💥", color: "#F97316" },
  { id: "structure", label: "Structure", icon: "🌐", color: "#0EA5E9" },
  { id: "stars", label: "Stars", icon: "✨", color: "#FCD34D" },
  { id: "galaxies", label: "Galaxies", icon: "🌌", color: "#7C3AED" },
  { id: "milky-way", label: "Milky Way", icon: "🌀", color: "#C4B5FD" },
  { id: "solar-system", label: "Solar System", icon: "☀️", color: "#F59E0B" },
  { id: "earth", label: "Earth", icon: "🌍", color: "#3B82F6" },
  { id: "life", label: "Life", icon: "🧬", color: "#22C55E" },
  { id: "humans", label: "Humans", icon: "👤", color: "#F59E0B" },
  { id: "future", label: "Future", icon: "🔮", color: "#8B5CF6" },
];