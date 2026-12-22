import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getIssue,
  isContainerIssue,
  getChildIssues,
  pageRefsForIssue,
  approvalComments,
  APPROVAL_TOKEN,
  createIssue,
  updateIssueFields,
  addComment,
  linkIssues,
  findSeedProject,
} from '../src/backend/jira.js';
import { makeAsUser, okJson, errRes, router, adf, adfDoc, para, linkPara, makeIssue, person, approvalComment } from './helpers.mjs';

// --- getIssue -------------------------------------------------------------

test('getIssue returns parsed json and requests the field list', async () => {
  const issue = makeIssue('ABC-1', { summary: 'hi' });
  const asUser = makeAsUser({ jira: () => okJson(issue) });
  const got = await getIssue(asUser, 'ABC-1');
  assert.equal(got.key, 'ABC-1');
  const url = asUser.calls.jira[0].url;
  assert.ok(url.includes('/rest/api/3/issue/ABC-1'));
  assert.ok(url.includes('fields='));
});

test('getIssue throws with status on HTTP error', async () => {
  const asUser = makeAsUser({ jira: () => errRes(404, 'Issue does not exist') });
  await assert.rejects(getIssue(asUser, 'NOPE-1'), /Jira issue fetch failed for NOPE-1: HTTP 404/);
});

// --- isContainerIssue -----------------------------------------------------

test('isContainerIssue matches epic/initiative/portfolio case-insensitively', () => {
  for (const t of ['Epic', 'epic', 'EPIC', 'Initiative', 'Portfolio']) {
    assert.equal(isContainerIssue(makeIssue('X-1', { issuetype: t })), true, t);
  }
  for (const t of ['Task', 'Story', 'Bug', 'Sub-task']) {
    assert.equal(isContainerIssue(makeIssue('X-1', { issuetype: t })), false, t);
  }
  assert.equal(isContainerIssue({}), false);
  assert.equal(isContainerIssue({ fields: {} }), false);
});

// --- getChildIssues: the fixed first-non-empty JQL bug ---------------------

const jqlIssues = (...keys) => okJson({ issues: keys.map((key) => ({ key })) });
const emptySearch = okJson({ issues: [] });
const jqlOf = (url) => decodeURIComponent(url);

test('getChildIssues returns first NON-EMPTY result across the fallback chain', async () => {
  // Regression: `parent =` returns an empty 200 on company-managed projects —
  // that must NOT short-circuit; Epic Link then linkedIssues get their turn.
  const asUser = makeAsUser({
    jira: router(
      [(u) => jqlOf(u).includes('parent ='), emptySearch],
      [(u) => jqlOf(u).includes('Epic Link'), jqlIssues('CC-2', 'CC-3')],
      [(u) => jqlOf(u).includes('linkedIssues'), jqlIssues('CC-9')]
    ),
  });
  const keys = await getChildIssues(asUser, 'CC-1');
  assert.deepEqual(keys, ['CC-2', 'CC-3']);
  assert.equal(asUser.calls.jira.length, 2, 'linkedIssues never reached');
});

test('getChildIssues falls through empty parent and Epic Link to linkedIssues', async () => {
  const asUser = makeAsUser({
    jira: router(
      [(u) => jqlOf(u).includes('linkedIssues'), jqlIssues('CC-2', 'CC-3', 'CC-4', 'CC-5')],
      [() => true, emptySearch]
    ),
  });
  const keys = await getChildIssues(asUser, 'CC-1');
  assert.deepEqual(keys, ['CC-2', 'CC-3', 'CC-4', 'CC-5']);
  assert.equal(asUser.calls.jira.length, 3);
});

test('getChildIssues stops at the first attempt when parent= already yields children', async () => {
  const asUser = makeAsUser({ jira: () => jqlIssues('T-1', 'T-2') });
  assert.deepEqual(await getChildIssues(asUser, 'EP-1'), ['T-1', 'T-2']);
  assert.equal(asUser.calls.jira.length, 1);
});

test('getChildIssues returns [] when every JQL returns empty', async () => {
  const asUser = makeAsUser({ jira: () => emptySearch });
  assert.deepEqual(await getChildIssues(asUser, 'EP-1'), []);
  assert.equal(asUser.calls.jira.length, 3);
});

test('getChildIssues continues past a 400 (unknown JQL field) but stops on 403', async () => {
  // 400 = field invalid for this project type -> keep probing.
  const badThenGood = makeAsUser({
    jira: router(
      [(u, o) => o.method === 'GET' && jqlOf(u).includes('parent ='), errRes(400, 'bad jql')],
      [() => true, jqlIssues('L-1')]
    ),
  });
  assert.deepEqual(await getChildIssues(badThenGood, 'EP-1'), ['L-1']);
  assert.equal(badThenGood.calls.jira.length, 2);

  // 403 = permission problem -> stop probing, return [].
  const denied = makeAsUser({
    jira: router(
      [() => true, errRes(403, 'forbidden')]
    ),
  });
  assert.deepEqual(await getChildIssues(denied, 'EP-1'), []);
  assert.equal(denied.calls.jira.length, 1, 'must not keep probing after 403');
});

test('getChildIssues appends ORDER BY and hits /search/jql', async () => {
  const asUser = makeAsUser({ jira: () => jqlIssues('A-1') });
  await getChildIssues(asUser, 'EP-7');
  const url = asUser.calls.jira[0].url;
  assert.ok(url.includes('/rest/api/3/search/jql'));
  assert.ok(decodeURIComponent(url).includes('ORDER BY key ASC'));
  assert.ok(decodeURIComponent(url).includes('parent = "EP-7"'));
});

// --- pageRefsForIssue / approvalComments ----------------------------------

test('pageRefsForIssue extracts page ids from description and comments, deduped', () => {
  const issue = makeIssue('X-1', {
    description: adfDoc([para('rules at /wiki/spaces/CC/pages/1001/SOP'), linkPara('v2', 'https://s/wiki/spaces/CC/pages/1001/SOP')]),
    comments: [
      { body: adfDoc([para('also see ?pageId=2002 here')] ) },
      { body: adfDoc([para('/pages/1001/again')]) },
    ],
  });
  assert.deepEqual(pageRefsForIssue(issue).sort(), ['1001', '2002']);
});

test('pageRefsForIssue returns [] with no description or comments', () => {
  assert.deepEqual(pageRefsForIssue(makeIssue('X-1')), []);
  assert.deepEqual(pageRefsForIssue({}), []);
});

test('approvalComments matches the token anywhere in the comment body JSON', () => {
  const issue = makeIssue('X-1', {
    comments: [
      approvalComment('a1', '2026-12-01T00:00:00Z', 'c1'),
      { id: 'c2', created: '2026-12-01T01:00:00Z', author: person('a2'), body: adf('no marker here') },
      { id: 'c3', created: '2026-12-01T02:00:00Z', author: person('a3'), body: adf(`prefix ${APPROVAL_TOKEN} suffix`) },
    ],
  });
  const hits = approvalComments(issue);
  assert.deepEqual(hits.map((c) => c.id), ['c1', 'c3']);
});

test('approvalComments tolerates missing comment field', () => {
  assert.deepEqual(approvalComments({ fields: {} }), []);
  assert.deepEqual(approvalComments({}), []);
});

// --- writes ----------------------------------------------------------------

test('createIssue POSTs the expected field payload and returns the key', async () => {
  const asUser = makeAsUser({
    jira: (url, opts) => {
      assert.equal(opts.method, 'POST');
      const body = JSON.parse(opts.body);
      assert.deepEqual(body.fields.project, { key: 'CC' });
      assert.deepEqual(body.fields.issuetype, { name: 'Task' });
      assert.equal(body.fields.summary, 'sum');
      assert.equal(body.fields.labels[0], 'lbl');
      assert.ok(body.fields.description.type === 'doc');
      return okJson({ id: '1', key: 'CC-9' }, 201);
    },
  });
  const key = await createIssue(asUser, {
    projectKey: 'CC', issuetype: 'Task', summary: 'sum',
    descriptionAdf: adf('d'), labels: ['lbl'],
  });
  assert.equal(key, 'CC-9');
});

test('createIssue omits optional fields and throws on HTTP error', async () => {
  const asUser = makeAsUser({
    jira: (url, opts) => {
      const body = JSON.parse(opts.body);
      assert.equal(body.fields.description, undefined);
      assert.equal(body.fields.labels, undefined);
      return okJson({ key: 'CC-1' }, 201);
    },
  });
  assert.equal(await createIssue(asUser, { projectKey: 'CC', issuetype: 'Task', summary: 's' }), 'CC-1');

  const failing = makeAsUser({ jira: () => errRes(400, 'bad request') });
  await assert.rejects(
    createIssue(failing, { projectKey: 'CC', issuetype: 'Task', summary: 's' }),
    /create issue failed: HTTP 400/
  );
});

test('updateIssueFields PUTs fields and returns ok flag; never throws', async () => {
  const asUser = makeAsUser({ jira: () => okJson({}, 204) });
  assert.equal(await updateIssueFields(asUser, 'CC-2', { parent: { key: 'CC-1' } }), true);
  const call = asUser.calls.jira[0];
  assert.equal(call.method, 'PUT');
  assert.ok(call.url.includes('/rest/api/3/issue/CC-2'));
  assert.deepEqual(JSON.parse(call.body).fields, { parent: { key: 'CC-1' } });

  const failing = makeAsUser({ jira: () => errRes(404) });
  assert.equal(await updateIssueFields(failing, 'CC-2', { assignee: { accountId: 'a' } }), false);

  const throwing = makeAsUser({
    jira: () => { throw new Error('network down'); },
  });
  assert.equal(await updateIssueFields(throwing, 'CC-2', {}), false);
});

test('addComment POSTs ADF body to /comment and throws on error', async () => {
  const asUser = makeAsUser({
    jira: (url, opts) => {
      assert.equal(opts.method, 'POST');
      assert.ok(url.includes('/issue/CC-2/comment'));
      assert.equal(JSON.parse(opts.body).body.type, 'doc');
      return okJson({ id: '55' }, 201);
    },
  });
  const r = await addComment(asUser, 'CC-2', adf('note'));
  assert.equal(r.id, '55');

  const failing = makeAsUser({ jira: () => errRes(403) });
  await assert.rejects(addComment(failing, 'CC-2', adf('x')), /add comment failed on CC-2: HTTP 403/);
});

test('linkIssues POSTs inward/outward keys and returns bool; swallows errors', async () => {
  const asUser = makeAsUser({
    jira: (url, opts) => {
      assert.ok(url.includes('/rest/api/3/issueLink'));
      const body = JSON.parse(opts.body);
      assert.equal(body.type.name, 'Relates');
      assert.deepEqual(body.inwardIssue, { key: 'CC-2' });
      assert.deepEqual(body.outwardIssue, { key: 'CC-1' });
      return okJson({}, 201);
    },
  });
  assert.equal(await linkIssues(asUser, 'CC-2', 'CC-1'), true);

  const custom = makeAsUser({
    jira: (url, opts) => {
      assert.equal(JSON.parse(opts.body).type.name, 'Blocks');
      return okJson({}, 201);
    },
  });
  await linkIssues(custom, 'A-1', 'A-2', 'Blocks');

  const failing = makeAsUser({ jira: () => errRes(400) });
  assert.equal(await linkIssues(failing, 'A', 'B'), false);
  const throwing = makeAsUser({ jira: () => { throw new Error('x'); } });
  assert.equal(await linkIssues(throwing, 'A', 'B'), false);
});

// --- findSeedProject -------------------------------------------------------

test('findSeedProject prefers demo-ish project keys, falls back to first', async () => {
  const demoFirst = makeAsUser({
    jira: () => okJson({ values: [
      { key: 'ENG', name: 'Engineering' },
      { key: 'DEMO', name: 'Demo Space' },
    ] }),
  });
  assert.equal(await findSeedProject(demoFirst), 'DEMO');

  const plain = makeAsUser({
    jira: () => okJson({ values: [{ key: 'ABC', name: 'Alpha' }, { key: 'XYZ', name: 'Zeta' }] }),
  });
  assert.equal(await findSeedProject(plain), 'ABC');
});

test('findSeedProject returns null on HTTP error or empty list', async () => {
  assert.equal(await findSeedProject(makeAsUser({ jira: () => errRes(403) })), null);
  assert.equal(await findSeedProject(makeAsUser({ jira: () => okJson({ values: [] }) })), null);
  assert.equal(await findSeedProject(makeAsUser({ jira: () => okJson({}) })), null);
});
