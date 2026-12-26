(() => {
  'use strict';
  const D = globalThis.ScientiasAIDoorbraken2026;
  const $ = (id) => document.getElementById(id);
  const MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const MAANDLANG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const items = D.items;
  const maandVan = (x) => Number(x.d.slice(5, 7)) - 1;
  const datum = (x) => x.dt || `${Number(x.d.slice(8))} ${MAANDLANG[maandVan(x)]} 2026`;
  const maak = (soort, klas, tekst) => {
    const el = document.createElement(soort);
    if (klas) el.className = klas;
    if (tekst !== undefined) el.textContent = tekst;
    return el;
  };
  const cijfers = { n: items.length, stand: D.stand };
  document.querySelectorAll('[data-tel]').forEach((el) => { el.textContent = cijfers[el.dataset.tel]; });

  const legende = $('legende');
  for (const [k, naam] of Object.entries(D.velden)) {
    const s = maak('span');
    s.append(maak('i', `sw ${k}`), naam);
    legende.append(s);
  }

  // Groepen per volgorde: [sleutel, titel, toelichting]
  const orden = {
    maand: () => MAAND.map((m, i) => [i, m, '', MAANDLANG[i]]).filter(([i]) => items.some((x) => maandVan(x) === i)),
    v: () => Object.entries(D.velden).map(([k, n]) => [k, n, '']),
    r: () => Object.entries(D.rollen).map(([k, [n, t]]) => [k, n, t]),
    z: () => Object.entries(D.zeker).map(([k, [n, t]]) => [k, n, t])
  };
  const sleutel = (x, orde) => (orde === 'maand' ? maandVan(x) : x[orde]);

  const houder = $('rijen');
  const pillen = new Map();
  for (const x of items) {
    const b = maak('button', 'pil');
    b.type = 'button';
    b.setAttribute('aria-expanded', 'false');
    b.append(maak('i', `dot ${x.v}`), x.kort);
    b.addEventListener('click', () => kies(open === x.id ? null : x.id));
    pillen.set(x.id, b);
  }

  // De uitlegkaart schuift onder de rij van de gekozen vondst
  const kaart = maak('div', 'kaart');
  kaart.id = 'uitleg';
  kaart.setAttribute('role', 'region');
  kaart.setAttribute('aria-label', 'Uitleg bij de gekozen vondst');
  let volgorde = items.map((x) => x.id);
  let orde = 'maand';
  let open = null;

  function vulKaart(x) {
    const kop = maak('div', 'kaart-kop');
    const waar = maak('span', 'waar');
    waar.append(maak('i', `sw ${x.v}`), `${datum(x)} · ${D.velden[x.v]}`);
    const knoppen = maak('span', 'kaart-knoppen');
    for (const [teken, stap, label] of [['◀︎', -1, 'Vorige vondst'], ['▶︎', 1, 'Volgende vondst']]) {
      const b = maak('button', 'knop rond', teken);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.addEventListener('click', () => {
        const i = volgorde.indexOf(open);
        kies(volgorde[(i + stap + volgorde.length) % volgorde.length]);
        kaart.querySelector(`[aria-label="${label}"]`).focus({ preventScroll: true });
        const r = kaart.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) kaart.scrollIntoView({ block: 'nearest' });
      });
      knoppen.append(b);
    }
    kop.append(waar, knoppen);
    const maar = maak('p');
    maar.append(maak('b', '', 'Let op: '), x.maar);
    const onder = maak('p', 'onder');
    const a = maak('a', '', x.bron);
    a.href = x.url; a.target = '_blank'; a.rel = 'noopener';
    onder.append(maak('b', '', `${D.zeker[x.z][0]}. `), 'Bron: ', a);
    kaart.replaceChildren(kop, maak('h3', '', x.kop), maak('p', '', x.wat), maar, onder);
  }

  function kies(id) {
    if (open) pillen.get(open).setAttribute('aria-expanded', 'false');
    open = id;
    if (!id) { kaart.remove(); return; }
    const pil = pillen.get(id);
    pil.setAttribute('aria-expanded', 'true');
    vulKaart(items.find((x) => x.id === id));
    pil.closest('.rij').append(kaart);
  }

  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  function schik(nieuw, beweeg) {
    const oud = new Map();
    if (beweeg && !rustig.matches) pillen.forEach((b, id) => oud.set(id, b.getBoundingClientRect()));
    orde = nieuw;
    const rijen = orden[orde]().map(([k, naam, toe, lang]) => {
      const rij = maak('div', `rij${orde === 'maand' ? ' kort' : ''}`);
      const h = maak('h2', '', naam);
      if (lang) h.setAttribute('aria-label', lang);
      const lijst = items.filter((x) => sleutel(x, orde) === k);
      if (orde !== 'maand') h.append(` (${lijst.length})`);
      if (toe) h.append(maak('small', '', toe));
      const p = maak('div', 'pillen');
      p.append(...lijst.map((x) => pillen.get(x.id)));
      rij.append(h, p);
      return [rij, lijst];
    });
    volgorde = rijen.flatMap(([, l]) => l.map((x) => x.id));
    houder.replaceChildren(...rijen.map(([r]) => r));
    if (open) kies(open);
    document.querySelectorAll('[data-orde]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.orde === orde)));
    oud.forEach((r, id) => {
      const b = pillen.get(id), n = b.getBoundingClientRect();
      const dx = r.left - n.left, dy = r.top - n.top;
      if (dx || dy) b.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  document.querySelectorAll('[data-orde]').forEach((b) => b.addEventListener('click', () => schik(b.dataset.orde, true)));

  // Tabel met bronnen
  const tbody = $('lijst').querySelector('tbody');
  for (const x of items) {
    const tr = maak('tr');
    const bron = maak('td');
    const a = maak('a', '', x.bron);
    a.href = x.url; a.target = '_blank'; a.rel = 'noopener';
    bron.append(a);
    tr.append(maak('td', '', datum(x).replace(' 2026', '')), maak('td', '', x.kop), maak('td', '', D.zeker[x.z][0]), bron);
    tbody.append(tr);
  }

  schik('maand', false);
  kies(items[0].id);
})();
