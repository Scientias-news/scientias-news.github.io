(() => {
  'use strict';
  const D = globalThis.ScientiasLanceringen2026;
  const $ = (id) => document.getElementById(id);
  const MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const MAANDLANG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const WIE = { s: 'SpaceX', v: 'Rest van de VS', c: 'China', r: 'Rusland', e: 'Europa', o: 'Andere landen' };
  const LADING = { i: 'Internetsatellieten', g: 'Militair of geheim', a: 'Kijken naar aarde en weer', d: 'Technologie en gedeelde vluchten', b: 'Astronauten en voorraden', t: 'Testvluchten', n: 'Navigatie', c: 'Andere communicatie', w: 'Wetenschap' };
  const BAAN = { l: 'lage baan rond de aarde', p: 'lage baan over de polen', h: 'hoge baan rond de aarde, op zo\'n 36.000 kilometer', m: 'middelhoge baan rond de aarde', x: 'langgerekte baan rond de aarde', net: 'net geen volledige baan rond de aarde', maan: 'rond de maan', l2: 'een punt op 1,5 miljoen kilometer van de aarde', mars: 'Mars', '?': 'onbekend' };
  const PLAATS = { Vandenberg: 'Vandenberg, Californië', 'Cape Canaveral': 'Cape Canaveral, Florida', 'Satish Dhawan': 'Satish Dhawan, India', Taiyuan: 'Taiyuan, China', Wenchang: 'Wenchang, China', Jiuquan: 'Jiuquan, China', Haiyang: 'een schip bij Haiyang, China', Xichang: 'Xichang, China', Mahia: 'Mahia, Nieuw-Zeeland', Plesetsk: 'Plesetsk, Rusland', Bajkonoer: 'Bajkonoer, Kazachstan', Kourou: 'Kourou, Frans-Guyana', Kii: 'Kii, Japan', Wallops: 'Wallops, Virginia', Tanegashima: 'Tanegashima, Japan', Kwajalein: 'een vliegtuig bij Kwajalein, Marshalleilanden', 'Andøya': 'Andøya, Noorwegen', Starbase: 'Starbase, Texas', Naro: 'Naro, Zuid-Korea', Vostotsjny: 'Vostotsjny, Rusland' };
  const tz = 'Europe/Brussels';
  const delen = new Intl.DateTimeFormat('nl-NL', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' });
  const lang = new Intl.DateTimeFormat('nl-NL', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' });
  const uur = new Intl.DateTimeFormat('nl-NL', { timeZone: tz, hour: '2-digit', minute: '2-digit' });

  const L = D.lanceringen.map((r, i) => {
    const t = new Date(r[0]);
    const p = Object.fromEntries(delen.formatToParts(t).map((x) => [x.type, x.value]));
    return { i, t, dag: Number(p.day), maand: Number(p.month) - 1, st: r[1], wie: r[2], raket: r[3], bedrijf: r[4], plaats: r[5], lading: r[6], baan: r[7], n: r[8], oms: r[9], ...(r[10] || {}) };
  });
  const tel = (f) => L.filter(f).length;
  const stand = new Date(D.stand);
  const dagTekst = (d) => `${lang.format(d)}, ${uur.format(d)} uur`;
  const standKort = new Intl.DateTimeFormat('nl-NL', { timeZone: tz, day: 'numeric', month: 'long' }).format(stand);
  const cijfers = { totaal: L.length, gepland: tel((x) => x.st === 'plan'), gelukt: tel((x) => x.st === 'ok'), mislukt: tel((x) => x.st === 'mis'), uren: Math.round(365 * 24 / L.length), stand: standKort, standlang: `${standKort} ${stand.getFullYear()}` };
  document.querySelectorAll('[data-tel]').forEach((el) => { el.textContent = cijfers[el.dataset.tel]; });

  // Stippen per maand
  const houder = $('jaar');
  houder.replaceChildren();
  const vakken = [];
  const maanden = MAAND.map((m, k) => {
    const rij = document.createElement('div'); rij.className = 'maand';
    const h = document.createElement('h2'); h.textContent = m; h.setAttribute('aria-label', MAANDLANG[k]);
    const s = document.createElement('div'); s.className = 'stippen';
    const a = document.createElement('span'); a.className = 'aantal';
    rij.append(h, s, a); houder.append(rij);
    return { s, a };
  });
  const uitkomst = (x) => {
    if (x.st === 'mis') return `Mislukt. ${x.mis || ''}`.trim();
    if (x.st === 'plan') return Date.now() > x.t.getTime() ? 'Stond gepland. De uitkomst is hier nog niet verwerkt.' : 'Gepland. De datum kan nog schuiven.';
    return '';
  };
  const regels = (x) => {
    const r = [dagTekst(x.t), `Raket: ${x.raket} (${x.bedrijf})`, `Vanaf ${PLAATS[x.plaats]}`, `Bestemming: ${BAAN[x.baan]}`];
    if (x.n > 1) r.push(`Aantal ${x.lading === 'b' ? 'ruimtetuigen' : 'satellieten'}: ${x.n}`);
    const u = uitkomst(x); if (u) r.push(u);
    return r;
  };
  for (const x of L) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'vak'; b.tabIndex = -1; b.dataset.i = x.i;
    b.setAttribute('aria-label', `${x.oms}. ${regels(x).join('. ')}`);
    const st = document.createElement('i');
    st.className = `stip ${x.wie}${x.st === 'mis' ? ' mis' : ''}${x.st === 'plan' ? ' plan' : ''}${x.kop ? ' top' : ''}`;
    b.append(st); maanden[x.maand].s.append(b); vakken.push(b);
  }
  vakken[0].tabIndex = 0;

  // Uitleg bij een stip
  const tip = document.createElement('div'); tip.className = 'sc-tip'; tip.setAttribute('aria-hidden', 'true'); houder.append(tip);
  let vast = -1;
  function toon(i) {
    const x = L[i];
    tip.replaceChildren();
    const b = document.createElement('b'); b.textContent = x.oms; tip.append(b);
    for (const r of regels(x)) { const s = document.createElement('span'); s.textContent = r; tip.append(s); }
    const h = houder.getBoundingClientRect(), v = vakken[i].getBoundingClientRect();
    const w = tip.offsetWidth, hg = tip.offsetHeight;
    const cx = v.left - h.left + v.width / 2;
    tip.style.left = `${Math.max(0, Math.min(cx - w / 2, h.width - w))}px`;
    const boven = v.top - h.top - hg - 6;
    tip.style.top = `${boven < -40 ? v.bottom - h.top + 6 : boven}px`;
    tip.style.visibility = 'visible';
  }
  const verberg = () => { tip.style.visibility = 'hidden'; };
  function kies(i, toonTip = true) {
    if (vast >= 0) vakken[vast].classList.remove('gekozen');
    vakken.forEach((v) => { v.tabIndex = -1; });
    vast = i;
    if (i < 0) { verberg(); vakken[0].tabIndex = 0; return; }
    vakken[i].classList.add('gekozen'); vakken[i].tabIndex = 0;
    if (toonTip) toon(i); else verberg();
  }
  houder.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const v = e.target.closest('.vak'); if (v) toon(Number(v.dataset.i)); });
  houder.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') verberg(); });
  houder.addEventListener('click', (e) => { const v = e.target.closest('.vak'); if (!v) { kies(-1); return; } const i = Number(v.dataset.i); kies(i); if (L[i].kop) zetMoment(top.indexOf(L[i]), false); });
  houder.addEventListener('focusin', (e) => { const v = e.target.closest('.vak'); if (v && v.matches(':focus-visible')) kies(Number(v.dataset.i)); });
  houder.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { kies(-1); return; }
    const stap = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!stap && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const zicht = L.filter(past).map((x) => x.i);
    if (!zicht.length) return;
    const nu = Number(document.activeElement.dataset.i || 0);
    let k = zicht.indexOf(nu);
    if (e.key === 'Home') k = 0; else if (e.key === 'End') k = zicht.length - 1;
    else k = k < 0 ? 0 : Math.max(0, Math.min(zicht.length - 1, k + stap));
    kies(zicht[k]); vakken[zicht[k]].focus({ preventScroll: false });
  });

  // Filters
  const filter = { wie: '', lading: '' };
  const past = (x) => (!filter.wie || x.wie === filter.wie) && (!filter.lading || x.lading === filter.lading);
  const chips = $('wie');
  const knoppen = [['', 'Iedereen', L.length], ...Object.entries(WIE).map(([k, v]) => [k, v, tel((x) => x.wie === k)])].map(([k, v, n]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'knop';
    if (k) { const s = document.createElement('i'); s.className = `sw ${k}`; b.append(s); }
    b.append(`${v} (${n})`); b.addEventListener('click', () => { filter.wie = k; pas(); }); chips.append(b);
    return [k, b];
  });
  const sel = $('lading');
  Object.entries(LADING).map(([k, v]) => [k, v, tel((x) => x.lading === k)]).sort((a, b) => b[2] - a[2]).forEach(([k, v, n]) => { const o = document.createElement('option'); o.value = k; o.textContent = `${v} (${n})`; sel.append(o); });
  sel.addEventListener('change', () => { filter.lading = sel.value; pas(); });
  function pas() {
    const per = Array(12).fill(0); let n = 0;
    L.forEach((x) => { const ja = past(x); vakken[x.i].classList.toggle('uit', !ja); if (ja) { per[x.maand] += 1; n += 1; } });
    maanden.forEach((m, k) => { m.a.textContent = per[k]; });
    knoppen.forEach(([k, b]) => b.setAttribute('aria-pressed', String(filter.wie === k)));
    if (vast >= 0 && !past(L[vast])) kies(-1); else verberg();
    $('uitkomst').textContent = filter.wie || filter.lading ? `${n === 0 ? 'Geen enkele' : n} van de ${L.length} lanceringen ${n === 1 ? 'past' : 'passen'} bij je keuze.` : 'Het getal rechts is het aantal lanceringen per maand.';
  }

  // Opvallende momenten
  const top = L.filter((x) => x.kop);
  let nr = 0;
  function zetMoment(k, markeer = true) {
    nr = (k + top.length) % top.length;
    const x = top[nr];
    $('moment-nr').textContent = nr + 1; $('moment-n').textContent = top.length;
    const w = document.createElement('p'); w.className = 'wanneer'; w.textContent = `${dagTekst(x.t)} · ${x.raket}`;
    const b = document.createElement('b'); b.textContent = x.kop;
    const p = document.createElement('p'); p.textContent = x.uitleg;
    $('moment-tekst').replaceChildren(w, b, p);
    if (markeer) { if (!past(x)) { filter.wie = ''; filter.lading = ''; sel.value = ''; pas(); } kies(x.i, false); }
  }
  $('moment-vorige').addEventListener('click', () => zetMoment(nr - 1));
  $('moment-volgende').addEventListener('click', () => zetMoment(nr + 1));

  // Lijst: pas vullen als iemand ze opent
  $('lijst').addEventListener('toggle', () => {
    const tb = $('lijst').querySelector('tbody');
    if (tb.children.length) return;
    for (const x of L) {
      const tr = document.createElement('tr');
      for (const c of [`${x.dag} ${MAAND[x.maand]}`, x.raket, x.oms, PLAATS[x.plaats], x.st === 'ok' ? 'gelukt' : x.st === 'mis' ? 'mislukt' : 'gepland']) { const td = document.createElement('td'); td.textContent = c; tr.append(td); }
      tb.append(tr);
    }
  });

  pas(); zetMoment(0, false);
  if ('ResizeObserver' in window) { let b = houder.clientWidth; new ResizeObserver(() => { if (Math.abs(houder.clientWidth - b) > 2) { b = houder.clientWidth; verberg(); } }).observe(houder); }
})();
