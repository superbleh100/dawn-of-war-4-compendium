# Operations runbook

How the live site is built, deployed, checked and rolled back. Keep this file short and true.

## The setup

| Part | What it is |
| --- | --- |
| Code and data | This GitHub repository. `main` is the live version. |
| Checks | GitHub Actions workflow `check` (`.github/workflows/check.yml`) on every pull request. |
| Hosting | Cloudflare Pages project `dawn-of-war-4-compendium`. Production branch `main`. Build command `npm run check`, output `dist`. |
| Address | https://dow4compendium.com (domain on Cloudflare Registrar, auto-renew on). `www` and the old `dawn-of-war-4-compendium.pages.dev` address redirect to it. `SITE_URL` in `src/layout.mjs` holds it. |
| Headers | Written by `build.mjs` into `dist/_headers`: security headers (CSP, frame, permissions) and cache times. |

## Make a change

1. Make a branch and open a pull request.
2. Wait for the `check` workflow to pass. It runs `npm run check`, then a browser check (`scripts/browser-check.mjs`: script errors under the real CSP, axe-core accessibility, page weight) and Lighthouse.
3. Open the Cloudflare preview link on the pull request and look at the pages you changed.
4. Merge. Cloudflare deploys `main` in about a minute.

## Roll back

Use this when a deploy breaks the site.

1. Cloudflare dashboard > Workers & Pages > `dawn-of-war-4-compendium` > Deployments.
2. Find the last good production deployment, open its menu, choose **Rollback to this deployment**.
3. The old version is live in seconds. Then fix the problem in a new pull request (or `git revert` the bad merge).

## Check the live site

- `curl -sI https://dow4compendium.com/` shows the security headers.
- `https://dow4compendium.com/robots.txt` and `/sitemap.xml` exist.
- The `uptime` workflow (`.github/workflows/uptime.yml`) checks the home page, `/maps/`, `/sitemap.xml`, `/report/`, the report Worker, http-to-https and the pages.dev redirect every 30 minutes. A failed run means the site is down; GitHub emails the owner. Run it by hand from the Actions tab (Run workflow). GitHub pauses scheduled workflows after 60 days with no repository activity; turn it back on from the Actions tab.

## Cloudflare settings (not in code)

These live only in the Cloudflare dashboard. If the account is lost or rebuilt, set them up again in this order.

| Where | Setting |
|---|---|
| Domains > Registrations | `dow4compendium.com`, auto-renew on |
| Workers & Pages > `dawn-of-war-4-compendium` (Pages) | Git: this repo, branch `main`, build `npm run check`, output `dist`. Custom domains: `dow4compendium.com`, `www.dow4compendium.com`. Web Analytics on |
| Workers & Pages > `dow4-feedback` (Worker) | Git: this repo, root `/workers/feedback`, branch `main`, no build command, deploy `npx wrangler deploy`. Secret `FEEDBACK_TO` = owner's verified address. Route comes from `wrangler.jsonc` |
| Bulk Redirects | List `dow4_site_redirects`, rule "Site domain redirects": `dawn-of-war-4-compendium.pages.dev` and `www.dow4compendium.com` -> `https://dow4compendium.com`, 301, keep path and query, subpath matching, subdomains NOT included (so previews work) |
| Email > Email Routing | On. Rule `feedback@dow4compendium.com` -> owner's verified address. Catch-all: drop |
| Email Service > Email Sending | `dow4compendium.com` onboarded (adds `cf-bounce` MX/SPF/DKIM and `_dmarc` p=reject) |
| SSL/TLS > Edge Certificates | Always Use HTTPS on, minimum TLS 1.2, TLS 1.3 on, Automatic HTTPS Rewrites on, Certificate Transparency Monitoring on. HSTS: planned for about 2026-12-17 |
| DNS | Proxied CNAMEs `@` and `www` -> `dawn-of-war-4-compendium.pages.dev`; Google Search Console TXT; mail records above |
| My Profile > Authentication | Two-factor login on, backup codes stored offline |

Outside Cloudflare: Google Search Console (domain property, sitemap submitted); GitHub branch protection on `main` (PR + checks `check` and `browser`).

## Report form

- The form at `/report/` posts to the Worker in `workers/feedback/` (see its README for setup and spam filters).
- Reports arrive in the owner's inbox with the subject `[DoW4 report] ...`. Nothing is stored on the site.
- If reports stop: check the Worker's logs in Cloudflare (Workers & Pages > dow4-feedback > Logs), and that the secret `FEEDBACK_TO` is set.

## Patch watch

- The `patch-watch` workflow reads the game's Steam news once a day. When a post title says patch, hotfix, update or balance, it opens a GitHub issue with the label `patch-watch` and a to-do list. Follow `docs/DATA-UPDATES.md`.

## Local commands

```
npm run build          # build into dist/
npm run check          # build, then the site rules
npm run serve          # http://localhost:8080
npm i --no-save playwright axe-core && npm run browser-check   # the browser check
```

## Rules the checks enforce

- Every page has the notice "Fan-made, not associated with Games Workshop, Deep Silver or KING Art."
- No Google Fonts or other outside requests; fonts are in `assets/fonts/`.
- Absolute canonical link and a share image on every page.
- No source marks on pages; the game patch only in the footer.
