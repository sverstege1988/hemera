import { useMemo } from 'react';
import type { Chart } from '../core/chart';
import { modernMonth, modernLove, modernNatal, modernYears } from '../core/modern';
import { SIGNS, SIGN_GLYPH } from '../core/zodiac';
import { NAME_M, THE_M, ON_M, YEAR, HOUSE_M, SIGN_STYLE, MOON_SIGN, NEW_MOON, FULL_MOON, RETRO, ECLIPSE_M, DESC_SIGN, LOVE_HOUSE, HOUSE_RULER_M, VENUS_ASPECT, MARS_ASPECT, VISIT, LOVE_TRANSIT, DESC_TRANSIT } from '../texts/modern';
import { VENUS_SIGN, MARS_ELEMENT, MARS_ELEMENT_DIRECT } from '../texts/love';
import { WEEKDAYS } from '../texts/nl';
import { fmtShort } from '../report';
import { clock, dayKey, parts } from '../core/tz';
import { Card, Eyebrow, Src, Bar, Fold } from './common';
import { Hit, PassRow } from './Modern';

const TOUCH = { venus: 'hoe je liefhebt en wat je aantrekt', mars: 'je verlangen en je lust', moon: 'wat je nodig hebt om je veilig te voelen' };
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const num = (x: number) => x.toFixed(1).replace('.', ',');
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' en ' + xs[xs.length - 1]);

export function ModernMaand({ chart, now, tz, onPick }: { chart: Chart; now: Date; tz: string; onPick: (offset: number) => void }) {
  const key = dayKey(now, tz);
  const M = useMemo(() => modernMonth(chart, now, tz, key), [chart, key, tz]);
  const N = useMemo(() => modernNatal(chart), [chart]);
  const houseOf = (pt: string) => (pt === 'asc' ? 1 : pt === 'mc' ? 10 : N.planets.find((x) => x.body === pt)?.house ?? null);
  const n = (t: string) => M.days.filter((d) => d.tone === t).length;
  const lead = (parts(M.days[0].date, tz).weekday + 6) % 7;
  const dayName = (d: Date) => `${WEEKDAYS[parts(d, tz).weekday].toLowerCase()} ${fmtShort(d, tz)}`;
  const lightest = [...M.days].filter((d) => d.tone === 'licht').sort((a, b) => (b.flow - b.friction) - (a.flow - a.friction)).slice(0, 3).sort((a, b) => a.date.getTime() - b.date.getTime());
  const roughest = [...M.days].filter((d) => d.tone === 'schurend').sort((a, b) => (b.friction - b.flow) - (a.friction - a.flow)).slice(0, 3).sort((a, b) => a.date.getTime() - b.date.getTime());
  const maxAbs = Math.max(0.6, ...M.days.map((d) => Math.max(d.flow, d.friction)));
  // Kop en uitleg komen uit dezelfde indeling, zodat ze elkaar niet tegenspreken.
  const kind = n('stil') >= 14 && n('stil') >= n('licht') && n('stil') >= n('schurend') ? 'rustig' : n('schurend') >= 8 && n('schurend') >= n('licht') + 3 ? 'wrijving' : n('licht') >= 15 ? 'meegaat' : 'afwisseling';
  const title = { rustig: 'Een rustige maand', wrijving: 'Een maand met wrijving', meegaat: 'Een maand die meegaat', afwisseling: 'Een maand met afwisseling' }[kind];
  const why = { rustig: 'Op veel dagen wordt er weinig aan je getrokken: een maand met ruimte om bij te komen.', wrijving: 'Er zijn duidelijk meer dagen waarop iets wringt dan dagen waarop het vanzelf gaat: een maand waarin je binnenwereld aandacht vraagt.', meegaat: 'Op minstens de helft van de dagen gaat de beweging met je mee: wat je voelt en wat je wilt lopen vaak dezelfde kant op.', afwisseling: 'Geen kant overheerst: het wisselt van dag tot dag.' }[kind];

  return (
    <>
      <header className="head">
        <Eyebrow tone="mod">De komende 30 dagen · modern</Eyebrow>
        <h1>{title}</h1>
        <p className="mute">Hoe je binnenwereld de komende weken beweegt: de toon per dag, de Nieuwe en Volle Maan, en de doorgangen die exact worden.</p>
      </header>

      <Card tone="mod">
        <Eyebrow tone="mod">Waarom</Eyebrow>
        <p>Van de dertig dagen zijn er {n('licht')} licht, {n('schurend')} schurend, {n('intens')} intens en {n('stil')} stil. {why}</p>
        <p className="mute small">De toon van een dag komt vooral van de Maan, gemiddeld over de dag. In de moderne leeswijze is een schurende dag geen slechte dag: het is een dag waarop je merkt waar iets vastzit.</p>
      </Card>

      <section className="stack">
        <h2>Dag voor dag</h2>
        <Card>
          <div className="cal" role="group" aria-label="Dertig dagen vooruit">
            {['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d) => <span key={d} className="calhead" aria-hidden="true">{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
            {M.days.map((d, i) => {
              const t = d.tone === 'licht' ? 'gold' : d.tone === 'schurend' ? 'warn' : 'mute';
              const op = d.tone === 'stil' ? 0.12 : d.tone === 'intens' ? 0.55 : 0.35 + 0.65 * Math.min(1, Math.max(d.flow, d.friction) / maxAbs);
              return (
                <button key={i} className="calday" onClick={() => onPick(i)} aria-label={`${dayName(d.date)}: ${d.tone}`}>
                  <span className={`calfill ${t}`} style={{ opacity: op }} aria-hidden="true" />
                  <span className="calnum">{parts(d.date, tz).d}</span>
                </button>
              );
            })}
          </div>
          <p className="mute small">Goud is licht, rood is schurend, grijs is intens; stille dagen blijven donker. Tik op een dag voor het volledige rapport.</p>
        </Card>
        <Card>
          <div className="kort first"><span className="gold">Lichtste dagen</span><span>{lightest.length ? list(lightest.map((d) => dayName(d.date))) + '.' : 'Geen uitgesproken lichte dagen.'}</span></div>
          <div className="kort"><span className="warn">Meest schurend</span><span>{roughest.length ? list(roughest.map((d) => dayName(d.date))) + '.' : 'Geen uitgesproken schurende dagen.'}</span></div>
        </Card>
      </section>

      <section className="stack">
        <h2>De Maan deze maand · moonology</h2>
        {M.lunations.length === 0 && <Card><p className="mute">Geen Nieuwe of Volle Maan in deze periode.</p></Card>}
        {M.lunations.map((l, i) => (
          <Card key={i}>
            <Eyebrow tone="mod">{dayName(l.at)}, {clock(l.at, tz)}</Eyebrow>
            <p className="lead">{l.full ? 'Volle Maan' : 'Nieuwe Maan'} in {SIGNS[l.sign]}{l.eclipse ? ' · verduistering' : ''}</p>
            <p>{l.full ? `Wat je mag loslaten: ${FULL_MOON[l.sign]}.` : `Het thema voor je intenties: ${NEW_MOON[l.sign]}.`}</p>
            {l.house && <p>Bij jou valt zij in je {l.house}e huis: {l.full ? 'daar komt iets tot een hoogtepunt of aan het licht' : 'daar begint iets nieuws'}, in {HOUSE_M[l.house - 1]}.</p>}
            {l.eclipse && <p className="mute">{ECLIPSE_M(l.house)}</p>}
          </Card>
        ))}
        <Src>Moonology: intenties bij Nieuwe Maan, loslaten bij Volle Maan. Een moderne praktijk; eigen samenvatting.</Src>
      </section>

      {M.stations.length > 0 && (
        <section className="stack">
          <h2>Planeten die omkeren</h2>
          {M.stations.map((s, i) => (
            <Card key={i}>
              <Eyebrow tone="mod">{dayName(s.at)}</Eyebrow>
              <p>{RETRO[s.planet][s.retro ? 'retro' : 'direct']}</p>
              {s.house && <p className="mute">Bij jou gebeurt dat in je {s.house}e huis: {HOUSE_M[s.house - 1]}.</p>}
            </Card>
          ))}
        </section>
      )}

      <section className="stack">
        <h2>Doorgangen die exact worden</h2>
        <p className="mute">De zwaarste van Zon, Mercurius, Venus en Mars, en alle trage. Op volgorde; tik voor de periode en waarom het weegt.</p>
        {M.passes.length === 0 && <Card><p className="mute">Geen exacte doorgangen in deze periode.</p></Card>}
        {M.passes.map((p, i) => <PassRow key={i} p={p} tz={tz} house={houseOf(p.target)} within="deze dertig dagen" now={now} />)}
      </section>
      <p className="mute small">Moderne astrologie beschrijft beleving, geen gebeurtenissen. Het is een duiding, geen bewezen voorspelling en geen psychologisch of medisch advies.</p>
    </>
  );
}

export function ModernLiefde({ chart, now, tz, direct }: { chart: Chart; now: Date; tz: string; direct: boolean }) {
  const key = dayKey(now, tz);
  const L = useMemo(() => modernLove(chart, now, key), [chart, key, Math.floor(now.getTime() / 300000)]);
  const other = (a: { a: string; b: string }, self: string) => (a.a === self ? a.b : a.a);
  const venusAsp = L.aspects.filter((a) => (a.a === 'venus' || a.b === 'venus') && other(a, 'venus') !== 'asc' && other(a, 'venus') !== 'mc');
  const marsAsp = L.aspects.filter((a) => (a.a === 'mars' || a.b === 'mars') && a.a !== 'venus' && a.b !== 'venus' && other(a, 'mars') !== 'asc' && other(a, 'mars') !== 'mc');

  return (
    <>
      <header className="head">
        <Eyebrow tone="mod">Liefde · modern</Eyebrow>
        <h1>Venus in {SIGNS[L.venus.sign]}, Mars in {SIGNS[L.mars.sign]}</h1>
        <p className="mute">Hoe je liefhebt en begeert, wat je in een ander zoekt, en wat er nu en dit jaar in je liefdesleven beweegt. Psychologisch gelezen: het gaat over jouw binnenwereld, niet over wat een ander doet.</p>
      </header>

      <Card tone="mod">
        <Eyebrow tone="mod">Hoe jij liefhebt · Venus {SIGN_GLYPH[L.venus.sign]}</Eyebrow>
        <p className="lead">{VENUS_SIGN[L.venus.sign]}</p>
        {L.venus.house && <p>Venus staat in je {L.venus.house}e huis: je liefde en je gevoel voor wat mooi is komen vooral tot uiting in {HOUSE_M[L.venus.house - 1]}.</p>}
        {L.venus.retro && <p className="mute">Venus liep bij je geboorte terug: je beleeft liefde meer van binnen dan je laat zien, en komt er pas later in je leven mee naar buiten.</p>}
      </Card>

      {venusAsp.some((a) => a.strength >= 0.15) && (
        <section className="stack">
          <h2>Wat je liefde kleurt</h2>
          <p className="mute">De aspecten van je Venus, de sterkste eerst. De balk toont hoe sterk het aspect doorklinkt.</p>
          <Card>
            {venusAsp.filter((a) => a.strength >= 0.15).slice(0, 5).map((a, i) => { const o = other(a, 'venus') as keyof typeof VENUS_ASPECT; return (
              <div className="asp" key={i}>
                <div className="between"><strong>Venus {a.kind.name} {NAME_M[o]}</strong><span className="mute small nowrap">{num(a.orb)}°</span></div>
                <span>{VENUS_ASPECT[o][a.valence]}</span>
                <Bar value={a.strength} tone={a.valence === 'flow' ? 'gold' : a.valence === 'friction' ? 'warn' : 'mute'} />
              </div>); })}
            <Src>Waarom sterk of zwak: hoe kleiner de afwijking van het exacte aspect, hoe meer het je liefdesleven tekent.</Src>
          </Card>
        </section>
      )}

      <section className="stack">
        <h2>Verlangen en seks</h2>
        <Card>
          <Eyebrow tone="mod">Je lust · Mars {SIGN_GLYPH[L.mars.sign]}</Eyebrow>
          <p className="lead">{(direct ? MARS_ELEMENT_DIRECT : MARS_ELEMENT)[L.mars.sign % 4]}</p>
          <p>Als temperament is je Mars {SIGN_STYLE[L.mars.sign]}{L.mars.house ? `, en je drift richt zich op ${HOUSE_M[L.mars.house - 1]}` : ''}.</p>
          {marsAsp.filter((a) => a.strength >= 0.15).slice(0, 3).map((a, i) => { const o = other(a, 'mars') as keyof typeof MARS_ASPECT; return (
            <div className="asp" key={i}>
              <div className="between"><strong>Mars {a.kind.name} {NAME_M[o]}</strong><span className="mute small nowrap">{num(a.orb)}°</span></div>
              <span>{MARS_ASPECT[o][a.valence]}</span>
              <Bar value={a.strength} tone={a.valence === 'flow' ? 'gold' : a.valence === 'friction' ? 'warn' : 'mute'} />
            </div>); })}
          {!direct && <p className="mute small">Wil je dit zonder omwegen lezen, zet dan bij Instellingen de directe taal aan.</p>}
        </Card>
        {L.houses.filter((h) => h.n === 8).map((h) => (
          <Card key={h.n}>
            <Eyebrow tone="mod">{LOVE_HOUSE[8].title} · achtste huis in {SIGNS[h.sign]}</Eyebrow>
            <p>{LOVE_HOUSE[8].text}</p>
            <p>{cap(THE_M(h.ruler))} heerst erover: {HOUSE_RULER_M[h.ruler]}.{h.planets.length ? ` ${cap(list(h.planets.map((p) => THE_M(p))))} ${h.planets.length === 1 ? 'staat in dit huis en kleurt' : 'staan in dit huis en kleuren'} je intimiteit direct.` : ''}</p>
          </Card>
        ))}
      </section>

      <section className="stack">
        <h2>Wat je in een ander zoekt</h2>
        {L.descSign !== null && <Card><Eyebrow tone="mod">Descendant in {SIGNS[L.descSign]}</Eyebrow><p className="lead">{DESC_SIGN[L.descSign]}</p><p className="mute">De descendant ligt tegenover je ascendant: wat je zelf minder leeft, zoek je in een partner.</p></Card>}
        {L.moonSign !== null && <Card><Eyebrow tone="mod">Wat je nodig hebt · Maan in {SIGNS[L.moonSign]}</Eyebrow><p>{MOON_SIGN[L.moonSign]}</p></Card>}
        {L.houses.filter((h) => h.n !== 8).map((h) => (
          <Card key={h.n}>
            <Eyebrow tone="mod">{LOVE_HOUSE[h.n].title} · {h.n === 5 ? 'vijfde' : 'zevende'} huis in {SIGNS[h.sign]}</Eyebrow>
            <p>{LOVE_HOUSE[h.n].text}</p>
            <p>{h.n === 7 && L.houses.find((x) => x.n === 8)?.ruler === h.ruler ? `Ook hier heerst ${THE_M(h.ruler)}, net als over je achtste huis.` : `${cap(THE_M(h.ruler))} heerst erover: ${HOUSE_RULER_M[h.ruler]}.`}{h.rulerHouse ? ` Die planeet staat in je ${h.rulerHouse}e huis, dus dit deel van je liefdesleven loopt via ${HOUSE_M[h.rulerHouse - 1]}.` : ''}</p>
            {h.planets.length > 0 && <p className="mute">In dit huis {h.planets.length === 1 ? 'staat' : 'staan'} {list(h.planets.map((p) => THE_M(p)))}.</p>}
          </Card>
        ))}
        {!chart.timeKnown && <Card tone="warn"><p>Zonder geboortetijd ontbreken je descendant, je Maan en je huizen. Daarmee valt hier het meeste weg; vul de tijd in zodra je hem weet.</p></Card>}
      </section>

      <section className="stack">
        <h2>Wat er nu beweegt</h2>
        {L.visiting.map((v, i) => <Card key={i}><Eyebrow tone="mod">{LOVE_HOUSE[v.house].title} · {v.house}e huis</Eyebrow><p>{VISIT[v.body]}{v.until ? ` Dat duurt tot ongeveer ${fmtShort(v.until, tz)} ${parts(v.until, tz).y}.` : ' Dat duurt nog jaren.'}</p></Card>)}
        {L.now.length === 0 && L.visiting.length === 0 && <Card><p className="mute">Op dit moment raakt geen planeet je Venus, je Mars of je Maan van dichtbij, en loopt er niets door je vijfde, zevende of achtste huis.</p></Card>}
        {([['venus', 'Op je Venus: hoe je liefhebt en wat je aantrekt'], ['mars', 'Op je Mars: je verlangen en je lust'], ['moon', 'Op je Maan: wat je nodig hebt om je veilig te voelen']] as const).map(([t, label]) => {
          const hs = L.now.filter((h) => h.target === t).slice(0, 4);
          return hs.length ? <div className="stack" key={t}><p className="mute small">{label}</p>{hs.map((h, i) => <Hit key={i} h={h} now={now} c={chart} house={null} isToday tz={tz} line={LOVE_TRANSIT[t][h.mover][h.valence === 'flow' ? 0 : 1]} touches={TOUCH[t]} />)}</div> : null;
        })}
      </section>

      <section className="stack">
        <h2>De komende twaalf maanden</h2>
        <p className="mute">De trage doorgangen over je Venus, je Mars, je Maan en de as van je ascendant en descendant.</p>
        {L.year.length === 0 && <Card><p className="mute">Geen trage doorgangen over deze punten in de komende twaalf maanden: een jaar waarin je liefdesleven zijn eigen tempo houdt.</p></Card>}
        {L.year.map((p, i) => {
          if (p.target === 'asc') {
            // Een oppositie met de ascendant is een samenstand met de descendant: het punt van de ander tegenover je.
            const desc = p.kind.angle === 180;
            return <PassRow key={i} p={p} tz={tz} house={desc ? 7 : 1} title={desc ? `${NAME_M[p.mover]} over je descendant` : undefined} line={desc ? DESC_TRANSIT[p.mover] : undefined} touches={desc ? 'wie je tegenover je zoekt en hoe je je verbindt' : undefined} now={now} />;
          }
          const t = p.target as 'venus' | 'mars' | 'moon';
          return <PassRow key={i} p={p} tz={tz} house={null} line={LOVE_TRANSIT[t][p.mover][p.valence === 'flow' ? 0 : 1]} touches={TOUCH[t]} now={now} />;
        })}
      </section>
      <p className="mute small">Moderne astrologie beschrijft je eigen beleving. Het is een duiding, geen bewezen voorspelling, en geen relatie- of psychologisch advies. Over wat een ander voelt of wil zegt het niets.</p>
    </>
  );
}

export function ModernJaren({ chart, now, tz }: { chart: Chart; now: Date; tz: string }) {
  const key = dayKey(now, tz);
  const rows = useMemo(() => modernYears(chart, now, tz, key), [chart, key, tz]);
  const N = useMemo(() => modernNatal(chart), [chart]);
  const houseOf = (pt: string) => (pt === 'asc' ? 1 : pt === 'mc' ? 10 : N.planets.find((x) => x.body === pt)?.house ?? null);
  const passName = (p: (typeof rows)[number]['passes'][number]) => (p.mover === p.target && p.kind.angle === 0 ? `de ${NAME_M[p.mover]}-terugkeer` : p.mover === p.target && p.kind.angle === 180 ? `de ${NAME_M[p.mover]}-oppositie` : `${NAME_M[p.mover]} ${p.kind.name} ${ON_M(p.target)}`);
  const max = Math.max(1, ...rows.map((r) => r.flow + r.friction));
  const heavy = [...rows].sort((a, b) => (b.lead?.weight ?? 0) - (a.lead?.weight ?? 0))[0];

  return (
    <>
      <header className="head">
        <Eyebrow tone="mod">De komende {rows.length} jaar · modern</Eyebrow>
        <h1>{heavy.lead ? `${heavy.year} weegt het zwaarst: ${YEAR[heavy.theme].title.toLowerCase()}` : 'Jaren zonder grote verschuivingen'}</h1>
        <p className="mute">Per jaar de trage planeten die dan een exact aspect maken met je geboortehoroscoop: het thema, hoe zwaar het weegt en waarom.</p>
      </header>
      <Card tone="mod">
        <Eyebrow tone="mod">Hoe je dit leest</Eyebrow>
        <p>Het thema van een jaar komt van het zwaarste aspect: hoe trager de planeet, hoe belangrijker het doel (Zon, Maan, ascendant, midhemel) en hoe harder het aspect, hoe zwaarder. De balk toont hoeveel er dat jaar beweegt, vergeleken met de andere jaren.</p>
      </Card>
      <section className="stack">
        {rows.map((r) => {
          const total = r.flow + r.friction;
          return (
            <Fold key={r.year} big defaultOpen={r.current} hint={`${r.passes.length} ${r.passes.length === 1 ? 'doorgang' : 'doorgangen'}`} title={<span className="col"><span>{r.year}{r.current ? ' · nu' : ''} · {YEAR[r.theme].title}</span><span className="mute small">{r.lead ? `Zwaarste: ${passName(r.lead)}.` : 'Geen exacte doorgangen van trage planeten.'}</span></span>}>
              <p>{YEAR[r.theme].text}</p>
              <Bar value={total / max} tone={r.friction > r.flow * 1.2 ? 'warn' : r.flow > r.friction * 1.2 ? 'gold' : 'mute'} />
              <p className="small">{total === 0 ? 'Er beweegt dit jaar weinig in de lange lijnen.' : r.friction > r.flow * 1.2 ? 'Het zwaartepunt ligt bij aspecten die schuren: een jaar dat iets van je vraagt.' : r.flow > r.friction * 1.2 ? 'Het zwaartepunt ligt bij aspecten die stromen: wat verandert, gaat grotendeels met je mee.' : 'Stromen en schuren houden elkaar in evenwicht.'}</p>
              {r.passes.map((p, i) => <PassRow key={i} p={p} tz={tz} house={houseOf(p.target)} within="deze jaren" now={now} />)}
            </Fold>
          );
        })}
      </section>
      <p className="mute small">Moderne astrologie beschrijft beleving, geen gebeurtenissen. Het is een duiding, geen bewezen voorspelling en geen psychologisch of medisch advies.</p>
    </>
  );
}
