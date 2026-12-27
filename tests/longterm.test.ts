import { describe, it, expect } from 'vitest';
import { computeChart } from '../src/core/chart';
import { P, O, NOW } from './profile';
import { monthAhead, yearAhead, transitWindows, stations, lunations } from '../src/core/longterm';
import { lon, sep, speed } from '../src/core/astro';

const now = NOW, c = computeChart(P);

describe('lange termijn', () => {
  it('doorgangen: elk gemeld moment is echt exact, ligt in de periode en binnen zijn venster', () => {
    const to = new Date(now.getTime() + 365 * 86400000);
    const w = transitWindows(c, ['mars', 'jupiter', 'saturn'], now, to, 'sun');
    expect(w.length).toBeGreaterThan(10);
    for (const e of w) {
      expect(e.date.getTime()).toBeGreaterThanOrEqual(now.getTime()); expect(e.date.getTime()).toBeLessThanOrEqual(to.getTime() + 86400000);
      if (e.start) expect(e.start.getTime()).toBeLessThanOrEqual(e.date.getTime());
      if (e.end) expect(e.end.getTime()).toBeGreaterThanOrEqual(e.date.getTime());
    }
    const conj = w.filter((e) => / staat op je geboorte-/.test(e.title));
    expect(conj.length).toBeGreaterThan(0);
    for (const e of conj) { const who = e.title.startsWith('Mars') ? 'mars' : e.title.startsWith('Jupiter') ? 'jupiter' : 'saturn'; const tgt = Object.entries({ Zon: 'sun', Maan: 'moon', Mercurius: 'mercury', Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturnus: 'saturn' }).find(([n]) => e.title.endsWith('geboorte-' + n))![1] as keyof typeof c.lons; expect(sep(lon(who, e.date), c.lons[tgt])).toBeLessThan(0.01); }
  });
  it('een planeet die binnen de marge omkeert geeft elk exact moment apart', () => {
    const w = transitWindows(c, ['mars', 'jupiter', 'saturn'], now, new Date(now.getTime() + 365 * 86400000), 'sun');
    const byTitle = new Map<string, number>(); w.forEach((e) => byTitle.set(e.title, (byTitle.get(e.title) ?? 0) + 1));
    expect([...byTitle.values()].some((n) => n >= 2)).toBe(true);
  });
  it('omkeerpunten: de snelheid is daar nul', () => {
    const s = stations(c, ['mercury', 'mars', 'jupiter', 'saturn'], now, new Date(now.getTime() + 200 * 86400000), 'sun');
    expect(s.length).toBeGreaterThan(1);
    for (const e of s) { const p = e.title.startsWith('Mercurius') ? 'mercury' : e.title.startsWith('Mars') ? 'mars' : e.title.startsWith('Jupiter') ? 'jupiter' : 'saturn'; expect(Math.abs(speed(p, e.date))).toBeLessThan(0.02); }
  });
  it('maanfasen en verduisteringen van begin 2027', () => {
    const l = lunations(c, now, new Date('2027-03-01T00:00:00Z'));
    expect(l.find((e) => e.title.startsWith('Nieuwe Maan'))!.date.toISOString().slice(0, 13)).toBe('2027-01-07T20');
    const ecl = l.filter((e) => e.kind === 'eclipse');
    // De bijschaduwverduistering van 20 februari telt als gewone volle Maan.
    expect(ecl.map((e) => e.date.toISOString().slice(0, 10))).toEqual(['2027-02-06']);
    expect(l.find((e) => e.date.toISOString().startsWith('2027-02-20'))!.kind).toBe('lunation');
    expect(l.filter((e) => e.title.startsWith('Volle Maan')).length).toBe(2); expect(l.filter((e) => e.kind !== 'eclipse' && e.title.startsWith('Nieuwe Maan')).length).toBe(1);
    expect(ecl[0].title).toMatch(/Zonsverduistering.*ringvormige/);
  });
  it('maandoverzicht: dertig dagen op volgorde, gebeurtenissen binnen de periode', () => {
    const m = monthAhead(c, now, O);
    expect(m.days).toHaveLength(30); expect(m.events.length).toBeGreaterThan(2);
    for (let i = 1; i < m.events.length; i++) expect(m.events[i].date.getTime()).toBeGreaterThanOrEqual(m.events[i - 1].date.getTime());
  });
  it('jaaroverzicht: twaalf aaneengesloten maanden, één actueel, volgend jaar Maagd en Mercurius', () => {
    const y = yearAhead(c, now);
    expect(y.months).toHaveLength(12); expect(y.months.filter((m) => m.current)).toHaveLength(1);
    expect(y.months[0].sign).toBe(4); expect(y.months[9].current).toBe(true);
    for (let i = 1; i < 12; i++) expect(y.months[i].start.getTime()).toBe(y.months[i - 1].end.getTime());
    expect(y.next.sign).toBe(5); expect(y.next.lord).toBe('mercury'); expect(y.next.house).toBe(2);
    expect(y.slow.map((s) => s.planet)).toEqual(['jupiter', 'saturn']); expect(y.slow[0].until!.toISOString().slice(0, 7)).toBe('2027-07');
    expect(y.events.length).toBeLessThan(40);
    expect(y.events.every((e) => e.date.getTime() >= now.getTime())).toBe(true);
  });
  it('werkt zonder geboortetijd', () => {
    const u = computeChart({ ...P, time: null });
    expect(yearAhead(u, now).months).toHaveLength(12); expect(monthAhead(u, now, O, 5).days).toHaveLength(5);
  });
});
