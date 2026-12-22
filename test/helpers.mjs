// Shared test doubles for @forge/api asUser() clients and ADF fixtures.
// Every backend module takes `asUser` as a parameter (except actions.js and
// resolver.js, which call api.asUser() — those tests patch the default export
// object, which is mutable under plain Node).

export const routeUrl = (r) => String(r?.value ?? r ?? '');

export const okJson = (data, status = 200) => ({
  ok: true,
  status,
  json: async () => data,
  text: async () => JSON.stringify(data),
});

export const errRes = (status, body = '') => ({
  ok: false,
  status,
  json: async () => {
    throw new Error('error responses have no json body');
  },
  text: async () => body,
});

// Tiny rule router: first matching rule wins. A rule is [match, respond] where
// match is a substring, RegExp, or (url, opts) => boolean, and respond is a
// response object or (url, opts) => response.
export function router(...rules) {
  return (url, opts = {}) => {
    const o = { method: 'GET', ...opts }; // GET is the default when opts omitted
    for (const [match, respond] of rules) {
      const hit =
        typeof match === 'function'
          ? match(url, o)
          : match instanceof RegExp
            ? match.test(url)
            : url.includes(match);
      if (hit) return typeof respond === 'function' ? respond(url, o) : respond;
    }
    return okJson({});
  };
}

// Build an asUser() double. jira/confluence/twg are router fns (see router()).
// Every call is recorded on `calls` for order/content assertions.
export function makeAsUser({ jira, confluence, twg } = {}) {
  const calls = { jira: [], confluence: [], twg: [] };
  return {
    calls,
    async requestJira(routeObj, opts) {
      const url = routeUrl(routeObj);
      calls.jira.push({ url, method: opts?.method ?? 'GET', body: opts?.body });
      return jira ? jira(url, opts ?? {}) : okJson({});
    },
    async requestConfluence(routeObj, opts) {
      const url = routeUrl(routeObj);
      calls.confluence.push({ url, method: opts?.method ?? 'GET', body: opts?.body });
      return confluence ? confluence(url, opts ?? {}) : okJson({});
    },
    async requestTeamworkGraph(query, variables) {
      calls.twg.push({ query, variables });
      return twg
        ? twg(query, variables)
        : okJson({ data: { echo: 'compliancechain' } });
    },
  };
}

// --- ADF fixtures ---------------------------------------------------------

export { adfDoc } from '../src/backend/adf.js';

export const adf = (text) => ({
  type: 'doc',
  version: 1,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

export const para = (text) => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});

export const linkPara = (text, href) => ({
  type: 'paragraph',
  content: [
    { type: 'text', text, marks: [{ type: 'link', attrs: { href } }] },
  ],
});

// Minimal Jira issue fixture shaped like a GET /issue response.
export function makeIssue(key, fields = {}) {
  return {
    key,
    fields: {
      summary: fields.summary ?? `${key} summary`,
      issuetype: { name: fields.issuetype ?? 'Task' },
      status: { name: fields.status ?? 'In Progress' },
      labels: fields.labels ?? [],
      assignee: fields.assignee === undefined ? null : fields.assignee,
      reporter: fields.reporter === undefined ? null : fields.reporter,
      creator: fields.creator,
      created: fields.created ?? '2026-12-01T00:00:00.000Z',
      updated: fields.updated,
      description: fields.description ?? null,
      comment: { comments: fields.comments ?? [] },
      issuelinks: fields.issuelinks ?? [],
      ...fields.extra,
    },
  };
}

export const person = (accountId, displayName = accountId) => ({
  accountId,
  displayName,
});

export const approvalComment = (authorAccountId, created, id = 'c1') => ({
  id,
  created,
  author: person(authorAccountId),
  body: adf('compliancechain:approved — looks good'),
});
