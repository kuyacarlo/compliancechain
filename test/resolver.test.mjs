// Resolver tests: invoke the exported handler the way Forge does —
// handler({call:{functionKey,payload},context}). api.asUser is patched per
// test (mutable default export under plain Node).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import api from '@forge/api';
import { handler } from '../src/resolver.js';
import { makeAsUser, okJson, errRes, router, adf, makeIssue } from './helpers.mjs';
import { patchStorage, seedBackend, SEEDED_FLAG } from './seedBackend.mjs';

const invoke = (functionKey, payload = {}, context = {}) =>
  handler({ call: { functionKey, payload }, context });

const FLAGGED = makeIssue('X-1', { description: adf('no links'), comments: [] });

function panelBackend(issue = FLAGGED) {
  return makeAsUser({
    jira: router(
      [(u, o) => o.method === 'GET' && /\/issue\/[^/?]+/.test(u), () => okJson(issue)],
      [(u) => u.includes('/search/jql'), okJson({ issues: [] })]
    ),
    twg: () => okJson({ data: { echo: 'compliancechain' } }),
  });
}

function withAsUser(asUser, fn) {
  const original = api.asUser;
  api.asUser = () => asUser;
  return Promise.resolve().then(fn).finally(() => {
    api.asUser = original;
  });
}

// --- getPanelData ------------------------------------------------------------

test('getPanelData returns no-issue-context when no key is resolvable', async () => {
  const r = await invoke('getPanelData', {}, {});
  assert.equal(r.ok, false);
  assert.equal(r.error, 'no-issue-context');
});

test('getPanelData resolves issueKey from payload, then extension context, then context', async () => {
  const seen = [];
  const asUser = makeAsUser({
    jira: router(
      [(u, o) => o.method === 'GET' && /\/issue\/[^/?]+/.test(u), (u) => {
        seen.push(decodeURIComponent(u.split('/issue/')[1].split('?')[0]));
        return okJson(FLAGGED);
      }],
      [(u) => u.includes('/search/jql'), okJson({ issues: [] })]
    ),
    twg: () => okJson({ data: { echo: 'ok' } }),
  });
  await withAsUser(asUser, async () => {
    // payload wins over context (resolver does not normalize case — it
    // passes the key through to buildEvidenceReport verbatim)
    let r = await invoke('getPanelData', { issueKey: 'p-1' }, { extension: { issue: { key: 'CTX-9' } } });
    assert.equal(r.ok, true);
    assert.equal(r.report.issueKey, 'p-1');
    // extension context next
    r = await invoke('getPanelData', {}, { extension: { issue: { key: 'ctx-9' } } });
    assert.equal(r.report.issueKey, 'ctx-9');
    // bare context.issueKey last
    r = await invoke('getPanelData', {}, { issueKey: 'bare-7' });
    assert.equal(r.report.issueKey, 'bare-7');
    assert.deepEqual(seen, ['p-1', 'ctx-9', 'bare-7']);
  });
});

test('getPanelData returns ok:true with the evidence report on success', async () => {
  await withAsUser(panelBackend(), async () => {
    const r = await invoke('getPanelData', { issueKey: 'X-1' }, {});
    assert.equal(r.ok, true);
    assert.equal(r.report.issueKey, 'X-1');
    assert.equal(r.report.pass, false); // missing-approval + missing-sop-link
    assert.ok(r.report.summary.byType['missing-approval'] === 1);
  });
});

test('getPanelData returns evidence-failed when the audit throws', async () => {
  const asUser = makeAsUser({ jira: () => errRes(404, 'gone') });
  await withAsUser(asUser, async () => {
    const r = await invoke('getPanelData', { issueKey: 'GHOST-1' }, {});
    assert.equal(r.ok, false);
    assert.equal(r.error, 'evidence-failed');
    assert.match(r.message, /Jira issue fetch failed/);
  });
});

// --- seedDemoContext -----------------------------------------------------------

test('seedDemoContext resolver wraps the seed result', async () => {
  const storage = patchStorage();
  try {
    const { asUser } = seedBackend();
    await withAsUser(asUser, async () => {
      const r = await invoke('seedDemoContext', {}, { accountId: 'acct:me' });
      assert.equal(r.ok, true);
      assert.equal(r.result.seeded, true);
      assert.equal(r.result.epicKey, 'CC-1');
    });
  } finally {
    storage.restore();
  }
});

test('seedDemoContext resolver returns seed-failed on error', async () => {
  const storage = patchStorage();
  try {
    // No visible project -> seedDemoContext throws.
    const { asUser } = seedBackend({ projectValues: [] });
    await withAsUser(asUser, async () => {
      const r = await invoke('seedDemoContext', {}, {});
      assert.equal(r.ok, false);
      assert.equal(r.error, 'seed-failed');
      assert.match(r.message, /No Jira project/);
    });
  } finally {
    storage.restore();
  }
});

test('seedDemoContext resolver is idempotent through storage flag', async () => {
  const storage = patchStorage({
    [SEEDED_FLAG]: { seeded: true, epicKey: 'CC-1', seededAt: 'x' },
  });
  try {
    const { asUser } = seedBackend();
    await withAsUser(asUser, async () => {
      const r = await invoke('seedDemoContext', {}, {});
      assert.equal(r.ok, true);
      assert.equal(r.result.seeded, false);
      assert.equal(r.result.reason, 'already-seeded');
    });
  } finally {
    storage.restore();
  }
});

test('unknown functionKey rejects through the resolver', async () => {
  await assert.rejects(invoke('noSuchFunction', {}, {}), /no definition/);
});
