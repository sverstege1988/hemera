import type { Body } from '../core/astro';
import type { Point, Valence, ModernTone, YearTheme } from '../core/modern';

/** Teksten voor de moderne leeswijze: psychologisch, over binnenwereld en beleving. Eigen verwoording. */
export const PSY: Record<Point, string> = {
  sun: 'je kern en je levenskracht', moon: 'je gevoel en je behoeften', mercury: 'je denken en je manier van praten', venus: 'je liefde en wat je waardevol vindt',
  mars: 'je wil en je daadkracht', jupiter: 'je vertrouwen en je groei', saturn: 'je grenzen en je verantwoordelijkheid', uranus: 'je drang naar vrijheid',
  neptune: 'je verbeelding en je overgave', pluto: 'je diepste drijfveren', asc: 'hoe je de wereld tegemoet treedt', mc: 'je richting en je plek in de wereld',
};
export const NAME_M: Record<Point, string> = { sun: 'Zon', moon: 'Maan', mercury: 'Mercurius', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturnus', uranus: 'Uranus', neptune: 'Neptunus', pluto: 'Pluto', asc: 'ascendant', mc: 'midhemel' };
export const THE_M = (p: Point) => (p === 'sun' ? 'de Zon' : p === 'moon' ? 'de Maan' : p === 'asc' ? 'je ascendant' : p === 'mc' ? 'je midhemel' : NAME_M[p]);
export const ON_M = (p: Point) => (p === 'asc' ? 'je ascendant' : p === 'mc' ? 'je midhemel' : `je ${NAME_M[p]}`);

/** Wat een lopende planeet innerlijk met je doet, per gevoelskleur. */
export const TRANSIT: Record<Body, Record<Valence, string>> = {
  sun: { flow: 'Er valt licht op dit deel van jezelf: je voelt je helder en aanwezig.', friction: 'Je voelt je bekeken of op de proef gesteld; wat je wilt en wat er van je gevraagd wordt, wringen.', intense: '' },
  moon: { flow: 'Een halve dag lang voelt dit licht en vertrouwd aan.', friction: 'Een halve dag lang ben je hier kwetsbaar en snel geraakt.', intense: '' },
  mercury: { flow: 'Je gedachten vinden woorden: een goed moment om iets uit te spreken of te begrijpen.', friction: 'Je hoofd draait overuren; je praat langs iemand heen of piekert.', intense: '' },
  venus: { flow: 'Je voelt je zachter en meer verbonden; je gunt jezelf en een ander iets goeds.', friction: 'Je verlangt naar bevestiging en bent gevoelig voor afwijzing.', intense: '' },
  mars: { flow: 'Je hebt energie en moed, en zin om iets aan te pakken.', friction: 'Je bent geprikkeld en ongeduldig: boosheid zit dicht onder de oppervlakte.', intense: '' },
  jupiter: { flow: 'Je voelt ruimte en vertrouwen; iets in je durft groter te denken.', friction: 'Je wilt meer dan er past, en overschat makkelijk wat je aankunt.', intense: '' },
  saturn: { flow: 'Je voelt je stevig en nuchter: je kunt iets dragen en afmaken.', friction: 'Je voelt druk, twijfel of zwaarte. Iets vraagt je om volwassen te worden en te kiezen.', intense: '' },
  uranus: { flow: 'Je voelt lucht en speelruimte: iets ouds mag anders.', friction: 'Je bent onrustig en wilt uitbreken. Onverwachte gevoelens en omslagen horen erbij.', intense: 'Iets in je wordt wakker geschud. Je herkent jezelf even niet, en precies daar zit de vrijheid.' },
  neptune: { flow: 'Je bent ontvankelijk en fijngevoelig; inspiratie en mededogen stromen.', friction: 'Je voelt je mistig en onzeker over wat echt is. Je verlangt naar iets wat je niet kunt aanwijzen.', intense: 'De grenzen van dit deel van jezelf vervagen. Dat kan voelen als verlies en als overgave tegelijk.' },
  pluto: { flow: 'Je voelt een stille kracht: je durft dieper te kijken en iets los te laten.', friction: 'Iets wat je vasthield staat onder druk. Oude angst, jaloezie of machtsstrijd komt boven om gezien te worden.', intense: 'Dit deel van jezelf wordt van binnenuit omgewoeld. Wat niet meer klopt, houdt het niet; wat overblijft is echter.' },
};

export const TONE: Record<ModernTone, { title: string; text: string }> = {
  licht: { title: 'Een lichte dag', text: 'Wat je voelt en wat je wilt lopen vandaag dezelfde kant op. Het kost je weinig moeite om jezelf te zijn.' },
  schurend: { title: 'Een dag die schuurt', text: 'Er zit vandaag spanning op je binnenwereld. Dat is geen pech maar informatie: het laat zien waar iets in je aandacht vraagt.' },
  intens: { title: 'Een intense dag', text: 'Er gebeurt van binnen veel tegelijk: iets stroomt en iets wringt. Verwacht sterke gevoelens, in beide richtingen.' },
  stil: { title: 'Een stille dag', text: 'Er wordt vandaag weinig aan je getrokken. Ruimte om bij te komen en te merken hoe het echt met je gaat.' },
};
export const YEAR: Record<YearTheme, { title: string; text: string }> = {
  groei: { title: 'Een jaar van groei', text: 'Van de trage planeten maakt Jupiter dit jaar het zwaarste aspect met je horoscoop. In de moderne leeswijze hoort daar ruimte en zin in meer bij; waar het aspect schuurt ook de neiging om te veel te willen.' },
  opbouw: { title: 'Een jaar van opbouw', text: 'Van de trage planeten maakt Saturnus dit jaar het zwaarste aspect met je horoscoop. In de moderne leeswijze gaat het dan om kiezen, begrenzen en dragen. Dat kan zwaar voelen, en wat je nu bouwt blijft staan.' },
  ommekeer: { title: 'Een jaar van ommekeer', text: 'Van de trage planeten maakt Uranus dit jaar het zwaarste aspect met je horoscoop. In de moderne leeswijze wil er dan iets in je vrij: onrust, plotselinge inzichten en de moed om het anders te doen.' },
  verdieping: { title: 'Een jaar van verdieping', text: 'Van de trage planeten maakt Neptunus of Pluto dit jaar het zwaarste aspect met je horoscoop. In de moderne leeswijze gebeurt het werk dan onder de oppervlakte: oude lagen komen los, en je komt dichter bij wat echt van jou is.' },
  rust: { title: 'Een jaar zonder grote verschuivingen', text: 'Geen van de trage planeten maakt dit jaar een exact aspect met je horoscoop. Een jaar om te leven met wat er is.' },
};

export const SIGN_STYLE = ['direct, vurig en ongeduldig', 'rustig, zintuiglijk en vasthoudend', 'nieuwsgierig, beweeglijk en veelzijdig', 'gevoelig, zorgzaam en beschermend', 'warm, trots en expressief', 'precies, dienstbaar en kritisch', 'afwegend, charmant en op harmonie gericht', 'intens, onderzoekend en gesloten', 'ruim, optimistisch en vrijheidslievend', 'ernstig, ambitieus en beheerst', 'onafhankelijk, origineel en afstandelijk', 'meevoelend, dromerig en grenzeloos'];
export const SUN_SIGN = [
  'Je wilt jezelf bewijzen door te beginnen. Je komt tot leven waar iets nieuw is en waar je voorop mag gaan.', 'Je wilt iets opbouwen dat blijft. Je komt tot leven in rust, in je zintuigen en in wat je met je handen kunt vastpakken.',
  'Je wilt begrijpen en verbinden. Je komt tot leven in gesprek, in afwisseling en in alles wat je nog niet weet.', 'Je wilt koesteren en ergens bij horen. Je komt tot leven waar je je veilig voelt en voor iemand kunt zorgen.',
  'Je wilt stralen en iets van jezelf geven. Je komt tot leven waar je gezien wordt en mag scheppen.', 'Je wilt van nut zijn en het goed doen. Je komt tot leven waar je iets kunt verbeteren en verfijnen.',
  'Je wilt evenwicht en een ander tegenover je. Je komt tot leven in ontmoeting, schoonheid en eerlijkheid.', 'Je wilt tot de bodem gaan. Je komt tot leven waar iets echt is, ook als het donker is.',
  'Je wilt zin en ruimte. Je komt tot leven waar je horizon opschuift en je ergens in kunt geloven.', 'Je wilt iets bereiken en erop kunnen bouwen. Je komt tot leven met een doel, een taak en verantwoordelijkheid.',
  'Je wilt vrij zijn en bijdragen aan iets groters. Je komt tot leven waar je anders mag zijn en vooruit mag denken.', 'Je wilt opgaan in iets dat groter is dan jij. Je komt tot leven in verbeelding, mededogen en stilte.',
];
export const MOON_SIGN = [
  'Je voelt snel en fel. Je hebt beweging en ruimte nodig om je goed te voelen, en je bent zo weer over iets heen.', 'Je voelt traag en diep. Je hebt rust, aanraking en vastigheid nodig; verandering maakt je onrustig.',
  'Je voelt via je hoofd. Je hebt gesprek en afwisseling nodig, en praten is jouw manier van verwerken.', 'Je voelt alles, ook wat van een ander is. Je hebt een thuis en geborgenheid nodig om tot rust te komen.',
  'Je voelt groot en warm. Je hebt waardering en aandacht nodig, en je verzorgt anderen met gulheid.', 'Je voelt in details. Je hebt orde en nut nodig om je veilig te voelen, en je maakt je snel zorgen.',
  'Je voelt je goed als het tussen mensen klopt. Je hebt harmonie en gezelschap nodig, en ruzie raakt je diep.', 'Je voelt intens en houdt het binnen. Je hebt vertrouwen en diepgang nodig, en je vergeet niet snel.',
  'Je voelt je goed als er ruimte is. Je hebt vrijheid en perspectief nodig, en zwaarte schud je liever af.', 'Je voelt beheerst. Je hebt houvast en iets te doen nodig, en je laat pas laat zien wat je raakt.',
  'Je voelt met afstand. Je hebt vrijheid en vriendschap nodig, en te veel nabijheid benauwt je.', 'Je voelt grenzeloos mee. Je hebt stilte en verbeelding nodig om op te laden, en je raakt snel vol van anderen.',
];
export const ASC_SIGN = [
  'Je komt de wereld in met vaart: recht op je doel af, en wie je ontmoet merkt meteen dat je er bent.', 'Je komt de wereld in met rust: bedaard, stevig, en je laat je niet opjagen.',
  'Je komt de wereld in met vragen: licht, beweeglijk en altijd in gesprek.', 'Je komt de wereld in met voelsprieten: voorzichtig, hartelijk, en eerst de sfeer aftastend.',
  'Je komt de wereld in met warmte: zichtbaar, zelfverzekerd en gul.', 'Je komt de wereld in met aandacht: bescheiden, oplettend en behulpzaam.',
  'Je komt de wereld in met charme: vriendelijk, tegemoetkomend en gericht op de ander.', 'Je komt de wereld in met een blik die doordringt: terughoudend, alert en moeilijk te peilen.',
  'Je komt de wereld in met een glimlach: open, enthousiast en altijd onderweg.', 'Je komt de wereld in met ernst: beheerst, betrouwbaar en ernstiger dan je leeftijd doet vermoeden.',
  'Je komt de wereld in op je eigen manier: vriendelijk, eigenzinnig en een beetje op afstand.', 'Je komt de wereld in zonder harde randen: zacht, ontvankelijk en moeilijk vast te pakken.',
];
export const HOUSE_M = ['je identiteit en je verschijning', 'je eigenwaarde en je geld', 'je denken, leren en dagelijkse contacten', 'je thuis, je wortels en je innerlijke basis', 'je creativiteit, spel en verliefdheid', 'je werk, je gewoonten en je gezondheid', 'je relaties en wie je tegenover je zoekt', 'intimiteit, verlies en wat je met een ander deelt', 'zingeving, reizen en wat je gelooft', 'je loopbaan en je roeping', 'je vrienden, je idealen en je plek in een groep', 'je onbewuste, je stilte en wat je loslaat'];
export const ELEMENT_M = ['vuur: je leeft vanuit geestdrift en wilskracht', 'aarde: je leeft vanuit het tastbare en het haalbare', 'lucht: je leeft vanuit ideeën en contact', 'water: je leeft vanuit gevoel en verbondenheid'];
export const ELEMENT_MISSING = ['Vuur ontbreekt: geestdrift en zelfvertrouwen komen niet vanzelf, en je zoekt ze vaak bij anderen.', 'Aarde ontbreekt: het praktische en het lijfelijke vragen bij jou bewuste aandacht.', 'Lucht ontbreekt: afstand nemen en erover praten gaat je niet vanzelf af.', 'Water ontbreekt: je gevoel laat zich niet makkelijk lezen, ook niet door jezelf.'];
export const MODE_M = ['hoofdtekens: je begint en zet in gang', 'vaste tekens: je houdt vol en houdt vast', 'beweeglijke tekens: je past je aan en beweegt mee'];

/** Aspect in de radix: hoe twee delen van jezelf met elkaar omgaan. */
export const NATAL_ASPECT: Record<Valence, string> = {
  flow: 'ze werken als vanzelf samen. Dit is een talent dat je zo gewoon vindt dat je het bijna niet opmerkt.',
  friction: 'ze schuren tegen elkaar. Dat geeft innerlijke spanning, en juist daardoor veel kracht en ontwikkeling.',
  intense: 'ze zijn versmolten. Je kunt ze niet los van elkaar beleven, en samen kleuren ze alles wat je doet.',
};

/** Moonology: de Maan van de dag per teken, en het thema van Nieuwe en Volle Maan per teken. Eigen samenvatting. */
export const MOON_DAY = [
  'Maan in Ram: een dag om te beginnen en voor jezelf op te komen. Kort lontje, veel daadkracht.', 'Maan in Stier: een dag om te vertragen en te genieten. Zorg goed voor je lijf en je geld.',
  'Maan in Tweelingen: een dag voor gesprekken, berichten en nieuwe ideeën. Je hoofd is druk.', 'Maan in Kreeft: een dag voor thuis, familie en je gevoel. Je bent gevoeliger dan anders.',
  'Maan in Leeuw: een dag om je te laten zien, te spelen en lief te hebben. Gun jezelf aandacht.', 'Maan in Maagd: een dag om te ordenen, op te ruimen en voor je gezondheid te zorgen.',
  'Maan in Weegschaal: een dag voor ontmoeting, evenwicht en schoonheid. Zoek het samen.', 'Maan in Schorpioen: een dag met diepe gevoelens. Goed voor eerlijkheid, loslaten en intimiteit.',
  'Maan in Boogschutter: een dag voor ruimte, avontuur en het grotere plaatje. Je bent optimistisch.', 'Maan in Steenbok: een dag om serieus werk te maken van je plannen. Je bent nuchter en doelgericht.',
  'Maan in Waterman: een dag voor vrienden, vrijheid en iets anders dan anders. Je hebt afstand nodig.', 'Maan in Vissen: een dag voor rust, dromen en meevoelen. Je grenzen zijn dun.',
];
export const NEW_MOON = ['een nieuw begin voor jezelf, moed en eigen initiatief', 'zekerheid, geld, genieten en eigenwaarde', 'leren, schrijven, praten en nieuwe contacten', 'thuis, familie en een veilige basis', 'creativiteit, plezier, liefde en zelfexpressie', 'gezondheid, gewoonten en je dagelijks werk', 'je relaties, samenwerking en evenwicht', 'intimiteit, gedeeld geld en innerlijke kracht', 'reizen, studie en een ruimere kijk', 'je loopbaan, je doelen en je naam', 'vriendschap, je idealen en de toekomst', 'rust, spiritualiteit en vergeving'];
export const FULL_MOON = ['boosheid, haast en de drang om het alleen te doen', 'koppigheid, vasthouden en angst om tekort te komen', 'piekeren, versnippering en loze woorden', 'oude pijn, afhankelijkheid en je terugtrekken', 'trots, de behoefte aan applaus en drama', 'zelfkritiek, zorgen en perfectionisme', 'pleasen, twijfel en jezelf wegcijferen', 'wrok, jaloezie en de behoefte aan controle', 'overdrijven, weglopen en het beter weten', 'hardheid, plichtsgevoel en angst om te falen', 'afstandelijkheid, eigenwijsheid en je niet willen binden', 'slachtofferschap, vluchten en vage grenzen'];
