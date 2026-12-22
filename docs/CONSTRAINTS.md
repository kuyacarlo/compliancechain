# CONSTRAINTS — ComplianceChain

Inherits all of `/docs/CONSTRAINTS.md` (shared root). Project-specific overrides/additions:

## Scope

1. **Max 3 features** (Evidence Chain Inspector, Rovo Audit Agent, MCP release gate). No fourth.
2. **Deterministic checks are the product.** Pass/fail on compliance claims comes from accountId/timestamp/label/version comparisons — LLM output is summary-only, clearly labeled as such.
3. **No codebase access, no autonomous writes.** Human approves every remediation task / comment.
4. **TWG-first, REST fallback** — same dual-path rule as DecisionGuard. Sparse judge site must still demo.
5. **Audit templates are presets, not a rules engine.** Ship 2 templates max (e.g., SOC2 Change Control, MedTech Design Control); do not build a general policy DSL.

## Category note

Specialized Industries is narrower — domain accuracy IS the risk. Mitigate: templates anchored to observable artifacts (page version history, assignee fields, labels), not inferred intent.

## Dates

Same hard dates as DecisionGuard (MVP freeze ~Dec 12 staggered, hard freeze Dec 19, submit by Dec 21). Exact tier dates set when this project activates — see `docs/ROADMAP.md`.

## Kill criteria (project-specific)

- If JSM-specific scopes/behaviors block the panel on the demo site by its Tier-0 checkpoint → fall back to Jira Software issue panel (same checks, weaker "release" framing).
- If deterministic checks can't reach ≥3 meaningful flag types by MVP freeze → ship 2 flag types polished rather than 4 shallow.
