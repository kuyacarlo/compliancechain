import React, { useEffect, useState, useCallback } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  DynamicTable,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  useProductContext,
} from '@forge/react';
import { invoke, rovo } from '@forge/bridge';

// Evidence Chain Inspector — jira:issuePanel (UI Kit 2, render: native).
// All pass/fail comes from the deterministic backend report; this view only
// renders it. The LLM never decides anything shown here.

const head = {
  cells: [
    { key: 'issue', content: 'Issue', isRowHeader: true },
    { key: 'type', content: 'Flag', shouldWrap: true },
    { key: 'severity', content: 'Severity' },
    { key: 'detail', content: 'Evidence', shouldWrap: true },
  ],
};

function flagRows(report) {
  const rows = [];
  for (const issue of report?.issues ?? []) {
    for (const f of issue.flags ?? []) {
      rows.push({
        key: `${issue.issueKey}-${f.type}-${rows.length}`,
        // UI Kit 2 DynamicTable rows are {key, cells: RowCellType[]} where
        // each cell is {content} aligned with head order. Keyed-object rows
        // crash (.map on undefined cells); bare-node cells render empty.
        // Verified live against @atlaskit/dynamic-table types.
        cells: [
          {
            content: (
              <Box>
                <Strong>{issue.issueKey}</Strong>
                <Text>{issue.summary}</Text>
              </Box>
            ),
          },
          { content: <Lozenge appearance={f.severity === 'block' ? 'removed' : 'moved'}>{f.type}</Lozenge> },
          { content: f.severity },
          { content: f.message },
        ],
      });
    }
  }
  return rows;
}

const App = () => {
  const context = useProductContext();
  const issueKey =
    context?.issue?.key ??
    context?.extension?.issue?.key ??
    context?.jira?.issue?.key ??
    null;
  const cloudId = context?.cloudId ?? null;

  const [state, setState] = useState({ loading: true, data: null, error: null });
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState(null);
  const [agentBusy, setAgentBusy] = useState(false);
  const [agentError, setAgentError] = useState(null);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await invoke('getPanelData', { issueKey, cloudId });
      if (res?.ok) setState({ loading: false, data: res.report, error: null });
      else setState({ loading: false, data: null, error: res?.message ?? res?.error ?? 'unknown' });
    } catch (e) {
      setState({ loading: false, data: null, error: String(e?.message ?? e) });
    }
  }, [issueKey, cloudId]);

  useEffect(() => {
    load();
  }, [load]);

  const onSeed = async () => {
    setSeeding(true);
    setSeedResult(null);
    try {
      const res = await invoke('seedDemoContext', {});
      setSeedResult(res);
      if (res?.ok) await load();
    } catch (e) {
      setSeedResult({ ok: false, message: String(e?.message ?? e) });
    } finally {
      setSeeding(false);
    }
  };

  const onAskAgent = async () => {
    setAgentBusy(true);
    setAgentError(null);
    try {
      const enabled = await rovo.isEnabled().catch(() => false);
      if (!enabled) {
        setAgentError('Rovo is not enabled on this site.');
        return;
      }
      await rovo.open({
        type: 'forge',
        agentKey: 'audit-readiness-agent',
        agentName: 'Audit Readiness Agent',
        prompt: `Audit release ${issueKey} for compliance readiness. Report the deterministic pass/fail verdict and every flag with cited SOP version timestamps and accountIds. Do not re-decide pass/fail; propose remediation tasks only for human approval.`,
      });
    } catch (e) {
      setAgentError(String(e?.message ?? e));
    } finally {
      setAgentBusy(false);
    }
  };

  // useProductContext resolves async — undefined means "still loading", not
  // "no issue". Only a resolved context without a key is the empty state.
  if (context === undefined) {
    return (
      <Inline space="space.100">
        <Spinner size="small" />
        <Text>Loading issue context…</Text>
      </Inline>
    );
  }

  if (!issueKey) {
    return (
      <SectionMessage appearance="warning" title="No issue context">
        <Text>Open this panel from a Jira issue to inspect its compliance evidence chain.</Text>
      </SectionMessage>
    );
  }

  if (state.loading) {
    return (
      <Inline space="space.100">
        <Spinner size="small" />
        <Text>Auditing evidence chain…</Text>
      </Inline>
    );
  }

  if (state.error || !state.data) {
    return (
      <SectionMessage appearance="error" title="Evidence check failed">
        <Text>{state.error ?? 'No data returned.'}</Text>
        <Button appearance="subtle" onClick={load}>
          Retry
        </Button>
      </SectionMessage>
    );
  }

  const r = state.data;
  const rows = flagRows(r);

  return (
    <Stack space="space.200">
      <Inline spread="space-between" alignBlock="center">
        <Heading size="small">Evidence Chain — {r.issueKey}</Heading>
        <Inline space="space.100" alignBlock="center">
          <Button
            appearance="primary"
            isDisabled={agentBusy}
            onClick={onAskAgent}
          >
            {agentBusy ? 'Opening…' : 'Ask Audit Agent'}
          </Button>
          <Button
            appearance="default"
            isDisabled={seeding}
            onClick={onSeed}
            iconBefore={seeding ? <Spinner size="small" /> : undefined}
          >
            {seeding ? 'Seeding…' : 'Seed Demo Context'}
          </Button>
        </Inline>
      </Inline>

      {agentError && (
        <SectionMessage appearance="warning" title="Agent unavailable">
          <Text>{agentError}</Text>
        </SectionMessage>
      )}

      {seedResult && (
        <SectionMessage
          appearance={seedResult.ok ? 'success' : 'error'}
          title={seedResult.ok ? 'Demo context ready' : 'Seed failed'}
        >
          <Text>
            {seedResult.ok
              ? seedResult.result?.seeded === false
                ? `Already seeded — epic ${seedResult.result.epicKey}.`
                : `Created epic ${seedResult.result?.epicKey} with ${Object.keys(seedResult.result?.tickets ?? {}).length} flagged tickets.`
              : seedResult.message ?? seedResult.error ?? 'unknown error'}
          </Text>
        </SectionMessage>
      )}

      <SectionMessage
        appearance={r.pass ? 'success' : 'error'}
        title={r.pass ? 'Release gate: PASS' : `Release gate: FAIL — ${r.summary.blockCount} blocking flag(s)`}
      >
        <Text>
          {r.summary.issuesAudited} issue(s) audited · {r.summary.flagCount} flag(s) · TWG:{' '}
          {r.source.twg}
        </Text>
      </SectionMessage>

      {rows.length === 0 ? (
        <Text>No compliance flags on this evidence chain.</Text>
      ) : (
        <DynamicTable head={head} rows={rows} />
      )}

      {r.issues.map((issue) =>
        (issue.sopPages ?? []).length ? (
          <Box key={issue.issueKey}>
            <Text>
              <Strong>{issue.issueKey}</Strong> SOP evidence:
            </Text>
            {issue.sopPages.map((p) => {
              const ownerNames = (p.twg?.owners ?? [])
                .map((u) => u.name || u.accountId)
                .filter(Boolean);
              const contribNames = (p.twg?.contributors ?? [])
                .map((u) => u.name || u.accountId)
                .filter(Boolean);
              return (
                <Text key={p.id}>
                  · {p.title} — v{p.version} ({p.versionCreatedAt ? p.versionCreatedAt.slice(0, 10) : 'unknown date'})
                  {ownerNames.length > 0
                    ? ` · TWG owners: ${ownerNames.join(', ')}`
                    : contribNames.length > 0
                      ? ` · TWG contributors: ${contribNames.join(', ')}`
                      : p.twg?.degraded
                        ? ' · TWG contributors unavailable'
                        : ''}
                </Text>
              );
            })}
          </Box>
        ) : null
      )}

      <Text>{r.disclaimer}</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
