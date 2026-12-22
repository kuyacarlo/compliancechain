# CONSTRAINTS (shared) — all CodeGeist 2026 projects

Binding guardrails for every app in `projects/`. Each project's own `docs/CONSTRAINTS.md` adds product-specific limits on top. If a task conflicts with these, the task is wrong.
Last updated: 2026-12-06.

## Scope constraints (all projects)

1. **Max 3 features per app.** Quality over quantity — judges score Design and Implementation at 20% each; breadth is a liability.
2. **No new system of record.** Forge Storage holds app state only. Canonical data stays in Jira/Confluence.
3. **No codebase access.** No repo indexing, no Bitbucket module, no source parsing — across ALL projects.
4. **LLM never writes without human confirm.** Agents draft; every write needs an explicit approve action. Deterministic checks (accountId, timestamps, labels, versions) for anything authz/compliance-flavored — never LLM judgment.
5. **TWG is an accelerator, not a dependency.** Every graph-backed feature needs a working Jira/Confluence REST fallback.

## Technical constraints (all projects)

6. **Forge UI Kit 2 only** (`render: native`). Custom UI only with documented proof UI Kit can't do it.
7. **`api.asUser()` everywhere** for user-facing reads. Permission-filtering is a feature we demo.
8. **One provisioned demo site** (`forge site provision`, 90-day, Rovo Enterprise) hosts all apps. Never build against free `*-dev` sites.
9. **Forbidden:** `rovo:agentConnector`, Forge LLM APIs (not credited, no bonus).
10. **One Forge app per project directory**; siblings share the site, never share code.

## Time constraints (hard dates, PHT — all projects)

| Date | Gate |
|---|---|
| Dec 8 EOD | DecisionGuard TWG validation checkpoint |
| Dec 10–12 | Project 2 (ComplianceChain) activates |
| Dec 13+ | Project 3 (DealBlocker) activates |
| Dec 15 | First Devpost submission checkpoint (DecisionGuard) |
| Dec 17–18 | Subsequent submissions as ready |
| **Dec 19** | **Hard freeze — no code after this, all projects** |
| Dec 20–21 | Videos, writeups, final submits |
| Dec 22 12:00 PT | Official deadline — do not use |

## Written kill criteria (shared)

- **TWG dead on demo site?** → REST-only mode permanently, drop TWG bonus claim. Max 1 extra day of debugging.
- **MVP not demoable end-to-end at its freeze?** → cut to smallest working loop. The seed button is never cut — it IS the demo.
- **`rovo:mcp` not callable externally at checkpoint?** → drop MCP bonus claim, keep agent+panel.
- **No submission by Dec 15?** → submission is the deliverable; polish stops until a Devpost entry exists.
- **Dec 19: anything not working is deleted or hidden**, not shipped broken. Judges install and test.

## Quality bar (all projects)

- Fresh-site install → seed → full workflow <90s, no instructions beyond Devpost text.
- Every on-screen claim traceable to a source object. Zero fabricated rationale.
- Empty, permission-denied, partial-TWG states designed, not defaulted.
- Lint clean; no debug logging left in resolvers.

## HITL (human-required) — agents flag, never fake

- `forge login` (once — shared across all projects)
- `forge site provision` (once — shared)
- Org-admin consent for TWG scopes on install
- `rovo:mcp` external-access admin toggle (per app, if MCP path survives)
- Devpost account + each submission click
- YouTube uploads (public videos)
- Marketplace/vendor registration (deprioritized)
