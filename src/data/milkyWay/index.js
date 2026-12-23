// Milky Way Expansion — Central index for all new galactic objects
// Aggregates all new data files and provides unified search/lookup

import { GALACTIC_REGIONS } from './galacticRegions';
import { ADDITIONAL_STARS } from './stars';
import { ADDITIONAL_EXOPLANETS } from './exoplanets';
import { ADDITIONAL_STAR_CLUSTERS } from './starClusters';
import { ADDITIONAL_NEBULAE } from './nebulae';
import { ADDITIONAL_BLACK_HOLES } from './blackHoles';
import { PULSARS_AND_NEUTRON_STARS } from './pulsars';
import { MAGNETARS } from './magnetars';
import { ISOLATED_NEUTRON_STARS } from './neutronStars';
import { SUPERNOVA_REMNANTS } from './supernovaRemnants';

// Re-export all collections
export {
  GALACTIC_REGIONS,
  ADDITIONAL_STARS,
  ADDITIONAL_EXOPLANETS,
  ADDITIONAL_STAR_CLUSTERS,
  ADDITIONAL_NEBULAE,
  ADDITIONAL_BLACK_HOLES,
  PULSARS_AND_NEUTRON_STARS,
  MAGNETARS,
  ISOLATED_NEUTRON_STARS,
  SUPERNOVA_REMNANTS,
};

// All new Milky Way objects merged into a single array for the scene renderer
// Each object gets a `galacticRegion` field linking it to its parent region
export const MILKY_WAY_OBJECTS = [
  ...GALACTIC_REGIONS.map(r => ({ ...r, _source: 'region' })),
  ...ADDITIONAL_STARS.map(s => ({ ...s, _source: 'star' })),
  ...ADDITIONAL_EXOPLANETS.map(p => ({ ...p, _source: 'exoplanet' })),
  ...ADDITIONAL_STAR_CLUSTERS.map(c => ({ ...c, _source: 'cluster' })),
  ...ADDITIONAL_NEBULAE.map(n => ({ ...n, _source: 'nebula' })),
  ...ADDITIONAL_BLACK_HOLES.map(b => ({ ...b, _source: 'blackhole' })),
  ...PULSARS_AND_NEUTRON_STARS.map(p => ({ ...p, _source: 'pulsar' })),
  ...MAGNETARS.map(m => ({ ...m, _source: 'magnetar' })),
  ...ISOLATED_NEUTRON_STARS.map(n => ({ ...n, _source: 'neutron_star' })),
  ...SUPERNOVA_REMNANTS.map(s => ({ ...s, _source: 'snr' })),
];

// Unified search across all new Milky Way data
export const searchMilkyWay = (query) => {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const normalQ = q.replace(/[-\s]/g, '');
  return MILKY_WAY_OBJECTS.filter(obj => {
    const name = obj.name.toLowerCase().replace(/[-\s]/g, '');
    return name.includes(normalQ) ||
      obj.name.toLowerCase().includes(q) ||
      obj.type?.toLowerCase().includes(q) ||
      obj.subtype?.toLowerCase().includes(q) ||
      obj.constellation?.toLowerCase().includes(q) ||
      obj.galacticRegion?.toLowerCase().includes(q);
  }).slice(0, 15);
};

// Find by ID across all new data
export const findMilkyWayObject = (id) => MILKY_WAY_OBJECTS.find(o => o.id === id);

// Get objects by galactic region
export const getObjectsByRegion = (regionId) =>
  MILKY_WAY_OBJECTS.filter(o => o.galacticRegion === regionId);

// Get all objects by source type
export const getObjectsBySource = (source) =>
  MILKY_WAY_OBJECTS.filter(o => o._source === source);

// Count total new objects
export const getMilkyWayObjectCount = () => MILKY_WAY_OBJECTS.length;