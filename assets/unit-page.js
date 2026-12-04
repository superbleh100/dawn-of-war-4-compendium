// Unit pages: the wargear picker. Without this file the page shows the default loadout.
// Each weapon row and each wargear card with data-wpick="<slot>" can be picked: one per slot.
// Slots with data-req (the loadout) always keep one pick. Picks update the cost in the key stats strip
// and the "hits hardest" line.
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const $ = (s, r = document) => r.querySelector(s);
  const items = $$('[data-wpick]');
  if (!items.length) return;
  const H = JSON.parse(document.querySelector('[data-hardest-json]')?.textContent || '{}');
  const lead = document.querySelector('[data-hardest]');
  const help = document.querySelector('[data-pick-help]');
  const total = document.querySelector('[data-wg-total]');
  const num = (k) => { const el = document.querySelector(`.ug-stats [data-k="${k}"]`); return el ? Number(el.textContent.replace(/[^0-9.]/g, '')) || 0 : 0; };
  const fmt = (x) => (x >= 10000 ? x.toLocaleString('en-US') : String(x));
  if (help) help.firstChild.textContent = 'Click a row or card to pick it, one per slot. The cost at the top and the line above follow your picks. ';

  items.forEach((el) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pk-btn';
    b.setAttribute('aria-label', `Pick ${el.dataset.name}`);
    const head = el.querySelector('th[scope="row"]') || el;
    head.appendChild(b);
    el.classList.add('pickable');
    el.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const same = items.filter((x) => x.dataset.wpick === el.dataset.wpick);
      const on = el.classList.contains('picked');
      if (on && el.hasAttribute('data-req')) return;
      // Picking a loadout again ends a pick that swaps the whole unit's weapons.
      if (el.hasAttribute('data-req')) items.forEach((x) => { if (x.hasAttribute('data-swaps')) x.classList.remove('picked'); });
      same.forEach((x) => x.classList.remove('picked'));
      if (!on) el.classList.add('picked');
      swapFix(el.hasAttribute('data-req') ? el : null);
      update();
      // The in-game panel (site.js) shares these picks.
      document.dispatchEvent(new CustomEvent('wg:set', { detail: { src: 'table', ids: items.filter((x) => x.classList.contains('picked')).map((x) => x.dataset.hid) } }));
    });
  });
  $$('.pk-state').forEach((n) => n.remove());
  // A pick that swaps the whole unit's weapons replaces the loadout: the loadout row is then not picked.
  // The replaced loadout comes back when the swap is taken off.
  const saved = {};
  items.filter((x) => x.hasAttribute('data-req') && x.classList.contains('picked')).forEach((x) => { saved[x.dataset.wpick] = x; });
  const swapFix = (keep) => {
    const swap = items.some((x) => x.hasAttribute('data-swaps') && x.classList.contains('picked'));
    const reqs = items.filter((x) => x.hasAttribute('data-req'));
    [...new Set(reqs.map((x) => x.dataset.wpick))].forEach((g) => {
      const same = reqs.filter((x) => x.dataset.wpick === g);
      const cur = same.find((x) => x.classList.contains('picked'));
      if (keep && keep.dataset.wpick === g) saved[g] = keep;
      else if (cur) saved[g] = cur;
      if (swap) same.forEach((x) => x.classList.remove('picked'));
      else if (!cur && saved[g]) saved[g].classList.add('picked');
      same.forEach((x) => x.classList.toggle('swapped', swap && x === saved[g]));
    });
  };

  const update = () => {
    const picked = items.filter((x) => x.classList.contains('picked'));
    items.forEach((x) => { const b = x.querySelector('.pk-btn'); const on = x.classList.contains('picked'); b.textContent = on ? 'Picked' : x.classList.contains('swapped') ? 'Replaced' : 'Pick'; b.setAttribute('aria-pressed', String(on)); x.classList.toggle('me', on); });
    // A pick that swaps the whole unit's weapons replaces the loadout in the line.
    const swap = picked.some((x) => x.hasAttribute('data-swaps'));
    const weapons = picked.filter((x) => x.tagName === 'TR' && H[x.dataset.pid] && !(swap && x.hasAttribute('data-req')));
    if (lead) {
      if (weapons.length < 2) lead.innerHTML = weapons.map((x) => H[x.dataset.pid]).join('');
      else {
        // Several weapons: for each target type, the picked weapon that hits hardest.
        const E = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const per = $$('td[data-d]', weapons[0]).map((td0, k) => {
          const best = weapons.map((w) => { const td = $$('td[data-d]', w)[k]; const r = $('.dv', td).textContent; const [a, b] = r.split('–').map(Number); return { w, r, m: (a + b) / 2 }; }).sort((x, y) => y.m - x.m)[0];
          return { l: td0.dataset.l, ...best };
        });
        const top = per.reduce((x, y) => (y.m > x.m ? y : x));
        lead.innerHTML = `This loadout hits hardest against <strong>${E(top.l)}</strong> targets. Best pick per target: ${per.map((x) => `${E(x.l)} ${x.r} (${E(x.w.dataset.name)})`).join(' · ')}.`;
      }
    }
    // Counterparts: damage per hit after Armour and hits to drop one model follow the squad's main weapon (Light column).
    const main = picked.find((x) => x.tagName === 'TR' && x.hasAttribute('data-swaps')) || picked.find((x) => x.tagName === 'TR' && x.hasAttribute('data-req'));
    const lt = main && $('td[data-d] .dv', main);
    if (lt) {
      const [a, b] = lt.textContent.split('–').map(Number);
      const after = (c) => [a, b].map((x) => Math.round(x * (1 - c / 100)));
      $$('[data-ph]').forEach((el) => { const [p, q] = after(+el.dataset.ph); el.textContent = `${p}–${q}`; });
      $$('[data-hk]').forEach((el) => { const [p, q] = after(+el.dataset.hk), h = +el.dataset.mhp; if (!p) return; const h1 = Math.ceil(h / q), h2 = Math.ceil(h / p); el.textContent = h1 === h2 ? String(h1) : `${h1}–${h2}`; });
      $$('[data-ph-name]').forEach((el) => { el.textContent = main.dataset.name; });
    }
    if (total) {
      const c1 = picked.reduce((t, x) => t + Number(x.dataset.c1 || 0), 0), c2 = picked.reduce((t, x) => t + Number(x.dataset.c2 || 0), 0);
      total.hidden = !(c1 || c2);
      const p = document.querySelector('.ug-stats [data-k="pow"]') ? num('pow') : 0;
      total.innerHTML = `With wargear: <b>${fmt(num(total.dataset.u1 === 'Dominion' ? 'res' : 'req') + c1)} ${total.dataset.u1}</b>${total.dataset.u1 === 'Dominion' ? '' : ` and <b>${fmt(p + c2)} Power</b>`}`;
    }
  };
  // Picks made in the in-game panel.
  document.addEventListener('wg:set', (e) => {
    if (e.detail.src !== 'hud') return;
    const ids = e.detail.ids;
    const groups = [...new Set(items.map((x) => x.dataset.wpick))];
    groups.forEach((g) => {
      const same = items.filter((x) => x.dataset.wpick === g);
      const hit = same.find((x) => ids.includes(x.dataset.hid));
      if (!hit && same[0].hasAttribute('data-req')) return;
      same.forEach((x) => x.classList.toggle('picked', x === hit));
    });
    swapFix(null);
    update();
  });
  // Research can change the unit's cost: the research calculator sends this event after each change.
  document.addEventListener('rcalc:dmg', () => setTimeout(update, 0));
  update();
})();
// Folded sections open when a link (or the address) points into them.
(function () {
  const open = () => { const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); const d = t && t.closest('details[data-fold]'); if (d) { d.open = true; t.scrollIntoView(); } };
  window.addEventListener('hashchange', open);
  open();
})();
