import { type Planet, sunEvent, DAY } from './astro';
import { parts, startOfDay } from './tz';
import { CHALDEAN_ORDER } from './zodiac';

export type Hour = { start: Date; end: Date; ruler: Planet; isDay: boolean; n: number };
export type HoursOfDay = { dayRuler: Planet; sunrise: Date; sunset: Date; hours: Hour[] };

/** Heer van de weekdag, zondag = 0. */
export const DAY_RULER: Planet[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];

function fromSunrise(sunrise: Date, lat: number, lng: number, tz: string): HoursOfDay | null {
  const sunset = sunEvent(sunrise, lat, lng, -1), nextRise = sunset && sunEvent(sunset, lat, lng, 1);
  if (!sunset || !nextRise) return null;
  const dayRuler = DAY_RULER[parts(sunrise, tz).weekday];
  let idx = CHALDEAN_ORDER.indexOf(dayRuler);
  const hours: Hour[] = [];
  const dl = (sunset.getTime() - sunrise.getTime()) / 12, nl = (nextRise.getTime() - sunset.getTime()) / 12;
  for (let n = 0; n < 24; n++) {
    const isDay = n < 12;
    const start = isDay ? sunrise.getTime() + n * dl : sunset.getTime() + (n - 12) * nl;
    hours.push({ start: new Date(start), end: new Date(start + (isDay ? dl : nl)), ruler: CHALDEAN_ORDER[idx % 7], isDay, n: n + 1 });
    idx++;
  }
  return { dayRuler, sunrise, sunset, hours };
}

/**
 * Planeeturen rond `date`. De planetaire dag begint bij zonsopkomst: twaalf daguren tot zonsondergang, twaalf nachturen tot de volgende opkomst.
 * Ligt `date` voor de zonsopkomst van de kalenderdag, dan loopt de vorige planetaire dag nog: de dagheer is die van gisteren
 * en de resterende nachturen van gisteren staan voor de uren van vandaag.
 */
export function planetaryHours(date: Date, lat: number, lng: number, tz: string): HoursOfDay | null {
  const sod = startOfDay(date, tz);
  const sunrise = sunEvent(sod, lat, lng, 1);
  if (!sunrise || sunrise.getTime() - sod.getTime() > DAY) return null;
  const today = fromSunrise(sunrise, lat, lng, tz);
  if (!today || date.getTime() >= sunrise.getTime()) return today;
  const prevRise = sunEvent(new Date(sod.getTime() - DAY), lat, lng, 1);
  const prev = prevRise && prevRise.getTime() < sod.getTime() ? fromSunrise(prevRise, lat, lng, tz) : null;
  if (!prev) return today;
  return { dayRuler: prev.dayRuler, sunrise, sunset: today.sunset, hours: [...prev.hours.filter((h) => !h.isDay && h.end.getTime() > date.getTime()), ...today.hours] };
}
