import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adfDoc, adfParagraph, adfLinkParagraph, adfBulletList, adfStrings, extractConfluencePageIds } from '../src/backend/adf.js';

test('adfStrings collects text, attrs, marks, and nested content recursively', () => {
  const doc = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'hello', marks: [{ type: 'strong' }] }] },
      {
        type: 'bulletList',
        content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'nested' }] }] },
        ],
      },
      { type: 'inlineCard', attrs: { url: 'https://x/wiki/spaces/A/pages/12345/T' } },
    ],
  };
  const strings = adfStrings(doc);
  assert.ok(strings.includes('hello'));
  assert.ok(strings.includes('nested'));
  assert.ok(strings.includes('https://x/wiki/spaces/A/pages/12345/T'));
});

test('adfStrings tolerates null, strings, arrays, and non-string attr values', () => {
  assert.deepEqual(adfStrings(null), []);
  assert.deepEqual(adfStrings(undefined), []);
  assert.deepEqual(adfStrings('plain'), ['plain']);
  const out = adfStrings([{ type: 'x', attrs: { n: 42, s: 'yes' } }]);
  assert.ok(out.includes('yes'));
  assert.ok(!out.includes(42));
});

test('extractConfluencePageIds finds /pages/<id>/ URLs in text and link marks', () => {
  const doc = adfDoc([
    adfParagraph('See https://site/wiki/spaces/CC/pages/1001/Change-Control-SOP for rules.'),
    adfLinkParagraph('policy', 'https://site/wiki/spaces/CC/pages/2002/Other%20SOP'),
  ]);
  const ids = extractConfluencePageIds(doc).sort();
  assert.deepEqual(ids, ['1001', '2002']);
});

test('extractConfluencePageIds picks up ?pageId= params and dedupes', () => {
  const doc = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'a /pages/3003/x b ?pageId=3003 c /pages/3003/y' }] },
    ],
  };
  assert.deepEqual(extractConfluencePageIds(doc), ['3003']);
});

test('extractConfluencePageIds requires 4+ digit ids and ignores non-page paths', () => {
  const doc = adfDoc([
    adfParagraph('/pages/123/short /pages/12345/ ok /wiki/pages nope'),
  ]);
  assert.deepEqual(extractConfluencePageIds(doc), ['12345']);
});

test('extractConfluencePageIds returns [] for null/empty input', () => {
  assert.deepEqual(extractConfluencePageIds(null), []);
  assert.deepEqual(extractConfluencePageIds(adfDoc([])), []);
});

test('builders produce the expected ADF shapes', () => {
  const doc = adfDoc([adfParagraph('hi'), adfBulletList(['a', 'b'])]);
  assert.equal(doc.type, 'doc');
  assert.equal(doc.version, 1);
  assert.equal(doc.content.length, 2);
  assert.equal(doc.content[1].type, 'bulletList');
  assert.equal(doc.content[1].content[0].type, 'listItem');

  const linked = adfLinkParagraph('go', 'https://example.com/x');
  const mark = linked.content[0].marks[0];
  assert.equal(mark.type, 'link');
  assert.equal(mark.attrs.href, 'https://example.com/x');

  const marked = adfParagraph('bold', [{ type: 'strong' }]);
  assert.deepEqual(marked.content[0].marks, [{ type: 'strong' }]);
  assert.equal(adfParagraph('plain').content[0].marks, undefined);
});
