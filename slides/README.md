# CodeGeist 2026 — Pitch Decks

Three Marp pitch decks, one per CodeGeist 2026 submission category. Each deck is
built from its project's design system in `projects/<name>/DESIGN.md`, uses
the project's real logo and live product captures, and is 12 slides (16:9,
1280×720). Each deck is a sparse, narrator-led billboard pitch modeled on the
reference winning deck: title card → thesis → main problem → problem list →
title card → one equation (solution) → live product
starting point (value, done by 0:30) → how it works → Rovo agent → stats and
proposed impact → callback closing → logo. Business sell first, 30s external demo video after the
live-product slide, then one minute of implementation for the technical audience.

| Deck | Category | Theme identity | Source |
|---|---|---|---|
| `decisionguard-pitch-deck.md` | Apps for Software Teams | Dark zinc `#09090B` + electric indigo `#818CF8`; DM Sans + JetBrains Mono | `projects/decisionguard/DESIGN.md` |
| `compliancechain-pitch-deck.md` | Apps for Specialized Industries | Obsidian `#07080A` + acid-lime `#C8FF00`; Chakra Petch + IBM Plex; zero-radius slabs, HUD ticks | `projects/compliancechain/DESIGN.md` |
| `dealblocker-pitch-deck.md` | Apps for Business Teams | Daylight `#F7F9FB` + cobalt `#0037B0` + sky `#006398`; Plus Jakarta Sans + JetBrains Mono | `projects/dealblocker/DESIGN.md` |

`PITCH-SCRIPT.md` is the single canonical pitch script and cue-card set for all
three decks: per-product 2:00 cue cards, the 30s demo video slot, impromptu and
60-second cuts, and claim guardrails.

## Layout

```
slides/
  <name>-pitch-deck.md        Marp source (the deck)
  export/<name>/slides/       12 labeled 1280x720 PNGs (01-title-card.png ... 12-logo.png)
  export/<name>/demo/         30s demo video (<name>-demo-30s.mp4)
  export/PITCH-SCRIPT.md      copy of the cue cards & script
  themes/<name>.css           per-deck Marp theme + @font-face rules
  assets/fonts/               woff2 subsets from Google Fonts (latin)
  assets/logos/               cleaned logo assets (transparent/cropped)
  assets/img/                 live product captures (cropped to remove gallery bars)
  build.sh                    build all three decks
  preview.py                  optional 1280x720 PNG export per slide via Playwright
```

## Build

```bash
bash slides/build.sh              # markdown -> HTML (temporary, delete after PNG export)
python3 slides/preview.py <dir>   # export 1280x720 PNGs per slide via Playwright
```

Built HTML is not kept; the deliverable is `slides/export/` (slide PNGs + 30s demo
videos + script).

`marp` lives at `~/.local/share/pnpm/bin/marp` in this environment; the script adds
`~/.local/share/pnpm` to `PATH`. Decks use `--allow-local-files` so local fonts,
logos, and screenshots load; keep `assets/` next to the HTML files when sharing.
Marp's direct PDF/image export fails in this sandbox with
`net::ERR_FILE_NOT_FOUND` on its temp file; use `preview.py` for pixel previews
and print to PDF from the browser if needed.

## Assets provenance

- **Logos** — extracted from each project's `assets/logo*` sources to transparent PNG/SVG:
  - `decisionguard-lockup.png` (from `decisionguard_logo.jpeg`, cropped to
    content, background keyed out; brand-lockup content 1034×214).
  - `decisionguard-mark.png` — icon-only mark extracted from `decisionguard-logo.png`
    (Dec 22, 1024² dark-bg logo; mark keyed to transparency, 453×453).
  - `decisionguard-lockup-light.png` — light-background variant from
    `decisionguard_logo_gate_brackets.jpeg` (kept for light surfaces).
  - `compliancechain-mark.png` — from `compliancechain_logo.jpeg` (icon mark is
    the whole logo; the deck pairs it with a Chakra Petch wordmark lockup).
  - `dealblocker-icon.svg` — copy of `projects/dealblocker/assets/logo.svg` (icon-only
    squircle mark; the deck pairs it with a Plus Jakarta Sans wordmark lockup).
- **Screenshots** — `projects/<project>/assets/gallery/02-panel-flagged.png`,
  `03-panel-clean.png`, `04-rovo-agent.png` (1500×1000 gallery captures),
  cropped to the product window to exclude the gallery caption bar.
- **Fonts** — latin woff2 subsets from Google Fonts in `assets/fonts/`:
  `DMSans.woff2`, `PlusJakartaSans.woff2`, `JetBrainsMono.woff2`,
  `IBMPlexSans.woff2` (variable), plus `ChakraPetch-{500,600,700}.woff2` and
  `IBMPlexMono-{400,500,600,700}.woff2`.
