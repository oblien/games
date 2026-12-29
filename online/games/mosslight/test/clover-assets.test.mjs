import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';
import { alphabet, asText, asURL, decode } from '../mosslight/packed.js';
import { encode, packStrings } from '../build-assets.mjs';
import * as T from 'three';
import { terrainWindow } from '../mosslight/clover/visibility.js';
import { height } from '../mosslight/clover/map.js';

test('Embedded binary art and fonts decode byte for byte', async () => {
  assert.equal(new Set(alphabet).size, 91);
  assert.ok(!/["'\\<]/.test(alphabet));
  assert.match(alphabet, /^[ -~]+$/);
  for (let n = 0; n < 128; n++) {
    for (const fill of [0, 85, 255]) {
      const bytes = Buffer.alloc(n, fill);
      const encoded = encode(bytes);
      assert.equal(encoded.length, 2 * Math.ceil((8 * n) / 13));
      assert.deepEqual(Buffer.from(decode(encoded, bytes.length)), bytes);
    }
  }
  const art = new URL('../mosslight/royale/art/', import.meta.url);
  const files = (await readdir(art))
    .filter((file) => /\.(webp|woff2)$/.test(file))
    .map((file) => new URL(file, art));
  files.push(new URL('../mosslight/clover/cover.webp', import.meta.url));
  for (const file of files) {
    const bytes = await readFile(file);
    const mime = file.pathname.endsWith('.webp') ? 'image/webp' : 'font/woff2';
    const value = asURL(encode(bytes), bytes.length, mime);
    assert.equal(value, 'data:' + mime + ';base64,' + bytes.toString('base64'));
  }
});
test('CSS and separated shader strings survive offline packing including Unicode', async () => {
  for (const text of [
    await readFile(new URL('../mosslight/clover/clover.css', import.meta.url), 'utf8'),
    '★ ∆\nvoid main() {\n gl_FragColor = vec4(1.0);\n}\0next\nshader',
  ]) {
    const bytes = deflateRawSync(text, { level: 9 });
    assert.equal(asText(encode(bytes), bytes.length), text);
  }
});
test('Moving and rotating the camera keeps every potentially visible terrain face', () => {
  const plane = new T.PlaneGeometry(220, 220, 72, 72);
  plane.rotateX(-Math.PI / 2);
  const points = plane.attributes.position;
  for (let i = 0; i < points.count; i++) points.setY(i, height(points.getX(i), points.getZ(i)));
  const root = new T.Group();
  root.add(new T.Mesh(plane));
  const cull = terrainWindow(root);
  const cam = new T.PerspectiveCamera(45, 1.8, 0.1, 355);
  const matrix = new T.Matrix4(),
    frustum = new T.Frustum();
  const original = plane.index.array.slice();
  const vertices = Array.from({ length: points.count }, (_, i) =>
    new T.Vector3().fromBufferAttribute(points, i),
  );
  // The ordered first two indices uniquely identify a face on this grid.
  const key = (a, i) => a[i] * points.count + a[i + 1];
  let smallest = Infinity;
  for (let i = 0; i < 92; i++) {
    const yaw = i * 0.066,
      tilt = 0.12 + 0.83 * Math.sin(i * 0.039) ** 2;
    cam.position.set(
      45 * Math.sin(yaw * 0.43),
      7 + 25 * Math.sin(i * 0.048) ** 2,
      35 * Math.cos(yaw * 0.66),
    );
    cam.rotation.set(-tilt, yaw, 0, 'YXZ');
    cam.aspect = i < 46 ? 1.8 : 0.47;
    cam.fov = 52 + 9 * Math.sin(i * 0.089);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    cull(cam);
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const seen = new Set(),
      a = plane.index.array;
    for (let j = 0; j < plane.drawRange.count; j += 3) seen.add(key(a, j));
    smallest = Math.min(smallest, seen.size);
    for (let j = 0; j < original.length; j += 3) {
      if (seen.has(key(original, j))) continue;
      const A = vertices[original[j]],
        B = vertices[original[j + 1]],
        C = vertices[original[j + 2]];
      assert.ok(
        frustum.planes.some(
          (p) => p.distanceToPoint(A) < 0 && p.distanceToPoint(B) < 0 && p.distanceToPoint(C) < 0,
        ),
        'Triangle ' + j / 3 + ' lost at frame ' + i,
      );
    }
  }
  assert.ok(smallest < original.length / 6);
});

test('Packing long UI strings preserves template expression order, keys, imports and raw tags', async () => {
  const text = 'Choose a district · 命运 🛬  ↗  '.repeat(64),
    key = 'site'.repeat(32);
  const source = [
    'let count=0;',
    'export const item={' + JSON.stringify(key) + ':' + JSON.stringify(text) + '};',
    'export const label=`' + text + '${++count}' + text + '\\n${++count}!`;',
    'export const raw=String.raw`' + text + '\\t`;',
    'export const load=()=>import(' + JSON.stringify(key) + ');',
    'export const zero=' + JSON.stringify(text + '\0end') + ';',
  ].join('\n');
  const code = packStrings(source);
  assert.ok(code.length < source.length);
  assert.ok(code.includes('import(' + JSON.stringify(key) + ')'));
  const packed = new URL('../mosslight/packed.js', import.meta.url).href;
  const js = code.replace('mosslight:packed', packed);
  const result = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  assert.equal(result.label, text + '1' + text + '\n2!');
  assert.equal(result.raw, text + '\\t');
  assert.equal(result.item[key], text);
  assert.equal(result.zero, text + '\0end');
});
