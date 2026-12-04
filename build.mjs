// Builds the static site into dist/. No packages needed: run `node build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { layout, SITE_URL, setMissing } from './src/layout.mjs';
import { modesHub, skirmishPage, multiplayerPage, lastStandPage, matchTypePage, modeUrl } from './src/modes.mjs';
import { banner, v } from './src/lib.mjs';
import { model, factionPage, unitPage, buildingPage, researchPage, soonPage, artPath } from './src/faction.mjs';
import { unitsPage } from './src/units.mjs';
import { abilitiesPage, abilityIndex } from './src/abilities.mjs';
import { comparePage } from './src/compare.mjs';
import { factionsPage, homePage, mapsPage, mapPage, badgesPage, rulesPage, aboutPage, privacyPage, reportPage, reportSentPage, notFound, missingList, missingAsk, missingPage } from './src/pages.mjs';

const OUT = 'dist';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const sm = read('data/space-marines.json');
const content = read('data/content.json');
content.coming = read('data/coming-soon.json');
const maps = read('data/maps.json').maps;
const modes = read('data/modes.json');
content.modeData = modes;
const m = model(sm, content);
const orks = model(read('data/orks.json'), content);
const necrons = model(read('data/necrons.json'), content);
const admech = model(read('data/adeptus-mechanicus.json'), content);
const facs = [m, orks, necrons, admech];
const missing = missingList(facs, read('data/missing.json'));
setMissing(missing, missingAsk);

rmSync(OUT, { recursive: true, force: true });
const pages = [];
const page = (path, opts) => {
  const file = join(OUT, path.endsWith('/') ? path + 'index.html' : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, layout({ ...opts, path }));
  pages.push(path);
};

page('/', { title: 'DoW IV Compendium: Dawn of War IV units, stats and maps', desc: 'Fan-made reference for Dawn of War IV: every Space Marine, Ork, Necron and Ad Mech unit, weapon, building and research, all 33 maps, badges and rules. Each number shows its source.', nav: '', body: homePage(facs, content, maps) });
page('/factions/', { title: 'Factions', desc: 'The 4 factions of Dawn of War IV: Space Marines, Orks, Necrons and Adeptus Mechanicus, with stats.', nav: 'factions', body: factionsPage(facs, content) });
const strip = (f) => banner(`faction-${f.id}`, `${f.name} army in battle`, 'strip');
for (const f of facs) {
  page(f.base, { title: f.name, desc: `${f.adj} buildings, units, research and stratagems in Dawn of War IV, with costs, HP, Armour and sources.`, nav: 'factions', body: factionPage(f, content, facs) });
  for (const u of f.units) page(u.url, { title: `${u.name} (${f.name})`, desc: `${u.name}: cost, HP, Armour, weapon loadouts and damage, abilities and research. Dawn of War IV.`, nav: 'factions', body: strip(f) + unitPage(f, u, facs) });
  for (const b of f.buildings) page(b.url, { title: `${b.name} (${f.name} building)`, desc: `${b.name}: cost, HP, Armour, units it builds and research. Dawn of War IV.`, nav: 'factions', body: strip(f) + buildingPage(f, b) });
  for (const x of f.soonUnits) page(x.url, { title: `${x.name} (${f.name})`, desc: `${x.name}: a ${f.adj} unit in Dawn of War IV. Stats coming soon.`, nav: 'factions', body: strip(f) + soonPage(f, x, 'unit') });
  for (const x of f.soonBuildings) page(x.url, { title: `${x.name} (${f.name} building)`, desc: `${x.name}: a ${f.adj} building in Dawn of War IV. Stats coming soon.`, nav: 'factions', body: strip(f) + soonPage(f, x, 'building') });
  for (const r of f.research) page(r.url, { title: `${r.name} (${f.name} research)`, desc: `${r.name}: ${r.text.effect || ''}`, nav: 'factions', body: strip(f) + researchPage(f, r) });
}
page('/units/', { title: 'All units', desc: 'Every Dawn of War IV unit of all four factions in one table: cost, build time, upkeep, HP, models, Armour and AP. Filter by faction, type and role, and sort by any stat.', nav: 'units', body: unitsPage(facs) });
page('/compare/', { title: 'Compare units', desc: 'Compare any two Dawn of War IV units side by side: cost, hit points, Armour, damage per hit against each target type, and an estimate of hits to destroy each other.', nav: 'compare', body: comparePage(facs) });
page('/modes/', { title: 'Game modes', desc: 'Skirmish, Last Stand and Multiplayer in Dawn of War IV: what each mode uses, the four match types, the Campaign and resources.', nav: 'modes', body: modesHub(modes, content, maps) });
page(modeUrl('skirmish'), { title: 'Skirmish', desc: 'Dawn of War IV Skirmish against AI: how to set up a match, every match setting, match types and maps.', nav: 'modes', body: skirmishPage(modes, maps) });
page(modeUrl('multiplayer'), { title: 'Multiplayer', desc: 'Dawn of War IV Multiplayer: custom lobbies, ranked matchmaking, team sizes, match types and the leaderboard.', nav: 'modes', body: multiplayerPage(modes, maps) });
const allUnits = facs.flatMap((f) => [...f.units, ...f.soonUnits]);
page(modeUrl('last-stand'), { title: 'Last Stand', desc: 'Dawn of War IV Last Stand: how a run works, the five Commanders, loadout slots, waves, levels, terms and badges.', nav: 'modes', body: lastStandPage(modes, (n) => allUnits.find((u) => u.name === n)?.url, (id) => facs.find((f) => f.id === id)?.name || id) });
for (const t of modes.match_types) page(modeUrl(t.id), { title: `${t.name} (match type)`, desc: `${t.name} in Dawn of War IV Skirmish and Multiplayer: how you win and all ${t.name} maps.`, nav: 'modes', body: matchTypePage(modes, t, maps) });
page('/maps/', { title: 'Maps', desc: `All ${maps.length} Dawn of War IV Skirmish maps with layout drawings, start positions, match type and player count.`, nav: 'maps', body: mapsPage(maps) });
for (const mp of maps) page(`/maps/${mp.id}/`, { title: `${mp.name} (map)`, desc: `${mp.name}: ${mp.type} map for ${mp.players} players. Layout drawing and start positions.`, nav: 'maps', body: mapPage(mp, maps, modes) });
page('/abilities/', { title: 'Abilities and stratagems', desc: 'Every Dawn of War IV unit ability, passive upgrade, equipment item and stratagem for Space Marines, Orks, Necrons and Adeptus Mechanicus, with unlock costs and effects.', nav: 'abilities', body: abilitiesPage(facs) });
page('/badges/', { title: 'Badges', desc: 'Dawn of War IV badges: what each one asks, which mode it needs, and tips.', nav: 'badges', body: badgesPage(content) });
page('/rules/', { title: 'Rules and glossary', desc: 'How Armour, AP, target types, wargear and Reserve work in Dawn of War IV. With an Armour calculator.', nav: 'rules', body: rulesPage(content, facs) });
page('/about/', { title: 'About', desc: 'About the DoW IV Compendium: a fan-made, non-profit Dawn of War IV reference.', nav: '', body: aboutPage(facs, maps) });
page('/privacy/', { title: 'Privacy', desc: 'Privacy at the DoW IV Compendium: no cookies, no ads, no tracking.', nav: '', body: privacyPage() });
page('/report/', { title: 'Report a problem', desc: 'Report a wrong number, missing data or a broken page on the DoW IV Compendium.', nav: '', body: reportPage() });
page('/missing/', { title: 'Missing data', desc: 'Dawn of War IV game data the DoW IV Compendium does not have yet. Send it if you have it.', nav: '', body: missingPage(missing) });
page('/report/sent/', { title: 'Report sent', desc: 'Your report was sent.', nav: '', body: reportSentPage() });
page('/404.html', { title: 'Page not found', desc: 'Page not found.', nav: '', body: notFound() });

// Search index: name, kind, url, extra words.
const index = [
  ...facs.flatMap((f) => [
    { n: f.name, k: 'Faction', u: f.base, x: 'tech tree buildings units research' },
    ...f.units.map((u) => ({ n: u.name, k: `Unit · ${f.name}`, u: u.url, x: [u.role, ...(u.wargear || []).map((w) => w.name)].join(' ') })),
    ...f.units.flatMap((u) => (u.wargear || []).filter((w) => !/guess|default weapons/i.test(w.name)).map((w) => ({ n: w.name, k: `Weapon · ${u.name}`, u: u.url, x: '' }))),
    ...f.buildings.map((b) => ({ n: b.name, k: `Building · ${f.name}`, u: b.url, x: b.role })),
    ...f.soonUnits.map((x) => ({ n: x.name, k: `Unit · ${f.name} · coming soon`, u: x.url, x: x.role })),
    ...f.soonBuildings.map((x) => ({ n: x.name, k: `Building · ${f.name} · coming soon`, u: x.url, x: '' })),
    ...f.research.map((r) => ({ n: r.name, k: `Research · ${f.name}`, u: r.url, x: r.text.effect || '' })),
  ]),
  ...maps.map((mp) => ({ n: mp.name, k: `Map · ${mp.type}`, u: `/maps/${mp.id}/`, x: '' })),
  ...content.rules.map((t) => ({ n: t.term, k: 'Rule', u: `/rules/#${t.term.toLowerCase().replace(/[^a-z]+/g, '-')}`, x: t.abbr })),
  ...modes.modes.map((md) => ({ n: md.name, k: 'Game mode', u: modeUrl(md.id), x: md.short })),
  ...modes.match_types.map((t) => ({ n: t.name, k: 'Match type', u: modeUrl(t.id), x: 'skirmish multiplayer' })),
  { n: 'Campaign', k: 'Game mode', u: '/modes/#campaign', x: 'story missions' },
  { n: 'All units', k: 'Page', u: '/units/', x: 'unit table list stats compare sort filter hp armour cost' },
  { n: 'Factions', k: 'Page', u: '/factions/', x: 'orks necrons adeptus mechanicus space marines' },
  ...content.other_factions.filter((f) => !facs.some((x) => x.id === f.id)).map((f) => ({ n: f.name, k: 'Faction · stats later', u: '/factions/#h-' + f.id, x: [...f.units, ...f.buildings].join(' ') })),
  ...abilityIndex(facs),
  { n: 'Compare units', k: 'Page', u: '/compare/', x: 'versus vs duel matchup which unit wins' },
  { n: 'Badges', k: 'Page', u: '/badges/', x: 'achievements' },
  { n: 'About', k: 'Page', u: '/about/', x: 'patch version art credits' },
];
writeFileSync(join(OUT, 'search-index.json'), JSON.stringify(index));

// Hover cards: url -> short facts, used by site.js when a link is hovered.
const ico = (fid, k, id) => { const p = `/assets/icons/${fid}/${k}-${id}.webp`; return existsSync('.' + p) ? p : ''; };
const num = (x) => (x == null ? null : x >= 10000 ? x.toLocaleString('en-US') : String(x));
const short = (t, n = 160) => (!t ? '' : t.length > n ? t.slice(0, t.lastIndexOf(' ', n)) + '…' : t);
const costOf = (f, x) => (f.one ? (v(x.cost?.resource) != null ? `${v(x.cost.resource)} Dominion` : null) : v(x.cost?.requisition) != null ? `${v(x.cost.requisition)} R${v(x.cost?.power) ? ` · ${v(x.cost.power)} P` : ''}` : null);
const facts = (rows) => rows.filter(([, val]) => val != null && val !== '');
const hover = {};
for (const f of facs) {
  hover[f.base] = { n: f.name, k: 'Faction', img: `/assets/art/faction-${f.id}-sm.webp`, wide: 1, f: [['Units', String(f.units.length)], ['Buildings', String(f.buildings.length)], ['Research', String(f.research.length)]], d: short(f.faction.about || content.faction?.about) };
  for (const u of f.units) { const s = u.stats_base || {}; hover[u.url] = { n: u.name, k: `${u.role} · ${f.name}`, img: artPath(f.id, 'units', u.id) || ico(f.id, 'u', u.id), f: facts([['Cost', costOf(f, u)], ['Hit points', num(v(s.hp))], ['Armour', num(v(s.armour))], ['Armour pen.', num(v(s.armour_penetration))], ['Members', num(v(s.models))], ['Built at', f.B[u.built_at]?.name]]), d: short(u.text.about), note: u.onlyAfter ? 'Stats after all research' : '' }; }
  for (const b of f.buildings) { const s = b.stats_base || {}; hover[b.url] = { n: b.name, k: `${b.role || 'Building'} · ${f.name}`, img: artPath(f.id, 'buildings', b.id) || ico(f.id, 'b', b.id), f: facts([['Cost', costOf(f, b)], ['Hit points', num(v(s.hp))], ['Armour', num(v(s.armour))], ['Builds', ((n) => n ? n + (n === 1 ? ' unit' : ' units') : '')(f.units.filter((u) => u.built_at === b.id).length)], ['Research', ((n) => n ? String(n) : '')(f.research.filter((r) => r.building === b.id).length)]]), d: short(b.text.about) }; }
  for (const r of f.research) hover[r.url] = { n: r.name, k: `Research · ${f.B[r.building]?.name || f.name}`, img: ico(f.id, 'r', r.id), icon: 1, f: facts([['Time', v(r.time_s) != null ? `${v(r.time_s)} s` : null], ['Needs', r.text.needs]]), d: short(r.text.effect, 200) };
  for (const x of [...f.soonUnits, ...f.soonBuildings]) hover[x.url] = { n: x.name, k: `${x.role && x.role !== 'Not known yet' ? x.role : f.soonUnits.includes(x) ? 'Unit' : 'Building'} · ${f.name}`, img: artPath(f.id, f.soonUnits.includes(x) ? 'units' : 'buildings', x.id), f: [], d: 'Data coming soon.' };
}
for (const mp of maps) hover[`/maps/${mp.id}/`] = { n: mp.name, k: 'Map', img: existsSync(`./assets/art/maps/${mp.id}.webp`) ? `/assets/art/maps/${mp.id}.webp` : '', f: [['Match type', mp.type], ['Players', String(mp.players)]], d: '' };
writeFileSync(join(OUT, 'hover.json'), JSON.stringify(hover));

cpSync('assets', join(OUT, 'assets'), { recursive: true });
// Security and cache headers for Cloudflare Pages. CSS and JS links carry ?v=hash, so they can be cached for a year.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');
writeFileSync(join(OUT, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Content-Security-Policy: ${CSP}
/assets/site.css
  Cache-Control: public, max-age=31536000, immutable
/assets/site.js
  Cache-Control: public, max-age=31536000, immutable
/assets/compare.js
/assets/unit-page.js
  Cache-Control: public, max-age=31536000, immutable
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/assets/art/*
  Cache-Control: public, max-age=86400
/assets/icons/*
  Cache-Control: public, max-age=86400
`);
writeFileSync(join(OUT, '_redirects'), '/sources/ /about/ 301\n');
// security.txt (RFC 9116): where to report a security problem. Expires one year after each build.
mkdirSync(join(OUT, '.well-known'), { recursive: true });
writeFileSync(join(OUT, '.well-known', 'security.txt'), `Contact: mailto:feedback@dow4compendium.com\nExpires: ${new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10)}T00:00:00.000Z\nPreferred-Languages: en\nCanonical: ${SITE_URL}/.well-known/security.txt\n`);
const listed = pages.filter((p) => !p.endsWith('.html') && p !== '/report/sent/');
writeFileSync(join(OUT, 'sitemap.txt'), listed.map((p) => SITE_URL + p).join('\n') + '\n');
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((p) => `<url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into ${OUT}/`);
