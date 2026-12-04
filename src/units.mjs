// The /units/ page: every unit of every faction in one table, with filters and sorting from site.js.
import { esc, v, fmt, icon } from './lib.mjs';
import { compareData } from './compare.mjs';

// The body type from the game role: "Anti-Infantry Walker" -> Walker.
const TYPES = [['commander', 'Commander', /^Commander$/], ['infantry', 'Infantry', /Infantry$/], ['walker', 'Walker', /Walker$/], ['vehicle', 'Vehicle', /Vehicle$/], ['construct', 'Construct', /Constructs?$/], ['beast', 'Beast or monster', /(Beasts?|Monster)$/]];
const typeOf = (role) => TYPES.find(([, , re]) => re.test(role || ''))?.[0] || '';
// The job from the game role: "Anti-Infantry Walker" -> Anti-infantry. Plain "Vehicle" and "Commander" have none.
const jobOf = (role) => { const t = (role || '').replace(/\s*(Infantry|Walker|Vehicle|Constructs?|Beasts?|Monster)$/, '').trim(); return t && t !== role ? t : ''; };
const jobLabel = (j) => j.charAt(0) + j.slice(1).toLowerCase();

// Damage of the unit's default weapon per target type, as { light: [min, max], ... }.
const DMG = [['light', 'Light'], ['heavy', 'Heavy'], ['vehicle', 'Vehicle'], ['structure', 'Structure']];
const dmgOf = (u) => { const w = (u.wargear || []).find((x) => x.default && x.damage) || (u.wargear || []).find((x) => x.damage); if (!w) return null; const o = {}; for (const [k] of DMG) { const d = v(w.damage[k]); if (d && d.min != null) o[k] = [d.min, d.max]; } return Object.keys(o).length ? o : null; };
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
  const cell = (x, suf = '', sort) => (x == null ? '<td class="n muted" data-v="">—</td>' : `<td class="n" data-v="${sort ?? x}">${fmt(x)}${suf ? `<span class="u"> ${suf}</span>` : ''}</td>`);
  const blank = '<td class="n" data-v=""></td>';
  for (const { m, u, soon } of all) {
    const role = soon && u.role === 'Not known yet' ? '' : u.role || '';
    const type = typeOf(role), job = jobOf(role);
    const b = !soon && m.B[u.built_at];
    const ico = icon(m.id, 'u', u.id, 28);
    const name = `<td class="u-name"><div class="u-cell">${ico}<div><a href="${u.url}">${esc(u.name)}</a>${u.onlyAfter ? ' <span class="muted" title="HP, Armour, AP and damage after all research">†</span>' : ''}<div class="u-sub">${role ? esc(role) : 'Coming soon'} · ${esc(m.name)}</div></div></div></td>`;
    let stats;
    if (soon) stats = '<td class="n muted" data-v="">—</td>'.repeat(9) + '<td class="muted">—</td><td></td>';
    else {
      const s = u.stats_base || {};
      // One cost cell: "450 R · 50 P", or "45 D" for Necrons. Power shows only when data/ has it. Sorts by Requisition or Dominion.
      const req = m.one ? null : v(u.cost?.requisition), pow = m.one ? null : v(u.cost?.power), dom = m.one ? v(u.cost?.resource) : null;
      const cp = [[req, 'R', 'Requisition'], [pow, 'P', 'Power'], [dom, 'D', 'Dominion']].filter(([x]) => x != null && (x !== 0 || x === req || x === dom));
      const costCell = cp.length ? `<td class="n u-cost" data-v="${req ?? dom ?? ''}">${cp.map(([x, k, t]) => `${fmt(x)}<abbr class="u" title="${t}"> ${k}</abbr>`).join('<span class="u"> · </span>')}</td>` : '<td class="n muted" data-v="">—</td>';
      const up = v(u.supply_per_min), inv = v(s.invulnerable_save_pct);
      const dm = dmgOf(u), l = dm?.light;
      const dmgCell = `<td class="n u-dmg${l ? '' : ' muted'}" data-v="${l ? (l[0] + l[1]) / 2 : ''}"${dm ? DMG.map(([k]) => (dm[k] ? ` data-${k}="${dm[k].join(' ')}"` : '')).join('') : ''}>${dmgText(l)}</td>`;
      stats = costCell
        + cell(v(s.hp)) + cell(v(s.models)) + cell(v(s.armour)) + cell(v(s.armour_penetration)) + dmgCell
        + (inv ? cell(inv, '%') : blank)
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
<p class="small muted u-key">† marks the ${live.filter((x) => x.u.onlyAfter).length} units for which we only have HP, Armour, AP and damage after all research, not base stats yet. Unmarked rows show base stats.</p>
<div class="table-wrap u-wrap"><table data-sort class="u-table">
<thead><tr>${th('Unit')}${th('Cost', 1, 'R = Requisition, P = Power, D = Dominion (Necrons). Sorts by Requisition or Dominion.')}${th('HP', 1, 'Hit points of the whole squad')}${th('Models', 1)}${th('Armour', 1)}${th('AP', 1, 'Armour penetration')}<th class="n" aria-sort="none" title="Damage per hit of the default weapon, lowest to highest. Sorts by the middle value."><button type="button">Damage vs <span data-dmg-label>light</span></button></th>${th('Inv. save', 1, 'Invulnerable save')}${th('Build time', 1)}${th('Upkeep /min', 1, 'Upkeep per minute: R = Requisition, D = Dominion')}${th('Built at')}<th aria-label="Compare"></th></tr></thead>
<tbody data-f-list="units">${rows.join('\n')}</tbody></table></div>
<p class="small muted u-empty" data-f-empty="units" hidden>No unit matches. Clear the search or pick All.</p>
<section class="section u-notes" aria-labelledby="h-un"><h2 id="h-un">How to read the table</h2>
<ul class="small">
<li>Stats are base stats, before research and Veterancy. † = HP, Armour, AP and damage are after all research, as we have only those stats for this unit so far. Sorting mixes them with the base stats of other units. Its page shows the base values calculated back.</li>
<li>— = coming soon. Inv. save is blank when the unit has none.</li>
<li>Cost is R = Requisition and P = Power, or D = Dominion for Necrons, who have no Requisition or Power. Sorting by Cost uses Requisition, or Dominion for Necrons, so Necrons sort among the cheapest. Upkeep is per minute: R = Requisition, D = Dominion.</li>
<li>Damage is per hit of the unit's default weapon, lowest to highest, against the target type you pick (Light without JavaScript). It is not damage per second. Each unit page has all its weapons.</li>
<li>HP is for the whole squad. Armour cuts damage by 8% for each point above the attacker's AP: see <a href="/rules/#armour">how Armour works</a>.</li>
<li>Speed, weapon range and sight range are coming soon.</li>
</ul></section>`;
}
