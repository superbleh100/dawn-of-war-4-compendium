import { esc, srcLink, fmt, v, srcText } from './lib.mjs';
import { searchBox, PATCH } from './layout.mjs';

export function factionsPage(facs, content) {
  const ready = '<span class="tag" style="color:var(--good);border-color:rgba(127,209,139,0.4)">Ready</span>';
  const live = facs.map((m) => `<a class="card fhub live" href="${m.base}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><h2 style="margin:0">${esc(m.name)}</h2>${ready}</div>
<p class="small" style="color:var(--text-2);margin:8px 0">Stats from in-game tooltips for ${m.units.length} units, ${m.buildings.length} buildings and ${m.research.length} research, each number with its source.${m.sm ? ' Every weapon swap, with base and after-research stats.' : ' Most unit stats were read after all research.'}</p>
<p class="small" style="margin:0"><strong>Units:</strong> ${m.units.map((u) => esc(u.name)).join(', ')}</p></a>`).join('');
  const liveIds = facs.map((m) => m.id);
  const rest = content.other_factions.filter((f) => !liveIds.includes(f.id));
  const other = rest.map((f) => `<section class="card fhub" aria-labelledby="h-${f.id}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><h2 id="h-${f.id}" style="margin:0">${esc(f.name)}</h2><span class="tag">Stats coming later</span></div>
<p class="small" style="color:var(--text-2);margin:8px 0">We have the names of its ${f.units.length} units and ${f.buildings.length} buildings. Stats come when we record them. ${srcLink(f.src)}</p>
<details><summary class="small">${f.units.length} units</summary><p class="small" style="margin:6px 0 0">${f.units.map(esc).join(', ')}</p></details>
<details><summary class="small">${f.buildings.length} buildings</summary><p class="small" style="margin:6px 0 0">${f.buildings.map(esc).join(', ')}</p></details></section>`).join('');
  const names = (xs) => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0];
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Factions</nav>
<h1>Factions</h1>
<p class="lead">Dawn of War IV has 4 factions. ${names(facs.map((m) => `The ${m.name}`.replace('The ', facs[0] === m ? 'The ' : 'the ')))} have stats now, read from in-game tooltips; some values are not recorded yet.${rest.length ? ` ${names(rest.map((f) => (rest[0] === f ? 'The ' : 'the ') + f.name))} come${rest.length > 1 ? '' : 's'} next.` : ''}</p>
<div class="grid" style="--min:420px">${live}${other}</div>`;
}

export function homePage(facs, content, maps) {
  const liveIds = facs.map((f) => f.id);
  const all = facs.flatMap((f) => f.units.map((u) => ({ ...u, fac: f })));
  const m = { units: all.filter((u) => !u.onlyAfter) };
  const fac = [...facs.map((f) => ({ name: f.name, live: true, url: f.base, about: `${f.units.length} units, ${f.buildings.length} buildings, ${f.research.length} research.` })),
    ...content.other_factions.filter((f) => !liveIds.includes(f.id)).map((f) => ({ name: f.name, live: false, url: '/factions/#h-' + f.id, about: `Stats coming later. ${f.units.length} unit and ${f.buildings.length} building names so far.` }))];
  const withV = (k) => m.units.filter((u) => v(k(u)) != null);
  const top = (k, dir) => withV(k).reduce((p, u) => ((dir * v(k(u))) > (dir * v(k(p))) ? u : p));
  const hiAp = top((u) => u.stats_base?.armour_penetration, 1), hiHp = top((u) => u.stats_base?.hp, 1), lowR = all.filter((u) => v(u.cost?.requisition) != null).reduce((p, u) => (v(u.cost.requisition) < v(p.cost.requisition) ? u : p)), hiArm = top((u) => u.stats_base?.armour, 1);
  const lowAll = all.filter((u) => v(u.cost?.requisition) != null).filter((u) => v(u.cost.requisition) === v(lowR.cost.requisition));
  const stat = (l, u, val, src) => `<a class="tile" href="${u.url}" style="text-decoration:none;color:inherit"><div class="l">${l}</div><div class="v">${val}</div><div class="s">${esc(u.name)} · ${esc(src)}</div></a>`;
  const strip = `<section class="tiles" aria-label="Records, base stats">${stat('Highest AP', hiAp, v(hiAp.stats_base.armour_penetration), srcText(hiAp.stats_base.armour_penetration))}${stat('Most HP', hiHp, fmt(v(hiHp.stats_base.hp)), srcText(hiHp.stats_base.hp))}${stat('Most Armour', hiArm, v(hiArm.stats_base.armour), srcText(hiArm.stats_base.armour))}${stat(lowAll.length > 1 ? 'Cheapest units' : 'Cheapest unit', { ...lowR, name: lowAll.map((u) => u.name).join(', ') }, fmt(v(lowR.cost.requisition)) + ' R', srcText(lowR.cost.requisition))}</section>`;
  return `<section style="display:flex;flex-wrap:wrap;gap:28px;align-items:flex-end;justify-content:space-between;margin:12px 0 36px">
<div style="flex:1 1 520px">
<div class="eyebrow">Fan reference for Dawn of War IV</div>
<h1 style="font-size:clamp(42px,7vw,64px);line-height:0.95;margin:6px 0 12px;text-wrap:balance">Dawn of War IV, number by number</h1>
<p class="lead">Every ${(() => { const x = facs.map((f) => f.adj); return x.length > 1 ? `${x.slice(0, -1).join(', ')} and ${x[x.length - 1]}` : x[0]; })()} unit, weapon, building and research, plus all ${maps.length} Skirmish maps and the rules. Every number shows where we read it, so you can check it yourself.${facs.length < 4 ? ' More factions come later.' : ''}</p>
${searchBox(true)}
<p class="small" style="margin:12px 0 0;color:var(--text-2)">How we work: every number is read by eye from in-game tooltips in screen recordings, and links to the recording and the time. No datamining. <a href="/sources/">Our sources</a></p>
<p class="small muted" style="margin-top:6px">Try: <a href="/factions/space-marines/units/redemptor-dreadnought/">Redemptor Dreadnought</a> · <a href="/factions/orks/units/gorkanaut/">Gorkanaut</a> · <a href="/factions/space-marines/buildings/armoury/">Armoury</a> · <a href="/maps/">Maps</a></p>
</div>
</section>
${strip}
${(() => {
  const th = (l, n) => `<th${n ? ' class="n"' : ''} aria-sort="none"><button type="button">${l}</button></th>`;
  const td = (x) => (x == null ? '<td class="n muted" data-v="">—</td>' : `<td class="n" data-v="${x}">${fmt(x)}</td>`);
  const rows = all.map((u) => { const st = u.stats_base || {}; const r = v(u.cost?.requisition), r1 = v(u.cost?.resource); return `<tr data-fac="${u.fac.id}"><td><a href="${u.url}">${esc(u.name)}</a>${u.onlyAfter ? ' <span class="muted" title="After all research">†</span>' : ''}</td><td>${esc(u.fac.name)}</td><td style="color:var(--text-2)">${esc(u.role)}</td>${r1 != null ? `<td class="n" data-v="" title="Necron resource">${r1} ◎</td><td class="n muted" data-v="">—</td>` : `${td(r)}${td(v(u.cost?.power) ?? (r != null ? 0 : null))}`}${td(v(st.hp))}${td(v(st.models))}${td(v(st.armour))}${td(v(st.armour_penetration))}<td>${srcLink(srcText(st.hp))}</td></tr>`; }).join('');
  return `<section class="section" aria-labelledby="h-ro"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px"><h2 id="h-ro">All units</h2><span class="small">${facs.map((f) => `<a href="${f.base}">${esc(f.name)}: tech tree and buildings</a>`).join(' · ')}</span></div>
<p class="small muted">Base stats, before research. † = only the after-research stats are recorded so far. ◎ = Necron cost: Necrons pay with one resource, so it is not sorted with Requisition. Click a column to sort. — = not recorded yet.</p>
<div class="table-wrap"><table data-sort><thead><tr>${th('Unit')}${th('Faction')}${th('Role')}${th('Req.', 1)}${th('Power', 1)}${th('HP', 1)}${th('Models', 1)}${th('Armour', 1)}${th('AP', 1)}<th>Stats source</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
})()}
<section class="section" aria-labelledby="h-f"><h2 id="h-f">Factions</h2><div class="grid" style="--min:250px">
${fac.map((f) => `<a class="fcard ${f.live ? 'live' : 'soon'}" href="${f.url}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span class="n">${esc(f.name)}</span><span class="tag${f.live ? '' : ''}" style="${f.live ? 'color:var(--good);border-color:rgba(127,209,139,0.4)' : ''}">${f.live ? 'Ready' : 'Coming later'}</span></div><p class="small" style="margin:6px 0 0;color:var(--text-2)">${esc(f.about)}</p></a>`).join('')}
</div></section>
<div class="cols"><div class="main"><section aria-labelledby="h-st"><h2 id="h-st">New to the game?</h2><div class="grid" style="--min:220px;margin-top:10px">
<div class="panel"><a href="/rules/#armour"><strong>How Armour works</strong></a><div class="small" style="color:var(--text-2)">Each point of Armour above the attacker's AP cuts damage by 8%.</div></div>
<div class="panel"><a href="/rules/#target-types"><strong>The four target types</strong></a><div class="small" style="color:var(--text-2)">Every weapon has a damage range against Light, Heavy, Vehicle and Structure.</div></div>
<div class="panel"><a href="/modes/#resources"><strong>Resources</strong></a><div class="small" style="color:var(--text-2)">Requisition and Power pay for almost everything.</div></div>
</div></section></div>
<aside class="side"><section aria-labelledby="h-m"><h2 id="h-m">Ways to play</h2><div class="chips" style="margin-top:10px">${content.modes.map((md) => `<a href="/modes/#${md.id}">${esc(md.name)}</a>`).join('')}<a href="/maps/">All ${maps.length} maps</a><a href="/modes/#match-types">Match types</a></div></section></aside></div>`;
}

const TEAM = { 2: '1v1', 4: '2v2', 6: '3v3' };
const compass = (x, y) => {
  const v = y < 266 / 3 ? 'north' : y > (266 * 2) / 3 ? 'south' : '';
  const h = x < 262 / 3 ? 'west' : x > (262 * 2) / 3 ? 'east' : '';
  return v && h ? `${v}-${h}` : v || h || 'centre';
};

export function modesPage(content, maps) {
  const byType = (t) => maps.filter((x) => x.type === t).sort((a, b) => a.name.localeCompare(b.name));
  const link = (md, item) => {
    if (md.id === 'multiplayer' && /^\dv\d$/.test(item)) return `<li>${esc(item)}: <a href="/maps/?players=${+item[0] * 2}">${+item[0] * 2}-player maps</a></li>`;
    if (item === 'The Crucible of Blood') return `<li>${esc(item)} (Last Stand only)</li>`;
    return `<li>${esc(item)}</li>`;
  };
  return `<h1>Game modes</h1>
<p class="lead">Four ways to play, and four types of match. Jump to: ${content.modes.map((md) => `<a href="#${md.id}">${esc(md.name)}</a>`).join(' · ')} · <a href="#match-types">Match types</a> · <a href="#resources">Resources</a></p>
${content.modes.map((md) => `<section class="panel section" id="${md.id}" aria-labelledby="h-${md.id}"><div class="cols"><div class="main" style="gap:4px">
<h2 id="h-${md.id}" style="font-size:32px">${esc(md.name)}</h2><p style="color:var(--text-2)">${esc(md.about)}</p>
${md.groups.map((g) => `<h3 style="font:500 13px var(--body);color:var(--text-3);text-transform:uppercase;letter-spacing:0.08em;margin:10px 0 8px">${esc(g.title)}</h3><ul class="modelist small">${g.items.map((x) => link(md, x)).join('')}</ul>`).join('')}
${md.id === 'multiplayer' ? '<p class="small muted" style="margin-top:6px">Team size to map size (2, 4 and 6 start positions) is our inference.</p>' : ''}
</div><div class="side" style="border-left:1px solid var(--line);padding-left:22px;gap:10px"><div><div class="small muted" style="text-transform:uppercase;letter-spacing:0.08em">Source</div><div class="small" style="color:var(--text-2)">${esc(md.src)}</div></div><div><div class="small muted" style="text-transform:uppercase;letter-spacing:0.08em">Not recorded yet</div><div class="small" style="color:var(--text-2)">${esc(md.gap)}</div></div></div></div></section>`).join('')}
<section class="section" id="match-types" aria-labelledby="h-mt"><h2 id="h-mt">Match types: how you win</h2><div class="grid" style="--min:260px">
${content.match_types.map((t) => `<div class="card"><h3>${esc(t.name)}</h3><p class="small" style="margin:0 0 8px;color:var(--text-2)">${esc(t.about)}</p>${t.label !== 'Not recorded yet' ? `<div class="meta" style="margin-bottom:8px">${esc(t.label)}</div>` : ''}<div class="mt-thumbs">${byType(t.name).slice(0, 6).map((x) => `<a href="/maps/${x.id}/" title="${esc(x.name)}">${mapSvg(x, false)}<span>${esc(x.name)}</span></a>`).join('')}</div><a class="small" href="/maps/?type=${encodeURIComponent(t.name)}">All ${byType(t.name).length} ${esc(t.name)} maps</a></div>`).join('')}
</div></section>
<section class="section" id="resources" aria-labelledby="h-rs"><h2 id="h-rs">Resources</h2><div class="table-wrap"><table><thead><tr><th>Resource</th><th>Used by</th><th>What we know</th><th>Source</th></tr></thead><tbody>
${content.resources.map((r) => `<tr><td><strong>${esc(r.name)}</strong></td><td style="color:var(--text-2)">${esc(r.who)}</td><td style="color:var(--text-2)">${esc(r.about)}</td><td>${srcLink(r.src)}</td></tr>`).join('')}
</tbody></table></div></section>`;
}

const mapSvg = (mp, big) => `<div class="mapbox${big ? ' big' : ''}"><svg viewBox="0 0 262 266" ${big ? `role="img" aria-label="Layout drawing of ${esc(mp.name)}"` : 'aria-hidden="true"'}><path d="${mp.path}"/></svg>${mp.starts.map(([l, x, y]) => `<span class="st" style="left:${((x / 262) * 100).toFixed(1)}%;top:${((y / 266) * 100).toFixed(1)}%">${l}</span>`).join('')}</div>`;

export function mapsPage(maps) {
  const types = ['Annihilation', 'Domination', 'Maelstrom', 'Defence'];
  const pairs = maps.filter((x) => x.same).map((x) => [maps.find((y) => y.name === x.same), x]);
  const sorted = [...maps].sort((a, b) => a.name.localeCompare(b.name));
  return `<h1>Maps</h1>
<p class="lead">All ${maps.length} Skirmish maps we have seen, A to Z. Each layout is our own drawing, traced from the map preview in the game. Grey is ground units can use. Dark gaps are cliffs, walls and other blocked ground. Letters are the start positions.</p>
<div class="filters" data-filter="maps">
<label class="field" style="flex:1 1 220px;max-width:300px"><span class="small muted">Name</span><input type="search" data-f-text placeholder="Map name"></label>
<button class="chip" type="button" data-f="type" data-val="" aria-pressed="true">All types</button>${types.map((t) => `<button class="chip" type="button" data-f="type" data-val="${t}" aria-pressed="false">${t} (${maps.filter((x) => x.type === t).length})</button>`).join('')}
<span style="width:6px"></span>
<button class="chip" type="button" data-f="players" data-val="" aria-pressed="true">Any size</button>${[2, 4, 6].map((p) => `<button class="chip" type="button" data-f="players" data-val="${p}" aria-pressed="false">${p} players (${TEAM[p]})</button>`).join('')}
<span class="small muted" data-f-count aria-live="polite">${maps.length} of ${maps.length}</span>
</div>
<div class="grid maps-grid" style="--min:180px" data-f-list="maps">
${sorted.map((mp) => { const tw = twin(mp, maps); return `<a class="mcard" href="/maps/${mp.id}/" data-name="${esc(mp.name.toLowerCase())}" data-type="${mp.type}" data-players="${mp.players}">${mapSvg(mp, false)}<div class="t"><div style="font-weight:600">${esc(mp.name)}</div><div class="small muted">${mp.type} · ${mp.players} players · ${TEAM[mp.players]}</div>${tw ? `<div class="small" style="color:var(--brass);margin-top:2px">Same layout as ${esc(tw.name)}</div>` : ''}</div></a>`; }).join('')}
</div>
<section class="panel" style="margin-top:20px"><h2 style="font-size:22px">Maps that share a layout</h2><p class="small" style="color:var(--text-2)">${pairs.length} pairs (${pairs.length * 2} maps) use the same layout with a different match type:</p><ul class="plain small">${pairs.map(([a, b]) => `<li><a href="/maps/${a.id}/">${esc(a.name)}</a> (${a.type}) = <a href="/maps/${b.id}/">${esc(b.name)}</a> (${b.type})</li>`).join('')}</ul></section>
<p class="small muted" style="margin-top:16px">Biome is not recorded yet. Team sizes (1v1, 2v2, 3v3) come from the number of start positions (our inference). The Last Stand map, The Crucible of Blood, is on the <a href="/modes/#last-stand">Game modes</a> page.</p>`;
}

const twin = (mp, maps) => maps.find((x) => x.id !== mp.id && (x.name === mp.same || x.same === mp.name));

export function mapPage(mp, maps) {
  const tw = twin(mp, maps);
  const sorted = [...maps].sort((a, b) => a.name.localeCompare(b.name));
  const i = sorted.findIndex((x) => x.id === mp.id);
  const prev = sorted[(i - 1 + sorted.length) % sorted.length], next = sorted[(i + 1) % sorted.length];
  const alike = maps.filter((x) => x.id !== mp.id && x.players === mp.players && x !== tw).sort((a, b) => (b.type === mp.type) - (a.type === mp.type) || a.name.localeCompare(b.name)).slice(0, 4);
  const dist = (p, q) => Math.hypot(p[1] - q[1], p[2] - q[2]);
  const near = (p) => mp.starts.filter((q) => q !== p).reduce((a, q) => (dist(p, q) < dist(p, a) ? q : a));
  const far = (p) => mp.starts.filter((q) => q !== p).reduce((a, q) => (dist(p, q) > dist(p, a) ? q : a));
  const diag = Math.hypot(262, 266);
  const starts = [...mp.starts].sort((a, b) => a[0].localeCompare(b[0]));
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/maps/">Maps</a> / ${esc(mp.name)}</nav>
<div class="title-row"><div><div class="eyebrow">${mp.type} · ${mp.players} players</div><h1>${esc(mp.name)}</h1></div>
<nav class="small" aria-label="Other maps"><a href="/maps/${prev.id}/">← ${esc(prev.name)}</a> · <a href="/maps/${next.id}/">${esc(next.name)} →</a></nav></div>
<div class="cols"><div class="main" style="flex-basis:420px;max-width:560px">${mapSvg(mp, true)}</div>
<aside class="side"><section class="panel"><dl class="facts">
<dt>Match type</dt><dd><a href="/modes/#match-types">${mp.type}</a></dd>
<dt>Players</dt><dd>${mp.players} (${TEAM[mp.players]}, our inference)</dd>
<dt>Biome</dt><dd class="muted">Not recorded yet</dd>
<dt>Same layout as</dt><dd>${tw ? `<a href="/maps/${tw.id}/">${esc(tw.name)}</a> (${tw.type})` : 'No other map we have seen'}</dd>
<dt>Source</dt><dd>Skirmish map preview in the game tour recording, at ${mp.time} ${srcLink(`T ${mp.time}`)}</dd>
</dl></section>
<section class="panel"><h2 style="font-size:22px">Start positions</h2><div class="table-wrap"><table><thead><tr><th>Start</th><th>Where</th><th>Nearest</th><th>Farthest</th></tr></thead><tbody>${starts.map((p) => { const n = near(p), f = far(p); return `<tr><td class="mono" style="color:var(--brass)">${p[0]}</td><td>${compass(p[1], p[2])}</td><td>${n[0]} <span class="muted">${Math.round((dist(p, n) / diag) * 100)}%</span></td><td>${f[0]} <span class="muted">${Math.round((dist(p, f) / diag) * 100)}%</span></td></tr>`; }).join('')}</tbody></table></div><p class="small muted" style="margin:8px 0 0">Distance is measured on our drawing, as a percent of the map's corner-to-corner length. The game does not show which starts are allies.</p></section>
<section class="panel"><h2 style="font-size:22px">About the drawing</h2><p class="small" style="color:var(--text-2);margin:0">We traced this from the small map preview, so small details can differ from the real map. Start letters are where the game puts them.</p></section>
</aside></div>
${tw ? `<section class="section" style="margin-top:28px"><h2>Same layout, other match type</h2><div class="grid" style="--min:180px;max-width:420px"><a class="mcard" href="/maps/${tw.id}/">${mapSvg(tw, false)}<div class="t"><div style="font-weight:600">${esc(tw.name)}</div><div class="small muted">${tw.type} · ${tw.players} players</div></div></a></div></section>` : ''}
${alike.length ? `<section class="section" style="margin-top:28px"><h2>Similar maps</h2><p class="small muted">${mp.players} players, ${esc(mp.type)} first.</p><div class="grid" style="--min:180px">${alike.map((x) => `<a class="mcard" href="/maps/${x.id}/">${mapSvg(x, false)}<div class="t"><div style="font-weight:600">${esc(x.name)}</div><div class="small muted">${x.type} · ${x.players} players</div></div></a>`).join('')}</div><p class="small" style="margin-top:8px"><a href="/maps/?players=${mp.players}">All ${mp.players}-player maps</a></p></section>` : ''}`;
}

export function badgesPage(content) {
  const B = content.badges;
  const sm = B['space-marines'];
  const used = new Set();
  const init = (n) => { const w = n.split(' ').filter((x) => x.length > 2); let c = w.slice(0, 2).map((x) => x[0]).join('').toUpperCase(); const alt = [n.split(' ').map((x) => x[0]).join('').slice(0, 3).toUpperCase(), (w[0][0] + w[w.length - 1][0]).toUpperCase(), w[0].slice(0, 2).toUpperCase(), (w[0][0] + (w[1] || w[0])[1]).toUpperCase()]; for (const x of alt) { if (!used.has(c)) break; c = x; } used.add(c); return c; };
  const LINKS = [['Eradicators', '/factions/space-marines/units/eradicator-squad/'], ['Thunderhawk Relay', '/factions/space-marines/buildings/thunderhawk-relay/'], ['Rapid Embarkation', '/factions/space-marines/research/rapid-embarkation/'], ['Armoury', '/factions/space-marines/buildings/armoury/'], ["Captain's", '/factions/space-marines/units/captain/'], ['Terminators', '/factions/space-marines/units/terminator-squad/'], ['Redemptor', '/factions/space-marines/units/redemptor-dreadnought/'], ['Bladeguard', '/factions/space-marines/units/bladeguard-veteran-squad/']];
  const lk = (t) => { let s = esc(t); for (const [w, u] of LINKS) s = s.replace(esc(w), `<a href="${u}">${esc(w)}</a>`); return s; };
  const total = B.groups.reduce((a, g) => a + g.count, 0);
  return `<h1>Badges</h1>
<p class="lead">The game has ${total} badges in ${B.groups.length} groups. So far ${sm.length} of ${total} have goals here: the Space Marine group. Each one says what to do and which mode it needs, with a tip from us when we have one. Goals are in our own words.</p>
<div class="tabs" role="tablist" aria-label="Badge group" data-tabs="badge">${B.groups.map((g) => `<button class="tab" type="button" role="tab" id="bt-${g.id}" aria-controls="bp-${g.id}" aria-selected="${g.id === 'space-marines'}">${esc(g.name)} <span class="mono small muted">${g.count}</span></button>`).join('')}</div>
${B.groups.map((g) => g.id === 'space-marines' ? `<section role="tabpanel" id="bp-${g.id}" aria-labelledby="bt-${g.id}">
<div class="filters" data-filter="badges"><span class="small muted">Mode</span>${['', 'Campaign', 'Skirmish or Multiplayer'].map((md, i) => `<button class="chip" type="button" data-f="mode" data-val="${md}" aria-pressed="${i === 0}">${md || 'All'}</button>`).join('')}<span class="small muted" data-f-count aria-live="polite">${sm.length} of ${sm.length}</span></div>
<div class="grid" style="--min:340px" data-f-list="badges">${sm.map((b) => `<div class="card badge" data-mode="${b.mode === 'Any' ? 'Campaign|Skirmish or Multiplayer' : b.mode}"><div class="ic" aria-hidden="true">${init(b.name)}</div><div><div><strong>${esc(b.name)}</strong> <span class="meta" style="text-transform:uppercase">${esc(b.mode === 'Any' ? 'Any mode' : b.mode)}</span></div><p class="small" style="margin:2px 0 4px">${lk(b.goal)}</p>${b.tip ? `<p class="small muted" style="margin:0">Tip: <span style="color:var(--text-2)">${lk(b.tip)}</span></p>` : ''}</div></div>`).join('')}</div>
<p class="small muted" style="margin-top:14px">Source: Badges screen ${srcLink(B.source || 'T')}.</p></section>`
    : `<section role="tabpanel" id="bp-${g.id}" aria-labelledby="bt-${g.id}" hidden><p class="small muted">We have the names of these ${g.count} badges. ${g.id === 'general' ? 'We will add their goals in our own words soon.' : `We will add their goals in our own words with the ${esc(g.name)} pages.`}</p><div class="grid" style="--min:240px">${(g.names || []).map((n) => `<div class="card badge soon"><div class="ic" aria-hidden="true">${init(n)}</div><div><strong>${esc(n)}</strong><p class="small muted" style="margin:2px 0 0">Goal not written yet</p></div></div>`).join('')}</div><p class="small muted" style="margin-top:14px">Source: Badges screen ${srcLink(B.source || 'T')}.</p></section>`).join('')}`;
}

export function rulesPage(content, facs) {
  const units = facs.flatMap((f) => f.units.map((u) => ({ ...u, name: `${u.name} (${f.adj}${u.onlyAfter ? ', after research' : ''})` }))).filter((u) => v(u.stats_base?.armour) != null);
  const id = (t) => t.toLowerCase().replace(/[^a-z]+/g, '-');
  return `<h1>Rules and glossary</h1>
<p class="lead">How combat works, in plain words, and what each term on this site means.</p>
<section class="panel accent section calc" id="armour" aria-labelledby="h-c" data-calc>
<h2 id="h-c" style="font-size:30px">Armour calculator</h2>
<p class="small" style="color:var(--text-2)">Each point of target Armour above the attacker's Armour Penetration (AP) cuts damage by 8%. When AP is equal or higher, the attack does full damage. Source ${srcLink('V1 4:47')}, ${srcLink('V3 0:41')}.</p>
<div class="cols" style="align-items:center"><div class="main" style="gap:14px">
<label><span>Attacker AP</span><input type="range" min="1" max="10" value="3" data-calc-ap aria-describedby="calc-out"><output class="mono" data-calc-apv>3</output></label>
<label><span>Target Armour</span><input type="range" min="1" max="10" value="7" data-calc-arm aria-describedby="calc-out"><output class="mono" data-calc-armv>7</output></label>
<div class="small muted">Starts with an example: Intercessor (AP 3) against a Bladeguard Veteran (Armour 7).</div>
<div style="display:flex;flex-wrap:wrap;gap:10px"><label class="field"><span class="small muted">Or pick an attacker</span><select data-calc-pick="ap"><option value="">Choose a unit</option>${units.filter((u) => v(u.stats_base.armour_penetration) != null).map((u) => `<option value="${v(u.stats_base.armour_penetration)}">${esc(u.name)} (AP ${v(u.stats_base.armour_penetration)})</option>`).join('')}</select></label><label class="field"><span class="small muted">and a target</span><select data-calc-pick="arm"><option value="">Choose a unit</option>${units.map((u) => `<option value="${v(u.stats_base.armour)}">${esc(u.name)} (Armour ${v(u.stats_base.armour)})</option>`).join('')}</select></label></div>
</div><div class="side" id="calc-out" aria-live="polite"><div class="small muted" style="text-transform:uppercase;letter-spacing:0.08em">Damage that gets through</div><div class="big-num" data-calc-pct>68%</div><div class="meter"><div data-calc-bar style="width:68%"></div></div><div class="small" style="color:var(--text-2)" data-calc-why>Armour is 4 above AP: 4 × 8% = 32% less damage.</div><div class="small muted" style="margin-top:4px">Inference: we apply the rule in a straight line. Very large gaps are not tested yet.</div></div></div>
<div class="panel" style="margin-top:14px;background:transparent"><h3 style="margin:0 0 6px;font-size:18px">Not tested yet</h3><ul class="small" style="margin:0;color:var(--text-2)"><li>Is there a smallest damage, so a very large Armour gap cannot cut damage to 0%?</li><li>Which comes first: the Invulnerable save or the Armour cut?</li><li>Is the cut worked out for each hit, or for each volley?</li></ul></div>
</section>
<section class="section" aria-labelledby="h-g"><div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 id="h-g" style="margin:0">Glossary</h2><div class="filters" data-filter="gloss" style="margin:0"><label class="field" style="min-width:260px"><span class="small muted">Filter</span><input type="search" data-f-text placeholder="Term"></label><span class="small muted" data-f-count aria-live="polite"></span></div></div>
<dl class="gloss" data-f-list="gloss">${content.rules.map((t) => `<div id="${id(t.term)}" data-name="${esc((t.term + ' ' + t.abbr + ' ' + t.def).toLowerCase())}"><dt>${esc(t.term)} ${t.abbr ? `<span class="mono small muted">${esc(t.abbr)}</span>` : ''}</dt><dd>${esc(t.def)}</dd><dd class="ex">Example: ${esc(t.ex)}${t.ex_src || t.src ? ` · ${srcLink(t.ex_src || t.src)}` : ''}</dd></div>`).join('')}</dl>
</section>`;
}

export function sourcesPage(content) {
  return `<h1>How we get our numbers</h1>
<p class="lead">Every number on this site was read by eye from the game's own tooltips, in screen recordings of the game. We do not datamine the game files and we do not copy other fan sites.</p>
<div class="cols"><div class="main"><section aria-labelledby="h-v"><h2 id="h-v">Recordings</h2><div class="table-wrap"><table><thead><tr><th>Code</th><th>Recording</th><th>Length</th><th>What it shows</th></tr></thead><tbody>
${Object.entries(content.sources).map(([k, s]) => `<tr id="${k}"><td class="mono"><strong>${k}</strong></td><td>${esc(s.title)}</td><td class="mono">${s.length}</td><td style="color:var(--text-2)">${esc(s.what)}</td></tr>`).join('')}
</tbody></table></div>
<p class="small muted">A source mark such as <span class="mono">V1 2:46</span> means: recording V1, at 2 minutes 46 seconds.</p></section>
<section aria-labelledby="h-l"><h2 id="h-l">Labels</h2><ul class="plain"><li><strong>No label</strong>: read on screen (fact).</li><li><span class="tag inf">Inference</span> worked out from what we saw.</li><li><span class="tag guess">Guess</span> our best guess. For example, some default weapon names: the game showed the numbers, not the name.</li></ul></section></div>
<aside class="side"><section class="panel"><h2 style="font-size:22px">Game version</h2><p style="margin:0">${PATCH.name}. All numbers on the site are from this version.</p></section>
<section class="panel"><h2 style="font-size:22px">Found a wrong number?</h2><p class="small" style="margin:0;color:var(--text-2)">Tell us the page and what you see in the game. A screenshot of the tooltip helps most.</p></section></aside></div>`;
}

export const notFound = () => `<h1>Page not found</h1><p class="lead">This page does not exist, or it moved.</p><p><a href="/">Go to the home page</a> or use the search above.</p>`;
