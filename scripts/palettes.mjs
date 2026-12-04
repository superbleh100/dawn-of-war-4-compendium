// Palette tool.
//   node scripts/palettes.mjs          check WCAG AA contrast for every palette (fails the run on a miss)
//   node scripts/palettes.mjs --write  also rewrite the palette block in assets/site.css from src/palettes.mjs
//   node scripts/palettes.mjs --table  print the lowest pair for each palette
import { readFileSync, writeFileSync } from 'node:fs';
import { PALETTES, checks } from '../src/palettes.mjs';

const css = () => PALETTES.map((p, i) => {
  const sel = i === 0 ? `:root, :root[data-palette="${p.id}"]` : `:root[data-palette="${p.id}"]`;
  const vars = Object.entries(p.c).map(([k, v]) => `--${k}: ${v};`).join(' ');
  const fac = Object.entries(p.fac).map(([k, v]) => `--fac-${k}: ${v};`).join(' ');
  return `${sel} { color-scheme: ${p.scheme}; ${vars} ${fac} }`;
}).join('\n') + '\n' + PALETTES.map((p) => [p.c.page, p.c.brass, p.c.blood].map((v, k) => `[data-palette-set="${p.id}"] .sw i:nth-child(${k + 1}) { background: ${v}; }`).join(' ')).join('\n');

let fails = 0;
// assets/palette.js lists the palette ids too (it runs before the page paints, so it cannot import them).
const ids = readFileSync('assets/palette.js', 'utf8').match(/IDS = (\[[^\]]*\])/);
if (!ids || JSON.stringify(JSON.parse(ids[1])) !== JSON.stringify(PALETTES.map((p) => p.id))) { fails++; console.error('assets/palette.js: IDS do not match src/palettes.mjs'); }
for (const p of PALETTES) for (const [fg, bg, r, min] of checks(p)) if (r < min) { fails++; console.error(`${p.name}: ${fg} on ${bg} is ${r.toFixed(2)}:1, needs ${min}:1`); }

if (process.argv.includes('--write')) {
  const f = 'assets/site.css', s = readFileSync(f, 'utf8');
  const a = '/* palettes:start */', b = '/* palettes:end */';
  const i = s.indexOf(a), j = s.indexOf(b);
  if (i < 0 || j < 0) throw new Error('palette markers missing in site.css');
  writeFileSync(f, s.slice(0, i + a.length) + '\n' + css() + '\n' + s.slice(j));
}
if (process.argv.includes('--table')) for (const p of PALETTES) { const r = checks(p); const low = r.reduce((m, x) => (x[2] / x[3] < m[2] / m[3] ? x : m)); console.log(`${p.name}: ${r.length} pairs, lowest ${low[0]} on ${low[1]} ${low[2].toFixed(2)}:1 (needs ${low[3]})`); }
if (fails) { console.error(`${fails} contrast fails`); process.exit(1); }
console.log(`palettes: ${PALETTES.length} palettes pass WCAG AA`);
