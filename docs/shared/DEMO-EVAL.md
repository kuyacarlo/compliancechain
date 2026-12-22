# DEMO-EVAL — guardrails & acceptance gates for all 3 demo videos

Feed this to whatever harness builds each project. A demo is DONE only when every gate passes. "Looks fine" is not a gate — run the checks.

## Stage gates (in order — don't skip ahead)

### G1 — App works live
- [ ] `forge lint` clean on `manifest.yml`
- [ ] `forge deploy --non-interactive` succeeds (run as user `kaoru` — creds live in that HOME)
- [ ] `forge install --non-interactive --site https://one-atlas-wywx.atlassian.net` succeeds
- [ ] Seed button completes (label varies per app: "Seed Demo Context" on DecisionGuard/ComplianceChain, "Seed demo corpus" on DealBlocker — verify against the actual UI, don't trust docs); seeded objects visible in Jira/Confluence/JSM UI (screenshot proof)
- [ ] Panel renders on the seeded ticket/request: flagged state, clean state, empty state — screenshot each

### G2 — Capture
- [ ] Playwright `recordVideo` take exists (`rawNN.webm`) + `beatsNN.json` with rects for every beat
- [ ] Auth via `storageState` — session shows logged-in user, NOT the login page
- [ ] Every scripted action is REAL: clicks produce real end states (toast/issue/brief). Hover-only ≠ done.
- [ ] No layout shifts inside the kept range (pixel-diff check — see DecisionGuard pipeline README)

### G3 — Edit (the taste gates — user rejects violations personally)
- [ ] 16:9, **native resolution, never upscaled** (1440×810 crop from 1440×1000 capture)
- [ ] Beats at **1.0× real-time** — no slow-mo, no retiming
- [ ] Silent (user narrates) — no TTS audio track
- [ ] Highlights = amber `#fbbf24` underline bars with ~0.25s fades — NEVER drawbox borders, NEVER color washes
- [ ] Composition = footage centered on `#0d0e12` canvas + hairline border. NO window chrome, NO opening slate
- [ ] Trimmed: no dead load time, no sidebar-collapse jump, no cursor-less gaps
- [ ] Ends on logo endcard (~2.5s, fade in/out) — project logo asset required first
- [ ] Duration ~20–25s for the sample cut; full video ≤3:00 per `docs/DEMO.md` spec

### G4 — Handoff artifacts
- [ ] `demo/video/<final>.mp4` — uncommitted
- [ ] `demo/PITCH-OUTLINE.md` — timestamped narration cues matching the final cut exactly
- [ ] `demo/HANDOFF.md` or `demo/pipeline/README.md` — enough for the next agent to re-record/re-edit without asking
- [ ] Docs updated: SUBMISSION.md video URL slot, ROADMAP status, repo HANDOFF/AGENTS state line

## Auto-fail list (instant reject, no excuses)

- Mocked/faked UI, stock footage, AI-generated interface
- TTS voiceover or burned captions fighting narration
- Upscaled/blurry footage, letterbox-pillarboxed mismatched AR
- Border boxes or highlight washes over text
- Slow-motion or speed-ramped UI
- Login page, DEV badge, or error states caught on camera
- Claims in narration not visible on screen ("MCP check" with no terminal beat)

## Reference implementation

DecisionGuard v7 is the proven exemplar: `~/projects/decisionguard/demo/` — copy its structure, don't copy its content.
