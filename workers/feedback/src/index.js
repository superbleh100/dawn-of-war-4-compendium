// Report form endpoint for dow4compendium.com.
// Runs as a Cloudflare Worker on the route dow4compendium.com/api/feedback.
// It checks a report, filters spam, and emails it to the site owner.
// Nothing is stored. The owner's address is the secret FEEDBACK_TO, never in this repo.

export const SITE = 'https://dow4compendium.com';
export const KINDS = { mistake: 'Wrong number or text', missing: 'Missing data', bug: 'Page does not work', idea: 'Idea', other: 'Other' };
const LIMITS = { page: 200, message: 2000, email: 200, minMessage: 10, maxLinks: 2, minMs: 3000, maxMs: 2 * 60 * 60 * 1000 };

const go = (path) => new Response(null, { status: 303, headers: { Location: SITE + path, 'Cache-Control': 'no-store' } });
const back = (page, e) => go(`/report/?from=${encodeURIComponent(page || '/')}&e=${e}`);
const sent = () => go('/report/sent/');

// Returns { ok, report } or { ok: false, spam } or { ok: false, error }.
export function checkReport(form, now = Date.now()) {
  const get = (k) => String(form.get(k) ?? '').trim();
  const page = get('page');
  const kind = get('kind');
  const message = get('message').replace(/\r\n/g, '\n');
  const email = get('email');
  const t = Number(get('t'));

  // Bot traps: a hidden field people never fill, and a form sent too fast or too late.
  if (get('website')) return { ok: false, spam: 'honeypot' };
  if (!Number.isFinite(t) || t <= 0) return { ok: false, spam: 'no-time' };
  const age = now - t;
  if (age < LIMITS.minMs) return { ok: false, spam: 'too-fast' };
  if (age > LIMITS.maxMs) return { ok: false, error: 'old', page };

  const links = (message.match(/https?:\/\/|www\./gi) || []).length;
  if (links > LIMITS.maxLinks) return { ok: false, spam: 'links' };

  const safePage = /^\/[\w\-./]*$/.test(page) && page.length <= LIMITS.page ? page : '/';
  if (!Object.hasOwn(KINDS, kind)) return { ok: false, error: 'kind', page: safePage };
  if (message.length < LIMITS.minMessage) return { ok: false, error: 'short', page: safePage };
  if (message.length > LIMITS.message) return { ok: false, error: 'long', page: safePage };
  if (email && (email.length > LIMITS.email || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email))) return { ok: false, error: 'email', page: safePage };

  return { ok: true, report: { page: safePage, kind, message, email } };
}

export function emailFor(report, meta = {}) {
  const subject = `[DoW4 report] ${KINDS[report.kind]}: ${report.page}`.replace(/[\r\n]/g, ' ');
  const text = [
    `Page: ${SITE}${report.page}`,
    `Type: ${KINDS[report.kind]}`,
    `Reply to: ${report.email || '(no email given)'}`,
    `Country: ${meta.country || '?'}`,
    `Sent: ${new Date(meta.now || Date.now()).toISOString()}`,
    '',
    report.message,
    '',
    '-- Sent by the report form on dow4compendium.com. Delete this email when the report is done.',
  ].join('\n');
  return { subject, text };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/feedback') return new Response('Not found', { status: 404 });
    if (request.method !== 'POST') return new Response('Use the form at ' + SITE + '/report/', { status: 405, headers: { Allow: 'POST' } });

    // Only accept the form from this site.
    const origin = request.headers.get('Origin');
    if (origin && origin !== SITE) return new Response('Forbidden', { status: 403 });
    const type = request.headers.get('Content-Type') || '';
    if (!type.startsWith('application/x-www-form-urlencoded') && !type.startsWith('multipart/form-data')) return new Response('Bad request', { status: 400 });
    if (Number(request.headers.get('Content-Length') || 0) > 20000) return new Response('Too large', { status: 413 });

    // Rate limits: per visitor, and for the whole site.
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (env.LIMIT_VISITOR) { const r = await env.LIMIT_VISITOR.limit({ key: ip }); if (!r.success) return back('/', 'limit'); }
    if (env.LIMIT_SITE) { const r = await env.LIMIT_SITE.limit({ key: 'all' }); if (!r.success) return back('/', 'busy'); }

    let form;
    try { form = await request.formData(); } catch { return new Response('Bad request', { status: 400 }); }
    const now = Date.now();
    const res = checkReport(form, now);
    if (res.spam) return sent(); // Look the same as success, so bots learn nothing.
    if (!res.ok) return back(res.page, res.error);

    if (!env.EMAIL || !env.FEEDBACK_TO) return back(res.report.page, 'fail');
    const { subject, text } = emailFor(res.report, { country: request.cf?.country, now });
    try {
      await env.EMAIL.send({
        to: env.FEEDBACK_TO,
        from: { email: env.FEEDBACK_FROM || 'reports@dow4compendium.com', name: 'DoW IV Compendium' },
        ...(res.report.email ? { replyTo: res.report.email } : {}),
        subject,
        text,
      });
    } catch (err) {
      console.error('send failed', err && err.message);
      return back(res.report.page, 'fail');
    }
    return sent();
  },
};
