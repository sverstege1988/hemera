import { type Planet, lon, norm, DAY } from './astro';
import { type Chart, houseOf } from './chart';
import { profection } from './timelords';
import { rateLord, yearsAheadCached, type YearRating } from './years';
import { transitWindows, type LongEvent } from './longterm';
import { bisect, findAspects, type Aspect } from './aspects';
import { RULER, signOf } from './zodiac';
import { NAME } from '../texts/nl';

export type LoveYear = { age: number; start: Date; end: Date; current: boolean; reasons: string[]; lord: Planet; rating: YearRating };
export type LoveView = {
  venus: { sign: number; house: number | null; rating: YearRating; reasons: string[]; retro: boolean };
  /** Verhouding tussen Venus en Mars in de radix, per heel teken: 0 samen, 60/120 soepel, 90/180 gespannen, null = zien elkaar niet. */
  venusMars: 0 | 60 | 90 | 120 | 180 | null;
  /** De zevende plaats: teken, planeten die er staan, en de planeet die haar bestuurt. Alleen met geboortetijd. */
  seventh: { sign: number; planets: Planet[]; lord: Planet; lordHouse: number; rating: YearRating; reasons: string[] } | null;
  /** Lot van Eros volgens Paulus Alexandrinus: bij dag van de Daimon naar Venus, bij nacht omgekeerd, geteld vanaf de ascendant. */
  eros: { lon: number; sign: number; house: number; lord: Planet } | null;
  /** Nu: staat de maand of het jaar in het teken van Venus of de zevende plaats? */
  now: string[];
  /** Doorgangen over Venus en de heer van de zevende in het komende jaar, en het verblijf van Venus en Jupiter in de zevende plaats. */
  events: LongEvent[];
  years: LoveYear[];
  /** Per heel teken: welke planeten met Venus samen staan of naar haar kijken. */
  venusWith: { planet: 'sun' | 'moon' | 'mercury' | 'jupiter' | 'saturn'; rel: 'together' | 'soft' | 'hard' }[];
  mars: { sign: number; element: number; state: 'strong' | 'weak' | 'plain' };
  /** Lopende Venus, Mars, Jupiter en Saturnus op je geboorte-Venus, je geboorte-Mars en het Lot van Eros, binnen 3 graden. */
  feelings: Feeling[];
  transitVenus: { sign: number; house: number | null };
};

const SIGN_ASPECT: Record<number, 0 | 60 | 90 | 120 | 180> = { 0: 0, 2: 60, 10: 60, 3: 90, 9: 90, 4: 120, 8: 120, 6: 180 };
const MOVER: Record<string, Planet> = { Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturnus: 'saturn' };

/** Tekst bij een doorgang in het scherm Liefde: warm, zonder advies. */
function loveText(mover: Planet, quality: LongEvent['quality'], hard: boolean, onVenus: boolean): string {
  if (mover === 'venus') return onVenus ? 'Venus keert terug op haar eigen plaats: een paar dagen waarin je zin hebt in nabijheid en toenadering vanzelf gaat.' : 'Venus raakt dit punt aan: een paar dagen waarin het tussen jou en een geliefde lichter en warmer gaat.';
  if (mover === 'jupiter') return quality === 'good' ? 'Er komt ruimte en lucht in je liefdesleven: wat vastzat, kan gaan stromen.' : 'Jupiter brengt iets goeds in je liefdesleven, maar je moet er zelf naartoe.';
  if (mover === 'mars') return hard ? 'Het schuurt en het brandt: meer ongeduld, meer ruzie, en ook meer vuur.' : 'Mars raakt dit punt zonder spanning: je durft, en je zet zelf de eerste stap.';
  return hard ? 'Je voelt afstand of een rem, en het gaat trager dan je hart wil.' : 'Saturnus raakt dit punt zonder spanning: wat je voelt wordt ernstiger en vaster.';
}

/** Lot van Eros volgens Paulus: bij dag van de Daimon naar Venus, bij nacht omgekeerd, vanaf de ascendant. */
export function erosLon(chart: Chart): number | null {
  if (chart.asc === null || chart.spirit === null) return null;
  return norm(chart.isDay ? chart.asc + chart.lons.venus - chart.spirit : chart.asc + chart.spirit - chart.lons.venus);
}

export type Feeling = { mover: 'venus' | 'mars' | 'jupiter' | 'saturn'; target: 'venus' | 'mars' | 'eros'; hard: boolean; isReturn: boolean; aspect: Aspect };
/** Lopende Venus, Mars, Jupiter en Saturnus binnen 3 graden van je geboorte-Venus, je geboorte-Mars en het Lot van Eros. */
export function feelingsAt(chart: Chart, at: Date): Feeling[] {
  const pts: Record<string, number> = { venus: chart.lons.venus, mars: chart.lons.mars };
  const e = erosLon(chart); if (e !== null) pts.eros = e;
  const out: Feeling[] = [];
  for (const [target, l] of Object.entries(pts)) for (const a of findAspects(['venus', 'mars', 'jupiter', 'saturn'], at, { sun: l }, true)) {
    out.push({ mover: a.a as Feeling['mover'], target: target as Feeling['target'], isReturn: a.a === target && a.kind.angle === 0, hard: a.kind.angle === 90 || a.kind.angle === 180 || (a.kind.angle === 0 && (a.a === 'mars' || a.a === 'saturn')), aspect: a });
  }
  return out.sort((x, y) => y.aspect.strength - x.aspect.strength);
}

export type LoveDay = {
  /** warm: zachtheid en toenadering; vurig: lust en vaart; gespannen: wrijving; stil: weinig beweging. */
  tone: 'warm' | 'vurig' | 'gespannen' | 'stil';
  /** De Maan van die dag ten opzichte van je geboorte-Venus en geboorte-Mars, per heel teken. */
  moonVenus: 'together' | 'soft' | 'hard' | null; moonMars: 'together' | 'soft' | 'hard' | null;
  /** Loopt de Maan die dag naar Venus of Mars toe? */
  moonTo: { planet: 'venus' | 'mars'; hard: boolean; at: Date } | null;
  feelings: Feeling[];
};

/** Liefde en lust op één dag: de Maan ten opzichte van je Venus en Mars, waar zij naartoe loopt, en wat je Venus, Mars en Eros raakt. */
export function loveDay(chart: Chart, at: Date, moonSign: number, moonNext: { planet: Planet; kind: { angle: number }; at: Date } | null, dayEnd?: Date): LoveDay {
  const rel = (natal: number): LoveDay['moonVenus'] => { const d = (moonSign - signOf(natal) + 12) % 12; return !(d in SIGN_ASPECT) ? null : SIGN_ASPECT[d] === 0 ? 'together' : SIGN_ASPECT[d] === 90 || SIGN_ASPECT[d] === 180 ? 'hard' : 'soft'; };
  const moonVenus = rel(chart.lons.venus), moonMars = rel(chart.lons.mars);
  // Alleen een toenadering die nog op dezelfde kalenderdag exact wordt, telt voor die dag.
  const limit = dayEnd ? dayEnd.getTime() : at.getTime() + DAY;
  const moonTo = moonNext && (moonNext.planet === 'venus' || moonNext.planet === 'mars') && moonNext.at.getTime() < limit
    ? { planet: moonNext.planet, hard: moonNext.planet === 'mars' ? moonNext.kind.angle === 0 || moonNext.kind.angle === 90 || moonNext.kind.angle === 180 : moonNext.kind.angle === 90 || moonNext.kind.angle === 180, at: moonNext.at } : null;
  const feelings = feelingsAt(chart, at);
  // Toon van de dag: tel wat verzacht, wat aanwakkert en wat schuurt.
  let warm = 0, fire = 0, tense = 0;
  // De Maan per teken geeft alleen een lichte kleur: zij raakt Venus en Mars bijna elke dag wel ergens.
  if (moonVenus === 'together' || moonVenus === 'soft') warm += 0.6; else if (moonVenus === 'hard') tense += 0.6;
  if (moonMars === 'together' || moonMars === 'soft') fire += 0.6; else if (moonMars === 'hard') { fire += 0.3; tense += 0.5; }
  if (moonTo) { if (moonTo.planet === 'venus') (moonTo.hard ? (tense += 1) : (warm += 1.5)); else (moonTo.hard ? ((fire += 1), (tense += 1)) : (fire += 1.5)); }
  // Doorgangen zijn achtergrond die de Maan moet aantikken: Mars en Venus staan dagen tot weken binnen de marge, dus
  // samen tellen zij nooit genoeg om in hun eentje de toon van een dag te bepalen. Jupiter en Saturnus tellen niet mee.
  let tw = 0, tf = 0, tt = 0;
  for (const f of feelings) {
    const w = 0.5 + f.aspect.strength;
    if (f.mover === 'mars') (f.hard ? ((tf += w), (tt += w * 0.6)) : (tf += w));
    else if (f.mover === 'venus') (f.hard ? ((tf += w * 0.4), (tt += w * 0.4)) : (tw += w));
  }
  warm += Math.min(tw, 0.9); fire += Math.min(tf, 0.9); tense += Math.min(tt, 0.9);
  const top = Math.max(warm, fire, tense);
  const tone: LoveDay['tone'] = top < 1 ? 'stil' : tense >= warm && tense >= fire ? 'gespannen' : fire >= warm ? 'vurig' : 'warm';
  return { tone, moonVenus, moonMars, moonTo, feelings };
}

export function loveView(chart: Chart, now: Date, dayKey: string): LoveView {
  const v = chart.lons.venus, vs = signOf(v);
  const venus = { sign: vs, house: houseOf(chart, v), ...rateLord(chart, 'venus'), retro: chart.retro.venus };
  const rel = (signOf(chart.lons.mars) - vs + 12) % 12;
  const venusMars = rel in SIGN_ASPECT ? SIGN_ASPECT[rel] : null;

  let seventh: LoveView['seventh'] = null, eros: LoveView['eros'] = null;
  const s7 = chart.ascSign === null ? null : (chart.ascSign + 6) % 12;
  if (s7 !== null) {
    const lord = RULER[s7];
    seventh = { sign: s7, planets: (Object.keys(chart.lons) as Planet[]).filter((p) => signOf(chart.lons[p]) === s7), lord, lordHouse: houseOf(chart, chart.lons[lord])!, ...rateLord(chart, lord) };
  }
  if (chart.asc !== null && chart.spirit !== null) {
    const l = norm(chart.isDay ? chart.asc + v - chart.spirit : chart.asc + chart.spirit - v);
    eros = { lon: l, sign: signOf(l), house: houseOf(chart, l)!, lord: RULER[signOf(l)] };
  }

  const prof = profection(chart, now), nowLines: string[] = [];
  const isLoveSign = (s: number) => (s7 !== null && s === s7 ? 'je zevende plaats' : s === vs ? 'het teken van je geboorte-Venus' : RULER[s] === 'venus' ? 'een teken van Venus' : null);
  const ys = isLoveSign(prof.yearSign), ms = isLoveSign(prof.monthSign);
  if (ys) nowLines.push(`Dit levensjaar valt op ${ys}.`);
  if (ms) nowLines.push(`Deze maand valt op ${ms}.`);

  const to = new Date(now.getTime() + 365 * DAY);
  const wanted = ['geboorte-Venus'];
  if (seventh && seventh.lord !== 'venus' && !(seventh.lord === 'moon' && !chart.timeKnown)) wanted.push('geboorte-' + NAME[seventh.lord]);
  const events: LongEvent[] = transitWindows(chart, ['venus', 'mars', 'jupiter', 'saturn'], now, to, prof.yearLord)
    .filter((e) => e.date.getTime() >= now.getTime() && e.date.getTime() <= to.getTime() && wanted.some((w) => e.title.endsWith(w)))
    // Venus maakt elk jaar een hele reeks aspecten met haar eigen plaats; alleen haar samenstand is het melden waard.
    .filter((e) => !e.title.startsWith('Venus') || e.title.includes(' staat op '))
    .filter((e) => e.quality !== 'mixed' || e.extra)
    .map((e) => {
      const mover = MOVER[e.title.split(' ')[0]] ?? 'venus';
      const hard = / (staat op|botst met|staat tegenover) /.test(e.title);
      return { ...e, plain: loveText(mover, e.quality, hard, e.title.endsWith('geboorte-Venus')) };
    });

  // Venus en Jupiter in de zevende plaats: als zij er nu al staan, en elke keer dat zij er binnenkomen.
  if (s7 !== null) for (const p of ['venus', 'jupiter'] as Planet[]) {
    const leaveAfter = (from: number) => { let t = from; for (; t <= from + 400 * DAY; t += DAY) if (signOf(lon(p, new Date(t))) !== s7) break; return bisect((x) => (signOf(lon(p, new Date(x))) === s7 ? -1 : 1), t - DAY, t); };
    const text = (end: number) => (p === 'jupiter'
      ? `Jupiter loopt tot ${new Date(end).toISOString().slice(0, 10).split('-').reverse().join('-')} door je zevende plaats: er is ruimte voor iemand naast je. De overlevering leest dat als wind in de rug.`
      : 'Venus loopt een paar weken door je zevende plaats: toenadering gaat lichter, en je hebt zin om dichtbij te zijn.');
    const push = (at: number, staysNow: boolean) => events.push({
      date: new Date(at), end: new Date(leaveAfter(at + DAY)), kind: 'ingress', quality: 'good', weight: p === 'jupiter' ? 0.6 : 0.3, extra: false,
      title: staysNow ? `${NAME[p]} staat nu in je zevende plaats` : `${NAME[p]} komt in je zevende plaats`, plain: text(leaveAfter(at + DAY)),
      why: `${NAME[p]} loopt door het teken van je zevende plaats, de plaats van een vaste partner.`,
      source: 'Doorgang van een weldoener door een plaats; de toepassing op de zevende plaats is een afleiding van de app',
    });
    let prev = signOf(lon(p, now));
    if (prev === s7) push(now.getTime(), true);
    for (let t = now.getTime() + DAY; t <= to.getTime(); t += DAY) {
      const s = signOf(lon(p, new Date(t)));
      if (s !== prev && s === s7) { const held = prev; push(bisect((x) => (signOf(lon(p, new Date(x))) === held ? -1 : 1), t - DAY, t), false); }
      prev = s;
    }
  }
  events.sort((a, b) => a.date.getTime() - b.date.getTime());

  const years: LoveYear[] = yearsAheadCached(chart, now, dayKey, 12).map((y) => {
    const reasons: string[] = [];
    // Voor het lopende jaar telt alleen waar Jupiter vanaf nu nog komt, niet waar hij al geweest is.
    const jup = new Set<number>();
    for (let t = Math.max(y.start.getTime(), now.getTime()); t < y.end.getTime(); t += 5 * DAY) jup.add(signOf(lon('jupiter', new Date(t))));
    if (s7 !== null && y.sign === s7) reasons.push('Het jaar valt op je zevende plaats');
    if (y.sign === vs && vs !== s7) reasons.push('Het jaar valt op het teken van je geboorte-Venus');
    else if (y.lord === 'venus' && y.sign !== s7) reasons.push('Venus voert het jaar');
    const j7 = s7 !== null && jup.has(s7), jv = vs !== s7 && jup.has(vs);
    if (j7 && jv) reasons.push('Jupiter loopt door je zevende plaats en over het teken van je geboorte-Venus');
    else if (j7) reasons.push('Jupiter loopt door je zevende plaats');
    else if (jv) reasons.push('Jupiter loopt over het teken van je geboorte-Venus');
    return { age: y.age, start: y.start, end: y.end, current: y.current, reasons, lord: y.lord, rating: y.rating };
  }).filter((y) => y.reasons.length > 0);

  const venusWith: LoveView['venusWith'] = [];
  for (const p of ['saturn', 'jupiter', 'sun', 'moon', 'mercury'] as const) {
    if (p === 'moon' && !chart.timeKnown) continue;
    const d = (signOf(chart.lons[p]) - vs + 12) % 12;
    if (d in SIGN_ASPECT) venusWith.push({ planet: p, rel: SIGN_ASPECT[d] === 0 ? 'together' : SIGN_ASPECT[d] === 90 || SIGN_ASPECT[d] === 180 ? 'hard' : 'soft' });
  }
  const ms2 = signOf(chart.lons.mars);
  const mars = { sign: ms2, element: ms2 % 4, state: (chart.score.mars >= 4 ? 'strong' : chart.score.mars <= -4 ? 'weak' : 'plain') as 'strong' | 'weak' | 'plain' };
  const feelings = feelingsAt(chart, now);
  const tv = lon('venus', now);

  return { venus, venusMars, seventh, eros, now: nowLines, events, years, venusWith, mars, feelings, transitVenus: { sign: signOf(tv), house: houseOf(chart, tv) } };
}
