// Additional Real Stars — Catalogued stars across all spectral classes
// Sources: SIMBAD, Gaia DR3, Yale Bright Star Catalog, published papers
// These are NEW stars not already in starSystems.js — no duplicates

export const ADDITIONAL_STARS = [
  // ═══════════════════════════════════════════════
  // O-TYPE STARS (hottest, rarest, most massive)
  // ═══════════════════════════════════════════════
  {
    id: 'mintaka',
    name: 'Mintaka (Delta Orionis)',
    type: 'O-type Star',
    subtype: 'O9.5II — Blue Giant (Multiple System)',
    scaleZone: 5,
    position: { x: 35, y: 5, z: -50 },
    radius: 1.8,
    color: '#DBEAFE', emissive: '#1D4ED8', glowColor: '#93C5FD',
    textureType: 'star_blue',
    distanceFromEarth: '1,200 light-years',
    size: '~16.5 solar radii',
    mass: '~24 solar masses',
    age: '~6 million years',
    spectralClass: 'O9.5II',
    luminosity: '~90,000 solar luminosities',
    temperature: '~29,500 K',
    constellation: 'Orion',
    galacticRegion: 'orion-spur',
    description: 'Mintaka is the westernmost star in Orion\'s Belt. It is a complex multiple star system with at least 5 components. As an O-type star, it is one of the rarest and most massive stars known, burning hot and living short.',
    descriptionUz: 'Mintaka — Orion belbog\'idagi eng g\'arbiy yulduz. U kamida 5 komponentdan iborat murakkab ko\'p yulduzli tizim.',
    facts: [
      'Westernmost star of Orion\'s Belt',
      'Complex multiple system with 5+ components',
      'O-type — one of the rarest stellar classes',
      'Surface temperature ~29,500 K',
      'Will end life as a supernova'
    ],
    wikiQuery: 'Mintaka', nasaQuery: 'Mintaka Delta Orionis',
    related: ['alnitak', 'alnilam', 'orion-nebula']
  },
  {
    id: 'alnitak',
    name: 'Alnitak (Zeta Orionis)',
    type: 'O-type Star',
    subtype: 'O9.7Ib — Blue Supergiant (Triple System)',
    scaleZone: 5,
    position: { x: 38, y: 4, z: -52 },
    radius: 2.0,
    color: '#DBEAFE', emissive: '#1D4ED8', glowColor: '#93C5FD',
    textureType: 'star_blue',
    distanceFromEarth: '1,260 light-years',
    size: '~20 solar radii',
    mass: '~33 solar masses',
    age: '~6.4 million years',
    spectralClass: 'O9.7Ib',
    luminosity: '~250,000 solar luminosities',
    temperature: '~29,000 K',
    constellation: 'Orion',
    galacticRegion: 'orion-spur',
    description: 'Alnitak is the easternmost star of Orion\'s Belt and a triple star system. It illuminates the famous Flame Nebula (NGC 2024). As an O-type supergiant, its intense UV radiation lights up surrounding gas clouds.',
    descriptionUz: 'Alnitak — Orion belbog\'idagi eng sharqiy yulduz va uch yulduzli tizim. U mashhur Alanga tumanligini yoritadi.',
    facts: [
      'Easternmost star of Orion\'s Belt',
      'Triple star system',
      'Illuminates the Flame Nebula (NGC 2024)',
      'UV radiation energizes surrounding gas',
      '~33 solar masses — extremely massive'
    ],
    wikiQuery: 'Alnitak', nasaQuery: 'Alnitak Zeta Orionis',
    related: ['mintaka', 'alnilam', 'orion-nebula']
  },
  {
    id: 'alnilam',
    name: 'Alnilam (Epsilon Orionis)',
    type: 'B-type Star',
    subtype: 'B0Ia — Blue Supergiant',
    scaleZone: 5,
    position: { x: 36, y: 4.5, z: -51 },
    radius: 2.2,
    color: '#BFDBFE', emissive: '#1E40AF', glowColor: '#93C5FD',
    textureType: 'star_blue',
    distanceFromEarth: '1,340 light-years',
    size: '~42 solar radii',
    mass: '~40 solar masses',
    age: '~5.7 million years',
    spectralClass: 'B0Ia',
    luminosity: '~375,000 solar luminosities',
    temperature: '~27,500 K',
    constellation: 'Orion',
    galacticRegion: 'orion-spur',
    description: 'Alnilam is the central star of Orion\'s Belt and the brightest of the three. This blue supergiant is one of the most luminous stars known. It is losing mass at a tremendous rate through a powerful stellar wind.',
    descriptionUz: 'Alnilam — Orion belbog\'ining markaziy yulduzi va uchtasining eng yorqini. Bu ko\'k gigant eng yorqin yulduzlardan biri.',
    facts: [
      'Central and brightest star of Orion\'s Belt',
      '~375,000× more luminous than the Sun',
      'Losing mass through powerful stellar wind',
      'One of the most luminous stars known',
      'Will become a supernova in a few million years'
    ],
    wikiQuery: 'Alnilam', nasaQuery: 'Alnilam Epsilon Orionis',
    related: ['mintaka', 'alnitak', 'orion-nebula']
  },

  // ═══════════════════════════════════════════════
  // B-TYPE STARS
  // ═══════════════════════════════════════════════
  {
    id: 'regulus',
    name: 'Regulus (Alpha Leonis)',
    type: 'B-type Star',
    subtype: 'B8IVn — Blue-White Subgiant (Quadruple System)',
    scaleZone: 5,
    position: { x: 50, y: 20, z: -30 },
    radius: 1.5,
    color: '#BFDBFE', emissive: '#1E40AF', glowColor: '#93C5FD',
    textureType: 'star_blue',
    distanceFromEarth: '79.3 light-years',
    size: '~4.35 solar radii',
    mass: '~3.8 solar masses',
    age: '~100 million years',
    spectralClass: 'B8IVn',
    luminosity: '~316 solar luminosities',
    temperature: '~12,460 K',
    constellation: 'Leo',
    galacticRegion: 'orion-spur',
    description: 'Regulus is the brightest star in Leo and the "Heart of the Lion". It is a multiple star system with at least 4 components. Regulus rotates extremely fast — once every 15.5 hours — causing it to bulge noticeably at its equator.',
    descriptionUz: 'Regulus — Leo yulduz turkumidagi eng yorqin yulduz va "Arslon yuragi". U juda tez aylanadi.',
    facts: [
      'Brightest star in Leo constellation',
      'Rotates at 96% of breakup velocity — extremely fast',
      'Quadruple star system',
      'Equatorial bulge due to extreme rotation',
      'Will become a white dwarf in ~1 billion years'
    ],
    wikiQuery: 'Regulus star', nasaQuery: 'Regulus Alpha Leonis',
    related: ['spica', 'denebola', 'sirius']
  },
  {
    id: 'spica',
    name: 'Spica (Alpha Virginis)',
    type: 'B-type Star',
    subtype: 'B1III-IV — Blue Giant (Binary)',
    scaleZone: 5,
    position: { x: -60, y: -15, z: 40 },
    radius: 1.7,
    color: '#BFDBFE', emissive: '#1E40AF', glowColor: '#93C5FD',
    textureType: 'star_blue',
    distanceFromEarth: '250 light-years',
    size: '~7.47 solar radii',
    mass: '~11.43 solar masses',
    age: '~12.5 million years',
    spectralClass: 'B1III-IV',
    luminosity: '~20,512 solar luminosities',
    temperature: '~22,400 K',
    constellation: 'Virgo',
    galacticRegion: 'orion-spur',
    description: 'Spica is the brightest star in Virgo and a close binary system. The two stars orbit each other every 4 days and are so close that they distort each other\'s shapes. It is one of the nearest massive stars to Earth.',
    descriptionUz: 'Spica — Virgo yulduz turkumidagi eng yorqin yulduz va yaqin ikki yulduzli tizim. Ikki yulduz 4 kunda bir-birini aylanadi.',
    facts: [
      'Brightest star in Virgo',
      'Close binary — 4-day orbital period',
      'Stars distort each other due to proximity',
      'One of the nearest massive stars to Earth',
      'Will become a supernova in ~10 million years'
    ],
    wikiQuery: 'Spica star', nasaQuery: 'Spica Alpha Virginis',
    related: ['regulus', 'arcturus']
  },

  // ═══════════════════════════════════════════════
  // A-TYPE STARS
  // ═══════════════════════════════════════════════
  {
    id: 'vega',
    name: 'Vega (Alpha Lyrae)',
    type: 'A-type Star',
    subtype: 'A0V — Blue-White Main Sequence',
    scaleZone: 4,
    position: { x: -45, y: 30, z: 25 },
    radius: 1.3,
    color: '#E0F2FE', emissive: '#0284C7', glowColor: '#BAE6FD',
    textureType: 'star_blue',
    distanceFromEarth: '25.04 light-years',
    size: '2.362 solar radii',
    mass: '2.135 solar masses',
    age: '~455 million years',
    spectralClass: 'A0V',
    luminosity: '40.12 solar luminosities',
    temperature: '9,602 K',
    constellation: 'Lyra',
    galacticRegion: 'orion-spur',
    description: 'Vega is the fifth brightest star in the night sky and was once the northern pole star (~12,000 BC). It was the first star to be photographed (1850) and the first to have its spectrum recorded. Vega has a debris disk and possible planetary system.',
    descriptionUz: 'Vega — tungi osmonning beshinchi eng yorqin yulduzi. U birinchi bo\'lib suratga olingan va spektri qayd etilgan yulduz.',
    facts: [
      '5th brightest star in the night sky',
      'First star ever photographed (1850)',
      'First star to have its spectrum recorded',
      'Has a debris disk — possible planetary system',
      'Was the North Star around 12,000 BC'
    ],
    wikiQuery: 'Vega star', nasaQuery: 'Vega Alpha Lyrae',
    related: ['altair', 'deneb', 'sirius']
  },
  {
    id: 'altair',
    name: 'Altair (Alpha Aquilae)',
    type: 'A-type Star',
    subtype: 'A7V — Main Sequence',
    scaleZone: 4,
    position: { x: 40, y: 10, z: 35 },
    radius: 1.1,
    color: '#E0F2FE', emissive: '#0284C7', glowColor: '#BAE6FD',
    textureType: 'star_blue',
    distanceFromEarth: '16.73 light-years',
    size: '1.79 solar radii',
    mass: '1.79 solar masses',
    age: '~100 million years',
    spectralClass: 'A7V',
    luminosity: '10.6 solar luminosities',
    temperature: '7,700 K',
    constellation: 'Aquila',
    galacticRegion: 'orion-spur',
    description: 'Altair is one of the closest bright stars to Earth and rotates extremely fast — once every 8.9 hours. This rapid rotation makes Altair noticeably oblate (flattened). It forms one corner of the Summer Triangle with Vega and Deneb.',
    descriptionUz: 'Altair — Yerga eng yaqin yorqin yulduzlardan biri. U juda tez aylanadi — 8.9 soatda bir marta.',
    facts: [
      'One of the closest bright stars — 16.73 light-years',
      'Rotates once every 8.9 hours — extremely fast',
      'Noticeably flattened due to rapid rotation',
      'Corner of the Summer Triangle',
      '12th brightest star in the night sky'
    ],
    wikiQuery: 'Altair star', nasaQuery: 'Altair Alpha Aquilae',
    related: ['vega', 'deneb', 'sirius']
  },
  {
    id: 'deneb',
    name: 'Deneb (Alpha Cygni)',
    type: 'A-type Star',
    subtype: 'A2Ia — White Supergiant',
    scaleZone: 5,
    position: { x: 160, y: 50, z: -75 },
    radius: 2.8,
    color: '#F1F5F9', emissive: '#475569', glowColor: '#E2E8F0',
    textureType: 'star_blue',
    distanceFromEarth: '2,615 light-years',
    size: '~203 solar radii',
    mass: '~19 solar masses',
    age: '~11 million years',
    spectralClass: 'A2Ia',
    luminosity: '~196,000 solar luminosities',
    temperature: '8,525 K',
    constellation: 'Cygnus',
    galacticRegion: 'orion-spur',
    description: 'Deneb is one of the most luminous stars known — a white supergiant shining ~196,000 times brighter than the Sun. Despite being ~2,600 light-years away, it is one of the brightest stars in our sky. It marks the tail of the Swan (Cygnus) and completes the Summer Triangle.',
    descriptionUz: 'Deneb — eng yorqin yulduzlardan biri bo\'lib, Quyoshdan 196,000 marta yorqinroq. U ~2,600 yorug\'lik yili uzoqlikda joylashgan.',
    facts: [
      'One of the most luminous stars known — ~196,000× Sun',
      'Marks the tail of Cygnus the Swan',
      'Completes the Summer Triangle with Vega and Altair',
      'Distance uncertain — estimates range 1,500–3,200 ly',
      'Will become a supernova in a few million years'
    ],
    wikiQuery: 'Deneb star', nasaQuery: 'Deneb Alpha Cygni',
    related: ['vega', 'altair', 'kepler-22']
  },

  // ═══════════════════════════════════════════════
  // F-TYPE STARS
  // ═══════════════════════════════════════════════
  {
    id: 'polaris',
    name: 'Polaris (Alpha Ursae Minoris)',
    type: 'F-type Star',
    subtype: 'F7Ib — Yellow Supergiant (Triple System)',
    scaleZone: 5,
    position: { x: 20, y: 60, z: 10 },
    radius: 2.0,
    color: '#FEF3C7', emissive: '#D97706', glowColor: '#FDE68A',
    textureType: 'star_yellow',
    distanceFromEarth: '323–433 light-years',
    size: '~37.5 solar radii',
    mass: '~5.4 solar masses',
    age: '~70 million years',
    spectralClass: 'F7Ib',
    luminosity: '~1,260 solar luminosities',
    temperature: '6,015 K',
    constellation: 'Ursa Minor',
    galacticRegion: 'orion-spur',
    description: 'Polaris is the current North Star — the star closest to the north celestial pole. It is a triple star system with a yellow supergiant primary. Polaris is a Cepheid variable, pulsating in brightness with a 4-day period.',
    descriptionUz: 'Polaris — hozirgi Shimoliy Yulduz. U sariq gigantdan iborat uch yulduzli tizim. Polaris — sefid o\'zgaruvchan yulduz.',
    facts: [
      'The current North Star — closest to the north celestial pole',
      'Triple star system with a yellow supergiant primary',
      'Cepheid variable — pulsates with a ~4-day period',
      'Used as a standard candle for distance measurements',
      'Will not always be the North Star due to precession'
    ],
    wikiQuery: 'Polaris star', nasaQuery: 'Polaris North Star',
    related: ['vega', 'kochab', 'capella']
  },
  {
    id: 'canopus',
    name: 'Canopus (Alpha Carinae)',
    type: 'F-type Star',
    subtype: 'A9II — Bright Giant',
    scaleZone: 5,
    position: { x: -70, y: -40, z: -20 },
    radius: 2.5,
    color: '#FEF9C3', emissive: '#CA8A04', glowColor: '#FEF08A',
    textureType: 'star_yellow',
    distanceFromEarth: '309 light-years',
    size: '~71 solar radii',
    mass: '~8 solar masses',
    age: '~25 million years',
    spectralClass: 'A9II',
    luminosity: '~10,700 solar luminosities',
    temperature: '7,400 K',
    constellation: 'Carina',
    galacticRegion: 'orion-spur',
    description: 'Canopus is the second brightest star in the night sky after Sirius. This bright giant was used for navigation by ancient mariners and spacecraft alike. The Voyager and Pioneer spacecraft are heading toward Canopus\' general direction.',
    descriptionUz: 'Canopus — Siriusdan keyin tungi osmonning ikkinchi eng yorqin yulduzi. Qadimgi dengizchilar va kosmik kemalar tomonidan navigatsiya uchun foydalanilgan.',
    facts: [
      '2nd brightest star in the night sky',
      'Used for spacecraft navigation (Voyager, Pioneer)',
      'Bright giant — ~10,700× more luminous than the Sun',
      'Named after the helmsman of Menelaus in Greek mythology',
      'Visible from the Southern Hemisphere and low northern latitudes'
    ],
    wikiQuery: 'Canopus star', nasaQuery: 'Canopus Alpha Carinae',
    related: ['sirius', 'regulus', 'spica']
  },

  // ═══════════════════════════════════════════════
  // G-TYPE STARS (Sun-like)
  // ═══════════════════════════════════════════════
  {
    id: 'capella',
    name: 'Capella (Alpha Aurigae)',
    type: 'G-type Star',
    subtype: 'G8III + G0III — Binary Giant Pair',
    scaleZone: 4,
    position: { x: 25, y: 40, z: -15 },
    radius: 1.6,
    color: '#FEF3C7', emissive: '#D97706', glowColor: '#FDE68A',
    textureType: 'star_yellow',
    distanceFromEarth: '42.9 light-years',
    size: '12.2 + 9.2 solar radii',
    mass: '2.5687 + 2.4827 solar masses',
    age: '~590 million years',
    spectralClass: 'G8III + G0III',
    luminosity: '78.7 + 79.2 solar luminosities',
    temperature: '4,970 + 5,725 K',
    constellation: 'Auriga',
    galacticRegion: 'orion-spur',
    description: 'Capella is the sixth brightest star in the sky and is actually a quadruple star system. The two primary components are yellow giants in a tight binary, orbited by a pair of red dwarfs. It is the brightest star in the northern celestial hemisphere (excluding the Sun).',
    descriptionUz: 'Capella — osmonning oltinchi eng yorqin yulduzi va aslida to\'rt yulduzli tizim. Ikki asosiy komponent sariq gigantlardir.',
    facts: [
      '6th brightest star in the night sky',
      'Quadruple star system — 2 giants + 2 red dwarfs',
      'Brightest star in the northern celestial hemisphere',
      'Two yellow giants orbit every 104 days',
      '42.9 light-years from Earth'
    ],
    wikiQuery: 'Capella star', nasaQuery: 'Capella Alpha Aurigae',
    related: ['vega', 'polaris', 'sirius']
  },

  // ═══════════════════════════════════════════════
  // K-TYPE STARS (Orange dwarfs and giants)
  // ═══════════════════════════════════════════════
  {
    id: 'arcturus',
    name: 'Arcturus (Alpha Boötis)',
    type: 'K-type Star',
    subtype: 'K1.5III — Orange Giant',
    scaleZone: 4,
    position: { x: -30, y: 25, z: 30 },
    radius: 1.8,
    color: '#FB923C', emissive: '#C2410C', glowColor: '#FDBA74',
    textureType: 'star_red',
    distanceFromEarth: '36.7 light-years',
    size: '25.4 solar radii',
    mass: '1.08 solar masses',
    age: '~7.1 billion years',
    spectralClass: 'K1.5III',
    luminosity: '170 solar luminosities',
    temperature: '4,286 K',
    constellation: 'Boötes',
    galacticRegion: 'orion-spur',
    description: 'Arcturus is the brightest star in the northern celestial hemisphere and the fourth brightest star in the night sky. This orange giant is in the later stages of its life, having exhausted hydrogen in its core. It is moving rapidly through our solar neighborhood.',
    descriptionUz: 'Arcturus — shimoliy osmon yarim sharsining eng yorqin yulduzi va tungi osmonning to\'rtinchi eng yorqin yulduzi.',
    facts: [
      '4th brightest star in the night sky',
      'Brightest star in the northern celestial hemisphere',
      'Orange giant in late stellar evolution',
      'Moving rapidly through our neighborhood',
      '36.7 light-years from Earth'
    ],
    wikiQuery: 'Arcturus star', nasaQuery: 'Arcturus Alpha Bootis',
    related: ['spica', 'regulus', 'capella']
  },
  {
    id: 'aldebaran',
    name: 'Aldebaran (Alpha Tauri)',
    type: 'K-type Star',
    subtype: 'K5III — Orange Giant (Binary)',
    scaleZone: 4,
    position: { x: 15, y: 20, z: -25 },
    radius: 1.9,
    color: '#FB923C', emissive: '#C2410C', glowColor: '#FDBA74',
    textureType: 'star_red',
    distanceFromEarth: '65.3 light-years',
    size: '45.1 solar radii',
    mass: '1.16 solar masses',
    age: '~6.6 billion years',
    spectralClass: 'K5III',
    luminosity: '439 solar luminosities',
    temperature: '3,910 K',
    constellation: 'Taurus',
    galacticRegion: 'orion-spur',
    description: 'Aldebaran is the "Eye of the Bull" in Taurus — an orange giant star. It has a confirmed exoplanet (Aldebaran b) and was visited by the Pioneer 10 spacecraft, which will pass near it in ~2 million years.',
    descriptionUz: 'Aldebaran — Taurus yulduz turkumidagi "Buqoning ko\'zi". U tasdiqlangan ekzoplanetaga ega va Pioneer 10 unga yaqin o\'tadi.',
    facts: [
      'The "Eye of the Bull" in Taurus',
      'Has a confirmed exoplanet — Aldebaran b',
      'Pioneer 10 will pass near it in ~2 million years',
      'Orange giant — 439× more luminous than the Sun',
      '65.3 light-years from Earth'
    ],
    wikiQuery: 'Aldebaran star', nasaQuery: 'Aldebaran Alpha Tauri',
    related: ['arcturus', 'pleiades', 'aldebaran-b']
  },

  // ═══════════════════════════════════════════════
  // M-TYPE STARS (Red stars — dwarfs, giants, supergiants)
  // ═══════════════════════════════════════════════
  {
    id: 'antares',
    name: 'Antares (Alpha Scorpii)',
    type: 'M-type Star',
    subtype: 'M1.5Iab-Ib — Red Supergiant (Binary)',
    scaleZone: 5,
    position: { x: -50, y: -25, z: 45 },
    radius: 2.5,
    color: '#EF4444', emissive: '#7F1D1D', glowColor: '#FCA5A5',
    textureType: 'star_red',
    distanceFromEarth: '550 light-years',
    size: '~680 solar radii',
    mass: '~12 solar masses',
    age: '~11 million years',
    spectralClass: 'M1.5Iab-Ib',
    luminosity: '~75,900 solar luminosities',
    temperature: '3,660 K',
    constellation: 'Scorpius',
    galacticRegion: 'orion-spur',
    description: 'Antares is the "Heart of the Scorpion" — a red supergiant so large that if placed at the Sun\'s position, it would extend past the orbit of Mars. Like Betelgeuse, it will explode as a supernova within the next million years.',
    descriptionUz: 'Antares — "Chayon yuragi" bo\'lib, Quyosh o\'rniga qo\'yilsa Mars orbitasigacha cho\'ziladigan qizil supergigant.',
    facts: [
      'The "Heart of the Scorpion" in Scorpius',
      '~680 solar radii — would extend past Mars\' orbit',
      'Will explode as a supernova within ~1 million years',
      'Binary system with a hot blue companion',
      'Name means "Rival of Mars" (anti-Ares)'
    ],
    wikiQuery: 'Antares star', nasaQuery: 'Antares Alpha Scorpii',
    related: ['betelgeuse', 'rigel', 'spica']
  },
  {
    id: 'procyon',
    name: 'Procyon (Alpha Canis Minoris)',
    type: 'F-type Star',
    subtype: 'F5IV-V — Yellow-White Subgiant (Binary)',
    scaleZone: 4,
    position: { x: -55, y: 20, z: 15 },
    radius: 1.2,
    color: '#FEF9C3', emissive: '#CA8A04', glowColor: '#FEF08A',
    textureType: 'star_yellow',
    distanceFromEarth: '11.46 light-years',
    size: '2.048 solar radii',
    mass: '1.499 solar masses',
    age: '~1.87 billion years',
    spectralClass: 'F5IV-V',
    luminosity: '6.93 solar luminosities',
    temperature: '6,530 K',
    constellation: 'Canis Minor',
    galacticRegion: 'orion-spur',
    description: 'Procyon is the eighth brightest star in the night sky and one of the nearest stars to Earth. It is a binary system with a white dwarf companion. Procyon is beginning to evolve off the main sequence into a subgiant.',
    descriptionUz: 'Procyon — tungi osmonning sakkizinchi eng yorqin yulduzi va Yerga eng yaqin yulduzlardan biri. U oq karlik hamrohga ega.',
    facts: [
      '8th brightest star in the night sky',
      'Binary system with a white dwarf companion',
      'One of the nearest bright stars — 11.46 light-years',
      'Beginning to evolve into a subgiant',
      'Forms the Winter Triangle with Sirius and Betelgeuse'
    ],
    wikiQuery: 'Procyon star', nasaQuery: 'Procyon Alpha Canis Minoris',
    related: ['sirius', 'betelgeuse', 'vega']
  },

  // ═══════════════════════════════════════════════
  // VARIABLE STARS
  // ═══════════════════════════════════════════════
  {
    id: 'mira',
    name: 'Mira (Omicron Ceti)',
    type: 'M-type Star',
    subtype: 'M7IIIe — Red Giant (Pulsating Variable)',
    scaleZone: 5,
    position: { x: 65, y: -20, z: -35 },
    radius: 1.5,
    color: '#EF4444', emissive: '#7F1D1D', glowColor: '#FCA5A5',
    textureType: 'star_red',
    distanceFromEarth: '~300 light-years',
    size: '~350–400 solar radii',
    mass: '~1.18 solar masses',
    age: '~7 billion years',
    spectralClass: 'M7IIIe',
    luminosity: 'Variable (avg ~9,000 solar luminosities)',
    temperature: '~3,000 K',
    constellation: 'Cetus',
    galacticRegion: 'orion-spur',
    description: 'Mira is the prototype of Mira variable stars — pulsating red giants that change brightness by a factor of 1,000 over 332 days. At maximum it is visible to the naked eye; at minimum it requires a telescope. It also has a companion star and a 13-light-year-long tail of material.',
    descriptionUz: 'Mira — Mira o\'zgaruvchan yulduzlari prototipi bo\'lib, 332 kunda yorqinligini 1000 barobar o\'zgartiradigan pulsatsiyalanuvchi qizil gigant.',
    facts: [
      'Prototype of Mira variable stars',
      'Brightness varies by factor of 1,000 over 332 days',
      'Has a 13-light-year-long tail of ejected material',
      'Binary system with a white dwarf companion',
      'One of the most famous variable stars'
    ],
    wikiQuery: 'Mira star', nasaQuery: 'Mira Omicron Ceti variable',
    related: ['tau-ceti', 'aldebaran', 'arcturus']
  },
  {
    id: 'delta-cepheids',
    name: 'Delta Cephei',
    type: 'F-type Star',
    subtype: 'F5Ib — Yellow Supergiant (Cepheid Variable)',
    scaleZone: 5,
    position: { x: 140, y: 35, z: -60 },
    radius: 1.8,
    color: '#FEF3C7', emissive: '#D97706', glowColor: '#FDE68A',
    textureType: 'star_yellow',
    distanceFromEarth: '~890 light-years',
    size: '~44.5 solar radii',
    mass: '~4.5 solar masses',
    age: '~100 million years',
    spectralClass: 'F5Ib',
    luminosity: 'Variable (~2,000 solar luminosities)',
    temperature: '~5,500 K (variable)',
    constellation: 'Cepheus',
    galacticRegion: 'orion-spur',
    description: 'Delta Cephei is the prototype of Cepheid variable stars — the "standard candles" that Edwin Hubble used to prove that galaxies exist beyond the Milky Way. It pulsates with a period of 5.37 days, and its period-luminosity relation is fundamental to measuring cosmic distances.',
    descriptionUz: 'Delta Cephei — sefid o\'zgaruvchan yulduzlari prototipi. Uning davr-yorqinlik munosabati kosmik masofalarni o\'lchash uchun asosdir.',
    facts: [
      'Prototype of Cepheid variable stars',
      'Pulsates with a 5.37-day period',
      'Period-luminosity relation enables cosmic distance measurements',
      'Edwin Hubble used Cepheids to prove galaxies exist',
      'Binary system with a blue companion'
    ],
    wikiQuery: 'Delta Cephei', nasaQuery: 'Delta Cephei variable star',
    related: ['polaris', 'deneb', 'vega']
  },

  // ═══════════════════════════════════════════════
  // WHITE DWARFS
  // ═══════════════════════════════════════════════
  {
    id: 'sirius-b',
    name: 'Sirius B (The Pup)',
    type: 'White Dwarf Star',
    subtype: 'DA2 — White Dwarf',
    scaleZone: 4,
    position: { x: -90.5, y: 15.5, z: -25.5 },
    radius: 0.3,
    color: '#F8FAFC', emissive: '#475569', glowColor: '#E2E8F0',
    textureType: 'star_blue',
    distanceFromEarth: '8.6 light-years',
    size: '0.0084 solar radii (Earth-sized)',
    mass: '1.018 solar masses',
    age: '~120 million years (as white dwarf)',
    spectralClass: 'DA2',
    luminosity: '0.056 solar luminosities',
    temperature: '25,200 K',
    constellation: 'Canis Major',
    galacticRegion: 'orion-spur',
    description: 'Sirius B is the white dwarf companion of Sirius A. Despite having nearly the mass of the Sun, it is packed into a volume smaller than Earth. It was the first white dwarf discovered (1844) and its existence confirmed in 1862. Its density is ~2 million times that of water.',
    descriptionUz: 'Sirius B — Sirius A ning oq karlik hamrohi. Quyosh massasiga ega bo\'lsa-da, Yerdan kichik hajmga siqilgan.',
    facts: [
      'First white dwarf ever discovered (1844)',
      'Nearly solar mass packed into Earth-sized volume',
      'Density ~2 million times that of water',
      'Orbits Sirius A every 50 years',
      'Surface temperature: 25,200 K'
    ],
    wikiQuery: 'Sirius B white dwarf', nasaQuery: 'Sirius B white dwarf',
    related: ['sirius', 'procyon', 'vega']
  },

  // ═══════════════════════════════════════════════
  // MORE RED DWARFS
  // ═══════════════════════════════════════════════
  {
    id: 'lacaille-9352',
    name: 'Lacaille 9352',
    type: 'Red Dwarf Star',
    subtype: 'M0.5V — Red Dwarf',
    scaleZone: 4,
    position: { x: 48, y: -25, z: 18 },
    radius: 0.5,
    color: '#EF4444', emissive: '#7F1D1D', glowColor: '#FCA5A5',
    textureType: 'star_red',
    distanceFromEarth: '10.68 light-years',
    size: '0.631 solar radii',
    mass: '0.486 solar masses',
    age: '~7.6 billion years',
    spectralClass: 'M0.5V',
    luminosity: '0.0546 solar luminosities',
    temperature: '3,601 K',
    constellation: 'Piscis Austrinus',
    galacticRegion: 'orion-spur',
    description: 'Lacaille 9352 is one of the nearest red dwarf stars to Earth. It is too faint to see with the naked eye despite being only 10.7 light-years away. It has a high proper motion, crossing the sky relatively quickly.',
    descriptionUz: 'Lacaille 9352 — Yerga eng yaqin qizil karliklardan biri. 10.7 yorug\'lik yili uzoqlikda bo\'lsa-da, quruq ko\'z bilan ko\'rinmaydi.',
    facts: [
      'One of the nearest red dwarfs — 10.68 light-years',
      'Too faint for naked-eye visibility',
      'High proper motion across the sky',
      '7.6 billion years old',
      'In Piscis Austrinus constellation'
    ],
    wikiQuery: 'Lacaille 9352', nasaQuery: 'Lacaille 9352 red dwarf',
    related: ['barnard-star', 'lalande-21185', 'ross-128']
  },
  {
    id: 'groombridge-34',
    name: 'Groombridge 34',
    type: 'Red Dwarf Star',
    subtype: 'M1.5V + M3.5V — Binary Red Dwarf',
    scaleZone: 4,
    position: { x: 35, y: 45, z: -20 },
    radius: 0.45,
    color: '#EF4444', emissive: '#7F1D1D', glowColor: '#FCA5A5',
    textureType: 'star_red',
    distanceFromEarth: '11.62 light-years',
    size: '0.39 + 0.24 solar radii',
    mass: '0.39 + 0.17 solar masses',
    age: '~3.6 billion years',
    spectralClass: 'M1.5V + M3.5V',
    luminosity: '0.0235 + 0.0036 solar luminosities',
    temperature: '3,600 + 3,300 K',
    constellation: 'Andromeda',
    galacticRegion: 'orion-spur',
    description: 'Groombridge 34 is a nearby binary red dwarf system. Both components are flare stars. In 2014, a planet was announced around Groombridge 34 A (GJ 15 Ab), making it one of the nearest exoplanet systems to Earth.',
    descriptionUz: 'Groombridge 34 — yaqin ikki yulduzli qizil karlik tizimi. 2014-yilda uning atrofida ekzoplanet topilgan.',
    facts: [
      'Binary red dwarf system — 11.62 light-years',
      'Hosts a confirmed exoplanet (GJ 15 Ab)',
      'Both components are flare stars',
      'One of the nearest exoplanet systems',
      'In Andromeda constellation'
    ],
    planets: ['groombridge-34-ab'],
    wikiQuery: 'Groombridge 34', nasaQuery: 'Groombridge 34 exoplanet',
    related: ['lacaille-9352', 'barnard-star', 'tau-ceti']
  },

  // ═══════════════════════════════════════════════
  // NOTABLE STARS WITH EXOPLANETS
  // ═══════════════════════════════════════════════
  {
    id: '55-cancri-a',
    name: '55 Cancri A (Copernicus)',
    type: 'G-type Star',
    subtype: 'G8V — Yellow Dwarf',
    scaleZone: 4,
    position: { x: -145, y: 50, z: -65 },
    radius: 0.6,
    color: '#FEF3C7', emissive: '#D97706', glowColor: '#FDE68A',
    textureType: 'star_yellow',
    distanceFromEarth: '41 light-years',
    size: '0.943 solar radii',
    mass: '0.905 solar masses',
    age: '~10.2 billion years',
    spectralClass: 'G8V',
    luminosity: '0.604 solar luminosities',
    temperature: '5,237 K',
    constellation: 'Cancer',
    galacticRegion: 'orion-spur',
    description: '55 Cancri A (also named Copernicus) is a Sun-like star hosting 5 known exoplanets — one of the first multi-planet systems discovered around a Sun-like star. Its innermost planet, 55 Cancri e, is a lava world studied extensively by JWST.',
    descriptionUz: '55 Cancri A (Kopernik) — 5 ta ekzoplanetaga ega Quyoshga o\'xshash yulduz. Bu Quyoshga o\'xshash yulduz atrofida topilgan birinchi ko\'p sayyora tizimlaridan biri.',
    facts: [
      'Hosts 5 known exoplanets',
      'One of the first multi-planet systems around a Sun-like star',
      'Hosts the lava world 55 Cancri e',
      '41 light-years in Cancer constellation',
      'Binary system with a red dwarf companion (55 Cnc B)'
    ],
    planets: ['55-cancri-e'],
    wikiQuery: '55 Cancri', nasaQuery: '55 Cancri exoplanet system',
    related: ['55-cancri-e', 'tau-ceti', 'kepler-22']
  },
  {
    id: 'hd-209458',
    name: 'HD 209458',
    type: 'G-type Star',
    subtype: 'G0V — Yellow Dwarf',
    scaleZone: 4,
    position: { x: 155, y: -60, z: 80 },
    radius: 0.55,
    color: '#FEF3C7', emissive: '#D97706', glowColor: '#FDE68A',
    textureType: 'star_yellow',
    distanceFromEarth: '159 light-years',
    size: '1.155 solar radii',
    mass: '1.119 solar masses',
    age: '~4.1 billion years',
    spectralClass: 'G0V',
    luminosity: '1.601 solar luminosities',
    temperature: '6,065 K',
    constellation: 'Pegasus',
    galacticRegion: 'orion-spur',
    description: 'HD 209458 is a Sun-like star hosting the famous hot Jupiter HD 209458 b (Osiris) — the first exoplanet detected by transit and the first to have its atmosphere characterized. It is a key star in exoplanet atmospheric science.',
    descriptionUz: 'HD 209458 — mashhur HD 209458 b (Osiris) issiq Yupiterga ega Quyoshga o\'xshash yulduz. Ekzoplanet atmosfera fanida muhim yulduz.',
    facts: [
      'Hosts the first transiting exoplanet (HD 209458 b / Osiris)',
      'First exoplanet with atmospheric spectroscopy',
      'Sun-like star — 159 light-years away',
      'Key target for atmospheric characterization',
      'In Pegasus constellation'
    ],
    planets: ['hot-jupiter-hd209458b'],
    wikiQuery: 'HD 209458', nasaQuery: 'HD 209458 star exoplanet',
    related: ['hot-jupiter-hd209458b', '55-cancri-a', 'kepler-22']
  },
  {
    id: 'aldebaran-star',
    name: 'Aldebaran (Host Star)',
    type: 'K-type Star',
    subtype: 'K5III — Orange Giant (Planet Host)',
    scaleZone: 4,
    position: { x: 15, y: 20, z: -25 },
    radius: 1.9,
    color: '#FB923C', emissive: '#C2410C', glowColor: '#FDBA74',
    textureType: 'star_red',
    distanceFromEarth: '65.3 light-years',
    size: '45.1 solar radii',
    mass: '1.16 solar masses',
    age: '~6.6 billion years',
    spectralClass: 'K5III',
    luminosity: '439 solar luminosities',
    temperature: '3,910 K',
    constellation: 'Taurus',
    galacticRegion: 'orion-spur',
    description: 'Aldebaran hosts a confirmed exoplanet — Aldebaran b, a gas giant discovered via radial velocity in 1993 (confirmed 2015). The planet orbits at ~1.46 AU with a 629-day period.',
    descriptionUz: 'Aldebaran tasdiqlangan ekzoplanet — Aldebaran b ga ega. U 1993-yilda radial tezlik usuli bilan topilgan.',
    facts: [
      'Hosts confirmed exoplanet Aldebaran b',
      'Planet discovered via radial velocity (1993/2015)',
      'Gas giant at 1.46 AU, 629-day orbit',
      'Orange giant star in Taurus',
      '65.3 light-years from Earth'
    ],
    planets: ['aldebaran-b'],
    wikiQuery: 'Aldebaran b exoplanet', nasaQuery: 'Aldebaran exoplanet',
    related: ['aldebaran', 'arcturus', 'pleiades']
  },

  // ═══════════════════════════════════════════════
  // MORE NOTABLE STARS
  // ═══════════════════════════════════════════════
  {
    id: 'achernar',
    name: 'Achernar (Alpha Eridani)',
    type: 'B-type Star',
    subtype: 'B6Vep — Blue-White Main Sequence',
    scaleZone: 5,
    position: { x: -80, y: -50, z: 10 },
    radius: 1.8,
    color: '#BFDBFE', emissive: '#1E40AF', glowColor: '#93C5FD',
    textureType: 'star_blue',
    distanceFromEarth: '139 light-years',
    size: '~7.3–11.4 solar radii',
    mass: '~6–8 solar masses',
    age: '~37 million years',
    spectralClass: 'B6Vep',
    luminosity: '~3,150–4,778 solar luminosities',
    temperature: '~15,000 K',
    constellation: 'Eridanus',
    galacticRegion: 'orion-spur',
    description: 'Achernar is the brightest star in Eridanus and the flattest star known. Due to extreme rotation (~250 km/s at equator), it is an oblate spheroid — its equatorial radius is 56% larger than its polar radius. It is the end of the river constellation.',
    descriptionUz: 'Achernar — Eridanus yulduz turkumidagi eng yorqin yulduz va ma\'lum bo\'lgan eng yassi yulduz. Ekstremal aylanish tufayli u cho\'zinchoq sferoid shaklga ega.',
    facts: [
      'Flattest star known — 56% equatorial bulge',
      'Brightest star in Eridanus constellation',
      'Rotates at ~250 km/s at equator',
      'The end of the "river" in Eridanus',
      '139 light-years from Earth'
    ],
    wikiQuery: 'Achernar star', nasaQuery: 'Achernar Alpha Eridani',
    related: ['spica', 'regulus', 'deneb']
  }
];

export const searchAdditionalStars = (query) => {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return ADDITIONAL_STARS.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.type.toLowerCase().includes(q) ||
    s.subtype?.toLowerCase().includes(q) ||
    s.constellation?.toLowerCase().includes(q) ||
    s.spectralClass?.toLowerCase().includes(q)
  ).slice(0, 10);
};