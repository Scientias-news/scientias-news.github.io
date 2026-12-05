(() => {
  'use strict';
  // Het verhaal: de eerste rondes van een echt gesprek tussen een Scientias-redacteur en Claude.
  // Zekerheid per onderdeel: z = staat letterlijk in het gesprek, b = algemeen bekend over
  // taalmodellen, o = geschat of onbekend, i = interpretatie (woorden als 'wil' of 'ziet').
  //
  // Tokens: { t: tekst } of { t, soort: 'gereedschap' | 'denk' | 'einde' | 'tegel' }.
  // 'alt' zijn andere kandidaten voor de bekers; de kansen zijn verzonnen ter illustratie.

  const BEGIN = [
    { t: ' zichtbaar' }, { t: ' blijft' }, { t: ' op' }, { t: ' een' }, { t: ' scherm' },
  ];

  const R = [
    { wie: 'M', titel: 'Het model kiest geen woord, maar een opdracht',
      sub: 'Ik ‘wil’ eerst in je map kijken.', zeker: ['z', 'i'],
      tokens: [
        { t: 'denk…', soort: 'denk', alt: ['⟨Bash⟩', 'Ik', 'Leuk'] },
        { t: '⟨Bash⟩', soort: 'gereedschap', alt: ['Ik', 'Leuk', 'In'] },
        { t: 'ls', alt: ['find', 'cd', 'cat'] },
        { t: ' -la', alt: [' -l', ' …/tekening', ' -R'] },
        { t: ' …/tekening', alt: [' .', ' ~', ' *'] },
        { t: '⟨klaar⟩', soort: 'einde', alt: [' &&', ' |', ';'] },
      ] },
    { wie: 'C', titel: 'Claude Code voert ‘ls’ uit op jouw computer',
      sub: 'Het resultaat wordt in één keer bij de invoer gegoten.', zeker: ['z'],
      tokens: [{ t: 'total' }, { t: ' 56' }, { t: ' …' }, { t: 'Pasted' }, { t: ' image' }, { t: '.png' }] },
    { wie: 'M', titel: 'Het model vraagt het plaatje op',
      sub: 'Er staat één bestand: Pasted image.png.', zeker: ['z'],
      tokens: [
        { t: '⟨Read⟩', soort: 'gereedschap', alt: ['⟨Bash⟩', 'In', 'Ik'] },
        { t: ' …/Pasted', alt: [' …/tekening', ' Pasted', ' ./'] },
        { t: ' image', alt: [' Image', '_image', ' img'] },
        { t: '.png', alt: ['.jpg', '.PNG', ' .png'] },
        { t: '⟨klaar⟩', soort: 'einde', alt: [' ', '\n', ')'] },
      ] },
    { wie: 'C', beeld: 'schets.png', titel: 'Je schets komt binnen, in vakjes geknipt',
      sub: 'Elk vakje wordt een eigen kraan, net als een woord: ± 760 beeldtokens.', zeker: ['z', 'b', 'o'],
      tokens: 'tegels' },
    { wie: 'M', titel: 'Het model ‘denkt’ en schrijft een tekenscript',
      sub: 'Honderden regels Python, token voor token.', zeker: ['z', 'b', 'i'],
      tokens: [
        { t: 'denk…', soort: 'denk', alt: ['⟨Write⟩', 'Wat', 'Mooi'] },
        { t: '⟨Write⟩', soort: 'gereedschap', alt: ['⟨Bash⟩', 'Wat', 'Leuk'] },
        { t: ' maak', alt: [' kranen', ' teken', ' llm'] },
        { t: '_tekening', alt: ['_schets', '_kranen', '_net'] },
        { t: '.py', alt: ['.svg', '.html', '.js'] },
        { t: '#!/usr', alt: ['import', '"""', '#'] },
        { t: '/bin', alt: ['/local', '/lib', '/share'] },
        { t: '/env', alt: ['/python3', '/sh', '/bash'] },
        { t: ' python3', alt: [' python', ' node', ' bash'] },
        { t: ' …', alt: ['\n', ' -u', ' #'] },
      ] },
    { wie: 'C', titel: 'Claude Code slaat het script op',
      sub: 'Ook een bevestiging is gewoon nieuwe invoer.', zeker: ['z'],
      tokens: [{ t: 'File' }, { t: ' created' }, { t: ' successfully' }] },
    { wie: 'M', titel: 'Het model start het script en de omzetting',
      sub: 'Python maakt de SVG, Inkscape moet er een PNG van maken.', zeker: ['z'],
      tokens: [
        { t: '⟨Bash⟩', soort: 'gereedschap', alt: ['Het', '⟨Read⟩', 'Nu'] },
        { t: ' python3', alt: [' cd', ' python', ' ls'] },
        { t: ' maak_tekening.py', alt: [' maak', ' -c', ' ./maak'] },
        { t: ' &&', alt: [';', ' |', '\n'] },
        { t: ' inkscape', alt: [' rsvg', ' convert', ' ls'] },
        { t: ' …', alt: [' --export', ' -w', ' kranen'] },
      ] },
    { wie: 'C', titel: 'Het script werkt, de omzetting mislukt',
      sub: 'De foutmelding stroomt gewoon als invoer terug.', zeker: ['z'],
      tokens: [{ t: 'kraantjes:' }, { t: ' 78' }, { t: ' …' }, { t: 'Failed' }, { t: ' to' }, { t: ' open' }] },
    { wie: 'M', titel: 'Het model ‘ziet’ de fout en probeert het opnieuw',
      sub: 'Nu met het volledige pad ($PWD).', zeker: ['z', 'i'],
      tokens: [
        { t: '⟨Bash⟩', soort: 'gereedschap', alt: ['De', 'Het', 'Oeps'] },
        { t: ' inkscape', alt: [' cd', ' ls', ' rsvg'] },
        { t: ' "$PWD', alt: [' "', ' ./', ' ~/'] },
        { t: '/kranen', alt: ['/tekening', '/maak', '/kranen_'] },
        { t: '_netwerk.svg"', alt: ['.svg"', '_net.svg"', '"'] },
        { t: ' …', alt: [' -o', ' &&', ' --export'] },
      ] },
    { wie: 'C', titel: 'Nu lukt het: er is een PNG',
      sub: 'De map bevat nu ook kranen_netwerk.png.', zeker: ['z'],
      tokens: [{ t: 'kranen' }, { t: '_netwerk' }, { t: '.png' }] },
    { wie: 'M', titel: 'Het model vraagt zijn eigen tekening op',
      sub: 'Om te ‘kijken’ hoe die eruitziet.', zeker: ['z', 'i'],
      tokens: [
        { t: '⟨Read⟩', soort: 'gereedschap', alt: ['Klaar', '⟨Bash⟩', 'De'] },
        { t: ' …/kranen', alt: [' kranen', ' …/tekening', ' ./'] },
        { t: '_netwerk', alt: ['_net', '-netwerk', '_tekening'] },
        { t: '.png', alt: ['.svg', '.PNG', '.jpg'] },
        { t: '⟨klaar⟩', soort: 'einde', alt: [' ', ')', '\n'] },
      ] },
    { wie: 'C', beeld: 'tekening.png', titel: 'De eigen tekening komt binnen als beeldtokens',
      sub: 'Het model leest zijn eigen werk op dezelfde manier als jouw schets.', zeker: ['z', 'b'],
      tokens: 'tegels' },
    { wie: 'M', titel: 'Eindelijk: de eerste woorden voor jou',
      sub: 'Het model ‘vindt’ het goed, maar ziet nog verbeterpunten.', zeker: ['z', 'i'],
      tokens: [
        { t: 'Eerste', alt: ['De', 'Mooi', 'Hier'] },
        { t: ' versie', alt: [' tekening', ' poging', ' opzet'] },
        { t: ' ziet', alt: [' staat', ' is', ' werkt'] },
        { t: ' er', alt: [' goed', ' best', ' al'] },
        { t: ' goed', alt: [' mooi', ' prima', ' netjes'] },
        { t: ' uit', alt: [' genoeg', '.', ','] },
        { t: '.', alt: [',', '!', ' —'] },
      ] },
  ];

  // Uitleg bij elk onderdeel van de tekening.
  const UITLEG = {
    eerder: { titel: 'Alles wat eerder kwam', zeker: ['z', 'o'],
      tekst: 'Deze grijze buis staat voor alles vóór de vijf zichtbare tokens: instructies die het model vooraf krijgt, beschrijvingen van gereedschap, jouw hele bericht (zo’n 90 tokens) en alle eerdere rondes. Niets verdwijnt: elke ronde ziet het hele gesprek tot dan toe. De inhoud van de vooraf meegegeven instructies laten we hier buiten beschouwing.' },
    tokens: { titel: 'Tokens', zeker: ['b', 'o'],
      tekst: 'Tekst wordt in stukjes geknipt: tokens. Vaak een woord, soms een deel ervan (‘sch’ + ‘ets’). Hoe de tekst hier precies is geknipt, is een schatting. Een plaatje wordt in vakjes geknipt; elk vakje wordt ook een token.' },
    inbedding: { titel: 'Inbedding: elk token zet kranen open', zeker: ['b'],
      tekst: 'Elk token zet niet één kraan, maar een hele rij van duizenden kraantjes op een eigen stand. Die rij getallen is wat het netwerk van een woord ‘ziet’.' },
    hoofdleiding: { titel: 'Hoofdleiding per token', zeker: ['b'],
      tekst: 'Elk token heeft een eigen buis die door álle lagen loopt. Elke laag tapt er iets van af, rekent ermee en giet het resultaat er weer in.' },
    aandacht: { titel: 'Aandacht: de paarse kraantjes', zeker: ['b', 'o'],
      tekst: 'Hier tapt een token water af van eerdere tokens, nooit van latere. Bijzonder: deze kraantjes zijn niet vast, het water zelf stelt ze bij elk token opnieuw in. Daarom bewegen ze. Waarom ze precies zo openstaan? Dat weet ik niet. Zelfs het model kan dat niet van binnenuit zien.' },
    verwerking: { titel: 'Verwerking: de vaste kraantjes', zeker: ['b'],
      tekst: 'Per token stroomt het water door een klein netwerk met vaste kraantjes: de gewichten die het model tijdens zijn training heeft geleerd. Tijdens een gesprek veranderen ze niet.' },
    lagen: { titel: 'Tientallen lagen', zeker: ['b', 'o'],
      tekst: 'Een groot taalmodel heeft tientallen van zulke lagen achter elkaar, met in totaal miljarden kraantjes. Hoeveel precies bij Claude, is niet openbaar.' },
    bekers: { titel: 'De bekers: het volgende token', zeker: ['b', 'o'],
      tekst: 'Alleen de buis van het laatste token vult de bekers: één beker per mogelijk token, zo’n 100.000. Hier zie je er vier. Het model kiest, met een beetje toeval, een van de volste. De percentages zijn verzonnen ter illustratie.' },
    lus: { titel: 'De terugkoppellus', zeker: ['z', 'b'],
      tekst: 'Het gekozen token komt achteraan de rij erbij, en dan begint alles opnieuw. Zo ontstaat elk antwoord, ook een opdracht aan Claude Code, één token tegelijk.' },
    claudecode: { titel: 'Claude Code: buiten het model', zeker: ['z'],
      tekst: 'Als het model een opdracht schrijft (zoals ⟨Bash⟩ ls), staat het model stil. Claude Code, het programma eromheen, voert de opdracht uit op je computer en giet het resultaat in één keer bij de invoer. Die tokens kiest het model niet zelf.' },
    beeld: { titel: 'Een plaatje als tokens', zeker: ['z', 'b', 'o'],
      tekst: 'Het model ziet een plaatje niet als geheel. Het wordt in vakjes geknipt en elk vakje wordt, net als een woord, een rij kraanstanden. Voor je schets van 631 × 903 pixels zijn dat er naar schatting zo’n 760 (breedte × hoogte / 750).' },
    denk: { titel: 'Verborgen denktekst', zeker: ['b', 'i'],
      tekst: 'Vóór zijn antwoord kan het model eerst tekst schrijven die jij niet ziet: ‘denken’. Dat is gewone tekst die achteraan de invoer komt en het vervolg beïnvloedt. Of die tekst de echte reden is voor wat volgt, of een verhaal dat ernaast meeloopt, valt van binnenuit niet na te gaan.' },
    zelfkennis: { titel: 'Hoe weet het model dit over zichzelf?', zeker: ['b', 'i'],
      tekst: 'Niet door naar binnen te kijken. Alles op deze pagina over hoe een taalmodel werkt, komt uit wat er over taalmodellen geschreven is. Woorden als ‘wil’, ‘denkt’ en ‘ziet’ zijn een interpretatie: wát er gebeurde staat vast, de woorden zijn invulling.' },
  };

  const ZEKERHEID = Object.freeze({
    z: 'zeker: staat letterlijk in het gesprek',
    b: 'algemeen bekend over taalmodellen zoals Claude',
    o: 'geschat of onbekend',
    i: 'interpretatie: wát er gebeurde staat vast, de woorden zijn invulling',
  });

  // Verzonnen maar vaste kansen, zodat elke keer hetzelfde gebeurt.
  function kansen(token, ronde, index) {
    let h = 2166136261;
    for (const c of token.t + ronde + ':' + index) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const u = (h >>> 0) / 4294967296;
    const winnaar = 0.5 + 0.42 * u;
    const rest = 1 - winnaar;
    return [winnaar, rest * 0.5, rest * 0.3, rest * 0.2];
  }

  globalThis.ScientiasGesprek = Object.freeze({ BEGIN, RONDES: R, UITLEG, ZEKERHEID, kansen });
})();
