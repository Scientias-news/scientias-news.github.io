# Methode: biodiversiteitshotspots

## Wat de kaart toont

- **Erkende hotspots (36):** de grenzen uit de dataset *Biodiversity Hotspots, versie 2016.1* van Conservation International (Hoffman e.a., 2016; doi 10.5281/zenodo.3261807; licentie CC BY-SA 4.0). Alleen de landgebieden (`Type = hotspot area`), niet de buitengrenzen op zee.
- **Nieuwe hotspots (13):** de namen uit figuur 4 van Liu e.a., *A data-driven framework for rethinking global biodiversity hotspots*, Science Advances 12, eaeg8389 (2026), doi 10.1126/sciadv.aeg8389. Ze staan als bol op hun **ongeveer ligging**, afgelezen van de kaarten in de studie (figuren 2 en 4). De precieze grenzen (data S1 van de studie) waren bij het maken niet beschikbaar.
- Het gebied dat de studie *Amazon Basin* noemt, ligt volgens figuur 2B van de studie vooral in het westen van de Amazone; het gebied dat ze *Guiana Highlands Forests* noemt, beslaat het noorden van het Amazonegebied. Hans ter Steege (Naturalis, Universiteit Utrecht) wees ons daarop. De bollen staan daarom in het westen en het noorden van de Amazone, en de tooltip vermeldt het.
- Een nieuwe hotspot die uit verschillende gebergten of eilandgroepen bestaat, krijgt meer dan één bol: Alpen, Pyreneeën en Rhodopegebergte (3), Penghu, Taiwan en de Riukiu-eilanden (2).

## Wat de kaart niet toont

- De studie verlegt de grenzen van 21 erkende hotspots. Die staan op de kaart met hun oude grenzen. Bij vijf gebieden die de studie uitdrukkelijk noemt, vermeldt de tooltip de wijziging: Gebergten van Zuidwest-China (nu Hengduangebergte), Cerrado, Oost-Afrikaanse bergbossen, West-Ghats en Sri Lanka (nu Indisch Schild en Sri Lanka) en Oost-Melanesische eilanden (samen met Papoea-Nieuw-Guinea nu de Melanesische eilanden).

## Kaartbewerking

- Projectie: Equal Earth (gelijke oppervlakte), wereldkaart van 57° zuid tot 84° noord.
- Achtergrond: Natural Earth via het npm-pakket `world-atlas` 2.0.2 (110m voor de wereld, 50m met landsgrenzen voor de uitvergrotingen).
- Hotspotgrenzen vereenvoudigd (0,2 graad op de wereldkaart, 0,03 graad in de uitvergrotingen); op de wereldkaart zijn eilandjes kleiner dan ongeveer 0,15 vierkante graad weggelaten.

## Cijfers in de kop

49 hotspots, 27,56% van het land (afgerond 27,6%) en meer dan 85% van de zeldzame vaatplanten: Liu e.a. (2026), samenvatting en resultaten. 14 van de 49 voldoen aan de 70-procentregel: samenvatting.

Peildatum: studie gepubliceerd op 11 december 2026. Kaart: Andrei Stiru. Inhoudelijke controle: nog te doen.
