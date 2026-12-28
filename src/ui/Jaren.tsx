import { useMemo } from 'react';
import type { Chart } from '../core/chart';
import { yearsAheadCached, chaptersAhead, type YearRow } from '../core/years';
import { dayKey } from '../core/tz';
import { SIGNS, RULER } from '../core/zodiac';
import { NAME, THE_CAP, SOURCES } from '../texts/nl';
import { parts } from '../core/tz';
import { fmtShort, span as span_ } from '../report';
import { Card, Chip, Eyebrow, Fold, Src } from './common';
import { topic, fmtY } from './Vooruit';

const RATING: Record<YearRow['rating'], { label: string; line: string; tone: 'gold' | 'warn' | 'mute' }> = {
  gunstig: { label: 'Wind mee', line: 'Een jaar met de wind mee', tone: 'gold' },
  gemengd: { label: 'Twee kanten', line: 'Een jaar met twee kanten', tone: 'mute' },
  zwaar: { label: 'Vraagt inzet', line: 'Een jaar dat inzet vraagt', tone: 'warn' },
};
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' en ' + xs[xs.length - 1]);

export function Jaren({ chart, now }: { chart: Chart; now: Date }) {
  const tz = chart.profile.tz;
  const years = useMemo(() => yearsAheadCached(chart, now, dayKey(now, tz), 12), [chart, dayKey(now, tz)]);
  const chapters = useMemo(() => chaptersAhead(chart, now, 12), [chart, parts(now, tz).d]);
  const best = years.filter((y) => y.rating === 'gunstig'), hard = years.filter((y) => y.rating === 'zwaar');
  const span = (y: YearRow) => `${parts(y.start, tz).y}–${parts(y.end, tz).y}`;
  // Met plaatsen: elk onderwerp met zijn plaats, gescheiden door puntkomma's. Zonder geboortetijd zijn er geen plaatsen; dan alleen de tekens.
  const where = (xs: { sign: number; house: number | null }[]) => (chart.ascSign === null ? list(xs.map((x) => SIGNS[x.sign])) : xs.map((x) => `${topic(x.house, x.sign)} (${x.house}e plaats)`).join('; '));
  const noTime = chart.ascSign === null;

  return (
    <>
      <header className="head">
        <Eyebrow>De komende twaalf jaar · klassiek</Eyebrow>
        <h1>Elk levensjaar zijn eigen onderwerp en planeet</h1>
        <p className="mute">{noTime ? 'Zonder geboortetijd telt de app vanaf het teken van je Zon: elk jaar één teken verder, na twaalf jaar weer terug. De onderwerpen zijn dan die van de planeet van het jaar, niet van een plaats in je radix.' : 'De telling begint bij je rijzende teken en schuift elk jaar één teken op; na twaalf jaar is zij weer terug. Daardoor ligt voor elk jaar vast waar het over gaat en welke planeet het voert.'}</p>
      </header>

      <Card tone="gold">
        <Eyebrow>In het kort</Eyebrow>
        <div className="kort first"><span className="gold">Wind mee</span><span>{best.length ? list(best.map((y) => `${span(y)} (${topic(y.house, y.sign)})`)) + '.' : 'Geen jaren die er duidelijk bovenuit steken.'}</span></div>
        <div className="kort"><span className="warn">Vraagt inzet</span><span>{hard.length ? list(hard.map((y) => `${span(y)} (${topic(y.house, y.sign)})`)) + '.' : 'Geen jaren die er duidelijk zwaar uitspringen.'}</span></div>
        <p className="mute small">Het oordeel per jaar volgt uit hoe de planeet van dat jaar in je radix staat: {noTime ? 'haar waardigheid en haar aard' : 'haar waardigheid, de secte en de plaats'}. Die weging is een keuze van deze app; de bronnen geven de overwegingen, geen cijfers.</p>
      </Card>

      <section className="stack">
        <h2>Jaar voor jaar</h2>
        {years.map((y) => {
          const r = RATING[y.rating];
          return (
            <Fold key={y.age} defaultOpen={y.current} hint="Open of sluit" title={
              <span className="col">
                <span className="small mute num">{span(y)} · {y.age} jaar{y.current ? ' · nu' : ''}</span>
                <span className="yeartitle">{topic(y.house, y.sign).charAt(0).toUpperCase() + topic(y.house, y.sign).slice(1)}</span>
                <span className="small"><Chip tone={r.tone}>{r.label}</Chip> <span className="mute">{NAME[y.lord]} · {SIGNS[y.sign]}{y.house ? `, ${y.house}e plaats` : ''}</span></span>
              </span>}>
              <p>{r.line}. {THE_CAP(y.lord)} voert dit jaar{y.reasons.length ? ` en ${list(y.reasons)}` : ''}.</p>
              <p className="mute">Van {fmtY(y.start, tz)} tot {fmtY(y.end, tz)}.</p>
              <div className="kort"><span className="gold">Jupiter</span><span>{noTime ? 'Jupiter loopt door' : 'Steun mogelijk rond'} {where(y.jupiter)}.{y.jupiterInYear ? ' Jupiter loopt door het teken van dit jaar: dat telt extra.' : ''}</span></div>
              <div className="kort"><span className="warn">Saturnus</span><span>{noTime ? 'Saturnus loopt door' : 'Extra inzet nodig rond'} {where(y.saturn)}.{y.saturnInYear ? ' Saturnus loopt door het teken van dit jaar: dat weegt zwaarder.' : ''}</span></div>
              {y.events.length > 0 && <div className="rule" />}
              {y.events.map((e, i) => (
                <div className="yevent" key={i}>
                  <span className="small mute num">{fmtShort(e.first, tz)} {parts(e.first, tz).y}{e.times > 1 ? ` – ${fmtShort(e.last, tz)} ${parts(e.last, tz).y} · ${e.times} keer exact` : ''}{e.extra ? ' · telt extra' : ''}</span>
                  <span><span className={`dot ${e.quality === 'good' ? 'gold' : 'warn'}`} aria-hidden="true" />{e.title}</span>
                  <span className="mute small">{e.plain}</span>
                  <span className="small"><strong>{e.last.getTime() < now.getTime() ? 'Voorbij.' : e.first.getTime() > now.getTime() ? `Nog niet begonnen: exact over ${span_(now, e.first)}.` : 'Loopt nu: tussen de exacte momenten in.'}</strong> <span className="mute">{e.extra ? 'Weegt zwaar: de planeet van dat jaar is erbij betrokken.' : e.times > 1 ? 'Weegt zwaarder dan één doorgang: het aspect komt terug.' : 'Gewoon gewicht.'}</span></span>
                </div>
              ))}
              <Src>{SOURCES.profection} · {SOURCES.transit}</Src>
            </Fold>
          );
        })}
      </section>

      {chapters.length > 0 && (
        <section className="stack">
          <h2>De grotere hoofdstukken</h2>
          <p className="mute">Naast de jaren loopt een trager ritme: levenshoofdstukken van acht tot dertig jaar, met deelperioden van acht maanden tot tweeënhalf jaar. Een piekperiode is een deelperiode waarin wat je doet meer opvalt en meer gevolg heeft.</p>
          <Card>
            <Eyebrow>Hoofdstuk {SIGNS[chapters[0].l1Sign]} ({NAME[RULER[chapters[0].l1Sign]]}) · {parts(chapters[0].l1Start, tz).y}–{parts(chapters[0].l1End, tz).y}</Eyebrow>
            {chapters.map((c, i) => (
              <div className={`mrow ${c.current ? 'on' : ''}`} key={i}>
                <span className="mute small num">{fmtShort(c.l2Start, tz)} {parts(c.l2Start, tz).y} – {fmtShort(c.l2End, tz)} {parts(c.l2End, tz).y}</span>
                <span className="col">
                  <strong>{NAME[RULER[c.l2Sign]]} · {SIGNS[c.l2Sign]}{c.current ? ' · nu' : ''}</strong>
                  <span className="small">{c.peak && <span className="gold">Piekperiode. </span>}{i > 0 && c.l1Sign !== chapters[i - 1].l1Sign && <span className="gold">Nieuw levenshoofdstuk: {SIGNS[c.l1Sign]} ({NAME[RULER[c.l1Sign]]}), {parts(c.l1Start, tz).y}–{parts(c.l1End, tz).y}. </span>}{i > 0 && c.loosed && !chapters[i - 1].loosed && <span>Wending binnen het hoofdstuk. </span>}</span>
                </span>
              </div>
            ))}
            <Src>Zodiakale vrijlating vanaf het Lot van de Daimon · Valens, Anthologieën IV</Src>
          </Card>
        </section>
      )}
      {noTime && <p className="mute small">De grotere levenshoofdstukken ontbreken hier: die worden berekend vanaf een punt dat van de geboortetijd afhangt.</p>}
      <p className="mute small">Waarom deze doorgangen: Jupiter (steun) en Saturnus (tegenwind) maken binnen drie graden een aspect met een geboortestand; alleen wat duidelijk steunt of tegenwerkt staat erbij.</p>
      <p className="mute small">Dit is astrologische overlevering: geen bewezen voorspelling en geen medisch, financieel of juridisch advies.</p>
    </>
  );
}
