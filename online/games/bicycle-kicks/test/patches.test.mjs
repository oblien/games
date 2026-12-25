// The GLSL patches must fit the shaders inside the captured original. No browser, a few milliseconds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { extract } from '../tools/extract.mjs';
import { patch, split, PATCHES } from '../src/engine/patches.js';

test('every shader patch finds its anchor', async () => {
  const dir = await extract(), all = {};
  for (const n of ['Forward', 'Pitch', 'Optics', 'Viewfinder']) Object.assign(all, split(n, gunzipSync(readFileSync(join(dir, n + '.shader.gz')))));
  assert.equal(Object.keys(all).length, 27);
  const out = patch(all);
  for (const n of Object.keys(PATCHES)) {
    assert.notEqual(out[n], all[n]);
    assert.ok(out[n].startsWith('#version 300 es'), n + ' keeps its version line first');
    const open = (out[n].match(/\{/g) ?? []).length, close = (out[n].match(/\}/g) ?? []).length;
    assert.equal(open, close, n + ' has balanced braces');
  }
});
