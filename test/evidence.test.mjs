// Deterministic compliance engine — THE product. These tests pin the
// pass/fail contract: flags come only from accountIds, timestamps, labels,
// and page versions. Never LLM judgment.
//
// NOTE: evidence.js keeps a module-scope page cache (60s TTL). Every test
// must use FRESH page ids — pid() hands out unique ones so cached pages
// from earlier tests can never leak into later assertions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditIssue, buildEvidenceReport } from '../src/backend/evidence.js';
import { makeAsUser, okJson, errRes, router, adf, adfDoc, para, linkPara, makeIssue, person, approvalComment } from './helpers.mjs';

const T0 = Date.parse('2026-12-01T00:00:00.000Z');
const iso = (offsetMs) => new Date(T0 + offsetMs).toISOString();
const HOUR = 3600_000;

let pidCounter = 10000;
const pid = () => String(pidCounter++);
const SOP_URL = (id) => `https://site.atlassian.net/wiki/spaces/CC/pages/${id}/SOP`;

// Confluence page fixture -> v2 API response shape.
function pageResponse({ id, title = 'SOP', spaceKey = 'CC', version = 1, versionCreatedAt, body = '<p>x</p>' }) {
  return {
    id: String(id),
    title,
    space: { key: spaceKey, id: '10' },
    version: { number: version, createdAt: versionCreatedAt ?? iso(0), message: `v${version}` },
    status: 'current',
    body: { storage: { value: body } },
    _links: { webui: `/spaces/${spaceKey}/pages/${id}/x` },
  };
}

// asUser double for auditIssue/buildEvidenceReport. `pages` maps pageId ->
// {versionCreatedAt,...} fixture | '404' | '403'. `children` maps a JQL
// substring -> keys (first match wins, mirroring getChildIssues order).
function evidenceBackend({ issues = {}, pages = {}, children = {}, twg } = {}) {
  const confluence = router(
    [(u) => /pages\/\d+/.test(u), (u) => {
      const id = u.match(/pages\/(\d+)/)[1];
      const p = pages[id];
      if (p === '404') return errRes(404, 'nf');
      if (p === '403') return errRes(403, 'denied');
      return p ? okJson(typeof p === 'object' && p.body?.storage ? p : pageResponse({ id, ...p })) : errRes(404, 'nf');
    }]
  );
  const jira = router(
    [(u, o) => o.method === 'GET' && /\/issue\/[^/?]+/.test(u) && !u.includes('/search') && !u.includes('/comment'), (u) => {
      const key = decodeURIComponent(u.split('/issue/')[1].split('?')[0]);
      const it = issues[key];
      return it ? okJson(it) : errRes(404, 'not found');
    }],
    [(u) => u.includes('/search/jql'), (u) => {
      const jql = decodeURIComponent(u);
      for (const [match, keys] of Object.entries(children)) {
        if (jql.includes(match)) return okJson({ issues: (keys ?? []).map((key) => ({ key })) });
      }
      return okJson({ issues: [] });
    }]
  );
  return makeAsUser({
    jira,
    confluence,
    twg: twg ?? (() => okJson({ data: { echo: 'compliancechain' } })),
  });
}

// Issue linking a single SOP page (fresh page id per call).
const sopIssue = (key, extra = {}) => {
  const pageId = extra.pageId ?? pid();
  return makeIssue(key, {
    description: adfDoc([para(`Governing SOP: ${SOP_URL(pageId)}`)]),
    created: iso(-HOUR), // ticket opened 1h before T0
    ...extra,
    // keep pageId out of `fields` spread noise — it is only used above
  });
};

const flagTypes = (issue) => (issue.flags ?? []).map((f) => f.type);
const flagsOfType = (issue, type) => (issue.flags ?? []).filter((f) => f.type === type);

// Fresh SOP page fixture helpers: pages map entry + matching issue pageId.
const freshPage = (versionCreatedAt) => ({ versionCreatedAt });

// --- checkSopEvidence via auditIssue ---------------------------------------

test('missing-sop-link: no Confluence page refs -> block flag', async () => {
  const asUser = evidenceBackend();
  const r = await auditIssue(asUser, makeIssue('X-1', { description: adf('no links') }));
  const f = flagsOfType(r, 'missing-sop-link');
  assert.equal(f.length, 1);
  assert.equal(f[0].severity, 'block');
  assert.equal(f[0].evidence.issueKey, 'X-1');
});

test('stale-sop: page version created AFTER ticket creation -> block', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({ pages: { [pageId]: freshPage(iso(HOUR)) } });
  const r = await auditIssue(asUser, sopIssue('X-1', { pageId }));
  const f = flagsOfType(r, 'stale-sop');
  assert.equal(f.length, 1);
  assert.equal(f[0].severity, 'block');
  assert.equal(f[0].evidence.pageId, pageId);
  assert.equal(f[0].evidence.sopUpdatedAt, iso(HOUR));
  assert.equal(f[0].evidence.ticketCreatedAt, iso(-HOUR));
});

test('stale-sop boundary: SOP version at EXACTLY ticket creation is not stale', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({ pages: { [pageId]: freshPage(iso(-HOUR)) } }); // equal to created
  const r = await auditIssue(asUser, sopIssue('X-1', { pageId }));
  assert.equal(flagsOfType(r, 'stale-sop').length, 0);
});

test('stale-sop: SOP version BEFORE ticket creation is fresh evidence', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({ pages: { [pageId]: freshPage(iso(-2 * HOUR)) } });
  const r = await auditIssue(asUser, sopIssue('X-1', { pageId }));
  assert.equal(flagsOfType(r, 'stale-sop').length, 0);
});

test('sop-page-unreadable: linked page 403/404 -> warn, not block', async () => {
  for (const status of ['403', '404']) {
    const pageId = pid();
    const asUser = evidenceBackend({ pages: { [pageId]: status } });
    const issue = makeIssue('X-1', {
      description: adfDoc([para(`SOP ${SOP_URL(pageId)}`)]),
      created: iso(-HOUR),
    });
    const r = await auditIssue(asUser, issue);
    const f = flagsOfType(r, 'sop-page-unreadable');
    assert.equal(f.length, 1);
    assert.equal(f[0].severity, 'warn');
    assert.equal(f[0].evidence.status, Number(status));
  }
});

test('multiple linked pages: stale check applies per page', async () => {
  const p1 = pid();
  const p2 = pid();
  const asUser = evidenceBackend({
    pages: {
      [p1]: freshPage(iso(-2 * HOUR)), // fresh
      [p2]: freshPage(iso(HOUR)),      // stale
    },
  });
  const issue = makeIssue('X-1', {
    description: adfDoc([para(`${SOP_URL(p1)} and ${SOP_URL(p2)}`)]),
    created: iso(-HOUR),
  });
  const r = await auditIssue(asUser, issue);
  const stale = flagsOfType(r, 'stale-sop');
  assert.equal(stale.length, 1);
  assert.equal(stale[0].evidence.pageId, p2);
  assert.equal(r.sopPages.length, 2);
});

// --- checkIndependentApproval ------------------------------------------------

const approvedIssue = (key, { approver, assignee, reporter, approvalAt, comments, pageId }) =>
  sopIssue(key, {
    pageId,
    assignee: assignee ? person(assignee) : null,
    reporter: reporter ? person(reporter) : null,
    comments: comments ?? [approvalComment(approver, approvalAt ?? iso(-30 * 60 * 1000))],
  });

// Fresh-page backend for approval tests: SOP version old enough to never
// trigger stale-sop, isolating the approval checks.
const approvalBackend = (extra = {}) => {
  const pageId = extra.pageId ?? pid();
  return {
    pageId,
    asUser: evidenceBackend({ pages: { [pageId]: freshPage(iso(-2 * HOUR)) }, ...extra.backend }),
  };
};

test('missing-approval: no compliancechain:approved comment -> block', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(asUser, sopIssue('X-1', { pageId, comments: [] }));
  const f = flagsOfType(r, 'missing-approval');
  assert.equal(f.length, 1);
  assert.equal(f[0].severity, 'block');
});

test('self-approval: approver == assignee -> block, names the role', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', { pageId, approver: 'acct:me', assignee: 'acct:me', reporter: 'acct:other' })
  );
  const f = flagsOfType(r, 'self-approval');
  assert.equal(f.length, 1);
  assert.match(f[0].message, /assignee/);
  assert.equal(f[0].evidence.approverAccountId, 'acct:me');
  assert.equal(f[0].evidence.assigneeAccountId, 'acct:me');
});

test('self-approval: approver == reporter (not assignee) -> block naming reporter', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', { pageId, approver: 'acct:rep', assignee: 'acct:worker', reporter: 'acct:rep' })
  );
  const f = flagsOfType(r, 'self-approval');
  assert.equal(f.length, 1);
  assert.match(f[0].message, /reporter/);
});

test('self-approval: accountId comparison is exact — case differences do NOT match', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', { pageId, approver: 'ACCT:ME', assignee: 'acct:me', reporter: 'acct:rep' })
  );
  assert.equal(flagsOfType(r, 'self-approval').length, 0);
});

test('self-approval: independent approver -> no approval flags at all', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', { pageId, approver: 'acct:boss', assignee: 'acct:me', reporter: 'acct:rep' })
  );
  assert.deepEqual(flagTypes(r).filter((t) => t.includes('approval')), []);
});

test('latest approval wins: older self-approval + newer independent -> clean', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', {
      pageId,
      comments: [
        approvalComment('acct:me', iso(-HOUR), 'old-self'),      // self, older
        approvalComment('acct:boss', iso(-30 * 60 * 1000), 'new-ok'), // independent, newer
      ],
      assignee: 'acct:me',
      reporter: 'acct:rep',
    })
  );
  assert.equal(flagsOfType(r, 'self-approval').length, 0);
});

test('latest approval wins: older independent + newer self -> flags', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', {
      pageId,
      assignee: 'acct:me',
      reporter: 'acct:rep',
      comments: [
        approvalComment('acct:boss', iso(-HOUR), 'old-ok'),
        approvalComment('acct:me', iso(-30 * 60 * 1000), 'new-self'),
      ],
    })
  );
  const f = flagsOfType(r, 'self-approval');
  assert.equal(f.length, 1);
  assert.equal(f[0].evidence.approvalCommentId, 'new-self');
});

test('approval-predates-sop-update: approval older than newest SOP version -> block', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({ pages: { [pageId]: freshPage(iso(-HOUR / 2)) } }); // SOP v2 at -30min
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', {
      pageId,
      approver: 'acct:boss', assignee: 'acct:me', reporter: 'acct:rep',
      approvalAt: iso(-2 * HOUR), // approved before SOP v2
    })
  );
  const f = flagsOfType(r, 'approval-predates-sop-update');
  assert.equal(f.length, 1);
  assert.equal(f[0].severity, 'block');
  assert.equal(f[0].evidence.sopUpdatedAt, iso(-HOUR / 2));
});

test('approval after newest SOP version -> no predates flag', async () => {
  const { pageId, asUser } = approvalBackend();
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', {
      pageId,
      approver: 'acct:boss', assignee: 'acct:me', reporter: 'acct:rep',
      approvalAt: iso(-HOUR), // after SOP v2 (-2h)
    })
  );
  assert.equal(flagsOfType(r, 'approval-predates-sop-update').length, 0);
});

test('approval-predates uses NEWEST page version across multiple SOPs', async () => {
  const p1 = pid();
  const p2 = pid();
  const asUser = evidenceBackend({
    pages: {
      [p1]: freshPage(iso(-3 * HOUR)),
      [p2]: freshPage(iso(-HOUR)), // newest
    },
  });
  const issue = makeIssue('X-1', {
    description: adfDoc([para(`${SOP_URL(p1)} ${SOP_URL(p2)}`)]),
    created: iso(-4 * HOUR),
    assignee: person('acct:me'),
    reporter: person('acct:rep'),
    comments: [approvalComment('acct:boss', iso(-2 * HOUR))], // after v1, before v2
  });
  const r = await auditIssue(asUser, issue);
  const f = flagsOfType(r, 'approval-predates-sop-update');
  assert.equal(f.length, 1);
  assert.equal(f[0].evidence.sopUpdatedAt, iso(-HOUR));
});

test('unreadable page does not feed the predates check (no versionCreatedAt)', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({ pages: { [pageId]: '403' } });
  const r = await auditIssue(
    asUser,
    approvedIssue('X-1', { pageId, approver: 'acct:boss', assignee: 'acct:me', reporter: 'acct:rep' })
  );
  assert.equal(flagsOfType(r, 'approval-predates-sop-update').length, 0);
});

// --- TWG degradation ---------------------------------------------------------

test('TWG down: report still computes, source.twg = unavailable-or-unscoped', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: { 'X-1': sopIssue('X-1', { pageId, comments: [] }) },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    twg: () => errRes(500, 'twg down'),
  });
  const report = await buildEvidenceReport(asUser, 'X-1');
  assert.equal(report.source.twg, 'unavailable-or-unscoped');
  assert.equal(report.source.dataPath, 'jira+confluence REST (asUser)');
  // REST verdict unaffected: missing approval still flags.
  assert.ok(report.issues[0].flags.some((f) => f.type === 'missing-approval'));
});

test('TWG contributors/owners enrich sopPages when reachable', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: { 'X-1': sopIssue('X-1', { pageId, comments: [] }) },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    twg: (query) => {
      if (query.includes('confluencePageContributors')) {
        return okJson({ data: { confluencePageContributors: { edges: [{ node: { accountId: 'c1' } }] } } });
      }
      if (query.includes('confluencePageOwners')) {
        return okJson({ data: { confluencePageOwners: { edges: [{ node: { accountId: 'o1' } }] } } });
      }
      return okJson({ data: { echo: 'compliancechain' } });
    },
  });
  const report = await buildEvidenceReport(asUser, 'X-1');
  const page = report.issues[0].sopPages[0];
  assert.equal(page.twg.contributors[0].accountId, 'c1');
  assert.equal(page.twg.owners[0].accountId, 'o1');
  assert.equal(page.twg.degraded, false);
});

// --- buildEvidenceReport ------------------------------------------------------

test('single non-container issue: audited directly, container=false', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: { 'X-1': sopIssue('X-1', { pageId, comments: [] }) },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
  });
  const report = await buildEvidenceReport(asUser, 'X-1');
  assert.equal(report.container, false);
  assert.equal(report.issueKey, 'X-1');
  assert.equal(report.summary.issuesAudited, 1);
  assert.equal(report.issues[0].issueKey, 'X-1');
  assert.equal(report.pass, false); // missing-approval block
});

test('container epic: children audited via JQL fallback and rolled up', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: {
      'CC-1': makeIssue('CC-1', { issuetype: 'Epic', summary: 'Release', labels: ['compliancechain-demo', 'release'] }),
      'CC-2': sopIssue('CC-2', {
        pageId,
        assignee: person('acct:me'), reporter: person('acct:me'),
        comments: [approvalComment('acct:me', iso(-HOUR))],
      }),
      // Both children cite the same SOP page — realistic for one release.
      'CC-3': sopIssue('CC-3', { pageId, assignee: person('acct:w'), reporter: person('acct:r'), comments: [] }),
    },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    children: { linkedIssues: ['CC-2', 'CC-3'] }, // parent/Epic Link miss -> []
  });
  const report = await buildEvidenceReport(asUser, 'CC-1');
  assert.equal(report.container, true);
  assert.equal(report.containerSummary, 'Release');
  assert.equal(report.summary.issuesAudited, 2);
  const jiraSearches = asUser.calls.jira.filter((c) => c.url.includes('/search/jql'));
  // Directional probe (parent, Epic Link) runs first, then the full fallback
  // chain for an issuetype-container — linkedIssues must be attempted.
  assert.ok(jiraSearches.length >= 3, 'JQL fallback attempts ran');
  assert.ok(jiraSearches.some((c) => c.url.includes('linkedIssues')), 'linkedIssues fallback attempted');
  assert.equal(report.pass, false);
  const byKey = Object.fromEntries(report.issues.map((i) => [i.issueKey, i]));
  assert.ok(byKey['CC-2'].flags.some((f) => f.type === 'self-approval'));
  assert.ok(byKey['CC-3'].flags.some((f) => f.type === 'missing-approval'));
});

test('Task-fallback container: directional children prove container-ness and roll up', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: {
      // No Epic issuetype on this project — seeder fell back to a Task.
      'CC-1': makeIssue('CC-1', { issuetype: 'Task', summary: 'Release (fallback)', labels: ['compliancechain-demo', 'release', 'epic-fallback'] }),
      'CC-2': sopIssue('CC-2', {
        pageId,
        assignee: person('acct:me'), reporter: person('acct:me'),
        comments: [approvalComment('acct:me', iso(-HOUR))],
      }),
      'CC-3': sopIssue('CC-3', { pageId, assignee: person('acct:w'), reporter: person('acct:r'), comments: [] }),
    },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    children: { 'parent =': ['CC-2', 'CC-3'] },
  });
  const report = await buildEvidenceReport(asUser, 'CC-1');
  assert.equal(report.container, true);
  assert.equal(report.summary.issuesAudited, 2);
  const byKey = Object.fromEntries(report.issues.map((i) => [i.issueKey, i]));
  assert.ok(byKey['CC-2'].flags.some((f) => f.type === 'self-approval'));
  assert.ok(byKey['CC-3'].flags.some((f) => f.type === 'missing-approval'));
});

test('release-labelled Task container on JSM project: linked children roll up', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: {
      'CC-1': makeIssue('CC-1', { issuetype: 'Task', summary: 'Release', labels: ['release', 'epic-fallback'] }),
      'CC-2': sopIssue('CC-2', { pageId, assignee: person('acct:w'), reporter: person('acct:r'), comments: [] }),
    },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    // parent/Epic Link JQL return [] on JSM projects; only linkedIssues hits.
    children: { linkedIssues: ['CC-2'] },
  });
  const report = await buildEvidenceReport(asUser, 'CC-1');
  assert.equal(report.container, true);
  assert.equal(report.summary.issuesAudited, 1);
  assert.equal(report.issues[0].issueKey, 'CC-2');
});

test('child ticket with a parent is not mistaken for a container via linkedIssues', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: {
      'CC-2': sopIssue('CC-2', {
        pageId,
        labels: ['release'],
        comments: [],
        extra: { parent: { key: 'CC-1' } },
      }),
    },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    children: { linkedIssues: ['CC-1'] }, // child's link back to its container
  });
  const report = await buildEvidenceReport(asUser, 'CC-2');
  assert.equal(report.container, false);
  assert.equal(report.summary.issuesAudited, 1);
  assert.equal(report.issues[0].issueKey, 'CC-2');
});

test('container child that is itself a container is skipped', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: {
      'EP-1': makeIssue('EP-1', { issuetype: 'Epic' }),
      'EP-2': makeIssue('EP-2', { issuetype: 'Initiative' }), // nested container
      'T-1': sopIssue('T-1', { pageId, comments: [] }),
    },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    children: { 'parent =': ['EP-2', 'T-1'] },
  });
  const report = await buildEvidenceReport(asUser, 'EP-1');
  assert.equal(report.summary.issuesAudited, 1);
  assert.equal(report.issues[0].issueKey, 'T-1');
});

test('unreadable child -> issue-unreadable warn flag, audit continues', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: {
      'EP-1': makeIssue('EP-1', { issuetype: 'Epic' }),
      'T-1': sopIssue('T-1', { pageId, comments: [] }),
      // T-2 intentionally absent -> getIssue 404
    },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
    children: { 'parent =': ['T-1', 'T-2'] },
  });
  const report = await buildEvidenceReport(asUser, 'EP-1');
  assert.equal(report.summary.issuesAudited, 2);
  const bad = report.issues.find((i) => i.issueKey === 'T-2');
  assert.ok(bad.flags.some((f) => f.type === 'issue-unreadable' && f.severity === 'warn'));
});

test('pass=true only when zero block flags across all children', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: {
      'EP-1': makeIssue('EP-1', { issuetype: 'Epic' }),
      'T-1': approvedIssue('T-1', {
        pageId,
        approver: 'acct:boss', assignee: 'acct:me', reporter: 'acct:rep',
        approvalAt: iso(-30 * 60 * 1000),
      }),
    },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) }, // SOP older than approval
    children: { 'parent =': ['T-1'] },
  });
  const report = await buildEvidenceReport(asUser, 'EP-1');
  assert.equal(report.pass, true);
  assert.equal(report.summary.blockCount, 0);
  assert.equal(report.summary.flagCount, 0);
});

test('warn-only flags do not block the gate (pass stays true)', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: { 'X-1': approvedIssue('X-1', { pageId, approver: 'acct:boss', assignee: 'acct:me', reporter: 'acct:rep' }) },
    pages: { [pageId]: '403' }, // unreadable -> warn only
  });
  const report = await buildEvidenceReport(asUser, 'X-1');
  assert.equal(report.pass, true);
  assert.equal(report.summary.byType['sop-page-unreadable'], 1);
});

test('report carries disclaimer that pass/fail is deterministic', async () => {
  const pageId = pid();
  const asUser = evidenceBackend({
    issues: { 'X-1': sopIssue('X-1', { pageId, comments: [] }) },
    pages: { [pageId]: freshPage(iso(-2 * HOUR)) },
  });
  const report = await buildEvidenceReport(asUser, 'X-1');
  assert.match(report.disclaimer, /deterministically/);
  assert.match(report.disclaimer, /LLM-generated and advisory/);
  assert.ok(report.generatedAt);
});

test('includeChildren=false audits the container issue itself', async () => {
  const asUser = evidenceBackend({
    issues: { 'EP-1': makeIssue('EP-1', { issuetype: 'Epic', summary: 'Rel' }) },
  });
  const report = await buildEvidenceReport(asUser, 'EP-1', { includeChildren: false });
  assert.equal(report.container, false);
  assert.equal(report.issues[0].issueKey, 'EP-1');
  assert.equal(report.issues[0].issuetype, 'Epic');
});

test('getIssue failure on root propagates', async () => {
  const asUser = evidenceBackend({ issues: {} });
  await assert.rejects(buildEvidenceReport(asUser, 'GHOST-1'), /Jira issue fetch failed/);
});

// --- the original end-to-end scenario (kept as a regression net) -------------

test('seeded-demo scenario: epic rollup flags self-approval, stale-sop, missing-approval', async () => {
  const CALLER = 'acct:caller';
  const REVIEWER = 'acct:reviewer';
  const pageId = pid();
  const T = iso(-HOUR);
  const S = iso(-30 * 60 * 1000); // SOP v2 lands after tickets

  const issue = (key, summary, { assignee, reporter, created, comments = [] } = {}) =>
    makeIssue(key, {
      summary,
      assignee: assignee ? person(assignee) : null,
      reporter: reporter ? person(reporter) : null,
      creator: reporter ? person(reporter) : null,
      created,
      updated: created,
      description: adfDoc([para('Seeded ticket.'), linkPara('Governing SOP', SOP_URL(pageId))]),
      comments,
      labels: ['compliancechain-demo'],
    });

  const asUser = evidenceBackend({
    issues: {
      'CC-1': makeIssue('CC-1', {
        issuetype: 'Epic', summary: 'ComplianceChain Demo Release',
        labels: ['compliancechain-demo', 'release'], created: T,
      }),
      'CC-2': issue('CC-2', 'self-approved', {
        assignee: CALLER, reporter: CALLER, created: T,
        comments: [approvalComment(CALLER, iso(-20 * 60 * 1000))],
      }),
      'CC-3': issue('CC-3', 'stale sop', { assignee: REVIEWER, reporter: CALLER, created: T }),
      'CC-4': issue('CC-4', 'unapproved', { assignee: REVIEWER, reporter: CALLER, created: T }),
      'CC-5': issue('CC-5', 'clean-ish', {
        assignee: CALLER, reporter: 'acct:reporter', created: T,
        comments: [approvalComment(REVIEWER, iso(-10 * 60 * 1000))],
      }),
    },
    pages: { [pageId]: { title: 'Change Control SOP', version: 2, versionCreatedAt: S } },
    children: { linkedIssues: ['CC-2', 'CC-3', 'CC-4', 'CC-5'] },
  });

  const report = await buildEvidenceReport(asUser, 'CC-1');
  assert.equal(report.summary.issuesAudited, 4);
  assert.equal(report.pass, false);
  const types = (k) => report.issues.find((i) => i.issueKey === k)?.flags.map((f) => f.type) ?? [];
  assert.ok(types('CC-2').includes('self-approval'));
  assert.ok(types('CC-2').includes('stale-sop'));
  assert.ok(types('CC-3').includes('stale-sop') && types('CC-3').includes('missing-approval'));
  assert.ok(types('CC-4').includes('stale-sop') && types('CC-4').includes('missing-approval'));
  // CC-5: independent approval AFTER sop v2 -> no approval flags; stale-sop
  // still fires because SOP v2 postdates ticket creation.
  assert.ok(!types('CC-5').includes('self-approval'));
  assert.ok(!types('CC-5').includes('missing-approval'));
  assert.ok(!types('CC-5').includes('approval-predates-sop-update'));
  assert.ok(types('CC-5').includes('stale-sop'));
});
