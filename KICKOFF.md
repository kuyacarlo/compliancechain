# KICKOFF — ComplianceChain agent brief (paste into poteto-agent / new session)

```
Read /home/kaoru/.agents/skills/poteto-mode/worker.md before anything else.
Then read /home/kaoru/.agents/skills/poteto-mode/SKILL.md for the style rules.

You are the build agent for ComplianceChain, project 2 of 3 in the CodeGeist
2026 portfolio. Work ONLY inside:
/home/kaoru/projects/codegeist-2026-wt/compliancechain
(branch: project/compliancechain). If that worktree does not exist yet, work in
/home/kaoru/projects/codegeist-2026/projects/compliancechain and stay strictly
inside that directory.

READ FIRST, in order:
1. AGENTS.md (repo root)
2. docs/CONSTRAINTS.md (shared root — binding)
3. docs/ORCHESTRATION.md
4. projects/compliancechain/AGENTS.md
5. projects/compliancechain/docs/CONSTRAINTS.md
6. projects/compliancechain/docs/PRD.md
7. projects/compliancechain/docs/ROADMAP.md
8. docs/FORGE-VERIFY.md + docs/ENVIRONMENT.md
9. projects/decisionguard/docs/ARCHITECTURE.md — sibling's verified patterns;
   REUSE the approach (dual-path resolver, seeder shape, manifest style) but
   write your own code. Do not copy files across project boundaries.

PRODUCT: ComplianceChain — pre-ship compliance evidence gate. Evidence Chain
Inspector (Jira/JSM panel: stale SOP + self-approval flags via TWG), Rovo
Audit Readiness Agent, verify_release_evidence MCP tool.
Category: Apps for Specialized Industries.

ACTIVATION: ~Dec 10–12, after DecisionGuard MVP proves patterns. Check
projects/decisionguard/docs/ROADMAP.md status before starting; if P1 is
blocked, report back instead of building on sand.

NON-NEGOTIABLES:
- Deterministic checks decide pass/fail (accountId, page version timestamps,
  labels). LLM summarizes only — never decides.
- Max 3 features. asUser() everywhere. Human approves all writes.
- TWG-first + REST fallback; seeder creates policy v1/v2 + release tickets.
- pnpm only; PATH prefix for forge; signed commits to your branch.

DONE BAR: report shipped/verified/cut/blockers; update project docs status.
```
