// Alternative (mostly Uzbek / Russian / Turkish) names mapped to catalog ids.
// Lets "Yer", "Quyosh", "Oy" etc. open the correct object.
const RAW = {
  sun: ['quyosh', 'solnce', 'солнце', 'güneş', 'gunes'],
  earth: ['yer', 'er', 'zemlya', 'земля', 'dunyo', 'dünya'],
  moon: ['oy', 'luna', 'луна', 'ay'],
  mercury: ['merkuriy', 'merkuri', 'меркурий'],
  venus: ['venera', 'zuhra', 'венера'],
  mars: ['mirrix', 'mars', 'марс'],
  jupiter: ['yupiter', 'mushtariy', 'юпитер'],
  saturn: ['saturn', 'zuhal', 'сатурн'],
  uranus: ['uran', 'uranus', 'уран'],
  neptune: ['neptun', 'neptune', 'нептун'],
  pluto: ['pluton', 'плутон'],
  'milky-way': ['somon yo\'li', 'somon yoli', 'млечный путь'],
  j1407b: ['j1407b', 'j144b', 'j1407 b', 'super-saturn', 'supersaturn', 'super saturn'],
};

const norm = (s) => s.toLowerCase().replace(/[‘’ʻʼ`']/g, '').trim();

export function findAliasIds(query) {
  const q = norm(query);
  if (!q) return [];
  const ids = [];
  Object.entries(RAW).forEach(([id, names]) => {
    if (names.some(n => norm(n) === q || (q.length >= 3 && norm(n).startsWith(q)))) ids.push(id);
  });
  return ids;
}
