# Operations runbook

How the live site is built, deployed, checked and rolled back. Keep this file short and true.

## The setup

| Part | What it is |
| --- | --- |
| Code and data | This GitHub repository. `main` is the live version. |
| Checks | GitHub Actions workflow `check` (`.github/workflows/check.yml`) on every pull request. |
| Hosting | Cloudflare Pages project `dawn-of-war-4-compendium`. Production branch `main`. Build command `npm run check` (to set in the dashboard; it was `npm run build`), output `dist`. |
| Address | https://dawn-of-war-4-compendium.pages.dev (change `SITE_URL` in `src/layout.mjs` when the site gets its own domain). |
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

- `curl -sI https://dawn-of-war-4-compendium.pages.dev/` shows the security headers.
- `https://dawn-of-war-4-compendium.pages.dev/robots.txt` and `/sitemap.xml` exist.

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
