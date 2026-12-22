# PITCH-OUTLINE — ComplianceChain demo narration cues

**Status: READY FOR NARRATION** — `demo/video/compliancechain-demo-v2.mp4` (`1920×1080`, H.264 `yuv420p`, `30fps`, **31.13s**, `2.4 MB`, silent/no audio track, uncommitted per G5). User narrates; NO TTS.

Visual rules enforced in `v2`: silent native `1920×1080`, `1.0×` real-time, zero dark/grey matte, zero fake glowing cursor, zero `DEV` badge, zero promo cards, crisp `logo-full-1120.png` fade endcard on `#0d0e12`.

## Exact cue map (`compliancechain-demo-v2.mp4`, 31.1s)

| Timestamp | Duration | On-screen beat | Suggested narration cue |
|---|---|---|---|
| **0:00.0–0:03.1** | 3.1s | Cold open on `CLSD-10` — `ComplianceChain Demo Release — Q4 change control`, clean Q4 description, child items `CLSD-11/12/13`, panel teaser | "This release container has three production changes heading to ship — and none of them should pass a compliance audit." |
| **0:03.1–0:07.1** | 4.0s | Smooth scroll across all 7 blocking flag rows (`stale-sop`, `self-approval`, `approval-predates-sop-update`, `missing-approval`), `CLSD-11/12/13 SOP evidence`, `TWG owners: JC Santos`, and disclaimer | "ComplianceChain audits every ticket against the SOP your team actually published — citing versions, UTC timestamps, accountIds, and live Teamwork Graph owners." |
| **0:07.1–0:12.1** | 5.0s | Scroll back to `Evidence Chain — CLSD-10` header, `Release gate: FAIL — 7 blocking flag(s)`, `TWG: reachable` → real click on **`Ask Audit Agent`** → Rovo drawer opens | "Pass or fail is deterministic — zero LLM in the verdict path. One click hands the release to the Audit Readiness Agent." |
| **0:12.1–0:15.1** | 3.0s | Rovo prompt + `Audit Readiness Agent is thinking` → **`Invoking tool: Read skills for agents`** → **`Invoking tool: Get release evidence`** | "It invokes our Forge skill and deterministic `get-release-evidence` tool directly — no invented history." |
| **0:15.1–0:23.6** | 8.5s | Finished Rovo answer: **`Audit Verdict: FAIL`** + cited **`Summary of Flags`** table (`CLSD-11` `self-approval` `JC Santos`, `stale-sop`, `approval-predates-sop-update`, `CLSD-12` `missing-approval`) | "Rovo formats a cited readiness verdict matching the panel verbatim — summarizing evidence and proposing remediation only for human approval." |
| **0:23.6–0:28.6** | 5.0s | Clean cut to **`CLSD-14`** showing genuine green **`Release gate: PASS`**, `1 issue(s) audited · 0 flag(s) · TWG: reachable`, `No compliance flags on this evidence chain.`, `TWG owners: JC Santos` | "And when a release genuinely clears every rule — fresh SOP v2, independent review — the gate turns green: PASS." |
| **0:28.6–0:31.1** | 2.5s | `logo-full-1120.png` fade-in/out endcard on `#0d0e12` | "ComplianceChain. Deterministic proof before you ship." |

## Full-video expansion (optional, ≤3:00 per SUBMISSION.md)

1. Keep the tight 31s core flow above as the hero walkthrough.
2. Only add a remediation-task click or MCP `verify-release-evidence` terminal beat if recorded on camera.

## Auto-narrate warnings

- Do NOT claim an MCP terminal check in voiceover unless terminal footage is spliced in (auto-fail).
- Do NOT claim "AI decides compliance" — deterministic engine owns pass/fail; Rovo agent only summarizes.
- Match on-screen strings verbatim: `Release gate: FAIL — 7 blocking flag(s)`, `Release gate: PASS`, `TWG: reachable`, `TWG owners: JC Santos`, `stale-sop`, `self-approval`, `Audit Verdict: FAIL`.
