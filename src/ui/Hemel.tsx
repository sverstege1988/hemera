import { useEffect, useMemo, useRef, useState } from 'react';
import type { Chart } from '../core/chart';
import { houseOf } from '../core/chart';
import { PLANETS, OUTER, type Body, lon, speed, DAY } from '../core/astro';
import { findAspects, type Aspect } from '../core/aspects';
import { SIGNS, SIGN_GLYPH, fmtLon, signOf } from '../core/zodiac';
import { NAME, GLYPH, PLACES } from '../texts/nl';
import { fmtDate, timingLine } from '../report';
import { natalTargets as targetsOf } from '../core/day';
import { Card, Fold, Bar, Orb } from './common';
import { Legenda } from './Bronnen';
import type { State } from '../store';

const C = 195;
/** Het rijzende teken staat links; de tekens lopen tegen de klok in. */
function xy(l: number, r: number, base: number): [number, number] {
  const a = ((180 + (l - base)) * Math.PI) / 180;
  return [Math.round((C + r * Math.cos(a)) * 10) / 10, Math.round((C - r * Math.sin(a)) * 10) / 10];
}
type Dot = { id: Body; lon: number; x: number; y: number };
function place(list: { id: Body; lon: number }[], r: number, step: number, base: number): Dot[] {
  const s = [...list].sort((a, b) => a.lon - b.lon);
  let prev = -99, lvl = 0;
  return s.map((p) => { lvl = p.lon - prev < 12 ? Math.min(lvl + 1, 3) : 0; prev = p.lon; const [x, y] = xy(p.lon, r - lvl * step, base); return { ...p, x, y }; });
}
// Vereenvoudigde sterrenbeelden: punten in een vakje van -1..1, en de lijnen ertussen.
const CON: [number[][], number[][]][] = [
  [[[-.8,-.3],[-.1,.3],[.5,.2],[.8,-.2]],[[0,1],[1,2],[2,3]]],
  [[[-.9,.7],[-.3,.2],[.2,-.1],[-.9,-.5],[-.3,-.2],[.7,-.4]],[[0,1],[1,2],[3,4],[4,2],[2,5]]],
  [[[-.8,.5],[.8,.6],[-.8,-.4],[.8,-.5],[0,.55],[0,-.45]],[[0,4],[4,1],[2,5],[5,3],[4,5]]],
  [[[0,0],[-.7,.6],[-.7,-.6],[.8,0]],[[0,1],[0,2],[0,3]]],
  [[[.9,-.3],[.3,-.5],[-.2,-.3],[-.5,.2],[-.2,.7],[.2,.6],[.4,.1]],[[0,1],[1,2],[2,3],[3,4],[4,5],[0,6],[6,2]]],
  [[[-.9,0],[-.3,.2],[.2,-.1],[.8,.1],[-.3,.8],[.2,-.8],[.6,-.6]],[[0,1],[1,2],[2,3],[1,4],[2,5],[5,6]]],
  [[[0,.7],[-.6,0],[.6,0],[-.7,-.7],[.7,-.7]],[[0,1],[0,2],[1,2],[1,3],[2,4]]],
  [[[-.9,.6],[-.9,0],[-.9,-.6],[-.5,0],[-.1,-.1],[.3,-.4],[.6,-.7],[.9,-.4],[.8,.1]],[[0,3],[1,3],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]],
  [[[-.5,-.5],[.4,-.5],[.7,0],[.3,.4],[-.3,.4],[-.7,0],[0,.9]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[3,6],[4,6]]],
  [[[-.9,.5],[.9,.6],[.1,-.7],[-.4,-.2]],[[0,1],[1,2],[2,3],[3,0]]],
  [[[-.9,.3],[-.5,-.2],[-.1,.3],[.3,-.2],[.7,.3],[.9,-.4]],[[0,1],[1,2],[2,3],[3,4],[4,5]]],
  [[[-.9,.7],[-.6,.4],[0,-.6],[.6,.2],[.9,.6],[.75,.85]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,3]]],
];
const STARS = (() => { let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; return Array.from({ length: 90 }, () => ({ x: Math.round(rnd() * 390), y: Math.round(rnd() * 390), r: 0.4 + rnd() * 0.9, o: 0.25 + rnd() * 0.5 })); })();
const tone = (a: Aspect) => (a.kind.angle === 0 ? (a.a === 'mars' || a.a === 'saturn' || a.b === 'mars' || a.b === 'saturn' ? 'warn' : 'gold') : a.kind.hard ? 'warn' : 'gold');

export function Hemel({ chart, s }: { chart: Chart; s: State }) {
  const tz = chart.profile.tz;
  const [t0, setT0] = useState(() => new Date());
  const [d, setD] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<'natal' | 'mutual'>('natal');
  const [sel, setSel] = useState<{ id: Body; natal: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const toggle = () => {
    if (timer.current) { clearInterval(timer.current); timer.current = null; }
    if (playing) { setPlaying(false); return; }
    timer.current = setInterval(() => setD((x) => (x >= 30 ? -30 : x + 0.25)), 70);
    setPlaying(true);
  };
  const reset = () => { if (timer.current) { clearInterval(timer.current); timer.current = null; } setPlaying(false); setD(0); setT0(new Date()); };

  const date = useMemo(() => new Date(t0.getTime() + d * DAY), [t0, d]);
  const bodies: Body[] = s.modern ? [...PLANETS, ...OUTER] : [...PLANETS];
  const base = (chart.ascSign ?? signOf(chart.lons.sun)) * 30;
  const now = place(bodies.map((id) => ({ id, lon: lon(id, date) })), 104, 24, base);
  const natalList: { id: Body; lon: number }[] = [...PLANETS.map((id) => ({ id: id as Body, lon: chart.lons[id] })), ...(s.modern ? OUTER.map((id) => ({ id: id as Body, lon: chart.outer[id] })) : [])];
  const natal = place(natalList, 56, 17, base);
  const at = Object.fromEntries(now.map((p) => [p.id, p])), atN = Object.fromEntries(natal.map((p) => [p.id, p]));

  const natalTargets = useMemo(() => targetsOf(chart) as Partial<Record<Body | 'asc', number>>, [chart]);
  const quick = useMemo(() => (mode === 'natal' ? findAspects(PLANETS.filter((p) => p !== 'moon'), date, natalTargets) : findAspects(PLANETS, date, null)), [date, mode, natalTargets]);
  // Duur en exact moment kosten rekentijd: pas uitrekenen als het wiel stilstaat.
  const [timed, setTimed] = useState<Aspect[] | null>(null);
  useEffect(() => {
    setTimed(null);
    if (playing) return;
    const h = setTimeout(() => setTimed(mode === 'natal' ? findAspects(PLANETS.filter((p) => p !== 'moon'), date, natalTargets, true) : findAspects(PLANETS, date, null, true)), 250);
    return () => clearTimeout(h);
  }, [date, mode, playing, natalTargets]);
  const aspects = timed ?? quick;

  const r = Math.round(d);
  const selDot = sel ? (sel.natal ? atN[sel.id] : at[sel.id]) : null;

  return (
    <>
      <header className="head">
        <div className="eyebrow gold">Hemel</div>
        <h1>De hemel boven je radix</h1>
        <p className="mute">Grote bollen: de planeten nu. Kleine bollen in het midden: waar ze stonden bij je geboorte. {chart.timeKnown ? 'De gouden lijn links is je ascendant.' : 'Zonder geboortetijd staat het teken van je Zon links.'} Tik op een bol voor de stand.</p>
      </header>

      <Card tone="gold">
        <div className="between"><span className="disp">{fmtDate(date, tz)}</span><span className="mute small">{r === 0 ? 'vandaag' : r > 0 ? `${r} ${r === 1 ? 'dag' : 'dagen'} vooruit` : `${-r} ${r === -1 ? 'dag' : 'dagen'} terug`}</span></div>
        <div className="wheelwrap">
          <svg aria-hidden="true" viewBox="0 0 390 390" className="wheel">
            {STARS.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#fff" opacity={st.o} />)}
            <circle cx={C} cy={C} r="177" fill="none" stroke="var(--pan)" strokeWidth="26" opacity="0.85" />
            {[190, 164, 124].map((rr) => <circle key={rr} cx={C} cy={C} r={rr} fill="none" stroke="var(--line)" />)}
            <circle cx={C} cy={C} r="68" fill="none" stroke="var(--line)" strokeDasharray="2 4" />
            {chart.asc !== null && <line x1={xy(chart.asc, 190, base)[0]} y1={xy(chart.asc, 190, base)[1]} x2={xy(chart.asc, 124, base)[0]} y2={xy(chart.asc, 124, base)[1]} stroke="var(--gold)" strokeWidth="1.5" />}
            {SIGNS.map((name, i) => {
              const [x1, y1] = xy(i * 30, 124, base), [x2, y2] = xy(i * 30, 190, base), [x, y] = xy(i * 30 + 15, 177, base);
              let rot = (((90 - (180 + (i * 30 + 15 - base))) % 360) + 360) % 360; if (rot > 90 && rot < 270) rot += 180;
              const pts = CON[i][0].map((q) => xy(i * 30 + 15 - q[0] * 11, 145 + q[1] * 14, base));
              return (
                <g key={i}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--line)" />
                  {CON[i][1].map((e, j) => <line key={j} x1={pts[e[0]][0]} y1={pts[e[0]][1]} x2={pts[e[1]][0]} y2={pts[e[1]][1]} stroke="#8FA3D9" strokeWidth="0.8" opacity="0.7" />)}
                  {pts.map((q, j) => <circle key={j} cx={q[0]} cy={q[1]} r="1.7" fill="#fff" />)}
                  <text x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} fill={i * 30 === base ? 'var(--gold)' : 'var(--bone)'} fontSize="11.5" textAnchor="middle" dominantBaseline="middle">{SIGN_GLYPH[i]} {name}</text>
                </g>
              );
            })}
            {aspects.map((a, i) => {
              if (a.kind.angle === 0) return null;
              const p = at[a.a], q = a.bNatal ? (a.b === 'asc' ? null : atN[a.b]) : at[a.b as Body];
              if (!p || !q) return null;
              return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={`var(--${tone(a)})`} strokeWidth="2" opacity={0.25 + 0.75 * a.strength} />;
            })}
            {natal.map((n) => (
              <g key={n.id} className="tap" onClick={() => setSel({ id: n.id, natal: true })}>
                <circle cx={n.x} cy={n.y} r="16" fill="transparent" />
                <circle cx={n.x} cy={n.y} r="7.5" className={`pl-${n.id}`} opacity="0.65" />
                <text x={n.x} y={n.y + 0.5} fill="#070D22" fontSize="10" textAnchor="middle" dominantBaseline="middle">{GLYPH[n.id]}</text>
              </g>
            ))}
            {now.map((n) => (
              <g key={n.id} className="tap" onClick={() => setSel({ id: n.id, natal: false })}>
                <circle cx={n.x} cy={n.y} r="18" fill="transparent" />
                {n.id === 'saturn' && <ellipse cx={n.x} cy={n.y} rx="17" ry="4.5" fill="none" stroke="#F2E2B0" strokeWidth="1.5" />}
                <circle cx={n.x} cy={n.y} r="11" className={`pl-${n.id}`} />
                <text x={n.x} y={n.y + 0.5} fill="#070D22" fontSize="14" fontWeight="700" textAnchor="middle" dominantBaseline="middle">{GLYPH[n.id]}</text>
              </g>
            ))}
            {selDot && <circle cx={selDot.x} cy={selDot.y} r={sel!.natal ? 11 : 15} fill="none" stroke="var(--bone)" strokeWidth="1.5" />}
          </svg>
        </div>
        {sel && selDot && (
          <div className="selbox" aria-live="polite">
            <Orb p={sel.id} size={36} />
            <span className="col">
              <strong>{NAME[sel.id]} {sel.natal ? 'bij je geboorte' : 'nu'}</strong>
              <span className="mute">{fmtLon(selDot.lon)}{!sel.natal && sel.id !== 'sun' && sel.id !== 'moon' && speed(sel.id, date) < 0 ? ' · loopt terug' : ''}</span>
              {houseOf(chart, selDot.lon) && <span className="mute">{houseOf(chart, selDot.lon)}e plaats: {PLACES[houseOf(chart, selDot.lon)! - 1].topic}</span>}
            </span>
            <button className="link" onClick={() => setSel(null)}>Sluit</button>
          </div>
        )}
        <label htmlFor="dag" className="mute small">Schuif door de dagen: 30 terug tot 30 vooruit</label>
        <input id="dag" type="range" min={-30} max={30} step={0.25} value={d} onChange={(e) => setD(parseFloat(e.target.value))} />
        <div className="btnrow"><button className="btn" onClick={toggle}>{playing ? 'Pauzeer' : 'Laat bewegen'}</button><button className="btn" onClick={reset}>Naar vandaag</button></div>
      </Card>

      <Legenda />

      <section className="stack">
        <h2>Wie kijkt naar wie</h2>
        <div className="seg" role="group" aria-label="Welke aspecten">
          <button className={mode === 'natal' ? 'on' : ''} aria-pressed={mode === 'natal'} onClick={() => setMode('natal')}>Op mijn geboortestanden</button>
          <button className={mode === 'mutual' ? 'on' : ''} aria-pressed={mode === 'mutual'} onClick={() => setMode('mutual')}>Planeten onderling</button>
        </div>
        <p className="mute">Goud is steun, rood is spanning. Een stand is het sterkst als hij exact is en zwakt af naarmate de planeten uit elkaar lopen.</p>
        <Card>
          {aspects.length === 0 && <p className="mute">Op dit moment is er geen nauw aspect.</p>}
          {aspects.slice(0, 12).map((a, i) => (
            <div className="asp" key={i}>
              <div className="between"><strong>{NAME[a.a]} {a.kind.verb} {a.bNatal ? (a.b === 'asc' ? 'je ascendant' : `je geboorte-${NAME[a.b]}`) : NAME[a.b]}</strong><span className={`${tone(a)} small nowrap`}>{a.kind.name}</span></div>
              <Bar value={a.strength} tone={tone(a)} />
              <span className="small">{timingLine({ strength: a.strength, applying: a.applying, exactAt: a.exactAt, endsAt: timed ? a.endsAt : undefined }, date) || ' '}</span>
            </div>
          ))}
        </Card>
      </section>

      <section className="stack">
        <h2>Standen</h2>
        <p className="mute">Het wiel is een tekening; dezelfde standen staan hier als lijst. Tik op een regel om de planeet in het wiel aan te wijzen.</p>
        <Card>
          <div className="eyebrow gold">Nu</div>
          {now.map(({ id }) => (
            <button className="stand" key={id} aria-pressed={sel?.id === id && !sel.natal} onClick={() => setSel({ id, natal: false })}><Orb p={id} size={26} /><strong>{NAME[id]}</strong><span className="mute num">{fmtLon(lon(id, date), false)}{id !== 'sun' && id !== 'moon' && speed(id, date) < 0 ? ' · loopt terug' : ''}</span></button>
          ))}
          <div className="eyebrow gold standhead">Bij je geboorte</div>
          {natal.map(({ id, lon: l }) => (
            <button className="stand" key={id} aria-pressed={sel?.id === id && sel.natal} onClick={() => setSel({ id, natal: true })}><Orb p={id} size={26} /><strong>{NAME[id]}</strong><span className="mute num">{fmtLon(l, false)}</span></button>
          ))}
        </Card>
      </section>
      <Fold title="Wat zie ik in het wiel?" hint="Uitleg">
        <p className="mute">De buitenrand is de dierenriem met de sterrenbeelden als versiering; de tekens zijn gelijke stukken van 30 graden en vallen niet precies samen met de echte sterrenbeelden. De lijnen in het wiel verbinden planeten die een aspect maken en vervagen naarmate het aspect zwakker wordt.</p>
      </Fold>
    </>
  );
}
