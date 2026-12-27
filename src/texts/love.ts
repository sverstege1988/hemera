import type { Planet } from '../core/astro';

/**
 * Teksten voor het scherm Liefde. Warm geschreven, in hedendaagse woorden.
 * Venus per teken is afgeleid uit de aard van het teken (element en heerser, Valens I.2) en uit Venus' eigen betekenis;
 * de oude bronnen geven die twaalf beschrijvingen niet letterlijk zo.
 */
export const VENUS_SIGN: string[] = [
  'Je hart gaat snel open en snel aan. Je valt voor wie durft, en je laat het merken voordat je erover hebt nagedacht. Verlangen is bij jou vuur: direct, eerlijk en ongeduldig.',
  'Je houdt met je hele lijf. Aanraking, geur, samen eten, een warme huid naast je: daar voel je liefde in. Je verlangen is traag en diep, en wie je eenmaal toelaat, laat je niet makkelijk meer los.',
  'Bij jou begint het met een gesprek. Je raakt verliefd op een geest, op iemand die je aan het lachen maakt en verrast. Je verlangen is speels en nieuwsgierig, en heeft afwisseling nodig om wakker te blijven.',
  'Je houdt beschermend en dichtbij. Je wilt je veilig voelen voordat je je overgeeft, maar dan geef je alles. Je verlangen hangt aan gevoel: zonder tederheid gaat het licht uit.',
  'Je houdt groots en warm, en je wilt gezien worden door wie je liefhebt. Je bent gul, trouw aan wie je bewondert, en trots. Je verlangen wil gevierd worden, niet verstopt.',
  'Je liefde zit in aandacht voor het kleine: je onthoudt, je zorgt, je maakt het goed. Je geeft je niet makkelijk bloot en bent kritisch, ook op jezelf. Je verlangen is terughoudend aan de buitenkant en verfijnd van binnen.',
  'Je bent gemaakt voor samen. Je zoekt evenwicht, schoonheid en iemand die naast je staat als gelijke. Je verleidt met charme en hoffelijkheid, en je verlangen bloeit op waar het wederzijds is.',
  'Je houdt alles of niets. Je wilt iemand helemaal kennen, tot in wat verborgen blijft. Je verlangen is intens en bezitterig, en raakt aan macht en overgave tegelijk.',
  'Je houdt met ruimte om je heen. Je valt voor wie je horizon groter maakt, voor avontuur en eerlijkheid. Je verlangen is gul en uitbundig, en verstikt als het wordt vastgehouden.',
  'Je neemt liefde serieus. Je geeft je niet snel, maar wat je opbouwt mag blijven. Je toont het in daden en in trouw. Je verlangen is beheerst aan de oppervlakte en aards eronder.',
  'Je houdt met afstand en met vriendschap. Je wilt iemand die je vrij laat en die anders is dan de rest. Je verlangen laat zich niet dwingen en wordt wakker van wat ongewoon is.',
  'Je houdt zonder grenzen. Je voelt mee, je geeft je weg, je ziet in je geliefde alles wat er nog in zit. Je verlangen is dromerig, vol overgave, en zoekt samensmelting.',
];

/** Waar liefde zich bij jou afspeelt: Venus per plaats. */
export const VENUS_HOUSE: string[] = [
  'Liefde zit in hoe je de wereld in stapt: je hebt iets innemends dat mensen naar je toe trekt.',
  'Liefde en bezit raken elkaar bij jou: je houdt door te geven en te delen, en wat je liefhebt wil je koesteren.',
  'Liefde vind je dichtbij: in gesprekken, in je buurt, in de mensen met wie je dagelijks optrekt.',
  'Liefde heeft bij jou een thuis nodig. Het is iets van binnenshuis, van familie en van wortels.',
  'Dit is de plaats waar Venus het liefst staat: plezier, spel en genot horen bij jou als vanzelf bij de liefde.',
  'Liefde vraagt bij jou werk. Zij komt via zorg, via het dagelijkse, soms via een omweg of met tegenslag.',
  'Liefde is bij jou gericht op de ander: op een vaste partner, op samen zijn als levensvorm.',
  'Liefde raakt bij jou aan wat diep en lastig is: aan verlies, aan angst om iemand kwijt te raken, aan wat je van een ander krijgt of erft.',
  'Liefde komt bij jou van ver: van reizen, van een andere wereld, of via wat je gelooft en leert.',
  'Liefde staat bij jou in het zicht: zij raakt aan je werk en je naam, en anderen kijken mee.',
  'Liefde groeit bij jou uit vriendschap. Zij komt via je kring en via wat je met anderen hoopt.',
  'Liefde speelt zich bij jou in stilte af: in het verborgene, in wat je voor jezelf houdt, soms in wat niet gezegd kan worden.',
];

/**
 * Wat een andere planeet met je Venus doet, per heel teken: in hetzelfde teken, soepel (sextiel, driehoek) of gespannen.
 * Mars ontbreekt: die heeft zijn eigen kaart, 'De vonk tussen Venus en Mars'.
 */
export const VENUS_WITH: Record<'sun' | 'moon' | 'mercury' | 'jupiter' | 'saturn', { together: string; soft: string; hard: string }> = {
  sun: {
    together: 'De Zon staat bij je Venus: je liefde wil stralen en gezien worden, en wie zo dicht bij het licht staat, houdt ook iets voor zichzelf.',
    soft: 'De Zon steunt je Venus: je liefde wil stralen, en je laat graag zien van wie je houdt.',
    hard: 'De Zon staat gespannen op je Venus: wat je verlangt en wie je wilt zijn, trekken niet altijd dezelfde kant op.' },
  moon: {
    together: 'De Maan staat bij je Venus: gevoel en verlangen vloeien bij jou in elkaar over, en je bent geliefd bij wie dicht bij je staat.',
    soft: 'De Maan steunt je Venus: gevoel en verlangen vloeien bij jou in elkaar over, en je bent geliefd bij wie dicht bij je staat.',
    hard: 'De Maan staat gespannen op je Venus: je behoefte aan nabijheid wisselt, en dat maakt je in de liefde veranderlijk.' },
  mercury: {
    together: 'Mercurius staat bij je Venus: woorden zijn bij jou voorspel. Je verleidt met taal, humor en speelsheid.',
    soft: 'Mercurius steunt je Venus: een goed gesprek windt je op, en je zegt zonder omweg wat je wilt.',
    hard: 'Mercurius staat gespannen op je Venus: je denkt zo lang over de liefde na dat je aan je eigen gevoel gaat twijfelen.' },
  jupiter: {
    together: 'Jupiter staat bij je Venus: je houdt royaal en met vertrouwen, en het geluk zoekt je in de liefde op.',
    soft: 'Jupiter steunt je Venus: je houdt royaal en met vertrouwen, en het geluk zoekt je in de liefde op.',
    hard: 'Jupiter staat gespannen op je Venus: je wilt veel, soms meer dan één leven aankan. Overdaad ligt op de loer.' },
  saturn: {
    together: 'Saturnus staat bij je Venus: je houdt ernstig en trouw, en je hart gaat langzaam open. Wat je eenmaal geeft, blijft.',
    soft: 'Saturnus steunt je Venus: je liefde is trouw en houdt stand, ook als het vuur even lager brandt.',
    hard: 'Saturnus staat gespannen op je Venus: tussen jou en wat je verlangt staat vaak een rem, uit angst, plicht of afstand. Liefde komt laat, en dan diep.' },
};

/** Je lust: Mars per element. Onomwonden geschreven: lust is lust. */
export const MARS_ELEMENT = [
  'Je lust is vuur. Zij slaat in één blik toe en wil dan nu, niet straks. Je houdt van de jacht, van veroveren en overweldigd worden, van seks die hijgt en lacht en niets inhoudt.',
  'Je lust is aards en traag. Zij bouwt zich op in je lijf, in huid op huid, in geur en gewicht en warmte. Je wilt de tijd nemen, alles voelen, en doorgaan tot je verzadigd bent.',
  'Je lust begint in je hoofd. Een zin, een blik die te lang duurt, een spel van aantrekken en ontwijken: daar word je opgewonden van. Je wilt verrast worden, en verveling dooft je sneller dan afwijzing.',
  'Je lust komt uit de diepte. Zij is geen honger maar een stroom: je wilt opgaan in de ander, je laten meevoeren, je overgeven. Zonder gevoel blijft je lijf stil; met gevoel ken je geen grens.',
];
export const MARS_STATE = {
  strong: 'Mars staat bij jou sterk: je weet wat je wilt en je gaat erop af, zonder je ervoor te schamen.',
  weak: 'Mars staat bij jou zwak: de lust is er wel, maar zij blijft makkelijk binnen. Je hebt iemand nodig bij wie je durft te vragen.',
  plain: '',
};

/** Wat de planeet die je Lot van Eros bestuurt over je verlangen zegt. */
export const EROS_LORD: Record<Planet, string> = {
  sun: 'Je verlangt naar wie straalt, en naar zelf gezien worden.',
  moon: 'Je verlangt naar geborgenheid en naar iemand bij wie je kunt thuiskomen.',
  mercury: 'Je verlangt naar iemand met wie het nooit uitgepraat raakt.',
  venus: 'Je verlangt naar schoonheid, tederheid en genot om het genot.',
  mars: 'Je verlangt naar spanning, naar veroveren en naar wie je uitdaagt.',
  jupiter: 'Je verlangt naar ruimte, naar iemand die je groter maakt.',
  saturn: 'Je verlangt naar wat blijft, ook als het moeite kost om er te komen.',
};

/** Hoe een lopende planeet nu je verlangen raakt. Het doel staat in de zin, zodat twee regels nooit gelijk zijn. */
const TARGET = { venus: 'je Venus', mars: 'je Mars', eros: 'je Lot van Eros' };
const WHAT = { venus: 'je verlangen naar nabijheid', mars: 'je lust', eros: 'wat je begeert' };
export function feelNow(mover: 'venus' | 'mars' | 'jupiter' | 'saturn', target: 'venus' | 'mars' | 'eros', hard: boolean, isReturn: boolean): string {
  if (isReturn && mover === 'venus') return 'Venus is terug op haar eigen plek: je weet weer wat je wilt en wat je lekker vindt, en je trekt het naar je toe.';
  if (isReturn && mover === 'mars') return 'Mars is terug op zijn eigen plek: je lust laadt zich opnieuw op. Fel, ongeduldig, en moeilijk te negeren.';
  const t = TARGET[target], w = WHAT[target];
  if (mover === 'venus') return hard ? `Venus prikkelt ${t}: ${w} wordt wakker, en richt zich op iets dat net buiten bereik ligt. Het laat je niet met rust.` : `Venus streelt ${t}: ${w} krijgt zachtheid. Je voelt je begeerlijk en toenadering gaat vanzelf.`;
  if (mover === 'mars') return hard ? `Mars zet ${t} in brand: ${w} wordt fel en ongeduldig. Hartstocht en ruzie liggen nu dicht bij elkaar.` : `Mars wakkert ${t} aan: ${w} staat aan. Je hebt zin, je durft, en het stroomt zonder te schuren.`;
  if (mover === 'jupiter') return hard ? `Jupiter blaast ${t} op: ${w} wil alles en meer, en maat houden kost moeite.` : `Jupiter opent ${t}: ${w} krijgt ruimte en vertrouwen, en je gunt jezelf genot.`;
  return hard ? `Saturnus drukt op ${t}: je voelt afstand, of een rem op ${w}. Dat gaat voorbij.` : `Saturnus maakt ${t} rustig: minder vuur, meer ernst en trouw in ${w}.`;
}
