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
const q = (...xs) => esc(xs.join(' ').toLowerCase());
const typeTag = (t) => `<span class="ab-type ab-${t}">${TYPE_NAMES[t]}</span>`;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

const abItem = (a) => `<li class="ab" id="${a.id}" data-fac="${a.f.id}" data-type="${a.type}" data-q="${q(a.name, a.about, a.u.name, a.f.name, TYPE_NAMES[a.type])}">
${abIcon(a.f, a.u, a.name, a.type)}<div class="ab-body"><div class="ab-top"><h4>${esc(a.name)}</h4>${typeTag(a.type)}</div>
<p>${a.about ? esc(a.about) : '<span class="soon">Effect: coming soon</span>'}</p>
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
const tableView = (all, strats, cmdsOf) => {
  const th = (l, n) => `<th${n ? ' class="n"' : ''} aria-sort="none"><button type="button">${l}</button></th>`;
  const rowA = (a) => { const c = costNums(a.cost); return `<tr data-fac="${a.f.id}" data-type="${a.type}" data-q="${q(a.name, a.about, a.u.name, a.f.name, TYPE_NAMES[a.type])}"><td><b>${esc(a.name)}</b><span class="ab-tsub"><a href="${a.u.url}">${esc(a.u.name)}</a> · ${esc(a.f.name)}</span></td><td><a href="${a.u.url}">${esc(a.u.name)}</a></td><td data-fac="${a.f.id}" class="ab-tf">${esc(a.f.name)}</td><td>${TYPE_NAMES[a.type]}</td>${td(c.R)}${td(c.P)}${td(c.D)}${td(c.s, ' s')}${td(null)}${td(null)}<td class="ab-te">${esc(a.about)}${a.always ? ' <span class="muted">Always on.</span>' : ''}</td></tr>`; };
  const rowS = (x) => { const cm = cmdsOf(x.f), who = x.cmd.length === cm.length && cm.length > 1 ? 'Every Commander' : x.cmd.map((c) => (c.url ? `<a href="${c.url}">${esc(c.name)}</a>` : esc(c.name))).join(', ') || '<span class="muted">—</span>'; return `<tr data-fac="${x.f.id}" data-type="stratagem" data-q="${q(x.name, x.about, x.f.name, 'stratagem', x.key, ...x.cmd.map((c) => c.name))}"><td><b>${esc(x.name)}</b> <span class="muted">${esc(x.key)}</span><span class="ab-tsub">Stratagem · ${esc(x.f.name)}</span></td><td>${who}</td><td data-fac="${x.f.id}" class="ab-tf">${esc(x.f.name)}</td><td>Stratagem</td>${td(null)}${td(null)}${td(null)}${td(null)}${td(x.cp)}${td(typeof x.time === 'number' ? x.time : null, ' s')}<td class="ab-te">${esc(x.about)}</td></tr>`; };
  return `<div data-ab-table hidden><p class="small muted">Click a column to sort. Req., Power, Dominion and Time are the unlock cost. A dash means none, or not known yet.</p><div class="table-wrap"><table data-sort class="ab-table"><thead><tr>${th('Ability')}${th('Unit or Commander')}${th('Faction')}${th('Type')}${th('Req.', 1)}${th('Power', 1)}${th('Dominion', 1)}${th('Time', 1)}${th('CP', 1)}${th('Cooldown', 1)}${th('Effect')}</tr></thead><tbody>${all.map(rowA).join('')}${strats.map(rowS).join('')}</tbody></table></div></div>`;
};

export function abilitiesPage(facs) {
  const data = facs.map((f) => ({ f, groups: abilitiesOf(f), strats: stratagemsOf(f) }));
  const all = data.flatMap((d) => d.groups.flatMap((g) => g.list));
  const strats = data.flatMap((d) => d.strats);
  const count = (t) => all.filter((a) => a.type === t).length;
  const total = all.length + strats.length;
  const unitsWith = data.reduce((n, d) => n + d.groups.filter((g) => g.list.length).length, 0);
  const btn = (k, val, label, n, on) => `<button type="button" data-ab="${k}" data-val="${val}" aria-pressed="${on}">${label} <span class="n">${n}</span></button>`;

  const facSection = ({ f, groups, strats: S }) => {
    const withAb = groups.filter((g) => g.list.length), none = groups.filter((g) => !g.list.length);
    const n = withAb.reduce((t, g) => t + g.list.length, 0);
    const cmds = f.commanders.filter((c) => c.recorded !== false);
    const unitBox = ({ u, list }) => {
      const pic = icon(f.id, 'u', u.id, 40, 'ab-uico') || (artPath(f.id, 'units', u.id) ? `<img class="ico ab-uico" src="${artPath(f.id, 'units', u.id)}" width="40" height="40" alt="" loading="lazy" decoding="async">` : '');
      return `<section class="ab-unit" data-ab-group aria-labelledby="h-${f.id}-${u.id}"><div class="ab-uhead">${pic}<div><h3 id="h-${f.id}-${u.id}"><a href="${u.url}">${esc(u.name)}</a></h3><div class="small muted">${esc(u.role || 'Unit')} · <span data-ab-n="${list.length}">${plural(list.length, 'ability', 'abilities')}</span></div></div></div>
<ul class="ab-list">${list.map(abItem).join('')}</ul></section>`;
    };
    const stBox = S.length ? `<section class="ab-unit ab-strats" data-ab-group aria-labelledby="h-${f.id}-st"><div class="ab-uhead"><span class="ab-uico ab-ico-gi">${gi('strat')}</span><div><h3 id="h-${f.id}-st">${esc(f.adj)} stratagems</h3><div class="small muted">${plural(S.length, 'stratagem')}${f.faction.stratagem_note && !f.sm ? ` · ${esc(f.faction.stratagem_note.replace(/\.$/, ''))}` : ''}</div></div></div>
<ul class="ab-list">${S.map((s) => stItem(s, cmds)).join('')}</ul></section>` : '';
    return `<section class="ab-fac" id="${f.id}" data-fac="${f.id}" data-ab-fac aria-labelledby="h-${f.id}">
<h2 id="h-${f.id}" class="ab-fh"><a href="${f.base}">${esc(f.name)}</a> <span class="small muted">${plural(n, 'ability', 'abilities')} on ${plural(withAb.length, 'unit')}${S.length ? ` · ${plural(S.length, 'stratagem')}` : ''}</span></h2>
<div class="ab-grid">${withAb.map(unitBox).join('')}${stBox}</div>
${none.length ? `<p class="small muted ab-none">No abilities in our data yet: ${none.map(({ u }) => `<a href="${u.url}">${esc(u.name)}</a>`).join(', ')}.</p>` : ''}
</section>`;
  };

  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Abilities and stratagems</nav>
<h1>Abilities and stratagems</h1>
<p class="lead">Every unit ability, passive upgrade, equipment item and stratagem on this site: ${all.length} abilities on ${unitsWith} units, and ${strats.length} stratagems. Each unit name links to its page with stats and weapons.</p>
<nav class="ab-jump small" aria-label="Factions on this page">${data.map(({ f, groups, strats: S }) => `<a href="#${f.id}" data-fac="${f.id}">${esc(f.name)} <span class="muted">${groups.reduce((t, g) => t + g.list.length, 0) + S.length}</span></a>`).join('')}</nav>
<div class="ab-tools" data-ab-tools hidden>
<label class="field ab-search"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="sr">Search abilities</span><input type="search" data-ab-q placeholder="Ability, unit or effect" autocomplete="off"></label>
<div class="seg" role="group" aria-label="Faction">${btn('fac', '', 'All', total, true)}${data.map(({ f, groups, strats: S }) => btn('fac', f.id, esc(f.name), groups.reduce((t, g) => t + g.list.length, 0) + S.length, false)).join('')}</div>
<div class="seg" role="group" aria-label="Type">${btn('type', '', 'All types', total, true)}${['active', 'passive', 'equipment'].map((t) => btn('type', t, TYPE_NAMES[t], count(t), false)).join('')}${btn('type', 'stratagem', 'Stratagem', strats.length, false)}</div>
<div class="seg ab-view" role="group" aria-label="View"><button type="button" data-ab-view="cards" aria-pressed="true">By unit</button><button type="button" data-ab-view="table" aria-pressed="false">Table</button></div>
<p class="small muted ab-count" data-ab-count aria-live="polite">${total} of ${total} shown</p>
</div>
<p class="small muted">Unlock is what it costs to buy, as on the unit's Wargear menu (R = Requisition, P = Power, s = seconds). Necron costs are in Dominion. CP = Command Points. Ability cooldowns, energy cost and range are <a href="/missing/">not on the site yet</a>.</p>
<div data-ab-list>
${data.map(facSection).join('')}
</div>
${tableView(all, strats, (f) => f.commanders.filter((c) => c.recorded !== false))}
<p class="panel gap" data-ab-empty hidden>No ability matches. Try fewer words, or pick All.</p>
<script src="/assets/abilities.js" defer></script>`;
}

// Search index rows for the abilities page.
export const abilityIndex = (facs) => [
  { n: 'Abilities and stratagems', k: 'Page', u: '/abilities/', x: 'abilities passives equipment upgrades stratagems cooldown' },
  ...facs.flatMap((f) => abilitiesOf(f).flatMap((g) => g.list).map((a) => ({ n: a.name, k: `${TYPE_NAMES[a.type]} ability · ${a.u.name}`, u: `/abilities/#${a.id}`, x: `${a.f.name} ${a.about}` }))),
  ...facs.flatMap((f) => stratagemsOf(f).map((s) => ({ n: s.name, k: `Stratagem · ${f.name}`, u: `/abilities/#${s.id}`, x: s.about }))),
];
