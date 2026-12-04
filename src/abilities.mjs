// The abilities index: every unit ability, passive, equipment item and stratagem in data/, by faction and unit.
import { existsSync } from 'node:fs';
import { esc, gi, icon, slug } from './lib.mjs';
import { artPath } from './faction.mjs';

export const TYPE_NAMES = { active: 'Active', passive: 'Passive', equipment: 'Equipment', stratagem: 'Stratagem' };
const TYPE_ICON = { active: 'abil', passive: 'up', equipment: 'equip', stratagem: 'strat' };

// One ability row from a unit's text: type, effect text, unlock cost. Text that says "Costs ... R ... to unlock" moves into the cost.
const row = (f, u, p, kind) => {
  let about = p.about || '', type = kind, cost = p.cost || '';
  if (/^Equipment\.\s*/.test(about)) { type = 'equipment'; about = about.replace(/^Equipment\.\s*/, ''); }
  const un = about.match(/\s*Costs ([^.]*?R[^.]*?) to unlock\.?/);
  if (un) { about = about.replace(un[0], '').trim(); cost = un[1]; }
  const always = /^always on$/i.test(cost);
  return { f, u, name: p.name, type, about, cost: always ? '' : cost.replace(/,\s*/g, ' · '), always, id: `ab-${f.id}-${u.id}-${slug(p.name)}` };
};

// All abilities of one faction, by unit, in army order.
export const abilitiesOf = (f) => f.units.map((u) => ({ u, list: [...(u.text.abilities || []).map((p) => row(f, u, p, 'active')), ...(u.text.passives || []).map((p) => row(f, u, p, 'passive'))] }));

// Stratagems of one faction. CP comes from the cp field or from "Costs N Command Points." in the text.
export const stratagemsOf = (f) => (f.faction.stratagems || []).map((x) => {
  let about = x.about || '', cp = x.cp ?? null;
  const m = about.match(/\s*Costs (\d+) Command Points\.?/);
  if (m) { about = about.replace(m[0], '').trim(); if (cp == null) cp = +m[1]; }
  const cmd = (x.commanders || []).map((id) => f.U[id] || f.commanders.find((c) => c.id === id) || { id, name: id });
  return { f, name: x.name, key: x.key, about, cp, time: x.time, cmd, id: `st-${f.id}-${slug(x.name)}` };
});

const abIcon = (f, u, name, type) => {
  const n = slug(name), own = `/assets/icons/${f.id}/wg/${u.id}/${n}.webp`, all = `/assets/icons/${f.id}/wg/${n}.webp`;
  const p = existsSync('.' + own) ? own : existsSync('.' + all) ? all : '';
  return p ? `<img class="ab-ico" src="${p}" width="36" height="36" alt="" loading="lazy" decoding="async">` : `<span class="ab-ico ab-ico-gi">${gi(TYPE_ICON[type])}</span>`;
};
// What an active ability does, in short facts taken from its own text and the unit's Wargear layout: what you aim it at, who gets the effect, the wargear it needs, how you get it, and the upgrades that change it.
const aimOf = (t) => /random building/i.test(t) ? 'none, works on itself'
  : /target spot|to a point|target location|target area|on an area/i.test(t) ? 'a spot you pick'
  : /vehicle or building/i.test(t) ? 'a vehicle or building'
  : /target unit gets/i.test(t) ? 'one of your units'
  : /one enemy|target enemy|at a target\b/i.test(t) ? 'one enemy'
  : /nearby|around the|all vehicles in range|near the/i.test(t) ? 'none, works around itself'
  : /\b(he|it) stops|this unit|becomes invulnerable|cannot move|switches the/i.test(t) ? 'none, works on itself' : '';
const whoOf = (t) => /enemy units nearby/i.test(t) ? 'enemies nearby'
  : /him and his unit/i.test(t) ? 'itself and the squad it leads'
  : /he and units nearby/i.test(t) ? 'itself and your units nearby'
  : /units nearby/i.test(t) ? 'your units nearby'
  : /target unit gets/i.test(t) ? 'the unit you pick'
  : /slows every unit except/i.test(t) ? 'every unit nearby but the Commander and its unit'
  : /damages all vehicles/i.test(t) ? 'enemy vehicles in range'
  : /area|explodes/i.test(t) ? 'every enemy in the area' : '';
const needsRe = /\s*Needs (?:the )?([^.]+)\.\s*/;
const activeFacts = (a) => {
  const t = a.about || '', wl = a.u && a.u.text && a.u.text.wargear_layout, out = [];
  const aim = aimOf(t), who = whoOf(t), need = t.match(needsRe);
  if (aim) out.push(['Aim', aim]);
  if (who) out.push(['Affects', who]);
  if (need) out.push(['Needs', need[1]]);
  if (wl && (wl.fixed || []).includes(a.name)) out.push(['How to get', 'comes with the unit']);
  else if (wl && (wl.columns || []).flat().includes(a.name)) out.push(['How to get', 'a Wargear pick']);
  const ups = a.u ? (a.u.text.passives || []).filter((p) => (p.about || '').includes(a.name)).map((p) => p.name) : [];
  if (ups.length) out.push(['Upgraded by', ups.join(', ')]);
  return out;
};
const factsHtml = (a) => {
  if (a.type !== 'active') return '';
  const xs = activeFacts(a);
  return xs.length ? `<dl class="ab-facts">${xs.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '';
};
// Effect text without the "Needs ..." sentence when that moves into the facts.
const aboutText = (a) => (a.type === 'active' ? (a.about || '').replace(needsRe, ' ').trim() : a.about);
const q = (...xs) => esc(xs.join(' ').toLowerCase());
const typeTag = (t) => `<span class="ab-type ab-${t}">${TYPE_NAMES[t]}</span>`;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

const abItem = (a) => `<li class="ab" id="${a.id}" data-fac="${a.f.id}" data-type="${a.type}" data-q="${q(a.name, a.about, a.u.name, a.f.name, TYPE_NAMES[a.type])}">
${abIcon(a.f, a.u, a.name, a.type)}<div class="ab-body"><div class="ab-top"><h4>${esc(a.name)}</h4>${typeTag(a.type)}</div>
<p>${a.about ? esc(aboutText(a)) : '<span class="soon">Effect: coming soon</span>'}</p>${factsHtml(a)}
${a.cost || a.always ? `<p class="ab-meta">${a.always ? 'Always on' : `Unlock: ${esc(a.cost)}`}</p>` : ''}</div></li>`;

const stItem = (s, allCmd) => {
  const who = !s.cmd.length ? '' : s.cmd.length === allCmd.length && allCmd.length > 1 ? 'Every Commander' : s.cmd.map((c) => (c.url ? `<a href="${c.url}">${esc(c.name)}</a>` : esc(c.name))).join(', ');
  const meta = [s.cp != null ? `${s.cp} CP` : '', typeof s.time === 'number' ? `Cooldown ${s.time} s` : 'Cooldown <span class="soon">not shown</span>', who ? `Commander: ${who}` : ''].filter(Boolean).join(' · ');
  return `<li class="ab" id="${s.id}" data-fac="${s.f.id}" data-type="stratagem" data-q="${q(s.name, s.about, s.f.name, 'stratagem', s.key, ...s.cmd.map((c) => c.name))}">
<span class="ab-ico ab-ico-gi ab-key" title="Key">${esc(s.key)}</span><div class="ab-body"><div class="ab-top"><h4>${esc(s.name)}</h4>${typeTag('stratagem')}</div>
<p>${esc(s.about)}</p><p class="ab-meta">${meta}</p></div></li>`;
};

// Unlock cost text -> numbers. A number with no unit is the faction's one resource (Dominion).
const costNums = (c) => {
  const o = {};
  for (const [, n, u] of String(c || '').matchAll(/(\d+)\s*(R|P|s)?\b/g)) o[u || 'D'] = +n;
  return o;
};
const td = (x, unit = '') => `<td class="n" data-v="${x ?? ''}">${x == null ? '<span class="muted">—</span>' : `${x}${unit}`}</td>`;
// A cost cell for a shared ability: one number, or low–high when the units pay different amounts. Sorts by the low end.
// Only units that pay that resource count; when some units pay none, the cell says how many pay.
const tdRange = (xs, unit = '') => {
  const v = xs.filter((x) => x != null);
  if (!v.length) return td(null);
  const lo = Math.min(...v), hi = Math.max(...v);
  return `<td class="n" data-v="${lo}">${lo === hi ? `${lo}${unit}` : `${lo}–${hi}${unit}`}${v.length < xs.length ? `<span class="ab-thsub">${v.length} of ${xs.length} units</span>` : ''}</td>`;
};
const tableView = (all, shared, strats, cmdsOf) => {
  const th = (l, n) => `<th${n ? ' class="n"' : ''} aria-sort="none"><button type="button">${l}</button></th>`;
  const rowA = (a) => { const c = costNums(a.cost); return `<tr data-fac="${a.f.id}" data-type="${a.type}" data-q="${q(a.name, a.about, a.u.name, a.f.name, TYPE_NAMES[a.type])}"><td><b>${esc(a.name)}</b><span class="ab-tsub"><a href="${a.u.url}">${esc(a.u.name)}</a> · ${esc(a.f.name)}</span></td><td><a href="${a.u.url}">${esc(a.u.name)}</a></td><td data-fac="${a.f.id}" class="ab-tf">${esc(a.f.name)}</td><td>${TYPE_NAMES[a.type]}</td>${td(c.R)}${td(c.P)}${td(c.D)}${td(c.s, ' s')}${td(null)}${td(null)}<td class="ab-te">${esc(a.about)}${a.always ? ' <span class="muted">Always on.</span>' : ''}</td></tr>`; };
  const rowS = (x) => { const cm = cmdsOf(x.f), who = x.cmd.length === cm.length && cm.length > 1 ? 'Every Commander' : x.cmd.map((c) => (c.url ? `<a href="${c.url}">${esc(c.name)}</a>` : esc(c.name))).join(', ') || '<span class="muted">—</span>'; return `<tr data-fac="${x.f.id}" data-type="stratagem" data-q="${q(x.name, x.about, x.f.name, 'stratagem', x.key, ...x.cmd.map((c) => c.name))}"><td><b>${esc(x.name)}</b> <span class="muted">${esc(x.key)}</span><span class="ab-tsub">Stratagem · ${esc(x.f.name)}</span></td><td>${who}</td><td data-fac="${x.f.id}" class="ab-tf">${esc(x.f.name)}</td><td>Stratagem</td>${td(null)}${td(null)}${td(null)}${td(null)}${td(x.cp)}${td(typeof x.time === 'number' ? x.time : null, ' s')}<td class="ab-te">${esc(x.about)}</td></tr>`; };
  const rowSh = (x) => { const cs = x.uses.map((y) => costNums(y.cost)).filter((c) => Object.keys(c).length), k = (u) => cs.map((c) => c[u]); return `<tr data-fac="${x.f.id}" data-type="${x.type}" data-q="${q(x.name, x.about, x.f.name, TYPE_NAMES[x.type], ...x.uses.flatMap((y) => [y.u.name, y.note]))}"><td><b>${esc(x.name)}</b><span class="ab-tsub">${plural(x.uses.length, 'unit')} · ${esc(x.f.name)}</span></td><td>${x.uses.map((y) => `<a href="${y.u.url}">${esc(y.u.name)}</a>`).join(', ')}</td><td data-fac="${x.f.id}" class="ab-tf">${esc(x.f.name)}</td><td>${TYPE_NAMES[x.type]}</td>${tdRange(k('R'))}${tdRange(k('P'))}${tdRange(k('D'))}${tdRange(k('s'), ' s')}${td(null)}${td(null)}<td class="ab-te">${x.about ? `${esc(x.about)} ` : ''}<a href="#${x.id}">Used by ${plural(x.uses.length, 'unit')}</a>, each with its own cost.</td></tr>`; };
  return `<div data-ab-table hidden><p class="small muted">Click a column to sort. Req., Power, Dominion and Time are the unlock cost; a range such as 50–100 means the units sharing that ability pay different amounts, and "2 of 4 units" means only 2 of the 4 units with a known cost pay that resource at all. CP and Cooldown are for stratagems only. A dash means none, or not known yet.</p><div class="table-wrap"><table data-sort class="ab-table"><thead><tr>${th('Ability')}${th('Unit or Commander')}${th('Faction')}${th('Type')}${th('Req.', 1)}${th('Power', 1)}${th('Dominion', 1)}${th('Time', 1)}${th('CP', 1)}${th('Cooldown <span class="ab-thsub">stratagems only</span>', 1)}${th('Effect')}</tr></thead><tbody>${all.map(rowA).join('')}${shared.map(rowSh).join('')}${strats.map(rowS).join('')}</tbody></table></div></div>`;
};

// Abilities that share a name inside one faction become one entry: the sentences every unit shares, then a "Used by" list with each unit's own unlock cost and its own words.
const sentences = (t) => (t || '').split(/(?<=\.)\s+/).filter(Boolean);
const merge = (f, list) => {
  const types = {};
  for (const a of list) types[a.type] = (types[a.type] || 0) + 1;
  const type = Object.keys(types).sort((x, y) => types[y] - types[x])[0];
  const common = sentences(list[0].about).filter((x) => list.every((a) => sentences(a.about).includes(x)));
  const uses = list.map((a) => ({ u: a.u, cost: a.cost, always: a.always, note: sentences(a.about).filter((x) => !common.includes(x)).join(' ') }));
  return { f, u: null, uses, name: list[0].name, type, about: common.join(' '), cost: '', always: uses.every((x) => x.always), shared: true, id: `ab-${f.id}-${slug(list[0].name)}` };
};
// One faction's entries: per-unit groups with only that unit's own abilities, plus the shared entries.
export const entriesOf = (f) => {
  const groups = abilitiesOf(f), by = new Map();
  for (const g of groups) for (const a of g.list) by.set(a.name, [...(by.get(a.name) || []), a]);
  const shared = [...by.values()].filter((l) => l.length > 1).map((l) => merge(f, l));
  const isShared = new Set(shared.map((x) => x.name));
  return {
    groups: groups.map(({ u, list }) => ({ u, list: list.filter((a) => !isShared.has(a.name)), also: shared.filter((x) => x.uses.some((y) => y.u === u)), had: list.length })),
    shared,
  };
};
const sharedIcon = (x) => {
  const n = slug(x.name), all = `/assets/icons/${x.f.id}/wg/${n}.webp`;
  if (existsSync('.' + all)) return `<img class="ab-ico" src="${all}" width="36" height="36" alt="" loading="lazy" decoding="async">`;
  const u = x.uses.find((y) => existsSync(`./assets/icons/${x.f.id}/wg/${y.u.id}/${n}.webp`));
  return abIcon(x.f, u ? u.u : x.uses[0].u, x.name, x.type);
};
const useCost = (y) => (y.always ? 'Always on' : y.cost ? esc(y.cost) : '<span class="muted">Unlock cost not known</span>');
const sharedItem = (x) => `<li class="ab ab-shared" id="${x.id}" data-fac="${x.f.id}" data-type="${x.type}" data-q="${q(x.name, x.about, x.f.name, TYPE_NAMES[x.type], ...x.uses.flatMap((y) => [y.u.name, y.note]))}">
${sharedIcon(x)}<div class="ab-body"><div class="ab-top"><h4>${esc(x.name)}</h4>${typeTag(x.type)}</div>
${x.about ? `<p>${esc(x.about)}</p>` : ''}${factsHtml({ ...x, u: null })}<p class="ab-meta">Used by ${plural(x.uses.length, 'unit')}:</p>
<ul class="ab-uses">${x.uses.map((y) => `<li><a href="${y.u.url}">${esc(y.u.name)}</a> <span class="ab-ucost">${useCost(y)}</span>${y.note ? `<span class="ab-unote">${esc(y.note)}</span>` : ''}</li>`).join('')}</ul></div></li>`;

export function abilitiesPage(facs) {
  const data = facs.map((f) => ({ f, ...entriesOf(f), strats: stratagemsOf(f) }));
  const own = data.flatMap((d) => d.groups.flatMap((g) => g.list));
  const shared = data.flatMap((d) => d.shared);
  const all = [...own, ...shared];
  const strats = data.flatMap((d) => d.strats);
  const count = (t) => all.filter((a) => a.type === t).length;
  const total = all.length + strats.length;
  const facN = (d) => d.groups.reduce((t, g) => t + g.list.length, 0) + d.shared.length + d.strats.length;
  const unitsWith = data.reduce((n, d) => n + d.groups.filter((g) => g.had).length, 0);
  const btn = (k, val, label, n, on) => `<button type="button" data-ab="${k}" data-val="${val}" aria-pressed="${on}">${label} <span class="n">${n}</span></button>`;

  const facSection = (d) => {
    const { f, groups, shared: SH, strats: S } = d;
    const withAb = groups.filter((g) => g.list.length), none = groups.filter((g) => !g.had);
    const n = groups.reduce((t, g) => t + g.list.length, 0) + SH.length;
    const cmds = f.commanders.filter((c) => c.recorded !== false);
    const unitBox = ({ u, list, also }) => {
      const pic = icon(f.id, 'u', u.id, 40, 'ab-uico') || (artPath(f.id, 'units', u.id) ? `<img class="ico ab-uico" src="${artPath(f.id, 'units', u.id)}" width="40" height="40" alt="" loading="lazy" decoding="async">` : '');
      return `<section class="ab-unit" data-ab-group aria-labelledby="h-${f.id}-${u.id}"><div class="ab-uhead">${pic}<div><h3 id="h-${f.id}-${u.id}"><a href="${u.url}">${esc(u.name)}</a></h3><div class="small muted">${esc(u.role || 'Unit')} · <span data-ab-n="${list.length}">${plural(list.length, 'ability', 'abilities')}</span></div></div></div>
<ul class="ab-list">${list.map(abItem).join('')}</ul>${also.length ? `<p class="small muted ab-also">Also: ${also.map((x) => `<a href="#${x.id}">${esc(x.name)}</a>`).join(', ')} (shared, below)</p>` : ''}</section>`;
    };
    const shBox = SH.length ? `<section class="ab-unit ab-sharedbox" data-ab-group aria-labelledby="h-${f.id}-sh"><div class="ab-uhead"><span class="ab-uico ab-ico-gi">${gi('up')}</span><div><h3 id="h-${f.id}-sh">Shared by several units</h3><div class="small muted"><span data-ab-n="${SH.length}">${plural(SH.length, 'ability', 'abilities')}</span> · each unit's own unlock cost</div></div></div>
<ul class="ab-list">${SH.map(sharedItem).join('')}</ul></section>` : '';
    const stBox = S.length ? `<section class="ab-unit ab-strats" data-ab-group aria-labelledby="h-${f.id}-st"><div class="ab-uhead"><span class="ab-uico ab-ico-gi">${gi('strat')}</span><div><h3 id="h-${f.id}-st">${esc(f.adj)} stratagems</h3><div class="small muted">${plural(S.length, 'stratagem')}${f.faction.stratagem_note && !f.sm ? ` · ${esc(f.faction.stratagem_note.replace(/\s*\([A-Z]+\d*\s+\d+:\d\d\)/g, '').replace(/\.$/, ''))}` : ''}</div></div></div>
<ul class="ab-list">${S.map((s) => stItem(s, cmds)).join('')}</ul></section>` : '';
    return `<section class="ab-fac" id="${f.id}" data-fac="${f.id}" data-ab-fac aria-labelledby="h-${f.id}">
<h2 id="h-${f.id}" class="ab-fh"><a href="${f.base}">${esc(f.name)}</a> <span class="small muted">${plural(n, 'ability', 'abilities')} on ${plural(groups.filter((g) => g.had).length, 'unit')}${S.length ? ` · ${plural(S.length, 'stratagem')}` : ''}</span></h2>
<div class="ab-grid">${withAb.map(unitBox).join('')}${shBox}${stBox}</div>
${none.length ? `<p class="small muted ab-none">No abilities in our data yet: ${none.map(({ u }) => `<a href="${u.url}">${esc(u.name)}</a>`).join(', ')}.</p>` : ''}
</section>`;
  };

  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Abilities and stratagems</nav>
<h1>Abilities and stratagems</h1>
<p class="lead">Every unit ability, passive upgrade, equipment item and stratagem on this site: ${all.length} abilities on ${unitsWith} units, and ${strats.length} stratagems. An ability that several units share is listed once, with each unit's own unlock cost. Each unit name links to its page with stats and weapons.</p>
<nav class="ab-jump small" aria-label="Factions on this page">${data.map((d) => `<a href="#${d.f.id}" data-fac="${d.f.id}">${esc(d.f.name)} <span class="muted">${facN(d)}</span></a>`).join('')}</nav>
<div class="ab-tools" data-ab-tools hidden>
<label class="field ab-search"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sr">Search abilities</span><input type="search" data-ab-q placeholder="Type a name or a word like repair" autocomplete="off"></label>
<div class="seg" role="group" aria-label="Faction">${btn('fac', '', 'All', total, true)}${data.map((d) => btn('fac', d.f.id, esc(d.f.name), facN(d), false)).join('')}</div>
<div class="seg" role="group" aria-label="Type">${btn('type', '', 'All types', total, true)}${['active', 'passive', 'equipment'].map((t) => btn('type', t, TYPE_NAMES[t], count(t), false)).join('')}${btn('type', 'stratagem', 'Stratagem', strats.length, false)}</div>
<div class="seg ab-view" role="group" aria-label="View"><button type="button" data-ab-view="cards" aria-pressed="true">By unit</button><button type="button" data-ab-view="table" aria-pressed="false">Table</button></div>
<p class="small muted ab-count" data-ab-count aria-live="polite">${total} of ${total} shown</p>
</div>
<p class="small muted">Unlock is what it costs to buy, as on the unit's Wargear menu (R = Requisition, P = Power, s = seconds). Necron costs are in Dominion. CP = Command Points. Ability cooldowns, energy cost and range are <a href="/missing/">not on the site yet</a>.</p>
<div data-ab-list>
${data.map(facSection).join('')}
</div>
${tableView(own, shared, strats, (f) => f.commanders.filter((c) => c.recorded !== false))}
<p class="panel gap" data-ab-empty hidden>No ability matches. Try fewer words, or pick All.</p>
<script src="/assets/abilities.js" defer></script>`;
}

// Search index rows for the abilities page.
export const abilityIndex = (facs) => [
  { n: 'Abilities and stratagems', k: 'Page', u: '/abilities/', x: 'abilities passives equipment upgrades stratagems cooldown' },
  ...facs.flatMap((f) => { const e = entriesOf(f); return [
    ...e.groups.flatMap((g) => g.list).map((a) => ({ n: a.name, k: `${TYPE_NAMES[a.type]} ability · ${a.u.name}`, u: `/abilities/#${a.id}`, x: `${a.f.name} ${a.about}` })),
    ...e.shared.map((x) => ({ n: x.name, k: `${TYPE_NAMES[x.type]} ability · ${plural(x.uses.length, 'unit')}`, u: `/abilities/#${x.id}`, x: `${f.name} ${x.about} ${x.uses.map((y) => y.u.name).join(' ')}` })),
  ]; }),
  ...facs.flatMap((f) => stratagemsOf(f).map((s) => ({ n: s.name, k: `Stratagem · ${f.name}`, u: `/abilities/#${s.id}`, x: s.about }))),
];
