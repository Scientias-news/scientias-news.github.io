/* trap: 1 computer, 2 lab, 3 proefdier, 4 patiënten, 5 grote proef met loting. bezig: laatste trap loopt nog. Zie METHODE.md. */
globalThis.ScientiasAILadder = {
  trappen: ['Computer', 'Lab', 'Proefdier', 'Patiënten', 'Grote proef met loting'],
  groepen: [
    { naam: 'Medicijnen die AI vond of ontwierp', slot: 'Als medicijn toegelaten: nog geen enkel', items: [
      { naam: 'Psoriasispil zasocitinib', trap: 5, tekst: 'In twee grote proeven werd de huid bij 61 en 52 procent van de patiënten grotendeels gaaf. Bij een bestaand middel was dat 17 en 16 procent.', maar: 'Het middel is vooral ontworpen met natuurkundige berekeningen, aangevuld met zelflerende software. Of je dat een AI-medicijn noemt, is een discussie. De Amerikaanse toezichthouder beslist begin 2027.', bron: 'DrugPatentWatch (2026)', url: 'https://www.drugpatentwatch.com/blog/ai-driven-drug-discovery-transforming-the-landscape-of-pharmaceutical-research/' },
      { naam: 'Longmedicijn rentosertib', trap: 5, bezig: true, tekst: 'AI vond het aangrijpingspunt en ontwierp de stof. In september kreeg de eerste van 320 Chinese patiënten het middel in de beslissende proef.', maar: 'De uitslag is er nog niet.', bron: 'Life Science Daily News (2026)', url: 'https://lifesciencedaily.news/ai-in-life-sciences/' },
      { naam: 'Twee stoffen tegen gonorroe', trap: 3, tekst: 'Ze doden resistente bacteriën in het lab en verminderden de infectie bij muizen.', maar: 'Veel stoffen die bij muizen werken, vallen later toch af.', bron: 'Anahtar e.a. (2026)', url: 'https://doi.org/10.1126/scitranslmed.ads4699' },
      { naam: 'Virussen tegen bacteriën', trap: 2, tekst: 'Zestien door AI ontworpen virussen bleken levensvatbaar en vielen darmbacteriën aan.', maar: 'Dat gebeurde in het lab, met een onschuldige labstam.', bron: 'King e.a. (2026)', url: 'https://doi.org/10.1126/science.aec2657' },
      { naam: 'Oude pillen tegen longontsteking', trap: 2, tekst: 'Negen van de elf bestaande medicijnen die AI aanwees, remden de pneumokok sterk.', maar: 'Er is alleen getest op bacteriën in een kweekschaaltje.', bron: 'Fitch e.a. (2026)', url: 'https://doi.org/10.1002/advs.76959' },
      { naam: 'Oude pillen tegen leukemie', trap: 2, tekst: 'Een AI van Google stelde bestaande medicijnen en combinaties voor. Een deel remde kankercellen.', maar: 'Er is alleen getest op cellen in een schaaltje.', bron: 'Gottweis e.a. (2026)', url: 'https://doi.org/10.1038/s41586-026-10644-y' }
    ] },
    { naam: 'AI die meekijkt met de arts', items: [
      { naam: 'Meekijken bij borstfoto’s', trap: 5, direct: true, tekst: 'Bij bijna 106.000 Zweedse vrouwen vond de screening met AI 80,5 procent van de kankers. Zonder AI was dat 73,8 procent.', maar: 'Het aantal kankers dat tussen twee screenings opdook, daalde niet aantoonbaar.', bron: 'Gommers e.a. (2026)', url: 'https://doi.org/10.1016/S0140-6736(25)02464-X' },
      { naam: 'Kiezen wie een extra scan krijgt', trap: 5, direct: true, tekst: 'AI koos vrouwen met een hoog risico uit. Met een extra MRI-scan kwam kanker bij 5 op de 1000 pas laat aan het licht, zonder scan bij 26 op de 1000.', maar: 'Er deden 1315 vrouwen mee. Dat is vrij weinig voor zo’n zeldzame uitkomst.', bron: 'Salim e.a. (2026)', url: 'https://doi.org/10.1016/S0140-6736(26)01728-9' },
      { naam: 'Slokdarmkanker op gewone scans', trap: 4, direct: true, tekst: 'Getest op scans van ruim 80.000 mensen in drie landen. AI vond 90 procent van de tumoren.', maar: 'Er is nog geen proef met loting die laat zien dat patiënten er beter van worden.', bron: 'Zhou e.a. (2026)', url: 'https://doi.org/10.1038/s41591-026-04656-4' }
    ] }
  ]
};
