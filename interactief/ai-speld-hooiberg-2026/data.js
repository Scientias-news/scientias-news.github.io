/* Aantallen per zoektocht, met bron. Zie METHODE.md. hooi / speld = aantal stippen in het veld. */
globalThis.ScientiasSpeld2026 = [
  { id: 'gonorroe', knop: 'Antibiotica', hooi: 6000000, speld: 213, eenheid: 'stoffen', gekozen: 'stof voor het lab',
    vraag: 'Welke stof doodt een resistente bacterie?',
    stappen: [[6000000, 'ongeveer', 'stoffen bekeken door AI'], [213, '', 'uitgekozen en getest in het lab'], [83, '', 'remden de bacterie achter gonorroe'], [2, '', 'springen eruit en werkten ook bij muizen']],
    bron: 'Anahtar e.a., Science Translational Medicine (2026)', url: 'https://doi.org/10.1126/scitranslmed.ads4699' },
  { id: 'pillen', knop: 'Oude pillen', hooi: 6747, speld: 11, eenheid: 'medicijnen', gekozen: 'medicijn voor het lab',
    vraag: 'Welk bestaand medicijn helpt ook tegen longontsteking?',
    stappen: [[6747, '', 'bestaande medicijnen bekeken door AI'], [11, '', 'uitgekozen en getest in het lab'], [9, '', 'remden de pneumokok, die longontsteking kan veroorzaken']],
    bron: 'Fitch e.a., Advanced Science (2026)', url: 'https://doi.org/10.1002/advs.76959' },
  { id: 'hubble', knop: 'Hubble-foto’s', hooi: 99600000, speld: 1300, eenheid: 'stukjes foto', gekozen: 'bijzonder object',
    vraag: 'Waar staat iets vreemds op oude ruimtefoto’s?',
    stappen: [[99600000, 'bijna', 'stukjes foto bekeken door AI'], [1300, 'ruim', 'bijzondere objecten, nagekeken door mensen'], [800, 'ruim', 'stonden nog nergens beschreven']],
    bron: 'ESA/Hubble (2026)', url: 'https://esahubble.org/news/heic2603/' },
  { id: 'planeten', knop: 'Planeten', hooi: 2200000, speld: 118, eenheid: 'sterren', gekozen: 'bevestigde planeet',
    vraag: 'Bij welke ster draait een planeet?',
    stappen: [[2200000, 'ruim', 'sterren bekeken door AI'], [118, '', 'planeten bevestigd'], [31, '', 'daarvan had nog niemand opgemerkt']],
    bron: 'Lafarga e.a., aanvaard door MNRAS (2026)', url: 'https://arxiv.org/abs/2603.22597' },
  { id: 'enzymen', knop: 'Enzymen', hooi: 200000, speld: 20, eenheid: 'enzymen', gekozen: 'kanshebber',
    vraag: 'Zit er een onbekend gereedschap in het DNA van virussen?',
    stappen: [[200000, 'ruim', 'enzymen verzameld door AI'], [3500, '', 'mogelijk interessante systemen'], [20, '', 'kanshebbers uitgeplozen door AI'], [1, '', 'onbekend systeem, daarna onderzocht in het lab']],
    bron: 'Anthropic (2026), niet beoordeeld door vakgenoten', url: 'https://www.anthropic.com/research/claude-discovers-novel-enzyme-system' }
];
