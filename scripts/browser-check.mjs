// Opens sample pages in a real browser with the production headers (including the
// Content-Security-Policy from dist/_headers), then fails on script errors, blocked
// requests, serious accessibility problems (axe-core) or pages that are too heavy.
// Needs: npm i --no-save playwright axe-core (CI does this). Run after `npm run build`.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const PAGES = ['/', '/factions/', '/factions/space-marines/', '/factions/space-marines/units/captain/', '/factions/orks/', '/maps/', '/rules/', '/badges/', '/modes/', '/about/', '/privacy/', '/report/'];
const MAX_KB = 600; // HTML + CSS + JS + fonts + JSON per page, images not counted

const csp = readFileSync('dist/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1];
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  let p = join('dist', decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try { if ((await stat(p)).isDirectory()) p = join(p, 'index.html'); } catch {}
  try { const body = await readFile(p); res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream', 'Content-Security-Policy': csp }); res.end(body); }
  catch { res.writeHead(404); res.end('not found'); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const axeCtx = await browser.newContext({ bypassCSP: true }); // only so axe-core can be injected
const problems = [];
for (const path of PAGES) {
  const page = await browser.newPage();
  let bytes = 0;
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${path}: console error: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${path}: script error: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`${path}: request failed: ${r.url()}`));
  page.on('response', async (r) => { if (!/image/.test(r.headers()['content-type'] || '')) { try { bytes += (await r.body()).length; } catch {} } });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  // Use the search box once so its fetch and script run under the CSP too.
  await page.fill('#qh', 'captain').catch(() => {});
  await page.waitForTimeout(300);
  const ap = await axeCtx.newPage();
  await ap.goto(base + path, { waitUntil: 'networkidle' });
  await ap.addScriptTag({ content: AXE });
  const v = await ap.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.filter((x) => x.impact === 'serious' || x.impact === 'critical').map((x) => `${x.id} (${x.nodes.length}): ${x.help}. First: ${x.nodes[0].html.slice(0, 140)}`));
  await ap.close();
  v.forEach((x) => problems.push(`${path}: accessibility: ${x}`));
  const kb = Math.round(bytes / 1024);
  if (kb > MAX_KB) problems.push(`${path}: ${kb} KB without images (budget ${MAX_KB} KB)`);
  console.log(`${path}  ${kb} KB  ${v.length} serious accessibility issues`);
  await page.close();
}
// Color contrast in every palette (the default palette is checked above, on every page).
const PAL_PAGES = ['/', '/factions/space-marines/', '/factions/space-marines/units/captain/', '/rules/', '/maps/'];
const pal = readFileSync('assets/palette.js', 'utf8').match(/IDS = (\[[^\]]*\])/);
for (const id of JSON.parse(pal[1]).slice(1)) {
  let n = 0;
  for (const path of PAL_PAGES) {
    const ap = await axeCtx.newPage();
    await ap.addInitScript((v) => localStorage.setItem('palette', v), id);
    await ap.goto(base + path, { waitUntil: 'networkidle' });
    await ap.addScriptTag({ content: AXE });
    const v = await ap.evaluate(async () => (await window.axe.run(document, { runOnly: ['color-contrast'], resultTypes: ['violations'] })).violations.map((x) => `${x.id} (${x.nodes.length}): First: ${x.nodes[0].html.slice(0, 140)}`));
    await ap.close();
    v.forEach((x) => problems.push(`${path} (palette ${id}): ${x}`));
    n += v.length;
  }
  console.log(`palette ${id}: ${PAL_PAGES.length} pages, ${n} contrast issues`);
}
await browser.close();
server.close();
console.log(`${PAGES.length} pages in a browser, ${problems.length} problems`);
problems.forEach((p) => console.log('  ' + p));
process.exit(problems.length ? 1 : 0);
