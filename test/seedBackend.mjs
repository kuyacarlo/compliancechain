// Shared seeder fixtures: in-memory Forge Storage patch + a full
// Jira/Confluence backend double for seedDemoContext. Used by
// seeder.test.mjs and resolver.test.mjs.
import api from '@forge/api';
import { makeAsUser, okJson, errRes, router } from './helpers.mjs';

// Patch Forge Storage with an in-memory map for the duration of a test.
export function patchStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  const originals = { get: api.storage.get, set: api.storage.set };
  api.storage.get = async (key) => (store.has(key) ? store.get(key) : null);
  api.storage.set = async (key, value) => void store.set(key, value);
  return {
    store,
    restore() {
      api.storage.get = originals.get;
      api.storage.set = originals.set;
    },
  };
}

export const SEEDED_FLAG = 'compliancechain:seeded:v1';
export const SOP_TITLE = 'ComplianceChain Demo — Change Control SOP';

// Full happy-path backend. `events` records every mutating call in order.
// Issue keys are sequential CC-1..; the SOP page is id 5001 at v1.
export function seedBackend({
  epicCreateFails = false,
  epicProbeKeys = [],          // JQL probe result (seeded epic keys)
  projectValues = [{ key: 'CC', name: 'Compliance' }],
  spaceResults = [{ id: '10', key: 'CC', name: 'Compliance' }],
  failPuts = false,
} = {}) {
  const events = [];
  let issueSeq = 0;

  const jira = router(
    // findSeededEpic JQL probe
    [(u) => u.includes('/search/jql'), okJson({ issues: epicProbeKeys.map((key) => ({ key })) })],
    [(u) => u.includes('/project/search'), okJson({ values: projectValues })],
    [(u) => u.includes('/serverInfo'), okJson({ baseUrl: 'https://one-atlas-wywx.atlassian.net' })],
    // POST /issue — Epic first, then 3 tasks
    [(u, o) => o.method === 'POST' && /\/issue$/.test(u), (u, o) => {
      const body = JSON.parse(o.body);
      if (body.fields.issuetype.name === 'Epic' && epicCreateFails) {
        events.push({ type: 'issue-create-failed', issuetype: 'Epic' });
        return errRes(400, 'no epic issue type');
      }
      const key = `CC-${++issueSeq}`;
      events.push({
        type: 'issue-create', key,
        issuetype: body.fields.issuetype.name,
        summary: body.fields.summary,
        labels: body.fields.labels,
        hasDescription: !!body.fields.description,
      });
      return okJson({ id: String(issueSeq), key }, 201);
    }],
    // PUT /issue/KEY — parent or assignee writes
    [(u, o) => o.method === 'PUT' && /\/issue\/[^/?]+/.test(u), (u, o) => {
      events.push({
        type: 'issue-put',
        key: decodeURIComponent(u.split('/issue/')[1].split('?')[0]),
        fields: JSON.parse(o.body).fields,
      });
      return failPuts ? errRes(500, 'write rejected') : okJson({}, 204);
    }],
    // POST /issue/KEY/comment
    [(u, o) => o.method === 'POST' && u.includes('/comment'), (u, o) => {
      events.push({ type: 'comment', key: decodeURIComponent(u.split('/issue/')[1].split('/')[0]), body: o.body });
      return okJson({ id: 'c1' }, 201);
    }],
    // POST /issueLink
    [(u, o) => o.method === 'POST' && u.includes('/issueLink'), (u, o) => {
      events.push({ type: 'issue-link', body: JSON.parse(o.body) });
      return okJson({}, 201);
    }]
  );

  let pageVersion = 1;
  const confluence = router(
    // findSeedSpace probes /spaces?keys=<KEY> for preferred keys first
    [(u) => u.includes('/spaces?keys='), (u) => {
      const key = decodeURIComponent(u.match(/keys=([^&]+)/)[1]);
      const hit = spaceResults.find((s) => s.key === key);
      return okJson({ results: hit ? [hit] : [] });
    }],
    [(u) => u.includes('/spaces'), okJson({ results: spaceResults.slice(0, 1) })],
    // POST /pages -> create SOP v1
    [(u, o) => o.method === 'POST' && /\/pages$/.test(u), (u, o) => {
      events.push({ type: 'page-create', title: JSON.parse(o.body).title });
      return okJson({ id: '5001', title: SOP_TITLE }, 201);
    }],
    // GET /pages/5001 -> current version
    [(u, o) => (o.method ?? 'GET') === 'GET' && /\/pages\/\d+/.test(u), () =>
      okJson({ id: '5001', title: SOP_TITLE, version: { number: pageVersion } })],
    // PUT /pages/5001 -> bump version (v1 -> v2 request)
    [(u, o) => o.method === 'PUT' && /\/pages\/\d+/.test(u), (u, o) => {
      const payload = JSON.parse(o.body);
      events.push({ type: 'page-update', version: payload.version, title: payload.title });
      pageVersion = payload.version.number + 1;
      return okJson({ id: '5001', version: { number: pageVersion } });
    }]
  );

  return { asUser: makeAsUser({ jira, confluence }), events };
}

