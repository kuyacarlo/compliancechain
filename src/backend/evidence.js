import { pageRefsForIssue, approvalComments, isContainerIssue, getIssue, getChildIssues } from './jira.js';
import { getPage } from './confluence.js';
import { twgPageContributors, twgPageOwners, confluencePageAri, twgHealth } from './twg.js';

// Deterministic check engine — THE product. Every flag below is computed from
// accountIds, timestamps, labels, and page version numbers. No LLM output is
// consulted anywhere in this file; agents only summarize these results.
//
// Flag shape:
//   { type, severity: 'block'|'warn', message, evidence: {...cited facts} }
// `pass` for the release gate = zero 'block' flags.

const SOP_PAGE_CACHE_TTL_MS = 60_000;
const pageCache = new Map(); // module-scope; Forge reuses isolates briefly

async function cachedPage(asUser, pageId) {
  const hit = pageCache.get(pageId);
  if (hit && Date.now() - hit.at < SOP_PAGE_CACHE_TTL_MS) return hit.page;
  const page = await getPage(asUser, pageId);
  pageCache.set(pageId, { at: Date.now(), page });
  return page;
}

function flag(type, severity, message, evidence) {
  return { type, severity, message, evidence };
}

function formatShortDate(iso) {
  if (!iso) return 'unknown date';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
}

function shortAccountId(id) {
  if (!id) return 'unknown';
  return id.length > 10 ? `${id.slice(0, 6)}…${id.slice(-4)}` : id;
}

// --- Check 1: SOP evidence freshness -------------------------------------
// A linked SOP page is "stale evidence" when its current version was created
// AFTER the ticket was opened — the work may predate the current rules, so a
// human must re-validate. Missing links and unreadable pages also flag.
async function checkSopEvidence(asUser, issue) {
  const flags = [];
  const pageIds = pageRefsForIssue(issue);

  if (pageIds.length === 0) {
    flags.push(
      flag(
        'missing-sop-link',
        'block',
        'No Confluence SOP/policy page is linked from this ticket.',
        { issueKey: issue.key, scanned: ['description', 'comments'] }
      )
    );
    return { flags, pages: [] };
  }

  const pages = [];
  for (const id of pageIds) {
    const page = await cachedPage(asUser, id);
    if (!page.ok) {
      flags.push(
        flag(
          'sop-page-unreadable',
          'warn',
          `Linked Confluence page ${id} could not be read (HTTP ${page.status}) — the caller may lack permission.`,
          { pageId: id, status: page.status }
        )
      );
      continue;
    }
    pages.push(page);

    const sopUpdatedAt = page.versionCreatedAt;
    const ticketCreatedAt = issue.fields?.created;
    if (sopUpdatedAt && ticketCreatedAt && new Date(sopUpdatedAt) > new Date(ticketCreatedAt)) {
      flags.push(
        flag(
          'stale-sop',
          'block',
          `SOP "${page.title}" (v${page.version}) updated ${formatShortDate(sopUpdatedAt)}, after ticket created ${formatShortDate(ticketCreatedAt)}. Re-validate against current rules.`,
          {
            pageId: page.id,
            pageTitle: page.title,
            pageVersion: page.version,
            sopUpdatedAt,
            ticketCreatedAt,
          }
        )
      );
    }
  }
  return { flags, pages };
}

// --- Check 2: separation of duties ----------------------------------------
// Approval = comment containing `compliancechain:approved`, authored by the
// approving user. Self-approval = approver accountId equals the assignee's or
// reporter's accountId. Missing approval = no marker comment at all.
// Approval older than the newest SOP version = stale approval.
function checkIndependentApproval(issue, pages) {
  const flags = [];
  const approvals = approvalComments(issue);
  const fields = issue.fields || {};
  const assigneeId = fields.assignee?.accountId ?? null;
  const reporterId = fields.reporter?.accountId ?? null;

  if (approvals.length === 0) {
    flags.push(
      flag(
        'missing-approval',
        'block',
        'No compliance approval recorded (no comment containing "compliancechain:approved").',
        { issueKey: issue.key, approverAccountIds: [] }
      )
    );
    return flags;
  }

  // Latest approval comment wins.
  const latest = approvals
    .slice()
    .sort((a, b) => new Date(b.created) - new Date(a.created))[0];
  const approverId = latest.author?.accountId ?? null;
  const approverName = latest.author?.displayName ?? approverId;

  if (approverId && (approverId === assigneeId || approverId === reporterId)) {
    const actorLabel = latest.author?.displayName
      ? `${latest.author.displayName} (${shortAccountId(approverId)})`
      : approverId;
    flags.push(
      flag(
        'self-approval',
        'block',
        `Approval on ${issue.key} recorded by ${actorLabel}, who is also the ${approverId === assigneeId ? 'assignee' : 'reporter'}. Separation of duties violated.`,
        {
          issueKey: issue.key,
          approverAccountId: approverId,
          approverName,
          assigneeAccountId: assigneeId,
          reporterAccountId: reporterId,
          approvalCommentId: latest.id,
          approvalCreated: latest.created,
        }
      )
    );
  }

  // Stale approval: approved before the newest linked SOP version.
  const newestSopAt = pages
    .map((p) => p.versionCreatedAt)
    .filter(Boolean)
    .sort()
    .pop();
  if (newestSopAt && latest.created && new Date(latest.created) < new Date(newestSopAt)) {
    flags.push(
      flag(
        'approval-predates-sop-update',
        'block',
        `Approval on ${issue.key} (${formatShortDate(latest.created)}) predates newest SOP version (${formatShortDate(newestSopAt)}). Re-approval required.`,
        {
          issueKey: issue.key,
          approvalCreated: latest.created,
          approverAccountId: approverId,
          sopUpdatedAt: newestSopAt,
        }
      )
    );
  }

  return flags;
}

// --- TWG enrichment (best-effort, never decides anything) -----------------
// Contributor/owner identity for each SOP page. Failures degrade silently to
// `twg: 'unavailable'` in the report — REST data already carries the verdict.
async function twgEnrichPages(asUser, pages, cloudId = null) {
  const out = [];
  let anyOk = false;
  for (const page of pages) {
    const ari = confluencePageAri(page.id, cloudId);
    const [contrib, owners] = await Promise.all([
      twgPageContributors(asUser, ari, cloudId).catch(() => ({ ok: false, contributors: [] })),
      twgPageOwners(asUser, ari, cloudId).catch(() => ({ ok: false, owners: [] })),
    ]);
    if (contrib.ok || owners.ok) anyOk = true;
    out.push({
      ...page,
      twg: {
        contributors: contrib.contributors,
        owners: owners.owners,
        degraded: !(contrib.ok || owners.ok),
      },
    });
  }
  return { pages: out, twgOk: anyOk };
}

// Run every deterministic check for one non-container issue.
export async function auditIssue(asUser, issue, { cloudId = null } = {}) {
  const { flags: sopFlags, pages } = await checkSopEvidence(asUser, issue);
  const enriched = await twgEnrichPages(asUser, pages, cloudId);
  const approvalFlags = checkIndependentApproval(issue, enriched.pages);
  return {
    issueKey: issue.key,
    summary: issue.fields?.summary ?? '',
    issuetype: issue.fields?.issuetype?.name ?? '',
    status: issue.fields?.status?.name ?? '',
    assignee: issue.fields?.assignee
      ? { accountId: issue.fields.assignee.accountId, name: issue.fields.assignee.displayName }
      : null,
    reporter: issue.fields?.reporter
      ? { accountId: issue.fields.reporter.accountId, name: issue.fields.reporter.displayName }
      : null,
    created: issue.fields?.created ?? null,
    sopPages: enriched.pages.map((p) => ({
      id: p.id,
      title: p.title,
      version: p.version,
      versionCreatedAt: p.versionCreatedAt,
      twg: p.twg,
    })),
    flags: [...sopFlags, ...approvalFlags],
  };
}

// Build the full evidence report for an issue key. If the issue is a
// container (epic/initiative), children are audited and rolled up.
export async function buildEvidenceReport(asUser, issueKey, { includeChildren = true, cloudId = null } = {}) {
  const twgUp = await twgHealth(asUser, cloudId).catch(() => false);

  const root = await getIssue(asUser, issueKey);
  // Container = epic-like issuetype OR has directional children. The seeded
  // demo container falls back to a Task on projects without an Epic type;
  // directional children (parent/Epic Link) still prove it is a container.
  const directionalChildren = includeChildren
    ? await getChildIssues(asUser, issueKey, { directionalOnly: true })
    : [];
  let rootIsContainer = isContainerIssue(root) || directionalChildren.length > 0;
  let childKeys = directionalChildren;
  // JSM projects ignore `parent`/`Epic Link` in JQL (200 with zero rows) —
  // children exist only via issue links there. A release-labelled issue with
  // no parent of its own and linked children is a release container; the
  // parent check stops a child ticket (linked back to its container) from
  // being mistaken for one.
  if (!rootIsContainer && includeChildren && !root.fields?.parent?.key
      && (root.fields?.labels ?? []).includes('release')) {
    const linked = await getChildIssues(asUser, issueKey);
    if (linked.length > 0) {
      rootIsContainer = true;
      childKeys = linked;
    }
  }

  let audited;
  if (rootIsContainer && includeChildren) {
    if (childKeys.length === 0) childKeys = await getChildIssues(asUser, issueKey);
    const children = [];
    for (const key of childKeys) {
      try {
        const child = await getIssue(asUser, key);
        if (isContainerIssue(child)) continue;
        children.push(await auditIssue(asUser, child, { cloudId }));
      } catch (e) {
        children.push({
          issueKey: key,
          summary: '',
          flags: [
            flag('issue-unreadable', 'warn', `Child issue ${key} could not be audited: ${e.message}`, {
              issueKey: key,
            }),
          ],
        });
      }
    }
    audited = { container: true, containerKey: issueKey, containerSummary: root.fields?.summary ?? '', issues: children };
  } else {
    audited = {
      container: false,
      containerKey: issueKey,
      containerSummary: root.fields?.summary ?? '',
      issues: [await auditIssue(asUser, root, { cloudId })],
    };
  }

  const allFlags = audited.issues.flatMap((i) => i.flags);
  const blockCount = allFlags.filter((f) => f.severity === 'block').length;
  const byType = {};
  for (const f of allFlags) byType[f.type] = (byType[f.type] || 0) + 1;

  return {
    generatedAt: new Date().toISOString(),
    issueKey,
    container: audited.container,
    containerSummary: audited.containerSummary,
    source: {
      twg: twgUp ? 'reachable' : 'unavailable-or-unscoped',
      dataPath: 'jira+confluence REST (asUser)',
    },
    pass: blockCount === 0,
    summary: {
      issuesAudited: audited.issues.length,
      flagCount: allFlags.length,
      blockCount,
      byType,
    },
    issues: audited.issues,
    disclaimer:
      'Pass/fail is computed deterministically from accountIds, timestamps, labels, and page versions. Any narrative summary is LLM-generated and advisory only.',
  };
}
