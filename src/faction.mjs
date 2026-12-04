import { esc, v, srcText, srcLink, cost, swapText, tile, tag, fmt, gi, costRow, gtCard } from './lib.mjs';
import { banner, icon, slug } from './lib.mjs';
import { existsSync } from 'node:fs';
const I = (m, k, x, n) => icon(m.id, k, x.id, n);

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
export const needsUp = (m, id) => { const nb = m.B[m.needs[id]]; return nb && nb.text.upgrade ? { b: nb, up: nb.text.upgrade } : null; };
// HP research: [research id, flat HP, percent]. Reinforced Bulwarks gives vehicles +10% only: Gladiator 6800 → 8160 and Repulsor 9500 → 11400 at Veterancy 1 (+10%) show no flat +1000.
const HP_RESEARCH = { 'reinforced-bulwarks': [0, 10] };

const INFANTRY = ['intercessor-squad', 'assault-intercessor-squad', 'infiltrator-squad', 'outrider-squad', 'eliminator-squad', 'bladeguard-veteran-squad', 'eradicator-squad', 'terminator-squad', 'captain', 'chief-librarian', 'company-master', 'chaplain'];
// Which research changes which unit (from the research tooltips).
export const RESEARCH_APPLIES = {
  'take-and-hold': INFANTRY,
  'terrifying-efficiency': ['bladeguard-veteran-squad', 'eradicator-squad', 'terminator-squad'],
  'fury-of-the-first-company': ['terminator-squad'],
  'reinforced-bulwarks': ['redemptor-dreadnought', 'gladiator-reaper', 'repulsor-executioner'],
  'armoured-wrath': ['outrider-squad', 'redemptor-dreadnought', 'gladiator-reaper', 'repulsor-executioner'],
  'battle-drill-recall': ['intercessor-squad', 'assault-intercessor-squad', 'infiltrator-squad', 'eliminator-squad', 'invictor-tactical-warsuit', 'bladeguard-veteran-squad', 'eradicator-squad', 'terminator-squad'],
  'armoured-spearhead': ['redemptor-dreadnought', 'gladiator-reaper', 'repulsor-executioner'],
  'not-one-backwards-step': '*',
  'lightning-deployment': '*',
};

// Number changes a research makes, read from its effect text. Text-only effects (Veterancy, capture speed) give none.
export function researchMods(r, hpRes = {}) {
  const t = r.text?.effect || '';
  const n = (re) => { const x = t.match(re); return x ? +x[1] : 0; };
  const o = {
    dmg: /damage for/.test(t) && !/in cover/.test(t) ? n(/\+(\d+)% damage/) : 0,
    armour: n(/\+(\d+) Armour(?! Pen)/), ap: n(/\+(\d+) Armour Penetration/), inv: n(/\+(\d+)% Invulnerable Save/),
    cost: -n(/-(\d+)% production cost/), time: -n(/-(\d+)% production time/), upkeep: -n(/-(\d+)% Requisition upkeep/),
    hpFlat: hpRes[r.id]?.[0] || 0, hpPct: hpRes[r.id]?.[1] || n(/\+(\d+)% maximum HP/),
  };
  return Object.fromEntries(Object.entries(o).filter(([, x]) => x));
}

// Moves the key-facts block into a wiki-style infobox at the top of the side column.
// In-game model picture for a unit or building, if we have one.
export const artPath = (fid, kind, id) => { const p = `/assets/art/${kind}/${fid}/${id}.webp`; return existsSync('.' + p) ? p : ''; };
const infobox = (html, title, pic = '') => {
  const m = html.match(/<section class="tiles"[^>]*>([\s\S]*?)<\/section>/);
  if (!m) return html;
  const img = pic ? `<figure class="ib-pic"><img src="${pic}" width="480" height="480" alt="${esc(title)} model in the game" decoding="async"></figure>` : '';
  const box = `<section class="infobox" aria-label="Key facts"><div class="ib-title">${esc(title)}</div>${img}${m[1]}</section>`;
  html = html.replace(m[0], '');
  return html.includes('<aside class="side">') ? html.replace('<aside class="side">', `<aside class="side">${box}`) : html + box;
};

export const TYPES = [['light', 'Light'], ['heavy', 'Heavy'], ['vehicle', 'Vehicle'], ['structure', 'Structure']];

// One model per faction. Space Marine text lives in content.json; other factions carry it in their own file.
export function model(fd, content) {
  const f = typeof fd.faction === 'object' ? fd.faction : { ...content.faction, id: 'space-marines', adj: 'Space Marine', start: 'chapter-keep' };
  const sm = f.id === 'space-marines';
  const base = `/factions/${f.id}/`;
  // A unit with only "after all research" stats uses them as its main stats, with a flag.
  const units = fd.units.map((u) => ({ ...u, ...(u.stats_base ? {} : u.stats_after_all_research ? { stats_base: u.stats_after_all_research, onlyAfter: true } : {}), text: u.text || content.units?.[u.id] || {}, url: `${base}units/${u.id}/` }));
  const buildings = fd.buildings.map((b) => ({ ...b, text: b.text || content.buildings?.[b.id] || {}, url: `${base}buildings/${b.id}/` }));
  const research = fd.research.map((r) => ({ ...r, text: r.text || content.research?.[r.id] || {}, url: `${base}research/${r.id}/` }));
  const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
  // Items we know exist but have no data for yet: they get "coming soon" pages.
  const cs = content.coming?.[f.id] || { units: [], buildings: [] };
  const soonUnits = cs.units.map((x) => ({ ...x, url: `${base}units/${x.id}/` }));
  const soonBuildings = cs.buildings.map((x) => ({ ...x, url: `${base}buildings/${x.id}/` }));
  const cmds = [...(f.commanders || [])];
  for (const x of soonUnits) if (x.commander && !cmds.some((c) => c.id === x.id)) cmds.push({ id: x.id, name: x.name, recorded: false });
  return {
    commanders: cmds, soonUnits, soonBuildings,
    id: f.id, name: f.name, adj: f.adj, base, faction: f, sm, start: f.start,
    needs: sm ? NEEDS_UPGRADE : f.needs || {}, applies: sm ? RESEARCH_APPLIES : f.applies || {},
    infantry: sm ? INFANTRY : f.infantry || [], hpRes: sm ? HP_RESEARCH : f.hp_research || {},
    one: !!f.currency, c1: (x) => (f.currency ? v(x?.cost?.resource) : v(x?.cost?.requisition)), c2: (x) => (f.currency ? v(x?.supply_per_min) : v(x?.cost?.power) ?? (v(x?.cost?.requisition) != null ? 0 : null)),
    h1: f.currency ? 'Dominion' : 'Req.', h2: f.currency ? 'Upkeep' : 'Power',
    units, buildings, research, U: byId(units), B: byId(buildings), R: byId(research),
    vet: vetLevels(fd.veterancy || f.veterancy), vetDmg: !!(fd.veterancy || f.veterancy)?.damage_up,
  };
}
const inf = () => '';

// Veterancy levels: [{ lv, hp }] with hp = percent of base HP added at that level, or null when the number is coming soon.
function vetLevels(vt) {
  if (!vt?.levels?.length) return [];
  return [{ lv: 0, hp: 0 }, ...vt.levels.map((x) => ({ lv: x.level, hp: x.hp_pct ? v(x.hp_pct) : null }))];
}

// Research calculator data for one unit. Units seen only after all research get base values calculated back.
const STAT = [['hp', 'Hit points'], ['armour', 'Armour'], ['ap', 'Armour penetration'], ['inv', 'Invulnerable save', '%'], ['dmg', 'Weapon damage', '%'], ['req', 'Requisition'], ['pow', 'Power'], ['res', 'Dominion'], ['time', 'Build time', ' s'], ['upkeep', 'Upkeep', '/min']];
const sumMods = (mods) => mods.reduce((t, x) => { for (const k in x) if (typeof x[k] === 'number') t[k] = (t[k] || 0) + x[k]; return t; }, {});
const r1 = (x) => Math.round(x * 10) / 10;
const isCombat = (x) => ['hpFlat', 'hpPct', 'armour', 'ap', 'inv', 'dmg'].some((k) => x[k]);
export function applyMods(b, t) {
  const p = (x, k) => (x == null ? null : r1(x * (1 + (t[k] || 0) / 100)));
  return {
    hp: b.hp == null ? null : Math.round((b.hp + (t.hpFlat || 0)) * (1 + ((t.hpPct || 0) + (t.vetHp || 0)) / 100)),
    armour: b.armour == null ? null : b.armour + (t.armour || 0), ap: b.ap == null ? null : b.ap + (t.ap || 0),
    inv: (b.inv || 0) + (t.inv || 0), dmg: 100 + (t.dmg || 0),
    req: p(b.req, 'cost'), pow: p(b.pow, 'cost'), res: p(b.res, 'cost'), time: p(b.time, 'time'), upkeep: p(b.upkeep, 'upkeep'),
  };
}
// Base HP, Armour, AP, Inv. save and damage factor for a unit, as its unit page shows them (calculated back for after-research units).
export function unitBase(m, u) {
  const res = m.research.filter((r) => m.applies[r.id] === '*' || (m.applies[r.id] || []).includes(u.id));
  const rc = calcData(m, u, res);
  return { ...rc.base, f0: rc.f0, calc: rc.calc };
}
function calcData(m, u, res) {
  const s = u.stats_base || {}, a = u.stats_after_all_research || {};
  const rec = { hp: v(s.hp), armour: v(s.armour), ap: v(s.armour_penetration), inv: v(s.invulnerable_save_pct) || 0, req: v(u.cost?.requisition), pow: v(u.cost?.power), res: v(u.cost?.resource), time: v(u.cost?.time_s), upkeep: v(u.supply_per_min) };
  if (!m.one && rec.req != null && rec.pow == null) rec.pow = 0;
  const all = res.map((r) => ({ id: r.id, name: r.name, url: r.url, effect: r.text.effect || '', ...researchMods(r, m.hpRes) }));
  const mods = all.filter((x) => Object.keys(x).length > 4);
  const other = all.filter((x) => Object.keys(x).length <= 4);
  let base = rec, f0 = 1;
  if (u.onlyAfter) {
    // Recorded values include all research: take each change back off.
    // Costs and times look like base values (round numbers), so only combat stats are taken back.
    const t = sumMods(mods.filter(isCombat));
    base = { hp: rec.hp == null ? null : Math.round(rec.hp / (1 + (t.hpPct || 0) / 100) - (t.hpFlat || 0)), armour: rec.armour == null ? null : rec.armour - (t.armour || 0), ap: rec.ap == null ? null : rec.ap - (t.ap || 0), inv: rec.inv - (t.inv || 0), req: rec.req, pow: rec.pow, res: rec.res, time: rec.time, upkeep: rec.upkeep };
    f0 = 1 + (t.dmg || 0) / 100;
  }
  const on = u.onlyAfter ? mods.filter(isCombat).map((x) => x.id) : [];
  const seen = !u.onlyAfter && a.hp ? { hp: v(a.hp), armour: v(a.armour), ap: v(a.armour_penetration), inv: v(a.invulnerable_save_pct) } : null;
  const now = applyMods(base, sumMods(mods.filter((x) => on.includes(x.id))));
  return { base, mods, other, on, seen, now, f0, calc: !!u.onlyAfter };
}

// The calculator panel on a unit page.
function rcBox(m, u, rc) {
  if (!rc.mods.length && !rc.other.length) return '';
  const t = sumMods(rc.mods);
  const keys = STAT.filter(([k]) => {
    if (rc.base[k] === null || rc.base[k] === undefined) return k === 'dmg' && t.dmg && u.wargear?.length;
    if (k === 'hp') return t.hpFlat || t.hpPct;
    return { armour: t.armour, ap: t.ap, inv: t.inv, dmg: t.dmg, req: t.cost, pow: t.cost, res: t.cost, time: t.time, upkeep: t.upkeep }[k];
  });
  const b0 = applyMods(rc.base, {});
  const show = (k, x, suf = '') => (x == null ? '—' : k === 'dmg' ? `${x}%` : `${fmt(x)}${suf}`);
  const rows = keys.map(([k, label, suf]) => `<tr><td>${label}</td><td class="n">${rc.calc && ['hp', 'armour', 'ap', 'inv'].includes(k) ? '≈ ' : ''}${show(k, b0[k], suf)}</td><td class="n" data-rk="${k}" data-b="${b0[k]}">${show(k, rc.now[k], suf)}</td>${rc.seen ? `<td class="n">${rc.seen[k] != null ? show(k, rc.seen[k], suf) : ''}</td>` : ''}</tr>`).join('');
  // Research that starts units at a Veterancy level moves the level picker. Research with no number to change is still a tick box, so every research for the unit is in one list.
  const startVet = (x) => +((x.effect.match(/start(?:s)? at Veterancy (\d+)/i) || [])[1] || 0);
  const box = (x, num) => `<li><label class="rc-item"><input type="checkbox" value="${x.id}"${rc.on.includes(x.id) ? ' checked' : ''}${startVet(x) && m.vet.length > 1 ? ` data-vet-min="${startVet(x)}"` : ''}>${I(m, 'r', x, 28)}<span><span class="rc-name">${esc(x.name)}</span><br><span class="muted small">${esc(x.effect)}</span>${num ? '' : `<br><span class="small" style="color:var(--text-3)">${startVet(x) && m.vet.length > 1 ? 'Sets the Veterancy level at the top of the page.' : 'No number on this page changes.'}</span>`}</span></label></li>`;
  const notes = [
    rc.calc ? 'We saw this unit only after all research. Its base combat values (≈) are calculated back from the research text. Costs and times are shown as we saw them.' : '',
    t.hpFlat && t.hpPct ? 'Hit points: we add the flat HP first, then the percent. The game does not say which comes first.' : '',
    rc.seen ? 'In game = the value the game showed after all research. It can also include Veterancy: pick a level at the top of the page to add it.' : '',
    'Values are calculated from the research text. Two bonuses of one kind are added together.',
  ].filter(Boolean);
  const json = { base: rc.base, mods: rc.mods.map(({ id, name, url, effect, ...x }) => ({ id, ...x })), f0: rc.f0 };
  return `<section class="panel rcalc" aria-labelledby="h-rc" data-rcalc>
<h2 id="h-rc">Research calculator</h2>
${rc.mods.length || rc.other.length ? `<p class="small" style="color:var(--text-2);margin:0 0 10px">Every research that changes this unit is here. Tick one to see what it changes. ${t.dmg && u.wargear?.length ? "The key facts box and the damage bars change too." : "The key facts box changes too."}</p>
<div class="rc-btns" role="group" aria-label="Pick all or none"><button type="button" class="chip" data-rc-all="1">All research</button><button type="button" class="chip" data-rc-all="0">None</button></div>
<ul class="plain rc-list">${rc.mods.map((x) => box(x, true)).join('')}${rc.other.map((x) => box(x, false)).join('')}</ul>
${keys.length ? `<div class="table-wrap"><table class="rc-table"><thead><tr><th>Stat</th><th class="n">Base</th><th class="n">With research</th>${rc.seen ? '<th class="n">In game</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>` : ''}
<p class="small muted" style="margin:8px 0 0">${notes.join(' ')}</p>` : ''}
<script type="application/json" data-rcalc-json>${JSON.stringify(json).replace(/</g, '\\u003c')}</script>
</section>`;
}

const statusNote = (missing, soon = []) => { const left = (missing || []).filter((x) => !soon.some((s) => s.name === x)); return left.length ? `<p class="small muted">Coming soon: ${esc(left.join(', '))}.</p>` : ''; };
const SOON = '<span class="soon">Coming soon</span>';
// Stratagems one Commander gives (Space Marines).
export const stratsFor = (m, id) => (m.faction.stratagems || []).filter((x) => (x.commanders || []).includes(id));
const soonList = (items, what) => (items.length ? `<div class="soon-box"><h3>Coming soon</h3><p class="small muted">These ${what} are in the game. Their data is coming soon.</p><ul class="soon-list">${items.map((x) => `<li><a href="${x.url}">${esc(x.name)}</a>${x.role && x.role !== 'Not known yet' ? ` <span class="muted">· ${esc(x.role)}</span>` : ''}</li>`).join('')}</ul></div>` : '');

/* ---------- Placeholder page for an item with no data yet ---------- */
export function soonPage(m, x, kind) {
  const isUnit = kind === 'unit';
  const tiles = (isUnit ? ['Role', 'Cost', 'Hit points', 'Armour', 'Members', 'Built at'] : ['Cost', 'Hit points', 'Armour', 'Builds', 'Research']).map((l) => `<div class="tile"><div class="l">${l}</div><div class="v">${l === 'Role' && x.role !== 'Not known yet' ? esc(x.role) : SOON}</div></div>`).join('');
  const list = isUnit ? 'units' : 'buildings';
  return infobox(`<nav class="crumbs" aria-label="Breadcrumb"><a href="${m.base}">${esc(m.name)}</a> / <a href="${m.base}#${list}">${isUnit ? 'Units' : 'Buildings'}</a> / ${esc(x.name)}</nav>
<div class="eyebrow">${isUnit ? 'Unit' : 'Building'}${x.role && x.role !== 'Not known yet' ? ` · ${esc(x.role)}` : ''}</div>
<h1>${esc(x.name)}</h1>
<div class="notice soon-notice"><strong>Data coming soon.</strong> This ${isUnit ? 'unit' : 'building'} is in the game. Its stats are coming soon.</div>
<section class="tiles" aria-label="Key facts">${tiles}</section>
<div class="cols"><div class="main">
<section class="section"><h2>About</h2><ul>
<li>It is a ${esc(m.adj)} ${isUnit ? 'unit' : 'building'}.</li>
${x.commander ? `<li>It is a Commander. The Commander you pick decides which stratagems you get. Its stratagems: ${SOON}.</li>` : ''}
${x.about ? `<li>${esc(x.about)}</li>` : ''}
</ul></section>
<section class="section"><h2>Coming soon</h2><ul>
${isUnit ? `<li>Cost, hit points, Armour and members</li><li>Weapons and damage against each target type</li><li>Abilities${x.commander ? ', wargear and stratagems' : ''}</li><li>Where you build it and what it needs</li>` : `<li>Cost, hit points and Armour</li><li>The units it builds and the research it has</li><li>Its upgrade, if it has one</li>`}
</ul></section>
</div><aside class="side"></aside></div>
<p class="small"><a href="${m.base}#${list}">All ${esc(m.adj)} ${list}</a></p>`, x.name, artPath(m.id, list, x.id));
}

/* ---------- Faction page ---------- */
// Army-wide numbers for the cross-faction block: medians over units that have the value, from base stats.
const median = (xs) => { const a = xs.filter((x) => x != null && !Number.isNaN(x)).sort((p, q) => p - q); if (!a.length) return null; const h = a.length >> 1; return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; };
const midOf = (d) => { const x = v(d); return x == null ? null : typeof x === 'object' ? (x.min + x.max) / 2 : x; };
export const bestAgainst = (u) => {
  const w = (u.wargear || []).find((x) => x.default) || (u.wargear || [])[0];
  if (!w?.damage) return null;
  const L = midOf(w.damage.light), H = midOf(w.damage.heavy), V = midOf(w.damage.vehicle);
  if (L == null || H == null || V == null) return null;
  return V >= L ? 'Vehicles' : H >= L ? 'Heavy infantry' : V >= 0.6 * L ? 'All targets' : 'Light infantry';
};
// Each value is [number, units counted]; fewer than 3 units counted gives no value.
function armyNums(f) {
  const base = f.units.filter((u) => !u.onlyAfter);
  const req = (u) => (f.one ? null : v(u.cost?.requisition));
  const med = (xs) => { const a = xs.filter((x) => x != null); return a.length >= 3 ? [median(a), a.length] : null; };
  const rated = f.units.filter((u) => bestAgainst(u));
  return {
    cost: med(f.units.map(req)),
    hpPer: med(base.map((u) => { const c = req(u), h = v(u.stats_base?.hp); return c && h != null ? (h / c) * 100 : null; })),
    armour: med(base.map((u) => v(u.stats_base?.armour))),
    // The same two after all research: we have these for many more units than the base values.
    hpPerA: med(f.units.map((u) => { const c = req(u), h = v(u.stats_after_all_research?.hp); return c && h != null ? (h / c) * 100 : null; })),
    armourA: med(f.units.map((u) => v(u.stats_after_all_research?.armour))),
    vs: rated.length >= 3 ? [rated.filter((u) => bestAgainst(u) === 'Vehicles').length / rated.length, rated.length] : null,
  };
}

export function factionPage(m, content, all = []) {
  const groups = ['Headquarters', 'Production', 'Utility', 'Defence'];
  const bcard = (b) => {
    const units = m.units.filter((u) => u.built_at === b.id);
    const res = m.research.filter((r) => r.building === b.id);
    const hp = v(b.stats_base?.hp), arm = v(b.stats_base?.armour);
    const up = b.text.upgrade;
    return `<article class="card bcard">
<div class="top"><h3 class="has-ico">${I(m, 'b', b, 40)}<a href="${b.url}">${esc(b.name)}</a></h3><span class="meta">${esc(cost(b.cost) || 'Cost coming soon')} ${cost(b.cost) ? srcLink(srcText(b.cost.requisition)) : ''}</span></div>
<p class="small" style="margin:0;color:var(--text-2)">${esc(b.text.about || '')}</p>
<div class="meta">${hp != null ? `HP ${fmt(hp)} · Armour ${arm} ${srcLink(srcText(b.stats_base.hp))}` : 'HP and Armour coming soon'}${b.stats_upgraded ? ` · upgraded: HP ${fmt(v(b.stats_upgraded.hp))} · Armour ${v(b.stats_upgraded.armour)} ${srcLink(srcText(b.stats_upgraded.hp))}` : ''}</div>
${units.length ? `<div class="chips"><span class="sr">Builds: </span>${units.map((u) => `<a href="${u.url}"${m.needs[u.id] ? ' class="lk" title="Needs the building upgrade"' : ''}>${I(m, 'u', u, 20)}${esc(u.name)}${m.needs[u.id] ? ' ★' : ''}</a>`).join('')}</div>` : ''}
${up ? `<div class="upbox"><strong>Upgrade: ${esc(up.name)}</strong> · <span class="mono small">${esc(up.cost)}</span><br><span class="small" style="color:var(--text-2)">Unlocks ${esc(up.unlocks)}.</span></div>` : ''}
${res.length ? `<ul class="plain small">${res.map((r) => `<li class="has-ico">${I(m, 'r', r, 22)}<span><a href="${r.url}">${esc(r.name)}</a>${r.text.needs ? ' ★' : ''} <span class="muted">· ${esc(r.text.effect || '')}</span></span></li>`).join('')}</ul>` : ''}
</article>`;
  };
  // Base and after-all-research values. Space Marine pages show base stats only.
  const KEY = { hp: 'hp', models: 'models', armour: 'armour', ap: 'armour_penetration' };
  const stat = (u, k) => {
    const b = v(u.stats_base?.[KEY[k]]), a = v(u.stats_after_all_research?.[KEY[k]]);
    if (u.onlyAfter) return { val: b, after: true };
    if (!m.sm && a != null && b != null && a !== b) return { val: b, to: a };
    return { val: b };
  };
  const statHtml = (x) => (x.val == null ? null : x.to != null ? `${fmt(x.val)} → ${fmt(x.to)}†` : `${fmt(x.val)}${x.after ? '†' : ''}`);
  const statCell = (x) => (x.val == null ? `<td class="n muted" data-v="">—</td>` : `<td class="n" data-v="${x.to ?? x.val}">${statHtml(x)}</td>`);
  // Best against: the target type the default weapons hit hardest, from the damage we have (midpoint of each range).
  const mid = (d) => { const x = v(d); return x == null ? null : typeof x === 'object' ? (x.min + x.max) / 2 : x; };
  const best = bestAgainst;
  const rows = m.units.map((u) => {
    const s = u.stats_base || {};
    const b = m.B[u.built_at];
    const cell = (x, sort) => (x == null ? `<td class="n muted" data-v="">—</td>` : `<td class="n" data-v="${sort ?? x}">${fmt(x)}</td>`);
    return `<tr><td class="has-ico">${I(m, 'u', u, 32)}<a href="${u.url}">${esc(u.name)}</a>${u.onlyAfter ? ' <span class="muted" title="After all research">†</span>' : ''}</td><td>${esc(u.role)}</td><td>${b ? `<a href="${b.url}">${esc(b.name)}</a>${m.needs[u.id] ? ' ★' : ''}` : '<span class="soon">Coming soon</span>'}</td>${cell(m.c1(u))}${cell(m.one ? m.c2(u) : v(u.cost?.power))}<td>${best(u) || '<span class="muted">—</span>'}</td>${statCell(stat(u, 'hp'))}${statCell(stat(u, 'models'))}${statCell(stat(u, 'armour'))}${statCell(stat(u, 'ap'))}</tr>`;
  });
  // Tech tree: one lane per building. Building → what it makes now → its upgrade → what the upgrade unlocks.
  const chip = (x, kind) => `<a href="${x.url}" class="tt-${kind}">${icon(m.id, kind, x.id, 20)}${esc(x.name)}</a>`;
  const lanes = m.buildings.map((b) => {
    const up = b.text.upgrade;
    const upNames = m.buildings.map((x) => x.text.upgrade?.name).filter(Boolean);
    const made = [...m.units.filter((u) => u.built_at === b.id && !m.needs[u.id]), ...m.units.filter((u) => u.built_at === b.id && m.needs[u.id] && m.needs[u.id] !== b.id).map((u) => ({ ...u, name: `${u.name} (after ${m.B[m.needs[u.id]].text.upgrade.name})` }))];
    const resNow = m.research.filter((r) => r.building === b.id && !upNames.includes(r.text.needs)).map((r) => (r.text.needs ? { ...r, name: `${r.name} (needs ${m.sm ? r.text.needs.toLowerCase() : r.text.needs})` } : r));
    const locked = m.units.filter((u) => m.needs[u.id] === b.id);
    const resUp = up ? m.research.filter((r) => r.text.needs === up.name) : [];
    const list = (us, rs) => (us.length || rs.length ? `<div class="chips">${us.map((u) => chip(u, 'u')).join('')}${rs.map((r) => chip(r, 'r')).join('')}</div>` : '<span class="small muted">Makes no units or research</span>');
    return `<div class="tt-lane${up ? '' : ' no-up'}"><div class="tt-node"><a href="${b.url}" class="has-ico">${I(m, 'b', b, 36)}<strong>${esc(b.name)}</strong></a><span class="small muted">${esc(cost(b.cost) || (b.id === m.start ? 'You start with it' : 'Cost coming soon'))}</span></div>
<div class="tt-out">${list(made, resNow)}</div>
${up ? `<div class="tt-node up"><strong>${esc(up.name)}</strong><span class="small muted">Upgrade · ${esc(up.cost)}</span></div><div class="tt-out">${!locked.length && !resUp.length ? `<span class="small" style="color:var(--text-2)">${esc(up.unlocks.charAt(0).toUpperCase() + up.unlocks.slice(1))}</span>` : list(locked.map((u) => (u.built_at === b.id ? u : { ...u, name: `${u.name} (at the ${m.B[u.built_at].name})` })), resUp)}</div>` : ''}</div>`;
  }).join('');
  const tree = `<section class="section" id="tech" aria-labelledby="h-t"><h2 id="h-t">Tech tree</h2>
<p class="small muted">Each row is one building${m.sm ? '. Left: what it makes straight away. Right: what its upgrade unlocks.' : ', with the units and research it has.'} <span class="tt-key"><i class="u"></i>Unit</span> <span class="tt-key"><i class="r"></i>Research</span></p>
<div class="tt">${lanes}</div></section>`;
  const cmd = m.commanders;
  const cmdLink = (c) => `<a href="${m.base}units/${c.id}/">${esc(c.name)}</a>`;
  const S = m.faction.stratagems || [];
  const n = (k, one, many = one + 's') => `${k} ${k === 1 ? one : many}`;

  // What gates each unit, building and research: a resource (Waaagh!), a building level (Tomb Citadel II),
  // Network Strength, or a building upgrade. Read from our own data and text, so it stays in step with it.
  const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };
  const upNames = m.buildings.map((b) => b.text.upgrade?.name).filter(Boolean);
  const rank = (g) => { if (!g) return 0; const x = g.match(/ (\d+|[IVX]+)$/); if (x) return +x[1] || ROMAN[x[1]]; const i = upNames.indexOf(g); return i >= 0 ? 100 + i : 200; };
  const fromText = (t) => ((t?.about || '').match(/Needs ([^.]+?)(?: to build)?\./) || [])[1] || '';
  const bGate = (b) => (b ? fromText(b.text) : '');
  const uGate = (u) => {
    const own = m.needs[u.id] ? m.B[m.needs[u.id]]?.text.upgrade?.name || '' : fromText(u.text);
    const viaB = bGate(m.B[u.built_at]);
    return rank(viaB) > rank(own) ? viaB : own;
  };
  const rGate = (r) => r.text.needs || bGate(m.B[r.building]);
  const gates = [...new Set([...m.units.map(uGate), ...m.buildings.map(bGate), ...m.research.map(rGate)])].sort((a, b) => rank(a) - rank(b));
  const gateUp = (g) => m.buildings.find((b) => b.text.upgrade?.name === g);
  const linkList = (xs, kind) => xs.map((x) => `<a href="${x.url}">${I(m, kind, x, 20)}${esc(x.name)}</a>`).join('');
  const ladder = gates.length > 1 ? `<div class="fx-ladder">${gates.map((g) => {
    const us = m.units.filter((u) => uGate(u) === g), bs = m.buildings.filter((b) => bGate(b) === g), rs = m.research.filter((r) => rGate(r) === g);
    const ub = gateUp(g);
    const part = (label, xs, kind) => (xs.length ? `<div class="fx-part"><span class="fx-pl">${label} (${xs.length})</span><span class="chips">${linkList(xs, kind)}</span></div>` : '');
    return `<div class="fx-step"><div class="fx-gate"><strong>${g ? `Needs ${esc(g)}` : 'From the start'}</strong>${ub ? `<span class="small muted">Upgrade at the <a href="${ub.url}">${esc(ub.name)}</a> · ${esc(ub.text.upgrade.cost)}</span>` : ''}</div><div class="fx-what">${part('Units', us, 'u')}${part('Buildings', bs, 'b')}${part('Research', rs, 'r')}</div></div>`;
  }).join('')}</div>` : '';

  // The resources this faction spends, from the shared resource list.
  const RES = content.resources || [];
  const myRes = m.one ? RES.filter((r) => r.name === m.faction.currency) : RES.filter((r) => r.who === m.name);
  // What the army hits hardest, counted from the Best against column.
  const BEST = ['Light infantry', 'Heavy infantry', 'All targets', 'Vehicles'];
  const byBest = BEST.map((k) => [k, m.units.filter((u) => best(u) === k)]);
  const noBest = m.units.filter((u) => !best(u));
  const uLinks = (us) => us.map((u) => `<a href="${u.url}">${esc(u.name)}</a>`).join(', ');
  // The army against the other three: each row is our value, the range across the others and a one-word read.
  const others = all.filter((f) => f.id !== m.id);
  const me = armyNums(m), them = others.map((f) => [f, armyNums(f)]);
  const one = others.filter((f) => f.one).map((f) => f.name);
  const ROWS = [
    ['cost', 'Median unit cost', (x) => `${fmt(Math.round(x))} Req.`, ['Cheap', 'Average', 'Costly']],
    ['hpPer', 'Median HP per 100 Req.', (x) => fmt(Math.round(x)), ['Fragile', 'Average', 'Tough']],
    ['armour', 'Median Armour', (x) => fmt(Math.round(x * 10) / 10), ['Light', 'Average', 'Heavy']],
    ['vs', 'Units best against vehicles', (x) => `${Math.round(x * 100)}%`, ['Few', 'Average', 'Many']],
  ];
  // HP and Armour: compare after-research values when we and at least one other army have them, else base values.
  const AFTER = { hpPer: 'hpPerA', armour: 'armourA' };
  const usedAfter = new Set(), usedBase = new Set();
  const said = (xs, verb) => (xs.size ? `${[...xs].join(' and ')} ${xs.size > 1 ? 'are' : 'is'} ${verb}.` : '');
  const vsRows = ROWS.map(([k0, label0, f, words]) => {
    const kA = AFTER[k0], useA = kA && me[kA] && them.some(([, t]) => t[kA]);
    const k = useA ? kA : k0;
    if (kA && me[k] && them.some(([, t]) => t[k])) (useA ? usedAfter : usedBase).add(k0 === 'hpPer' ? 'HP' : 'Armour');
    const label = kA ? `${label0}${useA ? ' after all research' : ', base'}` : label0;
    const mine = me[k], xs = them.filter(([, t]) => t[k]);
    if (!mine || !xs.length) return '';
    const vals = xs.map(([, t]) => t[k][0]), lo = Math.min(...vals), hi = Math.max(...vals);
    const word = mine[0] < lo ? words[0] : mine[0] > hi ? words[2] : words[1];
    return `<tr><th scope="row">${label}</th><td class="n">${f(mine[0])} <span class="fx-vn">${mine[1]} units</span></td><td class="n">${lo === hi ? f(lo) : `${f(lo)} to ${f(hi)}`} <span class="fx-vn">${xs.map(([o]) => esc(o.name)).join(', ')}</span></td><td>${word}</td></tr>`;
  }).filter(Boolean);
  const kills = vsRows.length ? `<div class="fx-r fx-vs"><h3>${esc(m.name)} against the other armies</h3><div class="fx-vw"><table class="fx-vt"><thead><tr><th scope="col"><span class="sr">Measure</span></th><th scope="col" class="n">${esc(m.name)}</th><th scope="col" class="n">Other armies</th><th scope="col">Read</th></tr></thead><tbody>${vsRows.join('')}</tbody></table></div><p class="small muted fx-rule">Medians over units we have the number for. ${[said(usedAfter, 'after all research'), said(usedBase, 'base, before research')].filter(Boolean).join(' ')} An army with fewer than 3 such units is left out of that row. Read: below, inside or above the range of the other armies.${one.length ? ` ${one.join(' and ')} pay in ${esc(others.find((f) => f.one).faction.currency)}, not Requisition.` : ''} Best against vehicles comes from default weapons.</p></div>` : '';
  const ups = m.buildings.filter((b) => b.text.upgrade);
  const gateWord = gates.filter(Boolean);
  // Other places the faction's own mechanic shows up in our text (not the "Needs ..." lines, which are in the steps below).
  const key = ((gateWord[0] || '').match(/^(Waaagh!|Tomb Citadel|Network Strength)/) || [])[1] || '';
  const sayOf = (t) => (t || '').split(/(?<=\.)\s+/).filter((x) => x.includes(key) && !/^Needs |read at/i.test(x)).join(' ');
  const ties = !key ? [] : [
    ...m.units.map((x) => ({ ...x, kind: 'unit', say: sayOf(x.text.about) })),
    ...m.buildings.map((x) => ({ ...x, kind: 'building', say: sayOf(x.text.about) })),
    ...S.map((x) => ({ name: `${x.key} ${x.name}`, url: '#stratagems', kind: 'stratagem', say: (x.name + ' ' + x.about).includes(key) ? x.about : '' })),
  ].filter((x) => x.say);
  // How the faction plays, in a few lines: what fills its mechanic, what that pays off, what it unlocks,
  // then one strength and one weakness from the Best against tally. All from our own data and text.
  const sents = (t) => (t || '').split(/(?<=\.)\s+/).filter(Boolean);
  const andList = (xs, w = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${w} ${xs[xs.length - 1]}`);
  const lc1 = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const keyWord = key.split(' ')[0];
  const aboutKey = key ? sents(m.faction.about).filter((x) => x.includes(keyWord)) : [];
  const unitUps = ups.filter((b) => m.units.some((u) => m.needs[u.id] === b.id));
  const fuel = myRes[0] ? [myRes[0].name, myRes[0].about]
    : aboutKey[0] ? [key, aboutKey[0]]
    : ['Requisition and Power', 'The two resources every faction uses. No extra faction resource.'];
  const tieGroups = {};
  ties.filter((x) => x.kind === 'unit').forEach((x) => { (tieGroups[x.say] ||= []).push(`<a href="${x.url}">${esc(x.name)}</a>`); });
  // What the mechanic does: only text that says it needs the mechanic or works at its maximum.
  const payUnits = Object.entries(tieGroups).filter(([say]) => /at its maximum/i.test(say));
  const needStrat = key ? S.filter((x) => x.about.includes(`Needs ${key}.`)) : [];
  const nameStrat = key ? S.filter((x) => x.name.includes(key) && !x.about.includes(`Needs ${key}.`)) : [];
  const stratWho = esc((m.faction.stratagem_note || '').replace(/^With the /, '').replace(/\.$/, ''));
  const keySay = (x) => sents(x.about).filter((y) => y.includes(keyWord)).map((y) => lc1(y.replace(/\.$/, ''))).join(', ');
  const payoff = payUnits.length || needStrat.length
    ? [...payUnits.map(([say, us]) => `${andList(us)}: ${esc(lc1(say))}`),
      ...needStrat.map((x) => `Stratagem <a href="#stratagems">${esc(x.key)} ${esc(x.name)}</a> needs ${esc(key)}.`),
      ...nameStrat.map((x) => `<a href="#stratagems">${esc(x.key)} ${esc(x.name)}</a> is a ${stratWho ? `${stratWho} ` : ''}stratagem${keySay(x) ? `, ${esc(keySay(x))}` : ''}.`)].join(' ')
    : aboutKey[1] ? esc(aboutKey[1])
    : m.one ? `It pays for everything: every unit, building and research costs ${esc(m.faction.currency)}.`
    : unitUps.length ? `Buy the upgrade at the ${andList(unitUps.map((b) => `<a href="${b.url}">${esc(b.name)}</a>`), 'or')} to make more of that building's units.` : '';
  const gU = m.units.filter((u) => uGate(u)), gB = m.buildings.filter((b) => bGate(b)), gR = m.research.filter((r) => rGate(r));
  const gateName = gateWord.length === 1 ? esc(gateWord[0]) : gateWord.every((g) => rank(g) < 100) ? `${esc(gateWord[0])} to ${esc(gateWord[gateWord.length - 1].split(' ').pop())}` : 'The building upgrades';
  const unlocks = gateWord.length ? `${gateName} ${gateWord.length === 1 || gateWord.every((g) => rank(g) < 100) ? 'unlocks' : 'unlock'} ${andList([
    gU.length ? `${n(gU.length, 'unit')} (${gU.map((u) => `<a href="${u.url}">${esc(u.name)}</a>`).join(', ')})` : '',
    gB.length ? `${n(gB.length, 'building')} (${gB.map((b) => `<a href="${b.url}">${esc(b.name)}</a>`).join(', ')})` : '',
    gR.length ? `${gR.length} research` : '',
  ].filter(Boolean))}.` : '';
  const SPEC = byBest.filter(([k]) => k !== 'All targets'), allT = byBest.find(([k]) => k === 'All targets')[1].length;
  const hi = Math.max(...SPEC.map(([, us]) => us.length));
  const pick = (c) => SPEC.filter(([, us]) => us.length === c).map(([k]) => k);
  const hiK = pick(hi);
  const strength = hi ? `${andList(hiK.map((k, i) => (i ? k.toLowerCase() : k)))}. ${hiK.length > 1 ? `${hi} of ${m.units.length} units each` : `${hi} of ${m.units.length} units`} hit them hardest${allT ? `, plus ${allT} that ${allT === 1 ? 'hits' : 'hit'} all targets well` : ''}.` : '';
  // Weakness: each target's damage as a share of that unit's best damage, averaged over units.
  // The lowest average is the weakness, only if it is clearly behind the next one.
  const TGT = [['light', 'Light infantry'], ['heavy', 'Heavy infantry'], ['vehicle', 'Vehicles']];
  const shares = m.units.map((u) => {
    const w = (u.wargear || []).find((x) => x.default) || (u.wargear || [])[0];
    const d = TGT.map(([k]) => mid(w?.damage?.[k]));
    if (d.some((x) => x == null)) return null;
    const top = Math.max(...d);
    return top > 0 ? { u, s: d.map((x) => x / top) } : null;
  }).filter(Boolean);
  const avg = TGT.map((t, i) => [t[1], i, shares.length ? shares.reduce((a, x) => a + x.s[i], 0) / shares.length : 1]).sort((a, b) => a[2] - b[2]);
  const pct = (x) => `${Math.round(x * 100)}%`;
  const [weak, next] = avg;
  const weakOk = shares.length >= 3 && weak[2] <= 0.85 && next[2] - weak[2] >= 0.1;
  const answer = weakOk ? shares.filter((x) => x.s[weak[1]] >= 0.95).map((x) => x.u) : [];
  const weakness = weakOk ? `${weak[0]}. Against them, units do ${pct(weak[2])} of their best damage on average (${next[0].toLowerCase()}: ${pct(next[2])}).${answer.length ? ` Units that still hit them at full strength: ${uLinks(answer)}.` : ''}` : '';
  const how = `<div class="fx-how"><h3>How ${esc(m.name)} play</h3><dl>
<dt>${esc(fuel[0])}</dt><dd>${esc(fuel[1])}</dd>
${payoff ? `<dt>What it does</dt><dd>${payoff}</dd>` : ''}
${unlocks ? `<dt>What it unlocks</dt><dd>${unlocks}</dd>` : ''}
${strength ? `<dt>Strength</dt><dd>${strength}</dd>` : ''}
${weakness ? `<dt>Weakness</dt><dd>${weakness}</dd>` : ''}
</dl><p class="small muted fx-rule">From default weapons. Strength: the target type most units hit hardest. Weakness: the target type with the lowest damage as a share of each unit's best, shown only when it is clearly behind.</p></div>`;
  const mech = `<section class="section" id="mechanic" aria-labelledby="h-mx"><h2 id="h-mx">What makes ${esc(m.name)} different</h2>
${how}
<div class="fx-res">${myRes.slice(1).map((r) => `<div class="fx-r"><h3>${esc(r.name)}</h3><p class="small">${esc(r.about)}</p></div>`).join('')}${ups.length ? `<div class="fx-r"><h3>Building upgrades (${ups.length})</h3><ul class="plain small">${ups.map((b) => `<li><strong>${esc(b.text.upgrade.name)}</strong> at the <a href="${b.url}">${esc(b.name)}</a>: unlocks ${esc(b.text.upgrade.unlocks)}.</li>`).join('')}</ul></div>` : ''}${kills}</div>
${ties.length ? `<h3 class="fx-h">Other things tied to ${esc(key)} (${ties.length})</h3><ul class="plain small fx-ties">${ties.map((x) => `<li><a href="${x.url}">${esc(x.name)}</a> <span class="muted">${x.kind}</span>: ${esc(x.say)}</li>`).join('')}</ul>` : ''}
${ladder ? `<h3 class="fx-h">How the army unlocks</h3><p class="small muted">${gateWord.length === 1 ? `${n(m.units.filter((u) => uGate(u)).length, 'unit')}, ${n(m.buildings.filter((b) => bGate(b)).length, 'building')} and ${m.research.filter((r) => rGate(r)).length} research need ${esc(gateWord[0])}.` : gateWord.every((g) => rank(g) < 100) ? `Each step needs the one before it. A unit made at a locked building needs that building's step.` : `Each step opens when you buy that upgrade. A unit made at a locked building needs that building's step.`}</p>${ladder}` : ''}
</section>`;

  // Roster by role: each unit's role, grouped into a few kinds.
  const FAM = [['Commanders', /^Commander$/], ['Infantry', /Infantry/], ['Walkers and vehicles', /Walker|Vehicle/], ['Constructs', /Construct/], ['Beasts and monsters', /Beast|Monster/]];
  const fam = (role) => (FAM.find(([, re]) => re.test(role || '')) || ['Role not known yet'])[0];
  const famNames = [...FAM.map(([f]) => f), 'Role not known yet'];
  const ucard = (u) => {
    const s = u.stats_base || {}, c = cost(u.cost), g = uGate(u);
    return `<li class="fx-u">${I(m, 'u', u, 36) || '<span></span>'}<div><a href="${u.url}">${esc(u.name)}</a><span class="small muted">${esc(u.role)}${best(u) ? ` · best against ${best(u).toLowerCase()}` : ''}</span><span class="small">${c ? esc(c) : '<span class="muted">Cost coming soon</span>'}${statHtml(stat(u, 'hp')) ? ` · HP ${statHtml(stat(u, 'hp'))}` : ''}${v(s.models) != null ? ` · ${n(v(s.models), 'model')}` : ''}</span>${g ? `<span class="small fx-need">Needs ${esc(g)}</span>` : ''}</div></li>`;
  };
  const scard = (x) => `<li class="fx-u fx-soon"><span></span><div><a href="${x.url}">${esc(x.name)}</a>${x.role && x.role !== 'Not known yet' ? `<span class="small muted">${esc(x.role)}</span>` : ''}<span class="small soon">Data coming soon</span></div></li>`;
  const roster = famNames.map((f) => {
    const us = m.units.filter((u) => fam(u.role) === f), ss = m.soonUnits.filter((x) => fam(x.role) === f);
    if (!us.length && !ss.length) return '';
    return `<div class="fx-fam"><h3>${f} <span class="muted fx-cnt">${us.length ? us.length : ''}${ss.length ? `${us.length ? ' + ' : ''}${ss.length} coming soon` : ''}</span></h3><ul class="plain fx-units">${us.map(ucard).join('')}${ss.map(scard).join('')}</ul></div>`;
  }).join('');

  // Counts, all from the data.
  const cmdRec = cmd.filter((c) => c.recorded !== false).length;
  const tile = (href, num, label, sub = '') => `<a class="fx-tile" href="${href}"><span class="fx-n">${num}</span><span class="fx-l">${label}</span>${sub ? `<span class="fx-s">${sub}</span>` : ''}</a>`;
  const tiles = `<nav class="fx-tiles" aria-label="On this page">
${tile('#units', m.units.length, m.units.length === 1 ? 'Unit' : 'Units', m.soonUnits.length ? `+ ${m.soonUnits.length} coming soon` : 'Commanders included')}
${tile('#commanders', cmd.length, cmd.length === 1 ? 'Commander' : 'Commanders', cmd.length - cmdRec ? `${cmd.length - cmdRec} coming soon` : '')}
${tile('#buildings', m.buildings.length, m.buildings.length === 1 ? 'Building' : 'Buildings', m.soonBuildings.length ? `+ ${m.soonBuildings.length} coming soon` : '')}
${tile('#research', m.research.length, 'Research', `at ${n(new Set(m.research.map((r) => r.building)).size, 'building')}`)}
${tile('#stratagems', S.length, S.length === 1 ? 'Stratagem' : 'Stratagems', S.length ? '' : 'coming soon')}
</nav>
<p class="fx-jump small"><span class="muted">Jump to:</span> <a href="#mechanic">What makes them different</a> · <a href="#units">Roster</a> · <a href="#unit-stats">Unit stats</a> · <a href="#commanders">Commanders</a> · <a href="#tech">Tech tree</a> · <a href="#buildings">Buildings</a> · <a href="#research">Research</a> · <a href="#stratagems">Stratagems</a></p>`;

  // Commanders, with what each one brings.
  const cp = S.some((x) => x.cp != null);
  const stratOf = (c) => (cp ? S.filter((x) => (x.commanders || []).includes(c.id)) : c.recorded !== false ? S : []);
  const cmdRows = cmd.map((c) => {
    const u = m.U[c.id], s = u?.stats_base || {}, mine = stratOf(c);
    return `<tr><td class="has-ico">${u ? I(m, 'u', u, 28) : ''}${cmdLink(c)}</td><td class="n">${u && cost(u.cost) ? esc(cost(u.cost)) : '<span class="muted">—</span>'}</td><td class="n">${v(s.hp) != null ? fmt(v(s.hp)) + (u.onlyAfter ? '†' : '') : '<span class="muted">—</span>'}</td><td>${mine.length ? mine.map((x) => `${esc(x.key)} ${esc(x.name)}`).join(' · ') : SOON}</td></tr>`;
  }).join('');
  const commanders = `<section class="section" id="commanders" aria-labelledby="h-c"><h2 id="h-c">Commanders</h2>
<p class="small muted">The Commander you pick decides your stratagems. ${cmd.length - cmdRec ? `${n(cmdRec, 'Commander')} recorded so far, ${cmd.length - cmdRec} coming soon.` : `All ${cmd.length} recorded.`} — = coming soon.${m.units.some((u) => u.onlyAfter && cmd.some((c) => c.id === u.id)) ? ' † = after all research.' : ''}</p>
<div class="table-wrap"><table><thead><tr><th>Commander</th><th class="n">Cost</th><th class="n">HP</th><th>Stratagems</th></tr></thead><tbody>${cmdRows}</tbody></table></div></section>`;

  const resB = [...new Set(m.research.map((r) => r.building))];
  const body = `${banner(`faction-${m.id}`, `${m.name} army in battle`)}<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/factions/">Factions</a> / ${esc(m.name)}</nav>
<div class="eyebrow">Faction</div>
<h1 class="fx-h1" data-fac="${m.id}">${esc(m.faction.name)}</h1>
<p class="lead">${esc(m.faction.about)}</p>
${tiles}
${mech}

<section class="section" id="units" aria-labelledby="h-u">
<h2 id="h-u">Roster by role</h2>
<p class="small muted">Costs are build costs (${m.one ? `D = ${esc(m.faction.currency)}` : 'R = Requisition, P = Power'}). ${m.sm ? '' : '† = HP after all research; base → after where we saw both. '}</p>
<p class="small fx-bestline"><span class="muted">Best against:</span> ${byBest.filter(([, us]) => us.length).map(([k, us]) => `${k.toLowerCase()} ${us.length}`).join(' · ')}${noBest.length ? ` · not known yet ${noBest.length}` : ''}</p>
${roster}
${statusNote(m.faction.not_recorded_units, m.soonUnits)}
</section>

<section class="section" id="unit-stats" aria-labelledby="h-us">
<h2 id="h-us">Unit stats</h2>
<p class="small muted">${m.sm ? 'Base stats, before research.' : `${esc(m.faction.stats_note || '')} † = after all research. Where we saw both, the cell shows base → after all research†, and sorting uses the after-research value.`} Best against: the target type the default weapons hit hardest. Click a column to sort. — = coming soon.</p>
<div class="table-wrap"><table data-sort>
<thead><tr><th aria-sort="none"><button type="button">Unit</button></th><th aria-sort="none"><button type="button">Role</button></th><th aria-sort="none"><button type="button">Built at</button></th><th class="n" aria-sort="none"><button type="button">${m.h1}</button></th><th class="n" aria-sort="none"><button type="button">${m.h2}</button></th><th aria-sort="none"><button type="button">Best against</button></th><th class="n" aria-sort="none"><button type="button">HP</button></th><th class="n" aria-sort="none"><button type="button">Models</button></th><th class="n" aria-sort="none"><button type="button">Armour</button></th><th class="n" aria-sort="none"><button type="button">AP</button></th></tr></thead>
<tbody>${rows.join('')}</tbody></table></div>
</section>

${commanders}

${tree}
<section class="section" id="buildings" aria-labelledby="h-b">
<h2 id="h-b">Buildings</h2>
<p class="small muted">Each building, what it makes${ups.length ? ', its upgrade' : ''} and its research. ★ = ${m.sm ? 'needs an upgrade first (see the unit or research page)' : esc(m.faction.star_note || 'needs Waaagh! first')}.</p>
${groups.map((g) => { const bs = m.buildings.filter((b) => b.text.group === g); return bs.length ? `<div class="bgroup"><h3>${g} <span class="muted fx-cnt">${bs.length}</span></h3><div class="grid" style="--min:330px">${bs.map(bcard).join('')}</div></div>` : ''; }).join('')}
${soonList(m.soonBuildings, 'buildings')}
${statusNote(m.faction.not_recorded_buildings, m.soonBuildings)}
</section>

<section class="section" id="research" aria-labelledby="h-r">
<h2 id="h-r">Research</h2>
<p class="small muted">${resB.map((id) => `<a href="#rb-${id}">${esc(m.B[id].name)}</a> ${m.research.filter((r) => r.building === id).length}`).join(' · ')}</p>
<div class="table-wrap"><table><thead><tr><th>Research</th><th>Effect</th><th class="n">Time</th></tr></thead>
${resB.map((id) => `<tbody id="rb-${id}"><tr class="fx-grp"><th colspan="3" scope="colgroup"><a href="${m.B[id].url}">${esc(m.B[id].name)}</a> <span class="fx-cnt">${n(m.research.filter((r) => r.building === id).length, 'research', 'research')}</span></th></tr>${m.research.filter((r) => r.building === id).map((r) => `<tr><td class="has-ico">${I(m, 'r', r, 28)}<a href="${r.url}">${esc(r.name)}</a></td><td style="color:var(--text-2)">${esc(r.text.effect || '')}${r.text.needs ? ` <span class="fx-need">Needs ${esc(r.text.needs)}.</span>` : ''}</td><td class="n">${v(r.time_s) != null ? `${v(r.time_s)} s` : '—'}</td></tr>`).join('')}</tbody>`).join('')}
</table></div>
<p class="small muted">Research cost in Requisition and Power: coming soon.</p>
</section>

<section class="section" id="stratagems" aria-labelledby="h-s">
<h2 id="h-s">Stratagems</h2>
${S.length ? `<div class="table-wrap"><table><thead><tr><th>Key</th><th>Stratagem</th><th>What it does</th>${cp ? '<th class="n">CP</th><th class="n">Cooldown</th><th>Commanders</th>' : '<th class="n">Time</th>'}</tr></thead><tbody>${S.map((x) => `<tr><td class="mono">${esc(x.key)}</td><td>${esc(x.name)}</td><td style="color:var(--text-2)">${esc(x.about)}</td>${cp ? `<td class="n">${x.cp ?? '—'}</td><td class="n">${x.time} s</td><td>${x.commanders.length === cmd.length ? 'All' : x.commanders.map((id) => { const c = cmd.find((y) => y.id === id); return c ? cmdLink(c) : esc(id); }).join(', ')}</td>` : `<td class="n">${typeof x.time === 'number' ? `${x.time} s` : '<span class="muted">Not shown</span>'}</td>`}</tr>`).join('')}</tbody></table></div><p class="small muted">${esc(m.faction.stratagem_note || '')}</p>` : `<div class="panel gap"><p style="margin:0;color:var(--text-2)">Stratagems are strong one-off powers on keys F1 to F3, paid for with Command Points. The Commander you choose decides which three you get. ${SOON}</p></div>`}
</section>`;
  return body;
}

/* ---------- Unit page ---------- */
export function unitPage(m, u, facs = []) {
  const s = u.stats_base || {}, a = u.stats_after_all_research || {};
  const b = m.B[u.built_at];
  const hasAfter = a.hp && v(a.hp) !== v(s.hp);
  const hpB = v(s.hp), hpA = v(a.hp);
  const res = m.research.filter((r) => m.applies[r.id] === '*' || (m.applies[r.id] || []).includes(u.id));
  const rc = calcData(m, u, res);
  const K = (k, x) => (x == null ? null : `<span data-k="${k}">${fmt(x)}</span>`);
  const now = rc.now;
  // Infobox: what the unit is and where it comes from. The numbers are in the strip under the title.
  const nu0 = needsUp(m, u.id);
  const tiles = [
    tile('Faction', `<a href="${m.base}">${esc(m.name)}</a>`),
    tile('Role', u.role ? esc(u.role) : null),
    tile('Built at', b ? `<a href="${b.url}">${esc(b.name)}</a>` : null),
    nu0 ? tile('Needs', `${esc(nu0.up.name)}${nu0.b.id === b?.id ? '' : ` <span class="small">(${esc(nu0.b.name)})</span>`}`) : '',
    tile('Models', fmt(v(s.models))),
  ].join('');
  // Key stats strip under the title: the numbers a player checks first, in one row.
  const nM = v(s.models);
  const per = now.hp != null && nM > 1 ? `<div class="sub">${nM} models, <span data-hpper="${nM}">${fmt(Math.round(now.hp / nM))}</span> each</div>` : nM === 1 ? '<div class="sub">1 model</div>' : '';
  const st1 = (label, val, sub = '') => `<div class="tile"><div class="l">${label}</div>${val == null ? '<div class="v na"><span class="soon">Coming soon</span></div>' : `<div class="v">${val}</div>`}${sub}</div>`;
  const costV = m.one ? (now.res != null ? `${K('res', now.res)}<span class="u"> Dominion</span>` : null)
    : now.req != null ? `${K('req', now.req)}<span class="u"> Req.</span>` : null;
  const costSub = !m.one && now.req != null ? `<div class="sub">and ${now.pow != null ? K('pow', now.pow) : '0'} Power</div>` : '';
  const glance = `<section class="ug-stats" aria-label="Key stats">
${st1('Cost', costV, costSub + `<div class="sub wg-total" data-wg-total data-u1="${m.one ? 'Dominion' : 'Req.'}" hidden></div>`)}
${st1('Build time', now.time != null ? `${K('time', now.time)}<span class="u"> s</span>` : null)}
${st1('Upkeep', now.upkeep != null ? `${K('upkeep', now.upkeep)}<span class="u"> ${m.one ? 'D' : 'R'}/min</span>` : null)}
${st1('Hit points', K('hp', now.hp), per)}
${st1('Armour', K('armour', now.armour))}
${st1('Armour pen.', K('ap', now.ap))}
${rc.base.inv || rc.mods.some((x) => x.inv) ? st1('Invuln. save', `${K('inv', now.inv)}%`) : ''}
</section>`;

  const wg = (u.wargear || []).filter((w) => w.damage);
  const wgData = wg.map((w) => ({
    id: w.id, name: w.name_confidence === 'GUESS' ? (w.default ? 'Default weapons' : 'Other weapons') : w.name.replace(/ \(name not recorded\)/, ''), likely: w.name_confidence === 'GUESS' ? w.name.replace(/ \(GUESS name\)/, '') : '', note: w.note || '', def: w.default,
    swap: swapText(w.swap_cost), src: srcText(Object.values(w.damage)[0]),
    d: TYPES.map(([k]) => [v(w.damage[k]).min, v(w.damage[k]).max]),
  }));
  const max = Math.max(1, ...wgData.flatMap((w) => w.d.map((x) => x[1]))) * (1 + rc.mods.reduce((t, x) => t + (x.dmg || 0), 0) / 100) / rc.f0;
  const scale = Math.ceil(max / 50) * 50;
  // Damage at a glance: every weapon choice against every target type in one table, grouped the way the Wargear menu groups them.
  // Wargear picker and damage: every weapon choice against every target type, grouped the way the Wargear menu groups them.
  // Without JS it shows the default loadout picked. assets/unit-page.js lets the reader pick one item per slot; the cost in the
  // key stats strip and the "hits hardest" line follow the picks.
  const L = u.text.wargear_layout || {};
  const cols = (L.columns || []).map((c) => (Array.isArray(c) ? c : c.items));
  const W = Object.fromEntries(wgData.map((w) => [w.id, w]));
  const pc = (str) => { const g = (re) => +((String(str || '').match(re) || [])[1] || 0); return m.one ? [g(/(\d+)\s*D\b/) || g(/(\d+)\s*R\b/), 0] : [g(/(\d+)\s*R\b/), g(/(\d+)\s*P\b/)]; };
  const mid = (x) => (x[0] + x[1]) / 2;
  const hardest = (w) => { const ms = w.d.map(mid); const kb = ms.indexOf(Math.max(...ms)), kw = ms.indexOf(Math.min(...ms)); return `<strong>${esc(w.name)}</strong> hits hardest against <strong>${TYPES[kb][1]}</strong> targets (${w.d[kb][0]}–${w.d[kb][1]} per hit) and weakest against <strong>${TYPES[kw][1]}</strong> (${w.d[kw][0]}–${w.d[kw][1]}).`; };
  const wargear = wgData.length ? (() => {
    const inCol = new Set(cols.flat().filter((x) => x.startsWith('w:')).map((x) => x.slice(2)));
    let lo = (L.loadouts || []).filter((id) => W[id]);
    if (!lo.length) lo = wgData.filter((w) => !inCol.has(w.id)).map((w) => w.id);
    const rest = wgData.filter((w) => !lo.includes(w.id) && !inCol.has(w.id)).map((w) => w.id);
    const member = (ids) => ids.some((id) => /member/i.test(W[id].note));
    const groups = [
      { key: 'lo', req: true, label: lo.length > 1 ? 'Loadout: pick one' : 'Default loadout', ids: lo },
      ...cols.map((c, i) => { const ids = c.filter((x) => x.startsWith('w:') && W[x.slice(2)]).map((x) => x.slice(2)); return { key: `s${i + 1}`, label: `Wargear slot ${i + 1}${member(ids) ? ": one model's weapon" : ''}${ids.length > 1 ? ', pick one' : ', optional'}`, ids }; }),
      ...(rest.length ? [{ key: 'x', label: 'Other weapon choices', ids: rest }] : []),
    ].filter((g) => g.ids.length);
    const pct = (x) => ((x / scale) * 100).toFixed(1);
    const cell = (w, k, isTop) => { const [a, b] = w.d[k];
      return `<td class="dm${isTop ? ' top' : ''}" data-l="${TYPES[k][1]}" data-d="${a},${b}"><span class="dv">${a}–${b}</span><span class="track" aria-hidden="true"><span class="bar" style="left:${pct(a)}%;width:${pct(b - a)}%"></span></span>${isTop ? '<span class="best">Most</span>' : ''}</td>`; };
    // A slot where one choice swaps the whole unit's weapons: every whole-unit weapon in that slot replaces the loadout too (Auto Bolt like Stalker).
    const swapsAll = (g, w) => !g.req && !/member/i.test(w.note) && g.ids.some((id) => /for the unit/i.test(W[id].note));
    const row = (g, w) => {
      // "Most" compares choices in the same slot only, so a one-model weapon is never ranked against a whole-squad weapon.
      const top = TYPES.map((_, k) => g.ids.length > 1 && mid(w.d[k]) === Math.max(...g.ids.map((id) => mid(W[id].d[k]))));
      const [c1, c2] = w.def ? [0, 0] : pc(w.swap);
      return `<tr data-wpick="${g.key}" data-hid="w:${esc(w.id)}"${g.req ? ' data-req' : ''} data-pid="${w.id}" data-c1="${c1}" data-c2="${c2}" data-name="${esc(w.name)}"${swapsAll(g, w) ? ' data-swaps' : ''}${w.def ? ' class="me picked"' : ''}><th scope="row"><span class="wn">${esc(w.name)}</span>${w.def ? ' <span class="pk-state small">(picked)</span>' : ''}${w.likely ? `<br><span class="small muted">Name not shown in game, likely ${esc(w.likely)}</span>` : ''}${w.note ? `<br><span class="small" style="color:var(--text-2)">${esc(w.note)}</span>` : ''}</th>${TYPES.map((_, k) => cell(w, k, top[k])).join('')}<td class="dm-c" data-l="Cost">${w.def ? '<span class="muted">Included</span>' : w.swap ? esc(w.swap) : '<span class="soon">Coming soon</span>'}</td></tr>`;
    };
    const d0 = wgData.find((w) => w.def) || W[lo[0]];
    return `<section aria-labelledby="h-wg">
<h2 id="h-wg">Wargear and damage</h2>
<p class="ug-lead" data-hardest>${hardest(d0)}</p>
<p class="small muted" data-pick-help>Default loadout shown. ${groups.length > 1 || lo.length > 1 ? '<span class="best">Most</span> marks the choice in each slot that hits hardest against a target type.' : ''}</p>
<div class="table-wrap"><table class="dmx" data-dmx data-scale="${scale}" data-f0="${rc.f0}"><thead><tr><th scope="col">Weapon choice</th>${TYPES.map(([k, l]) => `<th scope="col" class="n">${gi(k)} ${l}</th>`).join('')}<th scope="col">Cost to equip</th></tr></thead>
${groups.map((g) => `<tbody><tr class="grp"><th colspan="6" scope="colgroup">${esc(g.label)}</th></tr>${g.ids.map((id) => row(g, W[id])).join('')}</tbody>`).join('')}
</table></div>
<p class="small muted" style="margin:6px 0 0">Damage for one hit, as a low to high range. Bars share one scale, 0 to ${scale}.${rc.mods.some((x) => x.dmg) ? ' Ticks in the research calculator change these numbers.' : ''}</p>
<script type="application/json" data-hardest-json>${JSON.stringify(Object.fromEntries(wgData.map((w) => [w.id, hardest(w)]))).replace(/</g, '\\u003c')}</script>
</section>`;
  })() : `<section class="panel gap" aria-labelledby="h-wg"><h2 id="h-wg">Damage by target type</h2><p class="muted" style="margin:0">Coming soon.</p></section>`;

  const passives = u.text.passives || [], abil = u.text.abilities || [];
  // Abilities and upgrades, grouped like the Wargear menu: always there, comes with a weapon, or one pick per slot.
  const extra = passives.length || abil.length ? (() => {
    const all = [...passives.map((p) => ({ ...p, kind: 'Passive upgrade' })), ...abil.map((p) => ({ ...p, kind: 'Ability' }))].map((p) => {
      let about = p.about || '', kind = p.kind, c = p.cost || '';
      if (/^Equipment\.\s*/.test(about)) { kind = 'Equipment'; about = about.replace(/^Equipment\.\s*/, ''); }
      const un = about.match(/\s*Costs ([^.]*?R[^.]*?) to unlock\.?/);
      if (un) { about = about.replace(un[0], '').trim(); c = un[1]; }
      return { ...p, about, kind, c };
    });
    const by = Object.fromEntries(all.map((p) => [p.name, p]));
    const grant = {};
    for (const [wid, n] of Object.entries({ ...(L.grants || {}), ...(L.colGrants || {}) })) if (by[n]) grant[n] = W[wid]?.name || wid;
    const slots = cols.map((c, i) => ({ key: `s${i + 1}`, i, names: c.filter((x) => !x.startsWith('w:') && by[x] && !grant[x]) })).filter((g) => g.names.length);
    const inSlot = new Set(slots.flatMap((g) => g.names));
    const card = (p, key) => { const [c1, c2] = key ? pc(p.c) : [0, 0];
      return `<div class="card"${key ? ` data-wpick="${key}" data-hid="a:${esc(p.name)}" data-pid="${esc(slug(p.name))}" data-c1="${c1}" data-c2="${c2}" data-name="${esc(p.name)}"` : ''}><div class="meta">${esc(p.kind)}</div><h3>${esc(p.name)}</h3><p class="small" style="color:var(--text-2);margin:0 0 6px">${esc(p.about)}</p>${grant[p.name] ? `<div class="meta">Comes with ${esc(grant[p.name])}</div>` : ''}${p.c ? `<div class="meta">${esc(p.c)}</div>` : ''}</div>`; };
    const always = all.filter((p) => !inSlot.has(p.name) && !grant[p.name]);
    const withW = all.filter((p) => grant[p.name]);
    const grp = (title, items, key) => (items.length ? `<h3 class="ab-grp">${esc(title)}</h3><div class="grid" style="--min:220px">${items.map((p) => card(p, key)).join('')}</div>` : '');
    return `<section aria-labelledby="h-ab"><h2 id="h-ab">Abilities and upgrades</h2>
${slots.length || withW.length ? grp('Always has', always) : `<div class="grid" style="--min:220px">${always.map((p) => card(p)).join('')}</div>`}
${grp('Comes with a weapon choice', withW)}
${slots.map((g) => grp(`Wargear slot ${g.i + 1}: ${g.names.length > 1 ? 'pick one' : 'optional'}`, g.names.map((n) => by[n]), g.key)).join('')}
<p class="small" style="margin-top:8px"><a href="/abilities/#${m.id}">All ${esc(m.adj)} abilities</a></p></section>`;
  })() : '';

  const st = stratsFor(m, u.id);
  // In-game unit panel, laid out like the game's unit panel and WARGEAR menu.
  // Loadouts: pick one. Each column of the WARGEAR menu feeds one slot: pick one item per column.
  const hud = (() => {
    const L = u.text.wargear_layout || {};
    const items = {}, order = [];
    const add = (id, x) => { items[id] = x; order.push(id); };
    const dmgBody = (w) => `<div class="hud-dmg">${TYPES.map(([, label], k) => `<div>${gi(['light', 'heavy', 'vehicle', 'structure'][k])}<span>${label}</span><b>${w.d[k][0]}–${w.d[k][1]}</b></div>`).join('')}</div>`;
    const split = (p, kind) => {
      let about = p.about || '', k = kind, c = p.cost || '', lead = '';
      if (/^Equipment\.\s*/.test(about)) { k = 'Equipment'; about = about.replace(/^Equipment\.\s*/, ''); }
      const un = about.match(/\s*Costs ([^.]*?R[^.]*?) to unlock\.?/);
      if (un) { about = about.replace(un[0], '').trim(); c = un[1]; }
      return { k, about, raw: c, cost: costRow(c, lead) || (c ? `<div class="gt-cost"><span class="gt-lead">${esc(c)}</span></div>` : '') };
    };
    // Column entries: 'w:<wargear id>' for a weapon upgrade, else an ability name. { items, n } repeats a column n times (one per member, as in the game).
    const colSpec = (L.columns || []).flatMap((c) => { const o = Array.isArray(c) ? { items: c, n: 1 } : c; return Array.from({ length: o.n || 1 }, () => o.items); });
    const inCol = new Set(colSpec.flat().filter((x) => x.startsWith('w:')).map((x) => x.slice(2)));
    wgData.forEach((w) => add('w:' + w.id, { g: 'gun', name: w.name, raw: inCol.has(w.id) ? w.swap || '' : '', card: gtCard({ title: w.name, kind: w.def ? 'Default loadout' : inCol.has(w.id) ? 'Weapon upgrade' : 'Weapon loadout', desc: w.note ? w.note + '.' : '', body: dmgBody(w), cost: w.def ? '' : costRow(w.swap || '', inCol.has(w.id) ? 'Cost' : 'Swap') }) }));
    abil.forEach((p) => { const x = split(p, 'Active ability'); add('a:' + p.name, { g: x.k === 'Equipment' ? 'equip' : 'abil', name: p.name, raw: x.raw, card: gtCard({ title: p.name, kind: x.k, desc: x.about, cost: x.cost }) }); });
    passives.forEach((p) => { const x = split(p, 'Passive ability'); add('a:' + p.name, { g: x.k === 'Equipment' ? 'equip' : 'up', name: p.name, raw: x.raw, card: gtCard({ title: p.name, kind: x.k, desc: x.about, cost: x.cost }) }); });
    if (!order.length) return '';
    const N = (n) => (n.startsWith('w:') ? (items[n] ? n : null) : items['a:' + n] ? 'a:' + n : null);
    // Game icons cut from in-game footage, when we have them.
    const wgIcon = (id) => { const n = id.startsWith('w:') ? 'w-' + id.slice(2) : slug(id.slice(2)); const own = `/assets/icons/${m.id}/wg/${u.id}/${n}.webp`, f = `/assets/icons/${m.id}/wg/${n}.webp`; return existsSync('.' + own) ? own : existsSync('.' + f) ? f : ''; };
    const lo = (L.loadouts || wgData.filter((w) => !inCol.has(w.id)).map((w) => w.id)).map((id) => 'w:' + id).filter((id) => items[id]);
    const loIdx = lo.map((id) => wgData.findIndex((w) => 'w:' + w.id === id));
    const grants = Object.fromEntries(Object.entries(L.grants || {}).map(([w, n]) => ['w:' + w, N(n)]).filter(([, x]) => x));
    const cols = colSpec.map((c) => c.map(N).filter(Boolean)).filter((c) => c.length);
    const used = new Set([...lo, ...Object.values(grants), ...cols.flat()]);
    const byPick = new Set(Object.values(L.colGrants || {}).map(N).filter(Boolean)); // abilities that come with a column pick are not always there
    const fixed = [...(L.fixed || []).map(N).filter(Boolean), ...order.filter((id) => !used.has(id) && !byPick.has(id) && !(L.fixed || []).map(N).includes(id))];
    const def = Math.max(0, lo.findIndex((id) => wgData[loIdx[lo.indexOf(id)]]?.def));
    const wIdx = Object.fromEntries(wgData.map((w, i) => ['w:' + w.id, i]));
    const data = { lo, loIdx, wIdx, def, grants, fixed, cols, known: !!L.columns, items: Object.fromEntries(order.map((id) => [id, { g: items[id].g, n: items[id].name, c: items[id].raw || '', i: wgIcon(id) }])) };
    const pic = artPath(m.id, 'units', u.id);
    return `<section aria-labelledby="h-hud"><h2 id="h-hud">In-game panel</h2>
<p class="small muted">Laid out like the unit panel in the game. Open <b>Wargear</b> to pick a loadout and upgrades. ${L.columns ? 'Each column fills one slot, so you can pick only one item from each column.' : ''} Click any slot to see what it does.</p>
<div class="hud" data-hud>
<div class="hud-tip" data-hud-tip aria-live="polite">${items[lo[def] || order[0]].card}</div>
<div class="hud-panel">
<div class="hud-card">
<div class="hud-name">${esc(u.name)}</div>
<div class="hud-top">${pic ? `<img src="${pic}" alt="" loading="lazy" decoding="async">` : ''}
<div class="hud-role">${gi(/vehicle|walker|tank|dreadnought|transport|knight|naut|gargant|construct|engine|artillery|aircraft|flyer/i.test((u.role || '') + ' ' + u.name) ? 'vehicle' : (now.armour ?? 0) >= 5 ? 'heavy' : 'light')}<span>${esc(u.role || 'Unit')}</span></div>
${u.text.about ? `<ul class="hud-traits">${u.text.about.split(/(?<=\.)\s+/).slice(0, 2).map((t) => `<li>${esc(t.replace(/\.$/, ''))}</li>`).join('')}</ul>` : ''}</div>
${now.hp != null ? `<div class="hud-hp"><div class="hud-hpbar"></div><span>${K('hp', now.hp)} / ${K('hp', now.hp)}</span></div>` : ''}
<div class="hud-stats">${v(s.models) != null ? `<span title="Members">${gi('man')}${v(s.models)}/${v(s.models)}</span>` : ''}${now.armour != null ? `<span title="Armour">${gi('shield')}${K('armour', now.armour)}</span>` : ''}${now.ap != null ? `<span title="Armour penetration">${gi('ap')}${K('ap', now.ap)}</span>` : ''}</div>
</div>
<div class="hud-wg">
<div class="hud-bar"><span class="hud-u">U</span><b>Wargear</b><button type="button" class="hud-tog" data-hud-tog aria-expanded="false" aria-label="Open the Wargear menu">+</button></div>
<div class="hud-menu" data-hud-menu hidden></div>
<div class="hud-slots" data-hud-slots></div>
<p class="hud-sum" data-hud-sum></p>
</div>
</div>
<script type="application/json" data-hud-json>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
${order.map((id) => `<template data-card="${esc(id)}">${items[id].card}</template>`).join('')}
</div></section>`;
  })();
  // In-game unit panel, laid out like the game's unit panel and WARGEAR menu.
  // Loadouts: pick one. Each column of the WARGEAR menu feeds one slot: pick one item per column.

  const stBox = st.length ? `<section aria-labelledby="h-st"><h2 id="h-st">Stratagems</h2><p class="small muted">Choosing the ${esc(u.name)} as your Commander gives these three stratagems. You pay for them with Command Points (CP).</p><div class="table-wrap"><table><thead><tr><th>Key</th><th>Stratagem</th><th>What it does</th><th class="n">CP</th><th class="n">Cooldown</th></tr></thead><tbody>${st.map((x) => `<tr><td class="mono">${esc(x.key)}</td><td>${esc(x.name)}</td><td style="color:var(--text-2)">${esc(x.about)}</td><td class="n">${x.cp}</td><td class="n">${x.time} s</td></tr>`).join('')}</tbody></table></div></section>` : '';
  const arm = v(s.armour);

  const nu = needsUp(m, u.id);
  const up = nu?.up;
  const how = `<section class="panel" aria-labelledby="h-how"><h2 id="h-how" style="font-size:22px">How to get it</h2>
${b ? `<ol class="steps small"><li>Build the <a href="${b.url}">${esc(b.name)}</a>${b.id === m.start ? ' (you start with it)' : ''}.</li>${up ? (nu.b.id === b.id ? `<li>Buy its upgrade, ${esc(up.name)} (${esc(up.cost)}) ${srcLink(up.src)}.</li>` : `<li>Build the <a href="${nu.b.url}">${esc(nu.b.name)}</a> and buy its upgrade, ${esc(up.name)} (${esc(up.cost)}) ${srcLink(up.src)}.</li>`) : ''}<li>Train the ${esc(u.name)} there.</li></ol>` : '<p class="small muted" style="margin:0">Its building: coming soon.</p>'}</section>`;

  // Veterancy: a level picker at the top, and a table of HP at each level in the side column.
  const vetOn = m.vet.length > 1 && hpB != null;
  const vetUnlocks = [...passives, ...abil].map((p) => ({ n: p.name, lv: +((p.about || '').match(/Needs Veterancy (\d+)/) || [])[1] })).filter((x) => x.lv);
  const vetCtl = vetOn ? `<div class="vet-ctl"><span class="small" id="vet-l">Veterancy level</span><div class="seg" role="group" aria-labelledby="vet-l" data-vet>${m.vet.map((l) => `<button type="button" aria-pressed="${l.lv === 0}" data-lv="${l.lv}" data-hp="${l.hp ?? ''}"${l.hp == null ? ' disabled title="Numbers for this level are coming soon"' : ''}>${l.lv}</button>`).join('')}</div></div>` : '';
  const vetBox = vetOn ? `<section class="panel" aria-labelledby="h-vet"><h2 id="h-vet" style="font-size:22px">Veterancy</h2>
<p class="small" style="color:var(--text-2)">Units earn XP in combat and go up a level at set XP amounts. Each level adds hit points${m.vetDmg ? ' and damage' : ''}. Pick a level at the top of the page: changed numbers show the old value.</p>
<table class="vet-table"><thead><tr><th>Level</th><th class="n">Hit points</th><th class="n">Change</th></tr></thead><tbody>${m.vet.map((l) => { const x = l.hp == null ? null : Math.round(hpB * (1 + l.hp / 100)); return `<tr data-vet-row="${l.lv}"${l.lv === 0 ? ' class="me"' : ''}><td>${l.lv}</td><td class="n">${x == null ? SOON : fmt(x)}</td><td class="n">${l.lv === 0 ? '—' : x == null ? '' : `<b class="up">+${fmt(x - hpB)}</b> <span class="muted">(+${l.hp}%)</span>`}</td></tr>`; }).join('')}</tbody></table>
${vetUnlocks.length ? `<p class="small" style="margin:8px 0 0">${vetUnlocks.map((y) => `Level ${y.lv} unlocks <strong>${esc(y.n)}</strong>.`).join(' ')}</p>` : ''}
<p class="small muted" style="margin:8px 0 0">Before research. Research that adds a percent of HP adds to the level's percent.${m.vetDmg ? ' Damage at each level: coming soon.' : ''}</p></section>` : '';

  // HP breakdown.
  let hpBox = '';
  if (hasAfter) {
    const hr = res.filter((r) => m.hpRes[r.id]);
    let lo = hpB, hi = hpB;
    const lines = hr.map((r) => { const [flat, pc] = m.hpRes[r.id]; const k = 1 + pc / 100; const a1 = Math.round(lo * k + flat), a2 = Math.round((hi + flat) * k); lo = Math.min(a1, a2); hi = Math.max(a1, a2); return `<li><a href="${r.url}">${esc(r.name)}</a>: ${flat ? `+${fmt(flat)} HP and ` : ''}+${pc}% HP → ${lo === hi ? fmt(lo) : `${fmt(lo)} to ${fmt(hi)} <span class="muted">(calculated; the game does not say which comes first)</span>`}</li>`; });
    const inRange = hpA >= lo && hpA <= hi;
    hpBox = `<section class="panel hpbox" aria-labelledby="h-hp"><h2 id="h-hp" style="font-size:20px">Why HP goes from ${fmt(hpB)} to ${fmt(hpA)}</h2>
<ul class="plain small"><li>Base HP: <strong>${fmt(hpB)}</strong> ${srcLink(srcText(s.hp))}</li>${lines.join('')}${inRange ? '' : `<li><span class="tag inf">Open question</span> <span class="muted">${hr.length ? `The game number is ${hpA < lo ? 'lower' : 'higher'} than the research alone gives. The reason is coming soon.` : 'No listed research adds HP to this unit. The reason for the change is coming soon.'} ${(() => { const k = hpA / hpB; return Math.abs(k * 100 - Math.round(k * 100)) < 0.01 ? `The after value is exactly ${fmt(hpB)} × ${(Math.round(k * 100) / 100).toFixed(2)}, so a percent bonus such as veterancy may cause it (guess).` : ''; })()}</span></li>`}<li>Game shows after all research: <strong>${fmt(hpA)}</strong> ${srcLink(srcText(a.hp) || srcText(s.hp))}</li></ul></section>`;
  }

  const best = '';
  const myAp = v(s.armour_penetration);
  let apLine = '';
  if (myAp != null) {
    const others = m.units.filter((x) => x.id !== u.id && v(x.stats_base?.armour) != null);
    const full = others.filter((x) => v(x.stats_base.armour) <= myAp);
    const top = others.reduce((p, x) => (v(x.stats_base.armour) > v(p.stats_base.armour) ? x : p), others[0]);
    const g = v(top.stats_base.armour) - myAp;
    apLine = `<p class="small" style="margin:0">Its AP ${myAp} does full damage to ${full.length} of ${others.length} other ${esc(m.adj)} units. Against the <a href="${top.url}">${esc(top.name)}</a> (Armour ${v(top.stats_base.armour)}) it does ${g > 0 ? `${g * 8}% less` : 'full'} damage. <span class="muted">(calculation from the Armour rule)</span></p>`;
  }
  const th = (l, n) => `<th${n ? ' class="n"' : ''} aria-sort="none"><button type="button">${l}</button></th>`;
  // Against the enemy: each other faction's units, with base Armour/AP where known, else after all research (†).
  const cut = (armX, apX) => Math.min(100, Math.max(0, armX - apX) * 8);
  const cutTxt = (c) => (c ? `${c}% less` : 'full');
  // Damage per hit after Armour, from the picked weapon's Light column: data/ has no target class per unit, so infantry roles use Light.
  // assets/unit-page.js rewrites [data-ph] and [data-hk] when the pick changes. Without JS they show the default loadout.
  const infRole = (x) => /infantry/i.test(x?.role || '');
  const dW = wgData.find((w) => w.def) || wgData[0];
  const afterA = (c, d) => d.map((x) => Math.round(x * (1 - c / 100)));
  const ph = (c) => { const [a, b] = afterA(c, dW.d[0]); return `<span data-ph="${c}">${a}–${b}</span>`; };
  const hk = (c, mhp) => { const [a, b] = afterA(c, dW.d[0]); if (!mhp || !a) return null; const h1 = Math.ceil(mhp / b), h2 = Math.ceil(mhp / a); return `<span data-hk="${c}" data-mhp="${mhp}">${h1 === h2 ? h1 : `${h1}–${h2}`}</span>`; };
  const andList = (l) => (l.length > 4 ? `${l.slice(0, 3).join(', ')} and ${l.length - 3} more` : l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
  const foes = facs.filter((f) => f.id !== m.id).map((f) => ({ f, us: f.units.map((x) => {
    const sb = x.stats_base || {}, sa = x.stats_after_all_research || {};
    const useB = v(sb.armour) != null && v(sb.armour_penetration) != null;
    const ea = v(useB ? sb.armour : sa.armour), ep = v(useB ? sb.armour_penetration : sa.armour_penetration);
    return ea == null || ep == null ? null : { x, ea, ep, after: !!x.onlyAfter || !useB };
  }).filter(Boolean) })).filter((g) => g.us.length);
  let foeBox = '';
  if (foes.length && (arm != null || myAp != null)) {
    const nm = (r) => `<a href="${r.x.url}">${esc(r.x.name)}</a>${r.after ? '<span class="muted" title="After all research">†</span>' : ''}`;
    const lines = foes.map(({ f, us }) => {
      const parts = [];
      if (myAp != null) {
        const full = us.filter((r) => r.ea <= myAp).length;
        const top = us.reduce((p, r) => (r.ea > p.ea ? r : p), us[0]);
        const tops = us.filter((r) => r.ea === top.ea), c = cut(top.ea, myAp);
        const perHit = dW && tops.every((r) => infRole(r.x)) ? `, ${ph(c)} per hit with <span data-ph-name>${esc(dW.name)}</span>` : '';
        parts.push(`its AP ${myAp} does full damage to ${full}${top.ea > myAp ? `; it is cut most against ${andList(tops.map((r) => `the ${nm(r)}`))} (Armour ${top.ea}, <strong>${cutTxt(c)}</strong>${perHit})` : ''}`);
      }
      if (arm != null) {
        const thru = us.filter((r) => r.ep >= arm);
        const low = us.reduce((p, r) => (r.ep < p.ep ? r : p), us[0]);
        parts.push(`${thru.length} have AP ${arm} or more and get through its Armour ${arm} at full damage${low.ep < arm ? `; lowest is ${andList(us.filter((r) => r.ep === low.ep).map((r) => `the ${nm(r)}`))} (AP ${low.ep}): <strong>${cutTxt(cut(arm, low.ep))}</strong>` : ''}`);
      }
      return `<li><strong>${esc(f.name)}</strong> <span class="muted">(${us.length} units)</span>: ${parts.join('. ')}.</li>`;
    }).join('');
    const rows = foes.flatMap(({ f, us }) => us.map((r) => { const c1 = myAp == null ? null : cut(r.ea, myAp), c2 = arm == null ? null : cut(arm, r.ep);
      return `<tr><td>${nm(r)}</td><td>${esc(f.name)}</td><td class="n" data-v="${r.ea}">${r.ea}</td>${myAp != null ? `<td class="n" data-v="${c1}">${c1 ? `${c1}% less` : '<strong>full</strong>'}</td>` : ''}<td class="n" data-v="${r.ep}">${r.ep}</td>${arm != null ? `<td class="n" data-v="${c2}">${c2 ? `${c2}% less` : '<strong>full</strong>'}</td>` : ''}</tr>`; })).join('');
    const anyAfter = foes.some((g) => g.us.some((r) => r.after));
    foeBox = `<h3 class="ar-h">Against the other factions</h3><ul class="plain small ar-foes">${lines}</ul>
<details class="ar-more"><summary class="small">Every enemy unit (${foes.reduce((n, g) => n + g.us.length, 0)})</summary><div class="table-wrap"><table data-sort class="ar-table"><thead><tr>${th('Unit')}${th('Faction')}${th('Armour', 1)}${myAp != null ? th(`Its AP ${myAp} does`, 1) : ''}${th('AP', 1)}${arm != null ? th(`Against its Armour ${arm}`, 1) : ''}</tr></thead><tbody>${rows}</tbody></table></div></details>
<p class="small muted" style="margin:6px 0 0">Calculation from the Armour rule, before Invulnerable saves.${anyAfter ? ' † = after all research; base values coming soon.' : ''}</p>`;
  }
  // Against its counterparts: the other factions' units with the same role, side by side with this one.
  // Cost, HP, HP per 100 Req. (Power not counted), Armour, AP, and the Armour cut both ways.
  let cpBox = '';
  const cps = u.role ? foes.flatMap(({ f, us }) => us.filter((r) => r.x.role === u.role).map((r) => ({ f, ...r }))) : [];
  if (cps.length && arm != null && myAp != null) {
    const hpOf = (r) => v((r.after ? r.x.stats_after_all_research : r.x.stats_base)?.hp) ?? v(r.x.stats_base?.hp);
    const costOf = (f, x) => { const c1 = f.c1(x), c2 = f.c2(x); return c1 == null ? null : f.one ? `${fmt(c1)} Dominion` : `${fmt(c1)} Req.${c2 ? ` + ${fmt(c2)} Power` : ''}`; };
    const per100 = (f, x, hp) => (f.one || hp == null || !f.c1(x) ? null : Math.round((hp / f.c1(x)) * 100));
    const me = { f: m, x: u, ea: arm, ep: myAp, after: !!u.onlyAfter, self: true };
    const td = (l, val, dv, cls = 'n') => `<td class="${cls}" data-l="${l}"${dv != null ? ` data-v="${dv}"` : ''}>${val == null ? '<span class="muted">—</span>' : `<span>${val}</span>`}</td>`;
    const cutCell = (c) => (c == null ? null : c ? `${c}% less` : '<strong>full</strong>');
    const usePh = !!dW && infRole(u);
    const mhpOf = (r) => { const hp = r.self ? hpB : hpOf(r), n = v(r.x.stats_base?.models); return hp != null && n ? Math.round(hp / n) : null; };
    const phCell = (r, c) => (r.self || c == null ? null : usePh && infRole(r.x) ? `${ph(c)} <span class="small muted">(${cutTxt(c)})</span>` : cutCell(c));
    const rowsCp = [me, ...cps].map((r) => {
      const hp = r.self ? hpB : hpOf(r), p = per100(r.f, r.x, hp), nMx = v(r.x.stats_base?.models);
      const c1 = r.self ? null : cut(r.ea, myAp), c2 = r.self ? null : cut(arm, r.ep);
      return `<tr${r.self ? ' class="me"' : ''}><th scope="row">${r.self ? `<strong>${esc(u.name)}</strong> <span class="muted small">(this unit)</span>` : `<a href="${r.x.url}">${esc(r.x.name)}</a>${r.after ? '<span class="muted" title="After all research">†</span>' : ''}`}<br><span class="small muted">${esc(r.f.name)}</span></th>${td('Cost', costOf(r.f, r.x), r.f.c1(r.x), 'cp-c')}${td('HP', hp == null ? null : `${fmt(hp)}${nMx ? ` <span class="small muted">(${nMx} models)</span>` : ''}`, hp)}${td(usePh ? 'Per hit after Armour' : `Its AP ${myAp} does`, phCell(r, c1), c1, r.self ? 'n cp-x' : 'n')}${usePh ? td('Hits to drop one model', r.self || !infRole(r.x) ? null : hk(c1, mhpOf(r)), mhpOf(r), r.self ? 'n cp-x' : 'n') : ''}${td('HP per 100 Req.', p == null ? null : fmt(p), p)}${td('Armour', fmt(r.ea), r.ea)}${td('AP', fmt(r.ep), r.ep)}${td(`Their AP on its Armour ${arm}`, cutCell(c2), c2, r.self ? 'n cp-x' : 'n')}</tr>`;
    }).join('');
    const myP = per100(m, u, hpB);
    const thru = cps.filter((r) => r.ea <= myAp).length, inn = cps.filter((r) => r.ep >= arm).length;
    const tough = cps.filter((r) => per100(r.f, r.x, hpOf(r)) != null).sort((x, y) => per100(y.f, y.x, hpOf(y)) - per100(x.f, x.x, hpOf(x)))[0];
    const toughs = tough ? cps.filter((r) => per100(r.f, r.x, hpOf(r)) === per100(tough.f, tough.x, hpOf(tough))) : [];
    // Hits needed per model, ranked by model HP over the share of damage left after Armour: the order does not depend on the pick.
    const hitRank = (r) => mhpOf(r) / (1 - cut(r.ea, myAp) / 100);
    const hard = usePh ? cps.filter((r) => infRole(r.x) && mhpOf(r) && cut(r.ea, myAp) < 100) : [];
    const hardMax = hard.length ? Math.max(...hard.map(hitRank)) : 0, hardMin = hard.length ? Math.min(...hard.map(hitRank)) : 0;
    const hardest = hard.filter((r) => hitRank(r) === hardMax), easiest = hard.filter((r) => hitRank(r) === hardMin);
    const sum = [
      myP != null && tough ? `It has <strong>${fmt(myP)} HP per 100 Req.</strong>, against ${fmt(per100(tough.f, tough.x, hpOf(tough)))} for ${andList(toughs.map((r) => `the ${esc(r.x.name)}`))}, the most here.` : '',
      hard.length > 1 ? `With <span data-ph-name>${esc(dW.name)}</span>, hits needed to drop one model after Armour: <strong>${hk(cut(easiest[0].ea, myAp), mhpOf(easiest[0]))}</strong> for ${andList(easiest.map((r) => `the ${esc(r.x.name)}`))}, up to <strong>${hk(cut(hardest[0].ea, myAp), mhpOf(hardest[0]))}</strong> for ${andList(hardest.map((r) => `the ${esc(r.x.name)}`))}.` : '',
      `Its AP ${myAp} does full damage to ${thru} of ${cps.length}; ${inn} of ${cps.length} have the AP to do full damage to its Armour ${arm}.`,
    ].filter(Boolean).join(' ');
    cpBox = `<section aria-labelledby="h-cp"><h2 id="h-cp">Against its counterparts</h2>
<p class="ug-lead">The other factions' ${esc(u.role)}. ${sum}</p>
<div class="table-wrap"><table class="cp-table"><thead><tr><th scope="col">Unit</th><th scope="col">Cost</th><th scope="col" class="n">HP</th>${usePh ? '<th scope="col" class="n">Per hit after Armour<br><span class="small muted">(<span data-ph-name>' + esc(dW.name) + '</span>, Light)</span></th><th scope="col" class="n">Hits to drop one model</th>' : `<th scope="col" class="n">Its AP ${myAp} does</th>`}<th scope="col" class="n">HP per 100 R</th><th scope="col" class="n">Armour</th><th scope="col" class="n">AP</th><th scope="col" class="n">Their AP on its Armour ${arm}</th></tr></thead><tbody>${rowsCp}</tbody></table></div>
<p class="small muted" style="margin:6px 0 0">Base values. HP per 100 Req. does not count Power; Dominion cannot be compared with Req., so Necron units show —. Damage cut from the Armour rule, before Invulnerable saves.${usePh ? ' Per hit uses the Light column of the weapon picked under Wargear, since these are all infantry; hits to drop one model = model HP divided by that, rounded up.' : ''}${cps.some((r) => r.after) ? ' † = after all research; base values coming soon.' : ''}</p>
</section>`;
  }
  // One Armour panel: what this unit's Armour stops, then what its own AP does to other units.
  const bestBox = arm != null || apLine ? `<section class="panel" aria-labelledby="h-ar"><h2 id="h-ar">Armour and AP</h2>
${arm != null ? `<p class="small" style="margin:0 0 6px">Armour ${arm}: each point above the attacker's AP cuts damage by 8%. ${[...new Set([1, Math.ceil(arm / 2), arm])].map((ap) => `AP ${ap} ${arm - ap > 0 ? `does <strong>${(arm - ap) * 8}% less</strong>` : 'does <strong>full</strong> damage'}`).join(', ')}. <a href="/rules/#armour">Armour calculator</a></p>` : ''}${best}${apLine}${foeBox}</section>` : '';

  // Similar units: same class (infantry or vehicle).
  const isInf = (x) => m.infantry.includes(x.id);
  const sim = m.units.filter((x) => isInf(x) === isInf(u));
  const sc = (x) => (x == null ? '<td class="n muted" data-v="">—</td>' : `<td class="n" data-v="${x}">${fmt(x)}</td>`);
  const simBox = `<section aria-labelledby="h-sim"><h2 id="h-sim">Compared with similar units</h2><p class="small muted">Other ${esc(m.adj)} ${isInf(u) ? 'infantry' : 'vehicles and walkers'}, base stats${sim.some((x) => x.onlyAfter) ? ' († = after all research; base values coming soon)' : ''}. Click a column to sort. <a href="/compare/?a=${u.id}">Compare it with any unit</a>.</p><div class="table-wrap"><table data-sort><thead><tr>${th('Unit')}${th(m.h1, 1)}${th(m.h2, 1)}${th('HP', 1)}${th('Armour', 1)}${th('AP', 1)}</tr></thead><tbody>${sim.map((x) => `<tr${x.id === u.id ? ' class="me"' : ''}><td>${x.id === u.id ? `<strong>${esc(x.name)}</strong> <span class="muted small">(this unit)</span>` : `<a href="${x.url}">${esc(x.name)}</a>`}${x.onlyAfter ? ' <span class="muted" title="After all research">†</span>' : ''}</td>${sc(m.c1(x))}${sc(m.c2(x))}${sc(v(x.stats_base?.hp))}${sc(v(x.stats_base?.armour))}${sc(v(x.stats_base?.armour_penetration))}</tr>`).join('')}</tbody></table></div></section>`;

  // Jump links to each part of the page, in page order.
  // Research calculator and similar units fold away under their headings, so the page leads with stats, damage and abilities.
  const fold = (id, html, note) => { const h = (html.match(new RegExp(`<h2 id="${id}"[^>]*>[\\s\\S]*?</h2>`)) || [])[0]; return h ? `<details class="ug-more" data-fold><summary>${h.replace('</h2>', ` <span class="small muted">${note}</span></h2>`)}</summary>${html.replace(h, '')}</details>` : html; };
  const rcRaw = rcBox(m, u, rc);
  const rcHtml = rcRaw && fold('h-rc', rcRaw, `${rc.mods.length + rc.other.length} research change this unit`);
  const toc = `<nav class="ug-toc" aria-label="On this page"><span class="muted">On this page:</span> ${[
    ['h-wg', 'Wargear and damage'], cpBox && ['h-cp', 'Counterparts'], bestBox && ['h-ar', 'Armour'], extra && ['h-ab', 'Abilities'], stBox && ['h-st', 'Stratagems'], hud && ['h-hud', 'In-game panel'], rcHtml && ['h-rc', 'Research'], ['h-sim', 'Similar units'], vetOn && ['h-vet', 'Veterancy'], ['h-how', 'How to get it'],
  ].filter(Boolean).map(([id, l]) => `<a href="#${id}">${l}</a>`).join(' · ')}</nav>`;
  return infobox(`<nav class="crumbs" aria-label="Breadcrumb"><a href="${m.base}">${esc(m.name)}</a> / <a href="${m.base}#units">Units</a> / ${esc(u.name)}</nav>
<div class="title-row"><div>
<div class="eyebrow">${esc(u.role)}${b ? ' · ' + esc(b.name) : ''}</div>
<h1 class="with-ico">${I(m, 'u', u, 64)}<span>${esc(u.name)}</span></h1>
<p class="lead" style="margin:0">${esc(u.text.about || '')}</p>
</div>
${vetCtl}</div>
${glance}
<section class="tiles" aria-label="Key facts">${tiles}</section>
${u.onlyAfter ? '<p class="small" style="margin:-16px 0 8px"><span class="tag inf">After all research</span> <span class="muted">These stats and the damage below are after all research. The research calculator shows the base values.</span></p>' : ''}
${hpBox}
${toc}
<div class="cols"><div class="main">${wargear}${cpBox}${bestBox}${extra}${stBox}${hud}${rcHtml}${vetOn && !rcHtml ? `<script type="application/json" data-rcalc-json>${JSON.stringify({ base: rc.base, mods: [], f0: rc.f0 }).replace(/</g, '\\u003c')}</script>` : ''}${fold('h-sim', simBox, `${sim.length - 1} other ${isInf(u) ? 'infantry' : 'vehicles'}`)}</div>
<aside class="side">${vetBox}${how}</aside></div>`, u.name, artPath(m.id, "units", u.id)).replace('<section class="infobox"', '<section class="infobox ib-unit"');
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
  return infobox(`<nav class="crumbs" aria-label="Breadcrumb"><a href="${m.base}">${esc(m.name)}</a> / <a href="${m.base}#buildings">Buildings</a> / ${esc(b.name)}</nav>
<div class="title-row"><div><div class="eyebrow">Building · ${esc(b.text.group || b.role)}</div><h1 class="with-ico">${I(m, 'b', b, 64)}<span>${esc(b.name)}</span></h1><p class="lead" style="margin:0">${esc(b.text.about || '')}</p></div>
${sU ? `<div class="seg" role="group" aria-label="Building level" data-sv-toggle><button type="button" aria-pressed="true" data-mode="b">Base</button><button type="button" aria-pressed="false" data-mode="a">Upgraded</button></div>` : ''}</div>
<section class="tiles" aria-label="Cost and core stats">
${m.one ? tile('Cost', v(b.cost?.resource) != null ? `${v(b.cost.resource)}<span class="small"> Dominion</span>` : null, srcText(b.cost?.resource)) : tile('Requisition', fmt(v(b.cost?.requisition)), srcText(b.cost?.requisition))}
${m.one ? '' : tile('Power', v(b.cost?.power) != null ? fmt(v(b.cost.power)) : b.cost?.requisition ? '0' : null, srcText(b.cost?.power) || srcText(b.cost?.requisition))}
${svTile('Hit points', v(sB.hp), sU ? v(sU.hp) : null, srcText(sB.hp), sU ? srcText(sU.hp) : '')}
${svTile('Armour', v(sB.armour), sU ? v(sU.armour) : null, srcText(sB.armour), '')}
</section>
<div class="cols"><div class="main">
${units.length ? `<section aria-labelledby="h-bu"><h2 id="h-bu">Units it builds</h2><div class="table-wrap"><table><thead><tr><th>Unit</th><th>Needs</th><th class="n">HP</th><th class="n">Armour</th><th class="n">${m.h1}</th><th class="n">${m.h2}</th></tr></thead><tbody>
${units.map((u) => `<tr${m.needs[u.id] ? ' class="locked" data-locked' : ''}><td class="has-ico">${I(m, 'u', u, 32)}<a href="${u.url}">${esc(u.name)}</a></td><td style="color:var(--text-2)">${(() => { const nu = needsUp(m, u.id); return nu ? `${esc(nu.up.name)}${nu.b.id !== b.id ? ` <span class="muted">(at the <a href="${nu.b.url}">${esc(nu.b.name)}</a>)</span>` : ''}` : 'Nothing'; })()}</td>${cell(v(u.stats_base?.hp))}${cell(v(u.stats_base?.armour))}${cell(m.c1(u))}${cell(m.c2(u))}</tr>`).join('')}
</tbody></table></div>${b.text.builds_more ? `<p class="small muted">It also builds ${esc(b.text.builds_more)}.</p>` : ''}</section>` : ''}
${res.length ? `<section aria-labelledby="h-br"><h2 id="h-br">Research here</h2><div class="grid" style="--min:240px">${res.map((r) => `<a class="card" href="${r.url}"><h3>${esc(r.name)}</h3><p class="small" style="color:var(--text-2);margin:0 0 8px">${esc(r.text.effect)}</p><div class="meta">${v(r.time_s)} s · ${esc(r.text.src)}</div></a>`).join('')}</div></section>` : ''}
${!units.length && !res.length ? '<section class="panel gap"><p class="muted" style="margin:0">This building makes no units and has no research.</p></section>' : ''}
</div><aside class="side">
${up ? `<section class="panel accent" aria-labelledby="h-up"><h2 id="h-up" style="font-size:22px">Upgrade: ${esc(up.name)}</h2><p class="small" style="color:var(--text-2)">Unlocks ${esc(up.unlocks)}.</p><div class="mono">${esc(up.cost)}</div><div>${srcLink(up.src)}</div>${(() => { const nf = m.research.filter((r) => r.text.needs === up.name || (r.id === 'orbital-onslaught' && b.text.group === 'Production')); const un = m.units.filter((u) => m.needs[u.id] === b.id && u.built_at !== b.id); return nf.length || un.length ? `<p class="small" style="margin:10px 0 0"><strong>Needed for:</strong> ${[...un.map((u) => `<a href="${u.url}">${esc(u.name)}</a> (built at the ${esc(m.B[u.built_at].name)})`), ...nf.map((r) => `<a href="${r.url}">${esc(r.name)}</a>${r.id === 'orbital-onslaught' ? ' (needs two upgraded production buildings)' : ''}`)].join('; ')}.</p>` : ''; })()}</section>` : ''}
${v(sB.armour) != null ? `<section class="panel"><h2 style="font-size:22px">Armour ${v(sB.armour)} means</h2><p class="small" style="color:var(--text-2);margin:0">A weapon with AP 3 does ${Math.max(0, v(sB.armour) - 3) * 8}% less damage to it. <a href="/rules/#armour">How Armour works</a></p></section>` : ''}
${statusNote([b.cost && Object.keys(b.cost).length ? '' : 'build cost', sB.hp ? '' : 'HP and Armour'].filter(Boolean))}
</aside></div>`, b.name, artPath(m.id, "buildings", b.id));
}

/* ---------- Research page ---------- */
export function researchPage(m, r) {
  const b = m.B[r.building];
  const ap = m.applies[r.id];
  const units = ap === '*' ? null : (ap || []).map((id) => m.U[id]).filter(Boolean);
  const same = m.research.filter((x) => x.building === r.building && x.id !== r.id);
  const reserve = r.id === 'orbital-onslaught' ? `<section class="panel" aria-labelledby="h-rc"><h2 id="h-rc">Reserve slots</h2>
${[['Without it', 5, 0], ['With it', 5, 3]].map(([l, n, e]) => `<div style="display:grid;grid-template-columns:120px minmax(0,1fr) 30px;gap:12px;align-items:center;margin-bottom:10px"><span style="color:var(--text-2)">${l}</span><div class="slots" role="img" aria-label="${n + e} slots">${Array.from({ length: 8 }, (_, i) => `<span class="${i < n ? 'b' : i < n + e ? 'a' : ''}"></span>`).join('')}</div><span class="mono">${n + e}</span></div>`).join('')}
<p class="small muted" style="margin:6px 0 0">Gold = the 3 slots this research adds. ${srcLink('V1 1:25')}</p></section>` : '';
  return infobox(`<nav class="crumbs" aria-label="Breadcrumb"><a href="${m.base}">${esc(m.name)}</a> / <a href="${m.base}#research">Research</a> / ${esc(r.name)}</nav>
<div class="eyebrow">Research · ${esc(b.name)}</div>
<h1 class="with-ico">${I(m, 'r', r, 64)}<span>${esc(r.name)}</span></h1>
<p class="lead">${esc(r.text.effect)}</p>
<section class="tiles" aria-label="Key facts">
${tile('Time', `${v(r.time_s)} s`, srcText(r.time_s))}
${tile('Researched at', `<a href="${b.url}" style="color:inherit">${esc(b.name)}</a>`, r.text.src)}
${tile('Needs', r.text.needs ? (r.text.needs.length > 24 ? '2 upgrades' : `<span style="font-size:20px">${esc(r.text.needs)}</span>`) : 'Nothing', r.text.src)}
${tile('Cost', null, '')}
</section>
<div class="cols"><div class="main">
${reserve}
${r.id === 'orbital-onslaught' || r.id === 'rapid-embarkation' ? '' : `<section aria-labelledby="h-wh"><h2 id="h-wh">Units it changes</h2>${units ? `<div class="table-wrap"><table><thead><tr><th>Unit</th><th>Built at</th><th class="n">HP</th><th class="n">Armour</th>${m.hpRes[r.id] ? '<th class="n">HP with it*</th>' : ''}</tr></thead><tbody>${units.map((u) => { const hp = v(u.stats_base?.hp); const hr = m.hpRes[r.id]; const ub = m.B[u.built_at]; return `<tr><td class="has-ico">${I(m, 'u', u, 32)}<a href="${u.url}">${esc(u.name)}</a></td><td>${ub ? `<a href="${ub.url}">${esc(ub.name)}</a>` : '—'}</td><td class="n">${hp != null ? fmt(hp) : '—'}</td><td class="n">${v(u.stats_base?.armour) ?? '—'}</td>${hr ? `<td class="n">${hp != null ? (() => { const a = Math.round(hp * (1 + hr[1] / 100) + hr[0]), b = Math.round((hp + hr[0]) * (1 + hr[1] / 100)); return a === b ? fmt(a) : `${fmt(a)}–${fmt(b)}`; })() : '—'}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>${m.hpRes[r.id] ? `<p class="small muted">* Calculated, at Veterancy 0.${m.hpRes[r.id][0] ? ' The range is there because the game does not say if +HP or +% comes first.' : ''}</p>` : ''}` : '<p style="color:var(--text-2)">It applies to all of your units.</p>'}</section>`}
${same.length ? `<section aria-labelledby="h-sm"><h2 id="h-sm">Other research at the ${esc(b.name)}</h2><div class="grid" style="--min:240px">${same.map((x) => `<a class="card" href="${x.url}"><h3>${esc(x.name)}</h3><p class="small" style="color:var(--text-2);margin:0">${esc(x.text.effect)}</p></a>`).join('')}</div></section>` : ''}
</div><aside class="side">
<section class="panel"><h2 style="font-size:22px">How to unlock it</h2><ol class="steps small"><li>Build the <a href="${b.url}">${esc(b.name)}</a>${r.building_inferred ? '' : ''}.</li>${r.text.needs ? `<li>Get: ${esc(r.text.needs)}${m.sm && r.text.needs.length > 24 ? ' (two of: Vanguard Attachment, Heavy Elites Attachment, Heavy Armour Attachment)' : ''}.</li>` : ''}<li>Start the research there. It takes ${v(r.time_s)} s.</li></ol></section>
</aside></div>`, r.name);
}
