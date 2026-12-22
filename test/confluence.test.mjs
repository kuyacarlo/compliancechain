import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPage, createPage, updatePage, findSeedSpace, findPageByTitle } from '../src/backend/confluence.js';
import { makeAsUser, okJson, errRes, router } from './helpers.mjs';

const PAGE_RESPONSE = {
  id: '1001',
  title: 'Change Control SOP',
  space: { key: 'CC', id: '10' },
  version: { number: 3, createdAt: '2026-12-05T10:00:00.000Z', message: 'v3' },
  status: 'current',
  body: { storage: { value: '<p>rules</p>' } },
  _links: { webui: '/spaces/CC/pages/1001/x' },
};

test('getPage maps the v2 response into the flat page shape', async () => {
  const asUser = makeAsUser({ confluence: () => okJson(PAGE_RESPONSE) });
  const p = await getPage(asUser, '1001');
  assert.equal(p.ok, true);
  assert.equal(p.id, '1001');
  assert.equal(p.title, 'Change Control SOP');
  assert.equal(p.spaceKey, 'CC');
  assert.equal(p.spaceId, '10');
  assert.equal(p.version, 3);
  assert.equal(p.versionCreatedAt, '2026-12-05T10:00:00.000Z');
  assert.equal(p.versionMessage, 'v3');
  assert.equal(p.status, 'current');
  assert.equal(p.body, '<p>rules</p>');
  assert.equal(p.pageUrl, '/wiki/spaces/CC/pages/1001/x');
  assert.ok(asUser.calls.confluence[0].url.includes('/wiki/api/v2/pages/1001'));
  assert.ok(asUser.calls.confluence[0].url.includes('body-format=storage'));
});

test('getPage tolerates missing optional fields', async () => {
  const asUser = makeAsUser({
    confluence: () => okJson({ id: '7', title: 'Bare' }),
  });
  const p = await getPage(asUser, '7');
  assert.equal(p.ok, true);
  assert.equal(p.version, null);
  assert.equal(p.versionCreatedAt, null);
  assert.equal(p.body, '');
  assert.equal(p.pageUrl, null);
});

test('getPage returns ok:false with status on HTTP errors (no throw)', async () => {
  const asUser = makeAsUser({ confluence: () => errRes(404, 'page not found') });
  const p = await getPage(asUser, '9999');
  assert.equal(p.ok, false);
  assert.equal(p.status, 404);
  assert.ok(p.detail.includes('page not found'));
});

test('createPage POSTs storage-format body with escaping and returns id', async () => {
  const asUser = makeAsUser({
    confluence: (url, opts) => {
      assert.equal(opts.method, 'POST');
      const payload = JSON.parse(opts.body);
      assert.equal(payload.spaceId, '10');
      assert.equal(payload.status, 'current');
      assert.equal(payload.title, 'T & <Co>'); // title passed through raw
      assert.ok(!payload.parentId);
      // storage body escapes HTML in the text lines
      assert.ok(payload.body.value.includes('<p>a &amp; &lt;b&gt;</p>'));
      assert.ok(!payload.body.value.includes('<b>'));
      return okJson({ id: '55', title: 'T & <Co>' });
    },
  });
  const r = await createPage(asUser, { spaceId: '10', title: 'T & <Co>', bodyText: 'a & <b>' });
  assert.deepEqual(r, { id: '55', title: 'T & <Co>' });
});

test('createPage includes parentId only when provided and throws on HTTP error', async () => {
  let seenParent;
  const asUser = makeAsUser({
    confluence: (url, opts) => {
      seenParent = JSON.parse(opts.body).parentId;
      return okJson({ id: '1', title: 'x' });
    },
  });
  await createPage(asUser, { spaceId: '1', title: 'x', bodyText: 'y', parentId: '99' });
  assert.equal(seenParent, '99');

  const failing = makeAsUser({ confluence: () => errRes(403, 'denied') });
  await assert.rejects(
    createPage(failing, { spaceId: '1', title: 'x', bodyText: 'y' }),
    /create page failed: HTTP 403/
  );
});

test('updatePage PUTs id/status/title/body/version and returns new version', async () => {
  const asUser = makeAsUser({
    confluence: (url, opts) => {
      assert.equal(opts.method, 'PUT');
      const payload = JSON.parse(opts.body);
      assert.equal(payload.id, '1001');
      assert.equal(payload.status, 'current');
      assert.equal(payload.title, 'SOP v2');
      assert.equal(payload.version.number, 2);
      assert.equal(payload.version.message, 'ComplianceChain demo update');
      return okJson({ id: '1001', version: { number: 3 } });
    },
  });
  const r = await updatePage(asUser, { pageId: '1001', title: 'SOP v2', bodyText: 'new', versionNumber: 2 });
  assert.deepEqual(r, { id: '1001', version: 3 });
});

test('updatePage falls back to versionNumber+1 and throws on HTTP error', async () => {
  const bare = makeAsUser({ confluence: () => okJson({ id: '5' }) });
  const r = await updatePage(bare, { pageId: '5', title: 't', bodyText: 'b', versionNumber: 4 });
  assert.equal(r.version, 5);

  const failing = makeAsUser({ confluence: () => errRes(409, 'version conflict') });
  await assert.rejects(
    updatePage(failing, { pageId: '5', title: 't', bodyText: 'b', versionNumber: 1 }),
    /update page 5 failed: HTTP 409/
  );
});

test('findSeedSpace prefers CC/DEM/SOP/ENG keys in order', async () => {
  const calls = [];
  const asUser = makeAsUser({
    confluence: router(
      [(u) => u.includes('keys=SOP'), okJson({ results: [{ id: 's1', key: 'SOP', name: 'SOPs' }] })],
      [(u) => u.includes('keys='), okJson({ results: [] })],
      [() => true, okJson({ results: [{ id: 'g1', key: 'GEN', name: 'General' }] })]
    ),
  });
  // 'CC' and 'DEM' probes return empty; 'SOP' hits before the generic fallback.
  const space = await findSeedSpace(asUser);
  assert.deepEqual(space, { id: 's1', key: 'SOP', name: 'SOPs' });
  const keyProbes = asUser.calls.confluence.filter((c) => c.url.includes('keys='));
  assert.ok(keyProbes.length <= 4, 'should stop at first preferred hit');
  assert.ok(!asUser.calls.confluence.some((c) => !c.url.includes('keys=')), 'generic fallback not reached');
});

test('findSeedSpace falls back to first visible space, null when none/denied', async () => {
  const fallback = makeAsUser({
    confluence: router(
      [(u) => u.includes('keys='), okJson({ results: [] })],
      [() => true, okJson({ results: [{ id: 'g1', key: 'GEN', name: 'General' }] })]
    ),
  });
  assert.deepEqual(await findSeedSpace(fallback), { id: 'g1', key: 'GEN', name: 'General' });

  const empty = makeAsUser({ confluence: () => okJson({ results: [] }) });
  assert.equal(await findSeedSpace(empty), null);

  const denied = makeAsUser({ confluence: () => errRes(403) });
  assert.equal(await findSeedSpace(denied), null);
});

test('findPageByTitle does not double-encode title or spaceId inside route', async () => {
  const asUser = makeAsUser({
    confluence: () => okJson({ results: [{ id: '42', title: 'SOP — Change Control' }] }),
  });
  const res = await findPageByTitle(asUser, '123', 'SOP — Change Control');
  assert.deepEqual(res, { id: '42', title: 'SOP — Change Control' });
  const calledUrl = asUser.calls.confluence[0].url;
  assert.ok(!calledUrl.includes('%25'), `double-encoded query param detected: ${calledUrl}`);
  assert.ok(calledUrl.includes('space-id=123'), calledUrl);
});
