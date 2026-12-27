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
  'Je lust is vuur. Eén blik en je staat in brand: je hart bonkt, je handen willen, en wachten voelt als pijn. Je wilt jagen en gevangen worden, grijpen en gegrepen worden. Je vrijt zoals je ademt als je rent: hijgend, gretig, met je hele lijf en zonder iets achter te houden. Na afloop wil je nog een keer.',
  'Je lust is aards en diep. Zij kruipt langzaam omhoog door je lijf, van je huid naar je buik, tot je nergens anders meer aan kunt denken. Je wilt ruiken, proeven, gewicht voelen, warmte tegen warmte. Je neemt de tijd en je wilt alles: elke centimeter, elke zucht. Je houdt pas op als je helemaal verzadigd bent, en zelfs dan blijf je liggen.',
  'Je lust begint in je hoofd en zakt dan als een vonk naar beneden. Een zin die blijft hangen, een blik die een seconde te lang duurt, een vinger die net niet aanraakt: daar loop je van vol. Je wilt gespeeld en uitgedaagd worden, geplaagd tot je het niet meer houdt. Fantasie is je brandstof; je vrijt met je verbeelding net zo hard als met je lijf.',
  'Je lust komt uit de diepte, als een vloed. Zij is geen trek maar een honger van je hele wezen: je wilt verdrinken in de ander, opengaan, je laten nemen door wat je voelt. Als je je veilig weet, ken je geen grens en geen schaamte, en vrij je tot je niet meer weet waar jij ophoudt en de ander begint.',
];
export const MARS_STATE = {
  strong: 'Mars staat bij jou sterk: je weet precies wat je wilt, je gaat erop af en je schaamt je nergens voor. Je lust is een kracht waar je op kunt bouwen.',
  weak: 'Mars staat bij jou zwak: de lust brandt wel, maar zij blijft vaak binnen. Bij iemand die je vertrouwt en die vraagt wat je wilt, komt zij los, en dan verrast zij jullie allebei.',
  plain: '',
};

/** Wat de planeet die je Lot van Eros bestuurt over je verlangen zegt. */
export const EROS_LORD: Record<Planet, string> = {
  sun: 'Je begeert wie straalt. Je wilt bewonderd worden en zelf bewonderen, en je raakt in vuur van iemand die de ruimte vult.',
  moon: 'Je begeert geborgenheid. Het is de arm om je heen, de geur van iemand bij wie je thuis bent, die je lijf wakker maakt.',
  mercury: 'Je begeert een geest. Iemand met wie het nooit uitgepraat raakt, die je verleidt met woorden en je met één zin kan laten blozen.',
  venus: 'Je begeert schoonheid en genot om het genot. Tederheid, zachtheid, een lijf dat zich laat liefhebben: je kunt er niet genoeg van krijgen.',
  mars: 'Je begeert spanning. Je wilt veroveren, uitgedaagd worden, voelen dat het erom gaat. Hoe meer weerstand, hoe heter het wordt.',
  jupiter: 'Je begeert ruimte en overvloed. Iemand die je groter maakt, met wie alles kan en niets klein hoeft te blijven.',
  saturn: 'Je begeert wat blijft. Je verlangen is traag en hardnekkig: het wacht, het houdt vol, en het brandt jaren later nog.',
};

/** Hoe een lopende planeet nu je verlangen raakt. Het doel staat in de zin, zodat twee regels nooit gelijk zijn. */
const TARGET = { venus: 'je Venus', mars: 'je Mars', eros: 'je Lot van Eros' };
const WHAT = { venus: 'je verlangen naar nabijheid', mars: 'je lust', eros: 'wat je begeert' };
export function feelNow(mover: 'venus' | 'mars' | 'jupiter' | 'saturn', target: 'venus' | 'mars' | 'eros', hard: boolean, isReturn: boolean, direct = false): string {
  if (direct && mover === 'mars') return isReturn ? 'Mars is terug op zijn eigen plek: je bent deze dagen gewoon geil. Het zit in je hele lijf en het wil eruit.' : hard ? `Mars zet ${TARGET[target]} in brand: je bent geil en kortaf tegelijk. Je wilt nu seks, of je krijgt ruzie; soms allebei.` : `Mars wakkert ${TARGET[target]} aan: je hebt zin in seks en je durft erom te vragen. Je lijf doet het, zonder gedoe.`;
  if (direct && mover === 'venus') return isReturn ? 'Venus is terug op haar eigen plek: je voelt je lekker in je lijf en je hebt zin om aangeraakt te worden.' : hard ? `Venus prikkelt ${TARGET[target]}: je verlangt naar iemand die je nu niet kunt hebben, en het maakt je onrustig en geil.` : `Venus streelt ${TARGET[target]}: je voelt je aantrekkelijk en je hebt zin in huid, in zoenen, in lang en traag vrijen.`;
  if (isReturn && mover === 'venus') return 'Venus is terug op haar eigen plek: je weet weer wat je wilt en wat je lekker vindt. Je voelt je mooi, je hebt zin, en je trekt het naar je toe.';
  if (isReturn && mover === 'mars') return 'Mars is terug op zijn eigen plek: je lust laadt zich helemaal opnieuw op. Je voelt het in je hele lijf: fel, ongeduldig, niet te negeren.';
  const t = TARGET[target], w = WHAT[target];
  if (mover === 'venus') return hard ? `Venus prikkelt ${t}: ${w} wordt wakker en richt zich op iets dat net buiten bereik ligt. Het kriebelt, het trekt, en het laat je niet met rust.` : `Venus streelt ${t}: ${w} wordt zacht en warm. Je voelt je begeerlijk, je huid wil aangeraakt worden, en toenadering gaat vanzelf.`;
  if (mover === 'mars') return hard ? `Mars zet ${t} in brand: ${w} wordt fel, ongeduldig en moeilijk te houden. Je wilt nu. Hartstocht en ruzie liggen dicht bij elkaar, en het een kan zo overslaan in het ander.` : `Mars wakkert ${t} aan: ${w} staat aan en je lijf weet het. Je hebt zin, je durft, je neemt het initiatief, en het stroomt zonder te schuren.`;
  if (mover === 'jupiter') return hard ? `Jupiter blaast ${t} op: ${w} wil alles, en dan nog meer. Maat houden kost moeite, en eerlijk gezegd wil je dat ook niet.` : `Jupiter opent ${t}: ${w} krijgt ruimte en vertrouwen. Je gunt jezelf genot, royaal en zonder schuldgevoel.`;
  return hard ? `Saturnus drukt op ${t}: je voelt afstand, of een rem op ${w}. Het vuur is er nog, maar het zit onder de as. Dat gaat voorbij.` : `Saturnus maakt ${t} rustig: minder vlam, meer gloed. Wat je voelt wordt ernstiger en trouwer.`;
}

/**
 * Directe varianten, alleen getoond als de gebruiker 'Directe taal over seks' aanzet.
 * Zelfde regels, zonder omwegen gezegd.
 */
export const MARS_ELEMENT_DIRECT = [
  'Je bent snel geil en je wilt het dan meteen. Eén blik is genoeg: je hart bonkt, je wordt warm tussen je benen, en wachten is een kwelling. Je houdt van seks die hard en gretig is: kleren uit, tegen de muur, hijgen, lachen, bijten. Je wilt nemen en genomen worden, en als je klaar bent wil je nog een keer.',
  'Je wordt langzaam geil, en dan door en door. Het begint in je huid en zakt naar je buik tot je aan niets anders meer kunt denken. Je wilt naakt tegen naakt liggen, ruiken, proeven, likken, gewicht op je voelen. Je houdt van lange, trage seks waarbij niets wordt overgeslagen, en je stopt pas als je helemaal leeg en verzadigd bent.',
  'Je wordt geil van wat er gezegd en gedacht wordt. Een zin in je oor, een bericht midden op de dag, een hand die net niet aanraakt: je loopt ervan vol. Je houdt van plagen en geplaagd worden, van uitstellen tot je het niet meer houdt, van hardop zeggen wat je wilt doen. Je komt net zo hard klaar van een fantasie als van een aanraking.',
  'Je wordt geil als je je overgeeft. Het is bij jou geen trek maar een vloed: je wilt je laten nemen, opengaan, verdrinken in iemand. Als je je veilig voelt, ken je geen schaamte en geen rem: je kreunt, je huilt bijna, je klampt je vast, en je vrijt tot je niet meer weet waar jij ophoudt en de ander begint.',
];
export const VM_DIRECT: Record<string, string> = {
  '0': 'Venus en Mars staan bij jou in hetzelfde teken: van wie je houdt, daar wil je ook mee naar bed, en met wie je naar bed gaat, daar ga je van houden. Je kunt niet half geil zijn. Je wordt in één klap verliefd én opgewonden, en seks zonder gevoel laat je koud.',
  '60': 'Venus en Mars steunen elkaar: je kunt iemand teder kussen en in dezelfde adem tegen het bed drukken. Lief en geil gaan bij jou samen, zonder dat het een het ander in de weg zit. Je weet wat je lekker vindt en je kunt het vragen.',
  '120': 'Venus en Mars steunen elkaar: je kunt iemand teder kussen en in dezelfde adem tegen het bed drukken. Lief en geil gaan bij jou samen, zonder dat het een het ander in de weg zit. Je weet wat je lekker vindt en je kunt het vragen.',
  '90': 'Venus en Mars staan gespannen op elkaar: je wordt geil van wrijving. Van iemand die je tegenspreekt, die niet toegeeft, die je moet veroveren. Ruzie en seks liggen bij jou een deur van elkaar, en de beste seks heb je vaak vlak na de ergste ruzie.',
  '180': 'Venus en Mars staan tegenover elkaar: je wilt teder bemind worden en hard genomen, en het liefst door dezelfde persoon. De aantrekking tot wie je tegenpool is, is bijna dwingend. Je kunt er slecht nee tegen zeggen, ook als je weet dat het ingewikkeld wordt.',
  'null': 'Venus en Mars staan in tekens die elkaar niet zien: houden van en geil zijn zijn bij jou twee aparte dingen. Je kunt met iemand naar bed willen zonder er iets bij te voelen, en van iemand houden zonder dat je lijf meedoet. Waar ze samenvallen, is het een verrassing.',
};

/** Liefde en lust op één dag. Elke tekst in een warme en een directe variant. */
export const DAY_TONE: Record<'warm' | 'vurig' | 'gespannen' | 'stil', { title: string; warm: string; direct: string }> = {
  warm: { title: 'Een dag voor zachtheid', warm: 'Je hart staat open en je huid wil aangeraakt worden. Toenadering kost je vandaag minder moeite dan anders.', direct: 'Je hebt vandaag zin in zoenen, in tegen iemand aan liggen, in traag en lief vrijen. Zeg wat je wilt: je vraagt er vandaag makkelijker om dan anders.' },
  vurig: { title: 'Een dag met vuur', warm: 'Je lijf is wakker en je verlangen wil ergens heen. Er zit vaart en durf in de dag: wat je voelt, wil je ook laten merken.', direct: 'Je bent vandaag geil, en het is niet subtiel. Je lijf wil seks, je durft erom te vragen, en je hebt weinig geduld voor omwegen.' },
  gespannen: { title: 'Een dag met wrijving', warm: 'Er zit spanning op de liefde vandaag. Verlangen en ergernis liggen dicht bij elkaar; wat je zoekt en wat er is, passen niet helemaal.', direct: 'Je bent prikkelbaar en opgewonden door elkaar. Er is kans op ruzie, en op seks die daar vlak achteraan komt. Of je trekt je terug en hebt nergens zin in.' },
  stil: { title: 'Een rustige dag in de liefde', warm: 'Er beweegt vandaag weinig rond liefde en verlangen. Het is er, op de achtergrond, zonder dat het iets van je vraagt.', direct: 'Geen bijzondere zin en geen bijzondere onrust vandaag. Je lust doet waar zij zin in heeft, zonder duwtje van de hemel.' },
};
export const MOON_VENUS = {
  together: { warm: 'De Maan staat vandaag in het teken van je Venus: je bent gevoelig, aanhalig en makkelijk te raken.', direct: 'De Maan staat vandaag in het teken van je Venus: je wilt knuffelen, aangeraakt worden, dichtbij zijn.' },
  soft: { warm: 'De Maan steunt je Venus vandaag: je bent ontvankelijk en genegenheid stroomt vanzelf.', direct: 'De Maan steunt je Venus vandaag: je hebt zin in aanraking en het kost geen moeite om lief te zijn.' },
  hard: { warm: 'De Maan staat gespannen op je Venus vandaag: je verlangt naar nabijheid, maar het komt er scheef uit.', direct: 'De Maan staat gespannen op je Venus vandaag: je wilt aandacht en krijgt haar niet zoals je wilt, en dat maakt je kribbig.' },
};
export const MOON_MARS = {
  together: { warm: 'De Maan staat vandaag in het teken van je Mars: je lust ligt dicht onder de huid.', direct: 'De Maan staat vandaag in het teken van je Mars: je bent snel opgewonden en je lijf laat het merken.' },
  soft: { warm: 'De Maan steunt je Mars vandaag: je hebt energie en zin, en je durft.', direct: 'De Maan steunt je Mars vandaag: je hebt zin in seks en je neemt makkelijk het initiatief.' },
  hard: { warm: 'De Maan staat gespannen op je Mars vandaag: je bent ongeduldig en snel ontvlambaar, in elke zin.', direct: 'De Maan staat gespannen op je Mars vandaag: je bent geil en geïrriteerd tegelijk, en het kan beide kanten op.' },
};
export const MOON_TO = {
  venus: { soft: { warm: 'En de Maan loopt vandaag naar Venus toe: de dag wordt zachter naarmate hij vordert.', direct: 'En de Maan loopt vandaag naar Venus toe: tegen die tijd heb je zin in iemand, en de sfeer is ernaar.' }, hard: { warm: 'En de Maan botst vandaag op Venus: je wilt meer genegenheid dan je krijgt.', direct: 'En de Maan botst vandaag op Venus: je wilt meer dan je krijgt, in bed en daarbuiten.' } },
  mars: { soft: { warm: 'En de Maan loopt vandaag naar Mars toe: je krijgt er vaart en durf bij.', direct: 'En de Maan loopt vandaag naar Mars toe: je wordt in de loop van de dag steeds geiler.' }, hard: { warm: 'En de Maan botst vandaag op Mars: kort lontje, en veel vuur.', direct: 'En de Maan botst vandaag op Mars: kort lontje en veel zin. Ruzie of seks, of eerst het een en dan het ander.' } },
};

/** Rustige dag waarop toch iets licht meespeelt: de tekst leidt de regels in, in plaats van ze te ontkennen. */
export const STIL_MET = { warm: 'Geen grote beweging vandaag rond liefde en verlangen. Wat er wel speelt, kleurt de dag licht:', direct: 'Geen grote zin en geen grote onrust vandaag. Wat er wel speelt, kleurt de dag een beetje:' };
