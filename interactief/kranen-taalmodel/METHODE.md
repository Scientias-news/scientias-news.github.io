# Methode: een taalmodel als waterleiding

Dit element legt uit hoe een neuraal netwerk, de basis van taalmodellen (LLM's), het volgende
woord voorspelt. Het is een **didactisch speelgoedmodel**, geen echt taalmodel. Er worden geen
externe gegevens geladen.

## Het model

- **Invoer.** Elke voorbeeldzin heeft zes woorden. Elk woord zet één grote kraan op een vaste
  stand tussen 0,1 en 1 (tabel `WOORD` in `physics.js`). Die standen zijn met de hand gekozen,
  zodat de vijf zinnen duidelijk van elkaar verschillen. In een echt taalmodel krijgt elk woord
  een lange rij getallen (een *embedding*) die het model zelf leert.
- **Lagen.** Zes invoertrechters, twee lagen van acht trechters en vijf bekers. Een trechter is
  verbonden met de trechters die er ongeveer onder liggen (`BEREIK` = 0,40), wat 102 buisjes geeft.
- **Gewichten.** Elk buisje heeft een kraantje met een stand tussen 0 (dicht) en 1 (open).
  Het water dat doorstroomt is het niveau van de trechter erboven maal die stand.
- **Niet-lineariteit.** Een trechter telt alle instroom op en geeft hoogstens 1 door; boven een
  instroom van 1,6 loopt hij over (`OVERLOOP`). Dat lijkt op een begrensde activatiefunctie.
- **Uitvoer.** De bekers tellen de instroom op. Het percentage is het aandeel van een beker in al
  het water. Een echt taalmodel rekent met een *softmax* over tienduizenden mogelijke woorden.

Alle gewichten en invoerwaarden zijn niet-negatief: water kan niet terugstromen. Echte netwerken
hebben ook negatieve gewichten.

## Leren

De knop *Laat het model leren* gebruikt *simulated annealing*: draai een willekeurig kraantje een
willekeurig stukje (hooguit een halve slag) en bekijk het resultaat voor alle vijf zinnen. De
strafscore is de som over de zinnen van −ln(aandeel van de juiste beker). Wordt die lager, dan
blijft de nieuwe stand. Wordt die hoger, dan blijft hij soms toch staan, vooral in het begin,
zodat het model niet vastloopt. Het leren stopt zodra bij alle vijf zinnen de juiste beker het
volst is.

Echte taalmodellen leren anders: met *backpropagation* berekenen ze voor alle gewichten tegelijk
welke kant ze op moeten, en dat over biljoenen woorden tekst.

In een test met acht verschillende beginstanden lukte het leren elke keer, na 3.000 tot 31.000
pogingen. Op het scherm is dat 3 tot 30 seconden.

## Beperkingen

- Geen aandachtmechanisme (*attention*), geen woordvolgorde-informatie behalve de positie van de kraan.
- Vijf vaste zinnen en vijf mogelijke uitkomsten; het model kan niets nieuws ‘begrijpen’.
- De kraanstanden van de woorden zijn met de hand gekozen.

Model en tekening: Scientias, december 2026. Inhoudelijke controle: nog te doen.
