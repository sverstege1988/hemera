import { useState } from 'react';
import type { Profile } from '../core/chart';
import { setState, removeProfile, saveProfile, type State } from '../store';
import { Card, Chip, Eyebrow, Row } from './common';

export function Instellingen({ s, active, onEdit, onAdd }: { s: State; active: Profile; onEdit: (p: Profile) => void; onAdd: () => void }) {
  const [locMsg, setLocMsg] = useState('');
  const useHere = (on: boolean) => {
    if (!on) { setState({ here: null }); setLocMsg(''); return; }
    if (!navigator.geolocation) { setLocMsg('Dit toestel geeft geen locatie door.'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setState({ here: { lat: pos.coords.latitude, lng: pos.coords.longitude, tz: Intl.DateTimeFormat().resolvedOptions().timeZone } }); setLocMsg(''); },
      () => setLocMsg('Locatie ophalen is geweigerd of mislukt. De uren blijven berekend voor je geboorteplaats.'),
    );
  };
  const del = (p: Profile) => { if (confirm(`Profiel "${p.name}" verwijderen? Dit kan niet ongedaan worden gemaakt.`)) removeProfile(p.id); };
  const fmt = (p: Profile) => `${p.date.split('-').reverse().join('-')} · ${p.time ?? 'tijd onbekend'} · ${p.place}`;

  return (
    <>
      <header className="head"><Eyebrow>Instellingen</Eyebrow><h1>Profielen en ochtendlezing</h1></header>

      <section className="stack">
        <h2>Profielen</h2>
        {s.profiles.map((p) => (
          <Card key={p.id} tone={p.id === active.id ? 'gold' : undefined}>
            <div className="between"><span className="col"><strong>{p.name}</strong><span className="mute small">{fmt(p)}</span></span>{p.id === active.id && <Chip>Actief</Chip>}</div>
            <div className="linkrow">
              {p.id !== active.id && <button className="link" onClick={() => setState({ activeId: p.id })}>Gebruik dit profiel</button>}
              <button className="link" onClick={() => onEdit(p)}>Wijzig</button>
              <button className="link warn" onClick={() => del(p)}>Verwijder</button>
            </div>
          </Card>
        ))}
        <button className="btn wide" onClick={onAdd}>Profiel toevoegen</button>
      </section>

      <section className="stack">
        <h2>Ochtendlezing</h2>
        <Card>
          <label className="switch" htmlFor="lezing"><span className="col"><span>Lopende tekst door Claude</span><span className="mute small">Verschijnt bovenaan Vandaag als er een lezing voor dit profiel is</span></span><input id="lezing" type="checkbox" checked={s.aiReading} onChange={(e) => setState({ aiReading: e.target.checked })} /></label>
          <div className="rule" />
          <p className="mute small">De lezing wordt elke ochtend door een geplande taak geschreven en hoort bij één profiel. Vul hier de code in die bij jouw taak hoort; zonder code toont Hemera alleen het rapport uit de vaste regels.</p>
          <div className="field"><label htmlFor="code">Code van de ochtendlezing voor {active.name}</label><input id="code" autoComplete="off" autoCapitalize="none" spellCheck={false} value={active.readingCode ?? ''} onChange={(e) => saveProfile({ ...active, readingCode: e.target.value.trim() || undefined })} /></div>
          <p className="mute small">De code is willekeurig gekozen en zegt niets over je geboortegegevens.</p>
        </Card>
      </section>

      <section className="stack">
        <h2>Leeswijze</h2>
        <Card tone="mod">
          <label className="switch" htmlFor="modern"><span className="col"><span>Moderne leeswijze</span><span className="mute small">Tien planeten, Placidus-huizen en een psychologische duiding. Uit: klassiek.</span></span><input id="modern" type="checkbox" checked={s.modern} onChange={(e) => setState({ modern: e.target.checked })} /></label>
          <div className="rule" />
          <p className="mute small">Dezelfde schakelaar staat bovenaan Vandaag en Radix. Elk overzicht bestaat in beide leeswijzen: Dag, Standen, Periodes, Maand, Jaar, Jaren, Liefde en Radix. Alleen de planeeturen en de ochtendlezing bestaan uitsluitend klassiek.</p>
        </Card>
      </section>

      <section className="stack">
        <h2>Liefde</h2>
        <Card>
          <label className="switch" htmlFor="direct"><span className="col"><span>Directe taal over seks</span><span className="mute small">De teksten over lust en verlangen zonder omwegen. Voor volwassenen.</span></span><input id="direct" type="checkbox" checked={s.direct} onChange={(e) => setState({ direct: e.target.checked })} /></label>
        </Card>
      </section>

      <section className="stack">
        <h2>Berekening</h2>
        <Card>
          <Row label="Dierenriem" value="Tropisch" /><Row label="Plaatsen" value="Hele tekens" /><Row label="Marge voor aspecten" value="3°, Maan 13°" />
          <div className="rule" />
          <label className="switch" htmlFor="loc"><span className="col"><span>Planeeturen voor mijn huidige locatie</span><span className="mute small">{s.here ? `Aan: ${s.here.lat.toFixed(2).replace('.', ',')}°, ${s.here.lng.toFixed(2).replace('.', ',')}°` : `Uit: gebruik ${active.place}`}</span></span><input id="loc" type="checkbox" checked={!!s.here} onChange={(e) => useHere(e.target.checked)} /></label>
          {locMsg && <p className="err">{locMsg}</p>}
        </Card>
      </section>

      <section className="stack">
        <h2>Op je beginscherm</h2>
        <Card>
          <p className="small">iPhone: tik in Safari op Deel en kies Zet op beginscherm.</p>
          <p className="small">Android: tik in Chrome op het menu en kies App installeren.</p>
          <p className="mute small">Daarna werkt Hemera ook zonder internet.</p>
        </Card>
      </section>
    </>
  );
}
