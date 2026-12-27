# Hemera

Dagrapport volgens de Hellenistische astrologie, berekend vanuit je geboortehoroscoop. Een installeerbare webapp die volledig op het toestel rekent en offline werkt.

- Zeven klassieke planeten, tropische dierenriem, hele-teken-huizen, secte, waardigheden, loten
- Tijdheren: jaar- en maandprofectie, zodiakale vrijlating
- Dagoordeel uit de Maan, doorgangen over de radix (met sterkte en duur) en planeeturen
- Optionele moderne laag (Uranus, Neptunus, Pluto), gescheiden van het klassieke oordeel

Geboortegegevens staan alleen in de browseropslag van het toestel, niet in deze repository. De tests gebruiken een verzonnen profiel.

## Ontwikkelen

```
npm install
npm run dev      # lokaal draaien
npm test         # rekenkern en dagregels
npm run build    # naar dist/
```

`src/core` is de rekenkern (ook bruikbaar in Node), `src/texts` de Nederlandse teksten, `src/report.ts` het rapport, `src/ui` de schermen. De ochtendlezing door Claude staat beschreven in `docs/ochtendlezing.md`.
