// Abilities page: faction and type filters and a text search. The page lists everything without this file.
(function () {
  const tools = document.querySelector('[data-ab-tools]');
  if (!tools) return;
  tools.hidden = false;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const input = tools.querySelector('[data-ab-q]'), countEl = tools.querySelector('[data-ab-count]');
  const items = $$('[data-ab-list] li.ab'), groups = $$('[data-ab-group]'), facs = $$('[data-ab-fac]');
  const empty = document.querySelector('[data-ab-empty]');
  const list = document.querySelector('[data-ab-list]'), table = document.querySelector('[data-ab-table]');
  const rows = $$('tbody tr', table), viewBtns = $$('[data-ab-view]', tools);
  let view = 'cards';
  const state = { fac: '', type: '' };
  const params = new URLSearchParams(location.search);
  const btns = (k) => $$(`[data-ab="${k}"]`, tools);
  const press = (k, val) => btns(k).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.val === val)));

  const apply = (push) => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach((el) => {
      const ok = (!state.fac || el.dataset.fac === state.fac) && (!state.type || el.dataset.type === state.type) && words.every((w) => el.dataset.q.includes(w));
      el.hidden = !ok; if (ok) n++;
    });
    rows.forEach((el) => { el.hidden = !((!state.fac || el.dataset.fac === state.fac) && (!state.type || el.dataset.type === state.type) && words.every((w) => el.dataset.q.includes(w))); });
    list.hidden = view !== 'cards'; table.hidden = view !== 'table' || n === 0;
    viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.abView === view)));
    groups.forEach((g) => {
      const shown = g.querySelectorAll('li.ab:not([hidden])').length, nEl = g.querySelector('[data-ab-n]');
      g.hidden = !shown;
      if (nEl) { const all = +nEl.dataset.abN; nEl.textContent = shown === all ? `${all} ${all === 1 ? 'ability' : 'abilities'}` : `${shown} of ${all} abilities`; }
    });
    facs.forEach((f) => {
      f.hidden = !f.querySelector('[data-ab-group]:not([hidden])');
      const none = f.querySelector('.ab-none'); if (none) none.hidden = !!(words.length || state.type);
    });
    // Each button's number: what it would show with the other filter and the search kept.
    ['fac', 'type'].forEach((k) => btns(k).forEach((b) => {
      const other = k === 'fac' ? 'type' : 'fac', val = b.dataset.val;
      const c = items.filter((el) => (!val || el.dataset[k] === val) && (!state[other] || el.dataset[other] === state[other]) && words.every((w) => el.dataset.q.includes(w))).length;
      b.querySelector('.n').textContent = c;
    }));
    empty.hidden = n > 0;
    countEl.textContent = `${n} of ${items.length} shown`;
    if (push) {
      const p = new URLSearchParams();
      if (state.fac) p.set('faction', state.fac);
      if (state.type) p.set('type', state.type);
      if (input.value.trim()) p.set('q', input.value.trim());
      if (view === 'table') p.set('view', 'table');
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
    }
  };

  ['fac', 'type'].forEach((k) => {
    btns(k).forEach((b) => b.addEventListener('click', () => { state[k] = b.dataset.val; press(k, state[k]); apply(true); }));
    const pre = params.get(k === 'fac' ? 'faction' : 'type');
    if (pre && btns(k).some((b) => b.dataset.val === pre)) { state[k] = pre; press(k, pre); }
  });
  if (params.get('q')) input.value = params.get('q');
  if (params.get('view') === 'table') view = 'table';
  viewBtns.forEach((b) => b.addEventListener('click', () => { view = b.dataset.abView; apply(true); dispatchEvent(new Event('resize')); }));
  input.addEventListener('input', () => apply(true));
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { input.value = ''; apply(true); } });
  apply(false);
})();
