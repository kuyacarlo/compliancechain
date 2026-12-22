# SUBMISSION — ComplianceChain (Devpost paste-ready, project 2 of 3)

Status: DRAFT READY — mirrors the Devpost form field-for-field. Only HITL fields (install share link, YouTube URL, eligibility checkboxes) remain.

---

## General info

### Project name

ComplianceChain

### Elevator pitch

> Your release is done — but can you prove it still matches the rules? ComplianceChain checks every ticket against current SOPs and independent review before ship.

---

## Project Story — About the project

```markdown
## Inspiration

Regulated teams stall right before release because compliance validity is a cross-object invariant: the work item, the current published SOP version, and an independent reviewer. Jira enforces local field rules on one issue at a time, so evidence gets assembled manually days before ship — letting stale SOP links and self-approvals slip through.

## What it does

ComplianceChain adds an **Evidence Chain Inspector** (`jira:issuePanel`, UI Kit 2) to Jira issues and release containers. It deterministically audits every ticket (and rolls up release children) against linked Confluence SOP
pages and approval comments (`compliancechain:approved`), flagging `missing-sop-link`, `stale-sop`, `missing-approval`, `self-approval`, and `approval-predates-sop-update` with cited timestamps, versions, and actors.
A Rovo **Audit Readiness Agent** summarizes the deterministic verdict without ever deciding pass/fail, and `rovo:mcp` exposes `get-release-evidence` and `verify-release-evidence` for release checklists.

## How we built it

- **Single serverless Forge app** (Node.js 24, UI Kit 2 `render: native`, Forge Storage only for the idempotent seed flag).
- **100% deterministic check engine** (`src/backend/evidence.js`): pass/fail is computed strictly from `accountId` equality, ISO timestamps, labels, and Confluence page version numbers. Zero LLM calls in the verdict path.
- **Permission-filtered reads (`api.asUser()`)**: unreadable SOP pages emit `warn` flags (`sop-page-unreadable`) instead of fabricating evidence.
- **REST traversal + live Teamwork Graph enrichment**: Jira/Confluence REST computes every flag reliably even on sparse sites; live TWG lookups return **`TWG: reachable`** and surface **`TWG owners`** (behind an 8-second timeout race).

## Challenges we ran into

- **Double-encoded JQL/CQL inside Forge `route`**: caught by our unit test suite before shipping; `route` already URL-encodes template parameters.
- **Heterogeneous project structures**: company-managed epics, team-managed `parent` links, and JSM `release`-labelled containers link children differently. Built a directed-first rollup fallback that never mistakes a child ticket for its own container.
- **Keeping AI out of the verdict**: enforced a strict boundary where the deterministic backend owns pass/fail and the Rovo agent only formats the cited readiness summary.

## Accomplishments that we're proud of

- A deterministic, citation-complete compliance gate backed by 101 passing unit tests — including boundary tests for exact SOP timestamps, case-exact `accountId` checks, and TWG timeout degradation.
- One-click **Seed Demo Context** that creates an SOP v1, 3 flagged tickets, and updates the SOP to v2 on any fresh site in under 90 seconds.
- Runs on Atlassian eligible serverless deployment (`v2.10.0`).

## What we learned

In regulated workflows, "the agent summarizes, deterministic code decides" is the only credible architecture. Making the boundary explicit in both code and UI disclaimers makes the tool trustworthy to reviewers.

## What's next for ComplianceChain

- Preset audit templates (SOC 2 Change Control, ISO 27001, MedTech DHF).
- Dedicated Jira project summary panel and JSM release-gate hooks.
- Marketplace listing once the pilot workflow stabilizes.
```

---

## Built with

`Atlassian Forge` · `Jira` · `Confluence` · `Rovo` · `Teamwork Graph` · `Model Context Protocol` · `UI Kit` · `Node.js` · `JavaScript` · `GraphQL` · `Compliance` · `AI Agents`

---

## Try it out

- Install link:

  [![Install now](https://img.shields.io/badge/Install%20now-Jira%20%2B%20Confluence-0052CC?style=for-the-badge&logo=atlassian&logoColor=white)](https://is.gd/4Ik9pK)
- Repo: https://github.com/kuyacarlo/compliancechain
- Live demo site: https://one-atlas-wywx.atlassian.net

---

## Project Media (≤15 images, JPG/PNG/GIF, 3:2, ≤5MB)

Curated 3:2 (`1500×1000`) gallery assets live in `assets/gallery/`:

1. `01-cover.png` — Branded ComplianceChain cover card
2. `02-panel-flagged.png` — Evidence Chain Inspector on `CLSD-10` (`Release gate: FAIL`)
3. `03-panel-clean.png` — Clean / passing `CLSD-14` state (`Release gate: PASS`)
4. `04-rovo-agent.png` — Audit Readiness Agent cited summary / interaction
5. `05-architecture.png` — Architecture diagram (deterministic engine + `asUser()` + Rovo + MCP)

## Demo video URL

- YouTube **public** only. First 5 min reviewed; ours ≤3:00.
- Video: https://youtu.be/cLSKgJtWGd4
- Cut: `demo/video/compliancechain-demo-v2.mp4` (silent, ready for narration).

---

## Additional info (judges/organizers only)

### Submitter Type

Individual (solo entry)

### Submitter Country of Residence

Philippines

### Province (only if residing in Canada)

N/A

### Organization Name

N/A

### What date did you start this project?

2026-12-06

### Is your project new, or did it exist before October 27, 2026?

New. All code, docs, and design were created during the submission period.

### Installation link for judges

[HITL — generate via Developer Console "Start sharing your app"]

### Testing instructions / credentials for judges

> 1. Install **ComplianceChain** on a Jira + Confluence Cloud site (org-admin consent for Teamwork Graph scopes).
> 2. Open any Jira issue → expand the **Evidence Chain** panel → click **Seed Demo Context**.
>    Creates a Change Control SOP (updated to v2 after ticket creation), a release container, and 3 flagged child tickets in under 90 seconds.
> 3. Open the seeded release container — the panel displays **Release gate: FAIL** with cited `stale-sop`, `self-approval`, `approval-predates-sop-update`, and `missing-approval` flags.
> 4. Click **Ask Audit Agent** to open the **Audit Readiness Agent** in Rovo Chat and review the cited deterministic summary (optionally approve a remediation task).
> 5. *(Optional MCP)* Add `https://mcp.atlassian.com/forge/v1/3d0c95b6-076e-4164-a53d-70512e6f889c` in an MCP client after enabling external MCP access in Connected Apps, then call `verify-release-evidence`.
> No credentials needed beyond the judge's own Atlassian account; all reads run `asUser`.

### App ID (Developer Console)

`ari:cloud:ecosystem::app/3d0c95b6-076e-4164-a53d-70512e6f889c`

### How the project meets the technology requirement

> ComplianceChain is a Forge app integrating **Jira** (`jira:issuePanel`, UI Kit 2), **Confluence** (SOP/policy version history via REST v2), live **Teamwork Graph** enrichment (`TWG: reachable`, `TWG owners` behind an 8s timeout), and **Rovo** (`rovo:agent`, `rovo:skill`, `action`, and `rovo:mcp` exposing `get-release-evidence` and `verify-release-evidence`). All reads run `asUser()`.

### Category

Apps for Specialized Industries

### Why this track

Compliance evidence chains (change control, separation of duties, fresh SOP linkage) are regulated-industry requirements — a vertical workflow invariant, not a generic dashboard.

### Which Bonus Prize

Best Agents (`rovo:agent` + `rovo:skill` + 3 `action` modules keeping the LLM strictly outside the deterministic pass/fail check). Note: external `rovo:mcp` endpoints require HITL org-admin opt-in; verified HTTP 404 before opt-in.

### Marketplace bonus URL

Not submitted — Marketplace review timelines exceed the hackathon runway.

### Forge experience

> Forge's manifest-driven model kept ComplianceChain genuinely serverless with zero external backend. UI Kit 2 (`render: native`) and `api.asUser()` made permission-aware evidence panels straightforward, while the deterministic-vs-agent split mapped cleanly to Forge resolvers and `rovo:agent`/`rovo:skill` modules. Testing edge cases around `route` encoding and TWG timeouts caught real production issues early.

### AI tools leveraged

> Coding agents for implementation, test generation, and documentation; Playwright for automated live verification and demo capture. All compliance logic stays 100% deterministic and covered by 101 unit tests.

### How much did this hackathon help you develop new skills or knowledge?

> Deepened practical experience with Forge UI Kit 2, Confluence v2 REST versioning, Rovo agent/skill/action boundaries, and designing deterministic gates that AI agents can summarize safely without taking over pass/fail decisions.

### How likely are you to use Forge/Atlassian again?

> Very likely. The combination of `api.asUser()`, serverless Forge functions, and Rovo modules fits internal engineering and compliance tooling well.

### Eligibility confirmations

- [ ] I am at least the age of majority where I reside — confirm [HITL]
- [ ] I am from an eligible jurisdiction — Philippines, verify not on excluded list [HITL]
- [ ] I am not an employee/representative/agent of the Promotion Entities — confirm [HITL]
