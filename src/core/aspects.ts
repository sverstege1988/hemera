import { type Body, type Planet, lon, DAY } from './astro';

export const ASPECTS = [
  { angle: 0, name: 'samenstand', verb: 'staat op', hard: true },
  { angle: 60, name: 'sextiel', verb: 'steunt', hard: false },
  { angle: 90, name: 'vierkant', verb: 'botst met', hard: true },
  { angle: 120, name: 'driehoek', verb: 'steunt', hard: false },
  { angle: 180, name: 'oppositie', verb: 'staat tegenover', hard: true },
] as const;
export type AspectKind = (typeof ASPECTS)[number];

export type Aspect = {
  a: Body; b: Body | 'asc'; bNatal: boolean; kind: AspectKind;
  orb: number; limit: number; strength: number; applying: boolean;
  /** Alleen gevuld als om timing is gevraagd. exactAt is null als het aspect niet (meer) exact wordt. */
  exactAt?: Date | null; endsAt?: Date | null;
};

/** Klassieke marge: 3 graden, voor de Maan 13 (Antiochus, Porphyrius). */
export const orbLimit = (a: Body, b: Body | 'asc') => (a === 'moon' || b === 'moon' ? 13 : 3);

/** Verschil in graden, teruggebracht naar -180..180. */
export const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
/** Een aspect van 60, 90 of 120 graden kan aan twee kanten vallen; elk is een eigen afstand langs de dierenriem. */
export const offsetsOf = (k: AspectKind): number[] => (k.angle === 0 ? [0] : k.angle === 180 ? [180] : [k.angle, 360 - k.angle]);

/** Halveer naar het nulpunt van g tussen a en b (g wisselt daar van teken). */
export function bisect(g: (t: number) => number, a: number, b: number): number {
  const sa = g(a) > 0;
  for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if ((g(m) > 0) === sa) a = m; else b = m; }
  return (a + b) / 2;
}

type Target = { id: Body | 'asc'; natal: boolean; at: (t: Date) => number };

/** Zoek vooruit wanneer het aspect exact wordt (tekenwissel van het getekende verschil) en wanneer het de marge verlaat. */
function scan(a: Body, tgt: Target, off: number, limit: number, now: Date): { exactAt: Date | null; endsAt: Date | null } {
  const fast = a === 'moon' || (!tgt.natal && tgt.id === 'moon');
  const step = fast ? DAY / 24 : DAY / 2, maxSteps = fast ? 24 * 4 : 2 * 420;
  const g = (t: number) => wrap(lon(a, new Date(t)) - tgt.at(new Date(t)) - off);
  let prev = g(now.getTime()), exactAt: Date | null = null;
  for (let i = 1; i <= maxSteps; i++) {
    const t = now.getTime() + i * step, v = g(t);
    if (!exactAt && prev > 0 !== v > 0 && Math.abs(v - prev) < 90) exactAt = new Date(bisect(g, t - step, t));
    if (Math.abs(v) > limit) return { exactAt, endsAt: new Date(bisect((x) => Math.abs(g(x)) - limit, t - step, t)) };
    prev = v;
  }
  return { exactAt, endsAt: null };
}

/**
 * Aspecten van lopende planeten op vaste (radix) punten of op elkaar.
 * natal: lengtes van de radix; null = onderling tussen de lopende planeten.
 */
export function findAspects(bodies: readonly Body[], now: Date, natal: Partial<Record<Body | 'asc', number>> | null, timing = false, limitOf?: (a: Body) => number): Aspect[] {
  const out: Aspect[] = [];
  const soon = new Date(now.getTime() + DAY / 48);
  const targets: Target[] = natal
    ? (Object.entries(natal) as [Body | 'asc', number][]).map(([id, v]) => ({ id, natal: true, at: () => v }))
    : bodies.map((b) => ({ id: b, natal: false, at: (t: Date) => lon(b, t) }));
  bodies.forEach((a, i) => {
    targets.forEach((tgt, j) => {
      if (!natal && j <= i) return;
      // De klassieke marge, tenzij de aanroeper een eigen marge per lopende planeet meegeeft (de moderne leeswijze).
      const limit = limitOf ? limitOf(a) : natal ? (a === 'moon' ? 13 : 3) : orbLimit(a, tgt.id);
      for (const kind of ASPECTS) for (const off of offsetsOf(kind)) {
        const orb = Math.abs(wrap(lon(a, now) - tgt.at(now) - off));
        if (orb > limit) continue;
        const applying = Math.abs(wrap(lon(a, soon) - tgt.at(soon) - off)) < orb;
        const asp: Aspect = { a, b: tgt.id, bNatal: tgt.natal, kind, orb, limit, strength: 1 - orb / limit, applying };
        if (timing) Object.assign(asp, scan(a, tgt, off, limit, now));
        out.push(asp);
      }
    });
  });
  return out.sort((x, y) => y.strength - x.strength);
}

export type MoonNext = { planet: Planet; kind: AspectKind; at: Date; inSign: boolean } | null;

/**
 * De eerstvolgende exacte toenadering van de Maan tot een planeet.
 * Volgens Antiochus en Porphyrius loopt de Maan leeg (kenodromia) als zij binnen de volgende 30 graden
 * met geen enkele planeet een samenstand of aspect maakt, ongeacht de tekengrens. next is dan null.
 */
export function moonNext(now: Date): { next: MoonNext; leavesSignAt: Date } {
  const step = DAY / 48, t0 = now.getTime();
  const startLon = lon('moon', now), startSign = Math.floor(startLon / 30);
  const others: Planet[] = ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  const OFFS = [0, 60, 90, 120, 180, 240, 270, 300];
  const g = (p: Planet, off: number, t: number) => wrap(lon('moon', new Date(t)) - lon(p, new Date(t)) - off);
  const prev = new Map<string, number>();
  for (const p of others) for (const off of OFFS) prev.set(p + off, g(p, off, t0));
  let next: MoonNext = null, leaves: number | null = null, travelled = 0, lastLon = startLon;
  for (let i = 1; i < 48 * 4 && (travelled < 30 || leaves === null); i++) {
    const t = t0 + i * step, ml = lon('moon', new Date(t));
    travelled += ((ml - lastLon + 540) % 360) - 180; lastLon = ml;
    if (leaves === null && Math.floor(ml / 30) !== startSign) leaves = bisect((x) => (Math.floor(lon('moon', new Date(x)) / 30) === startSign ? -1 : 1), t - step, t);
    if (next || travelled > 30) continue;
    let best: { at: number; p: Planet; off: number } | null = null;
    for (const p of others) for (const off of OFFS) {
      const v = g(p, off, t), was = prev.get(p + off)!;
      // De Maan haalt elke planeet in: het getekende verschil gaat bij een exact aspect van negatief naar positief.
      if (was < 0 && v >= 0 && v - was < 20) { const at = bisect((x) => g(p, off, x), t - step, t); if (!best || at < best.at) best = { at, p, off }; }
      prev.set(p + off, v);
    }
    if (best) {
      const angle = Math.min(best.off, 360 - best.off);
      next = { planet: best.p, kind: ASPECTS.find((k) => k.angle === angle)!, at: new Date(best.at), inSign: leaves === null || best.at < leaves };
    }
  }
  return { next, leavesSignAt: new Date(leaves ?? t0 + 3 * DAY) };
}
