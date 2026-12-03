// Checks the built site: internal links, the footer, the patch rule and source marks.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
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
  if (/Blood Ravens/.test(html)) errors.push(`${f}: says Blood Ravens`);
}
console.log(`${files.length} pages, ${links} internal links, ${srcs} source marks (should be 0), ${errors.length} problems`);
errors.slice(0, 40).forEach((e) => console.log('  ' + e));
process.exit(errors.length ? 1 : 0);
