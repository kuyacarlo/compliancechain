# AGENTS.md — ComplianceChain (project 2 of 3)

Forge app: **pre-ship compliance evidence gate** — flags stale SOPs/self-approvals on release tickets via Teamwork Graph + deterministic checks, Rovo audit agent, MCP release-evidence gate.
Category: **Apps for Specialized Industries**. Second entry — activates after DecisionGuard MVP.

## Read order

1. `/docs/CONSTRAINTS.md` (shared root) — guardrails, kill criteria, HITL
2. `docs/CONSTRAINTS.md` — project limits
3. `docs/ROADMAP.md` — tiers
4. `docs/PRD.md` — problem, scope, demo path

## Shared resources

- `docs/REQUIREMENTS.md`, `docs/FORGE-VERIFY.md`, `docs/ENVIRONMENT.md`, `docs/DEMO-PIPELINE.md` (repo root `docs/`)
- Sibling projects: `projects/decisionguard/`, `projects/dealblocker/` — reuse patterns, don't share code

## Project rules

- Max 3 features; compliance pass/fail is deterministic (accountId/timestamps/labels), LLM summarizes only.
- pnpm only; PATH prefix for Forge commands per `docs/ENVIRONMENT.md`.
- HITL items flagged to human.

## Workflow

Use **poteto-mode** (`/home/kaoru/.agents/skills/poteto-mode/SKILL.md`) for build work. Goat workflows in monorepo-root `references/winning-hackathon-manual.md`: docs are shared memory, QA > dev.

## Handoff state (2026-12-20 — submission-ready pending HITL)

- **Prod live:** `v2.10.0` deployed + installed on `https://one-atlas-wywx.atlassian.net` (`app.id`: `ari:cloud:ecosystem::app/3d0c95b6-076e-4164-a53d-70512e6f889c`). Zero `DEV` badge. `forge lint`: 0 errors (1 deprecated storage warning in seeder, non-blocking).
- **Tests:** `pnpm test` (`node --test test/*.test.mjs`) — **101/101 unit tests pass**.
- **Live evidence verified (Dec 20):**
  - **`TWG: reachable`** AND **`TWG owners: JC Santos`** live on both `CLSD-10` and `CLSD-14`.
  - `CLSD-10` (cleaned realistic Q4 change-control description, zero `"Task fallback"`): `Release gate: FAIL — 7 blocking flag(s)`, clean UTC timestamps, `JC Santos (63e478…8566)`.
  - `CLSD-14`: genuine green **`Release gate: PASS`** (`1 issue(s) audited · 0 flag(s) · TWG: reachable`, `TWG owners: JC Santos`).
  - Live Rovo Chat (`Audit Readiness Agent`): invoked `audit-readiness` skill + `get-release-evidence` tool and rendered cited `Audit Verdict: FAIL` table.
- **Gallery QA (Dec 20):** all 5 curated 3:2 (`1500×1000`) PNGs in `assets/gallery/` verified clean, unclipped, zero `DEV` badge (`02-panel-flagged.png`, `03-panel-clean.png`, `04-rovo-agent.png` regenerated via `demo/pipeline/build-gallery-v2.mjs` to fix horizontal clipping).
- **Demo video (`v2`, Dec 20):** `demo/video/compliancechain-demo-v2.mp4` (`1920×1080`, H.264 `yuv420p`, `30fps`, `31.13s`, `2.4 MB`, silent, uncommitted per G5) — recorded with `demo/pipeline/record-v2.mjs`, composed with `demo/pipeline/compose-v2.sh`. Narration cue sheet: `demo/PITCH-OUTLINE.md`. Gates: `demo/EVAL.md`.
- **Remaining HITL:** user voiceover + public YouTube upload, Developer Console install share link, Devpost eligibility checkboxes, optional external `rovo:mcp` opt-in in Connected Apps.
- **Deadline:** submit by Dec 21 PHT (official Dec 22 12:00 PT).
