import { type Planet, lon, DAY } from './astro';
import { type Chart, houseOf } from './chart';
import { profection, releasing, type Releasing } from './timelords';
import { transitWindows, type LongEvent } from './longterm';
import { RULER, signOf } from './zodiac';
import { zonedToUtc } from './tz';

export type YearRating = 'gunstig' | 'gemengd' | 'zwaar';
export type YearRow = {
  age: number; start: Date; end: Date; current: boolean;
  sign: number; house: number | null; lord: Planet;
  rating: YearRating; points: number; reasons: string[];
  /** Tekens waar Jupiter en Saturnus dit levensjaar doorheen lopen, met de plaats in de radix. */
  jupiter: { sign: number; house: number | null }[]; saturn: { sign: number; house: number | null }[];
  jupiterInYear: boolean; saturnInYear: boolean;
  /** Doorgangen van Jupiter en Saturnus die duidelijk steun of tegenwind geven, per aspect samengenomen. */
  events: { title: string; plain: string; quality: LongEvent['quality']; extra: boolean; first: Date; last: Date; times: number }[];
};
export type Chapter = Releasing & { current: boolean };

const GOOD_HOUSES = [1, 4, 5, 7, 9, 10, 11], HARD_HOUSES = [6, 8, 12];

/**
 * Hoe de planeet van een jaar ervoor staat in de radix: waardigheid, secte en de plaats waar zij staat.
 * De punten zijn een keuze van de app; de bronnen geven de overwegingen, geen cijfers.
 */
export function rateLord(chart: Chart, lord: Planet): { rating: YearRating; points: number; reasons: string[] } {
  const reasons: string[] = [];
  let pts = 0;
  // Zonder geboortetijd kan de Maan een half teken verder staan: haar waardigheid en zichtbaarheid zijn dan niet te beoordelen.
  const unsure = lord === 'moon' && !chart.timeKnown;
  const d = unsure ? 0 : chart.score[lord];
  if (unsure) reasons.push('is zonder geboortetijd niet goed te beoordelen');
  if (d >= 4) { pts += 2; reasons.push('staat in je radix sterk'); }
  else if (d <= -4) { pts -= 2; reasons.push('staat in je radix zwak'); }
  else if (d > 0) { pts += 1; reasons.push('heeft in je radix enige waardigheid'); }
  else if (d < 0) { pts -= 1; reasons.push('is in je radix licht verzwakt'); }
  // Aard en secte samen: de weldoener van de secte telt als één overweging van anderhalf punt, niet als twee losse.
  const sectBen = chart.timeKnown && lord === chart.sectBenefic, contrary = chart.timeKnown && lord === chart.contraryMalefic, sectMal = chart.timeKnown && lord === chart.sectMalefic;
  if (sectBen) { pts += 1.5; reasons.push('is je grootste weldoener'); }
  else if (lord === 'jupiter' || lord === 'venus') { pts += 1; reasons.push('is van nature een weldoener'); }
  if (contrary) { pts -= 1.5; reasons.push('is voor jou de lastigste planeet'); }
  else if (sectMal) { pts -= 0.5; reasons.push('is een boosdoener die bij jou milder werkt dan gewoonlijk'); }
  else if (lord === 'mars' || lord === 'saturn') { pts -= 1; reasons.push('is van nature een boosdoener'); }
  if (chart.timeKnown) {
    const h = houseOf(chart, chart.lons[lord]);
    if (h && GOOD_HOUSES.includes(h)) { pts += 1; reasons.push(`staat in een werkzame plaats (de ${h}e)`); }
    if (h && HARD_HOUSES.includes(h)) { pts -= 1; reasons.push(`staat in een moeilijke plaats (de ${h}e)`); }
  }
  if (!unsure && chart.underBeams[lord]) { pts -= 0.5; reasons.push('stond bij je geboorte onder de stralen'); }
  return { rating: pts >= 2 ? 'gunstig' : pts <= -1.5 ? 'zwaar' : 'gemengd', points: pts, reasons };
}

/** De komende `n` levensjaren vanaf het lopende, elk met de planeet van het jaar en de loop van Jupiter en Saturnus. */
const AGAINST = /zwak|verzwakt|lastigste|boosdoener|onder de stralen|moeilijke plaats|niet goed te beoordelen/;
const join = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' en ' + xs[xs.length - 1]);
/** De redenen in één zinsdeel: eerst wat meezit, dan na 'maar' wat tegenzit. */
export function sayReasons(reasons: string[]): string {
  const pro = reasons.filter((r) => !AGAINST.test(r)), con = reasons.filter((r) => AGAINST.test(r));
  if (!reasons.length) return 'heeft geen bijzondere steun of hinder';
  return pro.length && con.length ? `${join(pro)}, maar ${join(con)}` : join(pro.length ? pro : con);
}

const cache = new Map<string, YearRow[]>();
/** Zelfde uitkomst, maar per profiel en per dag maar één keer uitgerekend: de berekening kost een halve seconde. */
export function yearsAheadCached(chart: Chart, now: Date, dayKey: string, n = 12): YearRow[] {
  const p = chart.profile, key = [p.date, p.time, p.lat, p.lng, p.tz, dayKey, n].join('|');
  let hit = cache.get(key);
  if (!hit) { hit = yearsAhead(chart, now, n); if (cache.size > 8) cache.clear(); cache.set(key, hit); }
  return hit;
}

export function yearsAhead(chart: Chart, now: Date, n = 12): YearRow[] {
  const prof = profection(chart, now), tz = chart.profile.tz;
  const [by, bm, bd] = chart.profile.date.split('-').map(Number), [bh, bmin] = (chart.profile.time ?? '12:00').split(':').map(Number);
  const base = chart.ascSign ?? signOf(chart.lons.sun);
  const house = (s: number) => (chart.ascSign === null ? null : ((s - chart.ascSign + 12) % 12) + 1);
  return Array.from({ length: n }, (_, k) => {
    const age = prof.age + k;
    const start = zonedToUtc(by + age, bm, bd, bh, bmin, tz), end = zonedToUtc(by + age + 1, bm, bd, bh, bmin, tz);
    const sign = (base + age) % 12, lord = RULER[sign];
    const path = (p: Planet) => {
      const seen: number[] = [];
      // Elke vijf dagen, plus het laatste moment van het jaar; het einde zelf hoort bij het volgende jaar.
      for (let t = start.getTime(); ; t += 5 * DAY) { const at = Math.min(t, end.getTime() - 1), s = signOf(lon(p, new Date(at))); if (!seen.includes(s)) seen.push(s); if (at >= end.getTime() - 1) break; }
      return seen.map((s) => ({ sign: s, house: house(s) }));
    };
    const jupiter = path('jupiter'), saturn = path('saturn');
    const grouped = new Map<string, YearRow['events'][number]>();
    for (const e of transitWindows(chart, ['jupiter', 'saturn'], start, end, lord)) {
      if (e.quality === 'mixed' || e.date.getTime() < start.getTime() || e.date.getTime() >= end.getTime()) continue;
      const g = grouped.get(e.title);
      if (g) { g.times++; if (e.date < g.first) g.first = e.date; if (e.date > g.last) g.last = e.date; }
      else grouped.set(e.title, { title: e.title, plain: e.plain, quality: e.quality, extra: e.extra, first: e.date, last: e.date, times: 1 });
    }
    return {
      age, start, end, current: start.getTime() <= now.getTime() && now.getTime() < end.getTime(), sign, house: house(sign), lord, ...rateLord(chart, lord),
      jupiter, saturn, jupiterInYear: jupiter.some((x) => x.sign === sign), saturnInYear: saturn.some((x) => x.sign === sign),
      events: [...grouped.values()].sort((a, b) => a.first.getTime() - b.first.getTime()),
    };
  });
}

/** De deelperioden van de zodiakale vrijlating vanaf het Lot van de Daimon, van nu tot `years` jaar vooruit. */
export function chaptersAhead(chart: Chart, now: Date, years = 12): Chapter[] {
  if (chart.spirit === null) return [];
  const out: Chapter[] = [], horizon = now.getTime() + years * 365.25 * DAY;
  let t = now.getTime();
  for (let guard = 0; guard < 200 && t < horizon; guard++) {
    const r = releasing(chart.spirit, chart.utc, new Date(t), chart.fortune);
    out.push({ ...r, current: guard === 0 && r.l2Start.getTime() <= now.getTime() });
    t = r.l2End.getTime() + 60000;
  }
  return out;
}
