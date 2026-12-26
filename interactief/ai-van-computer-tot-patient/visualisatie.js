(() => {
  'use strict';
  const D = globalThis.ScientiasAILadder;
  const houder = document.getElementById('balken');
  const tbody = document.querySelector('#lijst tbody');
  const maak = (soort, klas, tekst) => { const e = document.createElement(soort); if (klas) e.className = klas; if (tekst !== undefined) e.textContent = tekst; return e; };
  houder.replaceChildren();
  let open = null;
  const stand = (x) => (x.bezig ? `De laatste stap loopt nog: ${D.trappen[x.trap - 1].toLowerCase()}.` : `Verst afgeronde stap: ${D.trappen[x.trap - 1].toLowerCase()}.`);
  const zet = (r, aan) => { r.balk.setAttribute('aria-expanded', String(aan)); r.tekst.hidden = !aan; };
  let nr = 0;
  for (const g of D.groepen) {
    houder.append(maak('h2', 'groepnaam', g.naam));
    const koppen = maak('div', 'koppen');
    koppen.setAttribute('aria-hidden', 'true');
    koppen.append(maak('span', 'leeg'), ...D.trappen.map((t) => maak('span', '', t)));
    houder.append(koppen);
    for (const x of g.items) {
      nr += 1;
      const item = maak('div', 'item'), balk = maak('button', 'balk'), tekst = maak('div', 'tekst');
      balk.type = 'button'; tekst.id = `uitleg-${nr}`; balk.setAttribute('aria-controls', tekst.id);
      balk.append(maak('span', 'naam', x.naam));
      balk.setAttribute('aria-label', `${x.naam}. ${stand(x)}`);
      D.trappen.forEach((t, i) => {
        const n = i + 1;
        let k = 'blok';
        if (x.direct && (n === 2 || n === 3)) k += ' nvt';
        else if (n < x.trap || (n === x.trap && !x.bezig)) k += ' vol';
        else if (n === x.trap) k += ' half';
        balk.append(maak('i', k));
      });
      const onder = maak('p', 'onder'), a = maak('a', '', x.bron);
      a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; onder.append('Bron: ', a);
      const maar = maak('p'); maar.append(maak('b', '', 'Let op: '), x.maar);
      tekst.append(maak('p', 'stand', stand(x)), maak('p', '', x.tekst), maar, onder);
      const r = { balk, tekst };
      balk.addEventListener('click', () => { const was = open === r; if (open) zet(open, false); open = was ? null : r; if (open) zet(r, true); });
      zet(r, false);
      item.append(balk, tekst); houder.append(item);
      if (!open) { open = r; zet(r, true); }
      const tr = maak('tr');
      tr.append(maak('td', '', x.naam), maak('td', '', D.trappen[x.trap - 1]), maak('td', '', x.bezig ? 'loopt nog' : 'afgerond'));
      tbody.append(tr);
    }
    if (g.slot) houder.append(maak('p', 'slot', g.slot));
  }
})();
