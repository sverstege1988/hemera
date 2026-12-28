import type { Chart } from './core/chart';
import { houseOf, ascLord } from './core/chart';
import type { DayFacts, Item } from './core/day';
import { PLANETS, type Planet, DAY } from './core/astro';
import { clock, parts } from './core/tz';
import { NAME, THE, THE_CAP, PLACES, NATURE, MEANS, GIVES, WEEKDAYS, MONTHS, MONTHS_SHORT } from './texts/nl';
import { rateLord, sayReasons } from './core/years';
import { RULER, SIGNS, signOf } from './core/zodiac';

export type Report = {
  dateLine: string; headline: string; sub: string;
  goodFor: string; watchOut: string; bestMoment: string;
  /** De toon van deze weken: de zwaarste achtergrondregel, of leeg. */
  theseWeeks: string;
  verdictLabel: string;
};

const cut = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const fmtDate = (d: Date, tz: string) => { const p = parts(d, tz); return `${WEEKDAYS[p.weekday]} ${p.d} ${MONTHS[p.m - 1]} ${p.y}`; };
export const fmtShort = (d: Date, tz: string) => { const p = parts(d, tz); return `${p.d} ${MONTHS_SHORT[p.m - 1]}`; };

/** Hoe lang iets nog duurt, in gewone taal. */
export function span(from: Date, to: Date): string {
  const days = (to.getTime() - from.getTime()) / DAY;
  if (days < 1 / 24) return 'minder dan een uur';
  if (days < 1) { const h = Math.round(days * 24); return `${h} uur`; }
  if (days < 60) { const d = Math.round(days); return d === 1 ? '1 dag' : `${d} dagen`; }
  const m = Math.round(days / 30); return `${m} maanden`;
}
/**
 * Sterkte en duur van een aspect in één regel.
 * endsAt null betekent: uitgerekend, en het aspect loopt langer dan de zoekperiode van ruim een jaar. undefined betekent: nog niet uitgerekend.
 */
export function timingLine(i: Pick<Item, 'applying' | 'exactAt' | 'endsAt' | 'strength'>, now: Date): string {
  const bits: string[] = [];
  if (i.strength !== undefined) bits.push(i.strength > 0.95 ? 'Exact' : i.strength > 0.6 ? 'Sterk' : i.strength > 0.3 ? 'Matig' : 'Zwak');
  if (i.applying !== undefined) bits.push(i.applying ? 'wordt sterker' : 'neemt af');
  // Neemt het aspect nu af maar wordt het later toch nog exact, dan keert de planeet onderweg om en komt zij terug.
  if (i.exactAt && i.exactAt.getTime() > now.getTime()) bits.push(i.applying === false ? `komt terug: opnieuw exact over ${span(now, i.exactAt)}` : `exact over ${span(now, i.exactAt)}`);
  if (i.endsAt) bits.push(`voorbij over ${span(now, i.endsAt)}`);
  else if (i.endsAt === null && i.strength !== undefined) bits.push('duurt nog meer dan een jaar');
  return bits.join(' · ');
}

/** Per onderwerp het saldo van steun en tegenwind, zodat één onderwerp nooit tegelijk bij 'gunstig' en bij 'pas op' staat. */
function topicBalance(items: Item[]): { good: [string, number][]; bad: [string, number][] } {
  const net = new Map<string, number>();
  for (const i of items) if (!i.background && i.quality !== 'mixed') net.set(i.topic, (net.get(i.topic) ?? 0) + (i.quality === 'good' ? i.weight : -i.weight));
  const all = [...net.entries()];
  // Alleen onderwerpen met een merkbaar saldo; het zwaarste staat voorop.
  return { good: all.filter(([, v]) => v >= 0.15).sort((a, b) => b[1] - a[1]), bad: all.filter(([, v]) => v <= -0.15).sort((a, b) => a[1] - b[1]) };
}

/** Het beste en het af te raden uur dat nog komt: eerst een uur op dezelfde kalenderdag en voor elven 's avonds, anders pas een nachtuur. */
export function pickHours(f: DayFacts, now: Date) {
  const dayOf = (d: Date) => { const p = parts(d, f.tz); return `${p.y}-${p.m}-${p.d}`; };
  const sameDay = (m: { start: Date }) => dayOf(m.start) === dayOf(f.date) && parts(m.start, f.tz).h < 23;
  const upcoming = f.marks.filter((m) => m.end.getTime() > now.getTime());
  const good = upcoming.filter((m) => m.label === 'Best' || m.label === 'Goed'), today = good.filter(sameDay);
  const avoid = upcoming.filter((m) => (m.label === 'Liever niet' || m.label === 'Voorzichtig') && sameDay(m));
  return { best: today.find((m) => m.label === 'Best') ?? today[0], night: good.find((m) => !today.includes(m)), avoid: avoid.find((m) => m.label === 'Liever niet') ?? avoid[0] };
}

/** `now` bepaalt welke uren nog komen; voor een toekomstige dag geef je de zonsopkomst van die dag. */
export function buildReport(f: DayFacts, now: Date): Report {
  const { good, bad } = topicBalance(f.items);
  // Valt het saldo van een onderwerp weg tegen zijn tegenhanger, dan noemt de kop het onderwerp van de zwaarste regel.
  const fore = f.items.filter((i) => !i.background && i.quality !== 'mixed').sort((x, y) => y.weight - x.weight);
  const g = good[0]?.[0] ?? (f.verdict === 'gunstig' ? fore.find((i) => i.quality === 'good')?.topic : undefined);
  const b = bad[0]?.[0] ?? (f.verdict === 'lastig' ? fore.find((i) => i.quality === 'bad')?.topic : undefined);
  const bw = bad[0] ? -bad[0][1] : 0, gw = good[0]?.[1] ?? 0;
  const headline =
    f.verdict === 'gunstig' ? `Een goede dag voor ${g ?? 'wat je voorneemt'}`
      : f.verdict === 'lastig' ? `Doe vandaag rustig aan met ${b ?? 'grote stappen'}`
        : f.verdict === 'gemengd' ? (g && b ? `Goed voor ${g}, voorzichtig met ${b}` : `Een dag met twee kanten rond ${g ?? b ?? fore[0]?.topic ?? 'wat je doet'}`)
          : 'Een rustige dag zonder grote uitschieters';
  const sub =
    f.verdict === 'gunstig' ? (b && bw >= 0.2 ? `Met één ding om op te letten: ${b}.` : 'Er is vandaag weinig dat tegenwerkt.')
      : f.verdict === 'lastig' ? (g && gw >= 0.2 ? `Wat wel meezit: ${g}.` : 'Niets wat niet tot morgen kan wachten.')
        : f.verdict === 'gemengd' ? 'Kies vandaag waar je je energie in steekt.'
          : 'De hemel vraagt vandaag weinig van je. Gewoon doorgaan met wat er ligt.';
  const list = (xs: [string, number][]) => xs.slice(0, 2).map(([t]) => t).join('; ');
  const { best, night } = pickHours(f, now);
  return {
    dateLine: fmtDate(f.date, f.tz), headline, sub,
    goodFor: good.length ? cut(list(good)) + '.' : 'Afmaken wat er ligt; geen dag voor grote stappen.',
    watchOut: !bad.length ? 'Niets in het bijzonder.' : bw < 0.25 ? `Weinig; hooguit ${b}.` : cut(list(bad)) + '.',
    bestMoment: best ? `Tussen ${clock(best.start, f.tz)} en ${clock(best.end, f.tz)}.`
      : night ? `Overdag geen gunstig uur meer; vannacht tussen ${clock(night.start, f.tz)} en ${clock(night.end, f.tz)}.` : 'Geen uitgesproken gunstig uur meer.',
    theseWeeks: f.items.filter((i) => i.background && i.quality !== 'mixed').sort((x, y) => y.weight - x.weight)[0]?.plain ?? '',
    verdictLabel: { gunstig: 'Gunstig', gemengd: 'Gemengd', lastig: 'Lastig', rustig: 'Rustig' }[f.verdict],
  };
}

/** Drie zinnen over de radix in gewone taal, afgeleid uit vaste regels. */
export function plainChart(c: Chart): string[] {
  const out: string[] = [];
  const al = ascLord(c);
  if (al) {
    const h = houseOf(c, c.lons[al])!;
    out.push(`${THE_CAP(al)} bestuurt je horoscoop en staat in je ${h}e plaats: je leven richt zich als vanzelf op ${PLACES[h - 1].topic}.`);
  }
  const ranked = [...PLANETS].sort((a, b) => c.score[b] - c.score[a]);
  const strong = ranked[0], weak = ranked[ranked.length - 1];
  const where = (p: Planet) => { const h = houseOf(c, c.lons[p]); return h ? PLACES[h - 1].topic : NATURE[p]; };
  if (c.score[strong] > 0) out.push(`Je sterkste planeet is ${NAME[strong]} (${MEANS[strong]}). Daar heb je de wind mee, vooral rond ${where(strong)}.`);
  if (c.timeKnown) out.push(`De meeste tegenwind komt van ${NAME[c.contraryMalefic]}, rond ${where(c.contraryMalefic)}. Je grootste steun is ${NAME[c.sectBenefic]}, rond ${where(c.sectBenefic)}.`);
  else if (c.score[weak] < 0) out.push(`${THE_CAP(weak)} staat zwak. Wat daarbij hoort (${MEANS[weak]}) kost je meer moeite.`);
  return out;
}

/**
 * De toelichting bij het dagrapport: dezelfde regels als in 'in het kort', maar uitgeschreven tot een lopend verhaal.
 * Elke zin komt uit een regel van die dag; er wordt niets bij verzonnen.
 */
export function narrative(f: DayFacts, now: Date, isToday = true): string[] {
  const out: string[] = [];
  const yl = f.prof.yearLord, yearTopic = f.prof.yearHouse ? PLACES[f.prof.yearHouse - 1].topic : NATURE[yl];
  const monthTopic = f.prof.monthHouse ? PLACES[f.prof.monthHouse - 1].topic : NATURE[f.prof.monthLord];
  out.push(`Je zit in een levensjaar dat draait om ${yearTopic}; ${THE(yl)} voert het. Binnen dat jaar ligt deze maand de nadruk op ${monthTopic}, met ${THE(f.prof.monthLord)} als planeet van de maand. Tegen die achtergrond lees je de dag.`);

  const fore = f.items.filter((i) => !i.background);
  const moon = fore.find((i) => i.key === 'moon');
  const seen = new Set<string>(moon ? [moon.plain] : []);
  const rest = fore.filter((i) => i.key !== 'moon' && i.weight >= 0.15 && !seen.has(i.plain) && seen.add(i.plain)).slice(0, 3);
  if (moon) {
    const at = moon.exactAt && moon.exactAt.getTime() > now.getTime() && dayKeyOf(moon.exactAt, f.tz) === dayKeyOf(f.date, f.tz) ? ` Dat is het sterkst rond ${clock(moon.exactAt, f.tz)}.` : '';
    const agrees = (f.verdict === 'gunstig' && moon.quality === 'good') || (f.verdict === 'lastig' && moon.quality === 'bad');
    out.push(f.verdict === 'rustig' ? `Geen van de regels weegt vandaag zwaar. De Maan geeft wel een lichte kleur. ${moon.plain}${at}`
      : agrees ? `${f.verdict === 'gunstig' ? 'De dag heeft de wind mee.' : 'De dag vraagt voorzichtigheid.'} De Maan zet de toon. ${moon.plain}${at}`
        : `${f.verdict === 'gunstig' ? 'De dag heeft de wind mee.' : f.verdict === 'lastig' ? 'De dag vraagt voorzichtigheid.' : 'De dag trekt twee kanten op.'} De Maan zelf is vandaag bijzaak. ${moon.plain}${at}${rest.length ? ' Het oordeel komt van wat hieronder staat.' : ''}`);
  }
  const when = (d: Date) => (isToday ? `exact over ${span(now, d)}` : `exact op ${fmtShort(d, f.tz)}`);
  if (rest.length) out.push('Daarnaast speelt er dit. ' + rest.map((i) => { const t = i.exactAt && i.exactAt.getTime() > now.getTime() ? ` (${when(i.exactAt)})` : i.applying === false ? ' (dit neemt al af)' : ''; return i.plain.replace(/\.$/, '') + t + '.'; }).join(' '));

  const { best, night, avoid } = pickHours(f, now);
  const hours = [
    best ? `Wil je iets beginnen of iemand iets vragen, doe het dan tussen ${clock(best.start, f.tz)} en ${clock(best.end, f.tz)}: dat is het uur van ${THE(best.ruler)}.` : night ? `Overdag is er geen gunstig uur meer; vannacht tussen ${clock(night.start, f.tz)} en ${clock(night.end, f.tz)} is het uur van ${THE(night.ruler)}.` : '',
    avoid ? `Tussen ${clock(avoid.start, f.tz)} en ${clock(avoid.end, f.tz)}, het uur van ${THE(avoid.ruler)}, kun je beter niets belangrijks in gang zetten.` : '',
  ].filter(Boolean);
  if (hours.length) out.push(hours.join(' '));

  const bseen = new Set<string>();
  const back = f.items.filter((i) => i.background && !bseen.has(i.plain) && bseen.add(i.plain)).slice(0, 2);
  if (back.length) out.push('Op de achtergrond, voor langer dan vandaag. ' + back[0].plain + (back[1] ? (back[1].quality !== back[0].quality && back[0].quality !== 'mixed' && back[1].quality !== 'mixed' ? ' Daartegenover staat: ' + back[1].plain.charAt(0).toLowerCase() + back[1].plain.slice(1) : ' ' + back[1].plain) : ''));
  return out;
}
const dayKeyOf = (d: Date, tz: string) => { const p = parts(d, tz); return `${p.y}-${p.m}-${p.d}`; };

const AREA = ['Jezelf', 'Geld en bezit', 'Contact en omgeving', 'Thuis en familie', 'Plezier en kinderen', 'Gezondheid en dagelijks werk', 'Een partner', 'Verlies en gedeeld geld', 'Reizen, studie en overtuiging', 'Werk en aanzien', 'Vrienden en plannen', 'Rust en het verborgene'];
const AREA_ORDER = [1, 10, 7, 2, 5, 4, 11, 6, 9, 3, 8, 12];
export type LifeArea = { house: number; title: string; sign: string; verdict: 'gunstig' | 'gemengd' | 'zwaar'; text: string[] };

/**
 * Je geboortehoroscoop per levensgebied: wat er in de plaats staat, welke planeet haar bestuurt en hoe die ervoor staat.
 * Alleen met geboortetijd; zonder ascendant zijn er geen plaatsen.
 */
export function lifeAreas(c: Chart): LifeArea[] {
  if (c.ascSign === null) return [];
  return AREA_ORDER.map((h) => {
    const sign = (c.ascSign! + h - 1) % 12, lord = RULER[sign], text: string[] = [];
    const here = PLANETS.filter((p) => signOf(c.lons[p]) === sign);
    for (const p of here) {
      if (p === 'venus' || p === 'jupiter') text.push(`${NAME[p]} staat hier en brengt ${GIVES[p].good}${p === c.sectBenefic ? '; bij jou is dat de sterkste steun die er is' : ''}.`);
      else if (p === 'mars' || p === 'saturn') text.push(p === c.contraryMalefic ? `${NAME[p]} staat hier en geeft druk: ${GIVES[p].bad}. Bij jou weegt dat zwaar.` : `${NAME[p]} staat hier en vraagt inzet, maar werkt bij jou milder dan gewoonlijk: ${GIVES[p].good}.`);
      else text.push(`${THE_CAP(p)} staat hier: ${NATURE[p]} spelen in dit gebied een hoofdrol.`);
    }
    if (!here.length) text.push('Geen planeten hier; de planeet die het gebied bestuurt vertelt het verhaal.');
    const lh = houseOf(c, c.lons[lord])!, r = rateLord(c, lord);
    text.push(lh === h ? `${THE_CAP(lord)} bestuurt dit gebied en staat er zelf in: het staat op eigen benen.` : `${THE_CAP(lord)} bestuurt dit gebied en staat in je ${lh}e plaats: wat hier gebeurt, loopt via ${PLACES[lh - 1].topic}.`);
    // De planeet die het gebied bestuurt geeft het oordeel, maar de zwaarste boosdoener of de grootste weldoener in het gebied zelf stelt het bij.
    const spoil = c.timeKnown && r.rating === 'gunstig' && here.includes(c.contraryMalefic), mend = c.timeKnown && r.rating === 'zwaar' && here.includes(c.sectBenefic);
    const verdict = spoil || mend ? 'gemengd' : r.rating;
    text.push(`${THE_CAP(lord)} ${sayReasons(r.reasons)}. ${spoil ? `De planeet die dit gebied bestuurt staat er dus goed voor, maar ${NAME[c.contraryMalefic]} in het gebied zelf maakt het onrustig. Dit gebied geeft en neemt.` : mend ? `De planeet die dit gebied bestuurt heeft het dus zwaar, maar ${NAME[c.sectBenefic]} in het gebied zelf verzacht dat. Dit gebied geeft en neemt.` : verdict === 'gunstig' ? 'Dit is een gebied waar je de wind mee hebt.' : verdict === 'zwaar' ? 'Dit gebied vraagt meer van je dan gemiddeld.' : 'Dit gebied geeft en neemt.'}`);
    return { house: h, title: AREA[h - 1], sign: SIGNS[sign], verdict, text };
  });
}

/** Zonder geboortetijd: je zeven planeten elk in één alinea. */
export function planetLines(c: Chart): { planet: Planet; text: string }[] {
  return PLANETS.filter((p) => !(p === 'moon' && !c.timeKnown)).map((p) => {
    const r = rateLord(c, p);
    return { planet: p, text: `${THE_CAP(p)} gaat over ${MEANS[p]}, en staat bij jou in ${SIGNS[signOf(c.lons[p])]}. ${r.reasons.length ? THE_CAP(p) + ' ' + sayReasons(r.reasons) + '. ' : ''}${r.rating === 'gunstig' ? 'Hier heb je de wind mee.' : r.rating === 'zwaar' ? 'Hier moet je meer voor doen dan een ander.' : 'Dit geeft en neemt.'}` };
  });
}
