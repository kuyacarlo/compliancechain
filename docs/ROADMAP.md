# ROADMAP — ComplianceChain (project 2 of 3)

Status 2026-12-20: **Submission-ready (pending HITL)** — prod `v2.10.0` live + seeded on `one-atlas-wywx` (`TWG: reachable` + `TWG owners: JC Santos` verified on `CLSD-10` FAIL & `CLSD-14` PASS), `101/101` unit tests green, 5 unclipped 3:2 gallery PNGs verified, silent `1920×1080` `compliancechain-demo-v2.mp4` (`31.13s`) rendered + verified. Remaining work is strictly HITL (user voiceover, public YouTube upload, Devpost share link & checkboxes). Tiers below are historical plan; shared dates in `/docs/CONSTRAINTS.md`.

## Tier 0 — Foundation (activate ~Dec 10–12)

- Reuse provisioned site + forge login (shared, no new HITL)
- Manifest: Jira issue/project panel + rovo:agent/action/skill/mcp
- TWG queries for WorkItem↔ConfluencePage↔User edges (reuse DecisionGuard learnings)
- REST fallback path
- Seed script v1 (policy v1/v2, release epic, flagged tickets)

## Tier 1 — MVP (~Dec 14 freeze)

- Evidence Chain Inspector panel (stale SOP + self-approval flags)
- Seed button → full flag demo <90s
- Empty/permission states

## Tier 2 — v1 (Dec 15–19)

- Rovo Audit Readiness Agent + one template
- `verify_release_evidence` MCP tool
- Human-approved remediation task creation
- Demo recording via shared `docs/DEMO-PIPELINE.md`
- Devpost submission (staggered slot — see root SUBMISSION strategy)

## Tier 3 — Future

- More audit templates, JSM release integration, Marketplace listing
