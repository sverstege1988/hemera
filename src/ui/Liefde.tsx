import { useMemo } from 'react';
import type { Chart } from '../core/chart';
import { loveView } from '../core/love';
import { SIGNS, fmtLon } from '../core/zodiac';
import { NAME, THE, THE_CAP, placeFull } from '../texts/nl';
import { dayKey, parts } from '../core/tz';
import { Card, Eyebrow, Src } from './common';
import { EventList, fmtY } from './Vooruit';

const RATE = { gunstig: 'staat er sterk voor', gemengd: 'staat er gemiddeld voor', zwaar: 'heeft het zwaar' };
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' en ' + xs[xs.length - 1]);
const VM: Record<string, string> = {
  '0': 'Venus en Mars staan in hetzelfde teken. De overlevering verbindt die twee samen met hartstocht en snel ontvlammen, en met onrust en rivaliteit in relaties.',
  '60': 'Venus en Mars staan in tekens die elkaar steunen. De overlevering verbindt die twee samen met hartstocht; een soepel aspect geldt als de mildere vorm.',
  '120': 'Venus en Mars staan in tekens die elkaar steunen. De overlevering verbindt die twee samen met hartstocht; een soepel aspect geldt als de mildere vorm.',
  '90': 'Venus en Mars staan gespannen op elkaar. De overlevering verbindt die twee samen met hartstocht en met onrust in relaties; een gespannen aspect geldt als de scherpere vorm.',
  '180': 'Venus en Mars staan tegenover elkaar. De overlevering verbindt die twee samen met hartstocht en met onrust in relaties; een gespannen aspect geldt als de scherpere vorm.',
  'null': 'Venus en Mars staan in tekens die elkaar niet zien. De bronnen geven voor die stand geen gezamenlijke duiding.',
};
const YEAR_NOTE = { gunstig: 'heeft bij jou de wind mee', gemengd: 'staat er bij jou gemiddeld voor', zwaar: 'heeft het bij jou zwaar, dus reken op inzet' };

export function Liefde({ chart, now }: { chart: Chart; now: Date }) {
  const tz = chart.profile.tz, key = dayKey(now, tz);
  const L = useMemo(() => loveView(chart, now, key), [chart, key]);
  const place = (h: number | null) => (h ? `je ${h}e plaats: ${placeFull(h)}` : '');
  const venusRules7 = L.seventh?.lord === 'venus';

  return (
    <>
      <header className="head">
        <Eyebrow>Liefde</Eyebrow>
        <h1>Venus {RATE[L.venus.rating]}</h1>
        <p className="mute">Liefde als gevoel hoort klassiek bij Venus, een vaste partner bij de zevende plaats, en verlangen bij Venus samen met Mars en het Lot van Eros.</p>
      </header>

      <Card tone="gold">
        <Eyebrow>Venus in je geboortehoroscoop</Eyebrow>
        <p>Venus staat in {SIGNS[L.venus.sign]}{L.venus.house ? `, ${place(L.venus.house)}` : ''}. Zij {list(L.venus.reasons) || 'heeft geen bijzondere steun of hinder'}.</p>
        {L.venus.retro && <p className="mute">Zij liep bij je geboorte terug. Klassiek geldt dat als een verzwakking: wat Venus geeft komt trager of met een omweg.</p>}
        <Src>Venus als aanduider van liefde en genoegen · Ptolemaeus, Tetrabiblos IV.5; Dorotheus, Carmen II</Src>
      </Card>

      {L.now.length > 0 && <Card><Eyebrow>Nu aan de beurt</Eyebrow>{L.now.map((t, i) => <p key={i}>{t}</p>)}<p className="mute small">In zo'n periode weegt alles rond liefde en relaties zwaarder dan anders.</p></Card>}

      <section className="stack">
        <h2>Verlangen en seks</h2>
        <Card>
          <p>{VM[String(L.venusMars)]}</p>
          <p className="mute small">Het achtste huis als huis van seks is een moderne lezing; klassiek gaat die plaats over dood en erfenis.</p>
          <Src>Venus met Mars · Valens, Anthologieën I.19; Ptolemaeus, Tetrabiblos IV.5. De bronnen schrijven per geslacht; de app past ze op iedereen gelijk toe.</Src>
        </Card>
        {L.eros && (
          <Card>
            <Eyebrow>Lot van Eros · {fmtLon(L.eros.lon, false)}</Eyebrow>
            <p>Paulus noemt dit het lot van verlangens uit eigen keuze, en van vriendschap en gunst. Het valt in {place(L.eros.house)}; {THE(L.eros.lord)} bestuurt het.</p>
            <p className="mute small">Dat de plaats laat zien waar dat verlangen naar uitgaat, is een afleiding van de app.</p>
            <Src>Lot van Eros · Paulus Alexandrinus, Inleiding, over de zeven loten. Valens rekent het anders, van Fortuin naar Daimon.</Src>
          </Card>
        )}
      </section>

      {L.seventh && (
        <section className="stack">
          <h2>Een vaste partner</h2>
          <Card>
            <p>Je zevende plaats is {SIGNS[L.seventh.sign]}. {L.seventh.planets.length ? `Daar ${L.seventh.planets.length === 1 ? 'staat' : 'staan'} ${list(L.seventh.planets.map((p) => NAME[p]))}.` : 'Er staan geen planeten in.'}</p>
            {venusRules7 ? <p>Venus bestuurt die plaats; hierboven staat hoe zij ervoor staat.</p> : <p>{THE_CAP(L.seventh.lord)} bestuurt die plaats, staat in {place(L.seventh.lordHouse)} en {RATE[L.seventh.rating]}. {L.seventh.reasons.map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join('; ')}.</p>}
            <Src>De zevende plaats en haar heer · Dorotheus, Carmen II (over het huwelijk)</Src>
          </Card>
        </section>
      )}

      <section className="stack">
        <h2>Wanneer staat liefde vooraan</h2>
        <p className="mute">De jaren waarin Venus of de zevende plaats aan de beurt is, of waarin Jupiter erdoorheen loopt. De methode zet het onderwerp dan vooraan; of het meezit hangt af van de planeet die het jaar voert. Het is geen belofte dat er iemand komt of blijft.</p>
        <Card>
          {L.years.length === 0 && <p className="mute">In de komende twaalf jaar staat liefde in geen enkel jaar uitgesproken vooraan.</p>}
          {L.years.map((y) => (
            <div className={`mrow ${y.current ? 'on' : ''}`} key={y.age}>
              <span className="mute small num">{parts(y.start, tz).y}–{parts(y.end, tz).y}<br />{y.age} jaar</span>
              <span className="col"><strong>{y.current ? 'Dit jaar' : `Vanaf ${fmtY(y.start, tz)}`}</strong>{y.reasons.map((r, i) => <span className="mute small" key={i}>{r}.</span>)}<span className="small">{THE_CAP(y.lord)} voert dit jaar en {YEAR_NOTE[y.rating]}.</span></span>
            </div>
          ))}
          <Src>Jaarprofectie · Valens, Anthologieën IV. Dat de doorgang van Jupiter hier meetelt, is een toepassing van de app.</Src>
        </Card>
      </section>

      <section className="stack">
        <h2>De komende twaalf maanden</h2>
        <p className="mute">Doorgangen over je geboorte-Venus{venusRules7 ? ', die ook je zevende plaats bestuurt' : L.seventh ? ` en over ${THE(L.seventh.lord)}, de planeet van je zevende plaats` : ''}{L.seventh ? ', en de perioden waarin Venus of Jupiter in je zevende plaats staat' : ''}.</p>
        <EventList events={L.events} now={now} tz={tz} withYear />
      </section>
      {!chart.timeKnown && <p className="mute small">Zonder geboortetijd ontbreken de zevende plaats en het Lot van Eros; die hangen af van de ascendant.</p>}
      <p className="mute small">Dit is astrologische overlevering: geen bewezen voorspelling en geen relatieadvies.</p>
    </>
  );
}
