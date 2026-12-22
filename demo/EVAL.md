# EVAL — ComplianceChain demo video acceptance gates

Specialized version of `~/projects/codegeist-2026/docs/DEMO-EVAL.md` (G1–G4 structure, taste gates). Derived from `docs/PRD.md` demo path, `docs/SUBMISSION.md` testing steps, `manifest.yml` modules, and DecisionGuard feedback log. A demo is DONE only when every gate passes.

**App under test:** Evidence Chain Inspector (`jira:issuePanel`, key `evidence-chain-inspector`) + Audit Readiness Agent (`rovo:agent` `audit-readiness-agent`) + MCP gate (`rovo:mcp` `release-evidence-gate`, tools `get-release-evidence`, `verify-release-evidence`) + Forge actions `get-release-evidence`, `verify-release-evidence`, `propose-remediation-task` (all `asUser`).

## G1 — App works live (verified 2026-12-20)

- [x] `forge lint` clean on `manifest.yml` — 0 errors (1 deprecated storage warning in seeder, non-blocking) verified 2026-12-20
- [x] `forge deploy --non-interactive` succeeds **as user `kaoru`** — production `v2.10.0` deployed (`ari:cloud:ecosystem::app/3d0c95b6-076e-4164-a53d-70512e6f889c`)
- [x] Production install current on `https://one-atlas-wywx.atlassian.net` (`v2.10.0`, zero `DEV` badge)
- [x] Panel renders; Seed click → `Demo context ready — Created epic CLSD-10 with 3 flagged tickets`; re-click → `Already seeded — epic CLSD-10` (verified Dec 16)
- [x] `CLSD-10` cleaned description (realistic Q4 change-control text, zero `"Task fallback"`), shows `Release gate: FAIL — 7 blocking flag(s)`, **`TWG: reachable`**, **`TWG owners: JC Santos`**, clean UTC timestamps, and `JC Santos (63e478…8566)` — verified 2026-12-20 in `demo/shots/gallery-flagged.png`, `clsd10-twg-owners-v2.png`, and `compliancechain-demo-v2.mp4`
- [x] Flag evidence column cites SOP title/version/timestamps and accountId — visible in panel and Rovo table
- [x] Clean-state check: `CLSD-14` shows genuine green **`Release gate: PASS`** (`1 issue(s) audited · 0 flag(s) · TWG: reachable`, `No compliance flags on this evidence chain.`, **`TWG owners: JC Santos`**) — verified 2026-12-20 in `demo/shots/gallery-clean-v2.png` and `compliancechain-demo-v2.mp4`
- [x] No `DEV` badge — production install, verified across all 2026-12-20 screenshots and video frames
- [x] `pnpm test` green — **101/101 unit tests pass** verified 2026-12-20

## G2 — Capture (`demo/pipeline/record-v2.mjs`, 2026-12-20)

- [x] Playwright `recordVideo` native `1920×1080` takes exist (`demo/video/raw-v2-part1.webm`, `raw-v2-part2.webm`, `beats-v2.json`) — zero grey/dark border matte (verified Mode B `viewport: 1920×1080` + `zoom: 1.25` after catching Mode A `deviceScaleFactor: 1.5` grey matte!)
- [x] Auth via `storageState` (`demo/browser/.auth/jira-user.json`) — session shows logged-in user, NOT login page
- [x] Every scripted action REAL: real click on **`Ask Audit Agent`** → turns `Opening…` → Rovo opens → real `Invoking tool: Read skills for agents` + `Invoking tool: Get release evidence` → cited `Audit Verdict: FAIL` table
- [x] Layout-shift & dead-time trimming: sidebar collapsed, Rovo drawer closed before panel beats, promo cards dismissed, long Rovo thinking pause cleanly trimmed via `ffmpeg` concat (`demo/pipeline/compose-v2.sh`)
- [x] Zero fake glowing cursor dot (removed completely — no `#demo-cursor` injection in `record-v2.mjs`)
- [ ] Optional MCP beat: asciinema capture of `verify-release-evidence` call NOT included in `v2` (external `rovo:mcp` opt-in is HITL) — `PITCH-OUTLINE.md` explicitly warns narrator NOT to claim MCP terminal footage

## G3 — Demo beats: pass/fail checkpoints (`compliancechain-demo-v2.mp4`)

| # | Beat | Pass condition | Status & Evidence |
|---|------|----------------|-------------------|
| B1 | `CLSD-10` → flags appear | Cold open on clean Q4 description + `Release gate: FAIL — 7 blocking flag(s)` + `stale-sop` + `self-approval` rows | PASS (`0:00.0–0:07.1`) |
| B2 | Stale-SOP flag cited | Evidence column cites SOP v2, UTC timestamps, ticket creation time | PASS (`0:03.1–0:12.1`) |
| B3 | Self-approval flag cited | `self-approval` lozenge with `JC Santos (63e478…8566)` separation-of-duties evidence | PASS (`0:03.1–0:12.1`) |
| B4 | Deterministic verdict + TWG | `Release gate: FAIL — 7 blocking flag(s)`, `TWG: reachable`, `TWG owners: JC Santos`, disclaimer visible | PASS (`0:03.1–0:12.1`) |
| B5 | Audit agent summary | Real click on `Ask Audit Agent` → Rovo invokes skill + `get-release-evidence` tool → renders cited `Audit Verdict: FAIL` table | PASS (`0:10.0–0:23.6`) |
| B6 | Human-approved remediation | Optional in cut — not recorded in `v2` (agent explicitly instructed to propose only for human approval) | Deferred (not claimed in `PITCH-OUTLINE.md`) |
| B7 | Clean-state PASS proof | `CLSD-14` genuine green `Release gate: PASS`, `TWG: reachable`, `TWG owners: JC Santos` | PASS (`0:23.6–0:28.6`) |
| B8 | MCP verify returns gaps | Optional — not recorded (external MCP opt-in HITL) | Not included (not claimed in `PITCH-OUTLINE.md`) |

## G4 — Edit & visual quality (`compliancechain-demo-v2.mp4`)

- [x] **Silent cut** (`0` audio streams) + `demo/PITCH-OUTLINE.md` narration cues — NO TTS
- [x] **Native `1920×1080`, `h264`, `yuv420p`, `30fps`** — verified via `ffprobe` (`31.13s`, `2.4 MB`), zero dark/grey border matte
- [x] **1.0× real-time** — no slow-mo/retiming
- [x] Real click→result states only; trimmed Rovo thinking pause cleanly
- [x] Ends on crisp **2.5s `logo-full-1120.png` fade-in/out endcard** on `#0d0e12` (`0:28.6–0:31.1`, visually verified non-blank)
- [x] Zero title cards mid-demo; zero `DEV` badge; zero promo cards
- [x] Duration **31.13s** (tight, breathable, well under 3:00 Devpost cap)
- [x] Gallery QA: all 5 curated 3:2 (`1500×1000`) PNGs inspected at high resolution; regenerated `02-panel-flagged.png`, `03-panel-clean.png`, and `04-rovo-agent.png` via `demo/pipeline/build-gallery-v2.mjs` to eliminate left/right edge clipping (verified zero clipping, zero overlap, zero `DEV` badge)

## G5 — Handoff artifacts

- [x] `demo/video/compliancechain-demo-v2.mp4` — **uncommitted** (gitignored)
- [x] `demo/PITCH-OUTLINE.md` — exact timestamps matching `v2` (`31.13s`)
- [x] Reproducible scripts: `demo/pipeline/record-v2.mjs`, `demo/pipeline/compose-v2.sh`, `demo/pipeline/build-gallery-v2.mjs`
- [x] Docs reconciled: `AGENTS.md`, `docs/ROADMAP.md`, `docs/SUBMISSION.md` (fixed `04-rovo-agent.png` filename)
- [ ] HITL remaining: record user voiceover onto `v2`, upload public YouTube URL to Devpost, Developer Console share link, eligibility checkboxes, external MCP opt-in (if desired)

## Auto-fail check

- Zero bare assertions without citations: PASS
- Zero LLM deciding pass/fail: PASS (`Invoking tool: Get release evidence` visible live in Rovo!)
- Zero mocked/faked UI, TTS, blur, slow-mo, login page, `DEV` badge, or promo card: PASS
