# DoW IV Compendium

A fan-made, non-profit reference site for Warhammer 40,000: Dawn of War IV.

**Live site: <https://dow4compendium.com>**

> Fan-made, not associated with Games Workshop, Deep Silver or KING Art.
> This site is non-profit. It has no ads, no payments and no tracking.

[![check](https://github.com/superbleh100/dawn-of-war-4-compendium/actions/workflows/check.yml/badge.svg)](https://github.com/superbleh100/dawn-of-war-4-compendium/actions/workflows/check.yml)
[![uptime](https://github.com/superbleh100/dawn-of-war-4-compendium/actions/workflows/uptime.yml/badge.svg)](https://github.com/superbleh100/dawn-of-war-4-compendium/actions/workflows/uptime.yml)

## Contents

- [What the site has](#what-the-site-has)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Commands](#commands)
- [Repository structure](#repository-structure)
- [Data model](#data-model)
- [How we collect game data](#how-we-collect-game-data)
- [Contributing](#contributing)
- [Deploy and production](#deploy-and-production)
- [Design](#design)
- [License](#license)
- [Legal notice](#legal-notice)

## What the site has

The site is a reference for the game, like a wiki for one RTS (real-time strategy) game.

- **Factions:** Space Marines, Orks, Necrons and Adeptus Mechanicus. Each faction has a tech tree page.
- **Units and buildings:** one page each, with cost, HP (hit points), Armour, weapons, wargear and abilities.
- **Research:** one page for each research item, with cost, time and effect.
- **Maps:** all 33 Skirmish maps, with a layout drawing and start positions.
- **Game modes, badges, and rules:** how Armour, AP (armour penetration) and target types work, with an Armour calculator.
- **Search:** one search box for all units, weapons, buildings and research.

Items that we know exist, but have no numbers for yet, get a "Coming soon" page.

## How it works

The site is static. A build script reads the data files and writes plain HTML pages. No server runs code for page views. The only server code is a small Worker for the report form.

```mermaid
flowchart LR
  A["In-game tooltips<br/>and patch notes"] -->|read by hand| B["data/*.json<br/>numbers + sources"]
  C["data/content.json<br/>text in our own words"] --> D["build.mjs + src/"]
  B --> D
  D -->|writes| E["dist/<br/>HTML, search index, headers"]
  E -->|npm run check| F["GitHub Actions<br/>check workflow"]
  F -->|merge to main| G["Cloudflare Pages<br/>dow4compendium.com"]
  H["Report form /report/"] --> I["Worker dow4-feedback<br/>emails the owner"]
```

## Tech stack

| Part | What we use |
| --- | --- |
| Build | Node.js 20 or newer. `build.mjs` uses only Node built-in modules. There are no packages to install. |
| Pages | Plain HTML from template functions in `src/`. One CSS file and one small JavaScript file in `assets/`. |
| Fonts | Source Sans 3 and Source Serif 4, served from `assets/fonts/` (SIL Open Font License). No outside font requests. |
| Data | JSON files in `data/`. |
| Data scripts | Python 3 (only the old faction scripts in `scripts/make-*.py`, see [Data model](#data-model)). |
| Checks | `scripts/check.mjs` (site rules), `scripts/test-feedback.mjs` (Worker tests), Playwright and axe-core (browser and accessibility), Lighthouse CI. |
| Hosting | Cloudflare Pages, production branch `main`. |
| Report form | Cloudflare Worker `dow4-feedback` in `workers/feedback/`, sends email with Cloudflare Email Service. |

## Quick start

You need Node.js 20 or newer and Git.

1. Clone the repository:
   ```sh
   git clone https://github.com/superbleh100/dawn-of-war-4-compendium.git
   cd dawn-of-war-4-compendium
   ```
2. Build the site and run the checks:
   ```sh
   npm run check
   ```
   The last lines must say `0 problems` and `feedback worker: 20 tests passed`.
3. Start the local server:
   ```sh
   npm run serve
   ```
4. Open <http://localhost:8080> in your browser.

You do not need `npm install`. The build has no dependencies.

## Commands

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `dist/`. |
| `npm run check` | Builds, then checks the site rules (`scripts/check.mjs`), then tests the report Worker (`scripts/test-feedback.mjs`). Cloudflare Pages uses this as its build command, so a broken rule stops the deploy. |
| `npm run serve` | Serves `dist/` at <http://localhost:8080>. Set `PORT` to use a different port. Run a build first. |
| `npm run browser-check` | Opens sample pages in Chromium with the real security headers. Fails on script errors, blocked requests, serious accessibility problems or heavy pages. See the setup below. |

The browser check needs two packages that the repository does not keep:

```sh
npm run build
npm i --no-save playwright axe-core
npx playwright install chromium
npm run browser-check
```

To run Lighthouse as CI (continuous integration) does, run `npx -y @lhci/cli@0.14.0 autorun` after a build. The settings are in `lighthouserc.json`.

## Repository structure

| Path | What it holds |
| --- | --- |
| `build.mjs` | The build. Reads `data/`, calls the page templates, writes `dist/`. Also writes the search index, `sitemap.xml`, `robots.txt`, `_headers` and `_redirects`. |
| `src/layout.mjs` | The page frame: head tags, navigation, footer, the notice. Also holds `PATCH` (the game version in the footer) and `SITE_URL`. |
| `src/faction.mjs` | Faction, unit, building, research and "Coming soon" pages. |
| `src/pages.mjs` | Home, factions, modes, maps, badges, rules, about, privacy, report and 404 pages. |
| `src/lib.mjs` | Small helpers (HTML escape, number format, images). |
| `data/` | All game data and site text. See [Data model](#data-model). |
| `assets/` | `site.css`, `site.js`, fonts, game icons, press-kit art, site icon. |
| `scripts/` | Checks, local server, browser check, old faction data scripts. |
| `workers/feedback/` | The report form Worker. It has its own [README](workers/feedback/README.md). |
| `docs/` | Runbooks: [OPERATIONS.md](docs/OPERATIONS.md) and [DATA-UPDATES.md](docs/DATA-UPDATES.md). What to record in game next: [MISSING-DATA.md](docs/MISSING-DATA.md). |
| `design/` | The diagram profile for the design system. |
| `.github/workflows/` | `check.yml` (every pull request and push to `main`) and `uptime.yml` (every 30 minutes). |
| `DESIGN.md` | The design system: colors, fonts, rules. |
| `CLAUDE.md` | Instructions for Claude Code when it works in this repository. |
| `dist/` | Build output. Git ignores it. |

## Data model

The data is in `data/`. The build reads these files:

| File | What it holds |
| --- | --- |
| `space-marines.json`, `orks.json`, `necrons.json`, `adeptus-mechanicus.json` | One file for each faction: `units`, `buildings` and `research`, with all numbers. |
| `content.json` | Text in our own words: descriptions, rules, game modes, match types, resources, badges. |
| `coming-soon.json` | Units and buildings that we know exist but have no numbers for yet. |
| `maps.json` | 33 map layouts as SVG paths, traced by us from the in-game map previews. |

### One number

Each game number is an object, not a bare value. The object keeps the value, the game patch, the source and how sure we are. For example, the Space Marine Captain costs 350 Requisition:

```json
"requisition": {
  "value": 350,
  "patch": "1.0.3",
  "source": [
    { "video": "SM-Building-Enhancements.mp4", "time": "0:23", "method": "in-game tooltip" }
  ],
  "confidence": "FACT"
}
```

- `value`: the number shown in the game.
- `patch`: the game patch the number is from.
- `source`: where we read it. A video file and the time in it, and the method.
- `confidence`: `FACT` (read directly) or `INFERENCE` (worked out from other numbers).

The pages show only the value. The source stays in the data file, so we can check each number again. The game patch shows once, in the footer of each page.

### Where to edit

Edit the faction JSON files directly. The JSON files are the source of truth.

> **Do not run `scripts/make-orks.py`, `make-necrons.py` or `make-admech.py`.** These scripts made the first version of the Ork, Necron and Ad Mech files. Later changes (for example the wargear menus) went straight into the JSON files. If you run a script now, it writes over those changes.

## How we collect game data

We use only two sources:

1. **In-game tooltips.** We record a video of the game, hover each unit, building, research and weapon, and read the numbers from the frames.
2. **Official patch notes.**

We never read, unpack or "datamine" the game files. The game's EULA (end-user license agreement) does not allow it. We use other fan sites only to find possible errors. We never copy them.

The full steps, and what to do on patch day, are in [docs/DATA-UPDATES.md](docs/DATA-UPDATES.md).

## Contributing

### Report a problem

Use the form at <https://dow4compendium.com/report/>. Each page footer has a "Report a problem" link that fills in the page for you. Use it for a wrong number, missing data or a broken page. Reports go by email to the site owner. The site stores nothing.

You can also open a GitHub issue.

### Change the code or data

1. Make a branch from `main`. `main` is protected, so all changes go through a pull request.
2. Make your change. Follow the data rules above and the design rules in `DESIGN.md`.
3. Run `npm run check`. It must show `0 problems`.
4. Open a pull request. The `check` workflow must pass.
5. Open the Cloudflare preview link on the pull request. Look at each page you changed.
6. The owner reviews and merges. The live site updates in about a minute.

## Deploy and production

Cloudflare Pages builds and deploys `main` on each merge. Pull requests get a preview link.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run check` |
| Build output directory | `dist` |
| Node version | 20 or newer (CI uses 22) |
| Address | <https://dow4compendium.com>. `www` and `dawn-of-war-4-compendium.pages.dev` redirect to it. |

- **Runbook:** [docs/OPERATIONS.md](docs/OPERATIONS.md) has deploy, rollback, live checks and the report form.
- **Data runbook:** [docs/DATA-UPDATES.md](docs/DATA-UPDATES.md) has new data and patch day.
- **Missing data:** [docs/MISSING-DATA.md](docs/MISSING-DATA.md) lists what to record in game next, by faction and screen.
- **Report Worker:** [workers/feedback/README.md](workers/feedback/README.md) has setup, spam filters and secrets. Do not put the email address in this repository. It is the Worker secret `FEEDBACK_TO`.
- **Security headers:** `build.mjs` writes them to `dist/_headers` (Content-Security-Policy and others).
- **Uptime:** the `uptime` workflow checks the live site every 30 minutes. A failed run emails the owner.

### Rules the checks enforce

- Each page has the notice "Fan-made, not associated with Games Workshop, Deep Silver or KING Art."
- Each page has an `h1`, an absolute canonical link and a share image.
- Each image has alt text.
- No Google Fonts or other outside font requests.
- No source marks on pages. The game patch shows only in the footer.

## Design

Read [DESIGN.md](DESIGN.md) before you change how the site looks. Use its color, font and spacing tokens. Do not add new colors, fonts or corner radii. If you need a new token, add it to `DESIGN.md` first, then to `assets/site.css`.

[CLAUDE.md](CLAUDE.md) gives the same rules to Claude Code.

## License

<!-- The LICENSE file is in pull request #26, not merged yet. Keep this section in step with it. -->
The [LICENSE](LICENSE) file has the full terms. In short:

| Part | License |
| --- | --- |
| Code (`build.mjs`, `src/`, `scripts/`, `workers/`, `assets/site.css`, `assets/site.js`) | MIT License |
| Text we wrote ourselves (explanations, rule summaries, page wording) | CC BY 4.0 (Creative Commons Attribution 4.0). Credit "DoW IV Compendium". |
| Game data (unit names, stats, costs and other facts from the game) | Not licensed by us. It belongs to its owners. |
| Art, logos, screenshots, trademarks (`assets/art/`, `assets/icons/`, logo files) | Not licensed by us. It belongs to its owners. |
| Fonts (`assets/fonts/`) | SIL Open Font License 1.1 (see the `OFL-*.txt` files) |

## Legal notice

Fan-made, not associated with Games Workshop, Deep Silver or KING Art.

This is a non-profit fan site. Warhammer 40,000, Dawn of War and their logos are trademarks of Games Workshop. The game is made by KING Art Games and published by Deep Silver. Art and logos on the site come only from the official press kit published by PLAION, with a credit line. We remove any of it on request. All descriptions on the site are in our own words.
