import { PLANETS } from '../core/astro';
import { SIGNS, SIGN_GLYPH, SIGN_DATES, RULER, ELEMENT } from '../core/zodiac';
import { NAME, MEANS } from '../texts/nl';
import { Card, Eyebrow, Fold, Orb, Src, isBenefic, isMalefic } from './common';

const BRON = [
  ['Vettius Valens', 'Antiochië, 2e eeuw', 'Anthologieën', 'Profecties, zodiakale vrijlating, de loten, dagheren.'],
  ['Dorotheus van Sidon', '1e eeuw', 'Carmen Astrologicum', 'Tripliciteitsheren, de Maan en het kiezen van momenten.'],
  ['Claudius Ptolemaeus', 'Alexandrië, 2e eeuw', 'Tetrabiblos', 'Secte, de natuur van de planeten, de tropische dierenriem.'],
  ['Firmicus Maternus', 'Sicilië, 4e eeuw', 'Mathesis', 'Duiding van planeten in de twaalf plaatsen.'],
  ['Nechepso en Petosiris', 'Egypte, 2e eeuw v.Chr.', 'fragmenten op naam van farao Nechepso en priester Petosiris', 'De oudste laag: plaatsen, loten, decanen.'],
  ['Babylon', '7e–1e eeuw v.Chr.', 'MUL.APIN, Enūma Anu Enlil, astronomische dagboeken', 'Zichtbaarheid van planeten, maanfasen, de verhogingen.'],
];

export function Legenda({ open }: { open?: boolean }) {
  return (
    <Fold title="Legenda van de pictogrammen" hint="Open of sluit" defaultOpen={open} big>
      {PLANETS.map((p) => (
        <div className="leg" key={p}>
          <Orb p={p} />
          <span className="col"><span><strong>{NAME[p]}</strong>{isBenefic(p) && <span className="gold small"> weldoener</span>}{isMalefic(p) && <span className="warn small"> boosdoener</span>}</span><span className="mute">{MEANS[p]}</span></span>
        </div>
      ))}
      <div className="leg"><span aria-hidden="true" className="legsym">℞</span><span className="mute">De planeet loopt schijnbaar terug langs de hemel.</span></div>
      <div className="leg"><span aria-hidden="true" className="legline" /><span className="mute">Ascendant: het teken dat opkwam bij je geboorte.</span></div>
    </Fold>
  );
}

export function Bronnen() {
  return (
    <>
      <header className="head">
        <Eyebrow>Bronnen</Eyebrow>
        <h1>Waar elke regel vandaan komt</h1>
        <p className="mute">De app rekent astronomisch exact en duidt volgens deze teksten. Het is overlevering, geen bewezen voorspelling.</p>
      </header>

      <section className="stack">
        <h2>Uitleg</h2>
        <Fold title="Welke planeet bij welk teken hoort" hint="Open of sluit" big>
          <p className="mute">Zon en Maan besturen elk één teken, Leeuw en Kreeft. De andere vijf planeten krijgen er elk twee, in volgorde van hun afstand tot de Zon: Mercurius, Venus, Mars, Jupiter, Saturnus.</p>
          {SIGNS.map((n, i) => (
            <div className="sign" key={n}>
              <span aria-hidden="true" className="signglyph">{SIGN_GLYPH[i]}</span>
              <span className="col"><strong>{n}</strong><span className="mute small num">{SIGN_DATES[i]} · {ELEMENT[i % 4]}</span></span>
              <span className="signruler">{NAME[RULER[i]]}<Orb p={RULER[i]} size={26} /></span>
            </div>
          ))}
          <Src>Klassieke heersers volgens Ptolemaeus, Tetrabiblos I.17. De data gelden voor de tropische dierenriem en kunnen per jaar een dag verschillen.</Src>
        </Fold>
        <Legenda />
        <Fold title="Hoe het oordeel van de dag ontstaat" hint="Open of sluit" big>
          <p className="mute">De app weegt twee dingen. Eén: naar welke planeet de Maan vandaag toe loopt, en in welke plaats van je radix. Twee: welke planeten binnen 3 graden een aspect maken met je geboortestanden; hoe nauwer, hoe zwaarder. Het oordeel van één dag komt van wat snel beweegt: de Maan, de Zon, Mercurius, Venus en Mars. De trage doorgangen van Jupiter en Saturnus, en wat er door het teken van je jaar loopt, staan erbij als toon van deze weken en in het maand- en jaaroverzicht.</p>
          <p className="mute">Venus en Jupiter tellen als steun, Mars en Saturnus als tegenwind bij een samenstand, vierkant of oppositie. De secte bepaalt welke van de twee boosdoeners het zwaarst weegt. Alles wat de planeet van je jaar raakt, telt extra.</p>
          <p className="mute">De zwaarste regel telt voluit, de rest voor de helft, en van elke planeet telt alleen haar sterkste regel. De meeste dagen komen daardoor uit op rustig. De weging zelf is een keuze van deze app: de bronnen geven de regels, geen cijfers.</p>
        </Fold>
      </section>

      <section className="stack">
        <h2>De teksten</h2>
        {BRON.map(([a, b, c, d]) => (
          <Card key={a}>
            <div className="between"><span className="disp">{a}</span><span className="mute small right">{b}</span></div>
            <span className="gold ital">{c}</span>
            <p className="small">{d}</p>
          </Card>
        ))}
      </section>

      <Card tone="warn">
        <Eyebrow tone="warn">Wat het klassieke rapport niet gebruikt</Eyebrow>
        <ul><li>Uranus, Neptunus, Pluto en asteroïden</li><li>Placidus en andere ongelijke huizen</li><li>Horoscopen per zonneteken</li><li>Psychologische karakterduiding</li></ul>
        <p className="mute small">De buitenplaneten en een psychologische duiding staan alleen in de moderne laag, die je apart aanzet.</p>
      </Card>
    </>
  );
}
