# ORCHESTRATION — repos, fan-out, merge protocol

How multiple agents cook 3 projects in parallel without colliding. Poteto-mode rules apply to every spawned agent.

## Repo layout (DECIDED — supersedes worktree plan)

Three standalone public repos — one per app, Axon-Enjin pattern. Worktrees were scrapped; agents work directly in each repo.

| Project | Local path | Remote | Category |
|---|---|---|---|
| P1 DecisionGuard | `/home/kaoru/projects/decisionguard` | `git@github.com:kuyacarlo/decisionguard.git` | Apps for Software Teams |
| P2 ComplianceChain | `/home/kaoru/projects/compliancechain` | `git@github.com:kuyacarlo/compliancechain.git` | Specialized Industries |
| P3 DealBlocker Radar | `/home/kaoru/projects/dealblocker` | `git@github.com:kuyacarlo/dealblocker.git` | Business Teams |

- **This monorepo** (`/home/kaoru/projects/codegeist-2026`) = private coordination hub: shared `docs/`, `projects/*/docs` source copies, HANDOFF, research. Its `projects/<name>/` dirs are the doc source-of-truth mirrors.
- **Project repos are self-contained**: each has its own `AGENTS.md`, `KICKOFF.md`, `docs/` (copied at creation). Agents read shared platform facts (`FORGE-VERIFY`, `ENVIRONMENT`, `DEMO-PIPELINE`, `CONSTRAINTS`) from the monorepo by absolute path — read-only.
- **Doc sync:** when an agent updates project docs inside its repo, mirror-worthy changes (status, decisions) get copied back to monorepo `projects/<name>/docs/` by the orchestrator at merge/status checkpoints.

## Fan-out waves (STAGGERED — do not run all 3 at once)

User directive: **1 thread, subagents for 3 projects** — agents run as background subagents from the orchestrator session, one per repo, each fed its `KICKOFF.md`. **BUT staggered:** only ONE project agent active at a time until its MVP proves the patterns. P2 and P3 activate on schedule, not in parallel.

| Wave | Agent | Repo | Task |
|---|---|---|---|
| 0–1 | P1 only | decisionguard | Tier 0 → MVP (freeze Dec 10) |
| 2 | P1 polish + P2 | decisionguard, compliancechain | P1 submission track + P2 Tier 0 (~Dec 10–12) |
| 3 | P2 + P3 | compliancechain, dealblocker | P2 MVP + P3 Tier 0 (~Dec 13–15) |
| 4 | finish | — | P3 MVP (~Dec 16–17), all freeze Dec 19 |

NOTE (Dec 6 incident): all 3 were accidentally spawned in parallel. Their Tier-0 scaffold output may be kept or reset per repo at orchestrator review — it was always first-on-roadmap work, nothing lost either way.

## Agent kickoff protocol (poteto-mode)

Every spawned agent gets a kickoff whose **first line is**:

```
Read /home/kaoru/.agents/skills/poteto-mode/worker.md before anything else.
```

Then: repo path, its `AGENTS.md` + `docs/CONSTRAINTS.md` + `docs/ROADMAP.md`, shared-docs absolute paths in the monorepo, the skill path `/home/kaoru/.agents/skills/poteto-mode/SKILL.md`, task + done bar. Ready-made briefs live at `<repo>/KICKOFF.md`.

Subagent profile: `subagent_general` (poteto-agent's model is unavailable on this account — verified Dec 6). The KICKOFF prompts already include the worker.md/SKILL.md read instructions, preserving poteto-mode behavior.

## Git protocol per project repo

- Agents commit signed, small verified units, directly to `main` of their repo (solo project — no PR ceremony needed pre-submission; tags like `mvp`, `submission` mark milestones).
- pnpm only. `PATH="/home/linuxbrew/.linuxbrew/bin:$PATH"` prefix for forge/node if needed.
- Never force-push, never rewrite pushed history.
- Public repos: NO secrets, NO internal-only docs, nothing embarrassing — judges will read everything.

## Status reporting

Each agent's final report must state: what shipped, what's verified (commands run + output), what's cut vs CONSTRAINTS, blockers for orchestrator. Orchestrator maintains monorepo `docs/RUNBOOK.md` checkboxes + HANDOFF.md.

## Site/deploy coordination

All 3 apps share ONE provisioned site + one forge login. `forge deploy`/`forge install` are safe from any repo (they target the app). Serialize actual deploy moments if two agents finish simultaneously — easier to reason about install-state sequentially.
