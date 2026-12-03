import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { esc } from './lib.mjs';

// A short hash of each file, added to its link, so browsers fetch the new file after each update.
const ver = (f) => createHash('sha1').update(readFileSync(new URL(`../assets/${f}`, import.meta.url))).digest('hex').slice(0, 8);
const CSS_V = ver('site.css'), JS_V = ver('site.js');

export const PATCH = { name: 'Hotfix Update 1.0.3', short: '1.0.3' };

const NAV = [
  ['factions', 'Factions', '/factions/'],
  ['modes', 'Game modes', '/modes/'],
  ['maps', 'Maps', '/maps/'],
  ['badges', 'Badges', '/badges/'],
  ['rules', 'Rules and glossary', '/rules/'],
];
const SIDE_FACTIONS = [['space-marines', 'Space Marines'], ['orks', 'Orks'], ['necrons', 'Necrons'], ['adeptus-mechanicus', 'Adeptus Mechanicus']];

export const searchBox = (big = false) => `<div class="search${big ? ' search-big' : ''}" data-search>
<svg aria-hidden="true" width="${big ? 20 : 16}" height="${big ? 20 : 16}" viewBox="0 0 24 24" fill="none" stroke="#8d8a83" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
<label class="sr" for="q${big ? 'b' : 'h'}">Search the site</label>
<input id="q${big ? 'b' : 'h'}" type="search" autocomplete="off" placeholder="${big ? 'Search units, weapons, research, maps' : 'Search'}" role="combobox" aria-expanded="false" aria-controls="r${big ? 'b' : 'h'}" aria-autocomplete="list">
<ul class="search-results" id="r${big ? 'b' : 'h'}" role="listbox" hidden></ul>
</div>`;

export const layout = ({ title, desc, nav, body, path = '/' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}${title.includes('DoW IV Compendium') ? '' : ' · DoW IV Compendium'}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#17150f">
<link rel="canonical" href="${esc(path)}">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,500;8..60,600;8..60,700&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=${CSS_V}">
<script src="/assets/site.js?v=${JS_V}" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="in">
<a class="brand" href="/"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32"><path d="M16 2l12 6v9c0 7-5 11-12 13C9 28 4 24 4 17V8z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8v16M10 13h12" stroke="currentColor" stroke-width="2"/></svg><span>DoW IV Compendium</span></a>
${searchBox(false)}
</div></header>
<div class="wrap">
<details class="side-nav" open><summary>Menu</summary>
<nav aria-label="Main">
<a href="/"${path === '/' ? ' aria-current="page"' : ''}>Main page</a>
<h2>Factions</h2>
${SIDE_FACTIONS.map(([id, label]) => `<a href="/factions/${id}/"${path === `/factions/${id}/` ? ' aria-current="page"' : path.startsWith(`/factions/${id}/`) ? ' class="on"' : ''}>${label}</a>`).join('')}
<a href="/factions/"${path === '/factions/' ? ' aria-current="page"' : ''}>All factions</a>
<h2>Reference</h2>
${NAV.filter(([id]) => id !== 'factions').map(([id, label, href]) => `<a href="${href}"${path === href ? ' aria-current="page"' : path.startsWith(href) ? ' class="on"' : ''}>${label}</a>`).join('')}
<h2>About</h2>
<a href="/sources/"${path === '/sources/' ? ' aria-current="page"' : ''}>Sources</a>
</nav>
</details>
<main id="main">
${body}
</main>
</div>
<footer class="site-foot"><div class="in">
<p>Game version: <strong>${PATCH.name}</strong>. All numbers are from this version. Source marks such as <span class="src">V1 2:22</span> give the recording and the time (V = Space Marine recordings, O = Ork, N = Necron, A = Ad Mech, T = game tour). <a href="/sources/">How we get our numbers</a></p>
<p>Fan-made and non-profit. Not affiliated with Games Workshop, KING Art or Deep Silver.</p>
</div></footer>
</body>
</html>
`;
