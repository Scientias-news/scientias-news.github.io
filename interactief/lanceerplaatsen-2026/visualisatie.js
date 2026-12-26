(() => {
  'use strict';
  const D = globalThis.ScientiasLanceerplaatsen2026;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg', tz = 'Europe/Brussels';
  const W = 960, H = 420;
  const deel = new Intl.DateTimeFormat('nl-NL', { timeZone: tz, month: 'numeric', day: 'numeric' });
  const dagNr = (d) => { const p = Object.fromEntries(deel.formatToParts(d).map((x) => [x.type, x.value])); return Math.round((Date.UTC(2026, Number(p.month) - 1, Number(p.day)) - Date.UTC(2026, 0, 1)) / 864e5) + 1; };
  const dagNaam = (n) => new Intl.DateTimeFormat('nl-NL', { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(new Date(Date.UTC(2026, 0, n)));
  const L = D.lanceringen.map((r) => ({ t: new Date(r[0]), dag: dagNr(new Date(r[0])), st: r[1], p: r[2], raket: r[3] }));
  const P = D.plaatsen.map((r, i) => ({ i, naam: r[0], streek: r[1], x: r[2], y: r[3], alle: L.filter((l) => l.p === i) }));
  const MAX = Math.max(...P.map((p) => p.alle.length));
  const stand = new Date(D.stand);
  const standKort = new Intl.DateTimeFormat('nl-NL', { timeZone: tz, day: 'numeric', month: 'long' }).format(stand);
  const cijfers = { gepland: L.filter((l) => l.st === 'plan').length, stand: standKort, standlang: `${standKort} ${stand.getFullYear()}` };
  document.querySelectorAll('[data-tel]').forEach((el) => { el.textContent = cijfers[el.dataset.tel]; });

  // Uitsneden: midden en breedte op de kaart. De hoogte volgt uit de vorm van het vak.
  const ZOOM = { wereld: [480, 210, 960], amerika: [240, 160, 320], azie: [725, 126, 330], europa: [525, 72, 260] };
  const st = { dag: 365, gekozen: -1, zoom: 'wereld' };
  const kaart = $('kaart'), doek = kaart.querySelector('.doek'), schuif = $('schuif');
  let svg = null, bollen = [], label = null;
  const tel = (p) => p.alle.filter((l) => l.dag <= st.dag).length;

  // Lijst: vaste volgorde naar het jaartotaal, zodat namen niet verspringen
  const rang = [...P].sort((a, b) => b.alle.length - a.alle.length || a.naam.localeCompare(b.naam, 'nl'));
  const rijen = new Map(rang.map((p) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'plek';
    b.innerHTML = '<span class="nm"></span><span class="gt"></span><span class="bk"><i></i></span>';
    const nm = b.querySelector('.nm'); nm.textContent = p.naam; const s = document.createElement('small'); s.textContent = p.streek; nm.append(' ', s);
    b.addEventListener('click', () => kies(st.gekozen === p.i ? -1 : p.i));
    $('lijst').append(b);
    return [p.i, { b, gt: b.querySelector('.gt'), bk: b.querySelector('.bk i') }];
  }));

  function uitleg(p) {
    const n = tel(p), r = {};
    p.alle.filter((l) => l.dag <= st.dag).forEach((l) => { r[l.raket] = (r[l.raket] || 0) + 1; });
    const top = Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} (${v})`);
    const mis = p.alle.filter((l) => l.dag <= st.dag && l.st === 'mis').length;
    if (!n) return `${p.naam}, ${p.streek}: nog geen lancering tot en met ${dagNaam(st.dag)}.`;
    return `${p.naam}, ${p.streek}: ${n} ${n === 1 ? 'lancering' : 'lanceringen'}${st.dag < 365 ? ` tot en met ${dagNaam(st.dag)}` : ''}${mis ? `, waarvan ${mis} mislukt` : ''}. ${Object.keys(r).length > 1 ? 'Meest gebruikte raketten' : 'Raket'}: ${top.join(', ')}.`;
  }
  function kies(i) {
    st.gekozen = i;
    rijen.forEach((r, k) => r.b.setAttribute('aria-pressed', String(k === i)));
    bollen.forEach((c, k) => c.classList.toggle('gekozen', k === i));
    if (i >= 0) $('status').textContent = uitleg(P[i]); else $('status').textContent = 'Tik op een bol of een naam voor de details.';
    teken();
  }
  function teken() {
    let som = 0;
    for (const p of P) { const n = tel(p), r = rijen.get(p.i); som += n; r.gt.textContent = n; r.bk.style.width = `${100 * n / MAX}%`; }
    $('som').textContent = som; $('tot').textContent = dagNaam(st.dag); schuif.setAttribute('aria-valuetext', `tot en met ${dagNaam(st.dag)}: ${som} lanceringen`);
    if (!svg) return;
    const cw = doek.clientWidth || 700, ch = doek.clientHeight || 306, [mx, my, br] = ZOOM[st.zoom];
    const krap = st.zoom === 'wereld' && cw < 520; // op een telefoon valt de lege oceaan aan de randen weg
    const vw = krap ? 830 : br, vh = vw * ch / cw;
    const x0 = krap ? 108 : st.zoom === 'wereld' ? 0 : Math.max(0, Math.min(W - vw, mx - vw / 2)), y0 = st.zoom === 'wereld' ? (H - vh) / 2 : Math.max(-20, my - vh / 2);
    svg.setAttribute('viewBox', `${x0} ${y0} ${vw} ${vh}`);
    const px = vw / cw; // kaarteenheden per schermpixel
    const rmax = Math.min(30, Math.max(17, cw * 0.036)) * (st.zoom === 'wereld' ? 1 : 1.25);
    P.forEach((p, i) => { const n = tel(p); bollen[i].setAttribute('r', n ? Math.max(3.4, rmax * Math.sqrt(n / MAX)) * px : 0); bollen[i].setAttribute('stroke-width', 1.2 * px); bollen[i].setAttribute('aria-label', `${p.naam}, ${p.streek}: ${n}`); });
    const k = st.gekozen >= 0 ? P[st.gekozen] : null;
    if (k && tel(k)) {
      const r = Number(bollen[k.i].getAttribute('r')); const links = k.x - x0 > vw * 0.62;
      label.textContent = `${k.naam}: ${tel(k)}`; label.setAttribute('font-size', 13 * px); label.setAttribute('stroke-width', 4 * px);
      label.setAttribute('x', links ? k.x - r - 5 * px : k.x + r + 5 * px); label.setAttribute('y', k.y + 4.5 * px); label.setAttribute('text-anchor', links ? 'end' : 'start');
    } else label.textContent = '';
  }
  async function laad() {
    try {
      const r = await fetch(doek.dataset.src);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml');
      if (doc.querySelector('parsererror')) throw new Error('Ongeldige SVG');
      svg = document.importNode(doc.documentElement, true);
      svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Wereldkaart met lanceerplaatsen'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      bollen = P.map((p) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'bol'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.dataset.i = p.i; c.setAttribute('role', 'img'); return c; });
      // grote bollen eerst, zodat kleine erbovenop liggen
      [...P].sort((a, b) => b.alle.length - a.alle.length).forEach((p) => svg.append(bollen[p.i]));
      label = document.createElementNS(NS, 'text'); svg.append(label);
      doek.replaceChildren(svg);
      doek.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const c = e.target.closest('.bol'); if (c) kies(Number(c.dataset.i)); });
      doek.addEventListener('click', (e) => { const c = e.target.closest('.bol'); kies(c ? Number(c.dataset.i) : -1); });
      teken();
    } catch (e) {
      doek.textContent = 'De kaart kon niet geladen worden. De aantallen staan in de lijst hieronder.';
      console.error('Kaart laden mislukt:', e);
    }
  }

  function zet(d) { st.dag = d; schuif.value = String(d); teken(); if (st.gekozen >= 0) $('status').textContent = uitleg(P[st.gekozen]); }
  // Afspelen: enkel op verzoek van de lezer, met een klok zodat elke computer even snel gaat
  const speel = $('speel'); let bezig = 0, begin = 0, startdag = 1;
  const traag = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stop() { if (bezig) { cancelAnimationFrame(bezig); bezig = 0; } speel.textContent = '▶\uFE0E'; speel.setAttribute('aria-label', 'Speel het jaar af'); }
  function stap(nu) {
    if (!begin) begin = nu;
    const per = traag ? 90 : 30, d = Math.min(365, startdag + Math.floor((nu - begin) / per));
    if (d !== st.dag && (!traag || d % 30 === 0 || d === 365)) zet(d);
    if (d >= 365) { stop(); return; }
    bezig = requestAnimationFrame(stap);
  }
  speel.addEventListener('click', () => {
    if (bezig) { stop(); return; }
    startdag = st.dag >= 365 ? 1 : st.dag; begin = 0; zet(startdag);
    speel.textContent = 'II'; speel.setAttribute('aria-label', 'Pauzeer');
    bezig = requestAnimationFrame(stap);
  });
  schuif.addEventListener('input', () => { stop(); zet(Number(schuif.value)); });
  document.querySelectorAll('[data-zoom]').forEach((k) => k.addEventListener('click', () => { st.zoom = k.dataset.zoom; document.querySelectorAll('[data-zoom]').forEach((q) => q.setAttribute('aria-pressed', String(q === k))); teken(); }));
  if ('ResizeObserver' in window) new ResizeObserver(teken).observe(doek);
  rijen.forEach((r) => r.b.setAttribute('aria-pressed', 'false'));
  teken(); laad();
})();
