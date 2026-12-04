// Site color palettes: the one source for the palette CSS in assets/site.css,
// the picker in the header (src/layout.mjs) and the contrast check (scripts/palettes.mjs).
const DARK_FAC = { 'space-marines': '#d94a63', necrons: '#3fc7c0', orks: '#8fca4a', 'adeptus-mechanicus': '#ef8a3c' };
const LIGHT_FAC = { 'space-marines': '#b8324c', necrons: '#1f8783', orks: '#4d8420', 'adeptus-mechanicus': '#b85a1a' };

export const PALETTES = [
  { id: 'soot', name: 'Soot and brass', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#14120e', page: '#1d1a15', panel: '#221f19', 'panel-2': '#1a1813', well: '#12100c',
    line: '#3a3429', 'line-2': '#4c4535', text: '#e8e1d1', 'text-2': '#c2b8a4', 'text-3': '#9b927f',
    brass: '#d6ad5c', 'brass-2': '#f0cd84', good: '#8fc98a', bad: '#e08a7a', blood: '#5a2620', 'on-blood': '#f3e6cf',
    'on-brass': '#14120e', 'head-bg': '#0f0d0a', hover: '#2c271e', th: '#2a251c', stripe: '#1f1c16', me: '#2e2819',
    map: '#3b3528', 'img-bg': '#0c0d0b' } },
  { id: 'codex', name: 'Codex parchment', scheme: 'light', fac: LIGHT_FAC, c: {
    bg: '#ece4d3', page: '#fbf8f1', panel: '#f3ede0', 'panel-2': '#f7f2e7', well: '#efe8d9',
    line: '#d6ccb6', 'line-2': '#b9ad93', text: '#211d16', 'text-2': '#4a4233', 'text-3': '#6b604c',
    brass: '#7d5a12', 'brass-2': '#5e430c', good: '#2f6b2a', bad: '#a33a2a', blood: '#7a2a22', 'on-blood': '#fbf3ea',
    'on-brass': '#fbf8f1', 'head-bg': '#e9e0cc', hover: '#ebe1cb', th: '#e8dfcb', stripe: '#f6f1e6', me: '#f0e2bd',
    map: '#d9ceb4', 'img-bg': '#1a1813' } },
  { id: 'gunmetal', name: 'Gunmetal and gold', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#0f0f11', page: '#161619', panel: '#1e1e22', 'panel-2': '#19191c', well: '#0b0b0d',
    line: '#2e2e34', 'line-2': '#41414a', text: '#f4f4f5', 'text-2': '#d3d3d4', 'text-3': '#97979c',
    brass: '#ffc441', 'brass-2': '#ffd97f', good: '#8fd18a', bad: '#f0877a', blood: '#824f34', 'on-blood': '#ffffff',
    'on-brass': '#0f0f11', 'head-bg': '#070708', hover: '#29292e', th: '#26262b', stripe: '#1a1a1e', me: '#2c2718',
    map: '#33333a', 'img-bg': '#070708' } },
  { id: 'field', name: 'Field grey', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#1c1c1c', page: '#242424', panel: '#2e2e2e', 'panel-2': '#282828', well: '#1a1a1a',
    line: '#3b3b3b', 'line-2': '#4d4d4d', text: '#f1f1f1', 'text-2': '#c9c9c9', 'text-3': '#a0a0a0',
    brass: '#66b6f8', 'brass-2': '#9fd0fb', good: '#8fd18a', bad: '#f0877a', blood: '#1f4f80', 'on-blood': '#ffffff',
    'on-brass': '#141414', 'head-bg': '#161616', hover: '#373737', th: '#353535', stripe: '#292929', me: '#203246',
    map: '#3a3a3a', 'img-bg': '#111111' } },
  { id: 'wiki', name: 'Wiki light', scheme: 'light', fac: LIGHT_FAC, c: {
    bg: '#eceff3', page: '#ffffff', panel: '#f6f7f9', 'panel-2': '#fafbfc', well: '#f1f3f6',
    line: '#d5dae1', 'line-2': '#b8c0cb', text: '#1b1f24', 'text-2': '#3d4550', 'text-3': '#5d6672',
    brass: '#1f5fb5', 'brass-2': '#123f7e', good: '#2f6b2a', bad: '#a33a2a', blood: '#2b4a72', 'on-blood': '#ffffff',
    'on-brass': '#ffffff', 'head-bg': '#dfe4ea', hover: '#e8edf4', th: '#e9edf2', stripe: '#f7f8fa', me: '#e3ecf8',
    map: '#d3d9e1', 'img-bg': '#15171a' } },
];

// WCAG 2 relative luminance and contrast ratio.
const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

// Pairs that must pass. 4.5:1 for text, 3:1 for markers and large title text.
const TEXT_ON = ['bg', 'page', 'panel', 'panel-2', 'well', 'th', 'stripe', 'hover', 'me'];
export function checks(p) {
  const c = p.c, out = [];
  for (const fg of ['text', 'text-2', 'text-3', 'brass', 'brass-2', 'good', 'bad']) for (const bg of TEXT_ON) out.push([fg, bg, ratio(c[fg], c[bg]), 4.5]);
  out.push(['on-blood', 'blood', ratio(c['on-blood'], c.blood), 4.5]);
  out.push(['on-brass', 'brass', ratio(c['on-brass'], c.brass), 4.5]);
  out.push(['text', 'head-bg', ratio(c.text, c['head-bg']), 4.5]);
  out.push(['text-3', 'head-bg', ratio(c['text-3'], c['head-bg']), 4.5]);
  for (const [f, hex] of Object.entries(p.fac)) for (const bg of ['page', 'panel']) out.push([`faction ${f}`, bg, ratio(hex, c[bg]), 3]);
  return out;
}

