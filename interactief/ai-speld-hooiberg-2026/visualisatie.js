(() => {
  'use strict';
  const Z = globalThis.ScientiasSpeld2026;
  const $ = (id) => document.getElementById(id);
  const getal = new Intl.NumberFormat('nl-NL', { useGrouping: 'min2' });
  const doek = $('veld'), ring = $('ring'), uit = $('uitkomst');
  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  let nu = Z[0], n = 0, plek = 0, raster = null, gevonden = false, pogingen = 0, bezig = 0;

  // Eén speld per zoveel stippen. Boven de duizend afgerond op duizendtallen.
  const verhouding = (z) => { const v = z.hooi / z.speld; return v > 1000 ? Math.round(v / 1000) * 1000 : Math.round(v); };
  const groot = (v) => (v >= 1e6 ? `${getal.format(Math.round(v / 1e5) / 10)} miljoen` : getal.format(v));

  function teken() {
    const w = doek.clientWidth, h = Math.round(w < 480 ? w * 1.15 : w * 0.56);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    doek.style.height = `${h}px`;
    doek.width = Math.round(w * dpr); doek.height = Math.round(h * dpr);
    const kol = Math.ceil(Math.sqrt(n * w / h)), rij = Math.ceil(n / kol);
    const sx = w / kol, sy = h / rij, maat = Math.min(sx, sy) * 0.62;
    raster = { w, h, kol, rij, sx, sy };
    const c = doek.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#5DB386';
    const rond = maat > 3.5;
    const stip = (i, d) => {
      const x = (i % kol + 0.5) * sx, y = (Math.floor(i / kol) + 0.5) * sy;
      if (rond) { c.beginPath(); c.arc(x, y, d / 2, 0, 7); c.fill(); } else c.fillRect(x - d / 2, y - d / 2, d, d);
    };
    for (let i = 0; i < n; i++) if (i !== plek) stip(i, maat);
    c.fillStyle = '#C25E00';
    stip(plek, maat);
    if (gevonden) zetRing();
  }
  const midden = () => [(plek % raster.kol + 0.5) * raster.sx, (Math.floor(plek / raster.kol) + 0.5) * raster.sy];
  function zetRing() {
    const [x, y] = midden();
    ring.style.left = `${x}px`; ring.style.top = `${y}px`; ring.hidden = false; ring.classList.add('raak');
  }
  function verstop() {
    cancelAnimationFrame(bezig); bezig = 0;
    gevonden = false; pogingen = 0; ring.hidden = true; ring.classList.remove('raak');
    n = verhouding(nu);
    plek = 0;
    teken();
    // niet te dicht bij de rand
    const k = Math.floor(raster.kol * (0.06 + Math.random() * 0.88)), r = Math.floor(raster.rij * (0.06 + Math.random() * 0.86));
    plek = Math.min(n - 1, r * raster.kol + k);
    teken();
    uit.textContent = '';
    $('zoek').disabled = false;
  }
  function raak(tekst) { gevonden = true; zetRing(); uit.textContent = tekst; }

  doek.addEventListener('click', (e) => {
    if (gevonden || bezig) return;
    const b = doek.getBoundingClientRect(), [x, y] = midden();
    pogingen += 1;
    if (Math.hypot(e.clientX - b.left - x, e.clientY - b.top - y) < 16) raak(pogingen === 1 ? 'In één keer raak!' : `Gevonden, na ${pogingen} keer tikken.`);
    else uit.textContent = `Mis. Je tikte ${pogingen} keer.`;
  });

  $('zoek').addEventListener('click', () => {
    if (gevonden || bezig) return;
    const [x, y] = midden();
    if (rustig.matches) { raak('Hier zat ze.'); return; }
    // Kijkvenster loopt in banen over het veld en stopt bij de speld
    const banen = 7, bh = raster.h / banen, doelBaan = Math.floor(y / bh);
    const duur = 260, start = performance.now();
    ring.hidden = false;
    const stap = (t) => {
      const v = (t - start) / duur, baan = Math.floor(v), deel = v - baan;
      const px = baan % 2 ? raster.w * (1 - deel) : raster.w * deel;
      if (baan > doelBaan || (baan === doelBaan && (baan % 2 ? px <= x : px >= x))) { bezig = 0; raak('Hier zat ze.'); return; }
      ring.style.left = `${px}px`; ring.style.top = `${(baan + 0.5) * bh}px`;
      bezig = requestAnimationFrame(stap);
    };
    uit.textContent = 'De AI zoekt …';
    bezig = requestAnimationFrame(stap);
  });
  $('opnieuw').addEventListener('click', verstop);

  const knoppen = Z.map((z) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'knop'; b.textContent = z.knop;
    b.addEventListener('click', () => kies(z));
    $('keuze').append(b);
    return [z, b];
  });
  function kies(z) {
    nu = z;
    knoppen.forEach(([q, b]) => b.setAttribute('aria-pressed', String(q === z)));
    $('vraag').textContent = z.vraag;
    const v = verhouding(z);
    const vet = document.createElement('b'); vet.textContent = `1 ${z.gekozen} op de ${getal.format(v)} ${z.eenheid}`;
    $('maat').replaceChildren(vet, `. Zoveel stippen staan hieronder.`);
    doek.setAttribute('aria-label', `Veld met ${getal.format(v)} stippen, waarvan één oranje.`);
    $('stappen').replaceChildren(...z.stappen.map(([a, voor, t]) => {
      const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
      if (voor) { const k = document.createElement('small'); k.textContent = `${voor} `; b.append(k); }
      b.append(a === 99600000 ? '100 miljoen' : groot(a)); s.textContent = t; li.append(b, s);
      return li;
    }));
    const a = document.createElement('a'); a.href = z.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = z.bron;
    $('bron').replaceChildren('Bron: ', a);
    verstop();
  }
  const tbody = $('lijst').querySelector('tbody');
  for (const z of Z) z.stappen.forEach(([a, voor, t], i) => {
    const tr = document.createElement('tr');
    [i ? '' : z.knop, `${voor} ${a === 99600000 ? '100 miljoen' : groot(a)}`.trim(), t].forEach((x, k) => { const td = document.createElement('td'); td.textContent = x; if (k === 1) td.className = 'n'; tr.append(td); });
    tbody.append(tr);
  });
  let breedte = 0;
  const kijk = () => { if (Math.abs(doek.clientWidth - breedte) > 1) { breedte = doek.clientWidth; if (n) teken(); } };
  if ('ResizeObserver' in window) new ResizeObserver(kijk).observe(doek.parentElement); else window.addEventListener('resize', kijk);
  kies(Z[0]);
  breedte = doek.clientWidth;
})();
