# CodeGeist 2026 — Pitch Script

Live tenant: `https://one-atlas-wywx.atlassian.net`. Read it aloud, keep the
beat, say it in your own words.

---

## 1. DecisionGuard — Apps for Software Teams

`decisionguard-pitch-deck.md` · 2:00 · live `v4.2.0`

**1 · Title card** `0:00–0:02` — *(logo only, no line)*

**2 · Thesis** `0:02–0:06` — "The team already said no. The next ticket says yes."

**3 · Main problem** `0:06–0:09` — "Four days ago, a Confluence decision record rejected stateless tokens. Today, a new ticket asks for them anyway."

**4 · Problem list** `0:09–0:11` — "Decisions live in Confluence. Work lives in Jira. Agents read the ticket — nobody reads the decision."

**5 · Title card** `0:11–0:13` — *(silence, logo only)*

**6 · Equation** `0:13–0:15` — "A Decision Ledger on the ticket, a Decision Archaeologist in Rovo Chat, a Drift Gate at code time. Decisions enforced."

**7 · Start Here** `0:15–0:30` — "The ticket is flagged the moment it contradicts the decision — cited source, owner, date. One click creates the review task. That click is the only write."

**▶ Demo** `0:30–1:00` — narrate over the 30s cut:
- `0:00–0:08` → "This ticket proposes stateless JWTs. DecisionGuard checks it against the decision record and flags the contradiction — cited source, owner, date."
- `0:08–0:14` → "A human clicks Approve — creating the review task. That click is the only write."
- `0:14–0:25` → "Ask the Decision Archaeologist: it cites the decision, the rejected terms, the date, the owner — zero invented history."
- `0:25–0:30` → "A clean ticket shows green Supports. DecisionGuard — decisions, enforced."

**8 · How It Works** `1:00–1:16` — "One serverless Forge app. It reads Jira and Confluence as the user, and matches terms, links, and labels in code — no LLM in the flag path. Rovo explains the flag with its source and date. A human makes the write."

**9 · Agent** `1:16–1:30` — "In Rovo Chat, the Decision Archaeologist returns the decision with its date, owner, relation, and suggested action — or refuses to answer. It never invents history."

**10 · Impact** `1:30–1:45` — "Before, drift sat silent for four days. Now it shows on the ticket before code is written — measured by time-to-detection, and review tasks traced to a decision."

**11 · Closing** `1:45–1:50` — "The team already said no. Now the ticket knows. DecisionGuard — decisions, enforced."

**12 · Logo** `1:50–1:53` — *(logo only, no line)*

---

## 2. ComplianceChain — Apps for Specialized Industries

`compliancechain-pitch-deck.md` · 2:00 · live `v2.10.0`

**1 · Title card** `0:00–0:02` — *(logo only, no line)*

**2 · Thesis** `0:02–0:06` — "The release is done. The evidence isn't."

**3 · Main problem** `0:06–0:09` — "This release ships three production changes — and carries seven blocking flags."

**4 · Problem list** `0:09–0:11` — "Stale SOPs. Self-approvals. Predated approvals. Missing sign-offs."

**5 · Title card** `0:11–0:13` — *(silence, logo only)*

**6 · Equation** `0:13–0:15` — "A ticket, the current SOP, an independent reviewer — one deterministic verdict."

**7 · Start Here** `0:15–0:30` — "The release fails on seven cited flags — stale SOP, self-approval, missing sign-off. A clean release passes with zero. Code owns pass/fail. Rovo only formats. Humans approve the fix."

**▶ Demo** `0:30–1:00` — narrate over the 30s cut:
- `0:00–0:07` → "This release ticket carries three production changes. Each is checked against the current Confluence SOP — version, timestamp, accountId, owner."
- `0:07–0:13` → "Seven blocking flags: stale SOP, self-approval, missing sign-off. Pass or fail is deterministic — no LLM in the verdict path."
- `0:13–0:23` → "Ask the Audit Readiness Agent: it calls the deterministic tool and returns the same cited FAIL verdict — summarizing, never deciding. Remediation waits for a human."
- `0:23–0:30` → "A clean release turns green: PASS. ComplianceChain — proof before ship."

**8 · How It Works** `1:00–1:16` — "One serverless Forge app. It reads the issue, the SOP page, and the approval comments as the user — then checks accountId, timestamps, and versions in code. No LLM in the verdict path. Rovo formats the verdict; it never decides it. Remediation waits for a human click."

**9 · Agent** `1:16–1:30` — "The Audit Readiness Agent calls the deterministic tool and returns the same cited verdict — FAIL. If an SOP can't be read, it warns instead of inventing evidence."

**10 · Impact** `1:30–1:45` — "One release, seven cited flags, caught before ship. Evidence prep that took days is now one gate — and every verdict points to its SOP version and timestamp."

**11 · Closing** `1:45–1:50` — "The release is done. Now the evidence is too. ComplianceChain — proof before ship."

**12 · Logo** `1:50–1:53` — *(logo only, no line)*

---

## 3. DealBlocker Radar — Apps for Business Teams

`dealblocker-pitch-deck.md` · 2:00 · live `v4.4.0`

**1 · Title card** `0:00–0:02` — *(logo only, no line)*

**2 · Thesis** `0:02–0:06` — "Legal already answered. The deal still waits."

**3 · Main problem** `0:06–0:09` — "Last month, a closed ticket answered the EU data-retention exception. Today, another ticket is waiting on the same answer."

**4 · Problem list** `0:09–0:11` — "Repeat questions. Fresh investigations. Stalled approvals. Pinged approvers."

**5 · Title card** `0:11–0:13` — *(silence, logo only)*

**6 · Equation** `0:13–0:15` — "A stalled request, closed tickets, and policy — ranked precedent."

**7 · Start Here** `0:15–0:30` — "This stalled request shows five ranked precedents. The top match is a closed issue — score 9, 44% keyword overlap, the same approver. Rovo drafts an advisory handoff brief; a human sends it. Similar is never identical."

**▶ Demo** `0:30–1:00` — narrate over the 30s cut:
- `0:00–0:07` → "This Acme renewal is stalled on an EU data-retention approval. A closed issue answered it last month."
- `0:07–0:15` → "DealBlocker Radar flags the stall and ranks similar closed tickets — matched signals, policy page, the same approver. Similar, never identical."
- `0:15–0:25` → "Ask the Precedent and Handoff Agent: it calls the same tools and drafts an advisory handoff brief. A human reviews and sends it."
- `0:25–0:30` → "The resolved issue shows Not stalled. DealBlocker Radar — surface precedent, unblock deals."

**8 · How It Works** `1:00–1:16` — "One serverless Forge app. It reads Jira, JSM, and Confluence as the user, and scores the stall and its precedents from request type, shared labels, keyword overlap, and policy — no LLM. Rovo drafts the brief. A human reviews and sends it."

**9 · Agent** `1:16–1:30` — "The Precedent and Handoff Agent reads the closed issue, pulls the stall signals, and drafts the advisory brief — with matched signals and sources. Advisory, never identical."

**10 · Impact** `1:30–1:45` — "A stalled approval starts from a ranked answer, not a blank search — the top precedent one click away, measured by time-to-unblock and reused answers."

**11 · Closing** `1:45–1:50` — "Legal already answered. Now the deal moves. DealBlocker Radar — surface precedent, unblock deals."

**12 · Logo** `1:50–1:53` — *(logo only, no line)*
