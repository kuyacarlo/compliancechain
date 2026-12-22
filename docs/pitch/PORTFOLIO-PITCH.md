# CodeGeist 2026 — Solo Portfolio Pitch

Three Forge apps, one per category, built as a solo entry to CodeGeist 2026.

**Site**: https://one-atlas-wywx.atlassian.net (Rovo demo site, expires 2027-03-05)
**Prize structure**: 1 Grand Prize + 1 Bonus Prize per submission. Three apps = three shots.

## Project 1: DecisionGuard (Primary)

**Category**: Apps for Software Teams

**Problem**: Software teams ship work that contradicts prior decisions because decisions live in Confluence ADRs while execution happens in Jira. AI coding agents make it worse by never seeing the ADR.

**Features (3 max, MVP freeze Dec 10)**:
1. **Issue-panel Decision Ledger** — TWG-first + REST fallback. Shows ADRs, owners, contradiction flags.
2. **Rovo decision-archaeologist agent** — `rovo:agent` + `rovo:skill` + `rovo:action`. Answers "why?" with citations. Human-approved writes only.
3. **Coding-agent drift gate** — `rovo:mcp` exposes `get_decision_context` and `check_decision_conflict` for Cursor/Claude.

**Status**: ✅ Scaffolded and deployed. App ID: `ari:cloud:ecosystem::app/cc0353fc-a604-4453-a7bd-2cad46c6f237`. TWG spike Dec 8.

**Bonus**: Best Agents, Best MCP, Best TWG Integration

---

## Project 2: ComplianceChain (Activates ~Dec 10–12)

**Category**: Apps for Specialized Industries

**Problem**: Regulated teams stall before release because compliance validity is a cross-object graph invariant (work item + current policy version + independent reviewer), while Jira only enforces local field rules.

**Features (3 max)**:
1. **Evidence Chain Inspector** — JSM panel. TWG traversal flags stale SOPs and self-approvals.
2. **Rovo Audit Readiness Agent** — Audits release tickets against templates (SOC2, MedTech). Generates Traceability Summary.
3. **Pre-Release MCP Gate** — `verify_release_evidence(releaseRef)` for release scripts.

**Status**: ✅ Scaffolded and deployed. App ID: `ari:cloud:ecosystem::app/3d0c95b6-076e-4164-a53d-70512e6f889c`. Activates after DecisionGuard MVP.

**Bonus**: Best Agents, Best MCP, Best TWG Integration

---

## Project 3: DealBlocker Radar (Activates ~Dec 13+)

**Category**: Apps for Business Teams

**Problem**: Sales/legal/security requests stall because teams don't realize someone already answered the same question months ago in another ticket or policy page.

**Features (3 max)**:
1. **Precedent & Stall Card** — JSM panel. Flags requests stalled >48h, ranks similar past decisions via TWG.
2. **Rovo Precedent & Handoff Agent** — Summarizes prior rulings, identifies SME, drafts approval brief for human review.
3. **Deal-Desk MCP Tool** — `find_precedent` / `get_stall_signals` over rovo:mcp for Claude Desktop.

**Status**: ✅ Scaffolded and deployed. App ID: `ari:cloud:ecosystem::app/5eccb300-374b-44ee-b687-2e6944c0235c`. Activates ~Dec 13.

**Bonus**: Best Agents, Best MCP, Best TWG Integration

---

## Combined Value Proposition

- **Three categories, three bonus pools**: Stacking Best Agents ($1,500) + Best MCP ($1,500) + Best TWG ($1,500) across three submissions = up to $4,500 in bonus prizes + Grand Prize contention.
- **Shared moat**: All three solve the organizational context gap — decisions/evidence/precedents in disconnected Atlassian tools become visible/enforceable when AI agents enter the loop.
- **Shared platform**: All are Forge apps (serverless, UI Kit 2, Functions + Storage), TWG-first + REST fallback, `asUser()` permission-aware, rovo:mcp for external agents.
- **Risk mitigation**: TWG fallback to REST; if rovo:mcp can't be external, agent+panel still demos; independent submission slots.

**Schedule**:
- Dec 8 EOD: TWG validation checkpoint
- Dec 10: DecisionGuard MVP freeze
- Dec 10–12: ComplianceChain activates
- Dec 13+: DealBlocker Radar activates
- Dec 15: First Devpost submission (DecisionGuard)
- Dec 17–18: ComplianceChain submission
- Dec 19–21: DealBlocker submission
- Dec 22 12:00 PT: Official deadline

**Judging criteria**: Functionality (40%) — each solves a real coordination failure. Design (20%) — UI Kit panels, permission-aware, citations trace to source. Innovation (20%) — combining TWG + Rovo + MCP in one serverless app. Bonus stacking = 9 entry points across 3 submissions.
