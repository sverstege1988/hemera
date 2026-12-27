import { Component, useEffect, useState, type ReactNode } from 'react';
import type { Planet, Body } from '../core/astro';
import { GLYPH } from '../texts/nl';

export const Eyebrow = ({ children, tone = 'gold' }: { children: ReactNode; tone?: 'gold' | 'warn' | 'mod' }) => <div className={`eyebrow ${tone}`}>{children}</div>;
export const Card = ({ children, tone }: { children: ReactNode; tone?: 'gold' | 'warn' | 'mod' }) => <section className={`card ${tone ?? ''}`}>{children}</section>;
export const Row = ({ label, value, tone }: { label: ReactNode; value: ReactNode; tone?: 'gold' | 'warn' }) => (
  <div className="row"><span className="mute">{label}</span><span className={`val ${tone ?? ''}`}>{value}</span></div>
);
export const Src = ({ children }: { children: ReactNode }) => <div className="src">{children}</div>;
export const Chip = ({ children, tone = 'gold' }: { children: ReactNode; tone?: 'gold' | 'warn' | 'mute' }) => <span className={`chip ${tone}`}>{children}</span>;

/** Een planeet als bolletje, zoals in het wiel. */
export const Orb = ({ p, size = 30 }: { p: Body; size?: number }) => (
  <span aria-hidden="true" className={`orb orb-${p}`} style={{ width: size, height: size, fontSize: size * 0.6 }}>{GLYPH[p]}</span>
);

export function Fold({ title, hint, children, defaultOpen, big }: { title: ReactNode; hint?: string; children: ReactNode; defaultOpen?: boolean; big?: boolean }) {
  return (
    <details className="fold" open={defaultOpen}>
      <summary><span className={big ? 'fold-big' : ''}>{title}</span><span aria-hidden="true" className="fold-hint">{hint ?? 'Waarom?'}</span></summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

export const Bar = ({ value, tone }: { value: number; tone: 'gold' | 'warn' | 'mute' }) => (
  <div className="bar" role="img" aria-label={`sterkte ${Math.round(value * 100)} procent`}><div className={tone} style={{ width: `${Math.round(Math.max(0.03, value) * 100)}%` }} /></div>
);

export const isBenefic = (p: Planet) => p === 'venus' || p === 'jupiter';
export const isMalefic = (p: Planet) => p === 'mars' || p === 'saturn';

/** De huidige tijd, ververst elke vijf minuten en zodra de app weer in beeld komt. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const t = setInterval(tick, 5 * 60000);
    const vis = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return now;
}

/** Vangt een onverwachte fout op, zodat er nooit een wit scherm overblijft. */
export class ErrorBoundary extends Component<{ children: ReactNode; onReset: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="page">
        <header className="head"><div className="eyebrow warn">Er ging iets mis</div><h1>Hemera kon dit scherm niet tonen</h1>
          <p className="mute">Probeer eerst opnieuw te laden. Helpt dat niet, dan zijn de opgeslagen gegevens waarschijnlijk beschadigd; wis ze en vul je geboortegegevens opnieuw in.</p></header>
        <button className="btn wide" onClick={() => location.reload()}>Laad opnieuw</button>
        <button className="btn wide" onClick={() => { if (confirm('Alle profielen en instellingen op dit toestel wissen?')) { this.props.onReset(); location.reload(); } }}>Wis opgeslagen gegevens</button>
      </main>
    );
  }
}
