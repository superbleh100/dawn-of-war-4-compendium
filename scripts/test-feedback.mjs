// Tests for the report form Worker (workers/feedback). Plain Node, no packages.
import assert from 'node:assert/strict';
import worker, { checkReport, emailFor, SITE } from '../workers/feedback/src/index.js';

const NOW = 1_800_000_000_000;
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const good = { page: '/factions/orks/units/boyz/', kind: 'mistake', message: 'Boyz cost 120 Requisition in game, not 100.', email: '', website: '', t: String(NOW - 20000) };
let n = 0;
const t = (name, fn) => { try { fn(); n++; } catch (e) { console.error("FAIL", name); throw e; } };

t('good report passes', () => { const r = checkReport(form(good), NOW); assert.equal(r.ok, true); assert.equal(r.report.page, good.page); });
t('honeypot is spam', () => assert.equal(checkReport(form({ ...good, website: 'x' }), NOW).spam, 'honeypot'));
t('no time is spam', () => assert.equal(checkReport(form({ ...good, t: '' }), NOW).spam, 'no-time'));
t('too fast is spam', () => assert.equal(checkReport(form({ ...good, t: String(NOW - 1000) }), NOW).spam, 'too-fast'));
t('old form asks to resend', () => assert.equal(checkReport(form({ ...good, t: String(NOW - 3 * 3600e3) }), NOW).error, 'old'));
t('3 links is spam', () => assert.equal(checkReport(form({ ...good, message: 'see http://a.x http://b.x www.c.x now' }), NOW).spam, 'links'));
t('short message', () => assert.equal(checkReport(form({ ...good, message: 'bad' }), NOW).error, 'short'));
t('long message', () => assert.equal(checkReport(form({ ...good, message: 'x'.repeat(2001) }), NOW).error, 'long'));
t('bad kind', () => assert.equal(checkReport(form({ ...good, kind: 'hack' }), NOW).error, 'kind'));
t('bad email', () => assert.equal(checkReport(form({ ...good, email: 'a@b' }), NOW).error, 'email'));
t('header injection in email', () => assert.equal(checkReport(form({ ...good, email: 'a@b.c\nBcc: x@y.z' }), NOW).error, 'email'));
t('odd page becomes /', () => assert.equal(checkReport(form({ ...good, page: 'https://evil.example/' }), NOW).report.page, '/'));
t('subject has no newlines', () => { const e = emailFor({ ...good, page: '/a/' }); assert.ok(!/[\r\n]/.test(e.subject)); assert.match(e.text, /Delete this email/); });

// Full request through the Worker with fake bindings.
const sentMail = [];
const env = { FEEDBACK_TO: 'owner@example.com', EMAIL: { send: async (m) => { sentMail.push(m); return { messageId: '1' }; } }, LIMIT_VISITOR: { limit: async () => ({ success: true }) }, LIMIT_SITE: { limit: async () => ({ success: true }) } };
const post = (o, headers = {}) => new Request(SITE + '/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: SITE, ...headers }, body: new URLSearchParams(o) });
const realNow = Date.now;

await (async () => {
  Date.now = () => NOW;
  try {
    let r = await worker.fetch(post({ ...good, email: 'fan@example.com' }), env);
    assert.equal(r.status, 303); assert.equal(r.headers.get('Location'), SITE + '/report/sent/');
    assert.equal(sentMail.length, 1); assert.equal(sentMail[0].to, 'owner@example.com'); assert.equal(sentMail[0].replyTo, 'fan@example.com'); n++;

    r = await worker.fetch(post({ ...good, website: 'spam' }), env);
    assert.equal(r.headers.get('Location'), SITE + '/report/sent/'); assert.equal(sentMail.length, 1); n++; // spam: fake success, no mail

    r = await worker.fetch(post(good, { Origin: 'https://evil.example' }), env); assert.equal(r.status, 403); n++;
    r = await worker.fetch(new Request(SITE + '/api/feedback'), env); assert.equal(r.status, 405); n++;

    r = await worker.fetch(post({ ...good, message: 'bad' }), env);
    assert.match(r.headers.get('Location'), /\/report\/\?from=%2Ffactions%2Forks%2Funits%2Fboyz%2F&e=short$/); n++;

    r = await worker.fetch(post(good), { ...env, LIMIT_VISITOR: { limit: async () => ({ success: false }) } });
    assert.match(r.headers.get('Location'), /e=limit$/); n++;

    r = await worker.fetch(post(good), { ...env, EMAIL: { send: async () => { throw new Error('down'); } } });
    assert.match(r.headers.get('Location'), /e=fail$/); n++;
  } finally { Date.now = realNow; }
})();

console.log(`feedback worker: ${n} tests passed`);
