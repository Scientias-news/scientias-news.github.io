(() => {
  'use strict';
  const D = globalThis.ScientiasLanceringenSinds1957;
  const $ = (id) => document.getElementById(id);
  const G = [['s', 'SpaceX'], ['v', 'Rest van de VS'], ['c', 'China'], ['r', 'Rusland en Sovjet-Unie'], ['e', 'Europa'], ['o', 'Andere landen']];
  const KL = { s: 'var(--s)', v: 'var(--v)', c: 'var(--c)', r: 'var(--r)', e: 'var(--e)', o: '#BDBDBD' };
  const NU = 2026;
  const plan = D.gepland, planN = plan.reduce((a, b) => a + b, 0);
  const J = Object.entries(D.jaren).map(([j, r]) => {
    const jaar = Number(j), n = r.slice(0, 6).map((v, k) => v + (jaar === NU ? plan[k] : 0));
    return { jaar, gedaan: r.slice(0, 6), n, mis: r[6], totaal: n.reduce((a, b) => a + b, 0) };
  });
  const van = (j) => J.find((x) => x.jaar === j);
  const nu = van(NU), vorig = van(NU - 1);
  const stand = new Date(D.stand);
  const standKort = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Brussels', day: 'numeric', month: 'long' }).format(stand);
  const cijfers = { verschil: `${vorig.totaal - nu.totaal} minder`, spacex: `${vorig.n[0]} → ${nu.n[0]}`, china: `${vorig.n[2]} → ${nu.n[2]}`, gepland: planN, stand: standKort, standlang: `${standKort} ${stand.getFullYear()}` };
  document.querySelectorAll('[data-tel]').forEach((el) => { el.textContent = cijfers[el.dataset.tel]; });

  $('legenda').innerHTML = G.map(([k, v]) => `<li><i class="sw ${k}"></i>${v}</li>`).join('');

  const holder = $('grafiek');
  holder.replaceChildren();
  const doek = document.createElement('div'); holder.append(doek);
  const tip = document.createElement('div'); tip.className = 'sc-tip'; tip.setAttribute('aria-hidden', 'true'); holder.append(tip);
  let vanaf = 1957, gekozen = 0, breed = 0, X = () => 0, bw = 0;

  function teken() {
    const W = Math.max(280, Math.round(holder.clientWidth || 720)), smal = W < 520, H = smal ? 300 : 360;
    breed = W;
    const m = { l: 30, r: 2, t: 26, b: 24 };
    const set = J.filter((x) => x.jaar >= vanaf);
    const max = 350, y = (v) => m.t + (1 - v / max) * (H - m.t - m.b);
    bw = (W - m.l - m.r) / set.length;
    X = (j) => m.l + (j - vanaf) * bw;
    const gat = bw > 14 ? 3 : 1;
    let s = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${G.map(([k]) => `<pattern id="p-${k}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><rect width="2.4" height="5" style="fill:${KL[k]}"/></pattern>`).join('')}</defs>`;
    for (let g = 100; g <= 300; g += 100) s += `<line class="raster" x1="${m.l}" x2="${W}" y1="${y(g)}" y2="${y(g)}"/><text x="${m.l - 5}" y="${y(g) + 4}" text-anchor="end">${g}</text>`;
    s += `<text x="${m.l - 5}" y="${y(0) + 4}" text-anchor="end">0</text>`;
    for (const x of set) {
      const x0 = X(x.jaar) + gat / 2, w = Math.max(1, bw - gat);
      let v = 0; s += `<g class="kolom${x.jaar === gekozen ? ' gekozen' : ''}" data-j="${x.jaar}">`;
      const stuk = (a, k, patroon) => { if (!a) return; const h = y(v) - y(v + a); s += `<rect x="${x0.toFixed(2)}" y="${y(v + a).toFixed(2)}" width="${w.toFixed(2)}" height="${Math.max(0.6, h - (h > 6 && bw > 8 ? 1 : 0)).toFixed(2)}" style="fill:${patroon ? `url(#p-${k})` : KL[k]}"/>`; v += a; };
      x.gedaan.forEach((a, k) => stuk(a, G[k][0], false));
      if (x.jaar === NU) plan.forEach((a, k) => stuk(a, G[k][0], true));
      s += `<rect class="vlak" x="${X(x.jaar).toFixed(2)}" y="${m.t}" width="${bw.toFixed(2)}" height="${H - m.t - m.b}"/></g>`;
    }
    s += `<line class="nul" x1="${m.l}" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>`;
    const stap = vanaf === 1957 ? (smal ? 20 : 10) : (smal ? 5 : 1);
    for (const x of set) if ((x.jaar % stap === 0 && !(vanaf === 1957 && x.jaar > 2020 - 5 + stap)) || x.jaar === vanaf) { if (x.jaar === 1960 || (vanaf === 1957 && smal && x.jaar === 1960)) continue; const a = x.jaar === 1957 ? 'start' : 'middle'; s += `<text x="${a === 'start' ? X(x.jaar) : X(x.jaar) + bw / 2}" y="${H - 7}" text-anchor="${a}">${x.jaar}</text>`; }
    // Rechtstreekse labels
    if (vanaf === 1957) {
      const r = van(1967), px = X(1967) + bw / 2;
      s += `<line class="lijn" x1="${px}" x2="${px}" y1="${y(r.totaal) - 4}" y2="${y(r.totaal) - 26}"/><text class="noot" x="${px - 4}" y="${y(r.totaal) - 46}">1967: ${r.totaal} lanceringen,</text><text class="noot" x="${px - 4}" y="${y(r.totaal) - 32}">een record tot 2021</text>`;
      s += `<text class="sterk" x="${X(2025) + bw - 1}" y="${y(vorig.totaal) - 8}" text-anchor="end">2025: ${vorig.totaal}</text>`;
      s += `<text class="sterk" x="${X(2025) - 2 * bw}" y="${y(nu.totaal) + 8}" text-anchor="end">2026: ${nu.totaal}</text>`;
    } else for (const x of set) s += `<text class="sterk" x="${X(x.jaar) + bw / 2}" y="${y(x.totaal) - 7}" text-anchor="middle">${x.totaal}</text>`;
    doek.innerHTML = s + '</svg>';
  }
  function kies(j, vast) {
    gekozen = j;
    doek.querySelectorAll('.kolom').forEach((k) => k.classList.toggle('gekozen', Number(k.dataset.j) === j));
    const x = van(j);
    if (!x) { tip.style.visibility = 'hidden'; return; }
    const delen = G.map(([k, v], i) => [k, v, x.n[i]]).filter((d) => d[2]).sort((a, b) => b[2] - a[2]);
    tip.innerHTML = `<b>${j}: ${x.totaal} lanceringen</b>${delen.map(([k, v, n]) => `<span class="rij"><i class="sw ${k}" style="margin:0;padding:0"></i>${v}<i>${n}</i></span>`).join('')}<span>Mislukt: ${x.mis}${j === NU && planN ? ` (gepland: ${planN})` : ''}</span>`;
    const w = tip.offsetWidth, cx = X(j) + bw / 2;
    tip.style.left = `${cx > holder.clientWidth / 2 ? Math.max(0, cx - w - bw) : Math.min(holder.clientWidth - w, cx + bw)}px`;
    tip.style.top = '30px'; tip.style.visibility = 'visible';
    if (vast) $('status').textContent = `${j}: ${x.totaal} lanceringen, waarvan ${x.mis} mislukt. ${delen.map(([, v, n]) => `${v} ${n}`).join(', ')}.`;
  }
  const raak = (e) => { const k = e.target.closest('.kolom'); return k ? Number(k.dataset.j) : 0; };
  doek.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { const j = raak(e); if (j && j !== gekozen) kies(j, false); } });
  holder.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') kies(0); });
  doek.addEventListener('click', (e) => { const j = raak(e); if (j) kies(j, true); });
  holder.addEventListener('keydown', (e) => {
    const stap = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Escape') { kies(0); return; }
    if (!stap && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const j = e.key === 'Home' ? vanaf : e.key === 'End' ? NU : gekozen ? gekozen + stap : NU;
    kies(Math.max(vanaf, Math.min(NU, j)), true);
  });
  const zet = (j) => { vanaf = j; $('alles').setAttribute('aria-pressed', String(j === 1957)); $('recent').setAttribute('aria-pressed', String(j !== 1957)); teken(); kies(0); };
  $('alles').addEventListener('click', () => zet(1957));
  $('recent').addEventListener('click', () => zet(2015));

  $('tabel').tHead.innerHTML = `<tr><th>Jaar</th><th class="n">Totaal</th>${G.map(([, v]) => `<th class="n">${v}</th>`).join('')}<th class="n">Mislukt</th></tr>`;
  $('tabel').tBodies[0].innerHTML = [...J].reverse().map((x) => `<tr><td>${x.jaar}${x.jaar === NU && planN ? ' (met gepland)' : ''}</td><td class="n">${x.totaal}</td>${x.n.map((v) => `<td class="n">${v}</td>`).join('')}<td class="n">${x.mis}</td></tr>`).join('');
  teken();
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (Math.abs(holder.clientWidth - breed) > 2) { teken(); kies(0); } }).observe(holder);
})();
