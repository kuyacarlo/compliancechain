# FORGE-VERIFY — verified platform facts (checked 2026-12-06)

Source: official developer.atlassian.com docs + community threads. Each item: CONFIRMED / CHANGED / UNVERIFIED + URL.

## Teamwork Graph

- **Preview status**: CONFIRMED — Preview since Oct 15, 2026. Changelog last updated Nov 23, 2026. https://developer.atlassian.com/platform/teamwork-graph/changelog/
- **Endpoint**: `https://<site>.atlassian.net/gateway/api/graphql/twg`
- **Auth from Forge**: `api.asUser().requestTeamworkGraph()` (backend) / `requestTeamworkGraph()` from `@forge/bridge` (frontend). https://developer.atlassian.com/platform/forge/apis-reference/ui-api-bridge/requestTeamworkGraph/
- **CHANGED — query names**: "company_operation" terminology is OUTDATED. Curated queries are field names like `atlassianUserAssignedJiraWorkItems`, `confluencePageContributors`, `atlassianUserGoalsAndProjects`, `atlassianUserPullRequests`. https://developer.atlassian.com/platform/teamwork-graph/curated-queries/
- **CHANGED — scopes**: per-object-type pattern `read:graph:issue:jira`, `read:graph:page:confluence`, `read:graph:user:atlassian`, `read:graph:team:atlassian`. Broad `read:graph:jira`/`read:graph:confluence` being retired. https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/
- **Page size**: Relay cursor pagination, `first` param, default ~25. https://community.developer.atlassian.com/t/103629
- **Rate limit**: ~128 calls/20s (RATE_LIMIT_EXCEEDED in community testing). Same source.
- **Permission-filtered**: CONFIRMED — missing/disabled scopes return empty results silently, no error. https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/
- **Org admin**: CONFIRMED — install requires org admin (org-wide data access).
- **Allowlisting**: CHANGED — none needed as of Oct 2026 (community-confirmed).
- **No raw Cypher**: CONFIRMED — curated queries only for new apps.

## rovo:mcp

- **Manifest**: CONFIRMED —
  ```yaml
  modules:
    rovo:mcp:
      - key: <string>
        name: <string>   # max 30 chars
        tools: [<action-key>, ...]   # ≤50 actions
  ```
  https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/
- **One per app**: CONFIRMED.
- **Payload**: 5 MB documented; **~1 MB practical limit in Rovo chat** (community testing).
- **External auth**: OAuth consent; endpoint `https://mcp.atlassian.com/forge/v1/{appId}` (Preview).
- **Admin opt-in**: CONFIRMED — toggle in Connected Apps → "Expose tools via external MCP endpoint".
- **Trial site**: `forge site provision` gives a 90-day demo site with Rovo (enterprise editions). https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/

## rovo:agent / rovo:action / rovo:skill

- **rovo:agent manifest**: CONFIRMED — `key, name, description, prompt, conversationStarters[], actions[], skills[]`. https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/
- **rovo:action manifest**: CONFIRMED — modules are `action:` (not `rovo:action:`); fields `key, name, function, actionVerb (GET|CREATE|UPDATE|DELETE|TRIGGER), description, inputs`.
- **Automation agents**: will NOT invoke CREATE/UPDATE/DELETE/TRIGGER actions — GET only.
- **Runtime**: 55s max per action function. https://developer.atlassian.com/platform/forge/limits-invocation/
- **rovo:skill**: Preview, supported. Declare via `skills:` on rovo:agent.
- **rovo:skill scoping bug**: UNVERIFIED — reported Jul 21, 2026 (skill exposes ALL app actions); no resolution found. Mitigate: test action scoping explicitly; keep agent's action list minimal.

## jira:issuePanel + UI Kit

- **Manifest**: CONFIRMED —
  ```yaml
  modules:
    jira:issuePanel:
      - key: decision-ledger
        resource: main
        resolver: { function: resolver }
        render: native        # UI Kit 2 requires this
        title: Decision Ledger
  function:
    - key: resolver
      handler: index.handler
  resources:
    - key: main
      path: src/frontend/index.jsx
  ```
- **UI Kit 2 is the recommendation** ("prefer UI Kit 2 over Custom UI"). Custom UI = iframe escape hatch only if UI Kit can't render it.

## Forge CLI

- **Install**: `npm install -g @forge/cli` — CONFIRMED.
- **Node**: CHANGED — requires Node 22.x (22.23.4+) or 24.x (24.22.1+). **Node 18 discontinued.** Local node is v22.23.1 — verify ≥22.23.4 before install.
- **Java**: UNVERIFIED — no longer mentioned in getting-started docs.

## Ready-to-scaffold checklist (Tier 0, human items)

- [ ] `npm install -g @forge/cli` (agent-doable)
- [ ] `forge login` — HUMAN (browser auth)
- [ ] `forge site provision` — HUMAN (90-day Rovo site; org admin consent for TWG)
- [ ] Admin toggle for `rovo:mcp` external access — HUMAN, only if MCP path survives Dec 13 checkpoint
- [ ] Node version bump if <22.23.4 — agent-doable

## UNVERIFIED (re-check during Tier 0)

- TWG "unnamed queries → DataFetchingException" behavior (community-reported, not in docs)
- rovo:skill scoping bug resolution status
- Exact TWG scope reference page (per-object strings above are from docs + community)
- YouTube unlisted acceptance for CodeGeist (assume public required)
