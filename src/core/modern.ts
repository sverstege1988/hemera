import * as A from 'astronomy-engine';
import { PLANETS, OUTER, type Body, lon, speed, norm, angles, DAY } from './astro';
import { parts, zonedToUtc } from './tz';
import type { Chart } from './chart';
import { findAspects, wrap, bisect, type Aspect, ASPECTS, offsetsOf } from './aspects';
import { signOf } from './zodiac';
import { profection } from './timelords';

/**
 * De moderne leeswijze: tien planeten, aspecten op de graad met ruimere marges, Placidus-huizen en moderne heersers.
 * Staat volledig los van het klassieke oordeel; niets hieruit telt daar mee.
 */
export const BODIES: Body[] = [...PLANETS, ...OUTER];
export const MODERN_RULER: Body[] = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'pluto', 'jupiter', 'saturn', 'uranus', 'neptune'];
export type Point = Body | 'asc' | 'mc';

export const natalLon = (c: Chart, p: Body): number => (p === 'uranus' || p === 'neptune' || p === 'pluto' ? c.outer[p] : c.lons[p]);

/**
 * Placidus-huizen: elke tussencusp verdeelt de dag- of nachtboog van zijn eigen punt in drieën.
 * Geeft twaalf cusplengtes (index 0 = eerste huis), of null waar het stelsel niet bestaat (boven de poolcirkel).
 */
export function placidus(date: Date, lat: number, lng: number): number[] | null {
  const t = A.MakeTime(date);
  const ramc = norm(A.SiderealTime(t) * 15 + lng), eps = (A.e_tilt(t).tobl * Math.PI) / 180, phi = (lat * Math.PI) / 180;
  const rad = Math.PI / 180;
  const lonOfRa = (ra: number) => norm(Math.atan2(Math.sin(ra * rad), Math.cos(ra * rad) * Math.cos(eps)) / rad);
  // offset: afstand in rechte klimming vanaf de MC bij declinatie nul; part: welk deel van de halve boog; day: dagboog of nachtboog.
  const cusp = (offset: number, part: number, day: boolean): number | null => {
    let ra = norm(ramc + offset), ok = false;
    for (let i = 0; i < 200; i++) {
      const l = lonOfRa(ra), dec = Math.asin(Math.sin(eps) * Math.sin(l * rad));
      const x = Math.tan(phi) * Math.tan(dec);
      if (Math.abs(x) >= 1) return null;
      const ad = Math.asin(x) / rad;
      const next = day ? norm(ramc + part * (90 + ad)) : norm(ramc + 180 - part * (90 - ad));
      if (Math.abs(wrap(next - ra)) < 1e-7) { ra = next; ok = true; break; }
      ra = next;
    }
    // Dicht bij de poolcirkel komt de benadering niet tot rust: dan bestaat er geen bruikbare cusp.
    return ok ? lonOfRa(ra) : null;
  };
  const c11 = cusp(30, 1 / 3, true), c12 = cusp(60, 2 / 3, true), c2 = cusp(120, 2 / 3, false), c3 = cusp(150, 1 / 3, false);
  // De ascendant komt uit de gesloten formule, dezelfde als elders in de app, zodat het eerste huis en de ascendant altijd samenvallen.
  const c1 = angles(date, lat, lng).asc;
  if (c11 === null || c12 === null || c2 === null || c3 === null) return null;
  const mc = lonOfRa(ramc);
  // De cusps moeten in volgorde langs de dierenriem liggen, van de midhemel via de ascendant naar het diepste punt.
  const seq = [mc, c11, c12, c1, c2, c3, norm(mc + 180)];
  for (let i = 1; i < seq.length; i++) if (norm(seq[i] - seq[i - 1]) >= 180 || norm(seq[i] - mc) <= norm(seq[i - 1] - mc)) return null;
  return [c1, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(c1 + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
}

/** Het huis (1-12) van een lengte in een reeks cusps. */
export function houseIn(cusps: number[], l: number): number {
  for (let i = 0; i < 12; i++) { const a = cusps[i], b = cusps[(i + 1) % 12], span = norm(b - a), d = norm(l - a); if (d < span) return i + 1; }
  return 1;
}

export type ModernChart = {
  cusps: number[] | null; placidus: boolean;
  house: (l: number) => number | null;
  points: Partial<Record<Point, number>>;
};
export function modernChart(c: Chart): ModernChart {
  const cusps = c.timeKnown ? placidus(c.utc, c.profile.lat, c.profile.lng) : null;
  // Boven de poolcirkel bestaat Placidus niet: dan vallen we terug op hele tekens, en zeggen dat erbij.
  const whole = c.ascSign === null ? null : Array.from({ length: 12 }, (_, i) => ((c.ascSign! + i) % 12) * 30);
  const used = cusps ?? whole;
  const points: Partial<Record<Point, number>> = {};
  for (const p of BODIES) if (!(p === 'moon' && !c.timeKnown)) points[p] = natalLon(c, p);
  if (c.asc !== null) points.asc = c.asc;
  if (c.mc !== null) points.mc = c.mc;
  return { cusps: used, placidus: cusps !== null, house: (l) => (used ? houseIn(used, l) : null), points };
}

export type Valence = 'flow' | 'friction' | 'intense';
/** Hoe een aspect aanvoelt: soepel, schurend, of (bij een samenstand met een trage planeet) intens. */
export function valence(mover: Body, angle: number): Valence {
  if (angle === 60 || angle === 120) return 'flow';
  if (angle === 90 || angle === 180) return 'friction';
  return mover === 'saturn' || mover === 'mars' ? 'friction' : mover === 'uranus' || mover === 'neptune' || mover === 'pluto' ? 'intense' : 'flow';
}

export type ModernHit = {
  mover: Body; target: Point; kind: Aspect['kind']; orb: number; limit: number; strength: number; applying: boolean;
  exactAt?: Date | null; endsAt?: Date | null; valence: Valence; weight: number; slow: boolean;
};
const SLOW: Body[] = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const BASE: Record<Body, number> = { moon: 0.45, sun: 0.5, mercury: 0.4, venus: 0.6, mars: 0.7, jupiter: 0.7, saturn: 0.85, uranus: 0.9, neptune: 0.9, pluto: 1 };
/** Marges voor doorgangen: de Maan 3 graden (zij is er in uren doorheen), snelle planeten 2, trage 1,5. */
export const transitOrb = (m: Body) => (m === 'moon' ? 3 : SLOW.includes(m) ? 1.5 : 2);

export type ModernTone = 'licht' | 'schurend' | 'intens' | 'stil';
export type ModernDay = {
  tone: ModernTone; flow: number; friction: number;
  today: ModernHit[]; background: ModernHit[];
  moon: { sign: number; house: number | null; phase: number };
};

export function modernHits(c: Chart, m: ModernChart, date: Date, timing: boolean): ModernHit[] {
  const out: ModernHit[] = [];
  for (const a of findAspects(BODIES, date, m.points as Partial<Record<Body | 'asc', number>>, timing, transitOrb)) {
    const mover = a.a, limit = transitOrb(mover);
    if (a.orb > limit) continue;
    const strength = 1 - a.orb / limit, v = valence(mover, a.kind.angle);
    // Vlak voor het exacte moment ziet een meting over een half uur het aspect al weer afnemen; met het exacte moment
    // nog binnen het uur in het verschiet neemt het in werkelijkheid nog toe.
    const soon = !!a.exactAt && a.exactAt.getTime() > date.getTime() && a.exactAt.getTime() - date.getTime() < DAY / 24;
    out.push({ mover, target: a.b as Point, kind: a.kind, orb: a.orb, limit, strength, applying: a.applying || soon, exactAt: a.exactAt, endsAt: a.endsAt, valence: v, weight: BASE[mover] * strength, slow: SLOW.includes(mover) });
  }
  return out.sort((x, y) => y.weight - x.weight);
}

/** Wat stroomt en wat schuurt op één moment, uit de snelle doorgangen. */
function balance(today: ModernHit[]): { flow: number; friction: number } {
  // Van elke snelle planeet telt haar sterkste aspect. Een schurend aspect voel je sterker dan een dat stroomt, en een
  // samenstand van Zon, Maan of Mercurius legt nadruk zonder richting: die telt voor de helft aan beide kanten.
  // Zon, Mercurius, Venus en Mars staan dagen binnen de marge; samen tellen zij per kant net te weinig om de toon te bepalen,
  // zodat de Maan, die om de paar uur iets anders raakt, het verschil tussen de dagen maakt.
  const seen = new Set<Body>(), counted = today.filter((h) => (seen.has(h.mover) ? false : (seen.add(h.mover), true)));
  let flow = 0, friction = 0, sf = 0, sx = 0;
  for (const h of counted) {
    const neutral = h.kind.angle === 0 && (h.mover === 'sun' || h.mover === 'moon' || h.mover === 'mercury');
    const f = neutral ? h.weight * 0.5 : h.valence === 'flow' ? h.weight : 0, x = neutral ? h.weight * 0.5 : h.valence === 'flow' ? 0 : h.weight * 1.25;
    if (h.mover === 'moon') { flow += f * 1.6; friction += x * 1.6; } else { sf += f; sx += x; }
  }
  return { flow: flow + Math.min(sf, 0.4), friction: friction + Math.min(sx, 0.4) };
}

/** Drempels voor de toon van de dag, geijkt op de verdeling over een half jaar (zie tests/modern.test.ts). */
const QUIET = 0.55, BOTH = 0.8;

/**
 * De dag in de moderne leeswijze. De toon geldt voor de hele kalenderdag: het gemiddelde van zes momenten tussen
 * zeven uur 's ochtends en tien uur 's avonds, zodat de kop niet met de klok mee verspringt. De lijst met doorgangen
 * is een momentopname van `date`. De trage planeten zijn de lange lijnen eronder.
 */
export function modernDay(c: Chart, date: Date, timing = true, tz: string = c.profile.tz): ModernDay {
  const m = modernChart(c), hits = modernHits(c, m, date, timing);
  const today = hits.filter((h) => !h.slow), background = hits.filter((h) => h.slow);
  const p = parts(date, tz);
  let flow = 0, friction = 0;
  const HOURS = [7, 10, 13, 16, 19, 22];
  for (const h of HOURS) { const b = balance(modernHits(c, m, zonedToUtc(p.y, p.m, p.d, h, 0, tz), false).filter((x) => !x.slow)); flow += b.flow / HOURS.length; friction += b.friction / HOURS.length; }
  const top = Math.max(flow, friction);
  const tone: ModernTone = top < QUIET ? 'stil' : Math.min(flow, friction) / top > BOTH ? 'intens' : flow > friction ? 'licht' : 'schurend';
  const ml = lon('moon', date);
  return { tone, flow, friction, today, background, moon: { sign: signOf(ml), house: m.house(ml), phase: norm(ml - lon('sun', date)) } };
}

export type Pass = {
  mover: Body; target: Point; kind: Aspect['kind']; valence: Valence; weight: number;
  /** De lengte van het punt waar het aspect exact is, om de afstand op elk moment te kunnen meten. */
  exactLon: number;
  /** Alle exacte momenten in de periode, en de rondes waarin het aspect binnen de marge staat (start null = al bezig, end null = loopt door). */
  exact: Date[]; rounds: { start: Date | null; end: Date | null }[];
};
const TW = (t: Point) => (t === 'sun' || t === 'moon' || t === 'asc' || t === 'mc' ? 1.5 : 1);
const AW = (ang: number) => (ang === 0 ? 1.3 : ang === 90 || ang === 180 ? 1.15 : ang === 120 ? 0.9 : 0.7);
/** Doorgangen van de trage planeten over de radix in een periode: elk aspect één keer, met al zijn exacte momenten. */
export function slowPasses(c: Chart, m: ModernChart, from: Date, to: Date, movers: Body[] = SLOW, limit = 1.5, STEP: number = DAY): Pass[] {
  const merged = new Map<string, Pass>();
  for (const mover of movers) for (const [target, tl] of Object.entries(m.points) as [Point, number][]) {
    // Een planeet op haar eigen geboortestand hoort erbij: de terugkeer van Jupiter en Saturnus zijn kernmomenten.
    for (const kind of ASPECTS) for (const off of offsetsOf(kind)) {
      const g = (t: number) => wrap(lon(mover, new Date(t)) - tl - off);
      let prev = g(from.getTime()), inside = Math.abs(prev) <= limit, start: number | null = null, exact: number[] = [];
      const emit = (end: number | null) => {
        // Een venster dat bij het begin al open was telt ook zonder exact moment: het aspect is dan al exact geweest en ebt weg.
        if (!exact.length && start !== null) return;
        // Elke kant van het aspect apart (bij een driehoek: 120 graden ervoor en 120 erna), zodat twee losse doorgangen
        // die jaren uit elkaar liggen niet als rondes van dezelfde worden gelezen.
        const key = `${mover}|${target}|${kind.angle}|${off}`;
        const round = { start: start === null ? null : new Date(start), end: end === null ? null : new Date(end) };
        const hit = merged.get(key);
        if (hit) { hit.exact.push(...exact.map((x) => new Date(x))); hit.rounds.push(round); }
        else merged.set(key, { mover, target, kind, exactLon: norm(tl + off), valence: valence(mover, kind.angle), weight: BASE[mover] * TW(target) * AW(kind.angle), exact: exact.map((x) => new Date(x)), rounds: [round] });
      };
      for (let t = from.getTime() + STEP; t <= to.getTime() + STEP; t += STEP) {
        const v = g(t);
        if (!inside && Math.abs(v) <= limit) { inside = true; exact = []; start = bisect((x) => Math.abs(g(x)) - limit, t - STEP, t); }
        if (inside && prev > 0 !== v > 0 && Math.abs(v - prev) < 90) { const x = bisect(g, t - STEP, t); if (x >= from.getTime() && x <= to.getTime()) exact.push(x); }
        if (inside && Math.abs(v) > limit) { emit(bisect((x) => Math.abs(g(x)) - limit, t - STEP, t)); inside = false; }
        prev = v;
      }
      if (inside) emit(null);
    }
  }
  const first = (p: Pass) => (p.exact[0] ?? p.rounds[0].start ?? from).getTime();
  const out = [...merged.values()];
  for (const p of out) { p.exact.sort((a, b) => a.getTime() - b.getTime()); p.rounds.sort((a, b) => (a.start?.getTime() ?? 0) - (b.start?.getTime() ?? 0)); if (p.exact.length > 1) p.weight *= 1.15; }
  return out.sort((a, b) => first(a) - first(b));
}

export type YearTheme = 'groei' | 'opbouw' | 'ommekeer' | 'verdieping' | 'rust';
export type ModernYear = {
  from: Date; to: Date; theme: YearTheme; lead: Body | null; flow: number; friction: number; passes: Pass[];
  progressed: { moonSign: number; moonHouse: number | null; sunSign: number; moonChange: Date | null; moonNextSign: number };
  jupiter: { sign: number; house: number | null }; saturn: { sign: number; house: number | null };
};

/** De komende twaalf maanden in de moderne leeswijze: de trage doorgangen en de geprogresseerde Maan. */
const yearCache = new Map<string, ModernYear>();
/** Zelfde uitkomst, per profiel en per dag één keer uitgerekend. */
export function modernYearCached(c: Chart, now: Date, dayKey: string): ModernYear {
  const p = c.profile, key = [p.date, p.time, p.lat, p.lng, p.tz, dayKey].join('|');
  let hit = yearCache.get(key);
  if (!hit) { hit = modernYear(c, now); if (yearCache.size > 6) yearCache.clear(); yearCache.set(key, hit); }
  return hit;
}

export function modernYear(c: Chart, now: Date): ModernYear {
  const m = modernChart(c), to = new Date(now.getTime() + 365 * DAY);
  const passes = slowPasses(c, m, now, to);
  // Het thema komt van de planeet met het zwaarste aspect, niet van wie de meeste aspecten maakt: Jupiter loopt snel en
  // raakt in een jaar veel punten, maar één doorgang van Pluto over je Zon weegt zwaarder dan tien van Jupiter over bijzaken.
  const per: Partial<Record<Body, number>> = {};
  let flow = 0, friction = 0;
  for (const p of passes) { per[p.mover] = Math.max(per[p.mover] ?? 0, p.weight); if (p.valence === 'flow') flow += p.weight; else friction += p.weight; }
  const lead = (Object.entries(per) as [Body, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const theme: YearTheme = !lead ? 'rust' : lead === 'jupiter' ? 'groei' : lead === 'saturn' ? 'opbouw' : lead === 'uranus' ? 'ommekeer' : 'verdieping';
  // Secundaire progressie: elke dag na de geboorte staat voor een levensjaar.
  const years = (now.getTime() - c.utc.getTime()) / (365.2422 * DAY);
  const prog = (y: number) => new Date(c.utc.getTime() + y * DAY);
  const pm = lon('moon', prog(years)), ps = lon('sun', prog(years));
  let change: Date | null = null;
  if (c.timeKnown) for (let k = 1; k <= 36; k++) { const y = years + k / 12; if (signOf(lon('moon', prog(y))) !== signOf(pm)) { change = new Date(now.getTime() + (k / 12) * 365.2422 * DAY); break; } }
  const jl = lon('jupiter', now), sl = lon('saturn', now);
  return {
    from: now, to, theme, lead, flow, friction, passes,
    progressed: { moonSign: signOf(pm), moonHouse: c.timeKnown ? m.house(pm) : null, sunSign: signOf(ps), moonChange: change, moonNextSign: (signOf(pm) + 1) % 12 },
    jupiter: { sign: signOf(jl), house: m.house(jl) }, saturn: { sign: signOf(sl), house: m.house(sl) },
  };
}

export type NatalAspect = { a: Body; b: Point; kind: Aspect['kind']; orb: number; strength: number; valence: Valence };
export type ModernNatal = {
  placidus: boolean; sunSign: number; moonSign: number | null; ascSign: number | null;
  planets: { body: Body; sign: number; house: number | null; retro: boolean; emphasis: number; why: string[] }[];
  aspects: NatalAspect[]; elements: number[]; modes: number[]; missingElement: number | null; strongElement: number;
};

/** De radix in de moderne leeswijze: tekens, Placidus-huizen, aspecten op de graad en welke planeten het zwaarst wegen. */
export function modernNatal(c: Chart): ModernNatal {
  const m = modernChart(c);
  const bodies = BODIES.filter((p) => !(p === 'moon' && !c.timeKnown));
  const aspects: NatalAspect[] = [];
  const pts = Object.entries(m.points) as [Point, number][];
  bodies.forEach((a, i) => {
    for (const [b, bl] of pts) {
      if (b === a) continue;
      if (b !== 'asc' && b !== 'mc' && bodies.indexOf(b) <= i) continue;
      // Ruimere marge voor Zon en Maan, zoals gangbaar: 8 graden, anders 6; sextiel 4.
      const big = a === 'sun' || a === 'moon' || b === 'sun' || b === 'moon';
      for (const kind of ASPECTS) {
        const limit = kind.angle === 60 ? 4 : big ? 8 : 6;
        let d = Math.abs(wrap(natalLon(c, a) - bl)); const orb = Math.abs(d - kind.angle);
        if (orb <= limit) aspects.push({ a, b, kind, orb, strength: 1 - orb / limit, valence: kind.angle === 0 ? 'intense' : valence(a, kind.angle) });
      }
    }
  });
  aspects.sort((x, y) => y.strength - x.strength);
  const elements = [0, 0, 0, 0], modes = [0, 0, 0];
  const planets = bodies.map((body) => {
    const l = natalLon(c, body), sign = signOf(l), house = m.house(l), why: string[] = [];
    // Zon, Maan en de persoonlijke planeten tellen zwaarder in de verdeling over elementen dan de trage.
    const w = body === 'sun' || body === 'moon' ? 2 : PLANETS.includes(body as never) ? 1 : 0.5;
    elements[sign % 4] += w; modes[sign % 3] += w;
    let e = 0;
    if (house && [1, 4, 7, 10].includes(house)) { e += 2; why.push(`staat in een hoekhuis (het ${house}e)`); }
    for (const ang of ['asc', 'mc'] as const) { const al = m.points[ang]; if (al !== undefined && Math.abs(wrap(l - al)) <= 8) { e += 3; why.push(ang === 'asc' ? 'staat op je ascendant' : 'staat op je midhemel'); } }
    if (c.ascSign !== null && MODERN_RULER[c.ascSign] === body) { e += 2; why.push('heerst over je ascendant'); }
    if (MODERN_RULER[signOf(c.lons.sun)] === body && body !== 'sun') { e += 1; why.push('heerst over je zonneteken'); }
    const n = aspects.filter((x) => (x.a === body || x.b === body) && x.strength > 0.5).length;
    if (n >= 3) { e += 1.5; why.push(`maakt ${n} nauwe aspecten`); }
    // Uranus, Neptunus en Pluto staan jaren in één teken: dat is een generatie, geen persoonlijke nadruk.
    if (MODERN_RULER[sign] === body && !OUTER.includes(body as never)) { e += 1; why.push('staat in eigen teken'); }
    const retro = body !== 'sun' && body !== 'moon' && speed(body, c.utc) < 0;
    return { body, sign, house, retro, emphasis: e, why };
  });
  if (c.ascSign !== null) { elements[c.ascSign % 4] += 1; modes[c.ascSign % 3] += 1; }
  const strongElement = elements.indexOf(Math.max(...elements)), min = Math.min(...elements);
  return {
    placidus: m.placidus, sunSign: signOf(c.lons.sun), moonSign: c.timeKnown ? signOf(c.lons.moon) : null, ascSign: c.ascSign,
    planets, aspects, elements, modes, missingElement: min === 0 ? elements.indexOf(0) : null, strongElement,
  };
}


export type ModernMonth = {
  days: { date: Date; tone: ModernTone; flow: number; friction: number }[];
  /** Exacte doorgangen van Zon, Mercurius, Venus en Mars in de periode, de zwaarste; en de trage die in de periode exact worden. */
  passes: Pass[];
  lunations: { at: Date; full: boolean; sign: number; house: number | null; eclipse: boolean }[];
  stations: { planet: Body; at: Date; retro: boolean; sign: number; house: number | null }[];
};
const monthCache = new Map<string, ModernMonth>();

/** De komende dertig dagen in de moderne leeswijze: de toon per dag, de exacte doorgangen, de lunaties en de omkeerpunten. */
export function modernMonth(c: Chart, from: Date, tz: string, dayKey: string): ModernMonth {
  const pr = c.profile, key = [pr.date, pr.time, pr.lat, pr.lng, tz, dayKey].join('|');
  const cached = monthCache.get(key); if (cached) return cached;
  // Dertig hele kalenderdagen in de tijdzone van de gebruiker, zodat de lijsten bij de kalender passen en niet afhangen van het uur van openen.
  const m = modernChart(c), p = parts(from, tz), start = zonedToUtc(p.y, p.m, p.d, 0, 0, tz), to = zonedToUtc(p.y, p.m, p.d + 30, 0, 0, tz);
  const days = Array.from({ length: 30 }, (_, i) => { const d = zonedToUtc(p.y, p.m, p.d + i, 12, 0, tz), x = modernDay(c, d, false, tz); return { date: d, tone: x.tone, flow: x.flow, friction: x.friction }; });
  // Snelle planeten binnen één graad, in stappen van zes uur zodat ook Mercurius niet over een venster heen springt.
  const fast = slowPasses(c, m, start, to, ['sun', 'mercury', 'venus', 'mars'], 1, DAY / 4).filter((x) => x.exact.length > 0);
  const slow = slowPasses(c, m, start, to).filter((x) => x.exact.length > 0);
  const passes = [...slow, ...fast.sort((a, b) => b.weight - a.weight).slice(0, 14)].sort((a, b) => a.exact[0].getTime() - b.exact[0].getTime());
  const lunations: ModernMonth['lunations'] = [];
  const ecl: number[] = [];
  let le = A.SearchLunarEclipse(new Date(start.getTime() - 2 * DAY)); while (le.peak.date.getTime() <= to.getTime()) { if (le.kind !== 'penumbral') ecl.push(le.peak.date.getTime()); le = A.NextLunarEclipse(le.peak); }
  let se = A.SearchGlobalSolarEclipse(new Date(start.getTime() - 2 * DAY)); while (se.peak.date.getTime() <= to.getTime()) { ecl.push(se.peak.date.getTime()); se = A.NextGlobalSolarEclipse(se.peak); }
  for (const phase of [0, 180]) {
    let cur = start;
    for (let guard = 0; guard < 4; guard++) {
      const hit = A.SearchMoonPhase(phase, cur, 40); if (!hit || hit.date.getTime() >= to.getTime()) break;
      const l = lon('moon', hit.date);
      lunations.push({ at: hit.date, full: phase === 180, sign: signOf(l), house: m.house(l), eclipse: ecl.some((e) => Math.abs(e - hit.date.getTime()) < DAY) });
      cur = new Date(hit.date.getTime() + 20 * DAY);
    }
  }
  lunations.sort((a, b) => a.at.getTime() - b.at.getTime());
  const stations: ModernMonth['stations'] = [];
  for (const planet of ['mercury', 'venus', 'mars'] as Body[]) {
    let prev = speed(planet, start);
    for (let t = start.getTime() + DAY; t <= to.getTime(); t += DAY) {
      const v = speed(planet, new Date(t));
      if (v > 0 !== prev > 0) { const at = bisect((x) => speed(planet, new Date(x)), t - DAY, t), l = lon(planet, new Date(at)); stations.push({ planet, at: new Date(at), retro: v < 0, sign: signOf(l), house: m.house(l) }); }
      prev = v;
    }
  }
  const out = { days, passes, lunations, stations };
  if (monthCache.size > 6) monthCache.clear(); monthCache.set(key, out);
  return out;
}

export type LoveHouse = { n: 5 | 7 | 8; sign: number; ruler: Body; rulerSign: number; rulerHouse: number | null; planets: Body[] };
export type ModernLove = {
  venus: { sign: number; house: number | null; retro: boolean }; mars: { sign: number; house: number | null };
  moonSign: number | null; descSign: number | null;
  houses: LoveHouse[];
  /** Aspecten in de radix waar Venus of Mars bij betrokken is. */
  aspects: NatalAspect[];
  /** Wat nu je Venus, Mars of Maan raakt, en welke planeten nu door je vijfde, zevende of achtste huis lopen. */
  now: ModernHit[]; visiting: { body: Body; house: 5 | 7 | 8; until: Date | null }[];
  /** Trage doorgangen over Venus, Mars, Maan en de as ascendant-descendant in de komende twaalf maanden. */
  year: Pass[];
};

/** Liefde in de moderne leeswijze: Venus, Mars en Maan, de huizen van verliefdheid, partnerschap en intimiteit, en wat ze nu raakt. */
export function modernLove(c: Chart, now: Date, dayKey: string): ModernLove {
  const m = modernChart(c), n = modernNatal(c);
  const vl = natalLon(c, 'venus'), ml = natalLon(c, 'mars');
  const houses: LoveHouse[] = [];
  if (m.cusps) for (const hn of [5, 7, 8] as const) {
    const sign = signOf(m.cusps[hn - 1]), ruler = MODERN_RULER[sign], rl = natalLon(c, ruler);
    houses.push({ n: hn, sign, ruler, rulerSign: signOf(rl), rulerHouse: m.house(rl), planets: n.planets.filter((x) => x.house === hn).map((x) => x.body) });
  }
  const hits = modernHits(c, m, now, true).filter((h) => h.target === 'venus' || h.target === 'mars' || h.target === 'moon');
  const visiting: ModernLove['visiting'] = [];
  if (m.cusps) for (const body of ['venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] as Body[]) {
    const h = m.house(lon(body, now));
    if (h !== 5 && h !== 7 && h !== 8) continue;
    // Tot wanneer: de laatste dag in dit huis, ook als de planeet onderweg omkeert en er binnen vier maanden in terugkomt.
    // Huizen zijn ongelijk van grootte, dus de duur volgt uit de berekening en niet uit een vuistregel. Verder dan drie jaar kijken we niet.
    const t0 = Math.floor(now.getTime() / DAY) * DAY;
    let last = t0, until: Date | null = null;
    for (let t = t0 + DAY; t <= t0 + 1100 * DAY; t += DAY) {
      if (m.house(lon(body, new Date(t))) === h) last = t;
      else if (t - last > 120 * DAY) { until = new Date(last); break; }
    }
    visiting.push({ body, house: h, until });
  }
  visiting.sort((a, b) => a.house - b.house);
  const year = modernYearCached(c, now, dayKey).passes.filter((p) => p.target === 'venus' || p.target === 'mars' || p.target === 'moon' || (p.target === 'asc' && (p.kind.angle === 180 || p.kind.angle === 0)));
  return {
    venus: { sign: signOf(vl), house: m.house(vl), retro: c.retro.venus }, mars: { sign: signOf(ml), house: m.house(ml) },
    moonSign: c.timeKnown ? signOf(c.lons.moon) : null, descSign: c.ascSign === null ? null : (c.ascSign + 6) % 12,
    houses, aspects: n.aspects.filter((a) => a.a === 'venus' || a.a === 'mars' || a.b === 'venus' || a.b === 'mars'), now: hits, visiting, year,
  };
}


export type ModernYearRow = { year: number; current: boolean; theme: YearTheme; lead: Pass | null; flow: number; friction: number; passes: Pass[] };
const yearsCache = new Map<string, ModernYearRow[]>();

/** De komende jaren in de moderne leeswijze: per kalenderjaar de trage doorgangen die dan exact worden, en het thema uit de zwaarste. */
export function modernYears(c: Chart, now: Date, tz: string, dayKey: string, n = 6): ModernYearRow[] {
  const pr = c.profile, key = [pr.date, pr.time, pr.lat, pr.lng, tz, dayKey, n].join('|');
  const cached = yearsCache.get(key); if (cached) return cached;
  const m = modernChart(c), y0 = parts(now, tz).y, to = zonedToUtc(y0 + n, 1, 1, 0, 0, tz);
  // Stappen van drie dagen: de trage planeten leggen daarin minder dan een graad af, dus geen venster van anderhalve graad wordt gemist.
  // Het lopende jaar vanaf 1 januari, zodat de rij het hele jaar beschrijft en niet alleen wat er nog van over is.
  const all = slowPasses(c, m, zonedToUtc(y0, 1, 1, 0, 0, tz), to, SLOW, 1.5, 3 * DAY);
  const rows: ModernYearRow[] = [];
  for (let y = y0; y < y0 + n; y++) {
    const a = zonedToUtc(y, 1, 1, 0, 0, tz).getTime(), b = zonedToUtc(y + 1, 1, 1, 0, 0, tz).getTime();
    // Een doorgang hoort bij elk jaar waarin hij exact wordt; een die al exact was en nog naklinkt, bij het lopende jaar.
    // Een doorgang hoort bij elk jaar waarin hij exact wordt, met alleen de momenten en rondes van dat jaar.
    const passes = all.filter((p) => p.exact.some((x) => x.getTime() >= a && x.getTime() < b))
      .map((p) => ({ ...p, exact: p.exact.filter((x) => x.getTime() >= a && x.getTime() < b), rounds: p.rounds.filter((r) => (r.start?.getTime() ?? -Infinity) < b && (r.end?.getTime() ?? Infinity) > a) }));
    let lead: Pass | null = null, flow = 0, friction = 0;
    for (const p of passes) { if (!lead || p.weight > lead.weight) lead = p; if (p.valence === 'flow') flow += p.weight; else friction += p.weight; }
    const theme: YearTheme = !lead ? 'rust' : lead.mover === 'jupiter' ? 'groei' : lead.mover === 'saturn' ? 'opbouw' : lead.mover === 'uranus' ? 'ommekeer' : 'verdieping';
    rows.push({ year: y, current: y === y0, theme, lead, flow, friction, passes: [...passes].sort((p, q) => q.weight - p.weight) });
  }
  if (yearsCache.size > 6) yearsCache.clear(); yearsCache.set(key, rows);
  return rows;
}

export { profection };
