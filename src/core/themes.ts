import { lon, DAY, type Body } from './astro';
import type { Chart } from './chart';
import { modernChart, slowPasses, type Point, type Pass } from './modern';
import { profection } from './timelords';
import { houseOf } from './chart';
import { THEME_PASS, THEME_HOUSE, THEME_YEAR, THEME_PASS_K, THEME_PLACE, type ThemeKey, type ThemeTone } from '../texts/themes';

export type ThemeItem = {
  theme: ThemeKey; tone: ThemeTone; text: string; source: 'modern' | 'klassiek';
  /** Wat het is, in woorden: 'Saturnus vierkant je Maan', 'Jupiter door je 10e huis', 'Je jaar staat in je 12e plaats'. */
  what: { kind: 'pass'; pass: Pass } | { kind: 'house'; body: Body; house: number } | { kind: 'place'; body: Body; house: number } | { kind: 'year'; house: number; next: boolean };
  /** Begin en eind van de periode; null = al bezig bij het begin, of loopt door na de twee jaar die we overzien. */
  start: Date | null; end: Date | null; exact: Date[];
  weight: number; active: boolean;
};
export type Themes = { items: ThemeItem[]; horizon: Date };

const HARD = (a: number) => a === 0 || a === 90 || a === 180;
const SLOW_W: Partial<Record<Body, number>> = { jupiter: 0.6, saturn: 0.85, uranus: 0.9, neptune: 0.9, pluto: 1 };

/** Bij welk levensthema een trage doorgang hoort, of null als hij voor dit overzicht te klein is. */
export function themeOfPass(mover: Body, target: Point, angle: number): { theme: ThemeKey; tone: ThemeTone; text: string } | null {
  // Jupiter telt alleen waar hij meegaat (samenstand, sextiel, driehoek); de anderen: hard is samenstand, vierkant en oppositie.
  const soft = mover === 'jupiter' ? angle === 0 || angle === 60 || angle === 120 : !HARD(angle);
  if (mover === target) {
    const k = `${mover}|${angle}`;
    return THEME_PASS[k] ?? (mover === 'saturn' && angle !== 0 && HARD(angle) ? THEME_PASS['saturn|toets'] : mover === 'uranus' && angle === 90 ? THEME_PASS['uranus|toets'] : null);
  }
  if (mover === 'saturn' && target === 'mc' && angle === 0) return THEME_PASS['saturn|top'];
  return THEME_PASS[`${mover}|${soft ? 's' : 'h'}|${target}`] ?? null;
}

const cache = new Map<string, Themes>();

/**
 * De periodes van je leven voor de komende twee jaar, per thema. Twee bronnen naast elkaar: de moderne (trage planeten
 * op de graad en door de huizen) en de klassieke (de plaats van je jaar). Geen optelsom: elke regel staat op zichzelf.
 */
export function lifeThemes(c: Chart, now: Date, dayKey: string): Themes {
  const pr = c.profile, key = [pr.date, pr.time, pr.lat, pr.lng, pr.tz, dayKey].join('|');
  const hit = cache.get(key); if (hit) return hit;
  const m = modernChart(c), horizon = new Date(now.getTime() + 730 * DAY), items: ThemeItem[] = [];
  const t0 = now.getTime();

  for (const p of slowPasses(c, m, now, horizon)) {
    const th = themeOfPass(p.mover, p.target, p.kind.angle); if (!th) continue;
    // Tussen twee rondes staat het aspect buiten de marge: 'speelt nu' geldt alleen binnen een ronde.
    const cur = p.rounds.find((r) => (!r.start || r.start.getTime() <= t0) && (!r.end || r.end.getTime() > t0));
    const nxt = p.rounds.find((r) => r.start && r.start.getTime() > t0);
    if (!cur && !nxt) continue;
    const start = cur ? cur.start : nxt!.start, end = cur ? cur.end : p.rounds[p.rounds.length - 1].end;
    const core = p.target === 'sun' || p.target === 'moon' || p.target === 'asc' || p.target === 'mc' || p.mover === p.target ? 1 : 0.8;
    items.push({ ...th, source: 'modern', what: { kind: 'pass', pass: p }, start, end, exact: p.exact, weight: (SLOW_W[p.mover] ?? 0.5) * core * (p.kind.angle === 60 ? 0.75 : 1), active: !!cur });
  }

  if (m.cusps) for (const body of ['jupiter', 'saturn', 'uranus'] as Body[]) {
    // Het huis van de planeet om de drie dagen. Een regel loopt van de eerste binnenkomst tot het definitieve vertrek
    // binnen de twee jaar: loopt de planeet onderweg terug naar het vorige huis, dan overlappen de twee regels.
    const day0 = Math.floor(t0 / DAY) * DAY, segs: { house: number; from: number; to: number }[] = [];
    for (let t = day0; t <= horizon.getTime(); t += 3 * DAY) {
      const h = m.house(lon(body, new Date(t)))!;
      const same = segs.find((s) => s.house === h);
      if (same) same.to = t; else segs.push({ house: h, from: t, to: t });
    }
    for (const s of segs) {
      const th = THEME_HOUSE[`${body}|${s.house}`]; if (!th || s.to - s.from < 20 * DAY) continue;
      const open = m.house(lon(body, now)) === s.house, runs = s.to >= horizon.getTime() - 3 * DAY;
      items.push({ ...th, source: 'modern', what: { kind: 'house', body, house: s.house }, start: open ? null : new Date(s.from), end: runs ? null : new Date(s.to), exact: [], weight: (SLOW_W[body] ?? 0.5) * 0.7, active: open });
    }
  }

  // Klassiek: Jupiter en Saturnus over de zeven geboortestanden en de ascendant, binnen drie graden.
  const OLD = new Set<string>(['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'asc']);
  for (const p of slowPasses(c, m, now, horizon, ['jupiter', 'saturn'], 3)) {
    if (!OLD.has(p.target)) continue;
    const a = p.kind.angle, soft = p.mover === 'jupiter' ? a === 0 || a === 60 || a === 120 : !HARD(a);
    // Een planeet op haar eigen geboortestand telt alleen bij de terugkeer zelf.
    const th = p.mover === p.target ? (a === 0 ? THEME_PASS_K[`${p.mover}|0`] : undefined) : THEME_PASS_K[`${p.mover}|${soft ? 's' : 'h'}|${p.target}`]; if (!th) continue;
    if (p.mover === 'jupiter' && !soft) continue;
    const cur = p.rounds.find((r) => (!r.start || r.start.getTime() <= t0) && (!r.end || r.end.getTime() > t0));
    const nxt = p.rounds.find((r) => r.start && r.start.getTime() > t0);
    if (!cur && !nxt) continue;
    const start = cur ? cur.start : nxt!.start, end = cur ? cur.end : p.rounds[p.rounds.length - 1].end;
    items.push({ ...th, source: 'klassiek', what: { kind: 'pass', pass: p }, start, end, exact: p.exact, weight: (p.mover === 'saturn' ? 0.85 : 0.65) * (a === 60 ? 0.75 : 1), active: !!cur });
  }
  // Klassiek: Jupiter en Saturnus door de plaatsen, geteld in hele tekens vanaf je rijzende teken.
  if (c.ascSign !== null) for (const body of ['jupiter', 'saturn'] as Body[]) {
    const day0 = Math.floor(t0 / DAY) * DAY, segs: { house: number; from: number; to: number }[] = [];
    for (let t = day0; t <= horizon.getTime(); t += 3 * DAY) {
      const h = houseOf(c, lon(body, new Date(t)))!;
      const same = segs.find((x) => x.house === h);
      if (same) same.to = t; else segs.push({ house: h, from: t, to: t });
    }
    for (const x of segs) {
      const th = THEME_PLACE[`${body}|${x.house}`]; if (!th || x.to - x.from < 20 * DAY) continue;
      const open = houseOf(c, lon(body, now)) === x.house, runs = x.to >= horizon.getTime() - 3 * DAY;
      items.push({ ...th, source: 'klassiek', what: { kind: 'place', body, house: x.house }, start: open ? null : new Date(x.from), end: runs ? null : new Date(x.to), exact: [], weight: body === 'saturn' ? 0.6 : 0.5, active: open });
    }
  }

  // Klassiek: de plaats waar je jaar in staat (jaarprofectie), dit levensjaar en het volgende.
  const pf = profection(c, now);
  if (pf.yearHouse) for (const next of [false, true]) {
    const house = next ? (pf.yearHouse % 12) + 1 : pf.yearHouse, th = THEME_YEAR[house]; if (!th) continue;
    const start = next ? pf.yearEnd : null, end = next ? profection(c, new Date(pf.yearEnd.getTime() + DAY)).yearEnd : pf.yearEnd;
    if (next && start!.getTime() > horizon.getTime()) continue;
    items.push({ ...th, source: 'klassiek', what: { kind: 'year', house, next }, start, end, exact: [], weight: 0.75, active: !next });
  }

  items.sort((a, b) => Number(b.active) - Number(a.active) || (a.active ? b.weight - a.weight : (a.start?.getTime() ?? 0) - (b.start?.getTime() ?? 0)));
  const out = { items, horizon };
  if (cache.size > 6) cache.clear(); cache.set(key, out);
  return out;
}
