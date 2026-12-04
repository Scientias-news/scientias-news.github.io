(() => {
  'use strict';
  const M = globalThis.ScientiasKranenModel;
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#1d1d1f', WATER = '#3d8fd6', WATER_LICHT = '#cfe5f7';
  const minderBeweging = matchMedia('(prefers-reduced-motion: reduce)');

  // ------------------------------------------------------------ indeling van de tekening
  const B = 1400, X0 = 170, X1 = 1390;
  const LY = [190, 445, 700, 950];            // bovenrand trechters per laag en de bekers
  const TW = 84, KEGEL = 58, TUIT = 26;       // trechtermaten
  const BW = 96, BH = 92;                     // bekermaten
  const LX = M.LAGEN.map((n) => Array.from({ length: n }, (_, i) => X0 + (X1 - X0) / n * (i + 0.5)));

  const toeval = M.maakToeval(20261204);
  const verbindingen = M.maakVerbindingen();
  M.schud(verbindingen, toeval);
  document.getElementById('aantal').textContent = verbindingen.length;

  // ------------------------------------------------------------ svg-hulpjes
  const svg = document.getElementById('netwerk');
  const el = (tag, attrs = {}, ouder = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    ouder.appendChild(e);
    return e;
  };
  const f = (v) => v.toFixed(1);
  let jz = 7; const jr = () => { jz = (jz * 16807) % 2147483647; return jz / 2147483647; };
  // licht trillende 'handgetekende' lijn, als gewone vectordata
  function ruw(pts, amp = 0.9, stap = 10) {
    const res = [pts[0]];
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.floor(L / stap));
      const nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1), fase = jr() * 6.28;
      for (let s = 1; s <= n; s++) {
        const t = s / n, o = s === n ? 0 : amp * Math.sin(fase + t * 5) * Math.sin(Math.PI * t);
        res.push([x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o]);
      }
    }
    return 'M' + res.map(([x, y]) => f(x) + ',' + f(y)).join(' L');
  }
  function golf(x, y0, y1, amp = 1.4, periode = 8) {
    const n = Math.max(2, Math.floor((y1 - y0) / 3)), p = [];
    for (let k = 0; k <= n; k++) {
      const y = y0 + (y1 - y0) * k / n;
      p.push(f(x + amp * Math.sin((y - y0) / periode * 2 * Math.PI)) + ',' + f(y));
    }
    return 'M' + p.join(' L');
  }
  function knopkleur(w) { // rood -> oranje -> groen
    const stops = [[200, 64, 42], [232, 163, 58], [58, 165, 91]];
    const t = w * 2, i = Math.min(1, Math.floor(t)), u = t - i;
    return 'rgb(' + stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * u)) + ')';
  }
  const standTekst = (w) => w <= 0.02 ? 'dicht' : w >= 0.98 ? 'open' : w < 0.375 ? 'bijna dicht' : w < 0.625 ? 'half open' : 'bijna open';

  // kraantje: huisje + hendel. Hendel langs de buis = open, dwars = dicht.
  function maakKraantje(ouder, bovenlaag, x, y, s) {
    const g = el('g', { class: 'kraantje' }, ouder);
    const huis = el('rect', { class: 'huis', x: f(x - 8 * s), y: f(y - 7 * s), width: f(16 * s), height: f(14 * s),
      rx: f(3 * s), stroke: INK, 'stroke-width': 2.2 * s }, g);
    const hendel = el('line', { stroke: INK, 'stroke-width': 2.2 * s, 'stroke-linecap': 'round' }, bovenlaag);
    const knop = el('circle', { r: f(4.2 * s), stroke: INK, 'stroke-width': 2.2 * s }, bovenlaag);
    return { g, huis, hendel, knop, x, y, s };
  }
  function zetKraantje(k, w) {
    const a = Math.PI / 2 * (1 - w), L = 15 * k.s, bx = k.x + 7 * k.s, by = k.y;
    const hx = bx + L * Math.sin(a), hy = by + L * Math.cos(a);
    k.hendel.setAttribute('x1', f(bx)); k.hendel.setAttribute('y1', f(by));
    k.hendel.setAttribute('x2', f(hx)); k.hendel.setAttribute('y2', f(hy));
    k.knop.setAttribute('cx', f(hx)); k.knop.setAttribute('cy', f(hy));
    k.knop.setAttribute('fill', knopkleur(w));
  }

  // ------------------------------------------------------------ tekening opbouwen
  el('rect', { width: B, height: 1150, fill: '#fff' });
  const gBuis = el('g'), gStraal = el('g'), gHuis = el('g'), gHendel = el('g'),
    gTrechter = el('g'), gKraan = el('g'), gTekst = el('g');

  const label = (x, y, t, grootte, gewicht, kleur = INK) => {
    const e = el('text', { x, y, 'font-size': grootte, 'font-weight': gewicht, fill: kleur }, gTekst);
    e.textContent = t; return e;
  };
  label(18, 125, 'invoer', 26, 700);
  label(18, LY[1] + 40, 'laag 1', 26, 700);
  label(18, LY[2] + 40, 'laag 2', 26, 700);
  label(18, LY[3] + 50, 'uitvoer', 26, 700);

  // hoofdleiding met de grote invoerkranen
  let invoer = M.VOORBEELDEN[0].x.slice(), huidig = 0, eigen = false;
  const PY = 52;
  el('path', { d: `M${X0 - 20},${PY} L${X1},${PY}`, stroke: INK, 'stroke-width': 16, 'stroke-linecap': 'round' }, gKraan);
  el('path', { d: `M${X0 - 20},${PY} L${X1},${PY}`, stroke: WATER_LICHT, 'stroke-width': 10, 'stroke-linecap': 'round' }, gKraan);
  const kranen = LX[0].map((cx, i) => {
    const g = el('g', { class: 'kraan', tabindex: 0, role: 'slider', 'aria-orientation': 'vertical',
      'aria-valuemin': 0, 'aria-valuemax': 100 }, gKraan);
    const sx = cx + 34;
    const d = `M${f(sx)},${PY} L${f(sx)},95 Q${f(sx)},112 ${f(sx - 17)},112 L${f(cx)},112 L${f(cx)},138`;
    el('path', { d, fill: 'none', stroke: INK, 'stroke-width': 15, 'stroke-linejoin': 'round' }, g);
    el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linejoin': 'round' }, g);
    el('line', { x1: sx, y1: PY + 8, x2: sx, y2: PY + 30, stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
    const handvat = el('rect', { class: 'handvat', x: f(sx - 15), y: 82, width: 30, height: 10, rx: 3, fill: '#fff', stroke: INK, 'stroke-width': 2.4 }, g);
    const straal = el('path', { class: 'kraanstraal', d: golf(cx, 140, LY[0] + 8, 1.5) }, gStraal);
    const woord = el('text', { x: cx, y: 30, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: INK }, gTekst);
    return { g, handvat, straal, woord, sx, cx, i };
  });
  function draaiKraan(i, richting) {
    const stappen = [0.1, 0.3, 0.55, 0.8, 1];
    let k = stappen.findIndex((s) => s >= invoer[i] - 0.01);
    if (k < 0) k = stappen.length - 1;
    k = richting > 0 ? (k + 1) % stappen.length : (k - 1 + stappen.length) % stappen.length;
    invoer[i] = stappen[k];
    eigen = true;
    veranderd();
  }

  // buizen, kraantjes en straaltjes
  const binnenkant = new Map();
  for (let l = 0; l < M.LAGEN.length - 1; l++) {
    const naarBekers = l + 1 === M.LAGEN.length - 1, doelTop = LY[l + 1];
    const binnen = {};
    verbindingen.filter((c) => c.l === l).forEach((c) => (binnen[c.j] ??= []).push(c));
    const spreiding = naarBekers ? 40 : 46;
    for (const j in binnen) {
      const lijst = binnen[j].sort((a, b) => a.i - b.i), n = lijst.length;
      lijst.forEach((c, k) => { c.ex = LX[l + 1][j] + (n === 1 ? 0 : -spreiding + 2 * spreiding * k / (n - 1)); });
    }
    for (let i = 0; i < M.LAGEN[l]; i++) {
      const eigenBuizen = verbindingen.filter((c) => c.l === l && c.i === i);
      if (!eigenBuizen.length) continue;
      const sx = LX[l][i], tuitOnder = LY[l] + KEGEL + TUIT, ym = tuitOnder + 12, nb = eigenBuizen.length;
      const bxs = eigenBuizen.map((_, k) => sx + (k - (nb - 1) / 2) * 13);
      const ey = doelTop - 44;
      const paden = eigenBuizen.map((c, k) => {
        const bx = bxs[k], ymid = ey - 34;
        return `M${f(bx)},${f(ym)} C${f(bx)},${f(ym + 70)} ${f(c.ex)},${f(ymid - 60)} ${f(c.ex)},${f(ymid)} L${f(c.ex)},${f(ey)}`;
      });
      const verdeel = `M${f(Math.min(...bxs))},${f(ym)} L${f(Math.max(...bxs))},${f(ym)}`;
      const tuit = `M${f(sx)},${f(tuitOnder - 4)} L${f(sx)},${f(ym)}`;
      const g = el('g', { fill: 'none', 'stroke-linejoin': 'round' }, gBuis);
      paden.forEach((d) => el('path', { d, stroke: INK, 'stroke-width': 9 }, g));
      el('path', { d: verdeel, stroke: INK, 'stroke-width': 11, 'stroke-linecap': 'square' }, g);
      el('path', { d: tuit, stroke: INK, 'stroke-width': 12 }, g);
      const vul = paden.map((d) => el('path', { d, stroke: '#fff', 'stroke-width': 4.8 }, g));
      vul.push(el('path', { d: verdeel, stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'square' }, g));
      vul.push(el('path', { d: tuit, stroke: '#fff', 'stroke-width': 7 }, g));
      binnenkant.set(l + ':' + i, vul);
      eigenBuizen.forEach((c) => {
        c.kraantje = maakKraantje(gHuis, gHendel, c.ex, ey - 15, 0.75);
        c.straal = el('path', { class: 'straal', d: golf(c.ex, ey + 2, doelTop + (naarBekers ? 4 : 6)) }, gStraal);
      });
    }
  }
  // volgorde voor het toetsenbord: laag voor laag, van links naar rechts
  const volgorde = verbindingen.slice().sort((a, b) => a.l - b.l || a.ex - b.ex);
  const laagNaam = ['de invoer', 'laag 1', 'laag 2', 'de bekers'];
  volgorde.forEach((c, n) => {
    const g = c.kraantje.g;
    g.setAttribute('tabindex', n === 0 ? 0 : -1);
    g.setAttribute('role', 'slider');
    g.setAttribute('aria-orientation', 'vertical');
    g.setAttribute('aria-valuemin', 0);
    g.setAttribute('aria-valuemax', 100);
    c.naam = `Kraantje ${n + 1} van ${volgorde.length}, van ${laagNaam[c.l]} naar ${c.l + 1 === M.LAGEN.length - 1 ? 'beker ‘' + M.UITVOER[c.j] + '’' : laagNaam[c.l + 1]}`;
    g.setAttribute('aria-label', c.naam);
    c.volgnr = n;
  });

  // trechters
  const trechters = [];
  for (let l = 0; l < M.LAGEN.length - 1; l++) {
    trechters.push(LX[l].map((cx) => {
      const top = LY[l], hb = TW / 2, sb = 6, onder = top + KEGEL;
      const water = el('path', { fill: WATER }, gTrechter);
      el('path', { d: ruw([[cx - hb, top], [cx - sb, onder], [cx - sb, onder + TUIT]]) + ' ' +
        ruw([[cx + hb, top], [cx + sb, onder], [cx + sb, onder + TUIT]]) + ' ' + ruw([[cx - hb - 3, top], [cx + hb + 3, top]], 0.7),
        fill: 'none', stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gTrechter);
      return { cx, top, hb, sb, onder, water, getoond: 0 };
    }));
  }
  function tekenTrechter(T, niveau) {
    if (niveau < 0.02) { T.water.setAttribute('d', ''); return; }
    const { cx, top, hb, sb, onder } = T, h = KEGEL * 0.85 * niveau, yw = onder - h;
    const bw = hb + (sb - hb) * ((yw - top) / KEGEL);
    T.water.setAttribute('d', `M${f(cx - bw)},${f(yw)} L${f(cx + bw)},${f(yw)} L${f(cx + sb)},${f(onder)} L${f(cx + sb)},${f(onder + TUIT)} L${f(cx - sb)},${f(onder + TUIT)} L${f(cx - sb)},${f(onder)} Z`);
    T.water.setAttribute('fill-opacity', (0.35 + 0.5 * niveau).toFixed(2));
  }

  // bekers
  const BY = LY[3];
  const bekers = LX[3].map((cx, j) => {
    const g = el('g', {}, gTrechter);
    const water = el('rect', { x: f(cx - BW / 2 + 3), width: BW - 6, fill: WATER, 'fill-opacity': 0.75 }, g);
    el('path', { d: ruw([[cx - BW / 2, BY], [cx - BW / 2 + 4, BY + BH], [cx + BW / 2 - 4, BY + BH], [cx + BW / 2, BY]]),
      fill: 'none', stroke: INK, 'stroke-width': 2.8, 'stroke-linejoin': 'round' }, g);
    const woord = el('text', { class: 'beker-woord', x: cx, y: BY + BH + 42, 'text-anchor': 'middle', fill: INK }, g);
    woord.textContent = '“' + M.UITVOER[j] + '”';
    const pct = el('text', { x: cx, y: BY + BH + 74, 'text-anchor': 'middle', 'font-size': 24, fill: '#666' }, g);
    const teken = el('text', { x: cx + BW / 2 + 6, y: BY + 26, 'font-size': 32, 'font-weight': 700 }, g);
    return { g, water, pct, teken, getoond: 0 };
  });

  // legenda
  [['lg-open', 1], ['lg-half', 0.5], ['lg-dicht', 0]].forEach(([id, w]) => {
    const p = document.getElementById(id);
    el('path', { d: 'M10,0 L10,34', stroke: INK, 'stroke-width': 9 }, p);
    el('path', { d: 'M10,0 L10,34', stroke: WATER_LICHT, 'stroke-width': 4.8 }, p);
    const k = maakKraantje(p, p, 10, 14, 1); zetKraantje(k, w);
  });

  // ------------------------------------------------------------ bediening
  const statusEl = document.getElementById('status');
  const tabel = document.getElementById('tabel');
  const tabelZin = document.getElementById('tabel-zin');
  const zinKnoppen = M.ZINNEN.map((z, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = z.tekst + ' …';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { huidig = k; invoer = M.VOORBEELDEN[k].x.slice(); eigen = false; veranderd(); });
    document.getElementById('zinnen').appendChild(b);
    return b;
  });

  function draaiKraantje(c, richting) {
    const q = Math.round(c.w * 4);
    c.w = richting > 0 ? (q >= 4 ? 0 : (q + 1) / 4) : (q <= 0 ? 1 : (q - 1) / 4);
    flits(c);
    veranderd();
  }
  function flits(c) {
    c.kraantje.g.classList.add('flits');
    setTimeout(() => c.kraantje.g.classList.remove('flits'), 260);
  }

  // klikken of tikken: het dichtstbijzijnde kraantje of de grote kraan eronder
  function svgPunt(ev) {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  svg.addEventListener('click', (ev) => {
    const p = svgPunt(ev);
    const schaal = svg.getScreenCTM().a || 1;          // schermpixels per svg-eenheid
    const marge = Math.max(14, 18 / schaal);
    if (p.y < LY[0] - 10) {
      const k = kranen.find((t) => Math.abs(p.x - (t.cx + 17)) < 60);
      if (k) draaiKraan(k.i, ev.shiftKey ? -1 : 1);
      return;
    }
    let beste = null, afstand = Infinity;
    for (const c of verbindingen) {
      const d = Math.hypot(p.x - (c.kraantje.x + 6), (p.y - c.kraantje.y) * 1.6);
      if (d < afstand) { afstand = d; beste = c; }
    }
    if (beste && afstand < marge) { draaiKraantje(beste, ev.shiftKey ? -1 : 1); }
  });

  // toetsenbord: één tabstop voor alle kraantjes (pijl links/rechts wisselt, omhoog/omlaag draait)
  let actief = volgorde[0];
  function focusKraantje(c) {
    actief.kraantje.g.setAttribute('tabindex', -1);
    actief = c;
    c.kraantje.g.setAttribute('tabindex', 0);
    c.kraantje.g.focus();
  }
  volgorde.forEach((c) => {
    c.kraantje.g.addEventListener('keydown', (ev) => {
      const n = c.volgnr;
      const toets = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }[ev.key];
      if (toets !== undefined) {
        ev.preventDefault();
        focusKraantje(volgorde[Math.max(0, Math.min(volgorde.length - 1, Number.isFinite(toets) ? n + toets : (toets > 0 ? volgorde.length - 1 : 0)))]);
      } else if (ev.key === 'ArrowUp' || ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault(); draaiKraantje(c, 1);
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault(); draaiKraantje(c, -1);
      }
    });
    c.kraantje.g.addEventListener('focus', () => { if (actief !== c) { actief.kraantje.g.setAttribute('tabindex', -1); actief = c; c.kraantje.g.setAttribute('tabindex', 0); } });
  });
  kranen.forEach((k) => k.g.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight' || ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); draaiKraan(k.i, 1); }
    else if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') { ev.preventDefault(); draaiKraan(k.i, -1); }
  }));

  // ------------------------------------------------------------ bijwerken
  let doelNiveau = { trechter: [], beker: [] };
  function bijwerken() {
    const niv = M.stroom(verbindingen, invoer);
    const woorden = M.ZINNEN[huidig].tekst.split(' ');
    kranen.forEach((k, i) => {
      k.woord.textContent = eigen ? '·' : '“' + woorden[i] + '”';
      k.handvat.setAttribute('transform', `rotate(${(-40 * invoer[i]).toFixed(0)} ${f(k.sx)} 87)`);
      k.straal.setAttribute('stroke-width', (1.2 + 4 * invoer[i]).toFixed(1));
      k.g.setAttribute('aria-valuenow', Math.round(invoer[i] * 100));
      k.g.setAttribute('aria-label', `Grote kraan ${i + 1}${eigen ? '' : ', woord ‘' + woorden[i] + '’'}`);
      k.g.setAttribute('aria-valuetext', Math.round(invoer[i] * 100) + ' procent open');
    });
    for (const c of verbindingen) {
      zetKraantje(c.kraantje, c.w);
      const debiet = niv[c.l][c.i] * c.w;
      c.straal.setAttribute('stroke-width', (0.8 + 3.4 * debiet).toFixed(2));
      c.straal.style.display = debiet > 0.03 ? '' : 'none';
      c.kraantje.g.setAttribute('aria-valuenow', Math.round(c.w * 100));
      c.kraantje.g.setAttribute('aria-valuetext', standTekst(c.w));
    }
    for (let l = 0; l < M.LAGEN.length - 1; l++) {
      niv[l].forEach((v, i) => (binnenkant.get(l + ':' + i) || []).forEach((p) => p.setAttribute('stroke', v > 0.02 ? WATER_LICHT : '#fff')));
    }
    doelNiveau.trechter = niv.slice(0, -1);
    const uit = niv.at(-1), mx = Math.max(...uit), delen = M.aandelen(uit);
    doelNiveau.beker = uit.map((v) => v / Math.max(mx, 1.2));
    const wint = mx > 0 ? M.grootste(uit) : -1;
    const doel = M.VOORBEELDEN[huidig].doel;
    bekers.forEach((b, j) => {
      b.pct.textContent = Math.round(100 * delen[j]) + '%';
      b.g.classList.toggle('wint', j === wint);
      const isDoel = !eigen && j === doel;
      b.teken.textContent = j === wint && !eigen ? (isDoel ? '✓' : '✗') : '';
      b.teken.setAttribute('fill', isDoel ? '#2E8B4E' : '#C8402A');
    });
    zinKnoppen.forEach((b, k) => b.setAttribute('aria-pressed', String(k === huidig && !eigen)));

    const oordeel = M.beoordeel(verbindingen);
    const bol = oordeel.perZin.map((g) => `<i class="${g ? 'ok' : ''}"></i>`).join('');
    const voorspeld = wint >= 0 ? `<b>“${M.UITVOER[wint]}”</b>` : '<b>niets</b> (alle bekers droog)';
    const uitslag = eigen ? ' (eigen kraanstand)' : (wint === doel
      ? ' <span class="goed">✓ goed</span>'
      : ` <span class="fout">✗ moet “${M.ZINNEN[huidig].doel}” zijn</span>`);
    statusEl.innerHTML = `Voorspelling: ${voorspeld}${uitslag}<br>` +
      `Het model kent ${oordeel.goed} van de ${M.ZINNEN.length} zinnen <span class="bolletjes" aria-hidden="true">${bol}</span>` +
      (leren ? ` · leerpoging ${pogingen.toLocaleString('nl-NL')}` : '');

    tabelZin.textContent = eigen ? 'Eigen kraanstand' : `“${M.ZINNEN[huidig].tekst} …”`;
    tabel.innerHTML = M.UITVOER.map((w, j) =>
      `<tr><td>${w}${j === wint ? ' (voorspeld)' : ''}</td><td class="n">${Math.round(100 * delen[j])}%</td></tr>`).join('');
  }

  // ------------------------------------------------------------ één tekenlus (docs/INTERACTIE.md)
  let vuil = true, lusLoopt = false, zichtbaar = true;
  let leren = false, pogingen = 0, leerToestand = null, vorigeLeer = 0;
  function veranderd() { vuil = true; wek(); }
  function wek() {
    if (!lusLoopt && zichtbaar && !document.hidden) { lusLoopt = true; requestAnimationFrame(lus); }
  }
  function lus(t) {
    lusLoopt = false;
    if (!zichtbaar || document.hidden) return;
    let bezig = false;
    if (leren) {
      bezig = true;
      if (t - vorigeLeer > 40) { vorigeLeer = t; leerFrame(); }
    }
    if (vuil) { vuil = false; bijwerken(); }
    bezig = animeerNiveaus() || bezig;
    if (bezig) { lusLoopt = true; requestAnimationFrame(lus); }
  }
  function animeerNiveaus() {
    const direct = minderBeweging.matches;
    let beweegt = false;
    const nader = (oud, doel, k) => {
      const nieuw = direct ? doel : oud + (doel - oud) * k;
      if (Math.abs(doel - nieuw) > 0.002) beweegt = true;
      return Math.abs(doel - nieuw) > 0.002 ? nieuw : doel;
    };
    trechters.forEach((rij, l) => rij.forEach((T, i) => {
      const n = nader(T.getoond, doelNiveau.trechter[l]?.[i] ?? 0, 0.15);
      if (n !== T.getoond || n === 0) { T.getoond = n; tekenTrechter(T, n); }
    }));
    bekers.forEach((b, j) => {
      b.getoond = nader(b.getoond, doelNiveau.beker[j] ?? 0, 0.12);
      const h = (BH - 6) * b.getoond;
      b.water.setAttribute('y', f(BY + BH - h - 3));
      b.water.setAttribute('height', f(Math.max(0, h)));
    });
    return beweegt;
  }

  // ------------------------------------------------------------ leren
  const leerKnop = document.getElementById('leer');
  function leerFrame() {
    let veranderdKraantje = null;
    for (let k = 0; k < 60; k++) {
      const c = M.leerstap(verbindingen, leerToestand, toeval);
      pogingen++;
      if (c) veranderdKraantje = c;
      if (leerToestand.beste.goed === M.ZINNEN.length) break;
    }
    if (veranderdKraantje) flits(veranderdKraantje);
    vuil = true;
    if (leerToestand.beste.goed === M.ZINNEN.length) stopLeren(true);
  }
  function stopLeren(geslaagd) {
    leren = false;
    leerKnop.setAttribute('aria-pressed', 'false');
    statusEl.removeAttribute('aria-busy');
    leerKnop.textContent = geslaagd ? '✔ Geleerd! Probeer de zinnen' : '▶ Laat het model leren';
    if (geslaagd) setTimeout(() => { if (!leren) leerKnop.textContent = '▶ Laat het model leren'; }, 3000);
    veranderd();
  }
  leerKnop.addEventListener('click', () => {
    if (leren) return stopLeren(false);
    if (eigen) { invoer = M.VOORBEELDEN[huidig].x.slice(); eigen = false; }
    leren = true; pogingen = 0;
    leerToestand = { stap: 0, beste: M.beoordeel(verbindingen) };
    leerKnop.setAttribute('aria-pressed', 'true');
    leerKnop.textContent = '■ Stop met leren';
    statusEl.setAttribute('aria-busy', 'true');
    veranderd();
  });
  document.getElementById('schud').addEventListener('click', () => {
    if (leren) stopLeren(false);
    M.schud(verbindingen, toeval);
    veranderd();
  });
  const pauzeKnop = document.getElementById('pauze');
  pauzeKnop.addEventListener('click', () => {
    const stil = svg.classList.toggle('stil');
    pauzeKnop.setAttribute('aria-pressed', String(stil));
    pauzeKnop.textContent = stil ? 'Hervat stroming' : 'Pauzeer stroming';
  });

  // alleen tekenen als de tekening in beeld is en het tabblad zichtbaar is
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((items) => {
      zichtbaar = items.some((i) => i.isIntersecting);
      if (zichtbaar) wek();
    }).observe(svg);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wek(); });
  minderBeweging.addEventListener?.('change', veranderd);

  veranderd();
})();
