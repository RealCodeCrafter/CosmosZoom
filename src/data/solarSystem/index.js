// Solar System Data — Unified Index
// Brings together all solar system data: planets, moons, dwarf planets, small bodies
// Provides search and query functions across all datasets.
//
// To add a newly discovered object: add it to the appropriate data file.
// The index and search will automatically include it — no code changes needed.

import { PLANETS, getPlanetById } from './planets';
import { DWARF_PLANETS, ALL_DWARF_PLANET_MOONS, getDwarfPlanetById } from './dwarfPlanets';
import { EARTH_MOONS, MARS_MOONS, JUPITER_MOONS } from './moons';
import { SATURN_MOONS } from './saturnMoons';
import { URANUS_MOONS, NEPTUNE_MOONS } from './uranusNeptuneMoons';
import {
  MAIN_BELT_ASTEROIDS, NEAR_EARTH_ASTEROIDS, JUPITERER_TROJANS,
  COMETS, TRANS_NEPTUNIAN_OBJECTS, CENTAURS,
  SOLAR_SYSTEM_REGIONS, SMALL_BODY_POPULATIONS,
} from './smallBodies';

// ─── All moons combined ─────────────────────────────────────────────────────
export const ALL_MOONS = [
  ...EARTH_MOONS,
  ...MARS_MOONS,
  ...JUPITER_MOONS,
  ...SATURN_MOONS,
  ...URANUS_MOONS,
  ...NEPTUNE_MOONS,
  ...ALL_DWARF_PLANET_MOONS,
];

// ─── All small bodies combined ───────────────────────────────────────────────
export const ALL_SMALL_BODIES = [
  ...MAIN_BELT_ASTEROIDS,
  ...NEAR_EARTH_ASTEROIDS,
  ...JUPITERER_TROJANS,
  ...COMETS,
  ...TRANS_NEPTUNIAN_OBJECTS,
  ...CENTAURS,
];

// ─── Everything in the solar system ──────────────────────────────────────────
export const ALL_SOLAR_SYSTEM_OBJECTS = [
  ...PLANETS,
  ...DWARF_PLANETS,
  ...ALL_MOONS,
  ...ALL_SMALL_BODIES,
  ...SOLAR_SYSTEM_REGIONS,
];

// ─── The Sun ─────────────────────────────────────────────────────────────────
export const SUN = {
  id: 'sun',
  name: 'Sun',
  designation: 'Sol',
  objectType: 'Star',
  parentBody: null,
  diameter: 1392700,
  radius: 696340,
  mass: 1.989e30,
  density: 1.408,
  gravity: 274,
  escapeVelocity: 617.5,
  rotationPeriod: 609.12,
  rotationPeriodHours: 609.12,
  color: '#FFD700',
  glowColor: '#FFA500',
  classification: 'G-type Main Sequence Star',
  atmosphere: 'Plasma — H, He',
  temperature: '5,500°C (surface), 15,000,000°C (core)',
  description: 'The Sun is the star at the center of our Solar System. It contains 99.86% of the system\'s mass and provides the energy that sustains life on Earth through nuclear fusion.',
  facts: [
    'Contains 99.86% of the Solar System\'s mass',
    'Converts 600 million tons of hydrogen to helium every second',
    'Light takes 8 minutes 20 seconds to reach Earth',
    'Surface temperature: 5,500°C; core: 15,000,000°C',
    'About 4.6 billion years old, halfway through its main-sequence life',
  ],
};

// ─── Lookup functions ───────────────────────────────────────────────────────
export function getSolarSystemObjectById(id) {
  if (id === 'sun') return SUN;
  return ALL_SOLAR_SYSTEM_OBJECTS.find(o => o.id === id);
}

export function getMoonsOfParent(parentId) {
  return ALL_MOONS.filter(m => m.parentBody?.toLowerCase() === parentId.toLowerCase()
    || m.parentBody === parentId);
}

export function getObjectsByType(type) {
  return ALL_SOLAR_SYSTEM_OBJECTS.filter(o =>
    o.objectType?.toLowerCase().includes(type.toLowerCase()));
}

export function getObjectsByPopulation(population) {
  return ALL_SMALL_BODIES.filter(o =>
    o.population?.toLowerCase().includes(population.toLowerCase()));
}

// ─── Moon count by planet (dynamic — reflects current data) ──────────────────
export function getMoonCount(planetId) {
  const planet = getPlanetById(planetId);
  if (planet) return planet.moonCount;
  const dwarf = getDwarfPlanetById(planetId);
  if (dwarf) return dwarf.moonCount;
  return getMoonsOfParent(planetId).length;
}

// ─── Search across all solar system objects ──────────────────────────────────
export function searchSolarSystem(query) {
  if (!query || query.length < 1) return [];
  const q = query.toLowerCase().trim();

  const results = ALL_SOLAR_SYSTEM_OBJECTS.filter(obj => {
    const name = (obj.name || '').toLowerCase();
    const designation = (obj.designation || '').toLowerCase();
    const type = (obj.objectType || '').toLowerCase();
    const parent = (obj.parentBody || '').toLowerCase();
    const classification = (obj.classification || '').toLowerCase();
    const population = (obj.population || '').toLowerCase();

    return name.includes(q) ||
      designation.includes(q) ||
      type.includes(q) ||
      parent.includes(q) ||
      classification.includes(q) ||
      population.includes(q);
  });

  // Sort: exact name match first, then startsWith, then includes
  results.sort((a, b) => {
    const an = (a.name || '').toLowerCase();
    const bn = (b.name || '').toLowerCase();
    const aExact = an === q ? 0 : an.startsWith(q) ? 1 : 2;
    const bExact = bn === q ? 0 : bn.startsWith(q) ? 1 : 2;
    return aExact - bExact;
  });

  return results;
}

// ─── Moon classification filter options ──────────────────────────────────────
export const MOON_CLASSIFICATIONS = [
  { id: 'all', name: 'All Satellites' },
  { id: 'regular', name: 'Regular Satellites' },
  { id: 'irregular', name: 'Irregular Satellites' },
  { id: 'trojan', name: 'Trojan Satellites' },
  { id: 'shepherd', name: 'Shepherd Moons' },
  { id: 'ring', name: 'Ring Moons' },
  { id: 'co-orbital', name: 'Co-orbital Moons' },
  { id: 'ocean', name: 'Ocean Worlds' },
  { id: 'geologically', name: 'Potentially Geologically Active' },
];

export function filterMoonsByClassification(moons, classification) {
  if (!classification || classification === 'all') return moons;
  return moons.filter(m =>
    (m.classification || '').toLowerCase().includes(classification.toLowerCase()));
}

// ─── Re-exports for convenience ─────────────────────────────────────────────
export {
  PLANETS, DWARF_PLANETS,
  MAIN_BELT_ASTEROIDS, NEAR_EARTH_ASTEROIDS, JUPITERER_TROJANS,
  COMETS, TRANS_NEPTUNIAN_OBJECTS, CENTAURS,
  SOLAR_SYSTEM_REGIONS, SMALL_BODY_POPULATIONS,
};