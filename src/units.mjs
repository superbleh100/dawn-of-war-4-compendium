// The /units/ page: every unit of every faction in one table, with filters and sorting from site.js.
import { esc, v, fmt, icon } from './lib.mjs';
import { compareData } from './compare.mjs';
import { unitBase } from './faction.mjs';

// The body type from the game role: "Anti-Infantry Walker" -> Walker.
const TYPES = [['commander', 'Commander', /^Commander$/], ['infantry', 'Infantry', /Infantry$/], ['walker', 'Walker', /Walker$/], ['vehicle', 'Vehicle', /Vehicle$/], ['construct', 'Construct', /Constructs?$/], ['beast', 'Beast or monster', /(Beasts?|Monster)$/]];
const typeOf = (role) => TYPES.find(([, , re]) => re.test(role || ''))?.[0] || '';
// The job from the game role: "Anti-Infantry Walker" -> Anti-infantry. Plain "Vehicle" and "Commander" have none.
const jobOf = (role) => { const t = (role || '').replace(/\s*(Infantry|Walker|Vehicle|Constructs?|Beasts?|Monster)$/, '').trim(); return t && t !== role ? t : ''; };
const jobLabel = (j) => j.charAt(0) + j.slice(1).toLowerCase();

// Damage of the unit's default weapon per target type, as { light: [min, max], ... }.
const DMG = [['light', 'Light'], ['heavy', 'Heavy'], ['vehicle', 'Vehicle'], ['structure', 'Structure']];
const dmgOf = (u, f0 = 1) => { const w = (u.wargear || []).find((x) => x.default && x.damage) || (u.wargear || []).find((x) => x.damage); if (!w) return null; const o = {}; for (const [k] of DMG) { const d = v(w.damage[k]); if (d && d.min != null) o[k] = f0 === 1 ? [d.min, d.max] : [Math.round(d.min / f0), Math.round(d.max / f0)]; } return Object.keys(o).length ? o : null; };
// The mark for a base value calculated back from stats after all research.
const AX = '<span class="u" title="Calculated back from the research text">≈</span>';
const dmgText = (r) => (r ? (r[0] === r[1] ? fmt(r[0]) : `${fmt(r[0])}–${fmt(r[1])}`) : '—');

export function unitsPage(facs) {
  const rows = [], all = [];
  for (const m of facs) {
    for (const u of m.units) all.push({ m, u, soon: false });
    for (const u of m.soonUnits) all.push({ m, u, soon: true });
  }
  const live = all.filter((x) => !x.soon);
  // Units the compare tool can load: the row gets a Compare link that opens it with this unit as A.
  const cmp = new Set(compareData(facs).units.map((x) => x.id));
  const cell = (x, suf = '', sort, ap = false) => (x == null ? '<td class="n muted" data-v="">—</td>' : `<td class="n" data-v="${sort ?? x}">${ap ? AX : ''}${fmt(x)}${suf ? `<span class="u"> ${suf}</span>` : ''}</td>`);
  const blank = '<td class="n" data-v=""></td>';
  for (const { m, u, soon } of all) {
    const role = soon && u.role === 'Not known yet' ? '' : u.role || '';
    const type = typeOf(role), job = jobOf(role);
    const b = !soon && m.B[u.built_at];
    const ico = icon(m.id, 'u', u.id, 28);
    const name = `<td class="u-name"><div class="u-cell">${ico}<div><a href="${u.url}">${esc(u.name)}</a>${u.onlyAfter ? ' <span class="muted" title="Base HP, Armour, AP and damage calculated back from stats after all research">≈</span>' : ''}<div class="u-sub">${role ? esc(role) : 'Coming soon'} · ${esc(m.name)}</div></div></div></td>`;
    let stats;
    if (soon) stats = '<td class="n muted" data-v="">—</td>'.repeat(9) + '<td class="muted">—</td><td></td>';
    else {
      const s = u.stats_base || {};
      // One cost cell: "450 R · 50 P", or "45 D" for Necrons. Power shows only when data/ has it. Sorts by Requisition or Dominion.
      const req = m.one ? null : v(u.cost?.requisition), pow = m.one ? null : v(u.cost?.power), dom = m.one ? v(u.cost?.resource) : null;
      const cp = [[req, 'R', 'Requisition'], [pow, 'P', 'Power'], [dom, 'D', 'Dominion']].filter(([x]) => x != null && (x !== 0 || x === req || x === dom));
      // Sorts within each currency: Dominion costs form their own group after (or before) all Requisition costs.
      const costCell = cp.length ? `<td class="n u-cost" data-v="${req ?? (dom == null ? '' : 100000 + dom)}">${cp.map(([x, k, t]) => `${fmt(x)}<abbr class="u" title="${t}"> ${k}</abbr>`).join('<span class="u"> · </span>')}</td>` : '<td class="n muted" data-v="">—</td>';
      // Units seen only after all research: show the base values their unit page calculates back, marked ≈, so every sort compares base stats.
      const bs = unitBase(m, u), ap = bs.calc;
      const up = v(u.supply_per_min), inv = ap ? bs.inv : v(s.invulnerable_save_pct);
      const dm = dmgOf(u, bs.f0), l = dm?.light;
      const dmgCell = `<td class="n u-dmg${l ? '' : ' muted'}"${ap ? ' data-approx' : ''} data-v="${l ? (l[0] + l[1]) / 2 : ''}"${dm ? DMG.map(([k]) => (dm[k] ? ` data-${k}="${dm[k].join(' ')}"` : '')).join('') : ''}>${l && ap ? AX : ''}${dmgText(l)}</td>`;
      stats = costCell
        + cell(bs.hp, '', undefined, ap) + cell(v(s.models)) + cell(bs.armour, '', undefined, ap) + cell(bs.ap, '', undefined, ap) + dmgCell
        + (inv ? cell(inv, '%', undefined, ap) : blank)
        + cell(v(u.cost?.time_s), 's') + cell(up, up == null ? '' : m.one ? 'D' : 'R')
        + `<td>${b ? `<a href="${b.url}">${esc(b.name)}</a>` : '<span class="muted">—</span>'}</td>`
        + `<td>${cmp.has(u.id) ? `<a class="u-cmp" href="/compare/?a=${encodeURIComponent(u.id)}" aria-label="Compare ${esc(u.name)}">Compare</a>` : ''}</td>`;
    }
    rows.push(`<tr data-fac="${m.id}" data-type="${type}" data-job="${esc(job.toLowerCase())}" data-name="${esc(`${u.name} ${role} ${m.name}`.toLowerCase())}">${name}${stats}</tr>`);
  }
  const count = (k, val) => all.filter((x) => (k === 'fac' ? x.m.id : typeOf(x.soon && x.u.role === 'Not known yet' ? '' : x.u.role)) === val).length;
  const chip = (k, val, label, on, extra = '') => `<button class="chip" type="button" data-f="${k}" data-val="${val}" aria-pressed="${on}"${extra}>${label}</button>`;
  const jobs = [...new Set(live.map((x) => jobOf(x.u.role)).filter(Boolean))].sort((a, b) => live.filter((x) => jobOf(x.u.role) === b).length - live.filter((x) => jobOf(x.u.role) === a).length || a.localeCompare(b));
  const th = (l, n, title) => `<th${n ? ' class="n"' : ''} aria-sort="none"${title ? ` title="${title}"` : ''}><button type="button">${l}</button></th>`;
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / All units</nav>
<h1>All units</h1>
<p class="lead">Every unit of the four factions in one table: ${live.length} units with stats, and ${all.length - live.length} more that are in the game with stats coming soon. Filter by faction, type and role, search by name, and click a column heading to sort. Click a unit for its weapons, abilities and research, or Compare to set it against another unit.</p>
<div class="filters u-filters" data-filter="units" data-f-url>
<label class="field u-search"><span class="small muted">Search</span><input type="search" data-f-text placeholder="Unit name or role" aria-label="Search units by name or role"></label>
<div class="u-row" role="group" aria-label="Faction"><span class="small muted u-lab">Faction</span>${chip('fac', '', `All (${all.length})`, true)}${facs.map((m) => chip('fac', m.id, `${esc(m.name)} (${count('fac', m.id)})`, false, ` data-fac="${m.id}"`)).join('')}</div>
<div class="u-row" role="group" aria-label="Type"><span class="small muted u-lab">Type</span>${chip('type', '', 'All', true)}${TYPES.map(([id, label]) => chip('type', id, `${label} (${count('type', id)})`, false)).join('')}</div>
<div class="u-row"><label class="small muted u-lab" for="u-job">Role</label><select id="u-job" class="u-select" data-f="job"><option value="">Any role</option>${jobs.map((j) => `<option value="${esc(j.toLowerCase())}">${esc(jobLabel(j))} (${live.filter((x) => jobOf(x.u.role) === j).length})</option>`).join('')}</select>
<span class="u-dmgpick" data-dmg-pick hidden><label class="small muted" for="u-dmg">Damage vs</label> <select id="u-dmg" class="u-select">${DMG.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></span>
<span class="small muted u-count" data-f-count aria-live="polite">${all.length} of ${all.length}</span></div>
</div>
<p class="small muted u-key">All rows show base stats. ≈ marks the ${live.filter((x) => x.u.onlyAfter).length} units we have seen only after all research: their base HP, Armour, AP and damage are calculated back from the research text, as on their unit pages.</p>
<div class="table-wrap u-wrap"><table data-sort class="u-table">
<thead><tr>${th('Unit')}${th('Cost', 1, 'R = Requisition, P = Power, D = Dominion (Necrons). Sorts Requisition and Dominion as separate groups.')}${th('HP', 1, 'Hit points of the whole squad')}${th('Models', 1)}${th('Armour', 1)}${th('AP', 1, 'Armour penetration')}<th class="n" aria-sort="none" title="Damage per hit of the default weapon, lowest to highest. Sorts by the middle value."><button type="button">Damage vs <span data-dmg-label>light</span></button></th>${th('Inv. save', 1, 'Invulnerable save')}${th('Build time', 1)}${th('Upkeep /min', 1, 'Upkeep per minute: R = Requisition, D = Dominion')}${th('Built at')}<th aria-label="Compare"></th></tr></thead>
<tbody data-f-list="units">${rows.join('\n')}</tbody></table></div>
<p class="small muted u-empty" data-f-empty="units" hidden>No unit matches. Clear the search or pick All.</p>
<section class="section u-notes" aria-labelledby="h-un"><h2 id="h-un">How to read the table</h2>
<ul class="small">
<li>Stats are base stats, before research and Veterancy. ≈ = we have seen this unit only after all research, so its base HP, Armour, AP, Inv. save and damage are calculated back from the research text. Costs and times are as we saw them. Its page has the research calculator.</li>
<li>— = coming soon. Inv. save is blank when the unit has none.</li>
<li>Cost is R = Requisition and P = Power, or D = Dominion for Necrons, who have no Requisition or Power. Sorting by Cost keeps Requisition costs together and Dominion costs together, one group after the other, so the two are never mixed. Upkeep is per minute: R = Requisition, D = Dominion.</li>
<li>Damage is per hit of the unit's default weapon, lowest to highest, against the target type you pick (Light without JavaScript). It is not damage per second. Each unit page has all its weapons.</li>
<li>HP is for the whole squad. Armour cuts damage by 8% for each point above the attacker's AP: see <a href="/rules/#armour">how Armour works</a>.</li>
<li>Speed, weapon range and sight range are coming soon.</li>
</ul></section>`;
}
