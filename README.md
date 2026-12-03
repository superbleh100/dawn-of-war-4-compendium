# Dawn of War IV Compendium

A fan-made, non-profit reference site for Warhammer 40,000: Dawn of War IV.
Not affiliated with Games Workshop, KING Art or Deep Silver.

## How it works

- `data/space-marines.json`: every number, with the game version and the video and time it was read from.
- `data/maps.json`: 33 map layouts, traced by us from the in-game map previews.
- `data/content.json`: text in our own words (descriptions, rules, badges, modes).
- `build.mjs` + `src/`: turns the data into plain HTML pages in `dist/`. No packages to install.
- `assets/`: one CSS file and one small JavaScript file (toggles, filters, search).

## Commands

```
npm run build   # build into dist/
npm run check   # build, then check links and site rules
npm run serve   # open http://localhost:8080
```

## Cloudflare Pages settings

- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 20 or newer

## Data rules

- Numbers come only from in-game tooltips and official patch notes. No datamining.
- Each number keeps its source (video and time) and game version.
- No copied art, logos or text from Games Workshop or Deep Silver.
- The game version is shown once, in the footer.

## Ask the site (chat)

A side chat ("Ask the site" button, bottom right) answers questions from the site's own pages.

- `src/ask.mjs` (run by the build) writes `dist/ask/index.json`, a word index, and `dist/ask/d/<n>.txt`, the plain text of each page.
- `assets/ask.js` finds the best 6 pages for a question in the browser (plus Rules and glossary), then calls `/api/ask`.
- `functions/api/ask.js` is a Cloudflare Pages Function. It reads those pages from the site, sends them with the question to the Claude API, and streams the answer back. The browser picks page numbers only, never text, so the endpoint can not be used as a free general chatbot.

The chat is off until the key is set. While it is off, the panel lists the matching pages.

To switch it on (Cloudflare dashboard > the Pages project > Settings > Variables and secrets, for Production):

1. `ANTHROPIC_API_KEY` (secret): a key from https://platform.claude.com. Set a monthly spend limit there first.
2. `ASK_MODEL` (optional): default `claude-opus-5-5`. `claude-haiku-5-5` costs about 40 times less per question.
3. Optional rate limit binding named `ASK_LIMIT`. Without it, each server allows 8 questions per minute per visitor.
