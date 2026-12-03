// "Ask the site": a side chat that answers from the site's own pages.
// 1. The browser finds the best pages for the question in /ask/index.json.
// 2. It sends the question and the page numbers to /api/ask, which streams the answer.
// If the chat is off (no key on the server), it shows the matching pages instead.
(() => {
  const STOP = new Set('a an and are as at be by can do does for from has have how i in is it its me my of on or the this to what when which who why with you your vs'.split(' '));
  const words = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 1 && !STOP.has(w));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let idx = null;
  const load = () => idx || (idx = fetch('/ask/index.json').then((r) => r.json()).then((d) => {
    d.avg = d.docs.reduce((a, x) => a + x[2], 0) / d.docs.length;
    d.keys = Object.keys(d.post);
    return d;
  }));

  // BM25 ranking. A word with no exact match also tries its singular and words that start with it.
  const rank = (d, text, n = 6) => {
    const score = new Map(), N = d.docs.length;
    for (const w of new Set(words(text))) {
      let terms = [w, w.replace(/s$/, '')].filter((t) => d.post[t]);
      if (!terms.length && w.length > 3) terms = d.keys.filter((k) => k.startsWith(w)).slice(0, 5);
      for (const t of new Set(terms)) {
        const p = d.post[t], df = p.length / 2, idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        for (let k = 0; k < p.length; k += 2) {
          const doc = p[k], tf = p[k + 1], len = d.docs[doc][2];
          score.set(doc, (score.get(doc) || 0) + idf * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * len / d.avg)));
        }
      }
    }
    return [...score].sort((a, b) => b[1] - a[1]).slice(0, n).map(([doc]) => doc);
  };

  // Small, safe Markdown: links to this site only, bold, lists and tables.
  const md = (s) => {
    const inline = (t) => esc(t)
      .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    const out = [];
    let list = null, table = null;
    const flush = () => {
      if (list) out.push(`<ul>${list.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
      if (table) out.push(`<table>${table.filter((r) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(r)).map((r, i) => `<tr>${r.replace(/^\s*\||\|\s*$/g, '').split('|').map((c) => `<${i ? 'td' : 'th'}>${inline(c.trim())}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>`);
      list = table = null;
    };
    for (const line of s.split('\n')) {
      if (/^\s*[-*] /.test(line)) { if (table) flush(); (list ||= []).push(line.replace(/^\s*[-*] /, '')); }
      else if (/^\s*\|/.test(line)) { if (list) flush(); (table ||= []).push(line); }
      else { flush(); if (line.trim()) out.push(`<p>${inline(line.replace(/^#+\s*/, ''))}</p>`); }
    }
    flush();
    return out.join('');
  };

  const panel = document.createElement('aside');
  panel.className = 'ask';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Ask the site');
  panel.innerHTML = `<div class="ask-head"><strong>Ask the site</strong><button type="button" class="ask-x" aria-label="Close">×</button></div>
<div class="ask-log" aria-live="polite"><p class="ask-hint">Ask about units, costs, research, maps or rules. Answers come only from this site's pages, with links.</p></div>
<form class="ask-form"><label class="sr" for="ask-q">Your question</label><textarea id="ask-q" rows="2" maxlength="500" placeholder="Example: What does the Captain cost?"></textarea><button type="submit">Ask</button></form>
<p class="ask-note">Answers are made by an AI model from site text and can be wrong. Check the linked page.</p>`;
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'ask-open';
  open.textContent = 'Ask the site';
  document.body.append(panel, open);

  const log = panel.querySelector('.ask-log'), form = panel.querySelector('form'), input = panel.querySelector('textarea'), send = form.querySelector('button');
  const history = [];
  const show = (on) => { panel.hidden = !on; open.hidden = on; if (on) { load(); input.focus(); } };
  open.addEventListener('click', () => show(true));
  panel.querySelector('.ask-x').addEventListener('click', () => show(false));
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });

  const add = (cls, html) => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; log.append(el); log.scrollTop = log.scrollHeight; return el; };
  const links = (d, ids) => ids.length ? `<p class="ask-src">Pages: ${ids.map((n) => `<a href="${esc(d.docs[n][1])}">${esc(d.docs[n][0])}</a>`).join(' · ')}</p>` : '';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || send.disabled) return;
    input.value = '';
    send.disabled = true;
    add('ask-q', esc(q));
    const a = add('ask-a', '<p class="muted">Reading the site…</p>');
    try {
      const d = await load();
      // A follow-up question also searches with the words of the question before it.
      const prev = history.at(-1)?.q || '';
      // The Rules and glossary page always goes along: it explains Armour, AP and other terms.
      const rules = d.docs.findIndex((x) => x[1] === '/rules/');
      const ids = [...new Set([...rank(d, q), ...rank(d, `${q} ${prev}`, 3)])].slice(0, 6);
      if (rules >= 0 && !ids.includes(rules)) ids.push(rules);
      const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, ids, history }) });
      const type = r.headers.get('content-type') || '';
      if (!r.ok || !type.startsWith('text/plain')) {
        const err = type.includes('json') ? await r.json().catch(() => ({})) : {};
        const msg = err.error === 'busy' ? err.message : 'AI answers are not switched on yet. These pages match your question:';
        a.innerHTML = `<p>${esc(msg)}</p>` + (ids.length ? `<ul>${ids.map((n) => `<li><a href="${esc(d.docs[n][1])}">${esc(d.docs[n][0])}</a></li>`).join('')}</ul>` : '<p>No page matched.</p>');
        return;
      }
      const reader = r.body.getReader(), dec = new TextDecoder();
      let text = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        a.innerHTML = md(text);
        log.scrollTop = log.scrollHeight;
      }
      a.innerHTML = md(text) + links(d, ids);
      history.push({ q, a: text.slice(0, 2000) });
      if (history.length > 3) history.shift();
    } catch {
      a.innerHTML = '<p>Something went wrong. Try again later.</p>';
    } finally {
      send.disabled = false;
      log.scrollTop = log.scrollHeight;
    }
  });
})();
