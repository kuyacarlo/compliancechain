# DECISION — grilling ChatGPT vs Google outputs

## Verdict up front
**Both AIs converged on the same product.** "Ripple" (ChatGPT) and "DecisionGuard" (Google) are ~80% the same app: surface decision provenance + drift/conflict detection on Jira issues via Teamwork Graph, with a Rovo agent for reasoning and MCP tools for coding agents. The real decision isn't *which idea* — it's which framing/feature-emphasis to build, and a few factual corrections Google got right.

## Contradictions resolved

| Claim | ChatGPT | Google | Verdict |
|---|---|---|---|
| Bonus stacking | "target four bonus prizes" implies multiple payouts | 1 Grand + 1 Bonus cap per submission | **Google correct** (verified vs rules + 3 secondary sources). Build all capabilities for eligibility, but expect only one bonus payout. |
| Runway | assumed ~6 weeks | corrected to ~17 days (from Dec 5) | **Google correct.** Today Dec 6 → ~16 days. This kills Marketplace bonus hopes and several "nice" features. |
| rovo:agentConnector | lists as option, "more engineering" | skip — 55s cap, Jira-only, non-prod tester failures, FRGEAP-2077 blocks | **Google correct.** Skip it. |
| rovo:skill stability | "Preview, limitations" | Preview Oct 2, 2026 + community bug (skill exposes ALL app actions) | Both agree it's usable; Google adds the scoping bug — declare skills explicitly on rovo:agent and test. |
| TWG failure modes | empty results on missing scopes, GraphQL HTTP-200-with-errors | adds: unnamed queries → DataFetchingException, ~128 calls/20s rate limit, must use `company_operation` names | **Google more complete.** |
| Rovo on dev sites | not mentioned | classic free `*-dev` sites lack Rovo; need paid/trial Cloud | **Google correct — critical logistics.** |
| Marketplace bonus | "submit review ticket, don't jeopardize" | same conclusion, stronger evidence (14-day median, 64% rejection, 40-45d report) | Both agree: **deprioritize Marketplace**. |

## Where they genuinely differ

**ChatGPT's Ripple** emphasizes *change → impact propagation*: "we changed one decision, find the work that would break." Forward-looking, graph-traversal-heavy, flashier demo (impact map).

**Google's DecisionGuard** emphasizes *decision → constraint enforcement*: Jira ticket contradicts a Confluence ADR → flag it; MCP tool lets Cursor/Claude check constraints before writing code. Backward-looking provenance + proactive drift gate. Adds the killer demo: coding agent blocked by org policy via `rovo:mcp`.

**Assessment:** Google's version has the stronger demo hook (external AI agent stopped by org context = instantly legible "wow" to judges) and the MCP bonus path is more differentiated. ChatGPT's impact-propagation angle is flashier but depends more heavily on TWG graph edges actually existing in the judge's seeded data — riskier on a fresh site. Google's dual-path (TWG first, Jira/Confluence REST fallback) is the more robust architecture.

## Recommendation: build the merge

**Working name: DecisionGuard** (or keep "Ripple" if you prefer the name — name matters less than demo).

Core loop (one sentence): *Open a Jira issue → see which standing decisions it touches or contradicts → ask the Rovo agent why → get evidence + optionally create a review task / ADR amendment.*

Feature scope (max 3, per manual):
1. **Issue-panel Decision Ledger** — TWG traversal surfaces linked Confluence ADRs, decision owners, goals; flags contradictions. (TWG bonus + core value)
2. **Rovo Agent + SKILL.md playbook** — "decision archaeologist": traces "why did we decide X", drafts ADR amendment only on human confirm. (Agents bonus)
3. **rovo:mcp drift gate** — `get_decision_context` + `check_decision_conflict` tools so Cursor/Claude check org constraints pre-code. (MCP bonus + best demo moment)

Category: **Apps for Software Teams**. Target bonuses for *eligibility*: Agents + MCP + TWG (accept only one will pay).

## Why this survives the grill
- Problem scores 5/5 Real/Large/Urgent on both rubrics — practitioner quotes converge (lost "why", stale docs, AI agents shipping wrong architecture faster).
- TWG is essential not decorative → hits the hackathon theme squarely.
- Solo-feasible in 16 days IF scope is ruthlessly cut (Google's blueprint is more realistic than ChatGPT's).
- Differentiation: prior winners prove workflow-embedded > chatbot; the MCP/coding-agent angle is fresh vs 2025 winners.

## Top risks (ordered)
1. **TWG access/latency on judge's fresh site** — silent empty results, rate limits, indexing lag. Mitigate: dual-path resolver (TWG → REST fallback) + "Seed Demo Context" button creating ADR + conflicting epic + linked issues so judges see full workflow in <90s.
2. **Rovo availability on dev site** — need Standard/Premium trial Cloud site, not free `-dev`. Do this day 1.
3. **Fabricated rationale** — agent must cite sources, never invent decisions; human-confirm all writes; deterministic checks (accountId, timestamps) over LLM judgment for authz/compliance-ish claims.
4. **16-day timeline** — freeze features Dec 19; submit Dec 21 PHT.

## 16-day plan (merged from Google, adjusted)
- **Dec 6–7:** Forge scaffold, Jira+Confluence working, TWG scopes/queries tested, Rovo agent deployed, trial site provisioned. *Checkpoint: TWG works or pivot to REST-only Whyline.*
- **Dec 8–10:** Issue panel + context retrieval + evidence display.
- **Dec 11–13:** Rovo agent + skill + analyze_impact + human-approved task creation. *Checkpoint: full workflow E2E.*
- **Dec 14–16:** rovo:mcp exposure + polish + empty/permission states + demo seeder.
- **Dec 17–19:** Fresh-site install test, permission tests, record footage, fix.
- **Dec 20–21:** Final video, English writeup, install instructions, Devpost submit. *Submit Dec 21, not Dec 22.*
- Marketplace: skip unless everything else is done early.

## Open questions for user
1. Pick final name: DecisionGuard vs Ripple vs other?
2. Do you have/will get an Atlassian Cloud site with Rovo (paid/trial)? Needed for dev AND demo recording.
3. Category confirm: Software Teams (both AIs agree — confirm you accept that vs Business Teams).
4. Multiple submissions allowed — enter a second small project later if time permits? (Probably not with 16 days.)
