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
export const srcLink = (text) => {
  if (!text) return '';
  const code = (text.match(/^([A-Z]\d|T)\b/) || [])[1] || '';
  const NAMES = { V1: 'Space Marine units and weapons recording', V2: 'Space Marine research recording', V3: 'Space Marine units after research recording', T: 'Game tour recording', O1: 'Ork units after research recording', O2: 'Ork buildings, production and research recording', N1: 'Necron units recording', N2: 'Necron buildings, production and research recording', A1: 'Ad Mech units recording', A2: 'Ad Mech buildings, production and research recording' };
  return `<a class="src" href="/sources/${code ? '#' + code : ''}" title="Source: ${NAMES[code] || 'recording'}, at the time shown">${esc(text)}</a>`;
};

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

export const tag = (conf) => (conf === 'GUESS' ? ' <span class="tag guess" title="Our guess, not read on screen">Guess</span>' : conf === 'INFERENCE' ? ' <span class="tag inf" title="Worked out from what we saw">Inference</span>' : '');

export const slug = (s) => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
