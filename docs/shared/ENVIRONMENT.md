# ENVIRONMENT — local toolchain state (checked 2026-12-06)

## Installed

| Tool | Version | Location | Notes |
|---|---|---|---|
| Forge CLI | **16.0.0** | `/home/kaoru/.local/share/pnpm/forge` | installed via **`pnpm add -g @forge/cli`** (pnpm global bin dir) |
| Node | v22.23.4 | `/home/kaoru/.local/share/pnpm/nodejs/22.23.4/bin/node` | ✅ meets Forge requirement ≥22.23.4. **CORRECTED 2026-12-06 eve:** `/home/linuxbrew/.linuxbrew` does NOT exist on this machine — earlier brew rows were stale |
| pnpm | 10.23.0 | `/home/kaoru/.local/share/pnpm/pnpm` | **User requires pnpm for ALL installs** — never npm |
| git | **NOT FOUND** | — | no git binary on PATH as of 2026-12-06 eve; agents must verify `command -v git` and report if commits are blocked |

## PATH (verified 2026-12-06 eve)

Working prefix for all node/pnpm/forge commands:
`PATH="/home/kaoru/.local/share/pnpm/nodejs/22.23.4/bin:/home/kaoru/.local/share/pnpm:$PATH"`

.verified working: `forge 16.0.0`, `node v22.23.4`, `pnpm 10.23.0`.

## Forge skills + MCP (installed 2026-12-06)

`forge skills install --agent claude cursor codex` placed 7 skills (app-builder, app-review, connector, cost-optimizer, debugger, onboarding, security-review) into `.claude/skills`, `.cursor/skills`, `.agents/skills`; symlinked into `.devin/skills` for Devin. MCP servers configured: `forge` + `ads-mcp` (HTTP, mcp.atlassian.com) in `.mcp.json`, `.cursor/mcp.json`, `.codex/config.toml` — first use may trigger OAuth in the client.

## Provisioned site (LIVE as of 2026-12-06)

- **Site URL: `https://one-atlas-wywx.atlassian.net`** — status active, expires 2027-03-05. One site hosts ALL 3 apps (Jira + Confluence + JSM + Rovo Enterprise + seeded data).
- `forge login` DONE (user's Atlassian account, non-interactive token auth).
- Agents: use this site for `forge install`, `forge deploy --environment production`, and any live TWG/REST verification. `forge site provision` is idempotent — safe to re-run to confirm.
- Still-open HITL: open the site in a browser → confirm **Rovo Chat loads** (day-1 verification of the whole TWG/Rovo bet).

## Still needed (HITL)

- [x] `forge login` — done, one token covers all 3 projects
- [x] `forge site provision` — done, site live (see above)
- [ ] Day-1 check: Rovo Chat loads on provisioned site
- [ ] Devpost account (user handling submissions)
- [ ] MCP test client: OpenCode or Devin (confirmed available)
- [x] GitHub repos ×3 — created + public: `kuyacarlo/{decisionguard,compliancechain,dealblocker}`

## Conventions for agents

- **pnpm only** — `pnpm add`, `pnpm install`, `pnpm add -g`. Never `npm install` anywhere.
- Forge commands run under brew Node via PATH order; if version warnings appear use `PATH="/home/linuxbrew/.linuxbrew/bin:$PATH" forge ...`.
- Node API scripts: assume Node 22.23.5 semantics.

## Forgejo CLI (added Dec 15)

- `fgj` (~/go/bin/fgj) — Forgejo/Codeberg CLI: repos, PRs, issues, releases, actions.
- Authenticated instance: **forge.kuyacarlo.dev** (user: kuyacarlo) — self-hosted Forgejo.
- GitHub remains canonical for the 3 public hackathon repos; use `fgj` for Forgejo-side ops/mirrors if needed.
