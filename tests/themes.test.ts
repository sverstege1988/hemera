import { describe, it, expect } from 'vitest';
import { computeChart } from '../src/core/chart';
import { lifeThemes, themeOfPass } from '../src/core/themes';
import { THEMES, THEME_PASS, THEME_HOUSE, THEME_YEAR, THEME_PASS_K, THEME_PLACE } from '../src/texts/themes';
import { P, NIGHT, SOUTH, NOW } from './profile';

describe('periodes: het hele spectrum', () => {
  it('elke tekst hoort bij een bestaand thema', () => {
    const keys = new Set(THEMES.map((t) => t.key));
    for (const x of [...Object.values(THEME_PASS), ...Object.values(THEME_HOUSE), ...Object.values(THEME_YEAR)]) expect(keys.has(x.theme)).toBe(true);
  });
  it('elke leeswijze kent voor elk thema minstens één regel', () => {
    const modern = new Set([...Object.values(THEME_PASS), ...Object.values(THEME_HOUSE)].map((x) => x.theme));
    const klassiek = new Set([...Object.values(THEME_PASS_K), ...Object.values(THEME_PLACE), ...Object.values(THEME_YEAR)].map((x) => x.theme));
    for (const t of THEMES) { expect(modern.has(t.key)).toBe(true); expect(klassiek.has(t.key)).toBe(true); }
  });
  it('de bekende doorgangen vallen in het juiste thema', () => {
    expect(themeOfPass('saturn', 'moon', 90)?.theme).toBe('alleen');
    expect(themeOfPass('neptune', 'moon', 180)?.theme).toBe('angst');
    expect(themeOfPass('jupiter', 'mc', 0)?.theme).toBe('succes');
    expect(themeOfPass('uranus', 'sun', 0)?.theme).toBe('verandering');
    expect(themeOfPass('saturn', 'saturn', 0)?.theme).toBe('verandering');
    expect(themeOfPass('saturn', 'mc', 0)?.theme).toBe('succes');
    expect(themeOfPass('jupiter', 'sun', 90)).toBeNull();
    expect(themeOfPass('neptune', 'neptune', 90)?.theme).toBe('angst');
    expect(themeOfPass('pluto', 'pluto', 90)?.theme).toBe('verandering');
    expect(themeOfPass('saturn', 'sun', 120)?.tone).toBe('mee');
  });
  it('periodes kloppen: actief betekent begonnen, de rest ligt in de toekomst en binnen twee jaar', () => {
    const seen = new Set<string>();
    for (const prof of [P, NIGHT, SOUTH]) {
      const T = lifeThemes(computeChart(prof), NOW, 'test-' + prof.date);
      expect(T.items.length).toBeGreaterThan(4);
      // Beide leeswijzen leveren elk een eigen lezing, en een huis of plaats staat er per planeet één keer in.
      for (const src of ['modern', 'klassiek']) expect(T.items.filter((x) => x.source === src).length).toBeGreaterThan(2);
      const hk = T.items.filter((x) => x.what.kind === 'house' || x.what.kind === 'place').map((x) => `${x.what.kind}|${(x.what as { body: string }).body}|${(x.what as { house: number }).house}`); expect(new Set(hk).size).toBe(hk.length);
      for (const x of T.items) {
        seen.add(x.theme);
        if (x.active) expect(!x.start || x.start.getTime() <= NOW.getTime()).toBe(true);
        else { expect(x.start!.getTime()).toBeGreaterThan(NOW.getTime()); expect(x.start!.getTime()).toBeLessThanOrEqual(T.horizon.getTime()); }
        if (x.end && x.start) expect(x.end.getTime()).toBeGreaterThan(x.start.getTime());
        if (x.end && x.active) expect(x.end.getTime()).toBeGreaterThan(NOW.getTime() - 3 * 86400000);
        // Een actieve doorgang staat nu echt binnen een ronde.
        if (x.active && x.what.kind === 'pass') expect(x.what.pass.rounds.some((r) => (!r.start || r.start.getTime() <= NOW.getTime()) && (!r.end || r.end.getTime() > NOW.getTime()))).toBe(true);
      }
    }
    // Over drie radixen komt een breed deel van het spectrum voor, niet alleen liefde.
    expect(seen.size).toBeGreaterThanOrEqual(7);
  });
  it('zonder geboortetijd: geen huizen en geen plaats van het jaar via de ascendant, wel doorgangen', () => {
    const T = lifeThemes(computeChart({ ...P, time: null }), NOW, 'test-geen-tijd');
    expect(T.items.some((x) => x.what.kind === 'house' || x.what.kind === 'place' || x.what.kind === 'year')).toBe(false);
    expect(T.items.every((x) => x.what.kind !== 'pass' || (x.what.pass.target !== 'asc' && x.what.pass.target !== 'mc' && x.what.pass.target !== 'moon'))).toBe(true);
  });
});
