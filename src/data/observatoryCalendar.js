// Astronomical event calendar 2025–2027 (educational; times are UTC of greatest eclipse / event).
// Eclipse classes follow NASA GSFC eclipse tables.

export const ECLIPSES = [
  { date: '2025-03-14', time: '06:59', type: 'lunar', name: "To'liq Oy tutilishi", desc: "Yer soyasi Oyni to'liq qoplaydi" },
  { date: '2025-03-29', time: '10:47', type: 'solar', name: 'Qisman Quyosh tutilishi', desc: 'Oy Quyosh diskining bir qismini qoplaydi' },
  { date: '2025-09-07', time: '18:12', type: 'lunar', name: "To'liq Oy tutilishi", desc: "Yer soyasi Oyni to'liq qoplaydi" },
  { date: '2025-09-21', time: '19:42', type: 'solar', name: 'Qisman Quyosh tutilishi', desc: 'Oy Quyosh diskining bir qismini qoplaydi' },
  { date: '2026-02-17', time: '12:12', type: 'solar', name: 'Halqasimon Quyosh tutilishi', desc: "Oy Quyosh diskini qoplaydi, halqa ko'rinadi" },
  { date: '2026-03-03', time: '11:34', type: 'lunar', name: "To'liq Oy tutilishi", desc: "Yer soyasi Oyni to'liq qoplaydi" },
  { date: '2026-08-12', time: '17:46', type: 'solar', name: "To'liq Quyosh tutilishi", desc: "Oy Quyosh diskini to'liq qoplaydi, korona ko'rinadi" },
  { date: '2026-08-28', time: '04:13', type: 'lunar', name: 'Qisman Oy tutilishi', desc: 'Yer soyasi Oyni qisman qoplaydi' },
  { date: '2027-02-06', time: '16:00', type: 'solar', name: 'Halqasimon Quyosh tutilishi', desc: "Oy Quyosh diskini qoplaydi, halqa ko'rinadi" },
  { date: '2027-02-20', time: '23:13', type: 'lunar', name: 'Yarim soyali Oy tutilishi', desc: 'Oy Yerning yarim soyasidan o‘tadi, xiralashuv juda kuchsiz' },
  { date: '2027-07-18', time: '16:03', type: 'lunar', name: 'Yarim soyali Oy tutilishi', desc: 'Oy Yerning yarim soyasidan o‘tadi, xiralashuv juda kuchsiz' },
  { date: '2027-08-02', time: '10:07', type: 'solar', name: "To'liq Quyosh tutilishi", desc: "Oy Quyosh diskini to'liq qoplaydi, korona ko'rinadi" },
  { date: '2027-08-17', time: '07:14', type: 'lunar', name: 'Yarim soyali Oy tutilishi', desc: 'Oy Yerning yarim soyasidan o‘tadi, xiralashuv juda kuchsiz' },
];

// Quyosh turishi va tengkunliklar (taxminiy sanalar, UTC)
export const SEASONAL_EVENTS = [
  ['2025-03-20', '09:01', 'Bahorgi tengkunlik', "Kun va tun teng, bahor boshlanishi"],
  ['2025-06-21', '02:42', 'Yozgi Quyosh turishi', "Eng uzun kun, yoz boshlanishi"],
  ['2025-09-22', '18:19', 'Kuzgi tengkunlik', "Kun va tun teng, kuz boshlanishi"],
  ['2025-12-21', '15:03', 'Qishki Quyosh turishi', "Eng qisqa kun, qish boshlanishi"],
  ['2026-03-20', '14:46', 'Bahorgi tengkunlik', "Kun va tun teng, bahor boshlanishi"],
  ['2026-06-21', '08:25', 'Yozgi Quyosh turishi', "Eng uzun kun, yoz boshlanishi"],
  ['2026-09-23', '00:05', 'Kuzgi tengkunlik', "Kun va tun teng, kuz boshlanishi"],
  ['2026-12-21', '20:50', 'Qishki Quyosh turishi', "Eng qisqa kun, qish boshlanishi"],
  ['2027-03-20', '20:24', 'Bahorgi tengkunlik', "Kun va tun teng, bahor boshlanishi"],
  ['2027-06-21', '14:10', 'Yozgi Quyosh turishi', "Eng uzun kun, yoz boshlanishi"],
  ['2027-09-23', '06:01', 'Kuzgi tengkunlik', "Kun va tun teng, kuz boshlanishi"],
  ['2027-12-22', '02:42', 'Qishki Quyosh turishi', "Eng qisqa kun, qish boshlanishi"],
].map(([date, time, name, desc]) => ({ date, time, type: 'season', name, desc }));

// Yillik meteor yomg'irlari cho'qqisi (oy-kun), har yil takrorlanadi
const SHOWERS = [
  ['01-03', 'Quadrantidlar', "ZHR 80, kuchli yomg'ir, qisqa cho'qqi"],
  ['04-22', 'Liridlar', "ZHR 18, qadimiy yomg'ir"],
  ['05-06', 'Eta Akvaridlar', 'ZHR 50, Galley kometasi bilan bog‘liq'],
  ['07-30', 'Delta Akvaridlar', 'ZHR 20, janubiy yarimshar yomg‘iri'],
  ['08-12', 'Perseidlar', "ZHR 100, eng mashhur yomg'ir"],
  ['10-21', 'Orionidlar', 'ZHR 20, Galley kometasi bilan bog‘liq'],
  ['11-05', 'Janubiy Tauridlar', "ZHR 5, yorqin bolidlar"],
  ['11-12', 'Shimoliy Tauridlar', "ZHR 5, yorqin bolidlar"],
  ['11-17', 'Leonidlar', 'ZHR 15'],
  ['12-13', 'Geminidlar', "ZHR 120, eng kuchli yillik yomg'ir"],
  ['12-22', 'Ursidlar', 'ZHR 10'],
];

export const METEOR_EVENTS = [2025, 2026, 2027].flatMap(y =>
  SHOWERS.map(([md, name, desc]) => ({ date: `${y}-${md}`, time: '00:00', approximate: true, type: 'meteor', name, desc }))
);

export const ALL_EVENTS = [...ECLIPSES, ...SEASONAL_EVENTS, ...METEOR_EVENTS]
  .sort((a, b) => new Date(`${a.date}T${a.time}:00Z`) - new Date(`${b.date}T${b.time}:00Z`));

const MONTHS_UZ = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
export function formatDateUz(d) {
  return `${d.getUTCDate()}-${MONTHS_UZ[d.getUTCMonth()]}, ${d.getUTCFullYear()}`;
}
