import { useMemo } from 'react';
import type { Chart } from '../core/chart';
import type { DayFacts } from '../core/day';
import { loveDay } from '../core/love';
import { DAY_TONE, MOON_VENUS, MOON_MARS, MOON_TO, STIL_MET, feelNow } from '../texts/love';
import { moonNext } from '../core/aspects';
import { NAME } from '../texts/nl';
import { timingLine } from '../report';
import { clock, parts, dayKey, zonedToUtc } from '../core/tz';
import { Card, Eyebrow, Bar, Src } from './common';

/** Liefde en lust op één dag: voor vandaag, of voor de dag die is opgeslagen. */
export function LiefdeDag({ chart, f, moment, isToday, direct, onMore, hideTransits, bare }: { chart: Chart; f: DayFacts; moment: Date; isToday: boolean; direct: boolean; onMore?: () => void; hideTransits?: boolean; bare?: boolean }) {
  const [y, mo, d] = f.key.split('-').map(Number);
  const dayEnd = zonedToUtc(y, mo, d + 1, 0, 0, f.tz);
  const L = useMemo(() => {
    // Loop de kalenderdag af (vandaag vanaf nu, een andere dag vanaf zes uur) tot de Maan Venus of Mars bereikt.
    let t = isToday ? moment : zonedToUtc(y, mo, d, 6, 0, f.tz), hit: ReturnType<typeof moonNext>['next'] = null;
    for (let guard = 0; guard < 12 && t.getTime() < dayEnd.getTime(); guard++) {
      const n = moonNext(t).next;
      if (!n || n.at.getTime() >= dayEnd.getTime()) break;
      if (n.planet === 'venus' || n.planet === 'mars') { hit = n; break; }
      t = new Date(n.at.getTime() + 60000);
    }
    return loveDay(chart, moment, f.moon.sign, hit, dayEnd);
  }, [chart, moment.getTime(), f.key]);
  const moonLeaves = f.moon.leavesSignAt.getTime() < dayEnd.getTime() && f.moon.leavesSignAt.getTime() > moment.getTime() ? ` Tot ${clock(f.moon.leavesSignAt, f.tz)}.` : '';
  const v = direct ? 'direct' : 'warm';
  // Op een andere dag dan vandaag: 'vandaag' wordt 'die dag'.
  const say = (t: string) => (isToday ? t : t.replace(/\bvandaag\b/g, 'die dag').replace(/\bVandaag\b/g, 'Die dag'));
  // De uren van Venus en Mars op deze kalenderdag, vanaf zes uur 's ochtends; voor vandaag alleen wat nog komt.
  const hours = f.marks.filter((m) => (m.ruler === 'venus' || m.ruler === 'mars') && dayKey(m.start, f.tz) === f.key && parts(m.start, f.tz).h >= 6 && (!isToday || m.end.getTime() > moment.getTime()));
  const venusHour = hours.find((m) => m.ruler === 'venus'), marsHour = hours.find((m) => m.ruler === 'mars');

  // Wat de toon van de dag draagt staat voorop; wat ertegenin gaat komt daarna, zodat de kaart zichzelf niet tegenspreekt.
  const lines: { text: string; hard: boolean; fire?: boolean; at?: Date }[] = [];
  if (L.moonVenus) lines.push({ text: say(MOON_VENUS[L.moonVenus][v]) + moonLeaves, hard: L.moonVenus === 'hard' });
  if (L.moonMars) lines.push({ text: say(MOON_MARS[L.moonMars][v]) + moonLeaves, hard: L.moonMars === 'hard', fire: true });
  if (L.moonTo) lines.push({ text: say(MOON_TO[L.moonTo.planet][L.moonTo.hard ? 'hard' : 'soft'][v]).replace(/^En de/, 'De'), hard: L.moonTo.hard, fire: L.moonTo.planet === 'mars', at: L.moonTo.at });
  // Bij een vurige dag hoort alles wat over Mars gaat bij de toon, ook als het schuurt.
  const fits = (l: { hard: boolean; fire?: boolean }) => L.tone === 'stil' || (L.tone === 'gespannen' ? l.hard : L.tone === 'vurig' ? !l.hard || !!l.fire : !l.hard);
  const main = lines.filter(fits), other = lines.filter((l) => !fits(l));
  const rows = hideTransits ? [] : L.feelings.slice(0, 3);
  const stilMet = L.tone === 'stil' && (lines.length > 0 || rows.some((x) => x.mover === 'venus' || x.mover === 'mars'));

  const body = (
    <>
      <p className="lead">{DAY_TONE[L.tone].title}</p>
      <p>{say(stilMet ? STIL_MET[v] : DAY_TONE[L.tone][v])}</p>
      {main.map((l, i) => <p key={i}>{l.text}{l.at && <span className="mute small"> Rond {clock(l.at, f.tz)}.</span>}</p>)}
      {rows.map((x, i) => (
        <div className="asp" key={i}>
          <strong>{NAME[x.mover]} op je {x.target === 'eros' ? 'Lot van Eros' : `geboorte-${NAME[x.target]}`} · {x.aspect.kind.name}{x.mover === 'jupiter' || x.mover === 'saturn' ? <span className="mute small"> · toon van deze weken</span> : x.aspect.orb > 1 ? <span className="mute small"> · speelt al dagen</span> : null}</strong>
          <span>{feelNow(x.mover, x.target, x.hard, x.isReturn, direct)}</span>
          <Bar value={x.aspect.strength} tone={x.hard ? 'warn' : 'gold'} />
          <span className="small mute">{timingLine({ strength: x.aspect.strength, applying: x.aspect.applying, exactAt: isToday ? x.aspect.exactAt : undefined, endsAt: isToday ? x.aspect.endsAt : undefined }, moment)}</span>
        </div>
      ))}
      {other.length > 0 && <p className="mute small">Daar staat tegenover:</p>}
      {other.map((l, i) => <p key={i} className="mute">{l.text}{l.at && <span className="small"> Rond {clock(l.at, f.tz)}.</span>}</p>)}
      {(venusHour || marsHour) && (
        <p className="small">
          {venusHour && <>Het uur van Venus, voor tederheid en toenadering: {clock(venusHour.start, f.tz)} – {clock(venusHour.end, f.tz)}. </>}
          {marsHour && <>{chart.timeKnown && chart.contraryMalefic === 'mars' ? 'Het uur van Mars, vuur en een kort lontje' : 'Het uur van Mars, voor vuur'}: {clock(marsHour.start, f.tz)} – {clock(marsHour.end, f.tz)}.</>}
        </p>
      )}
      {onMore && <button className="link" onClick={onMore}>Meer over liefde en lust bij jou</button>}
      <Src>De Maan per teken ten opzichte van je geboorte-Venus en geboorte-Mars, de Maan die naar Venus of Mars toe loopt (Dorotheus, Carmen V), doorgangen binnen 3 graden over je Venus, je Mars en het Lot van Eros, en de planeeturen. Dat deze samen één toon voor de liefde van een dag geven, de toepassing op het Lot van Eros, en de verwoording zijn van de app.</Src>
    </>
  );
  return bare ? body : <Card tone="gold"><Eyebrow>Liefde en lust {isToday ? 'vandaag' : 'op deze dag'}</Eyebrow>{body}</Card>;
}
