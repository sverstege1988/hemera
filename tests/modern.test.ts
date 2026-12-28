import { describe, it, expect } from 'vitest';
import * as A from 'astronomy-engine';
import { computeChart } from '../src/core/chart';
import { placidus, houseIn, modernChart, modernDay, modernYear, modernNatal, slowPasses, valence, transitOrb, BODIES } from '../src/core/modern';
import { dayFacts } from '../src/core/day';
import { lon, norm, speed } from '../src/core/astro';
import { wrap } from '../src/core/aspects';
import { zonedToUtc } from '../src/core/tz';
import { P, NIGHT, SOUTH, O, NOW } from './profile';

describe('Placidus-huizen', () => {
  it('eerste en tiende cusp zijn de ascendant en de midhemel; de cusps lopen op', () => {
    for (const prof of [P, NIGHT, SOUTH]) {
      const c = computeChart(prof), cu = placidus(c.utc, prof.lat, prof.lng)!;
      expect(Math.abs(wrap(cu[0] - c.asc!))).toBeLessThan(0.01); expect(Math.abs(wrap(cu[9] - c.mc!))).toBeLessThan(0.01);
      let sum = 0; for (let i = 0; i < 12; i++) { const span = norm(cu[(i + 1) % 12] - cu[i]); expect(span).toBeGreaterThan(5); expect(span).toBeLessThan(80); sum += span; }
      expect(sum).toBeCloseTo(360, 6);
      for (let i = 0; i < 6; i++) expect(Math.abs(wrap(cu[i + 6] - cu[i] - 180))).toBeLessThan(1e-6);
    }
  });
  it('een tussencusp verdeelt de halve dagboog van zijn eigen punt in drieën (onafhankelijke controle)', () => {
    const c = computeChart(P), t = A.MakeTime(c.utc), cu = placidus(c.utc, P.lat, P.lng)!;
    const eps = (A.e_tilt(t).tobl * Math.PI) / 180, phi = (P.lat * Math.PI) / 180, ramc = norm(A.SiderealTime(t) * 15 + P.lng);
    for (const [idx, part] of [[10, 1 / 3], [11, 2 / 3]] as const) {
      const l = (cu[idx] * Math.PI) / 180;
      const ra = norm((Math.atan2(Math.sin(l) * Math.cos(eps), Math.cos(l)) * 180) / Math.PI), dec = Math.asin(Math.sin(eps) * Math.sin(l));
      const dsa = 90 + (Math.asin(Math.tan(phi) * Math.tan(dec)) * 180) / Math.PI;
      expect(Math.abs(wrap(ra - ramc - part * dsa))).toBeLessThan(0.001);
    }
  });
  it('vlak onder de poolcirkel: het eerste huis is altijd de ascendant, en een onbruikbare uitkomst valt terug op hele tekens', () => {
    for (const lat of [60, 64, 65, 66, 66.5]) for (let h = 0; h < 24; h += 3) {
      const d = new Date(Date.UTC(1990, 2, 15, h, 17)), cu = placidus(d, lat, 25);
      if (!cu) continue;
      const ch = computeChart({ ...P, lat, lng: 25, tz: 'UTC', time: `${String(h).padStart(2, '0')}:17` });
      expect(Math.abs(wrap(cu[0] - ch.asc!))).toBeLessThan(0.001);
      const seq = [cu[9], cu[10], cu[11], cu[0], cu[1], cu[2], cu[3]]; for (let i = 1; i < seq.length; i++) expect(norm(seq[i] - cu[9])).toBeGreaterThan(norm(seq[i - 1] - cu[9]));
    }
  });
  it('boven de poolcirkel bestaat het stelsel niet; de app valt dan terug op hele tekens', () => {
    expect(placidus(new Date('2026-06-21T12:00:00Z'), 78.2, 15.6)).toBeNull();
    const m = modernChart(computeChart({ ...P, lat: 78.2, lng: 15.6, tz: 'Arctic/Longyearbyen' }));
    expect(m.placidus).toBe(false); expect(m.cusps).toHaveLength(12);
  });
  it('houseIn: elke lengte valt in precies één huis', () => {
    const cu = placidus(computeChart(P).utc, P.lat, P.lng)!;
    for (let l = 0; l < 360; l += 0.7) { const h = houseIn(cu, l); expect(h).toBeGreaterThanOrEqual(1); expect(h).toBeLessThanOrEqual(12); expect(norm(l - cu[h - 1])).toBeLessThan(norm(cu[h % 12] - cu[h - 1])); }
    expect(houseIn(cu, cu[0] + 0.001)).toBe(1); expect(houseIn(cu, cu[9] + 0.001)).toBe(10);
  });
});

describe('moderne dag', () => {
  const c = computeChart(P);
  it('aspecten binnen de marge, juiste gevoelskleur, snelle en trage gescheiden', () => {
    const d = modernDay(c, NOW);
    for (const h of [...d.today, ...d.background]) { expect(h.orb).toBeLessThanOrEqual(transitOrb(h.mover)); expect(h.strength).toBeGreaterThanOrEqual(0); expect(h.valence).toBe(valence(h.mover, h.kind.angle)); }
    expect(d.today.every((h) => !h.slow)).toBe(true); expect(d.background.every((h) => h.slow)).toBe(true);
    expect(valence('venus', 120)).toBe('flow'); expect(valence('jupiter', 90)).toBe('friction'); expect(valence('pluto', 0)).toBe('intense'); expect(valence('saturn', 0)).toBe('friction'); expect(valence('sun', 0)).toBe('flow');
  });
  it('de toon wisselt: over een half jaar komen alle vier voor en is geen toon de standaard', () => {
    for (const prof of [P, NIGHT, SOUTH, { ...P, time: null }]) {
      const ch = computeChart(prof), n: Record<string, number> = {};
      let run = 0, longest = 0, prev = '';
      for (let i = 0; i < 180; i++) { const tone = modernDay(ch, new Date(NOW.getTime() + i * 86400000), false).tone; n[tone] = (n[tone] ?? 0) + 1; run = tone === prev ? run + 1 : 1; prev = tone; if (tone !== 'stil') longest = Math.max(longest, run); }
      for (const t of ['licht', 'schurend', 'stil']) expect(n[t] ?? 0).toBeGreaterThan(8);
      // De toon geldt voor de hele dag: ochtend en avond van dezelfde dag geven dezelfde uitkomst.
      for (let i = 0; i < 30; i++) expect(modernDay(ch, zonedToUtc(2027, 1, 1 + i, 8, 0, prof.tz), false).tone).toBe(modernDay(ch, zonedToUtc(2027, 1, 1 + i, 21, 30, prof.tz), false).tone);
      for (const t of ['licht', 'schurend', 'intens', 'stil']) expect(n[t] ?? 0).toBeLessThan(110);
      expect(longest).toBeLessThan(12);
    }
  });
  it('raakt het klassieke oordeel niet', () => {
    const f1 = dayFacts(c, NOW, { ...O, modern: false }), f2 = dayFacts(c, NOW, { ...O, modern: true });
    expect(f1.score).toBeCloseTo(f2.score, 9); expect(f1.verdict).toBe(f2.verdict);
  });
  it('zonder geboortetijd: geen huizen, geen Maan, geen ascendant als doel', () => {
    const u = computeChart({ ...P, time: null }), d = modernDay(u, NOW);
    expect(d.moon.house).toBeNull(); expect([...d.today, ...d.background].every((h) => h.target !== 'moon' && h.target !== 'asc' && h.target !== 'mc')).toBe(true);
  });
});

describe('modern jaar en radix', () => {
  const c = computeChart(P);
  it('trage doorgangen: elk exact moment is exact, ligt in de periode en binnen zijn venster', () => {
    const m = modernChart(c), to = new Date(NOW.getTime() + 365 * 86400000), ps = slowPasses(c, m, NOW, to);
    expect(ps.length).toBeGreaterThan(2);
    for (const p of ps) for (const x of p.exact) {
      expect(x.getTime()).toBeGreaterThanOrEqual(NOW.getTime()); expect(x.getTime()).toBeLessThanOrEqual(to.getTime());
      let d = Math.abs(wrap(lon(p.mover, x) - m.points[p.target]!)); expect(Math.abs(d - p.kind.angle)).toBeLessThan(0.01);
      expect(p.rounds.some((r) => (!r.start || r.start.getTime() <= x.getTime()) && (!r.end || r.end.getTime() >= x.getTime()))).toBe(true);
    }
    // Elk aspect staat er één keer in, ook als de planeet de marge verlaat en terugkomt; de terugkeer van een planeet hoort erbij.
    const keys = ps.map((p) => `${p.mover}-${p.target}-${p.kind.angle}-${Math.round(p.exactLon)}`); expect(new Set(keys).size).toBe(keys.length);
    for (const p of ps) for (let i = 1; i < p.rounds.length; i++) expect(p.rounds[i].start!.getTime()).toBeGreaterThan(p.rounds[i - 1].end!.getTime());
  });
  it('de duur van een doorgang eindigt op de moderne marge, niet op de klassieke', () => {
    const d = modernDay(c, NOW, true), m = modernChart(c);
    for (const h of [...d.today, ...d.background]) if (h.endsAt) { const dd = Math.abs(wrap(lon(h.mover, h.endsAt) - m.points[h.target]!)); expect(Math.abs(Math.abs(dd - h.kind.angle) - h.limit)).toBeLessThan(0.02); }
  });
  it('het jaarthema komt van het zwaarste aspect: over twintig radixen komen minstens drie thema\'s voor', () => {
    const themes = new Set<string>();
    for (let i = 0; i < 20; i++) { const ch = computeChart({ ...P, date: `${1952 + i * 3}-${String((i * 5) % 12 + 1).padStart(2, '0')}-${String((i * 7) % 27 + 1).padStart(2, '0')}`, time: `${String((i * 5) % 24).padStart(2, '0')}:20` }); themes.add(modernYear(ch, NOW).theme); }
    expect(themes.size).toBeGreaterThanOrEqual(3);
  });
  it('jaar: thema volgt de zwaarst wegende planeet; progressie loopt een dag per jaar', () => {
    const y = modernYear(c, NOW);
    if (y.lead) expect(y.theme).toBe(y.lead === 'jupiter' ? 'groei' : y.lead === 'saturn' ? 'opbouw' : y.lead === 'uranus' ? 'ommekeer' : 'verdieping'); else expect(y.theme).toBe('rust');
    const years = (NOW.getTime() - c.utc.getTime()) / (365.2422 * 86400000);
    expect(y.progressed.sunSign).toBe(Math.floor(lon('sun', new Date(c.utc.getTime() + years * 86400000)) / 30));
    expect(y.progressed.sunSign).toBe(1); // geboren met de Zon op 24 Vissen: na bijna 37 dagen staat zij aan het begin van Stier
    if (y.progressed.moonChange) expect(y.progressed.moonChange.getTime()).toBeGreaterThan(NOW.getTime());
  });
  it('radix: tien planeten, aspecten binnen de marge en op sterkte, elementen tellen op', () => {
    const n = modernNatal(c);
    expect(n.planets).toHaveLength(10); expect(n.placidus).toBe(true); expect(n.sunSign).toBe(11);
    for (let i = 0; i < n.aspects.length; i++) { expect(n.aspects[i].strength).toBeGreaterThanOrEqual(0); if (i) expect(n.aspects[i].strength).toBeLessThanOrEqual(n.aspects[i - 1].strength); expect(n.aspects[i].a).not.toBe(n.aspects[i].b); }
    const pairs = n.aspects.map((a) => [a.a, a.b].sort().join('-') + a.kind.angle); expect(new Set(pairs).size).toBe(pairs.length);
    expect(n.elements.reduce((a, b) => a + b, 0)).toBeCloseTo(2 + 2 + 5 + 1.5 + 1, 6); expect(n.elements.reduce((a, b) => a + b, 0)).toBeCloseTo(n.modes.reduce((a, b) => a + b, 0), 6);
    expect(BODIES).toHaveLength(10);
    const u = modernNatal(computeChart({ ...P, time: null })); expect(u.planets).toHaveLength(9); expect(u.moonSign).toBeNull(); expect(u.ascSign).toBeNull();
  });
});

import { modernMonth, modernLove } from '../src/core/modern';
describe('moderne maand en liefde', () => {
  const c = computeChart(P);
  it('maand: dertig dagen met een toon, lunaties en doorgangen binnen de periode en op volgorde', () => {
    const M = modernMonth(c, NOW, P.tz, 'test-maand'), end = NOW.getTime() + 30 * 86400000;
    expect(M.days.length).toBe(30);
    expect(M.lunations.length).toBeGreaterThanOrEqual(2); expect(M.lunations.length).toBeLessThanOrEqual(3);
    for (const l of M.lunations) { expect(l.at.getTime()).toBeGreaterThan(NOW.getTime()); expect(l.at.getTime()).toBeLessThanOrEqual(end); const el = norm(lon('moon', l.at) - lon('sun', l.at)); expect(Math.abs(wrap(el - (l.full ? 180 : 0)))).toBeLessThan(0.05); }
    for (let i = 1; i < M.passes.length; i++) expect(M.passes[i].exact[0].getTime()).toBeGreaterThanOrEqual(M.passes[i - 1].exact[0].getTime());
    const m = modernChart(c);
    for (const p of M.passes) for (const x of p.exact) { expect(x.getTime()).toBeLessThanOrEqual(end); expect(Math.abs(Math.abs(wrap(lon(p.mover, x) - m.points[p.target]!)) - p.kind.angle)).toBeLessThan(0.01); }
    for (const s of M.stations) expect(Math.abs(speed(s.planet, s.at))).toBeLessThan(0.002);
  });
  it('liefde: huizen 5, 7 en 8 met hun heerser; aspecten en doorgangen gaan over Venus, Mars of Maan', () => {
    const L = modernLove(c, NOW, 'test-liefde');
    expect(L.houses.map((h) => h.n)).toEqual([5, 7, 8]);
    expect(L.descSign).toBe((c.ascSign! + 6) % 12);
    for (const a of L.aspects) expect(['venus', 'mars'].some((x) => a.a === x || a.b === x)).toBe(true);
    for (const h of L.now) expect(['venus', 'mars', 'moon']).toContain(h.target);
    for (const p of L.year) expect(['venus', 'mars', 'moon', 'asc']).toContain(p.target);
    const NT = modernLove(computeChart({ ...P, time: null }), NOW, 'test-liefde');
    expect(NT.houses.length).toBe(0); expect(NT.descSign).toBeNull(); expect(NT.moonSign).toBeNull(); expect(NT.visiting.length).toBe(0);
  });
});

import { modernYears } from '../src/core/modern';
describe('moderne jaren', () => {
  it('zes kalenderjaren; elke doorgang staat in een jaar waarin hij exact wordt en het thema volgt de zwaarste', () => {
    const rows = modernYears(computeChart(P), NOW, P.tz, 'test-jaren');
    expect(rows.length).toBe(6); expect(rows[0].current).toBe(true);
    for (const r of rows) {
      for (const p of r.passes) { expect(p.exact.length).toBeGreaterThan(0); for (const x of p.exact) expect(Math.abs(x.getTime() - Date.UTC(r.year, 6, 2)) < 184 * 86400000).toBe(true); expect(Math.abs(Math.abs(wrap(lon(p.mover, p.exact[0]) - p.exactLon)))).toBeLessThan(0.01); }
      if (r.lead) for (const p of r.passes) expect(p.weight).toBeLessThanOrEqual(r.lead.weight);
      expect(r.theme === 'rust').toBe(r.passes.length === 0);
    }
  });
});
