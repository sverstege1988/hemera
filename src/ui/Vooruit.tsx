import { useMemo } from 'react';
import type { Chart } from '../core/chart';
import { houseOf } from '../core/chart';
import { monthAhead, yearAhead, type LongEvent, type MonthView } from '../core/longterm';
import { profection, releasing } from '../core/timelords';
import type { FactOptions } from '../core/day';
import { SIGNS, RULER, signOf } from '../core/zodiac';
import { NAME, THE, THE_CAP, PLACES, placeFull, NATURE, WEEKDAYS, MEANS, SOURCES } from '../texts/nl';
import { fmtShort, span } from '../report';
import { parts } from '../core/tz';
import { Card, Eyebrow, Fold, Row, Src, Bar } from './common';
import { rateLord, sayReasons } from '../core/years';

const DIGN_NL: Record<string, string> = { domicilie: 'eigen huis', verhoging: 'verhoging', tripliciteit: 'tripliciteit', termen: 'eigen termen', decaan: 'eigen decaan', ballingschap: 'ballingschap', val: 'in val' };
export const topic = (h: number | null, sign: number) => (h ? PLACES[h - 1].topic : NATURE[RULER[sign]]);
const tone = (q: LongEvent['quality']) => (q === 'good' ? 'gold' : q === 'bad' ? 'warn' : 'mute');
export const fmtY = (d: Date, tz: string) => `${fmtShort(d, tz)} ${parts(d, tz).y}`;

/** Waar een klassieke doorgang nu staat: nog niet begonnen, toenemend naar exact, afnemend, of voorbij. */
function phase(e: LongEvent, now: Date): string {
  const t = now.getTime();
  if (e.start && e.start.getTime() > t) return `Nog niet begonnen: begint over ${span(now, e.start)}.`;
  if (e.end && e.end.getTime() <= t) return 'Voorbij.';
  // De richting komt uit de stand zelf: wordt de afstand tot exact morgen kleiner of groter?
  const closing = e.dist ? e.dist(t + 86400000) < e.dist(t) : e.date.getTime() > t;
  if (closing) return e.date.getTime() > t ? `Neemt toe: exact over ${span(now, e.date)}.` : 'Komt weer dichterbij.';
  if (e.date.getTime() > t) return `Neemt nu af, maar komt terug: exact over ${span(now, e.date)}.`;
  return e.end ? `Neemt af: voorbij over ${span(now, e.end)}.` : 'Neemt af, maar blijft nog binnen de marge.';
}

export function EventList({ events, now, tz, withYear }: { events: LongEvent[]; now: Date; tz: string; withYear?: boolean }) {
  if (events.length === 0) return <p className="mute">Geen bijzondere momenten in deze periode.</p>;
  return (
    <>
      {events.map((e, i) => {
        const f = withYear ? fmtY : fmtShort;
        const when = e.kind === 'transit'
          ? `${e.start ? `van ${f(e.start, tz)}` : 'al bezig'} · exact ${f(e.date, tz)} · ${e.end ? `tot ${f(e.end, tz)}` : 'loopt door na deze periode'}`
          : `${f(e.date, tz)}${e.date.getTime() > now.getTime() ? ` · over ${span(now, e.date)}` : ''}`;
        return (
          <Fold key={i} title={<span className="col"><span className="small mute num">{f(e.date, tz)}{e.extra ? ' · telt extra' : ''}</span><span><span className={`dot ${tone(e.quality)}`} aria-hidden="true" />{e.title}</span><span className="mute small">{e.plain}</span></span>}>
          {e.kind === 'transit' && <><Bar value={Math.min(1, e.weight)} tone={tone(e.quality)} /><p className="small"><strong>{phase(e, now)}</strong></p></>}
          <p className="small">{when}</p>
          <p className="mute">{e.why}</p>
          <Src>{e.source}</Src>
        </Fold>
        );
      })}
    </>
  );
}

/** Hoe sterk de planeet van het jaar of de maand er in de radix voor staat, in één zin. */
export function lordLine(c: Chart, p: keyof Chart['lons']): string {
  const d = c.dign[p].map((x) => DIGN_NL[x]);
  const h = houseOf(c, c.lons[p]);
  const strength = c.score[p] >= 4 ? 'staat in je radix sterk' : c.score[p] <= -4 ? 'staat in je radix zwak' : 'staat in je radix gemiddeld';
  const sect = c.timeKnown ? (p === c.sectBenefic ? ' en is je grootste weldoener' : p === c.contraryMalefic ? ' en is voor jou de lastigste planeet' : p === c.sectMalefic ? ' en werkt bij jou milder dan gewoonlijk' : '') : '';
  return `${THE_CAP(p)} (${MEANS[p]}) ${strength}${d.length ? ` (${d.join(', ')})` : ''}${sect}${h ? `, in je ${h}e plaats: ${placeFull(h)}` : ''}.`;
}

export function Maand({ chart, loc, now, days, onPick }: { chart: Chart; loc: FactOptions; now: Date; days: MonthView['days']; onPick: (offset: number) => void }) {
  const tz = loc.tz;
  const events = useMemo(() => monthAhead(chart, now, loc, 30, false).events, [chart, parts(now, tz).d, loc.lat, loc.lng, tz]);
  const m = { days, events };
  const prof = profection(chart, now);
  const maxAbs = Math.max(0.8, ...m.days.map((d) => Math.abs(d.score)));
  const ranked = [...m.days].sort((a, b) => b.score - a.score);
  const best = ranked.filter((d) => d.verdict === 'gunstig').slice(0, 3), worst = ranked.filter((d) => d.verdict === 'lastig').slice(-3).reverse();
  const lead = (parts(m.days[0].date, tz).weekday + 6) % 7;
  const dayName = (d: Date) => `${WEEKDAYS[parts(d, tz).weekday].toLowerCase()} ${fmtShort(d, tz)}`;
  const leftDays = Math.max(0, Math.round((prof.monthEnd.getTime() - now.getTime()) / 86400000));
  const nextSign = (prof.monthSign + 1) % 12, nextHouse = prof.monthHouse ? (prof.monthHouse % 12) + 1 : null;

  return (
    <>
      <header className="head">
        <Eyebrow>De komende 30 dagen</Eyebrow>
        <h1>Deze maand draait om {topic(prof.monthHouse, prof.monthSign)}</h1>
        <p className="mute">Binnen het jaar krijgt elke maand een eigen onderwerp en een eigen planeet.</p>
      </header>

      <Card tone="gold">
        <Eyebrow>Maand van {fmtShort(prof.monthStart, tz)} tot {fmtShort(prof.monthEnd, tz)}</Eyebrow>
        <p>{lordLine(chart, prof.monthLord)}</p>
        <p className="mute">Over {leftDays} {leftDays === 1 ? 'dag' : 'dagen'} verschuift de nadruk naar {topic(nextHouse, nextSign)}, met {THE(RULER[nextSign])} als planeet van de maand.</p>
        <Src>{SOURCES.profection}</Src>
      </Card>

      <Card>
        <Eyebrow>Het verhaal van deze maand</Eyebrow>
        {(() => {
          const r = rateLord(chart, prof.monthLord), g = m.days.filter((d) => d.verdict === 'gunstig').length, l = m.days.filter((d) => d.verdict === 'lastig').length;
          const heavy = [...m.events].filter((e) => e.quality === 'good' || e.quality === 'bad').sort((a, b) => b.weight - a.weight).slice(0, 3).sort((a, b) => a.date.getTime() - b.date.getTime());
          const moons = m.events.filter((e) => e.kind === 'lunation' || e.kind === 'eclipse').slice(0, 2);
          return (<>
            <p>Tot {fmtShort(prof.monthEnd, tz)} ligt de nadruk op {topic(prof.monthHouse, prof.monthSign)}. {THE_CAP(prof.monthLord)} voert de maand.{r.reasons.length ? ` ${THE_CAP(prof.monthLord)} ${sayReasons(r.reasons)}.` : ''} {r.rating === 'gunstig' ? 'Dat is een planeet die het bij jou goed doet: dit onderwerp loopt deze weken makkelijker dan anders.' : r.rating === 'zwaar' ? 'Dat is een planeet die het bij jou zwaar heeft: dit onderwerp vraagt deze weken geduld en inzet.' : 'Dat is een planeet die bij jou geeft en neemt: reken op vooruitgang met haken en ogen.'}</p>
            <p>Van de komende dertig dagen komen er {g} gunstig uit en {l} lastig; de rest is rustig of gemengd. {best.length ? `De sterkste dag is ${dayName(best[0].date)}${best[0].topic ? `, voor ${best[0].topic}` : ''}.` : 'Geen dag steekt er duidelijk bovenuit.'} {worst.length ? `De lastigste is ${dayName(worst[0].date)}${worst[0].topic ? `, rond ${worst[0].topic}` : ''}.` : ''}</p>
            {heavy.length > 0 && <p>De momenten die het zwaarst wegen: {heavy.map((e) => `${fmtShort(e.date, tz)}, ${e.title}`).join('; ')}. De uitleg per moment staat hieronder.</p>}
            {moons.length > 0 && <p>{moons.map((e) => `${e.title} op ${fmtShort(e.date, tz)}: ${e.plain.charAt(0).toLowerCase() + e.plain.slice(1)}`).join(' ')}</p>}
          </>);
        })()}
      </Card>

      <section className="stack">
        <h2>Dag voor dag</h2>
        <Card>
          <div className="cal" role="group" aria-label="Dertig dagen vooruit">
            {['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d) => <span key={d} className="calhead" aria-hidden="true">{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
            {m.days.map((d, i) => {
              const t = d.verdict === 'rustig' || d.verdict === 'gemengd' ? 'mute' : d.score >= 0 ? 'gold' : 'warn';
              const op = d.verdict === 'rustig' ? 0.12 : d.verdict === 'gemengd' ? 0.4 : 0.35 + 0.65 * Math.min(1, Math.abs(d.score) / maxAbs);
              return (
                <button key={i} className="calday" onClick={() => onPick(i)} aria-label={`${dayName(d.date)}: ${d.verdict}`}>
                  <span className={`calfill ${t}`} style={{ opacity: op }} aria-hidden="true" />
                  <span className="calnum">{parts(d.date, tz).d}</span>
                </button>
              );
            })}
          </div>
          <p className="mute small">Goud is gunstig, rood is lastig, grijs is gemengd; rustige dagen blijven donker. Tik op een dag voor het volledige rapport.</p>
        </Card>
        <Card>
          <div className="kort first"><span className="gold">Beste dagen</span><span>{best.length ? best.map((d) => `${dayName(d.date)}${d.topic ? ` (${d.topic})` : ''}`).join('; ') + '.' : 'Geen uitgesproken sterke dagen.'}</span></div>
          <div className="kort"><span className="warn">Lastigste</span><span>{worst.length ? worst.map((d) => `${dayName(d.date)}${d.topic ? ` (${d.topic})` : ''}`).join('; ') + '.' : 'Geen uitgesproken lastige dagen.'}</span></div>
        </Card>
      </section>

      <section className="stack">
        <h2>Wat er deze maand speelt</h2>
        <p className="mute">Doorgangen over je geboortestanden, omkeerpunten en maanfasen, op volgorde. Tik voor de periode en de bron.</p>
        <EventList events={m.events} now={now} tz={tz} />
      </section>
    </>
  );
}

export function Jaar({ chart, now }: { chart: Chart; now: Date }) {
  const tz = chart.profile.tz;
  const y = useMemo(() => yearAhead(chart, now), [chart, parts(now, tz).d]);
  const prof = profection(chart, now);
  const zr = chart.spirit === null ? null : releasing(chart.spirit, chart.utc, now, chart.fortune);
  const yearTopic = topic(prof.yearHouse, prof.yearSign);
  const ylSign = signOf(chart.lons[prof.yearLord]);

  return (
    <>
      <header className="head">
        <Eyebrow>Je {prof.age + 1}e levensjaar · {fmtY(prof.yearStart, tz)} – {fmtY(prof.yearEnd, tz)}</Eyebrow>
        <h1>Dit jaar draait om {yearTopic}</h1>
        <p className="mute">Elk levensjaar schuift één teken op vanaf je rijzende teken. De planeet die dat teken bestuurt, voert het jaar.</p>
      </header>

      <Card tone="gold">
        <Eyebrow>Planeet van je jaar: {NAME[prof.yearLord]}</Eyebrow>
        <p>{lordLine(chart, prof.yearLord)}</p>
        <p className="mute">Het jaar valt op {SIGNS[prof.yearSign]}{prof.yearHouse ? `, je ${prof.yearHouse}e plaats` : ''}. Alles wat {THE(prof.yearLord)} dit jaar aan de hemel meemaakt, en alles wat die plek in je radix ({SIGNS[ylSign]}) raakt, weegt zwaarder dan anders.</p>
        <Row label="Volgend jaar, vanaf" value={fmtY(y.next.start, tz)} />
        <Row label="draait om" value={topic(y.next.house, y.next.sign)} />
        <Row label="met als planeet van het jaar" value={NAME[y.next.lord]} tone="gold" />
        <Src>{SOURCES.profection}</Src>
      </Card>

      <Card>
        <Eyebrow>Het verhaal van dit jaar</Eyebrow>
        {(() => {
          const r = rateLord(chart, prof.yearLord), rn = rateLord(chart, y.next.lord);
          const heavy = [...y.events].filter((e) => e.quality === 'good' || e.quality === 'bad').sort((a, b) => b.weight - a.weight).slice(0, 3).sort((a, b) => a.date.getTime() - b.date.getTime());
          const cur = y.months.find((mo) => mo.current), idx = cur ? y.months.indexOf(cur) : 0, nextMo = y.months[idx + 1];
          return (<>
            <p>{r.rating === 'gunstig' ? 'Dit is een jaar met de wind mee.' : r.rating === 'zwaar' ? 'Dit is een jaar dat inzet vraagt.' : 'Dit is een jaar met twee kanten.'} Het gaat over {yearTopic}, en {THE(prof.yearLord)} voert het.{r.reasons.length ? ` ${THE_CAP(prof.yearLord)} ${sayReasons(r.reasons)}.` : ''} Wat je dit jaar rond dit onderwerp begint of afsluit, heeft meer gewicht dan in andere jaren.</p>
            <p>{y.slow.map((sl) => `${NAME[sl.planet]} loopt${sl.until ? ` tot ${fmtY(sl.until, tz)}` : ''} door ${SIGNS[sl.sign]}${sl.house ? `, je ${sl.house}e plaats` : ''}: ${sl.planet === 'jupiter' ? 'daar kan het meezitten' : 'daar is extra inzet nodig'}, rond ${topic(sl.house, sl.sign)}.`).join(' ')}</p>
            {cur && <p>Je zit nu in de {idx + 1}e van de twaalf maanden van dit jaar, met de nadruk op {topic(cur.house, cur.sign)}.{nextMo ? ` Vanaf ${fmtShort(nextMo.start, tz)} verschuift die naar ${topic(nextMo.house, nextMo.sign)}.` : ''}</p>}
            {heavy.length > 0 && <p>De momenten die het zwaarst wegen in de komende twaalf maanden: {heavy.map((e) => `${fmtY(e.date, tz)}, ${e.title}`).join('; ')}. De uitleg per moment staat verderop.</p>}
            <p>Vanaf {fmtY(y.next.start, tz)} begint een nieuw jaar, over {topic(y.next.house, y.next.sign)}, onder {THE(y.next.lord)}. {rn.rating === 'gunstig' ? 'Dat jaar heeft bij jou de wind mee.' : rn.rating === 'zwaar' ? 'Dat jaar vraagt bij jou meer inzet.' : 'Dat jaar heeft bij jou twee kanten.'}</p>
          </>);
        })()}
      </Card>

      {zr && (
        <Card>
          <Eyebrow>Het grotere hoofdstuk</Eyebrow>
          <p>Je zit in een levenshoofdstuk onder {NAME[RULER[zr.l1Sign]]} ({SIGNS[zr.l1Sign]}), van {parts(zr.l1Start, tz).y} tot {parts(zr.l1End, tz).y}. Daarbinnen loopt tot {fmtY(zr.l2End, tz)} een deelperiode onder {NAME[RULER[zr.l2Sign]]}.</p>
          {zr.peak && <p className="gold small">Dit is een piekperiode: wat je doet valt nu meer op en heeft meer gevolg.</p>}
          {zr.loosed && <p className="small">Binnen dit hoofdstuk is een wending in gang gezet.</p>}
          <Src>Zodiakale vrijlating vanaf het Lot van de Daimon · Valens, Anthologieën IV</Src>
        </Card>
      )}

      <section className="stack">
        <h2>De trage planeten</h2>
        <Card>
          {y.slow.map((s) => (
            <div className="kort" key={s.planet}>
              <span className={s.planet === 'jupiter' ? 'gold' : 'warn'}>{NAME[s.planet]}</span>
              <span>{s.planet === 'jupiter' ? 'Meewind' : 'Extra inzet nodig'} rond {topic(s.house, s.sign)}{s.until ? `, tot ${fmtY(s.until, tz)}` : ', de hele komende twaalf maanden'}. <span className="mute small">In {SIGNS[s.sign]}{s.house ? `, je ${s.house}e plaats` : ''}.</span></span>
            </div>
          ))}
          <Src>{SOURCES.ingress}</Src>
        </Card>
      </section>

      <section className="stack">
        <h2>De twaalf maanden van dit jaar</h2>
        <Card>
          {y.months.map((mo, i) => (
            <div className={`mrow ${mo.current ? 'on' : ''}`} key={i}>
              <span className="mute small num">{fmtShort(mo.start, tz)} – {fmtShort(mo.end, tz)}</span>
              <span className="col"><strong>{topic(mo.house, mo.sign)}{mo.current ? ' · nu' : ''}</strong><span className="mute small">{SIGNS[mo.sign]}{mo.house ? `, ${mo.house}e plaats` : ''} · {NAME[mo.lord]}</span></span>
            </div>
          ))}
        </Card>
      </section>

      <section className="stack">
        <h2>De komende twaalf maanden</h2>
        <p className="mute">De doorgangen van Mars, Jupiter en Saturnus die duidelijk steun of tegenwind geven, hun omkeerpunten en tekenwissels, en de verduisteringen.</p>
        <EventList events={y.events} now={now} tz={tz} withYear />
      </section>
      <p className="mute small">Dit is astrologische overlevering: geen bewezen voorspelling en geen medisch, financieel of juridisch advies.</p>
    </>
  );
}
