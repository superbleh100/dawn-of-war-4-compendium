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

  // The unit with the picked loadout: a loadout that is not the default adds its cost.
  function withLo(u, w) {
    const c = w && w.c;
    if (!c) return u;
    const add = (x, y) => (x == null ? x : x + y);
    return { ...u, req: add(u.req, c.req), pow: add(u.req == null ? u.pow : u.pow || 0, c.pow), res: add(u.res, c.res), lo: c };
  }
  const loCost = (c) => [c.req && `${num(c.req)} R`, c.res && `${num(c.res)} D`, c.pow && `${num(c.pow)} P`].filter(Boolean).join(' ');
  // A Commander is picked once per match, so it is never stepped like a squad.
  const maxN = (u) => (u.cmd ? 1 : 20);

  // Squad counts that spend about the same: Requisition when both use it, Dominion when both use it.
  function match(A, B) {
    const key = A.req != null && B.req != null ? 'req' : A.res != null && B.res != null ? 'res' : null;
    if (!key || !A[key] || !B[key]) return { n: [1, 1], key: null };
    let best = null;
    for (let n = 1; n <= Math.min(10, maxN(A)); n++) for (let m = 1; m <= Math.min(10, maxN(B)); m++) {
      const x = n * A[key], y = m * B[key], d = Math.abs(x - y) / Math.max(x, y);
      if (!best || d < best.d - 0.02 || (Math.abs(d - best.d) <= 0.02 && n + m < best.n + best.m)) best = { n, m, d };
    }
    return { n: [best.n, best.m], key };
  }
  // Volleys: every member of every squad hits once per volley, for the damage per hit.
  function volleys(r, att, na, def, nb) {
    const hp = def.hp * nb, firers = (att.models || 1) * na;
    const per = [r.eff[0] * firers, r.eff[1] * firers];
    return { hp, firers, per, v: [per[1] > 0 ? Math.ceil(hp / per[1]) : Infinity, per[0] > 0 ? Math.ceil(hp / per[0]) : Infinity] };
  }

  // One stat row. better: 'hi' (more is better), 'lo' (less is better) or null (no winner shown).
  function row(label, a, b, better, show = num, note = '') {
    let wa = false, wb = false;
    const ka = Array.isArray(a) ? mid(a) : a, kb = Array.isArray(b) ? mid(b) : b;
    if (better && ka != null && kb != null && ka !== kb) { const aWins = better === 'hi' ? ka > kb : ka < kb; wa = aWins; wb = !aWins; }
    const cell = (x, w) => `<td class="n${w ? ' duel-win' : ''}">${x == null ? '<span class="muted">—</span>' : esc(show(x))}${w ? ' <span class="duel-mk" aria-hidden="true">▲</span><span class="sr"> (better)</span>' : ''}</td>`;
    return { html: `<tr><th scope="row">${esc(label)}${note ? ` <span class="muted small">${esc(note)}</span>` : ''}</th>${cell(a, wa)}${cell(b, wb)}</tr>`, win: wa ? 'a' : wb ? 'b' : '' };
  }

  // The duel, both ways: shared by the verdict at the top and the details below.
  function duel(D, s) {
    const A0 = D.units.find((u) => u.id === s.a), B0 = D.units.find((u) => u.id === s.b);
    if (!A0 || !B0) return null;
    const wA = A0.wg[s.wa] || A0.wg[0], wB = B0.wg[s.wb] || B0.wg[0];
    const A = withLo(A0, wA), B = withLo(B0, wB);
    const armOn = s.arm !== false;
    const mt = match(A, B);
    const na = Math.min(maxN(A), s.na || mt.n[0]), nb = Math.min(maxN(B), s.nb || mt.n[1]);
    const nm = (u) => esc(u.n);
    const ab = hit(A, wA, B, B.tt, armOn), ba = hit(B, wB, A, A.tt, armOn);
    const va = volleys(ab, A, na, B, nb), vb = volleys(ba, B, nb, A, na);
    const aFirst = va.v[1] < vb.v[0], bFirst = vb.v[1] < va.v[0];
    const ma = va.v[0] === Infinity ? Infinity : mid(va.v.map((x) => (x === Infinity ? va.v[0] * 4 : x))), mb = vb.v[0] === Infinity ? Infinity : mid(vb.v.map((x) => (x === Infinity ? vb.v[0] * 4 : x)));
    const cur = mt.key === 'res' ? 'D' : 'R';
    const spendA = mt.key ? na * A[mt.key] : null, spendB = mt.key ? nb * B[mt.key] : null;
    const sq = (n, u) => `${n} × ${nm(u)}`;
    const at0 = !mt.key ? `At ${na} squad${na > 1 ? 's' : ''} against ${nb} (their costs cannot be matched)`
      : Math.abs(spendA - spendB) / Math.max(spendA, spendB) <= 0.05 ? `At about equal ${cur === 'D' ? 'Dominion' : 'Requisition'} (${num(spendA)} ${cur} against ${num(spendB)} ${cur})`
      : `At ${num(spendA)} ${cur} against ${num(spendB)} ${cur}`;
    const pA = na * (A.pow || 0), pB = nb * (B.pow || 0);
    const los = [[A, wA], [B, wB]].filter(([u]) => u.lo).map(([u, w]) => `${esc(w.n)} ${loCost(u.lo)}`);
    const at = at0 + (los.length ? `, loadout cost included (${los.join('; ')})` : '') + (mt.key === 'req' && pA !== pB ? `; Power is not matched (${num(pA)} P against ${num(pB)} P)` : '');
    const winner = aFirst ? A : bFirst ? B : ma < mb / 1.25 ? A : mb < ma / 1.25 ? B : null;
    const wn = winner === A ? na : nb, ln = winner === A ? nb : na, loser = winner === A ? B : A;
    const verdict = winner ? `${at}, <strong>${sq(wn, winner)}</strong> should ${aFirst || bFirst ? 'beat' : 'probably beat'} ${sq(ln, loser)}${aFirst || bFirst ? '' : ', but the ranges overlap'}.`
      : `${at}, ${sq(na, A)} against ${sq(nb, B)} is too close to call.`;
    return { A, B, wA, wB, armOn, mt, na, nb, ab, ba, va, vb, aFirst, bFirst, winner, verdict, at, sq };
  }

  // Hit points left: the middle of each damage range, both sides firing until one is destroyed.
  function hpLeft(d) {
    const { A, B, va, vb, winner } = d;
    const pa = mid(d.ab.eff) * va.firers, pb = mid(d.ba.eff) * vb.firers;
    const tA = pa > 0 ? va.hp / pa : Infinity, tB = pb > 0 ? vb.hp / pb : Infinity;
    if (tA === Infinity && tB === Infinity) return null;
    const w = winner || (tA <= tB ? A : B);
    const left = w === A ? (tB === Infinity ? 1 : Math.max(0, 1 - tA / tB)) : (tA === Infinity ? 1 : Math.max(0, 1 - tB / tA));
    // Fire-rate flip: how many times as often the other side must fire to win instead.
    // A's time to win is tA ÷ (A's rate), so the result turns when the rates differ by tA ÷ tB.
    const flip = w === A ? (tA === 0 ? Infinity : tB / tA) : (tB === 0 ? Infinity : tA / tB);
    return { w, left, a: w === A ? left : 0, b: w === B ? left : 0, vol: Math.ceil(Math.min(tA, tB)), flip };
  }
  // The flip ratio, rounded so it does not look more exact than the model.
  const times = (x) => (x < 10 ? (Math.round(x * 10) / 10).toFixed(1) : String(Math.round(x)));
  const NEAR = 1.5;

  // The answer first: who wins, how much is left, at what spend, and what the numbers are.
  function top(D, s) {
    const d = duel(D, s);
    if (!d) return '';
    const { A, B, na, nb, winner, at, sq } = d;
    const h = hpLeft(d);
    const pct = (x) => (x >= 0.995 ? 'all' : x > 0 && x < 0.05 ? 'almost none' : `about ${Math.round(x * 100)}%`);
    const lw = h && (h.w === A ? B : A), wq = h && sq(h.w === A ? na : nb, h.w), lq = h && sq(h.w === A ? nb : na, lw);
    const near = h && h.flip < NEAR;
    const flipTxt = !h ? '' : h.flip === Infinity ? `${lq} cannot damage ${wq} with this loadout, so rate of fire does not change who wins.`
      : `This assumes both sides fire at the same rate. ${lq} would win if they fired about ${times(h.flip)} times as often as ${wq}${near ? ', so the answer turns on rate of fire, which is not on the site yet' : ''}.`;
    const head = !h ? `Neither side can damage the other with these loadouts.`
      : near && winner ? `<strong>${sq(winner === A ? na : nb, winner)}</strong> should win at the same rate of fire, but only just.`
      : near ? `Too close to call: ${sq(na, A)} against ${sq(nb, B)}. At the middle of the damage ranges the last side standing is ${wq}, but the ranges overlap, so either side could win.`
      : winner ? `<strong>${sq(winner === A ? na : nb, winner)}</strong> should win, with ${pct(h.left)} of their hit points left.`
      : `Too close to call: ${sq(na, A)} against ${sq(nb, B)}. ${h.left > 0 ? `At the middle of the damage ranges the last side standing is ${sq(h.w === A ? na : nb, h.w)}, with ${pct(h.left)} of their hit points left` : 'At the middle of the damage ranges both sides are destroyed at about the same time'}, but the ranges overlap, so either side could win.`;
    const hpBar = (u, n, x) => `<div class="duel-hp" data-fac="${u.f}"><span class="duel-hp-n">${sq(n, u)}</span><div class="duel-track" aria-hidden="true"><div class="duel-lo" style="width:${(x * 100).toFixed(1)}%"></div></div><span class="duel-hp-v">${x <= 0 ? 'destroyed' : `${pct(x).replace('about ', '')} left`}</span></div>`;
    const after = [A, B].filter((u) => u.after);
    const stage = after.length === 1 ? ` ${esc(after[0].n)} stats are after all research; ${esc((after[0] === A ? B : A).n)} stats are base stats, so the result may lean their way.`
      : after.length === 2 ? ' Both units’ stats are after all research.' : '';
    return `<section class="panel accent duel-top" aria-labelledby="h-top" aria-live="polite">
<h2 id="h-top">Who should win</h2>
<p class="duel-verdict">${head}</p>
${h && !near ? hpBar(A, na, h.a) + hpBar(B, nb, h.b) : ''}
${h ? `<p class="duel-flip">${flipTxt}</p>` : ''}
<p class="small muted duel-top-note">${at}.${h ? ` Over about ${num(h.vol)} volley${h.vol === 1 ? '' : 's'}.` : ''}${stage} An estimate: <a href="#h-how">how it is worked out</a>.</p>
</section>`;
  }

  function render(D, s) {
    const d = duel(D, s);
    if (!d) return '<p>Pick two units.</p>';
    const { A, B, wA, wB, armOn, mt, na, nb, ab, ba, va, vb, aFirst, bFirst, sq } = d;
    const nm = (u) => esc(u.n);

    // Who is better at what.
    const rows = [], wins = [];
    const add = (r, what) => { rows.push(r.html); if (r.win && what) wins.push([r.win, what]); };
    const sameCur = !!A.res === !!B.res;
    const ln = A.lo || B.lo ? 'with loadout' : '';
    if (sameCur && !A.res) {
      add(row('Requisition', A.req, B.req, 'lo', (x) => `${num(x)} R`, ln), 'costs less Requisition');
      add(row('Power', A.req == null ? null : A.pow || 0, B.req == null ? null : B.pow || 0, 'lo', (x) => `${num(x)} P`, ln), 'costs less Power');
    } else if (sameCur) {
      add(row('Dominion', A.res, B.res, 'lo', (x) => `${num(x)} D`, ln), 'costs less Dominion');
    } else {
      const c = (u) => (u.res != null ? `${num(u.res)} D` : u.req != null ? `${num(u.req)} R · ${num(u.pow || 0)} P` : null);
      add(row('Cost', c(A), c(B), null, String, ln));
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

    if (aFirst || bFirst) wins.push([aFirst ? 'a' : 'b', `needs fewer volleys at ${mt.key ? 'this spend' : 'these counts'} (estimate)`]);
    const finite = [va.v, vb.v].flat().filter((x) => x !== Infinity);
    const top = Math.max(1, ...finite);
    const bar = (h, u) => {
      if (h[0] === Infinity) return '<div class="duel-track"><span class="small muted">No damage against this type</span></div>';
      const lo = (h[0] / top) * 100, hi = h[1] === Infinity ? 100 : (h[1] / top) * 100;
      return `<div class="duel-track" data-fac="${u.f}" aria-hidden="true"><div class="duel-lo" style="width:${lo.toFixed(1)}%"></div><div class="duel-hi" style="left:${lo.toFixed(1)}%;width:${Math.max(0.5, hi - lo).toFixed(1)}%"></div></div>`;
    };
    const duelLine = (x, nx, y, ny, r) => `<div class="duel-line"><div class="duel-txt"><strong>${sq(nx, x)}</strong> <span class="muted small">(${num(r.firers)} members)</span> need <strong class="duel-big">${hitsTxt(r.v)}</strong> volleys to destroy <strong>${sq(ny, y)}</strong></div>${bar(r.v, x)}</div>`;

    const side = (u, w, l) => `<div class="duel-card" data-fac="${u.f}">
${u.img ? `<img src="${u.img}" width="72" height="72" alt="" decoding="async">` : ''}
<div><div class="small muted">Unit ${l}</div><h2 class="duel-name"><a href="${u.url}">${nm(u)}</a></h2>
<div class="small">${esc(u.role)} · ${esc(u.fn)}</div><div class="small muted">Loadout: ${esc(w.n)}${u.lo ? ` (+${loCost(u.lo)})` : ''}${u.after ? ' · stats after all research †' : ''}${u.disc ? ' · cost read with a discount ‡' : ''}</div></div></div>`;

    const winList = (k, u) => { const all = wins.filter((w) => w[0] === k).map((w) => w[1]); const dm = all.filter((x) => x.startsWith('dmg:')).map((x) => x.slice(4)); const l = all.filter((x) => !x.startsWith('dmg:')); const ni = l.findIndex((x) => x.startsWith('needs')); if (dm.length) l.splice(ni < 0 ? l.length : ni, 0, `does more damage per hit against ${dm.length > 1 ? dm.slice(0, -1).join(', ') + ' and ' + dm[dm.length - 1] : dm[0]}`); return `<li data-fac="${u.f}"><strong>${nm(u)}</strong> ${l.length ? esc(l.join(', ')) + '.' : 'is not ahead on any of these numbers.'}</li>`; };

    const inRow = (label, f) => `<tr><th scope="row">${label}</th><td class="n">${f(ab, A, B)}</td><td class="n">${f(ba, B, A)}</td></tr>`;
    const typeRows = [0, 1, 2].map((t) => { const x = hit(A, wA, B, t, armOn), y = hit(B, wB, A, t, armOn); return `<tr${t === B.tt || t === A.tt ? ' class="me"' : ''}><th scope="row">${TYPES[t]}</th><td class="n">${hitsTxt(x.hits)}${t === B.tt ? ' <span class="muted small">(our estimate for ' + nm(B) + ')</span>' : ''}</td><td class="n">${hitsTxt(y.hits)}${t === A.tt ? ' <span class="muted small">(our estimate for ' + nm(A) + ')</span>' : ''}</td></tr>`; }).join('');
    const notes = [A, B].some((u) => u.after) || [A, B].some((u) => u.disc)
      ? `<p class="small muted">${[A, B].some((u) => u.after) ? '† We only have this unit’s stats after all research, so the two sides may not be at the same stage. ' : ''}${[A, B].some((u) => u.disc) ? '‡ This cost was read with a discount, so the full cost is higher.' : ''}</p>` : '';

    return `<div class="duel-head">${side(A, wA, 'A')}<div class="duel-vs" aria-hidden="true">vs</div>${side(B, wB, 'B')}</div>
<section class="panel duel-res" aria-labelledby="h-duel">
<h2 id="h-duel">Volleys to destroy (estimate)</h2>
${duelLine(A, na, B, nb, va)}${duelLine(B, nb, A, na, vb)}
<p class="small muted" style="margin:8px 0 0">An estimate, not a fight simulation. A volley is one hit from every member. It assumes both sides fire at the same rate (we do not have rate of fire), that the damage per hit is for each member (our data does not say whether it is per member or per squad), and that every member keeps firing to the end. Range, speed and abilities are not counted.</p>
</section>
<section class="section" aria-labelledby="h-who"><h2 id="h-who">Who is better at what</h2>
<ul class="duel-wins">${winList('a', A)}${winList('b', B)}</ul>
<div class="table-wrap"><table class="duel-table"><thead><tr><th scope="col">Stat</th><th scope="col" class="n">${nm(A)}</th><th scope="col" class="n">${nm(B)}</th></tr></thead><tbody>${rows.join('')}
<tr><th scope="row">Speed and weapon range</th><td class="n muted" colspan="2">Not on the site yet. <a href="/missing/">See what is missing</a></td></tr></tbody></table></div>
<p class="small muted">▲ marks the better number. Damage is per hit, as a range, for the loadout picked above; ranges are compared by their middle. * Target type is our estimate from the unit’s role and Armour.${sameCur && !A.res ? ' Hit points per 100 R does not count Power.' : ''}${sameCur ? '' : ' Dominion and Requisition cannot be compared, so cost has no ▲.'}</p>${notes}
</section>
<section class="section" aria-labelledby="h-how"><h2 id="h-how">How the estimate is worked out</h2>
<p class="small">Hits to destroy = the target’s hit points ÷ the damage per hit that gets through. Volleys = all targets’ hit points ÷ (damage that gets through × members firing). The fewest hits use the top of the damage range, the most hits use the bottom. The rate of fire that turns the result is one side’s volleys to win ÷ the other side’s, at the middle of the damage ranges; when it is under 1.5 we do not give hit points left. ${armOn ? 'Armour and the Invulnerable save are applied with the <a href="/rules/#armour">Armour rule</a>.' : 'Armour and the Invulnerable save are switched off.'}</p>
<div class="table-wrap"><table class="duel-table"><thead><tr><th scope="col">Input</th><th scope="col" class="n">${nm(A)} hits ${nm(B)}</th><th scope="col" class="n">${nm(B)} hits ${nm(A)}</th></tr></thead><tbody>
${inRow('Target type (our estimate)', (r, x, y) => TYPES[y.tt])}
${inRow('Damage per hit against it', (r) => rng(r.d))}
${inRow('Target Armour vs attacker AP', (r, x, y) => `${num(y.arm)} vs ${num(x.ap)}`)}
${inRow('Armour cut', (r) => (armOn ? (r.cut ? `−${num(r.cut * 100)}%` : 'none (AP is equal or higher)') : 'off'))}
${inRow('Invulnerable save', (r) => (armOn ? `${num(r.inv * 100)}%` : 'off'))}
${inRow('Damage that gets through', (r) => rng(r.eff))}
${inRow('Target hit points', (r, x, y) => num(y.hp))}
${inRow('Hits to destroy one squad', (r) => hitsTxt(r.hits))}
${inRow('Members firing (members × squads)', (r, x) => { const v = x === A ? va : vb; return `${num(x.models)} × ${x === A ? na : nb} = ${num(v.firers)}`; })}
${inRow('Target hit points (hit points × squads)', (r, x, y) => { const v = x === A ? va : vb; return `${num(y.hp)} × ${y === A ? na : nb} = ${num(v.hp)}`; })}
${inRow('<strong>Volleys to destroy</strong>', (r, x) => `<strong>${hitsTxt((x === A ? va : vb).v)}</strong>`)}
</tbody></table></div>
<h3 style="margin:16px 0 6px">If the target type is different</h3>
<p class="small muted" style="margin:0 0 8px">The target type is our estimate from the unit’s role and Armour. Here are the hits for each type.</p>
<div class="table-wrap"><table class="duel-table"><thead><tr><th scope="col">Target counts as</th><th scope="col" class="n">${nm(A)} hits ${nm(B)}</th><th scope="col" class="n">${nm(B)} hits ${nm(A)}</th></tr></thead><tbody>${typeRows}</tbody></table></div>
</section>`;
  }

  const api = { render, top, match, withLo, maxN };
  globalThis.DowCompare = api;
  if (typeof document === 'undefined') return;

  // Browser: pickers, URL state, swap and copy link.
  const form = document.querySelector('[data-duel-form]');
  const out = document.querySelector('[data-duel-out]');
  const topEl = document.querySelector('[data-duel-top]');
  const dataEl = document.getElementById('duel-data');
  if (!form || !out || !dataEl) return;
  const D = JSON.parse(dataEl.textContent);
  const byId = Object.fromEntries(D.units.map((u) => [u.id, u]));
  const q = new URLSearchParams(location.search);
  const s = {
    a: byId[q.get('a')] ? q.get('a') : D.def[0],
    b: byId[q.get('b')] ? q.get('b') : D.def[1],
    wa: +q.get('wa') || 0, wb: +q.get('wb') || 0, arm: q.get('arm') !== '0',
    na: Math.min(20, Math.max(0, Math.round(+q.get('na') || 0))), nb: Math.min(20, Math.max(0, Math.round(+q.get('nb') || 0))),
  };
  const lo = (k) => { const u = byId[s[k]]; return withLo(u, u.wg[s['w' + k]] || u.wg[0]); };
  const rematch = () => { const m = match(lo('a'), lo('b')).n; [s.na, s.nb] = m; };
  if (!s.na || !s.nb) rematch();
  const cap = () => { s.na = Math.min(s.na, maxN(byId[s.a])); s.nb = Math.min(s.nb, maxN(byId[s.b])); };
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
    fillLo('a'); fillLo('b'); cap();
    f.a.value = s.a; f.b.value = s.b; f.arm.checked = s.arm; f.na.value = s.na; f.nb.value = s.nb;
    ['a', 'b'].forEach((k) => {
      const m = maxN(byId[s[k]]), inp = f['n' + k];
      inp.max = String(m); inp.readOnly = m === 1;
      form.querySelectorAll(`[data-step="n${k}"]`).forEach((b) => { b.disabled = m === 1; });
      inp.title = m === 1 ? 'A Commander is picked once per match' : '';
    });
    const p = new URLSearchParams({ a: s.a, b: s.b, na: s.na, nb: s.nb });
    if (s.wa) p.set('wa', s.wa);
    if (s.wb) p.set('wb', s.wb);
    if (!s.arm) p.set('arm', '0');
    history.replaceState(null, '', `${location.pathname}?${p}`);
    out.innerHTML = render(D, s);
    if (topEl) topEl.innerHTML = top(D, s);
    document.title = `${byId[s.a].n} vs ${byId[s.b].n} · Compare units · DoW IV Compendium`;
  };
  form.addEventListener('change', (e) => {
    const n = e.target.name;
    if (n === 'a' || n === 'b') { s[n] = e.target.value; s['w' + n] = 0; rematch(); }
    if (n === 'na' || n === 'nb') s[n] = Math.min(20, Math.max(1, Math.round(+e.target.value) || 1));
    if (n === 'wa' || n === 'wb') { s[n] = +e.target.value; rematch(); }
    if (n === 'arm') s.arm = e.target.checked;
    sync();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.querySelector('[data-duel-swap]').addEventListener('click', () => {
    [s.a, s.b, s.wa, s.wb, s.na, s.nb] = [s.b, s.a, s.wb, s.wa, s.nb, s.na];
    sync();
  });
  form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.step;
    s[k] = Math.min(maxN(byId[s[k.slice(1)]]), Math.max(1, s[k] + +b.dataset.d));
    sync();
  }));
  form.querySelector('[data-duel-match]').addEventListener('click', () => { rematch(); sync(); });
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
