// Builds the static site into dist/. No packages needed: run `node build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { layout } from './src/layout.mjs';
import { banner } from './src/lib.mjs';
import { model, factionPage, unitPage, buildingPage, researchPage, soonPage } from './src/faction.mjs';
import { factionsPage, homePage, modesPage, mapsPage, mapPage, badgesPage, rulesPage, aboutPage, notFound } from './src/pages.mjs';

const OUT = 'dist';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const sm = read('data/space-marines.json');
const content = read('data/content.json');
content.coming = read('data/coming-soon.json');
const maps = read('data/maps.json').maps;
const m = model(sm, content);
const orks = model(read('data/orks.json'), content);
const necrons = model(read('data/necrons.json'), content);
const admech = model(read('data/adeptus-mechanicus.json'), content);
const facs = [m, orks, necrons, admech];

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
  page(f.base, { title: f.name, desc: `${f.adj} buildings, units, research and stratagems in Dawn of War IV, with costs, HP, Armour and sources.`, nav: 'factions', body: factionPage(f, content) });
  for (const u of f.units) page(u.url, { title: `${u.name} (${f.name})`, desc: `${u.name}: cost, HP, Armour, weapon loadouts and damage, abilities and research. Dawn of War IV.`, nav: 'factions', body: strip(f) + unitPage(f, u) });
  for (const b of f.buildings) page(b.url, { title: `${b.name} (${f.name} building)`, desc: `${b.name}: cost, HP, Armour, units it builds and research. Dawn of War IV.`, nav: 'factions', body: strip(f) + buildingPage(f, b) });
  for (const x of f.soonUnits) page(x.url, { title: `${x.name} (${f.name})`, desc: `${x.name}: a ${f.adj} unit in Dawn of War IV. Stats coming soon.`, nav: 'factions', body: strip(f) + soonPage(f, x, 'unit') });
  for (const x of f.soonBuildings) page(x.url, { title: `${x.name} (${f.name} building)`, desc: `${x.name}: a ${f.adj} building in Dawn of War IV. Stats coming soon.`, nav: 'factions', body: strip(f) + soonPage(f, x, 'building') });
  for (const r of f.research) page(r.url, { title: `${r.name} (${f.name} research)`, desc: `${r.name}: ${r.text.effect || ''}`, nav: 'factions', body: strip(f) + researchPage(f, r) });
}
page('/modes/', { title: 'Game modes', desc: 'Campaign, Skirmish, Last Stand and Multiplayer in Dawn of War IV: settings, match types and resources.', nav: 'modes', body: modesPage(content, maps) });
page('/maps/', { title: 'Maps', desc: `All ${maps.length} Dawn of War IV Skirmish maps with layout drawings, start positions, match type and player count.`, nav: 'maps', body: mapsPage(maps) });
for (const mp of maps) page(`/maps/${mp.id}/`, { title: `${mp.name} (map)`, desc: `${mp.name}: ${mp.type} map for ${mp.players} players. Layout drawing and start positions.`, nav: 'maps', body: mapPage(mp, maps) });
page('/badges/', { title: 'Badges', desc: 'Dawn of War IV badges: what each one asks, which mode it needs, and tips.', nav: 'badges', body: badgesPage(content) });
page('/rules/', { title: 'Rules and glossary', desc: 'How Armour, AP, target types, wargear and Reserve work in Dawn of War IV. With an Armour calculator.', nav: 'rules', body: rulesPage(content, facs) });
page('/about/', { title: 'About', desc: 'About the DoW IV Compendium: a fan-made, non-profit Dawn of War IV reference.', nav: '', body: aboutPage(facs, maps) });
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
  ...content.modes.map((md) => ({ n: md.name, k: 'Game mode', u: `/modes/#${md.id}`, x: '' })),
  { n: 'Factions', k: 'Page', u: '/factions/', x: 'orks necrons adeptus mechanicus space marines' },
  ...content.other_factions.filter((f) => !facs.some((x) => x.id === f.id)).map((f) => ({ n: f.name, k: 'Faction · stats later', u: '/factions/#h-' + f.id, x: [...f.units, ...f.buildings].join(' ') })),
  { n: 'Badges', k: 'Page', u: '/badges/', x: 'achievements' },
  { n: 'About', k: 'Page', u: '/about/', x: 'patch version art credits' },
];
writeFileSync(join(OUT, 'search-index.json'), JSON.stringify(index));

cpSync('assets', join(OUT, 'assets'), { recursive: true });
writeFileSync(join(OUT, '_headers'), '/assets/*\n  Cache-Control: public, max-age=3600\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
writeFileSync(join(OUT, '_redirects'), '/sources/ /about/ 301\n');
writeFileSync(join(OUT, 'sitemap.txt'), pages.filter((p) => !p.endsWith('.html')).join('\n') + '\n');
console.log(`Built ${pages.length} pages into ${OUT}/`);
