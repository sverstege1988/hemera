import type { Chart } from './core/chart';
import { houseOf, ascLord } from './core/chart';
import type { DayFacts, Item } from './core/day';
import { PLANETS, type Planet, DAY } from './core/astro';
import { clock, parts } from './core/tz';
import { NAME, THE_CAP, PLACES, NATURE, MEANS, WEEKDAYS, MONTHS, MONTHS_SHORT } from './texts/nl';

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
  if (i.exactAt && i.exactAt.getTime() > now.getTime()) bits.push(`exact over ${span(now, i.exactAt)}`);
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
  const dayOf = (d: Date) => { const p = parts(d, f.tz); return `${p.y}-${p.m}-${p.d}`; };
  const upcoming = f.marks.filter((m) => m.end.getTime() > now.getTime() && (m.label === 'Best' || m.label === 'Goed'));
  // Eerst een uur op dezelfde kalenderdag en voor elven 's avonds; anders pas een nachtuur, en dan zeggen we dat erbij.
  const today = upcoming.filter((m) => dayOf(m.start) === dayOf(f.date) && parts(m.start, f.tz).h < 23);
  const best = today.find((m) => m.label === 'Best') ?? today[0];
  const night = upcoming.find((m) => !today.includes(m));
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
