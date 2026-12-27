import { describe, it, expect } from 'vitest';
import * as A from 'astronomy-engine';
import { lon, speed, sep, norm } from '../src/core/astro';
import { zonedToUtc, clock, dayKey, startOfDay } from '../src/core/tz';
import { computeChart, houseOf } from '../src/core/chart';
import { signOf, degIn, dignities, boundLord, decanLord, BOUNDS } from '../src/core/zodiac';
import { profection, releasing } from '../src/core/timelords';
import { planetaryHours } from '../src/core/hours';
import { findAspects, moonNext, wrap } from '../src/core/aspects';
import { P, NIGHT, SOUTH, NOW } from './profile';

describe('tijdzones', () => {
  it('rekent historische zomertijd mee', () => {
    expect(zonedToUtc(2010, 10, 20, 9, 0, 'Europe/Amsterdam').toISOString()).toBe('2010-10-20T07:00:00.000Z');
    expect(zonedToUtc(2010, 11, 3, 9, 0, 'Europe/Amsterdam').toISOString()).toBe('2010-11-03T08:00:00.000Z');
    expect(clock(new Date('2026-12-27T07:48:00Z'), 'Europe/Amsterdam')).toBe('08:48');
    expect(dayKey(new Date('2026-12-27T23:30:00Z'), 'Europe/Amsterdam')).toBe('2026-12-28');
  });
  it('halve uren en ver van UTC', () => {
    expect(zonedToUtc(2026, 6, 1, 12, 0, 'Asia/Kolkata').toISOString()).toBe('2026-06-01T06:30:00.000Z');
    expect(zonedToUtc(2026, 1, 15, 8, 0, 'Pacific/Auckland').toISOString()).toBe('2026-01-14T19:00:00.000Z');
    expect(zonedToUtc(2026, 7, 4, 20, 0, 'America/Los_Angeles').toISOString()).toBe('2026-07-05T03:00:00.000Z');
  });
  it('dubbele kloktijd: de vroegste; niet-bestaande kloktijd: direct na de sprong', () => {
    expect(zonedToUtc(2026, 10, 25, 2, 30, 'Europe/Amsterdam').toISOString()).toBe('2026-10-25T00:30:00.000Z');
    expect(zonedToUtc(2026, 3, 29, 2, 30, 'Europe/Amsterdam').toISOString()).toBe('2026-03-29T01:30:00.000Z');
  });
  it('begin van de dag blijft op de gevraagde kalenderdag, ook als middernacht niet bestaat', () => {
    // In Santiago springt de klok op de eerste zondag van september van 00:00 naar 01:00.
    const s = startOfDay(new Date('2026-09-06T15:00:00Z'), 'America/Santiago');
    expect(dayKey(s, 'America/Santiago')).toBe('2026-09-06');
  });
});

describe('efemeride', () => {
  it('Zon op J2000 staat op 280,4 graden', () => { expect(lon('sun', new Date('2000-01-01T11:58:56Z'))).toBeCloseTo(280.37, 1); });
  it('lente-equinox 2026 valt op 20 maart 14:46 UT', () => { const l = lon('sun', new Date('2026-03-20T14:46:00Z')); expect(Math.min(l, 360 - l)).toBeLessThan(0.01); });
  it('volle maan van 24 dec 2026 (01:28 UT): Zon en Maan tegenover elkaar', () => { const t = new Date('2026-12-24T01:28:00Z'); expect(Math.abs(sep(lon('sun', t), lon('moon', t)) - 180)).toBeLessThan(0.05); });
  it('Jupiter loopt eind 2026 terug, Saturnus niet', () => { expect(speed('jupiter', NOW)).toBeLessThan(0); expect(speed('saturn', NOW)).toBeGreaterThan(0); });
});

describe('radix (verzonnen profiel, 15-3-1990 14:30 Utrecht)', () => {
  const c = computeChart(P);
  it('standen en ascendant', () => {
    expect(signOf(c.lons.sun)).toBe(11); expect(degIn(c.lons.sun)).toBeCloseTo(24.7, 0);
    expect(signOf(c.lons.moon)).toBe(7); expect(signOf(c.lons.jupiter)).toBe(3); expect(signOf(c.lons.saturn)).toBe(9);
    expect(c.ascSign).toBe(4); expect(degIn(c.asc!)).toBeCloseTo(11.6, 0);
  });
  it('de ascendant ligt op de oostelijke horizon (onafhankelijke controle via hoogte en azimut)', () => {
    for (const prof of [P, NIGHT, SOUTH]) {
      const ch = computeChart(prof), t = A.MakeTime(ch.utc), obs = new A.Observer(prof.lat, prof.lng, 0);
      // Punt van de ecliptica op de lengte van de ascendant, omgerekend naar de horizon van de waarnemer.
      const eps = (A.e_tilt(t).tobl * Math.PI) / 180, l = (ch.asc! * Math.PI) / 180;
      const ra = (norm((Math.atan2(Math.sin(l) * Math.cos(eps), Math.cos(l)) * 180) / Math.PI)) / 15, dec = (Math.asin(Math.sin(eps) * Math.sin(l)) * 180) / Math.PI;
      const h = A.Horizon(t, obs, ra, dec);
      expect(Math.abs(h.altitude)).toBeLessThan(0.3); expect(h.azimuth).toBeGreaterThan(0); expect(h.azimuth).toBeLessThan(180);
    }
  });
  it('secte volgt de as ascendant-descendant', () => {
    expect(c.isDay).toBe(true); expect(c.sectBenefic).toBe('jupiter'); expect(c.contraryMalefic).toBe('mars');
    const n = computeChart(NIGHT); expect(n.isDay).toBe(false); expect(n.sectBenefic).toBe('venus'); expect(n.contraryMalefic).toBe('saturn');
    for (const ch of [c, n, computeChart(SOUTH)]) expect(ch.isDay).toBe(norm(ch.lons.sun - ch.asc!) >= 180);
  });
  it('plaatsen en loten', () => {
    expect(houseOf(c, c.lons.sun)).toBe(8); expect(houseOf(c, c.lons.moon)).toBe(4); expect(houseOf(c, c.lons.jupiter)).toBe(12);
    // Daggeboorte: Fortuin = ascendant + Maan - Zon, Daimon = ascendant + Zon - Maan.
    expect(c.fortune!).toBeCloseTo(norm(c.asc! + c.lons.moon - c.lons.sun), 6); expect(c.spirit!).toBeCloseTo(norm(c.asc! + c.lons.sun - c.lons.moon), 6);
    const n = computeChart(NIGHT); expect(n.fortune!).toBeCloseTo(norm(n.asc! + n.lons.sun - n.lons.moon), 6);
  });
  it('waardigheden', () => {
    expect(c.dign.jupiter).toContain('verhoging'); expect(c.dign.saturn).toContain('domicilie'); expect(c.dign.mercury).toEqual(expect.arrayContaining(['ballingschap', 'val']));
    expect(c.underBeams.mercury).toBe(true); expect(c.underBeams.sun).toBe(false);
  });
  it('zonder geboortetijd geen ascendant', () => { const u = computeChart({ ...P, time: null }); expect(u.asc).toBeNull(); expect(houseOf(u, u.lons.sun)).toBeNull(); expect(u.timeKnown).toBe(false); });
});

describe('waardigheidstabellen', () => {
  it('termen tellen per teken op tot 30 en bevatten elke planeet één keer', () => { for (const row of BOUNDS) { expect(row[4][1]).toBe(30); expect(new Set(row.map((r) => r[0])).size).toBe(5); } });
  it('elke planeet heeft over de hele dierenriem het klassieke aantal graden aan termen', () => {
    const tot: Record<string, number> = {};
    for (const row of BOUNDS) row.forEach(([p, end], i) => { tot[p] = (tot[p] ?? 0) + end - (i ? row[i - 1][1] : 0); });
    // De grote jaren van de planeten: Saturnus 57, Jupiter 79, Mars 66, Venus 82, Mercurius 76; samen 360.
    expect(tot).toEqual({ saturn: 57, jupiter: 79, mars: 66, venus: 82, mercury: 76 });
  });
  it('bekende gevallen', () => {
    expect(boundLord(0.5)).toBe('jupiter'); expect(boundLord(181)).toBe('saturn');
    expect(decanLord(0)).toBe('mars'); expect(decanLord(15)).toBe('sun'); expect(decanLord(25)).toBe('venus'); expect(decanLord(359)).toBe('mars');
    expect(dignities('sun', 19)).toContain('verhoging'); expect(dignities('saturn', 100)).toContain('ballingschap');
  });
  it('alle drie de heren van een driehoek hebben tripliciteit, ongeacht dag of nacht', () => {
    expect(dignities('jupiter', 10)).toContain('tripliciteit'); expect(dignities('sun', 250)).toContain('tripliciteit');
    expect(dignities('moon', 40)).toContain('tripliciteit'); expect(dignities('mars', 100)).toContain('tripliciteit'); expect(dignities('mercury', 10)).not.toContain('tripliciteit');
  });
});

describe('tijdheren', () => {
  const c = computeChart(P);
  it('profectie op 36 jaar: terug op het rijzende teken, de Zon voert het jaar', () => {
    const p = profection(c, NOW);
    expect(p.age).toBe(36); expect(p.yearSign).toBe(4); expect(p.yearHouse).toBe(1); expect(p.yearLord).toBe('sun');
    expect(p.monthSign).toBe(1); expect(p.monthLord).toBe('venus');
  });
  it('de dag voor de verjaardag telt het oude jaar', () => {
    expect(profection(c, new Date('2026-03-14T12:00:00Z')).age).toBe(35); expect(profection(c, new Date('2026-03-15T14:00:00Z')).age).toBe(36);
  });
  it('een moment op de geboortedag voor de geboorte telt als het eerste levensjaar, ook met Ram als rijzend teken', () => {
    const p0 = profection(c, new Date(c.utc.getTime() - 2 * 3600000)); expect(p0.age).toBe(0); expect(p0.yearSign).toBe(c.ascSign);
    for (const time of ['00:30', '06:00', '12:30', '17:30', '23:30']) { const ch = computeChart({ ...P, date: '1990-10-15', time }); const pr = profection(ch, new Date(ch.utc.getTime() - 6 * 3600000)); expect(pr.age).toBe(0); expect(pr.yearSign).toBeGreaterThanOrEqual(0); expect(pr.yearLord).toBeTruthy(); }
  });
  it('geboren op 29 februari: in een gewoon jaar begint het jaar op 1 maart', () => {
    const leap = computeChart({ ...P, date: '1996-02-29' });
    expect(profection(leap, new Date('2027-02-28T20:00:00Z')).age).toBe(30); expect(profection(leap, new Date('2027-03-01T20:00:00Z')).age).toBe(31);
  });
  it('vrijlating vanaf de Daimon in Boogschutter: 12 jaar, daarna Steenbok; band losgemaakt, piekperiode', () => {
    const r = releasing(c.spirit!, c.utc, NOW, c.fortune);
    expect(r.l1Sign).toBe(9); expect(r.l1Start.toISOString().slice(0, 10)).toBe('2002-01-11');
    expect(r.l2Sign).toBe(8); expect(r.loosed).toBe(true); expect(r.peak).toBe(true);
    expect(releasing(c.spirit!, c.utc, new Date('1995-01-01T00:00:00Z'), c.fortune).l1Sign).toBe(8);
  });
  it('losmaken van de band na twaalf deelperioden', () => {
    const r = releasing(270, new Date('2000-01-01T00:00:00Z'), new Date(Date.UTC(2000, 0, 1) + 212 * 30 * 86400000), null);
    expect(r.l1Sign).toBe(9); expect(r.loosed).toBe(true); expect(r.l2Sign).toBe(3);
  });
  it('piekperiode alleen op de hoeken (1, 4, 7, 10) van Fortuin', () => {
    const peaks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((s) => releasing(s * 30 + 1, new Date('2000-01-01T00:00:00Z'), new Date('2000-01-02T00:00:00Z'), 15).peak);
    expect(peaks).toEqual([0, 3, 6, 9]);
  });
});

describe('planeeturen', () => {
  it('zondag 27 dec 2026 in Utrecht, overdag', () => {
    const h = planetaryHours(new Date('2026-12-27T10:00:00Z'), P.lat, P.lng, P.tz)!;
    expect(h.dayRuler).toBe('sun'); expect(h.hours).toHaveLength(24); expect(clock(h.sunrise, P.tz)).toMatch(/^08:4[78]$/);
    expect(h.hours.slice(0, 7).map((x) => x.ruler)).toEqual(['sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter', 'mars']);
    expect(h.hours[12].ruler).toBe('jupiter');
  });
  it('voor zonsopkomst loopt de dag van gisteren nog, en het lopende uur staat in de lijst', () => {
    const t = new Date('2026-12-27T02:00:00Z'), h = planetaryHours(t, P.lat, P.lng, P.tz)!;
    expect(h.dayRuler).toBe('saturn');
    const cur = h.hours.find((x) => x.start.getTime() <= t.getTime() && x.end.getTime() > t.getTime())!;
    expect(cur.isDay).toBe(false); expect(cur.ruler).toBe('mercury');
    for (let i = 1; i < h.hours.length; i++) expect(Math.abs(h.hours[i].start.getTime() - h.hours[i - 1].end.getTime())).toBeLessThan(60000);
  });
  it('ver van Amsterdam klopt de dagheer met de plaatselijke weekdag', () => {
    const h = planetaryHours(new Date('2026-12-27T03:00:00Z'), SOUTH.lat, SOUTH.lng, SOUTH.tz)!; // zondagmiddag in Sydney
    expect(h.dayRuler).toBe('sun');
  });
  it('boven de poolcirkel in de poolnacht: geen uren, geen fout', () => { expect(planetaryHours(new Date('2026-12-27T10:00:00Z'), 69.65, 18.96, 'Europe/Oslo')).toBeNull(); });
});

describe('aspecten', () => {
  const c = computeChart(P);
  it('timing: het exacte moment is echt exact en ligt in de toekomst', () => {
    const list = findAspects(['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'], NOW, c.lons, true);
    expect(list.length).toBeGreaterThan(0);
    for (const a of list) {
      expect(a.orb).toBeLessThanOrEqual(3);
      if (a.exactAt) {
        expect(a.exactAt.getTime()).toBeGreaterThan(NOW.getTime());
        const d = sep(lon(a.a, a.exactAt), c.lons[a.b as keyof typeof c.lons]);
        expect(Math.abs(d - a.kind.angle)).toBeLessThan(0.01);
      }
      if (a.exactAt && a.endsAt) expect(a.endsAt.getTime()).toBeGreaterThan(a.exactAt.getTime());
    }
  });
  it('de Maan nadert Jupiter op 27 dec 2026 en het aspect is op dat moment exact', () => {
    const m = moonNext(NOW);
    expect(m.next?.planet).toBe('jupiter'); expect(m.next?.kind.angle).toBe(0); expect(m.next?.inSign).toBe(true);
    expect(Math.abs(wrap(lon('moon', m.next!.at) - lon('jupiter', m.next!.at)))).toBeLessThan(0.01);
    expect(m.leavesSignAt.getTime()).toBeGreaterThan(m.next!.at.getTime());
  });
  it('de eerstvolgende toenadering ligt altijd na nu, ook vlak na een exact aspect', () => {
    for (let i = 0; i < 300; i++) {
      const t = new Date(NOW.getTime() + i * 5.3 * 3600000), m = moonNext(t);
      if (m.next) expect(m.next.at.getTime()).toBeGreaterThan(t.getTime());
    }
  });
  it('leegloop volgens de Hellenistische definitie is zeldzaam', () => {
    let n = 0; for (let i = 0; i < 400; i++) if (!moonNext(new Date(NOW.getTime() + i * 6 * 3600000)).next) n++;
    expect(n).toBeLessThan(12);
  });
});
