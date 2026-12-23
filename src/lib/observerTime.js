import { dateToJD, sunPosition, lst, equatorialToHorizontal } from './skyAstronomy.js';

const minute = 60000;
const day = 86400000;
const clocks = new Map();

function clock(zone) {
  if (!clocks.has(zone)) clocks.set(zone, new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }));
  return clocks.get(zone);
}

export function localInput(date, zone) {
  const p = Object.fromEntries(clock(zone).formatToParts(date).map(part => [part.type, part.value]));
  return p.year + '-' + p.month + '-' + p.day + 'T' + p.hour + ':' + p.minute;
}

// Resolve wall time with the UTC offset at that instant, including DST.
export function fromLocalInput(value, zone) {
  const wall = Date.parse(value + ':00Z');
  if (!Number.isFinite(wall)) return null;
  let utc = wall;
  for (let i = 0; i < 3; i++) {
    const at = localInput(new Date(utc), zone);
    if (at === value) return new Date(utc);
    utc += wall - Date.parse(at + ':00Z');
  }
  return null; // Nonexistent local time during a DST transition.
}

export function sunRiseSet(date, location) {
  const zone = location.timeZone;
  const dateString = localInput(date, zone).slice(0, 10);
  const next = new Date(Date.parse(dateString + 'T00:00Z') + day).toISOString().slice(0, 10);
  const start = +fromLocalInput(dateString + 'T00:00', zone);
  const end = +fromLocalInput(next + 'T00:00', zone);
  function altitude(ms) {
    const jd = dateToJD(new Date(ms));
    const sun = sunPosition(jd);
    return equatorialToHorizontal(sun.ra, sun.dec, location.lat, lst(jd, location.lon)).alt + 0.833;
  }
  let rise = null, set = null, previous = altitude(start);
  for (let t = start + 5 * minute; t <= end; t += 5 * minute) {
    const current = altitude(t);
    if ((previous < 0) !== (current < 0)) {
      const at = new Date(t - 5 * minute * current / (current - previous));
      if (current > previous) rise = at;
      else set = at;
    }
    previous = current;
  }
  return { rise, set };
}
