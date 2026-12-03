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

/* ---------- Game-style tooltips ----------
   Our own drawn icons (not game art) in one SVG sprite, used with gi(name). */
export const giSprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<symbol id="gi-req" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#3b120d" stroke="#e0673f" stroke-width="1.5"/><path fill="#f08a5d" d="M12 5.2l1.2 2.1 2.4-.6.4 2.4 2.3.9-1 2.2 1 2.2-2.3.9-.4 2.4-2.4-.6L12 18.8l-1.2-2.1-2.4.6-.4-2.4-2.3-.9 1-2.2-1-2.2 2.3-.9.4-2.4 2.4.6z"/><circle cx="12" cy="12" r="2.6" fill="#3b120d"/></symbol>
<symbol id="gi-pow" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#0f2350" stroke="#4f8fff" stroke-width="1.5"/><path fill="#9cc2ff" d="M13.4 4.5L7.5 13h3.6l-1.3 6.5 6.2-8.8h-3.7z"/></symbol>
<symbol id="gi-res" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#0e2e1c" stroke="#3fcf7a" stroke-width="1.5"/><path fill="#8ff0b4" d="M12 5l5 7-5 7-5-7z"/><path fill="#0e2e1c" d="M12 9l2.2 3-2.2 3-2.2-3z"/></symbol>
<symbol id="gi-cp" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#3a0c10" stroke="#e0404a" stroke-width="1.5"/><path fill="#ff7a80" d="M12 5.5l1.9 4 4.4.5-3.3 3 .9 4.4L12 15.2l-3.9 2.2.9-4.4-3.3-3 4.4-.5z"/></symbol>
<symbol id="gi-time" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#1c1d21" stroke="#8d887c" stroke-width="1.5"/><path fill="none" stroke="#e4dfd2" stroke-width="1.4" d="M8 6h8M8 18h8M9.2 6c0 3.4 5.6 3.8 5.6 6s-5.6 2.6-5.6 6M14.8 6c0 3.4-5.6 3.8-5.6 6s5.6 2.6 5.6 6"/><path fill="#e4dfd2" d="M10.2 17.2c.5-1.4 3.1-1.4 3.6 0z"/></symbol>
<symbol id="gi-light" viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="2.6" fill="currentColor"/><path fill="currentColor" d="M8.5 9h7l-1 6h-1.3l-.7 6h-1l-.7-6H9.5z"/></symbol>
<symbol id="gi-heavy" viewBox="0 0 24 24"><circle cx="12" cy="5.2" r="2.5" fill="currentColor"/><path fill="currentColor" d="M4.5 8.5h15l-1.5 4h-2.5l-.8 3.5H14l-.6 5h-2.8l-.6-5H9.3l-.8-3.5H6z"/></symbol>
<symbol id="gi-vehicle" viewBox="0 0 24 24"><path fill="currentColor" d="M3 13.5h18v3.5H3zM6 10h9l2 3.5H5zM13 9.2h7.5v1.4H13z"/><circle cx="6.5" cy="18.3" r="1.6" fill="currentColor"/><circle cx="12" cy="18.3" r="1.6" fill="currentColor"/><circle cx="17.5" cy="18.3" r="1.6" fill="currentColor"/></symbol>
<symbol id="gi-structure" viewBox="0 0 24 24"><path fill="currentColor" d="M3 21V11l3-2v-3h2v1.7L12 5l4 2.7V6h2v3l3 2v10h-6.5v-5h-5v5z"/></symbol>
<symbol id="gi-gun" viewBox="0 0 24 24"><path fill="currentColor" d="M2 10h13l1-1.5h4V10h2v2.5h-6.5l-1 1.5H9l-1.2 3.5H5L6 14H2z"/></symbol>
<symbol id="gi-abil" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l2.2 6.5L21 9l-5.4 4 2 7-5.6-4.2L6.4 20l2-7L3 9l6.8-.5z"/></symbol>
<symbol id="gi-up" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3l8 8h-5v4H9v-4H4zM6 17h12v2.5H6z"/></symbol>
<symbol id="gi-equip" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9" r="3" fill="currentColor"/><path fill="currentColor" d="M6.5 18c1-3 3-4.5 5.5-4.5s4.5 1.5 5.5 4.5z"/></symbol>
<symbol id="gi-strat" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path fill="#14120e" d="M11 6h2v5h4v2h-4v5h-2v-5H7v-2h4z"/></symbol>
<symbol id="gi-man" viewBox="0 0 24 24"><circle cx="12" cy="5" r="3" fill="currentColor"/><path fill="currentColor" d="M8 9h8l-1 7h-1.5l-.5 6h-3l-.5-6H9z"/></symbol>
<symbol id="gi-shield" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></symbol>
<symbol id="gi-ap" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path fill="none" stroke="#14120e" stroke-width="2" d="M13 4l-3 7h4l-3 8"/></symbol>
</defs></svg>`;
export const gi = (name, label = '') => `<svg class="gi gi-${name}" width="20" height="20"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}><use href="#gi-${name}"/></svg>`;

const GC = { R: ['req', 'Requisition'], P: ['pow', 'Power'], D: ['res', 'Faction resource'], CP: ['cp', 'Command Points'], s: ['time', 'Time in seconds'] };
// "50 R, 20 P, 10 s" or "100 R · 15 s" -> a row of cost icons, as in the game.
export const costRow = (str, lead = '') => {
  const items = [...String(str || '').matchAll(/(\d[\d.,]*)\s*(CP|R|P|D|s)\b/g)].map(([, n, u]) => {
    const [k, label] = GC[u];
    const val = u === 's' ? Number(n).toFixed(1) : n;
    return `<span class="gc" title="${label}">${gi(k, label)}<b>${val}</b></span>`;
  });
  return items.length ? `<div class="gt-cost">${lead ? `<span class="gt-lead">${esc(lead)}</span>` : ''}${items.join('')}</div>` : '';
};

// One game-style tooltip card.
export const gtCard = ({ title, kind = '', desc = '', body = '', cost = '', key = '' }) => `<div class="gt">${key ? `<span class="gt-key">${esc(key)}</span>` : ''}<div class="gt-h">${esc(title)}</div><div class="gt-b">${kind ? `<div class="gt-k">${esc(kind)}</div>` : ''}${desc ? `<p class="gt-d">${esc(desc)}</p>` : ''}${body}</div>${cost}</div>`;
