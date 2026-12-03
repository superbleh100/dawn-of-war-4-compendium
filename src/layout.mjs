import { esc } from './lib.mjs';

export const PATCH = { name: 'Hotfix Update 1.0.3', short: '1.0.3' };

const NAV = [
  ['factions', 'Factions', '/factions/'],
  ['modes', 'Game modes', '/modes/'],
  ['maps', 'Maps', '/maps/'],
  ['badges', 'Badges', '/badges/'],
  ['rules', 'Rules', '/rules/'],
];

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
<meta name="theme-color" content="#121418">
<link rel="canonical" href="${esc(path)}">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<script src="/assets/site.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="in">
<a class="brand" href="/">DoW IV COMPENDIUM</a>
<nav class="nav" aria-label="Main">${NAV.map(([id, label, href]) => `<a href="${href}"${id === nav ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
${path === '/' ? '<span></span>' : searchBox(false)}
</div></header>
<main id="main">
${body}
</main>
<footer class="site-foot"><div class="in">
<span>Game version: <strong>${PATCH.name}</strong>. All numbers are from this version. Source marks such as <span class="mono">V1 2:22</span> give the recording and the time (V = Space Marine recordings, O = Ork, N = Necron, A = Ad Mech, T = game tour). <a href="/sources/">How we get our numbers</a></span>
<span>Fan-made and non-profit. Not affiliated with Games Workshop, KING Art or Deep Silver.</span>
</div></footer>
</body>
</html>
`;
