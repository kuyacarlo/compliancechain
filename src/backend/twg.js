import api from '@forge/api';

// Teamwork Graph access — TWG-first per project constraints, REST fallback in
// the callers. Every call goes through api.asUser() so results are
// permission-filtered for the invoking user.
//
// Wire format verified live on the demo site (same gateway Forge calls):
// - operationName is REQUIRED, shaped `[company]_[operation]`, matching the
//   operation name inside the query document.
// - X-Query-Context header carries `ari:cloud:jira::site/{cloudId}`.
// - Entity ARIs embed cloudId: `ari:cloud:confluence:{cloudId}:page/{pageId}`.
// - AtlassianUser exposes `accountId` and `name` (not `displayName`).

const OP_PREFIX = 'compliancechain_';

function twgTimeoutMs() {
  return Number(process.env?.CC_TWG_TIMEOUT_MS) || 8000;
}

function siteContextAri(cloudId) {
  return cloudId ? `ari:cloud:jira::site/${cloudId}` : null;
}

async function runTwg(asUser, opName, query, variables, cloudId = null) {
  const TWG_TIMEOUT_MS = twgTimeoutMs();
  const operationName = `${OP_PREFIX}${opName}`;
  const text = query.replace('query OP', `query ${operationName}`);
  const headers = cloudId ? { 'X-Query-Context': siteContextAri(cloudId) } : undefined;
  const work = (async () => {
    const res = headers
      ? await asUser.requestTeamworkGraph(text, variables ?? null, operationName, undefined, headers)
      : await asUser.requestTeamworkGraph(text, variables ?? null, operationName);
    if (!res.ok) {
      return { ok: false, status: res.status, data: null, errors: [`HTTP ${res.status}`] };
    }
    const body = await res.json();
    // GraphQL can return 200 with an errors array — check explicitly.
    if (body?.errors?.length) {
      return { ok: false, status: res.status, data: body.data ?? null, errors: body.errors };
    }
    return { ok: true, status: res.status, data: body.data ?? null, errors: [] };
  })();
  let timer;
  try {
    return await Promise.race([
      work,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`TWG timeout after ${TWG_TIMEOUT_MS}ms`)), TWG_TIMEOUT_MS);
      }),
    ]);
  } catch (e) {
    return { ok: false, status: 0, data: null, errors: [String(e?.message ?? e)] };
  } finally {
    clearTimeout(timer);
  }
}

// Contributors to a Confluence page (for reviewer-identity evidence).
export async function twgPageContributors(asUser, pageAri, cloudId = null) {
  const query = `
    query OP($id: ID!) {
      confluencePageContributors(id: $id, first: 25) {
        edges { node { ... on AtlassianUser { accountId name } } }
        pageInfo { hasNextPage }
      }
    }`;
  const r = await runTwg(asUser, 'pagecontributors', query, { id: pageAri }, cloudId);
  if (!r.ok || !r.data) return { ok: false, contributors: [], errors: r.errors };
  const edges = r.data.confluencePageContributors?.edges || [];
  return {
    ok: true,
    contributors: edges.map((e) => e.node).filter(Boolean),
    errors: [],
  };
}

// Owners of a Confluence page.
export async function twgPageOwners(asUser, pageAri, cloudId = null) {
  const query = `
    query OP($id: ID!) {
      confluencePageOwners(id: $id, first: 25) {
        edges { node { ... on AtlassianUser { accountId name } } }
        pageInfo { hasNextPage }
      }
    }`;
  const r = await runTwg(asUser, 'pageowners', query, { id: pageAri }, cloudId);
  if (!r.ok || !r.data) return { ok: false, owners: [], errors: r.errors };
  const edges = r.data.confluencePageOwners?.edges || [];
  return { ok: true, owners: edges.map((e) => e.node).filter(Boolean), errors: [] };
}

export function confluencePageAri(pageId, cloudId = null) {
  return cloudId
    ? `ari:cloud:confluence:${cloudId}:page/${pageId}`
    : `ari:cloud:confluence::page/${pageId}`;
}

// Connectivity/scope probe: uses a valid named operation matching the TWG gateway contract.
export async function twgHealth(asUser, cloudId = null) {
  const r = await runTwg(
    asUser,
    'healthprobe',
    `query OP { echo(myString: "compliancechain") }`,
    null,
    cloudId,
  );
  return r.ok;
}

// Re-export api for callers that need it in this module's scope.
export { api };
