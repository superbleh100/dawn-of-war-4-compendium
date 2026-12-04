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
        if (el.classList.contains('s')) { el.innerHTML = t ? `<a class="src" href="/sources/#${t.slice(0, 2)}">${t}</a>` : '&nbsp;'; return; }
        el.textContent = t || ' ';
        // Upgraded: mark a changed number with its change (arrow and sign) and the old number, struck through.
        const num = (x) => Number(String(x || '').replace(/[^0-9.-]/g, ''));
        const d = num(el.dataset.a) - num(el.dataset.b);
        el.classList.toggle('sv-on', mode === 'a' && d !== 0);
        if (mode === 'a' && d && el.dataset.b) {
          const up = d > 0, mag = Math.abs(d).toLocaleString('en-US').replace(/,/g, ' ');
          el.insertAdjacentHTML('beforeend', `<span class="sv-delta ${up ? 'up' : 'down'}">${up ? '▲ +' : '▼ −'}${mag}</span><span class="sv-was">was <s>${el.dataset.b}</s></span>`);
        }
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
    const D0 = W.map((w) => w.d.map((x) => x.slice()));
    // The research calculator sends a damage factor; recorded damage already holds f0.
    const f0 = +wg.dataset.f0 || 1;
    document.addEventListener('rcalc:dmg', (e) => {
      const k = e.detail / f0;
      W.forEach((w, n) => { w.d = D0[n].map(([a, b]) => [Math.round(a * k), Math.round(b * k)]); });
      render();
    });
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
      wg.innerHTML = `<h3>${esc(c.name)}${c.likely ? ` <span class="tag inf" title="The game showed the numbers, not the weapon name">Name not shown · likely ${esc(c.likely)}</span>` : ''}</h3>${c.note ? `<p class="small" style="color:var(--text-2)">${esc(c.note)}.</p>` : ''}<div class="dmg">${rows}</div><div class="legend"><span><i style="background:var(--brass)"></i>${esc(c.name)} (selected)</span>${o ? `<span><i style="background:rgba(185,181,172,0.35)"></i>${esc(o.name)} (for comparison)</span><span>± = change in the middle value</span>` : ''}</div><p class="small muted" style="margin:12px 0 0">${c.def ? 'Default loadout' : `Swap cost: ${esc(c.swap || 'coming soon')}`} · Scale 0–${scale}</p>`;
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

  // In-game unit panel with a WARGEAR menu like the game's.
  const hud = $('[data-hud]');
  if (hud) {
    const D = JSON.parse($('[data-hud-json]', hud).textContent);
    const tip = $('[data-hud-tip]', hud), menu = $('[data-hud-menu]', hud), row = $('[data-hud-slots]', hud), sum = $('[data-hud-sum]', hud), tog = $('[data-hud-tog]', hud);
    const H = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ico = (g) => `<svg class="gi gi-${g}" width="20" height="20" aria-hidden="true"><use href="#gi-${g}"/></svg>`;
    let cur = D.def, shown = D.lo[D.def] || Object.keys(D.items)[0];
    const pick = D.cols.map(() => null);
    const card = (id) => { const t = hud.querySelector(`template[data-card="${CSS.escape(id)}"]`); if (t) tip.innerHTML = t.innerHTML; };
    const btn = (id, cls, extra = '') => { const x = D.items[id]; return `<button type="button" class="hud-slot hs-${x.g} ${cls}${x.i ? ' has-img' : ''}" data-id="${H(id)}" aria-label="${H(x.n)}"${extra}>${x.i ? `<img src="${x.i}" alt="" width="40" height="40" loading="lazy">` : ico(x.g)}<span class="hn">${H(x.n)}</span></button>`; };
    const cost = () => {
      const t = { R: 0, P: 0 };
      pick.filter(Boolean).forEach((id) => { for (const [, n, k] of (D.items[id].c || '').matchAll(/(\d+)\s*(R|P)\b/g)) t[k] += +n; });
      return t.R || t.P ? `Chosen upgrades cost ${[t.R ? t.R + ' R' : '', t.P ? t.P + ' P' : ''].filter(Boolean).join(' · ')}.` : '';
    };
    // One grid for the menu and the slot row, so each menu column sits right above the slot it fills.
    const hasGrant = Object.keys(D.grants).length > 0;
    const base = (D.lo.length ? 1 : 0) + (hasGrant ? 1 : 0) + D.fixed.length;
    const ncol = D.cols.length ? Math.max(base + D.cols.length, 5) : 5; // no menu columns to line up: wrap the slot row at 5, like the game's 5-slot bar
    menu.style.setProperty('--n', ncol); row.style.setProperty('--n', ncol);
    const render = () => {
      const lo = D.lo[cur], g = lo && D.grants[lo];
      row.innerHTML = [
        lo ? btn(lo, 'on-lo', D.lo.length > 1 ? ' data-tog' : '') : '',
        hasGrant ? (g ? btn(g, '') : '<span class="hud-slot hud-none" aria-hidden="true"></span>') : '',
        ...D.fixed.map((id) => btn(id, '')),
        ...D.cols.map((c, k) => (pick[k] ? btn(pick[k], 'picked', ` data-col="${k}" data-tog`) : `<button type="button" class="hud-slot hud-plus" data-open="${k}" aria-label="Empty slot: open the Wargear menu">+</button>`)),
      ].join('');
      const loSpan = hasGrant ? 2 : 1;
      menu.innerHTML = `<div class="hud-cols">${D.lo.length > 1 ? `<div class="hud-col hud-locol" style="grid-column:1 / span ${loSpan}"><span class="hud-ch">Loadout</span>${D.lo.map((id, i) => btn(id, i === cur ? 'chosen' : '', ` data-lo-i="${i}"`)).join('')}<i class="hud-arrow">▼</i></div>` : ''}${D.cols.map((c, k) => `<div class="hud-col" style="grid-column:${base + k + 1}"><span class="hud-ch">Pick 1</span>${c.map((id) => btn(id, pick[k] === id ? 'chosen' : '', ` data-pick="${k}"`)).join('')}<i class="hud-arrow">▼</i></div>`).join('')}</div>`;
      sum.textContent = cost();
      $$('[data-id]', hud).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === shown)));
    };
    const show = (id) => { shown = id; card(id); $$('[data-id]', hud).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); };
    // Show the picked weapon in the "Wargear and damage" section too.
    let syncing = false;
    const tab = (i) => { const t = i != null && $(`[data-lo="${i}"]`); if (t) { syncing = true; t.click(); syncing = false; } };
    const open = (on) => { menu.hidden = !on; tog.setAttribute('aria-expanded', String(on)); tog.textContent = on ? '×' : '+'; };
    tog.addEventListener('click', () => open(menu.hidden));
    hud.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !hud.contains(b)) return;
      if (b.dataset.open != null) { open(true); return; }
      // A filled slot that has other options opens and closes the Wargear menu, like the + button.
      if (b.dataset.tog != null) { shown = b.dataset.id; show(shown); open(menu.hidden); return; }
      if (b.dataset.loI != null) { cur = +b.dataset.loI; tab(D.loIdx[cur]); }
      else if (b.dataset.pick != null) { const k = +b.dataset.pick; pick[k] = pick[k] === b.dataset.id ? null : b.dataset.id; tab(pick[k] && D.wIdx[pick[k]] != null ? D.wIdx[pick[k]] : D.loIdx[cur]); }
      if (b.dataset.id) { shown = b.dataset.id; render(); card(shown); }
    });
    hud.addEventListener('mouseover', (e) => { const b = e.target.closest('[data-id]'); if (b) card(b.dataset.id); });
    hud.addEventListener('mouseleave', () => card(shown));
    $$('[data-lo]').forEach((t) => t.addEventListener('click', () => { if (syncing) return; const i = D.loIdx.indexOf(+t.dataset.lo); if (i >= 0 && i !== cur) { cur = i; render(); } }));
    render();
  }

  // Research calculator and Veterancy level on unit pages.
  const rcJ = $('[data-rcalc-json]');
  if (rcJ) {
    const rc = $('[data-rcalc]');
    const C = JSON.parse(rcJ.textContent);
    const boxes = rc ? $$('input[type=checkbox]', rc) : [];
    const vetBtns = $$('[data-vet] button');
    let vetHp = 0, vetLv = 0;
    const r1 = (x) => Math.round(x * 10) / 10;
    const fmt = (x) => (x >= 10000 ? x.toLocaleString('en-US') : String(x));
    const compute = (t, vh) => {
      const b = C.base, p = (x, k) => (x == null ? null : r1(x * (1 + (t[k] || 0) / 100)));
      return {
        hp: b.hp == null ? null : Math.round((b.hp + (t.hpFlat || 0)) * (1 + ((t.hpPct || 0) + vh) / 100)),
        armour: b.armour == null ? null : b.armour + (t.armour || 0), ap: b.ap == null ? null : b.ap + (t.ap || 0),
        inv: (b.inv || 0) + (t.inv || 0), dmg: 100 + (t.dmg || 0),
        req: p(b.req, 'cost'), pow: p(b.pow, 'cost'), res: p(b.res, 'cost'), time: p(b.time, 'time'), upkeep: p(b.upkeep, 'upkeep'),
      };
    };
    const setVet = (btn) => { press(vetBtns, btn); vetLv = Number(btn.dataset.lv); vetHp = Number(btn.dataset.hp) || 0; };
    const calc = () => {
      // Research such as Armoured Wrath starts the unit at a Veterancy level: never show it below that level.
      const min = Math.max(0, ...boxes.filter((b) => b.checked && b.dataset.vetMin).map((b) => Number(b.dataset.vetMin)));
      const vb = vetBtns.find((b) => Number(b.dataset.lv) === min && !b.disabled);
      if (vetLv < min && vb) setVet(vb);
      vetBtns.forEach((b) => { if (b.dataset.hp !== '') b.disabled = Number(b.dataset.lv) < min; });
      const on = boxes.filter((b) => b.checked).map((b) => b.value);
      const t = {};
      C.mods.filter((x) => on.includes(x.id)).forEach((x) => { for (const k in x) if (typeof x[k] === 'number') t[k] = (t[k] || 0) + x[k]; });
      const was = compute(t, 0), now = compute(t, vetHp);
      $$('[data-k]').forEach((el) => {
        const k = el.dataset.k, x = now[k];
        if (x == null) return;
        el.textContent = fmt(x);
        const b0 = applyBase(k);
        el.classList.toggle('rc-up', b0 != null && String(was[k]) !== b0);
        // Veterancy: in a key-facts tile, show the change and the value at level 0, struck through.
        const v = el.closest('.tile .v');
        if (!v) return;
        $$('.vet-d', v).forEach((n) => n.parentNode.removeChild(n));
        const d = x - was[k];
        v.classList.toggle('sv-on', vetLv > 0 && d !== 0);
        if (vetLv > 0 && d) v.insertAdjacentHTML('beforeend', `<span class="sv-delta vet-d ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲ +' : '▼ −'}${fmt(Math.abs(d))}</span><span class="sv-was vet-d">was <s>${fmt(was[k])}</s></span>`);
      });
      if (rc) {
        $$('[data-rk]', rc).forEach((el) => {
          const k = el.dataset.rk, x = was[k];
          el.textContent = x == null ? '—' : k === 'dmg' || k === 'inv' ? `${x}%` : k === 'time' ? `${fmt(x)} s` : k === 'upkeep' ? `${fmt(x)}/min` : fmt(x);
          el.classList.toggle('rc-up', String(x) !== el.dataset.b);
        });
      }
      $$('[data-vet-row]').forEach((r) => r.classList.toggle('me', Number(r.dataset.vetRow) === vetLv));
      document.dispatchEvent(new CustomEvent('rcalc:dmg', { detail: now.dmg / 100 }));
    };
    const base0 = {};
    if (rc) $$('[data-rk]', rc).forEach((el) => { base0[el.dataset.rk] = el.dataset.b; });
    const applyBase = (k) => (k in base0 ? base0[k] : null);
    boxes.forEach((b) => b.addEventListener('change', calc));
    if (rc) $$('[data-rc-all]', rc).forEach((btn) => btn.addEventListener('click', () => { boxes.forEach((b) => { b.checked = btn.dataset.rcAll === '1'; }); calc(); }));
    vetBtns.forEach((b) => b.addEventListener('click', () => { setVet(b); calc(); }));
    calc();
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
      const empty = $(`[data-f-empty="${key}"]`); if (empty) empty.hidden = n > 0;
      // Keep the choices in the address, so a filtered list can be shared.
      if (bar.hasAttribute('data-f-url')) { const p = new URLSearchParams(location.search); Object.entries(state).forEach(([k, val]) => (val ? p.set(k, val) : p.delete(k))); q ? p.set('q', q) : p.delete('q'); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash); }
    };
    const groups = {};
    $$('select[data-f]', bar).forEach((sel) => {
      const k = sel.dataset.f, pre = params.get(k);
      if (pre && [...sel.options].some((o) => o.value === pre)) { sel.value = pre; state[k] = pre; }
      sel.addEventListener('change', () => { state[k] = sel.value; apply(); });
    });
    if (text && params.get('q') && bar.hasAttribute('data-f-url')) text.value = params.get('q');
    $$('button[data-f]', bar).forEach((b) => (groups[b.dataset.f] ||= []).push(b));
    Object.entries(groups).forEach(([k, btns]) => {
      btns.forEach((b) => b.addEventListener('click', () => { press(btns, b); state[k] = b.dataset.val; apply(); }));
      const pre = params.get(k);
      const hit = pre && btns.find((b) => b.dataset.val === pre);
      if (hit) { press(btns, hit); state[k] = pre; }
    });
    text?.addEventListener('input', apply);
    apply();
  });

  // Units table: pick the target type for the damage column, then re-sort if it is sorted.
  const dmgPick = $('[data-dmg-pick]');
  if (dmgPick) {
    const sel = $('select', dmgPick), lab = $('[data-dmg-label]'), th = lab.closest('th');
    dmgPick.hidden = false;
    const show = () => {
      const k = sel.value;
      lab.textContent = k;
      $$('td.u-dmg').forEach((td) => {
        const r = (td.dataset[k] || '').split(' ').map(Number), ok = r.length === 2 && r.every((x) => !isNaN(x));
        td.dataset.v = ok ? (r[0] + r[1]) / 2 : ''; const f = (x) => x.toLocaleString('en-US').replace(/,/g, ' '); td.textContent = ok ? (r[0] === r[1] ? f(r[0]) : `${f(r[0])}–${f(r[1])}`) : '—'; td.classList.toggle('muted', !ok);
      });
      const dir = th.getAttribute('aria-sort');
      if (dir !== 'none') { th.setAttribute('aria-sort', dir === 'ascending' ? 'descending' : 'ascending'); $('button', th).click(); }
    };
    sel.addEventListener('change', show);
    if (sel.value !== 'light') show();
  }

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

  // Hover cards for links to units, buildings, research, factions and maps.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let H = null, loading = null, card = null, timer = 0, cur = null;
    const load = () => loading || (loading = fetch('/hover.json').then((r) => r.json()).then((j) => { H = j; }).catch(() => { H = {}; }));
    const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const keyOf = (a) => { try { const u = new URL(a.href, location.href); return u.origin === location.origin ? u.pathname : null; } catch (e) { return null; } };
    const hide = () => { clearTimeout(timer); cur = null; if (card) card.hidden = true; };
    const show = (a, d) => {
      if (!card) { card = document.createElement('div'); card.className = 'hovercard'; card.setAttribute('role', 'tooltip'); document.body.appendChild(card); }
      const img = d.img ? `<img class="hc-img${d.icon ? ' hc-icon' : ''}${d.wide ? ' hc-wide' : ''}" src="${d.img}" alt="" width="${d.icon ? 48 : 96}" height="${d.icon ? 48 : 96}">` : '';
      card.innerHTML = `<div class="hc-top">${img}<div><div class="hc-n">${escH(d.n)}</div><div class="hc-k">${escH(d.k)}</div></div></div>${d.f.length ? `<dl class="hc-f">${d.f.map(([l, x]) => `<dt>${escH(l)}</dt><dd>${escH(x)}</dd>`).join('')}</dl>` : ''}${d.d ? `<p class="hc-d">${escH(d.d)}</p>` : ''}${d.note ? `<p class="hc-note">${escH(d.note)}</p>` : ''}`;
      card.hidden = false;
      const r = a.getBoundingClientRect(), cw = card.offsetWidth, ch = card.offsetHeight;
      let x = r.left + window.scrollX, y = r.bottom + window.scrollY + 8;
      x = Math.max(window.scrollX + 8, Math.min(x, window.scrollX + document.documentElement.clientWidth - cw - 8));
      if (r.bottom + ch + 16 > window.innerHeight && r.top - ch - 8 > 0) y = r.top + window.scrollY - ch - 8;
      card.style.left = `${x}px`; card.style.top = `${y}px`;
    };
    document.addEventListener('mouseover', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a === cur || a.closest('.hovercard')) return;
      const k = keyOf(a);
      if (!k || k === location.pathname) { hide(); return; }
      cur = a; clearTimeout(timer);
      timer = setTimeout(() => load().then(() => { if (cur === a && H[k]) show(a, H[k]); }), 250);
    });
    document.addEventListener('mouseout', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (a && a === cur && !a.contains(e.relatedTarget)) hide(); });
    document.addEventListener('scroll', hide, { passive: true });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  }
  // Report form: fill the page from ?from=, show errors from ?e=, and stamp the time (spam filter).
  const rf = $('[data-report]');
  if (rf) {
    const q = new URLSearchParams(location.search);
    const from = q.get('from');
    if (from && /^\/[\w\-./]*$/.test(from) && from.length <= 200) rf.page.value = from;
    // ?kind= picks the kind of problem; ?topic= starts the message (used by the "Coming soon" boxes).
    const kind = q.get('kind'), kbox = kind && rf.querySelector(`input[name="kind"][value="${CSS.escape(kind)}"]`);
    if (kbox) kbox.checked = true;
    const topic = (q.get('topic') || '').replace(/[^\w '!,.:()-]/g, '').slice(0, 100);
    if (topic && !rf.message.value) rf.message.value = `${topic}: `;
    const MSG = { short: 'Please write at least 10 characters.', long: 'Please keep the report under 2,000 characters.', email: 'That email address does not look right.', kind: 'Please pick a kind of problem.', old: 'The form was open too long. Please send it again.', limit: 'Too many reports from you in one minute. Please wait a minute and try again.', busy: 'Many reports are coming in. Please try again in a minute.', fail: 'The report could not be sent. Please try again later, or email feedback@dow4compendium.com.' };
    const m = MSG[q.get('e')];
    if (m) { const box = $('#report-msg'); box.textContent = m; box.hidden = false; }
    rf.t.value = String(Date.now());
    rf.addEventListener('submit', () => { const b = $('.send', rf); setTimeout(() => { b.disabled = true; b.textContent = 'Sending…'; }, 0); });
  }

  // Work-in-progress banner: open the missing-data list as a pop-up. Without JavaScript the link opens the /missing/ page.
  const dlg = $('[data-missing-dlg]');
  if (dlg && dlg.showModal) {
    $$('[data-missing-open]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); dlg.showModal(); }));
    $$('[data-missing-close]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }
})();
