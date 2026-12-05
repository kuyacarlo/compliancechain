# PRD — ComplianceChain (project 2 of 3)

Status: v0 skeleton — expand during its Tier 0. Source: `docs/DECISION.md` + `research/google-strategy.pdf.txt` Rank 2.
Category: **Apps for Specialized Industries** (fintech, medtech, ISO-27001/SOC2 teams on Jira/JSM + Conformance).

## Problem

Regulated teams stall before release because compliance validity is a *cross-object graph invariant* — work item + current policy version + independent reviewer — while Jira only enforces local ticket-field rules. Evidence gets assembled manually days before ship; self-approvals and stale SOP links slip through.

One sentence: *The team finished the work, but nobody can prove it still matches the rules — so the release waits.*

## ICP

Engineering/QA teams 25–300 in fintech, medtech, pharma, ISO-27001/SOC2 orgs tracking changes in Jira/JSM and SOPs/policies in Confluence.
**Not for:** early-stage startups, teams without formal change control, internal IT helpdesks.

## Measures of success

1. Fresh-site seed → release ticket shows stale-SOP or self-approval flag in <90s.
2. Separation-of-duties checks are **deterministic** (accountId, timestamps, labels) — never LLM-parsed fields.
3. Rovo audit agent produces a Traceability Summary with cited evidence per ticket.
4. `verify_release_evidence` MCP tool returns pass/fail + gaps for external release scripts.

## Scope (max 3)

1. **Evidence Chain Inspector** (Jira issue/project panel) — TWG traversal across JiraWorkItem + linked Confluence SOP pages + User author/reviewer identities; flags stale SOP versions and self-approvals.
2. **Rovo Audit Readiness Agent** (`rovo:agent`+`rovo:skill`) — audits a release's tickets against a template (SOC2 Change Control / MedTech Design Control); generates structured Traceability Summary. Human confirms any writes.
3. **Pre-Release MCP Gate** (`rovo:mcp`) — `verify_release_evidence(releaseRef)` for release scripts / AI tools.

## Out

No codebase access, no autonomous approvals, no document generation beyond drafts, no GRC-platform replacement, no Marketplace listing.

## User stories

- QA lead: "which tickets in this release lack current-SOP evidence or independent review?"
- Release manager: "can I ship this sprint against SOC2 change control?"
- Compliance officer: "show me the evidence chain for ticket X."
- External tool: "verify release evidence before publishing notes."

## Demo path

Seed (policy page v1 + updated v2 + release epic + tickets: one self-approved, one stale-SOP) → open release ticket → red flags → audit agent summary → approve remediation task → MCP verify returns gaps.

## Key difference vs DecisionGuard

Checks are **deterministic-first**: accountId equality, page-version timestamps, label matching. LLM only summarizes gaps — never decides pass/fail. This is the product's credibility story for regulated buyers.
