import { describe, it, expect } from 'vitest';
import { computeChart } from '../src/core/chart';
import { loveView } from '../src/core/love';
import { norm, lon } from '../src/core/astro';
import { signOf, RULER } from '../src/core/zodiac';
import { P, NIGHT, SOUTH, NOW } from './profile';

describe('liefde', () => {
  const c = computeChart(P), L = loveView(c, NOW, '2026-12-27');
  it('zevende plaats ligt tegenover het rijzende teken en heeft de klassieke heer', () => {
    expect(L.seventh!.sign).toBe((c.ascSign! + 6) % 12); expect(L.seventh!.lord).toBe(RULER[L.seventh!.sign]);
    expect(L.seventh!.planets.every((p) => signOf(c.lons[p]) === L.seventh!.sign)).toBe(true); expect(L.venus.house).toBe(7);
  });
  it('Lot van Eros: bij dag van de Daimon naar Venus, bij nacht omgekeerd', () => {
    expect(L.eros!.lon).toBeCloseTo(norm(c.asc! + c.lons.venus - c.spirit!), 6);
    const n = computeChart(NIGHT), Ln = loveView(n, NOW, '2026-12-27'); expect(Ln.eros!.lon).toBeCloseTo(norm(n.asc! + n.spirit! - n.lons.venus), 6);
    expect(L.eros!.lord).toBe(RULER[L.eros!.sign]);
  });
  it('Venus en Mars per heel teken', () => {
    for (const prof of [P, NIGHT, SOUTH]) {
      const ch = computeChart(prof), d = (signOf(ch.lons.mars) - signOf(ch.lons.venus) + 12) % 12, vm = loveView(ch, NOW, '2026-12-27').venusMars;
      expect(vm).toBe(d === 0 ? 0 : d === 2 || d === 10 ? 60 : d === 3 || d === 9 ? 90 : d === 4 || d === 8 ? 120 : d === 6 ? 180 : null);
    }
  });
  it('jaren: het jaar op de zevende plaats staat erin, elk jaar heeft een reden, geen dubbelen', () => {
    const y7 = L.years.find((y) => y.reasons.includes('Het jaar valt op je zevende plaats'))!;
    expect(y7).toBeTruthy(); expect((c.ascSign! + y7.age) % 12).toBe(L.seventh!.sign);
    expect(L.years.every((y) => y.reasons.length > 0)).toBe(true); expect(new Set(L.years.map((y) => y.age)).size).toBe(L.years.length);
  });
  it('gebeurtenissen: op volgorde, binnen een jaar, alleen over Venus, de heer van de zevende of de zevende plaats', () => {
    expect(L.events.length).toBeGreaterThan(0);
    for (let i = 0; i < L.events.length; i++) {
      const e = L.events[i]; expect(e.date.getTime()).toBeGreaterThanOrEqual(NOW.getTime()); expect(e.date.getTime()).toBeLessThanOrEqual(NOW.getTime() + 366 * 86400000);
      expect(/geboorte-Venus$|geboorte-Saturnus$|zevende plaats$/.test(e.title)).toBe(true); expect(/ongelukje|volhouden/.test(e.plain)).toBe(false);
      if (i) expect(e.date.getTime()).toBeGreaterThanOrEqual(L.events[i - 1].date.getTime());
    }
  });
  it('Venus als heer van de zevende, en een planeet die al in de zevende plaats staat', () => {
    // Ram rijst: Weegschaal is de zevende plaats, Venus haar heer.
    const ch = computeChart({ ...P, date: '1990-10-15', time: '17:30' }), lv = loveView(ch, NOW, '2026-12-27');
    expect(lv.seventh!.lord).toBe('venus'); expect(lv.events.every((e) => /geboorte-Venus$|zevende plaats$/.test(e.title))).toBe(true);
    for (const prof of [P, NIGHT, SOUTH]) for (const when of [NOW, new Date('2028-03-01T12:00:00Z'), new Date('2033-06-01T12:00:00Z')]) {
      const c2 = computeChart(prof), l2 = loveView(c2, when, when.toISOString().slice(0, 10)), s7 = (c2.ascSign! + 6) % 12;
      for (const pl of ['venus', 'jupiter'] as const) if (signOf(lon(pl, when)) === s7) expect(l2.events.some((e) => e.title.toLowerCase().startsWith(pl === 'venus' ? 'venus staat nu' : 'jupiter staat nu'))).toBe(true);
      for (const e of l2.events) if (e.end) expect(e.end.getTime()).toBeGreaterThan(e.date.getTime());
    }
  });
  it('zonder geboortetijd: Venus wel, zevende plaats en Eros niet', () => {
    const u = loveView(computeChart({ ...P, time: null }), NOW, '2026-12-27');
    expect(u.seventh).toBeNull(); expect(u.eros).toBeNull(); expect(u.venus.house).toBeNull(); expect(u.events.every((e) => e.title.endsWith('geboorte-Venus'))).toBe(true);
  });
});
