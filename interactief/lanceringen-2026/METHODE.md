# Methode: alle lanceringen van 2026

## Bronnen

- [Launch Library 2](https://thespacedevs.com/llapi) van The Space Devs: tijd, raket, organisatie, vertrekplaats, soort lading, bestemming en uitkomst van elke lancering. Volledige lijst opgehaald op 26 december 2026, bijgewerkt op 30 december 2026 om 8 uur Nederlandse en Belgische tijd.
- [General Catalog of Artificial Space Objects (GCAT)](https://planet4589.org/space/gcat/) van Jonathan McDowell (CC BY): aantal satellieten per lancering en controle van de telling. Versie van 24 december 2026.
- De korte uitleg bij de twaalf opvallende momenten steunt daarnaast op berichten van NASA, ESA, DLR, Belspo, Space.com en Spaceflight Now.

## Wat telt mee?

- Elke poging om een baan om de aarde of verder te bereiken, ook als die mislukte.
- Twee testvluchten van Starship (22 mei en 24 juli) die net geen volledige baan haalden. GCAT telt ze mee, Launch Library 2 niet.
- Niet meegeteld: raketten die nooit een baan zouden halen, zoals toeristenvluchten, en de testvlucht van de Russische Sojoez-5 op 30 april.
- Op de peildatum stonden er voor 2026 geen lanceringen meer op de kalender. Een lancering van de Amerikaanse ruimtemacht (USSF-494) schoof door het weer van 30 december naar januari 2027 en telt niet mee. Een niet aangekondigde lancering op 30 of 31 december zou het totaal nog kunnen verhogen.

| | Aantal |
| --- | --- |
| Gelukt | 303 |
| Mislukt | 8 |
| Totaal | 311 |

## Controle

Tot en met 23 december tellen Launch Library 2 en GCAT allebei 302 lanceringen, plus de twee Starship-vluchten in GCAT. De maandtotalen van januari tot en met september zijn ook gelijk aan die op Wikipedia (*2026 in spaceflight*), op dezelfde twee Starship-vluchten na. Op 29 december kwam ook [Flight Atlas](https://www.flightatlas.org/trackers/vandenberg) op 311 lanceringen uit.

## Keuzes en beperkingen

- Tijden staan in de data in UTC en worden getoond in Nederlandse en Belgische tijd. De maand volgt die lokale tijd.
- Mislukt betekent dat Launch Library 2 de lancering als mislukking noteert. Dat geldt ook voor de New Glenn van 19 april: de raket haalde een baan, maar te laag voor de satelliet.
- Landen: het land van de organisatie die de raket afschiet. Rocket Lab is een Amerikaans bedrijf, ook als het vanuit Nieuw-Zeeland vertrekt.
- Soort lading volgt de indeling van Launch Library 2. Alleen communicatie is opgesplitst in internetsatellieten (zoals Starlink, Guowang, Qianfan, Amazon Leo, Rassvet, OneWeb en BlueBird) en andere communicatie.
- Van militaire en geheime ladingen is het doel vaak een inschatting van waarnemers.
- Het aantal satellieten is voorlopig. Bij Starship is het ruimteschip zelf niet meegeteld. Voor de lanceringen na 23 december komt het aantal uit de naam of omschrijving van de missie.

## Bijwerken

Alles staat in `data.js`, één regel per lancering. Zet `plan` op `ok` of `mis`, haal een lancering weg die naar 2027 schuift, en pas `stand` aan. De aantallen op de pagina volgen vanzelf. Doe hetzelfde in `lanceringen-2026-wie-en-wat/`, `lanceerplaatsen-2026/` en `lanceringen-sinds-1957/`.
