// Compare tool for /compare/. The build also runs render() to put an example matchup in the page,
// so the page shows a full comparison without JavaScript. In the browser this file adds the pickers.
(function () {
  const TYPES = ['Light', 'Heavy', 'Vehicle', 'Structure'];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => (n == null ? '—' : (Math.round(n * 10) / 10).toLocaleString('en-US').replace(/,/g, ' '));
  const rng = (r) => (r[0] === r[1] ? num(r[0]) : `${num(r[0])}–${num(r[1])}`);
  const hitsTxt = (h) => (h[0] === Infinity ? 'no damage' : h[1] === Infinity ? `${num(h[0])} or more` : rng(h));
  const mid = (r) => (r[0] + r[1]) / 2;

  // The Armour rule from the Rules page: each point of Armour above the attacker's AP cuts damage by 8%.
  // The Invulnerable save is used as an average: a 15% save cuts damage by 15%.
  function hit(att, w, def, type, armOn) {
    const d = w.d[type];
    const gap = armOn && def.arm != null && att.ap != null ? Math.max(0, def.arm - att.ap) : 0;
    const cut = Math.min(1, gap * 0.08);
    const inv = armOn ? (def.inv || 0) / 100 : 0;
    const k = (1 - cut) * (1 - inv);
    const eff = [d[0] * k, d[1] * k];
    const hits = [eff[1] > 0 ? Math.ceil(def.hp / eff[1]) : Infinity, eff[0] > 0 ? Math.ceil(def.hp / eff[0]) : Infinity];
    return { d, gap, cut, inv, eff, hits };
  }

  // One stat row. better: 'hi' (more is better), 'lo' (less is better) or null (no winner shown).
  function row(label, a, b, better, show = num, note = '') {
    let wa = false, wb = false;
    const ka = Array.isArray(a) ? mid(a) : a, kb = Array.isArray(b) ? mid(b) : b;
    if (better && ka != null && kb != null && ka !== kb) { const aWins = better === 'hi' ? ka > kb : ka < kb; wa = aWins; wb = !aWins; }
    const cell = (x, w) => `<td class="n${w ? ' duel-win' : ''}">${x == null ? '<span class="muted">—</span>' : esc(show(x))}${w ? ' <span class="duel-mk" aria-hidden="true">▲</span><span class="sr"> (better)</span>' : ''}</td>`;
    return { html: `<tr><th scope="row">${esc(label)}${note ? ` <span class="muted small">${esc(note)}</span>` : ''}</th>${cell(a, wa)}${cell(b, wb)}</tr>`, win: wa ? 'a' : wb ? 'b' : '' };
  }

  function render(D, s) {
    const A = D.units.find((u) => u.id === s.a), B = D.units.find((u) => u.id === s.b);
    if (!A || !B) return '<p>Pick two units.</p>';
    const wA = A.wg[s.wa] || A.wg[0], wB = B.wg[s.wb] || B.wg[0];
    const armOn = s.arm !== false;
    const nm = (u) => esc(u.n);

    // Who is better at what.
    const rows = [], wins = [];
    const add = (r, what) => { rows.push(r.html); if (r.win && what) wins.push([r.win, what]); };
    const sameCur = !!A.res === !!B.res;
    if (sameCur && !A.res) {
      add(row('Requisition', A.req, B.req, 'lo', (x) => `${num(x)} R`), 'costs less Requisition');
      add(row('Power', A.req == null ? null : A.pow || 0, B.req == null ? null : B.pow || 0, 'lo', (x) => `${num(x)} P`), 'costs less Power');
    } else if (sameCur) {
      add(row('Dominion', A.res, B.res, 'lo', (x) => `${num(x)} D`), 'costs less Dominion');
    } else {
      const c = (u) => (u.res != null ? `${num(u.res)} D` : u.req != null ? `${num(u.req)} R · ${num(u.pow || 0)} P` : null);
      add(row('Cost', c(A), c(B), null, String));
    }
    add(row('Build time', A.time, B.time, 'lo', (x) => `${num(x)} s`), 'builds faster');
    add(row('Upkeep', A.up, B.up, sameCur ? 'lo' : null, (x) => `${num(x)} ${A.res || B.res ? '' : 'R '}per min`), 'has less upkeep');
    add(row('Members', A.models, B.models, null));
    add(row('Hit points', A.hp, B.hp, 'hi'), 'has more hit points');
    add(row('Armour', A.arm, B.arm, 'hi'), 'has more Armour');
    add(row('Armour penetration', A.ap, B.ap, 'hi'), 'has more Armour penetration');
    add(row('Invulnerable save', A.inv || 0, B.inv || 0, 'hi', (x) => `${num(x)}%`), 'has a bigger Invulnerable save');
    add(row('Target type *', TYPES[A.tt], TYPES[B.tt], null, String));
    TYPES.forEach((t, k) => add(row(`Damage per hit vs ${t}`, wA.d[k], wB.d[k], 'hi', rng), `dmg:${t}`));
    if (sameCur && !A.res && A.req && B.req) add(row('Hit points per 100 R', (A.hp / A.req) * 100, (B.hp / B.req) * 100, 'hi', (x) => num(Math.round(x))), 'gives more hit points for its Requisition');

    // The duel, both ways.
    const ab = hit(A, wA, B, B.tt, armOn), ba = hit(B, wB, A, A.tt, armOn);
    const aFirst = ab.hits[1] < ba.hits[0], bFirst = ba.hits[1] < ab.hits[0];
    const verdict = aFirst ? `<strong>${nm(A)}</strong> needs fewer hits in every case.`
      : bFirst ? `<strong>${nm(B)}</strong> needs fewer hits in every case.`
      : `The ranges overlap, so on these numbers neither side is clearly ahead.`;
    if (aFirst || bFirst) wins.push([aFirst ? 'a' : 'b', 'needs fewer hits to destroy the other (estimate)']);
    const finite = [ab.hits, ba.hits].flat().filter((x) => x !== Infinity);
    const top = Math.max(1, ...finite);
    const bar = (h, u) => {
      if (h[0] === Infinity) return '<div class="duel-track"><span class="small muted">No damage against this type</span></div>';
      const lo = (h[0] / top) * 100, hi = h[1] === Infinity ? 100 : (h[1] / top) * 100;
      return `<div class="duel-track" data-fac="${u.f}" aria-hidden="true"><div class="duel-lo" style="width:${lo.toFixed(1)}%"></div><div class="duel-hi" style="left:${lo.toFixed(1)}%;width:${Math.max(0.5, hi - lo).toFixed(1)}%"></div></div>`;
    };
    const duelLine = (x, y, r) => `<div class="duel-line"><div class="duel-txt"><strong>${nm(x)}</strong> needs <strong class="duel-big">${hitsTxt(r.hits)}</strong> hits to destroy <strong>${nm(y)}</strong></div>${bar(r.hits, x)}</div>`;

    const side = (u, w, l) => `<div class="duel-card" data-fac="${u.f}">
${u.img ? `<img src="${u.img}" width="72" height="72" alt="" decoding="async">` : ''}
<div><div class="small muted">Unit ${l}</div><h2 class="duel-name"><a href="${u.url}">${nm(u)}</a></h2>
<div class="small">${esc(u.role)} · ${esc(u.fn)}</div><div class="small muted">Loadout: ${esc(w.n)}${u.after ? ' · stats after all research †' : ''}${u.disc ? ' · cost read with a discount ‡' : ''}</div></div></div>`;

    const winList = (k, u) => { const all = wins.filter((w) => w[0] === k).map((w) => w[1]); const dm = all.filter((x) => x.startsWith('dmg:')).map((x) => x.slice(4)); const l = all.filter((x) => !x.startsWith('dmg:')); const ni = l.findIndex((x) => x.startsWith('needs')); if (dm.length) l.splice(ni < 0 ? l.length : ni, 0, `does more damage per hit against ${dm.length > 1 ? dm.slice(0, -1).join(', ') + ' and ' + dm[dm.length - 1] : dm[0]}`); return `<li data-fac="${u.f}"><strong>${nm(u)}</strong> ${l.length ? esc(l.join(', ')) + '.' : 'is not ahead on any of these numbers.'}</li>`; };

    const inRow = (label, f) => `<tr><th scope="row">${label}</th><td class="n">${f(ab, A, B)}</td><td class="n">${f(ba, B, A)}</td></tr>`;
    const typeRows = [0, 1, 2].map((t) => { const x = hit(A, wA, B, t, armOn), y = hit(B, wB, A, t, armOn); return `<tr${t === B.tt || t === A.tt ? ' class="me"' : ''}><th scope="row">${TYPES[t]}</th><td class="n">${hitsTxt(x.hits)}${t === B.tt ? ' <span class="muted small">(our estimate for ' + nm(B) + ')</span>' : ''}</td><td class="n">${hitsTxt(y.hits)}${t === A.tt ? ' <span class="muted small">(our estimate for ' + nm(A) + ')</span>' : ''}</td></tr>`; }).join('');
    const notes = [A, B].some((u) => u.after) || [A, B].some((u) => u.disc)
      ? `<p class="small muted">${[A, B].some((u) => u.after) ? '† We only have this unit’s stats after all research, so the two sides may not be at the same stage. ' : ''}${[A, B].some((u) => u.disc) ? '‡ This cost was read with a discount, so the full cost is higher.' : ''}</p>` : '';

    return `<div class="duel-head">${side(A, wA, 'A')}<div class="duel-vs" aria-hidden="true">vs</div>${side(B, wB, 'B')}</div>
<section class="panel accent duel-res" aria-labelledby="h-duel" aria-live="polite">
<h2 id="h-duel">Hits to destroy the other squad (estimate)</h2>
${duelLine(A, B, ab)}${duelLine(B, A, ba)}
<p class="small" style="margin:8px 0 0">${verdict} This counts hits, not time: we do not have rate of fire, weapon range or speed yet, and those decide real fights.</p>
</section>
<section class="section" aria-labelledby="h-who"><h2 id="h-who">Who is better at what</h2>
<ul class="duel-wins">${winList('a', A)}${winList('b', B)}</ul>
<div class="table-wrap"><table class="duel-table"><thead><tr><th scope="col">Stat</th><th scope="col" class="n">${nm(A)}</th><th scope="col" class="n">${nm(B)}</th></tr></thead><tbody>${rows.join('')}
<tr><th scope="row">Speed and weapon range</th><td class="n muted" colspan="2">Not on the site yet. <a href="/missing/">See what is missing</a></td></tr></tbody></table></div>
<p class="small muted">▲ marks the better number. Damage is per hit, as a range, for the loadout picked above; ranges are compared by their middle. * Target type is our estimate from the unit’s role and Armour.${sameCur && !A.res ? ' Hit points per 100 R does not count Power.' : ''}${sameCur ? '' : ' Dominion and Requisition cannot be compared, so cost has no ▲.'}</p>${notes}
</section>
<section class="section" aria-labelledby="h-how"><h2 id="h-how">How the estimate is worked out</h2>
<p class="small">Hits to destroy = the target’s hit points ÷ the damage per hit that gets through. The fewest hits use the top of the damage range, the most hits use the bottom. ${armOn ? 'Armour and the Invulnerable save are applied with the <a href="/rules/#armour">Armour rule</a>.' : 'Armour and the Invulnerable save are switched off.'}</p>
<div class="table-wrap"><table class="duel-table"><thead><tr><th scope="col">Input</th><th scope="col" class="n">${nm(A)} hits ${nm(B)}</th><th scope="col" class="n">${nm(B)} hits ${nm(A)}</th></tr></thead><tbody>
${inRow('Target type (our estimate)', (r, x, y) => TYPES[y.tt])}
${inRow('Damage per hit against it', (r) => rng(r.d))}
${inRow('Target Armour vs attacker AP', (r, x, y) => `${num(y.arm)} vs ${num(x.ap)}`)}
${inRow('Armour cut', (r) => (armOn ? (r.cut ? `−${num(r.cut * 100)}%` : 'none (AP is equal or higher)') : 'off'))}
${inRow('Invulnerable save', (r) => (armOn ? `${num(r.inv * 100)}%` : 'off'))}
${inRow('Damage that gets through', (r) => rng(r.eff))}
${inRow('Target hit points', (r, x, y) => num(y.hp))}
${inRow('<strong>Hits to destroy</strong>', (r) => `<strong>${hitsTxt(r.hits)}</strong>`)}
</tbody></table></div>
<h3 style="margin:16px 0 6px">If the target type is different</h3>
<p class="small muted" style="margin:0 0 8px">The target type is our estimate from the unit’s role and Armour. Here are the hits for each type.</p>
<div class="table-wrap"><table class="duel-table"><thead><tr><th scope="col">Target counts as</th><th scope="col" class="n">${nm(A)} hits ${nm(B)}</th><th scope="col" class="n">${nm(B)} hits ${nm(A)}</th></tr></thead><tbody>${typeRows}</tbody></table></div>
</section>`;
  }

  const api = { render };
  globalThis.DowCompare = api;
  if (typeof document === 'undefined') return;

  // Browser: pickers, URL state, swap and copy link.
  const form = document.querySelector('[data-duel-form]');
  const out = document.querySelector('[data-duel-out]');
  const dataEl = document.getElementById('duel-data');
  if (!form || !out || !dataEl) return;
  const D = JSON.parse(dataEl.textContent);
  const byId = Object.fromEntries(D.units.map((u) => [u.id, u]));
  const q = new URLSearchParams(location.search);
  const s = {
    a: byId[q.get('a')] ? q.get('a') : D.def[0],
    b: byId[q.get('b')] ? q.get('b') : D.def[1],
    wa: +q.get('wa') || 0, wb: +q.get('wb') || 0, arm: q.get('arm') !== '0',
  };
  if (q.get('a') && !q.get('b') && s.a === s.b) s.b = D.def[0];
  const f = form.elements;
  const fillLo = (k) => {
    const u = byId[s[k]], sel = f['w' + k];
    sel.innerHTML = u.wg.map((w, i) => `<option value="${i}">${esc(w.n)}</option>`).join('');
    if (!u.wg[s['w' + k]]) s['w' + k] = 0;
    sel.value = String(s['w' + k]);
    sel.disabled = u.wg.length < 2;
    sel.closest('[data-fac]').dataset.fac = u.f;
  };
  const sync = () => {
    f.a.value = s.a; f.b.value = s.b; f.arm.checked = s.arm;
    fillLo('a'); fillLo('b');
    const p = new URLSearchParams({ a: s.a, b: s.b });
    if (s.wa) p.set('wa', s.wa);
    if (s.wb) p.set('wb', s.wb);
    if (!s.arm) p.set('arm', '0');
    history.replaceState(null, '', `${location.pathname}?${p}`);
    out.innerHTML = render(D, s);
    document.title = `${byId[s.a].n} vs ${byId[s.b].n} · Compare units · DoW IV Compendium`;
  };
  form.addEventListener('change', (e) => {
    const n = e.target.name;
    if (n === 'a' || n === 'b') { s[n] = e.target.value; s['w' + n] = 0; }
    if (n === 'wa' || n === 'wb') s[n] = +e.target.value;
    if (n === 'arm') s.arm = e.target.checked;
    sync();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.querySelector('[data-duel-swap]').addEventListener('click', () => {
    [s.a, s.b, s.wa, s.wb] = [s.b, s.a, s.wb, s.wa];
    sync();
  });
  const copy = form.querySelector('[data-duel-copy]');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); copy.textContent = 'Link copied'; }
    catch { copy.textContent = 'Copy the address bar'; }
    setTimeout(() => { copy.textContent = 'Copy link'; }, 2000);
  });
  form.hidden = false;
  document.querySelectorAll('[data-duel-nojs]').forEach((x) => x.remove());
  sync();
})();
