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

/** Moderne Maand. */
export const TONE_SHORT = { licht: 'licht', schurend: 'schurend', intens: 'intens', stil: 'stil' };
export const RETRO: Record<string, { retro: string; direct: string }> = {
  mercury: { retro: 'Mercurius loopt terug: je denken keert naar binnen. Een periode om te herlezen, te herzien en af te maken; misverstanden en vertraging in berichten horen erbij.', direct: 'Mercurius loopt weer vooruit: wat vastzat in je hoofd of in een gesprek komt los. Besluiten die je uitstelde kun je nu nemen.' },
  venus: { retro: 'Venus loopt terug: je herweegt wat en wie je waardevol vindt. Oude liefdes en oude verlangens kunnen door je hoofd gaan; in de moderne leeswijze een tijd om te voelen wat je werkelijk wilt.', direct: 'Venus loopt weer vooruit: je weet weer beter wat je wilt in liefde en in wat je waardevol vindt.' },
  mars: { retro: 'Mars loopt terug: je daadkracht keert naar binnen. Boosheid of verlangen dat je inhield kan zich laten voelen; een tijd om te kijken wat je werkelijk drijft, zonder dat je iets hoeft door te duwen.', direct: 'Mars loopt weer vooruit: je energie richt zich weer naar buiten en je kunt doorpakken.' },
};
export const ECLIPSE_M = (house: number | null) => `Dit is een verduistering: in de moderne leeswijze een lunatie die zwaarder weegt en langer doorwerkt${house ? ' in dit levensgebied' : ''}.`;

/** Moderne Liefde. */
export const DESC_SIGN = [
  'Je valt voor wie direct, moedig en onafhankelijk is: iemand die je wakker schudt en voorop durft te gaan.', 'Je valt voor wie rustig, trouw en zintuiglijk is: iemand bij wie je kunt landen.',
  'Je valt voor wie snel, geestig en nieuwsgierig is: iemand met wie het gesprek nooit ophoudt.', 'Je valt voor wie zorgzaam en gevoelig is: iemand bij wie je je veilig en gekoesterd voelt.',
  'Je valt voor wie warm, trots en vrijgevig is: iemand die straalt en jou laat stralen.', 'Je valt voor wie attent, bescheiden en betrouwbaar is: iemand die er gewoon is en het goed doet.',
  'Je valt voor wie charmant, eerlijk en evenwichtig is: iemand die naast je staat als gelijke.', 'Je valt voor wie intens, loyaal en ondoorgrondelijk is: iemand die je helemaal wil kennen.',
  'Je valt voor wie vrij, optimistisch en avontuurlijk is: iemand die je wereld groter maakt.', 'Je valt voor wie serieus, stabiel en doelgericht is: iemand op wie je kunt bouwen.',
  'Je valt voor wie eigenzinnig, vrij en anders is: iemand die je niet opsluit en je verrast.', 'Je valt voor wie zacht, dromerig en meevoelend is: iemand in wie je kunt opgaan.',
];
export const LOVE_HOUSE: Record<5 | 7 | 8, { title: string; text: string }> = {
  5: { title: 'Verliefdheid en spel', text: 'Je vijfde huis gaat over verliefd worden, flirten, plezier en het begin van iets.' },
  7: { title: 'Een partner', text: 'Je zevende huis gaat over de ander tegenover je: een vaste relatie, en wat je daarin zoekt en tegenkomt.' },
  8: { title: 'Intimiteit en seks', text: 'Je achtste huis gaat over wat je deelt als de deur dicht is: seksualiteit, overgave, vertrouwen en de angst om te verliezen.' },
};
export const HOUSE_RULER_M: Record<Body, string> = {
  sun: 'je wilt hier gezien worden en er iets van jezelf in leggen', moon: 'je gevoel en je behoefte aan geborgenheid sturen dit gebied', mercury: 'het begint bij jou met praten, en het blijft goed zolang je elkaar begrijpt',
  venus: 'het gaat hier om genieten, aantrekken en harmonie', mars: 'je gaat erop af, met vuur en soms met strijd', jupiter: 'je zoekt hier ruimte, groei en overvloed',
  saturn: 'je bent hier voorzichtig en serieus, en het rijpt met de jaren', uranus: 'je hebt hier vrijheid en verrassing nodig, en het loopt zelden volgens het boekje',
  neptune: 'je verlangt hier naar samensmelting en idealiseert makkelijk', pluto: 'het is hier alles of niets, met diepte, macht en overgave',
};
/** Venus in aspect met een andere planeet: hoe je liefhebt. */
export const VENUS_ASPECT: Record<Exclude<Body, 'venus'>, Record<Valence, string>> = {
  sun: { flow: 'Je bent makkelijk om van te houden en straalt warmte uit.', friction: 'Je wilt geliefd worden om wie je bent, en twijfelt daar soms aan.', intense: 'Liefde en identiteit zijn bij jou één: je wilt beminnen en bemind worden met je hele wezen.' },
  moon: { flow: 'Wat je nodig hebt en wat je verlangt gaan samen: je bent hartelijk en geeft makkelijk genegenheid.', friction: 'Wat je nodig hebt en wat je aantrekt lopen niet gelijk: je zoekt geborgenheid én opwinding, zelden in dezelfde persoon.', intense: 'Je gevoel en je liefde zijn versmolten: je houdt teder, zorgzaam en heel persoonlijk.' },
  mercury: { flow: 'Je laat liefde blijken in woorden en geniet van een goed gesprek met wie je liefhebt.', friction: 'Je denkt veel na over wat je voelt; hoofd en hart willen niet altijd hetzelfde.', intense: 'Je verleidt met taal en humor; voor jou is praten een vorm van aanraken.' },
  mars: { flow: 'Tederheid en lust gaan bij jou samen: je weet wat je wilt en kunt het laten merken.', friction: 'Aantrekking en strijd liggen dicht bij elkaar: je valt voor wie je uitdaagt, en hartstocht en ruzie wisselen elkaar af.', intense: 'Liefde en lust zijn bij jou één vuur: je bemint met je hele lijf en ontvlamt snel.' },
  jupiter: { flow: 'Je houdt royaal en met vertrouwen, en trekt geluk aan in de liefde.', friction: 'Je wilt veel en verwacht veel; je belooft of verlangt makkelijk meer dan haalbaar is.', intense: 'Je liefde is groot, gul en uitbundig: je geeft en geniet zonder zuinigheid.' },
  saturn: { flow: 'Je bent trouw en neemt liefde serieus; wat je opbouwt houdt stand.', friction: 'Je bent voorzichtig met je hart en laat iemand niet snel dichtbij. Liefde kan voelen als iets wat je moet verdienen, ook als dat niet hoeft; met tijd en vertrouwen wordt het lichter.', intense: 'Liefde en ernst zijn bij jou verbonden: je geeft je niet snel, maar dan voor lang.' },
  uranus: { flow: 'Je hebt vrijheid nodig in de liefde en voelt je thuis bij wie anders is.', friction: 'Je verlangt naar nabijheid én naar ruimte, en die twee trekken aan je. Je bloeit op bij iemand die je vrij laat en met wie het nooit helemaal vastligt.', intense: 'Je liefdesleven is onvoorspelbaar en elektrisch: je kunt niet houden van wat gewoon is.' },
  neptune: { flow: 'Je houdt met verbeelding en mededogen, en ziet het mooiste in een ander.', friction: 'Je houdt met veel verbeelding en ziet in een ander graag het mooiste. Het helpt je om af en toe te toetsen of je de ander ziet of je droom.', intense: 'Je verlangt naar een liefde die alles overstijgt, en kunt je er helemaal in oplossen.' },
  pluto: { flow: 'Je houdt diep en trouw, en durft je werkelijk te laten kennen.', friction: 'Liefde gaat bij jou diep en raakt aan je angst om te verliezen. Je wilt je helemaal geven, en vertrouwen is voor jou de sleutel.', intense: 'Je houdt alles of niets: liefde verandert je, en half werk bestaat niet.' },
};
/** Mars in aspect met een andere planeet: hoe je begeert. */
export const MARS_ASPECT: Record<Exclude<Body, 'mars' | 'venus'>, Record<Valence, string>> = {
  sun: { flow: 'Je weet wat je wilt en gaat ervoor: je verlangen en je wil trekken één lijn.', friction: 'Je verlangen botst met je eigen wil: je wilt veel, snel, en je vecht soms tegen jezelf.', intense: 'Je bent één en al drang: je wilt met heel je wezen, vurig en ongeduldig.' },
  moon: { flow: 'Je gevoel en je lust voeden elkaar: als je je veilig voelt, durf je alles.', friction: 'Je gevoel en je lust trekken aan elkaar: je verlangt fel, en raakt snel geprikkeld of gekwetst als het niet stroomt.', intense: 'Je begeert met je hele gevoel: heftig, instinctief en van het ene moment op het andere.' },
  mercury: { flow: 'Woorden winden je op: je verleidt met wat je zegt en hoe je het zegt.', friction: 'Je hoofd en je lijf lopen niet gelijk: je denkt te snel, of praat waar je wilt voelen.', intense: 'Je verlangen leeft in je hoofd en op je tong: scherp, snel en uitdagend.' },
  jupiter: { flow: 'Je begeert royaal en met plezier; lust is voor jou iets om van te genieten, niet om je voor te schamen.', friction: 'Je wilt veel en je wilt meer: je verlangen kent weinig maat, en genoeg is lastig te voelen.', intense: 'Je lust is groot, gul en avontuurlijk: je gaat er vol in.' },
  saturn: { flow: 'Je verlangen is beheerst en heeft uithoudingsvermogen: je neemt de tijd, en dat loont.', friction: 'Je houdt je verlangen in, uit voorzichtigheid of uit angst om het fout te doen. Als de rem eraf mag, zit er veel kracht onder.', intense: 'Je verlangen staat onder je eigen toezicht: je houdt je in, en als je gaat, ga je beheerst en met uithoudingsvermogen.' },
  uranus: { flow: 'Je verlangen houdt van verrassing: het onverwachte, het vrije en het ongewone winden je op.', friction: 'Je verlangen is rusteloos en plotseling: het vlamt op en dooft, en laat zich niet vastleggen.', intense: 'Je lust is elektrisch: snel, eigenzinnig en wars van elke sleur.' },
  neptune: { flow: 'Je begeert met verbeelding: sfeer, fantasie en overgave doen meer dan haast.', friction: 'Je verlangen is diffuus: je weet niet altijd wat je wilt, en droomt er soms liever over dan dat je het pakt.', intense: 'Je lust lost op in fantasie en overgave: je wilt verdwijnen in het moment, en hebt soms moeite om te zeggen wat je zelf wilt.' },
  pluto: { flow: 'Je verlangen gaat diep en heeft kracht: je wilt echt contact, geen spel aan de oppervlakte.', friction: 'Je begeert alles of niets. Lust raakt bij jou aan macht en overgave, en dat kan net zo beangstigen als aantrekken.', intense: 'Je lust is intens en allesomvattend: je wilt tot op de bodem, en half werk raakt je niet.' },
};
/** Een lopende planeet op je Venus, Mars of Maan, gelezen voor de liefde: [stroomt, schuurt of intens]. */
export const LOVE_TRANSIT: Record<'venus' | 'mars' | 'moon', Record<Body, [string, string]>> = {
  venus: {
    sun: ['Je voelt je aantrekkelijk en open: liefde geven en krijgen gaat makkelijk.', 'Je wilt gezien en bemind worden, en merkt scherper wat je daarin mist.'],
    moon: ['Een paar uur ben je zacht en aanhankelijk: je hebt zin in nabijheid.', 'Een paar uur ben je gevoelig voor hoe iemand op je reageert.'],
    mercury: ['Lieve woorden komen vanzelf: een goed moment om te zeggen wat je voelt.', 'Je weegt elk woord over liefde; zeggen wat je voelt vraagt even moed.'],
    venus: ['Je hart staat open en je geniet makkelijker van aandacht en aanraking.', 'Je verlangt naar meer warmte dan je nu voelt, en merkt wat je werkelijk wilt in de liefde.'],
    mars: ['Tederheid krijgt vuur: je voelt je begeerd en begeert terug.', 'Aantrekking en prikkeling lopen door elkaar: je wilt iemand dichtbij en raakt er snel door geraakt.'],
    jupiter: ['Je hart wordt ruimer: je durft meer te verwachten van de liefde en geeft guller.', 'Je verlangt naar veel, misschien naar meer dan er nu is; je hart wil groter leven.'],
    saturn: ['Je liefde wordt rustiger en steviger: je voelt wat blijft en waar je op kunt bouwen.', 'Je voelt afstand of ernst in de liefde, en vraagt je af wat echt is. Wat de toets doorstaat, wordt hechter.'],
    uranus: ['Er komt lucht in je liefdesleven: je voelt je vrijer en nieuwsgierig naar wat anders kan.', 'Je hart is onrustig: je verlangt naar vrijheid, opwinding of iets heel anders dan wat je kent.'],
    neptune: ['Je houdt zachter en met meer verbeelding; romantiek en tederheid liggen dichtbij.', 'Je verlangt naar een liefde die alles goedmaakt, en ziet minder scherp wat er werkelijk is.'],
    pluto: ['Je liefde verdiept zich: je durft je meer te laten kennen.', 'Je liefdesleven wordt van binnenuit omgewoeld: wat je voelt is heftig, en oppervlakkig houden lukt niet meer.'],
  },
  mars: {
    sun: ['Je voelt je krachtig in je lijf en hebt zin om het initiatief te nemen.', 'Je bent sneller opgewonden en sneller geprikkeld; je energie zoekt een uitweg.'],
    moon: ['Een paar uur zit je lekker in je lijf en heb je zin.', 'Een paar uur ben je kort aangebonden; lust en irritatie liggen dicht bij elkaar.'],
    mercury: ['Je zegt makkelijker wat je wilt, en flirten gaat vanzelf.', 'Je bent scherp van tong; wat als plagen begint kan steken.'],
    venus: ['Je verlangen wordt verwarmd: je voelt je aantrekkelijk en hebt zin in aanraking.', 'Je wilt iemand, en dat willen maakt je ongedurig.'],
    mars: ['Je lust en je daadkracht krijgen een duw: je voelt je levendig en vol zin.', 'Je drift staat op scherp: veel energie, veel zin, weinig geduld.'],
    jupiter: ['Je verlangen groeit en durft: je hebt zin, vertrouwen en energie.', 'Je wilt veel en je wilt het nu; je lust kent even weinig maat.'],
    saturn: ['Je verlangen wordt geduldiger en gerichter: je weet wat je wilt en kunt erop wachten.', 'Je voelt een rem op je verlangen: minder zin, of zin die niet weg kan. Het vraagt geduld met jezelf.'],
    uranus: ['Je lust krijgt lucht en speelruimte: je hebt zin om iets nieuws te proberen.', 'Je verlangen is onrustig en plotseling; je wilt uitbreken uit wat gewoon is.'],
    neptune: ['Je verlangen wordt zachter en dromeriger: fantasie en overgave trekken je aan.', 'Je weet minder goed wat je wilt; je verlangen is vaag, en je energie zakt soms weg.'],
    pluto: ['Je lust verdiept zich: je voelt meer kracht en durft meer van jezelf te laten zien.', 'Je verlangen wordt van binnenuit omgewoeld: intenser, dwingender, en dichter bij wat je werkelijk drijft.'],
  },
  moon: {
    sun: ['Je voelt je gezien en op je gemak bij wie je liefhebt.', 'Wat je nodig hebt en wat je wilt botsen even; je bent gevoeliger voor hoe een ander reageert.'],
    moon: ['Een paar uur voel je je thuis bij jezelf, en daardoor ook bij een ander.', 'Een paar uur ben je kwetsbaar en heb je meer geruststelling nodig dan anders.'],
    mercury: ['Praten over wat je voelt gaat makkelijk.', 'Je piekert over wat je voelt; uitspreken helpt meer dan binnenhouden.'],
    venus: ['Je voelt je gekoesterd en hebt zin om te koesteren.', 'Je hebt behoefte aan warmte en bevestiging, en mist het sneller als het uitblijft.'],
    mars: ['Je gevoel krijgt vuur: je bent direct en warm in wat je laat merken.', 'Je bent snel geraakt en reageert fel op wie dichtbij staat.'],
    jupiter: ['Je voelt je ruim en vol vertrouwen bij wie je liefhebt.', 'Je gevoel loopt over: je wilt meer nabijheid, meer zekerheid, meer van alles.'],
    saturn: ['Je gevoel komt tot rust: je weet beter wat je nodig hebt en bij wie je dat vindt.', 'Je voelt je alleen of zwaar van binnen, ook met mensen om je heen. Het gaat erom dat je zelf leert dragen wat je nodig hebt.'],
    uranus: ['Je gevoel krijgt ruimte: je hebt zin in iets nieuws in hoe je leeft en liefhebt.', 'Je gevoelsleven is onrustig; je hebt meer ruimte nodig dan je gewend bent, en dat verrast ook jezelf.'],
    neptune: ['Je bent zacht, ontvankelijk en meevoelend; je voelt fijn aan wat een ander nodig heeft.', 'Je bent heel gevoelig en neemt makkelijk de stemming van een ander over; je grenzen vragen aandacht.'],
    pluto: ['Je gevoel verdiept zich: oude behoeften worden helder, en je durft ze te laten zien.', 'Je gevoelsleven wordt van binnenuit omgewoeld: oude pijn en oude behoeften komen boven om gezien te worden.'],
  },
};
/** Een lopende planeet over je descendant: wie je tegenover je zoekt. */
export const DESC_TRANSIT: Partial<Record<Body, string>> = {
  jupiter: 'Je staat opener tegenover een ander: ontmoetingen voelen ruimer, en je durft meer te verwachten van samen.',
  saturn: 'Je kijkt ernstig naar wat je met een ander hebt of wilt: wat echt is wordt steviger, en wat niet klopt wordt voelbaar.',
  uranus: 'Je hebt behoefte aan meer vrijheid in hoe je je verbindt; wat vastzat in een relatie wil anders.',
  neptune: 'Je verlangt naar versmelting en ziet een ander door een zachte waas; het vraagt aandacht om te zien wie er werkelijk tegenover je staat.',
  pluto: 'Hoe je je aan een ander verbindt verandert grondig: je wilt diepte en echtheid, en half werk houdt geen stand.',
};
/** Wat een lopende planeet in je vijfde, zevende of achtste huis doet. */
export const VISIT: Record<string, string> = {
  venus: 'Venus loopt er nu doorheen: dit gebied voelt lichter en aantrekkelijker.', mars: 'Mars loopt er nu doorheen: meer vuur, initiatief en wrijving in dit gebied.',
  jupiter: 'Jupiter loopt er nu doorheen: dit gebied groeit, en je durft er meer van te verwachten.', saturn: 'Saturnus loopt er nu doorheen: dit gebied vraagt ernst en keuzes, en je merkt wat echt is.',
  uranus: 'Uranus loopt er nu doorheen: dit gebied wordt losser, vrijer en onvoorspelbaarder.', neptune: 'Neptunus loopt er nu doorheen: dit gebied wordt zachter en minder duidelijk, met verlangen en soms illusie.',
  pluto: 'Pluto loopt er nu doorheen: dit gebied verandert grondig, en oppervlakkig blijven lukt er niet.',
};
