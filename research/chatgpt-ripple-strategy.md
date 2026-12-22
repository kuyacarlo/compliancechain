# ChatGPT Deep Research output — "Ripple: Change Impact Radar" (verbatim, images stripped)

My initial recommendation: build an organizational decision-memory system, not another AI assistant for Jira.

The opportunity is to solve something that becomes increasingly expensive as organizations grow: people can see the work, but they cannot reliably reconstruct the reasoning, ownership, and dependencies behind it.

For a solo developer, I'd prioritize three things:
1. A narrow problem with a painfully obvious demonstration.
2. Genuine use of Teamwork Graph and Rovo, rather than adding AI for decoration.
3. A working Forge application that judges can install and test without needing your development environment.

## 1. What previous winners tell us

| Year | Winner | What made it interesting |
|---|---|---|
| 2024 | Runbook Rabbit | Connected operational documentation to Jira issues and Rovo agents |
| 2024 | Compass Whiteboard | Made component dependencies understandable and actionable |
| 2024 | Campaign Analyser | Connected marketing outcomes with Jira work |
| 2025 | Secure Notes for Jira | Solved sensitive-context management with governance |
| 2025 | Frank. | Connected HR info, onboarding, Jira, Confluence, permission-aware Rovo answers |
| 2025 | FleetOps | Structured real-world incidents and connected response workflows |
| 2025 | Sherlock Sync | Connected codebase knowledge with documentation |

Patterns worth copying:
1. Connect information that already exists (Runbook Rabbit, Sherlock Sync).
2. Embed the solution in an existing workflow (Secure Notes, FleetOps).
3. Make the technical capability visible (Compass Whiteboard, Frank.).
4. Build a complete product even if scope is small — simplicity, real-world problems, transparent AI behavior, meaningful Forge implementation.

## 2. Technical findings

### Rovo capabilities
- `rovo:agent` — agent with prompt, conversation starters, actions; retrieves info and performs ops via Forge functions. USE IT.
- `rovo:action` — executable Forge functions for agents; typed inputs; GET/CREATE/UPDATE/DELETE/TRIGGER verbs. 5 MB data limit.
- `rovo:skill` — Preview; reusable SKILL.md instructions. No executable scripts, no skill-to-skill deps, no explicit invocation by name during Preview.
- `rovo:mcp` — Preview; exposes Forge actions as MCP tools. One MCP module per app, max 50 actions, external access needs admin enablement, multi-product needs app compat config.
- `rovo:agentConnector` — external A2A 1.0 agent over JSON-RPC, Jira only, needs external service + auth. More engineering; skip unless needed.
- Recommendation: rovo:agent + action + rovo:mcp, add rovo:skill if it improves the investigation process.

### Teamwork Graph (most important opportunity)
- Consumption API in Preview since Oct 15, 2026. Relationship-first queries across work objects + connected external tools.
- Curated queries include: userAssignedJiraWorkItems, userInTeams, teamMembers, userGoalsAndProjects, jiraWorkItemGoals, jiraWorkItemComments, jiraWorkItemLinkedExternalPullRequests, jiraWorkItemLinkedExternalDeployments, confluencePageLinkedConfluencePages, confluencePageContributors.
- Caveats: Forge apps only; Jira/Confluence installs; org admin install consent; results permission-filtered for authenticated user; page size 25; raw Cypher unavailable — curated or persisted queries only.
- Dev report: Forge Rovo agent + 3 TWG actions ran ~0.8–2.6s each; gotchas — missing scopes → empty results, malformed GraphQL op names → HTTP 200 with errors. Validate GraphQL errors, not just status codes.

### Recommended architecture
Jira/Confluence UI → Forge app (UI Kit + resolvers + Forge storage) → Teamwork Graph (relationships) → Rovo Agent (reasoning/actions) → Rovo MCP (expose actions externally). Same Forge functions behind agent and MCP — no duplicate logic. Keep data in Atlassian for security story + possible "Runs on Atlassian" edge.

## 3. Problem validation
- A. Decision rationale disappears — "Jira's change history shows what changed, but not always the reasoning behind it" (Atlassian Community).
- B. Engineering knowledge disappears when people leave — HN: senior engineer spent 3 weeks reconstructing why a codebase was designed a certain way; "Every solution requires someone to manually write something. Nobody does."
- C. Context switching cost — decisions slower because info scattered across Jira/Slack/Confluence/email.
- D. Not a docs shortage — a separate Confluence decision doc dies because it's another place to maintain. Don't create another doc destination; make existing work more understandable.
- Interpretation: info isn't missing — it's disconnected from the people responsible, the work affected, the decisions that justified it, and the goals it served.

## 4. Ranked shortlist (scores /25: Real, Large, Significant, Relevant, Urgent)

| Rank | Product | Score |
|---|---|---|
| 1 | Ripple — Change Impact Radar | 24 |
| 2 | Whyline — Decision Provenance | 24 |
| 3 | Relay — Intelligent Project Handoffs | 23 |
| 4 | Handshake — Cross-team Dependency Contracts | 22 |
| 5 | ControlTrace — Policy-to-Work Traceability | 22 |

Ripple wins on stronger graph-native interaction + more visual demo. Whyline = easiest to implement. Relay = safest to finish/polish.

### Idea 1 — Ripple: Change Impact Radar (RECOMMENDED)
- Problem: When a team changes an important decision, nobody knows which other work needs to change too.
- ICP: eng orgs ~10–100 devs, multiple Jira projects, interconnected services, Jira+Confluence decisions. NOT: solo devs, non-Jira orgs, enterprise-architecture-platform seekers.
- Category: Apps for Software Teams. Bonus: Rovo Agents, MCP, TWG high; Marketplace medium.
- Features: (1) change detection via Jira issue/Confluence ref; (2) impact mapping via TWG (issues, goals, people, PRs, docs); (3) impact resolution — Rovo explains evidence, creates review tasks after approval.
- Distinction: doesn't just show dependencies — determines what needs reconsideration after something changes.
- 5 Whys root cause: organizational changes lack an actionable, continuously discoverable impact relationship.
- Solo feasibility: high if scoped to Jira issues, Confluence refs, goals, people, linked dev artifacts. Riskiest dep: TWG query coverage.
- Judge pokes: affected vs merely related? explain why flagged? permission-hidden edges? fresh-site reproducibility? works without big dataset?
- Demo hook: auth architecture change → 3 affected issues, 2 PRs, responsible engineers, affected goal → agent creates impact-review task. "We changed one decision. Ripple found the work that would otherwise have been forgotten."

### Idea 2 — Whyline: Decision Provenance
- Problem: engineers can't find why something was built a certain way.
- Features: decision capture (Jira/Confluence → structured record: choice, rationale, alternatives, owner, evidence); retrieval ("why was X done?"); evolution (superseded decisions preserved + linked).
- Root cause: cost of preserving rationale is immediate, benefit delayed/distributed.
- Easiest of top 3. Risk: extracting trustworthy rationale — explicit human approval, never let Rovo invent history.
- Demo hook: "Why legacy auth?" → original decision, rejected alternatives, approver, related issues, Confluence ref → then "is it still valid?" → finds superseding decision.

### Idea 3 — Relay: Intelligent Project Handoffs
- Problem: when someone leaves a project, next person doesn't know what they need.
- Features: handoff generation (assigned work, goals, docs, contributors, blockers); knowledge-gap detection (unowned decisions, undocumented deps); transfer workflow with acknowledgment.
- Easiest to finish polished. Risk: permission-aware relevance.
- Demo hook: ownership change → 12 work items, 3 blockers, 2 decisions, 4 collaborators, 1 missing owner.

### Idea 4 — Handshake: Cross-team Dependency Contracts
- Problem: when one team needs another's help, nobody knows if they agreed.
- Features: informal request → structured request (owner, deliverable, date); accept/reject/negotiate; show downstream work/goals affected.
- Root cause: no lightweight shared representation of an accepted organizational commitment.

### Idea 5 — ControlTrace: Policy-to-Work Traceability (Specialized Industries)
- Problem: company changes a rule, employees don't know which tasks/processes must change.
- ICP: compliance/quality managers in fintech/manufacturing/healthcare on Jira+Confluence. Solo feasibility medium — domain accuracy is the risk.

## 5. Why top three win strategically
- Ripple: very high graph dependency, high Rovo necessity, excellent demo, medium MVP difficulty.
- Whyline: high graph, high Rovo, excellent demo, low-medium MVP difficulty, medium-high differentiation.
- Relay: very high graph, medium-high Rovo, excellent demo, lowest MVP difficulty, high differentiation.
- Interpretation: Ripple shows what TWG is good at; Whyline solves the root knowledge problem most directly; Relay is safest to finish. A technically simple app with remarkable workflow can beat a sophisticated confusing one — judging is 20% each on implementation/design/need/innovation/video.

## 6. Marketplace prize realism
- Need vendor account, public listing, partner verification, security questionnaire, privacy policy, docs. Approval typically 10–15 business days.
- CodeGeist accepts EITHER listing OR Marketplace review ticket as evidence.
- Recommendation: build first, start vendor registration immediately, submit listing when functional, include ticket in Devpost. Don't jeopardize core submission for the bonus.

## 7. Recommended product: Ripple
One central promise: **Understand what a change breaks before it breaks your project.**
Not a dependency dashboard — a change-impact investigation and resolution tool.

### Draft PRD
Problem: eng teams make decisions affecting multiple work items/people/goals; relationships fragmented across Jira+Confluence; when a decision changes, teams keep working on outdated assumptions. Ripple makes relationships discoverable and turns changes into actionable reviews.
Users: eng managers, tech leads, architects, PMs on interconnected initiatives.
Measures of success (proposed): impact analysis <15s; ≥5 connected artifacts in seeded demo; 100% findings with evidence; 100% task creation in test flow; fresh-site install works; zero unsupported relationships stated as fact.
Scope IN: identify changed decision → retrieve context via TWG → evidence-backed impact report → user-approved review tasks.
Scope OUT: autonomous code changes, deploy blocking, Slack/Teams ingestion, arbitrary knowledge ingestion, full architecture viz, predictive scheduling.
User stories: EM wants affected work identified; tech lead wants to know WHY flagged; dev wants owner of affected work; PM wants review tasks created.
Journey: open Jira issue/Ripple UI → select decision → TWG retrieves context → Rovo produces impact assessment → user reviews → approves task creation.

### Suggested stack
Forge + UI Kit + Forge Functions + Forge Storage; Jira/Confluence REST; Teamwork Graph API; rovo:agent; rovo:action; rovo:mcp; rovo:skill.
Actions: get_change_context, analyze_impact, get_affected_owners, create_review_tasks — shared by Rovo and MCP.
Use asUser() for user-context ops; respect permission-filtered results.

### 90-second pitch (start small → go big)
0–20s problem: team changes one architectural decision; everyone involved knows; three other teams still work on old assumptions; nobody knows what needs to change until something breaks.
20–45s Ripple: connects decisions with affected people/projects/docs/work items; investigate a change → see impact; every finding has evidence.
45–70s demo: change auth decision → affected issues, dev work, engineers, goals; agent explains why + proposes reviews; approval → real Jira tasks.
70–90s vision: today helps eng teams understand decision impact; tomorrow extends org-wide. "Knowing what your org is doing isn't enough — you need to understand why, who depends on it, what happens when something changes. That's how teams ship with confidence. That's Ripple."

## 8. What NOT to build
- Another Jira dashboard (saturated, weak differentiation)
- Generic Rovo chatbot (platform already does this)
- Meeting summarizer
- AI-generated docs (easy demo, unprovable lasting value)
- Autonomous project manager (scope/failure modes)
- Generic dependency visualization (shows connections, doesn't resolve consequences)
- Full enterprise knowledge graph (too ambitious solo)
- External Slack ingestion (auth/sync/infrastructure risk)
- AI code reviewer (crowded)
- Fully autonomous change execution (dangerous)
- Anything collecting every possible artifact — differentiator is relationship quality via existing Atlassian context

## 9. Research references
requirements/rules pages; CodeGeist 2024/2025 winners (Atlassian blog + Devpost gallery); Forge Rovo Agent/Action/Skill/MCP/AgentConnector docs; TWG API/curated queries/changelog/limitations; Marketplace approval/security/listing guides; Atlassian Community pain threads; HN threads.

## 10. Final recommendation
Build Ripple. Category: Software Teams. Target bonuses: Rovo Agents, MCP, TWG, Marketplace (optional).
Why: theme alignment, TWG essential not decorative, Rovo does real work, MCP exposes utility beyond UI, visual demo, reasonable solo MVP with aggressive scope control.
Strategic thought: don't sell "AI that understands your org" — sell "software that makes organizational consequences visible." AI is the mechanism, context is the infrastructure, confidence is the outcome.
Next step suggested by ChatGPT: turn Ripple into technical spec — exact TWG queries, Forge manifest, action contracts, data model, first vertical slice.
