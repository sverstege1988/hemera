import { useMemo, type ReactNode } from 'react';
import type { Chart } from '../core/chart';
import { houseOf } from '../core/chart';
import { PLANETS, lon, speed, type Body } from '../core/astro';
import { findAspects } from '../core/aspects';
import { natalTargets, transitMeaning } from '../core/day';
import { profection } from '../core/timelords';
import { BODIES, modernChart, modernHits, natalLon } from '../core/modern';
import { fmtLon } from '../core/zodiac';
import { NAME, THE_CAP, PLACES, placeFull } from '../texts/nl';
import { NAME_M, ON_M, PSY, TRANSIT, HOUSE_M } from '../texts/modern';
import { timingLine, fmtShort } from '../report';
import { parts } from '../core/tz';
import { Card, Eyebrow, Bar, Src } from './common';

type Signal = { title: string; text: string; tone: 'gold' | 'warn' | 'mute'; strength: number; timing: string; why: string };
const num = (x: number) => x.toFixed(1).replace('.', ',');

/** Per planeet: waar zij nu staat, waar zij bij je geboorte stond, en welke signalen daaruit volgen. */
export function Standen({ chart, now, modern, isToday, nav, tz }: { chart: Chart; now: Date; modern: boolean; isToday: boolean; nav: ReactNode; tz: string }) {
  const stamp = Math.floor(now.getTime() / 300000);
  const rows = useMemo(() => {
    const bodies: readonly Body[] = modern ? BODIES : PLANETS;
    const m = modern ? modernChart(chart) : null, yl = profection(chart, now).yearLord;
    const hits = m ? modernHits(chart, m, now, true) : null;
    const asp = m ? null : findAspects(PLANETS, now, natalTargets(chart), true);
    return bodies.map((body) => {
      const l = lon(body, now), nl = natalLon(chart, body);
      const h = m ? m.house(l) : houseOf(chart, l), nh = m ? m.house(nl) : houseOf(chart, nl);
      const retro = body !== 'sun' && body !== 'moon' && speed(body, now) < 0;
      const signals: Signal[] = [];
      if (hits) for (const x of hits.filter((x) => x.mover === body)) signals.push({
        title: x.mover === x.target && x.kind.angle === 0 ? 'terug op de eigen geboortestand' : `${x.kind.name} ${ON_M(x.target)}`,
        text: `${TRANSIT[x.mover][x.valence] || TRANSIT[x.mover].flow} Dit raakt ${PSY[x.target]}.`,
        tone: x.valence === 'flow' ? 'gold' : x.valence === 'friction' ? 'warn' : 'mute', strength: x.strength,
        timing: timingLine(isToday ? { strength: x.strength, applying: x.applying, exactAt: x.exactAt, endsAt: x.endsAt } : { strength: x.strength, applying: x.applying }, now),
        why: `Waarom: op ${num(x.orb)}° van exact, binnen een marge van ${num(x.limit)}°. Hoe dichter bij exact, hoe sterker.`,
      });
      // Klassiek tellen alleen de doorgangen die de leer ook weegt; de lopende Maan lees je op het scherm Dag.
      if (asp && body !== 'moon') for (const a of asp.filter((a) => a.a === body)) {
        const target = a.b as (typeof PLANETS)[number] | 'asc', mean = transitMeaning(chart, body as (typeof PLANETS)[number], target, a.kind, yl);
        if (!mean) continue;
        const tName = target === 'asc' ? 'je ascendant' : `je geboorte-${NAME[target]}`;
        signals.push({
          title: `${a.kind.name} ${tName}`,
          text: isToday ? mean.plain : mean.plain.replace(/\bnu\b/g, 'dan').replace(/\bvandaag\b/g, 'die dag'),
          tone: mean.quality === 'good' ? 'gold' : mean.quality === 'bad' ? 'warn' : 'mute', strength: a.strength,
          timing: timingLine(isToday ? { strength: a.strength, applying: a.applying, exactAt: a.exactAt, endsAt: a.endsAt } : { strength: a.strength, applying: a.applying }, now),
          why: `Waarom: op ${num(a.orb)}° van exact, binnen een marge van ${num(a.limit)}°.${target === yl || body === yl ? ` ${THE_CAP(yl)} is de planeet van je jaar, dus dit telt extra.` : ''}`,
        });
      }
      signals.sort((a, b) => b.strength - a.strength);
      return { body, l, nl, h, nh, retro, signals };
    });
  }, [chart, modern, stamp, isToday]);
  const all = rows.flatMap((r) => r.signals.map((s) => ({ ...s, body: r.body }))).sort((a, b) => b.strength - a.strength);
  const name = (b: Body) => (modern ? NAME_M[b] : NAME[b as never] ?? NAME_M[b]);
  const the = (b: Body) => (b === 'sun' ? 'De Zon' : b === 'moon' ? 'De Maan' : name(b));
  const area = (h: number | null) => (h ? (modern ? `${h}e huis: ${HOUSE_M[h - 1]}` : `${h}e plaats: ${placeFull(h)}`) : '');

  return (
    <>
      <header className="head">
        <Eyebrow tone={modern ? 'mod' : undefined}>Standen · {isToday ? 'nu' : `${fmtShort(now, tz)} ${parts(now, tz).y}, 12:00`} tegenover je geboorte · {modern ? 'modern' : 'klassiek'}</Eyebrow>
        <h1>{all.length === 0 ? `Geen planeet raakt ${isToday ? 'nu' : 'op dit moment'} je geboortehoroscoop` : `${all.length === 1 ? 'Eén signaal' : `${all.length} signalen`}, het sterkste van ${name(all[0].body)}`}</h1>
        <p className="mute">Per planeet: waar zij {isToday ? 'nu' : 'die dag'} aan de hemel staat, waar zij stond toen je werd geboren, en wat de hoek daartussen betekent. Met de sterkte, het waarom, en of het toeneemt of afneemt.</p>
        {nav}
      </header>

      <Card tone={modern ? 'mod' : 'gold'}>
        <Eyebrow tone={modern ? 'mod' : undefined}>Hoe je dit leest</Eyebrow>
        <p>{modern
          ? 'Modern: tien planeten, huizen volgens Placidus. Een signaal ontstaat als een planeet tot op enkele graden een aspect maakt met een punt uit je geboortehoroscoop. Het beschrijft wat er in jou gebeurt.'
          : 'Klassiek: de zeven zichtbare planeten, hele tekens als plaatsen. Een signaal ontstaat als een planeet binnen drie graden een aspect maakt met een geboortestand (de Maan binnen dertien). Het beschrijft wat je overkomt.'}</p>
        <p className="mute small">De balk is de sterkte: vol bij een exact aspect, leeg aan de rand van de marge. "Wordt sterker" betekent dat de planeet nog naar het exacte punt toe loopt, "neemt af" dat zij er al voorbij is.</p>
      </Card>

      <section className="stack">
        {rows.map((r) => (
          <Card key={r.body}>
            <div className="between"><strong>{name(r.body)}</strong><span className="mute small nowrap">{r.signals.length ? `${r.signals.length} ${r.signals.length === 1 ? 'signaal' : 'signalen'}` : 'stil'}</span></div>
            <p className="small"><strong>{isToday ? 'Nu' : 'Die dag'}:</strong> {fmtLon(r.l, false)}{r.retro ? ', loopt terug' : ''}{r.h ? ` · ${area(r.h)}` : ''}</p>
            <p className="small mute"><strong>Bij je geboorte:</strong> {r.body === 'moon' && !chart.timeKnown ? 'onzeker zonder geboortetijd' : `${fmtLon(r.nl, false)}${r.nh ? ` · ${r.nh}e ${modern ? 'huis' : 'plaats'}` : ''}`}</p>
            {r.signals.length === 0 && <p className="mute">{!modern && r.body === 'moon' ? `De Maan loopt in een dag langs veel standen; wat zij ${isToday ? 'vandaag' : 'die dag'} doet, lees je in de lezing van de dag.` : `${the(r.body)} maakt ${isToday ? 'nu' : 'dan'} geen aspect met je geboortehoroscoop dat ${modern ? 'binnen de marge valt' : 'in de klassieke leer meetelt'}${r.h ? `. Wel kleurt de planeet het gebied waar ze doorheen loopt: ${modern ? HOUSE_M[r.h - 1] : PLACES[r.h - 1].topic}` : ''}.`}</p>}
            {r.signals.map((s, i) => (
              <div className="asp" key={i}>
                <strong><span className={`dot ${s.tone}`} aria-hidden="true" />{name(r.body)} {s.title}</strong>
                <span>{s.text}</span>
                <Bar value={s.strength} tone={s.tone} />
                <span className="small">{s.timing}</span>
                <span className="mute small">{s.why}</span>
              </div>
            ))}
          </Card>
        ))}
      </section>
      <p className="mute small">Dit is een duiding uit overlevering, geen bewezen voorspelling. Drukt iets zwaar op je dagen? Praat erover met iemand die je vertrouwt of met je huisarts.</p>
      <Src>{modern ? 'Doorgangen op de graad over de geboortehoroscoop; moderne (psychologische) astrologie.' : 'Doorgangen over de geboortestanden; Dorotheus, Carmen IV; Valens, Anthologieën.'}</Src>
    </>
  );
}
