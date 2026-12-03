# Report form Worker

`dow4-feedback` handles `POST https://dow4compendium.com/api/feedback` from the form at `/report/`.
It checks the report, drops spam, and emails the report to the site owner. It stores nothing.

## Spam and abuse filters
1. Hidden "website" field (people never fill it).
2. Time stamp set by the page script: reports sent in under 3 seconds are dropped; forms open over 2 hours must be sent again.
3. More than 2 links in a message: dropped.
4. Origin must be https://dow4compendium.com.
5. Rate limits (Workers rate limiting binding, free): 3 reports per visitor per minute, 20 per minute for the whole site.
Spam gets the same "Report sent" page as a real report, so bots learn nothing.

## One-time setup (Cloudflare dashboard)
1. Email Service > Email Sending: onboard `dow4compendium.com` (adds bounce and DMARC DNS records). Sending to a verified destination address is free.
2. Workers & Pages > Create > Import a repository: this repo, root directory `workers/feedback`, production branch `main`. Workers Builds then deploys on every push to main.
3. Worker > Settings > Variables and secrets: add the secret `FEEDBACK_TO` = the owner's verified Email Routing destination address. Never put it in this repo.

## Deploys
Workers Builds deploys this Worker on each push to the production branch (`main`). Only this folder is used.

## Test
`node scripts/test-feedback.mjs` (runs inside `npm run check`).
