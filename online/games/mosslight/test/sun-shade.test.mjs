import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { projectShadow, shearX, shearZ, islandShadows, span } from '../mosslight/sun-shade.js';

const size = 256;
function roof(height, x = 0, z = 0) {
  const pt = (a, b) => [a + x, height, b + z];
  return [...pt(-2, -2), ...pt(2, -2), ...pt(2, 2), ...pt(2, 2), ...pt(-2, -2), ...pt(-2, 2)];
}
const index = (x, z) => Math.floor((x / span + 0.5) * size) + size * Math.floor((z / span + 0.5) * size);
const ground = (h, x = 0, z = 0) => index(x + shearX * h, z + shearZ * h);
test('Directional shadows follow the real silhouette and retain the highest surface in either winding', () => {
  const data = new Uint8Array(size * size);
  projectShadow(data, size, roof(10));
  assert.equal(data[index(0, 0)], 0);
  assert.equal(data[ground(10)], 110);
  assert.equal(data[ground(10, 0.5, -1)], 110);
  assert.equal(data[ground(10, -1, 0.5)], 110);
  assert.equal(data[ground(10, -3, 1)], 0);
  projectShadow(data, size, roof(8));
  assert.equal(data[ground(10)], 110);
  const clipped = new Uint8Array(data.length);
  for (const z of [-100, 100]) projectShadow(clipped, size, roof(1, 0, z));
  projectShadow(clipped, size, Array(9).fill(-500));
  assert.equal(clipped.some(Boolean), false);
});
test('Shade is cached across frames, rebuilt for a burned tree and refreshed after placing or removing a block', () => {
  function mesh(h, x) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(roof(h, x), 3));
    return { geometry };
  }
  const tree = mesh(5, 0),
    building = mesh(10, -15),
    block = mesh(1, 15);
  const uniforms = { sunDepth: { value: null } };
  const update = islandShadows([tree], building, uniforms, size);
  const texture = uniforms.sunDepth.value;
  const pixels = texture.image.data;
  update(null);
  const v = texture.version;
  assert.equal(pixels[ground(5)], 60);
  assert.equal(pixels[ground(10, -15)], 110);
  for (let n = 0; n < 100; n++) update(null);
  assert.equal(texture.version, v);
  update(block);
  assert.equal(pixels[ground(1, 15)], 20);
  assert.equal(texture.version, v + 1);
  update(null);
  assert.equal(pixels[ground(1, 15)], 0);
  const attr = tree.geometry.attributes.position;
  attr.array.fill(-500);
  attr.needsUpdate = true;
  update(null);
  assert.equal(pixels[ground(5)], 0);
  assert.equal(pixels[ground(10, -15)], 110);
  attr.array.set(roof(5));
  attr.needsUpdate = true;
  update(block);
  assert.equal(pixels[ground(5)], 60);
  assert.equal(pixels[ground(1, 15)], 20);
});
