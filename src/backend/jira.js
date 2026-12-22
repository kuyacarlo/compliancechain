import api, { route } from '@forge/api';
import { extractConfluencePageIds } from './adf.js';

const ISSUE_FIELDS = [
  'summary',
  'status',
  'issuetype',
  'project',
  'parent',
  'labels',
  'assignee',
  'reporter',
  'creator',
  'created',
  'updated',
  'description',
  'comment',
  'issuelinks',
].join(',');

export async function getIssue(asUser, issueKey) {
  const res = await asUser.requestJira(
    route`/rest/api/3/issue/${encodeURIComponent(issueKey)}?fields=${ISSUE_FIELDS}`
  );
  if (!res.ok) {
    const body = await safeText(res);
    throw new Error(`Jira issue fetch failed for ${issueKey}: HTTP ${res.status} ${body}`);
  }
  return res.json();
}

async function safeText(res) {
  try {
    return (await res.text()).slice(0, 300);
  } catch {
    return '';
  }
}

export function isContainerIssue(issue) {
  const t = (issue.fields?.issuetype?.name || '').toLowerCase();
  return ['epic', 'initiative', 'portfolio'].includes(t);
}

// Children of an epic/release container. Tries next-gen `parent`, then
// classic "Epic Link", then direct issue links as a last resort.
// directionalOnly=true stops after the first two: `parent =`/`Epic Link =`
// are directed child→container relations, so a non-empty result proves the
// queried issue IS a container. linkedIssues() is undirected — a child
// ticket's linkedIssues() contains its own epic, which must never make the
// child look like a container.
export async function getChildIssues(asUser, issueKey, { directionalOnly = false } = {}) {
  const attempts = [
    `parent = "${issueKey}"`,
    `"Epic Link" = "${issueKey}"`,
    ...(directionalOnly ? [] : [`issue in linkedIssues("${issueKey}")`]),
  ];
  // Return the first NON-EMPTY result: `parent =` matches team-managed
  // children, `"Epic Link"` matches company-managed, and linkedIssues() is the
  // fallback for link-based containers. An empty 200 must not short-circuit —
  // a company-managed epic returns zero rows for `parent =`.
  for (const jql of attempts) {
    // route`` encodes query params itself — do NOT pre-encode or the JQL
    // arrives double-encoded and Jira rejects it (this broke child lookup).
    const res = await asUser.requestJira(
      route`/rest/api/3/search/jql?jql=${jql + ' ORDER BY key ASC'}&maxResults=50&fields=summary,issuetype,labels,status`
    );
    if (res.ok) {
      const data = await res.json();
      const keys = (data.issues || []).map((i) => i.key);
      if (keys.length) return keys;
    } else if (res.status !== 400) {
      break; // non-JQL error (permissions etc.) — stop probing
    }
  }
  return [];
}

// All Confluence page ids referenced by an issue's description or comments.
export function pageRefsForIssue(issue) {
  const ids = new Set();
  for (const id of extractConfluencePageIds(issue.fields?.description)) ids.add(id);
  const comments = issue.fields?.comment?.comments || [];
  for (const c of comments) {
    for (const id of extractConfluencePageIds(c.body)) ids.add(id);
  }
  return [...ids];
}

// Approval convention (deterministic, documented):
// a comment whose text contains the token `compliancechain:approved` records a
// compliance approval. The approving user's accountId is the comment author.
export const APPROVAL_TOKEN = 'compliancechain:approved';

export function approvalComments(issue) {
  const comments = issue.fields?.comment?.comments || [];
  return comments.filter((c) => {
    const text = JSON.stringify(c.body || {});
    return text.includes(APPROVAL_TOKEN);
  });
}

// --- Writes (human-approved paths only: seeder + remediation tasks) ---

export async function createIssue(asUser, { projectKey, issuetype, summary, descriptionAdf, labels }) {
  const res = await asUser.requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        project: { key: projectKey },
        issuetype: { name: issuetype },
        summary,
        ...(descriptionAdf ? { description: descriptionAdf } : {}),
        ...(labels ? { labels } : {}),
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`create issue failed: HTTP ${res.status} ${(await safeText(res))}`);
  }
  const data = await res.json();
  return data.key;
}

// Best-effort field update on an existing issue (assignee, parent, etc.).
// Returns false instead of throwing — seed paths treat these as optional.
export async function updateIssueFields(asUser, issueKey, fields) {
  try {
    const res = await asUser.requestJira(
      route`/rest/api/3/issue/${encodeURIComponent(issueKey)}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function addComment(asUser, issueKey, bodyAdf) {
  const res = await asUser.requestJira(
    route`/rest/api/3/issue/${encodeURIComponent(issueKey)}/comment`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: bodyAdf }),
    }
  );
  if (!res.ok) {
    throw new Error(`add comment failed on ${issueKey}: HTTP ${res.status} ${(await safeText(res))}`);
  }
  return res.json();
}

export async function linkIssues(asUser, inwardKey, outwardKey, linkTypeName = 'Relates') {
  try {
    const res = await asUser.requestJira(route`/rest/api/3/issueLink`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: { name: linkTypeName },
        inwardIssue: { key: inwardKey },
        outwardIssue: { key: outwardKey },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// Find a writable Jira project for the seeder: prefer the caller's browse
// projects, pick the first company-managed-looking key. Returns null if the
// caller can't see any project (permission-denied state).
export async function findSeedProject(asUser) {
  const res = await asUser.requestJira(
    route`/rest/api/3/project/search?maxResults=50&orderBy=key`
  );
  if (!res.ok) return null;
  const data = await res.json();
  const projects = data.values || [];
  if (!projects.length) return null;
  // Prefer a project that looks like a demo/scratch space, else the first.
  const preferred = projects.find((p) => /demo|test|scratch|sample/i.test(p.key + ' ' + p.name));
  return (preferred || projects[0]).key;
}
