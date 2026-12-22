// Regenerates 02-panel-flagged.png, 03-panel-clean.png, 04-rovo-agent.png at 1500x1000 (3:2)
// preserving 100% of the 16:9 screenshot with ZERO horizontal or vertical clipping.
import { chromium } from '/home/kaoru/projects/codegeist-2026/demo/browser/node_modules/playwright-core/index.mjs';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const shotsDir = '/home/kaoru/projects/codegeist-2026/projects/compliancechain/demo/shots';
const outDir = '/home/kaoru/projects/codegeist-2026/projects/compliancechain/assets/gallery';

const cards = [
  {
    out: '02-panel-flagged.png',
    shot: existsSync(join(shotsDir, 'gallery-flagged-v2.png'))
      ? 'gallery-flagged-v2.png'
      : 'gallery-flagged.png',
    pill: 'Flagged',
    caption: 'Release gate: FAIL on CLSD-10 — stale-sop & self-approval cited',
  },
  {
    out: '03-panel-clean.png',
    shot: existsSync(join(shotsDir, 'gallery-clean-v2.png'))
      ? 'gallery-clean-v2.png'
      : 'gallery-clean.png',
    pill: 'Clean State',
    caption: 'Deterministic PASS on CLSD-14 — independent review & fresh SOP v2',
  },
  {
    out: '04-rovo-agent.png',
    shot: existsSync(join(shotsDir, 'gallery-rovo-v2.png'))
      ? 'gallery-rovo-v2.png'
      : 'gallery-rovo.png',
    pill: 'Rovo Agent',
    caption: 'Audit Readiness Agent summarizing verdict live in Rovo Chat',
  },
];

// Allow overriding shot filenames via CLI args if needed: node build-gallery-v2.mjs [flagged] [clean] [rovo]
if (process.argv[2]) cards[0].shot = process.argv[2];
if (process.argv[3]) cards[1].shot = process.argv[3];
if (process.argv[4]) cards[2].shot = process.argv[4];

const pw = join(homedir(), '.cache', 'ms-playwright');
const revs = readdirSync(pw).filter((d) => d.startsWith('chromium-')).sort().reverse();
const exe = join(pw, revs[0], 'chrome-linux64', 'chrome');

const browser = await chromium.launch({ executablePath: exe, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

for (const c of cards) {
  const imgBuf = readFileSync(join(shotsDir, c.shot));
  const dataUri = `data:image/png;base64,${imgBuf.toString('base64')}`;
  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1500px;
    height: 1000px;
    overflow: hidden;
    background:
      radial-gradient(900px 420px at 50% -120px, rgba(20, 184, 128, 0.16), transparent 70%),
      #0d0e12;
    font-family: "Archivo", "Noto Sans", "Adwaita Sans", sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 58px 40px 40px 40px;
  }
  .frame {
    width: 1420px;
    height: 799px;
    border-radius: 16px;
    overflow: hidden;
    background: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 28px 64px rgba(0, 0, 0, 0.58);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .frame img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
  .bar {
    width: 1420px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 10px;
  }
  .left {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    padding: 6px 16px;
    border-radius: 999px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.01em;
    color: #6ee7b7;
    background: rgba(16, 185, 129, 0.14);
    border: 1px solid rgba(52, 211, 153, 0.35);
    white-space: nowrap;
  }
  .caption {
    color: #f3f4f6;
    font-size: 21px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .meta {
    color: #8b92a2;
    font-size: 18px;
    font-weight: 500;
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="frame"><img src="${dataUri}" alt="" /></div>
  <div class="bar">
    <div class="left">
      <span class="pill">${c.pill}</span>
      <span class="caption">${c.caption}</span>
    </div>
    <span class="meta">ComplianceChain · Apps for Specialized Industries</span>
  </div>
</body>
</html>`;
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(outDir, c.out), fullPage: false });
  console.log('Generated:', c.out, 'from', c.shot);
}

await browser.close();
