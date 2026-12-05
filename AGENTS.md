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

Use **poteto-mode** (`/home/kaoru/.agents/skills/poteto-mode/SKILL.md`) for build work. Goat workflows in `winning-hackathon-manual.md` (root): docs are shared memory, QA > dev.

## Handoff state (2026-12-06)

- **Done:** skeleton docs (PRD, CONSTRAINTS, ROADMAP, SUBMISSION).
- **Blocked on:** activation ~Dec 10–12, after DecisionGuard MVP proves the Forge/TWG patterns; shares site + login (no new HITL).
- **Next action when activated:** scaffold manifest (Jira/JSM panel + rovo modules), deterministic checks first (stale-SOP via page version timestamps, self-approval via accountId).
- **Schedule:** MVP ~Dec 14 · submission ~Dec 17–18 · hard freeze Dec 19.
