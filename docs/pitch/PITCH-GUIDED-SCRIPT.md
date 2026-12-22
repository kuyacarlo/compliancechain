# Guided Pitch Script — all 3 apps (one-take)

Purpose: **what to highlight on screen at each stage** (not a word-for-word narration script). Sectioned per slide/beat. Match the on-screen strings verbatim when you call them out.

Global rules (apply to all 3):
- Keep it < ~3:00 total per video; judges won't watch past ~3 min. Open with a 1-line problem, close with the app name + category.
- Emphasize: **deterministic/cited evidence**, **human approves/actions**, **Rovo uses real tools** (not vibes). Mention Teamwork Graph where shown (`via Teamwork Graph` / `TWG: reachable`).
- Do **not** claim "AI decides pass/fail" or "identical precedent" or "agent auto-sends." Do **not** claim a live MCP terminal/external-MCP call unless it’s on screen.
- Use the real on-screen labels (quoted below) so claims match what judges see.

---

## 1) DecisionGuard (Apps for Software Teams)
- Video: `projects/decisionguard/demo/video/decisionguard-demo-v8.mp4` (35.3s, 1920x1080, silent)
- Install: https://is.gd/m0UbSn
- Core message: standing decisions (ADRs) are enforced where work happens; contradictions are cited, humans decide.

### Slide 1 — Hook: contradiction on the issue (0:00.0–0:08.1, MOBL-59)
**Show/highlight:**
- `MOBL-59` issue context (cold open) + the `Decision Ledger` panel.
- `1 possible contradiction(s)` and `via Teamwork Graph`.
- Source: `ADR-001: Reject stateless tokens for auditability` (Confluence ADR).
- Red `Contradicts` badge + evidence/source links (cited, traceable).

### Slide 2 — Human-in-the-loop action (0:08.1–0:15.0)
**Show/highlight:**
- Click `Approve & create review task` (agent proposes; human approves).
- `Creating…` → real result: **`Review task created: MOBL-69`** (real Jira action).

### Slide 3 — Ask the agent in context (0:15.0–0:20.5)
**Show/highlight:**
- Click `Ask the agent` → `Opening…` → Rovo drawer opens on `MOBL-59` (same issue context).

### Slide 4 — Cited agent explanation (0:20.5–0:28.5)
**Show/highlight:**
- `Decision Archaeologist` answer.
- Cited facts: `ADR-001`, `Last Updated: 2026-12-05`, `Relation: contradicts (High confidence)`.
- `Why it conflicts`, `Suggested Action: JC Santos`.
- Point: explanation is grounded in the cited ADR/sources (zero invented history). *(MCP is declared in manifest but not shown live here — do not claim a live external MCP call.)*

### Slide 5 — Clean/pass case (0:28.5–0:32.8, MOBL-58)
**Show/highlight:**
- Clean cut to `MOBL-58`.
- Green `Supports` badge + `via Teamwork Graph` + same `ADR-001` source.
- Point: aligned tickets pass (not “always flag”).

### Slide 6 — Close (0:32.8–0:35.3)
**Show/highlight:**
- DecisionGuard logo/endcard. Close: “DecisionGuard — Decisions, enforced.” (Apps for Software Teams).

---

## 2) ComplianceChain (Apps for Specialized Industries)
- Video: `projects/compliancechain/demo/video/compliancechain-demo-v2.mp4` (31.1s, 1920x1080, silent)
- Install: https://is.gd/4Ik9pK
- Core message: a release is gated by deterministic, cited evidence (SOP version + independent review) — not AI judgment.

### Slide 1 — Risky release context (0:00.0–0:03.1, CLSD-10)
**Show/highlight:**
- `CLSD-10` `ComplianceChain Demo Release — Q4 change control` + child items `CLSD-11/12/13`.
- Set up: real release work about to ship.

### Slide 2 — Deterministic evidence audit (0:03.1–0:07.1)
**Show/highlight:**
- Scroll across blocking flags: `stale-sop`, `self-approval`, `approval-predates-sop-update`, `missing-approval`.
- Evidence cites SOP version/timestamps/UTC/accountIds + `CLSD-11/12/13 SOP evidence`.
- `TWG owners: JC Santos`.
- Point: computed from accountIds/timestamps/labels/page versions (deterministic).

### Slide 3 — Gate verdict + agent handoff (0:07.1–0:12.1)
**Show/highlight:**
- `Evidence Chain — CLSD-10` header + `Release gate: FAIL — 7 blocking flag(s)`.
- `TWG: reachable`.
- Click **`Ask Audit Agent`** → Rovo drawer opens.
- Point: pass/fail is deterministic (zero LLM in verdict path); human triggers agent.

### Slide 4 — Agent uses real tools (0:12.1–0:15.1)
**Show/highlight:**
- Rovo prompt/thinking → **`Invoking tool: Read skills for agents`** → **`Invoking tool: Get release evidence`**.
- Point: tool-backed, deterministic evidence (no invented history).

### Slide 5 — Cited verdict summary (0:15.1–0:23.6)
**Show/highlight:**
- Rovo answer: **`Audit Verdict: FAIL`** + `Summary of Flags` table.
- Rows cite `CLSD-11` `self-approval` `JC Santos`, `stale-sop`, `approval-predates-sop-update`, `CLSD-12` `missing-approval`.
- Point: agent summarizes/proposes remediation for human approval; it does not decide compliance.

### Slide 6 — Clean/pass case (0:23.6–0:28.6, CLSD-14)
**Show/highlight:**
- Clean cut to **`CLSD-14`**.
- Green **`Release gate: PASS`**, `1 issue(s) audited · 0 flag(s) · TWG: reachable`, `No compliance flags on this evidence chain.`, `TWG owners: JC Santos`.
- Point: passes when rules are genuinely met (fresh SOP v2, independent review).

### Slide 7 — Close (0:28.6–0:31.1)
**Show/highlight:**
- Logo/endcard. Close: “ComplianceChain. Deterministic proof before you ship.”

---

## 3) DealBlocker Radar (Apps for Business Teams)
- Video: `projects/dealblocker/demo/video/dealblocker-demo-v2.mp4` (35.4s, 1920x1080, silent)
- Install: https://is.gd/zm5WRV
- Core message: stalled approvals get similar, cited precedent + the right approver — advisory, deterministic, human-reviewed.

### Slide 1 — Stalled deal (0:00.0–0:04.2, MOBL-67)
**Show/highlight:**
- `MOBL-67` (`Exception: custom EU data-retention terms for Acme renewal`) + description.
- `Precedent & Stall Card` comes into view.
- Point: a real approval is blocked on a question the org has answered before.

### Slide 2 — Deterministic stall + ranked precedent (0:04.2–0:09.5)
**Show/highlight:**
- `Stalled — waiting on approver`.
- Stall signals: `approval-pending`, `waiting-on-approver`.
- Green `high confidence` match **`MOBL-61`** (EU DPA precedent) + matched signals + `Approver: JC Santos` + `Open source`.
- Also `MOBL-66` & `MOBL-65` shown/ranked.
- Point: deterministic stall + ranked “why it matched” (not a guess).

### Slide 3 — Advisory + permission-aware (0:09.5–0:13.6)
**Show/highlight:**
- Scroll to `MOBL-64`, `MOBL-63`.
- Disclaimer: `Precedents are advisory — similar is not identical`.
- `Ask the agent` + `Seed demo corpus`.
- Point: advisory only; permission-filtered (`api.asUser()`).

### Slide 4 — Agent runs deterministic tools (0:13.6–0:17.6)
**Show/highlight:**
- Rovo `Precedent & Handoff Agent` drawer.
- Live tool calls: `Read Skills for agents`, `Get stall signals`, `Find precedent`.
- Point: agent uses the same deterministic tools.

### Slide 5 — Agent surfaces result (0:17.6–0:21.9)
**Show/highlight:**
- `Stall Signals` + `Precedents Found` citing `MOBL-61` (`Confidence: High`, `Original Approver: JC Santos`).

### Slide 6 — Advisory handoff brief (0:21.9–0:28.4)
**Show/highlight:**
- `Advisory Handoff Brief (Draft)` citing `MOBL-61`, `MOBL-66`, `MOBL-65`, `Approved by JC Santos`, policy page, suggested next step.
- Disclaimer visible.
- Point: draft for a human to review/send (no auto-send).

### Slide 7 — Clean/not-stalled case (0:28.4–0:32.9, MOBL-61)
**Show/highlight:**
- Clean cut to resolved `MOBL-61` (`Done`).
- Green **`Not stalled`** + `Similar precedents (6)` + `Approver: JC Santos`.
- Point: no false stall on a resolved ticket.

### Slide 8 — Close (0:32.9–0:35.4)
**Show/highlight:**
- DealBlocker Radar logo/endcard. Close: “DealBlocker Radar — Apps for Business Teams, built on Atlassian Forge.”

---

## One-take recording checklist (quick)
- Record voice over the exact cut above (or narrate live). 1 take per app: follow slides in order.
- Say the problem in slide 1, name the on-screen proof (badges/IDs/flags/tools) in middle slides, end with app + category.
- If you expand beyond the cut, keep total <3:00 and only add beats you can show on screen (no MCP terminal unless recorded).
- Upload to YouTube (public), paste link into Devpost.
