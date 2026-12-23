// Uzbek copy shipped with the catalogue and available before translation services load.
export const labelsUz = {
  'Solar System': 'Quyosh tizimi', 'SOLAR SYSTEM': 'QUYOSH TIZIMI', 'EXOPLANET EXPLORER': 'EKZOSAYYORALAR',
  'Exoplanet': 'Ekzosayyora', 'Planet': 'Sayyora', 'Natural Satellite': 'Tabiiy yo‘ldosh', 'Moon': 'Yo‘ldosh',
  'Dwarf Planet': 'Mitti sayyora', 'Gas Giant': 'Gaz giganti', 'Ice Giant': 'Muz giganti', 'Terrestrial Planet': 'Toshsimon sayyora',
  'Comet': 'Kometa', 'Asteroid': 'Asteroid', 'Star': 'Yulduz', 'Variable Star': 'O‘zgaruvchan yulduz',
  'Candidate Giant Planet / Substellar Companion': 'Ulkan sayyora yoki yulduzosti hamrohiga nomzod',
  'Ultra-hot Jupiter': 'O‘ta qaynoq Yupiter turidagi sayyora', 'Red Dwarf Star': 'Qizil mitti yulduz',
  'overview': 'Umumiy', 'Overview': 'Umumiy', 'data': 'Ma’lumotlar', 'Data': 'Ma’lumotlar', 'facts': 'Faktlar', 'Facts': 'Faktlar',
  'ABOUT': 'OBYEKT HAQIDA', 'KEY FACTS': 'ASOSIY FAKTLAR', 'PHYSICAL DATA': 'FIZIK XUSUSIYATLAR',
  'Mass': 'Massa', 'Size': 'O‘lcham', 'Distance': 'Masofa', 'Discovery': 'Kashf etilishi', 'Atmosphere': 'Atmosfera',
  'Temperature': 'Harorat', 'Gravity': 'Gravitatsiya', 'Diameter': 'Diametr', 'Radius': 'Radius',
  'Orbital Period': 'Orbital davr', 'Rotation Period': 'Aylanish davri', 'Parent Star': 'Markaziy yulduz',
  'Earth Similarity Index (ESI)': 'Yerga o‘xshashlik indeksi (ESI)', 'Most Habitable': 'Yerga eng o‘xshashlari',
  'All Exoplanets': 'Barcha ekzosayyoralar', 'Search exoplanets or star systems...': 'Ekzosayyora yoki yulduz tizimini izlang…',
  'Search the Solar System...': 'Quyosh tizimidan izlang…', 'Close': 'Yopish', 'Back': 'Orqaga',
  'Zoom in': 'Yaqinlashtirish', 'Zoom out': 'Uzoqlashtirish', 'Search': 'Qidirish', 'Orbits': 'Orbitalar',
  'Sun': 'Quyosh', 'Earth': 'Yer', 'Mercury': 'Merkuriy', 'Venus': 'Venera', 'Jupiter': 'Yupiter', 'Neptune': 'Neptun', 'Uranus': 'Uran',
  'No description available.': 'Katalogda tavsif berilmagan.', 'No facts available for this object.': 'Katalogda qo‘shimcha faktlar berilmagan.',
};

export function uzUnits(value) {
  if (typeof value !== 'string') return value;
  return value.replace(/\(smaller than Mercury's orbit\)/g, '(Merkuriy orbitasidan kichik)')
    .replace(/light[- ]years?/gi, 'yorug‘lik yili').replace(/solar masses/gi, 'Quyosh massasi')
    .replace(/Jupiter radii/gi, 'Yupiter radiusi').replace(/Jupiter masses/gi, 'Yupiter massasi')
    .replace(/Earth radii/gi, 'Yer radiusi').replace(/Earth masses/gi, 'Yer massasi')
    .replace(/billion/g, 'milliard').replace(/trillion/g, 'trillion').replace(/years ago/g, 'yil avval')
    .replace(/years from now/g, 'yildan keyin').replace(/years/g, 'yil').replace(/seconds/g, 'soniya')
    .replace(/minutes/g, 'daqiqa').replace(/after Big Bang/g, 'Katta portlashdan keyin').replace(/ to /g, ' – ');
}

const objects = {
  j1407b: ['2007-yilda J1407 yulduzining yorqinligi 56 kun davomida murakkab tarzda o‘zgardi. Buni ko‘p halqali hamroh bilan izohlovchi model taklif qilingan. Hamrohning tabiati va halqalarning mavjudligi hozircha tasdiqlanmagan.', 'Yorqinlik egri chizig‘i turli zichlikdagi halqalarni modellashtirishga imkon beradi.', 'Chizmadagi ranglar va o‘lchamlar ko‘rgazmali.'],
  j1407: ['J1407 — yosh yulduz. Uning 2007-yildagi uzoq xiralashuvi astronomlarni ehtimoliy halqalar tizimini o‘rganishga undadi.', 'Fotometriya yulduzdan kelayotgan yorug‘likning vaqt davomida o‘zgarishini o‘lchaydi.'],
  'boyajian-star': ['Boyajian yulduzi yorqinligining tartibsiz pasayishlari bilan mashhur. Turli ranglarda o‘lchangan xiralashuv yulduz nuri yo‘lida chang bo‘lishi mumkinligini ko‘rsatadi.', 'Xiralashuv chuqurligi to‘lqin uzunligiga bog‘liq.', 'Sayyoraning oddiy davriy tranziti barcha kuzatuvlarni tushuntirmaydi.'],
  'wasp-12': ['WASP-12 yulduzi atrofida juda qisqa davr bilan aylanadigan qaynoq gaz giganti bor.', 'Sayyora yulduz oldidan o‘tganda yulduz yorqinligi biroz pasayadi.'],
  'wasp-12b': ['WASP-12b yulduziga juda yaqin aylanadigan gaz gigantidir. Yulduzning tortish kuchi sayyora shakliga va orbitasiga ta’sir qiladi.', 'Yulduz tomonga qaragan yarimshar juda kuchli qiziydi.'],
  sun: ['Quyosh — tizimimiz markazidagi yulduz. Uning yadrosida vodorod geliyga aylanib, energiya ajratadi.', 'Quyosh nuri Yergacha o‘rtacha 8 daqiqa 20 soniyada keladi.'],
  earth: ['Yer — Quyoshdan uchinchi sayyora. Uning yuzasida suyuq suv, atmosferasida esa azot va kislorod ko‘p.', 'Yerning o‘qi qiya bo‘lgani uchun yil fasllari almashinadi.', 'Oyning tortish kuchi dengiz suvining ko‘tarilishi va qaytishida muhim rol o‘ynaydi.'],
  moon: ['Oy — Yerning tabiiy yo‘ldoshi. Biz uning Quyosh yoritgan qismini turli burchaklardan ko‘rganimiz uchun Oy fazalari almashinadi.', 'Oyning o‘z o‘qi atrofida aylanish davri Yer atrofidagi orbital davriga teng.'],
  mercury: ['Merkuriy Quyoshga eng yaqin sayyora. Uning kraterlarga boy yuzasida kunduz va tun harorati keskin farq qiladi.', 'Merkuriy Quyoshni taxminan 88 Yer sutkasida bir marta aylanadi.'],
  venus: ['Veneraning qalin karbonat angidrid atmosferasi kuchli issiqxona effektini yuzaga keltiradi.', 'Venera o‘z o‘qi atrofida ko‘p sayyoralarga teskari yo‘nalishda aylanadi.'],
  mars: ['Mars — temir oksidlari tufayli qizg‘ish ko‘rinadigan toshsimon sayyora. Uning yuzasida qadimgi suv oqimlarining izlari saqlangan.', 'Marsning Fobos va Deymos nomli ikki kichik yo‘ldoshi bor.'],
  jupiter: ['Yupiter — Quyosh tizimidagi eng katta sayyora. Atmosferasidagi rangli yo‘llar turli yo‘nalishdagi shamollar bilan bog‘liq.', 'Katta Qizil Dog‘ — ulkan atmosfera bo‘roni.'],
  saturn: ['Saturnning keng halqalari asosan muz zarralari va oz miqdordagi tosh materialidan tashkil topgan.', 'Ichkaridagi halqa zarralari tashqaridagilarga qaraganda tezroq aylanadi.'],
  uranus: ['Uran — aylanish o‘qi yonboshlagan muz giganti. Atmosferasidagi metan qizil yorug‘likning bir qismini yutadi.', 'O‘qining katta og‘maligi Uran qutblarida juda uzun fasllarni yuzaga keltiradi.'],
  neptune: ['Neptun — Quyoshdan sakkizinchi sayyora. Uning atmosferasida kuchli shamollar va bo‘ronlar kuzatiladi.', 'Neptunning eng katta yo‘ldoshi Triton sayyora aylanishiga teskari yo‘nalishda harakatlanadi.'],
};

export function uzObject(obj) {
  if (!obj) return obj;
  const entry = objects[obj.id];
  const fields = {};
  for (const key of ['age','distanceFromEarth','size','mass','temperature','orbitalPeriod']) {
    if (typeof obj[key] === 'string') fields[key] = uzUnits(obj[key]);
  }
  if (obj.id === 'j1407b') {
    Object.assign(fields, {
      size: 'Taxminan 1,5 Yupiter radiusi',
      mass: 'Taxminiy baho 10–40 Yupiter massasi. Jigarrang mitti bo‘lishi ham mumkin.',
      age: 'Taxminan 16 million yil (yulduzning yoshidan baholangan)',
      temperature: 'Taxminan 1 500 K (ichki issiqlik modeli)',
      orbitalPeriod: 'Orbital davr ishonchli aniqlanmagan',
      discoveryMethod: 'Yulduz yorqinligining vaqt bo‘yicha o‘zgarishi',
      uncertainty: 'Halqalar fotometriya asosida taklif qilingan. Hamroh va halqalar tizimi hozircha tasdiqlanmagan.',
      ringSystem: { ...obj.ringSystem, estimatedRadius: 'Taxminan 0,6 astronomik birlik (90 million km)',
        comparison: 'Modelda Saturn halqalaridan taxminan 200 baravar keng',
        structure: 'Oraliqlar bilan ajralgan halqa tasmalari', composition: 'Chang, muz va tog‘ jinslari bo‘lishi mumkin. Tarkib tasdiqlanmagan.' },
    });
  }
  return { ...obj, ...fields, type: labelsUz[obj.type] || obj.type,
    descriptionUz: obj.descriptionUz || entry?.[0] || (obj.description && 'Asl katalog matni (inglizcha) — ' + obj.description),
    factsUz: obj.factsUz || entry?.slice(1) || (obj.facts || []).map(fact => 'Inglizcha — ' + fact),
  };
}
