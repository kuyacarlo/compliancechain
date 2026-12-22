// Seeder tests: idempotency, epic parenting (the fixed bug), assignee-write
// isolation, and the Epic->Task fallback.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedDemoContext } from '../src/backend/seeder.js';
import { patchStorage, seedBackend, SEEDED_FLAG, SOP_TITLE } from './seedBackend.mjs';

test('already-seeded via Forge Storage flag: zero API calls', async () => {
  const storage = patchStorage({
    [SEEDED_FLAG]: { seeded: true, epicKey: 'CC-1', seededAt: '2026-12-01T00:00:00Z' },
  });
  try {
    const { asUser } = seedBackend();
    const r = await seedDemoContext(asUser, { accountId: 'acct:me' });
    assert.equal(r.seeded, false);
    assert.equal(r.reason, 'already-seeded');
    assert.equal(r.epicKey, 'CC-1');
    assert.equal(asUser.calls.jira.length, 0);
    assert.equal(asUser.calls.confluence.length, 0);
  } finally {
    storage.restore();
  }
});

test('idempotent via JQL probe when storage was cleared: writes flag, no creates', async () => {
  const storage = patchStorage();
  try {
    const { asUser, events } = seedBackend({ epicProbeKeys: ['CC-77'] });
    const r = await seedDemoContext(asUser, {});
    assert.equal(r.seeded, false);
    assert.equal(r.reason, 'already-seeded');
    assert.equal(r.epicKey, 'CC-77');
    assert.equal(storage.store.get(SEEDED_FLAG).epicKey, 'CC-77');
    // Only the probe ran — no page/issue writes.
    assert.ok(events.every((e) => e.type !== 'issue-create' && e.type !== 'page-create'));
    assert.ok(asUser.calls.jira.every((c) => c.url.includes('/search/jql')));
  } finally {
    storage.restore();
  }
});

test('happy path: SOP v1 -> epic -> 3 tickets (parent+link) -> SOP v2 -> record', async () => {
  const storage = patchStorage();
  try {
    const { asUser, events } = seedBackend();
    const r = await seedDemoContext(asUser, { accountId: 'acct:caller' });

    assert.equal(r.seeded, true);
    assert.equal(r.epicKey, 'CC-1');
    assert.equal(r.sopPageId, '5001');
    assert.equal(r.projectKey, 'CC');
    assert.equal(r.sopSpaceKey, 'CC');
    assert.deepEqual(r.tickets, {
      selfApprovedKey: 'CC-2',
      staleSopKey: 'CC-3',
      unapprovedKey: 'CC-4',
    });

    // Event order: page-create BEFORE epic create; page-update LAST.
    const types = events.map((e) => e.type);
    assert.ok(types.indexOf('page-create') < types.indexOf('issue-create'));
    assert.equal(types[types.length - 1], 'page-update');

    // Issue creation order: Epic, self-approved, stale-sop, unapproved.
    const creates = events.filter((e) => e.type === 'issue-create');
    assert.deepEqual(creates.map((c) => c.key), ['CC-1', 'CC-2', 'CC-3', 'CC-4']);
    assert.deepEqual(creates.map((c) => c.issuetype), ['Epic', 'Task', 'Task', 'Task']);
    assert.ok(creates[0].labels.includes('compliancechain-demo'));
    assert.ok(creates[0].labels.includes('release'));
    for (const c of creates.slice(1)) assert.ok(c.labels.includes('compliancechain-demo'));

    // Every child got BOTH a parent PUT and a Relates issue link (the fix:
    // team-managed parent + portable link fallback for getChildIssues).
    const puts = events.filter((e) => e.type === 'issue-put');
    const links = events.filter((e) => e.type === 'issue-link');
    const parentPuts = puts.filter((p) => p.fields?.parent);
    assert.equal(parentPuts.length, 3, 'parent write on all 3 children');
    assert.equal(links.length, 3, 'Relates link on all 3 children');
    for (const p of parentPuts) assert.equal(p.fields.parent.key, 'CC-1');
    for (const l of links) {
      assert.equal(l.body.type.name, 'Relates');
      assert.deepEqual(l.body.outwardIssue, { key: 'CC-1' });
      assert.ok(['CC-2', 'CC-3', 'CC-4'].includes(l.body.inwardIssue.key));
    }

    // Assignee-write isolation: ONLY the self-approved ticket gets an
    // assignee PUT, and it is separate from the parent PUT.
    const assigneePuts = puts.filter((p) => p.fields?.assignee);
    assert.equal(assigneePuts.length, 1);
    assert.equal(assigneePuts[0].key, 'CC-2');
    assert.deepEqual(assigneePuts[0].fields.assignee, { accountId: 'acct:caller' });
    assert.ok(puts.filter((p) => p.key === 'CC-2').length >= 2, 'CC-2 got parent AND assignee writes');

    // Self-approved ticket got exactly one approval-marker comment.
    const comments = events.filter((e) => e.type === 'comment');
    assert.equal(comments.length, 1);
    assert.equal(comments[0].key, 'CC-2');
    assert.ok(comments[0].body.includes('compliancechain:approved'));

    // SOP v2 update requests version.number = current + 1 (Confluence PUT
    // rejects anything else with 409), title preserved.
    const pageUpdate = events.find((e) => e.type === 'page-update');
    assert.equal(pageUpdate.version.number, 2);
    assert.equal(pageUpdate.title, SOP_TITLE);

    // Storage record persisted.
    const rec = storage.store.get(SEEDED_FLAG);
    assert.equal(rec.seeded, true);
    assert.equal(rec.epicKey, 'CC-1');
    assert.equal(rec.sopPageId, '5001');
    assert.equal(rec.seededAt !== undefined, true);
  } finally {
    storage.restore();
  }
});

test('epic create failure falls back to Task container with epic-fallback label', async () => {
  const storage = patchStorage();
  try {
    const { asUser, events } = seedBackend({ epicCreateFails: true });
    const r = await seedDemoContext(asUser, { accountId: 'acct:me' });
    assert.equal(r.seeded, true);
    const creates = events.filter((e) => e.type === 'issue-create');
    assert.equal(creates[0].issuetype, 'Task'); // fallback
    assert.ok(creates[0].labels.includes('epic-fallback'));
    assert.equal(r.epicKey, 'CC-1'); // sequential key still CC-1
    // Children still attach to the fallback container.
    const links = events.filter((e) => e.type === 'issue-link');
    assert.equal(links.length, 3);
    for (const l of links) assert.equal(l.body.outwardIssue.key, 'CC-1');
  } finally {
    storage.restore();
  }
});

test('no visible Jira project -> throws before any writes', async () => {
  const storage = patchStorage();
  try {
    const { asUser, events } = seedBackend({ projectValues: [] });
    await assert.rejects(seedDemoContext(asUser, {}), /No Jira project visible to you/);
    assert.equal(events.filter((e) => e.type === 'page-create' || e.type === 'issue-create').length, 0);
  } finally {
    storage.restore();
  }
});

test('no visible Confluence space -> throws after project check, before creates', async () => {
  const storage = patchStorage();
  try {
    const { asUser, events } = seedBackend({ spaceResults: [] });
    await assert.rejects(seedDemoContext(asUser, {}), /No Confluence space visible to you/);
    assert.equal(events.filter((e) => e.type === 'issue-create' || e.type === 'page-create').length, 0);
  } finally {
    storage.restore();
  }
});

test('missing callerAccountId -> no assignee write at all', async () => {
  const storage = patchStorage();
  try {
    const { asUser, events } = seedBackend();
    const r = await seedDemoContext(asUser, {}); // no accountId
    assert.equal(r.seeded, true);
    const assigneePuts = events.filter((e) => e.type === 'issue-put' && e.fields?.assignee);
    assert.equal(assigneePuts.length, 0);
    // parent writes still happened
    assert.equal(events.filter((e) => e.type === 'issue-put' && e.fields?.parent).length, 3);
  } finally {
    storage.restore();
  }
});

test('parent write failure does not break seeding (best-effort, link still lands)', async () => {
  const storage = patchStorage();
  try {
    const { asUser, events } = seedBackend({ failPuts: true });
    const r = await seedDemoContext(asUser, { accountId: 'acct:me' });
    assert.equal(r.seeded, true);
    // updateIssueFields returned false internally; linkIssues still ran.
    const links = events.filter((e) => e.type === 'issue-link');
    assert.equal(links.length, 3, 'Relates links still written despite PUT failures');
    // Assignee write also "failed" but seed continued to the comment.
    assert.equal(events.filter((e) => e.type === 'comment').length, 1);
  } finally {
    storage.restore();
  }
});
