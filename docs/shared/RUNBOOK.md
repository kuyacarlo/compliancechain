# RUNBOOK — end-to-end setup & delivery checklist

Everything required from today (Dec 6) to all 3 submissions (~Dec 21). Owner: **[H]** = human required, **[A]** = agent-doable. Dependencies noted; work top to bottom.

## Phase 0 — Accounts & environment (DO FIRST, blocks everything)

| # | Task | Owner | Notes |
|---|---|---|---|
| 0.1 | Atlassian account at id.atlassian.com | [H] | Any email works for the provisioned site |
| 0.2 | Create API token (id.atlassian.com → Security → API tokens) | [H] | CodeGeist resources page walks through it |
| 0.3 | `forge login` (email + token) | [H] | Interactive; agents cannot do this |
| 0.4 | `forge site provision` | [A] after 0.3 | 90-day site: Jira+Confluence+JSM+Rovo Enterprise+seeded data. One site hosts ALL 3 apps |
| 0.5 | Verify Rovo Chat loads on site | [H] quick check | Day-1 kill-risk check; fallback = own-domain + Standard trial |
| 0.6 | PATH fix: linuxbrew node first | [H] once | `export PATH="/home/linuxbrew/.linuxbrew/bin:$PATH"` in shell rc |
| 0.7 | Devpost account | [H] | Anytime before Dec 15 |
| 0.8 | YouTube account | [H] | Have it; videos must be PUBLIC |
| 0.9 | GitHub: decide repo strategy | [H] decide | See below |

**Repo strategy decision needed:** Devpost "Try it out" wants public code links. Options:
- **A (recommended):** one public repo per project (`decisionguard`, `compliancechain`, `dealblocker`) — matches Carlos/Axon pattern, cleanest judge experience. Docs monorepo (`codegeist-2026`) stays private/local.
- **B:** single public monorepo with `projects/*` — simpler, but mixes 3 apps + docs.
- gh CLI is authed as `kuyacarlo` — repo creation is agent-doable once decided.

## Phase 1 — DecisionGuard (P1, Software Teams)

| # | Task | Owner | When |
|---|---|---|---|
| 1.1 | `forge create` scaffold inside `projects/decisionguard/` (manifest: jira:issuePanel `render: native`, action modules, rovo:agent/skill/mcp, TWG scopes per FORGE-VERIFY) | [A] | After 0.3–0.4 |
| 1.2 | TWG spike: curated queries for ADR↔issue edges; confirm scopes return data | [A] | Dec 7–8 — **kill checkpoint Dec 8 EOD** |
| 1.3 | REST fallback path (Jira links + Confluence search) | [A] | Parallel |
| 1.4 | Issue-panel Decision Ledger UI (UI Kit 2) | [A] | Dec 8–10 |
| 1.5 | Seed Demo Context function (idempotent, label `decisionguard-demo`) | [A] | P0 — week 1 |
| 1.6 | rovo:agent + actions + skill playbook | [A] | Dec 11–13 |
| 1.7 | rovo:mcp tools + external-access admin toggle | [A]+[H toggle] | Dec 14–16 — **checkpoint Dec 13** |
| 1.8 | `forge deploy` + `forge install --demo-site` | [A] | Iterative |
| 1.9 | Fresh-site install test + permission tests | [A]+[H verify] | Dec 17–19 |
| 1.10 | Demo video via `docs/DEMO-PIPELINE.md` | [A] record, [H] voice/music taste | Dec 18–20 |
| 1.11 | Devpost submission #1 | [H] | **Dec 15 checkpoint**, final by Dec 21 |

## Phase 2 — ComplianceChain (P2, Specialized Industries)

Activates ~Dec 10–12. Reuses: site, login, forge CLI, TWG learnings, demo pipeline, submission templates.

| # | Task | Owner | When |
|---|---|---|---|
| 2.1 | Scaffold manifest (Jira/JSM panel + rovo modules) | [A] | Dec 10–12 |
| 2.2 | Deterministic checks: stale-SOP (page version ts) + self-approval (accountId) | [A] | Dec 12–15 |
| 2.3 | Evidence Chain Inspector panel + seeder | [A] | Dec 13–16 |
| 2.4 | Rovo audit agent + `verify_release_evidence` MCP | [A] | Dec 15–18 |
| 2.5 | Demo video + Devpost submission #2 | [A]+[H] | ~Dec 17–19 |

## Phase 3 — DealBlocker Radar (P3, Business Teams)

Activates ~Dec 13+. Same reuse story + JSM scopes (verify in FORGE-VERIFY; fall back to Jira panel per kill criteria).

| # | Task | Owner | When |
|---|---|---|---|
| 3.1 | Scaffold + JSM panel manifest | [A] | Dec 13–15 |
| 3.2 | Stall detection (>48h) + precedent ranking (TWG/REST) | [A] | Dec 14–17 |
| 3.3 | Precedent Card + seeder corpus (6 resolved + 2 policy + 1 stalled) | [A] | Dec 15–18 |
| 3.4 | Rovo agent + `find_precedent` MCP | [A] | Dec 16–19 |
| 3.5 | Demo video + Devpost submission #3 | [A]+[H] | ~Dec 19–21 |

## Phase 4 — Submission logistics (per project, ~45 min human each)

- [ ] Install link via Forge "start sharing your app" flow [H — developer console]
- [ ] App ID from Developer Console [A can fetch, H confirms]
- [ ] YouTube public upload [H]
- [ ] Devpost form: story (template ready), tags (ready), links, media (shot list ready), final-page answers (ready in each SUBMISSION.md)
- [ ] Eligibility checkboxes [H confirm ×3]

## Known gaps / risks (end-to-end view)

1. **forge login is the single hard blocker** — everything downstream is scripted. Do it first.
2. **Repo strategy undecided** (Phase 0.9) — needed before "Try it out" links exist; not blocking builds.
3. **JSM scopes unverified for P3** — FORGE-VERIFY covers Jira/Confluence/TWG; JSM-specific scopes need a check during P3 Tier 0 (fallback documented in its CONSTRAINTS).
4. **Video is ×3 now** — pipeline is scripted but each needs a record+QA pass (~1–2h human each). Budget Dec 18–21 carefully; P3 video is the most at-risk.
5. **Org-admin consent** needed per app install for TWG — on the provisioned site you're admin, so it's a click, not a blocker.
6. **Demo site 90-day expiry** — plenty (expires ~Mar 2027), but don't provision early and forget.
7. **Submission stagger**: P1 Dec 15 → P2 ~Dec 17 → P3 ~Dec 19 leaves buffer to Dec 21. If P1 slips, submissions compress — P3 is the most cut-able (lowest research score, latest activation).
