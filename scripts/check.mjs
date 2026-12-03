// Checks the built site: internal links, the footer, the notice, the patch rule, source marks, SEO tags and production files.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { NOTICE, SITE_URL } from '../src/layout.mjs';
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); });
walk('dist');
const errors = [];
const exists = (href) => { const p = join('dist', href.split('#')[0].split('?')[0]); return existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html'))); };
let links = 0, srcs = 0;
for (const f of files) {
  const html = readFileSync(f, 'utf8');
  for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) { links++; if (!exists(href)) errors.push(`${f}: broken link ${href}`); }
  srcs += (html.match(/class="src"/g) || []).length;
  if (/class="src"/.test(html)) errors.push(`${f}: source mark shown (rule: no source marks on the site)`);
  if (!html.includes('Game version: <strong>Hotfix Update 1.0.3</strong>')) errors.push(`${f}: footer patch line missing`);
  const main = html.split('<main')[1].split('</main>')[0];
  if (/1\.0\.3|Hotfix/.test(main)) errors.push(`${f}: patch shown in page body (rule: footer only)`);
  if (!/<h1[ >]/.test(main)) errors.push(`${f}: no h1`);
  if (!html.includes(NOTICE)) errors.push(`${f}: required notice missing ("${NOTICE}")`);
  if (/fonts\.(googleapis|gstatic)\.com/.test(html)) errors.push(`${f}: loads Google Fonts (rule: fonts come from this site)`);
  if (!f.endsWith('404.html') && !f.endsWith(join('report', 'sent', 'index.html')) && !html.includes(`<link rel="canonical" href="${SITE_URL}/`)) errors.push(`${f}: canonical link missing or not absolute`);
  if (!html.includes('property="og:image"')) errors.push(`${f}: share image (og:image) missing`);
  if (/<img(?![^>]*\balt=)[^>]*>/.test(html)) errors.push(`${f}: image without alt text`);
  if (/Blood Ravens/.test(html)) errors.push(`${f}: says Blood Ravens`);
}
for (const need of ['robots.txt', 'sitemap.xml', '_headers', 'privacy/index.html']) if (!existsSync(join('dist', need))) errors.push(`dist/${need} missing`);
if (existsSync('dist/_headers') && !/Content-Security-Policy/.test(readFileSync('dist/_headers', 'utf8'))) errors.push('dist/_headers: no Content-Security-Policy');
console.log(`${files.length} pages, ${links} internal links, ${srcs} source marks (should be 0), ${errors.length} problems`);
errors.slice(0, 40).forEach((e) => console.log('  ' + e));
process.exit(errors.length ? 1 : 0);
