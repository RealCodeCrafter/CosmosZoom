// Constellations and Stars — Major constellations visible from Earth
// Star positions: RA in decimal hours, Dec in decimal degrees
// Sources: Yale Bright Star Catalog, SIMBAD

// Spectral type → color mapping
export const SPECTRAL_COLORS = {
  O: '#9bb0ff', B: '#aabfff', A: '#cad7ff', F: '#f8f7ff',
  G: '#fff4e8', K: '#ffd2a1', M: '#ffad51',
};

// ─── Stars ───────────────────────────────────────────────────────────────────
export const STARS = [
  // Orion
  { id: 'betelgeuse', name: 'Betelgeuse', ra: 5.919, dec: 7.407, mag: 0.5, spec: 'M', con: 'orion' },
  { id: 'rigel', name: 'Rigel', ra: 5.242, dec: -8.202, mag: 0.1, spec: 'B', con: 'orion' },
  { id: 'bellatrix', name: 'Bellatrix', ra: 5.418, dec: 6.350, mag: 1.6, spec: 'B', con: 'orion' },
  { id: 'saiph', name: 'Saiph', ra: 5.795, dec: -9.670, mag: 2.1, spec: 'B', con: 'orion' },
  { id: 'mintaka', name: 'Mintaka', ra: 5.533, dec: -0.300, mag: 2.2, spec: 'O', con: 'orion' },
  { id: 'alnilam', name: 'Alnilam', ra: 5.600, dec: -1.200, mag: 1.7, spec: 'B', con: 'orion' },
  { id: 'alnitak', name: 'Alnitak', ra: 5.679, dec: -1.943, mag: 1.7, spec: 'O', con: 'orion' },

  // Ursa Major (Big Dipper)
  { id: 'dubhe', name: 'Dubhe', ra: 11.062, dec: 61.751, mag: 1.8, spec: 'K', con: 'ursa_major' },
  { id: 'merak', name: 'Merak', ra: 11.030, dec: 56.382, mag: 2.4, spec: 'A', con: 'ursa_major' },
  { id: 'phecda', name: 'Phecda', ra: 11.897, dec: 53.695, mag: 2.4, spec: 'A', con: 'ursa_major' },
  { id: 'megrez', name: 'Megrez', ra: 12.257, dec: 57.033, mag: 3.3, spec: 'A', con: 'ursa_major' },
  { id: 'alioth', name: 'Alioth', ra: 12.900, dec: 55.960, mag: 1.8, spec: 'A', con: 'ursa_major' },
  { id: 'mizar', name: 'Mizar', ra: 13.400, dec: 54.925, mag: 2.3, spec: 'A', con: 'ursa_major' },
  { id: 'alkaid', name: 'Alkaid', ra: 13.792, dec: 49.313, mag: 1.9, spec: 'B', con: 'ursa_major' },

  // Ursa Minor
  { id: 'polaris', name: 'Polaris', ra: 2.530, dec: 89.264, mag: 2.0, spec: 'F', con: 'ursa_minor' },
  { id: 'kochab', name: 'Kochab', ra: 14.845, dec: 74.155, mag: 2.1, spec: 'K', con: 'ursa_minor' },
  { id: 'pherkad', name: 'Pherkad', ra: 15.345, dec: 71.834, mag: 3.0, spec: 'A', con: 'ursa_minor' },

  // Cassiopeia
  { id: 'schedar', name: 'Schedar', ra: 0.675, dec: 56.537, mag: 2.2, spec: 'K', con: 'cassiopeia' },
  { id: 'caph', name: 'Caph', ra: 0.153, dec: 59.150, mag: 2.3, spec: 'F', con: 'cassiopeia' },
  { id: 'gammacas', name: 'Gamma Cas', ra: 0.945, dec: 60.717, mag: 2.5, spec: 'B', con: 'cassiopeia' },
  { id: 'ruchbah', name: 'Ruchbah', ra: 1.430, dec: 60.235, mag: 2.7, spec: 'A', con: 'cassiopeia' },
  { id: 'segin', name: 'Segin', ra: 1.900, dec: 63.670, mag: 3.4, spec: 'B', con: 'cassiopeia' },

  // Cygnus
  { id: 'deneb', name: 'Deneb', ra: 20.683, dec: 45.270, mag: 1.3, spec: 'A', con: 'cygnus' },
  { id: 'sadr', name: 'Sadr', ra: 20.367, dec: 40.250, mag: 2.2, spec: 'F', con: 'cygnus' },
  { id: 'albireo', name: 'Albireo', ra: 19.512, dec: 27.950, mag: 3.1, spec: 'K', con: 'cygnus' },
  { id: 'gienah', name: 'Gienah', ra: 20.767, dec: 33.970, mag: 2.5, spec: 'K', con: 'cygnus' },
  { id: 'deltacyg', name: 'Delta Cyg', ra: 19.750, dec: 45.130, mag: 2.9, spec: 'B', con: 'cygnus' },

  // Lyra
  { id: 'vega', name: 'Vega', ra: 18.617, dec: 38.784, mag: 0.0, spec: 'A', con: 'lyra' },
  { id: 'sheliak', name: 'Sheliak', ra: 18.833, dec: 33.367, mag: 3.5, spec: 'B', con: 'lyra' },
  { id: 'sulafat', name: 'Sulafat', ra: 18.983, dec: 32.683, mag: 3.3, spec: 'B', con: 'lyra' },

  // Scorpius
  { id: 'antares', name: 'Antares', ra: 16.483, dec: -26.432, mag: 1.1, spec: 'M', con: 'scorpius' },
  { id: 'shaula', name: 'Shaula', ra: 17.567, dec: -37.103, mag: 1.6, spec: 'B', con: 'scorpius' },
  { id: 'sargas', name: 'Sargas', ra: 17.617, dec: -43.000, mag: 1.9, spec: 'F', con: 'scorpius' },
  { id: 'dschubba', name: 'Dschubba', ra: 16.000, dec: -22.617, mag: 2.3, spec: 'B', con: 'scorpius' },
  { id: 'acrab', name: 'Acrab', ra: 16.083, dec: -19.800, mag: 2.6, spec: 'B', con: 'scorpius' },

  // Sagittarius
  { id: 'kausa', name: 'Kaus Australis', ra: 18.400, dec: -34.383, mag: 1.9, spec: 'K', con: 'sagittarius' },
  { id: 'nunki', name: 'Nunki', ra: 18.917, dec: -26.300, mag: 2.0, spec: 'B', con: 'sagittarius' },
  { id: 'ascella', name: 'Ascella', ra: 19.083, dec: -29.883, mag: 2.6, spec: 'A', con: 'sagittarius' },
  { id: 'kausm', name: 'Kaus Media', ra: 18.333, dec: -25.417, mag: 2.7, spec: 'K', con: 'sagittarius' },
  { id: 'kausb', name: 'Kaus Borealis', ra: 18.783, dec: -25.417, mag: 2.8, spec: 'K', con: 'sagittarius' },

  // Leo
  { id: 'regulus', name: 'Regulus', ra: 10.133, dec: 11.967, mag: 1.4, spec: 'B', con: 'leo' },
  { id: 'denebola', name: 'Denebola', ra: 11.817, dec: 14.567, mag: 2.1, spec: 'A', con: 'leo' },
  { id: 'algieba', name: 'Algieba', ra: 10.333, dec: 19.842, mag: 2.3, spec: 'K', con: 'leo' },
  { id: 'zosma', name: 'Zosma', ra: 11.233, dec: 20.517, mag: 2.6, spec: 'A', con: 'leo' },

  // Taurus
  { id: 'aldebaran', name: 'Aldebaran', ra: 4.600, dec: 16.517, mag: 0.9, spec: 'K', con: 'taurus' },
  { id: 'elnath', name: 'Elnath', ra: 5.433, dec: 28.600, mag: 1.7, spec: 'B', con: 'taurus' },

  // Gemini
  { id: 'castor', name: 'Castor', ra: 7.567, dec: 31.883, mag: 1.6, spec: 'A', con: 'gemini' },
  { id: 'pollux', name: 'Pollux', ra: 7.750, dec: 28.033, mag: 1.1, spec: 'K', con: 'gemini' },
  { id: 'alhena', name: 'Alhena', ra: 6.633, dec: 16.383, mag: 1.9, spec: 'A', con: 'gemini' },
  { id: 'wasat', name: 'Wasat', ra: 7.333, dec: 21.967, mag: 3.0, spec: 'F', con: 'gemini' },

  // Andromeda
  { id: 'alpheratz', name: 'Alpheratz', ra: 0.133, dec: 29.083, mag: 2.1, spec: 'B', con: 'andromeda' },
  { id: 'mirach', name: 'Mirach', ra: 1.150, dec: 35.617, mag: 2.1, spec: 'M', con: 'andromeda' },
  { id: 'almach', name: 'Almach', ra: 2.050, dec: 42.330, mag: 2.3, spec: 'K', con: 'andromeda' },

  // Additional bright stars
  { id: 'sirius', name: 'Sirius', ra: 6.750, dec: -16.716, mag: -1.5, spec: 'A', con: 'canis_major' },
  { id: 'arcturus', name: 'Arcturus', ra: 14.267, dec: 19.182, mag: 0.0, spec: 'K', con: 'bootes' },
  { id: 'capella', name: 'Capella', ra: 5.283, dec: 45.983, mag: 0.1, spec: 'G', con: 'auriga' },
  { id: 'procyon', name: 'Procyon', ra: 7.650, dec: 5.233, mag: 0.3, spec: 'F', con: 'canis_minor' },
  { id: 'altair', name: 'Altair', ra: 19.850, dec: 8.867, mag: 0.8, spec: 'A', con: 'aquila' },
  { id: 'spica', name: 'Spica', ra: 13.417, dec: -11.167, mag: 1.0, spec: 'B', con: 'virgo' },
  { id: 'fomalhaut', name: 'Fomalhaut', ra: 22.950, dec: -29.622, mag: 1.2, spec: 'A', con: 'piscis_austrinus' },
];

// ─── Constellations ──────────────────────────────────────────────────────────
export const CONSTELLATIONS = [
  {
    id: 'orion', name: 'Orion', nameUz: 'Orion',
    lines: [
      ['betelgeuse', 'bellatrix'], ['betelgeuse', 'alnitak'],
      ['bellatrix', 'mintaka'], ['rigel', 'mintaka'],
      ['rigel', 'saiph'], ['saiph', 'alnitak'],
      ['mintaka', 'alnilam'], ['alnilam', 'alnitak'],
    ],
  },
  {
    id: 'ursa_major', name: 'Ursa Major', nameUz: 'Katta Ayiq',
    lines: [
      ['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'],
      ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid'],
      ['dubhe', 'megrez'],
    ],
  },
  {
    id: 'ursa_minor', name: 'Ursa Minor', nameUz: 'Kichik Ayiq',
    lines: [['polaris', 'kochab'], ['kochab', 'pherkad']],
  },
  {
    id: 'cassiopeia', name: 'Cassiopeia', nameUz: 'Kassiopeya',
    lines: [['schedar', 'caph'], ['caph', 'gammacas'], ['gammacas', 'ruchbah'], ['ruchbah', 'segin']],
  },
  {
    id: 'cygnus', name: 'Cygnus', nameUz: 'Oqqush',
    lines: [['deneb', 'sadr'], ['sadr', 'albireo'], ['sadr', 'gienah'], ['sadr', 'deltacyg']],
  },
  {
    id: 'lyra', name: 'Lyra', nameUz: 'Lira',
    lines: [['vega', 'sheliak'], ['sheliak', 'sulafat'], ['sulafat', 'vega']],
  },
  {
    id: 'scorpius', name: 'Scorpius', nameUz: 'Chayon',
    lines: [['antares', 'dschubba'], ['dschubba', 'acrab'], ['antares', 'shaula'], ['shaula', 'sargas']],
  },
  {
    id: 'sagittarius', name: 'Sagittarius', nameUz: "O'qotar",
    lines: [['kausa', 'kausm'], ['kausm', 'kausb'], ['kausb', 'nunki'], ['nunki', 'ascella']],
  },
  {
    id: 'leo', name: 'Leo', nameUz: 'Arslon',
    lines: [['regulus', 'algieba'], ['algieba', 'zosma'], ['zosma', 'denebola'], ['denebola', 'regulus']],
  },
  {
    id: 'taurus', name: 'Taurus', nameUz: 'Buzoq',
    lines: [['aldebaran', 'elnath']],
  },
  {
    id: 'gemini', name: 'Gemini', nameUz: 'Egizaklar',
    lines: [['castor', 'pollux'], ['castor', 'wasat'], ['wasat', 'alhena']],
  },
  {
    id: 'andromeda', name: 'Andromeda', nameUz: 'Andromeda',
    lines: [['alpheratz', 'mirach'], ['mirach', 'almach']],
  },
];

// ─── Star lookup ─────────────────────────────────────────────────────────────
export const STAR_MAP = {};
STARS.forEach(s => { STAR_MAP[s.id] = s; });

// ─── Observer locations ─────────────────────────────────────────────────────
export const OBSERVER_LOCATIONS = [
  { id: 'beruniy', timeZone: 'Asia/Samarkand', name: "Beruniy, Qoraqalpog'iston", lat: 41.69111, lon: 60.75250, country: "O'zbekiston" },
  { id: 'tashkent', timeZone: 'Asia/Tashkent', name: 'Toshkent', lat: 41.31, lon: 69.24, country: "O'zbekiston" },
  { id: 'samarkand', timeZone: 'Asia/Samarkand', name: 'Samarqand', lat: 39.65, lon: 66.97, country: "O'zbekiston" },
  { id: 'bukhara', timeZone: 'Asia/Samarkand', name: 'Buxoro', lat: 39.77, lon: 64.42, country: "O'zbekiston" },
  { id: 'nukus', timeZone: 'Asia/Samarkand', name: 'Nukus', lat: 42.46, lon: 59.61, country: "O'zbekiston" },
  { id: 'london', timeZone: 'Europe/London', name: 'London', lat: 51.51, lon: -0.13, country: 'UK' },
  { id: 'newyork', timeZone: 'America/New_York', name: 'New York', lat: 40.71, lon: -74.01, country: 'USA' },
  { id: 'tokyo', timeZone: 'Asia/Tokyo', name: 'Tokyo', lat: 35.69, lon: 139.69, country: 'Japan' },
  { id: 'sydney', timeZone: 'Australia/Sydney', name: 'Sydney', lat: -33.87, lon: 151.21, country: 'Australia' },
  { id: 'moscow', timeZone: 'Europe/Moscow', name: 'Moskva', lat: 55.76, lon: 37.62, country: 'Russia' },
];

// ─── Educational content (Uzbek) ──────────────────────────────────────────────
export const EDUCATIONAL_CONTENT = {
  meteor_shower: {
    title: "Meteor Yomg'iri",
    icon: '☄️',
    content: "Meteoroidlar — bu kometalar va asteroidlardan ajralgan mayda kosmik zarralardir. Ular Yer atmosferasiga yuqori tezlikda (sekundiga 11-72 km) kirib, havo molekulalari bilan to'qnashganda yonadi va yorqin iz — meteor hosil qiladi.\n\nMeteor yomg'irlarida barcha meteoroidlar osmonda bitta nuqtadan — radiantdan kelib chiqqandek ko'rinadi. Bu Yer sayyorasining meteoroidlar oqimini bir yo'nalishda kesib o'tishi natijasida yuzaga keladigan optik illyuziyadir.\n\nHar bir meteor yomg'irining o'z kometasi yoki asteroidi — ona jismi bor. Masalan, Perseidlar yomg'irining ona kometasi Swift-Tuttle kometasidir.",
  },
  solar_eclipse: {
    title: 'Quyosh Tutilishi',
    icon: '🌑',
    content: "Quyosh tutilishi Oy Quyosh va Yer orasidan o'tib, Quyosh nurlarini Yerga yetib bormasdan to'sganda sodir bo'ladi. Bu faqat Yangi Oy fazasida, Oy Quyosh bilan bir xil chiziqda joylashganda yuz beradi.\n\nTo'liq tutilish vaqtida Oy Quyosh diskini to'liq yopadi va Quyoshning tashqi atmosferasi — toji (koronasi) ko'rinadi. Osmon qorong'ilashadi va yorqin yulduzlar paydo bo'ladi.\n\nQuyosh tutilishi har yangi oyda sodir bo'lmaydi, chunki Oyning orbitasi Yer orbitasi tekisligiga 5° og'ishda. Tutilish faqat Oy tugunlariga yaqin bo'lganda yuz beradi.\n\n⚠️ DIQQAT: Haqiqiy Quyosh tutilishini ko'z bilan to'g'ridan-to'g'ri kuzatish xavflidir! Sertifikatlangan quyosh filtrlaridan foydalaning.",
  },
  lunar_eclipse: {
    title: 'Oy Tutilishi',
    icon: '🌕',
    content: "Oy tutilishi Yer Quyosh va Oy orasidan o'tib, o'z soyasini Oyga tushirganda sodir bo'ladi. Bu to'liq Oy fazasida yuz beradi.\n\nYer soyaning ikki qismi bor: penumbra (yarim soya) va umbra (to'liq soya). Oy penumbradan o'tganda biroz xiralashadi, umbraga kirganda esa sezilarli qorong'ilashadi.\n\nTo'liq tutilishda Oy qizg'ish rangga kiradi (\"qonli Oy\"). Bu hodisa Quyosh nurining Yer atmosferasidan o'tib sinishi (Reyley sochilishi) natijasida yuz beradi — qizil nur boshqa ranglardan ko'ra kamroq sochiladi va Oyga yetib boradi.",
  },
  constellations: {
    title: 'Yulduz Turkumlari',
    icon: '✨',
    content: "Yulduzlar haqiqatda bir-biridan yuzlab va minglab yorug'lik yili uzoqlikda joylashgan. Osmonda ular bir-biriga bog'langandek ko'rinadi, chunki biz ularni Yerdan uzoqdan ko'ramiz.\n\nInsoniyat qadim zamonlardan beri yulduzlarni guruhlash uchun naqshlar — yulduz turkumlarini yaratgan. Hozir 88 ta rasmiy yulduz turkumi mavjud.\n\nYulduz turkumlari yordamida osmonda yo'nalishni topish, yulduzlarni tanishish va astronomik ko'rinishlarni joylashtirish osonroq bo'ladi.\n\nMuhim: yulduz turkumidagi yulduzlarning ko'pchiligi bir-biri bilan gravitatsion bog'lanishga ega emas — ular faqat osmondagi ko'rinish bo'yicha guruhlangan.",
  },
  planets: {
    title: 'Sayyoralar',
    icon: '🪐',
    content: "Quyosh tizimining beshta sayyorasi (Merkuriy, Venera, Mars, Yupiter, Saturn) yalang'och ko'z bilan ko'rinadi. Uran va Neptun uchun durbin kerak.\n\nSayyoralar yulduzlardan farq qiladi: ular yorqinroq va osmonda sekinroq harakat qiladi (\"sayyora\" so'zi yunoncha \"sayyor\" — adashuvchi degan ma'noni anglatadi).\n\nVenera — eng yorqin sayyora, ertalab \"Tong yulduzi\" yoki kechqurun \"Oqshom yulduzi\" sifatida ko'rinadi. Yupiter — tungi osmonda eng yorqin sayyora (Veneradan keyin).",
  },
  moon_phases: {
    title: 'Oy Fazalari',
    icon: '🌓',
    content: "Oy Yer atrofida 27.3 kunda aylanadi va Quyoshdan yoritilgan tomoni doim o'zgarib boradi. Yerdan ko'rinadigan yoritilgan qismi Oy fazalari deb ataladi.\n\nYangi Oy: Oy Quyosh bilan bir xil yo'nalishda, Yerga qaragan tomoni qorong'i.\nTo'liq Oy: Oy Quyoshga qarama-qarshi tomonda, Yerga qaragan tomoni to'liq yoritilgan.\nBirinchi/Uchinchi chorak: Oyning yarmi yoritilgan.\n\nOy fazalari 29.5 kunda takrorlanadi (sinodik oy). Bu Yer sayyorasining ham Quyosh atrofida harakatlanishi sababli Oy aylanish davridan (27.3 kun) biroz uzunroq.",
  },
};
