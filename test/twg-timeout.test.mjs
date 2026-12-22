import { test } from 'node:test';
import assert from 'node:assert/strict';
import { twgPageContributors, twgHealth } from '../src/backend/twg.js';
import { makeAsUser } from './helpers.mjs';

test('never-resolving TWG gateway times out to ok:false instead of hanging', async () => {
  const prev = process.env.CC_TWG_TIMEOUT_MS;
  process.env.CC_TWG_TIMEOUT_MS = '50';
  try {
    const hanging = makeAsUser({ twg: () => new Promise(() => {}) });
    assert.equal(await twgHealth(hanging), false);
    const c = await twgPageContributors(hanging, 'ari:x');
    assert.equal(c.ok, false);
    assert.deepEqual(c.contributors, []);
    assert.ok(c.errors[0].includes('timeout'), `expected timeout error, got: ${c.errors[0]}`);
  } finally {
    if (prev === undefined) delete process.env.CC_TWG_TIMEOUT_MS;
    else process.env.CC_TWG_TIMEOUT_MS = prev;
  }
});

test('throwing TWG transport degrades to ok:false', async () => {
  const boom = makeAsUser({ twg: () => { throw new Error('socket reset'); } });
  assert.equal(await twgHealth(boom), false);
});
