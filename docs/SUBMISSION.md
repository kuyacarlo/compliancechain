# SUBMISSION — ComplianceChain (Devpost copy, project 2 of 3)

Status: SKELETON — activate ~Dec 10–12, fill after build. Devpost constraints same as project 1 (`projects/decisionguard/docs/SUBMISSION.md`).

## Project name

**[TBD — pick a named system, Carlos-style]** e.g. "AuditTrail", "Comply", "Gatekeeper". One-line: *pre-ship compliance evidence gate for regulated teams.*

## Elevator pitch (~200 chars)

> [TBD] Working draft: "Your release is done — but can you prove it still matches the rules? ComplianceChain checks every ticket against current SOPs and independent review before ship."

## Project Story (Devpost fixed sections — fill post-build)

```markdown
## Inspiration

[TBD — regulated teams stall before release because compliance is a
cross-object invariant (work item + current policy version + independent
reviewer) that Jira can't check. Evidence is assembled manually days
before ship; self-approvals and stale SOP links slip through.]

## What it does

[TBD — Evidence Chain Inspector on Jira/JSM panels flags stale SOP
versions and self-approvals via Teamwork Graph; Rovo audit agent
produces a Traceability Summary; verify_release_evidence MCP gate for
release scripts. Deterministic checks decide pass/fail; LLM summarizes.]

## How we built it

[TBD — Forge app, TWG-first + REST fallback, accountId/timestamp/label
checks, human-approved remediation only.]

## Challenges we ran into

[TBD — JSM scope quirks, heterogeneous SOP formats (anchored checks on
page version timestamps + labels instead), deterministic-vs-LLM boundary.]

## Accomplishments that we're proud of

[TBD — deterministic compliance checking as the product's credibility
story; permission-aware evidence chains.]

## What we learned

[TBD]

## What's next for [name]

[TBD — more audit templates (SOC2, ISO 27001, MedTech DHF), JSM release
integration, Marketplace listing.]
```

## Built with (tags)

`Atlassian Forge` · `Jira` · `Jira Service Management` · `Confluence` · `Rovo` · `Teamwork Graph` · `Model Context Protocol` · `UI Kit` · `Node.js` · `TypeScript` · `GraphQL` · `Compliance` · `AI Agents`

## Install instructions (draft)

> 1. Install **[App]** on a Jira/Confluence Cloud site (org-admin consent for Teamwork Graph).
> 2. Open a Jira issue → **Evidence Chain** panel appears.
> 3. Click **Seed Demo Context** → creates policy v1/v2, a release epic, and flagged tickets in <90s.
> 4. Open the release ticket → stale-SOP and self-approval flags with cited evidence.
> 5. Run the audit agent → Traceability Summary; approve a remediation task.
> 6. (MCP) Call `verify_release_evidence` from an MCP client.

## Demo video outline

Same ≤3:00 structure as project 1 (see `docs/DEMO-PIPELINE.md`): hook → live flags → agent summary → approve → MCP verify → declarations.

## Final page fields

### Prior work

> Built entirely during the CodeGeist 2026 submission period.

### Tech requirement explanation

> Forge app integrating **Jira/JSM** (issue + project panels), **Confluence** (SOP/policy retrieval + version history), **Teamwork Graph** (work-item↔page↔reviewer traversal), and **Rovo** (`rovo:agent`, `rovo:skill`, `rovo:mcp` release-evidence gate).

### Category + rationale

- **Category:** Apps for Specialized Industries
- **Why:** compliance evidence chains (SOC2 change control, MedTech design control) are regulated-industry requirements — a vertical need, not a generic dashboard.

### Marketplace bonus

> Not submitted — review timeline exceeds runway.

### Forge experience / AI tools / skills / likelihood

Reuse project 1's answers (`projects/decisionguard/docs/SUBMISSION.md` → Final page fields), adjusting specifics post-build.

### Eligibility

Same confirmations as project 1 (18+, PH eligible, not Promotion Entity).

## Open items

- [ ] Name + tagline
- [ ] Install link + App ID
- [ ] Story filled with real build details
- [ ] Demo video (shared pipeline)
- [ ] Submission slot (~Dec 17–18)
