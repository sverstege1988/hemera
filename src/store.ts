import { useSyncExternalStore } from 'react';
import type { Profile } from './core/chart';

export type Feedback = 'ja' | 'deels' | 'nee';
export type State = {
  profiles: Profile[]; activeId: string | null;
  modern: boolean; aiReading: boolean;
  /** Onomwonden taal in het scherm Liefde; standaard uit, omdat de app met anderen gedeeld wordt. */
  direct: boolean;
  /** Eigen locatie voor de planeeturen; null = de geboorteplaats van het profiel. */
  here: { lat: number; lng: number; tz: string } | null;
  /** Per profiel, per dag: klopte het rapport? */
  feedback: Record<string, Record<string, Feedback>>;
};

const KEY = 'hemera.v1';
const empty: State = { profiles: [], activeId: null, modern: false, aiReading: true, direct: false, here: null, feedback: {} };

const validTz = (tz: unknown): tz is string => { if (typeof tz !== 'string') return false; try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } };
const num = (x: unknown, max: number): x is number => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= max;
function validProfile(p: any): p is Profile {
  return !!p && typeof p.id === 'string' && typeof p.name === 'string' && typeof p.place === 'string'
    && typeof p.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date) && (p.time === null || (typeof p.time === 'string' && /^\d{2}:\d{2}$/.test(p.time)))
    && num(p.lat, 90) && num(p.lng, 180) && validTz(p.tz) && (p.readingCode === undefined || typeof p.readingCode === 'string');
}
/** Maak van wat er in de opslag staat een geldige toestand; alles wat niet klopt valt weg in plaats van de app te breken. */
export function sanitize(raw: any): State {
  if (!raw || typeof raw !== 'object') return empty;
  const profiles = Array.isArray(raw.profiles) ? raw.profiles.filter(validProfile) : [];
  const here = raw.here && num(raw.here.lat, 90) && num(raw.here.lng, 180) && validTz(raw.here.tz) ? { lat: raw.here.lat, lng: raw.here.lng, tz: raw.here.tz } : null;
  const feedback: State['feedback'] = {};
  if (raw.feedback && typeof raw.feedback === 'object') for (const p of profiles) {
    const f = raw.feedback[p.id];
    // Oudere versies bewaarden de antwoorden zonder profiel; van wie die waren is niet te zeggen, dus die vervallen.
    if (f && typeof f === 'object') feedback[p.id] = Object.fromEntries(Object.entries(f).filter(([, v]) => v === 'ja' || v === 'deels' || v === 'nee')) as Record<string, Feedback>;
  }
  return { profiles, activeId: profiles.some((p: Profile) => p.id === raw.activeId) ? raw.activeId : profiles[0]?.id ?? null, modern: raw.modern === true, aiReading: raw.aiReading !== false, direct: raw.direct === true, here, feedback };
}

function load(): State {
  try { const raw = localStorage.getItem(KEY); if (raw) return sanitize(JSON.parse(raw)); } catch { /* beschadigde opslag: begin opnieuw */ }
  return empty;
}
let state = load();
const subs = new Set<() => void>();

export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* opslag vol of geblokkeerd: de sessie werkt door */ }
  subs.forEach((f) => f());
}
export const getState = () => state;
export function useStore(): State {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, getState);
}
export const activeProfile = (s: State) => s.profiles.find((p) => p.id === s.activeId) ?? s.profiles[0] ?? null;

export function saveProfile(p: Profile) {
  setState((s) => ({ profiles: [...s.profiles.filter((x) => x.id !== p.id), p], activeId: p.id }));
}
export function removeProfile(id: string) {
  setState((s) => {
    const profiles = s.profiles.filter((p) => p.id !== id);
    const feedback = { ...s.feedback }; delete feedback[id];
    return { profiles, feedback, activeId: s.activeId === id ? profiles[0]?.id ?? null : s.activeId };
  });
}
export function resetAll() { try { localStorage.removeItem(KEY); } catch { /* niets te wissen */ } state = empty; subs.forEach((f) => f()); }
