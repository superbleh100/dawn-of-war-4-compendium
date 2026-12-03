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
- The `uptime` workflow (`.github/workflows/uptime.yml`) checks the home page, `/maps/`, `/sitemap.xml` and the pages.dev redirect every 30 minutes. A failed run means the site is down; GitHub emails the owner. Run it by hand from the Actions tab (Run workflow). GitHub pauses scheduled workflows after 60 days with no repository activity; turn it back on from the Actions tab.

## Report form

- The form at `/report/` posts to the Worker in `workers/feedback/` (see its README for setup and spam filters).
- Reports arrive in the owner's inbox with the subject `[DoW4 report] ...`. Nothing is stored on the site.
- If reports stop: check the Worker's logs in Cloudflare (Workers & Pages > dow4-feedback > Logs), and that the secret `FEEDBACK_TO` is set.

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
