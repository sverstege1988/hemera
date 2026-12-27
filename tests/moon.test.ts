import { describe, it, expect } from 'vitest';
import { lunation, phaseIndex } from '../src/core/moon';
import { lon, moonPhaseAngle, norm } from '../src/core/astro';
import { NOW } from './profile';

describe('maancyclus', () => {
  const L = lunation(NOW);
  it('de cyclus rond 27 dec 2026: volle Maan 24 dec, volgende Nieuwe Maan 7 jan', () => {
    expect(L.newMoon.at.getTime()).toBeLessThan(NOW.getTime()); expect(L.nextNew.at.getTime()).toBeGreaterThan(NOW.getTime());
    expect(L.fullMoon.at.toISOString().slice(0, 13)).toBe('2026-12-24T01'); expect(L.nextNew.at.toISOString().slice(0, 13)).toBe('2027-01-07T20');
    const days = (L.nextNew.at.getTime() - L.newMoon.at.getTime()) / 86400000; expect(days).toBeGreaterThan(29.2); expect(days).toBeLessThan(29.9);
  });
  it('de vier hoofdmomenten liggen op 0, 90, 180 en 270 graden en in de goede volgorde', () => {
    const pts = [L.newMoon, L.firstQuarter, L.fullMoon, L.lastQuarter, L.nextNew];
    [0, 90, 180, 270, 0].forEach((a, i) => { const d = norm(moonPhaseAngle(pts[i].at) - a); expect(Math.min(d, 360 - d)).toBeLessThan(0.01); });
    for (let i = 1; i < pts.length; i++) expect(pts[i].at.getTime()).toBeGreaterThan(pts[i - 1].at.getTime());
  });
  it('fase, dag en licht kloppen met elkaar', () => {
    expect(L.waxing).toBe(false); expect(L.phase).toBe(5); expect(L.day).toBe(19); expect(L.lit).toBeGreaterThan(0.5); expect(L.lit).toBeLessThan(1);
    expect(phaseIndex(0)).toBe(0); expect(phaseIndex(179.9)).toBe(3); expect(phaseIndex(180)).toBe(4); expect(phaseIndex(359.9)).toBe(7);
  });
  it('vlak voor en vlak na een Nieuwe Maan spreken fase, dag en licht elkaar niet tegen', () => {
    const nm = L.nextNew.at.getTime();
    const before = lunation(new Date(nm - 1000)), after = lunation(new Date(nm + 1000));
    expect(before.waxing).toBe(false); expect(before.phase).toBe(7); expect(after.waxing).toBe(true); expect(after.phase).toBe(0); expect(after.day).toBe(1);
  });
  it('tekenwissels: telkens het volgende teken, exact op de grens, tot de volgende Nieuwe Maan', () => {
    expect(L.signs.length).toBeGreaterThan(3);
    for (let i = 1; i < L.signs.length; i++) {
      expect(L.signs[i].sign).toBe((L.signs[i - 1].sign + 1) % 12);
      const d = lon('moon', L.signs[i].from) % 30; expect(Math.min(d, 30 - d)).toBeLessThan(0.01);
      expect(L.signs[i].from.getTime()).toBeLessThanOrEqual(L.nextNew.at.getTime());
    }
  });
  it('precies op en rond een Nieuwe Maan valt het moment in de juiste cyclus', () => {
    const t = new Date('2027-01-07T20:25:05Z');
    expect(lunation(new Date(t.getTime() + 3600000)).day).toBe(1); expect(lunation(new Date(t.getTime() - 3600000)).nextNew.at.toISOString().slice(0, 13)).toBe('2027-01-07T20');
    for (const iso of ['1950-06-15T12:00:00Z', '1998-02-26T17:30:00Z', '2100-03-01T00:00:00Z']) { const x = lunation(new Date(iso)); expect(x.newMoon.at.getTime()).toBeLessThanOrEqual(new Date(iso).getTime()); expect(x.nextNew.at.getTime()).toBeGreaterThan(new Date(iso).getTime()); }
  });
});
