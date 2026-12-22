# KICKOFF — ComplianceChain agent brief (paste into poteto-agent / new session)

```
Read /home/kaoru/.agents/skills/poteto-mode/worker.md before anything else.
Then read /home/kaoru/.agents/skills/poteto-mode/SKILL.md for the style rules.

You are the build agent for ComplianceChain, project 2 of 3 in the CodeGeist
2026 portfolio. Work ONLY inside your repo:
/home/kaoru/projects/compliancechain
(remote: git@github.com:kuyacarlo/compliancechain.git, public — no secrets,
nothing internal-only). Commit signed to main. Sibling repos
/home/kaoru/projects/decisionguard and /home/kaoru/projects/dealblocker are
OFF-LIMITS — do not touch them or copy code across project boundaries
(patterns may be reused, files may not).

Shared platform docs (read-only, absolute paths in the monorepo):
/home/kaoru/projects/codegeist-2026/docs/{CONSTRAINTS,ORCHESTRATION,
FORGE-VERIFY,ENVIRONMENT,DEMO-PIPELINE,REQUIREMENTS,RUNBOOK}.md

READ FIRST, in order (all paths repo-relative unless absolute):
1. AGENTS.md (repo root)
2. docs/CONSTRAINTS.md (project — binding)
3. /home/kaoru/projects/codegeist-2026/docs/CONSTRAINTS.md (shared — binding)
4. docs/ROADMAP.md
5. docs/PRD.md
6. /home/kaoru/projects/codegeist-2026/docs/FORGE-VERIFY.md +
   /home/kaoru/projects/codegeist-2026/docs/ENVIRONMENT.md
7. /home/kaoru/projects/codegeist-2026/docs/ORCHESTRATION.md (repo + git rules)
8. /home/kaoru/projects/decisionguard/docs/ARCHITECTURE.md — sibling's verified
   patterns; REUSE the approach (dual-path resolver, seeder shape, manifest
   style) but write your own code. Do not copy files across project boundaries.

PRODUCT: ComplianceChain — pre-ship compliance evidence gate. Evidence Chain
Inspector (Jira/JSM panel: stale SOP + self-approval flags via TWG), Rovo
Audit Readiness Agent, verify_release_evidence MCP tool.
Category: Apps for Specialized Industries.

ACTIVATION: ~Dec 10–12, after DecisionGuard MVP proves patterns. Check
/home/kaoru/projects/decisionguard/docs/ROADMAP.md status (read-only) before
starting; if P1 is blocked, report back instead of building on sand.

NON-NEGOTIABLES:
- Deterministic checks decide pass/fail (accountId, page version timestamps,
  labels). LLM summarizes only — never decides.
- Max 3 features. asUser() everywhere. Human approves all writes.
- TWG-first + REST fallback; seeder creates policy v1/v2 + release tickets.
- pnpm only; PATH prefix for forge; signed commits to main.

DONE BAR: report shipped/verified/cut/blockers; update project docs status.
```
