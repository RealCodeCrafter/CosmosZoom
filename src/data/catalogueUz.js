import { uzUnits } from './localUz.js';

export const bhUI = {
  title: 'QORA TUYNUKLAR ENSIKLOPEDIYASI', subtitle: 'Yulduz massali qora tuynuklardan ulkanlarigacha', catalog: 'Katalog', types: 'Turlari',
  whatIsTitle: 'Qora tuynuk nima?', whatIsText: 'Qora tuynuk — hodisalar gorizonti bilan chegaralangan fazo-vaqt sohasi. Uning ichidan yuborilgan yorug‘lik tashqi kuzatuvchiga yetib kela olmaydi.',
  accretionDisk: 'Akkretsiya diski', relJets: 'Relyativistik oqimlar', formation: 'Hosil bo‘lishi', physicsTitle: 'Qora tuynuk fizikasi',
  physics: [
    ['Hodisalar gorizonti','Ichkaridan tashqariga yorug‘lik signali chiqa olmaydigan chegara.'],
    ['Singulyarlik','Klassik umumiy nisbiylik nazariyasining qora tuynuk ichkarisini tasvirlash chegarasi.'],
    ['Hoking nurlanishi','Kvant nazariyasiga ko‘ra qora tuynuk juda sekin energiya yo‘qotishi mumkin.'],
    ['Cho‘zilish','Tortishishning tananing ikki uchidagi farqi uni bir yo‘nalishda cho‘zadi.'],
    ['Gravitatsion linzalanish','Kuchli gravitatsiya uzoq manbadan kelgan yorug‘lik yo‘lini egadi.'],
    ['Vaqtning sekinlashuvi','Turli gravitatsion sharoitdagi soatlar turli tezlikda yuradi.'],
  ].map(([term,def]) => ({term,def})),
  mass: 'Massa', solarMasses: 'Quyosh massasi', eventHorizon: 'Hodisalar gorizonti', distance: 'Masofa', discovery: 'Kashf etilishi',
  activityStatus: 'Faolligi', jetLength: 'Oqim uzunligi', about: 'OBYEKT HAQIDA', formationUpper: 'HOSIL BO‘LISHI', keyFacts: 'ASOSIY FAKTLAR', translating: 'Tarjima qilinmoqda…',
};
const bhRecords = {
  'bh-sagittarius-a': ['O‘ta katta massali qora tuynuk','Nisbatan sokin','Sagittarius A* Somon yo‘lining markazida joylashgan. Atrofidagi yulduzlarning orbitalari uning massasini aniqlash imkonini beradi.','Galaktika markazidagi gazni yutish va qo‘shilishlar uning o‘sishiga hissa qo‘shgan bo‘lishi mumkin.','2022-yilda EHT uning atrofidagi yorqin gaz halqasi tasvirini e’lon qildi.'],
  'bh-m87': ['O‘ta katta massali qora tuynuk','Faol, kuchli oqim chiqaradi','M87 galaktikasi markazidagi qora tuynuk atrofida nurlanuvchi gaz va uzoqqa cho‘zilgan plazma oqimi kuzatiladi.','Galaktika markazida modda to‘planishi va qo‘shilishlar orqali o‘sgan bo‘lishi mumkin.','2019-yilda EHT M87* soyasining ilk tasvirini e’lon qildi.'],
  'bh-ton618': ['Ulkan massali qora tuynuk','O‘ta yorqin kvazar','TON 618 uzoq kvazar bo‘lib, yorug‘ligining asosiy qismi markazidagi qora tuynuk tomon tushayotgan moddadan keladi.','Katta miqdordagi moddaning uzoq vaqt davomida yutilishi uning o‘sishini tushuntiruvchi mexanizmlardan biridir.','Qora tuynuk massasi spektral chiziqlar asosida bilvosita baholanadi.'],
  'bh-cygnus-x1': ['Yulduz massali qora tuynuk','Faol rentgen manbai','Cygnus X-1 juft tizimida qora tuynuk ulkan hamroh yulduzdan kelayotgan gazni yutadi.','Katta massali yulduzning yadrosi qulashidan hosil bo‘lgan.','Qizigan gaz kuchli rentgen nurlari chiqaradi.'],
  'bh-gw150914': ['Ikki qora tuynukning qo‘shilishi','Qo‘shilish qayd etilgan','GW150914 — ikki qora tuynuk yaqinlashib qo‘shilganda tarqalgan gravitatsion to‘lqin signali.','Ikkita ixcham jism orbital energiya yo‘qotib birlashgan va kattaroq qora tuynuk hosil qilgan.','Signal 2015-yil 14-sentabrda LIGO detektorlarida qayd etildi.'],
};
export function bhCatalogUz(data) {
  return data.map(o => {
    const [type,activity,description,formation,fact] = bhRecords[o.id];
    return {type,activity,description,formation,facts:[fact],distanceFromEarth:uzUnits(o.distanceFromEarth),eventHorizonDiameter:uzUnits(o.eventHorizonDiameter),jetLength:uzUnits(o.jetLength)};
  });
}
const bhKinds = [
  ['Yulduz massali qora tuynuklar','Massasi yulduzlarnikiga yaqin ixcham jismlar.','Katta massali yulduz yadrosining qulashi.'],
  ['O‘rta massali qora tuynuklar','Massasi yulduz massali va galaktika markazidagi qora tuynuklar oralig‘ida.','Yulduz to‘dalaridagi qo‘shilishlar ehtimoliy yo‘llardan biri.'],
  ['O‘ta katta massali qora tuynuklar','Ko‘plab yirik galaktikalar markazida uchraydi.','Gazning yutilishi va qora tuynuklarning qo‘shilishi.'],
  ['Ulkan massali qora tuynuklar','Eng katta massa baholariga ega galaktik qora tuynuklar.','Milliardlab yil davomidagi o‘sish va qo‘shilishlar.'],
  ['Birlamchi qora tuynuklar','Ilk koinotda paydo bo‘lgan bo‘lishi mumkin bo‘lgan faraziy jismlar.','Dastlabki zichlik notekisliklarining qulashi haqidagi faraz.'],
];
export const bhTypesUz = data => data.map((o,i) => ({type:bhKinds[i][0],description:bhKinds[i][1],formation:bhKinds[i][2],massRange:i===4?'Turlicha, juda kichik bo‘lishi ham mumkin':uzUnits(o.massRange)}));

const timelines = {
  'big-bang': ['Katta portlash','Koinot o‘ta issiq va zich holatdan kengaya boshladi.','Bugungi kengayish galaktikalar spektri orqali o‘lchanadi.','Ilk davr haqidagi asosiy dalillardan biri kosmik mikroto‘lqin fonidir.'],
  'planck-epoch': ['Plank davri','Eng ilk vaqt oralig‘ida gravitatsiyaning kvant xossalari muhim bo‘lgan.','Bu davr uchun tajriba bilan to‘liq tasdiqlangan nazariya hozircha yo‘q.','Plank vaqti taxminan 5,4 × 10⁻⁴⁴ soniya.'],
  inflation: ['Kosmik inflyatsiya','Nazariy modelga ko‘ra fazo juda qisqa vaqtda keskin kengaygan.','Mayda boshlang‘ich tebranishlar keyingi kosmik tuzilmalarning urug‘i bo‘lishi mumkin.','Inflyatsiyaning aniq mexanizmi tadqiq qilinmoqda.'],
  'quark-epoch': ['Kvarklar davri','Ilk koinotda kvark va glyuonlardan iborat issiq plazma bo‘lgan.','Sovish jarayonida kvarklar adronlar tarkibiga birlashdi.','Proton va neytronlar adronlarga kiradi.'],
  nucleosynthesis: ['Ilk yadrolar sintezi','Birinchi daqiqalarda yengil atom yadrolari hosil bo‘ldi.','Koinotning sovishi yangi yadrolar hosil bo‘lishini chekladi.','Deyteriy va geliyning miqdori ilk koinot sharoitini tekshirishga yordam beradi.'],
  recombination: ['Neytral atomlar hosil bo‘lishi','Elektronlar yadrolarga birikib, yorug‘lik erkinroq tarqala boshladi.','Bugun bu nurlanishni butun osmon bo‘ylab mikroto‘lqin fonida ko‘ramiz.','Hodisa Katta portlashdan taxminan 380 ming yil keyin yuz bergan.'],
  'dark-ages': ['Kosmik qorong‘u davr','Birinchi yulduzlar hali yonmagan, koinotni asosan neytral gaz to‘ldirgan edi.','Gravitatsiya gazni zichroq sohalarga to‘pladi.','Bu davr birinchi yulduzlar paydo bo‘lishi bilan yakunlana boshladi.'],
  'first-stars': ['Ilk yulduzlar','Vodorod va geliy bulutlarining zich qismlarida ilk yulduzlar yondi.','Ularning qa’rida og‘irroq elementlar sintez qilindi.','Dastlabki yulduzlar keyingi avlodlarning kimyoviy tarkibiga ta’sir ko‘rsatdi.'],
  'first-galaxies': ['Ilk galaktikalar','Yulduzlar va gaz dastlabki galaktikalarni shakllantirdi.','Uzoq galaktikalarning nuri juda qadimgi holatni ko‘rsatadi.','Masofa ortganda kuzatuvchi yanada uzoq o‘tmishni ko‘radi.'],
  reionization: ['Qayta ionlanish','Ilk yorqin manbalarning nurlanishi galaktikalar orasidagi vodorodni ionlashtirdi.','Ionlangan sohalar vaqt o‘tishi bilan kengayib, bir-biriga qo‘shildi.','Ultrabinafsha foton vodorod atomidan elektronni ajratishi mumkin.'],
  'milky-way-formation': ['Somon yo‘lining shakllanishi','Galaktikamiz qadimgi yulduz tizimlari, gaz oqimlari va qo‘shilishlar orqali o‘sdi.','Uning turli qismlaridagi yulduzlar turli davrlarda shakllangan.','Somon yo‘lining eng keksa yulduzlari Quyoshdan ancha qadimiy.'],
  'solar-system-formation': ['Quyosh tizimining shakllanishi','Gaz va chang bulutidan Quyosh va uning atrofida disk paydo bo‘ldi.','Diskdagi zarralar to‘qnashib, sayyora hosil qiluvchi jismlarga birlashdi.','Eng qadimgi meteoritlar tizimimizning yoshini baholashga yordam beradi.'],
  'earth-forms': ['Yerning shakllanishi','Yosh Quyosh atrofidagi qattiq jismlar birlashib Yerni hosil qildi.','Erigan moddalarning zichligi bo‘yicha ajralishi yadro va mantiyaning shakllanishiga olib keldi.','Yer yoshi taxminan 4,54 milliard yil.'],
  'first-life': ['Yerda ilk hayot','Qadimgi Yerda sodda hayot shakllari paydo bo‘ldi.','Ilk hayot izlarini aniqlash uchun jinslarning yoshi va kimyoviy tarkibi tekshiriladi.','Hayotning aynan qachon va qanday boshlanganligi ochiq masala.'],
  'great-oxidation': ['Atmosferada kislorod ortishi','Fotosintez natijasida atmosferada kislorod sezilarli darajada ko‘paya boshladi.','Erkin kislorod okeanlar va jinslarning kimyoviy tarkibini ham o‘zgartirdi.','Kislorod miqdori hozirgi darajaga birdan yetmagan.'],
  'complex-life': ['Murakkab ko‘p hujayrali hayot','Dengizlarda ko‘p hujayrali organizmlar va keyinchalik ko‘plab hayvon guruhlari tarqaldi.','Kembriy davri qazilmalarida hayvon tuzilishining xilma-xilligi yaqqol ko‘rinadi.','Ko‘p hujayrali hayot Kembriydan oldin ham mavjud bo‘lgan.'],
  dinosaurs: ['Dinozavrlar davri','Mezozoy erasida quruqlikda dinozavrlar keng tarqaldi.','Ular xilma-xil oziqlanish va harakatlanish usullariga moslashgan.','Qushlar teropod dinozavrlar avlodidir.'],
  'first-humans': ['Homo sapiens paydo bo‘lishi','Zamonaviy odam turining ilk vakillari Afrikada yashagan.','Qazilma topilmalar va genetik tahlil inson tarixi haqida ma’lumot beradi.','Hozirgi insonlarning barchasi Homo sapiens turiga kiradi.'],
  today: ['Bugungi koinot','Teleskoplar yordamida sayyoralar, galaktikalar va ilk koinot nurlanishini kuzatamiz.','Turli to‘lqin uzunliklari bir obyektning turli fizik jarayonlarini ko‘rsatadi.','Gravitatsion to‘lqinlar ixcham jismlarning qo‘shilishini ham o‘rganishga imkon beradi.'],
  'sun-red-giant': ['Quyosh qizil gigantga aylanadi','Markazdagi vodorod kamaygach, Quyoshning tashqi qatlamlari kengayadi.','Uning yorqinligi va radiusi hozirgisidan ortadi.','Bu o‘zgarish milliardlab yil keyin kutiladi.'],
  'sun-white-dwarf': ['Quyosh oq mittiga aylanadi','Quyosh tashqi qatlamlarini yo‘qotgach, zich va issiq yadro qoladi.','Oq mitti yangi yadro yoqilg‘isini muntazam yoqmasdan sekin soviydi.','Quyoshning massasi o‘ta yangi yulduz sifatida portlash uchun yetarli emas.'],
  'andromeda-collision': ['Andromeda bilan ehtimoliy yaqinlashuv','Andromeda va Somon yo‘li kelajakda yaqinlashishi mumkin.','Kelajakdagi orbitalar ko‘ndalang tezlik va qo‘shni galaktikalarning ta’siriga bog‘liq.','Qo‘shilish ehtimoli va uning vaqti aniq belgilanmagan.'],
  'heat-death': ['Koinotning uzoq kelajagi','Bir ssenariyga ko‘ra kengayish davom etib, foydali energiya farqlari tobora kamayadi.','Bu ssenariy qorong‘i energiyaning tabiatiga va uzoq muddatli fizik jarayonlarga bog‘liq.','Koinotning yakuniy holati kuzatuv bilan hali aniqlanmagan.'],
};
const cats={origin:'Kelib chiqish',structure:'Tuzilma',stars:'Yulduzlar',galaxies:'Galaktikalar','milky-way':'Somon yo‘li','solar-system':'Quyosh tizimi',earth:'Yer',life:'Hayot',humans:'Insoniyat',future:'Kelajak'};
export const timelineUI = categories => ({title:'KOINOT TARIXI',subtitle:'Katta portlashdan uzoq kelajakkacha',search:'Hodisani izlang…',allEras:'Barcha davrlar',footer:'kosmik hodisa',when:'Qachon?',whatHappened:'NIMA SODIR BO‘LGAN?',deeper:'BATAFSIL',keyFacts:'ASOSIY FAKTLAR',translating:'Tarjima qilinmoqda…',categories:categories.map(c=>cats[c.id]||c.label)});
export const timelineList = data => data.map(e => {
  const row = timelines[e.id];
  const dates = {'planck-epoch':'Bir Plank vaqti',inflation:'Kosmik inflyatsiya','quark-epoch':'Birinchi mikrosoniya',today:'Hozir','milky-way-formation':'Ilk koinotdan hozirgacha','andromeda-collision':'Kelajakdagi ehtimoliy hodisa'};
  const ageLabel=dates[e.id]||uzUnits(e.ageLabel);
  return {title:row?.[0]||e.title,description:row?.[1]||e.description,ageLabel,era:dates[e.id]?ageLabel:uzUnits(e.era)};
});
export function timelineDetail(id) { const row=timelines[id]; return row && {details:row[2],facts:[row[3]]}; }
