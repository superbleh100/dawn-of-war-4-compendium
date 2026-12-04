import { esc, srcLink, fmt, v, srcText } from './lib.mjs';
import { banner } from './lib.mjs';
import { existsSync } from 'node:fs';
const has = (p) => existsSync('.' + p);
const slug = (n) => n.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const modeIco = (t, n = 22) => { const p = `/assets/icons/modes/${t.toLowerCase()}.webp`; return has(p) ? `<img class="mode-ico" src="${p}" width="${n}" height="${n}" alt="" loading="lazy">` : ''; };
const badgeIco = (name, init) => { const p = `/assets/icons/badges/${slug(name)}.webp`; return has(p) ? `<img class="ic ic-img" src="${p}" width="56" height="56" alt="" loading="lazy">` : `<div class="ic" aria-hidden="true">${init}</div>`; };
const mapShot = (mp) => `/assets/art/maps/${mp.id}.webp`;
import { searchBox, PATCH } from './layout.mjs';
import { groundRoute } from './route.mjs';

export function factionsPage(facs, content) {
  const ready = '<span class="tag" style="color:var(--good);border-color:rgba(127,209,139,0.4)">Ready</span>';
  const live = facs.map((m) => `<a class="card fhub live" data-fac="${m.id}" href="${m.base}"><img class="card-img" src="/assets/art/faction-${m.id}-sm.webp" alt="" loading="lazy"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><h2 style="margin:0">${esc(m.name)}</h2>${ready}</div>
<p class="small" style="color:var(--text-2);margin:8px 0">Stats for ${m.units.length} units, ${m.buildings.length} buildings and ${m.research.length} research.${m.sm ? ' Every weapon swap, with base and after-research stats.' : ' Most unit stats are after all research.'}</p>
<p class="small" style="margin:0"><strong>Units:</strong> ${m.units.map((u) => esc(u.name)).join(', ')}</p></a>`).join('');
  const liveIds = facs.map((m) => m.id);
  const rest = content.other_factions.filter((f) => !liveIds.includes(f.id));
  const other = rest.map((f) => `<section class="card fhub" data-fac="${f.id}" aria-labelledby="h-${f.id}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><h2 id="h-${f.id}" style="margin:0">${esc(f.name)}</h2><span class="tag">Stats coming later</span></div>
<p class="small" style="color:var(--text-2);margin:8px 0">${f.units.length} units and ${f.buildings.length} buildings. Stats are coming soon. ${srcLink(f.src)}</p>
<details><summary class="small">${f.units.length} units</summary><p class="small" style="margin:6px 0 0">${f.units.map(esc).join(', ')}</p></details>
<details><summary class="small">${f.buildings.length} buildings</summary><p class="small" style="margin:6px 0 0">${f.buildings.map(esc).join(', ')}</p></details></section>`).join('');
  const names = (xs) => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0];
  return `${banner('battle-sm-orks', 'Space Marine tanks and walkers fight an Ork horde')}<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Factions</nav>
<h1>Factions</h1>
<p class="lead">Dawn of War IV has 4 factions. ${names(facs.map((m) => `The ${m.name}`.replace('The ', facs[0] === m ? 'The ' : 'the ')))} have stats now; some values are still coming.${rest.length ? ` ${names(rest.map((f) => (rest[0] === f ? 'The ' : 'the ') + f.name))} come${rest.length > 1 ? '' : 's'} next.` : ''}</p>
<div class="grid" style="--min:420px">${live}${other}</div>`;
}

export function homePage(facs, content, maps) {
  const liveIds = facs.map((f) => f.id);
  const all = facs.flatMap((f) => f.units.map((u) => ({ ...u, fac: f })));
  const fac = [...facs.map((f) => ({ name: f.name, live: true, url: f.base, about: `${f.units.length} units, ${f.buildings.length} buildings, ${f.research.length} research.` })),
    ...content.other_factions.filter((f) => !liveIds.includes(f.id)).map((f) => ({ name: f.name, live: false, url: '/factions/#h-' + f.id, about: `Stats coming later. ${f.units.length} unit and ${f.buildings.length} building names so far.` }))];
  const n = (k) => facs.reduce((t, f) => t + f[k].length, 0);
  const facRows = facs.map((f) => `<li data-fac="${f.id}"><a class="fac-name" href="${f.base}">${esc(f.name)}</a><span class="chips"><a href="${f.base}#units">${f.units.length} units</a> <a href="${f.base}#buildings">${f.buildings.length} buildings</a> <a href="${f.base}#research">${f.research.length} research</a> <a href="${f.base}#tech">Tech tree</a></span></li>`).join('');
  const box = (id, title, inner) => `<section class="portal" aria-labelledby="${id}"><h2 id="${id}">${title}</h2><div class="portal-body">${inner}</div></section>`;
  const th = (l, nn) => `<th${nn ? ' class="n"' : ''} aria-sort="none"><button type="button">${l}</button></th>`;
  const td = (x) => (x == null ? '<td class="n muted" data-v="">—</td>' : `<td class="n" data-v="${x}">${fmt(x)}</td>`);
  const rows = all.map((u) => { const st = u.stats_base || {}; const r = v(u.cost?.requisition), r1 = v(u.cost?.resource); return `<tr data-fac="${u.fac.id}"><td><a href="${u.url}">${esc(u.name)}</a>${u.onlyAfter ? ' <span class="muted" title="After all research">†</span>' : ''}</td><td>${esc(u.fac.name)}</td><td>${esc(u.role)}</td>${r1 != null ? `<td class="n" data-v="" title="Dominion (Necron resource)">${r1} D</td><td class="n muted" data-v="">—</td>` : `${td(r)}${td(v(u.cost?.power) ?? (r != null ? 0 : null))}`}${td(v(st.hp))}${td(v(st.models))}${td(v(st.armour))}${td(v(st.armour_penetration))}</tr>`; }).join('');
  return `${banner('home-hero', 'Space Marines, Orks, Necrons and Adeptus Mechanicus warriors charge together over a burning planet', 'hero')}<h1>DoW IV Compendium</h1>
<p class="sub">The fan reference for <i>Warhammer 40,000: Dawn of War IV</i></p>
<p>Welcome. This site lists the units, buildings, research and stratagems of all four factions, with their costs, hit points, Armour and damage. It also covers the ${maps.length} Skirmish maps, the game modes, the badges and the combat rules.</p>
<p class="counts">${n('units')} units · ${n('buildings')} buildings · ${n('research')} research · ${maps.length} maps · ${content.badges.groups.reduce((t, g) => t + g.count, 0)} badges</p>
${searchBox(true)}
<div class="portals">
<div class="pcol">
${box('h-f', 'Factions', `<ul class="fac-list">${facRows}</ul><p class="small">Compare factions on the <a href="/factions/">Factions</a> page.</p>`)}
</div>
<div class="pcol">
${box('h-m', 'Game modes', `<ul>${content.modeData.modes.map((md) => `<li><a href="/modes/${md.id}/">${esc(md.name)}</a></li>`).join('')}<li>Match types: ${content.modeData.match_types.map((t) => `<a href="/modes/${t.id}/">${esc(t.name)}</a>`).join(', ')}</li><li><a href="/maps/">All ${maps.length} maps</a></li><li><a href="/badges/">Badges</a></li></ul>`)}
${box('h-st', 'New to the game?', `<ul><li><a href="/rules/#armour">How Armour works</a>: each point of Armour above the attacker's AP cuts damage by 8%.</li><li><a href="/rules/#target-types">The four target types</a>: every weapon has a damage range against Light, Heavy, Vehicle and Structure.</li><li><a href="/modes/#resources">Resources</a>: Requisition and Power pay for almost everything. Necrons use Dominion.</li></ul>`)}

</div>
</div>
<section class="section" aria-labelledby="h-rm"><h2 id="h-rm">What is coming to the game</h2>
<p>The official roadmap for the first year: new modes, map packs and more. Click the image to see it full size.</p>
<a class="roadmap" href="/assets/art/roadmap.webp"><img src="/assets/art/roadmap.webp" alt="Official Dawn of War IV roadmap for the first year after launch" loading="lazy" decoding="async"></a>
</section>
<section class="section" aria-labelledby="h-ro"><h2 id="h-ro">All units</h2>
<p>To filter by faction, type and role, and see build time and upkeep, open the <a href="/units/">All units</a> table.</p>
<p class="small muted">Base stats, before research. † = only the after-research stats are recorded so far. D = Dominion, the one Necron resource; it is not sorted with Requisition. Click a column to sort. — = coming soon.</p>
<div class="table-wrap"><table data-sort><thead><tr>${th('Unit')}${th('Faction')}${th('Role')}${th('Req.', 1)}${th('Power', 1)}${th('HP', 1)}${th('Models', 1)}${th('Armour', 1)}${th('AP', 1)}</tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

export const TEAM = { 2: '1v1', 4: '2v2', 6: '3v3' };
const compass = (x, y) => {
  const v = y < 266 / 3 ? 'north' : y > (266 * 2) / 3 ? 'south' : '';
  const h = x < 262 / 3 ? 'west' : x > (262 * 2) / 3 ? 'east' : '';
  return v && h ? `${v}-${h}` : v || h || 'centre';
};

export const mapThumb = (mp) => (has(mapShot(mp)) ? `<div class="mapbox shot"><img src="${mapShot(mp)}" width="269" height="268" alt="" loading="lazy" decoding="async"></div>` : mapSvg(mp, false));
const mapSvg = (mp, big) => `<div class="mapbox${big ? ' big' : ''}"><svg viewBox="0 0 262 266" ${big ? `role="img" aria-label="Layout drawing of ${esc(mp.name)}"` : 'aria-hidden="true"'}><path d="${mp.path}"/></svg>${mp.starts.map(([l, x, y]) => `<span class="st" style="left:${((x / 262) * 100).toFixed(1)}%;top:${((y / 266) * 100).toFixed(1)}%">${l}</span>`).join('')}</div>`;

export function mapsPage(maps) {
  const types = ['Annihilation', 'Domination', 'Maelstrom', 'Defence'];
  const pairs = maps.filter((x) => x.same).map((x) => [maps.find((y) => y.name === x.same), x]);
  const sorted = [...maps].sort((a, b) => a.name.localeCompare(b.name));
  return `${banner('battle-sm-orks', 'A Space Marine and Ork battle on a desert map', 'strip')}<h1>Maps</h1>
<p class="lead">All ${maps.length} Skirmish maps, A to Z. Each card shows the map as the game previews it. Letters are the start positions. Each map page also has our layout drawing, where grey is ground that units can use.</p>
<div class="filters" data-filter="maps">
<label class="field" style="flex:1 1 220px;max-width:300px"><span class="small muted">Name</span><input type="search" data-f-text placeholder="Map name"></label>
<button class="chip" type="button" data-f="type" data-val="" aria-pressed="true">All types</button>${types.map((t) => `<button class="chip" type="button" data-f="type" data-val="${t}" aria-pressed="false">${t} (${maps.filter((x) => x.type === t).length})</button>`).join('')}
<span style="width:6px"></span>
<button class="chip" type="button" data-f="players" data-val="" aria-pressed="true">Any size</button>${[2, 4, 6].map((p) => `<button class="chip" type="button" data-f="players" data-val="${p}" aria-pressed="false">${p} players (${TEAM[p]})</button>`).join('')}
<span class="small muted" data-f-count aria-live="polite">${maps.length} of ${maps.length}</span>
</div>
<div class="grid maps-grid" style="--min:180px" data-f-list="maps">
${sorted.map((mp) => { const tw = twin(mp, maps); return `<a class="mcard" href="/maps/${mp.id}/" data-name="${esc(mp.name.toLowerCase())}" data-type="${mp.type}" data-players="${mp.players}">${mapThumb(mp)}<div class="t"><div style="font-weight:600">${esc(mp.name)}</div><div class="small muted">${modeIco(mp.type, 16)}${mp.type} · ${mp.players} players · ${TEAM[mp.players]}</div>${tw ? `<div class="small" style="color:var(--brass);margin-top:2px">Same layout as ${esc(tw.name)}</div>` : ''}</div></a>`; }).join('')}
</div>
<section class="panel" style="margin-top:20px"><h2 style="font-size:22px">Maps that share a layout</h2><p class="small" style="color:var(--text-2)">${pairs.length} pairs (${pairs.length * 2} maps) use the same layout with a different match type:</p><ul class="plain small">${pairs.map(([a, b]) => `<li><a href="/maps/${a.id}/">${esc(a.name)}</a> (${a.type}) = <a href="/maps/${b.id}/">${esc(b.name)}</a> (${b.type})</li>`).join('')}</ul></section>
<p class="small muted" style="margin-top:16px">Biome: coming soon. Team sizes (1v1, 2v2, 3v3) come from the number of start positions. The Last Stand map, The Crucible of Blood, is on the <a href="/modes/last-stand/">Last Stand</a> page.</p>`;
}

const twin = (mp, maps) => maps.find((x) => x.id !== mp.id && (x.name === mp.same || x.same === mp.name));

// Split a traced layout path into its rings, and sort them into open ground and blocked areas.
// A ring inside an odd number of other rings is a hole (ground units cannot use).
const rings = (d) => d.split('M').map((r) => r.replace(/Z/g, '').trim()).filter(Boolean).map((r) => r.split(/\s+/).map((pt) => pt.split(',').map(Number)));
const inside = ([x, y], poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const ringArea = (poly) => Math.abs(poly.reduce((a, [x, y], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return a + x * y2 - x2 * y; }, 0)) / 2;
export const mapLayers = (mp) => {
  const rs = rings(mp.path);
  const holes = [], ground = [];
  rs.forEach((r, i) => ((rs.filter((o, j) => j !== i && inside(r[0], o)).length % 2 ? holes : ground).push(r)));
  const area = ground.reduce((a, r) => a + ringArea(r), 0) - holes.reduce((a, r) => a + ringArea(r), 0);
  const d = (list) => list.map((r) => 'M' + r.map((p) => p.join(',')).join(' ') + 'Z').join(' ');
  return { rings: rs, holes: holes.length, pieces: ground.length, share: Math.round((area / (262 * 266)) * 100), holePath: d(holes) };
};

// Ground route length for a 2-player map, as a percent of the corner-to-corner length (worked out once per map).
const walkMemo = new Map();
const walkOf = (mp) => {
  if (mp.starts.length !== 2) return null;
  if (!walkMemo.has(mp.id)) {
    const s = [...mp.starts].sort((a, b) => a[0].localeCompare(b[0]));
    const r = groundRoute(mapLayers(mp).rings, s[0].slice(1), s[1].slice(1));
    walkMemo.set(mp.id, r ? r.length / Math.hypot(262, 266) : null);
  }
  return walkMemo.get(mp.id);
};
// Rank of this map's walk among all 1v1 layouts (a map and its same-layout twin count once), shortest first.
const walkRank = (mp, maps) => {
  const own = walkOf(mp);
  if (own == null) return null;
  const layouts = maps.filter((x) => x.players === 2 && walkOf(x) != null && !(x.same && maps.some((y) => y.name === x.same && y.players === 2)));
  return { n: layouts.filter((x) => walkOf(x) < own - 1e-9).length + 1, of: layouts.length };
};
const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

export function mapPage(mp, maps, modes) {
  const tw = twin(mp, maps);
  const sorted = [...maps].sort((a, b) => a.name.localeCompare(b.name));
  const i = sorted.findIndex((x) => x.id === mp.id);
  const prev = sorted[(i - 1 + sorted.length) % sorted.length], next = sorted[(i + 1) % sorted.length];
  const alike = maps.filter((x) => x.id !== mp.id && x.players === mp.players && x !== tw).sort((a, b) => (b.type === mp.type) - (a.type === mp.type) || a.name.localeCompare(b.name)).slice(0, 4);
  // 1v1: one entry per layout (a twin pair counts once), ranked by walk to enemy, shortest first.
  const layouts = mp.players === 2 ? maps.filter((x) => x.players === 2 && walkOf(x) != null && !(x.same && maps.some((y) => y.name === x.same && y.players === 2))).sort((a, b) => walkOf(a) - walkOf(b) || a.name.localeCompare(b.name)) : [];
  const ownLayout = layouts.find((x) => x === mp || x === tw);
  const nearest = ownLayout ? layouts.filter((x) => x !== ownLayout).sort((a, b) => Math.abs(walkOf(a) - walkOf(mp)) - Math.abs(walkOf(b) - walkOf(mp)) || walkOf(a) - walkOf(b)).slice(0, 4).sort((a, b) => walkOf(a) - walkOf(b)) : [];
  const layoutRank = (x) => layouts.filter((y) => walkOf(y) < walkOf(x) - 1e-9).length + 1;
  const layoutTwin = (x) => twin(x, maps);
  const dist = (p, q) => Math.hypot(p[1] - q[1], p[2] - q[2]);
  const near = (p) => mp.starts.filter((q) => q !== p).reduce((a, q) => (dist(p, q) < dist(p, a) ? q : a));
  const far = (p) => mp.starts.filter((q) => q !== p).reduce((a, q) => (dist(p, q) > dist(p, a) ? q : a));
  const diag = Math.hypot(262, 266);
  const pct = (p, q) => Math.round((dist(p, q) / diag) * 100);
  const starts = [...mp.starts].sort((a, b) => a[0].localeCompare(b[0]));
  const L = mapLayers(mp);
  const shot = has(mapShot(mp));
  // Ground route: the shortest walk from start A to start B over the traced open ground (1v1 maps only).
  const route = starts.length === 2 ? groundRoute(L.rings, starts[0].slice(1), starts[1].slice(1)) : null;
  const routePct = route ? Math.round((route.length / diag) * 100) : 0;
  const rank = route ? walkRank(mp, maps) : null;
  // Modes whose match types include this map's type.
  const playedIn = (modes?.modes || []).filter((m) => m.match_types === true && (m.facts.find((f) => f[0] === 'Match types')?.[1] || '').includes(mp.type));
  const modeLinks = playedIn.map((m) => `<a href="/modes/${m.id}/">${esc(m.name)}</a>`).join(' and ');
  const box = (id, on, label) => `<input type="checkbox" id="ly-${id}" class="ly-in"${on ? ' checked' : ''}><label for="ly-${id}" class="ly-row">${label}</label>`;
  const layers = `<fieldset class="ly-set"><legend>Layers</legend>
${box('st', true, `<span class="ly-sw sw-st" aria-hidden="true"></span><span>Start positions</span><span class="ly-n">${mp.starts.length}</span>`)}
${box('gr', true, `<span class="ly-sw sw-gr" aria-hidden="true"></span><span>Open ground</span><span class="ly-n">${L.share}%</span>`)}
${L.holes ? box('bl', false, `<span class="ly-sw sw-bl" aria-hidden="true"></span><span>Blocked areas</span><span class="ly-n">${L.holes}</span>`) : ''}
${shot ? box('pv', true, `<span class="ly-sw sw-pv" aria-hidden="true" style="background-image:url(${mapShot(mp)})"></span><span>Game preview</span><span class="ly-n"></span>`) : ''}
${route ? box('rt', true, `<span class="ly-sw sw-rt" aria-hidden="true"></span><span>Ground route</span><span class="ly-n">${routePct}%</span>`) : ''}
<p class="small muted ly-note">Open ground is the share of the square that units can walk on. Blocked areas are cliffs, buildings or pits inside it.${route ? ` Ground route is the shortest walk from ${starts[0][0]} to ${starts[1][0]} on open ground, as a percent of the map's corner-to-corner length.` : ''}</p></fieldset>`;
  const view = `<div class="mapview mapbox big${shot ? ' has-pv' : ''}">${shot ? `<img class="ly-pv" src="${mapShot(mp)}" width="269" height="268" alt="" decoding="async">` : ''}<svg viewBox="0 0 262 266" preserveAspectRatio="none" role="img" aria-label="Layout drawing of ${esc(mp.name)} with ${mp.starts.length} start positions"><path class="ly-gr" d="${mp.path}"/>${L.holes ? `<path class="ly-bl" d="${L.holePath}"/>` : ''}${route ? `<polyline class="ly-rt ly-rt-c" points="${route.points.map((p) => p.join(',')).join(' ')}"/><polyline class="ly-rt" points="${route.points.map((p) => p.join(',')).join(' ')}"/>` : ''}</svg>${mp.starts.map(([l, x, y]) => `<span class="st" style="--x:${((x / 262) * 100).toFixed(1)}%;--y:${((y / 266) * 100).toFixed(1)}%">${l}</span>`).join('')}</div>`;
  const startInfo = mp.starts.length === 2
    ? `<p style="margin:0">${starts.map((p) => `<span class="mono" style="color:var(--brass)">${p[0]}</span> ${compass(p[1], p[2])}`).join(', ')}. The two starts are ${pct(starts[0], starts[1])}% of the map's corner-to-corner length apart in a straight line.${route ? ` The shortest walk on open ground is ${routePct}%, about ${(route.length / dist(starts[0], starts[1])).toFixed(1)} times the straight line.` : ''}</p>`
    : `<div class="table-wrap"><table><thead><tr><th>Start</th><th>Where</th><th>Nearest</th><th>Farthest</th></tr></thead><tbody>${starts.map((p) => { const n = near(p), f = far(p); return `<tr><td class="mono" style="color:var(--brass)">${p[0]}</td><td>${compass(p[1], p[2])}</td><td>${n[0]} <span class="muted">${pct(p, n)}%</span></td><td>${f[0]} <span class="muted">${pct(p, f)}%</span></td></tr>`; }).join('')}</tbody></table></div><p class="small muted" style="margin:8px 0 0">Distance is a percent of the map's corner-to-corner length. The game does not show which starts are allies.</p>`;
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/maps/">Maps</a> / ${esc(mp.name)}</nav>
<div class="title-row"><div><div class="eyebrow">${TEAM[mp.players]} map · ${mp.type}</div><h1>${esc(mp.name)}</h1></div>
<nav class="small" aria-label="Other maps"><a href="/maps/${prev.id}/">← ${esc(prev.name)}</a> · <a href="/maps/${next.id}/">${esc(next.name)} →</a></nav></div>
<p class="lead map-lead">${esc(mp.name)} is a ${TEAM[mp.players]} map for ${mp.players} players, with ${mp.starts.length} start positions. It is played as ${esc(mp.type)}${modeLinks ? ` in ${modeLinks}` : ''}.${tw ? ` The same layout is played as ${esc(tw.type)} on <a href="/maps/${tw.id}/">${esc(tw.name)}</a>.` : ''}</p>
<div class="mapwrap">
${view}
${layers}
<aside class="map-side"><section class="panel"><dl class="facts">
<dt>Players</dt><dd>${mp.players} (${TEAM[mp.players]})</dd>
<dt>Match type</dt><dd>${modeIco(mp.type, 20)}<a href="/modes/${mp.type.toLowerCase()}/">${mp.type}</a></dd>
<dt>Played in</dt><dd>${modeLinks || '<span class="muted">Coming soon</span>'}</dd>
<dt>Same layout as</dt><dd>${tw ? `<a href="/maps/${tw.id}/">${esc(tw.name)}</a> (${tw.type})` : 'None'}</dd>
${route && rank ? `<dt>Walk to enemy</dt><dd>${routePct}%, ${rank.n === rank.of ? 'the longest' : rank.n === 1 ? 'the shortest' : `${ordinal(rank.n)} shortest`} of ${rank.of} 1v1 layouts</dd>` : ''}
<dt>Biome</dt><dd class="muted">Coming soon</dd>
<dt>Size</dt><dd class="muted">Coming soon</dd>
</dl></section>
<section class="panel"><h2 style="font-size:22px">Start positions</h2>${startInfo}</section>
</aside></div>
${tw ? `<section class="section" style="margin-top:28px"><h2>Same layout, other match type</h2><div class="grid" style="--min:180px;max-width:420px"><a class="mcard" href="/maps/${tw.id}/">${mapThumb(tw)}<div class="t"><div style="font-weight:600">${esc(tw.name)}</div><div class="small muted">${tw.type} · ${tw.players} players</div></div></a></div></section>` : ''}
${nearest.length ? `<section class="section" style="margin-top:28px"><h2>1v1 maps with a similar walk</h2><p class="small muted">The ${nearest.length} other 1v1 layouts whose walk to enemy is nearest to this map's ${Math.round(walkOf(mp) * 100)}%, shortest walk first.</p><div class="grid maps-grid" style="--min:180px">${nearest.map((x) => `<a class="mcard" href="/maps/${x.id}/">${mapThumb(x)}<div class="t"><div style="font-weight:600">${esc(x.name)}</div><div class="small muted">${x.type} · ${x.players} players</div><div class="small">Walk to enemy <strong>${Math.round(walkOf(x) * 100)}%</strong></div></div></a>`).join('')}</div>
<h3 id="walk-rank" style="margin:22px 0 8px">All ${layouts.length} 1v1 layouts by walk to enemy</h3><div class="table-wrap"><table class="mp-rank"><thead><tr><th class="num">Rank</th><th>Map</th><th>Match type</th><th class="num">Walk to enemy</th></tr></thead><tbody>${layouts.map((x) => { const t = layoutTwin(x), me = x === ownLayout; const nm = (y) => (y === mp ? `<strong>${esc(y.name)}</strong>` : `<a href="/maps/${y.id}/">${esc(y.name)}</a>`); return `<tr${me ? ' class="mp-me" aria-current="page"' : ''}><td class="num">${layoutRank(x)}</td><td>${nm(x)}${t ? ` / ${nm(t)}` : ''}${me ? ' <span class="small muted">(this map)</span>' : ''}</td><td>${x.type}${t ? ` / ${t.type}` : ''}</td><td class="num">${Math.round(walkOf(x) * 100)}%</td></tr>`; }).join('')}</tbody></table></div><p class="small muted" style="margin-top:6px">Rank 1 is the shortest walk. Maps that share a layout share a row.</p><p class="small" style="margin-top:8px"><a href="/maps/?players=2">All 2-player maps</a></p></section>` : ''}
${!nearest.length && alike.length ? `<section class="section" style="margin-top:28px"><h2>Other ${TEAM[mp.players]} maps</h2><p class="small muted">${esc(mp.type)} maps first${mp.players === 2 ? ', then ordered by walk to enemy, shortest first' : ''}.</p><div class="grid maps-grid" style="--min:180px">${alike.map((x) => `<a class="mcard" href="/maps/${x.id}/">${mapThumb(x)}<div class="t"><div style="font-weight:600">${esc(x.name)}</div><div class="small muted">${x.type} · ${x.players} players</div>${walkOf(x) != null ? `<div class="small">Walk to enemy <strong>${Math.round(walkOf(x) * 100)}%</strong></div>` : ''}</div></a>`).join('')}</div><p class="small" style="margin-top:8px"><a href="/maps/?players=${mp.players}">All ${mp.players}-player maps</a></p></section>` : ''}`;
}

export function badgesPage(content) {
  const B = content.badges;
  const used = new Set();
  const init = (n) => { const w = n.split(' ').filter((x) => x.length > 2); let c = w.slice(0, 2).map((x) => x[0]).join('').toUpperCase(); const alt = [n.split(' ').map((x) => x[0]).join('').slice(0, 3).toUpperCase(), (w[0][0] + w[w.length - 1][0]).toUpperCase(), w[0].slice(0, 2).toUpperCase(), (w[0][0] + (w[1] || w[0])[1]).toUpperCase()]; for (const x of alt) { if (!used.has(c)) break; c = x; } used.add(c); return c; };
  const LINKS = [['Eradicators', '/factions/space-marines/units/eradicator-squad/'], ['Thunderhawk Relay', '/factions/space-marines/buildings/thunderhawk-relay/'], ['Rapid Embarkation', '/factions/space-marines/research/rapid-embarkation/'], ['Armoury', '/factions/space-marines/buildings/armoury/'], ["Captain's", '/factions/space-marines/units/captain/'], ['Terminators', '/factions/space-marines/units/terminator-squad/'], ['Redemptor', '/factions/space-marines/units/redemptor-dreadnought/'], ['Bladeguard', '/factions/space-marines/units/bladeguard-veteran-squad/']];
  const lk = (t) => { let s = esc(t); for (const [w, u] of LINKS) s = s.replace(esc(w), `<a href="${u}">${esc(w)}</a>`); return s; };
  const total = B.groups.reduce((a, g) => a + g.count, 0);
  const MODES = ['Campaign', 'Skirmish or Multiplayer', 'Last Stand'];
  const modeAttr = (m) => (m === 'Any' ? MODES.join('|') : m);
  const card = (b) => `<div class="card badge" data-mode="${modeAttr(b.mode)}">${badgeIco(b.name, init(b.name))}<div><div><strong>${esc(b.name)}</strong> <span class="meta">${esc(b.mode === 'Any' ? 'Any mode' : b.mode)}</span></div><p class="small" style="margin:2px 0 4px">${lk(b.goal)}</p>${b.tip ? `<p class="small muted" style="margin:0">Tip: <span style="color:var(--text-2)">${lk(b.tip)}</span></p>` : ''}</div></div>`;
  const panel = (g, first) => {
    const list = B[g.id] || [];
    const modes = MODES.filter((md) => list.some((b) => b.mode === md || b.mode === 'Any'));
    const body = list.length
      ? `<div class="filters" data-filter="badges-${g.id}"><span class="small muted">Mode</span>${['', ...modes].map((md, i) => `<button class="chip" type="button" data-f="mode" data-val="${md}" aria-pressed="${i === 0}">${md || 'All'}</button>`).join('')}<span class="small muted" data-f-count aria-live="polite">${list.length} of ${list.length}</span></div>
<div class="grid" style="--min:340px" data-f-list="badges-${g.id}">${list.map(card).join('')}</div>`
      : `<div class="grid" style="--min:240px">${(g.names || []).map((n) => `<div class="card badge soon">${badgeIco(n, init(n))}<div><strong>${esc(n)}</strong><p class="small muted" style="margin:2px 0 0">Goal coming soon</p></div></div>`).join('')}</div>`;
    return `<section role="tabpanel" id="bp-${g.id}" aria-labelledby="bt-${g.id}"${first ? '' : ' hidden'}>${body}</section>`;
  };
  return `<h1>Badges</h1>
<p class="lead">The game has ${total} badges in ${B.groups.length} groups. Each one says what to do and which mode it needs, in our own words. "Any mode" means progress counts in every mode.</p>
<div class="tabs" role="tablist" aria-label="Badge group" data-tabs="badge">${B.groups.map((g, i) => `<button class="tab" type="button" role="tab" id="bt-${g.id}" aria-controls="bp-${g.id}" aria-selected="${i === 0}">${esc(g.name)} <span class="mono small muted">${g.count}</span></button>`).join('')}</div>
${B.groups.map((g, i) => panel(g, i === 0)).join('')}`;
}

export function rulesPage(content, facs) {
  const units = facs.flatMap((f) => f.units.map((u) => ({ ...u, name: `${u.name} (${f.adj}${u.onlyAfter ? ', after research' : ''})` }))).filter((u) => v(u.stats_base?.armour) != null);
  const id = (t) => t.toLowerCase().replace(/[^a-z]+/g, '-');
  return `<h1>Rules and glossary</h1>
<p class="lead">How combat works, in plain words, and what each term on this site means.</p>
<section class="panel accent section calc" id="armour" aria-labelledby="h-c" data-calc>
<h2 id="h-c" style="font-size:30px">Armour calculator</h2>
<p class="small" style="color:var(--text-2)">Each point of target Armour above the attacker's Armour Penetration (AP) cuts damage by 8%. When AP is equal or higher, the attack does full damage.</p>
<div class="cols" style="align-items:center"><div class="main" style="gap:14px">
<label><span>Attacker AP</span><input type="range" min="1" max="10" value="3" data-calc-ap aria-describedby="calc-out"><output class="mono" data-calc-apv>3</output></label>
<label><span>Target Armour</span><input type="range" min="1" max="10" value="7" data-calc-arm aria-describedby="calc-out"><output class="mono" data-calc-armv>7</output></label>
<div class="small muted">Starts with an example: Intercessor (AP 3) against a Bladeguard Veteran (Armour 7).</div>
<div style="display:flex;flex-wrap:wrap;gap:10px"><label class="field"><span class="small muted">Or pick an attacker</span><select data-calc-pick="ap"><option value="">Choose a unit</option>${units.filter((u) => v(u.stats_base.armour_penetration) != null).map((u) => `<option value="${v(u.stats_base.armour_penetration)}">${esc(u.name)} (AP ${v(u.stats_base.armour_penetration)})</option>`).join('')}</select></label><label class="field"><span class="small muted">and a target</span><select data-calc-pick="arm"><option value="">Choose a unit</option>${units.map((u) => `<option value="${v(u.stats_base.armour)}">${esc(u.name)} (Armour ${v(u.stats_base.armour)})</option>`).join('')}</select></label></div>
</div><div class="side" id="calc-out" aria-live="polite"><div class="small muted">Damage that gets through</div><div class="big-num" data-calc-pct>68%</div><div class="meter"><div data-calc-bar style="width:68%"></div></div><div class="small" style="color:var(--text-2)" data-calc-why>Armour is 4 above AP: 4 × 8% = 32% less damage.</div><div class="small muted" style="margin-top:4px">The 8% rule is applied in a straight line. Very large gaps are not tested yet.</div></div></div>
<div class="panel" style="margin-top:14px;background:transparent"><h3 style="margin:0 0 6px;font-size:18px">Not tested yet</h3><ul class="small" style="margin:0;color:var(--text-2)"><li>Is there a smallest damage, so a very large Armour gap cannot cut damage to 0%?</li><li>Which comes first: the Invulnerable save or the Armour cut?</li><li>Is the cut worked out for each hit, or for each volley?</li></ul></div>
</section>
<section class="section" aria-labelledby="h-g"><div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 id="h-g" style="margin:0">Glossary</h2><div class="filters" data-filter="gloss" style="margin:0"><label class="field" style="min-width:260px"><span class="small muted">Filter</span><input type="search" data-f-text placeholder="Term"></label><span class="small muted" data-f-count aria-live="polite"></span></div></div>
<dl class="gloss" data-f-list="gloss">${content.rules.map((t) => `<div id="${id(t.term)}" data-name="${esc((t.term + ' ' + t.abbr + ' ' + t.def).toLowerCase())}"><dt>${esc(t.term)} ${t.abbr ? `<span class="mono small muted">${esc(t.abbr)}</span>` : ''}</dt><dd>${esc(t.def)}</dd><dd class="ex">Example: ${esc(t.ex)}</dd></div>`).join('')}</dl>
</section>`;
}

export function aboutPage(facs, maps) {
  const n = (k) => facs.reduce((t, f) => t + f[k].length, 0);
  return `<h1>About</h1>
<p class="lead">The DoW IV Compendium is a fan-made reference for <i>Warhammer 40,000: Dawn of War IV</i>. It lists ${n('units')} units, ${n('buildings')} buildings and ${n('research')} research across all four factions, plus ${maps.length} maps, the game modes, the badges and the combat rules.</p>
<div class="cols"><div class="main">
<section aria-labelledby="h-np"><h2 id="h-np">Fan-made and non-profit</h2><p>This site has no ads and no payments, and it never will. It is fan-made, not associated with Games Workshop, Deep Silver or KING Art, and not associated with the publisher PLAION.</p></section>
<section aria-labelledby="h-art"><h2 id="h-art">Art and images</h2><p>Artwork, screenshots and logos come from the official Dawn of War IV press kit published by PLAION. They belong to their owners: Warhammer 40,000, Dawn of War and their logos are trademarks of Games Workshop; the game is by KING Art Games and published by Deep Silver. If you own an image and want it removed, tell us and we will take it down.</p></section>
<section aria-labelledby="h-rights"><h2 id="h-rights">Rights holders</h2><p>If you own something shown here and want it changed or removed, email <a href="mailto:feedback@dow4compendium.com">feedback@dow4compendium.com</a> or open a request on <a href="https://github.com/superbleh100/dawn-of-war-4-compendium/issues">the site's GitHub issues page</a>. We remove items within 48 hours of a valid request.</p></section>
<section aria-labelledby="h-lic"><h2 id="h-lic">Reusing this site</h2><p>Our code is free to reuse under the MIT License, and the text we wrote is free to reuse under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The game data, art and names belong to their owners, and we do not license them. See <a href="https://github.com/superbleh100/dawn-of-war-4-compendium/blob/main/LICENSE">the full license</a>.</p></section>
<section aria-labelledby="h-up"><h2 id="h-up">Game updates</h2><p>The game version for all stats is shown at the bottom of every page. Some stats are still coming; those places say <span class="soon">Coming soon</span>.</p></section>
</div>
<aside class="side"><section class="panel"><h2 style="font-size:22px">Found a mistake?</h2><p class="small" style="margin:0;color:var(--text-2)">Tell us the page and what you see in the game. A screenshot helps most. Use the <a href="/report/">report form</a>, email <a href="mailto:feedback@dow4compendium.com">feedback@dow4compendium.com</a>, or report it on <a href="https://github.com/superbleh100/dawn-of-war-4-compendium/issues">GitHub issues</a>.</p></section></aside></div>`;
}

export const privacyPage = () => `<h1>Privacy</h1>
<p class="lead">This site does not use cookies, does not show ads and does not sell or share data.</p>
<div class="cols"><div class="main">
<section aria-labelledby="h-what"><h2 id="h-what">What we collect</h2><p>Nothing about you is stored by this site. The pages, fonts and images all come from this site. No requests go to Google or to social networks.</p><p>If you pick a color palette in the header, your browser keeps that choice on your device (local storage), so the next page uses the same colors. It is never sent to us. To remove it, pick the first palette again or clear this site's data in your browser.</p></section>
<section aria-labelledby="h-host"><h2 id="h-host">Hosting</h2><p>The site runs on Cloudflare Pages. Like any web host, Cloudflare processes your IP address to deliver pages and to block attacks. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare's privacy policy</a>.</p></section>
<section aria-labelledby="h-stats"><h2 id="h-stats">Visit counts</h2><p>We may count visits with Cloudflare Web Analytics. It uses no cookies and does not track you across sites. We see totals, such as pages viewed and countries, never individual visitors.</p></section>
<section aria-labelledby="h-fb"><h2 id="h-fb">Reports you send</h2><p>If you email <a href="mailto:feedback@dow4compendium.com">feedback@dow4compendium.com</a>, we keep your message and address only to answer you, and delete them when the report is done. We never share them. If you report a problem through GitHub, your report is public on GitHub and follows <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">GitHub's privacy statement</a>. If you use the <a href="/report/">report form</a>, it sends the page, your message and, if you give one, your email address to our inbox as an email. This site stores nothing. Cloudflare uses your IP address for a short time to block spam and limit how many reports one visitor can send; we never see it. We delete the email when the report is done.</p></section>
<section aria-labelledby="h-ask"><h2 id="h-ask">Questions or deletion</h2><p>Email <a href="mailto:feedback@dow4compendium.com">feedback@dow4compendium.com</a>, or ask on <a href="https://github.com/superbleh100/dawn-of-war-4-compendium/issues">the site's GitHub issues page</a>.</p></section>
</div></div>`;

const KINDS = [['mistake', 'Wrong number or text'], ['missing', 'Missing data'], ['bug', 'Page does not work'], ['idea', 'Idea'], ['other', 'Other']];

export const reportPage = () => `<h1>Report a problem</h1>
<p class="lead">Tell us what is wrong or missing. Your report goes to the site's inbox.</p>
<div class="cols"><div class="main">
<p class="form-msg" id="report-msg" role="alert" hidden></p>
<noscript><p class="panel accent">This form needs JavaScript. You can also email <a href="mailto:feedback@dow4compendium.com">feedback@dow4compendium.com</a>.</p></noscript>
<form class="report" method="post" action="/api/feedback" data-report>
<input type="hidden" name="t" value="">
<div class="f"><label for="r-page">Page</label><input id="r-page" name="page" type="text" value="/" maxlength="200" autocomplete="off" spellcheck="false"><p class="hint" id="r-page-h">The address of the page, after dow4compendium.com.</p></div>
<fieldset class="f"><legend>What kind of problem?</legend>
${KINDS.map(([v, l], i) => `<label class="opt"><input type="radio" name="kind" value="${v}"${i === 0 ? ' checked' : ''}> ${l}</label>`).join('\n')}
</fieldset>
<div class="f"><label for="r-msg">What do you see?</label><textarea id="r-msg" name="message" rows="7" minlength="10" maxlength="2000" required aria-describedby="r-msg-h"></textarea><p class="hint" id="r-msg-h">Say what the site shows and what the game shows. Name the game version if you know it. 10 to 2,000 characters.</p></div>
<div class="f"><label for="r-email">Your email (optional)</label><input id="r-email" name="email" type="email" maxlength="200" autocomplete="email" aria-describedby="r-email-h"><p class="hint" id="r-email-h">Only if you want an answer. See <a href="/privacy/">Privacy</a>.</p></div>
<div class="hp" aria-hidden="true"><label for="r-web">Leave this empty</label><input id="r-web" name="website" type="text" tabindex="-1" autocomplete="off"></div>
<p><button class="send" type="submit">Send report</button></p>
</form>
</div>
<aside class="side"><section class="panel"><h2 style="font-size:22px">Other ways</h2><p class="small" style="margin:0;color:var(--text-2)">Email <a href="mailto:feedback@dow4compendium.com">feedback@dow4compendium.com</a> to send a screenshot, or open an issue on <a href="https://github.com/superbleh100/dawn-of-war-4-compendium/issues">GitHub</a>.</p></section></aside></div>`;

export const reportSentPage = () => `<h1>Report sent</h1>
<p class="lead">Thank you. We read every report and fix the site when the game agrees.</p>
<p><a href="/">Go to the home page</a> or <a href="/report/">send another report</a>.</p>`;

export const notFound = () => `<h1>Page not found</h1><p class="lead">This page does not exist, or it moved.</p><p><a href="/">Go to the home page</a> or use the search above.</p>`;

// Missing data: one list for the banner pop-up and the /missing/ page. Parts come from the data, so they stay up to date.
export function missingList(facs, md) {
  const li = (x) => `<li>${esc(x)}</li>`;
  const names = (xs) => xs.map((x) => x.name).join(', ');
  const groups = [['All factions', md.all || []], ...facs.map((f) => {
    const noCost = f.units.filter((u) => f.c1(u) == null);
    const soon = [...f.soonUnits, ...f.soonBuildings];
    const after = f.units.filter((u) => u.onlyAfter);
    return [f.name, [
      noCost.length ? `Build cost of ${noCost.length} ${noCost.length === 1 ? 'unit' : 'units'}: ${names(noCost)}` : '',
      soon.length ? `All stats for ${names(soon)}` : '',
      after.length ? `Stats before research for ${after.length} units` : '',
      ...(md.factions?.[f.id] || []),
    ].filter(Boolean)];
  }), ...(md.groups_after || [])].filter(([, xs]) => xs.length);
  return groups.map(([h, xs]) => `<h3>${esc(h)}</h3><ul>${xs.map(li).join('')}</ul>`).join('');
}
export const missingAsk = (from) => `<p class="small" style="margin:8px 0 0">Do you have any of these numbers from the game? <a href="/report/?from=${encodeURIComponent(from)}&amp;kind=missing&amp;topic=${encodeURIComponent('Missing data: ')}">Send them to us</a>. Something else wrong? <a href="/report/?from=${encodeURIComponent(from)}">Report a problem</a>.</p>`;
export const missingPage = (list) => `<h1>Missing data</h1>
<p class="lead">This site is a work in progress. These game numbers are not on the site yet.</p>
${missingAsk('/missing/')}
<section class="section missing-list">${list}</section>`;
