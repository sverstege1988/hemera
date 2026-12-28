import { useEffect, useMemo, useState } from 'react';
import type { Chart } from '../core/chart';
import { lifeThemes, type ThemeItem, type Themes } from '../core/themes';
import { THEMES, TONE_LABEL } from '../texts/themes';
import { NAME_M, ON_M } from '../texts/modern';
import { dayKey, parts } from '../core/tz';
import { fmtShort } from '../report';
import { Card, Eyebrow, Fold, Bar, Src } from './common';
import { passPhase } from './Modern';

const fmtY = (d: Date, tz: string) => `${fmtShort(d, tz)} ${parts(d, tz).y}`;
const TONE = { mee: 'gold', tegen: 'warn', open: 'mute' } as const;

export function itemName(it: ThemeItem): string {
  const w = it.what;
  if (w.kind === 'house') return `${NAME_M[w.body]} door je ${w.house}e huis`;
  if (w.kind === 'place') return `${NAME_M[w.body]} door je ${w.house}e plaats`;
  if (w.kind === 'year') return w.next ? `Je volgende levensjaar: ${w.house}e plaats` : `Dit levensjaar: ${w.house}e plaats`;
  const p = w.pass;
  return p.mover === p.target && p.kind.angle === 0 ? `${NAME_M[p.mover]}-terugkeer` : p.mover === p.target && p.kind.angle === 180 ? `${NAME_M[p.mover]}-oppositie` : `${NAME_M[p.mover]} ${p.kind.name} ${ON_M(p.target)}`;
}
export function itemWhen(it: ThemeItem, tz: string, now: Date): string {
  const span_ = (r: { start: Date | null; end: Date | null }) => `${r.start ? fmtY(r.start, tz) : 'nu'} – ${r.end ? fmtY(r.end, tz) : 'na deze twee jaar'}`;
  // Een doorgang in rondes staat tussendoor buiten de marge: toon de rondes, niet één lange periode.
  const later = it.what.kind === 'pass' ? it.what.pass.rounds.filter((r) => r.start && r.start.getTime() > now.getTime()) : [];
  if (it.active) return `${it.end ? `Speelt nu, tot ongeveer ${fmtY(it.end, tz)}` : 'Speelt nu en loopt nog door na deze twee jaar'}${later.length ? `; komt terug: ${later.map(span_).join(' en ')}` : ''}`;
  if (later.length > 1) return `In rondes: ${later.map(span_).join(', ')}`;
  return `Vanaf ongeveer ${fmtY(it.start!, tz)}${it.end ? ` tot ${fmtY(it.end, tz)}` : ', en loopt daarna door'}`;
}
function why(it: ThemeItem, tz: string): string {
  const w = it.what;
  if (w.kind === 'house') return `Waarom: ${NAME_M[w.body]} is een trage planeet en kleurt een levensgebied zolang hij door dat huis loopt. Huizen volgens Placidus.`;
  if (w.kind === 'place') return `Waarom: ${NAME_M[w.body]} loopt door het teken dat bij jou de ${w.house}e plaats is, geteld in hele tekens vanaf je rijzende teken. Jupiter steunt de plaats waar hij loopt, Saturnus drukt erop.`;
  if (it.source === 'klassiek' && w.kind === 'pass') { const p = w.pass; return `Waarom: ${NAME_M[p.mover]} maakt een ${p.kind.name} met je geboorte-${NAME_M[p.target]} binnen drie graden. ${p.exact.length > 1 ? `Het wordt ${p.exact.length} keer exact (${p.exact.map((d) => fmtY(d, tz)).join(', ')}).` : p.exact.length === 1 ? `Exact rond ${fmtY(p.exact[0], tz)}; dan is het het sterkst.` : 'Het is al exact geweest en neemt af.'}`.replace('geboorte-ascendant', 'ascendant'); }
  if (w.kind === 'year') return 'Waarom: in de klassieke leeswijze schuift je jaar elke verjaardag één plaats op vanaf je rijzende teken. De plaats waar het staat is het onderwerp van dat levensjaar.';
  const p = w.pass, core = p.target === 'sun' || p.target === 'moon' || p.target === 'asc' || p.target === 'mc';
  return `Waarom: ${NAME_M[p.mover]} is een trage planeet en raakt ${p.mover === p.target ? 'zijn eigen geboortestand' : ON_M(p.target)} tot op anderhalve graad${core ? ', een kernpunt van je horoscoop' : ''}. ${p.exact.length > 1 ? `Het wordt ${p.exact.length} keer exact (${p.exact.map((d) => fmtY(d, tz)).join(', ')}): het thema komt in rondes terug.` : p.exact.length === 1 ? `Exact rond ${fmtY(p.exact[0], tz)}; dan is het het sterkst.` : 'Het is al exact geweest en ebt nu weg.'}`;
}

function Item({ it, tz, now }: { it: ThemeItem; tz: string; now: Date }) {
  const text = it.what.kind === 'year' && it.what.next ? it.text.replace(/^Je jaar staat in/, 'Vanaf je verjaardag staat je jaar in').replace(/dit levensjaar/g, 'dat levensjaar') : it.text;
  return (
    <div className="asp">
      <strong><span className={`dot ${TONE[it.tone]}`} aria-hidden="true" />{itemName(it)}</strong>
      <span>{text}</span>
      <span className="small">{itemWhen(it, tz, now)} · {TONE_LABEL[it.tone]}</span>
      <Bar value={Math.min(1, it.weight)} tone={TONE[it.tone]} />
      <span className="small"><strong>{it.what.kind === 'pass' ? passPhase(it.what.pass, now, tz) : it.active ? 'Weegt de hele periode even zwaar: er is geen exact moment.' : 'Nog niet begonnen.'}</strong></span>
      <span className="mute small">{why(it, tz)}</span>
    </div>
  );
}

/** Wat er nu het sterkst speelt, voor op het dagscherm. */
export function NuInJeLeven({ chart, now, tz, onMore, modern }: { chart: Chart; now: Date; tz: string; onMore: () => void; modern: boolean }) {
  const key = dayKey(now, tz);
  // Pas na de eerste weergave uitrekenen, zodat het dagscherm er niet op wacht.
  const [T, setT] = useState<Themes | null>(null);
  useEffect(() => { setT(null); const id = setTimeout(() => setT(lifeThemes(chart, now, key)), 0); return () => clearTimeout(id); }, [chart, key]);
  // Een doorgang die al exact is geweest en uitdooft weegt lichter dan een die nog komt.
  const fade = (x: ThemeItem) => (x.what.kind === 'pass' && !x.what.pass.exact.some((d) => d.getTime() > now.getTime() && (!x.end || d.getTime() <= x.end.getTime())) ? 0.4 : 1);
  // Per thema alleen de zwaarste regel, zodat de kaart het spectrum toont en niet drie keer hetzelfde.
  const seen = new Set<string>(), top = (T?.items ?? []).filter((x) => x.active && x.source === (modern ? 'modern' : 'klassiek')).sort((a, b) => b.weight * fade(b) - a.weight * fade(a)).filter((x) => (seen.has(x.theme) ? false : (seen.add(x.theme), true))).slice(0, 4);
  return (
    <Card>
      <Eyebrow tone={modern ? 'mod' : undefined}>Wat er nu in je leven speelt · {modern ? 'modern' : 'klassiek'}</Eyebrow>
      {!T && <p className="mute">Wordt berekend…</p>}
      {T && top.length === 0 && <p className="mute">{chart.timeKnown ? 'Er loopt nu geen grote periode in de lange lijnen.' : 'Zonder geboortetijd is hier weinig over te zeggen: de huizen, je ascendant, je midhemel en je Maan ontbreken.'}</p>}
      {top.map((it, i) => <div className={`kort${i === 0 ? ' first' : ''}`} key={i}><span className={TONE[it.tone]}>{THEMES.find((t) => t.key === it.theme)!.title}</span><span>{it.text} <span className="mute small">{itemName(it)}. {it.end ? `Deze stand loopt tot ongeveer ${fmtY(it.end, tz)}.` : 'Deze stand loopt nog lang door.'}</span></span></div>)}
      {top.some((x) => x.tone === 'tegen') && <p className="mute small">Dit is een duiding, geen bewezen voorspelling. Drukt iets zwaar op je dagen? Praat erover met iemand die je vertrouwt of met je huisarts.</p>}
      <button className="link" onClick={onMore}>Alle periodes en waarom</button>
    </Card>
  );
}

export function Periodes({ chart, now, tz, modern }: { chart: Chart; now: Date; tz: string; modern: boolean }) {
  const key = dayKey(now, tz);
  const all = useMemo(() => lifeThemes(chart, now, key), [chart, key]);
  const T = { items: all.items.filter((x) => x.source === (modern ? 'modern' : 'klassiek')) };
  const groups = THEMES.map((th) => ({ th, items: T.items.filter((x) => x.theme === th.key) }))
    .sort((a, b) => Number(b.items.some((x) => x.active)) - Number(a.items.some((x) => x.active)) || Number(b.items.length > 0) - Number(a.items.length > 0));
  const active = T.items.filter((x) => x.active);
  const with_ = active.filter((x) => x.tone === 'mee').length, against = active.filter((x) => x.tone === 'tegen').length;

  const open = active.length - with_ - against;
  const nowParts = [with_ ? `${with_} ${with_ === 1 ? 'gaat' : 'gaan'} met je mee` : '', against ? `${against} ${against === 1 ? 'vraagt' : 'vragen'} iets van je` : '', open ? `${open} ${open === 1 ? 'kan' : 'kunnen'} beide kanten op` : ''].filter(Boolean);

  return (
    <>
      <header className="head">
        <Eyebrow tone={modern ? 'mod' : undefined}>Periodes · de komende twee jaar · {modern ? 'modern' : 'klassiek'}</Eyebrow>
        <h1>{active.length === 0 ? (chart.timeKnown ? 'Nu geen grote periode in beeld' : 'Een onvolledig beeld zonder geboortetijd') : against > with_ + 1 ? 'Een tijd die veel van je vraagt' : with_ > against + 1 ? 'Een tijd die met je meegaat' : 'Een tijd met twee kanten'}</h1>
        <p className="mute">De grote lijnen van je leven, per thema: wat er nu speelt, hoe lang het duurt en wat eraan komt. Van succes en nieuw begin tot eenzaamheid en angst.</p>
      </header>

      <Card tone="gold">
        <Eyebrow>Nu</Eyebrow>
        <p>{active.length === 0 ? 'Er loopt op dit moment geen grote periode.' : `Er ${active.length === 1 ? 'loopt nu één periode' : `lopen nu ${active.length} periodes`}: ${nowParts.join(', ')}.`}</p>
        <p className="mute small">{modern ? 'Modern: de trage planeten (Jupiter tot en met Pluto) op de graad over je geboortehoroscoop en door je huizen. Het beschrijft wat er in jou gebeurt.' : 'Klassiek: Jupiter en Saturnus over je geboortestanden en door je plaatsen, en de plaats van je levensjaar. Het beschrijft wat je overkomt, in de stellige taal van de oude bronnen: lees het als overlevering, niet als zekerheid.'} Schakel bovenaan voor de andere lezing. De balk toont hoe zwaar een periode weegt.{!chart.timeKnown ? ' Zonder geboortetijd ontbreken de huizen, je ascendant en je midhemel, en daarmee een groot deel van dit overzicht.' : ''}</p>
      </Card>

      <section className="stack">
        {groups.map(({ th, items }) => {
          const act = items.filter((x) => x.active), next = items.find((x) => !x.active);
          const status = act.length ? 'Speelt nu' : next ? `Vanaf ${fmtY(next.start!, tz)}` : chart.timeKnown ? 'Niet in beeld' : 'Niet te bepalen';
          return (
            <Fold key={th.key} big defaultOpen={act.length > 0} hint={status} title={<span className="col"><span>{th.title}</span><span className="mute small">{th.about}</span></span>}>
              {items.length === 0 && <p className="mute">{!modern && th.key === 'verandering' && chart.timeKnown ? 'De klassieke leer kent weinig aparte tekens voor grote veranderingen: alleen de terugkeer van Saturnus, eens in de dertig jaar, en die valt niet in deze twee jaar. Kijk bij Zware periodes en bij de plaats van je jaar, of schakel bovenaan naar Modern: daar wijzen Uranus en Pluto op keerpunten.' : !chart.timeKnown ? 'Zonder geboortetijd niet goed te bepalen: de huizen, je ascendant, je midhemel, je Maan en de plaats van je jaar ontbreken.' : 'In deze lezing komt voor dit thema de komende twee jaar geen aparte periode naar voren. Dat betekent niet dat er niets gebeurt: alleen dat de standen er in deze leeswijze nu niet op wijzen.'}</p>}
              {items.map((it, i) => <Item key={i} it={it} tz={tz} now={now} />)}
            </Fold>
          );
        })}
      </section>

      <Src>{modern ? 'Doorgangen van Jupiter tot en met Pluto over je geboortestanden en door je huizen (Placidus).' : 'Doorgangen van Jupiter en Saturnus (Dorotheus, Carmen IV) en de jaarprofectie (Valens, Anthologieën IV).'}</Src>
      <p className="mute small">Dit is een duiding, geen bewezen voorspelling: het beschrijft een toon, niet wat er zal gebeuren. Als angst, somberheid of eenzaamheid je dagelijks leven gaan beheersen, praat er dan over met iemand die je vertrouwt of met je huisarts.</p>
    </>
  );
}
