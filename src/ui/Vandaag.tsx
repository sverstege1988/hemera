import { useEffect, useMemo, useRef, useState } from 'react';
import { houseOf, type Chart } from '../core/chart';
import { dayFacts, dayScores, type Item } from '../core/day';
import { buildReport, timingLine, fmtShort, narrative } from '../report';
import { clock, parts, dayKey, startOfDay, zonedToUtc } from '../core/tz';
import { DAY, lon } from '../core/astro';
import { NAME } from '../texts/nl';
import { SIGNS, signOf } from '../core/zodiac';
import { placeFull, THE, THE_CAP, PLACES, NATURE, DAY_OF, WEEKDAYS, MOON_PHASE, SOURCES } from '../texts/nl';
import { DAY_RULER } from '../core/hours';
import { Card, Eyebrow, Fold, Src, Bar, useNow } from './common';
import { setState, type State, type Feedback } from '../store';
import { Maand, Jaar } from './Vooruit';
import { Maan } from './Maan';
import { Jaren } from './Jaren';
import { Liefde } from './Liefde';
import { LiefdeDag } from './LiefdeDag';
import { Periodes, NuInJeLeven } from './Periodes';
import { Leeswijze, ModernDag, ModernJaar, MaanVandaag } from './Modern';
import { ModernMaand, ModernLiefde, ModernJaren } from './ModernMeer';
import { Standen } from './Standen';

type Reading = { profile: string; date: string; title?: string; paragraphs: string[]; generatedAt?: string };

export function Vandaag({ chart, s, go }: { chart: Chart; s: State; go: (tab: string) => void }) {
  const p = chart.profile;
  const loc = s.here ?? { lat: p.lat, lng: p.lng, tz: p.tz };
  const now = useNow();
  // De gekozen dag wordt als datum onthouden, zodat hij bij middernacht niet ongemerkt een dag opschuift.
  const [pick, setPick] = useState<string | null>(null);
  const [view, setView] = useState<'dag' | 'standen' | 'periodes' | 'maand' | 'jaar' | 'jaren' | 'maan' | 'liefde'>('dag');
  useEffect(() => { setPick(null); setView('dag'); }, [p.id]);

  const days = useMemo(() => dayScores(chart, now, loc, 30), [chart, dayKey(now, loc.tz), loc.lat, loc.lng, loc.tz]);
  const week = days.slice(0, 7);
  // offset: 0 is vandaag, positief is vooruit, negatief is terugkijken.
  const noonOf = (key: string) => { const [y, m, d] = key.split('-').map(Number); return zonedToUtc(y, m, d, 12, 0, loc.tz); };
  const rawOffset = pick === null ? 0 : Math.round((noonOf(pick).getTime() - days[0].date.getTime()) / DAY);
  // Elke datum vanaf de geboortedag tot en met 2200 is te openen; daarbuiten valt de keuze terug op vandaag.
  const pickOk = pick !== null && pick >= p.date && pick <= '2200-12-31';
  const offset = pickOk ? rawOffset : 0;
  const setOffset = (i: number) => { setDraft(''); setPickRaw(i); };
  const setPickRaw = (i: number) => setPick(i === 0 ? null : dayKey(new Date(days[0].date.getTime() + i * DAY), loc.tz));
  // Op de geboortedag zelf nooit een moment voor de geboorte nemen.
  const moment = offset === 0 ? now : new Date(Math.max(noonOf(pick!).getTime(), chart.utc.getTime() + 60000));
  const [draft, setDraft] = useState('');
  const f = useMemo(() => dayFacts(chart, moment, { ...loc, timing: true, modern: s.modern }), [chart, moment.getTime(), s.modern, loc.lat, loc.lng, loc.tz]);
  // Voor een andere dag tellen alle uren vanaf zonsopkomst; voor vandaag alleen wat nog komt.
  const r = buildReport(f, offset === 0 ? moment : f.hours?.sunrise ?? moment);
  // Alle uren van de kalenderdag, ook die al voorbij zijn, om aan het eind van de dag terug te kijken.
  const allHours = useMemo(() => {
    const g = dayFacts(chart, new Date(startOfDay(moment, loc.tz).getTime() + 60000), { ...loc, timing: false, modern: false });
    const label = new Map(g.marks.map((m) => [m.start.getTime(), m]));
    // Alles wat de kalenderdag raakt, dus ook het nachtuur dat voor middernacht begon en nog loopt.
    const [y, m, d] = f.key.split('-').map(Number), sod = zonedToUtc(y, m, d, 0, 0, loc.tz).getTime(), eod = zonedToUtc(y, m, d + 1, 0, 0, loc.tz).getTime();
    return (g.hours?.hours ?? []).filter((h) => h.end.getTime() > sod && h.start.getTime() < eod).map((h) => ({ ...h, mark: label.get(h.start.getTime()), early: h.start.getTime() < sod }));
  }, [chart, f.key, loc.lat, loc.lng, loc.tz]);
  // In de hoofdlijst de uren waarin je wakker bent; de nachturen voor zessen staan in de volledige lijst.
  const marked = allHours.filter((h) => h.mark && !h.early && parts(h.start, loc.tz).h >= 5);
  const when = (h: { start: Date; end: Date }) => (offset < 0 || (offset === 0 && h.end.getTime() <= now.getTime()) ? 'voorbij' : offset === 0 && h.start.getTime() <= now.getTime() ? 'nu' : '');
  // Voor een andere dag dan vandaag: 'vandaag' in de teksten wordt 'die dag'.
  const say = (t: string) => (offset === 0 ? t : t.replace(/\bVandaag\b/g, 'Die dag').replace(/\bvandaag\b/g, 'die dag').replace('Niets wat niet tot morgen kan wachten.', 'Niets wat niet een dag kon wachten.').replace(/\bDeze weken\b/g, 'In die weken').replace(/\bdeze weken\b/g, 'in die weken').replace(/\bdeze maand\b/g, 'die maand').replace(/ nu /g, ' dan '));
  const wd = f.hours ? DAY_RULER.indexOf(f.hours.dayRuler) : parts(moment, loc.tz).weekday;

  const [reading, setReading] = useState<Reading | null>(null);
  useEffect(() => {
    let live = true; setReading(null);
    if (!s.aiReading || offset > 0 || !p.readingCode || s.modern) return;
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}reports/${f.key}.json`, { cache: 'no-cache' });
        if (!res.ok) return;
        const data = (await res.json()) as Reading;
        if (live && data.profile === p.readingCode && Array.isArray(data.paragraphs)) setReading(data);
      } catch { /* geen verbinding of geen lezing: het rapport uit vaste regels volstaat */ }
    })();
    return () => { live = false; };
  }, [f.key, s.aiReading, offset, p.id, p.readingCode, s.modern]);

  const maxAbs = Math.max(0.6, ...week.map((d) => Math.abs(d.score)));
  const best = week.reduce((a, b) => (b.score > a.score ? b : a)), worst = week.reduce((a, b) => (b.score < a.score ? b : a));
  const yearTopic = f.prof.yearHouse ? PLACES[f.prof.yearHouse - 1].topic : NATURE[f.prof.yearLord];
  const fb = s.feedback[p.id] ?? {}, counts = Object.values(fb);
  const rate = (v: Feedback) => setState((st) => ({ feedback: { ...st.feedback, [p.id]: { ...(st.feedback[p.id] ?? {}), [f.key]: v } } }));

  // De rij is breder dan het scherm: schuif de gekozen knop in beeld.
  const segRef = useRef<HTMLDivElement>(null);
  useEffect(() => { segRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }, [view]);
  const seg = (<>
    <Leeswijze s={s} />
    <div className="seg scroll" role="group" aria-label="Onderdeel" ref={segRef}>
      {(['dag', 'standen', 'periodes', 'maand', 'jaar', 'jaren', 'maan', 'liefde'] as const).map((v) => <button key={v} className={view === v ? 'on' : ''} aria-pressed={view === v} onClick={() => { setView(v); window.scrollTo(0, 0); }}>{v === 'dag' ? 'Dag' : v === 'standen' ? 'Standen' : v === 'periodes' ? 'Periodes' : v === 'maand' ? 'Maand' : v === 'jaar' ? 'Jaar' : v === 'jaren' ? 'Jaren' : v === 'maan' ? 'Maan' : 'Liefde'}</button>)}
    </div>
  </>);
  if (view === 'periodes') return <>{seg}<Periodes chart={chart} now={now} tz={loc.tz} modern={s.modern} /></>;
  if (view === 'maand' && s.modern) return <>{seg}<ModernMaand chart={chart} now={now} tz={loc.tz} onPick={(i) => { setOffset(i); setView('dag'); window.scrollTo(0, 0); }} /></>;
  if (view === 'maand') return <>{seg}<Maand chart={chart} loc={loc} now={now} days={days} onPick={(i) => { setOffset(i); setView('dag'); window.scrollTo(0, 0); }} /></>;
  if (view === 'jaar') return <>{seg}{s.modern ? <ModernJaar chart={chart} now={now} /> : <Jaar chart={chart} now={now} />}</>;
  if (view === 'jaren' && s.modern) return <>{seg}<ModernJaren chart={chart} now={now} tz={loc.tz} /></>;
  if (view === 'jaren') return <>{seg}<Jaren chart={chart} now={now} /></>;
  if (view === 'liefde' && s.modern) return <>{seg}<ModernLiefde chart={chart} now={now} tz={loc.tz} direct={s.direct} /></>;
  if (view === 'liefde') return <>{seg}<Liefde chart={chart} now={now} direct={s.direct} today={<LiefdeDag chart={chart} f={dayFacts(chart, now, { ...loc, timing: false, modern: false })} moment={now} isToday direct={s.direct} hideTransits />} /></>;
  if (view === 'maan') return <>{seg}<Maan chart={chart} now={now} tz={loc.tz} modern={s.modern} /></>;

  const dayNav = (<>
        <div className="daynav">
          <button className="link" disabled={f.key <= p.date} onClick={() => setOffset(offset - 1)}>Vorige dag</button>
          {offset !== 0 && <button className="link" onClick={() => setOffset(0)}>Naar vandaag</button>}
          <button className="link" disabled={f.key >= '2200-12-31'} onClick={() => setOffset(offset + 1)}>Volgende dag</button>
        </div>
        <div className="field datepick">
          <label htmlFor="kiesdag">Kies een datum</label>
          <input id="kiesdag" type="date" min={p.date} max="2200-12-31" value={draft || f.key}
            onChange={(e) => { const v = e.target.value; setDraft(v); if (/^\d{4}-\d{2}-\d{2}$/.test(v) && v >= p.date && v <= '2200-12-31') setPick(v === dayKey(now, loc.tz) ? null : v); }}
            onBlur={() => setDraft('')} />
        </div>
  </>);
  if (view === 'standen') return <>{seg}<Standen chart={chart} now={moment} modern={s.modern} isToday={offset === 0} nav={dayNav} tz={loc.tz} /></>;
  const moonPlace = houseOf(chart, lon('moon', moment));
  const life = offset === 0 ? <NuInJeLeven chart={chart} now={now} tz={loc.tz} modern={s.modern} onMore={() => { setView('periodes'); window.scrollTo(0, 0); }} /> : null;
  if (s.modern) return <>{seg}<ModernDag chart={chart} moment={moment} isToday={offset === 0} tz={loc.tz} nav={dayNav} />{life}<Fold big hint="Open" title={<span className="col"><span>Liefde en lust {offset === 0 ? 'vandaag' : 'op deze dag'}</span><span className="mute small">Eén van de thema's; tik om te lezen.</span></span>}><LiefdeDag chart={chart} f={f} moment={moment} isToday={offset === 0} direct={s.direct} bare onMore={() => { setView('liefde'); window.scrollTo(0, 0); }} /></Fold></>;

  return (
    <>
      {seg}
      <header className="head">
        <Eyebrow>{r.dateLine} · {DAY_OF[wd]}</Eyebrow>
        <h1>{say(r.headline)}</h1>
        <p className="mute">{say(r.sub)}</p>
        {dayNav}
      </header>

      <Card tone="gold">
        <Eyebrow>{offset === 0 ? 'Vandaag in het kort' : offset < 0 ? 'Terugblik op deze dag' : 'Deze dag in het kort'} · {r.verdictLabel}</Eyebrow>
        <div className="kort"><span className="gold">Gunstig voor</span><span>{say(r.goodFor)}</span></div>
        <div className="kort"><span className="warn">Pas op met</span><span>{say(r.watchOut)}</span></div>
        <div className="kort"><span className="gold">Beste moment</span><span>{say(r.bestMoment)}</span></div>
        {r.theseWeeks && <div className="kort"><span className="mute">Achtergrond</span><span>{r.theseWeeks}</span></div>}
      </Card>

      <Card>
        <Eyebrow>Toelichting</Eyebrow>
        {narrative(f, offset === 0 ? moment : f.hours?.sunrise ?? moment, offset === 0).map((t, i) => <p key={i}>{say(t)}</p>)}
        <Src>Uitgeschreven uit de regels van deze dag; de onderbouwing per regel staat verderop.</Src>
      </Card>

      <MaanVandaag moment={moment} isToday={offset === 0} house={moonPlace} area={moonPlace ? placeFull(moonPlace) : null} modern={false} />
      {life}<Fold big hint="Open" title={<span className="col"><span>Liefde en lust {offset === 0 ? 'vandaag' : 'op deze dag'}</span><span className="mute small">Eén van de thema's; tik om te lezen.</span></span>}><LiefdeDag chart={chart} f={f} moment={moment} isToday={offset === 0} direct={s.direct} bare onMore={() => { setView('liefde'); window.scrollTo(0, 0); }} /></Fold>

      {reading && (
        <Card>
          <Eyebrow>Ochtendlezing</Eyebrow>
          {reading.title && <p className="lead">{reading.title}</p>}
          {reading.paragraphs.map((t, i) => <p key={i}>{t}</p>)}
          <Src>Geschreven door Claude{reading.generatedAt ? ` om ${clock(new Date(reading.generatedAt), loc.tz)}` : ''}, op basis van de regels hieronder.</Src>
        </Card>
      )}

      <section className="stack">
        <h2>De komende zeven dagen</h2>
        <Card>
          <div className="week" role="group" aria-label="Zeven dagen vooruit">
            {week.map((d, i) => {
              const h = Math.max(6, Math.round((Math.abs(d.score) / maxAbs) * 44));
              const tone = d.verdict === 'rustig' ? 'mute' : d.score >= 0 ? 'gold' : 'warn';
              return (
                <button key={i} className={`weekday ${i === offset ? 'on' : ''}`} onClick={() => setOffset(i)} aria-pressed={i === offset}
                  aria-label={`${WEEKDAYS[parts(d.date, loc.tz).weekday]} ${fmtShort(d.date, loc.tz)}: ${d.verdict}`}>
                  <span className="weekbar"><span className={tone} style={{ height: h }} /></span>
                  <span className="weekname">{i === 0 ? 'nu' : WEEKDAYS[parts(d.date, loc.tz).weekday].slice(0, 2).toLowerCase()}</span>
                </button>
              );
            })}
          </div>
          <p className="mute small">
            {best.verdict === 'gunstig' ? `Sterkste dag: ${WEEKDAYS[parts(best.date, loc.tz).weekday].toLowerCase()} ${fmtShort(best.date, loc.tz)}${best.topic ? `, voor ${best.topic}` : ''}. ` : 'Geen uitgesproken sterke dag deze week. '}
            {worst.verdict === 'lastig' ? `Lastigste dag: ${WEEKDAYS[parts(worst.date, loc.tz).weekday].toLowerCase()} ${fmtShort(worst.date, loc.tz)}.` : ''}
            {' '}Tik op een dag om hem te bekijken.
          </p>
        </Card>
      </section>

      {allHours.length > 0 && (
        <section className="stack">
          <h2>Gunstige en ongunstige uren</h2>
          <Card>
            {marked.length === 0 && <p className="mute">Deze dag heeft geen uitgesproken gunstige of ongunstige uren.</p>}
            {marked.map((h, i) => (
              <div className={`hour ${when(h)}`} key={i}>
                <span className="col"><span className="num">{clock(h.start, loc.tz)} – {clock(h.end, loc.tz)}</span>{when(h) && <span className={`small ${when(h) === 'nu' ? 'gold' : 'mute'}`}>{when(h)}</span>}</span>
                <span className="col"><strong className={h.mark!.label === 'Best' || h.mark!.label === 'Goed' ? 'gold' : 'warn'}>{h.mark!.label}</strong><span className="mute">{h.mark!.note}</span></span>
              </div>
            ))}
            <p className="mute small">{offset > 0 ? 'Alle uren van deze dag.' : 'Uren die voorbij zijn blijven staan, zodat je aan het eind van de dag kunt terugkijken. De nachturen staan in de volledige lijst hieronder.'}</p>
            <Src>{SOURCES.hours}{s.here ? '' : ` · berekend voor ${p.place}`}</Src>
          </Card>
          <Fold title="Alle uren van deze dag" hint="Open of sluit">
            {allHours.map((h, i) => (
              <div className={`hour ${when(h)}`} key={i}>
                <span className="col"><span className="num">{clock(h.start, loc.tz)} – {clock(h.end, loc.tz)}</span>{when(h) && <span className={`small ${when(h) === 'nu' ? 'gold' : 'mute'}`}>{when(h)}</span>}</span>
                <span className="col"><strong className={!h.mark ? '' : h.mark.label === 'Best' || h.mark.label === 'Goed' ? 'gold' : 'warn'}>{NAME[h.ruler]} · {h.mark?.label ?? 'Neutraal'}</strong><span className="mute small">{h.isDay ? 'daguur' : 'nachtuur'}</span></span>
              </div>
            ))}
          </Fold>
        </section>
      )}

      <section className="stack">
        <h2>Waar dit op gebaseerd is</h2>
        <p className="mute">Tik op een regel voor de uitleg, de sterkte en de bron.</p>
        <Fold title={`Dit jaar draait om ${yearTopic}`}>
          <p className="mute">Je bent {f.prof.age}. Elk levensjaar schuift één teken op; dit jaar valt op {SIGNS[f.prof.yearSign]}{f.prof.yearHouse ? `, je ${f.prof.yearHouse}e plaats` : ''}. {THE_CAP(f.prof.yearLord)} bestuurt dat teken en is dus de planeet van je jaar, tot {fmtShort(f.prof.yearEnd, p.tz)}. Deze maand ({fmtShort(f.prof.monthStart, p.tz)} – {fmtShort(f.prof.monthEnd, p.tz)}) ligt de nadruk op {f.prof.monthHouse ? PLACES[f.prof.monthHouse - 1].topic : NATURE[f.prof.monthLord]}, met {THE(f.prof.monthLord)} als planeet van de maand.</p>
          <Src>{SOURCES.profection}</Src>
        </Fold>
        {f.items.map((it) => <ItemFold key={it.key} it={{ ...it, plain: say(it.plain) }} now={moment} />)}
        <p className="mute small">De Maan: {SIGNS[signOf(f.moon.lon)]}, {MOON_PHASE(f.moon.phase)}.</p>
      </section>

      {offset <= 0 && (
        <Card>
          <Eyebrow>{offset === 0 ? 'Klopte het rapport van vandaag?' : 'Klopte het rapport van deze dag?'}</Eyebrow>
          <div className="btnrow">
            {(['ja', 'deels', 'nee'] as Feedback[]).map((v) => (
              <button key={v} className={`btn ${fb[f.key] === v ? 'on' : ''}`} aria-pressed={fb[f.key] === v} onClick={() => rate(v)}>{v === 'ja' ? 'Ja' : v === 'deels' ? 'Deels' : 'Nee'}</button>
            ))}
          </div>
          <p className="mute small">
            {counts.length === 0 ? (offset === 0 ? 'Vul dit aan het eind van de dag in. Zo zie je zelf of de traditie voor jou klopt.' : 'Zo zie je zelf of de traditie voor jou klopt.')
              : `Tot nu toe: ${counts.filter((x) => x === 'ja').length} keer ja, ${counts.filter((x) => x === 'deels').length} keer deels, ${counts.filter((x) => x === 'nee').length} keer nee, over ${counts.length} ${counts.length === 1 ? 'dag' : 'dagen'}.`}
          </p>
        </Card>
      )}

      <button className="btn wide" onClick={() => go('radix')}>Bekijk mijn geboortehoroscoop</button>
      <p className="mute small">Dit is astrologische overlevering: geen bewezen voorspelling en geen medisch, financieel of juridisch advies.</p>
    </>
  );
}

function ItemFold({ it, now }: { it: Item; now: Date }) {
  const tone = it.quality === 'good' ? 'gold' : it.quality === 'bad' ? 'warn' : 'mute';
  const t = timingLine(it, now);
  return (
    <Fold title={<><span className={`dot ${tone}`} aria-hidden="true" />{it.plain}</>}>
      {it.strength !== undefined && <Bar value={it.strength} tone={tone} />}
      {t && <p className="small">{t}</p>}
      {it.background && <p className="small mute">Achtergrond van deze weken, niet alleen van vandaag.</p>}
      <p className="mute">{it.why}</p>
      <Src>{it.source}</Src>
    </Fold>
  );
}
