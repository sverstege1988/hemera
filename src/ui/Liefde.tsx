import { useMemo, type ReactNode } from 'react';
import type { Chart } from '../core/chart';
import { loveView } from '../core/love';
import { SIGNS, fmtLon } from '../core/zodiac';
import { NAME, THE, THE_CAP, placeFull } from '../texts/nl';
import { dayKey, parts } from '../core/tz';
import { Card, Eyebrow, Src, Bar } from './common';
import { VENUS_SIGN, VENUS_HOUSE, VENUS_WITH, MARS_ELEMENT, MARS_ELEMENT_DIRECT, VM_DIRECT, MARS_STATE, EROS_LORD, feelNow } from '../texts/love';
import { sayReasons } from '../core/years';
import { timingLine } from '../report';
import { EventList, fmtY } from './Vooruit';

const RATE = { gunstig: 'staat er sterk voor', gemengd: 'staat er gemiddeld voor', zwaar: 'heeft bij jou tegenwind' };
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' en ' + xs[xs.length - 1]);
const VM: Record<string, string> = {
  '0': 'Venus en Mars staan bij jou in hetzelfde teken: wat je liefhebt en wat je opwindt zijn één en hetzelfde. Je ontvlamt in een oogwenk en dan helemaal: je kunt niet half begeren. Liefde zonder lust is voor jou geen liefde, en lust raakt bij jou altijd je hart. De overlevering verbindt dit tweetal met hartstocht, en ook met onrust en rivaliteit in relaties.',
  '60': 'Venus en Mars steunen elkaar: bij jou gaan tederheid en lust hand in hand. Je kunt iemand zacht aanraken en tegelijk willen verslinden. Je vrijt met honger en met liefde, en het een jaagt het ander op. De overlevering noemt dit tweetal hartstochtelijk; het soepele aspect geldt als de mildere vorm.',
  '120': 'Venus en Mars steunen elkaar: bij jou gaan tederheid en lust hand in hand. Je kunt iemand zacht aanraken en tegelijk willen verslinden. Je vrijt met honger en met liefde, en het een jaagt het ander op. De overlevering noemt dit tweetal hartstochtelijk; het soepele aspect geldt als de mildere vorm.',
  '90': 'Venus en Mars staan gespannen op elkaar: wat je liefhebt en wat je opwindt botsen, en juist die wrijving maakt het gloeiend heet. Je wordt aangetrokken door wie je uitdaagt, tegenspreekt, niet zomaar toegeeft. Ruzie en vrijen liggen bij jou een deur van elkaar. De overlevering verbindt dit tweetal met hartstocht en met onrust in relaties; dit is de scherpere vorm.',
  '180': 'Venus en Mars staan tegenover elkaar: je wordt heen en weer getrokken tussen tederheid en rauwe honger. Je zoekt in de ander wat je in jezelf niet bij elkaar krijgt, en de aantrekking is daardoor magnetisch, bijna dwingend. De overlevering verbindt dit tweetal met hartstocht en met onrust in relaties; dit is de scherpere vorm.',
  'null': 'Venus en Mars staan in tekens die elkaar niet zien. Bij jou kunnen liefde en lust los van elkaar leven: je kunt branden van begeerte zonder lief te hebben, en innig liefhebben zonder dat het brandt. Waar ze elkaar wel vinden, is het een ontdekking. De bronnen geven voor deze stand geen gezamenlijke duiding; dit is een afleiding.',
};
const YEAR_NOTE = { gunstig: 'heeft bij jou de wind mee', gemengd: 'staat er bij jou gemiddeld voor', zwaar: 'heeft het bij jou zwaar, dus reken op inzet' };

export function Liefde({ chart, now, direct, today }: { chart: Chart; now: Date; direct: boolean; today?: ReactNode }) {
  const tz = chart.profile.tz, key = dayKey(now, tz);
  const L = useMemo(() => loveView(chart, now, key), [chart, key]);
  const place = (h: number | null) => (h ? `je ${h}e plaats: ${placeFull(h)}` : '');
  const venusRules7 = L.seventh?.lord === 'venus';

  return (
    <>
      <header className="head">
        <Eyebrow>Liefde</Eyebrow>
        <h1>Venus in {SIGNS[L.venus.sign]}</h1>
        <p className="mute">Hoe jij liefhebt, wat je verlangt, en wanneer de liefde bij jou vooraan staat. Geschreven in de woorden van nu; in de kleine letters staat wat uit de oude bronnen komt en wat een duiding van nu is.</p>
      </header>

      {today}

      <Card tone="gold">
        <Eyebrow>Hoe jij liefhebt</Eyebrow>
        <p className="lead">{VENUS_SIGN[L.venus.sign]}</p>
        {L.venus.house && <p>{VENUS_HOUSE[L.venus.house - 1]}</p>}
        <p>{L.venus.rating === 'gunstig' ? ([6, 8, 12].includes(L.venus.house ?? 0) ? 'Venus zelf is bij jou sterk: ook waar de liefde een omweg neemt, heb je veel te geven, en wat je vindt houdt stand.' : 'Liefde is voor jou een bron: je put eruit, en zij draagt je.') : L.venus.rating === 'zwaar' ? 'Liefde komt bij jou niet vanzelf. Wat je erin vindt, is zwaarbevochten en daarom diep van jou.' : 'Liefde geeft je veel, en vraagt ook iets terug.'}</p>
        <p className="mute small">Waarom: Venus {RATE[L.venus.rating]} in je geboortehoroscoop. Zij {sayReasons(L.venus.reasons)}.</p>
        {L.venus.retro && <p className="mute">Zij liep bij je geboorte terug. Klassiek geldt dat als een verzwakking: wat Venus geeft komt trager of met een omweg.</p>}
        <Src>Venus als aanduider van liefde en genoegen · Ptolemaeus, Tetrabiblos IV.5; Dorotheus, Carmen II. De beschrijvingen per teken en per plaats staan zo niet in de oude bronnen: ze zijn van de app, afgeleid uit de aard van de tekens (Valens, Anthologieën I.2) en de betekenis van de plaatsen, met hedendaagse tekenduiding erbij. Klassiek is wel dat Venus zich in de 5e plaats verheugt.</Src>
      </Card>

      {L.venusWith.length > 0 && (
        <section className="stack">
          <h2>Wie er met je Venus meepraat</h2>
          <Card>
            {L.venusWith.map((w, i) => <p key={i}>{VENUS_WITH[w.planet][w.rel]}</p>)}
            <Src>Venus in combinatie met de andere planeten · Valens, Anthologieën I.19; Ptolemaeus, Tetrabiblos IV.5. Valens beschrijft elke combinatie als geheel; het onderscheid tussen soepel en gespannen en de verwoording zijn van de app. De bronnen schrijven per geslacht; de app past ze op iedereen gelijk toe.</Src>
          </Card>
        </section>
      )}

      {L.now.length > 0 && <Card><Eyebrow>Nu aan de beurt</Eyebrow>{L.now.map((t, i) => <p key={i}>{t}</p>)}<p>In zo'n periode ligt je hart dichter aan de oppervlakte: wat met liefde te maken heeft, komt harder binnen.</p></Card>}

      <section className="stack">
        <h2>Verlangen en seks</h2>
        <p className="mute">Venus is wat je begeert en waar je van geniet; Mars is de lust die erop afgaat, het vuur in je lijf. Samen vertellen ze hoe seks en verlangen bij jou werken.{direct ? '' : ' Wil je dit zonder omwegen lezen, zet dan bij Instellingen de directe taal aan.'}</p>
        <Card>
          <Eyebrow>Je lust · Mars in {SIGNS[L.mars.sign]}</Eyebrow>
          <p className="lead">{(direct ? MARS_ELEMENT_DIRECT : MARS_ELEMENT)[L.mars.element]}</p>
          {MARS_STATE[L.mars.state] && <p>{MARS_STATE[L.mars.state]}</p>}
          <div className="rule" />
          <Eyebrow>De vonk tussen Venus en Mars</Eyebrow>
          <p>{(direct ? VM_DIRECT : VM)[String(L.venusMars)]}</p>
          <Src>Venus met Mars · Valens, Anthologieën I.19; Ptolemaeus, Tetrabiblos IV.5. Dat Mars bij begeerte hoort is oud; de uitwerking per element en de verwoording zijn van de app. Het achtste huis als huis van seks is een moderne lezing: klassiek gaat die plaats over dood en erfenis.</Src>
        </Card>
        {L.eros && (
          <Card>
            <Eyebrow>Lot van Eros · {fmtLon(L.eros.lon, false)}</Eyebrow>
            <p className="lead">{EROS_LORD[L.eros.lord]}</p>
            <p>Paulus noemt dit het lot van verlangens uit eigen keuze, en van vriendschap en gunst. Het valt in {SIGNS[L.eros.sign]}, {place(L.eros.house)}; {THE(L.eros.lord)} bestuurt het.</p>
            <p className="mute small">Dat de plaats en haar heer laten zien waar dat verlangen naar uitgaat, is een afleiding van de app.</p>
            <Src>Lot van Eros · Paulus Alexandrinus, Inleiding, over de zeven loten. Valens rekent het anders, van Fortuin naar Daimon.</Src>
          </Card>
        )}
      </section>

      <section className="stack">
        <h2>Wat je nu voelt</h2>
        <Card>
          <p>Venus loopt nu door {SIGNS[L.transitVenus.sign]}{L.transitVenus.house ? `, ${place(L.transitVenus.house)}` : ''}. Daar ligt deze weken wat je aantrekt en waar je van geniet.</p>
          {L.feelings.length === 0 && <p className="mute">Op dit moment raakt geen planeet je Venus, je Mars of je Lot van Eros van dichtbij. Je verlangen volgt zijn gewone loop.</p>}
          {L.feelings.slice(0, 5).map((f, i) => (
            <div className="asp" key={i}>
              <strong>{NAME[f.mover]} op je {f.target === 'eros' ? 'Lot van Eros' : `geboorte-${NAME[f.target]}`} · {f.aspect.kind.name}</strong>
              <span>{feelNow(f.mover, f.target, f.hard, f.isReturn, direct)}</span>
              <Bar value={f.aspect.strength} tone={f.hard ? 'warn' : 'gold'} />
              <span className="small mute">{timingLine({ strength: f.aspect.strength, applying: f.aspect.applying, exactAt: f.aspect.exactAt, endsAt: f.aspect.endsAt }, now)}</span>
            </div>
          ))}
          <Src>Doorgangen binnen 3 graden over Venus, Mars en het Lot van Eros. De verwoording is van de app.</Src>
        </Card>
      </section>

      {L.seventh && (
        <section className="stack">
          <h2>Een vaste partner</h2>
          <Card>
            <p className="lead">Wie je naast je zoekt, lees je af aan je zevende plaats: {SIGNS[L.seventh.sign]}.</p>
            <p>{L.seventh.planets.length ? `Daar ${L.seventh.planets.length === 1 ? 'staat' : 'staan'} ${list(L.seventh.planets.map((p) => NAME[p]))}: ${L.seventh.planets.some((p) => p === 'venus' || p === 'jupiter') ? 'er is warmte en geluk te vinden in samen zijn' : ''}${L.seventh.planets.some((p) => p === 'venus' || p === 'jupiter') && L.seventh.planets.some((p) => p === 'mars' || p === 'saturn') ? ', en ' : ''}${L.seventh.planets.some((p) => p === 'mars' || p === 'saturn') ? 'het gaat er niet zonder wrijving of ernst aan toe' : ''}${L.seventh.planets.every((p) => p === 'sun' || p === 'moon' || p === 'mercury') ? 'een ander is voor jou een spiegel en een gesprekspartner' : ''}.` : 'Er staan geen planeten in; de planeet die de plaats bestuurt vertelt het verhaal.'}</p>
            {venusRules7 ? <p>Venus bestuurt die plaats: bij jou vallen liefde en een vaste partner samen. Hoe zij ervoor staat, lees je bovenaan.</p> : <><p>{THE_CAP(L.seventh.lord)} gaat over die plaats, en staat in {place(L.seventh.lordHouse)}. Hoe {THE(L.seventh.lord)} erbij staat, kleurt wat je met iemand opbouwt{L.seventh.rating === 'gunstig' ? ': dat heeft bij jou de wind mee.' : L.seventh.rating === 'zwaar' ? ': dat vraagt bij jou geduld, en wordt er sterker van.' : ': dat geeft en neemt.'}</p><p className="mute small">Waarom: {THE(L.seventh.lord)} {sayReasons(L.seventh.reasons)}.</p></>}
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
      <p className="mute small">De oude teksten schrijven over liefde en seks vaak plat en streng. Hier staat die leer in de woorden van nu, aangevuld met hedendaagse duiding. Het blijft overlevering: geen bewezen voorspelling en geen relatieadvies.</p>
    </>
  );
}
