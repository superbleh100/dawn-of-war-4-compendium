# CLAUDE.md

Fan-made Dawn of War IV reference site. Static site, built by `build.mjs` from `data/` and `src/`, hosted on Cloudflare Pages from `main`.

## Design

- Read `DESIGN.md` before any visual work: site pages, CSS, artifacts, decks, diagrams, charts or documents.
- Use its tokens. Do not invent new colors, fonts or corner radii. If a new token is needed, add it to `DESIGN.md` first, then to `assets/site.css`.
- Follow its rules: no uppercase labels, no pill buttons, no rounded cards, no slogan headlines.
- Diagrams: the diagram-design skill uses the profile `dow4` (selected by `.diagram-design`). If `~/.diagram-design/profiles/dow4.md` is missing, copy `design/diagram-design-dow4.md` there first.
- Charts: the dataviz skill uses the palette in `DESIGN.md`, not its own default palette.
