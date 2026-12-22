// ComplianceChain v2 judge-grade demo recorder
// Captures native 1920x1080 (no matte, no fake cursor, no DEV badge) in 2 clean takes:
//   part1: CLSD-10 cold open -> Evidence Chain FAIL + flags + TWG owners -> click Ask Audit Agent -> Rovo verdict table
//   part2: CLSD-14 clean Release gate: PASS + TWG reachable + TWG owners
// Also captures fresh unclipped 1920x1080 shots for the 3:2 gallery cards.
import { chromium } from '/home/kaoru/projects/codegeist-2026/demo/browser/node_modules/playwright-core/index.mjs';
import { existsSync, readdirSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const authPath = '/home/kaoru/projects/codegeist-2026/demo/browser/.auth/jira-user.json';
const videoDir = '/home/kaoru/projects/codegeist-2026/projects/compliancechain/demo/video';
const shotsDir = '/home/kaoru/projects/codegeist-2026/projects/compliancechain/demo/shots';
mkdirSync(videoDir, { recursive: true });
mkdirSync(shotsDir, { recursive: true });

const pw = join(homedir(), '.cache', 'ms-playwright');
const revs = readdirSync(pw).filter((d) => d.startsWith('chromium-')).sort().reverse();
const exe = join(pw, revs[0], 'chrome-linux64', 'chrome');

const ZOOM = '1.25';

function makeContextOptions() {
  return {
    storageState: existsSync(authPath) ? authPath : undefined,
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    recordVideo: { dir: videoDir, size: { width: 1920, height: 1080 } },
  };
}

async function applyZoom(page) {
  await page.evaluate((z) => {
    if (document.documentElement) document.documentElement.style.zoom = z;
  }, ZOOM).catch(() => {});
}

async function closeRovoDrawerIfOpen(page) {
  const closeSelectors = [
    'button[aria-label="Close Rovo"]',
    'button[aria-label="Close chat"]',
    'button[aria-label="Close panel"]',
    '[data-testid*="rovo"] button[aria-label*="Close" i]',
  ];
  for (const sel of closeSelectors) {
    const btn = page.locator(sel).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
  }
}

async function dismissRovoPromos(page) {
  await page.evaluate(() => {
    const needles = ['Try Rovo on your phone', 'Rovo on your phone', 'Get the mobile app'];
    for (const needle of needles) {
      const el = Array.from(document.querySelectorAll('div, section, aside')).find(
        (n) => n.textContent && n.textContent.includes(needle) && n.textContent.length < 300
      );
      if (el) {
        const btn = el.querySelector('button[aria-label*="Close" i], button[aria-label*="Dismiss" i], button');
        if (btn) btn.click();
      }
    }
  }).catch(() => {});
}

async function openEvidencePanel(page) {
  const already = await page.getByText(/Evidence Chain\s*—\s*CLSD-/).first().isVisible().catch(() => false);
  if (already) return true;
  const appsBtn = page.locator('[data-testid="issue-view-foundation.quick-add.quick-add-items-compact.apps-button-dropdown--trigger"]');
  if (await appsBtn.isVisible({ timeout: 8000 }).catch(() => false)) {
    await appsBtn.click();
    await page.waitForTimeout(700);
    const item = page.getByText('Evidence Chain', { exact: true }).first();
    if (await item.isVisible({ timeout: 4000 }).catch(() => false)) {
      await item.click();
      return true;
    }
    // Try role menuitem fallback
    const mi = page.getByRole('menuitem', { name: /Evidence Chain/i }).first();
    if (await mi.isVisible({ timeout: 2000 }).catch(() => false)) {
      await mi.click();
      return true;
    }
  }
  return false;
}

async function waitForPanelVerdict(page, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ready = await page.evaluate(() => {
      const txt = document.body?.innerText || '';
      return txt.includes('Release gate:') && txt.includes('TWG:');
    }).catch(() => false);
    if (ready) return true;
    await page.waitForTimeout(400);
  }
  return false;
}

// Find the scrollable ancestor of the main Jira issue column
async function scrollIssueTo(page, targetY, durationMs = 1100) {
  await page.evaluate(async ({ targetY, durationMs }) => {
    const h1 = document.querySelector('h1');
    let scroller = null;
    let cur = h1;
    while (cur && cur !== document.documentElement) {
      const cs = getComputedStyle(cur);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 20) {
        scroller = cur;
        break;
      }
      cur = cur.parentElement;
    }
    if (!scroller) scroller = document.scrollingElement || document.documentElement;
    const start = scroller.scrollTop;
    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    const end = Math.max(0, Math.min(maxScroll, targetY));
    const t0 = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        const p = Math.min(1, (now - t0) / Math.max(1, durationMs));
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        scroller.scrollTop = start + (end - start) * eased;
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
  }, { targetY, durationMs }).catch(() => {});
}

async function getElementTopInScroller(page, matcherText, offsetFromTop = 18) {
  return page.evaluate(({ matcherText, offsetFromTop }) => {
    const h1 = document.querySelector('h1');
    let scroller = null;
    let cur = h1;
    while (cur && cur !== document.documentElement) {
      const cs = getComputedStyle(cur);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 20) {
        scroller = cur;
        break;
      }
      cur = cur.parentElement;
    }
    if (!scroller) scroller = document.scrollingElement || document.documentElement;
    const all = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, span, div'));
    const match = all.find(
      (el) => el.children.length === 0 && (el.textContent || '').trim().startsWith(matcherText)
    );
    if (!match) return null;
    const mr = match.getBoundingClientRect();
    const sr = scroller === document.documentElement ? { top: 0 } : scroller.getBoundingClientRect();
    return Math.max(0, scroller.scrollTop + (mr.top - sr.top) - offsetFromTop);
  }, { matcherText, offsetFromTop }).catch(() => null);
}

async function getScrollerMax(page) {
  return page.evaluate(() => {
    const h1 = document.querySelector('h1');
    let scroller = null;
    let cur = h1;
    while (cur && cur !== document.documentElement) {
      const cs = getComputedStyle(cur);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 20) {
        scroller = cur;
        break;
      }
      cur = cur.parentElement;
    }
    if (!scroller) scroller = document.scrollingElement || document.documentElement;
    return {
      scrollTop: scroller.scrollTop,
      scrollHeight: scroller.scrollHeight,
      clientHeight: scroller.clientHeight,
      max: Math.max(0, scroller.scrollHeight - scroller.clientHeight),
    };
  }).catch(() => ({ scrollTop: 0, scrollHeight: 0, clientHeight: 0, max: 0 }));
}

async function scrollRovoToVerdict(page) {
  return page.evaluate(() => {
    const verdict = Array.from(document.querySelectorAll('h1,h2,h3,h4,strong,p,span,div')).find(
      (el) => el.children.length === 0 && /Audit Verdict:\s*FAIL/i.test(el.textContent || '')
    );
    if (!verdict) return false;
    let cur = verdict;
    let scroller = null;
    while (cur && cur !== document.body) {
      const cs = getComputedStyle(cur);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 20) {
        scroller = cur;
        break;
      }
      cur = cur.parentElement;
    }
    if (scroller) {
      const vr = verdict.getBoundingClientRect();
      const sr = scroller.getBoundingClientRect();
      scroller.scrollTop = Math.max(0, scroller.scrollTop + (vr.top - sr.top) - 20);
    } else {
      verdict.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    return true;
  }).catch(() => false);
}

const browser = await chromium.launch({ executablePath: exe, headless: true });
const report = { zoom: ZOOM, part1: {}, part2: {} };

// ==================== PART 1: CLSD-10 + ROVO AGENT ====================
{
  const ctx = await browser.newContext(makeContextOptions());
  const page = await ctx.newPage();
  const t0 = Date.now();
  const now = () => Number(((Date.now() - t0) / 1000).toFixed(2));
  await page.addInitScript((z) => {
    const apply = () => {
      if (window === window.top && document.documentElement) {
        document.documentElement.style.zoom = z;
      }
    };
    apply();
    document.addEventListener('DOMContentLoaded', apply);
    window.addEventListener('load', apply);
  }, ZOOM);

  console.log('[part1] Loading CLSD-10...');
  await page.goto('https://one-atlas-wywx.atlassian.net/browse/CLSD-10', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { level: 1 }).first().waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Collapse sidebar' }).first().click({ timeout: 6000 }).catch(() => {});
  await closeRovoDrawerIfOpen(page);
  await applyZoom(page);
  await page.waitForTimeout(1200);

  // Pre-load panel while settled so verdict is ready immediately after scroll
  const opened = await openEvidencePanel(page);
  console.log('[part1] Panel opened:', opened);
  const verdictOk = await waitForPanelVerdict(page, 45000);
  console.log('[part1] Verdict ready:', verdictOk);
  await page.waitForTimeout(800);

  // Ensure scrolled back to top for clean cold open
  await scrollIssueTo(page, 0, 0);
  await page.waitForTimeout(700);
  report.part1.coldOpenT0 = now();
  await page.waitForTimeout(2800);
  report.part1.coldOpenT1 = now();

  // Scroll to Evidence Chain header (keeping header + Ask Audit Agent + Release gate: FAIL visible)
  const headerY = (await getElementTopInScroller(page, 'Evidence Chain — CLSD-10', 46))
    ?? (await getElementTopInScroller(page, 'Evidence Chain', 46))
    ?? 450;
  console.log('[part1] Scrolling to panel headerY:', headerY);
  await scrollIssueTo(page, headerY, 900);
  await page.waitForTimeout(700);
  report.part1.panelHeaderT0 = now();
  await page.screenshot({ path: join(shotsDir, 'gallery-flagged-v2.png') });
  await page.waitForTimeout(3200);

  // Smooth scroll down to show bottom rows + TWG owners: JC Santos + disclaimer
  const sc = await getScrollerMax(page);
  const bottomTarget = Math.min(sc.max, headerY + 340);
  console.log('[part1] Scrolling down to bottom rows:', bottomTarget, 'max:', sc.max);
  await scrollIssueTo(page, bottomTarget, 1800);
  await page.waitForTimeout(2600);
  await page.screenshot({ path: join(shotsDir, 'clsd10-twg-owners-v2.png') });
  report.part1.panelBottomT1 = now();

  // Smooth scroll back up to header so Ask Audit Agent button is visible
  await scrollIssueTo(page, headerY, 1000);
  await page.waitForTimeout(900);
  report.part1.beforeClickT = now();

  // Real click on Ask Audit Agent
  const askBtn = page.getByRole('button', { name: 'Ask Audit Agent' }).first();
  const box = await askBtn.boundingBox();
  console.log('[part1] Ask Audit Agent box:', box);
  report.part1.askClickT = now();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
    await page.waitForTimeout(250);
    await askBtn.click();
  }
  await page.waitForTimeout(900);
  report.part1.afterClickT = now();

  // Wait for Rovo to render cited Audit Verdict: FAIL table and finish streaming
  let lastLen = 0;
  let stableCount = 0;
  const deadline = Date.now() + 90000;
  let gotVerdict = false;
  while (Date.now() < deadline) {
    await dismissRovoPromos(page);
    const status = await page.evaluate(() => {
      const txt = document.body?.innerText || '';
      const hasVerdict = /Audit Verdict:\s*FAIL/i.test(txt);
      const hasTable = txt.includes('CLSD-11') && (txt.includes('self-approval') || txt.includes('stale-sop'));
      const hasStopBtn = !!document.querySelector('button[aria-label*="Stop" i]');
      return { len: txt.length, hasVerdict, hasTable, hasStopBtn };
    }).catch(() => ({ len: 0, hasVerdict: false, hasTable: false, hasStopBtn: false }));
    if (status.hasVerdict && status.hasTable && !status.hasStopBtn) {
      gotVerdict = true;
      if (status.len === lastLen) stableCount++;
      else stableCount = 0;
      if (stableCount >= 3) break;
    }
    lastLen = status.len;
    await page.waitForTimeout(1000);
  }
  console.log('[part1] Rovo gotVerdict:', gotVerdict, 't:', now());
  await dismissRovoPromos(page);
  await page.waitForTimeout(600);
  await scrollRovoToVerdict(page);
  await page.waitForTimeout(500);
  report.part1.rovoReadyT0 = now();
  await page.screenshot({ path: join(shotsDir, 'gallery-rovo-v2.png') });
  await page.waitForTimeout(5000);
  report.part1.rovoReadyT1 = now();

  const vid = page.video();
  await ctx.close();
  const rawPath = await vid.path();
  const outPath = join(videoDir, 'raw-v2-part1.webm');
  renameSync(rawPath, outPath);
  report.part1.file = outPath;
  console.log('[part1] Saved:', outPath);
}

// ==================== PART 2: CLSD-14 CLEAN PASS ====================
{
  const ctx = await browser.newContext(makeContextOptions());
  const page = await ctx.newPage();
  const t0 = Date.now();
  const now = () => Number(((Date.now() - t0) / 1000).toFixed(2));
  await page.addInitScript((z) => {
    const apply = () => {
      if (window === window.top && document.documentElement) {
        document.documentElement.style.zoom = z;
      }
    };
    apply();
    document.addEventListener('DOMContentLoaded', apply);
    window.addEventListener('load', apply);
  }, ZOOM);

  console.log('[part2] Loading CLSD-14...');
  await page.goto('https://one-atlas-wywx.atlassian.net/browse/CLSD-14', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { level: 1 }).first().waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Collapse sidebar' }).first().click({ timeout: 6000 }).catch(() => {});
  await closeRovoDrawerIfOpen(page);
  await applyZoom(page);
  await page.waitForTimeout(1000);

  const opened = await openEvidencePanel(page);
  console.log('[part2] Panel opened:', opened);
  const verdictOk = await waitForPanelVerdict(page, 45000);
  console.log('[part2] Verdict ready:', verdictOk);
  await page.waitForTimeout(1000);

  // Check if entire clean panel + title fits, else scroll cleanly to show header + PASS + TWG owners
  const headerY = (await getElementTopInScroller(page, 'Evidence Chain — CLSD-14', 46))
    ?? (await getElementTopInScroller(page, 'Evidence Chain', 46))
    ?? 200;
  const sc = await getScrollerMax(page);
  const targetY = Math.min(sc.max, Math.max(0, headerY - 120));
  await scrollIssueTo(page, targetY, 600);
  await page.waitForTimeout(700);
  const bodyCheck = await page.evaluate(() => {
    const txt = document.body?.innerText || '';
    return {
      hasPass: txt.includes('Release gate: PASS'),
      hasTwgReachable: txt.includes('TWG: reachable'),
      hasTwgOwners: txt.includes('TWG owners:'),
    };
  });
  console.log('[part2] bodyCheck:', bodyCheck, 'targetY:', targetY, 'headerY:', headerY);
  // Make sure green PASS + TWG owners are fully inside viewport
  if (bodyCheck.hasPass) {
    const bottomY = await getElementTopInScroller(page, 'Pass/fail is computed', 640);
    if (bottomY !== null && bottomY > targetY) {
      await scrollIssueTo(page, Math.min(sc.max, bottomY), 400);
      await page.waitForTimeout(500);
    }
  }
  report.part2.cleanT0 = now();
  await page.screenshot({ path: join(shotsDir, 'gallery-clean-v2.png') });
  await page.waitForTimeout(4200);
  report.part2.cleanT1 = now();

  const vid = page.video();
  await ctx.close();
  const rawPath = await vid.path();
  const outPath = join(videoDir, 'raw-v2-part2.webm');
  renameSync(rawPath, outPath);
  report.part2.file = outPath;
  console.log('[part2] Saved:', outPath);
}

writeFileSync(join(videoDir, 'beats-v2.json'), JSON.stringify(report, null, 2));
console.log('BEATS:', JSON.stringify(report, null, 2));
await browser.close();
