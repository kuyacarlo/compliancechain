import { route, storage } from '@forge/api';
import {
  findSeedProject,
  createIssue,
  addComment,
  linkIssues,
  updateIssueFields,
} from './jira.js';
import { findSeedSpace, createPage, updatePage, getPage, findPageByTitle } from './confluence.js';
import { adfDoc, adfParagraph, adfLinkParagraph, adfBulletList } from './adf.js';

// Seed Demo Context — P0, the demo itself. Creates on the current site:
//   1 Confluence SOP page (v1) -> updated to v2 AFTER tickets exist
//   1 release epic + 3 child tickets:
//     - self-approved ticket   (approval comment authored by its own assignee)
//     - stale-SOP ticket       (links the SOP; SOP v2 lands after ticket opened)
//     - unapproved ticket      (links the SOP; no approval marker)
// Idempotent: a Forge Storage flag plus a JQL label probe make re-runs safe.

const SEED_LABEL = 'compliancechain-demo';
const STORAGE_KEY = 'compliancechain:seeded:v1';
const SOP_TITLE = 'ComplianceChain Demo — Change Control SOP';

const SOP_V1 = [
  'All production changes require an approved change record before release.',
  'SOP owner: ComplianceChain demo seed.',
  'This is version 1 of the demo policy.',
].join('\n');

const SOP_V2 = [
  'All production changes require an approved change record before release.',
  'SOP owner: ComplianceChain demo seed.',
  'Version 2 adds: release evidence must reference the CURRENT policy version,',
  'and approvals must come from a reviewer who is not the assignee or reporter.',
].join('\n');

// JQL probe for a previously seeded epic (fallback when storage was cleared).
// No issuetype filter: projects without an Epic type use the Task container
// fallback, which carries the same seed labels and is created BEFORE the
// child tickets, so earliest-created wins.
async function findSeededEpic(asUser) {
  const jql = `labels = "${SEED_LABEL}" ORDER BY created ASC`;
  const res = await asUser.requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&maxResults=1&fields=summary`
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.issues?.[0]?.key ?? null;
}

// Site base URL for building absolute Confluence links inside Jira ADF.
// /rest/api/3/serverInfo returns baseUrl; failure is non-fatal — the page id
// in plain text is still picked up by the evidence extractor.
async function siteBaseUrl(asUser) {
  try {
    const res = await asUser.requestJira(route`/rest/api/3/serverInfo`);
    if (res.ok) {
      const info = await res.json();
      if (info.baseUrl) return info.baseUrl.replace(/\/$/, '');
    }
  } catch { /* fall through */ }
  return null;
}

export async function seedDemoContext(asUser, context) {
  const prior = await storage.get(STORAGE_KEY).catch(() => null);
  if (prior?.epicKey) {
    // Spread first: the stored record's `seeded: true` must not overwrite
    // the already-seeded verdict.
    return { ...prior, seeded: false, reason: 'already-seeded' };
  }
  const existingEpic = await findSeededEpic(asUser);
  if (existingEpic) {
    const record = { seeded: false, reason: 'already-seeded', epicKey: existingEpic };
    await storage.set(STORAGE_KEY, record).catch(() => {});
    return record;
  }

  const projectKey = await findSeedProject(asUser);
  if (!projectKey) {
    throw new Error(
      'No Jira project visible to you — cannot seed. Check Jira permissions on the demo site.'
    );
  }
  const space = await findSeedSpace(asUser);
  if (!space) {
    throw new Error(
      'No Confluence space visible to you — cannot seed the SOP page. Check Confluence permissions.'
    );
  }

  const callerAccountId = context?.accountId ?? null;
  const baseUrl = await siteBaseUrl(asUser);

  // 1. SOP page v1. Reuse an existing page with the same title (partial
  // earlier seed run) instead of failing on Confluence's duplicate-title 400.
  let sopV1;
  try {
    sopV1 = await createPage(asUser, {
      spaceId: space.id,
      title: SOP_TITLE,
      bodyText: SOP_V1,
    });
  } catch {
    const existing = await findPageByTitle(asUser, space.id, SOP_TITLE);
    if (!existing) throw new Error(`SOP page "${SOP_TITLE}" creation failed and no existing page found to reuse.`);
    sopV1 = existing;
  }
  const sopPath = `/wiki/spaces/${space.key}/pages/${sopV1.id}`;
  const sopHref = baseUrl ? `${baseUrl}${sopPath}` : sopPath;

  // 2. Release epic.
  let epicKey;
  try {
    epicKey = await createIssue(asUser, {
      projectKey,
      issuetype: 'Epic',
      summary: 'ComplianceChain Demo Release — Q4 change control',
      descriptionAdf: adfDoc([
        adfParagraph('Seeded release container for the ComplianceChain demo.'),
        adfBulletList([
          'Open each child ticket to see deterministic compliance flags.',
          'Flag types: stale-sop, self-approval, missing-approval.',
        ]),
      ]),
      labels: [SEED_LABEL, 'release'],
    });
  } catch {
    // Some projects have no Epic issue type — fall back to a Task container.
    epicKey = await createIssue(asUser, {
      projectKey,
      issuetype: 'Task',
      summary: 'ComplianceChain Demo Release — Q4 change control',
      descriptionAdf: adfDoc([
        adfParagraph('Q4 production change-control release container. Audit child work items against the current Change Control SOP before deployment.'),
      ]),
      labels: [SEED_LABEL, 'release', 'epic-fallback'],
    });
  }

  function ticketDescription(extraLines = []) {
    const blocks = [
      adfParagraph('Seeded ticket for the ComplianceChain demo.'),
      adfLinkParagraph(`Governing SOP: ${SOP_TITLE}`, sopHref),
      adfParagraph(`SOP page id ${sopV1.id} in space ${space.key} — the id is also what the evidence checker extracts.`),
    ];
    for (const l of extraLines) blocks.push(adfParagraph(l));
    return adfDoc(blocks);
  }

  // Team-managed projects nest children under `parent`; company-managed use
  // Epic Link (customfield, id varies) — the Relates issue link below is the
  // portable fallback that getChildIssues() picks up via linkedIssues().
  // The parent write is best-effort: whichever linkage the project type
  // honors wins, and the issue link always lands.
  async function attachToEpic(childKey) {
    await updateIssueFields(asUser, childKey, { parent: { key: epicKey } });
    await linkIssues(asUser, childKey, epicKey);
  }

  // 3a. Self-approved ticket: approval comment authored by the ticket's own
  // assignee (the caller) — deterministic self-approval. Assignee is set in
  // its own write so a rejected `parent` can't take it down with it.
  const selfApprovedKey = await createIssue(asUser, {
    projectKey,
    issuetype: 'Task',
    summary: 'Deploy billing service v2.4 (self-approved)',
    descriptionAdf: ticketDescription(['Change: billing retry logic.']),
    labels: [SEED_LABEL],
  });
  if (callerAccountId) {
    await updateIssueFields(asUser, selfApprovedKey, {
      assignee: { accountId: callerAccountId },
    });
  }
  await attachToEpic(selfApprovedKey);

  await addComment(asUser, selfApprovedKey, adfDoc([
    adfParagraph(
      `compliancechain:approved — approved for release. ` +
      'This comment is authored by the ticket assignee, so the deterministic check flags a self-approval.'
    ),
  ]));

  // 3b. Stale-SOP ticket: links the SOP; the v2 update below lands after this
  // ticket's created timestamp — the deterministic stale-sop trigger.
  const staleSopKey = await createIssue(asUser, {
    projectKey,
    issuetype: 'Task',
    summary: 'Update returns webhook handler (stale SOP evidence)',
    descriptionAdf: ticketDescription(['Change: webhook signature validation.']),
    labels: [SEED_LABEL],
  });
  await attachToEpic(staleSopKey);

  // 3c. Unapproved ticket: links the SOP, no approval marker comment.
  const unapprovedKey = await createIssue(asUser, {
    projectKey,
    issuetype: 'Task',
    summary: 'Rotate API signing keys (awaiting independent review)',
    descriptionAdf: ticketDescription(['Change: key rotation runbook execution.']),
    labels: [SEED_LABEL],
  });
  await attachToEpic(unapprovedKey);

  // 4. NOW update the SOP to v2 — its version timestamp lands after the
  //    tickets' created timestamps, which is exactly the stale-sop trigger.
  const sopNow = await getPage(asUser, sopV1.id);
  await updatePage(asUser, {
    pageId: sopV1.id,
    title: SOP_TITLE,
    bodyText: SOP_V2,
    // Confluence PUT requires version.number = current + 1 (409 otherwise:
    // "Version must be incremented when updating a page").
    versionNumber: ((sopNow.ok ? sopNow.version : 1) ?? 1) + 1,
  });

  const record = {
    seeded: true,
    epicKey,
    sopPageId: sopV1.id,
    sopSpaceKey: space.key,
    projectKey,
    tickets: { selfApprovedKey, staleSopKey, unapprovedKey },
    seededAt: new Date().toISOString(),
  };
  await storage.set(STORAGE_KEY, record).catch(() => {});
  return record;
}
