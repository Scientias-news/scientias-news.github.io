(() => {
  'use strict';
  const D = globalThis.ScientiasWieWat2026;
  const $ = (id) => document.getElementById(id);
  const LADING = { i: ['Internetsatellieten', 'zoals Starlink en Guowang'], g: ['Militair of geheim', 'vooral VS, China en Rusland'], a: ['Kijken naar aarde en weer', 'met camera of radar'], d: ['Technologie en gedeelde vluchten', 'vaak veel kleine satellieten'], b: ['Astronauten en voorraden', 'naar ruimtestations en de maan'], t: ['Testvluchten', 'van nieuwe raketten'], n: ['Navigatie', 'zoals gps'], c: ['Andere communicatie', 'zoals tv en radio'], w: ['Wetenschap', 'zoals ruimtetelescoop Roman'] };
  const KL = { SpaceX: 's', 'Overige VS': 'v', China: 'c', Rusland: 'r', Europa: 'e' };
  const NAAM = { 'Overige VS': ['Rest van de VS', 'zoals Rocket Lab en ULA'], SpaceX: ['SpaceX', 'Verenigde Staten'], China: ['China', 'overheid en bedrijven'], Europa: ['Europa', 'Ariane, Vega en Spectrum'] };
  const fmt = (v) => v.toLocaleString('nl-NL');
  const L = D.lanceringen.map((r) => ({ st: r[1], wie: r[2], raket: r[3], lading: r[4], n: r[1] === 'ok' ? r[5] || 0 : 0 }));
  const N = L.length, S = L.reduce((a, x) => a + x.n, 0);
  const groepeer = (sleutel) => {
    const o = new Map();
    for (const x of L) { const k = x[sleutel]; const g = o.get(k) || { k, lanceringen: 0, plan: 0, mis: 0, satellieten: 0 }; g.lanceringen += 1; if (x.st === 'plan') g.plan += 1; if (x.st === 'mis') g.mis += 1; g.satellieten += x.n; o.set(k, g); }
    return [...o.values()];
  };
  const G = { lading: groepeer('lading'), wie: groepeer('wie'), raket: groepeer('raket') };
  G.lading.forEach((g) => { [g.naam, g.extra] = LADING[g.k]; g.kleur = 'var(--green)'; });
  G.wie.forEach((g) => { [g.naam, g.extra] = NAAM[g.k] || [g.k, '']; g.kleur = `var(--${KL[g.k] || 'o'})`; g.vorig = D.vorigJaar[g.k]; });
  // Raketten met minder dan 5 lanceringen gaan samen
  const landVan = {}; for (const x of L) landVan[x.raket] = KL[x.wie] || 'o';
  const groot = G.raket.filter((g) => g.lanceringen >= 5), klein = G.raket.filter((g) => g.lanceringen < 5);
  const rest = klein.reduce((a, g) => ({ ...a, lanceringen: a.lanceringen + g.lanceringen, plan: a.plan + g.plan, mis: a.mis + g.mis, satellieten: a.satellieten + g.satellieten }), { k: 'rest', naam: `${klein.length} andere raketten`, extra: 'elk hooguit 4 keer', kleur: '#8A8A8A', lanceringen: 0, plan: 0, mis: 0, satellieten: 0, laatst: true });
  const uitleg = { 'Falcon 9': 'SpaceX', 'Lange Mars': 'China, alle versies', Electron: 'Rocket Lab', Sojoez: 'Rusland', Kinetica: 'China', Kuaizhou: 'China', Ceres: 'China', Zhuque: 'China', 'Jielong-3': 'China', 'Ariane 6': 'Europa', Starship: 'SpaceX', 'Atlas V': 'Verenigde Staten' };
  groot.forEach((g) => { g.naam = g.k; g.extra = uitleg[g.k] || ''; g.kleur = `var(--${landVan[g.k]})`; });
  G.raket = [...groot, rest];

  const stand = new Date(D.stand);
  const cijfers = { gepland: L.filter((x) => x.st === 'plan').length, standlang: new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Brussels', day: 'numeric', month: 'long', year: 'numeric' }).format(stand) };
  document.querySelectorAll('[data-tel]').forEach((el) => { el.textContent = cijfers[el.dataset.tel]; });

  const st = { deel: 'lading', maat: 'lanceringen' };
  const holder = $('balken');
  const pct = (a, b) => Math.round(100 * a / b);
  function zin() {
    const v = (d, k) => G[d].find((g) => g.k === k);
    if (st.maat === 'lanceringen') return {
      lading: `${v('lading', 'i').lanceringen} van de ${N} lanceringen waren bedoeld voor internet via satellieten. Dat is ${pct(v('lading', 'i').lanceringen, N)}%.`,
      wie: `SpaceX en China waren samen goed voor ${v('wie', 'SpaceX').lanceringen + v('wie', 'China').lanceringen} van de ${N} lanceringen. Dat is ${pct(v('wie', 'SpaceX').lanceringen + v('wie', 'China').lanceringen, N)}%.`,
      raket: `De Falcon 9 vloog ${v('raket', 'Falcon 9').lanceringen} keer, ongeveer elke ${(365 / v('raket', 'Falcon 9').lanceringen).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} dagen.`,
    }[st.deel];
    return {
      lading: `Er kwamen dit jaar tot nu toe zo'n ${fmt(Math.round(S / 100) * 100)} satellieten en andere ruimtetuigen bij. ${pct(v('lading', 'i').satellieten, S)}% daarvan is voor internet.`,
      wie: `${pct(v('wie', 'SpaceX').satellieten, S)}% van alle satellieten ging mee met een raket van SpaceX.`,
      raket: `De Falcon 9 bracht zo'n ${fmt(Math.round(v('raket', 'Falcon 9').satellieten / 100) * 100)} satellieten omhoog, gemiddeld ${Math.round(v('raket', 'Falcon 9').satellieten / (v('raket', 'Falcon 9').lanceringen - v('raket', 'Falcon 9').plan))} per vlucht.`,
    }[st.deel];
  }
  function teken() {
    const m = st.maat;
    const rijen = [...G[st.deel]].sort((a, b) => (a.laatst ? 1 : 0) - (b.laatst ? 1 : 0) || b[m] - a[m] || b.lanceringen - a.lanceringen);
    const metVorig = st.deel === 'wie' && m === 'lanceringen';
    const max = Math.max(...rijen.map((g) => Math.max(g[m], metVorig ? g.vorig || 0 : 0)));
    holder.replaceChildren(...rijen.map((g) => {
      const r = document.createElement('div'); r.className = 'balk';
      const n = document.createElement('div'); n.className = 'naam'; n.textContent = g.naam;
      if (g.extra) { const s = document.createElement('small'); s.textContent = g.extra; n.append(s); }
      const b = document.createElement('div'); b.className = 'baan';
      const ruimte = 'calc((100% - 92px) * ';
      const v = document.createElement('div'); v.className = 'vol'; v.style.setProperty('--k', g.kleur); v.style.width = `${ruimte}${g[m] / max})`;
      if (g.kleur === 'var(--o)') v.style.boxShadow = 'inset 0 0 0 1px #8A8A8A';
      const w = document.createElement('span'); w.className = 'waarde'; w.textContent = fmt(g[m]);
      const totaal = m === 'lanceringen' ? N : S, p = 100 * g[m] / totaal;
      const s = document.createElement('small'); s.textContent = ` ${p > 0 && p < 1 ? 'minder dan 1' : Math.round(p)}%`; w.append(s);
      b.append(v, w);
      if (metVorig && g.vorig) { const t = document.createElement('i'); t.className = 'vorig'; t.style.left = `${ruimte}${g.vorig / max})`; t.title = `2025: ${g.vorig}`; b.append(t); if (g.vorig > g[m]) w.style.marginLeft = `calc((100% - 92px) * ${(g.vorig - g[m]) / max} + 10px)`; }
      if (metVorig && g.vorig) n.setAttribute('aria-label', `${g.naam}, in 2025: ${g.vorig}`);
      r.append(n, b); return r;
    }));
    document.querySelectorAll('[data-deel]').forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.deel === st.deel)));
    document.querySelectorAll('[data-maat]').forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.maat === st.maat)));
    $('uitkomst').textContent = zin();
    $('hint').innerHTML = metVorig ? '<i></i>Het zwarte streepje is het aantal in 2025.' : '';
  }
  document.querySelectorAll('[data-deel]').forEach((k) => k.addEventListener('click', () => { st.deel = k.dataset.deel; teken(); }));
  document.querySelectorAll('[data-maat]').forEach((k) => k.addEventListener('click', () => { st.maat = k.dataset.maat; teken(); }));

  const tb = $('tabel').tBodies[0];
  for (const [d, titel] of [['lading', 'Per lading'], ['wie', 'Per land'], ['raket', 'Per raket']]) {
    tb.insertAdjacentHTML('beforeend', `<tr><th colspan="5">${titel}</th></tr>`);
    [...G[d]].sort((a, b) => (a.laatst ? 1 : 0) - (b.laatst ? 1 : 0) || b.lanceringen - a.lanceringen).forEach((g) => tb.insertAdjacentHTML('beforeend', `<tr><td>${g.naam}</td><td class="n">${g.lanceringen}</td><td class="n">${g.plan}</td><td class="n">${g.mis}</td><td class="n">${fmt(g.satellieten)}</td></tr>`));
  }
  teken();
})();
