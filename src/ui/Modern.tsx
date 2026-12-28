import { useMemo, type ReactNode } from 'react';
import type { Chart } from '../core/chart';
import { modernDay, modernYearCached, modernNatal, type ModernHit, type Pass } from '../core/modern';
import { yearsAheadCached } from '../core/years';
import { phaseIndex } from '../core/moon';
import { lon, norm } from '../core/astro';
import { SIGNS, SIGN_GLYPH } from '../core/zodiac';
import { PSY, NAME_M, THE_M, ON_M, TRANSIT, TONE, YEAR, SIGN_STYLE, SUN_SIGN, MOON_SIGN, ASC_SIGN, HOUSE_M, ELEMENT_M, ELEMENT_MISSING, MODE_M, NATAL_ASPECT, MOON_DAY } from '../texts/modern';
import { PHASE_MODERN, MOON_PHASE, WEEKDAYS, MONTHS } from '../texts/nl';
import { timingLine, fmtShort, span } from '../report';
import { dayKey, parts } from '../core/tz';
import { Card, Eyebrow, Fold, Src, Bar, Orb, Chip } from './common';
import { setState, type State } from '../store';

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const num = (x: number) => x.toFixed(1).replace('.', ',');
const fmtY = (d: Date, tz: string) => `${fmtShort(d, tz)} ${parts(d, tz).y}`;
const VTONE = { flow: 'gold', friction: 'warn', intense: 'mute' } as const;
const VLABEL = { flow: 'stroomt', friction: 'schuurt', intense: 'intens' };
const NLABEL = { flow: 'stroomt', friction: 'schuurt', intense: 'versmolten' };
const GEN = ['uranus', 'neptune', 'pluto'];

/** De schakelaar tussen de twee leeswijzen, met de uitleg van het verschil erbij. */
export function Leeswijze({ s }: { s: State }) {
  return (
    <div className="stack">
      <div className="seg" role="group" aria-label="Leeswijze">
        <button className={!s.modern ? 'on' : ''} aria-pressed={!s.modern} onClick={() => setState({ modern: false })}>Klassiek</button>
        <button className={s.modern ? 'on' : ''} aria-pressed={s.modern} onClick={() => setState({ modern: true })}>Modern</button>
      </div>
      <Fold title={s.modern ? 'Je leest nu modern: je binnenwereld' : 'Je leest nu klassiek: wat je overkomt'} hint="Het verschil">
        <p><strong>Klassiek</strong> (ongeveer 200 v.Chr. tot 600 n.Chr.) vraagt: wat gebeurt er in je leven, en wanneer? Zeven zichtbare planeten, hele tekens als huizen, en een strenge selectie: alleen wat de planeet van je jaar of je geboortestanden raakt telt mee. Een dag kan gunstig of ongunstig zijn.</p>
        <p><strong>Modern</strong> (vanaf ongeveer 1900) vraagt: wat gebeurt er in jou? Tien planeten, met Uranus, Neptunus en Pluto erbij, aspecten op de graad, en Placidus-huizen. Niets is goed of slecht; alles is een beweging in je binnenwereld waar je iets mee kunt.</p>
        <p className="mute">De twee rekenen met dezelfde hemel maar wegen anders, en kunnen over dezelfde dag iets verschillends zeggen. Geen van beide is bewezen; kijk zelf welke beter past bij wat je meemaakt.</p>
      </Fold>
    </div>
  );
}

/** Eén doorgang: wat hij doet, hoe sterk hij is en waarom. */
export function Hit({ h, now, c, house, isToday, tz, line, touches }: { h: ModernHit; now: Date; c: Chart; house: number | null; isToday: boolean; tz: string; line?: string; touches?: string }) {
  // Hoe lang het speelt volgt uit de berekende duur, niet uit een vuistregel: ook een snelle planeet kan weken blijven hangen als zij omkeert.
  const stays = h.endsAt ? (isToday ? `Het blijft nog ${span(now, h.endsAt)} binnen de marge.` : `Het staat tot ${fmtY(h.endsAt, tz)} binnen de marge.`) : h.endsAt === null ? 'Het blijft nog meer dan een jaar binnen de marge.' : '';
  const slowNote = h.mover === 'moon' ? 'De Maan is hier in ongeveer een halve dag doorheen: dit is een stemming, geen periode.' : h.slow ? `${NAME_M[h.mover]} is een trage planeet: zo'n doorgang gaat dieper dan een snelle. ${stays}` : stays;
  const returns = !h.applying && !!h.exactAt && h.exactAt.getTime() > now.getTime();
  const course = h.applying ? 'het loopt nog naar exact toe, dus het neemt toe' : returns ? `het neemt nu af, maar ${NAME_M[h.mover]} keert onderweg om en maakt het later opnieuw exact` : 'het is al exact geweest en neemt af';
  return (
    <Fold title={<span className="col"><span><span className={`dot ${VTONE[h.valence]}`} aria-hidden="true" />{h.mover === h.target && h.kind.angle === 0 ? `${NAME_M[h.mover]}-terugkeer` : `${NAME_M[h.mover]} ${h.kind.name} ${ON_M(h.target)}`}</span><span className="mute small">{line ?? (TRANSIT[h.mover][h.valence] || TRANSIT[h.mover].flow)}</span></span>} hint="Sterkte">
      <p>Dit raakt {touches ?? PSY[h.target]}{house ? `, en speelt zich af in het gebied van ${HOUSE_M[house - 1]}` : ''}.</p>
      <Bar value={h.strength} tone={VTONE[h.valence]} />
      <p className="small">{isToday ? timingLine({ strength: h.strength, applying: h.applying, exactAt: h.exactAt, endsAt: h.endsAt }, now) : timingLine({ strength: h.strength, applying: h.applying }, now)}</p>
      <p className="mute small">Waarom deze sterkte: het aspect staat op {num(h.orb)}° van exact, binnen een marge van {num(h.limit)}°. Hoe dichter bij exact, hoe sterker je het voelt; {course}. {slowNote}</p>
      {!c.timeKnown && <p className="mute small">Zonder geboortetijd zijn er geen huizen en telt je Maan niet mee.</p>}
    </Fold>
  );
}

export function ModernDag({ chart, moment, isToday, tz, nav }: { chart: Chart; moment: Date; isToday: boolean; tz: string; nav: ReactNode }) {
  const D = useMemo(() => modernDay(chart, moment, true, tz), [chart, moment.getTime(), tz]);
  const mc = useMemo(() => modernNatal(chart), [chart]);
  const p = parts(moment, tz), houseOf = (pt: string) => (pt === 'asc' ? 1 : pt === 'mc' ? 10 : mc.planets.find((x) => x.body === pt)?.house ?? null);
  const say = (t: string) => (isToday ? t : t.replace(/\bvandaag\b/g, 'die dag').replace(/\bVandaag\b/g, 'Die dag'));
  const total = Math.max(0.01, D.flow + D.friction);
  const moonHits = D.today.filter((h) => h.mover === 'moon'), dayHits = D.today.filter((h) => h.mover !== 'moon');
  const stilMet = D.tone === 'stil' && D.today.length > 0;
  const easy = D.today.find((h) => h.valence === 'flow'), hard = D.today.find((h) => h.valence !== 'flow' && !(h.kind.angle === 0 && (h.mover === 'sun' || h.mover === 'moon' || h.mover === 'mercury'))), under = D.background[0];

  return (
    <>
      <header className="head">
        <Eyebrow tone="mod">{WEEKDAYS[p.weekday]} {p.d} {MONTHS[p.m - 1]} {p.y} · modern</Eyebrow>
        <h1>{TONE[D.tone].title}</h1>
        <p className="mute">{say(stilMet ? 'De Maan maakt vandaag geen sterk aspect met je horoscoop, dus de dag heeft geen uitgesproken toon. Wat hieronder staat is zwak of speelt al dagen op de achtergrond.' : TONE[D.tone].text)}</p>
        {nav}
      </header>

      <Card tone="mod">
        <Eyebrow tone="mod">{isToday ? 'Vandaag in het kort' : 'Deze dag in het kort'} · {TONE[D.tone].title.toLowerCase()}</Eyebrow>
        <div className="kort first"><span className="gold">Gaat makkelijk</span><span>{easy ? `${say(TRANSIT[easy.mover][easy.valence] || TRANSIT[easy.mover].flow)} (${NAME_M[easy.mover]} ${easy.kind.name} ${ON_M(easy.target)})` : D.tone === 'licht' ? 'Op dit moment springt er niets uit; de lichtheid zit op andere uren van de dag.' : 'Niets springt eruit; wat lukt, lukt op eigen kracht.'}</span></div>
        <div className="kort"><span className="warn">Vraagt aandacht</span><span>{hard ? `${say(TRANSIT[hard.mover][hard.valence] || TRANSIT[hard.mover].flow)} (${NAME_M[hard.mover]} ${hard.kind.name} ${ON_M(hard.target)})` : D.tone === 'schurend' || D.tone === 'intens' ? 'Op dit moment schuurt er niets; de spanning zit op andere uren van de dag.' : 'Niets schuurt van dichtbij.'}</span></div>
        <div className="kort"><span className="mute">De Maan</span><span>{MOON_DAY[D.moon.sign]}</span></div>
        {under && <div className="kort"><span className="mute">Ondertoon</span><span>{TRANSIT[under.mover][under.valence] || TRANSIT[under.mover].flow} <span className="mute small">({NAME_M[under.mover]} {under.kind.name} {ON_M(under.target)}, {under.applying ? 'neemt toe' : 'neemt af'})</span></span></div>}
        <p className="mute small">Het waarom en de sterkte per regel staan hieronder; tik een regel open.</p>
      </Card>

      <Card tone="mod">
        <Eyebrow tone="mod">Waarom de dag zo aanvoelt</Eyebrow>
        <div className="kort first"><span className="gold">Stroomt</span><span><Bar value={D.flow / Math.max(total, 1)} tone="gold" /></span></div>
        <div className="kort"><span className="warn">Schuurt</span><span><Bar value={D.friction / Math.max(total, 1)} tone="warn" /></span></div>
        <p className="mute small">{D.today.length === 0 ? say('Geen snelle planeet raakt vandaag een punt in je horoscoop van dichtbij.') : say(`Vandaag ${D.today.length === 1 ? 'raakt één snelle doorgang' : `raken ${D.today.length} snelle doorgangen`} je horoscoop${moonHits.length ? `, waarvan ${moonHits.length} van de Maan` : ', maar geen van de Maan'}. Van elke planeet telt haar sterkste aspect. De toon is het gemiddelde over de dag, van zeven uur 's ochtends tot tien uur 's avonds. De Maan weegt het zwaarst, omdat zij om de paar uur iets anders raakt; de planeten die dagen blijven staan kleuren mee maar beslissen niet. Wat schuurt telt iets zwaarder dan wat stroomt, omdat je het sterker voelt.`)} De trage planeten staan eronder als lange lijnen: die kleuren een periode, niet één dag.</p>
      </Card>

      {moonHits.length > 0 && (
        <section className="stack">
          <h2>{isToday ? 'Wat je nu voelt' : 'Midden op die dag'}</h2>
          <p className="mute">{isToday ? 'De Maan raakt deze uren je horoscoop.' : 'Wat de Maan rond het middaguur van die dag in je horoscoop raakt; eerder en later op de dag is dat iets anders.'} Tik op een regel voor de sterkte en het waarom.</p>
          {moonHits.slice(0, 4).map((h, i) => <Hit key={i} h={h} now={moment} c={chart} house={houseOf(h.target)} isToday={isToday} tz={tz} />)}
        </section>
      )}
      {dayHits.length > 0 && (
        <section className="stack">
          <h2>{isToday ? 'Wat er deze dagen speelt' : 'Wat er in die dagen speelt'}</h2>
          <p className="mute">Zon, Mercurius, Venus en Mars blijven dagen op een punt staan. Zij kleuren de week; de Maan bepaalt het verschil per dag.</p>
          {dayHits.slice(0, 6).map((h, i) => <Hit key={i} h={h} now={moment} c={chart} house={houseOf(h.target)} isToday={isToday} tz={tz} />)}
        </section>
      )}

      <MaanVandaag moment={moment} isToday={isToday} house={D.moon.house} area={D.moon.house ? HOUSE_M[D.moon.house - 1] : null} modern />

      <section className="stack">
        <h2>De lange lijnen</h2>
        <p className="mute">{isToday ? 'Waar de trage planeten nu je horoscoop raken. Dit is de ondertoon van deze weken en maanden.' : 'Waar de trage planeten op die dag je horoscoop raken: de ondertoon van die weken en maanden.'}</p>
        {D.background.length === 0 && <Card><p className="mute">{isToday ? 'Op dit moment' : 'Op die dag'} raakt geen trage planeet een punt in je horoscoop binnen anderhalve graad.</p></Card>}
        {D.background.slice(0, 6).map((h, i) => <Hit key={i} h={h} now={moment} c={chart} house={houseOf(h.target)} isToday={isToday} tz={tz} />)}
      </section>
      <p className="mute small">Moderne astrologie beschrijft beleving, geen gebeurtenissen. Het is een duiding, geen bewezen voorspelling en geen psychologisch of medisch advies.</p>
      <p className="mute small">De ochtendlezing en de planeeturen horen bij de klassieke leeswijze; schakel bovenaan naar Klassiek om ze te zien. Het onderdeel Liefde en lust onderaan rekent klassiek en gaat alleen over liefde; de toon kan afwijken van de dag hierboven.</p>
    </>
  );
}

/** De Maan van de dag met moonology: het teken, het huis of de plaats bij jou, en het advies van de fase. */
export function MaanVandaag({ moment, isToday, house, area, modern }: { moment: Date; isToday: boolean; house: number | null; area: string | null; modern: boolean }) {
  const ml = lon('moon', moment), phase = norm(ml - lon('sun', moment)), sign = Math.floor(ml / 30);
  const name = MOON_PHASE(phase);
  const idx = name === 'Volle Maan' ? 4 : name === 'eerste kwartier' ? 2 : name === 'laatste kwartier' ? 6 : name === 'Nieuwe Maan' && phase < 180 ? 0 : phaseIndex(phase);
  const label = phase >= 348 ? 'Vlak voor Nieuwe Maan' : cap(name);
  const waxing = phase < 180;
  return (
    <Card>
      <Eyebrow tone={modern ? 'mod' : undefined}>De Maan {isToday ? 'vandaag' : 'die dag'} · moonology</Eyebrow>
      <p className="lead">{MOON_DAY[sign]}</p>
      {house && area && <p>Voor jou loopt zij door je {house}e {modern ? 'huis' : 'plaats'}: {area}. Daar ligt {isToday ? 'vandaag' : 'die dag'} je gevoel.</p>}
      <p><strong>{label}.</strong> {PHASE_MODERN[idx]}</p>
      <Fold title="Waarom" hint="Uitleg">
        <p className="small">De Maan staat op {Math.floor(ml % 30)}° {SIGNS[sign]} en is {Math.round((1 - Math.cos((phase * Math.PI) / 180)) * 50)}% verlicht. Zij {waxing ? 'neemt toe: van Nieuwe naar Volle Maan bouwt de cyclus op' : 'neemt af: van Volle naar Nieuwe Maan rondt de cyclus af'}.</p>
        <p className="mute small">Het teken waar de Maan doorheen loopt kleurt de stemming van de dag; zij wisselt elke twee en een halve dag van teken. De fase bepaalt het advies: bij toenemende Maan beginnen en opbouwen, bij afnemende Maan afronden en loslaten.{modern ? '' : ' Moonology is een moderne praktijk; de klassieke leer over de Maan van deze dag staat in de regels hieronder.'}</p>
      </Fold>
      <Src>Moonology: een moderne praktijk rond de Maan door de tekens en haar fasen. Eigen samenvatting.</Src>
    </Card>
  );
}

/** Waar een doorgang nu staat in zijn verloop: nog niet begonnen, toenemend, afnemend, even uit beeld of voorbij. */
export function passPhase(p: Pass, now: Date, tz: string): string {
  const t = now.getTime(), cur = p.rounds.find((r) => (!r.start || r.start.getTime() <= t) && (!r.end || r.end.getTime() > t));
  if (cur) {
    // De richting komt uit de stand zelf: wordt de afstand tot het exacte punt morgen kleiner of groter?
    const d = (x: Date) => Math.abs(((lon(p.mover, x) - p.exactLon + 540) % 360) - 180);
    const closing = d(new Date(t + 86400000)) < d(now);
    const nx = p.exact.find((x) => x.getTime() > t && (!cur.end || x.getTime() <= cur.end.getTime()));
    if (closing) return nx ? `Neemt toe: exact over ${span(now, nx)}.` : 'Komt dichterbij, maar wordt deze ronde niet exact.';
    if (nx) return `Neemt nu af, maar komt terug: opnieuw exact over ${span(now, nx)}.`;
    return cur.end ? `Neemt af: voorbij over ${span(now, cur.end)}.` : 'Neemt af, maar blijft nog lang binnen de marge.';
  }
  const next = p.rounds.find((r) => r.start && r.start.getTime() > t);
  if (next) return p.rounds.some((r) => r.end && r.end.getTime() <= t) ? `Even uit beeld; komt terug rond ${fmtY(next.start!, tz)}.` : `Nog niet begonnen: begint over ${span(now, next.start!)}.`;
  return 'Voorbij.';
}

export function PassRow({ p, tz, house, within = 'deze twaalf maanden', line, touches, title, now }: { p: Pass; tz: string; house: number | null; within?: string; line?: string; touches?: string; title?: string; now?: Date }) {
  // Een snelle planeet die omkeert of bijna stilstaat blijft weken op een punt hangen in plaats van dagen.
  const closed = p.rounds.filter((r) => r.start && r.end).reduce((x, r) => x + r.end!.getTime() - r.start!.getTime(), 0);
  const lingers = p.rounds.length > 1 || p.exact.length > 1 || closed > 6 * 86400000;
  const name = title ?? (p.mover === p.target && p.kind.angle === 0 ? `${NAME_M[p.mover]}-terugkeer` : p.mover === p.target && p.kind.angle === 180 ? `${NAME_M[p.mover]}-oppositie` : `${NAME_M[p.mover]} ${p.kind.name} ${ON_M(p.target)}`);
  const round = (r: { start: Date | null; end: Date | null }) => `${r.start ? fmtY(r.start, tz) : 'al bezig'} – ${r.end ? fmtY(r.end, tz) : `tot na ${within}`}`;
  return (
    <Fold title={<span className="col"><span className="small mute num">{p.exact.length ? p.exact.map((d) => fmtY(d, tz)).join(' · ') : 'al exact geweest'}</span><span><span className={`dot ${VTONE[p.valence]}`} aria-hidden="true" />{name}</span><span className="mute small">{line ?? (TRANSIT[p.mover][p.valence] || TRANSIT[p.mover].flow)}</span></span>} hint="Waarom">
      <p>Dit raakt {touches ?? PSY[p.target]}{house ? `, in het gebied van ${HOUSE_M[house - 1]}` : ''}.</p>
      <Bar value={Math.min(1, p.weight / 1.6)} tone={VTONE[p.valence]} />
      {now && <p className="small"><strong>{passPhase(p, now, tz)}</strong></p>}
      <p className="small">{p.rounds.length > 1 ? `Voelbaar in rondes: ${p.rounds.length > 2 ? p.rounds.slice(0, -1).map(round).join(', ') + ' en ' + round(p.rounds[p.rounds.length - 1]) : p.rounds.map(round).join(' en ')}.` : `Voelbaar: ${round(p.rounds[0])}.`}</p>
      <p className="mute small">Waarom dit weegt: {['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].includes(p.mover) ? `${NAME_M[p.mover]} is een trage planeet en raakt een punt in je horoscoop tot op de graad.` : lingers ? `${cap(THE_M(p.mover))} staat rond deze dagen bijna stil of keert om: dit blijft weken hangen in plaats van een paar dagen.` : `${cap(THE_M(p.mover))} beweegt snel: dit speelt een paar dagen rond het exacte moment.`} {p.exact.length > 1 ? `Het aspect wordt binnen ${within} ${p.exact.length} keer exact, omdat de planeet onderweg omkeert: zo'n thema komt in rondes terug en werkt daardoor dieper.` : p.exact.length === 1 ? `Binnen ${within} wordt het één keer exact.` : 'Het is al exact geweest en ebt nu weg.'} <Chip tone={p.valence === 'friction' ? 'warn' : p.valence === 'flow' ? 'gold' : 'mute'}>{VLABEL[p.valence]}</Chip></p>
    </Fold>
  );
}

export function ModernJaar({ chart, now }: { chart: Chart; now: Date }) {
  const tz = chart.profile.tz, key = dayKey(now, tz);
  const Y = useMemo(() => modernYearCached(chart, now, key), [chart, key]);
  const N = useMemo(() => modernNatal(chart), [chart]);
  const houseOf = (pt: string) => (pt === 'asc' ? 1 : pt === 'mc' ? 10 : N.planets.find((x) => x.body === pt)?.house ?? null);
  const total = Math.max(0.01, Y.flow + Y.friction);
  const heaviest = [...Y.passes].sort((a, b) => b.weight - a.weight)[0];
  const classic = useMemo(() => yearsAheadCached(chart, now, key, 12)[0], [chart, key]);

  return (
    <>
      <header className="head">
        <Eyebrow tone="mod">De komende twaalf maanden · modern</Eyebrow>
        <h1>{YEAR[Y.theme].title}</h1>
        <p className="mute">{YEAR[Y.theme].text}</p>
      </header>

      <Card tone="mod">
        <Eyebrow tone="mod">Waarom</Eyebrow>
        <p>{Y.passes.length === 0 ? 'Er zijn de komende twaalf maanden geen doorgangen van trage planeten over je horoscoop.' : `De komende twaalf maanden ${Y.passes.length === 1 ? 'raakt één trage doorgang' : `raken ${Y.passes.length} trage doorgangen`} je horoscoop tot op de graad.${heaviest ? ` Het zwaarst weegt ${heaviest.mover === heaviest.target && heaviest.kind.angle === 0 ? `de ${NAME_M[heaviest.mover]}-terugkeer` : `${NAME_M[heaviest.mover]} ${heaviest.kind.name} ${ON_M(heaviest.target)}`}; daar komt het thema van het jaar vandaan. Een aspect weegt zwaarder naarmate de planeet trager is, het doel belangrijker (Zon, Maan, ascendant, midhemel) en het aspect harder.` : ''}`}</p>
        <div className="kort"><span className="gold">Stroomt</span><span><Bar value={Y.flow / total} tone="gold" /></span></div>
        <div className="kort"><span className="warn">Schuurt</span><span><Bar value={Y.friction / total} tone="warn" /></span></div>
        <p className="mute small">{Y.flow >= Y.friction * 1.3 ? 'Het zwaartepunt ligt bij aspecten die stromen: wat er verandert, gaat grotendeels met je mee.' : Y.friction >= Y.flow * 1.3 ? 'Het zwaartepunt ligt bij aspecten die schuren. In de moderne leeswijze is dat geen slecht jaar maar een jaar met veel beweging: waar het wringt, groei je.' : 'Stromen en schuren houden elkaar ongeveer in evenwicht.'}</p>
      </Card>

      <Card>
        <Eyebrow tone="mod">Je innerlijke seizoen</Eyebrow>
        {Y.progressed.moonHouse !== null || chart.timeKnown
          ? <><p className="lead">Je geprogresseerde Maan staat in {SIGNS[Y.progressed.moonSign]}{Y.progressed.moonHouse ? `, je ${Y.progressed.moonHouse}e huis` : ''}.</p>
            <p>Je gevoelsleven is in deze fase {SIGN_STYLE[Y.progressed.moonSign]}{Y.progressed.moonHouse ? `, en je aandacht trekt naar ${HOUSE_M[Y.progressed.moonHouse - 1]}` : ''}. {Y.progressed.moonChange ? `Rond ${MONTHS[parts(Y.progressed.moonChange, tz).m - 1]} ${parts(Y.progressed.moonChange, tz).y} schuift zij door naar ${SIGNS[Y.progressed.moonNextSign]}: dan begint een nieuwe fase van ongeveer tweeënhalf jaar.` : ''}</p></>
          : <p>Zonder geboortetijd is je geprogresseerde Maan niet nauwkeurig genoeg te bepalen.</p>}
        <p className="mute">Je geprogresseerde Zon staat in {SIGNS[Y.progressed.sunSign]}: de grondtoon van deze jaren is {SIGN_STYLE[Y.progressed.sunSign]}.</p>
        <Src>Secundaire progressie: elke dag na je geboorte staat voor een levensjaar. Een oudere techniek, die de moderne astrologie leest als innerlijke ontwikkeling.</Src>
      </Card>

      <Card>
        <Eyebrow tone="mod">Waar het groeit en waar het werk is</Eyebrow>
        <div className="kort first"><span className="gold">Jupiter</span><span>In {SIGNS[Y.jupiter.sign]}{Y.jupiter.house ? `, je ${Y.jupiter.house}e huis: groei en vertrouwen rond ${HOUSE_M[Y.jupiter.house - 1]}` : ''}.</span></div>
        <div className="kort"><span className="warn">Saturnus</span><span>In {SIGNS[Y.saturn.sign]}{Y.saturn.house ? `, je ${Y.saturn.house}e huis: opbouwen en volwassen worden rond ${HOUSE_M[Y.saturn.house - 1]}` : ''}.</span></div>
      </Card>

      <section className="stack">
        <h2>De doorgangen van dit jaar</h2>
        <p className="mute">Op volgorde van het eerste exacte moment. Tik voor de periode en waarom het weegt.</p>
        {Y.passes.length === 0 && <Card><p className="mute">Geen doorgangen van trage planeten binnen anderhalve graad.</p></Card>}
        {Y.passes.map((p, i) => <PassRow key={i} p={p} tz={tz} house={houseOf(p.target)} now={now} />)}
      </section>

      <Card>
        <Eyebrow>Ter vergelijking: klassiek</Eyebrow>
        <p className="mute">De klassieke leeswijze kijkt dit levensjaar naar {THE_M(classic.lord)} als planeet van het jaar en komt uit op: {classic.rating === 'gunstig' ? 'wind mee' : classic.rating === 'zwaar' ? 'vraagt inzet' : 'twee kanten'}. Schakel bovenaan naar Klassiek voor dat verhaal.</p>
      </Card>
      <p className="mute small">Moderne astrologie beschrijft beleving, geen gebeurtenissen. Het is een duiding, geen bewezen voorspelling en geen psychologisch of medisch advies.</p>
    </>
  );
}

export function ModernRadix({ chart }: { chart: Chart }) {
  const N = useMemo(() => modernNatal(chart), [chart]);
  const p = chart.profile, [y, m, d] = p.date.split('-').map(Number);
  const strong = [...N.planets].filter((x) => x.emphasis >= 2).sort((a, b) => b.emphasis - a.emphasis).slice(0, 3);
  const totalE = N.elements.reduce((a, b) => a + b, 0);

  return (
    <>
      <header className="head">
        <Eyebrow tone="mod">Radix · {p.name} · modern</Eyebrow>
        <h1>Zon in {SIGNS[N.sunSign]}{N.moonSign !== null ? `, Maan in ${SIGNS[N.moonSign]}` : ''}</h1>
        <p className="mute">{d}-{m}-{y}{p.time ? ` · ${p.time}` : ' · tijd onbekend'} · {p.place}</p>
      </header>

      <section className="stack">
        <h2>Je grote drie</h2>
        <Card tone="mod"><Eyebrow tone="mod">Zon in {SIGNS[N.sunSign]} · wie je bent</Eyebrow><p>{SUN_SIGN[N.sunSign]}</p></Card>
        {N.moonSign !== null && <Card><Eyebrow tone="mod">Maan in {SIGNS[N.moonSign]} · wat je nodig hebt</Eyebrow><p>{MOON_SIGN[N.moonSign]}</p></Card>}
        {N.ascSign !== null && <Card><Eyebrow tone="mod">Ascendant {SIGNS[N.ascSign]} · hoe je overkomt</Eyebrow><p>{ASC_SIGN[N.ascSign]}</p></Card>}
        {!chart.timeKnown && <Card tone="warn"><p>Zonder geboortetijd ontbreken je Maan, je ascendant en je huizen. Die drie maken een moderne horoscoop persoonlijk; vul de tijd in zodra je hem weet.</p></Card>}
      </section>

      <section className="stack">
        <h2>Je temperament</h2>
        <Card>
          {N.elements.map((v, i) => <div className="kort" key={i} style={i === 0 ? { borderTop: 0, paddingTop: 0 } : undefined}><span className={i === N.strongElement ? 'gold' : 'mute'}>{['Vuur', 'Aarde', 'Lucht', 'Water'][i]}</span><span><Bar value={v / totalE} tone={i === N.strongElement ? 'gold' : 'mute'} /></span></div>)}
          <p>Het sterkst is {ELEMENT_M[N.strongElement]}.</p>
          {N.missingElement !== null && <p>{ELEMENT_MISSING[N.missingElement]}</p>}
          <p className="mute">Daarnaast overheersen de {MODE_M[N.modes.indexOf(Math.max(...N.modes))]}.</p>
          <p className="mute small">{chart.timeKnown ? 'Zon en Maan tellen dubbel; Uranus, Neptunus en Pluto half; de ascendant telt één keer mee.' : 'De Zon telt dubbel; Uranus, Neptunus en Pluto half. Maan en ascendant tellen niet mee zonder geboortetijd.'}</p>
        </Card>
      </section>

      {strong.length > 0 && (
        <section className="stack">
          <h2>Wat het zwaarst weegt</h2>
          <p className="mute">De planeten die in jouw horoscoop de boventoon voeren, en waarom.</p>
          {strong.map((x) => (
            <Card key={x.body}>
              <div className="between"><span className="disp">{NAME_M[x.body]} in {SIGNS[x.sign]}</span><Orb p={x.body} size={30} /></div>
              <p>{GEN.includes(x.body) ? `In ${SIGNS[x.sign]}, zoals iedereen van je generatie${x.house ? `; persoonlijk wordt ${NAME_M[x.body]} door het huis: ${HOUSE_M[x.house - 1]}` : ''}.` : `Wat betreft ${PSY[x.body]} ben je ${SIGN_STYLE[x.sign]}${x.house ? `, en dat komt vooral tot uiting in ${HOUSE_M[x.house - 1]}` : ''}.`}</p>
              <p className="mute small">Waarom sterk: {THE_M(x.body)} {x.why.length > 1 ? x.why.slice(0, -1).join(', ') + ' en ' + x.why[x.why.length - 1] : x.why[0]}.</p>
            </Card>
          ))}
        </section>
      )}

      <section className="stack">
        <h2>Al je planeten</h2>
        <Card>
          {N.planets.map((x) => (
            <div className="leg" key={x.body}>
              <Orb p={x.body} />
              <span className="col"><span><strong>{NAME_M[x.body]}</strong> <span className="mute small">{SIGN_GLYPH[x.sign]} {SIGNS[x.sign]}{x.house ? ` · ${x.house}e huis` : ''}{x.retro ? ' · loopt terug' : ''}</span></span><span className="mute">{GEN.includes(x.body) ? `${cap(PSY[x.body])}: het teken deel je met je generatie${x.house ? `. Persoonlijk door het huis: ${HOUSE_M[x.house - 1]}` : ''}.` : `${cap(PSY[x.body])}: ${SIGN_STYLE[x.sign]}${x.house ? `. Gebied: ${HOUSE_M[x.house - 1]}` : ''}.`}</span></span>
            </div>
          ))}
          <Src>{N.placidus ? 'Huizen volgens Placidus.' : chart.timeKnown ? 'Op deze breedtegraad bestaat het Placidus-stelsel niet; de huizen zijn hele tekens.' : 'Geen huizen zonder geboortetijd.'} Heersers modern: Pluto bij Schorpioen, Uranus bij Waterman, Neptunus bij Vissen.</Src>
        </Card>
      </section>

      <section className="stack">
        <h2>Hoe de delen samenwerken</h2>
        <p className="mute">De aspecten in je geboortehoroscoop, de sterkste eerst. De balk toont hoe sterk het aspect is.</p>
        <Card>
          {N.aspects.length === 0 && <p className="mute">Geen aspecten binnen de marge.</p>}
          {N.aspects.slice(0, 10).map((a, i) => (
            <div className="asp" key={i}>
              <div className="between"><strong>{NAME_M[a.a]} {a.kind.name} {NAME_M[a.b]}</strong><span className={`${a.valence === 'flow' ? 'gold' : a.valence === 'friction' ? 'warn' : 'mod'} small nowrap`}>{NLABEL[a.valence]} · {num(a.orb)}°</span></div>
              <Bar value={a.strength} tone={a.valence === 'flow' ? 'gold' : a.valence === 'friction' ? 'warn' : 'mute'} />
              <span className="mute small">{cap(PSY[a.a])} aan de ene kant, {PSY[a.b]} aan de andere: {NATAL_ASPECT[a.valence]}</span>
            </div>
          ))}
          <Src>Marge 8 graden bij Zon en Maan, anders 6; sextiel 4. Hoe kleiner de afwijking, hoe sterker het aspect in je leven doorklinkt.</Src>
        </Card>
      </section>
      <p className="mute small">Moderne astrologie beschrijft karakter en beleving. Het is een duiding, geen bewezen persoonlijkheidstest en geen psychologisch of medisch advies.</p>
    </>
  );
}
