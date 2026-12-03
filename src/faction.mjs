import { esc, v, srcText, srcLink, cost, swapText, tile, tag, fmt } from './lib.mjs';

// Which upgrade a unit needs (from the building upgrade tooltips).
export const NEEDS_UPGRADE = {
  'eliminator-squad': 'chapel-barracks',
  'invictor-tactical-warsuit': 'chapel-barracks',
  'terminator-squad': 'sanctum',
  'gladiator-reaper': 'armoury',
  'repulsor-executioner': 'armoury',
  'redemptor-dreadnought': 'sanctum',
};

// The upgrade a unit needs, and the building that has it.
export const needsUp = (m, id) => { const nb = m.B[NEEDS_UPGRADE[id]]; return nb && nb.text.upgrade ? { b: nb, up: nb.text.upgrade } : null; };
// HP research: [research id, flat HP, percent].
const HP_RESEARCH = { 'reinforced-bulwarks': [1000, 10] };

const INFANTRY = ['intercessor-squad', 'assault-intercessor-squad', 'infiltrator-squad', 'outrider-squad', 'eliminator-squad', 'bladeguard-veteran-squad', 'eradicator-squad', 'terminator-squad', 'captain'];
// Which research changes which unit (from the research tooltips).
export const RESEARCH_APPLIES = {
  'take-and-hold': INFANTRY,
  'terrifying-efficiency': ['bladeguard-veteran-squad', 'eradicator-squad', 'terminator-squad'],
  'fury-of-the-first-company': ['terminator-squad'],
  'reinforced-bulwarks': ['redemptor-dreadnought', 'gladiator-reaper', 'repulsor-executioner'],
  'armoured-wrath': ['redemptor-dreadnought', 'gladiator-reaper', 'repulsor-executioner'],
  'armoured-spearhead': ['redemptor-dreadnought', 'gladiator-reaper', 'repulsor-executioner'],
  'not-one-backwards-step': '*',
  'lightning-deployment': '*',
};

export const TYPES = [['light', 'Light'], ['heavy', 'Heavy'], ['vehicle', 'Vehicle'], ['structure', 'Structure']];

export function model(sm, content) {
  const units = sm.units.map((u) => ({ ...u, text: content.units[u.id] || {}, url: `/factions/space-marines/units/${u.id}/` }));
  const buildings = sm.buildings.map((b) => ({ ...b, text: content.buildings[b.id] || {}, url: `/factions/space-marines/buildings/${b.id}/` }));
  const research = sm.research.map((r) => ({ ...r, text: content.research[r.id] || {}, url: `/factions/space-marines/research/${r.id}/` }));
  const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
  return { units, buildings, research, U: byId(units), B: byId(buildings), R: byId(research) };
}

const statusNote = (missing) => (missing.length ? `<p class="small muted">Not recorded yet: ${esc(missing.join(', '))}.</p>` : '');

/* ---------- Faction page ---------- */
export function factionPage(m, content) {
  const groups = ['Headquarters', 'Production', 'Utility', 'Defence'];
  const bcard = (b) => {
    const units = m.units.filter((u) => u.built_at === b.id);
    const res = m.research.filter((r) => r.building === b.id);
    const hp = v(b.stats_base?.hp), arm = v(b.stats_base?.armour);
    const up = b.text.upgrade;
    return `<article class="card bcard">
<div class="top"><h3><a href="${b.url}">${esc(b.name)}</a></h3><span class="meta">${esc(cost(b.cost) || 'Cost not recorded')} ${cost(b.cost) ? srcLink(srcText(b.cost.requisition)) : ''}</span></div>
<p class="small" style="margin:0;color:var(--text-2)">${esc(b.text.about || '')}</p>
<div class="meta">${hp != null ? `HP ${fmt(hp)} · Armour ${arm} ${srcLink(srcText(b.stats_base.hp))}` : 'HP and Armour not recorded'}${b.stats_upgraded ? ` · upgraded: HP ${fmt(v(b.stats_upgraded.hp))} · Armour ${v(b.stats_upgraded.armour)} ${srcLink(srcText(b.stats_upgraded.hp))}` : ''}</div>
${units.length ? `<div class="chips"><span class="sr">Builds: </span>${units.map((u) => `<a href="${u.url}"${NEEDS_UPGRADE[u.id] ? ' class="lk" title="Needs the building upgrade"' : ''}>${esc(u.name)}${NEEDS_UPGRADE[u.id] ? ' ★' : ''}</a>`).join('')}</div>` : ''}
${up ? `<div class="upbox"><strong>Upgrade: ${esc(up.name)}</strong> · <span class="mono small">${esc(up.cost)}</span><br><span class="small" style="color:var(--text-2)">Unlocks ${esc(up.unlocks)}.</span></div>` : ''}
${res.length ? `<ul class="plain small">${res.map((r) => `<li><a href="${r.url}">${esc(r.name)}</a>${r.text.needs ? ' ★' : ''} <span class="muted">· ${esc(r.text.effect || '')}</span></li>`).join('')}</ul>` : ''}
</article>`;
  };
  const rows = m.units.map((u) => {
    const s = u.stats_base || {};
    const b = m.B[u.built_at];
    const cell = (x, sort) => (x == null ? `<td class="n muted" data-v="">—</td>` : `<td class="n" data-v="${sort ?? x}">${fmt(x)}</td>`);
    return `<tr><td><a href="${u.url}">${esc(u.name)}</a></td><td>${esc(u.role)}</td><td>${b ? `<a href="${b.url}">${esc(b.name)}</a>${NEEDS_UPGRADE[u.id] ? ' ★' : ''}` : '<span class="muted">Not recorded</span>'}</td>${cell(v(u.cost?.requisition))}${cell(v(u.cost?.power) ?? (v(u.cost?.requisition) != null ? 0 : null))}${cell(v(s.hp))}${cell(v(s.models))}${cell(v(s.armour))}${cell(v(s.armour_penetration))}<td>${srcLink(srcText(s.hp))}</td></tr>`;
  });
  // Tech tree: one lane per building. Building → what it makes now → its upgrade → what the upgrade unlocks.
  const chip = (x, kind) => `<a href="${x.url}" class="tt-${kind}">${esc(x.name)}</a>`;
  const lanes = m.buildings.map((b) => {
    const up = b.text.upgrade;
    const upNames = m.buildings.map((x) => x.text.upgrade?.name).filter(Boolean);
    const made = [...m.units.filter((u) => u.built_at === b.id && !NEEDS_UPGRADE[u.id]), ...m.units.filter((u) => u.built_at === b.id && NEEDS_UPGRADE[u.id] && NEEDS_UPGRADE[u.id] !== b.id).map((u) => ({ ...u, name: `${u.name} (after ${m.B[NEEDS_UPGRADE[u.id]].text.upgrade.name})` }))];
    const resNow = m.research.filter((r) => r.building === b.id && !upNames.includes(r.text.needs)).map((r) => (r.text.needs ? { ...r, name: `${r.name} (needs ${r.text.needs.toLowerCase()})` } : r));
    const locked = m.units.filter((u) => NEEDS_UPGRADE[u.id] === b.id);
    const resUp = up ? m.research.filter((r) => r.text.needs === up.name) : [];
    const list = (us, rs) => (us.length || rs.length ? `<div class="chips">${us.map((u) => chip(u, 'u')).join('')}${rs.map((r) => chip(r, 'r')).join('')}</div>` : '<span class="small muted">Makes no units or research</span>');
    return `<div class="tt-lane"><div class="tt-node"><a href="${b.url}"><strong>${esc(b.name)}</strong></a><span class="small muted">${esc(cost(b.cost) || (b.id === 'chapter-keep' ? 'You start with it' : 'Cost not recorded'))}</span></div>
<div class="tt-out">${list(made, resNow)}</div>
${up ? `<div class="tt-node up"><strong>${esc(up.name)}</strong><span class="small muted">Upgrade · ${esc(up.cost)}</span></div><div class="tt-out">${!locked.length && !resUp.length ? `<span class="small" style="color:var(--text-2)">${esc(up.unlocks)}</span>` : list(locked.map((u) => (u.built_at === b.id ? u : { ...u, name: `${u.name} (at the ${m.B[u.built_at].name})` })), resUp)}</div>` : '<div class="tt-node none" aria-hidden="true"></div><div></div>'}</div>`;
  }).join('');
  const tree = `<section class="section" id="tech" aria-labelledby="h-t"><h2 id="h-t">Tech tree</h2>
<p class="small muted">Each row is one building. Left: what it makes straight away. Right: what its upgrade unlocks. <span class="tt-key"><i class="u"></i>Unit</span> <span class="tt-key"><i class="r"></i>Research</span></p>
<div class="tt" role="list">${lanes}</div></section>`;
  const cmd = content.faction.commanders;
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/factions/">Factions</a> / Space Marines</nav>
<div class="eyebrow">Faction</div>
<h1>${esc(content.faction.name)}</h1>
<p class="lead">${esc(content.faction.about)}</p>
<nav class="tabs" aria-label="On this page" style="margin:18px 0 28px"><a class="tab" href="#tech" style="text-decoration:none;color:inherit">Tech tree</a><a class="tab" href="#buildings" style="text-decoration:none;color:inherit">Buildings</a><a class="tab" href="#units" style="text-decoration:none;color:inherit">Units</a><a class="tab" href="#research" style="text-decoration:none;color:inherit">Research</a><a class="tab" href="#stratagems" style="text-decoration:none;color:inherit">Stratagems</a></nav>

${tree}
<section class="section" id="buildings" aria-labelledby="h-b">
<h2 id="h-b">Buildings</h2>
<p class="small muted">Each building, what it makes, its upgrade and its research. ★ = needs an upgrade first (see the unit or research page).</p>
${groups.map((g) => `<div class="bgroup"><h3>${g}</h3><div class="grid" style="--min:330px">${m.buildings.filter((b) => b.text.group === g).map(bcard).join('')}</div></div>`).join('')}
${statusNote(content.faction.not_recorded_buildings)}
</section>

<section class="section" id="units" aria-labelledby="h-u">
<h2 id="h-u">Units</h2>
<p class="small muted">Base stats, before research. Click a column to sort. — = not recorded yet.</p>
<div class="table-wrap"><table data-sort>
<thead><tr><th aria-sort="none"><button type="button">Unit</button></th><th aria-sort="none"><button type="button">Role</button></th><th aria-sort="none"><button type="button">Built at</button></th><th class="n" aria-sort="none"><button type="button">Req.</button></th><th class="n" aria-sort="none"><button type="button">Power</button></th><th class="n" aria-sort="none"><button type="button">HP</button></th><th class="n" aria-sort="none"><button type="button">Models</button></th><th class="n" aria-sort="none"><button type="button">Armour</button></th><th class="n" aria-sort="none"><button type="button">AP</button></th><th>Source</th></tr></thead>
<tbody>${rows.join('')}</tbody></table></div>
${statusNote(content.faction.not_recorded_units)}
</section>

<section class="section" id="research" aria-labelledby="h-r">
<h2 id="h-r">Research</h2>
<div class="table-wrap"><table><thead><tr><th>Research</th><th>Building</th><th>Effect</th><th class="n">Time</th><th>Source</th></tr></thead><tbody>
${m.research.map((r) => `<tr><td><a href="${r.url}">${esc(r.name)}</a></td><td><a href="${m.B[r.building].url}">${esc(m.B[r.building].name)}</a></td><td style="color:var(--text-2)">${esc(r.text.effect || '')}${r.text.needs ? ` <span class="muted">Needs: ${esc(r.text.needs)}.</span>` : ''}</td><td class="n">${v(r.time_s)} s</td><td>${srcLink(srcText(r.time_s))}</td></tr>`).join('')}
</tbody></table></div>
<p class="small muted">Research cost in Requisition and Power was not shown on screen.</p>
</section>
<section class="section" id="stratagems" aria-labelledby="h-s">
<h2 id="h-s">Stratagems</h2>
<div class="panel gap"><p style="margin:0 0 8px;color:var(--text-2)">Stratagems are strong one-off powers on keys F1 to F3, paid for with Command Points. The Commander you choose decides which three you get.</p>
<p class="small" style="margin:0">Commanders: ${cmd.map((c) => c.recorded ? `<a href="/factions/space-marines/units/${c.id}/">${esc(c.name)}</a>` : esc(c.name)).join(', ')}. <span class="muted">The stratagems of each Commander are not recorded yet.</span></p></div>
</section>`;
  return body;
}

/* ---------- Unit page ---------- */
export function unitPage(m, u) {
  const s = u.stats_base || {}, a = u.stats_after_all_research || {};
  const b = m.B[u.built_at];
  const hasAfter = a.hp && v(a.hp) !== v(s.hp);
  const hpB = v(s.hp), hpA = v(a.hp);
  const hpTile = `<div class="tile"><div class="l">Hit points</div><div class="v" data-sv data-b="${fmt(hpB)}" data-a="${fmt(hpA ?? hpB)}">${fmt(hpB)}</div><div class="s" data-sv data-b="${esc(srcText(s.hp))}" data-a="${esc(srcText(a.hp) || srcText(s.hp))}">${srcLink(srcText(s.hp))}</div></div>`;
  const tiles = [
    tile('Requisition', fmt(v(u.cost?.requisition)), srcText(u.cost?.requisition)),
    tile('Power', v(u.cost?.power) != null ? fmt(v(u.cost.power)) : u.cost?.requisition ? '0' : null, srcText(u.cost?.power) || srcText(u.cost?.requisition)),
    tile('Build time', v(u.cost?.time_s) != null ? `${v(u.cost.time_s)} s` : null, srcText(u.cost?.time_s)),
    tile('Upkeep', v(u.supply_per_min) != null ? `${v(u.supply_per_min)}<span class="small"> R/min</span>` : null, srcText(u.supply_per_min)),
    hpTile,
    tile('Models', fmt(v(s.models)), srcText(s.models)),
    tile('Armour', fmt(v(s.armour)), srcText(s.armour)),
    tile('Armour pen.', fmt(v(s.armour_penetration)), srcText(s.armour_penetration)),
    s.invulnerable_save_pct ? tile('Invuln. save', `${v(s.invulnerable_save_pct)}%`, srcText(s.invulnerable_save_pct)) : '',
  ].join('');

  const wg = (u.wargear || []).filter((w) => w.damage);
  const wgData = wg.map((w) => ({
    id: w.id, name: w.name_confidence === 'GUESS' ? (w.default ? 'Default weapons' : 'Other weapons') : w.name.replace(/ \(name not recorded\)/, ''), likely: w.name_confidence === 'GUESS' ? w.name.replace(/ \(GUESS name\)/, '') : '', note: w.note || '', def: w.default,
    swap: swapText(w.swap_cost), src: srcText(Object.values(w.damage)[0]),
    d: TYPES.map(([k]) => [v(w.damage[k]).min, v(w.damage[k]).max]),
  }));
  const max = Math.max(1, ...wgData.flatMap((w) => w.d.map((x) => x[1])));
  const scale = Math.ceil(max / 50) * 50;
  const wargear = wgData.length ? `<section aria-labelledby="h-wg">
<h2 id="h-wg">Wargear and damage</h2>
<p class="small muted">Damage for one hit, as a range, against each target type. ${wgData.length > 1 ? 'Pick a loadout. The grey bar shows another loadout so you can compare.' : ''}</p>
${wgData.length > 1 ? `<div class="tabs" role="group" aria-label="Loadout" data-lo-tabs>${wgData.map((w, i) => `<button class="tab" type="button" aria-pressed="${i === 0}" data-lo="${i}">${esc(w.name)}</button>`).join('')}</div>
${wgData.length > 2 ? `<div class="filters" role="group" aria-label="Compare with" data-cmp-tabs><span class="small muted">Compare with</span>${wgData.map((w, i) => `<button class="chip" type="button" aria-pressed="${i === 1}" data-cmp="${i}"${i === 0 ? ' hidden' : ''}>${esc(w.name)}</button>`).join('')}</div>` : ''}` : ''}
<div class="panel" data-wargear data-scale="${scale}">
${renderLoadout(wgData, 0, wgData.length > 1 ? 1 : -1, scale)}
</div>
<script type="application/json" data-wargear-json>${JSON.stringify(wgData).replace(/</g, '\\u003c')}</script>
</section>` : `<section class="panel gap"><h2>Wargear and damage</h2><p class="muted" style="margin:0">Not recorded yet.</p></section>`;

  const passives = u.text.passives || [], abil = u.text.abilities || [];
  const extra = passives.length || abil.length ? `<section aria-labelledby="h-ab"><h2 id="h-ab">Abilities and upgrades</h2><div class="grid" style="--min:240px">
${passives.map((p) => `<div class="card"><div class="meta">Passive upgrade</div><h3>${esc(p.name)}</h3><p class="small" style="color:var(--text-2);margin:0 0 6px">${esc(p.about)}</p><div class="meta">${esc(p.cost)} · ${srcLink(p.src)}</div></div>`).join('')}
${abil.map((p) => `<div class="card"><div class="meta">Ability</div><h3>${esc(p.name)}</h3><p class="small" style="color:var(--text-2);margin:0 0 6px">${esc(p.about)}</p><div class="meta">${srcLink(p.src)}</div></div>`).join('')}
</div><p class="small muted" style="margin-top:8px">Cooldowns, energy and range are not shown in the tooltips.</p></section>` : '';

  const arm = v(s.armour);
  const armourBox = arm != null ? `<section class="panel" aria-labelledby="h-ar"><h2 id="h-ar" style="font-size:22px">Armour ${arm} means</h2>
<p class="small" style="color:var(--text-2)">Each point of Armour above the attacker's AP cuts damage by 8%. Attacks against it:</p>
<ul class="plain small">${[...new Set([1, Math.ceil(arm / 2), arm])].map((ap) => `<li>AP ${ap}: ${arm - ap > 0 ? `takes <strong>${(arm - ap) * 8}% less</strong> damage` : 'does <strong>full</strong> damage'}</li>`).join('')}</ul>
<p class="small" style="margin:8px 0 0"><a href="/rules/#armour">Try the Armour calculator</a></p></section>` : '';

  const res = m.research.filter((r) => RESEARCH_APPLIES[r.id] === '*' || (RESEARCH_APPLIES[r.id] || []).includes(u.id));
  const resBox = res.length ? `<section class="panel" aria-labelledby="h-rs"><h2 id="h-rs" style="font-size:22px">Research that changes it</h2><ul class="plain small">${res.map((r) => `<li><a href="${r.url}">${esc(r.name)}</a><br><span class="muted">${esc(r.text.effect)}</span></li>`).join('')}</ul></section>` : '';

  const nu = needsUp(m, u.id);
  const up = nu?.up;
  const how = `<section class="panel" aria-labelledby="h-how"><h2 id="h-how" style="font-size:22px">How to get it</h2>
${b ? `<ol class="steps small"><li>Build the <a href="${b.url}">${esc(b.name)}</a>${b.id === 'chapter-keep' ? ' (you start with it)' : ''}.</li>${up ? (nu.b.id === b.id ? `<li>Buy its upgrade, ${esc(up.name)} (${esc(up.cost)}) ${srcLink(up.src)}.</li>` : `<li>Build the <a href="${nu.b.url}">${esc(nu.b.name)}</a> and buy its upgrade, ${esc(up.name)} (${esc(up.cost)}) ${srcLink(up.src)}.</li>`) : ''}<li>Train the ${esc(u.name)} there.</li></ol>` : '<p class="small muted" style="margin:0">Its building was not recorded yet.</p>'}</section>`;

  // HP breakdown.
  let hpBox = '';
  if (hasAfter) {
    const hr = res.filter((r) => HP_RESEARCH[r.id]);
    let lo = hpB, hi = hpB;
    const lines = hr.map((r) => { const [flat, pc] = HP_RESEARCH[r.id]; const k = 1 + pc / 100; const a1 = Math.round(lo * k + flat), a2 = Math.round((hi + flat) * k); lo = Math.min(a1, a2); hi = Math.max(a1, a2); return `<li><a href="${r.url}">${esc(r.name)}</a>: +${fmt(flat)} HP and +${pc}% HP → ${fmt(lo)} to ${fmt(hi)} <span class="muted">(calculated; the game does not say which comes first)</span></li>`; });
    const inRange = hpA >= lo && hpA <= hi;
    hpBox = `<section class="panel hpbox" aria-labelledby="h-hp"><h2 id="h-hp" style="font-size:20px">Why HP goes from ${fmt(hpB)} to ${fmt(hpA)}</h2>
<ul class="plain small"><li>Base HP: <strong>${fmt(hpB)}</strong> ${srcLink(srcText(s.hp))}</li>${lines.join('')}${inRange ? '' : `<li><span class="tag inf">Open question</span> <span class="muted">${hr.length ? `The game number is ${hpA < lo ? 'lower' : 'higher'} than the research alone gives. We will check this in game.` : 'No research we recorded adds HP to this unit. We will check what causes the change in game.'} ${(() => { const k = hpA / hpB; return Math.abs(k * 100 - Math.round(k * 100)) < 0.01 ? `The after value is exactly ${fmt(hpB)} × ${(Math.round(k * 100) / 100).toFixed(2)}, so a percent bonus such as veterancy may cause it (guess).` : ''; })()}</span></li>`}<li>Game shows after all research: <strong>${fmt(hpA)}</strong> ${srcLink(srcText(a.hp) || srcText(s.hp))}</li></ul></section>`;
  }

  // Best target type, from the default loadout.
  const d0 = wgData.find((w) => w.def) || wgData[0];
  let best = '';
  if (d0) {
    const mids = d0.d.map(([x, y]) => (x + y) / 2);
    const k = mids.indexOf(Math.max(...mids)), lo = mids.indexOf(Math.min(...mids));
    best = `<p class="small" style="margin:0 0 6px">With <strong>${esc(d0.name)}</strong> it is best against <strong>${TYPES[k][1]}</strong> targets (middle ${Math.round(mids[k])} per hit) and weakest against <strong>${TYPES[lo][1]}</strong> (middle ${Math.round(mids[lo])}). ${srcLink(d0.src)}</p>`;
  }
  const myAp = v(s.armour_penetration);
  let apLine = '';
  if (myAp != null) {
    const others = m.units.filter((x) => x.id !== u.id && v(x.stats_base?.armour) != null);
    const full = others.filter((x) => v(x.stats_base.armour) <= myAp);
    const top = others.reduce((p, x) => (v(x.stats_base.armour) > v(p.stats_base.armour) ? x : p), others[0]);
    const g = v(top.stats_base.armour) - myAp;
    apLine = `<p class="small" style="margin:0">Its AP ${myAp} does full damage to ${full.length} of ${others.length} other Space Marine units. Against the <a href="${top.url}">${esc(top.name)}</a> (Armour ${v(top.stats_base.armour)}) it does ${g > 0 ? `${g * 8}% less` : 'full'} damage. <span class="muted">(calculation from the Armour rule)</span></p>`;
  }
  const bestBox = best || apLine ? `<section class="panel" aria-labelledby="h-be"><h2 id="h-be" style="font-size:20px">What it is good against</h2>${best}${apLine}</section>` : '';

  // Similar units: same class (infantry or vehicle).
  const isInf = (x) => INFANTRY.includes(x.id);
  const sim = m.units.filter((x) => isInf(x) === isInf(u));
  const sc = (x) => (x == null ? '<td class="n muted" data-v="">—</td>' : `<td class="n" data-v="${x}">${fmt(x)}</td>`);
  const th = (l, n) => `<th${n ? ' class="n"' : ''} aria-sort="none"><button type="button">${l}</button></th>`;
  const simBox = `<section aria-labelledby="h-sim"><h2 id="h-sim">Compared with similar units</h2><p class="small muted">Other Space Marine ${isInf(u) ? 'infantry' : 'vehicles and walkers'}, base stats. Click a column to sort.</p><div class="table-wrap"><table data-sort><thead><tr>${th('Unit')}${th('Req.', 1)}${th('Power', 1)}${th('HP', 1)}${th('Armour', 1)}${th('AP', 1)}</tr></thead><tbody>${sim.map((x) => `<tr${x.id === u.id ? ' class="me"' : ''}><td>${x.id === u.id ? `<strong>${esc(x.name)}</strong> <span class="muted small">(this unit)</span>` : `<a href="${x.url}">${esc(x.name)}</a>`}</td>${sc(v(x.cost?.requisition))}${sc(v(x.cost?.power) ?? (v(x.cost?.requisition) != null ? 0 : null))}${sc(v(x.stats_base?.hp))}${sc(v(x.stats_base?.armour))}${sc(v(x.stats_base?.armour_penetration))}</tr>`).join('')}</tbody></table></div></section>`;

  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/factions/space-marines/">Space Marines</a> / <a href="/factions/space-marines/#units">Units</a> / ${esc(u.name)}</nav>
<div class="title-row"><div>
<div class="eyebrow">${esc(u.role)}${b ? ' · ' + esc(b.name) : ''}</div>
<h1>${esc(u.name)}</h1>
<p class="lead" style="margin:0">${esc(u.text.about || '')}</p>
</div>
${hasAfter ? `<div class="seg" role="group" aria-label="Hit points view" data-sv-toggle><span class="small muted" style="padding:0 8px;align-self:center">HP</span><button type="button" aria-pressed="true" data-mode="b">Base</button><button type="button" aria-pressed="false" data-mode="a">After all research</button></div>` : ''}
</div>
<section class="tiles" aria-label="Cost and core stats">${tiles}</section>
<p class="small muted" style="margin:-16px 0 24px">Not recorded yet: speed, weapon range and sight range.</p>
${hpBox}
<div class="cols"><div class="main">${wargear}${bestBox}${extra}${simBox}</div>
<aside class="side">${armourBox}${resBox}${how}</aside></div>`;
}

// Same markup is made in the browser by site.js when the loadout changes.
export function renderLoadout(W, i, j, scale) {
  const c = W[i], o = j >= 0 ? W[j] : null;
  const pct = (x) => ((x / scale) * 100).toFixed(1);
  const rows = TYPES.map(([, label], k) => {
    const [a, b] = c.d[k];
    let delta = '';
    if (o) {
      const diff = Math.round((a + b) / 2 - (o.d[k][0] + o.d[k][1]) / 2);
      delta = `<span class="delta ${diff >= 0 ? 'up' : 'down'}" title="Change in the middle value against ${esc(o.name)}">${diff >= 0 ? '+' : '−'}${Math.abs(diff)}</span>`;
    }
    return `<div class="dmg-row"><div class="t">${label}</div><div class="track" role="img" aria-label="${label}: ${a} to ${b}">${o ? `<div class="obar" style="left:${pct(o.d[k][0])}%;width:${pct(o.d[k][1] - o.d[k][0])}%"></div>` : ''}<div class="bar" style="left:${pct(a)}%;width:${pct(b - a)}%"></div></div><div class="r">${a}–${b}${delta}</div></div>`;
  }).join('');
  return `<h3>${esc(c.name)}${c.likely ? ` <span class="tag inf" title="The game showed the numbers, not the weapon name">Name not shown · likely ${esc(c.likely)}</span>` : ''}</h3>
${c.note ? `<p class="small" style="color:var(--text-2)">${esc(c.note)}.</p>` : ''}
<div class="dmg">${rows}</div>
<div class="legend"><span><i style="background:var(--brass)"></i>${esc(c.name)} (selected)</span>${o ? `<span><i style="background:rgba(185,181,172,0.35)"></i>${esc(o.name)} (for comparison)</span><span>± = change in the middle value</span>` : ''}</div>
<p class="small muted" style="margin:12px 0 0">${c.def ? 'Default loadout' : `Swap cost: ${esc(c.swap || 'not recorded')}`} · Scale 0–${scale} · Source ${srcLink(c.src)}</p>`;
}

/* ---------- Building page ---------- */
export function buildingPage(m, b) {
  const units = m.units.filter((u) => u.built_at === b.id);
  const res = m.research.filter((r) => r.building === b.id);
  const sB = b.stats_base || {}, sU = b.stats_upgraded;
  const up = b.text.upgrade;
  const cell = (x) => (x == null ? '<td class="n muted">—</td>' : `<td class="n">${fmt(x)}</td>`);
  const svTile = (label, base, upg, srcB, srcU) => upg != null
    ? `<div class="tile"><div class="l">${label}</div><div class="v" data-sv data-b="${fmt(base)}" data-a="${fmt(upg)}">${fmt(base)}</div><div class="s">${srcLink(srcB)}</div></div>`
    : tile(label, fmt(base), srcB);
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/factions/space-marines/">Space Marines</a> / <a href="/factions/space-marines/#buildings">Buildings</a> / ${esc(b.name)}</nav>
<div class="title-row"><div><div class="eyebrow">Building · ${esc(b.text.group || b.role)}</div><h1>${esc(b.name)}</h1><p class="lead" style="margin:0">${esc(b.text.about || '')}</p></div>
${sU ? `<div class="seg" role="group" aria-label="Building level" data-sv-toggle><button type="button" aria-pressed="true" data-mode="b">Base</button><button type="button" aria-pressed="false" data-mode="a">Upgraded</button></div>` : ''}</div>
<section class="tiles" aria-label="Cost and core stats">
${tile('Requisition', fmt(v(b.cost?.requisition)), srcText(b.cost?.requisition))}
${tile('Power', v(b.cost?.power) != null ? fmt(v(b.cost.power)) : b.cost?.requisition ? '0' : null, srcText(b.cost?.power) || srcText(b.cost?.requisition))}
${svTile('Hit points', v(sB.hp), sU ? v(sU.hp) : null, srcText(sB.hp), sU ? srcText(sU.hp) : '')}
${svTile('Armour', v(sB.armour), sU ? v(sU.armour) : null, srcText(sB.armour), '')}
</section>
<div class="cols"><div class="main">
${units.length ? `<section aria-labelledby="h-bu"><h2 id="h-bu">Units it builds</h2><div class="table-wrap"><table><thead><tr><th>Unit</th><th>Needs</th><th class="n">HP</th><th class="n">Armour</th><th class="n">Req.</th><th class="n">Power</th></tr></thead><tbody>
${units.map((u) => `<tr${NEEDS_UPGRADE[u.id] ? ' class="locked" data-locked' : ''}><td><a href="${u.url}">${esc(u.name)}</a></td><td style="color:var(--text-2)">${(() => { const nu = needsUp(m, u.id); return nu ? `${esc(nu.up.name)}${nu.b.id !== b.id ? ` <span class="muted">(at the <a href="${nu.b.url}">${esc(nu.b.name)}</a>)</span>` : ''}` : 'Nothing'; })()}</td>${cell(v(u.stats_base?.hp))}${cell(v(u.stats_base?.armour))}${cell(v(u.cost?.requisition))}${cell(v(u.cost?.power) ?? (v(u.cost?.requisition) != null ? 0 : null))}</tr>`).join('')}
</tbody></table></div>${b.text.builds_more ? `<p class="small muted">It also builds ${esc(b.text.builds_more)}.</p>` : ''}</section>` : ''}
${res.length ? `<section aria-labelledby="h-br"><h2 id="h-br">Research here</h2><div class="grid" style="--min:240px">${res.map((r) => `<a class="card" href="${r.url}"><h3>${esc(r.name)}</h3><p class="small" style="color:var(--text-2);margin:0 0 8px">${esc(r.text.effect)}</p><div class="meta">${v(r.time_s)} s · ${esc(r.text.src)}</div></a>`).join('')}</div></section>` : ''}
${!units.length && !res.length ? '<section class="panel gap"><p class="muted" style="margin:0">This building makes no units and has no research that we recorded.</p></section>' : ''}
</div><aside class="side">
${up ? `<section class="panel accent" aria-labelledby="h-up"><h2 id="h-up" style="font-size:22px">Upgrade: ${esc(up.name)}</h2><p class="small" style="color:var(--text-2)">Unlocks ${esc(up.unlocks)}.</p><div class="mono">${esc(up.cost)}</div><div>${srcLink(up.src)}</div>${(() => { const nf = m.research.filter((r) => r.text.needs === up.name || (r.id === 'orbital-onslaught' && b.text.group === 'Production')); const un = m.units.filter((u) => NEEDS_UPGRADE[u.id] === b.id && u.built_at !== b.id); return nf.length || un.length ? `<p class="small" style="margin:10px 0 0"><strong>Needed for:</strong> ${[...un.map((u) => `<a href="${u.url}">${esc(u.name)}</a> (built at the ${esc(m.B[u.built_at].name)})`), ...nf.map((r) => `<a href="${r.url}">${esc(r.name)}</a>${r.id === 'orbital-onslaught' ? ' (needs two upgraded production buildings)' : ''}`)].join('; ')}.</p>` : ''; })()}</section>` : ''}
${v(sB.armour) != null ? `<section class="panel"><h2 style="font-size:22px">Armour ${v(sB.armour)} means</h2><p class="small" style="color:var(--text-2);margin:0">A weapon with AP 3 does ${Math.max(0, v(sB.armour) - 3) * 8}% less damage to it. <a href="/rules/#armour">How Armour works</a></p></section>` : ''}
${statusNote([b.cost && Object.keys(b.cost).length ? '' : 'build cost', sB.hp ? '' : 'HP and Armour'].filter(Boolean))}
</aside></div>`;
}

/* ---------- Research page ---------- */
export function researchPage(m, r) {
  const b = m.B[r.building];
  const ap = RESEARCH_APPLIES[r.id];
  const units = ap === '*' ? null : (ap || []).map((id) => m.U[id]).filter(Boolean);
  const same = m.research.filter((x) => x.building === r.building && x.id !== r.id);
  const reserve = r.id === 'orbital-onslaught' ? `<section class="panel" aria-labelledby="h-rc"><h2 id="h-rc">Reserve slots</h2>
${[['Without it', 5, 0], ['With it', 5, 3]].map(([l, n, e]) => `<div style="display:grid;grid-template-columns:120px minmax(0,1fr) 30px;gap:12px;align-items:center;margin-bottom:10px"><span style="color:var(--text-2)">${l}</span><div class="slots" role="img" aria-label="${n + e} slots">${Array.from({ length: 8 }, (_, i) => `<span class="${i < n ? 'b' : i < n + e ? 'a' : ''}"></span>`).join('')}</div><span class="mono">${n + e}</span></div>`).join('')}
<p class="small muted" style="margin:6px 0 0">Gold = the 3 slots this research adds. ${srcLink('V1 1:25')}</p></section>` : '';
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/factions/space-marines/">Space Marines</a> / <a href="/factions/space-marines/#research">Research</a> / ${esc(r.name)}</nav>
<div class="eyebrow">Research · ${esc(b.name)}</div>
<h1>${esc(r.name)}</h1>
<p class="lead">${esc(r.text.effect)}</p>
<section class="tiles" aria-label="Key facts">
${tile('Time', `${v(r.time_s)} s`, srcText(r.time_s))}
${tile('Researched at', `<a href="${b.url}" style="color:inherit">${esc(b.name)}</a>`, r.text.src)}
${tile('Needs', r.text.needs ? (r.text.needs.length > 24 ? '2 upgrades' : `<span style="font-size:20px">${esc(r.text.needs)}</span>`) : 'Nothing', r.text.src)}
${tile('Cost', null, '')}
</section>
<div class="cols"><div class="main">
${reserve}
${r.id === 'orbital-onslaught' || r.id === 'rapid-embarkation' ? '' : `<section aria-labelledby="h-wh"><h2 id="h-wh">Units it changes</h2>${units ? `<div class="table-wrap"><table><thead><tr><th>Unit</th><th>Built at</th><th class="n">HP</th><th class="n">Armour</th>${HP_RESEARCH[r.id] ? '<th class="n">HP with it*</th>' : ''}</tr></thead><tbody>${units.map((u) => { const hp = v(u.stats_base?.hp); const hr = HP_RESEARCH[r.id]; const ub = m.B[u.built_at]; return `<tr><td><a href="${u.url}">${esc(u.name)}</a></td><td>${ub ? `<a href="${ub.url}">${esc(ub.name)}</a>` : '—'}</td><td class="n">${hp != null ? fmt(hp) : '—'}</td><td class="n">${v(u.stats_base?.armour) ?? '—'}</td>${hr ? `<td class="n">${hp != null ? `${fmt(Math.round(hp * (1 + hr[1] / 100) + hr[0]))}–${fmt(Math.round((hp + hr[0]) * (1 + hr[1] / 100)))}` : '—'}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>${HP_RESEARCH[r.id] ? '<p class="small muted">* Calculated. The range is there because the game does not say if +HP or +% comes first.</p>' : ''}` : '<p style="color:var(--text-2)">It applies to all of your units.</p>'}<p class="small muted">Source ${srcLink(r.text.src)}</p></section>`}
${same.length ? `<section aria-labelledby="h-sm"><h2 id="h-sm">Other research at the ${esc(b.name)}</h2><div class="grid" style="--min:240px">${same.map((x) => `<a class="card" href="${x.url}"><h3>${esc(x.name)}</h3><p class="small" style="color:var(--text-2);margin:0">${esc(x.text.effect)}</p></a>`).join('')}</div></section>` : ''}
</div><aside class="side">
<section class="panel"><h2 style="font-size:22px">How to unlock it</h2><ol class="steps small"><li>Build the <a href="${b.url}">${esc(b.name)}</a>.</li>${r.text.needs ? `<li>Get: ${esc(r.text.needs)}${r.text.needs.length > 24 ? ' (two of: Vanguard Attachment, Heavy Elites Attachment, Heavy Armour Attachment; inference)' : ''}.</li>` : ''}<li>Start the research there. It takes ${v(r.time_s)} s.</li></ol></section>
</aside></div>`;
}
