# ComplianceChain

> Your release is done — but can you prove it still matches the rules? ComplianceChain checks every ticket against current SOP versions and independent review before ship.

CodeGeist 2026 submission · Category: **Apps for Specialized Industries** · App ID: `ari:cloud:ecosystem::app/3d0c95b6-076e-4164-a53d-70512e6f889c`

## Problem

Regulated teams stall before release because compliance validity is a cross-object invariant (work item + current policy version + independent reviewer), while Jira enforces only local field rules. Evidence gets assembled manually, letting stale SOP links and self-approvals slip through.

## Features

1. **Evidence Chain Inspector (`jira:issuePanel`, UI Kit 2)** — Deterministically audits a Jira issue (or rolls up children of a release epic/container) against linked Confluence SOP pages and approval comments (`compliancechain:approved`). Flags `missing-sop-link`, `stale-sop`, `missing-approval`, `self-approval`, and `approval-predates-sop-update` with cited evidence.
2. **Rovo Audit Readiness Agent (`rovo:agent` + `rovo:skill` + `action`)** — Summarizes the deterministic pass/fail verdict and cited flags without re-deciding compliance. Can propose remediation tasks via `propose-remediation-task` when explicitly requested by a user.
3. **Pre-Release MCP Gate (`rovo:mcp`)** — Exposes `get-release-evidence` and `verify-release-evidence` for automated release checklists and external MCP clients.

## Architecture

- **Forge UI Kit 2 (`render: native`)** — `jira:issuePanel` (`evidence-chain-inspector`)
- **Deterministic compliance engine (`src/backend/evidence.js`)** — Pass/fail computed solely from `accountId` equality, ISO timestamps, labels, and Confluence page version numbers. No LLM decides pass/fail.
- **Permission-filtered reads (`api.asUser()`)** — Zero `asApp()` calls; unreadable SOP pages emit `warn` flags (`sop-page-unreadable`) instead of fabricating evidence
- **TWG enrichment + REST fallback** — Uses Jira/Confluence REST for traversal and verdict computation; layers optional Teamwork Graph page owner/contributor lookups with an 8-second timeout race
- **Runtime** — Node.js 24 (`nodejs24.x`, `arm64`, 256MB), Forge Storage used solely for the idempotent seed flag

## Quickstart for judges (<90s)

1. Install ComplianceChain on a Jira + Confluence Cloud site.
2. Open any Jira issue → expand the **Evidence Chain** panel → click **Seed Demo Context**.
   - Idempotently creates a Change Control SOP (updated to v2 after ticket creation), a release container, and 3 flagged child tickets (self-approved, stale-SOP, and unapproved).
3. Open the seeded release container — the panel shows **Release gate: FAIL** with cited `stale-sop`, `self-approval`, `approval-predates-sop-update`, and `missing-approval` flags.
4. Click **Ask Audit Agent** to open the **Audit Readiness Agent** in Rovo Chat for a cited summary.
5. *(Optional MCP)* Add `https://mcp.atlassian.com/forge/v1/3d0c95b6-076e-4164-a53d-70512e6f889c` in an MCP client after enabling external MCP access, then invoke `verify-release-evidence`.

## Local development

```bash
pnpm install
pnpm test        # 101 unit tests (node --test)
forge lint
```

## License

MIT
