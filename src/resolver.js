import ResolverImport from '@forge/resolver';
import api from '@forge/api';
import { buildEvidenceReport } from './backend/evidence.js';
import { seedDemoContext } from './backend/seeder.js';

// @forge/resolver is CJS and its shape differs per loader: plain Node gives
// module.exports (the constructor), the Forge webpack bundle gives a
// namespace object whose .default may itself be a namespace. Unwrap until
// we land on the constructor function — a single `.default ??` hop picked
// the namespace object in prod ("out_namespaceObject is not a constructor").
let Resolver = ResolverImport;
for (let i = 0; i < 3 && typeof Resolver !== 'function' && Resolver?.default; i++) {
  Resolver = Resolver.default;
}

// UI Kit resolver for the jira:issuePanel module.
// Issue key resolution order: explicit payload arg -> resolver context
// (req.context.extension.issue.key) -> req.context.issueKey.

const resolver = new Resolver();

function issueKeyFrom(req) {
  return (
    req?.payload?.issueKey ??
    req?.context?.extension?.issue?.key ??
    req?.context?.issueKey ??
    null
  );
}

resolver.define('getPanelData', async (req) => {
  const issueKey = issueKeyFrom(req);
  const cloudId = req?.payload?.cloudId ?? req?.context?.cloudId ?? null;
  if (!issueKey) {
    return { ok: false, error: 'no-issue-context', message: 'Open this panel from a Jira issue.' };
  }
  try {
    const report = await buildEvidenceReport(api.asUser(), issueKey, { cloudId });
    return { ok: true, report };
  } catch (e) {
    return { ok: false, error: 'evidence-failed', message: String(e?.message ?? e) };
  }
});

resolver.define('seedDemoContext', async (req) => {
  try {
    const result = await seedDemoContext(api.asUser(), req?.context ?? {});
    return { ok: true, result };
  } catch (e) {
    return { ok: false, error: 'seed-failed', message: String(e?.message ?? e) };
  }
});

export const handler = resolver.getDefinitions();
