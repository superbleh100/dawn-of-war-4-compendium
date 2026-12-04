// The /compare/ page: pick two units and see who is better at what.
// assets/compare.js does the work; the build runs it once so the page has an example without JavaScript.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { esc, v } from './lib.mjs';
import { TYPES } from './faction.mjs';
import '../assets/compare.js';

const JS_V = createHash('sha1').update(readFileSync(new URL('../assets/compare.js', import.meta.url))).digest('hex').slice(0, 8);
const VEHICLE = /vehicle|walker|tank|dreadnought|transport|knight|naut|gargant|construct|engine|artillery|aircraft|flyer/i;
const img = (fid, id) => [`/assets/art/units/${fid}/${id}.webp`, `/assets/icons/${fid}/u-${id}.webp`].find((p) => existsSync('.' + p)) || '';

// Target type (index into TYPES): our estimate. Units not on the faction's infantry list whose role
// reads like a vehicle count as Vehicle; others are Heavy at Armour 5 or more, else Light.
const targetType = (f, u, arm) => (!f.infantry.includes(u.id) && VEHICLE.test(`${u.role} ${u.name}`) ? 2 : (arm ?? 0) >= 5 ? 1 : 0);

export function compareData(facs) {
  const units = facs.flatMap((f) => f.units.filter((u) => v(u.stats_base?.hp) != null && u.wargear?.some((w) => w.damage)).map((u) => {
    const s = u.stats_base;
    const wg = u.wargear.filter((w) => w.damage).sort((a, b) => b.default - a.default).map((w) => ({
      n: w.name_confidence === 'GUESS' ? (w.default ? 'Default weapons' : 'Other weapons') : w.name.replace(/ \(name not recorded\)/, ''),
      d: TYPES.map(([k]) => [v(w.damage[k]).min, v(w.damage[k]).max]),
      // What picking this loadout adds to the unit's cost (the default loadout is included).
      ...(!w.default && w.swap_cost && ['requisition', 'power', 'resource'].some((k) => v(w.swap_cost[k]) != null)
        ? { c: { req: v(w.swap_cost.requisition) || 0, pow: v(w.swap_cost.power) || 0, res: v(w.swap_cost.resource) || 0 } } : {}),
    }));
    return {
      id: u.id, n: u.name, f: f.id, fn: f.name, role: u.role || 'Unit', url: u.url, img: img(f.id, u.id),
      hp: v(s.hp), models: v(s.models), arm: v(s.armour), ap: v(s.armour_penetration), inv: v(s.invulnerable_save_pct) || 0,
      req: v(u.cost?.requisition), pow: v(u.cost?.power), res: v(u.cost?.resource), time: v(u.cost?.time_s), up: v(u.supply_per_min),
      tt: targetType(f, u, v(s.armour)), cmd: u.role === 'Commander', after: !!u.onlyAfter, disc: /discount/i.test(u.text?.about || ''), wg,
    };
  }));
  return { def: ['intercessor-squad', 'slugga-boyz'], units };
}

export function comparePage(facs) {
  const D = compareData(facs);
  const inList = new Set(D.units.map((u) => u.id));
  const opts = (sel) => facs.map((f) => `<optgroup label="${esc(f.name)}">${f.units.filter((u) => inList.has(u.id)).map((u) => `<option value="${u.id}"${u.id === sel ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</optgroup>`).join('');
  const side = (k, sel) => { const u = D.units.find((x) => x.id === sel); return `<div class="duel-pick-side" data-fac="${u.f}">
<label><span class="small muted">Unit ${k.toUpperCase()}</span><select name="${k}">${opts(sel)}</select></label>
<label><span class="small muted">Loadout</span><select name="w${k}"><option value="0">${esc(u.wg[0].n)}</option></select></label>
<div class="duel-step"><label for="duel-n${k}" class="small muted">Squads</label><div class="duel-step-row"><button type="button" data-step="n${k}" data-d="-1" aria-label="One squad less">−</button><input id="duel-n${k}" name="n${k}" type="number" min="1" max="20" value="1" inputmode="numeric"><button type="button" data-step="n${k}" data-d="1" aria-label="One squad more">+</button></div></div></div>`; };
  const left = facs.reduce((t, f) => t + f.soonUnits.length + f.units.filter((u) => !inList.has(u.id)).length, 0);
  const json = JSON.stringify(D).replace(/</g, '\\u003c');
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Compare units</nav>
<h1>Compare two units</h1>
<p class="lead">Pick any two units from any faction. Squad counts start at about equal spend.</p>
<p class="panel small" data-duel-nojs>This is an example: ${esc(D.units.find((u) => u.id === D.def[0]).n)} against ${esc(D.units.find((u) => u.id === D.def[1]).n)}. Turn on JavaScript to pick other units, or open a unit below to see all its numbers.</p>
<div data-duel-top>${globalThis.DowCompare.top(D, { a: D.def[0], b: D.def[1], wa: 0, wb: 0, arm: true })}</div>
<form class="duel-pick panel" data-duel-form hidden aria-label="Pick two units">
${side('a', D.def[0])}
<button type="button" class="duel-swap" data-duel-swap>Swap</button>
${side('b', D.def[1])}
<div class="duel-opts"><label class="small"><input type="checkbox" name="arm" checked> Apply Armour and the Invulnerable save</label><span class="duel-opt-btns"><button type="button" data-duel-match>Match spend</button> <button type="button" data-duel-copy>Copy link</button></span></div>
</form>
<div data-duel-out>${globalThis.DowCompare.render(D, { a: D.def[0], b: D.def[1], wa: 0, wb: 0, arm: true })}</div>
<section class="section" aria-labelledby="h-all"><h2 id="h-all">All units you can compare</h2>
<p class="small muted">${D.units.length} units have the stats this page needs.${left ? ` ${left} more are in the game but their stats are not on the site yet.` : ''}</p>
<ul class="fac-list duel-all">${facs.map((f) => `<li data-fac="${f.id}"><a class="fac-name" href="${f.base}">${esc(f.name)}</a><div class="chips">${f.units.filter((u) => inList.has(u.id)).map((u) => `<a href="${u.url}">${esc(u.name)}</a>`).join('')}</div></li>`).join('')}</ul>
</section>
<script type="application/json" id="duel-data">${json}</script>
<script src="/assets/compare.js?v=${JS_V}" defer></script>`;
}
