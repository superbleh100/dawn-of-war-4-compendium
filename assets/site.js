// Small enhancements. Every page works without this file; it adds toggles, filters and search.
(function () {
  const sn = document.querySelector('.side-nav');
  if (sn && window.matchMedia('(max-width: 900px)').matches) sn.open = false;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const press = (btns, on) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));

  // Base / after-research toggles.
  $$('[data-sv-toggle]').forEach((g) => {
    const btns = $$('button', g);
    btns.forEach((b) => b.addEventListener('click', () => {
      press(btns, b);
      const mode = b.dataset.mode;
      $$('[data-sv]').forEach((el) => {
        const t = el.dataset[mode];
        if (el.classList.contains('s')) el.innerHTML = t ? `<a class="src" href="/sources/#${t.slice(0, 2)}">${t}</a>` : '&nbsp;';
        else el.textContent = t || ' ';
      });
    }));
  });

  // Tabs (role=tab with aria-controls).
  $$('[data-tabs]').forEach((list) => {
    const tabs = $$('[role=tab]', list);
    const show = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    const h = location.hash.slice(1);
    const hit = tabs.find((t) => t.getAttribute('aria-controls') === h);
    if (hit) show(hit);
  });

  // Wargear loadouts.
  const wg = $('[data-wargear]');
  if (wg) {
    const W = JSON.parse($('[data-wargear-json]').textContent);
    const scale = +wg.dataset.scale;
    let i = 0, j = W.length > 1 ? 1 : -1;
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const T = ['Light', 'Heavy', 'Vehicle', 'Structure'];
    const pct = (x) => ((x / scale) * 100).toFixed(1);
    const render = () => {
      const c = W[i], o = j >= 0 ? W[j] : null;
      const rows = T.map((label, k) => {
        const [a, b] = c.d[k];
        let delta = '';
        if (o) { const diff = Math.round((a + b) / 2 - (o.d[k][0] + o.d[k][1]) / 2); delta = `<span class="delta ${diff >= 0 ? 'up' : 'down'}" title="Change in the middle value against ${esc(o.name)}">${diff >= 0 ? '+' : '−'}${Math.abs(diff)}</span>`; }
        return `<div class="dmg-row"><div class="t">${label}</div><div class="track" role="img" aria-label="${label}: ${a} to ${b}">${o ? `<div class="obar" style="left:${pct(o.d[k][0])}%;width:${pct(o.d[k][1] - o.d[k][0])}%"></div>` : ''}<div class="bar" style="left:${pct(a)}%;width:${pct(b - a)}%"></div></div><div class="r">${a}–${b}${delta}</div></div>`;
      }).join('');
      const code = (c.src.match(/^(V\d|T)/) || [''])[0];
      wg.innerHTML = `<h3>${esc(c.name)}${c.likely ? ` <span class="tag inf" title="The game showed the numbers, not the weapon name">Name not shown · likely ${esc(c.likely)}</span>` : ''}</h3>${c.note ? `<p class="small" style="color:var(--text-2)">${esc(c.note)}.</p>` : ''}<div class="dmg">${rows}</div><div class="legend"><span><i style="background:var(--brass)"></i>${esc(c.name)} (selected)</span>${o ? `<span><i style="background:rgba(185,181,172,0.35)"></i>${esc(o.name)} (for comparison)</span><span>± = change in the middle value</span>` : ''}</div><p class="small muted" style="margin:12px 0 0">${c.def ? 'Default loadout' : `Swap cost: ${esc(c.swap || 'not recorded')}`} · Scale 0–${scale} · Source <a class="src" href="/sources/#${code}">${esc(c.src)}</a></p>`;
    };
    const lo = $$('[data-lo]'), cmp = $$('[data-cmp]');
    const sync = () => {
      press(lo, lo[i]);
      cmp.forEach((b, k) => { b.hidden = k === i; b.setAttribute('aria-pressed', String(k === j)); });
      render();
    };
    lo.forEach((b, k) => b.addEventListener('click', () => { i = k; if (j === i) j = W.findIndex((_, x) => x !== i); sync(); }));
    cmp.forEach((b, k) => b.addEventListener('click', () => { j = k; sync(); }));
  }

  // Sortable tables.
  $$('table[data-sort]').forEach((t) => {
    const ths = $$('th', t);
    ths.forEach((th, col) => $('button', th)?.addEventListener('click', () => {
      const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      ths.forEach((x) => x.setAttribute('aria-sort', 'none'));
      th.setAttribute('aria-sort', dir);
      const body = t.tBodies[0];
      const val = (tr) => { const td = tr.cells[col]; return td.dataset.v !== undefined ? (td.dataset.v === '' ? null : +td.dataset.v) : td.textContent.trim().toLowerCase(); };
      const rows = Array.from(body.rows).sort((a, b) => {
        const x = val(a), y = val(b);
        if (x === null) return 1; if (y === null) return -1;
        const r = typeof x === 'number' ? x - y : x.localeCompare(y);
        return dir === 'ascending' ? r : -r;
      });
      rows.forEach((r) => body.appendChild(r));
    }));
  });

  // Filters: chips (data-f / data-val), a text box (data-f-text), a list (data-f-list).
  $$('[data-filter]').forEach((bar) => {
    const key = bar.dataset.filter;
    const list = $(`[data-f-list="${key}"]`);
    const items = Array.from(list.children);
    const text = $('[data-f-text]', bar), count = $('[data-f-count]', bar);
    const state = {};
    const params = new URLSearchParams(location.search);
    const apply = () => {
      const q = (text?.value || '').trim().toLowerCase();
      let n = 0;
      items.forEach((el) => {
        const ok = (!q || (el.dataset.name || '').includes(q)) && Object.entries(state).every(([k, val]) => !val || (el.dataset[k] || '').split('|').includes(val));
        el.hidden = !ok; if (ok) n++;
      });
      if (count) count.textContent = `${n} of ${items.length}`;
    };
    const groups = {};
    $$('[data-f]', bar).forEach((b) => (groups[b.dataset.f] ||= []).push(b));
    Object.entries(groups).forEach(([k, btns]) => {
      btns.forEach((b) => b.addEventListener('click', () => { press(btns, b); state[k] = b.dataset.val; apply(); }));
      const pre = params.get(k);
      const hit = pre && btns.find((b) => b.dataset.val === pre);
      if (hit) { press(btns, hit); state[k] = pre; }
    });
    text?.addEventListener('input', apply);
    apply();
  });

  // Armour calculator.
  const calc = $('[data-calc]');
  if (calc) {
    const ap = $('[data-calc-ap]', calc), arm = $('[data-calc-arm]', calc);
    const upd = () => {
      const gap = Math.max(0, arm.value - ap.value), p = Math.max(0, 100 - gap * 8);
      $('[data-calc-apv]', calc).textContent = ap.value; $('[data-calc-armv]', calc).textContent = arm.value;
      $('[data-calc-pct]', calc).textContent = p + '%';
      const bar = $('[data-calc-bar]', calc); bar.style.width = p + '%'; bar.style.background = gap ? '' : 'var(--good)';
      $('[data-calc-why]', calc).textContent = gap ? `Armour is ${gap} above AP: ${gap} × 8% = ${gap * 8}% less damage.` : 'AP is equal or higher, so the attack does full damage.';
    };
    ap.addEventListener('input', upd); arm.addEventListener('input', upd);
    $$('[data-calc-pick]', calc).forEach((sel) => sel.addEventListener('change', () => { if (!sel.value) return; (sel.dataset.calcPick === 'ap' ? ap : arm).value = sel.value; upd(); }));
  }

  // Tables wider than the screen: show a hint.
  const hint = () => $$('.table-wrap').forEach((w) => {
    if (!w.nextElementSibling?.classList.contains('scroll-hint')) w.insertAdjacentHTML('afterend', '<p class="scroll-hint">Swipe the table sideways to see all columns.</p>');
    w.classList.toggle('scrolls', w.scrollWidth > w.clientWidth + 2);
  });
  hint(); addEventListener('resize', hint);

  // Site search.
  let idx = null;
  const load = () => idx || (idx = fetch('/search-index.json').then((r) => r.json()).catch(() => []));
  $$('[data-search]').forEach((box) => {
    const input = $('input', box), out = $('ul', box);
    let hits = [], cur = -1;
    const close = () => { out.hidden = true; input.setAttribute('aria-expanded', 'false'); cur = -1; };
    const draw = () => {
      out.innerHTML = hits.map((h, k) => `<li role="option" id="${out.id}-${k}" aria-selected="${k === cur}"><a href="${h.u}"${k === cur ? ' class="on"' : ''}><span>${h.n.replace(/</g, '&lt;')}</span><span class="k">${h.k}</span></a></li>`).join('') || '<li class="small muted" style="padding:8px 10px">No results</li>';
      out.hidden = false; input.setAttribute('aria-expanded', 'true');
      input.setAttribute('aria-activedescendant', cur >= 0 ? `${out.id}-${cur}` : '');
    };
    input.addEventListener('focus', load);
    input.addEventListener('input', async () => {
      const q = input.value.trim().toLowerCase();
      if (!q) return close();
      const all = await load();
      const words = q.split(/\s+/);
      hits = all.map((h) => {
        const n = h.n.toLowerCase(), x = (h.x || '').toLowerCase();
        if (!words.every((w) => n.includes(w) || x.includes(w))) return null;
        return [n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2, h];
      }).filter(Boolean).sort((a, b) => a[0] - b[0]).slice(0, 8).map((x) => x[1]);
      cur = hits.length ? 0 : -1; draw();
    });
    input.addEventListener('keydown', (e) => {
      if (out.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; draw(); }
      else if (e.key === 'Enter' && hits[cur]) { location.href = hits[cur].u; }
      else if (e.key === 'Escape') close();
    });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });
  });
})();
