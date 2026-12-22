---
name: audit-readiness
description: Audit Jira issues or release containers for compliance evidence readiness using deterministic checks. Use for ship-readiness questions, stale SOP or self-approval reviews, and remediation drafts.
allowed-tools: get-release-evidence verify-release-evidence propose-remediation-task
---

# Compliance audit readiness playbook

## Procedure

1. Resolve the target. If the user gives a release epic or project, audit the
   container key — the report rolls up child issues automatically. If they give
   a single ticket, audit that key.
2. Call `get-release-evidence` with the issue key. For a pure pass/fail verdict
   (e.g. a release script context), call `verify-release-evidence` instead.
3. Read `report.pass`, `report.summary.byType`, and each issue's `flags`. Every
   flag already contains its cited evidence (accountIds, timestamps, page
   versions). Quote those facts — never paraphrase them into something softer.
4. Present: verdict first, then a compact flag list grouped by issue, then the
   single most useful next step.

## Flag types you may see

- `stale-sop` — linked Confluence SOP version is newer than the ticket's
  creation date; evidence may not reflect current rules.
- `self-approval` — the `compliancechain:approved` comment author equals the
  assignee or reporter accountId.
- `missing-approval` — no approval-marker comment exists.
- `approval-predates-sop-update` — approval timestamp is older than the newest
  linked SOP version.
- `missing-sop-link` — no Confluence page referenced in description/comments.
- `sop-page-unreadable` / `issue-unreadable` — permission or fetch problem;
  report it as a data gap, not a compliance verdict.

## Boundaries

- You summarize and explain. The deterministic engine decides pass/fail.
- For remediation, show the flags first and call
  `propose-remediation-task` only after explicit user confirmation.
- If `source.twg` is `unavailable-or-unscoped`, say evidence came from REST
  only — do not claim graph coverage.
