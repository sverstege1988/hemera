import { useEffect, useMemo, useState } from 'react';
import type { Profile } from '../core/chart';
import { computeChart } from '../core/chart';
import { sunEvent, DAY } from '../core/astro';
import { clock, offsetLabel, zonedToUtc } from '../core/tz';
import { saveProfile } from '../store';
import { Card, Eyebrow, Row } from './common';

type Hit = { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone: string };
const ZONES: string[] = (() => { try { return Intl.supportedValuesOf('timeZone'); } catch { return ['Europe/Amsterdam', 'UTC']; } })();

/** Datum uit dd-mm-jjjj of jjjj-mm-dd; null als het geen bestaande datum is. */
function parseDate(v: string): string | null {
  const m = v.trim().match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})$/) ?? null, iso = v.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const [y, mo, d] = m ? [+m[3], +m[2], +m[1]] : iso ? [+iso[1], +iso[2], +iso[3]] : [0, 0, 0];
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (!y || y < 1800 || y > 2200 || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
/** Coördinaat uit tekst met punt of komma; null bij rommel of buiten bereik. */
const parseCoord = (v: string, max: number) => { const t = v.trim(); if (!/^[+-]?\d{1,3}([.,]\d+)?$/.test(t)) return null; const n = parseFloat(t.replace(',', '.')); return Math.abs(n) <= max ? n : null; };
const parseTime = (v: string) => { const m = v.trim().match(/^(\d{1,2})[:.](\d{2})$/); return m && +m[1] < 24 && +m[2] < 60 ? `${m[1].padStart(2, '0')}:${m[2]}` : null; };

export function Geboorte({ edit, onDone, canCancel }: { edit?: Profile; onDone: () => void; canCancel: boolean }) {
  const [name, setName] = useState(edit?.name ?? 'Ik');
  const [dateTxt, setDateTxt] = useState(edit ? edit.date.split('-').reverse().join('-') : '');
  const [timeTxt, setTimeTxt] = useState(edit?.time ?? '');
  const [unknown, setUnknown] = useState(edit ? edit.time === null : false);
  const [q, setQ] = useState(edit?.place ?? '');
  const [hits, setHits] = useState<Hit[]>([]);
  const [place, setPlace] = useState<{ place: string; lat: number; lng: number; tz: string } | null>(edit ? { place: edit.place, lat: edit.lat, lng: edit.lng, tz: edit.tz } : null);
  const [manual, setManual] = useState(false);
  const [mLat, setMLat] = useState(edit ? String(edit.lat) : ''), [mLng, setMLng] = useState(edit ? String(edit.lng) : '');
  const [mTz, setMTz] = useState(edit?.tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [searchMsg, setSearchMsg] = useState('');

  useEffect(() => {
    if (manual || q.trim().length < 2 || q === place?.place) { setHits([]); return; }
    const ctl = new AbortController();
    const h = setTimeout(async () => {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=6&language=nl&format=json`, { signal: ctl.signal });
        const data = await res.json();
        setHits(data.results ?? []); setSearchMsg(data.results?.length ? '' : 'Geen plaats gevonden. Controleer de spelling of vul de coördinaten zelf in.');
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setSearchMsg('Plaats zoeken lukt nu niet (geen verbinding?). Vul de coördinaten zelf in.');
      }
    }, 350);
    return () => { clearTimeout(h); ctl.abort(); };
  }, [q, manual, place?.place]);

  const date = parseDate(dateTxt), time = unknown ? null : parseTime(timeTxt);
  const lat = parseCoord(mLat, 90), lng = parseCoord(mLng, 180);
  const loc = manual ? (lat !== null && lng !== null ? { place: q.trim() || 'Eigen coördinaten', lat, lng, tz: mTz } : null) : place;
  const toggleManual = () => {
    if (!manual) {
      // Neem de zojuist gevonden plaats over, maar overschrijf niet wat al is ingevuld.
      if (place && mLat === '' && mLng === '') { setMLat(String(place.lat).replace('.', ',')); setMLng(String(place.lng).replace('.', ',')); setMTz(place.tz); }
    } else if (place && q.trim() !== place.place) setPlace(null);
    setManual((v) => !v);
  };
  const ready = !!date && (unknown || !!time) && !!loc && name.trim().length > 0;

  const preview = useMemo(() => {
    if (!date || !loc || (!unknown && !time)) return null;
    const [y, m, d] = date.split('-').map(Number), [h, mi] = (time ?? '12:00').split(':').map(Number);
    const utc = zonedToUtc(y, m, d, h, mi, loc.tz);
    const rise = sunEvent(new Date(utc.getTime() - DAY / 2), loc.lat, loc.lng, 1);
    const chart = computeChart({ id: 'preview', name, date, time, ...loc });
    return { utc, rise, isDay: chart.isDay, off: offsetLabel(utc, loc.tz) };
  }, [date, time, unknown, loc?.lat, loc?.lng, loc?.tz]);

  const submit = () => {
    if (!ready || !date || !loc) return;
    saveProfile({ id: edit?.id ?? `p${Date.now().toString(36)}`, name: name.trim(), date, time, ...loc, readingCode: edit?.readingCode });
    onDone();
  };

  return (
    <>
      <header className="head">
        <Eyebrow>Hemera · ἡμέρα</Eyebrow>
        <h1>Wanneer en waar ben je geboren?</h1>
        <p className="mute">De ascendant verschuift elke vier minuten een graad. Hoe preciezer de tijd, hoe betrouwbaarder de plaatsen.</p>
      </header>

      <div className="field"><label htmlFor="naam">Naam van dit profiel</label><input id="naam" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></div>
      <div className="two">
        <div className="field"><label htmlFor="datum">Geboortedatum</label><input id="datum" inputMode="numeric" placeholder="dd-mm-jjjj" value={dateTxt} onChange={(e) => setDateTxt(e.target.value)} aria-invalid={dateTxt !== '' && !date} />
          {dateTxt !== '' && !date && <span className="err">Schrijf de datum als 15-03-1990.</span>}</div>
        <div className="field"><label htmlFor="tijd">Geboortetijd</label><input id="tijd" inputMode="numeric" placeholder="uu:mm" value={unknown ? '' : timeTxt} disabled={unknown} onChange={(e) => setTimeTxt(e.target.value)} aria-invalid={!unknown && timeTxt !== '' && !time} />
          {!unknown && timeTxt !== '' && !time && <span className="err">Schrijf de tijd als 14:30.</span>}</div>
      </div>
      <label className="check" htmlFor="onbekend"><input id="onbekend" type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />Tijd onbekend: reken zonder ascendant en plaatsen</label>

      <div className="field">
        <label htmlFor="plaats">Geboorteplaats</label>
        <input id="plaats" value={q} onChange={(e) => { setQ(e.target.value); if (!manual) setPlace(null); }} autoComplete="off" placeholder="Bijvoorbeeld Utrecht" />
        {!manual && hits.length > 0 && (
          <div className="hits">
            {hits.map((h, i) => (
              <button type="button" key={i} onClick={() => { const label = h.name; setPlace({ place: label, lat: h.latitude, lng: h.longitude, tz: h.timezone }); setQ(label); setHits([]); }}>
                <span>{[h.name, h.admin1, h.country].filter(Boolean).join(', ')}</span>
                <span className="mute small">{Math.abs(h.latitude).toFixed(2).replace('.', ',')}° {h.latitude >= 0 ? 'N' : 'Z'} · {Math.abs(h.longitude).toFixed(2).replace('.', ',')}° {h.longitude >= 0 ? 'O' : 'W'} · {h.timezone}</span>
              </button>
            ))}
          </div>
        )}
        {!manual && place && q.trim() === place.place && <span className="ok small">{place.place} · {Math.abs(place.lat).toFixed(2).replace('.', ',')}° {place.lat >= 0 ? 'N' : 'Z'} · {Math.abs(place.lng).toFixed(2).replace('.', ',')}° {place.lng >= 0 ? 'O' : 'W'} · {place.tz}</span>}
        {!manual && !place && searchMsg && <span className="err">{searchMsg}</span>}
      </div>

      <button type="button" className="link" onClick={toggleManual}>{manual ? 'Plaats zoeken op naam' : 'Coördinaten zelf invullen'}</button>
      {manual && (
        <>
          <div className="two">
            <div className="field"><label htmlFor="lat">Breedte (noord is positief)</label><input id="lat" inputMode="decimal" placeholder="52,09" value={mLat} onChange={(e) => setMLat(e.target.value)} aria-invalid={mLat !== '' && lat === null} />{mLat !== '' && lat === null && <span className="err">Een getal tussen -90 en 90, bijvoorbeeld 52,09.</span>}</div>
            <div className="field"><label htmlFor="lng">Lengte (oost is positief)</label><input id="lng" inputMode="decimal" placeholder="5,12" value={mLng} onChange={(e) => setMLng(e.target.value)} aria-invalid={mLng !== '' && lng === null} />{mLng !== '' && lng === null && <span className="err">Een getal tussen -180 en 180, bijvoorbeeld 5,12.</span>}</div>
          </div>
          <div className="field"><label htmlFor="tz">Tijdzone van de geboorteplaats</label><select id="tz" value={mTz} onChange={(e) => setMTz(e.target.value)}>{ZONES.map((z) => <option key={z}>{z}</option>)}</select></div>
        </>
      )}

      {preview && loc && (
        <Card>
          <Row label="Tijdzone op die dag" value={preview.off} />
          <Row label="Wereldtijd" value={unknown ? 'onbekend' : `${clock(preview.utc, 'UTC')} UT`} />
          {preview.rise && <Row label="Zon op" value={`${clock(preview.rise, loc.tz)}${unknown ? '' : preview.isDay ? ' · daggeboorte' : ' · nachtgeboorte'}`} tone="gold" />}
        </Card>
      )}

      <button className="btn primary wide" disabled={!ready} onClick={submit}>{edit ? 'Bewaar profiel' : 'Bereken mijn radix'}</button>
      {!ready && <p className="mute small">Nog nodig: {[!date && 'een geldige datum', !unknown && !time && 'de tijd (of vink "tijd onbekend" aan)', !loc && (manual ? 'geldige coördinaten' : 'een gekozen plaats')].filter(Boolean).join(', ')}.</p>}
      {canCancel && <button className="link" onClick={onDone}>Annuleer</button>}
      <p className="mute small">Je gegevens blijven op dit toestel. Er wordt alleen een plaatsnaam opgezocht.</p>
    </>
  );
}
