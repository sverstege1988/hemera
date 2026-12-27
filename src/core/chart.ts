import { PLANETS, OUTER, type Planet, type Outer, lon, speed, angles, meanNode, moonPhaseAngle, norm, sep } from './astro';
import { zonedToUtc } from './tz';
import { RULER, signOf, dignities, dignityScore, type Dignity } from './zodiac';

export type Profile = {
  id: string; name: string;
  date: string;          // JJJJ-MM-DD
  time: string | null;   // UU:MM, null = onbekend
  place: string; lat: number; lng: number; tz: string;
  /** Code van de ochtendlezing voor dit profiel; leeg = geen lezing. */
  readingCode?: string;
};

export type Chart = {
  profile: Profile; utc: Date; timeKnown: boolean;
  lons: Record<Planet, number>; retro: Record<Planet, boolean>; outer: Record<Outer, number>; outerRetro: Record<Outer, boolean>;
  asc: number | null; mc: number | null; ascSign: number | null;
  isDay: boolean;
  /** Weldoener van de secte, boosdoener buiten de secte, en de mildere boosdoener. */
  sectBenefic: Planet; contraryMalefic: Planet; sectMalefic: Planet;
  fortune: number | null; spirit: number | null;
  node: number; phase: number;
  dign: Record<Planet, Dignity[]>; score: Record<Planet, number>;
  underBeams: Record<Planet, boolean>;
};

export function profileUtc(p: Profile): Date {
  const [y, m, d] = p.date.split('-').map(Number);
  const [h, min] = (p.time ?? '12:00').split(':').map(Number);
  return zonedToUtc(y, m, d, h, min, p.tz);
}

/** Plaats (1-12) van een lengte, geteld in hele tekens vanaf het rijzende teken. */
export const houseOf = (chart: Chart, l: number): number | null => (chart.ascSign === null ? null : ((signOf(l) - chart.ascSign + 12) % 12) + 1);

export function computeChart(profile: Profile): Chart {
  const utc = profileUtc(profile), timeKnown = profile.time !== null;
  const lons = {} as Record<Planet, number>, retro = {} as Record<Planet, boolean>;
  for (const p of PLANETS) { lons[p] = lon(p, utc); retro[p] = p !== 'sun' && p !== 'moon' && speed(p, utc) < 0; }
  const outer = {} as Record<Outer, number>, outerRetro = {} as Record<Outer, boolean>;
  for (const p of OUTER) { outer[p] = lon(p, utc); outerRetro[p] = speed(p, utc) < 0; }
  const ang = timeKnown ? angles(utc, profile.lat, profile.lng) : null;
  // Zonder geboortetijd is de secte niet te bepalen; de app rekent dan als daggeboorte en zegt dat erbij.
  const asc = ang?.asc ?? null;
  // Dag als de Zon boven de as ascendant-descendant staat; zo volgt de secte dezelfde horizon als de ascendant.
  const isDay = asc === null ? true : norm(lons.sun - asc) >= 180;
  const fortune = asc === null ? null : norm(isDay ? asc + lons.moon - lons.sun : asc + lons.sun - lons.moon);
  const spirit = asc === null ? null : norm(isDay ? asc + lons.sun - lons.moon : asc + lons.moon - lons.sun);
  const dign = {} as Record<Planet, Dignity[]>, score = {} as Record<Planet, number>, underBeams = {} as Record<Planet, boolean>;
  for (const p of PLANETS) {
    dign[p] = dignities(p, lons[p]);
    score[p] = dignityScore(dign[p]);
    underBeams[p] = p !== 'sun' && sep(lons[p], lons.sun) < 15;
  }
  return {
    profile, utc, timeKnown, lons, retro, outer, outerRetro,
    asc, mc: ang?.mc ?? null, ascSign: asc === null ? null : signOf(asc), isDay,
    sectBenefic: isDay ? 'jupiter' : 'venus', contraryMalefic: isDay ? 'mars' : 'saturn', sectMalefic: isDay ? 'saturn' : 'mars',
    fortune, spirit, node: meanNode(utc), phase: moonPhaseAngle(utc), dign, score, underBeams,
  };
}

export const ascLord = (c: Chart): Planet | null => (c.ascSign === null ? null : RULER[c.ascSign]);

/** Willekeurige code waarmee een ochtendlezing aan een profiel wordt gekoppeld; zegt niets over de geboortegegevens. */
export function randomCode(): string {
  const b = new Uint8Array(8); crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}
