(() => {
  'use strict';
  const D = globalThis.ScientiasRiemannRecord;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const proc = (p) => `${new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 2 }).format(p)}%`;
  const houder = $('grafiek'), schuif = $('gok');
  houder.replaceChildren();
  let open = false, breedte = 0;
  const tip = document.createElement('div'); tip.className = 'sc-tip'; tip.setAttribute('aria-hidden', 'true');

  const el = (soort, attr, tekst) => {
    const e = document.createElementNS(NS, soort);
    for (const [k, v] of Object.entries(attr)) e.setAttribute(k, v);
    if (tekst !== undefined) e.textContent = tekst;
    return e;
  };
  function toonTip(d, x, y) {
    tip.replaceChildren();
    const b = document.createElement('b'); b.textContent = `${d.label}: ${d.p ? `minstens ${proc(d.p)}` : 'meer dan 0%'}`; tip.append(b);
    for (const t of [d.wie, d.tekst]) { const s = document.createElement('span'); s.textContent = t; tip.append(s); }
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${Math.max(0, Math.min(x - w / 2, breedte - w))}px`;
    tip.style.top = `${y - h - 14 < -30 ? y + 16 : y - h - 14}px`;
    tip.style.visibility = 'visible';
  }
  const verberg = () => { tip.style.visibility = 'hidden'; };

  function teken() {
    breedte = houder.clientWidth;
    const smal = breedte < 480, W = breedte, H = smal ? 300 : 340;
    const m = { l: 40, r: smal ? 34 : 46, t: 22, b: 30 };
    const x0 = 1938, x1 = 2028;
    const X = (j) => m.l + (j - x0) / (x1 - x0) * (W - m.l - m.r);
    const Y = (p) => H - m.b - p / 100 * (H - m.t - m.b);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'group', 'aria-label': 'Lijngrafiek van het bewezen aandeel sinds 1942' });
    for (const p of [0, 25, 50, 75, 100]) {
      svg.append(el('line', { x1: m.l, x2: W - m.r, y1: Y(p), y2: Y(p), class: 'rooster' }), el('text', { x: m.l - 7, y: Y(p) + 4, 'text-anchor': 'end' }, `${p}%`));
    }
    for (const j of smal ? [1940, 1980, 2020] : [1940, 1960, 1980, 2000, 2020]) svg.append(el('text', { x: X(j), y: H - 8, 'text-anchor': 'middle' }, j));
    // Trap: elk record blijft staan tot het volgende
    const pad = (lijst, einde) => {
      let d = `M${X(lijst[0].j)} ${Y(lijst[0].p)}`;
      for (const q of lijst.slice(1)) d += `H${X(q.j)}V${Y(q.p)}`;
      return einde ? `${d}H${X(einde)}` : d;
    };
    svg.append(el('path', { d: pad(D.vroeger, open ? 2020 : 2026), class: 'lijn' }));
    const laatste = D.vroeger[D.vroeger.length - 1];
    if (open) svg.append(el('path', { d: pad([laatste, ...D.nu], 2028), class: 'lijn nieuw', pathLength: 1 }));
    const gok = Number(schuif.value), gx = X(2026.9);
    svg.append(el('path', { d: `M${X(2026)} ${Y(laatste.p)}L${gx} ${Y(gok)}`, class: 'goklijn' }));
    const punt = (d, nieuw) => {
      const c = el('circle', { cx: X(d.j), cy: Y(d.p), r: 7, class: `punt${nieuw ? ' nieuw verschijn' : ''}`, tabindex: 0, role: 'img', 'aria-label': `${d.label}: ${d.p ? `minstens ${proc(d.p)}` : 'meer dan 0 procent'}. ${d.wie}. ${d.tekst}` });
      const aan = () => toonTip(d, X(d.j), Y(d.p));
      c.addEventListener('pointerenter', aan); c.addEventListener('click', aan); c.addEventListener('focus', aan);
      c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') verberg(); }); c.addEventListener('blur', verberg);
      svg.append(c);
    };
    D.vroeger.forEach((d) => punt(d));
    const lab = (d, dx, dy, anker, t) => svg.append(el('text', { x: X(d.j) + dx, y: Y(d.p) + dy, 'text-anchor': anker, class: 'vet' }, t));
    lab(D.vroeger[1], 0, -14, 'middle', '34,7%');
    lab(D.vroeger[4], 0, 24, 'middle', '41,7%');
    if (open) {
      D.nu.forEach((d) => punt(d, true));
      const t1 = el('text', { x: X(D.nu[0].j) - 14, y: Y(D.nu[0].p) + 5, 'text-anchor': 'end', class: 'vet verschijn' }, smal ? 'augustus: 67%' : 'augustus 2026: 67%');
      const t2 = el('text', { x: X(D.nu[1].j) - 14, y: Y(D.nu[1].p) + 5, 'text-anchor': 'end', class: 'vet verschijn' }, smal ? 'november: 100%' : 'november 2026: 100%');
      svg.append(t1, t2);
      if (Math.abs(gok - 100) > 6 && Math.abs(gok - 67) > 6) svg.append(el('circle', { cx: gx, cy: Y(gok), r: 7, class: 'gokpunt' }), el('text', { x: gx - 14, y: Y(gok) + (gok < 52 ? -12 : 5), 'text-anchor': 'end', class: 'goktekst' }, `jouw gok: ${gok}%`));
    } else {
      svg.append(el('circle', { cx: gx, cy: Y(gok), r: 9, class: 'gokpunt' }), el('text', { x: gx - 16, y: Y(gok) + (gok < 52 ? -16 : 5), 'text-anchor': 'end', class: 'goktekst' }, `jouw gok: ${gok}%`));
    }
    houder.replaceChildren(svg, tip);
  }

  const zeg = () => { $('gokuit').textContent = `${schuif.value}%`; schuif.setAttribute('aria-valuetext', `${schuif.value} procent`); };
  schuif.addEventListener('input', () => { zeg(); if (!open) teken(); });
  $('toon').addEventListener('click', () => {
    if (open) { open = false; schuif.disabled = false; $('toon').textContent = 'Toon het antwoord'; $('antwoord').textContent = 'Schuif de stip naar jouw gok en toon het antwoord.'; verberg(); teken(); return; }
    open = true; schuif.disabled = true; $('toon').textContent = 'Raad opnieuw'; verberg(); teken();
    const g = Number(schuif.value);
    const begin = g === 100 ? 'Goed geraden: alles.' : `Je gokte ${g} procent. Het werd alles.`;
    $('antwoord').textContent = `${begin} Van 1942 tot 2020 kwamen wiskundigen stap voor stap tot 41,7 procent. In augustus sprong het record met hulp van AI naar 67,25 procent. In november volgde een bewijs voor alle punten.`;
  });
  const tbody = $('lijst').querySelector('tbody');
  for (const d of [...D.vroeger, ...D.nu]) {
    const tr = document.createElement('tr');
    [d.label, d.p ? proc(d.p) : 'meer dan 0%', d.wie].forEach((t, k) => { const td = document.createElement('td'); td.textContent = t; if (k === 1) td.className = 'n'; tr.append(td); });
    tbody.append(tr);
  }
  const kijk = () => { if (Math.abs(houder.clientWidth - breedte) > 1) teken(); };
  if ('ResizeObserver' in window) new ResizeObserver(kijk).observe(houder); else window.addEventListener('resize', kijk);
  zeg(); teken();
})();
