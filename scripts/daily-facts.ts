/**
 * Print de feiten van vandaag als JSON, voor de dagelijkse ochtendlezing.
 * De geboortegegevens komen uit de omgevingsvariabele HEMERA_PROFILE (JSON) en staan dus niet in de repository.
 * HEMERA_PROFILE_CODE is de willekeurige code waarmee de app de lezing aan het juiste profiel koppelt:
 *   HEMERA_PROFILE_CODE=... HEMERA_PROFILE='{"date":"JJJJ-MM-DD","time":"UU:MM","place":"...","lat":0,"lng":0,"tz":"Europe/Amsterdam"}' npm run daily-facts
 * Optioneel: een datum als argument (JJJJ-MM-DD), anders nu.
 */
import { computeChart, houseOf, type Profile } from '../src/core/chart';
import { dayFacts } from '../src/core/day';
import { buildReport, timingLine, plainChart } from '../src/report';
import { clock, zonedToUtc } from '../src/core/tz';
import { PLANETS } from '../src/core/astro';
import { SIGNS, fmtLon } from '../src/core/zodiac';
import { NAME, PLACES, MOON_PHASE } from '../src/texts/nl';

const raw = process.env.HEMERA_PROFILE;
if (!raw) { console.error('Zet HEMERA_PROFILE met de geboortegegevens als JSON. Zie de kop van dit bestand.'); process.exit(1); }
const code = process.env.HEMERA_PROFILE_CODE;
if (!code || !/^[A-Za-z0-9-]{8,64}$/.test(code)) { console.error('Zet HEMERA_PROFILE_CODE: de code van de ochtendlezing (8 tot 64 letters, cijfers of streepjes).'); process.exit(1); }
const input = JSON.parse(raw);
for (const k of ['date', 'lat', 'lng', 'tz']) if (input[k] === undefined) { console.error(`HEMERA_PROFILE mist het veld "${k}".`); process.exit(1); }
const profile: Profile = { id: 'taak', name: input.name ?? 'Ik', place: input.place ?? '', time: input.time ?? null, date: input.date, lat: input.lat, lng: input.lng, tz: input.tz };

const arg = process.argv[2];
const now = arg ? (() => { const [y, m, d] = arg.split('-').map(Number); return zonedToUtc(y, m, d, 7, 0, profile.tz); })() : new Date();
const chart = computeChart(profile);
const f = dayFacts(chart, now, { lat: profile.lat, lng: profile.lng, tz: profile.tz, timing: true, modern: false });
const r = buildReport(f, now);

console.log(JSON.stringify({
  profile: code, date: f.key, generatedFor: now.toISOString(),
  report: r, verdict: f.verdict, score: Math.round(f.score * 100) / 100,
  radixInGewoneTaal: plainChart(chart),
  jaar: { leeftijd: f.prof.age, teken: SIGNS[f.prof.yearSign], plaats: f.prof.yearHouse, onderwerp: f.prof.yearHouse ? PLACES[f.prof.yearHouse - 1].topic : null, jaarheer: NAME[f.prof.yearLord], maandheer: NAME[f.prof.monthLord] },
  secte: { dag: chart.isDay, weldoener: NAME[chart.sectBenefic], boosdoener: NAME[chart.contraryMalefic] },
  maan: { stand: fmtLon(f.moon.lon), plaats: f.moon.house, fase: MOON_PHASE(f.moon.phase), nadert: f.moon.next ? `${f.moon.next.kind.name} met ${NAME[f.moon.next.planet]} om ${clock(f.moon.next.at, profile.tz)}` : 'loopt leeg', verlaatTekenOm: clock(f.moon.leavesSignAt, profile.tz) },
  regels: f.items.map((i) => ({ soort: i.quality, gewicht: Math.round(i.weight * 100) / 100, onderwerp: i.topic, gewoneTaal: i.plain, onderbouwing: i.why, bron: i.source, timing: timingLine(i, now), achtergrond: !!i.background })),
  uren: f.marks.slice(0, 12).map((m) => ({ van: clock(m.start, profile.tz), tot: clock(m.end, profile.tz), oordeel: m.label, uitleg: m.note })),
  standen: Object.fromEntries(PLANETS.map((p) => [NAME[p], { stand: fmtLon(f.transits[p].lon), plaats: houseOf(chart, f.transits[p].lon), looptTerug: f.transits[p].retro }])),
}, null, 2));
