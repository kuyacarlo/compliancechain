# CodeGeist 2026 — Pitch Script (v01, tightened)

Live tenant: `https://one-atlas-wywx.atlassian.net`. Tight script ≈1:45 spoken —
leaves ~15s to ad-lib inside the 2:00. Demo beats ≈15 words each so the 30s cut
holds.

---

## 1. DecisionGuard — Apps for Software Teams

`decisionguard-pitch-deck.md` · 2:00 · live `v4.2.0`

**1 · Title card** `0:00–0:02` — *(logo only, no line)*

**2 · Thesis** `0:02–0:06` — "The team already said no. The next ticket says yes."

**3 · Main problem** `0:06–0:09` — "Four days ago, a decision record rejected stateless tokens. Today, a ticket asks for them anyway."

**4 · Problem list** `0:09–0:11` — "Decisions live in Confluence. Work lives in Jira. Agents read the ticket — nobody reads the decision."

**5 · Title card** `0:11–0:13` — "DecisionGuard — decisions, enforced."

**6 · Equation** `0:13–0:15` — "Ledger on the ticket, Archaeologist in Rovo Chat, Drift Gate at code time. Decisions enforced."

**7 · Start Here** `0:15–0:30` — "The ticket is flagged against the decision — cited source, owner, date. One click creates the review task. That click is the only write."

**▶ Demo** `0:30–1:00` — narrate over the 30s cut:
- `0:00–0:08` → "This ticket proposes stateless JWTs. DecisionGuard flags the contradiction against the decision record — cited source, owner, date."
- `0:08–0:14` → "A human clicks Approve. Review task created. That click is the only write."
- `0:14–0:25` → "Ask the Decision Archaeologist: it cites the decision, the rejected terms, the date, the owner."
- `0:25–0:30` → "A clean ticket shows green Supports. Decisions, enforced."

**8 · How It Works** `1:00–1:16` — "One Forge app. Reads Jira and Confluence as the user. Matches in code — no LLM in the flag path. Rovo explains with source and date. A human makes the write."

**9 · Agent** `1:16–1:30` — "In Rovo Chat, the Decision Archaeologist returns the decision with date, owner, relation, and action — or refuses. Never invents history."

**10 · Impact** `1:30–1:45` — "Before, drift sat silent for four days. Now it shows on the ticket before code — measured by time-to-detection."

**11 · Closing** `1:45–1:50` — "The team already said no. Now the ticket knows. Decisions, enforced."

**12 · Logo** `1:50–1:53` — *(logo only, no line)*

---

## 2. ComplianceChain — Apps for Specialized Industries

`compliancechain-pitch-deck.md` · 2:00 · live `v2.10.0`

**1 · Title card** `0:00–0:02` — *(logo only, no line)*

**2 · Thesis** `0:02–0:06` — "The release is done. The evidence isn't."

**3 · Main problem** `0:06–0:09` — "This release ships three production changes — and carries seven blocking flags."

**4 · Problem list** `0:09–0:11` — "Stale SOPs. Self-approvals. Predated approvals. Missing sign-offs."

**5 · Title card** `0:11–0:13` — "ComplianceChain — proof before ship."

**6 · Equation** `0:13–0:15` — "Ticket, current SOP, independent reviewer — one deterministic verdict."

**7 · Start Here** `0:15–0:30` — "The release fails on seven cited flags. A clean release passes with zero. Code owns pass/fail. Rovo only formats. Humans approve the fix."

**▶ Demo** `0:30–1:00` — narrate over the 30s cut:
- `0:00–0:07` → "This release carries three production changes. Each checked against the current SOP — version, timestamp, accountId, owner."
- `0:07–0:13` → "Seven blocking flags: stale SOP, self-approval, missing sign-off. Deterministic — no LLM in the verdict path."
- `0:13–0:23` → "Ask the Audit Readiness Agent: it calls the deterministic tool and returns the same cited FAIL — never deciding."
- `0:23–0:30` → "A clean release turns green: PASS. Proof before ship."

**8 · How It Works** `1:00–1:16` — "One Forge app. Reads the issue, SOP, and approvals as the user. Checks accountId, timestamps, versions in code — no LLM. Rovo formats, never decides. Remediation waits for a human."

**9 · Agent** `1:16–1:30` — "The Audit Readiness Agent calls the deterministic tool and returns the same verdict — FAIL. If an SOP can't be read, it warns instead of inventing evidence."

**10 · Impact** `1:30–1:45` — "One release, seven cited flags, caught before ship. Days of evidence prep become one gate — every verdict points to its SOP version and timestamp."

**11 · Closing** `1:45–1:50` — "The release is done. Now the evidence is too. Proof before ship."

**12 · Logo** `1:50–1:53` — *(logo only, no line)*

---

## 3. DealBlocker Radar — Apps for Business Teams

`dealblocker-pitch-deck.md` · 2:00 · live `v4.4.0`

**1 · Title card** `0:00–0:02` — *(logo only, no line)*

**2 · Thesis** `0:02–0:06` — "Legal already answered. The deal still waits."

**3 · Main problem** `0:06–0:09` — "Last month, a closed ticket answered the EU data-retention exception. Today, another ticket waits on the same answer."

**4 · Problem list** `0:09–0:11` — "Repeat questions. Fresh investigations. Stalled approvals. Pinged approvers."

**5 · Title card** `0:11–0:13` — "DealBlocker Radar — surface precedent, unblock deals."

**6 · Equation** `0:13–0:15` — "Stalled request, closed tickets, policy — ranked precedent."

**7 · Start Here** `0:15–0:30` — "This stalled request shows five ranked precedents. Top match: a closed issue — score 9, 44% overlap, the same approver. Rovo drafts; a human sends. Similar is never identical."

**▶ Demo** `0:30–1:00` — narrate over the 30s cut:
- `0:00–0:07` → "This Acme renewal is stalled on an EU data-retention approval. A closed issue answered it last month."
- `0:07–0:15` → "Radar flags the stall and ranks similar closed tickets — matched signals, policy page, the same approver."
- `0:15–0:25` → "Ask the Precedent and Handoff Agent: same tools, drafts an advisory handoff brief. A human reviews and sends."
- `0:25–0:30` → "The resolved issue shows Not stalled. Surface precedent, unblock deals."

**8 · How It Works** `1:00–1:16` — "One Forge app. Reads Jira, JSM, Confluence as the user. Scores stall and precedent from request type, labels, overlap, policy — no LLM. Rovo drafts. A human sends."

**9 · Agent** `1:16–1:30` — "The Precedent and Handoff Agent reads the closed issue, pulls the stall signals, drafts the advisory brief with sources. Advisory, never identical."

**10 · Impact** `1:30–1:45` — "A stalled approval starts from a ranked answer, not a blank search — the top precedent one click away, measured by time-to-unblock."

**11 · Closing** `1:45–1:50` — "Legal already answered. Now the deal moves. Surface precedent, unblock deals."

**12 · Logo** `1:50–1:53` — *(logo only, no line)*
