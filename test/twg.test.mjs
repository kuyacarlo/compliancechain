import { test } from 'node:test';
import assert from 'node:assert/strict';
import { twgPageContributors, twgPageOwners, twgHealth, confluencePageAri } from '../src/backend/twg.js';
import { makeAsUser, okJson, errRes } from './helpers.mjs';

test('twgHealth returns true when the echo query succeeds', async () => {
  const asUser = makeAsUser();
  assert.equal(await twgHealth(asUser), true);
  assert.equal(asUser.calls.twg.length, 1);
  assert.ok(asUser.calls.twg[0].query.includes('echo'));
});

test('twgHealth returns false on HTTP failure and on GraphQL errors', async () => {
  const down = makeAsUser({ twg: () => errRes(503, 'twg down') });
  assert.equal(await twgHealth(down), false);

  const gqlErr = makeAsUser({
    twg: () => okJson({ data: null, errors: [{ message: 'no scope' }] }),
  });
  assert.equal(await twgHealth(gqlErr), false);
});

test('twgPageContributors maps edges to user nodes and drops nulls', async () => {
  const asUser = makeAsUser({
    twg: () =>
      okJson({
        data: {
          confluencePageContributors: {
            edges: [
              { node: { accountId: 'a1', name: 'Alice' } },
              { node: null },
              { node: { accountId: 'a2', name: 'Bob' } },
            ],
            pageInfo: { hasNextPage: false },
          },
        },
      }),
  });
  const r = await twgPageContributors(asUser, 'ari:cloud:confluence:c1:page/1', 'c1');
  assert.equal(r.ok, true);
  assert.deepEqual(r.contributors.map((c) => c.accountId), ['a1', 'a2']);
  const vars = asUser.calls.twg[0].variables;
  assert.equal(vars.id, 'ari:cloud:confluence:c1:page/1');
  assert.ok(asUser.calls.twg[0].query.includes('query compliancechain_pagecontributors'));
});

test('twgPageContributors/Owners degrade to ok:false on HTTP and GraphQL errors', async () => {
  for (const twg of [
    () => errRes(403),
    () => okJson({ errors: [{ message: 'forbidden' }] }),
    () => okJson({ data: null }),
  ]) {
    const asUser = makeAsUser({ twg });
    const c = await twgPageContributors(asUser, 'ari:x');
    const o = await twgPageOwners(asUser, 'ari:x');
    assert.equal(c.ok, false);
    assert.equal(o.ok, false);
    assert.deepEqual(c.contributors, []);
    assert.deepEqual(o.owners, []);
  }
});

test('twgPageOwners returns owners on success', async () => {
  const asUser = makeAsUser({
    twg: () =>
      okJson({
        data: {
          confluencePageOwners: {
            edges: [{ node: { accountId: 'owner1', name: 'Olive' } }],
          },
        },
      }),
  });
  const r = await twgPageOwners(asUser, 'ari:x');
  assert.equal(r.ok, true);
  assert.equal(r.owners[0].accountId, 'owner1');
});

test('confluencePageAri embeds cloudId when supplied and falls back cleanly', () => {
  assert.equal(confluencePageAri('12345', 'cloud-abc'), 'ari:cloud:confluence:cloud-abc:page/12345');
  assert.equal(confluencePageAri('12345'), 'ari:cloud:confluence::page/12345');
});
