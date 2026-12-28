import { useMemo } from 'react';
import type { Chart } from '../core/chart';
import { houseOf } from '../core/chart';
import { lunation, type MoonPoint } from '../core/moon';
import { lon } from '../core/astro';
import { SIGNS, SIGN_GLYPH, fmtLon } from '../core/zodiac';
import { placeFull, MOON_PHASE, MOON_HIDDEN, PHASE_CLASSIC, PHASE_MODERN, WEEKDAYS } from '../texts/nl';
import { fmtShort, span } from '../report';
import { clock, parts } from '../core/tz';
import { Card, Eyebrow, Row, Src } from './common';
import { MOON_DAY, NEW_MOON, FULL_MOON, HOUSE_M } from '../texts/modern';
import { modernChart } from '../core/modern';

/** De maanschijf zoals zij er op het noordelijk halfrond uitziet: wassend is de rechterkant verlicht. */
function Disc({ angle, size = 120 }: { angle: number; size?: number }) {
  const r = size / 2 - 2, c = size / 2, a = ((angle % 360) + 360) % 360, waxing = a < 180;
  const k = Math.cos((a * Math.PI) / 180); // 1 = nieuw, -1 = vol
  const rx = Math.abs(k) * r;
  // Buitenboog over de verlichte kant, terug langs de schaduwgrens (een halve ellips).
  const outer = `M ${c} ${c - r} A ${r} ${r} 0 0 ${waxing ? 1 : 0} ${c} ${c + r}`;
  const inner = `A ${rx} ${r} 0 0 ${(k > 0) === waxing ? 0 : 1} ${c} ${c - r}`;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="moondisc">
      <circle cx={c} cy={c} r={r} fill="#1B2A5C" stroke="var(--line)" />
      <path d={`${outer} ${inner} Z`} fill="#F2ECDD" />
    </svg>
  );
}

export function Maan({ chart, now, tz, modern }: { chart: Chart; now: Date; tz: string; modern: boolean }) {
  // Herbereken elke tien minuten, en direct zodra de volgende Nieuwe Maan voorbij is.
  const memo = useMemo(() => lunation(now), [Math.floor(now.getTime() / 600000)]);
  const L = now.getTime() >= memo.nextNew.at.getTime() ? lunation(now) : memo;
  const phaseName = MOON_PHASE(L.angle), Phase = phaseName.charAt(0).toUpperCase() + phaseName.slice(1);
  // Modern rekent met Placidus-huizen en moderne huisbetekenissen, klassiek met hele tekens als plaatsen; zo noemt dit scherm hetzelfde huis als de dag.
  const mh = useMemo(() => (modern ? modernChart(chart).house : null), [chart, modern]);
  const hOf = (l: number) => (mh ? mh(l) : houseOf(chart, l));
  const topic = (l: number) => { const h = hOf(l); return h ? (mh ? HOUSE_M[h - 1] : placeFull(h)) : null; };
  const house = (l: number) => { const h = hOf(l); return h ? `, je ${h}e ${mh ? 'huis' : 'plaats'}` : ''; };
  const dateOf = (d: Date) => `${WEEKDAYS[parts(d, tz).weekday].toLowerCase()} ${fmtShort(d, tz)}, ${clock(d, tz)}`;
  const moments: [string, MoonPoint][] = [['Nieuwe Maan', L.newMoon], ['Eerste kwartier', L.firstQuarter], ['Volle Maan', L.fullMoon], ['Laatste kwartier', L.lastQuarter], ['Volgende Nieuwe Maan', L.nextNew]];
  const next = moments.find(([, m]) => m.at.getTime() > now.getTime()) ?? moments[moments.length - 1];
  const cur = L.signs[0], leaves = L.signs[1]?.from;
  const total = L.nextNew.at.getTime() - L.newMoon.at.getTime(), frac = (now.getTime() - L.newMoon.at.getTime()) / total;
  const newTopic = topic(L.newMoon.lon), fullTopic = topic(L.fullMoon.lon);
  const moonLon = lon('moon', now);

  return (
    <>
      <header className="head">
        <Eyebrow>Maancyclus · dag {L.day} sinds Nieuwe Maan</Eyebrow>
        <h1>{Phase} in {SIGNS[cur.sign]}</h1>
        <p className="mute">Van Nieuwe Maan tot Nieuwe Maan duurt gemiddeld 29,5 dag. De Babyloniërs begonnen hun maand op de avond waarop de eerste sikkel weer te zien was, een dag of twee na de Nieuwe Maan.</p>
      </header>

      <Card tone="gold">
        <div className="moonrow">
          <Disc angle={L.angle} />
          <div className="col moonfacts">
            <Row label="Verlicht" value={`${Math.round(L.lit * 100)}%`} />
            <Row label="Licht" value={L.waxing ? 'neemt toe' : 'neemt af'} tone={L.waxing ? 'gold' : undefined} />
            <Row label="Teken" value={`${SIGN_GLYPH[cur.sign]} ${SIGNS[cur.sign]}`} />
            {leaves && <Row label="In dit teken tot" value={dateOf(leaves)} />}
            <Row label={next[0]} value={`over ${span(now, next[1].at)}`} />
          </div>
        </div>
        <div className="cyclebar" role="img" aria-label={`Dag ${L.day} van de cyclus, ${phaseName}`}>
          <div className="cyclefill" style={{ width: `${Math.round(frac * 100)}%` }} />
          {[0.25, 0.5, 0.75].map((x) => <span key={x} className="cycletick" style={{ left: `${x * 100}%` }} />)}
        </div>
        <div className="cyclelabels"><span>nieuw</span><span>eerste kwartier</span><span>vol</span><span>laatste kwartier</span><span>nieuw</span></div>
        {topic(moonLon) && <p>De Maan loopt nu door je {hOf(moonLon)}e {mh ? 'huis' : 'plaats'}: {topic(moonLon)}.</p>}
      </Card>

      <section className="stack">
        <h2>Wat de fase betekent</h2>
        <Card>
          <Eyebrow>Klassiek</Eyebrow>
          <p>{PHASE_CLASSIC[L.phase]}</p>
          {L.underBeams && <p>{MOON_HIDDEN}</p>}
          <Src>Toenemend en afnemend licht en de Maan onder de stralen · Dorotheus, Carmen V. De oude bronnen kennen geen acht fasen; die indeling is modern.</Src>
        </Card>
        <Card tone="mod">
          <Eyebrow tone="mod">Moderne maanpraktijk (moonology) · staat los van het oordeel van de dag</Eyebrow>
          <p className="lead">{PHASE_MODERN[L.phase]}</p>
          <p>{MOON_DAY[cur.sign]}</p>
          <div className="rule" />
          <p><strong>De Nieuwe Maan van deze cyclus viel in {SIGNS[L.newMoon.sign]}.</strong> Het thema voor je intenties: {NEW_MOON[L.newMoon.sign]}.{newTopic ? ` Bij jou viel zij in ${house(L.newMoon.lon).replace(', ', '')}: je intenties van deze maand raken ook aan ${newTopic}.` : ''}</p>
          <p><strong>De Volle Maan {L.fullMoon.at.getTime() < now.getTime() ? 'viel' : 'valt'} in {SIGNS[L.fullMoon.sign]}.</strong> Wat je dan mag loslaten: {FULL_MOON[L.fullMoon.sign]}.{fullTopic ? ` Bij jou in ${house(L.fullMoon.lon).replace(', ', '')}: het loslaten raakt aan ${fullTopic}.` : ''}</p>
          <p><strong>De volgende Nieuwe Maan valt in {SIGNS[L.nextNew.sign]}</strong>, op {dateOf(L.nextNew.at)}. Dan gaat het om {NEW_MOON[L.nextNew.sign]}.</p>
          {!modern && <p className="small mute">Je leest nu klassiek. Schakel bovenaan naar Modern om de Maan van elke dag ook in je dagrapport te zien.</p>}
          <Src>Intenties bij Nieuwe Maan en loslaten bij Volle Maan zijn een moderne praktijk, bekend geworden door onder meer het boek Moonology van Yasmin Boland (2016). De teksten hier zijn een eigen samenvatting.</Src>
        </Card>
      </section>

      <section className="stack">
        <h2>De momenten van deze cyclus</h2>
        <Card>
          {moments.map(([name, m], i) => (
            <div className={`mrow ${m === next[1] ? 'on' : ''}`} key={i}>
              <span className="mute small num">{dateOf(m.at)}</span>
              <span className="col"><strong>{name}{m === next[1] ? ' · eerstvolgende' : m.at.getTime() < now.getTime() ? ' · geweest' : ''}</strong><span className="mute small">{fmtLon(m.lon, false)}{house(m.lon)}{topic(m.lon) ? `: ${topic(m.lon)}` : ''}</span></span>
            </div>
          ))}
        </Card>
      </section>

      <section className="stack">
        <h2>De Maan door de tekens</h2>
        <p className="mute">De Maan wisselt ongeveer elke tweeënhalve dag van teken{chart.ascSign !== null ? ' en dus van plaats in je radix' : ''}. Tot de volgende Nieuwe Maan:</p>
        <Card>
          {L.signs.map((s, i) => (
            <div className={`mrow ${i === 0 ? 'on' : ''}`} key={i}>
              <span className="mute small num">{i === 0 ? 'nu' : dateOf(s.from)}</span>
              <span className="col"><strong>{SIGN_GLYPH[s.sign]} {SIGNS[s.sign]}</strong>{!mh && topic(s.sign * 30 + 1) && <span className="mute small">{houseOf(chart, s.sign * 30 + 1)}e plaats: {topic(s.sign * 30 + 1)}</span>}</span>
            </div>
          ))}
        </Card>
      </section>
      <p className="mute small">Dit is overlevering en moderne praktijk: geen bewezen voorspelling en geen medisch, financieel of juridisch advies.</p>
    </>
  );
}
