# CodeGeist 2026 — Verified Requirements

Source: codegeist2026.devpost.com (via search cache; Devpost itself is Cloudflare-blocked to fetchers — verify in browser before submitting).

## Timeline (PT)
- Registration + Submission: Oct 27 – **Dec 22, 2026, 12:00 PM PT** (= Dec 23, 4 AM PHT)
- Judging: Jan 5 – Feb 3, 2027
- Winners: ~Feb 15, 2027

## What to build
- Forge app integrating ≥1 of: Jira, Confluence, Jira Service Management, Bitbucket, Teamwork Graph, Rovo.
- One category: **Software Teams** / Business Teams / Specialized Industries.

## Prizes
- Per category: 1st $15,000 (×3), 2nd $8,000 (×3), 3rd $5,000 (×3)
- 4 bonus prizes, $1,500 each, 6 winners each:
  - Best Agents (rovo:agent / rovo:agentConnector / rovo:skill+rovo:action)
  - Best app with Atlassian MCP (rovo:mcp)
  - Best Teamwork Graph integration
  - Best Marketplace published app (listing OR review ticket counts)
- Participation: swag pack, 300 winners
- **Cap: one submission wins at most ONE Grand + ONE Bonus.** Multiple distinct submissions allowed per entrant.

## Judging criteria (20% each)
Technological Implementation · Design · Real-world need · Innovation · Demo video.
Judges install and test the app. Video <5 min, public YouTube; judges won't watch past ~3 min. English required.

## Submission requirements
- Install link + instructions ("Start sharing your app" flow)
- Public YouTube demo <5 min
- Category + bonus selections + write-ups
- Explanation of how it meets the tech requirement
- Devpost form completed before deadline

## Platform realities (from deep research — verify during build)
- `rovo:agent`, `rovo:action` (verbs GET/CREATE/UPDATE/DELETE/TRIGGER; **5 MB payload limit**), `rovo:skill` (Preview, SKILL.md playbooks), `rovo:mcp` (Preview; 1 per app, ≤50 actions, external access needs org-admin opt-in)
- `rovo:agentConnector` = external A2A 1.0 server, Jira-only, 55s cap — **skip it**, high solo risk
- Teamwork Graph API: Preview (Oct 15, 2026). Forge-only, Jira/Confluence installs, **org admin consent required**, results permission-filtered, curated queries page size 25, no raw Cypher — use named `company_operation` queries, validate GraphQL errors not just HTTP 200, watch rate limits (~128 calls/20s reported), per-object `read:graph:*` scopes silently return empty if missing
- Rovo needs paid/trial Cloud site — NOT classic free `*-dev` sites
- Forge LLM APIs: optional, NOT credited, no bonus — use Rovo instead
- `api.asUser()` everywhere; never trust Lovo/LLM output for authz — read `context.accountId`
- Automation-triggered agents: GET actions only
- Official tooling: `atlassian/forge-skills` plugin (Forge MCP + ADS MCP)
- Marketplace review: 10–15 business days official, empirically 14–45 days, ~64% rejection — **don't count on the bonus**

## Eligibility
- 18+, individuals/teams/orgs; solo OK. Excluded: BR, RU, IR, CU, BY, KP, MM, SD, SY, Crimea, Quebec.
