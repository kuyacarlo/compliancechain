import { chromium } from '/home/kaoru/projects/codegeist-2026/demo/browser/node_modules/playwright-core/index.mjs';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const authPath = '/home/kaoru/projects/codegeist-2026/demo/browser/.auth/jira-user.json';
const pw = join(homedir(), '.cache', 'ms-playwright');
const revs = readdirSync(pw).filter((d) => d.startsWith('chromium-')).sort().reverse();
const exe = join(pw, revs[0], 'chrome-linux64', 'chrome');

const browser = await chromium.launch({ executablePath: exe, headless: true });
const ctx = await browser.newContext({
  storageState: existsSync(authPath) ? authPath : undefined,
  viewport: { width: 1440, height: 1000 },
});
const page = await ctx.newPage();

await page.goto('https://one-atlas-wywx.atlassian.net/jira/your-work', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);

const res = await page.evaluate(async () => {
  const issues = await fetch('/rest/api/3/search/jql?jql=' + encodeURIComponent('project in (ENGS, PLAT, MOBL) ORDER BY created DESC') + '&maxResults=25&fields=summary,issuetype,labels,project').then((r) => r.json());
  const spaces = await fetch('/wiki/api/v2/spaces?limit=20').then((r) => r.json()).catch(() => ({}));
  return {
    issues: (issues.issues || []).map((i) => ({ key: i.key, type: i.fields?.issuetype?.name, summary: i.fields?.summary, labels: i.fields?.labels })),
    spaces: (spaces.results || []).map((s) => ({ id: s.id, key: s.key, name: s.name })),
  };
});
console.log(JSON.stringify(res, null, 2));

await ctx.close();
await browser.close();
