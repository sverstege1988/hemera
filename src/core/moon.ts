import * as A from 'astronomy-engine';
import { lon, moonPhaseAngle, DAY } from './astro';
import { bisect } from './aspects';
import { signOf } from './zodiac';

export type MoonPoint = { at: Date; lon: number; sign: number };
export type Lunation = {
  /** Nieuwe Maan waarmee de lopende cyclus begon, de vier hoofdmomenten, en de volgende Nieuwe Maan. */
  newMoon: MoonPoint; firstQuarter: MoonPoint; fullMoon: MoonPoint; lastQuarter: MoonPoint; nextNew: MoonPoint;
  /** Hoek Zon-Maan nu (0 = nieuw, 180 = vol), dag van de cyclus (1 = de dag van de Nieuwe Maan), verlicht deel 0..1. */
  angle: number; day: number; lit: number; phase: number; waxing: boolean;
  /** Binnen 15 graden van de Zon: de Maan is niet te zien. */
  underBeams: boolean;
  /** Tekenwissels van de Maan van nu tot de volgende Nieuwe Maan; het eerste item is het teken waarin zij nu staat. */
  signs: { from: Date; sign: number }[];
};

/** Acht fasen van elk 45 graden. */
export const phaseIndex = (angle: number) => Math.floor((((angle % 360) + 360) % 360) / 45);

const point = (at: Date): MoonPoint => { const l = lon('moon', at); return { at, lon: l, sign: signOf(l) }; };
function search(phase: number, from: Date): Date {
  const hit = A.SearchMoonPhase(phase, from, 40);
  if (!hit) throw new Error('maanfase niet gevonden');
  return hit.date;
}

/** De maancyclus waarin `date` valt. */
export function lunation(date: Date): Lunation {
  // De vorige Nieuwe Maan: zoek vanaf ruim een cyclus terug en neem de laatste die niet na `date` valt.
  let prev = search(0, new Date(date.getTime() - 31 * DAY));
  for (;;) { const nxt = search(0, new Date(prev.getTime() + DAY)); if (nxt.getTime() > date.getTime()) break; prev = nxt; }
  const nextNew = search(0, new Date(prev.getTime() + DAY));
  // De grenzen komen uit een andere rekenroute dan de hoek en verschillen een halve minuut. Vlak voor de volgende
  // Nieuwe Maan hoort de hoek dus bij het einde van de cyclus, vlak erna bij het begin.
  let angle = moonPhaseAngle(date);
  if (angle < 1 && nextNew.getTime() - date.getTime() < 3600000) angle = 359.999;
  if (angle > 359 && date.getTime() - prev.getTime() < 3600000) angle = 0;
  const signs: Lunation['signs'] = [];
  let cur = signOf(lon('moon', date)); signs.push({ from: date, sign: cur });
  for (let t = date.getTime() + DAY / 12; t <= nextNew.getTime() + DAY / 12; t += DAY / 12) {
    const s = signOf(lon('moon', new Date(t)));
    if (s !== cur) { const held = cur; signs.push({ from: new Date(bisect((x) => (signOf(lon('moon', new Date(x))) === held ? -1 : 1), t - DAY / 12, t)), sign: s }); cur = s; }
  }
  return {
    newMoon: point(prev), firstQuarter: point(search(90, prev)), fullMoon: point(search(180, prev)), lastQuarter: point(search(270, prev)), nextNew: point(nextNew),
    angle, day: Math.floor((date.getTime() - prev.getTime()) / DAY) + 1, lit: (1 - Math.cos((angle * Math.PI) / 180)) / 2,
    phase: phaseIndex(angle), waxing: angle < 180, underBeams: angle < 15 || angle > 345, signs: signs.filter((s) => s.from.getTime() <= nextNew.getTime()),
  };
}
