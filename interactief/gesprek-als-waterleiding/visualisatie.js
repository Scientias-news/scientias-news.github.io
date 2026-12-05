(() => {
  'use strict';
  const G = globalThis.ScientiasGesprek;
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#1d1d1f', WATER = '#3d8fd6', LICHT = '#cfe5f7', GRIJS = '#bdbab2', PAARS = '#8a4fc7';
  const minderBeweging = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const svg = $('netwerk');

  // ------------------------------------------------------------ indeling (staand, voor mobiel)
  const N = 6;                                   // kolom 0 = alles wat eerder kwam, 1-5 = laatste vijf tokens
  const CX = Array.from({ length: N }, (_, k) => 38 + 64 * k);
  const LUS_X = 392;
  const L1 = { a: [128, 218], v: [222, 288] };   // laag 1: aandacht, verwerking
  const MID = [294, 330];
  const L2 = { a: [336, 426], v: [430, 496] };   // laatste laag
  const BEKER_X = [46, 120, 194, 268], BEKER_Y = 590, BW = 58, BH = 60;
  const BEELDEN = { 'schets.png': [419, 600], 'tekening.png': [640, 448] };
  // vakjes (52 × 24 px) waar echt iets getekend staat, voor de tokenchips
  const TEGELS = {"schets.png": [[91, 36], [299, 36], [286, 180], [364, 216], [91, 288], [26, 360], [182, 360]], "tekening.png": [[156, 216], [221, 216], [286, 216], [351, 216], [416, 216], [273, 324], [195, 336]]};

  const el = (tag, attrs = {}, ouder = svg) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    ouder.appendChild(e);
    return e;
  };
  const f = (v) => (+v).toFixed(1);
  let jz = 5; const jr = () => { jz = (jz * 16807) % 2147483647; return jz / 2147483647; };
  function ruw(pts, amp = 0.6, stap = 7) {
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
  function golf(x, y0, y1, amp = 1, periode = 6) {
    const n = Math.max(2, Math.floor((y1 - y0) / 2)), p = [];
    for (let k = 0; k <= n; k++) {
      const y = y0 + (y1 - y0) * k / n;
      p.push(f(x + amp * Math.sin((y - y0) / periode * 2 * Math.PI)) + ',' + f(y));
    }
    return 'M' + p.join(' L');
  }
  function buis(d, buiten, binnen, ouder, vul = LICHT) {
    el('path', { d, fill: 'none', stroke: INK, 'stroke-width': buiten, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ouder);
    return el('path', { d, fill: 'none', stroke: vul, 'stroke-width': binnen, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ouder);
  }
  // kraantje; hendel omlaag = open, opzij = dicht (draaien via CSS-transform)
  function kraantje(ouder, x, y, s, kleur) {
    const g = el('g', {}, ouder);
    el('rect', { x: f(x - 6 * s), y: f(y - 5 * s), width: f(12 * s), height: f(10 * s), rx: f(2 * s),
      fill: '#fff', stroke: INK, 'stroke-width': f(1.6 * s) }, g);
    const bx = x + 5 * s, by = y;
    const hendel = el('g', { class: 'hendel' }, g);
    hendel.style.transformOrigin = `${f(bx)}px ${f(by)}px`;
    el('line', { x1: f(bx), y1: f(by), x2: f(bx), y2: f(by + 11 * s), stroke: INK, 'stroke-width': f(1.6 * s), 'stroke-linecap': 'round' }, hendel);
    el('circle', { cx: f(bx), cy: f(by + 11 * s), r: f(3.2 * s), fill: kleur, stroke: INK, 'stroke-width': f(1.4 * s) }, hendel);
    return hendel;
  }
  const zetHendel = (h, w) => { h.style.transform = `rotate(${(-90 * (1 - w)).toFixed(0)}deg)`; };
  function trechter(ouder, cx, top, b, kegel, tuit, niveau) {
    const hb = b / 2, sb = 3, onder = top + kegel;
    const h = kegel * 0.8 * niveau, yw = onder - h, bw = hb + (sb - hb) * ((yw - top) / kegel);
    el('path', { d: `M${f(cx - bw)},${f(yw)} L${f(cx + bw)},${f(yw)} L${f(cx + sb)},${f(onder)} L${f(cx + sb)},${f(onder + tuit)} L${f(cx - sb)},${f(onder + tuit)} L${f(cx - sb)},${f(onder)} Z`,
      fill: WATER, 'fill-opacity': f(0.35 + 0.5 * niveau) }, ouder);
    el('path', { d: ruw([[cx - hb, top], [cx - sb, onder], [cx - sb, onder + tuit]]) + ' ' + ruw([[cx + hb, top], [cx + sb, onder], [cx + sb, onder + tuit]]) + ' ' + ruw([[cx - hb - 2, top], [cx + hb + 2, top]], 0.4),
      fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ouder);
  }

  // ------------------------------------------------------------ vaste tekening
  el('rect', { width: 400, height: 720, fill: '#fff' });
  const gBanden = el('g'), gBuis = el('g', { class: 'model' }), gKraan = el('g', { class: 'model' }),
    gChips = el('g'), gUit = el('g', { class: 'model' }), gLus = el('g'), gLabels = el('g', { class: 'labels model' }),
    gCC = el('g', { class: 'cc', display: 'none' }), gHit = el('g');

  const band = (y0, y1, kleur, tekst) => {
    const r = el('rect', { class: 'band', x: 2, y: y0, width: 384, height: y1 - y0, rx: 8, fill: kleur, 'fill-opacity': 0.07 }, gBanden);
    const t = el('text', { x: 6, y: y0 + 12, 'font-size': 10, 'font-weight': 700, fill: kleur === PAARS ? PAARS : '#2f6fb5' }, gLabels);
    t.textContent = tekst;
    return r;
  };
  const banden = [
    band(L1.a[0], L1.a[1], PAARS, 'laag 1 · aandacht'),
    band(L1.v[0], L1.v[1], WATER, 'verwerking'),
    band(L2.a[0], L2.a[1], PAARS, 'laatste laag · aandacht'),
    band(L2.v[0], L2.v[1], WATER, 'verwerking'),
  ];
  el('rect', { x: 2, y: MID[0], width: 384, height: MID[1] - MID[0], rx: 8, fill: '#f1f0eb' }, gBanden);
  const midT = el('text', { x: 194, y: MID[0] + 23, 'font-size': 13, 'font-weight': 700, fill: '#555', 'text-anchor': 'middle' }, gLabels);
  midT.textContent = '⋮  nog tientallen lagen  ⋮';

  // hoofdwaterleiding met invoerkranen
  buis('M10,52 L380,52', 9, 5, gBuis);
  const stralen = [];
  CX.forEach((x, k) => {
    const sx = x + 16;
    const d = `M${sx},52 L${sx},70 Q${sx},80 ${sx - 9},80 L${x},80 L${x},94`;
    buis(d, 8, 4, gBuis, '#fff');
    el('rect', { x: sx - 8, y: 61, width: 16, height: 5, rx: 2, fill: '#fff', stroke: INK, 'stroke-width': 1.5,
      transform: `rotate(-30 ${sx} 63)` }, gBuis);
    stralen.push(el('path', { class: 'straal', d: golf(x, 96, 118), 'stroke-width': 2.4 }, gBuis));
  });
  // hoofdleidingen per token
  CX.forEach((x, k) => {
    const eind = k === N - 1 ? 556 : 540;
    buis(`M${x},120 L${x},${eind}`, k === 0 ? 14 : 11, k === 0 ? 9 : 6.5, gBuis, k === 0 ? '#e6e4dd' : LICHT);
    if (k < N - 1) el('path', { d: `M${x - 6},${eind} L${x + 6},${eind}`, stroke: INK, 'stroke-width': 2.5 }, gBuis);
  });

  // aandacht: buizen van eerdere naar latere tokens, met paarse kraantjes bij de bron
  const aandacht = [];
  function aandachtBuis(laag, bron, doel, rij) {
    const [y0, y1] = laag.a;
    const ys = y0 + 22 + rij * 22, xs = CX[bron] + 6, xd = CX[doel] - 6;
    const d = `M${f(xs)},${f(ys)} L${f(xs + 12)},${f(ys)} C${f(xd - 10)},${f(ys)} ${f(xd - 4)},${f(y1 - 34)} ${f(xd)},${f(y1 - 22)}`;
    buis(d, 4.5, 2, gKraan);
    const h = kraantje(gKraan, xs + 12, ys, 0.62, PAARS);
    aandacht.push({ h, laag, bron, doel });
  }
  for (let d = 1; d < N; d++) aandachtBuis(L1, d - 1, d, 0);
  for (let d = 2; d < N; d++) aandachtBuis(L1, d - 2, d, 1);
  for (let b = 0; b < N - 1; b++) aandachtBuis(L2, b, N - 1, b % 3);

  // verwerking: per token een klein netwerk met vaste kraantjes
  [L1, L2].forEach((laag, li) => {
    const [y0] = laag.v;
    CX.forEach((x, k) => {
      if (k === 0) return;
      const ox = x + 18;
      buis(`M${x + 5},${y0 + 10} L${ox},${y0 + 10} L${ox},${y0 + 16}`, 4.5, 2, gKraan);
      trechter(gKraan, ox, y0 + 16, 20, 13, 5, 0.3 + jr() * 0.6);
      [-6, 0, 6].forEach((dx) => buis(`M${ox},${y0 + 35} L${ox + dx},${y0 + 39} L${ox + dx},${y0 + 56}`, 3.6, 1.4, gKraan));
      [-6, 0, 6].forEach((dx) => zetHendel(kraantje(gKraan, ox + dx, y0 + 47, 0.35, ['#c8402a', '#e8a33a', '#3aa55b'][Math.floor(jr() * 3)]), [0, 0.5, 1][Math.floor(jr() * 3)]));
      buis(`M${ox},${y0 + 57} L${ox},${y0 + 62} L${x + 5},${y0 + 62}`, 4.5, 2, gKraan);
    });
  });

  // uitvoer: trechter, verdeelleiding en vier bekers
  trechter(gUit, CX[N - 1], 512, 40, 24, 10, 0.75);
  buis(`M${CX[N - 1]},548 L${CX[N - 1]},566 L${BEKER_X[0]},566`, 7, 3.6, gUit);
  const bekers = BEKER_X.map((x) => {
    buis(`M${x},566 L${x},578`, 5, 2.4, gUit);
    const straal = el('path', { class: 'straal', d: golf(x, 580, BEKER_Y + 2), 'stroke-width': 2 }, gUit);
    const water = el('rect', { class: 'bekerwater', x: x - BW / 2 + 3, y: BEKER_Y + 3, width: BW - 6, height: BH - 6, fill: WATER, 'fill-opacity': 0.75 }, gUit);
    water.style.transformOrigin = `${x}px ${BEKER_Y + BH - 3}px`;
    el('path', { d: ruw([[x - BW / 2, BEKER_Y], [x - BW / 2 + 3, BEKER_Y + BH], [x + BW / 2 - 3, BEKER_Y + BH], [x + BW / 2, BEKER_Y]]),
      fill: 'none', stroke: INK, 'stroke-width': 2 }, gUit);
    const woord = el('text', { class: 'bekerwoord', x, y: BEKER_Y + BH + 17, 'text-anchor': 'middle', 'font-size': 13 }, gUit);
    const pct = el('text', { x, y: BEKER_Y + BH + 32, 'text-anchor': 'middle', 'font-size': 11, fill: '#777' }, gUit);
    return { x, straal, water, woord, pct };
  });
  ['4 van de', '± 100.000', 'bekers'].forEach((t, k) => {
    const e = el('text', { x: 304, y: 604 + k * 13, 'font-size': 10.5, fill: '#666' }, gUit); e.textContent = t;
  });

  // terugkoppellus
  const lus = el('path', { d: '', fill: 'none', stroke: '#2e8b4e', 'stroke-width': 2.6, 'stroke-dasharray': '7 4', 'marker-end': 'url(#pijl)' }, gLus);
  const defs = el('defs');
  const mk = el('marker', { id: 'pijl', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' }, defs);
  el('path', { d: 'M0,0 L10,5 L0,10', fill: 'none', stroke: '#2e8b4e', 'stroke-width': 2 }, mk);
  const druppel = el('circle', { cx: 0, cy: 0, r: 6, fill: '#2e8b4e', visibility: 'hidden' }, gLus);
  const beweging = el('animateMotion', { dur: '0.75s', begin: 'indefinite', fill: 'freeze', path: '' }, druppel);
  const zetLus = (x) => lus.setAttribute('d', `M${x},${BEKER_Y + BH + 38} L${x},700 L${LUS_X},700 L${LUS_X},23 L${CX[N - 1] + 32},23`);
  zetLus(BEKER_X[0]);

  // tokenchips
  const chips = CX.map((x, k) => {
    const g = el('g', { class: 'chip' }, gChips);
    const r = el('rect', { x: x - 30, y: 8, width: 60, height: 30, rx: 7, fill: '#fff', stroke: INK, 'stroke-width': 1.6 }, g);
    const t = el('text', { x, y: 28, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 600 }, g);
    const tegel = el('svg', { x: x - 26, y: 11, width: 52, height: 24, preserveAspectRatio: 'xMidYMid slice' }, g);
    const img = el('image', {}, tegel);
    return { g, r, t, tegel, img };
  });

  // Claude Code-kaart (buiten het model)
  el('rect', { x: 14, y: 130, width: 372, height: 360, rx: 14, fill: '#faf4e8', stroke: INK, 'stroke-width': 2 }, gCC);
  const tand = el('g', { class: 'tandwiel' }, gCC);
  tand.style.transformOrigin = '58px 178px';
  const pts = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? 16 : 22; pts.push(f(58 + rr * Math.cos(a)) + ',' + f(178 + rr * Math.sin(a))); }
  el('polygon', { points: pts.join(' '), fill: '#fff', stroke: INK, 'stroke-width': 2 }, tand);
  el('circle', { cx: 58, cy: 178, r: 5, fill: INK }, tand);
  const ccKop = el('text', { x: 92, y: 172, 'font-size': 16, 'font-weight': 700 }, gCC); ccKop.textContent = 'Claude Code';
  const ccSub = el('text', { x: 92, y: 192, 'font-size': 12, fill: '#555' }, gCC); ccSub.textContent = 'het programma rond het model';
  const ccRegels = [0, 1, 2].map((k) => el('text', { x: 34, y: 232 + k * 19, 'font-size': 13, fill: '#333' }, gCC));
  const ccBeeld = el('image', { x: 100, y: 292, width: 200, height: 180, preserveAspectRatio: 'xMidYMid meet', visibility: 'hidden' }, gCC);
  const ccRaster = el('g', { visibility: 'hidden' }, gCC);

  // ------------------------------------------------------------ uitleg bij tikken
  const uitleg = $('uitleg'), podium = $('podium');
  const tekenHTML = (z) => `<span class="teken ${z}" aria-hidden="true">${z === 'o' ? '?' : z === 'i' ? 'i' : ''}</span>`;
  function toonUitleg(sleutel, yFractie) {
    const u = G.UITLEG[sleutel];
    if (!u) return;
    $('uitleg-titel').textContent = u.titel;
    $('uitleg-zeker').innerHTML = u.zeker.map((z) => `${tekenHTML(z)} <span>${G.ZEKERHEID[z]}</span>`).join('<br>');
    $('uitleg-tekst').textContent = u.tekst;
    uitleg.hidden = false;
    const h = podium.clientHeight;
    const y = Math.max(0, Math.min(h - uitleg.offsetHeight - 4, (yFractie ?? 0.3) * h + 24));
    uitleg.style.top = y + 'px';
    $('sluit').focus({ preventScroll: true });
  }
  $('sluit').addEventListener('click', () => { uitleg.hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') uitleg.hidden = true; });
  $('zelfkennis').addEventListener('click', () => toonUitleg('zelfkennis', 0.05));

  function raak(x, y, w, h, sleutel) {
    const r = el('rect', { x, y, width: w, height: h, fill: 'transparent', class: 'raak', tabindex: 0, role: 'button',
      'aria-label': 'Uitleg: ' + G.UITLEG[sleutel].titel }, gHit);
    r.dataset.sleutel = sleutel;
    const open = () => toonUitleg(r.dataset.sleutel, (y + h) / 720);
    r.addEventListener('click', open);
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    return r;
  }
  const raakChips = CX.map((x, k) => raak(x - 31, 6, 62, 34, k === 0 ? 'eerder' : 'tokens'));
  raak(4, 44, 380, 74, 'inbedding');
  raak(4, 120, 384, 7, 'hoofdleiding');
  raak(4, L1.a[0], 384, L1.a[1] - L1.a[0], 'aandacht');
  raak(4, L1.v[0], 384, L1.v[1] - L1.v[0], 'verwerking');
  raak(4, MID[0], 384, MID[1] - MID[0], 'lagen');
  raak(4, L2.a[0], 384, L2.a[1] - L2.a[0], 'aandacht');
  raak(4, L2.v[0], 384, L2.v[1] - L2.v[0], 'verwerking');
  raak(4, 500, 384, 190, 'bekers');
  raak(LUS_X - 8, 30, 16, 660, 'lus');
  const raakCC = raak(14, 130, 372, 360, 'claudecode');
  raakCC.style.display = 'none';

  // ------------------------------------------------------------ toestand
  const RONDES = G.RONDES.map((r) => {
    if (r.tokens !== 'tegels') return r;
    const tegels = [];
    TEGELS[r.beeld].forEach(([tx, ty]) => tegels.push({ t: 'beeldvakje', soort: 'tegel', beeld: r.beeld, tx, ty }));
    tegels.push({ t: '±760 vakjes', soort: 'veel' });
    return Object.assign({}, r, { tokens: tegels });
  });
  let ronde = 0, stap = 0, bezig = false, laatsteKandidaten = null;

  function context() {
    const c = G.BEGIN.slice();
    for (let r = 0; r < ronde; r++) c.push(...RONDES[r].tokens);
    const R = RONDES[ronde];
    c.push(...(R.wie === 'C' ? (stap > 0 ? R.tokens : []) : R.tokens.slice(0, stap)));
    return c;
  }
  const rondeKlaar = () => RONDES[ronde].wie === 'C' ? stap > 0 : stap >= RONDES[ronde].tokens.length;

  function tekenChips(ctx, schuif) {
    const zichtbaar = ctx.slice(-5);
    chips.forEach((c, k) => {
      c.g.classList.remove('gereedschap', 'denk', 'einde', 'eerder', 'tegel');
      c.tegel.setAttribute('visibility', 'hidden');
      c.t.removeAttribute('textLength'); c.t.removeAttribute('lengthAdjust');
      if (k === 0) {
        c.g.classList.add('eerder');
        c.t.textContent = 'eerder…';
        c.t.setAttribute('font-size', 11);
        raakChips[0].dataset.sleutel = 'eerder';
        return;
      }
      const tok = zichtbaar[k - 1];
      c.t.setAttribute('font-size', 12.5);
      if (!tok) { c.t.textContent = ''; return; }
      let sleutel = 'tokens';
      if (tok.soort === 'tegel') {
        c.g.classList.add('tegel');
        const [bw, bh] = BEELDEN[tok.beeld];
        c.img.setAttribute('href', tok.beeld); c.img.setAttribute('width', bw); c.img.setAttribute('height', bh);
        c.tegel.setAttribute('viewBox', `${f(tok.tx)} ${f(tok.ty)} 52 24`);
        c.tegel.setAttribute('visibility', 'visible');
        c.t.textContent = '';
        sleutel = 'beeld';
      } else {
        if (tok.soort) c.g.classList.add(tok.soort === 'veel' ? 'einde' : tok.soort);
        c.t.textContent = tok.t.replace(/^ /, '·');
        if (tok.t.length > 7) { c.t.setAttribute('textLength', 54); c.t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
        if (tok.soort === 'denk') sleutel = 'denk';
        if (tok.soort === 'veel') sleutel = 'beeld';
      }
      raakChips[k].dataset.sleutel = sleutel;
      raakChips[k].setAttribute('aria-label', `Token ‘${tok.soort === 'tegel' ? 'beeldvakje' : tok.t.trim()}’: uitleg`);
    });
    if (schuif && !minderBeweging.matches) {
      gChips.classList.remove('schuif'); void gChips.getBoundingClientRect(); gChips.classList.add('schuif');
    }
  }

  function zetBekers(kandidaten, toon) {
    bekers.forEach((b, j) => {
      const k = kandidaten && kandidaten[j];
      b.woord.textContent = k ? (k.t.trim() || '␣') : '';
      b.pct.textContent = k && toon ? Math.round(k.p * 100) + '%' : '';
      b.water.style.transform = `scaleY(${k && toon ? Math.max(0.02, k.p / 0.92) : 0})`;
      b.straal.style.display = k && toon ? '' : 'none';
      b.straal.setAttribute('stroke-width', k ? f(0.8 + 3 * k.p) : 1);
      b.woord.classList.toggle('wint', !!(k && k.winnaar && toon));
    });
  }
  function kandidatenVoor(tok, r, i) {
    const p = G.kansen(tok, r, i);
    const lijst = [{ t: tok.t, p: p[0], winnaar: true }, ...(tok.alt || []).slice(0, 3).map((a, j) => ({ t: a, p: p[j + 1] }))];
    // vaste, maar niet altijd dezelfde volgorde
    const draai = (r * 7 + i * 3) % 4;
    return lijst.map((_, j) => lijst[(j + draai) % lijst.length]);
  }
  function schudAandacht(zaad) {
    let s = zaad * 9301 + 49297;
    aandacht.forEach((a) => { s = (s * 9301 + 49297) % 233280; zetHendel(a.h, Math.round((s / 233280) * 4) / 4); });
  }
  function flitsBanden() {
    if (minderBeweging.matches) return;
    banden.forEach((b, k) => {
      b.classList.remove('flits'); void b.getBoundingClientRect();
      b.style.animationDelay = (k * 130) + 'ms'; b.classList.add('flits');
    });
  }

  function tekenAlles(schuif) {
    const R = RONDES[ronde];
    const ctx = context();
    tekenChips(ctx, schuif);
    const cc = R.wie === 'C';
    svg.classList.toggle('model-rust', cc);
    gCC.setAttribute('display', cc ? 'inline' : 'none');
    raakCC.style.display = cc ? '' : 'none';
    raakCC.dataset.sleutel = R.beeld ? 'beeld' : 'claudecode';
    if (cc) {
      const vorige = RONDES[ronde - 1];
      const opdracht = vorige ? vorige.tokens.filter((t) => !t.soort || t.soort === 'gereedschap').map((t) => t.t).join('') : '';
      ccRegels[0].textContent = R.beeld ? 'stuurt het plaatje mee als invoer:' : 'voert uit:';
      ccRegels[1].textContent = R.beeld ? R.beeld.replace('schets.png', 'Pasted image.png').replace('tekening.png', 'kranen_netwerk.png') : opdracht.slice(0, 44);
      ccRegels[1].setAttribute('font-family', 'DejaVu Sans Mono, Menlo, monospace');
      ccRegels[2].textContent = stap > 0 ? '✓ resultaat bij de invoer gegoten' : 'het model staat intussen stil';
      if (R.beeld) {
        ccBeeld.setAttribute('href', R.beeld);
        ccBeeld.setAttribute('visibility', 'visible');
        tekenRaster(R.beeld);
        ccRaster.setAttribute('visibility', 'visible');
      } else {
        ccBeeld.setAttribute('visibility', 'hidden');
        ccRaster.setAttribute('visibility', 'hidden');
      }
      zetBekers(null, false);
    } else {
      if (!laatsteKandidaten) zetBekers(null, false);
    }
    // lus naar de winnende beker
    const w = laatsteKandidaten ? laatsteKandidaten.findIndex((k) => k.winnaar) : 0;
    zetLus(BEKER_X[Math.max(0, w)]);
    // kop, rondebalk, knoppen, status, transcript
    $('ronde-titel').innerHTML = `<span class="wie ${R.wie}">${R.wie === 'M' ? 'Model' : 'Claude Code'}</span> ` +
      `Ronde ${ronde + 1}: ${R.titel} ` + R.zeker.map(tekenHTML).join('');
    $('ronde-sub').textContent = R.sub;
    rondeKnoppen.forEach((b, k) => {
      b.classList.toggle('gedaan', k < ronde);
      if (k === ronde) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    // rondebalk meeschuiven zonder de artikelpagina te laten verspringen
    const balk = $('rondes'), knop = rondeKnoppen[ronde];
    balk.scrollLeft = Math.max(0, knop.offsetLeft - balk.clientWidth / 2 + knop.offsetWidth / 2);
    const laatste = ronde === RONDES.length - 1;
    const volgende = $('volgende');
    if (rondeKlaar()) {
      volgende.textContent = laatste ? '✓ Einde: zo verder, token voor token' : '▶ Volgende ronde';
      volgende.disabled = laatste;
    } else {
      volgende.disabled = false;
      volgende.textContent = cc ? (R.beeld ? '▶ Haal het plaatje binnen' : '▶ Laat Claude Code het uitvoeren') : '▶ Volgende token';
    }
    $('rest').disabled = rondeKlaar() || cc;
    $('transcript').textContent = ctx.map((t) => t.soort === 'tegel' ? '▦' : t.soort === 'denk' ? '[verborgen denktekst]' : t.t).join('|');
  }

  function tekenRaster(beeld) {
    while (ccRaster.firstChild) ccRaster.firstChild.remove();
    const [bw, bh] = BEELDEN[beeld];
    const s = Math.min(200 / bw, 180 / bh), w = bw * s, h = bh * s, x0 = 100 + (200 - w) / 2, y0 = 292 + (180 - h) / 2;
    el('rect', { x: x0, y: y0, width: w, height: h, fill: 'none', stroke: INK, 'stroke-width': 1.5 }, ccRaster);
    const cel = 10;
    for (let x = x0 + cel; x < x0 + w; x += cel) el('line', { x1: x, y1: y0, x2: x, y2: y0 + h, stroke: PAARS, 'stroke-width': 0.6, 'stroke-opacity': 0.6 }, ccRaster);
    for (let y = y0 + cel; y < y0 + h; y += cel) el('line', { x1: x0, y1: y, x2: x0 + w, y2: y, stroke: PAARS, 'stroke-width': 0.6, 'stroke-opacity': 0.6 }, ccRaster);
  }

  // ------------------------------------------------------------ stappen
  const wacht = (ms) => new Promise((r) => setTimeout(r, minderBeweging.matches ? 0 : ms));
  function status(t) { $('status').textContent = t; }

  async function stapModel() {
    const R = RONDES[ronde], tok = R.tokens[stap];
    bezig = true;
    status('Het model rekent: water stroomt door alle lagen…');
    schudAandacht(ronde * 31 + stap);
    flitsBanden();
    laatsteKandidaten = kandidatenVoor(tok, ronde, stap);
    zetBekers(laatsteKandidaten, false);
    await wacht(650);
    zetBekers(laatsteKandidaten, true);
    const w = laatsteKandidaten.findIndex((k) => k.winnaar);
    zetLus(BEKER_X[w]);
    await wacht(650);
    if (!minderBeweging.matches) {
      beweging.setAttribute('path', lus.getAttribute('d'));
      druppel.setAttribute('visibility', 'visible');
      if (beweging.beginElement) beweging.beginElement();
      await wacht(760);
      druppel.setAttribute('visibility', 'hidden');
    }
    stap++;
    tekenAlles(true);
    status(`Gekozen: ‘${tok.soort === 'denk' ? 'verborgen denktekst' : tok.t.trim()}’. Het komt achteraan de rij erbij.`);
    bezig = false;
  }
  async function stapCC() {
    bezig = true;
    tand.classList.add('draait');
    status('Claude Code voert het uit…');
    await wacht(900);
    tand.classList.remove('draait');
    stap = 1;
    laatsteKandidaten = null;
    tekenAlles(true);
    status(`${RONDES[ronde].tokens.length} nieuwe tokens in één keer bij de invoer gegoten. Die kiest het model niet zelf.`);
    bezig = false;
  }
  function naarRonde(r) {
    ronde = r; stap = 0; laatsteKandidaten = null; uitleg.hidden = true;
    tekenAlles(false);
    status(`Ronde ${r + 1} van ${RONDES.length}.`);
  }

  $('volgende').addEventListener('click', () => {
    if (bezig) return;
    if (rondeKlaar()) { if (ronde < RONDES.length - 1) naarRonde(ronde + 1); return; }
    if (RONDES[ronde].wie === 'C') stapCC(); else stapModel();
  });
  $('rest').addEventListener('click', () => {
    if (bezig || RONDES[ronde].wie === 'C') return;
    const R = RONDES[ronde];
    const tok = R.tokens[R.tokens.length - 1];
    laatsteKandidaten = kandidatenVoor(tok, ronde, R.tokens.length - 1);
    stap = R.tokens.length;
    zetBekers(laatsteKandidaten, true);
    tekenAlles(true);
    status('Rest van de ronde in één keer: ' + R.tokens.map((t) => t.soort === 'denk' ? '[denken]' : t.t).join(''));
  });
  $('opnieuw').addEventListener('click', () => { if (!bezig) naarRonde(0); });
  const pauze = $('pauze');
  pauze.addEventListener('click', () => {
    const stil = svg.classList.toggle('stil');
    pauze.setAttribute('aria-pressed', String(stil));
    pauze.textContent = stil ? 'Hervat beweging' : 'Pauzeer beweging';
  });

  // rondebalk
  const rondeKnoppen = RONDES.map((r, k) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rondeknop ' + r.wie;
    b.innerHTML = `<span>${k + 1}</span>${r.wie}`;
    b.setAttribute('aria-label', `Ronde ${k + 1}: ${r.wie === 'M' ? 'model' : 'Claude Code'}, ${r.titel}`);
    b.addEventListener('click', () => { if (!bezig) naarRonde(k); });
    li.appendChild(b);
    $('rondes').appendChild(li);
    return b;
  });

  schudAandacht(1);
  naarRonde(0);
  status('Tik op ‘Volgende token’ om te beginnen, of op een onderdeel voor uitleg.');
})();
