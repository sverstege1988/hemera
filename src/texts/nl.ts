import type { Body, Planet } from '../core/astro';

export const NAME: Record<Body | 'asc', string> = {
  sun: 'Zon', moon: 'Maan', mercury: 'Mercurius', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturnus',
  uranus: 'Uranus', neptune: 'Neptunus', pluto: 'Pluto', asc: 'ascendant',
};
/** Naam in een lopende zin: de Zon en de Maan krijgen een lidwoord. */
export const THE = (p: Body | 'asc'): string => (p === 'sun' ? 'de Zon' : p === 'moon' ? 'de Maan' : p === 'asc' ? 'je ascendant' : NAME[p]);
export const THE_CAP = (p: Body | 'asc'): string => { const t = THE(p); return t.charAt(0).toUpperCase() + t.slice(1); };
export const GLYPH: Record<Body, string> = {
  sun: '☉\uFE0E', moon: '☽\uFE0E', mercury: '☿\uFE0E', venus: '♀\uFE0E', mars: '♂\uFE0E', jupiter: '♃\uFE0E', saturn: '♄\uFE0E',
  uranus: '♅\uFE0E', neptune: '♆\uFE0E', pluto: '♇\uFE0E',
};

/** De twaalf plaatsen: Griekse naam, klassiek onderwerp, en het onderwerp in gewone taal. */
export const PLACES: { greek: string; classic: string; topic: string }[] = [
  { greek: 'Horoskopos', classic: 'leven, lichaam', topic: 'je eigen optreden en hoe je overkomt' },
  { greek: 'Poort van Hades', classic: 'bezit', topic: 'geld en bezit' },
  { greek: 'Godin', classic: 'broers, zussen', topic: 'contact, berichten en korte ritten' },
  { greek: 'Onderaards', classic: 'ouders, huis', topic: 'thuis en familie' },
  { greek: 'Goede Fortuin', classic: 'kinderen, genoegen', topic: 'plezier en creativiteit' },
  { greek: 'Slechte Fortuin', classic: 'ziekte, arbeid', topic: 'gezondheid en dagelijks werk' },
  { greek: 'Ondergang', classic: 'huwelijk', topic: 'je relatie en samenwerking' },
  { greek: 'Lui', classic: 'dood, erfenis', topic: 'gedeeld geld en losse eindjes' },
  { greek: 'God', classic: 'reizen, wijsheid', topic: 'reizen, studie en overtuiging' },
  { greek: 'Midhemel', classic: 'daden, aanzien', topic: 'werk en aanzien' },
  { greek: 'Goede Daimon', classic: 'vrienden', topic: 'vrienden en plannen' },
  { greek: 'Slechte Daimon', classic: 'verborgen zaken', topic: 'rust en wat je voor jezelf houdt' },
];

/** Onderwerp van een planeet zelf, gebruikt als er geen geboortetijd (en dus geen plaatsen) is. */
export const NATURE: Record<Planet, string> = {
  sun: 'aanzien en zelfvertrouwen', moon: 'je stemming en je lichaam', mercury: 'gesprekken en afspraken', venus: 'liefde en plezier',
  mars: 'daadkracht en strijd', jupiter: 'groei en kansen', saturn: 'plichten en geduld',
};
export const MEANS: Record<Planet, string> = {
  sun: 'leven, aanzien, de vader', moon: 'lichaam, het dagelijks leven, de moeder', mercury: 'taal, handel, verstand',
  venus: 'liefde, genoegen, schoonheid', mars: 'strijd, haast, scheiding', jupiter: 'groei, gunst, overvloed', saturn: 'beperking, vertraging, plicht',
};
/** Wat een lopende planeet brengt als zij steunt, en als zij tegenwerkt. */
export const GIVES: Record<Planet, { good: string; bad: string }> = {
  sun: { good: 'aandacht en erkenning', bad: 'te veel aandacht, of gezag dat dwarsligt' },
  moon: { good: 'een soepel verloop', bad: 'onrust en wisselende stemming' },
  mercury: { good: 'goed nieuws en vlotte afspraken', bad: 'misverstanden en gedoe met berichten' },
  venus: { good: 'plezier en goede verhoudingen', bad: 'gemakzucht of een scheve verhouding' },
  mars: { good: 'daadkracht om iets door te zetten', bad: 'ruzie, haast of een ongelukje' },
  jupiter: { good: 'kansen en hulp van anderen', bad: 'te veel hooi op je vork' },
  saturn: { good: 'rust en vaste grond', bad: 'vertraging of extra last' },
};

export const MOON_PHASE = (angle: number) =>
  angle < 12 ? 'nieuwe Maan' : angle < 85 ? 'wassende sikkel' : angle < 95 ? 'eerste kwartier' : angle < 168 ? 'wassende Maan'
    : angle < 192 ? 'volle Maan' : angle < 265 ? 'afnemende Maan' : angle < 275 ? 'laatste kwartier' : angle < 348 ? 'afnemende sikkel' : 'nieuwe Maan';

export const WEEKDAYS = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
export const DAY_OF = ['Dag van de Zon', 'Dag van de Maan', 'Dag van Mars', 'Dag van Mercurius', 'Dag van Jupiter', 'Dag van Venus', 'Dag van Saturnus'];
export const MONTHS_SHORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
export const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

export const SOURCES = {
  profection: 'Jaarprofectie · Valens, Anthologieën IV',
  moon: 'De Maan en haar toenadering · Dorotheus, Carmen V',
  sect: 'Secte · Ptolemaeus, Tetrabiblos I.7',
  transit: 'Doorgang over de radix · Valens, Anthologieën VI; marge van 3 graden volgens Antiochus',
  ingress: 'Doorgang door het teken van het jaar · Valens, Anthologieën IV',
  hours: 'Chaldeeuwse volgorde vanaf zonsopkomst · Valens, Anthologieën I.10',
  void: 'Leegloop van de Maan: geen aspect binnen de volgende 30 graden · Antiochus; Porphyrius, Inleiding 23',
};

/** Moderne laag: psychologische trefwoorden. Bewust gescheiden van de klassieke teksten. */
export const MODERN_OUTER: Record<'uranus' | 'neptune' | 'pluto', { soft: string; hard: string }> = {
  uranus: { soft: 'Behoefte aan ruimte en iets nieuws; een verandering verloopt nu soepel.', hard: 'Onrust en drang om los te breken; verwacht het onverwachte en beslis niet in een opwelling.' },
  neptune: { soft: 'Je bent gevoelig en ontvankelijk; verbeelding en inleving stromen makkelijk.', hard: 'Je stemming is diffuus en je verlangt naar rust. Je bent geneigd iets mooier te zien dan het is.' },
  pluto: { soft: 'Een langere periode waarin je oude patronen doorziet en loslaat.', hard: 'Iets wat je vasthield staat onder druk. Het vraagt dat je een machtsstrijd herkent en niet aangaat.' },
};
export const MODERN_POINT: Record<Planet, string> = {
  sun: 'je identiteit en levensrichting', moon: 'je gevoelsleven', mercury: 'je denken en manier van praten', venus: 'je relaties en wat je waardevol vindt',
  mars: 'je drive en manier van opkomen voor jezelf', jupiter: 'je vertrouwen en groei', saturn: 'je grenzen en verantwoordelijkheid',
};
export const SUN_SIGN_MODERN = [
  'direct, ondernemend, ongeduldig', 'standvastig, zintuiglijk, gehecht aan zekerheid', 'nieuwsgierig, beweeglijk, praatgraag', 'zorgzaam, gevoelig, gehecht aan thuis',
  'warm, trots, graag gezien', 'precies, dienstbaar, kritisch', 'gericht op harmonie, diplomatiek, afwegend', 'intens, onderzoekend, gesloten',
  'optimistisch, vrijheidslievend, zoekend', 'ambitieus, nuchter, gedisciplineerd', 'onafhankelijk, origineel, afstandelijk', 'meevoelend, dromerig, grenzeloos',
];
