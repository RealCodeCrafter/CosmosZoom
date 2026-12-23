import { findObjectById } from './cosmicObjects';
import { STAR_SYSTEM_OBJECTS } from './starSystems';
import { EXOPLANETS } from './exoplanets';
import { findMilkyWayObject } from './milkyWay';
import { EXTREME_PHENOMENA } from './extremePhenomena';
import { getSolarSystemObjectById } from './solarSystem';

export function findCatalogObject(id) {
  const cosmic = findObjectById(id);
  if (cosmic) return cosmic;
  const star = STAR_SYSTEM_OBJECTS.find(o => o.id === id);
  if (star) return star;
  const exo = EXOPLANETS.find(o => o.id === id);
  if (exo) return exo;
  const extreme = EXTREME_PHENOMENA.find(o => o.id === id);
  if (extreme) return extreme;
  return findMilkyWayObject(id) || getSolarSystemObjectById(id) || null;
}
