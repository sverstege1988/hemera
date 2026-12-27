import { useEffect, useMemo, useState } from 'react';
import { computeChart, type Profile } from '../core/chart';
import { useStore, activeProfile, resetAll } from '../store';
import { ErrorBoundary } from './common';
import { Vandaag } from './Vandaag';
import { Hemel } from './Hemel';
import { Radix } from './Radix';
import { Bronnen } from './Bronnen';
import { Instellingen } from './Instellingen';
import { Geboorte } from './Geboorte';

const TABS = [
  ['vandaag', 'Vandaag', <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></>],
  ['hemel', 'Hemel', <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><circle cx="19" cy="7" r="1.5" /></>],
  ['radix', 'Radix', <><rect x="3" y="3" width="18" height="18" /><path d="M12 3l9 9-9 9-9-9z" /></>],
  ['bronnen', 'Bronnen', <path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z" />],
  ['instellingen', 'Instellingen', <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>],
] as const;

export function App() {
  return <ErrorBoundary onReset={resetAll}><Shell /></ErrorBoundary>;
}

function Shell() {
  const s = useStore();
  const profile = activeProfile(s);
  const [tab, setTab] = useState<string>('vandaag');
  const [form, setForm] = useState<{ edit?: Profile } | null>(null);
  const chart = useMemo(() => (profile ? computeChart(profile) : null), [profile]);
  useEffect(() => { window.scrollTo(0, 0); }, [tab, form]);

  if (!profile || !chart || form) {
    return <main className="page"><Geboorte edit={form?.edit} canCancel={!!profile} onDone={() => { setForm(null); setTab(profile ? 'instellingen' : 'vandaag'); }} /></main>;
  }
  return (
    <>
      <main className="page">
        {tab === 'vandaag' && <Vandaag chart={chart} s={s} go={setTab} />}
        {tab === 'hemel' && <Hemel chart={chart} s={s} />}
        {tab === 'radix' && <Radix chart={chart} s={s} />}
        {tab === 'bronnen' && <Bronnen />}
        {tab === 'instellingen' && <Instellingen s={s} active={profile} onEdit={(p) => setForm({ edit: p })} onAdd={() => setForm({})} />}
      </main>
      <nav className="tabs" aria-label="Hoofdmenu">
        {TABS.map(([id, label, icon]) => (
          <button key={id} className={tab === id ? 'on' : ''} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
