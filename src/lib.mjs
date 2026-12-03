// Small helpers shared by all page builders.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// A sourced number is { value, patch, source: [{ video, time, method }], confidence }.
export const isSourced = (x) => x && typeof x === 'object' && 'value' in x && 'source' in x;
export const v = (x) => (isSourced(x) ? x.value : x);

const VIDEO_CODE = {
  'SM-Building-Research-Units-Weapons.mp4': 'V1',
  'SM-Building-Enhancements.mp4': 'V2',
  'SM-Units-Post-Upgrades.mp4': 'V3',
  'DoW4-Overview.mp4': 'T',
  'Ork-Units-Upgraded.mp4': 'O1',
  'Orks-All-Buildings-Upgrades.mp4': 'O2',
  'Necrons-Units.mp4': 'N1',
  'Necrons-Buildings-Upgrades.mp4': 'N2',
  'Ad-Mech-Units.mp4': 'A1',
  'Ad-Mech-Buildings-Upgrades.mp4': 'A2',
};
export const srcText = (x) => {
  if (!isSourced(x)) return '';
  return x.source.map((s) => `${VIDEO_CODE[s.video] || s.video} ${s.time}`).join(', ');
};

// Link a source string such as "V1 2:22, V3 1:15" to the sources page.
// Source marks are kept in the data files only, not shown on the site.
export const srcLink = () => '';

export const fmt = (n) => (n === null || n === undefined || n === '' ? null : typeof n === 'number' ? n.toLocaleString('en-US').replace(/,/g, ' ') : String(n));

export const cost = (c) => {
  if (!c) return null;
  const parts = [];
  if (v(c.requisition) != null) parts.push(`${v(c.requisition)} R`);
  if (v(c.resource) != null) parts.push(`${v(c.resource)} D`);
  if (v(c.power) != null) parts.push(`${v(c.power)} P`);
  return parts.length ? parts.join(' ') : null;
};

export const swapText = (c) => {
  if (!c || !Object.keys(c).length) return null;
  const parts = [];
  if (v(c.requisition) != null) parts.push(`${v(c.requisition)} R`);
  if (v(c.resource) != null) parts.push(`${v(c.resource)} D`);
  if (v(c.power) != null) parts.push(`${v(c.power)} P`);
  if (v(c.time_s) != null) parts.push(`${v(c.time_s)} s`);
  return parts.join(' · ');
};

export const firstSrc = (...xs) => xs.map(srcText).find(Boolean) || '';

export const tile = (label, value, src, extra = '') => `<div class="tile"><div class="l">${esc(label)}</div>${
  value == null ? '<div class="v na"><span class="soon">Coming soon</span></div>' : `<div class="v">${value}${extra}</div>`
}<div class="s">${value == null ? '&nbsp;' : srcLink(src)}</div></div>`;

export const tag = () => '';

export const slug = (s) => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Wide art banner at the top of a page. Art: official Dawn of War IV press kit. It sits at the top, so it loads first (it is usually the largest paint).
export const banner = (name, alt, kind = '') => `<figure class="banner${kind ? ' ' + kind : ''}"><img src="/assets/art/${name}.webp" srcset="/assets/art/${name}-sm.webp 640w, /assets/art/${name}.webp 1920w" sizes="(max-width: 700px) 100vw, 1100px" alt="${alt}" fetchpriority="high" decoding="async"></figure>`;

// Game icon for a unit (u), building (b) or research (r), cut from in-game footage. Empty if we have none.
import { existsSync } from 'node:fs';
export const icon = (fid, kind, id, size = 28, cls = '') => {
  const p = `/assets/icons/${fid}/${kind}-${id}.webp`;
  return existsSync('.' + p) ? `<img class="ico ico-${kind}${cls ? ' ' + cls : ''}" src="${p}" width="${size}" height="${size}" alt="" loading="lazy" decoding="async">` : '';
};
