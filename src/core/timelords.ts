import { DAY, type Planet } from './astro';
import type { Chart } from './chart';
import { parts, zonedToUtc } from './tz';
import { RULER, signOf } from './zodiac';

export type Profection = {
  age: number; yearSign: number; yearHouse: number | null; yearLord: Planet; yearStart: Date; yearEnd: Date;
  monthSign: number; monthHouse: number | null; monthLord: Planet; monthStart: Date; monthEnd: Date;
};

/** Jaar- en maandprofectie: elk levensjaar één teken verder vanaf het rijzende teken (zonder geboortetijd: vanaf het teken van de Zon). */
export function profection(chart: Chart, now: Date): Profection {
  const tz = chart.profile.tz;
  const [by, bm, bd] = chart.profile.date.split('-').map(Number);
  const [bh, bmin] = (chart.profile.time ?? '12:00').split(':').map(Number);
  const n = parts(now, tz);
  let age = n.y - by;
  let yearStart = zonedToUtc(by + age, bm, bd, bh, bmin, tz);
  if (yearStart.getTime() > now.getTime()) { age -= 1; yearStart = zonedToUtc(by + age, bm, bd, bh, bmin, tz); }
  // Een moment voor de geboorte bestaat voor de profectie niet: het telt als het eerste levensjaar.
  if (age < 0) { age = 0; yearStart = zonedToUtc(by, bm, bd, bh, bmin, tz); }
  const yearEnd = zonedToUtc(by + age + 1, bm, bd, bh, bmin, tz);
  const base = chart.ascSign ?? signOf(chart.lons.sun);
  const yearSign = (base + age) % 12;
  let k = 0;
  while (k < 11 && zonedToUtc(by + age, bm + k + 1, bd, bh, bmin, tz).getTime() <= now.getTime()) k++;
  const monthSign = (yearSign + k) % 12;
  const house = (s: number) => (chart.ascSign === null ? null : ((s - chart.ascSign + 12) % 12) + 1);
  return {
    age, yearSign, yearHouse: house(yearSign), yearLord: RULER[yearSign], yearStart, yearEnd,
    monthSign, monthHouse: house(monthSign), monthLord: RULER[monthSign],
    monthStart: zonedToUtc(by + age, bm + k, bd, bh, bmin, tz), monthEnd: zonedToUtc(by + age, bm + k + 1, bd, bh, bmin, tz),
  };
}

/** Jaren per teken voor de zodiakale vrijlating (kleine jaren van de heerser; Steenbok 27, Waterman 30). */
export const ZR_YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];

export type Releasing = { l1Sign: number; l1Start: Date; l1End: Date; l2Sign: number; l2Start: Date; l2End: Date; loosed: boolean; peak: boolean };

/** Zodiakale vrijlating vanaf een lot (Valens IV): niveau 1 in jaren van 360 dagen, niveau 2 in maanden van 30 dagen. */
export function releasing(lot: number, birth: Date, now: Date, fortune: number | null): Releasing {
  let sign = signOf(lot), t = birth.getTime();
  for (let guard = 0; guard < 40; guard++) {
    const len = ZR_YEARS[sign] * 360 * DAY;
    if (now.getTime() < t + len) {
      let s2 = sign, t2 = t, steps = 0, loosed = false;
      for (;;) {
        const len2 = ZR_YEARS[s2] * 30 * DAY;
        const end2 = Math.min(t2 + len2, t + len);
        if (now.getTime() < end2) {
          const fs = fortune === null ? null : signOf(fortune);
          const peak = fs !== null && (s2 - fs + 12) % 3 === 0;
          return { l1Sign: sign, l1Start: new Date(t), l1End: new Date(t + len), l2Sign: s2, l2Start: new Date(t2), l2End: new Date(end2), loosed, peak };
        }
        t2 += len2; steps++;
        // Na een volle ronde van twaalf tekens springt de reeks naar het tegenoverliggende teken: het losmaken van de band.
        if (steps === 12) { s2 = (sign + 6) % 12; loosed = true; } else s2 = (s2 + 1) % 12;
      }
    }
    t += len; sign = (sign + 1) % 12;
  }
  throw new Error('vrijlating buiten bereik');
}
