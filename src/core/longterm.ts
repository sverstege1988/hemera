import * as A from 'astronomy-engine';
import { type Planet, lon, speed, DAY } from './astro';
import { type Chart, houseOf } from './chart';
import { ASPECTS, type AspectKind, wrap, offsetsOf, bisect } from './aspects';
import { profection } from './timelords';
import { dayScores, transitMeaning, sectNote, sectFactor, natalTargets, type Quality, type Verdict, type FactOptions } from './day';
import { RULER, SIGNS, signOf, fmtLon } from './zodiac';
import { NAME, THE_CAP, PLACES, NATURE, SOURCES } from '../texts/nl';
import { zonedToUtc } from './tz';

export type LongEvent = {
  /** Het moment waarop het speelt: exact aspect, omkeerpunt, tekenwissel of maanfase. */
  date: Date; start?: Date | null; end?: Date | null;
  kind: 'transit' | 'station' | 'ingress' | 'lunation' | 'eclipse';
  quality: Quality | 'neutral'; weight: number; extra: boolean;
  title: string; plain: string; why: string; source: string;
  /** Bij een doorgang: de afstand tot exact in graden op een gegeven moment. */
  dist?: (t: number) => number;
};

const topicAt = (chart: Chart, l: number, fallback: string) => { const h = houseOf(chart, l); return h ? PLACES[h - 1].topic : fallback; };
const houseTxt = (chart: Chart, l: number) => { const h = houseOf(chart, l); return h ? `, je ${h}e plaats` : ''; };

const refineCross = bisect;

/**
 * Doorgangen van de gegeven planeten over de geboortestanden tussen twee data.
 * Elk exact moment (ook de tweede en derde keer als de planeet binnen de marge omkeert) is een eigen gebeurtenis,
 * met het begin en einde van het venster van 3 graden eromheen. Een aspect dat de marge raakt maar niet exact wordt, telt niet.
 */
export function transitWindows(chart: Chart, movers: Planet[], from: Date, to: Date, yl: Planet): LongEvent[] {
  const out: LongEvent[] = [];
  const targets = Object.entries(natalTargets(chart)) as [Planet | 'asc', number][];
  const LIMIT = 3;
  for (const m of movers) {
    const step = m === 'sun' || m === 'mercury' || m === 'venus' ? DAY / 2 : DAY;
    for (const [n, nl] of targets) for (const kind of ASPECTS) {
      const mean = transitMeaning(chart, m, n, kind, yl);
      if (!mean) continue;
      const nName = n === 'asc' ? 'je ascendant' : `je geboorte-${NAME[n]}`;
      const nPos = n === 'asc' ? fmtLon(chart.asc!, false) : fmtLon(nl, false) + houseTxt(chart, nl);
      const isMal = m === 'mars' || m === 'saturn';
      for (const off of offsetsOf(kind)) {
        const g = (t: number) => wrap(lon(m, new Date(t)) - nl - off);
        const emit = (exacts: number[], start: number | null, end: number | null) => {
          for (const x of exacts) out.push({
            date: new Date(x), start: start === null ? null : new Date(start), end: end === null ? null : new Date(end),
            kind: 'transit', quality: mean.quality, weight: Math.min(1, mean.base), extra: n === yl || m === yl,
            title: `${THE_CAP(m)} ${kind.verb} ${nName}`, plain: mean.plain,
            why: `${THE_CAP(m)} maakt een ${kind.name} met ${nName} (${nPos}).` + (n === yl || m === yl ? ` ${THE_CAP(yl)} is de planeet van je jaar, dus dit telt extra.` : '') + (isMal || m === chart.sectBenefic ? sectNote(chart, m) : ''),
            source: isMal && chart.timeKnown ? `${SOURCES.transit} · ${SOURCES.sect}` : SOURCES.transit,
            dist: (t) => Math.abs(g(t)),
          });
        };
        let prev = g(from.getTime()), inside = Math.abs(prev) <= LIMIT, start: number | null = null, exacts: number[] = [];
        for (let t = from.getTime() + step; t <= to.getTime() + step; t += step) {
          const v = g(t);
          if (!inside && Math.abs(v) <= LIMIT) { inside = true; exacts = []; start = refineCross((x) => Math.abs(g(x)) - LIMIT, t - step, t); }
          if (inside && prev > 0 !== v > 0 && Math.abs(v - prev) < 90) exacts.push(refineCross(g, t - step, t));
          if (inside && Math.abs(v) > LIMIT) { emit(exacts, start, refineCross((x) => Math.abs(g(x)) - LIMIT, t - step, t)); inside = false; }
          prev = v;
        }
        if (inside) emit(exacts, start, null);
      }
    }
  }
  return out;
}

/** Omkeerpunten: het moment waarop een planeet gaat teruglopen of weer vooruit gaat. */
export function stations(chart: Chart, planets: Planet[], from: Date, to: Date, yl: Planet): LongEvent[] {
  const out: LongEvent[] = [];
  for (const p of planets) {
    let prev = speed(p, from);
    for (let t = from.getTime() + DAY; t <= to.getTime(); t += DAY) {
      const v = speed(p, new Date(t));
      if (v > 0 !== prev > 0) {
        const at = refineCross((x) => speed(p, new Date(x)), t - DAY, t), l = lon(p, new Date(at)), retro = v < 0;
        const topic = topicAt(chart, l, NATURE[p]);
        out.push({
          date: new Date(at), kind: 'station', quality: 'mixed', weight: p === yl ? 0.6 : p === 'mercury' ? 0.3 : 0.4, extra: p === yl,
          title: retro ? `${NAME[p]} keert om en loopt terug` : `${NAME[p]} loopt weer vooruit`,
          plain: retro ? `Zaken rond ${topic} lopen vertraging op of komen terug voor een tweede ronde.` : `Wat stillag rond ${topic} komt weer in beweging.`,
          why: `${NAME[p]} staat stil op ${fmtLon(l, false)}${houseTxt(chart, l)} en ${retro ? 'begint schijnbaar terug te lopen' : 'herneemt zijn gewone loop'}.` + (p === yl ? ` ${NAME[p]} is de planeet van je jaar.` : ''),
          source: 'Stilstand en teruglopen · Babylonische planeetwaarneming; Ptolemaeus, Tetrabiblos I.24',
        });
      }
      prev = v;
    }
  }
  return out;
}

/** Tekenwissels van de trage planeten, met de plaats waarin ze aankomen. */
export function ingresses(chart: Chart, planets: Planet[], from: Date, to: Date, yearSign: number): LongEvent[] {
  const out: LongEvent[] = [];
  for (const p of planets) {
    let prev = signOf(lon(p, from));
    for (let t = from.getTime() + DAY; t <= to.getTime(); t += DAY) {
      const s = signOf(lon(p, new Date(t)));
      if (s !== prev) {
        const at = refineCross((x) => (signOf(lon(p, new Date(x))) === prev ? 1 : -1), t - DAY, t);
        const good = p === 'jupiter' || p === 'venus', topic = topicAt(chart, s * 30 + 1, NATURE[p]);
        const inYear = s === yearSign;
        out.push({
          date: new Date(at), kind: 'ingress', quality: good ? 'good' : 'bad', weight: Math.min(1, (inYear ? 0.6 : 0.35) * (good ? 1 : sectFactor(chart, p))), extra: inYear,
          title: `${NAME[p]} komt in ${SIGNS[s]}`,
          plain: good ? `Vanaf nu heb je de wind mee rond ${topic}.` : `Vanaf nu is er extra geduld en inzet nodig rond ${topic}.`,
          why: `${NAME[p]} gaat ${SIGNS[s]} binnen${houseOf(chart, s * 30 + 1) ? `, je ${houseOf(chart, s * 30 + 1)}e plaats` : ''}.` + (inYear ? ' Dat is het teken van je jaar, dus dit telt extra.' : '') + sectNote(chart, p),
          source: SOURCES.ingress,
        });
        prev = s;
      }
    }
  }
  return out;
}

/** Nieuwe en volle manen, en verduisteringen, met de plaats waarin ze vallen. */
export function lunations(chart: Chart, from: Date, to: Date): LongEvent[] {
  const out: LongEvent[] = [];
  const eclipses: { t: number; solar: boolean; kind: string }[] = [];
  let le = A.SearchLunarEclipse(from);
  while (le.peak.date.getTime() <= to.getTime()) { eclipses.push({ t: le.peak.date.getTime(), solar: false, kind: le.kind }); le = A.NextLunarEclipse(le.peak); }
  let se = A.SearchGlobalSolarEclipse(from);
  while (se.peak.date.getTime() <= to.getTime()) { eclipses.push({ t: se.peak.date.getTime(), solar: true, kind: se.kind }); se = A.NextGlobalSolarEclipse(se.peak); }
  const KIND: Record<string, string> = { penumbral: 'bijschaduw', partial: 'gedeeltelijke', annular: 'ringvormige', total: 'totale' };
  for (const phase of [0, 180]) {
    let cur = from;
    for (let guard = 0; guard < 30; guard++) {
      const hit = A.SearchMoonPhase(phase, cur, 40);
      if (!hit || hit.date.getTime() > to.getTime()) break;
      const at = hit.date, l = lon('moon', at), topic = topicAt(chart, l, 'het dagelijks leven');
      const ecl = eclipses.find((e) => e.solar === (phase === 0) && Math.abs(e.t - at.getTime()) < DAY);
      if (ecl && ecl.kind !== 'penumbral') {
        out.push({
          date: at, kind: 'eclipse', quality: 'mixed', weight: 0.6, extra: false,
          title: `${phase === 0 ? 'Zonsverduistering' : 'Maansverduistering'} in ${SIGNS[signOf(l)]} (${KIND[ecl.kind] ?? ecl.kind})`,
          plain: `Volgens de overlevering kondigt een verduistering een wending aan; bij jou valt hij rond ${topic}.`,
          why: `De verduistering valt op ${fmtLon(l, false)}${houseTxt(chart, l)}. De oude bronnen duiden verduisteringen voor landen en vorsten, niet voor één persoon. Dat de app kijkt in welke plaats van je radix hij valt, is een eigen keuze.`,
          source: 'Verduisteringen · Enūma Anu Enlil; Ptolemaeus, Tetrabiblos II (over landen en vorsten)',
        });
      } else {
        out.push({
          date: at, kind: 'lunation', quality: 'neutral', weight: 0.2, extra: false,
          title: `${phase === 0 ? 'Nieuwe Maan' : 'Volle Maan'} in ${SIGNS[signOf(l)]}`,
          plain: phase === 0 ? `Volgens de overlevering een goed moment om stil iets te beginnen rond ${topic}.` : `Iets rond ${topic} komt aan het licht of bereikt een hoogtepunt.`,
          why: `${phase === 0 ? 'Zon en Maan staan samen' : 'Zon en Maan staan tegenover elkaar'} op ${fmtLon(l, false)}${houseTxt(chart, l)}.` + (ecl ? ' Astronomisch is dit een bijschaduwverduistering, met het blote oog nauwelijks te zien.' : ''),
          source: 'Maanfasen · Babylonische maandkalender; Dorotheus, Carmen V',
        });
      }
      cur = new Date(at.getTime() + 20 * DAY);
    }
  }
  return out;
}

export type MonthView = {
  days: { date: Date; score: number; verdict: Verdict; topic: string }[];
  events: LongEvent[];
};

/** De komende `n` dagen: een score per dag en de gebeurtenissen in die periode. */
export function monthAhead(chart: Chart, from: Date, o: FactOptions, n = 30, withDays = true): MonthView {
  const days = withDays ? dayScores(chart, from, o, n) : [];
  const to = new Date(from.getTime() + n * DAY), prof = profection(chart, from);
  const events = [
    ...transitWindows(chart, ['venus', 'mars', 'jupiter', 'saturn'], from, to, prof.yearLord),
    ...stations(chart, ['mercury', 'venus', 'mars', 'jupiter', 'saturn'], from, to, prof.yearLord),
    ...ingresses(chart, ['mars', 'jupiter', 'saturn'], from, to, prof.yearSign),
    ...lunations(chart, from, to),
  ].filter((e) => e.date.getTime() >= from.getTime() && e.date.getTime() <= to.getTime()).sort((a, b) => a.date.getTime() - b.date.getTime());
  return { days, events };
}

export type YearMonth = { start: Date; end: Date; sign: number; house: number | null; lord: Planet; current: boolean };
export type YearView = {
  months: YearMonth[];
  next: { start: Date; sign: number; house: number | null; lord: Planet };
  events: LongEvent[];
  slow: { planet: Planet; sign: number; house: number | null; until: Date | null }[];
};

/** Het lopende profectiejaar in twaalf maanden, plus de grote gebeurtenissen van de komende twaalf maanden. */
export function yearAhead(chart: Chart, now: Date): YearView {
  const prof = profection(chart, now), tz = chart.profile.tz;
  const [by, bm, bd] = chart.profile.date.split('-').map(Number), [bh, bmin] = (chart.profile.time ?? '12:00').split(':').map(Number);
  const y0 = by + prof.age;
  const house = (s: number) => (chart.ascSign === null ? null : ((s - chart.ascSign + 12) % 12) + 1);
  const months: YearMonth[] = Array.from({ length: 12 }, (_, k) => {
    const start = zonedToUtc(y0, bm + k, bd, bh, bmin, tz), end = zonedToUtc(y0, bm + k + 1, bd, bh, bmin, tz), sign = (prof.yearSign + k) % 12;
    return { start, end, sign, house: house(sign), lord: RULER[sign], current: now.getTime() >= start.getTime() && now.getTime() < end.getTime() };
  });
  const nextSign = (prof.yearSign + 1) % 12;
  const to = new Date(now.getTime() + 365 * DAY);
  const slowP: Planet[] = ['mars', 'jupiter', 'saturn'];
  const ing = ingresses(chart, slowP, now, to, prof.yearSign);
  const events = [
    // In het jaaroverzicht alleen de doorgangen die duidelijk steun of tegenwind geven, of de planeet van het jaar raken.
    ...transitWindows(chart, slowP, now, to, prof.yearLord).filter((e) => e.quality !== 'mixed' || e.extra),
    ...stations(chart, slowP, now, to, prof.yearLord),
    ...ing.filter((e) => !e.title.startsWith('Mars')),
    ...lunations(chart, now, to).filter((e) => e.kind === 'eclipse'),
  ].filter((e) => e.date.getTime() >= now.getTime()).sort((a, b) => a.date.getTime() - b.date.getTime());
  const slow = (['jupiter', 'saturn'] as Planet[]).map((planet) => {
    const s = signOf(lon(planet, now));
    return { planet, sign: s, house: house(s), until: ing.find((e) => e.title.startsWith(NAME[planet] + ' '))?.date ?? null };
  });
  return { months, next: { start: prof.yearEnd, sign: nextSign, house: house(nextSign), lord: RULER[nextSign] }, events, slow };
}

export type { AspectKind };
