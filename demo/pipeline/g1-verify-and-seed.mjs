import { chromium } from '/home/kaoru/projects/codegeist-2026/demo/browser/node_modules/playwright-core/index.mjs';
import { existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const authPath = '/home/kaoru/projects/codegeist-2026/demo/browser/.auth/jira-user.json';
const shotsDir = '/home/kaoru/projects/codegeist-2026/projects/compliancechain/demo/shots';
mkdirSync(shotsDir, { recursive: true });

const pw = join(homedir(), '.cache', 'ms-playwright');
const revs = readdirSync(pw).filter((d) => d.startsWith('chromium-')).sort().reverse();
const exe = join(pw, revs[0], 'chrome-linux64', 'chrome');

const browser = await chromium.launch({ executablePath: exe, headless: true });
const ctx = await browser.newContext({
  storageState: existsSync(authPath) ? authPath : undefined,
  viewport: { width: 1440, height: 1000 },
});
const page = await ctx.newPage();

async function openEvidencePanel() {
  const frameText = async (fr) => {
    try {
      return await fr.evaluate(() => {
        const body = document.body;
        return body?.innerText || '';
      });
    } catch {
      return '';
    }
  };

  const findPanelFrame = async () => {
    for (const fr of page.frames()) {
      const txt = await frameText(fr);
      if (txt.includes('Evidence Chain') && (txt.includes('Release gate:') || txt.includes('Evidence Chain —') || txt.includes('Auditing evidence chain') || txt.includes('Evidence check failed'))) {
        return { frame: fr, text: txt };
      }
    }
    return { frame: null, text: '' };
  };

  let res = await findPanelFrame();
  if (!res.frame) {
    const existingTrigger = page.getByRole('button', { name: 'Evidence Chain', exact: true });
    if (await existingTrigger.count()) {
      await existingTrigger.first().click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(3000);
      res = await findPanelFrame();
    }
  }

  if (!res.frame) {
    const trigger = page.getByTestId('issue-view-foundation.quick-add.quick-add-items-compact.apps-button-dropdown--trigger');
    if (await trigger.count()) {
      await trigger.first().click({ timeout: 10000 });
      await page.waitForTimeout(1500);
      const item = page.getByText('Evidence Chain', { exact: true });
      console.log('Apps menu Evidence Chain count:', await item.count());
      if (await item.count()) {
        await item.first().click({ timeout: 10000 });
      }
    }
  }

  // Dump frame URLs and text so we can see why matching failed.
  for (let i = 0; i < 20; i++) {
    const frames = page.frames();
    const dump = [];
    for (const fr of frames) {
      const url = fr.url();
      const txt = await frameText(fr);
      dump.push({ url, hasEvidenceChain: txt.includes('Evidence Chain'), hasReleaseGate: txt.includes('Release gate:'), snippet: txt.slice(0, 140) });
    }
    const flat = dump.map((d) => `${d.hasEvidenceChain ? '[EC]' : '[--]'} ${d.hasReleaseGate ? '[RG]' : '[--]'} ${d.url} :: ${d.snippet.replace(/\s+/g, ' ')}`).join('\n');
    console.log(`--- Frame dump attempt ${i} ---\n${flat}`);

    res = await findPanelFrame();
    if (res.frame) return res;

    await page.waitForTimeout(500);
  }

  return res;
}

await page.goto('https://one-atlas-wywx.atlassian.net/browse/MOBL-57', { waitUntil: 'domcontentloaded' });
await page.getByText('Compliance', { exact: true }).first().waitFor({ state: 'visible', timeout: 30000 }).catch(() => {});
await page.waitForTimeout(3000);

const panel1 = await openEvidencePanel();
console.log('--- PANEL ON MOBL-57 ---');
console.log(panel1.text);
// Check for DEV badge in main page around Evidence Chain header
const devBadge = await page.evaluate(() => {
  const els = [...document.querySelectorAll('*')].filter((e) => (e.textContent || '').trim() === 'Evidence Chain');
  return els.map((e) => e.parentElement?.innerText?.trim());
});
console.log('Header texts around Evidence Chain:', devBadge);
await page.screenshot({ path: join(shotsDir, 'g1-mobl57-before-seed.png'), fullPage: false });

// Click Seed Demo Context
if (panel1.frame) {
  const seedBtn = panel1.frame.getByRole('button', { name: 'Seed Demo Context' });
  if (await seedBtn.count()) {
    const tStart = Date.now();
    await seedBtn.first().click();
    console.log('Clicked Seed Demo Context...');
    let seedBanner = '';
    for (let i = 0; i < 120; i++) {
      const txt = await panel1.frame.evaluate(() => document.body?.innerText || '').catch(() => '');
      if (txt.includes('Demo context ready') || txt.includes('Seed failed')) {
        seedBanner = txt;
        break;
      }
      await page.waitForTimeout(500);
    }
    const elapsedSec = ((Date.now() - tStart) / 1000).toFixed(2);
    console.log(`Seed completed in ${elapsedSec}s`);
    console.log('--- PANEL AFTER SEED ---');
    console.log(seedBanner);
    await page.screenshot({ path: join(shotsDir, 'g1-mobl57-after-seed.png'), fullPage: false });
  } else {
    console.log('Seed Demo Context button not found!');
  }
}

await ctx.close();
await browser.close();
