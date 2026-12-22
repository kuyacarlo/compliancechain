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

// 1. Check Jira auth and existing projects/issues via API inside authenticated context
await page.goto('https://one-atlas-wywx.atlassian.net/jira/your-work', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
console.log('Current URL:', page.url());
if (page.url().includes('id.atlassian.com')) {
  console.error('AUTH EXPIRED: redirected to login');
  await page.screenshot({ path: join(shotsDir, 'auth-error.png') });
  await ctx.close();
  await browser.close();
  process.exit(1);
}

const probe = await page.evaluate(async () => {
  const me = await fetch('/rest/api/3/myself').then((r) => r.json()).catch((e) => ({ err: String(e) }));
  const projects = await fetch('/rest/api/3/project/search?maxResults=20').then((r) => r.json()).catch((e) => ({ err: String(e) }));
  const seeded = await fetch('/rest/api/3/search/jql?jql=' + encodeURIComponent('labels = "compliancechain-demo" ORDER BY created ASC') + '&maxResults=20&fields=summary,issuetype,status,parent,issuelinks,labels').then((r) => r.json()).catch((e) => ({ err: String(e) }));
  const anyIssue = await fetch('/rest/api/3/search/jql?jql=' + encodeURIComponent('ORDER BY created DESC') + '&maxResults=10&fields=summary,issuetype,labels').then((r) => r.json()).catch((e) => ({ err: String(e) }));
  return { me: { accountId: me.accountId, displayName: me.displayName }, projects: (projects.values || []).map((p) => ({ key: p.key, name: p.name })), seeded, anyIssue };
});
console.log('PROBE:', JSON.stringify(probe, null, 2));

await ctx.close();
await browser.close();
