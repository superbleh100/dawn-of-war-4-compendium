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
