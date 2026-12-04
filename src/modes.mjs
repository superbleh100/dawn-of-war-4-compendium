// Game mode pages: the /modes/ hub, one page per mode (Skirmish, Last Stand, Multiplayer)
// and one page per match type (Annihilation, Domination, Maelstrom, Defence).
// Data: data/modes.json. Missing data shows a "Coming soon" box that links to the report form.
import { esc, banner } from './lib.mjs';
import { modeIco, mapThumb, TEAM } from './pages.mjs';

const BASE = '/modes/';
export const modeUrl = (id) => `${BASE}${id}/`;
const SOON = '<span class="soon">Coming soon</span>';

// Link to the report form, with the page, the kind "Missing data" and the topic filled in.
const askUrl = (from, topic) => `/report/?from=${encodeURIComponent(from)}&amp;kind=missing&amp;topic=${encodeURIComponent(topic)}`;

// Stand-in for data we do not have yet. With cols, it also shows the empty table, so readers see the planned layout.
export const soonBox = (s, from) => `<section class="soon-notice soon-ask" id="soon-${esc(s.id)}" aria-labelledby="h-soon-${esc(s.id)}">
<h3 id="h-soon-${esc(s.id)}">${esc(s.title)}</h3>
<p class="small" style="margin:0 0 6px"><span class="soon">Coming soon.</span> ${esc(s.what)}</p>
${s.cols ? `<div class="table-wrap"><table class="soon-table"><thead><tr>${s.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody><tr><td colspan="${s.cols.length}">${SOON}</td></tr></tbody></table></div>` : ''}
<p class="small" style="margin:6px 0 0">Have this data? <a href="${askUrl(from, s.title)}">Send it with Report a problem</a>. You can also suggest how we should lay it out.</p>
</section>`;

const subnav = (D, cur) => `<nav class="subnav" aria-label="Game modes"><a href="${BASE}"${cur === '' ? ' aria-current="page"' : ''}>Overview</a>${D.modes.map((md) => `<a href="${modeUrl(md.id)}"${cur === md.id ? ' aria-current="page"' : ''}>${esc(md.name)}</a>`).join('')}<span class="sep" aria-hidden="true"></span>${D.match_types.map((t) => `<a href="${modeUrl(t.id)}"${cur === t.id ? ' aria-current="page"' : ''}>${modeIco(t.name, 16)}${esc(t.name)}</a>`).join('')}</nav>`;

const crumbs = (...xs) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="${BASE}">Game modes</a> / ${xs.join(' / ')}</nav>`;

const infobox = (title, rows, pic = '') => `<section class="infobox" aria-label="Key facts"><div class="ib-title">${esc(title)}</div>${pic}${rows.map(([l, v]) => `<div class="tile"><div class="l">${esc(l)}</div><div class="v">${v}</div></div>`).join('')}</section>`;

const byType = (maps, t) => maps.filter((x) => x.type === t).sort((a, b) => a.name.localeCompare(b.name));
const mcard = (mp) => `<a class="mcard" href="/maps/${mp.id}/">${mapThumb(mp)}<div class="t"><div style="font-weight:600">${esc(mp.name)}</div><div class="small muted">${mp.players} players · ${TEAM[mp.players]}</div></div></a>`;

// One small card per match type, used on the hub, Skirmish and Multiplayer pages.
const typeCards = (D, maps, thumbs = 0) => `<div class="grid" style="--min:240px">${D.match_types.map((t) => {
  const ms = byType(maps, t.name);
  return `<a class="card" href="${modeUrl(t.id)}"><h3 class="mode-h">${modeIco(t.name, 32)}${esc(t.name)}</h3><p class="small" style="margin:0 0 6px;color:var(--text-2)">${t.known ? esc(t.win) : 'Rules coming soon.'}</p>${thumbs ? `<div class="mt-thumbs">${ms.slice(0, thumbs).map((x) => `<span>${mapThumb(x)}<span>${esc(x.name)}</span></span>`).join('')}</div>` : ''}<div class="meta">${ms.length} map${ms.length === 1 ? '' : 's'}</div></a>`;
}).join('')}</div>`;

/* ---------- Hub ---------- */
export function modesHub(D, content, maps) {
  const mt = D.match_types.map((t) => esc(t.name)).join(', ');
  return `${banner('battle-admech-necrons', 'Adeptus Mechanicus walkers fight Necron warriors in the desert')}<h1>Game modes</h1>
<p class="lead">Dawn of War IV has three modes for battle: Skirmish, Last Stand and Multiplayer. Skirmish and Multiplayer use the same four match types. Last Stand has its own rules.</p>
${subnav(D, '')}
<div class="grid" style="--min:280px;margin-bottom:22px">${D.modes.map((md) => `<a class="card" id="${md.id}" href="${modeUrl(md.id)}"><h2 style="font-size:23px;margin:0 0 6px;color:var(--brass)">${esc(md.name)}</h2><p class="small" style="margin:0 0 8px;color:var(--text-2)">${esc(md.short)}</p><dl class="facts small">${md.facts.slice(0, 3).map(([l, v]) => `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></a>`).join('')}</div>
<section class="section" aria-labelledby="h-which"><h2 id="h-which">What each mode uses</h2><div class="table-wrap"><table><thead><tr><th>Mode</th><th>Opponents</th><th>Match types</th><th>Maps</th></tr></thead><tbody>
<tr><td><a href="${modeUrl('skirmish')}">Skirmish</a></td><td>AI players</td><td>${mt}</td><td><a href="/maps/">All ${maps.length} maps</a></td></tr>
<tr><td><a href="${modeUrl('multiplayer')}">Multiplayer</a></td><td>Other players</td><td>${mt}</td><td>Custom lobbies: all maps. Ranked map pool: ${SOON}</td></tr>
<tr><td><a href="${modeUrl('last-stand')}">Last Stand</a></td><td>Waves of enemies</td><td>None. Survive the waves.</td><td>The Crucible of Blood</td></tr>
</tbody></table></div></section>
<section class="section" id="match-types" aria-labelledby="h-mt"><h2 id="h-mt">Match types: how you win</h2><p class="small muted">In Skirmish and Multiplayer, each map has one match type.</p>${typeCards(D, maps, 3)}</section>
<section class="section" id="campaign" aria-labelledby="h-camp"><h2 id="h-camp">Campaign</h2><p>${esc(D.campaign.about)}</p>${soonBox({ id: 'campaign', title: 'Campaign missions', what: D.campaign.soon }, BASE)}</section>
<section class="section" id="resources" aria-labelledby="h-rs"><h2 id="h-rs">Resources</h2><div class="table-wrap"><table><thead><tr><th>Resource</th><th>Used by</th><th>What we know</th></tr></thead><tbody>
${content.resources.map((r) => `<tr><td><strong>${esc(r.name)}</strong></td><td style="color:var(--text-2)">${esc(r.who)}</td><td style="color:var(--text-2)">${esc(r.about)}</td></tr>`).join('')}
</tbody></table></div></section>`;
}

/* ---------- Skirmish ---------- */
export function skirmishPage(D, maps) {
  const md = D.modes.find((x) => x.id === 'skirmish');
  const from = modeUrl(md.id);
  const sizes = [2, 4, 6].map((p) => `<a href="/maps/?players=${p}">${p} players</a> (${maps.filter((x) => x.players === p).length})`).join(', ');
  return `${crumbs(esc(md.name))}${subnav(D, md.id)}<h1>${esc(md.name)}</h1>
<div class="cols"><div class="main">
<p class="lead">${esc(md.about)}</p>
<section class="section" aria-labelledby="h-setup"><h2 id="h-setup">Set up a match</h2><ol>${md.setup.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
<section class="section" aria-labelledby="h-set"><h2 id="h-set">Match settings</h2><p class="small muted">Most settings are sliders with the steps None, Low, Medium and High.</p>
${md.settings.map((g) => `<h3>${esc(g.title)}</h3>${g.items.length ? `<ul class="modelist small">${g.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${g.partial ? `<p class="small" style="color:var(--text-2)">${esc(g.partial)}</p>` : ''}`).join('')}
</section>
<section class="section" aria-labelledby="h-mt"><h2 id="h-mt">Match types</h2>${typeCards(D, maps)}</section>
<section class="section" aria-labelledby="h-maps"><h2 id="h-maps">Maps</h2><p>Skirmish can use all <a href="/maps/">${maps.length} maps</a>: ${sizes}.</p></section>
<section class="section" aria-labelledby="h-soon"><h2 id="h-soon">Coming soon</h2>${md.soon.map((s) => soonBox(s, from)).join('')}</section>
</div><aside class="side">${infobox(md.name, md.facts.map(([l, v]) => [l, esc(v)]))}</aside></div>`;
}

/* ---------- Multiplayer ---------- */
export function multiplayerPage(D, maps) {
  const md = D.modes.find((x) => x.id === 'multiplayer');
  const from = modeUrl(md.id);
  const row = (label, p) => `<tr><td>${label}</td><td class="n">${p ?? '—'}</td><td>${p ? `<a href="/maps/?players=${p}">${maps.filter((x) => x.players === p).length} maps</a>` : SOON}</td></tr>`;
  return `${crumbs(esc(md.name))}${subnav(D, md.id)}<h1>${esc(md.name)}</h1>
<div class="cols"><div class="main">
<p class="lead">${esc(md.about)}</p>
<section class="section" aria-labelledby="h-ways"><h2 id="h-ways">Ways to play</h2><dl class="facts">${md.ways.map((w) => `<dt>${esc(w.name)}</dt><dd>${esc(w.about)}</dd>`).join('')}</dl></section>
<section class="section" aria-labelledby="h-team"><h2 id="h-team">Team sizes</h2><p class="small muted">The team size sets how many start positions a map needs.</p><div class="table-wrap"><table><thead><tr><th>Team size</th><th class="n">Start positions</th><th>Maps</th></tr></thead><tbody>
${row('1v1', 2)}${row('2v2', 4)}${row('3v3', 6)}${row('Free for all', null)}
</tbody></table></div></section>
<section class="section" aria-labelledby="h-mt"><h2 id="h-mt">Match types</h2><p class="small muted">The same four match types as Skirmish.</p>${typeCards(D, maps)}</section>
<section class="section" aria-labelledby="h-soon"><h2 id="h-soon">Coming soon</h2>${md.soon.map((s) => soonBox(s, from)).join('')}</section>
</div><aside class="side">${infobox(md.name, md.facts.map(([l, v]) => [l, esc(v)]))}</aside></div>`;
}

/* ---------- Last Stand ---------- */
export function lastStandPage(D, unitLink, facName) {
  const md = D.modes.find((x) => x.id === 'last-stand');
  const L = D.last_stand;
  const from = modeUrl(md.id);
  const soon = (id) => soonBox(L.soon.find((s) => s.id === id), from);
  const toc = [['how', 'How a run works'], ['commanders', 'Commanders'], ['loadout', 'Loadout'], ['terms', 'Terms'], ['waves', 'Waves'], ['levels', 'Levels'], ['badges', 'Badges'], ['more', 'More coming soon']];
  return `${crumbs(esc(md.name))}${subnav(D, md.id)}<h1>${esc(md.name)}</h1>
<div class="cols"><div class="main">
<p class="lead">${esc(md.about)}</p>
<p class="small">On this page: ${toc.map(([id, l]) => `<a href="#${id}">${l}</a>`).join(' · ')}</p>
<section class="section" id="how" aria-labelledby="h-how"><h2 id="h-how">How a run works</h2><ol class="steps">${L.steps.map((s) => `<li><strong>${esc(s.name)}.</strong> ${esc(s.about)}</li>`).join('')}</ol></section>
<section class="section" id="commanders" aria-labelledby="h-cmd"><h2 id="h-cmd">Commanders</h2><p class="small muted">Five Commanders: two for Space Marines and one for each other faction.</p><div class="table-wrap"><table><thead><tr><th>Commander</th><th>Faction</th><th>Starting gear</th><th>Doppelganger</th></tr></thead><tbody>
${L.commanders.map((c) => `<tr data-fac="${c.faction}"><td>${unitLink(c.name) ? `<a href="${unitLink(c.name)}">${esc(c.name)}</a>` : esc(c.name)}</td><td>${esc(facName(c.faction))}</td><td>${SOON}</td><td>${SOON}</td></tr>`).join('')}
</tbody></table></div><p class="small muted">The Commander link opens its page in the faction section, with its stats in Skirmish.</p></section>
<section class="section" id="loadout" aria-labelledby="h-load"><h2 id="h-load">Loadout</h2><p class="small muted">You fill these slots in the Loadout screen before a match.</p><div class="table-wrap"><table><thead><tr><th>Slot</th><th>What it holds</th><th>Items</th></tr></thead><tbody>
${L.slots.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.about)}</td><td>${SOON}</td></tr>`).join('')}
</tbody></table></div>${soon('gear')}${soon('companions')}</section>
<section class="section" id="terms" aria-labelledby="h-terms"><h2 id="h-terms">Terms</h2><p class="small muted">What we know comes from the game's menus and badge goals.</p><div class="table-wrap"><table><thead><tr><th>Term</th><th>What we know</th><th>Still to come</th></tr></thead><tbody>
${L.terms.map((t) => `<tr id="${t.name.toLowerCase().replace(/[^a-z]+/g, '-')}"><td><strong>${esc(t.name)}</strong></td><td>${esc(t.about)}</td><td>${L.term_soon[t.name] ? `<span class="soon">${esc(L.term_soon[t.name])}</span>` : ''}</td></tr>`).join('')}
</tbody></table></div><p class="small">Know more about one of these? <a href="${askUrl(from, 'Last Stand terms')}">Send it with Report a problem</a>.</p></section>
<section class="section" id="waves" aria-labelledby="h-waves"><h2 id="h-waves">Waves</h2>${soon('waves')}</section>
<section class="section" id="levels" aria-labelledby="h-lvl"><h2 id="h-lvl">Levels and XP</h2>${soon('levels')}</section>
<section class="section" id="badges" aria-labelledby="h-bdg"><h2 id="h-bdg">Last Stand badges</h2><div class="table-wrap"><table><thead><tr><th>Badge</th><th>Goal</th></tr></thead><tbody>
${L.badges.map((b) => `<tr><td><strong>${esc(b.name)}</strong></td><td>${esc(b.goal)}</td></tr>`).join('')}
</tbody></table></div><p class="small"><a href="/badges/">All badges</a></p></section>
<section class="section" id="more" aria-labelledby="h-more"><h2 id="h-more">More coming soon</h2>${soon('players')}${soon('map')}${soon('rewards')}</section>
</div><aside class="side">${infobox(md.name, md.facts.map(([l, v]) => [l, esc(v)]))}</aside></div>`;
}

/* ---------- Match type ---------- */
export function matchTypePage(D, t, maps) {
  const from = modeUrl(t.id);
  const ms = byType(maps, t.name);
  const twins = ms.filter((x) => x.same).length;
  const soon = D.match_soon.filter((s) => !(t.known && s.id === 'win'));
  const sizeRows = [2, 4, 6].filter((p) => ms.some((x) => x.players === p)).map((p) => [`${p} players`, `<a href="/maps/?type=${encodeURIComponent(t.name)}&amp;players=${p}">${ms.filter((x) => x.players === p).length}</a>`]);
  return `${crumbs(`<a href="${BASE}#match-types">Match types</a>`, esc(t.name))}${subnav(D, t.id)}<div class="eyebrow">Match type</div><h1 class="mode-h">${modeIco(t.name, 36)}${esc(t.name)}</h1>
<div class="cols"><div class="main">
<section class="section" aria-labelledby="h-win"><h2 id="h-win">How you win</h2>${t.known ? `<p>${esc(t.win)}</p>` : `<p><span class="soon">Coming soon.</span> We know ${esc(t.name)} from the Skirmish map filter, but we have not recorded its rules yet.</p>`}</section>
<section class="section" aria-labelledby="h-soon"><h2 id="h-soon">Rules coming soon</h2>${soon.map((s) => soonBox({ ...s, id: s.id, title: `${t.name}: ${s.title.toLowerCase()}` }, from)).join('')}</section>
<section class="section" aria-labelledby="h-maps"><h2 id="h-maps">${esc(t.name)} maps</h2><p class="small muted">${ms.length} map${ms.length === 1 ? '' : 's'}${twins ? `. ${twins} of them share a layout with a map of another match type` : ''}.</p><div class="grid maps-grid" style="--min:180px">${ms.map(mcard).join('')}</div></section>
</div><aside class="side">${infobox(t.name, [['Played in', `<a href="${modeUrl('skirmish')}">Skirmish</a>, <a href="${modeUrl('multiplayer')}">Multiplayer</a>`], ['Maps', String(ms.length)], ...sizeRows])}
<section class="panel"><h2 style="font-size:18px">Other match types</h2><ul class="plain small">${D.match_types.filter((x) => x.id !== t.id).map((x) => `<li><a href="${modeUrl(x.id)}">${modeIco(x.name, 16)}${esc(x.name)}</a></li>`).join('')}</ul></section></aside></div>`;
}
