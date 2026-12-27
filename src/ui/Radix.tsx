import type { Chart } from '../core/chart';
import { houseOf, ascLord } from '../core/chart';
import { PLANETS, OUTER, type Planet, sunEvent, DAY } from '../core/astro';
import { profection, releasing } from '../core/timelords';
import { SIGNS, RULER, fmtLon, signOf } from '../core/zodiac';
import { NAME, PLACES, MOON_PHASE, SOURCES, SUN_SIGN_MODERN } from '../texts/nl';
import { plainChart, fmtShort, lifeAreas, planetLines } from '../report';
import { Fold, Chip } from './common';
import { parts } from '../core/tz';
import { Card, Eyebrow, Row, Src } from './common';
import type { State } from '../store';

const DIGN_NL: Record<string, string> = { domicilie: 'eigen huis', verhoging: 'verhoging', tripliciteit: 'tripliciteit', termen: 'eigen termen', decaan: 'eigen decaan', ballingschap: 'ballingschap', val: 'in val' };

export function Radix({ chart: c, s }: { chart: Chart; s: State }) {
  const p = c.profile, now = new Date();
  const prof = profection(c, now);
  const zr = c.spirit === null ? null : releasing(c.spirit, c.utc, now, c.fortune);
  const [y, m, d] = p.date.split('-').map(Number);
  const born = `${d}-${m}-${y}${p.time ? ` · ${p.time}` : ' · tijd onbekend'} · ${p.place}`;
  const rise = c.timeKnown ? sunEvent(new Date(c.utc.getTime() - DAY), p.lat, p.lng, 1) : null;
  const minsUp = rise ? Math.round((c.utc.getTime() - (rise.getTime() > c.utc.getTime() ? rise.getTime() - DAY : rise.getTime())) / 60000) : null;

  const deg = (l: number) => fmtLon(l).split(' ')[0];
  const inHouse = (h: number) => {
    const bits: string[] = [];
    for (const pl of PLANETS) if (houseOf(c, c.lons[pl]) === h) bits.push(`${NAME[pl]} ${deg(c.lons[pl])}${c.retro[pl] ? ' ℞' : ''}`);
    if (c.fortune !== null && houseOf(c, c.fortune) === h) bits.push(`Lot van Fortuin ${deg(c.fortune)}`);
    if (c.spirit !== null && houseOf(c, c.spirit) === h) bits.push(`Lot van de Daimon ${deg(c.spirit)}`);
    if (c.mc !== null && houseOf(c, c.mc) === h) bits.push(`MC ${deg(c.mc)}`);
    return bits.join(' · ');
  };
  const strength = (pl: Planet) => {
    const bits = c.dign[pl].map((x) => DIGN_NL[x]);
    if (c.underBeams[pl]) bits.push('onder de stralen');
    if (c.retro[pl]) bits.push('loopt terug');
    return bits.length ? bits.join(', ') : 'zonder waardigheid';
  };
  const al = ascLord(c);

  return (
    <>
      <header className="head">
        <Eyebrow>Radix · {p.name}</Eyebrow>
        <h1>{c.ascSign !== null ? `${SIGNS[c.ascSign]} rijst, bij ${c.isDay ? 'dag' : 'nacht'}` : `Zon in ${SIGNS[signOf(c.lons.sun)]}`}</h1>
        <p className="mute">{born}</p>
      </header>

      {c.timeKnown ? (
        <Card tone="gold">
          <Eyebrow>Secte</Eyebrow>
          <p>{c.isDay ? `De Zon stond${minsUp !== null && minsUp < 600 ? ` ${minsUp < 90 ? `${minsUp} minuten` : `${Math.round(minsUp / 60)} uur`}` : ''} boven de horizon: een daggeboorte. De Zon leidt, Jupiter en Saturnus werken voor je.` : 'De Zon stond onder de horizon: een nachtgeboorte. De Maan leidt, Venus en Mars werken voor je.'}</p>
          <Row label="Weldoener van de secte" value={NAME[c.sectBenefic]} tone="gold" />
          <Row label="Boosdoener buiten de secte" value={NAME[c.contraryMalefic]} tone="warn" />
          <Src>{SOURCES.sect}</Src>
        </Card>
      ) : (
        <Card tone="warn">
          <Eyebrow tone="warn">Geboortetijd onbekend</Eyebrow>
          <p>Zonder tijd is er geen ascendant, dus geen plaatsen en geen zekere secte. De app rekent met 12:00 uur en als daggeboorte; de Maan kan tot 7 graden afwijken. Vul de tijd in bij Instellingen zodra je hem weet.</p>
        </Card>
      )}

      <Card>
        <Eyebrow>In gewone taal</Eyebrow>
        {plainChart(c).map((t, i) => <p key={i}>{t}</p>)}
      </Card>

      <section className="stack">
        <h2>{c.ascSign !== null ? 'Je leven per gebied' : 'Je planeten'}</h2>
        <p className="mute">{c.ascSign !== null ? 'Twaalf gebieden, het belangrijkste voorop. Per gebied: wat er staat, welke planeet het bestuurt en hoe die ervoor staat. Een gebied zonder planeten is niet leeg: de planeet die het bestuurt vertelt dan het verhaal.' : 'Zonder geboortetijd zijn er geen levensgebieden te bepalen. Wel zegt elke planeet iets op zichzelf.'}</p>
        {lifeAreas(c).map((a, i) => (
          <Fold key={a.house} defaultOpen={i === 0} hint="Open of sluit" title={<span className="col"><span className="small mute">{a.house}e plaats · {a.sign}</span><span className="yeartitle">{a.title}</span><span className="small"><Chip tone={a.verdict === 'gunstig' ? 'gold' : a.verdict === 'zwaar' ? 'warn' : 'mute'}>{a.verdict === 'gunstig' ? 'Wind mee' : a.verdict === 'zwaar' ? 'Vraagt inzet' : 'Geeft en neemt'}</Chip></span></span>}>
            {a.text.map((t, j) => <p key={j}>{t}</p>)}
          </Fold>
        ))}
        {c.ascSign === null && <Card>{planetLines(c).map((l) => <p key={l.planet}>{l.text}</p>)}</Card>}
        <p className="mute small">Het oordeel per gebied volgt uit de planeet die het bestuurt: haar waardigheid, de secte en de plaats waar zij staat. Die weging is een keuze van de app.</p>
      </section>

      <section className="stack">
        <h2>Tijdheren</h2>
        <Card>
          <Row label={`Jaar (${prof.age + 1}e levensjaar)`} value={`${prof.yearHouse ? `${prof.yearHouse}e plaats · ` : ''}${SIGNS[prof.yearSign]}`} />
          <Row label="Jaarheer" value={NAME[prof.yearLord]} tone="gold" />
          <div className="rule" />
          <Row label={`Maand (${fmtShort(prof.monthStart, p.tz)} – ${fmtShort(prof.monthEnd, p.tz)})`} value={`${prof.monthHouse ? `${prof.monthHouse}e plaats · ` : ''}${SIGNS[prof.monthSign]}`} />
          <Row label="Maandheer" value={NAME[prof.monthLord]} tone="gold" />
          {zr && (<>
            <div className="rule" />
            <Row label="Levenshoofdstuk" value={`${SIGNS[zr.l1Sign]} · ${NAME[RULER[zr.l1Sign]]}`} />
            <Row label="loopt" value={`${parts(zr.l1Start, p.tz).y} – ${parts(zr.l1End, p.tz).y}`} />
            <Row label="Deelperiode" value={`${SIGNS[zr.l2Sign]} · ${NAME[RULER[zr.l2Sign]]}`} />
            <Row label="loopt tot" value={`${fmtShort(zr.l2End, p.tz)} ${parts(zr.l2End, p.tz).y}`} />
            {zr.peak && <p className="small gold">Piekperiode: deze deelperiode staat op een hoek van je Lot van Fortuin. Wat je doet valt nu meer op.</p>}
            {zr.loosed && <p className="small">De band is losgemaakt: binnen dit hoofdstuk is een wending in gang gezet.</p>}
          </>)}
          <Src>{SOURCES.profection}{zr ? ' · vrijlating vanaf het Lot van de Daimon' : ''}</Src>
        </Card>
      </section>

      {c.ascSign !== null && (
        <section className="stack">
          <h2>De twaalf plaatsen</h2>
          <p className="mute">Elk teken is één plaats, geteld vanaf het rijzende teken.</p>
          <Card>
            {PLACES.map((pl, i) => {
              const content = inHouse(i + 1);
              return (
                <div className="place" key={i}>
                  <span className={`placenum ${content ? 'gold' : 'mute'}`}>{i + 1}</span>
                  <div className="col">
                    <div className="between"><strong>{SIGNS[(c.ascSign! + i) % 12]}</strong><span className="mute small right">{pl.greek} · {pl.classic}</span></div>
                    {content && <span className="gold small">{content}</span>}
                  </div>
                </div>
              );
            })}
          </Card>
        </section>
      )}

      <section className="stack">
        <h2>Sterk en zwak</h2>
        <Card>
          {PLANETS.map((pl) => <Row key={pl} label={`${NAME[pl]} · ${fmtLon(c.lons[pl], false)}`} value={strength(pl)} tone={c.score[pl] >= 4 ? 'gold' : c.score[pl] <= -4 ? 'warn' : undefined} />)}
          <div className="rule" />
          {al && <Row label="Heer van de ascendant" value={`${NAME[al]}, in de ${houseOf(c, c.lons[al])}e`} />}
          <Row label="Maan bij geboorte" value={MOON_PHASE(c.phase)} />
          <Row label="Noordelijke maansknoop" value={fmtLon(c.node, false)} />
        </Card>
      </section>

      {s.modern && (
        <section className="stack">
          <h2>Moderne laag</h2>
          <Card tone="mod">
            <Eyebrow tone="mod">Staat los van de klassieke duiding</Eyebrow>
            <p>Zonneteken {SIGNS[signOf(c.lons.sun)]}: {SUN_SIGN_MODERN[signOf(c.lons.sun)]}.</p>
            {OUTER.map((o) => <Row key={o} label={NAME[o]} value={`${fmtLon(c.outer[o])}${c.outerRetro[o] ? ' ℞' : ''}`} />)}
            <p className="mute small">Deze drie besturen geen tekens en tellen niet mee in secte, tijdheren of het oordeel van de dag.</p>
          </Card>
        </section>
      )}
    </>
  );
}
