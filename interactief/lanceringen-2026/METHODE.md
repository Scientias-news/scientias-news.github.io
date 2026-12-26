# Methode: alle lanceringen van 2026

## Bronnen

- [Launch Library 2](https://thespacedevs.com/llapi) van The Space Devs: tijd, raket, organisatie, vertrekplaats, soort lading, bestemming en uitkomst van elke lancering. Opgehaald op 26 december 2026, 13.45 uur Nederlandse en Belgische tijd.
- [General Catalog of Artificial Space Objects (GCAT)](https://planet4589.org/space/gcat/) van Jonathan McDowell (CC BY): aantal satellieten per lancering en controle van de telling. Versie van 24 december 2026.
- De korte uitleg bij de twaalf opvallende momenten steunt daarnaast op berichten van NASA, ESA, DLR, Belspo, Space.com en Spaceflight Now.

## Wat telt mee?

- Elke poging om een baan om de aarde of verder te bereiken, ook als die mislukte.
- Twee testvluchten van Starship (22 mei en 24 juli) die net geen volledige baan haalden. GCAT telt ze mee, Launch Library 2 niet.
- Niet meegeteld: raketten die nooit een baan zouden halen, zoals toeristenvluchten, en de testvlucht van de Russische Sojoez-5 op 30 april.
- Gepland: vijf lanceringen die op de peildatum nog moesten vertrekken en in 2026 op de kalender stonden.

| | Aantal |
| --- | --- |
| Uitgevoerd tot en met 26 december, 13.45 uur | 307 |
| Gepland tot en met 31 december | 5 |
| Totaal | 312 |

## Controle

Tot en met 23 december tellen Launch Library 2 en GCAT allebei 302 lanceringen, plus de twee Starship-vluchten in GCAT. De maandtotalen van januari tot en met september zijn ook gelijk aan die op Wikipedia (*2026 in spaceflight*), op dezelfde twee Starship-vluchten na.

## Keuzes en beperkingen

- Tijden staan in de data in UTC en worden getoond in Nederlandse en Belgische tijd. De maand volgt die lokale tijd.
- Mislukt betekent dat Launch Library 2 de lancering als mislukking noteert. Dat geldt ook voor de New Glenn van 19 april: de raket haalde een baan, maar te laag voor de satelliet.
- Landen: het land van de organisatie die de raket afschiet. Rocket Lab is een Amerikaans bedrijf, ook als het vanuit Nieuw-Zeeland vertrekt.
- Soort lading volgt de indeling van Launch Library 2. Alleen communicatie is opgesplitst in internetsatellieten (zoals Starlink, Guowang, Qianfan, Amazon Leo, Rassvet, OneWeb en BlueBird) en andere communicatie.
- Van militaire en geheime ladingen is het doel vaak een inschatting van waarnemers.
- Het aantal satellieten is voorlopig. Bij Starship is het ruimteschip zelf niet meegeteld. Voor de lanceringen na 23 december komt het aantal uit de naam van de missie.

## Bijwerken

Alles staat in `data.js`, één regel per lancering. Zet `plan` op `ok` of `mis`, haal een lancering weg die naar 2027 schuift, en pas `stand` aan. De aantallen op de pagina volgen vanzelf. Doe hetzelfde in `lanceringen-2026-wie-en-wat/`, `lanceerplaatsen-2026/` en `lanceringen-sinds-1957/`.
