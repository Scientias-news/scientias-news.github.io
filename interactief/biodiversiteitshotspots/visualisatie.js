(() => {
  'use strict';
  const data = globalThis.ScientiasHotspotsData;
  const chart = document.getElementById('hskaart');
  const status = document.getElementById('keuze');
  const tip = document.createElement('div');
  tip.className = 'sc-tip';
  tip.setAttribute('aria-hidden', 'true');
  chart.appendChild(tip);

  // Lijsten onder de kaart
  const lijstNieuw = document.getElementById('lijst-nieuw');
  for (const h of data.nieuw) {
    const li = document.createElement('li');
    li.textContent = h.naam;
    lijstNieuw.appendChild(li);
  }
  document.getElementById('lijst-oud').textContent = data.oud.map(h => h.naam).join(', ');

  const tekst = node => {
    if (node.classList.contains('nieuw')) {
      const h = data.nieuw[Number(node.dataset.n)];
      return { kop: `Nieuw: ${h.naam}`, rest: `Door de studie voorgesteld als hotspot. Ligging bij benadering.${h.noot ? ' ' + h.noot : ''}` };
    }
    const h = data.oud[Number(node.dataset.i)];
    return { kop: h.naam, rest: `Erkende hotspot.${h.noot ? ' ' + h.noot : ''}` };
  };

  let selected = [];
  function select(node) {
    selected.forEach(n => n.classList.remove('selected'));
    const key = node.classList.contains('nieuw') ? `.nieuw[data-n="${node.dataset.n}"]` : `.hs[data-i="${node.dataset.i}"]`;
    selected = Array.from(chart.querySelectorAll(key));
    selected.forEach(n => n.classList.add('selected'));
    const t = tekst(node);
    status.replaceChildren();
    const b = document.createElement('b');
    b.textContent = t.kop;
    status.append(b, ' · ' + t.rest);
  }

  function show(node, clientX, clientY) {
    const t = tekst(node);
    tip.textContent = `${t.kop}\n${t.rest}`;
    tip.style.opacity = '1';
    const rect = chart.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    tip.style.left = `${Math.max(4, Math.min(x + 14, rect.width - w - 4))}px`;
    tip.style.top = `${y - h - 12 < 4 ? y + 16 : y - h - 12}px`;
  }

  async function loadMaps() {
    const holders = Array.from(chart.querySelectorAll('.sc-map-svg'));
    await Promise.all(holders.map(async holder => {
      try {
        const response = await fetch(holder.dataset.src);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
        if (doc.querySelector('parsererror')) throw new Error('Ongeldige SVG');
        holder.replaceChildren(doc.documentElement);
      } catch (error) {
        holder.textContent = 'De kaart kon niet geladen worden. De lijst met hotspots staat hieronder.';
        console.error('Hotspotkaart laden mislukt:', error);
      }
    }));
  }
  loadMaps();

  const target = event => {
    const node = event.target.closest('.hs, .nieuw');
    return node && chart.contains(node) ? node : null;
  };
  chart.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const node = target(event);
    if (node) show(node, event.clientX, event.clientY);
    else tip.style.opacity = '0';
  });
  chart.addEventListener('pointerleave', () => { tip.style.opacity = '0'; });
  chart.addEventListener('click', event => {
    const node = target(event);
    if (node) { select(node); tip.style.opacity = '0'; }
  });
  chart.addEventListener('focusin', event => {
    const node = target(event);
    if (node) select(node);
  });
  chart.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const node = target(event);
    if (node) { event.preventDefault(); select(node); }
  });
})();
