import type { Planet } from './astro';

export const SIGNS = ['Ram', 'Stier', 'Tweelingen', 'Kreeft', 'Leeuw', 'Maagd', 'Weegschaal', 'Schorpioen', 'Boogschutter', 'Steenbok', 'Waterman', 'Vissen'];
export const SIGN_GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map((g) => g + '\uFE0E');
export const ELEMENT = ['vuur', 'aarde', 'lucht', 'water'];
export const SIGN_DATES = ['21 mrt – 19 apr', '20 apr – 20 mei', '21 mei – 20 jun', '21 jun – 22 jul', '23 jul – 22 aug', '23 aug – 22 sep', '23 sep – 22 okt', '23 okt – 21 nov', '22 nov – 21 dec', '22 dec – 19 jan', '20 jan – 18 feb', '19 feb – 20 mrt'];

/** Klassieke heersers (domicilie). */
export const RULER: Planet[] = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
/** Teken van verhoging per planeet. */
export const EXALT: Record<Planet, number> = { sun: 0, moon: 1, mercury: 5, venus: 11, mars: 9, jupiter: 3, saturn: 6 };
/** Tripliciteitsheren volgens Dorotheus: [dag, nacht, deelgenoot] per element. */
export const TRIPLICITY: Planet[][] = [['sun', 'jupiter', 'saturn'], ['venus', 'moon', 'mars'], ['saturn', 'mercury', 'jupiter'], ['venus', 'mars', 'moon']];
/** Egyptische termen: [planeet, eindgraad] per teken. */
export const BOUNDS: [Planet, number][][] = [
  [['jupiter', 6], ['venus', 12], ['mercury', 20], ['mars', 25], ['saturn', 30]],
  [['venus', 8], ['mercury', 14], ['jupiter', 22], ['saturn', 27], ['mars', 30]],
  [['mercury', 6], ['jupiter', 12], ['venus', 17], ['mars', 24], ['saturn', 30]],
  [['mars', 7], ['venus', 13], ['mercury', 19], ['jupiter', 26], ['saturn', 30]],
  [['jupiter', 6], ['venus', 11], ['saturn', 18], ['mercury', 24], ['mars', 30]],
  [['mercury', 7], ['venus', 17], ['jupiter', 21], ['mars', 28], ['saturn', 30]],
  [['saturn', 6], ['mercury', 14], ['jupiter', 21], ['venus', 28], ['mars', 30]],
  [['mars', 7], ['venus', 11], ['mercury', 19], ['jupiter', 24], ['saturn', 30]],
  [['jupiter', 12], ['venus', 17], ['mercury', 21], ['saturn', 26], ['mars', 30]],
  [['mercury', 7], ['jupiter', 14], ['venus', 22], ['saturn', 26], ['mars', 30]],
  [['mercury', 7], ['venus', 13], ['jupiter', 20], ['mars', 25], ['saturn', 30]],
  [['venus', 12], ['jupiter', 16], ['mercury', 19], ['mars', 28], ['saturn', 30]],
];
const CHALDEAN: Planet[] = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon'];
export const CHALDEAN_ORDER = CHALDEAN;

export const signOf = (lon: number) => Math.floor((((lon % 360) + 360) % 360) / 30);
export const degIn = (lon: number) => (((lon % 360) + 360) % 360) % 30;
export const boundLord = (lon: number): Planet => BOUNDS[signOf(lon)].find(([, end]) => degIn(lon) < end)![0];
/** Decaan (gezicht): Chaldeeuwse volgorde, beginnend met Mars op 0° Ram. */
export const decanLord = (lon: number): Planet => CHALDEAN[(2 + Math.floor((((lon % 360) + 360) % 360) / 10)) % 7];

export type Dignity = 'domicilie' | 'verhoging' | 'tripliciteit' | 'termen' | 'decaan' | 'ballingschap' | 'val';
export function dignities(p: Planet, lon: number): Dignity[] {
  const s = signOf(lon), out: Dignity[] = [];
  if (RULER[s] === p) out.push('domicilie');
  if (EXALT[p] === s) out.push('verhoging');
  // Alle drie de heren van de driehoek hebben er waardigheid; dag of nacht bepaalt alleen wie de eerste is.
  if (TRIPLICITY[s % 4].includes(p)) out.push('tripliciteit');
  if (boundLord(lon) === p) out.push('termen');
  if (decanLord(lon) === p) out.push('decaan');
  if (RULER[(s + 6) % 12] === p) out.push('ballingschap');
  if (EXALT[p] === (s + 6) % 12) out.push('val');
  return out;
}
/** Grove sterktescore: positief is sterk, negatief is verzwakt. */
export function dignityScore(d: Dignity[]): number {
  const w: Record<Dignity, number> = { domicilie: 5, verhoging: 4, tripliciteit: 3, termen: 2, decaan: 1, ballingschap: -5, val: -4 };
  return d.reduce((a, x) => a + w[x], 0);
}

export const fmtLon = (lon: number, minutes = true) => {
  const d = degIn(lon), deg = Math.floor(d), min = Math.floor((d - deg) * 60);
  return minutes ? `${deg}°${String(min).padStart(2, '0')}′ ${SIGNS[signOf(lon)]}` : `${deg}° ${SIGNS[signOf(lon)]}`;
};
