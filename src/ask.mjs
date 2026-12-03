// "Ask the site": turns the built pages into plain text the chat can read.
// Writes dist/ask/index.json (a small word index the browser searches) and
// dist/ask/d/<n>.txt (the text of each page, which the server sends to the model).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const STOP = new Set('a an and are as at be by can do does for from has have how i in is it its me my of on or the this to what when which who why with you your vs'.split(' '));
export const words = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 1 && !STOP.has(w));

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ', middot: '·', times: '×', hellip: '…', ndash: '–', mdash: '—' };
const decode = (s) => s.replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? (e[0] === '#' ? String.fromCharCode(+e.slice(1)) : m));
const text = (html) => {
  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [, html])[1];
  return decode(main
    .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<\/(td|th)>/g, ' | ')
    .replace(/<(br|\/p|\/li|\/tr|\/h[1-6]|\/div|\/dt|\/dd|\/caption|\/summary)\b[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, ' '))
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n[ \n]*/g, '\n')
    .trim();
};

export function buildAsk(out, pages) {
  mkdirSync(join(out, 'ask', 'd'), { recursive: true });
  const docs = [], post = {};
  pages.filter((p) => p.endsWith('/')).forEach((p) => {
    const html = readFileSync(join(out, p, 'index.html'), 'utf8');
    const title = (html.match(/<title>([^<]*)<\/title>/) || [, p])[1].replace(/ · DoW IV Compendium$/, '');
    const name = decode(title);
    const body = text(html);
    const i = docs.length;
    writeFileSync(join(out, 'ask', 'd', `${i}.txt`), `Page: ${name}\nURL: ${p}\n\n${body}\n`);
    // Title words count three times, so a page about a thing ranks above pages that only mention it.
    const tf = {};
    for (const w of words(body)) tf[w] = (tf[w] || 0) + 1;
    for (const w of words(name)) tf[w] = (tf[w] || 0) + 3;
    for (const [w, n] of Object.entries(tf)) (post[w] ||= []).push(i, n);
    docs.push([name, p, Object.values(tf).reduce((a, b) => a + b, 0)]);
  });
  writeFileSync(join(out, 'ask', 'index.json'), JSON.stringify({ docs, post }));
  return docs.length;
}
