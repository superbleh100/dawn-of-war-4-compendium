---
version: alpha
name: DoW IV Compendium
description: Dark wiki look for a Dawn of War IV fan reference. Gunmetal pages, gold links, bronze title bars, square corners. One color per faction, and one reader theme per faction.
colors:
  bg: "#0f0f11"
  page: "#161619"
  panel: "#1e1e22"
  panel-2: "#19191c"
  well: "#0b0b0d"
  line: "#2e2e34"
  line-2: "#41414a"
  text: "#f4f4f5"
  text-2: "#d3d3d4"
  text-3: "#97979c"
  brass: "#ffc441"
  brass-2: "#ffd97f"
  blood: "#824f34"
  on-blood: "#ffffff"
  good: "#8fd18a"
  bad: "#f0877a"
  faction:
    space-marines: "#d94a63"
    necrons: "#3fc7c0"
    orks: "#8fca4a"
    adeptus-mechanicus: "#ef8a3c"
  light:
    bg: "#f4efe4"
    page: "#fbf8f1"
    panel: "#efe8d9"
    panel-2: "#f7f2e7"
    well: "#ebe3d1"
    line: "#d6ccb6"
    line-2: "#b9ad93"
    text: "#211d16"
    text-2: "#4a4233"
    text-3: "#6b604c"
    brass: "#7d5a12"
    brass-2: "#5e430c"
    good: "#2f6b2a"
    bad: "#a33a2a"
    blood: "#7a2a22"
    on-blood: "#fbf3ea"
    faction:
      space-marines: "#b8324c"
      necrons: "#1f8783"
      orks: "#4d8420"
      adeptus-mechanicus: "#b85a1a"
typography:
  h1:
    fontFamily: Source Serif 4
    fontSize: 34px
    fontWeight: 600
    lineHeight: 1.2
  h2:
    fontFamily: Source Serif 4
    fontSize: 23px
    fontWeight: 600
    lineHeight: 1.2
  h3:
    fontFamily: Source Serif 4
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: Source Sans 3
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: '"tnum" 1'
  body-doc:
    fontFamily: Source Sans 3
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: Source Sans 3
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  mono:
    fontFamily: ui-monospace
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: 0px
  sm: 2px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
components:
  link:
    color: "{colors.brass}"
    hoverColor: "{colors.brass-2}"
  infobox-title:
    background: "{colors.blood}"
    color: "{colors.on-blood}"
    font: "{typography.h3}"
  panel:
    background: "{colors.panel}"
    border: "1px solid {colors.line}"
    radius: "{rounded.sm}"
  button-pressed:
    background: "{colors.brass}"
    color: "{colors.bg}"
  faction-marker:
    width: 5px
    color: "{colors.faction.*}"
---

# DoW IV Compendium design system

This file is the one source for the look of everything in this project: the site, claude.ai pages, slide decks, diagrams, charts and documents. Read it before any visual work. When a value here and a value somewhere else disagree, this file wins, and the other place gets fixed.

A browsable copy for claude.ai pages, decks and mockups is the Design System page "DoW IV Compendium" (https://claude.ai/artifact/AMt8NqTwijXDqZKofzmXWa). It mirrors this file.

The site's live tokens are in `assets/site.css` (`:root`). They match the dark colors above, with faction colors as `--fac-*`.

## Feel

The site looks like a well-kept fan wiki for a grim war game: dark gunmetal pages, light text, gold links, bronze title bars. Readers can switch to a theme for their faction. It is a reference tool, so it is dense, calm and exact. It is not a marketing page.

## Colors

Dark is the main theme. The light set (`colors.light`) is for documents and print.

- **Text** on page is 16.4:1, **text-2** 12.1:1, **text-3** 6.2:1. All pass WCAG AA (4.5:1) for body text.
- **Brass** is for links, the focus ring and pressed buttons. Do not use it for large fills.
- **Blood** is for title bars (infobox titles, the header's bottom rule). Text on it uses **on-blood**.
- **Good** and **bad** mark stat changes. They always come with a sign and an arrow (▲ +10, ▼ −5), because color must never carry meaning alone.

### Palettes and faction themes

The default palette is **Gunmetal and gold** (Bob's choice, 2026-12-04). The colors at the top of this file are that palette. Readers can switch to one theme per faction with the palette icon in the header. The choice stays in their browser (local storage).

| # | Id | Name | Colors | Comes from |
|---|---|---|---|---|
| 1 | `gunmetal` | Gunmetal and gold | Near-black, gold links, bronze title bars | Default. Inspired by AoE4 World |
| 2 | `space-marines` | Space Marines | Red-black, bone-gold links, crimson title bars | Blood Ravens: red armour, bone trim |
| 3 | `necrons` | Necrons | Green-black, glow-green links, deep green title bars | The green glow in the Necron art |
| 4 | `orks` | Orks | Brown-black, hazard-yellow links, Ork-green title bars | Amber fire and green skin in the Ork art |
| 5 | `adeptus-mechanicus` | Adeptus Mechanicus | Purple-black, brass links, Mars-red title bars | Red robes and dusk sky in the AdMech art |

- Token names stay the same in every palette: **brass** is the link and accent color, **blood** is the title bar color, even when they are not brass or red.
- The palette values live in `src/palettes.mjs`. `node scripts/palettes.mjs --write` writes them into `assets/site.css`. Do not edit the palette block in `site.css` by hand.
- `npm run check` fails if any text color is below 4.5:1 on any surface, or a faction color is below 3:1, in any palette. The browser check runs axe-core color contrast on five pages in each palette.
- Each palette also sets these tokens: `on-brass` (text on brass), `head-bg` (header and footer), `hover`, `th` (table heads), `stripe` (even table rows), `me` (the picked row), `map` (map shapes) and `img-bg` (behind game art).
- Faction marker colors (below) are the same in every palette.
- The old Soot and brass palette is retired from the site. Its colors stay in the Design System page history.

### Faction colors

| Faction | Token | Hex |
|---|---|---|
| Space Marines | `faction.space-marines` | #d94a63 |
| Necrons | `faction.necrons` | #3fc7c0 |
| Orks | `faction.orks` | #8fca4a |
| Adeptus Mechanicus | `faction.adeptus-mechanicus` | #ef8a3c |

Use faction colors only as markers: a 5px stripe beside a faction name, a tab underline, or a series in a chart. Never use them for body text or large backgrounds. Any two faction colors are at least 15 apart on the OKLab scale (about 10 reads as clearly different), so all four stay distinct in one chart. The light theme has its own darker faction set (`colors.light.faction`), at least 3.5:1 on light panels and at least 10.7 apart. Orks green is close to **good**, so **good** always keeps its ▲.

## Typography

- **Source Serif 4** (600 to 700) for headings, page names, unit names and big numbers.
- **Source Sans 3** for body text, tables and numbers. Turn on tabular figures (`font-variant-numeric: tabular-nums`) so stat columns line up.
- Both are free Google Fonts. Fallbacks: Georgia for the serif, Segoe UI or system-ui for the sans.
- Site body text is 15px. Documents and claude.ai pages use 16px. Nothing goes below 13px, except 11px source notes and map marker numbers.

## Shape and spacing

- Square corners: 0px or 2px. Two exceptions: game icons keep 8px corners like the game, and map markers are round.
- Borders are 1px, in **line** or **line-2**. Headings h1 and h2 get a 1px rule below them.
- Spacing steps: 4, 8, 12, 16, 24, 32px.
- No drop shadows on page content. Floating layers (hover card, search results, game icons in a title) get one dark shadow so they sit above the page.

## Rules (what keeps it from looking machine-made)

1. No uppercase or letter-spaced labels. Labels are in sentence case.
2. No pill buttons, no rounded cards, no soft glows, no gradients.
3. No slogan headlines. A heading names the thing or states the point.
4. Every number has a unit or a clear label.
5. Tables have borders on every cell, like a wiki table.
6. Game art and logos: only public press-kit art and the game logo. Never copy Games Workshop or Deep Silver text.
7. Every page says: "Fan-made, not associated with Games Workshop, Deep Silver or KING Art."

## Components

- **Infobox**: right-hand box. Blood title bar in serif, then label and value rows split by 1px lines.
- **Left menu**: plain links in text-2. The current page has a 2px brass left border.
- **Segmented buttons**: square, joined by 1px lines. The pressed one is brass with bg-colored text.
- **Game tooltip panel**: the dark in-game style panel (well color, line-2 border) for ability and unit tooltips.
- **Faction marker**: 5px stripe in the faction color on the left edge of a faction row or card.

## Diagrams and charts

### Diagrams (diagram-design skill)

- The skill uses the profile `dow4`. The repo's `.diagram-design` file selects it, and `design/diagram-design-dow4.md` holds it.
- The profile lives on each machine at `~/.diagram-design/profiles/dow4.md`. Before the first diagram in a new session or on a new computer, copy `design/diagram-design-dow4.md` there if it is missing. If this file's colors change, update both copies.
- Ground is page, ink is text, boxes use line-2. The focal box (one or two per diagram) is brass. Blood is for link arrows. Labels are in sentence case, never uppercase or letter-spaced.
- The skill's multi-series palette is the faction colors, in this order: Space Marines, Necrons, Orks, Adeptus Mechanicus, then text-3.

### Charts (dataviz skill)

- Use the colors in this file, not the dataviz skill's default palette (its `references/palette.md`).
- Faction series use the faction colors. A single series uses brass. Gridlines in line. Label lines directly instead of using a legend where possible.
- In the light theme, use the `colors.light` set, including `colors.light.faction`.
