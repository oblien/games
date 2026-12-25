// node --test shared/test/assets.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createAssets, createAssets2D, decodeDataUrl, encodeDataUrl, installStorageShim, mimeType } from '../assets.js';

const encoder = new TextEncoder();
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
/** Wait for a condition instead of a fixed time, the machine may be busy. */
async function until(check, what) {
  for (const end = Date.now() + 5000; !check(); await pause(5)) if (Date.now() > end) assert.fail('timed out: ' + what);
}

/** fetch() over a fixed set of files. `fail` lists paths that fail that many times before they work. */
function fakeFetch(files, { fail = {}, chunk = 4, header = true } = {}) {
  const calls = [];
  const fetch = async (url) => {
    assert.equal(typeof url, 'string', 'the packaged frame only resolves plain strings');
    calls.push(url);
    if (fail[url] > 0) {
      fail[url]--;
      throw TypeError('Failed to fetch');
    }
    if (!(url in files)) return new Response('', { status: 404 });
    const data = typeof files[url] === 'string' ? encoder.encode(files[url]) : files[url];
    const body = new ReadableStream({
      start(controller) {
        for (let i = 0; i < data.length; i += chunk) controller.enqueue(data.slice(i, i + chunk));
        controller.close();
      },
    });
    return new Response(body, { headers: header ? { 'content-length': String(data.length) } : {} });
  };
  return { fetch, calls };
}
async function withFetch(files, options, run) {
  const real = globalThis.fetch;
  const fake = fakeFetch(files, options);
  globalThis.fetch = fake.fetch;
  try {
    return await run(fake.calls);
  } finally {
    globalThis.fetch = real;
  }
}

/** Smallest useful GLB: one triangle, one node animation. */
function triangleGlb() {
  const floats = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, /* times */ 0, 1, /* positions */ 0, 0, 0, 0, 2, 0]);
  const json = {
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'Tri' }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    animations: [{ name: 'Hop', samplers: [{ input: 1, output: 2 }], channels: [{ sampler: 0, target: { node: 0, path: 'translation' } }] }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] },
      { bufferView: 1, componentType: 5126, count: 2, type: 'SCALAR', min: [0], max: [1] },
      { bufferView: 2, componentType: 5126, count: 2, type: 'VEC3' },
    ],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: 36 },
      { buffer: 0, byteOffset: 36, byteLength: 8 },
      { buffer: 0, byteOffset: 44, byteLength: 24 },
    ],
    buffers: [{ byteLength: floats.byteLength }],
  };
  let text = JSON.stringify(json);
  while (text.length % 4) text += ' ';
  const out = new Uint8Array(12 + 8 + text.length + 8 + floats.byteLength);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, out.length, true);
  view.setUint32(12, text.length, true);
  view.setUint32(16, 0x4e4f534a, true);
  out.set(encoder.encode(text), 20);
  view.setUint32(20 + text.length, floats.byteLength, true);
  view.setUint32(24 + text.length, 0x004e4942, true);
  out.set(new Uint8Array(floats.buffer), 28 + text.length);
  return out;
}

test('data URLs round trip', () => {
  const bytes = Uint8Array.from({ length: 70000 }, (_, i) => (i * 7) & 255);
  const url = encodeDataUrl(bytes, 'image/webp');
  const back = decodeDataUrl(url);
  assert.equal(back.mime, 'image/webp');
  assert.deepEqual(back.bytes, bytes);
  assert.equal(new TextDecoder().decode(decodeDataUrl('data:text/plain,caf%C3%A9').bytes), 'café');
  assert.throws(() => decodeDataUrl('hello'));
  assert.equal(mimeType('A/B.GLB?x=1'), 'model/gltf-binary');
  assert.equal(mimeType('noext'), 'application/octet-stream');
});

test('bytes, text and json share one download and keep the base folder', async () => {
  await withFetch({ './assets/a.json': '{"hp":3}', './other/b.txt': 'hey' }, {}, async (calls) => {
    const assets = createAssets2D({ base: './assets/' });
    const [one, two] = await Promise.all([assets.json('a.json'), assets.json('a.json')]);
    assert.equal(one, two);
    assert.deepEqual(one, { hp: 3 });
    assert.equal(await assets.text('./other/b.txt'), 'hey');
    assert.deepEqual(calls, ['./assets/a.json', './other/b.txt']);
    assert.equal(assets.get('a.json').hp, 3);
    assert.throws(() => assets.get('late.json'), /not loaded yet/);
  });
});

test('a failed read is retried once, then explained, then can be tried again', async () => {
  await withFetch({ './x.bin': 'data' }, { fail: { './x.bin': 1 } }, async (calls) => {
    const assets = createAssets2D();
    assert.equal(new TextDecoder().decode(await assets.bytes('./x.bin')), 'data');
    assert.equal(calls.length, 2);
  });
  const fail = { './x.bin': 2 };
  await withFetch({ './x.bin': 'data' }, { fail }, async () => {
    const assets = createAssets2D();
    await assert.rejects(assets.bytes('./x.bin'), /Could not load "\.\/x\.bin" \(Failed to fetch\)/);
    assert.equal((await assets.bytes('./x.bin')).byteLength, 4);
  });
  await withFetch({}, {}, async (calls) => {
    const assets = createAssets2D();
    await assert.rejects(assets.json('./gone.json'), (error) => error.code === 'asset_missing' && error.path === './gone.json' && /HTTP 404/.test(error.message));
    assert.equal(calls.length, 1, 'a missing file is not retried');
  });
});

test('preload reports smooth byte progress and returns values by path', async () => {
  const files = { './a.json': '[1,2,3,4,5,6]', './b.txt': 'x'.repeat(90), './c.bin': new Uint8Array(400) };
  for (const header of [true, false])
    await withFetch(files, { header }, async () => {
      const seen = [];
      const assets = createAssets2D({ onProgress: (p) => seen.push({ ...p }) });
      const out = await assets.preload(['./a.json', './b.txt', './c.bin', { path: './missing.png', as: 'bytes', optional: true }]);
      assert.deepEqual(out['./a.json'], [1, 2, 3, 4, 5, 6]);
      assert.equal(out['./b.txt'].length, 90);
      assert.equal(out['./c.bin'].byteLength, 400);
      assert.equal(out['./missing.png'], null);
      for (let i = 1; i < seen.length; i++) assert.ok(seen[i].ratio >= seen[i - 1].ratio, 'progress never goes back');
      const last = seen.at(-1);
      assert.equal(last.ratio, 1);
      assert.equal(last.done, 4);
      assert.equal(last.loaded, 13 + 90 + 400);
      assert.ok(seen.filter((p) => p.ratio < 1).every((p) => p.ratio <= 0.995));
      assert.ok(seen.length > 20, 'chunks move the bar');
    });
});

test('preload rejects with the first real failure', async () => {
  await withFetch({ './a.json': '1' }, {}, async () => {
    const assets = createAssets2D();
    await assert.rejects(assets.preload(['./a.json', './nope.txt']), /nope\.txt/);
    await assert.rejects(assets.preload([{ path: './a.json', as: 'sound' }]), /unknown type "sound"/);
  });
});

test('get finds a file however it was preloaded, unless a loader is named', async () => {
  await withFetch({ 'a.json': '{"x":1}', 'b.json': '{"x":2}' }, {}, async () => {
    const assets = createAssets2D();
    await assets.preload([{ path: 'a.json', as: 'text' }, 'b.json', { path: 'b.json', as: 'text' }]);
    assert.equal(assets.get('a.json'), '{"x":1}');
    assert.deepEqual(assets.get('b.json'), { x: 2 }, 'the usual loader of the extension wins');
    assert.equal(assets.get('b.json', 'text'), '{"x":2}');
    assert.throws(() => assets.get('a.json', 'json'), /"a\.json" \(json\) is not loaded yet/);
    assert.throws(() => assets.get('c.json'), /"c\.json" is not loaded yet/);
  });
});

test('the Basis transcoder of the installed three version is one we can run without eval', () => {
  const read = (url) => readFileSync(new URL(url), 'utf8');
  const transcoder = read(import.meta.resolve('three/examples/jsm/libs/basis/basis_transcoder.js'));
  const ours = read(new URL('../assets.js', import.meta.url).href);
  const sites = transcoder.match(/var \w+=newFunc\(Function,\w+\)\(\.\.\.\w+\);/g);
  assert.equal(sites?.length, 2);
  for (const site of sites) assert.ok(ours.includes("'" + site + "'"), site);
  assert.doesNotMatch(transcoder, /new Function\(|[^.\w]eval\(/);
});

test('embedded files need no fetch', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = () => assert.fail('the script format cannot fetch');
  try {
    const assets = createAssets({
      base: './assets/',
      embedded: { 'level.json': '{"w":4}', './assets/raw.bin': new Uint8Array([1, 2, 3]).subarray(1), 'tri.glb': encodeDataUrl(triangleGlb()) },
    });
    assert.deepEqual(await assets.json('level.json'), { w: 4 });
    assert.deepEqual(new Uint8Array(await assets.bytes('raw.bin')), new Uint8Array([2, 3]));
    assert.equal((await assets.glb('tri.glb')).animations[0].name, 'Hop');
  } finally {
    globalThis.fetch = real;
  }
});

test('glb loads, is shared, clones are independent, dispose frees it', async () => {
  await withFetch({ './tri.glb': triangleGlb(), './bad.glb': 'not a model' }, { chunk: 64 }, async (calls) => {
    const assets = createAssets();
    const gltf = await assets.glb('./tri.glb');
    assert.equal(await assets.glb('./tri.glb'), gltf);
    assert.equal(calls.length, 1);
    assert.equal(gltf.animations.length, 1);
    const mesh = gltf.scene.getObjectByName('Tri');
    assert.ok(mesh.isMesh && mesh.castShadow && mesh.receiveShadow);
    const a = assets.clone(gltf, { materials: true });
    const b = assets.clone(gltf);
    a.scene.position.x = 5;
    assert.equal(b.scene.position.x, 0);
    assert.notEqual(a.scene.getObjectByName('Tri').material, mesh.material);
    assert.equal(b.scene.getObjectByName('Tri').material, mesh.material);
    assert.equal(a.animations, gltf.animations);
    await assert.rejects(assets.glb('./bad.glb'), /not a glTF file/);
    let freed = 0;
    mesh.geometry.addEventListener('dispose', () => freed++);
    assets.dispose();
    assert.equal(freed, 1);
    await assert.rejects(assets.bytes('./tri.glb'), /disposed/);
  });
});

// ---------------------------------------------------------------- storage shim

function fakeStorage(initial = null) {
  let row = initial;
  let next = 1;
  const log = [];
  return {
    log,
    get row() {
      return row;
    },
    replace(value) {
      row = { value, revision: 'r' + next++ };
    },
    async get() {
      log.push('get');
      await pause(5);
      return row;
    },
    async set(key, value, revision) {
      log.push('set');
      await pause(5);
      if ((row?.revision ?? null) !== revision) throw Object.assign(Error('conflict'), { code: 'conflict' });
      row = { key, value: structuredClone(value), revision: 'r' + next++ };
      return { key, revision: row.revision };
    },
  };
}

test('storage shim: loads, saves once per burst, behaves like localStorage', async () => {
  const storage = fakeStorage({ value: { schema: 1, items: { best: '12' } }, revision: 'r0' });
  const target = {};
  const shim = installStorageShim({ storage }, { delay: 20, target });
  assert.equal(target.localStorage.getItem('best'), null, 'not loaded yet');
  assert.deepEqual(await shim.ready, { persisted: true });
  const { localStorage, sessionStorage } = target;
  assert.equal(localStorage.getItem('best'), '12');
  assert.equal(localStorage.best, '12');
  localStorage.setItem('coins', 5);
  localStorage.name = 'Mia';
  localStorage.coins = 6;
  sessionStorage.setItem('tab', '1');
  assert.equal(localStorage.length, 3);
  assert.deepEqual(Object.keys(localStorage).sort(), ['best', 'coins', 'name']);
  assert.ok('coins' in localStorage && !('zzz' in localStorage));
  assert.equal(localStorage.missing, undefined);
  assert.equal(JSON.stringify(localStorage), '{"best":"12","coins":"6","name":"Mia"}');
  delete localStorage.best;
  await until(() => storage.row.value.items.coins, 'saved by itself');
  assert.deepEqual(storage.log, ['get', 'set'], 'one write for the whole burst');
  assert.deepEqual(storage.row.value, { schema: 1, items: { coins: '6', name: 'Mia' } });
  localStorage.clear();
  await shim.flush();
  assert.deepEqual(storage.row.value.items, {});
  shim.uninstall();
  assert.equal('localStorage' in target, false);
});

test('storage shim: another tab wins its own keys, ours win for what we changed', async () => {
  const storage = fakeStorage({ value: { schema: 1, items: { a: '1' } }, revision: 'r0' });
  const target = {};
  const shim = installStorageShim({ storage }, { delay: 10, target });
  await shim.ready;
  storage.replace({ schema: 1, items: { a: 'other tab', b: 'new' } });
  target.localStorage.setItem('c', 'mine');
  await shim.flush();
  assert.deepEqual(storage.row.value.items, { a: 'other tab', b: 'new', c: 'mine' });
  assert.equal(target.localStorage.getItem('b'), 'new');
  shim.uninstall();
});

test('storage shim: never blocks the game', async () => {
  const warn = console.warn;
  const warnings = [];
  console.warn = (text) => warnings.push(text);
  try {
    const target = {};
    const broken = { get: async () => Promise.reject(Object.assign(Error('x'), { code: 'storage_unavailable' })), set: () => assert.fail('must not write after a failed read') };
    const shim = installStorageShim({ storage: broken }, { delay: 5, target });
    assert.deepEqual(await shim.ready, { persisted: false });
    target.localStorage.setItem('k', 'v');
    await pause(20);
    assert.equal(target.localStorage.getItem('k'), 'v');
    const alone = {};
    assert.deepEqual(await installStorageShim({}, { target: alone }).ready, { persisted: false });
    const big = {};
    const storage = fakeStorage();
    const shim2 = installStorageShim({ storage }, { delay: 5, target: big });
    await shim2.ready;
    big.localStorage.setItem('huge', 'x'.repeat(130 * 1024));
    await shim2.flush();
    assert.equal(storage.row, null, 'too large to persist');
    assert.equal(big.localStorage.getItem('huge').length, 130 * 1024);
    assert.ok(warnings.some((text) => /124 KiB/.test(text)));
    await pause(40);
    assert.deepEqual(storage.log, ['get'], 'does not try again and again');
    big.localStorage.setItem('huge', 'small now');
    await shim2.flush();
    assert.equal(storage.row.value.items.huge, 'small now');
  } finally {
    console.warn = warn;
  }
});

test('storage shim: a late or unknown document is never overwritten', async () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    const slow = fakeStorage({ value: { schema: 1, items: { best: '900' } }, revision: 'r0' });
    const get = slow.get;
    slow.get = async () => (await pause(60), get());
    const target = {};
    const shim = installStorageShim({ storage: slow }, { delay: 5, wait: 20, target });
    assert.deepEqual(await shim.ready, { persisted: false });
    target.localStorage.setItem('best', '0'); // the default of a game that believes it is new
    await pause(120);
    await shim.flush();
    assert.equal(slow.row.value.items.best, '900');
    assert.equal(target.localStorage.getItem('best'), '0', 'values do not change under a running game');

    const other = fakeStorage({ value: { schema: 9, blob: 'newer version' }, revision: 'r0' });
    const shim2 = installStorageShim({ storage: other }, { delay: 5, target: {} });
    assert.deepEqual(await shim2.ready, { persisted: false });
    shim2.local.setItem('a', '1');
    await shim2.flush();
    assert.equal(other.row.value.schema, 9);
  } finally {
    console.warn = warn;
  }
});

test('storage shim: temporary trouble is retried, flush covers changes made during a write', async () => {
  const storage = fakeStorage({ value: { schema: 1, items: { gone: '1', keep: '1' } }, revision: 'r0' });
  const { get, set } = storage;
  let failReads = 1;
  storage.get = async () => (failReads-- > 0 ? Promise.reject(Object.assign(Error('x'), { code: 'timeout' })) : get());
  const target = {};
  const shim = installStorageShim({ storage }, { delay: 5, target });
  assert.deepEqual(await shim.ready, { persisted: true });
  const { localStorage } = target;

  localStorage.setItem('a', '1');
  const first = shim.flush();
  localStorage.setItem('b', '2');
  await Promise.all([first, shim.flush()]);
  assert.deepEqual(storage.row.value.items, { gone: '1', keep: '1', a: '1', b: '2' });

  // Another tab removed "gone". A write that fails halfway must not bring it back or lose ours.
  storage.replace({ schema: 1, items: { keep: '1' } });
  localStorage.setItem('c', '3');
  await shim.flush();
  assert.deepEqual(storage.row.value.items, { keep: '1', c: '3' });

  let sets = 0;
  storage.set = async (...args) => {
    sets++;
    await set(...args); // arrives, but the answer is lost
    throw Object.assign(Error('x'), { code: 'timeout' });
  };
  localStorage.setItem('d', '4');
  await shim.flush();
  assert.equal(sets, 1, 'waits before the next try');
  storage.set = set;
  await shim.flush();
  assert.deepEqual(storage.row.value.items, { keep: '1', c: '3', d: '4' });
  shim.uninstall();
});

test('storage shim: values written while loading survive', async () => {
  const storage = fakeStorage({ value: { schema: 1, items: { a: 'saved', b: 'saved' } }, revision: 'r0' });
  const target = {};
  const shim = installStorageShim({ storage }, { delay: 5, target });
  target.localStorage.setItem('a', 'early');
  await shim.ready;
  assert.equal(target.localStorage.getItem('a'), 'early');
  assert.equal(target.localStorage.getItem('b'), 'saved');
  await until(() => storage.row.value.items.a === 'early', 'early value saved');
  shim.uninstall();
});
