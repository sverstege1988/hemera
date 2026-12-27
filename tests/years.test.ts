import { describe, it, expect } from 'vitest';
import { computeChart } from '../src/core/chart';
import { yearsAhead, chaptersAhead, rateLord } from '../src/core/years';
import { profection } from '../src/core/timelords';
import { RULER } from '../src/core/zodiac';
import { P, NIGHT, SOUTH, NOW } from './profile';

describe('meerjarenoverzicht', () => {
  const c = computeChart(P), y = yearsAhead(c, NOW, 12);
  it('twaalf aaneengesloten levensjaren, het eerste is het lopende, elk teken precies één keer', () => {
    expect(y).toHaveLength(12); expect(y[0].current).toBe(true); expect(y[0].age).toBe(36);
    expect(y[0].start.getTime()).toBeLessThanOrEqual(NOW.getTime()); expect(y[0].end.getTime()).toBeGreaterThan(NOW.getTime());
    for (let i = 1; i < 12; i++) { expect(y[i].start.getTime()).toBe(y[i - 1].end.getTime()); expect(y[i].age).toBe(y[i - 1].age + 1); expect(y[i].sign).toBe((y[i - 1].sign + 1) % 12); }
    expect(new Set(y.map((r) => r.sign)).size).toBe(12);
    for (const r of y) { expect(r.lord).toBe(RULER[r.sign]); expect(r.house).toBe(((r.sign - c.ascSign! + 12) % 12) + 1); }
  });
  it('komt overeen met de profectie van dat jaar zelf', () => {
    for (const r of y) { const p = profection(c, new Date(r.start.getTime() + 40 * 86400000)); expect(p.age).toBe(r.age); expect(p.yearSign).toBe(r.sign); expect(p.yearLord).toBe(r.lord); }
  });
  it('Jupiter en Saturnus: per jaar een of meer tekens, Jupiter verschuift, vlaggen kloppen', () => {
    for (const r of y) {
      expect(r.jupiter.length).toBeGreaterThanOrEqual(1); expect(r.jupiter.length).toBeLessThanOrEqual(3); expect(r.saturn.length).toBeLessThanOrEqual(2);
      expect(r.jupiterInYear).toBe(r.jupiter.some((x) => x.sign === r.sign)); expect(r.saturnInYear).toBe(r.saturn.some((x) => x.sign === r.sign));
      for (const e of r.events) { expect(e.first.getTime()).toBeGreaterThanOrEqual(r.start.getTime()); expect(e.last.getTime()).toBeLessThan(r.end.getTime()); expect(e.quality).not.toBe('mixed'); expect(e.times).toBeGreaterThanOrEqual(1); }
    }
    expect(new Set(y.flatMap((r) => r.jupiter.map((x) => x.sign))).size).toBe(12);
  });
  it('een doorgang vlak na de jaargrens staat in één jaar, niet in twee', () => {
    const ch = computeChart({ ...P, date: '1999-12-21', time: '10:10', lat: 64.15, lng: -21.94, tz: 'Atlantic/Reykjavik' }), rows = yearsAhead(ch, NOW, 12);
    const seen = new Set<string>();
    for (const r of rows) for (const e of r.events) { expect(e.first.getTime()).toBeGreaterThanOrEqual(r.start.getTime()); expect(e.last.getTime()).toBeLessThan(r.end.getTime()); const k = e.title + e.first.getTime(); expect(seen.has(k)).toBe(false); seen.add(k); }
  });
  it('zonder geboortetijd wordt de Maan als planeet van het jaar niet op haar stand beoordeeld', () => {
    const u = computeChart({ ...P, date: '1961-04-22', time: null }), r = rateLord(u, 'moon');
    expect(r.reasons).toContain('is zonder geboortetijd niet goed te beoordelen'); expect(r.rating).toBe('gemengd');
  });
  it('de weldoener van de secte telt niet dubbel: aard en secte alleen halen de drempel niet', () => {
    // Een verzonnen radix waarin Jupiter geen waardigheid heeft en in een neutrale plaats staat.
    const fake = { ...c, score: { ...c.score, jupiter: 0 }, lons: { ...c.lons, jupiter: c.ascSign! * 30 + 35 }, underBeams: { ...c.underBeams, jupiter: false } };
    const r = rateLord(fake, 'jupiter'); expect(r.points).toBe(1.5); expect(r.rating).toBe('gemengd'); expect(r.reasons).toEqual(['is je grootste weldoener']);
  });
  it('oordeel per jaar volgt uit de radix en hangt alleen van de planeet af', () => {
    const byLord = new Map<string, string>();
    for (const r of y) { const prev = byLord.get(r.lord); if (prev) expect(prev).toBe(r.rating); byLord.set(r.lord, r.rating); expect(rateLord(c, r.lord).rating).toBe(r.rating); }
    expect(rateLord(c, 'jupiter').rating).toBe('gunstig');   // in verhoging en weldoener van de secte
    expect(rateLord(c, 'mercury').rating).toBe('zwaar');     // in ballingschap en val, onder de stralen, in de achtste plaats
    for (const prof of [P, NIGHT, SOUTH]) { const ch = computeChart(prof), rs = yearsAhead(ch, NOW, 12).map((r) => r.rating); expect(new Set(rs).size).toBeGreaterThan(1); }
  });
  it('hoofdstukken: aaneengesloten deelperioden tot twaalf jaar vooruit', () => {
    const ch = chaptersAhead(c, NOW, 12);
    expect(ch.length).toBeGreaterThan(4); expect(ch[0].current).toBe(true); expect(ch[0].l2Start.getTime()).toBeLessThanOrEqual(NOW.getTime());
    for (let i = 1; i < ch.length; i++) expect(Math.abs(ch[i].l2Start.getTime() - ch[i - 1].l2End.getTime())).toBeLessThan(1000);
    expect(ch[ch.length - 1].l2End.getTime()).toBeGreaterThan(NOW.getTime() + 11.5 * 365 * 86400000);
  });
  it('zonder geboortetijd: jaren wel, hoofdstukken niet', () => {
    const u = computeChart({ ...P, time: null }); expect(yearsAhead(u, NOW, 12)).toHaveLength(12); expect(yearsAhead(u, NOW, 12)[0].house).toBeNull(); expect(chaptersAhead(u, NOW)).toEqual([]);
  });
});
