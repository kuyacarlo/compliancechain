// Minimal Atlassian Document Format (ADF) helpers.
// Jira Cloud issue descriptions and comments are ADF; Confluence page bodies
// use storage format (handled in confluence.js).

// Recursively collect every string-ish value in an ADF tree so URL/ID
// extraction doesn't depend on node shape (paragraph text, inlineCard hrefs,
// link marks, etc.).
export function adfStrings(node, out = []) {
  if (node == null) return out;
  if (typeof node === 'string') {
    out.push(node);
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) adfStrings(item, out);
    return out;
  }
  if (typeof node === 'object') {
    if (typeof node.text === 'string') out.push(node.text);
    if (node.attrs && typeof node.attrs === 'object') {
      for (const v of Object.values(node.attrs)) {
        if (typeof v === 'string') out.push(v);
      }
    }
    if (Array.isArray(node.content)) adfStrings(node.content, out);
    if (Array.isArray(node.marks)) adfStrings(node.marks, out);
  }
  return out;
}

// Extract Confluence page ids referenced anywhere in an ADF payload.
// Matches both full URLs (/wiki/spaces/X/pages/12345/Title) and bare ids.
export function extractConfluencePageIds(adf) {
  const ids = new Set();
  for (const s of adfStrings(adf)) {
    for (const m of s.matchAll(/\/pages\/(\d{4,})(?:[/?"'\s]|$)/g)) {
      ids.add(m[1]);
    }
    // Smart-link / inlineCard url attrs may carry ?pageId= style params.
    for (const m of s.matchAll(/[?&]pageId=(\d{4,})/g)) {
      ids.add(m[1]);
    }
  }
  return [...ids];
}

// --- Builders (used by the seeder and remediation task creation) ---

export function adfDoc(blocks) {
  return { type: 'doc', version: 1, content: blocks };
}

export function adfParagraph(text, marks) {
  const content = [{ type: 'text', text: String(text) }];
  if (marks) content[0].marks = marks;
  return { type: 'paragraph', content };
}

export function adfLinkParagraph(text, href) {
  return {
    type: 'paragraph',
    content: [
      {
        type: 'text',
        text: String(text),
        marks: [{ type: 'link', attrs: { href: String(href) } }],
      },
    ],
  };
}

export function adfBulletList(items) {
  return {
    type: 'bulletList',
    content: items.map((t) => ({
      type: 'listItem',
      content: [adfParagraph(t)],
    })),
  };
}
