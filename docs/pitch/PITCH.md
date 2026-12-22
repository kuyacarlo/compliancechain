# CodeGeist 2026 — Guided Pitch Script & Cue Cards

Three self-contained sections, one per product. Each section is the full 2:00
spoken flow for its 12-slide deck — read it as cue cards: say one card, then
stop. Live tenant: `https://one-atlas-wywx.atlassian.net`.

**Cue-card delivery rules**

- One sentence per beat. If you start explaining the slide, stop talking.
- Point at the exact UI element you name (ticket key, verdict, button, precedent).
- If you blank: read the biggest thing on screen out loud — then move on.
- Demo video: say the lead-in, start it, stay quiet until it ends.
- Never narrate over the logo beat or the closing silence.

**Shared rules**

- **Deck runtime 2:00:** `0:00–0:15` business sell (slides 1–6) →
  `0:15–0:30` value (slide 7) → `0:30–1:00` 30-second silent demo video
  (slide 7 stays up) → `1:00–2:00` implementation (slides 8–12).
- **Impromptu cut (no deck, ~1:05–1:30):** hook → thesis → logo beat →
  scene/value → mechanism → agent → impact → closing → logo. Drop slides 5–6
  first if time is tight.
- **Before recording:** confirm live versions (DecisionGuard `v4.2.0`,
  ComplianceChain `v2.10.0`, DealBlocker Radar `v4.4.0`) and match on-screen
  strings verbatim.
- Never claim a live external `rovo:mcp` call unless terminal footage is on
  screen — say “declared over MCP, pending org-admin opt-in”.

---

## 1. DecisionGuard — Apps for Software Teams

**Deck:** `slides/decisionguard-pitch-deck.md` · **Runtime:** 2:00 ·
**Live:** `v4.2.0` · **Tone:** calm, precise, developer-to-developer.

### Cue cards — 2:00 flow

| # | Card | Say this | Time |
|---|---|---|---|
| 1 | Cover | “DecisionGuard — decisions, enforced.” | 0:00–0:02 |
| 2 | Thesis | “The team already said no. The next ticket says yes.” | 0:02–0:06 |
| 3 | Beat | *(silence — logo only)* | 0:06–0:08 |
| 4 | Scene | “ADR-001 rejected stateless tokens. Four days later, MOBL-59 asks for them anyway.” | 0:08–0:11 |
| 5 | Failures | “Decisions live in Confluence. Work happens in Jira. Agents read the ticket — nobody reads the ADR.” | 0:11–0:13 |
| 6 | Equation | “Decision Ledger, Decision Archaeologist, Drift Gate. Together: decisions enforced.” | 0:13–0:15 |
| 7 | Start Here | “MOBL-59 is flagged the moment it contradicts ADR-001 — cited source, owner, date. One click creates review task MOBL-69. That human click is the only write.” | 0:15–0:30 |
| ▶ | Demo | “Here it is live on MOBL-59.” *(play 30s silent cut — no talking; trim the 35.3s v8 cut)* | 0:30–1:00 |
| 8 | How It Works | “One serverless Forge app. Reads Jira and Confluence as the signed-in user. Matches ADR terms, links, and labels in code — zero LLM in the flag path. Rovo explains with source and date. A human click creates the review task.” | 1:00–1:16 |
| 9 | Agent | “In Rovo Chat, the Decision Archaeologist returns ADR-001 with date, owner, relation, and suggested action — or refuses to answer. It never invents history.” | 1:16–1:30 |
| 10 | Impact | “Four days silent. One click to catch it. Zero LLM in the flag path. Drift shows up on the ticket before code is written.” | 1:30–1:45 |
| 11 | Closing | “The team already said no. Now the ticket knows. DecisionGuard — decisions, enforced.” | 1:45–1:55 |
| 12 | Logo | “Thank you.” | 1:55–2:00 |

**If you blank on slide 7:** read the card on screen — “Contradicts ADR-001. Cited source, owner, date.” Then point at the blue button: “One click creates review task MOBL-69.”

**Don't say:** “always catches everything”; `rovo:mcp` is live for external
clients; the agent writes to Jira.

---

## 2. ComplianceChain — Apps for Specialized Industries

**Deck:** `slides/compliancechain-pitch-deck.md` · **Runtime:** 2:00 ·
**Live:** `v2.10.0` · **Tone:** telemetry-grade, unvarnished, exact. Never let
“AI” own the verdict.

### Cue cards — 2:00 flow

| # | Card | Say this | Time |
|---|---|---|---|
| 1 | Cover | “ComplianceChain — proof before ship.” | 0:00–0:02 |
| 2 | Thesis | “The release is done. The evidence isn't.” | 0:02–0:06 |
| 3 | Beat | *(silence — logo only)* | 0:06–0:08 |
| 4 | Scene | “CLSD-10: three production changes, seven blocking flags.” | 0:08–0:11 |
| 5 | Failures | “Stale SOPs. Self-approvals. Predated approvals. Missing sign-offs.” | 0:11–0:13 |
| 6 | Equation | “Ticket, current SOP, independent reviewer — one deterministic verdict.” | 0:13–0:15 |
| 7 | Start Here | “CLSD-10 fails with seven cited flags — stale SOP, self-approval, missing sign-off. Clean release CLSD-14 passes with zero. Code owns pass/fail, Rovo only formats, humans approve remediation.” | 0:15–0:30 |
| ▶ | Demo | “Here is release CLSD-10.” *(play 30s silent cut — no talking; trim the 31.13s cut)* | 0:30–1:00 |
| 8 | How It Works | “One serverless Forge app. Reads the issue, SOP page, and approval comments as the user. Checks accountId, timestamps, and versions in code — zero LLM in the verdict path. Rovo formats the verdict; it never decides it. Remediation waits for a human click.” | 1:00–1:16 |
| 9 | Agent | “The Audit Readiness Agent calls the deterministic tool and returns the same cited verdict: FAIL on CLSD-10. If an SOP is unreadable, it warns instead of inventing evidence.” | 1:16–1:30 |
| 10 | Impact | “Seven flags on one release — every one cited. Three issues in CLSD-10, zero flags on clean CLSD-14, PASS. Manual evidence prep becomes one deterministic gate.” | 1:30–1:45 |
| 11 | Closing | “The release is done. Now the evidence is too. ComplianceChain — proof before ship.” | 1:45–1:55 |
| 12 | Logo | “Thank you.” | 1:55–2:00 |

**If you blank on slide 7:** read the panel — “Release gate: FAIL — seven blocking flags.” Point at one row: “Every flag cites its SOP version and timestamp.”

**Don't say:** AI decides compliance; MCP is verified live externally;
TWG is the only source (REST-first with TWG enrichment).

---

## 3. DealBlocker Radar — Apps for Business Teams

**Deck:** `slides/dealblocker-pitch-deck.md` · **Runtime:** 2:00 ·
**Live:** `v4.4.0` · **Tone:** clear, forensic, non-speculative.

### Cue cards — 2:00 flow

| # | Card | Say this | Time |
|---|---|---|---|
| 1 | Cover | “DealBlocker Radar — surface precedent, unblock deals.” | 0:00–0:02 |
| 2 | Thesis | “Legal already answered. The deal still waits.” | 0:02–0:06 |
| 3 | Beat | *(silence — logo only)* | 0:06–0:08 |
| 4 | Scene | “MOBL-61 answered the EU data-retention exception last month. MOBL-67 is waiting on it now.” | 0:08–0:11 |
| 5 | Failures | “Repeat questions. Fresh investigations. Stalled approvals. Pinged approvers.” | 0:11–0:13 |
| 6 | Equation | “Stalled request, closed tickets, policy — ranked precedent.” | 0:13–0:15 |
| 7 | Start Here | “MOBL-67 shows five ranked precedents. Top match MOBL-61: score 9, 44% keyword overlap, approver JC Santos. Rovo drafts an advisory handoff brief; a human sends it. Similar is never called identical.” | 0:15–0:30 |
| ▶ | Demo | “Here's MOBL-67 live.” *(play 30s silent cut — no talking; trim the 35.43s cut)* | 0:30–1:00 |
| 8 | How It Works | “One serverless Forge app. Reads Jira, JSM, and Confluence as the user. Scores stall and precedent from request type, shared labels, keyword overlap, and policy — zero LLM. Rovo drafts the brief. A human reviews and sends it.” | 1:00–1:16 |
| 9 | Agent | “The Precedent and Handoff Agent reads MOBL-61, pulls the stall signals, and drafts the advisory brief with matched signals and sources. Advisory — never identical.” | 1:16–1:30 |
| 10 | Impact | “Five precedents, ranked. 44% keyword overlap, score 9. Stalled approvals start from a ranked answer, not a blank search.” | 1:30–1:45 |
| 11 | Closing | “Legal already answered. Now the deal moves. DealBlocker Radar — surface precedent, unblock deals.” | 1:45–1:55 |
| 12 | Logo | “Thank you.” | 1:55–2:00 |

**If you blank on slide 7:** read the top of the card — “Stalled waiting on approver. Five ranked precedents. Top match: MOBL-61.” Point at the green badge and the reason list.

**Live-state check (OPEN, Dec 23):** the recaptured panel
(`projects/dealblocker/demo/shots/hero-band.png`) shows MOBL-67 as
`Stalled — 55h since activity` with `no activity for 55h (> 48h)`. Slide 7's
capture (`slides/assets/img/db-panel.png`) still reads
`Stalled — waiting on approver`. Re-seed or recapture before recording so the
spoken line matches the screen.

**Don't say:** “identical precedent” (advisory — similar is not identical);
the agent sends comments or emails automatically; MCP is live externally.

---

## Shared build & verify checklist

- [ ] `bash slides/build.sh` — all three 12-slide decks build with no warnings.
- [ ] Open each HTML at 1280×720; click all 12 slides; no line, stat, or capture clipped.
- [ ] Live versions match: DecisionGuard `v4.2.0`, ComplianceChain `v2.10.0`, DealBlocker Radar `v4.4.0`.
- [ ] DealBlocker slide 7 capture matches the live MOBL-67 badge (re-seed or recapture — see OPEN note).
- [ ] Timing: problem/solution done by `0:15`, value by `0:30`, demo `0:30–1:00`, technical `1:00–2:00`. If over, cut words; do not move the demo.
- [ ] On-screen strings verbatim: `Release gate: FAIL — 7 blocking flag(s)`, `Precedent & Stall Card`, `Advisory Handoff Brief (Draft)`, `Stalled — waiting on approver` (or refreshed capture).
- [ ] Never claim a live external `rovo:mcp` call unless terminal footage is on screen.
