import api, { route } from '@forge/api';

// Confluence Cloud v2 REST via asUser() — permission-filtered like everything
// else in this app.

function storageBody(text) {
  // Minimal storage-format body: one <p> per line.
  const paras = String(text)
    .split(/\n+/)
    .filter(Boolean)
    .map((l) => `<p>${escapeHtml(l)}</p>`)
    .join('');
  return paras || '<p></p>';
}

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function getPage(asUser, pageId) {
  const res = await asUser.requestConfluence(
    route`/wiki/api/v2/pages/${encodeURIComponent(pageId)}?body-format=storage&expand=version,space,history.lastUpdated`
  );
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.text()).slice(0, 200);
    } catch { /* ignore */ }
    return { ok: false, status: res.status, detail };
  }
  const page = await res.json();
  return {
    ok: true,
    id: page.id,
    title: page.title,
    spaceKey: page.space?.key,
    spaceId: page.space?.id,
    version: page.version?.number ?? null,
    versionCreatedAt: page.version?.createdAt ?? null,
    versionMessage: page.version?.message ?? null,
    status: page.status,
    body: page.body?.storage?.value ?? '',
    pageUrl: page._links?.webui ? `/wiki${page._links.webui}` : null,
  };
}

export async function createPage(asUser, { spaceId, title, bodyText, parentId }) {
  const payload = {
    spaceId,
    status: 'current',
    title,
    body: { representation: 'storage', value: storageBody(bodyText) },
    ...(parentId ? { parentId } : {}),
  };
  const res = await asUser.requestConfluence(route`/wiki/api/v2/pages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.text()).slice(0, 300);
    } catch { /* ignore */ }
    throw new Error(`create page failed: HTTP ${res.status} ${detail}`);
  }
  const page = await res.json();
  return { id: page.id, title: page.title };
}

export async function findPageByTitle(asUser, spaceId, title) {
  // route`` encodes query params itself — do NOT pre-encode.
  const res = await asUser.requestConfluence(
    route`/wiki/api/v2/pages?title=${title}&space-id=${spaceId}&limit=1`
  );
  if (!res.ok) return null;
  const data = await res.json();
  const page = data.results?.[0];
  return page ? { id: page.id, title: page.title } : null;
}

export async function updatePage(asUser, { pageId, title, bodyText, versionNumber }) {
  const res = await asUser.requestConfluence(
    route`/wiki/api/v2/pages/${encodeURIComponent(pageId)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: String(pageId),
        status: 'current',
        title,
        body: { representation: 'storage', value: storageBody(bodyText) },
        version: { number: versionNumber, message: 'ComplianceChain demo update' },
      }),
    }
  );
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.text()).slice(0, 300);
    } catch { /* ignore */ }
    throw new Error(`update page ${pageId} failed: HTTP ${res.status} ${detail}`);
  }
  const page = await res.json();
  return { id: page.id, version: page.version?.number ?? versionNumber + 1 };
}

// Pick a Confluence space the caller can write to. Prefers a demo-ish key,
// falls back to the first space visible to the user.
export async function findSeedSpace(asUser) {
  const preferred = ['CC', 'DEM', 'SOP', 'ENG'];
  for (const key of preferred) {
    const res = await asUser.requestConfluence(
      route`/wiki/api/v2/spaces?keys=${key}&limit=1`
    );
    if (res.ok) {
      const data = await res.json();
      const space = data.results?.[0];
      if (space) return { id: space.id, key: space.key, name: space.name };
    }
  }
  const res = await asUser.requestConfluence(route`/wiki/api/v2/spaces?limit=1`);
  if (!res.ok) return null;
  const data = await res.json();
  const space = data.results?.[0];
  return space ? { id: space.id, key: space.key, name: space.name } : null;
}
