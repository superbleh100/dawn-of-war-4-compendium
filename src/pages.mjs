import { esc, srcLink, fmt } from './lib.mjs';
import { searchBox, PATCH } from './layout.mjs';

export function homePage(m, content, maps) {
  const fac = [{ name: 'Space Marines', live: true, url: '/factions/space-marines/', about: `${m.units.length} units, ${m.buildings.length} buildings, ${m.research.length} research, with every weapon swap.` },
    ...content.other_factions.map((f) => ({ name: f.name, live: false, url: '', about: 'Coming later. We have the unit and building names but no stats yet.' }))];
  return `<section style="display:flex;flex-wrap:wrap;gap:28px;align-items:flex-end;justify-content:space-between;margin:12px 0 36px">
<div style="flex:1 1 520px">
<div class="eyebrow">Fan reference for Dawn of War IV</div>
<h1 style="font-size:clamp(42px,7vw,64px);line-height:0.95;margin:6px 0 12px">Every unit, number and rule in one place</h1>
<p class="lead">Look up a unit, compare its weapons and learn how the game works. Every number shows where we read it, so you can check it yourself.</p>
${searchBox(true)}
<p class="small muted" style="margin-top:12px">Try: <a href="/factions/space-marines/units/redemptor-dreadnought/">Redemptor Dreadnought</a> · <a href="/factions/space-marines/units/captain/">Captain</a> · <a href="/factions/space-marines/buildings/armoury/">Armoury</a> · <a href="/maps/">Maps</a></p>
</div>
<aside class="panel" style="flex:0 1 320px"><div class="small muted" style="text-transform:uppercase;letter-spacing:0.08em">How we work</div><p style="margin:6px 0 0;color:var(--text-2)">We read every number from in-game tooltips and official patch notes. We do not copy other fan sites. When a patch changes a number, we update it.</p><p class="small" style="margin:8px 0 0"><a href="/sources/">Our sources</a></p></aside>
</section>
<section class="section" aria-labelledby="h-f"><h2 id="h-f">Factions</h2><div class="grid" style="--min:250px">
${fac.map((f) => `${f.live ? `<a class="fcard live" href="${f.url}">` : '<div class="fcard soon">'}<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span class="n">${esc(f.name)}</span><span class="tag${f.live ? '' : ''}" style="${f.live ? 'color:var(--good);border-color:rgba(127,209,139,0.4)' : ''}">${f.live ? 'Ready' : 'Coming later'}</span></div><p class="small" style="margin:6px 0 0;color:var(--text-2)">${esc(f.about)}</p>${f.live ? '</a>' : '</div>'}`).join('')}
</div></section>
<div class="cols"><div class="main">
<section aria-labelledby="h-m"><h2 id="h-m">Ways to play</h2><div class="grid" style="--min:240px">
${content.modes.map((md) => `<a class="card" href="/modes/#${md.id}"><h3>${esc(md.name)}</h3><p class="small" style="margin:0;color:var(--text-2)">${esc(md.about)}</p></a>`).join('')}
<a class="card" href="/maps/"><h3>${maps.length} maps</h3><p class="small" style="margin:0;color:var(--text-2)">Layout drawings with start positions, for 2, 4 and 6 players.</p></a>
</div></section></div>
<aside class="side"><section aria-labelledby="h-st"><h2 id="h-st">New to the game?</h2><ol class="plain" style="display:flex;flex-direction:column;gap:10px;padding:0;margin:0;list-style:none">
<li class="panel"><a href="/rules/#armour"><strong>How Armour works</strong></a><div class="small" style="color:var(--text-2)">Each point of Armour above the attacker's AP cuts damage by 8%.</div></li>
<li class="panel"><a href="/rules/#target-types"><strong>The four target types</strong></a><div class="small" style="color:var(--text-2)">Every weapon has a damage range against Light, Heavy, Vehicle and Structure.</div></li>
<li class="panel"><a href="/modes/#resources"><strong>Resources</strong></a><div class="small" style="color:var(--text-2)">Requisition and Power pay for almost everything.</div></li>
</ol></section></aside></div>`;
}

export function modesPage(content, maps) {
  const count = (t) => maps.filter((x) => x.type === t).length;
  return `<h1>Game modes</h1>
<p class="lead">Four ways to play, and four types of match. Pick a mode to see what it is and what you can change.</p>
<div class="tabs" role="tablist" aria-label="Mode" data-tabs="mode">${content.modes.map((md, i) => `<button class="tab" type="button" role="tab" id="mt-${md.id}" aria-controls="${md.id}" aria-selected="${i === 0}">${esc(md.name)}</button>`).join('')}</div>
${content.modes.map((md, i) => `<section class="panel section" role="tabpanel" id="${md.id}" aria-labelledby="mt-${md.id}"${i ? ' hidden' : ''}><div class="cols"><div class="main" style="gap:4px">
<h2 style="font-size:32px">${esc(md.name)}</h2><p style="color:var(--text-2)">${esc(md.about)}</p>
${md.groups.map((g) => `<h3 style="font:500 13px var(--body);color:var(--text-3);text-transform:uppercase;letter-spacing:0.08em;margin:10px 0 8px">${esc(g.title)}</h3><div>${g.items.map((x) => `<span class="pill">${esc(x)}</span>`).join('')}</div>`).join('')}
</div><div class="side" style="border-left:1px solid var(--line);padding-left:22px;gap:10px"><div><div class="small muted" style="text-transform:uppercase;letter-spacing:0.08em">Source</div><div class="small" style="color:var(--text-2)">${esc(md.src)}</div></div><div><div class="small muted" style="text-transform:uppercase;letter-spacing:0.08em">Not recorded yet</div><div class="small" style="color:var(--text-2)">${esc(md.gap)}</div></div></div></div></section>`).join('')}
<section class="section" id="match-types" aria-labelledby="h-mt"><h2 id="h-mt">Match types: how you win</h2><div class="grid" style="--min:240px">
${content.match_types.map((t) => `<a class="card" href="/maps/?type=${encodeURIComponent(t.name)}"><h3>${esc(t.name)}</h3><p class="small" style="margin:0 0 8px;color:var(--text-2)">${esc(t.about)}</p><div class="meta">${count(t.name)} maps · ${esc(t.label)}</div></a>`).join('')}
</div></section>
<section class="section" id="resources" aria-labelledby="h-rs"><h2 id="h-rs">Resources</h2><div class="table-wrap"><table><thead><tr><th>Resource</th><th>Used by</th><th>What we know</th></tr></thead><tbody>
${content.resources.map((r) => `<tr><td><strong>${esc(r.name)}</strong></td><td style="color:var(--text-2)">${esc(r.who)}</td><td style="color:var(--text-2)">${esc(r.about)}</td></tr>`).join('')}
</tbody></table></div></section>`;
}

const mapSvg = (mp, big) => `<div class="mapbox${big ? ' big' : ''}"><svg viewBox="0 0 262 266" ${big ? `role="img" aria-label="Layout drawing of ${esc(mp.name)}"` : 'aria-hidden="true"'}><path d="${mp.path}"/></svg>${mp.starts.map(([l, x, y]) => `<span class="st" style="left:${((x / 262) * 100).toFixed(1)}%;top:${((y / 266) * 100).toFixed(1)}%">${l}</span>`).join('')}</div>`;

export function mapsPage(maps) {
  const types = ['Annihilation', 'Domination', 'Maelstrom', 'Defence'];
  return `<h1>Maps</h1>
<p class="lead">All ${maps.length} Skirmish maps we have seen. Each layout is our own drawing, traced from the map preview in the game. Grey is ground that units can use. Dark gaps are cliffs, walls and other blocked ground. Letters are the start positions.</p>
<div class="filters" data-filter="maps">
<label class="field" style="flex:1 1 220px;max-width:300px"><span class="small muted">Name</span><input type="search" data-f-text placeholder="Map name"></label>
<button class="chip" type="button" data-f="type" data-val="" aria-pressed="true">All types</button>${types.map((t) => `<button class="chip" type="button" data-f="type" data-val="${t}" aria-pressed="false">${t}</button>`).join('')}
<span style="width:6px"></span>
<button class="chip" type="button" data-f="players" data-val="" aria-pressed="true">Any size</button>${[2, 4, 6].map((p) => `<button class="chip" type="button" data-f="players" data-val="${p}" aria-pressed="false">${p} players</button>`).join('')}
<span class="small muted" data-f-count aria-live="polite">${maps.length} of ${maps.length}</span>
</div>
<div class="grid" style="--min:180px" data-f-list="maps">
${maps.map((mp) => `<a class="mcard" href="/maps/${mp.id}/" data-name="${esc(mp.name.toLowerCase())}" data-type="${mp.type}" data-players="${mp.players}">${mapSvg(mp, false)}<div class="t"><div style="font-weight:600">${esc(mp.name)}</div><div class="small muted">${mp.type} · ${mp.players} players</div></div></a>`).join('')}
</div>
<p class="small muted" style="margin-top:16px">Biome is not recorded yet. Five maps share a layout with another map but use a different match type. The Last Stand map, The Crucible of Blood, is on the <a href="/modes/#last-stand">Game modes</a> page.</p>`;
}

export function mapPage(mp, maps) {
  const same = maps.filter((x) => x.id !== mp.id && (x.name === mp.same || x.same === mp.name));
  const alike = maps.filter((x) => x.id !== mp.id && x.type === mp.type && x.players === mp.players && !same.includes(x)).slice(0, 4);
  return `<nav class="crumbs" aria-label="Breadcrumb"><a href="/maps/">Maps</a> / ${esc(mp.name)}</nav>
<div class="eyebrow">${mp.type} · ${mp.players} players</div>
<h1>${esc(mp.name)}</h1>
<div class="cols" style="margin-top:16px"><div class="main" style="flex-basis:420px;max-width:560px">${mapSvg(mp, true)}</div>
<aside class="side"><section class="panel"><dl class="facts">
<dt>Match type</dt><dd><a href="/modes/#match-types">${mp.type}</a></dd>
<dt>Players</dt><dd>${mp.players}</dd>
<dt>Start positions</dt><dd>${mp.starts.map((s) => s[0]).sort().join(', ')}</dd>
<dt>Biome</dt><dd class="muted">Not recorded yet</dd>
<dt>Same layout as</dt><dd>${same.length ? same.map((x) => `<a href="/maps/${x.id}/">${esc(x.name)}</a> (${x.type})`).join(', ') : 'None seen'}</dd>
<dt>Source</dt><dd>${srcLink(`T ${mp.time}`)} Skirmish map preview</dd>
</dl></section>
<section class="panel"><h2 style="font-size:22px">About the drawing</h2><p class="small" style="color:var(--text-2);margin:0">We traced this from the small map preview, so small details can differ from the real map. Start letters are where the game puts them.</p></section>
</aside></div>
${alike.length ? `<section class="section" style="margin-top:28px"><h2>Similar maps</h2><div class="grid" style="--min:180px">${alike.map((x) => `<a class="mcard" href="/maps/${x.id}/">${mapSvg(x, false)}<div class="t"><div style="font-weight:600">${esc(x.name)}</div><div class="small muted">${x.type} · ${x.players} players</div></div></a>`).join('')}</div></section>` : ''}`;
}

export function badgesPage(content) {
  const B = content.badges;
  const sm = B['space-marines'];
  const init = (n) => n.split(' ').filter((w) => w.length > 3).slice(0, 2).map((w) => w[0]).join('');
  return `<h1>Badges</h1>
<p class="lead">The game has ${B.groups.reduce((a, g) => a + g.count, 0)} badges in ${B.groups.length} groups. Each one says what to do and which mode it needs, with a tip from us when we have one. Goals are in our own words.</p>
<div class="tabs" role="tablist" aria-label="Badge group" data-tabs="badge">${B.groups.map((g) => `<button class="tab" type="button" role="tab" id="bt-${g.id}" aria-controls="bp-${g.id}" aria-selected="${g.id === 'space-marines'}">${esc(g.name)} <span class="mono small muted">${g.count}</span></button>`).join('')}</div>
${B.groups.map((g) => g.id === 'space-marines' ? `<section role="tabpanel" id="bp-${g.id}" aria-labelledby="bt-${g.id}">
<div class="filters" data-filter="badges"><span class="small muted">Mode</span>${['', 'Campaign', 'Skirmish or Multiplayer'].map((md, i) => `<button class="chip" type="button" data-f="mode" data-val="${md}" aria-pressed="${i === 0}">${md || 'All'}</button>`).join('')}<span class="small muted" data-f-count aria-live="polite">${sm.length} of ${sm.length}</span></div>
<div class="grid" style="--min:340px" data-f-list="badges">${sm.map((b) => `<div class="card badge" data-mode="${b.mode === 'Any' ? 'Campaign|Skirmish or Multiplayer' : b.mode}"><div class="ic" aria-hidden="true">${init(b.name)}</div><div><div><strong>${esc(b.name)}</strong> <span class="meta" style="text-transform:uppercase">${esc(b.mode === 'Any' ? 'Any mode' : b.mode)}</span></div><p class="small" style="margin:2px 0 4px">${esc(b.goal)}</p>${b.tip ? `<p class="small muted" style="margin:0">Tip: <span style="color:var(--text-2)">${esc(b.tip)}</span></p>` : ''}</div></div>`).join('')}</div>
<p class="small muted" style="margin-top:14px">Source: Badges screen, tour video.</p></section>`
    : `<section role="tabpanel" id="bp-${g.id}" aria-labelledby="bt-${g.id}" hidden><div class="panel gap"><p style="margin:0" class="muted">We have the ${g.count} ${esc(g.name)} badge names. We will add the goals in our own words with that faction's pages.</p></div></section>`).join('')}`;
}

export function rulesPage(content) {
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
</div><div class="side" id="calc-out" aria-live="polite"><div class="small muted" style="text-transform:uppercase;letter-spacing:0.08em">Damage that gets through</div><div class="big-num" data-calc-pct>68%</div><div class="meter"><div data-calc-bar style="width:68%"></div></div><div class="small" style="color:var(--text-2)" data-calc-why>Armour is 4 above AP: 4 × 8% = 32% less damage.</div><div class="small muted" style="margin-top:4px">Inference: we apply the rule in a straight line. Very large gaps are not tested yet.</div></div></div>
</section>
<section class="section" aria-labelledby="h-g"><div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 id="h-g" style="margin:0">Glossary</h2><div class="filters" data-filter="gloss" style="margin:0"><label class="field" style="min-width:260px"><span class="small muted">Filter</span><input type="search" data-f-text placeholder="Term"></label><span class="small muted" data-f-count aria-live="polite"></span></div></div>
<dl class="gloss" data-f-list="gloss">${content.rules.map((t) => `<div id="${id(t.term)}" data-name="${esc((t.term + ' ' + t.abbr + ' ' + t.def).toLowerCase())}"><dt>${esc(t.term)} ${t.abbr ? `<span class="mono small muted">${esc(t.abbr)}</span>` : ''}</dt><dd>${esc(t.def)}</dd><dd class="ex">Example: ${esc(t.ex)}${t.src ? ` · ${srcLink(t.src)}` : ''}</dd></div>`).join('')}</dl>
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
