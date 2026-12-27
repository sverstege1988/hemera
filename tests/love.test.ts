import { describe, it, expect } from 'vitest';
import { computeChart } from '../src/core/chart';
import { loveView, loveDay, feelingsAt, erosLon } from '../src/core/love';
import { dayFacts } from '../src/core/day';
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

describe('liefde op één dag', () => {
  const c = computeChart(P), o = { lat: P.lat, lng: P.lng, tz: P.tz };
  it('de Maan ten opzichte van Venus en Mars volgt het teken van de Maan', () => {
    const vs = signOf(c.lons.venus);
    expect(loveDay(c, NOW, vs, null).moonVenus).toBe('together'); expect(loveDay(c, NOW, (vs + 4) % 12, null).moonVenus).toBe('soft');
    expect(loveDay(c, NOW, (vs + 3) % 12, null).moonVenus).toBe('hard'); expect(loveDay(c, NOW, (vs + 1) % 12, null).moonVenus).toBeNull();
  });
  it('de toenadering van de Maan telt alleen bij Venus of Mars en binnen een dag', () => {
    const k = (angle: number) => ({ angle });
    expect(loveDay(c, NOW, 0, { planet: 'jupiter', kind: k(0), at: new Date(NOW.getTime() + 3600000) }).moonTo).toBeNull();
    expect(loveDay(c, NOW, 0, { planet: 'venus', kind: k(120), at: new Date(NOW.getTime() + 3600000) }).moonTo).toMatchObject({ planet: 'venus', hard: false });
    expect(loveDay(c, NOW, 0, { planet: 'mars', kind: k(0), at: new Date(NOW.getTime() + 3600000) }).moonTo).toMatchObject({ planet: 'mars', hard: true });
    expect(loveDay(c, NOW, 0, { planet: 'venus', kind: k(0), at: new Date(NOW.getTime() + 30 * 3600000) }).moonTo).toBeNull();
    // Met het einde van de kalenderdag erbij telt alleen wat voor middernacht exact wordt.
    const end = new Date(NOW.getTime() + 5 * 3600000);
    expect(loveDay(c, NOW, 0, { planet: 'venus', kind: k(0), at: new Date(NOW.getTime() + 6 * 3600000) }, end).moonTo).toBeNull();
    expect(loveDay(c, NOW, 0, { planet: 'venus', kind: k(0), at: new Date(NOW.getTime() + 4 * 3600000) }, end).moonTo).not.toBeNull();
  });
  it('over een half jaar komen alle vier de tonen voor en is geen toon de standaard', () => {
    for (const prof of [P, NIGHT, SOUTH]) {
      const ch = computeChart(prof), oo = { lat: prof.lat, lng: prof.lng, tz: prof.tz }, n: Record<string, number> = {};
      for (let i = 0; i < 180; i++) { const t = new Date(NOW.getTime() + i * 86400000), f = dayFacts(ch, t, oo); const tone = loveDay(ch, t, f.moon.sign, f.moon.next).tone; n[tone] = (n[tone] ?? 0) + 1; }
      for (const tone of ['warm', 'vurig', 'gespannen', 'stil']) { expect(n[tone] ?? 0).toBeGreaterThan(5); expect(n[tone] ?? 0).toBeLessThan(110); }
      // Een doorgang die weken duurt mag niet weken achter elkaar dezelfde toon geven; een rustige dag heeft geen Maan die Venus of Mars bereikt.
      let run = 0, longest = 0, prev = '';
      for (let i = 0; i < 365; i++) { const t = new Date(NOW.getTime() + i * 86400000), f = dayFacts(ch, t, oo), L = loveDay(ch, t, f.moon.sign, f.moon.next); if (L.tone === 'stil') expect(L.moonTo).toBeNull(); if (L.tone !== 'stil' && L.tone === prev) run++; else run = 1; prev = L.tone; if (L.tone !== 'stil') longest = Math.max(longest, run); }
      expect(longest).toBeLessThan(10);
    }
  });
  it('gevoelens: binnen 3 graden, gesorteerd op sterkte, Eros alleen met geboortetijd', () => {
    const f = feelingsAt(c, NOW);
    for (let i = 0; i < f.length; i++) { expect(f[i].aspect.orb).toBeLessThanOrEqual(3); if (i) expect(f[i].aspect.strength).toBeLessThanOrEqual(f[i - 1].aspect.strength); }
    const u = computeChart({ ...P, time: null }); expect(erosLon(u)).toBeNull();
    for (let i = 0; i < 60; i++) expect(feelingsAt(u, new Date(NOW.getTime() + i * 86400000 * 3)).every((x) => x.target !== 'eros')).toBe(true);
    expect(loveDay(u, NOW, dayFacts(u, NOW, o).moon.sign, null).tone).toBeTruthy();
  });
});
