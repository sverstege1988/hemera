/** Levensthema's: het hele spectrum, van succes tot angst. Eigen formuleringen. */
export type ThemeKey = 'succes' | 'nieuw' | 'verandering' | 'geluk' | 'zwaar' | 'alleen' | 'angst' | 'liefde' | 'geld' | 'thuis' | 'energie';
/** mee = het gaat met je mee, tegen = het vraagt iets van je, open = het kan beide kanten op. */
export type ThemeTone = 'mee' | 'tegen' | 'open';

export const THEMES: { key: ThemeKey; title: string; about: string }[] = [
  { key: 'succes', title: 'Succes en erkenning', about: 'Je werk, je naam en wat je bereikt.' },
  { key: 'nieuw', title: 'Nieuw op je pad', about: 'Nieuwe mensen, kansen, ideeën en een nieuw begin.' },
  { key: 'verandering', title: 'Grote veranderingen', about: 'Keerpunten: wat niet kan blijven zoals het was.' },
  { key: 'geluk', title: 'Geluk en vertrouwen', about: 'Periodes waarin het je goed gaat met jezelf en het leven meezit.' },
  { key: 'zwaar', title: 'Zware periodes', about: 'Druk, tegenwind en tijden die veel van je vragen.' },
  { key: 'alleen', title: 'Eenzaamheid en afzondering', about: 'Tijden waarin je je alleen voelt of je terugtrekt.' },
  { key: 'angst', title: 'Angst en onzekerheid', about: 'Twijfel, piekeren, overgevoeligheid en oude angsten.' },
  { key: 'liefde', title: 'Liefde en verlangen', about: 'Wat er in je hart en je relaties beweegt.' },
  { key: 'geld', title: 'Geld en bezit', about: 'Je inkomen, je zekerheid en je gevoel van eigenwaarde.' },
  { key: 'thuis', title: 'Thuis en familie', about: 'Je huis, je wortels en de mensen bij wie je hoort.' },
  { key: 'energie', title: 'Energie en kracht', about: 'Je daadkracht, je uithoudingsvermogen en je grenzen.' },
];
export const TONE_LABEL: Record<ThemeTone, string> = { mee: 'gaat met je mee', tegen: 'vraagt iets van je', open: 'kan beide kanten op' };

type T = { theme: ThemeKey; tone: ThemeTone; text: string };
const t = (theme: ThemeKey, tone: ThemeTone, text: string): T => ({ theme, tone, text });

/** Trage doorgangen. Sleutel: lopende planeet | s (zacht) of h (hard) | doel; of planeet | hoek voor een planeet op haar eigen geboortestand. */
export const THEME_PASS: Record<string, T> = {
  'jupiter|s|sun': t('geluk', 'mee', 'Je zelfvertrouwen groeit: je voelt je ruimer, en dingen lukken makkelijker dan anders.'),
  'jupiter|s|moon': t('geluk', 'mee', 'Je voelt je van binnen gedragen en tevreden: een tijd waarin het je goed gaat met jezelf.'),
  'jupiter|s|mc': t('succes', 'mee', 'Je werk of je richting krijgt wind mee: erkenning, een kans of een stap omhoog ligt binnen bereik.'),
  'jupiter|s|asc': t('nieuw', 'mee', 'Er komt iets nieuws op je pad: mensen, kansen of een frisse start. Je staat ervoor open.'),
  'jupiter|s|mercury': t('nieuw', 'mee', 'Nieuwe ideeën, een studie of een plan: je hoofd gaat open en je wilt leren.'),
  'jupiter|s|venus': t('liefde', 'mee', 'Je hart wordt ruimer: liefde, plezier en genieten komen makkelijker.'),
  'jupiter|s|mars': t('energie', 'mee', 'Je hebt meer energie en durf dan anders: wat je aanpakt, loopt.'),
  'jupiter|0': t('nieuw', 'mee', 'Jupiter keert terug op zijn geboorteplek, eens in de twaalf jaar: een nieuwe ronde van groei begint.'),

  'saturn|h|sun': t('zwaar', 'tegen', 'Je voelt druk en verantwoordelijkheid: het leven vraagt meer van je dan het teruggeeft. Wat je nu volhoudt, staat daarna stevig.'),
  'saturn|h|asc': t('zwaar', 'tegen', 'Je voelt je beperkt en op de proef gesteld: je wordt gevraagd serieus te kiezen wie je wilt zijn.'),
  'saturn|h|mc': t('zwaar', 'tegen', 'Je werk of je richting staat onder druk: wat niet meer past, wordt zwaar om te dragen.'),
  'saturn|h|moon': t('alleen', 'tegen', 'Je kunt je alleen voelen, ook met mensen om je heen. Een tijd waarin je leert jezelf te dragen.'),
  'saturn|h|venus': t('alleen', 'tegen', 'In liefde en vriendschap voel je afstand of gemis. Wat echt is blijft; wat niet klopt wordt voelbaar.'),
  'saturn|h|mercury': t('angst', 'tegen', 'Je hoofd is zwaar: zorgen en piekeren liggen op de loer. Het helpt om klein en concreet te denken.'),
  'saturn|h|mars': t('energie', 'tegen', 'Je energie stuit op een rem: dingen kosten meer moeite en gaan trager dan je wilt.'),
  'saturn|top': t('succes', 'open', 'Saturnus staat op je midhemel: je werk vraagt het uiterste, en je oogst wat je de afgelopen jaren hebt opgebouwd.'),
  'saturn|s|sun': t('succes', 'mee', 'Je bouwt gestaag: discipline loont en je wordt serieus genomen.'),
  'saturn|s|mc': t('succes', 'mee', 'Je werk krijgt stevigheid: wat je nu opbouwt, blijft staan.'),
  'saturn|0': t('verandering', 'open', 'Je Saturnus-terugkeer, eens in de 29 jaar: een drempel naar een volwassener leven. Wat niet bij je past, valt af.'),
  'saturn|toets': t('zwaar', 'tegen', 'Een toetsmoment in de cyclus van Saturnus: je kijkt of wat je hebt gebouwd nog klopt, en dat voelt als werk.'),

  'uranus|h|sun': t('verandering', 'open', 'Je wilt vrij: iets in je leven kan niet blijven zoals het was. Onrust, een doorbraak, soms een breuk.'),
  'uranus|h|asc': t('verandering', 'open', 'Je verandert zichtbaar: je stijl, je omgeving of je rol. Je past niet meer in het oude.'),
  'uranus|h|mc': t('verandering', 'open', 'Je werk of je richting kantelt, soms onverwacht.'),
  'uranus|h|moon': t('verandering', 'open', 'Je gevoelsleven en je thuis komen in beweging: wat vertrouwd was, verschuift.'),
  'uranus|h|venus': t('liefde', 'open', 'In de liefde wil je vrijheid en vernieuwing: iets verrassends, of iets wat losser moet.'),
  'uranus|180': t('verandering', 'open', 'De Uranus-oppositie, rond je veertigste: het verlangen om het halverwege je leven anders te doen.'),
  'uranus|toets': t('verandering', 'open', 'Een kantelpunt in de lange cyclus van Uranus: de behoefte om jezelf opnieuw uit te vinden.'),
  'uranus|h|mercury': t('verandering', 'open', 'Je denken staat onder stroom: plotselinge inzichten en onrust in je hoofd; je ziet dingen ineens anders.'),
  'neptune|90': t('angst', 'open', 'Neptunus vierkant zijn geboorteplek, rond je veertigste: oude zekerheden en dromen vervagen, en je vraagt je af waar je in gelooft.'),
  'pluto|90': t('verandering', 'open', 'Pluto vierkant zijn geboorteplek: een grondige opruiming halverwege je leven; wat je uit gewoonte vasthield, laat los.'),
  'uranus|s|sun': t('nieuw', 'mee', 'Er komt lucht en vernieuwing: iets onverwachts opent een deur, en je durft het anders te doen.'),
  'uranus|s|asc': t('nieuw', 'mee', 'Je treedt vrijer naar buiten en trekt nieuwe mensen en mogelijkheden aan.'),
  'uranus|s|mc': t('nieuw', 'mee', 'In je werk opent zich iets nieuws: een andere aanpak of een onverwachte kans.'),
  'uranus|s|mercury': t('nieuw', 'mee', 'Je denken wordt vrijer: ingevingen, nieuwe interesses en een frisse kijk.'),
  'uranus|s|venus': t('liefde', 'mee', 'Er komt lucht in je liefdesleven: je voelt je vrijer en nieuwsgierig naar wat anders kan.'),

  'neptune|h|sun': t('angst', 'tegen', 'Je bent minder zeker van jezelf en van je richting; alles voelt mistig. Dat is geen falen, wel een tijd om niets te forceren.'),
  'neptune|h|moon': t('angst', 'tegen', 'Je bent overgevoelig en sneller ongerust; stemmingen van anderen komen hard binnen. Rust en grenzen helpen.'),
  'neptune|h|mercury': t('angst', 'tegen', 'Je gedachten zijn wazig en je twijfelt sneller; zorgen kunnen groter lijken dan ze zijn.'),
  'neptune|h|asc': t('angst', 'tegen', 'Je weet minder goed wie je wilt zijn en hoe je overkomt. Die onzekerheid hoort bij een fase waarin je verandert.'),
  'neptune|h|mc': t('angst', 'tegen', 'Je richting vervaagt: je weet niet goed meer waar je naartoe werkt. Een nieuwe droom vormt zich langzaam.'),
  'neptune|h|venus': t('liefde', 'open', 'Je verlangt naar een grote liefde en ziet minder scherp wat er werkelijk is.'),
  'neptune|h|mars': t('energie', 'tegen', 'Je energie zakt soms weg en je wil is minder scherp; verdeel je krachten.'),
  'neptune|s|venus': t('liefde', 'mee', 'Je houdt zachter en met meer verbeelding; romantiek en tederheid liggen dichtbij.'),

  'pluto|h|sun': t('verandering', 'open', 'Een grondige verandering van wie je bent: iets ouds valt weg, en wat overblijft is echter.'),
  'pluto|h|asc': t('verandering', 'open', 'Hoe je in de wereld staat verandert ingrijpend: je laat een oude huid achter.'),
  'pluto|h|mc': t('verandering', 'open', 'Je werk of je plek in de wereld verandert ingrijpend; wat niet meer klopt, houdt geen stand.'),
  'pluto|h|moon': t('angst', 'tegen', 'Oude angsten en oud verdriet komen boven. Zwaar, en ook een kans om er eindelijk doorheen te gaan.'),
  'pluto|h|mercury': t('angst', 'tegen', 'Je gedachten graven diep en laten moeilijk los; malen en argwaan liggen op de loer.'),
  'pluto|h|venus': t('liefde', 'open', 'Je liefdesleven wordt van binnenuit omgewoeld: heftig, en oppervlakkig houden lukt niet meer.'),
  'pluto|h|mars': t('energie', 'open', 'Je wil wordt krachtiger en dwingender: veel kracht, die een richting nodig heeft.'),
  'pluto|s|venus': t('liefde', 'mee', 'Je liefde verdiept zich: je durft je meer te laten kennen.'),
};

/** Een trage planeet die door een huis loopt. Sleutel: planeet | huis. */
export const THEME_HOUSE: Record<string, T> = {
  'jupiter|1': t('nieuw', 'mee', 'Een nieuwe start: je treedt naar buiten en begint aan een nieuwe ronde van twaalf jaar.'),
  'jupiter|2': t('geld', 'mee', 'Je inkomen en je gevoel van eigenwaarde kunnen groeien.'),
  'jupiter|4': t('thuis', 'mee', 'Ruimte rond huis en familie: verhuizen, uitbreiden, of je meer thuis voelen waar je bent.'),
  'jupiter|5': t('geluk', 'mee', 'Plezier, spel en creativiteit krijgen ruimte; ook verliefdheid hoort daarbij.'),
  'jupiter|7': t('liefde', 'mee', 'Ontmoetingen en relaties groeien: je staat open voor een ander.'),
  'jupiter|9': t('nieuw', 'mee', 'Je wereld wordt groter: reizen, een studie of een nieuwe kijk op het leven.'),
  'jupiter|10': t('succes', 'mee', 'Je werk en je naam krijgen ruimte: zichtbaarheid, kansen en erkenning.'),
  'jupiter|11': t('geluk', 'mee', 'Vrienden, een groep en plannen voor de toekomst geven je vertrouwen.'),
  'saturn|1': t('zwaar', 'tegen', 'Je wordt strenger voor jezelf en neemt je leven serieus: zwaar, en het begin van iets wat je zelf opbouwt.'),
  'saturn|2': t('geld', 'tegen', 'Geld vraagt discipline: zuiniger leven, of bouwen aan zekerheid die blijft.'),
  'saturn|4': t('thuis', 'tegen', 'Huis en familie vragen zorg en verantwoordelijkheid; je legt een fundament.'),
  'saturn|6': t('energie', 'tegen', 'Je werk en je lijf vragen discipline: je merkt je grenzen en leert ermee leven.'),
  'saturn|7': t('liefde', 'open', 'Relaties worden ernstig: je bindt je voor echt, of je laat los wat niet klopt.'),
  'saturn|8': t('angst', 'tegen', 'Je kijkt verlies, afhankelijkheid en wat je vreest in de ogen. Niet licht, wel helder.'),
  'saturn|10': t('succes', 'open', 'Het hoogtepunt van verantwoordelijkheid in je werk: je wordt gezien op wat je kunt, en het vraagt veel.'),
  'saturn|12': t('alleen', 'tegen', 'Een tijd van terugtrekken en afronden. Eenzamer dan anders, en nodig voor wat hierna begint.'),
  'uranus|1': t('verandering', 'open', 'Jaren waarin je jezelf opnieuw uitvindt en je niet meer in een oude rol laat passen.'),
  'uranus|2': t('geld', 'open', 'Je inkomen en wat je waardevol vindt komen in beweging: minder vast, meer eigen keuze.'),
  'uranus|4': t('thuis', 'open', 'Je thuis en je basis komen in beweging: verhuizen, een andere manier van wonen, of verschuivingen in de familie.'),
  'uranus|7': t('liefde', 'open', 'Relaties worden vrijer en onvoorspelbaarder: je zoekt een ander soort verbinding.'),
  'uranus|10': t('verandering', 'open', 'Je loopbaan of je richting kan verrassend anders lopen dan gepland.'),
};

/** Klassiek: de plaats van je jaar (jaarprofectie). */
export const THEME_YEAR: Record<number, T> = {
  1: t('nieuw', 'open', 'Je jaar staat in je eerste plaats: een jaar dat om jouzelf draait, en waarin een nieuwe ronde van twaalf jaar begint.'),
  2: t('geld', 'open', 'Je jaar staat in je tweede plaats: geld en middelen zijn het onderwerp van dit levensjaar.'),
  4: t('thuis', 'open', 'Je jaar staat in je vierde plaats: huis, familie en je wortels staan dit levensjaar voorop.'),
  5: t('geluk', 'mee', 'Je jaar staat in je vijfde plaats, de plaats van het goede geluk: plezier, liefde en wat je maakt.'),
  6: t('zwaar', 'tegen', 'Je jaar staat in je zesde plaats: een jaar van werk, plicht en letten op je krachten. De traditie rekent het tot de lastige jaren.'),
  7: t('liefde', 'open', 'Je jaar staat in je zevende plaats: een partner of een ander tegenover je is het onderwerp van dit levensjaar.'),
  8: t('angst', 'tegen', 'Je jaar staat in je achtste plaats: de traditie verbindt die met vrees en verlies. Een jaar om rustig aan te doen.'),
  9: t('nieuw', 'mee', 'Je jaar staat in je negende plaats: reizen, leren en een ruimere blik.'),
  10: t('succes', 'mee', 'Je jaar staat in je tiende plaats: werk, daden en aanzien. Wat je doet, wordt gezien.'),
  11: t('geluk', 'mee', 'Je jaar staat in je elfde plaats, de plaats van de goede geest: vrienden, steun en wensen die uitkomen.'),
  12: t('alleen', 'tegen', 'Je jaar staat in je twaalfde plaats: de traditie verbindt die met afzondering en verborgen tegenwerking. Een jaar om rustig aan te doen en af te ronden.'),
};

/** Klassiek: Jupiter en Saturnus over een geboortestand. Gebeurtenissen, geen gemoed: steun of tegenwerking. */
export const THEME_PASS_K: Record<string, T> = {
  'saturn|0': t('verandering', 'open', 'Saturnus keert terug op zijn geboorteplaats, eens in de dertig jaar. In de overlevering sluit daarmee een tijdvak van het leven en begint een volgend: wat je draagt, wordt opnieuw verdeeld.'),
  'jupiter|0': t('nieuw', 'mee', 'Jupiter keert terug op zijn geboorteplaats, eens in de twaalf jaar: volgens de overlevering begint een nieuwe ronde van voorspoed.'),
  'jupiter|s|sun': t('succes', 'mee', 'Jupiter steunt je Zon: aanzien, gunst van wie boven je staat, en een goede naam.'),
  'jupiter|s|moon': t('geluk', 'mee', 'Jupiter steunt je Maan: het dagelijks leven loopt voorspoedig, en je lichaam en je huis hebben het goed.'),
  'jupiter|s|asc': t('geluk', 'mee', 'Jupiter kijkt gunstig naar je ascendant: het leven zit mee, en hulp komt op het goede moment.'),
  'jupiter|s|mercury': t('nieuw', 'mee', 'Jupiter steunt je Mercurius: goed nieuws, een geslaagde afspraak, voordeel uit leren of handel.'),
  'jupiter|s|venus': t('liefde', 'mee', 'Jupiter steunt je Venus: voorspoed in liefde, vriendschap en genoegens.'),
  'jupiter|s|mars': t('energie', 'mee', 'Jupiter tempert en richt je Mars: wat je onderneemt, slaagt.'),
  'jupiter|s|saturn': t('succes', 'mee', 'Jupiter verlicht je Saturnus: een last wordt lichter, en oud werk levert eindelijk iets op.'),
  'saturn|h|sun': t('zwaar', 'tegen', 'Saturnus drukt op je Zon: de oude leer verbindt dit met tegenwerking van gezag, vertraging en minder aanzien, en raadt aan grote stappen uit te stellen.'),
  'saturn|h|moon': t('alleen', 'tegen', 'Saturnus drukt op je Maan: de oude leer verbindt dit met afstand van naasten, zorgen om het dagelijkse en een tijd van afzondering.'),
  'saturn|h|asc': t('zwaar', 'tegen', 'Saturnus drukt op je ascendant: het leven gaat stroef, en je krachten worden op de proef gesteld.'),
  'saturn|h|mercury': t('angst', 'tegen', 'Saturnus drukt op je Mercurius: zorgen, vertraging in afspraken en papieren, en een zwaar hoofd.'),
  'saturn|h|venus': t('alleen', 'tegen', 'Saturnus drukt op je Venus: volgens de overlevering een tijd van afstand of verkoeling in liefde en vriendschap, met minder genoegens.'),
  'saturn|h|mars': t('energie', 'tegen', 'Saturnus stuit op je Mars: ondernemen stokt, en doordrukken geeft schade. Wachten is wijzer.'),
  'saturn|h|jupiter': t('geld', 'tegen', 'Saturnus drukt op je Jupiter: voorspoed stokt en inkomsten lopen terug of komen later.'),
  'saturn|s|sun': t('succes', 'mee', 'Saturnus steunt je Zon: wat je met geduld opbouwt, krijgt gewicht en blijft.'),
  'saturn|s|moon': t('thuis', 'mee', 'Saturnus steunt je Maan: vastigheid in huis en in het dagelijks leven.'),
};
/** Klassiek: Jupiter en Saturnus door een plaats (heel teken). */
export const THEME_PLACE: Record<string, T> = {
  'jupiter|1': t('geluk', 'mee', 'Jupiter loopt door je eerste plaats: gezondheid, aanzien en een leven dat meezit.'),
  'jupiter|2': t('geld', 'mee', 'Jupiter loopt door je tweede plaats: inkomsten en bezit nemen toe.'),
  'jupiter|4': t('thuis', 'mee', 'Jupiter loopt door je vierde plaats: voorspoed rond huis, grond en ouders.'),
  'jupiter|5': t('geluk', 'mee', 'Jupiter loopt door je vijfde plaats, die van het goede geluk: plezier, liefde en wat je voortbrengt gedijen.'),
  'jupiter|7': t('liefde', 'mee', 'Jupiter loopt door je zevende plaats: gunstig voor een verbintenis en voor wie tegenover je staat.'),
  'jupiter|9': t('nieuw', 'mee', 'Jupiter loopt door je negende plaats: reizen, leren en wijze raad komen op je pad.'),
  'jupiter|10': t('succes', 'mee', 'Jupiter loopt door je tiende plaats: je daden worden gezien, met aanzien en bevordering.'),
  'jupiter|11': t('geluk', 'mee', 'Jupiter loopt door je elfde plaats, die van de goede geest: vrienden helpen en wensen komen uit.'),
  'jupiter|12': t('alleen', 'open', 'Jupiter loopt door je twaalfde plaats: hij staat daar uit het zicht van je ascendant en helpt volgens de leer weinig; wat hij geeft, komt stil of laat.'),
  'saturn|1': t('zwaar', 'tegen', 'Saturnus loopt door je eerste plaats: het lichaam en het leven vragen zorg; een tijd van ernst.'),
  'saturn|2': t('geld', 'tegen', 'Saturnus loopt door je tweede plaats: krapte, of geld dat alleen met moeite binnenkomt.'),
  'saturn|4': t('thuis', 'tegen', 'Saturnus loopt door je vierde plaats: zorgen om huis of ouders, en lasten die je thuis draagt.'),
  'saturn|6': t('zwaar', 'tegen', 'Saturnus loopt door je zesde plaats, die van het slechte geluk: zwaar werk en letten op je gezondheid.'),
  'saturn|7': t('alleen', 'tegen', 'Saturnus loopt door je zevende plaats: volgens de overlevering afstand of ernst tussen jou en een partner; verbintenissen worden beproefd.'),
  'saturn|8': t('angst', 'tegen', 'Saturnus loopt door je achtste plaats: de traditie verbindt die met vrees en verlies. Een tijd om rustig aan te doen.'),
  'saturn|10': t('succes', 'open', 'Saturnus loopt door je tiende plaats: zware verantwoordelijkheid in je werk. Wie het draagt, wint aanzien; wie het ontloopt, verliest het.'),
  'saturn|12': t('alleen', 'tegen', 'Saturnus loopt door je twaalfde plaats, die van de slechte geest: de traditie verbindt die met afzondering, verborgen tegenwerking en eenzaamheid.'),
};
