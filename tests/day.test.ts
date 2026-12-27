import { describe, it, expect } from 'vitest';
import { computeChart } from '../src/core/chart';
import { dayFacts, dayScores, judge, type Item } from '../src/core/day';
import { buildReport, plainChart, timingLine } from '../src/report';
import { sanitize } from '../src/store';
import { P, NIGHT, SOUTH, O, NOW } from './profile';

const item = (key: string, quality: Item['quality'], weight: number, topic = 'x', background = false): Item => ({ key, quality, weight, topic, plain: '', why: '', source: '', background });

describe('dagrapport 27 dec 2026', () => {
  const c = computeChart(P);
  const f = dayFacts(c, NOW, { ...O, timing: true, modern: true });
  it('de Maan nadert Jupiter in de eerste plaats: steun rond je eigen optreden', () => {
    const m = f.items.find((i) => i.key === 'moon')!;
    expect(m.quality).toBe('good'); expect(m.topic).toBe('je eigen optreden en hoe je overkomt'); expect(m.weight).toBeCloseTo(0.7, 2);
  });
  it('oordeel en rapport', () => {
    expect(f.verdict).toBe('gunstig');
    const r = buildReport(f, NOW);
    expect(r.headline).toBe('Een goede dag voor je eigen optreden en hoe je overkomt'); expect(r.bestMoment).toMatch(/12:0\d en 12:4\d/);
    expect(r.dateLine).toBe('Zondag 27 december 2026');
  });
  it('trage doorgangen en het teken van het jaar zijn achtergrond en tellen niet mee', () => {
    expect(f.items.filter((i) => i.key.startsWith('tr-jupiter') || i.key.startsWith('tr-saturn') || i.key.startsWith('in-')).every((i) => i.background)).toBe(true);
    expect(judge(f.items.filter((i) => !i.background)).score).toBeCloseTo(f.score, 9);
  });
  it('uren: Jupiter best, Mars liever niet', () => {
    expect(f.marks.find((m) => m.ruler === 'jupiter')!.label).toBe('Best'); expect(f.marks.find((m) => m.ruler === 'mars')!.label).toBe('Liever niet');
  });
  it('moderne laag staat los van de score', () => {
    expect(f.modern.length).toBeGreaterThan(0);
    const zonder = dayFacts(c, NOW, { ...O, modern: false });
    expect(zonder.score).toBeCloseTo(f.score, 9); expect(zonder.modern).toHaveLength(0);
  });
  it('radix in gewone taal en timing', () => {
    expect(plainChart(c)).toHaveLength(3);
    expect(timingLine({ strength: 0.5, applying: true, exactAt: new Date(NOW.getTime() + 3 * 86400000), endsAt: new Date(NOW.getTime() + 8 * 86400000) }, NOW)).toBe('Matig · wordt sterker · exact over 3 dagen · voorbij over 8 dagen');
    expect(timingLine({ strength: 0.5, applying: false, endsAt: undefined }, NOW)).toBe('Matig · neemt af');
    expect(timingLine({ strength: 0.5, applying: false, endsAt: null }, NOW)).toBe('Matig · neemt af · duurt nog meer dan een jaar');
  });
});

describe('weging', () => {
  it('veel kleine steun maakt geen grote dag; achtergrond en dubbelingen tellen niet', () => {
    expect(judge([item('a', 'good', 0.2), item('b', 'good', 0.2), item('c', 'good', 0.2)]).verdict).toBe('rustig');
    expect(judge([item('in-jupiter', 'good', 0.9, 'x', true)]).verdict).toBe('rustig');
    const twice = judge([item('tr-mars-sun-0', 'bad', 0.6), item('tr-mars-moon-90', 'bad', 0.5)]);
    expect(twice.score).toBeCloseTo(-0.6, 9); expect(twice.verdict).toBe('lastig');
    expect(judge([item('moon', 'good', 0.7), item('tr-mars-sun-0', 'bad', 0.6)]).verdict).toBe('gemengd');
  });
  it('over een half jaar is geen enkel oordeel de standaard, voor vier verschillende profielen', () => {
    for (const prof of [P, NIGHT, SOUTH, { ...P, time: null }]) {
      const d = dayScores(computeChart(prof), NOW, { lat: prof.lat, lng: prof.lng, tz: prof.tz }, 180);
      const n = (v: string) => d.filter((x) => x.verdict === v).length;
      expect(n('gunstig')).toBeLessThan(72); expect(n('lastig')).toBeLessThan(54);   // minder dan 40% en 30%
      expect(n('gunstig')).toBeGreaterThan(18); expect(n('lastig')).toBeGreaterThan(9); // maar beide komen voor
    }
  });
  it('een onderwerp staat nooit tegelijk bij gunstig en bij pas op, en een achtergrondregel haalt de kop niet', () => {
    for (const prof of [P, NIGHT]) {
      const c = computeChart(prof), o = { lat: prof.lat, lng: prof.lng, tz: prof.tz };
      for (let i = 0; i < 90; i++) {
        const t = new Date(NOW.getTime() + i * 86400000), f = dayFacts(c, t, o), r = buildReport(f, t);
        const fore = new Set(f.items.filter((x) => !x.background).map((x) => x.topic));
        if (f.verdict !== 'rustig') expect([...fore].some((tp) => r.headline.includes(tp))).toBe(true);
        const g = r.goodFor.toLowerCase().replace('.', '').split('; '), b = r.watchOut.toLowerCase().replace('.', '').replace('weinig; hooguit ', '').split('; ');
        if (f.items.some((x) => x.quality === 'good') && f.items.some((x) => x.quality === 'bad')) expect(g.filter((x) => b.includes(x))).toEqual([]);
      }
    }
  });
  it('beste moment is nooit een uur na middernacht zonder dat het erbij staat', () => {
    const c = computeChart(P), late = new Date('2026-12-27T21:30:00Z'); // 22:30 plaatselijke tijd
    const r = buildReport(dayFacts(c, late, O), late);
    expect(r.bestMoment).toMatch(/^(Overdag geen gunstig uur meer; vannacht|Geen uitgesproken|Tussen 2[0-2]:)/);
  });
});

describe('zonder geboortetijd', () => {
  const u = computeChart({ ...P, time: null }), f = dayFacts(u, NOW, O);
  it('beweert niets over dag of nacht en gebruikt de onzekere Maan niet', () => {
    expect(f.items.length).toBeGreaterThan(0); expect(buildReport(f, NOW).headline.length).toBeGreaterThan(5);
    for (let i = 0; i < 60; i++) {
      const g = dayFacts(u, new Date(NOW.getTime() + i * 86400000), O);
      expect(g.items.some((x) => /geboren/.test(x.why))).toBe(false);
      expect(g.items.some((x) => /-moon-/.test(x.key) || /-asc-/.test(x.key))).toBe(false);
      expect(g.marks.every((m) => m.label === 'Goed' || m.label === 'Voorzichtig')).toBe(true);
    }
  });
});

describe('opslag', () => {
  it('beschadigde opslag levert een geldige lege toestand op', () => {
    for (const raw of [null, 5, 'x', {}, { profiles: 'nee' }, { profiles: [{ id: 1 }], activeId: 'weg', feedback: [] }]) {
      const s = sanitize(raw); expect(s.profiles).toEqual([]); expect(s.activeId).toBeNull(); expect(s.feedback).toEqual({});
    }
  });
  it('geldige profielen blijven, de rest valt weg; oude antwoorden zonder profiel vervallen', () => {
    const s = sanitize({ profiles: [P, { ...P, id: 'q', lat: 'x' }, { ...P, id: 'r', tz: 'Mars/Olympus' }], activeId: 'q', here: { lat: 999, lng: 0, tz: 'UTC' }, feedback: { '2026-12-27': 'ja', x: { '2026-12-27': 'ja', '2026-12-28': 'misschien' } } });
    expect(s.profiles.map((p) => p.id)).toEqual(['x']); expect(s.activeId).toBe('x'); expect(s.here).toBeNull();
    expect(s.feedback).toEqual({ x: { '2026-12-27': 'ja' } });
  });
});
