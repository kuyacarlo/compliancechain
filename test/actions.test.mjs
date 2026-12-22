// Action handler tests. actions.js calls api.asUser() internally — the
// @forge/api default export is a mutable object under plain Node, so we swap
// asUser for the duration of each test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import api from '@forge/api';
import { getReleaseEvidence, verifyReleaseEvidence, proposeRemediationTask } from '../src/actions.js';
import { makeAsUser, okJson, errRes, router, adf, makeIssue } from './helpers.mjs';

// Issue with no SOP links and no comments -> deterministic flags
// (missing-sop-link + missing-approval) with ZERO confluence/twg calls needed.
const FLAGGED_ISSUE = makeIssue('X-1', {
  summary: 'flagged ticket',
  description: adf('plain text, no links'),
  comments: [],
});

function actionsBackend({ issue = FLAGGED_ISSUE, projectKey = 'CC', createKey = 'CC-9' } = {}) {
  const created = [];   // captured POST /issue payloads
  const links = [];     // captured POST /issueLink payloads
  const jira = router(
    [(u, o) => o.method === 'GET' && /\/issue\/[^/?]+/.test(u), () => okJson(issue)],
    [(u) => u.includes('/project/search'), okJson({ values: [{ key: projectKey, name: 'P' }] })],
    [(u, o) => o.method === 'POST' && /\/issue$/.test(u), (u, o) => {
      created.push(JSON.parse(o.body));
      return okJson({ id: '9', key: createKey }, 201);
    }],
    [(u, o) => o.method === 'POST' && u.includes('/issueLink'), (u, o) => {
      links.push(JSON.parse(o.body));
      return okJson({}, 201);
    }],
    [(u, o) => o.method === 'POST' && u.includes('/comment'), okJson({ id: 'c' }, 201)]
  );
  return { asUser: makeAsUser({ jira, confluence: () => okJson({}), twg: () => okJson({ data: {} }) }), created, links };
}

function withAsUser(asUser, fn) {
  const original = api.asUser;
  api.asUser = () => asUser;
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      api.asUser = original;
    });
}

test('getReleaseEvidence requires issueKey (snake_case alias accepted, normalized)', async () => {
  const { asUser } = actionsBackend();
  await withAsUser(asUser, async () => {
    await assert.rejects(getReleaseEvidence({}), /issueKey is required/);
    await assert.rejects(getReleaseEvidence({ issueKey: 42 }), /issueKey is required/);
    await assert.rejects(getReleaseEvidence(null), /issueKey is required/);
    await assert.rejects(getReleaseEvidence('X-1'), /issueKey is required/); // non-object payload

    const report = await getReleaseEvidence({ issue_key: 'x-1' });
    assert.equal(report.issueKey, 'X-1'); // uppercased
    assert.equal(report.container, false);
  });
});

test('getReleaseEvidence returns the full deterministic report', async () => {
  const { asUser } = actionsBackend();
  await withAsUser(asUser, async () => {
    const report = await getReleaseEvidence({ issueKey: 'X-1' });
    assert.equal(report.pass, false);
    assert.equal(report.summary.issuesAudited, 1);
    const types = report.issues[0].flags.map((f) => f.type);
    assert.ok(types.includes('missing-sop-link'));
    assert.ok(types.includes('missing-approval'));
    assert.match(report.disclaimer, /deterministically/);
  });
});

test('verifyReleaseEvidence shapes a machine-readable verdict', async () => {
  const { asUser } = actionsBackend();
  await withAsUser(asUser, async () => {
    const v = await verifyReleaseEvidence({ issueKey: 'X-1' });
    assert.equal(v.pass, false);
    assert.equal(v.issueKey, 'X-1');
    assert.ok(v.checkedAt);
    // Flat flags carry their issueKey for multi-issue rollups.
    assert.ok(v.flags.length >= 2);
    for (const f of v.flags) assert.equal(f.issueKey, 'X-1');
    assert.ok(v.flags.every((f) => f.evidence));
    // Per-issue rows carry counts consistent with the flat list.
    assert.equal(v.issues.length, 1);
    assert.equal(v.issues[0].issueKey, 'X-1');
    assert.equal(v.issues[0].flagCount, v.flags.length);
    assert.equal(
      v.issues[0].blockCount,
      v.flags.filter((f) => f.severity === 'block').length
    );
    assert.equal(v.source.dataPath, 'jira+confluence REST (asUser)');
    assert.match(v.disclaimer, /advisory/);
  });
});

test('proposeRemediationTask creates a linked Task summarizing the flags', async () => {
  // Issue carries fields.project so the remediation reuses the source project.
  const issueWithProject = makeIssue('X-1', {
    description: adf('plain text, no links'),
    comments: [],
    extra: { project: { key: 'SRC', name: 'Source' } },
  });
  const { asUser, created, links } = actionsBackend({ issue: issueWithProject });
  await withAsUser(asUser, async () => {
    const r = await proposeRemediationTask({
      issueKey: 'x-1',
      flagType: 'missing-approval',
      note: 'please fix',
    });
    assert.equal(r.created, true);
    assert.equal(r.remediationKey, 'CC-9');
    assert.equal(r.sourceIssue, 'X-1');
    assert.equal(r.flagType, 'missing-approval');
    assert.deepEqual(r.flagsAddressed.sort(), ['missing-approval', 'missing-sop-link']);

    assert.equal(created.length, 1);
    const fields = created[0].fields;
    assert.equal(fields.project.key, 'SRC'); // reused from source issue
    assert.equal(fields.issuetype.name, 'Task');
    assert.equal(fields.summary, 'Compliance remediation: missing-approval on X-1');
    assert.deepEqual(fields.labels, ['compliancechain-remediation']);
    const desc = JSON.stringify(fields.description);
    assert.ok(desc.includes('missing-approval'));
    assert.ok(desc.includes('Requester note: please fix'));

    // Relates link back to the source issue.
    assert.equal(links.length, 1);
    assert.equal(links[0].type.name, 'Relates');
    assert.deepEqual(links[0].inwardIssue, { key: 'CC-9' });
    assert.deepEqual(links[0].outwardIssue, { key: 'X-1' });
  });
});

test('proposeRemediationTask defaults flagType and truncates long notes', async () => {
  const { asUser, created } = actionsBackend();
  await withAsUser(asUser, async () => {
    const r = await proposeRemediationTask({ issueKey: 'X-1', note: 'n'.repeat(1500) });
    assert.equal(r.flagType, 'compliance-flag');
    const desc = JSON.stringify(created[0].fields.description);
    assert.ok(desc.includes('n'.repeat(1000)));
    assert.ok(!desc.includes('n'.repeat(1001)));
  });
});

test('proposeRemediationTask falls back to findSeedProject when issue has no project', async () => {
  const noProject = makeIssue('X-1', { description: adf('x'), comments: [] }); // fields.project absent
  const { asUser, created } = actionsBackend({ issue: noProject, projectKey: 'SEED' });
  await withAsUser(asUser, async () => {
    const r = await proposeRemediationTask({ issueKey: 'X-1' });
    assert.equal(r.created, true);
    assert.equal(created[0].fields.project.key, 'SEED');
    assert.ok(asUser.calls.jira.some((c) => c.url.includes('/project/search')));
  });
});

test('proposeRemediationTask throws when no project can be determined', async () => {
  const noProject = makeIssue('X-1', { description: adf('x'), comments: [] });
  const jira = router(
    [(u, o) => o.method === 'GET' && /\/issue\/[^/?]+/.test(u), () => okJson(noProject)],
    [(u) => u.includes('/project/search'), okJson({ values: [] })] // none visible
  );
  const asUser = makeAsUser({ jira });
  await withAsUser(asUser, async () => {
    await assert.rejects(proposeRemediationTask({ issueKey: 'X-1' }), /Could not determine a project/);
  });
});

test('handlers propagate backend failures', async () => {
  const asUser = makeAsUser({ jira: () => errRes(500, 'jira down') });
  await withAsUser(asUser, async () => {
    await assert.rejects(getReleaseEvidence({ issueKey: 'X-1' }), /Jira issue fetch failed/);
  });
});
