// Unit pages: the wargear picker. Without this file the page shows the default loadout.
// Each weapon row and each wargear card with data-wpick="<slot>" can be picked: one per slot.
// Slots with data-req (the loadout) always keep one pick. Picks update the cost in the key stats strip
// and the "hits hardest" line.
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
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
      same.forEach((x) => x.classList.remove('picked'));
      if (!on) el.classList.add('picked');
      update();
    });
  });
  $$('.pk-state').forEach((n) => n.remove());

  const update = () => {
    const picked = items.filter((x) => x.classList.contains('picked'));
    items.forEach((x) => { const b = x.querySelector('.pk-btn'); const on = x.classList.contains('picked'); b.textContent = on ? 'Picked' : 'Pick'; b.setAttribute('aria-pressed', String(on)); x.classList.toggle('me', on); });
    // A pick that swaps the whole unit's weapons replaces the loadout in the line.
    const swap = picked.some((x) => x.hasAttribute('data-swaps'));
    const weapons = picked.filter((x) => x.tagName === 'TR' && H[x.dataset.pid] && !(swap && x.hasAttribute('data-req')));
    if (lead) lead.innerHTML = weapons.map((x) => H[x.dataset.pid]).join(' ');
    if (total) {
      const c1 = picked.reduce((t, x) => t + Number(x.dataset.c1 || 0), 0), c2 = picked.reduce((t, x) => t + Number(x.dataset.c2 || 0), 0);
      total.hidden = !(c1 || c2);
      const p = document.querySelector('.ug-stats [data-k="pow"]') ? num('pow') : 0;
      total.innerHTML = `With wargear: <b>${fmt(num(total.dataset.u1 === 'Dominion' ? 'res' : 'req') + c1)} ${total.dataset.u1}</b>${total.dataset.u1 === 'Dominion' ? '' : ` and <b>${fmt(p + c2)} Power</b>`}`;
    }
  };
  // Research can change the unit's cost: the research calculator sends this event after each change.
  document.addEventListener('rcalc:dmg', () => setTimeout(update, 0));
  update();
})();
