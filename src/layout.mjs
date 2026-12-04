import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { esc, giSprite } from './lib.mjs';
import { PALETTES } from './palettes.mjs';

// A short hash of each file, added to its link, so browsers fetch the new file after each update.
const ver = (f) => createHash('sha1').update(readFileSync(new URL(`../assets/${f}`, import.meta.url))).digest('hex').slice(0, 8);
const CSS_V = ver('site.css'), JS_V = ver('site.js'), PAL_V = ver('palette.js'), UP_V = ver('unit-page.js');

// The palette picker. assets/palette.js applies the stored choice before the page paints.
const palettePick = `<div class="pal" data-pal>
<button type="button" class="pal-btn" aria-haspopup="true" aria-expanded="false" aria-controls="pal-menu" title="Colors"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.3-1-1.6-1-2.8 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.3" fill="currentColor"/><circle cx="10" cy="7" r="1.3" fill="currentColor"/><circle cx="15" cy="7.5" r="1.3" fill="currentColor"/></svg><span class="sr">Colors</span></button>
<div class="pal-menu" id="pal-menu" role="menu" aria-label="Colors" hidden>
${PALETTES.map((p, i) => `<button type="button" role="menuitemradio" aria-checked="${i === 0}" data-palette-set="${p.id}"><span class="sw" aria-hidden="true"><i></i><i></i><i></i></span>${esc(p.name)}${i === 0 ? ' <span class="muted">(default)</span>' : ''}</button>`).join('')}
</div></div>`;

export const PATCH = { name: 'Hotfix Update 1.0.3', short: '1.0.3' };

// The public address of the site. Change it here (or set SITE_URL) when the site gets its own domain.
export const SITE_URL = (process.env.SITE_URL || 'https://dow4compendium.com').replace(/\/$/, '');
// The required notice. scripts/check.mjs fails any page without it.
export const NOTICE = 'Fan-made, not associated with Games Workshop, Deep Silver or KING Art.';
const SHARE_IMG = '/assets/art/battle-sm-orks.webp';

// The missing-data list for the work-in-progress banner. build.mjs sets it once.
let MISSING = { list: '', ask: () => '' };
export const setMissing = (list, ask) => { MISSING = { list, ask }; };
const wipBar = (path) => (MISSING.list ? `<div class="wip"><div class="in"><span>This site is a work in progress. Some game data is still missing.</span> <a href="/missing/" data-missing-open>See what is missing</a></div></div>
<dialog class="missing-dlg" aria-labelledby="md-h" data-missing-dlg><div class="md-head"><h2 id="md-h">Missing data</h2><button type="button" class="md-x" data-missing-close aria-label="Close">×</button></div>
<p class="small" style="margin:0;color:var(--text-2)">These game numbers are not on the site yet.</p>${MISSING.ask(path)}
<div class="missing-list">${MISSING.list}</div></dialog>` : '');

const NAV = [
  ['factions', 'Factions', '/factions/'],
  ['units', 'All units', '/units/'],
  ['compare', 'Compare units', '/compare/'],
  ['modes', 'Game modes', '/modes/'],
  ['maps', 'Maps', '/maps/'],
  ['abilities', 'Abilities and stratagems', '/abilities/'],
  ['badges', 'Badges', '/badges/'],
  ['rules', 'Rules and glossary', '/rules/'],
];
const SIDE_FACTIONS = [['space-marines', 'Space Marines'], ['orks', 'Orks'], ['necrons', 'Necrons'], ['adeptus-mechanicus', 'Adeptus Mechanicus']];

export const searchBox = (big = false) => `<div class="search${big ? ' search-big' : ''}" data-search>
<svg aria-hidden="true" width="${big ? 20 : 16}" height="${big ? 20 : 16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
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
<meta property="og:type" content="website">
<meta property="og:site_name" content="DoW IV Compendium">
<meta property="og:url" content="${SITE_URL}${esc(path)}">
<meta property="og:image" content="${SITE_URL}${SHARE_IMG}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#17150f">
${path === '/404.html' || path === '/report/sent/' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE_URL}${esc(path)}">`}
<link rel="icon" href="/assets/favicon-64.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/source-sans-3-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/source-serif-4-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<script src="/assets/palette.js?v=${PAL_V}"></script>
<link rel="stylesheet" href="/assets/site.css?v=${CSS_V}">
<script src="/assets/site.js?v=${JS_V}" defer></script>
${body.includes('data-wpick=') ? `<script src="/assets/unit-page.js?v=${UP_V}" defer></script>\n` : ''}</head>
<body>
${body.includes('#gi-') ? giSprite : ''}
<a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="in">
<a class="brand" href="/"><img class="brand-logo" src="/assets/logo-96.webp" width="32" height="32" alt=""><span>DoW IV Compendium</span></a>
<div class="head-tools">${searchBox(false)}${palettePick}</div>
</div></header>
${wipBar(path)}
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
<a href="/about/"${path === '/about/' ? ' aria-current="page"' : ''}>About this site</a>
<a href="/privacy/"${path === '/privacy/' ? ' aria-current="page"' : ''}>Privacy</a>
</nav>
</details>
<main id="main">
${body}
</main>
</div>
<footer class="site-foot"><div class="in">
<p>Game version: <strong>${PATCH.name}</strong>. ${NOTICE} Non-profit. <a href="/about/">About this site</a> · <a href="/privacy/">Privacy</a> · <a href="/report/?from=${encodeURIComponent(path)}">Report a problem</a></p>
<p>Art and screenshots: official Dawn of War IV press kit. Warhammer 40,000 and Dawn of War are trademarks of Games Workshop.</p>
</div></footer>
</body>
</html>
`;
