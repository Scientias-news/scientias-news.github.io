(() => {
  'use strict';
  // Het rekenmodel achter de tekening: een klein neuraal netwerk van kranen,
  // trechters en kraantjes. Geen bediening of tekenwerk; zie visualisatie.js.

  // Vijf voorbeeldzinnen en het woord dat erop hoort te volgen.
  const ZINNEN = Object.freeze([
    { tekst: 'De kat lag lui op de', doel: 'mat' },
    { tekst: 'Het glas viel kapot op de', doel: 'vloer' },
    { tekst: 'We zaten gezellig samen op de', doel: 'bank' },
    { tekst: 'Op het strand scheen fel de', doel: 'zon' },
    { tekst: 'Hij schoof aan en pakte een', doel: 'stoel' },
  ]);
  const UITVOER = Object.freeze(['vloer', 'bank', 'mat', 'zon', 'stoel']);

  // Hoe ver elk woord zijn grote kraan opendraait (0 = dicht, 1 = open).
  // In een echt taalmodel is dit een lange rij getallen per woord (een 'embedding').
  // De standen zijn zo gekozen dat de vijf zinnen duidelijk van elkaar verschillen.
  const WOORD = Object.freeze({
    aan: 1, de: 1, een: 0.3, en: 0.3, fel: 1, gezellig: 0.3, glas: 1, het: 0.1, hij: 0.8,
    kapot: 0.1, kat: 0.1, lag: 0.8, lui: 0.1, op: 0.1, pakte: 0.1, samen: 1, scheen: 0.55,
    schoof: 1, strand: 1, viel: 0.55, we: 0.8, zaten: 0.55,
  });

  const LAGEN = Object.freeze([6, 8, 8, 5]); // invoer, laag 1, laag 2, bekers
  const OVERLOOP = 1.6;  // boven dit debiet loopt een trechter over (begrenzing)
  const BEREIK = 0.40;   // trechters zijn verbonden met trechters die er ongeveer onder liggen
  const STANDEN = Object.freeze([0, 0.25, 0.5, 0.75, 1]);

  function invoerVan(zin) {
    return zin.tekst.split(' ').map((w) => WOORD[w.toLowerCase()] ?? 0.5);
  }

  // Kleine, voorspelbare toevalsgenerator (mulberry32), zodat de beginstand vastligt.
  function maakToeval(zaad) {
    let s = zaad >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Alle buisjes met een kraantje: van trechter i in laag l naar trechter j in laag l+1.
  function maakVerbindingen() {
    const v = [];
    for (let l = 0; l < LAGEN.length - 1; l++) {
      for (let i = 0; i < LAGEN[l]; i++) {
        for (let j = 0; j < LAGEN[l + 1]; j++) {
          if (Math.abs((i + 0.5) / LAGEN[l] - (j + 0.5) / LAGEN[l + 1]) < BEREIK) {
            v.push({ l, i, j, w: 0 });
          }
        }
      }
    }
    return v;
  }

  function schud(verbindingen, toeval) {
    for (const c of verbindingen) c.w = STANDEN[Math.floor(toeval() * STANDEN.length)];
  }

  // Laat het water van boven naar beneden stromen. Geeft per laag de niveaus terug;
  // de laatste rij is de hoeveelheid water die in elke beker loopt.
  function stroom(verbindingen, invoer) {
    const niveaus = [invoer.slice()];
    for (let l = 1; l < LAGEN.length; l++) {
      const instroom = new Array(LAGEN[l]).fill(0);
      for (const c of verbindingen) {
        if (c.l === l - 1) instroom[c.j] += niveaus[l - 1][c.i] * c.w;
      }
      const laatste = l === LAGEN.length - 1;
      niveaus.push(laatste ? instroom : instroom.map((f) => Math.min(1, f / OVERLOOP)));
    }
    return niveaus;
  }

  function grootste(rij) {
    return rij.reduce((b, v, i) => (v > rij[b] ? i : b), 0);
  }

  // Aandelen per beker in procenten van het totaal (som 100, of allemaal 0 als alles droog is).
  function aandelen(bekers) {
    const tot = bekers.reduce((a, b) => a + b, 0);
    return bekers.map((b) => (tot > 0 ? b / tot : 0));
  }

  const VOORBEELDEN = ZINNEN.map((z) => ({ x: invoerVan(z), doel: UITVOER.indexOf(z.doel) }));

  // Hoe goed doet het netwerk het op alle vijf zinnen? 'fout' is een strafscore
  // (lager is beter); 'goed' telt de zinnen waarbij de juiste beker het volst is.
  function beoordeel(verbindingen) {
    let fout = 0, goed = 0;
    const perZin = [];
    for (const v of VOORBEELDEN) {
      const bekers = stroom(verbindingen, v.x).at(-1);
      const tot = bekers.reduce((a, b) => a + b, 0) + 0.05;
      fout -= Math.log((bekers[v.doel] + 0.01) / tot);
      const ok = bekers[v.doel] > 0 && grootste(bekers) === v.doel;
      perZin.push(ok);
      goed += ok;
    }
    return { fout, goed, perZin };
  }

  // Eén leerpoging ('simulated annealing'): draai een willekeurig kraantje een stukje.
  // Wordt het beter, dan blijft het zo. Wordt het slechter, dan soms toch (vooral in het
  // begin), zodat het model niet vastloopt; anders gaat het kraantje terug.
  function leerstap(verbindingen, toestand, toeval) {
    const temp = 0.3 * Math.max(0, 1 - toestand.stap / 9000) + 1e-4;
    const c = verbindingen[Math.floor(toeval() * verbindingen.length)];
    const oud = c.w;
    c.w = Math.min(1, Math.max(0, oud + (toeval() - 0.5)));
    const nieuw = beoordeel(verbindingen);
    toestand.stap++;
    if (toestand.stap > 14000) toestand.stap = 0; // opnieuw 'opwarmen' als het vastzit
    const accepteer = nieuw.fout <= toestand.beste.fout ||
      toeval() < Math.exp(-(nieuw.fout - toestand.beste.fout) / temp * 10);
    if (accepteer) {
      toestand.beste = nieuw;
      return c;
    }
    c.w = oud;
    return null;
  }

  globalThis.ScientiasKranenModel = Object.freeze({
    ZINNEN, UITVOER, WOORD, LAGEN, OVERLOOP, BEREIK, STANDEN, VOORBEELDEN,
    invoerVan, maakToeval, maakVerbindingen, schud, stroom, grootste, aandelen, beoordeel, leerstap,
  });
})();
