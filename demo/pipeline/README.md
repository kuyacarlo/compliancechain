# Pipeline README — ComplianceChain demo re-record

Canonical edit recipe + capture rig: `projects/decisionguard/demo/pipeline/README.md` (monorepo). Shared rig: `demo/browser/` at monorepo root (auth `.auth/jira-user.json`, playwright-core).

## This project's pieces

- Recorder: `demo/pipeline/record-demo.mjs` — `node demo/pipeline/record-demo.mjs [ISSUE_KEY]` (default CLSD-10 seeded epic). Outputs `demo/video/rawNN.webm` + `beatsNN.json`.
- G1 harness: `demo/pipeline/g1-verify-and-seed.mjs`, `verify-live.mjs`, `probe-issues.mjs` — run as user `kaoru` (forge creds live in kaoru's home).
- Beats to capture (see `demo/EVAL.md` G3): seed/banner → `Release gate: FAIL` rollup → `stale-sop`/`self-approval` flag rows with citations → deterministic disclaimer → audit agent summary → propose-remediation approve → optional MCP `verify_release_evidence` terminal beat.
- Demo issue: **CLSD-10** epic (seeded; children carry the flags). Seed button label: **"Seed Demo Context"**.
- Logo endcard: `assets/logo-512.png` + `logo-full-1120.png` (PNG only — no SVG lockup yet).

## Before recording

1. Remove the fake-cursor injection (known "agent-generated" tell — see `docs/DEMO-EVAL.md` G2/G3 and DecisionGuard feedback log); record native cursor.
2. Verify no DEV badge (production install only).
3. Keep ranges free of layout shifts (pixel-diff; trim sidebar-collapse jump).
