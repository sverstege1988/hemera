import * as A from 'astronomy-engine';

export const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'] as const;
export const OUTER = ['uranus', 'neptune', 'pluto'] as const;
export type Planet = (typeof PLANETS)[number];
export type Outer = (typeof OUTER)[number];
export type Body = Planet | Outer;

const BODY: Record<Body, A.Body> = {
  sun: A.Body.Sun, moon: A.Body.Moon, mercury: A.Body.Mercury, venus: A.Body.Venus, mars: A.Body.Mars,
  jupiter: A.Body.Jupiter, saturn: A.Body.Saturn, uranus: A.Body.Uranus, neptune: A.Body.Neptune, pluto: A.Body.Pluto,
};

export const DAY = 86400000;
export const norm = (x: number) => ((x % 360) + 360) % 360;
/** Kortste afstand tussen twee lengtes, 0..180. */
export const sep = (a: number, b: number) => { const d = Math.abs(norm(a) - norm(b)); return d > 180 ? 360 - d : d; };

const cache = new Map<string, number>();
/** Schijnbare geocentrische ecliptische lengte van de datum (tropisch), in graden. */
export function lon(body: Body, date: Date): number {
  const key = body + date.getTime();
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const t = A.MakeTime(date);
  let v: number;
  if (body === 'sun') v = A.SunPosition(t).elon;
  else if (body === 'moon') v = A.EclipticGeoMoon(t).lon;
  else v = A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t), A.GeoVector(BODY[body], t, true))).lon;
  v = norm(v);
  if (cache.size > 60000) cache.clear();
  cache.set(key, v);
  return v;
}

/** Snelheid in graden per dag; negatief is teruglopend. */
export function speed(body: Body, date: Date): number {
  const h = 3600000;
  const a = lon(body, new Date(date.getTime() - h)), b = lon(body, new Date(date.getTime() + h));
  return (((b - a + 540) % 360) - 180) * 12;
}

export function lons<T extends Body>(bodies: readonly T[], date: Date): Record<T, number> {
  const o = {} as Record<T, number>;
  for (const b of bodies) o[b] = lon(b, date);
  return o;
}

/** Ascendant en midhemel uit de plaatselijke sterrentijd. */
export function angles(date: Date, lat: number, lng: number): { asc: number; mc: number } {
  const t = A.MakeTime(date);
  const ramc = (norm(A.SiderealTime(t) * 15 + lng) * Math.PI) / 180;
  const eps = (A.e_tilt(t).tobl * Math.PI) / 180, phi = (lat * Math.PI) / 180;
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)));
  const mc = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps));
  return { asc: norm((asc * 180) / Math.PI), mc: norm((mc * 180) / Math.PI) };
}

export function sunAltitude(date: Date, lat: number, lng: number): number {
  const obs = new A.Observer(lat, lng, 0);
  const eq = A.Equator(A.Body.Sun, date, obs, true, true);
  return A.Horizon(date, obs, eq.ra, eq.dec, 'normal').altitude;
}

/** Zonsopkomst en -ondergang na het gegeven moment; null boven de poolcirkel. */
export function sunEvent(after: Date, lat: number, lng: number, direction: 1 | -1): Date | null {
  const r = A.SearchRiseSet(A.Body.Sun, new A.Observer(lat, lng, 0), direction, after, 2);
  return r ? r.date : null;
}

/** Gemiddelde noordelijke maansknoop. */
export function meanNode(date: Date): number {
  const T = (date.getTime() / DAY + 2440587.5 - 2451545.0) / 36525;
  return norm(125.04452 - 1934.136261 * T);
}

/** Hoek Zon-Maan, 0 = nieuwe maan, 180 = volle maan. */
export const moonPhaseAngle = (date: Date) => norm(lon('moon', date) - lon('sun', date));
