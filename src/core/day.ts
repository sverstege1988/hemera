import { PLANETS, OUTER, type Planet, type Body, lon, speed, sep, moonPhaseAngle, DAY } from './astro';
import { type Chart, houseOf } from './chart';
import { profection, releasing, type Profection, type Releasing } from './timelords';
import { findAspects, moonNext, type MoonNext, type AspectKind } from './aspects';
import { planetaryHours, type HoursOfDay, type Hour } from './hours';
import { signOf, fmtLon, SIGNS } from './zodiac';
import { NAME, THE, THE_CAP, PLACES, NATURE, GIVES, SOURCES, MODERN_OUTER, MODERN_POINT } from '../texts/nl';
import { clock, parts, dayKey, zonedToUtc } from './tz';

export type Quality = 'good' | 'bad' | 'mixed';
export type Item = {
  key: string; quality: Quality; weight: number;
  /** Het onderwerp in gewone taal, bv. "werk en aanzien". */
  topic: string;
  plain: string; why: string; source: string;
  strength?: number; applying?: boolean; exactAt?: Date | null; endsAt?: Date | null;
  /** Toon van deze weken: wordt getoond als context maar telt niet mee in het oordeel van de dag. */
  background?: boolean;
};
export type Verdict = 'gunstig' | 'gemengd' | 'lastig' | 'rustig';
export type HourMark = Hour & { label: 'Best' | 'Goed' | 'Voorzichtig' | 'Liever niet'; note: string };
export type ModernItem = { title: string; text: string; exact: boolean; strength: number };

export type DayFacts = {
  date: Date; key: string; tz: string;
  score: number; verdict: Verdict; items: Item[];
  prof: Profection; zr: Releasing | null;
  moon: { lon: number; sign: number; house: number | null; phase: number; next: MoonNext; leavesSignAt: Date };
  transits: Record<Planet, { lon: number; retro: boolean; house: number | null; underBeams: boolean; morning: boolean }>;
  hours: HoursOfDay | null; marks: HourMark[];
  modern: ModernItem[];
};

const BENEFIC: Planet[] = ['venus', 'jupiter'], MALEFIC: Planet[] = ['mars', 'saturn'];
const BASE: Record<Planet, number> = { sun: 0.3, moon: 0.2, mercury: 0.3, venus: 0.5, mars: 0.7, jupiter: 0.8, saturn: 0.8 };
const cap = (x: number) => Math.max(0, Math.min(1, x));
/** Drempels voor het oordeel, geijkt op de verdeling over een half jaar (zie tests/day.test.ts). */
export const NOTABLE = 0.3, CLEAR = 0.4;

export function topicOf(chart: Chart, natalPlanet: Planet | 'asc'): string {
  if (natalPlanet === 'asc') return PLACES[0].topic;
  const h = houseOf(chart, chart.lons[natalPlanet]);
  return h ? PLACES[h - 1].topic : NATURE[natalPlanet];
}
const houseTxt = (h: number | null) => (h ? `, je ${h}e plaats` : '');

/** Een boosdoener weegt zwaarder buiten de secte en lichter binnen de secte. Zonder geboortetijd is de secte onbekend en geldt geen verschil. */
export function sectFactor(chart: Chart, p: Planet): number {
  if (!chart.timeKnown) return 1;
  return p === chart.contraryMalefic ? 1.2 : p === chart.sectMalefic ? 0.85 : 1;
}
export function sectNote(chart: Chart, p: Planet): string {
  if (!chart.timeKnown) return '';
  const dn = chart.isDay ? 'overdag' : "'s nachts";
  if (p === chart.contraryMalefic) return ` Jij bent ${dn} geboren, en dan is ${NAME[p]} de lastigste planeet.`;
  if (p === chart.sectMalefic) return ` Jij bent ${dn} geboren; daardoor werkt ${NAME[p]} bij jou milder.`;
  if (p === chart.sectBenefic) return ` Jij bent ${dn} geboren, en dan is ${NAME[p]} je grootste weldoener.`;
  return '';
}

/**
 * Betekenis van een doorgang over een geboortestand: steun, tegenwind of gemengd, met het gewicht bij een exact aspect.
 * null als de combinatie niet meetelt (Zon en Mercurius tellen alleen bij een samenstand).
 */
export function transitMeaning(chart: Chart, t: Planet, n: Planet | 'asc', kind: AspectKind, yl: Planet): { quality: Quality; base: number; topic: string; plain: string } | null {
  let quality: Quality, w = BASE[t], plain: string;
  const topic = topicOf(chart, n);
  if (BENEFIC.includes(t)) {
    if (kind.angle === 90 || kind.angle === 180) { quality = 'mixed'; w *= 0.5; plain = `${NAME[t]} brengt iets goeds rond ${topic}, maar je moet er zelf achteraan.`; }
    else { quality = 'good'; plain = `Meewind rond ${topic}: ${GIVES[t].good}.`; }
  } else if (MALEFIC.includes(t)) {
    if (kind.hard) { quality = 'bad'; w *= sectFactor(chart, t); plain = `Pas op rond ${topic}: ${GIVES[t].bad}.`; }
    else { quality = 'mixed'; w *= 0.5; plain = `Rond ${topic} levert volhouden nu iets op: ${GIVES[t].good}.`; }
  } else {
    if (kind.angle !== 0) return null;
    quality = 'mixed'; plain = t === 'sun' ? `Er valt licht op ${topic}.` : `Nieuws of een gesprek over ${topic}.`;
  }
  if (n === yl || t === yl) w *= 1.3;
  return { quality, base: w, topic, plain };
}

/** De radixpunten waarop doorgangen worden gemeten. Zonder geboortetijd vallen de ascendant en de Maan (te onzeker) af. */
export function natalTargets(chart: Chart): Partial<Record<Planet | 'asc', number>> {
  const o: Partial<Record<Planet | 'asc', number>> = { ...chart.lons };
  if (chart.asc !== null) o.asc = chart.asc;
  if (!chart.timeKnown) delete o.moon;
  return o;
}

/**
 * Het oordeel van de dag uit de regels. Achtergrond telt niet mee; van elke lopende planeet telt alleen haar sterkste regel;
 * de zwaarste regel telt voluit en de rest voor de helft, zodat veel kleine steun geen grote dag maakt.
 */
export function judge(items: Item[]): { score: number; verdict: Verdict } {
  const seen = new Set<string>();
  const counted = items.filter((i) => !i.background && i.quality !== 'mixed').sort((a, b) => b.weight - a.weight).filter((i) => {
    const who = i.key.startsWith('tr-') ? i.key.split('-')[1] : i.key;
    if (seen.has(who)) return false; seen.add(who); return true;
  });
  const sign = (i: Item) => (i.quality === 'good' ? 1 : -1);
  const score = counted.reduce((s, i, k) => s + sign(i) * i.weight * (k === 0 ? 1 : 0.5), 0);
  const top = counted[0]?.weight ?? 0;
  const good = counted.some((i) => i.quality === 'good' && i.weight >= NOTABLE), bad = counted.some((i) => i.quality === 'bad' && i.weight >= NOTABLE);
  const verdict: Verdict = top < NOTABLE ? 'rustig' : good && bad ? (score >= CLEAR ? 'gunstig' : score <= -CLEAR ? 'lastig' : 'gemengd') : score >= CLEAR ? 'gunstig' : score <= -CLEAR ? 'lastig' : 'rustig';
  return { score, verdict };
}

export type FactOptions = { lat: number; lng: number; tz: string; timing?: boolean; modern?: boolean };

/** Alle feiten en gewogen regels voor één moment. Dit is de enige plek waar het oordeel van de dag wordt bepaald. */
export function dayFacts(chart: Chart, date: Date, o: FactOptions): DayFacts {
  const prof = profection(chart, date);
  const zr = chart.spirit === null ? null : releasing(chart.spirit, chart.utc, date, chart.fortune);
  const items: Item[] = [];
  const yl = prof.yearLord;

  const transits = {} as DayFacts['transits'];
  const sunLon = lon('sun', date);
  for (const p of PLANETS) {
    const l = lon(p, date);
    transits[p] = {
      lon: l, retro: p !== 'sun' && p !== 'moon' && speed(p, date) < 0, house: houseOf(chart, l),
      underBeams: p !== 'sun' && sep(l, sunLon) < 15, morning: ((sunLon - l + 360) % 360) < 180,
    };
  }

  // 1. De Maan: waar zij loopt en naar wie zij toe gaat.
  const mn = moonNext(date);
  const moonLon = transits.moon.lon, moonHouse = transits.moon.house;
  const moonTopic = moonHouse ? PLACES[moonHouse - 1].topic : 'het dagelijks leven';
  if (mn.next) {
    const p = mn.next.planet, k = mn.next.kind, isYL = p === yl;
    let quality: Quality, w: number, plain: string;
    if (BENEFIC.includes(p)) {
      if (k.angle === 90 || k.angle === 180) { quality = 'mixed'; w = 0.3; plain = `Rond ${moonTopic} zit er vandaag iets goeds in, maar je moet er zelf achteraan.`; }
      else { quality = 'good'; w = chart.timeKnown && p === chart.sectBenefic ? 0.7 : 0.6; plain = `Wat je vandaag doet rond ${moonTopic} krijgt steun: ${GIVES[p].good}.`; }
    } else if (MALEFIC.includes(p)) {
      if (k.hard) { quality = 'bad'; w = 0.6 * sectFactor(chart, p); plain = `Rond ${moonTopic} is er vandaag tegenwind: ${GIVES[p].bad}.`; }
      else { quality = 'mixed'; w = 0.3; plain = `Rond ${moonTopic} kom je vandaag vooruit als je er moeite voor doet: ${GIVES[p].good}.`; }
    } else {
      quality = 'mixed'; w = 0.2;
      plain = p === 'sun'
        ? (k.angle === 0 ? 'Nieuwe Maan: begin vandaag liever niets wat gezien moet worden.' : k.angle === 180 ? 'Volle Maan: zaken komen aan het licht en lopen hoog op.' : `Vandaag gaat het rond ${moonTopic} om ${GIVES.sun.good}.`)
        : `Vandaag gaat het rond ${moonTopic} vooral om ${NATURE.mercury}.`;
    }
    if (isYL && quality !== 'mixed') w += 0.2;
    // Een toenadering die pas over meer dan een halve dag exact wordt, weegt vandaag minder.
    const hoursAway = (mn.next.at.getTime() - date.getTime()) / 3600000;
    w *= hoursAway <= 12 ? 1 : hoursAway <= 24 ? 0.7 : 0.4;
    items.push({
      key: 'moon', quality, weight: cap(w), topic: moonTopic, plain,
      why: `De Maan staat in ${SIGNS[signOf(moonLon)]}${houseTxt(moonHouse)} en bereikt ${hoursAway > 18 ? 'over ' + Math.round(hoursAway) + ' uur' : 'om ' + clock(mn.next.at, o.tz)} een ${k.name} met ${THE(p)}${mn.next.inSign ? '' : ', nadat zij van teken is gewisseld'}.` + (isYL ? ` ${THE_CAP(p)} is de planeet van je jaar, dus dit telt extra.` : '') + sectNote(chart, p),
      source: SOURCES.moon, exactAt: mn.next.at, applying: true,
    });
  } else {
    items.push({
      key: 'moon', quality: 'mixed', weight: 0.35, topic: moonTopic,
      plain: 'Wat je vandaag begint, loopt volgens de overlevering makkelijk op niets uit. Een goede dag om af te maken wat er ligt.',
      why: `De Maan staat in ${SIGNS[signOf(moonLon)]}${houseTxt(moonHouse)} en maakt de komende 30 graden met geen enkele planeet een aspect. Dat komt zelden voor.`,
      source: SOURCES.void,
    });
  }

  // 2. Doorgangen over de geboortestanden, op graden.
  const movers: Planet[] = ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  for (const a of findAspects(movers, date, natalTargets(chart), o.timing)) {
    const t = a.a as Planet, n = a.b as Planet | 'asc';
    const m = transitMeaning(chart, t, n, a.kind, yl);
    if (!m) continue;
    const nName = n === 'asc' ? 'je ascendant' : `je geboorte-${NAME[n]}`;
    const nPos = n === 'asc' ? fmtLon(chart.asc!, false) : fmtLon(chart.lons[n], false) + houseTxt(houseOf(chart, chart.lons[n]));
    items.push({
      key: `tr-${t}-${n}-${a.kind.angle}`, quality: m.quality, weight: cap(m.base * a.strength), topic: m.topic, plain: m.plain,
      why: `${THE_CAP(t)} staat op ${fmtLon(transits[t].lon, false)} en maakt een ${a.kind.name} met ${nName} (${nPos}), op ${a.orb.toFixed(1).replace('.', ',')}° nauwkeurig.` + (n === yl || t === yl ? ` ${THE_CAP(yl)} is de planeet van je jaar.` : '') + (MALEFIC.includes(t) || t === chart.sectBenefic ? sectNote(chart, t) : ''),
      source: MALEFIC.includes(t) && chart.timeKnown ? `${SOURCES.transit} · ${SOURCES.sect}` : SOURCES.transit,
      strength: a.strength, applying: a.applying, exactAt: a.exactAt, endsAt: a.endsAt,
      // Jupiter en Saturnus blijven weken tot maanden binnen de marge (bij een omkeerpunt soms een maand binnen een halve graad).
      // Zo'n doorgang is de toon van een periode: hij staat bij de achtergrond en in het maand- en jaaroverzicht,
      // en het oordeel van één dag komt van wat snel beweegt: de Maan, de Zon, Mercurius, Venus en Mars.
      background: t === 'jupiter' || t === 'saturn',
    });
  }

  // 3. Achtergrond van deze weken: wie loopt er door het teken van je jaar, en hoe staat de planeet van je jaar ervoor.
  const yearTopic = prof.yearHouse ? PLACES[prof.yearHouse - 1].topic : NATURE[yl];
  for (const p of ['jupiter', 'venus', 'mars', 'saturn'] as Planet[]) {
    if (signOf(transits[p].lon) !== prof.yearSign) continue;
    const good = BENEFIC.includes(p);
    items.push({
      key: `in-${p}`, quality: good ? 'good' : 'bad', weight: cap(0.4 * (good ? 1 : sectFactor(chart, p))), topic: yearTopic, background: true,
      plain: good ? `Deze weken heb je de wind mee rond ${yearTopic}.` : `Deze weken is er extra geduld nodig rond ${yearTopic}.`,
      why: `${NAME[p]} loopt door ${SIGNS[prof.yearSign]}, het teken van je jaar.` + sectNote(chart, p), source: SOURCES.ingress,
    });
  }
  const rel = (signOf(transits[yl].lon) - prof.yearSign + 12) % 12;
  const sees = [0, 2, 3, 4, 6, 8, 9, 10].includes(rel);
  if (yl !== 'moon') {
    if (!sees) items.push({ key: 'yl-averse', quality: 'mixed', weight: 0.15, topic: yearTopic, background: true,
      plain: `Wat je dit jaar opbouwt rond ${yearTopic} komt nu met vertraging of via een omweg.`,
      why: `${THE_CAP(yl)}, de planeet van je jaar, staat in ${SIGNS[signOf(transits[yl].lon)]} en heeft vanuit dat teken geen zicht op ${SIGNS[prof.yearSign]}.`, source: SOURCES.profection });
    if (transits[yl].retro) items.push({ key: 'yl-retro', quality: 'mixed', weight: 0.15, topic: yearTopic, background: true,
      plain: `Zaken rond ${yearTopic} komen deze weken terug voor een tweede ronde.`,
      why: `${THE_CAP(yl)}, de planeet van je jaar, loopt schijnbaar terug langs de hemel.`, source: SOURCES.profection });
  }

  items.sort((a, b) => Number(!!a.background) - Number(!!b.background) || b.weight - a.weight);
  const { score, verdict } = judge(items);

  // 4. Planeeturen. Zonder geboortetijd is de secte onbekend: dan geen 'beste' of 'slechtste' van de twee.
  const hours = planetaryHours(date, o.lat, o.lng, o.tz);
  const marks: HourMark[] = [];
  if (hours) for (const h of hours.hours) {
    const r = h.ruler;
    let label: HourMark['label'] | null = null, note = '';
    if (!chart.timeKnown) {
      if (BENEFIC.includes(r)) { label = 'Goed'; note = `Uur van ${NAME[r]}: goed voor afspraken en gesprekken`; }
      else if (MALEFIC.includes(r)) { label = 'Voorzichtig'; note = `Uur van ${NAME[r]}: ${r === 'mars' ? 'doe rustig aan' : 'goed voor afmaken, niet voor beginnen'}`; }
    } else if (r === chart.sectBenefic) { label = 'Best'; note = `Uur van ${NAME[r]}: het gunstigste uur voor jou`; }
    else if (BENEFIC.includes(r)) { label = 'Goed'; note = `Uur van ${NAME[r]}: goed voor afspraken en gesprekken`; }
    else if (r === chart.contraryMalefic) { label = 'Liever niet'; note = `Uur van ${NAME[r]}: ${r === 'mars' ? 'kans op ruzie en haast' : 'begin niets nieuws'}`; }
    else if (r === chart.sectMalefic) { label = 'Voorzichtig'; note = `Uur van ${NAME[r]}: ${r === 'mars' ? 'doe rustig aan' : 'goed voor afmaken, niet voor beginnen'}`; }
    if (!label && r === yl) { label = 'Goed'; note = `Uur van ${THE(r)}, de planeet van je jaar`; }
    if (label) marks.push({ ...h, label, note });
  }

  // 5. Moderne laag: staat los van het oordeel hierboven.
  const modern: ModernItem[] = [];
  if (o.modern) {
    const pts: Partial<Record<Body, number>> = { ...chart.lons };
    if (!chart.timeKnown) delete pts.moon;
    for (const a of findAspects(OUTER, date, pts)) {
      if (a.orb > 2) continue;
      const out = a.a as 'uranus' | 'neptune' | 'pluto', n = a.b as Planet;
      modern.push({
        title: `${NAME[out]} ${a.kind.angle === 0 ? 'op' : a.kind.angle === 180 ? 'tegenover' : a.kind.name} je ${NAME[n]}`,
        text: `Dit raakt ${MODERN_POINT[n]}. ${a.kind.hard ? MODERN_OUTER[out].hard : MODERN_OUTER[out].soft}`, exact: a.orb < 0.5, strength: 1 - a.orb / 2,
      });
    }
  }

  return {
    date, key: dayKey(date, o.tz), tz: o.tz, score, verdict, items, prof, zr,
    moon: { lon: moonLon, sign: signOf(moonLon), house: moonHouse, phase: moonPhaseAngle(date), next: mn.next, leavesSignAt: mn.leavesSignAt },
    transits, hours, marks, modern,
  };
}

/** De regel die het oordeel van een dag het best samenvat (nooit een achtergrondregel). */
export function leadItem(f: DayFacts): Item | undefined {
  const fore = f.items.filter((i) => !i.background);
  return fore.find((x) => x.quality === (f.score >= 0 ? 'good' : 'bad')) ?? fore[0];
}

/** Score per dag vanaf vandaag, telkens om 12:00 plaatselijke tijd. */
export function dayScores(chart: Chart, from: Date, o: FactOptions, n: number): { date: Date; score: number; verdict: Verdict; topic: string }[] {
  const p = parts(from, o.tz);
  return Array.from({ length: n }, (_, i) => {
    const d = zonedToUtc(p.y, p.m, p.d + i, 12, 0, o.tz);
    const f = dayFacts(chart, d, { ...o, timing: false, modern: false });
    return { date: d, score: f.score, verdict: f.verdict, topic: f.verdict === 'rustig' ? '' : leadItem(f)?.topic ?? '' };
  });
}
export const weekScores = (chart: Chart, from: Date, o: FactOptions) => dayScores(chart, from, o, 7);
export { DAY };
