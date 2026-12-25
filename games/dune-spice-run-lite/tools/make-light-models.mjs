// Builds assets/worm.glb and assets/rider.glb from the heavy models of the original game.
//   node games/dune-spice-run-lite/tools/make-light-models.mjs
// Change the numbers in `plan` to trade looks for speed. The original files are only read.
import { readFile, writeFile } from 'node:fs/promises';
import { launch } from '../../../tools/browser.mjs';
import { simplify, orderForCache } from './simplify.mjs';

const from = new URL('../../dune-spice-run/', import.meta.url), to = new URL('../assets/', import.meta.url);

// triangles: one number per level, near to far. The last level also draws the shadow.
// colour, bumps, shine: width of the square pictures wrapped around the model.
const plan = {
  worm: { parts: 3, source: 'worm.glb', triangles: [44000, 15000, 5000], maxEdge: 7 / 210, colour: 2048, bumps: 2048, shine: 1024, shape: true },
  rider: { parts: 2, source: 'fremen.glb', triangles: [7000, 1500], maxEdge: 1, colour: 512, bumps: 512, shine: 256 },
};

// Runs in the browser. Gives the worm its even body, exactly like the original game did at every start.
function readModel({ glb, shape }) {
  const T = window.THREE, { clamp } = { clamp: (v, a, b) => Math.min(b, Math.max(a, v)) };
  const bytes = Uint8Array.from(atob(glb), c => c.charCodeAt(0));
  return new T.GLTFLoader().parseAsync(bytes.buffer, '').then(gltf => {
    const model = gltf.scene; let mesh;
    model.updateMatrixWorld(true); model.traverse(o => { if (o.isMesh) mesh = o; });
    const geo = mesh.geometry.clone(); geo.applyMatrix4(mesh.matrixWorld); geo.computeBoundingBox();
    if (shape) {
      const box = geo.boundingBox, length = box.max.z - box.min.z, p = geo.attributes.position;
      const bins = Array.from({ length: 128 }, () => ({ lowX: Infinity, highX: -Infinity, lowY: Infinity, highY: -Infinity }));
      for (let i = 0; i < p.count; i++) {
        const bin = bins[Math.min(127, Math.floor((box.max.z - p.getZ(i)) / length * 128))];
        bin.lowX = Math.min(bin.lowX, p.getX(i)); bin.highX = Math.max(bin.highX, p.getX(i));
        bin.lowY = Math.min(bin.lowY, p.getY(i)); bin.highY = Math.max(bin.highY, p.getY(i));
      }
      const radius = (box.max.x - box.min.x) * .5;
      const profile = bins.map((_, index) => {
        let x = 0, y = 0, rx = 0, ry = 0, weight = 0;
        for (let j = Math.max(0, index - 4); j <= Math.min(127, index + 4); j++) {
          const b = bins[j]; if (!Number.isFinite(b.lowX)) continue;
          const w = 5 - Math.abs(j - index);
          x += (b.lowX + b.highX) * .5 * w; y += (b.lowY + b.highY) * .5 * w;
          rx += (b.highX - b.lowX) * .5 * w; ry += (b.highY - b.lowY) * .5 * w; weight += w;
        }
        return { x: x / weight, y: y / weight, radiusX: rx / weight, radiusY: ry / weight };
      });
      for (let i = 0; i < p.count; i++) {
        const t = (box.max.z - p.getZ(i)) / length; if (t < .10) continue;
        const axial = clamp(t * 128 - .5, 0, 127), index = Math.floor(axial), f = axial - index;
        const a = profile[index], b = profile[Math.min(127, index + 1)];
        const centerX = T.MathUtils.lerp(a.x, b.x, f), centerY = T.MathUtils.lerp(a.y, b.y, f);
        const cap = t > .993 ? Math.sqrt(Math.max(0, 1 - ((t - .993) / .007) ** 2)) : 1, desired = radius * .96 * cap, blend = T.MathUtils.smoothstep(t, .10, .22);
        p.setX(i, centerX + (p.getX(i) - centerX) * (1 + (desired / Math.max(radius * .002, T.MathUtils.lerp(a.radiusX, b.radiusX, f)) - 1) * blend));
        p.setY(i, centerY + (p.getY(i) - centerY) * (1 + (desired / Math.max(radius * .002, T.MathUtils.lerp(a.radiusY, b.radiusY, f)) - 1) * blend));
      }
      geo.computeVertexNormals(); geo.computeBoundingBox();
    }
    const flat = (name, n) => { const a = geo.attributes[name]; return Float32Array.from({ length: a.count * n }, (_, i) => a.getComponent(Math.floor(i / n), i % n)); };
    const pack = a => { const b = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
    const box = geo.boundingBox;
    return { position: pack(flat('position', 3)), normal: pack(flat('normal', 3)), uv: pack(flat('uv', 2)), index: pack(Uint32Array.from(geo.index.array)), box: { min: box.min.toArray(), max: box.max.toArray() } };
  });
}

// Runs in the browser. Halves a picture again and again. Light is averaged as light, directions as directions.
async function shrink({ data, width, kind, quality }) {
  const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const image = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  let size = image.width; const canvas = new OffscreenCanvas(size, size), ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0); image.close(); let pixels = ctx.getImageData(0, 0, size, size).data;
  const toLight = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  const toByte = v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  while (size > width) {
    const half = size / 2, next = new Uint8ClampedArray(half * half * 4);
    for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
      const a = (y * 2 * size + x * 2) * 4, four = [a, a + 4, a + size * 4, a + size * 4 + 4], o = (y * half + x) * 4;
      if (kind === 'bumps') {
        let nx = 0, ny = 0, nz = 0; for (const i of four) { nx += pixels[i] - 127.5; ny += pixels[i + 1] - 127.5; nz += pixels[i + 2] - 127.5; }
        const l = 127.5 / Math.max(1e-6, Math.hypot(nx, ny, nz)); next[o] = nx * l + 127.5; next[o + 1] = ny * l + 127.5; next[o + 2] = nz * l + 127.5;
      } else for (let k = 0; k < 3; k++) {
        let sum = 0; for (const i of four) sum += kind === 'colour' ? toLight[pixels[i + k]] : pixels[i + k];
        next[o + k] = kind === 'colour' ? toByte(sum / 4) : sum / 4;
      }
      next[o + 3] = 255;
    }
    pixels = next; size = half;
  }
  const small = new OffscreenCanvas(size, size); small.getContext('2d').putImageData(new ImageData(pixels, size, size), 0, 0);
  const out = new Uint8Array(await (await small.convertToBlob({ type: 'image/webp', quality })).arrayBuffer());
  let s = ''; for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode(...out.subarray(i, i + 32768)); return btoa(s);
}

const floats = text => { const b = Buffer.from(text, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const ints = text => { const b = Buffer.from(text, 'base64'); return new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };

function writeGlb({ position, normal, uv, levels, images, box, material }) {
  const parts = [], bufferViews = [], accessors = []; let offset = 0;
  const view = (data, target) => {
    const bytes = Buffer.from(data.buffer ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) : data), pad = (4 - bytes.length % 4) % 4;
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, ...(target && { target }) }); parts.push(bytes, Buffer.alloc(pad)); offset += bytes.length + pad; return bufferViews.length - 1;
  };
  const range = (a, n) => { const min = Array(n).fill(Infinity), max = Array(n).fill(-Infinity); a.forEach((v, i) => { min[i % n] = Math.min(min[i % n], v); max[i % n] = Math.max(max[i % n], v); }); return { min, max }; };
  accessors.push({ bufferView: view(position, 34962), componentType: 5126, count: position.length / 3, type: 'VEC3', ...range(position, 3) });
  accessors.push({ bufferView: view(normal, 34962), componentType: 5126, count: normal.length / 3, type: 'VEC3' });
  accessors.push({ bufferView: view(uv, 34962), componentType: 5126, count: uv.length / 2, type: 'VEC2' });
  const small = position.length / 3 < 65535;
  const meshes = levels.map((index, i) => {
    accessors.push({ bufferView: view(small ? Uint16Array.from(index) : index, 34963), componentType: small ? 5123 : 5125, count: index.length, type: 'SCALAR' });
    return { name: `level-${i}`, primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: accessors.length - 1, material: 0 }] };
  });
  const json = { asset: { version: '2.0', generator: 'dune-spice-run-lite/tools/make-light-models.mjs' }, extensionsUsed: ['EXT_texture_webp', 'KHR_materials_specular'], extensionsRequired: ['EXT_texture_webp'],
    scene: 0, scenes: [{ nodes: meshes.map((_, i) => i), extras: { box } }], nodes: meshes.map((m, i) => ({ mesh: i, name: m.name })), meshes, materials: [material],
    textures: images.map((_, i) => ({ sampler: 0, extensions: { EXT_texture_webp: { source: i } } })), samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }],
    images: images.map(image => ({ mimeType: 'image/webp', bufferView: view(image) })), bufferViews, accessors, buffers: [{ byteLength: offset }] };
  let text = Buffer.from(JSON.stringify(json)); text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 32)]);
  const head = Buffer.alloc(12), jsonHead = Buffer.alloc(8), binHead = Buffer.alloc(8);
  head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + text.length + 8 + offset, 8);
  jsonHead.writeUInt32LE(text.length, 0); jsonHead.write('JSON', 4); binHead.writeUInt32LE(offset, 0); binHead.write('BIN\0', 4);
  return Buffer.concat([head, jsonHead, text, binHead, ...parts]);
}

const wanted = process.argv.slice(2), browser = await launch();
try {
  const page = await browser.newPage(); await page.setContent('<title>models</title>');
  await page.addScriptTag({ content: await readFile(new URL('vendor/mindblown/three-0.185.1/three.min.js', from), 'utf8') });
  for (const [name, p] of Object.entries(plan)) {
    if (wanted.length && !wanted.includes(name)) continue;
    const glb = Buffer.concat(await Promise.all(Array.from({ length: p.parts }, (_, i) => readFile(new URL(`assets/${p.source}.${i}.bin`, from)))));
    const jsonLength = glb.readUInt32LE(12), json = JSON.parse(glb.subarray(20, 20 + jsonLength)), bin = 28 + jsonLength;
    const raw = await page.evaluate(readModel, { glb: glb.toString('base64'), shape: !!p.shape });
    const full = { position: floats(raw.position), normal: floats(raw.normal), uv: floats(raw.uv), index: ints(raw.index) };
    const size = Math.max(...raw.box.max.map((v, i) => v - raw.box.min[i]));
    const began = Date.now(), levels = simplify(full, p.triangles, { maxEdge: p.maxEdge * size });
    const ordered = levels.map(l => orderForCache(l.index, full.position.length / 3));
    const place = new Map(); for (const index of [...ordered].reverse()) for (const v of index) if (!place.has(v)) place.set(v, place.size);
    const pick = (a, n) => { const out = new Float32Array(place.size * n); for (const [v, i] of place) for (let k = 0; k < n; k++) out[i * n + k] = a[v * n + k]; return out; };
    const picture = async (texture, width, kind, quality) => {
      const source = json.textures[texture].extensions.EXT_texture_webp.source, v = json.bufferViews[json.images[source].bufferView], start = bin + (v.byteOffset || 0);
      return Buffer.from(await page.evaluate(shrink, { data: glb.subarray(start, start + v.byteLength).toString('base64'), width, kind, quality }), 'base64');
    };
    const old = json.materials[0], pbr = old.pbrMetallicRoughness;
    const images = [await picture(pbr.baseColorTexture.index, p.colour, 'colour', .92), await picture(old.normalTexture.index, p.bumps, 'bumps', .95), await picture(pbr.metallicRoughnessTexture.index, p.shine, 'shine', .9)];
    const material = { name: name, doubleSided: true, pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicRoughnessTexture: { index: 2 } }, normalTexture: { index: 1 }, extensions: old.extensions };
    const file = writeGlb({ position: pick(full.position, 3), normal: pick(full.normal, 3), uv: pick(full.uv, 2), levels: ordered.map(index => index.map(v => place.get(v))), images, box: raw.box, material });
    await writeFile(new URL(name + '.glb', to), file);
    console.log(`${name}: ${full.index.length / 3} triangles -> ${levels.map(l => l.triangles).join(' / ')}, ${full.position.length / 3} points -> ${place.size}, ${(glb.length / 1e6).toFixed(1)} MB -> ${(file.length / 1e6).toFixed(1)} MB, ${((Date.now() - began) / 1000).toFixed(1)}s; pictures ${images.map(i => Math.round(i.length / 1000) + ' KB').join(', ')}`);
  }
} finally { await browser.close(); }
