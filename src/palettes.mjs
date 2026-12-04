// Site color palettes: the one source for the palette CSS in assets/site.css,
// the picker in the header (src/layout.mjs) and the contrast check (scripts/palettes.mjs).
const DARK_FAC = { 'space-marines': '#d94a63', necrons: '#3fc7c0', orks: '#8fca4a', 'adeptus-mechanicus': '#ef8a3c' };

// Gunmetal and gold is the default. Each faction theme takes its colors from that faction's
// press-kit art: Blood Ravens red and bone, Necron green glow, Ork amber and green, Mars red and dusk purple.
export const PALETTES = [
  { id: 'gunmetal', name: 'Gunmetal and gold', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#0f0f11', page: '#161619', panel: '#1e1e22', 'panel-2': '#19191c', well: '#0b0b0d',
    line: '#2e2e34', 'line-2': '#41414a', text: '#f4f4f5', 'text-2': '#d3d3d4', 'text-3': '#97979c',
    brass: '#ffc441', 'brass-2': '#ffd97f', good: '#8fd18a', bad: '#f0877a', blood: '#824f34', 'on-blood': '#ffffff',
    'on-brass': '#0f0f11', 'head-bg': '#070708', hover: '#29292e', th: '#26262b', stripe: '#1a1a1e', me: '#2c2718',
    map: '#33333a', 'img-bg': '#070708' } },
  { id: 'space-marines', name: 'Space Marines', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#130d0c', page: '#1b1312', panel: '#241918', 'panel-2': '#1e1514', well: '#0e0909',
    line: '#3b2a28', 'line-2': '#513a37', text: '#f1e8dc', 'text-2': '#d4c6b6', 'text-3': '#a99a8a',
    brass: '#e8cc92', 'brass-2': '#f5e1b8', good: '#8fd18a', bad: '#f28f82', blood: '#8e1b22', 'on-blood': '#fff3e6',
    'on-brass': '#130d0c', 'head-bg': '#0b0707', hover: '#2f211f', th: '#2d1f1d', stripe: '#1f1615', me: '#3a2722',
    map: '#3d2c29', 'img-bg': '#0b0707' } },
  { id: 'necrons', name: 'Necrons', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#0a0f0c', page: '#101713', panel: '#16201a', 'panel-2': '#131b16', well: '#080c0a',
    line: '#243328', 'line-2': '#34493b', text: '#e6efe8', 'text-2': '#c0cfc4', 'text-3': '#8fa395',
    brass: '#62e08c', 'brass-2': '#a0f2b9', good: '#b9e89a', bad: '#f0877a', blood: '#1d5c38', 'on-blood': '#ffffff',
    'on-brass': '#0a0f0c', 'head-bg': '#060907', hover: '#1f2c24', th: '#1c2821', stripe: '#131c17', me: '#1f3326',
    map: '#24332a', 'img-bg': '#050806' } },
  { id: 'orks', name: 'Orks', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#110e09', page: '#18140d', panel: '#211b12', 'panel-2': '#1c170f', well: '#0c0a06',
    line: '#3a3020', 'line-2': '#4f422b', text: '#f1e9d6', 'text-2': '#d3c7ad', 'text-3': '#a69978',
    brass: '#f5c542', 'brass-2': '#ffdc7a', good: '#a9d98a', bad: '#f0877a', blood: '#3f6420', 'on-blood': '#ffffff',
    'on-brass': '#110e09', 'head-bg': '#0a0805', hover: '#2d2518', th: '#2a2216', stripe: '#1c170f', me: '#372b14',
    map: '#3d3322', 'img-bg': '#0a0805' } },
  { id: 'adeptus-mechanicus', name: 'Adeptus Mechanicus', scheme: 'dark', fac: DARK_FAC, c: {
    bg: '#110c13', page: '#18111a', panel: '#211724', 'panel-2': '#1b131e', well: '#0c080e',
    line: '#3a2a3e', 'line-2': '#503b55', text: '#f2e8ee', 'text-2': '#d2c2cc', 'text-3': '#a693a1',
    brass: '#eab565', 'brass-2': '#f6d29c', good: '#8fd18a', bad: '#f28f82', blood: '#9a2a22', 'on-blood': '#ffffff',
    'on-brass': '#110c13', 'head-bg': '#09060a', hover: '#2d2030', th: '#2a1e2d', stripe: '#1d1420', me: '#372421',
    map: '#3a2c3e', 'img-bg': '#09060a' } },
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

