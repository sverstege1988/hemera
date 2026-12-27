# Ochtendlezing schrijven

Deze instructie is voor de dagelijkse geplande taak. De taak schrijft één bestand per dag; de app toont het bovenaan Vandaag.

## Stappen

1. `npm ci`, daarna `npm run daily-facts` met `HEMERA_PROFILE` en `HEMERA_PROFILE_CODE` gezet (de geboortegegevens en de code staan in de opdracht van de taak, niet in deze repository).
2. Schrijf op basis van die uitvoer `public/reports/JJJJ-MM-DD.json` (de datum uit het veld `date`):

   ```json
   { "profile": "<veld profile uit de uitvoer>", "date": "JJJJ-MM-DD", "title": "één zin", "paragraphs": ["...", "...", "..."], "generatedAt": "<ISO-tijd van nu>" }
   ```
3. Verwijder lezingen ouder dan 14 dagen uit `public/reports/`.
4. Commit en push naar `main`. De publicatie gaat daarna vanzelf.

## Stijl

- Nederlands, je-vorm, drie korte alinea's van samen hooguit 130 woorden.
- Gewone taal. Geen vakwoorden als profectie, secte, jaarheer of aspect; zeg wat het betekent (bijvoorbeeld "de planeet van je jaar").
- Concreet over het leven: werk, geld, vrienden, thuis, gezondheid. Mag ongunstig zijn als de regels dat zeggen.
- Gebruik alleen wat in de uitvoer staat. Verzin geen standen, tijden of regels, en reken niets zelf uit.
- Het zwaarste gewicht eerst. Regels met `achtergrond: true` zijn de toon van deze weken, niet het nieuws van vandaag.
- Geen moderne psychologische duiding: geen "energie", "groeikans", "je innerlijke kind", geen Uranus, Neptunus of Pluto, geen zonneteken.
- Geen beloftes en geen medisch, juridisch of financieel advies. Het is overlevering, geen voorspelling.
- Noem geen naam, geboortedatum, geboorteplaats, leeftijd of tekens en graden uit de radix: het bestand is openbaar.
