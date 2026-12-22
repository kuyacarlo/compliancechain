# Demo handoff — ComplianceChain

**Status:** prod v2.9.0 deployed + installed + seeded on one-atlas-wywx (2026-12-16, 100 tests green). v1 silent sample cut exists (`demo/video/compliancechain-demo-v1.mp4`, 27.2s, uncommitted). Remaining: final cut + narration + full-video assembly.

**Category:** Apps for Specialized Industries. Site: `https://one-atlas-wywx.atlassian.net` (shared with siblings).

## What the video must show (from docs/PRD.md "Demo path")

Seed → open release ticket → **stale-SOP + self-approval flags** (red) → audit agent summary → approve remediation task → MCP `verify` returns gaps. Target: same ~20–25s narrated cut format as DecisionGuard, user narrates.

## Eval gates

`~/projects/codegeist-2026/docs/DEMO-EVAL.md` — G1 app-live → G2 capture → G3 edit → G4 artifacts. Auto-fail list applies. Demo is DONE only when all gates pass.

## Pipeline (proven on DecisionGuard — copy the recipe, don't reinvent)

1. **Capture:** Playwright `recordVideo`, headless chromium, `storageState` auth. Canonical example: `~/projects/codegeist-2026/demo/browser/record-demo12.mjs` (DecisionGuard take) + `projects/decisionguard/demo/pipeline/README.md` (full edit recipe + feedback log).
2. **Auth:** reuse `~/projects/codegeist-2026/demo/browser/.auth/jira-user.json` if still valid (Atlassian SSO ~days–weeks); else re-login once and save new storageState. Same browser/profile works for Confluence pages too.
3. **Site prep before recording:** `forge deploy` + `forge install` (HITL: forge login first) → open app → **Seed Demo Context** → let it finish (<90s claim — verify on camera or pre-seed).
4. **Edit:** see DecisionGuard README — 1440×810 native crop on `#0d0e12` canvas, 1.0× real-time, amber `#fbbf24` underline highlights with geq fades, real end states only, logo endcard (make a ComplianceChain logo first — see `projects/decisionguard/assets/logo.svg` for the pattern).

## User feedback rules (hard-won, Dec 15)

- Silent cuts + narration outline only — user records voice. No TTS.
- 16:9, native res, never upscale. No retiming/slow-mo. No window chrome, no opening slate.
- Highlights = amber underline bars, never boxes/washes.
- Trim layout shifts (pixel-diff), show real click→result.
- Deliverables go in `demo/video/` (uncommitted) + `demo/PITCH-OUTLINE.md`.

## Watch for

- This app's panel is on **release tickets/epic** — pick the seeded ticket that shows BOTH flag types if possible; one flag is weaker.
- Self-approval flag needs the seeded self-approved ticket visible — check seed data first (`docs/PRD.md` seed list).
- MCP beat is optional; if included, asciinema terminal capture per `docs/DEMO-PIPELINE.md`.
- ComplianceChain has no logo yet — commission one before the endcard.
