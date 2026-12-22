# DEMO-PIPELINE — automated recording pipeline (researched 2026-12-06)

Chosen pipeline: **Playwright + asciinema + edge-tts + ffmpeg**.

> **UPDATE (Dec 15, binding):** user narrates — deliver SILENT cuts + narration outline, no TTS. Taste rules live in `decisionguard/demo/PITCH-OUTLINE.md` §Feedback log and `docs/DEMO-EVAL.md`. edge-tts/asciinema remain optional for the MCP terminal beat only. Real product footage only — Devpost explicitly prefers screencasts over AI-generated UI video, and judges penalize fake UI ("proof-of-realness that proves the opposite"). AI polish allowed only for intro/outro transitions (<3s), never for the app itself.

## Components

| Need | Tool | Why |
|---|---|---|
| Browser capture | Playwright `recordVideo` | Deterministic, headless, `storageState` auth reuse, re-runnable |
| Terminal capture (MCP beat) | asciinema `--command` + `agg` + ffmpeg | Fully scripted, no human timing |
| Voiceover | edge-tts (free, no key) default; OpenAI TTS-1-HD upgrade (~$0.07/3min script, UNVERIFIED pricing) | Instant re-record on script change |
| Assembly | ffmpeg concat + `drawtext` titles + audio mux | One-command rebuild; Remotion only if animated captions become necessary |
| Hosting | YouTube **public** (unlisted acceptance UNVERIFIED — check rules before upload) | Devpost requires public demo video |

## Auth handling (the one HITL piece)

Atlassian Cloud SSO works with Playwright `storageState`:

```bash
# One-time per ~24h or on expiry: manual login, save state
npx playwright codegen https://<site>.atlassian.net   # or open login page, save storageState
# Reuse: browser.newContext({ storageState: '.auth/jira-user.json' })
```

Cookie lifetime on Atlassian Cloud is ~24h+ but varies by SSO — re-run auth setup when recordings fail.

## Target layout (build during Tier 2)

```
demo/
  browser/
    auth.setup.ts     # one-time login → .auth/*.json
    demo.spec.ts      # scripted: open seeded issue → panel → agent → approve
    capture.sh        # playwright test → recordings/*.webm → mp4
  terminal/
    mcp-call.sh       # scripted check_decision_conflict call
    capture.sh        # asciinema rec → agg → ffmpeg → terminal.mp4
  audio/
    script.txt        # timestamped VO script (see DEMO.md segments)
    generate.sh       # edge-tts → voiceover.mp3
  assemble/
    filelist.txt      # clip order
    build.sh          # concat + VO mux + segment titles → final.mp4
  README.md           # end-to-end re-record instructions
```

## Re-record triggers

Any UI change → `browser/capture.sh` then `assemble/build.sh`. Script change → `audio/generate.sh` then assemble. Auth expiry → `auth.setup.ts` first. Full pipeline is one command chain; keep it that way.

## Sources

- Playwright auth: https://playwright.dev/docs/auth
- Playwright vs CDP benchmarks: https://github.com/paulirish/chrome-capture/blob/main/benchmarks/README.md
- asciinema: https://docs.asciinema.org/manual/cli/quick-start/
- Devpost video guidance (real footage preference): https://help.devpost.com/article/84-video-making-best-practices
- AI-UI risk: https://ayal.tech/letters/you-cant-generate-a-ui-demo
- CodeGeist rules: https://codegeist2026.devpost.com/rules

## Post-cut feedback (Dec 15, DecisionGuard v4 — applies to all 3 projects)

User reviews every cut. Rules learned the hard way:

- Deliver **silent** cuts + narration outline — user records voice, no TTS.
- **16:9 at native res** (crop 1440×810 from 1440×1000 capture). Never upscale.
- **1.0× real-time** beats — slow-mo reads unnatural.
- Highlights = **amber marker underline bars** (#fbbf24, geq alpha fades) — never drawbox borders, never color washes (they blend into white UI).
- Trim layout shifts (pixel-diff); show **real end states** (click → toast/issue).
- Known tell left in footage: fake cursor dot + hidden native cursor — fix at record time, not post.
- Working example + full log: `demo/PITCH-OUTLINE.md`. Pipeline proven on `record-demo12.mjs` → `raw12.webm` → ffmpeg wash overlays.
