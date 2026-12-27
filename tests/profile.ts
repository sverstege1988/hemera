import type { Profile } from '../src/core/chart';

/** Verzonnen testprofiel; hoort bij geen bestaand persoon. */
export const P: Profile = { id: 'x', name: 'Test', date: '1990-03-15', time: '14:30', place: 'Utrecht', lat: 52.0907, lng: 5.1214, tz: 'Europe/Amsterdam' };
export const NIGHT: Profile = { id: 'n', name: 'Nacht', date: '1985-03-04', time: '23:30', place: 'Utrecht', lat: 52.0907, lng: 5.1214, tz: 'Europe/Amsterdam' };
export const SOUTH: Profile = { id: 's', name: 'Zuid', date: '1975-07-01', time: '06:10', place: 'Sydney', lat: -33.87, lng: 151.21, tz: 'Australia/Sydney' };
export const O = { lat: P.lat, lng: P.lng, tz: P.tz };
export const NOW = new Date('2026-12-27T07:00:00Z');
