/** Rekenen met plaatselijke tijd in een IANA-tijdzone, inclusief historische zomertijd. */
export type Parts = { y: number; m: number; d: number; h: number; min: number; weekday: number };

const fmts = new Map<string, Intl.DateTimeFormat>();
function fmt(tz: string) {
  let f = fmts.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' });
    fmts.set(tz, f);
  }
  return f;
}
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function parts(date: Date, tz: string): Parts {
  const o: Record<string, string> = {};
  for (const p of fmt(tz).formatToParts(date)) o[p.type] = p.value;
  return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour, min: +o.minute, weekday: WD.indexOf(o.weekday) };
}

/**
 * Plaatselijke kloktijd naar UTC.
 * Bestaat de kloktijd twee keer (einde zomertijd), dan geldt de vroegste; bestaat hij niet (begin zomertijd), dan het moment direct na de sprong.
 */
export function zonedToUtc(y: number, m: number, d: number, h: number, min: number, tz: string): Date {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const offsetAt = (t: number) => { const p = parts(new Date(t), tz); return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min) - t; };
  const cands = [...new Set([guess - offsetAt(guess - 86400000), guess - offsetAt(guess + 86400000)])].sort((a, b) => a - b);
  const hit = cands.find((t) => { const p = parts(new Date(t), tz); return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min) === guess; });
  return new Date(hit ?? cands[cands.length - 1]);
}

export function startOfDay(date: Date, tz: string): Date {
  const p = parts(date, tz);
  return zonedToUtc(p.y, p.m, p.d, 0, 0, tz);
}

export function dayKey(date: Date, tz: string): string {
  const p = parts(date, tz);
  return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
}

export function addDays(date: Date, n: number, tz: string): Date {
  const p = parts(date, tz);
  return zonedToUtc(p.y, p.m, p.d + n, p.h, p.min, tz);
}

export const clock = (date: Date, tz: string) => {
  const p = parts(date, tz);
  return `${String(p.h).padStart(2, '0')}:${String(p.min).padStart(2, '0')}`;
};

export function offsetLabel(date: Date, tz: string): string {
  const p = parts(date, tz);
  const mins = Math.round((Date.UTC(p.y, p.m - 1, p.d, p.h, p.min) - date.getTime()) / 60000);
  const s = mins < 0 ? '-' : '+', a = Math.abs(mins);
  return `UTC${s}${Math.floor(a / 60)}${a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''}`;
}
