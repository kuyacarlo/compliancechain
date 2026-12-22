---
name: "ComplianceChain — Interlock System"
description: "Nocturnal avionics and hardware logic-analyzer design system for ComplianceChain: pitch-black obsidian surfaces, zero-radius hairline panels, stark white primary actions, electric acid-lime interlocks, and tabular telemetry."
---

## Overview

ComplianceChain is an uncompromising pre-ship compliance evidence gate built like precision avionics and hardware logic analyzers. Zero SaaS fluff, zero decorative gradients—just raw, verifiable deterministic state, versioned timestamps, `accountId` provenance, and unmistakable red/amber/green interlocks.

The visual system is **dark-mode-first**: a pitch-black obsidian ground (`#07080A`) paired with stark pure-white headlines and solid white primary action buttons (`#FFFFFF`), muted steel-grey secondary copy (`#9BA59E`), and a single electric acid-lime signal accent (`#C8FF00`) reserved strictly for active gate interlocks and live verification pulses. Panels are sharp `0px` zero-radius slabs partitioned by crisp `1px` hairline borders and L-shaped HUD corner ticks.

## Brand & Logo

All logo assets live in `assets/`.

| Asset | Use |
| --- | --- |
| `assets/logo.png` | Primary square mark (1024×1024): obsidian `#07080A` ground, white interlocking chevrons, acid-lime `#C8FF00` interlock core. |
| `assets/logo-icon.svg` / `assets/logo-icon.png` | 512×512 app icon for the Forge manifest, module icons, and README. |

- **Construction:** The mark is the complete logo—there is no separate glyph. Pair it with a `ComplianceChain` wordmark lockup set in **Chakra Petch `600`–`700`**, title case, `#F4F6F5` on dark, with `20px` gap at an `88px`-tall mark.
- **Ground:** Use on obsidian/dark panels (`#07080A`–`#1C2026`). On light surfaces place the mark inside a `#07080A` container rather than inverting or recoloring it.
- **Clear space:** Keep at least 25% of the mark width of empty space on all sides; minimum digital mark size `24px`.
- **Don't:** Recolor the chevrons or lime core, add outlines, shadows, gradients, or HUD brackets around the logo, stretch the square, or use the logo as a decorative background texture.
- **Don't:** Substitute the logo's rounded container for UI panel radius—the mark is the only place rounded corners appear; all product surfaces stay `0px`.

## Colors

The palette uses nocturnal obsidian surfaces with stark white primary actions and an electric acid-lime (`#C8FF00`) signal accent. Functional status colors (`error` red for `STALE_SOP` / `SELF_APPROVAL`, `warning` amber for `TWG_PENDING`, `success` green for `MCP_VERIFIED`) are strictly separated from the signal accent so deterministic gate failures never blend into UI chrome.

- **Primary:** Stark white (`#FFFFFF`) for high-contrast primary actions and focus states against obsidian surfaces.
- **Accent:** Electric acid-lime (`#C8FF00`) reserved for active interlock highlights, live TWG indicators, and verified telemetry markers.
- **Surfaces:** Nocturnal obsidian (`#07080A`) with stepped tonal dark panels (`#0E1013`, `#15181C`, `#1C2026`) separated by `1px` hairline borders (`#2A3038`).

```yaml
colors:
  accent: "#C8FF00"
  on-accent: "#07080A"
  success: "#22C55E"
  on-success: "#052E16"
  success-container: "#092916"
  on-success-container: "#86EFAC"
  warning: "#F59E0B"
  on-warning: "#271702"
  warning-container: "#261804"
  on-warning-container: "#FDE68A"
  dark:
    primary: "#FFFFFF"
    on-primary: "#07080A"
    primary-container: "#E2E8F0"
    on-primary-container: "#07080A"
    secondary: "#9BA59E"
    on-secondary: "#07080A"
    secondary-container: "#1C2026"
    on-secondary-container: "#E2E8E5"
    tertiary: "#C8FF00"
    on-tertiary: "#07080A"
    tertiary-container: "#1E2608"
    on-tertiary-container: "#D9FF4D"
    error: "#FF453A"
    on-error: "#242424"
    error-container: "#2D0A0A"
    on-error-container: "#FFB4AB"
    background: "#07080A"
    on-background: "#F4F6F5"
    surface: "#07080A"
    surface-dim: "#040506"
    surface-bright: "#1C2026"
    surface-container-lowest: "#040506"
    surface-container-low: "#0E1013"
    surface-container: "#15181C"
    surface-container-high: "#1C2026"
    surface-container-highest: "#242931"
    on-surface: "#F4F6F5"
    surface-variant: "#1C2026"
    on-surface-variant: "#9BA59E"
    outline: "#4A525D"
    outline-variant: "#262B33"
    inverse-surface: "#F4F6F5"
    inverse-on-surface: "#07080A"
    inverse-primary: "#07080A"
```

## Typography

A razor-sharp technical type system built for mission-control scan speed:
- **Chakra Petch** delivers angular, chamfered geometric-techno display and section headlines.
- **IBM Plex Sans** handles multi-sentence audit agent summaries and remediation instructions with crisp legibility on dark surfaces.
- **IBM Plex Mono** powers tracked uppercase HUD kickers, Jira ticket keys (`REL-2904`), SOP version hashes, `accountIds`, and tabular timestamps (`font-variant-numeric: tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Chakra Petch"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.6px
  display-lg-mobile:
    fontFamily: "Chakra Petch"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Chakra Petch"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Chakra Petch"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Chakra Petch"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "IBM Plex Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "IBM Plex Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.8px
  mono-md:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **12-column Fixed-Max-Width Grid** (`max-width: 1360px`) on desktop with `24px` margins and `16px` gutters, collapsing to a single-column hairline-divided stack on mobile (`<= 390px`). A strict 4px/8px grid governs both internal panel padding and section-level rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Zero drop shadows. Depth is established strictly through **stepped nocturnal tonal planes** (`#07080A` ground, `#0E1013` low panel, `#15181C` active panel) and **crisp 1px hairline borders** (`outline-variant` `#262B33`). Interactive focus and active interlocks use a `1px` stark white or electric acid-lime border highlight.

## Shapes

Hard-edged **0px zero-radius architectural slabs** across all cards, tables, buttons, inputs, and status badges. `full` (`9999px`) is restricted exclusively to `6px` status indicator dots.

```yaml
rounded:
  none: 0px
  xs: 0px
  sm: 0px
  DEFAULT: 0px
  md: 2px
  lg: 2px
  full: 9999px
```

## Motion & Micro-interaction

Mechanical, instantaneous hardware feel: state changes snap in `75ms` (`ease-out`), drawer/panel reveals settle in `160ms` (`cubic-bezier(0.2, 0, 0, 1)`), and exits complete in `100ms`. No soft bounces, no ambient glow pulses. Honour `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 75ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 100ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Telemetry-grade, unvarnished, and deterministic. Name the exact failure, SOP version, and `accountId`—never soften a red-flag block.
- **Capitalisation:** Uppercase monospace for machine codes (`STALE_SOP`, `SELF_APPROVAL`, `MCP_VERIFIED`, `DETERMINISTIC_CHECK`) and HUD kickers; sentence case for body copy and remediation instructions.
- **Terminology:** Always use **Evidence Gate**, **SOP Version**, **TWG Owner**, and **Remediation Task**.
- **Action labels:** Direct imperative commands (`APPROVE REMEDIATION`, `RUN MCP VERIFY`, `BLOCK RELEASE`).
- **Numbers & timestamps:** Strict ISO-8601 UTC (`2026-12-20T21:14:00Z`) and tabular numerals (`tabular-nums`).

## Components

The live Forge panel uses Atlassian UI Kit 2 primitives; apply these token recipes to all custom surfaces, slide decks, demo endcards, and generated artifacts. Every surface is a `0px` slab.

- **Typography**
  - `typography-display`: `display-lg` / `headline-lg`, Chakra Petch `700`, tight negative tracking; mobile drops to `display-lg-mobile`.
  - `typography-body`: `body-lg` / `body-md`, IBM Plex Sans `400`.
  - `typography-label`: `label-lg` / `label-sm`, IBM Plex Mono `500`–`600`, uppercase HUD tracking (`0.4px`–`0.8px`); identifiers and timestamps in `mono-md` with `tabular-nums`.
- **Button**
  - Primary: solid `#FFFFFF` fill, `#07080A` label, `label-lg` uppercase mono, `0px` radius, `1px` `#FFFFFF` border; hover/focus shows a `1px` `#C8FF00` interlock outline.
  - Secondary: `surface-container` `#15181C` fill, `#F4F6F5` text, `1px` `outline-variant` `#262B33`; ghost variant for tertiary navigation.
- **Badge / Interlock**
  - Status badge: `0px` radius, `1px` border in the semantic color, `surface-container-low` fill, mono uppercase code (`STALE_SOP`, `MCP_VERIFIED`), overline `12px`–`16px` padding; `6px` `full` status dot only for live pulses.
  - Never color-only: badge always pairs with the machine code and severity text.
- **Card / Panel**
  - Zero-radius `surface-container-low` (`#0E1013`) slab, `1px` `outline-variant` (`#262B33`), optional L-shaped HUD corner ticks at top-left/bottom-right; header uses `title-md` Chakra Petch and a tracked mono HUD kicker.
  - Active/flagged panel steps to `surface-container` (`#15181C`) with semantic left rule or border.
- **Table**
  - Hairline-divided rows (`1px` `#262B33`), no zebra striping; header cells `label-sm` uppercase mono `#9BA59E`; Jira issue keys and SOP versions in `mono-md` `tabular-nums`; severity column renders `0px` status badges (`error` `#FF453A` for blocking flags, `warning` `#F59E0B` for `TWG_PENDING`, `success` `#22C55E` for verified).
- **Alert / Banner**
  - `0px` slab with `1px` semantic border and `error-container` / `warning-container` / `success-container` fill; cites the deterministic verdict line (`Release gate: FAIL — 7 blocking flag(s)`) in `body-md` with mono counts.

## Do's and Don'ts

- **Do** name the exact deterministic failure, SOP version, and `accountId`—never soften or hide a blocking flag.
- **Do** render machine codes (`STALE_SOP`, `SELF_APPROVAL`, `MCP_VERIFIED`) and timestamps in uppercase IBM Plex Mono with `tabular-nums` and ISO-8601 UTC.
- **Do** keep acid-lime strictly for active interlocks, live TWG indicators, and verified markers; use semantic red/amber/green containers for pass/fail.
- **Do** keep every UI surface, button, table, and badge at `0px` radius; `full` is only for `6px` status dots.
- **Don't** add drop shadows, decorative gradients, rounded SaaS cards, ambient glows, or soft bounce motion.
- **Don't** let the LLM re-decide pass/fail or auto-create remediation tasks; remediation tasks are proposed and human-approved.
- **Don't** recolor the logo, add HUD brackets around it, or place the square mark on light surfaces without its obsidian container.
