# Methode: een gesprek als waterleiding

Dit element volgt het begin van een echt gesprek tussen een Scientias-redacteur en Claude
(Anthropic) in Claude Code, december 2026. De redacteur vroeg om een tekening op basis van een
schets in een map. Het element laat zien wat er daarna gebeurde, ronde voor ronde en token voor
token, met de beeldtaal van kranen, trechters en buizen uit het element *Een taalmodel als waterleiding*.

## Wat letterlijk uit het gesprek komt (zeker)

- De volgorde van de rondes: eerst een opdracht om de map te bekijken (`ls`), het resultaat,
  het opvragen van het plaatje, het plaatje zelf, het schrijven van een tekenscript, het
  uitvoeren daarvan, een mislukte omzetting naar PNG (‘Failed to open’), een nieuwe poging met
  het volledige pad, het opvragen van de eigen tekening en de eerste zin aan de redacteur:
  ‘Eerste versie ziet er goed uit.’
- De gekozen tokens per ronde volgen die echte opdrachten en teksten. Paden zijn ingekort
  (`…/tekening`) en lange stukken zijn met ‘…’ samengevat.
- De schets is die van de redacteur. Het tweede plaatje is een verkleinde versie van de tekening
  die Claude maakte; het is een latere versie dan het plaatje dat Claude op dat moment bekeek.

## Wat algemeen bekend is over taalmodellen

Tekst en beeld worden in tokens geknipt; elk token krijgt een rij getallen (inbedding) en een
eigen ‘hoofdleiding’ (residustroom) door alle lagen. Elke laag heeft een aandachtsdeel, waarin
een token informatie ophaalt bij eerdere tokens met gewichten die per invoer worden berekend, en
een verwerkingsdeel met vaste, geleerde gewichten. Alleen de positie van het laatste token
bepaalt de kansverdeling voor het volgende token. Het gekozen token komt achteraan de invoer erbij.
Gereedschapsaanroepen zijn ook tokens; het programma eromheen (Claude Code) voert ze uit en voegt
het resultaat als nieuwe invoer toe.

## Wat geschat, verzonnen of onbekend is

- Hoe de tekst precies in tokens is geknipt.
- Het aantal lagen en gewichten van het gebruikte model (niet openbaar).
- De kandidaten en percentages in de bekers: verzonnen ter illustratie, wel vast zodat elke
  lezer hetzelfde ziet. De winnaar is steeds het token dat echt volgde.
- De standen van de paarse aandachtskraantjes: willekeurig getekend.
- Het aantal beeldtokens (± 760) is geschat met breedte × hoogte / 750 voor 631 × 903 pixels.

## Interpretatie

Woorden als ‘wil’, ‘denkt’ en ‘ziet’ beschrijven wat het model deed in mensentaal. Wát er
gebeurde staat vast; die woorden zijn invulling. De verborgen denktekst van het model wordt
alleen als ‘denk…’ getoond; de inhoud ervan staat niet in dit element. Of zo’n denktekst de
werkelijke reden is voor wat volgt, is van binnenuit niet na te gaan.

## Beperkingen

Sterk vereenvoudigd: in werkelijkheid zijn er duizenden tokens vóór het zichtbare venster,
tienduizenden mogelijke bekers en tientallen lagen. Wat Claude op deze pagina over zichzelf
vertelt, komt uit wat er over taalmodellen geschreven is, niet uit waarneming van binnenuit.

Model, tekst en tekening: Claude, december 2026. Inhoudelijke controle: nog te doen.
