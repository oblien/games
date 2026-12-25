// Dresses the eight archers once with the wardrobe of the original game and writes small files the game can load at once.
//   node --stack-size=4000 tools/bake/bake.mjs            all heroes, skeleton, clips
//   node --stack-size=4000 tools/bake/bake.mjs fox raven  only these bodies
// Output: art/export/heroes/rig.bin (skeleton, clips, how high feet stand), <hero>.bin (body and bow, three levels of detail), skins/*.webp
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
import { HEROES } from '../../src/data/heroes.js';
import { openOriginal, ORIGINAL } from './source.mjs';
import { pack } from './pack.mjs';

const only = process.argv.slice(2).filter((a) => !a.startsWith('-')), out = resolve(import.meta.dirname, '../../art/export/heroes');
mkdirSync(join(out, 'skins'), { recursive: true });
await S.ready;
await E.ready;
const say = (...a) => console.log(...a), kb = (f) => Math.round(statSync(join(out, f)).size / 1024) + ' KB', round = (v, n = 1e5) => Math.round(v * n) / n;

// ---- meshes

/** Collects vertices with float attributes, joins equal ones. */
function gather(parts) {
  const size = parts[0].stride, seen = new Map(), data = [], index = [];
  for (const { get, count, order } of parts) {
    const map = new Int32Array(count).fill(-1), v = new Float32Array(size);
    for (const i of order) {
      if (map[i] < 0) {
        get(i, v);
        const key = Array.from(v, (x) => Math.round(x * 2000)).join();
        let at = seen.get(key);
        if (at === undefined) seen.set(key, (at = data.length / size)), data.push(...v);
        map[i] = at;
      }
      index.push(map[i]);
    }
  }
  const clean = [];
  for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [index[i], index[i + 1], index[i + 2]]; if (a !== b && b !== c && a !== c) clean.push(a, b, c); }
  return { size, data: new Float32Array(data), index: new Uint32Array(clean), count: data.length / size };
}
const indices = (g) => g.index ? g.index.array : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i);

/** Levels of detail on one set of vertices. targets in triangles, weights for the attributes after the position. */
function levels(mesh, targets, weights, errors) {
  const n = mesh.count, pos = new Float32Array(n * 3), rest = new Float32Array(n * weights.length);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) pos[i * 3 + k] = mesh.data[i * mesh.size + k]; for (let k = 0; k < weights.length; k++) rest[i * weights.length + k] = mesh.data[i * mesh.size + 3 + k]; }
  const lods = [];
  let from = mesh.index;
  targets.forEach((t, l) => {
    let [idx, err] = from.length <= t * 3 ? [from, 0] : S.simplifyWithAttributes(from, pos, 3, rest, weights.length, weights, null, t * 3, errors[l], l ? ['Prune'] : []);
    if (idx.length > t * 3 * 1.15) { // seams keep it from getting there: allow it to cross them
      const [b, e] = S.simplifyWithAttributes(from, pos, 3, rest, weights.length, weights.map((w) => w * 0.5), null, t * 3, errors[l] * 3, ['Prune', 'Permissive']);
      if (b.length < idx.length) (idx = b), (err = e);
    }
    lods.push(idx);
    from = l ? idx : idx;
    say(`    level ${l}: ${idx.length / 3} triangles, error ${round(err, 1e4)}`);
  });
  // Keep only what the finest level uses, in an order that is good for the cache and for packing
  const [remap, count] = E.reorderMesh(lods[0], true, true), data = new Float32Array(count * mesh.size);
  for (let i = 0; i < n; i++) if (remap[i] !== 0xffffffff) data.set(mesh.data.subarray(i * mesh.size, (i + 1) * mesh.size), remap[i] * mesh.size);
  for (const l of lods.slice(1)) { for (let i = 0; i < l.length; i++) l[i] = remap[l[i]]; const [own] = E.reorderMesh(l.slice(), true, true); void own; }
  return { count, size: mesh.size, data, lods };
}

const clampInt = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
/** Pack one float stream into integers. */
function ints(mesh, at, n, Type, width, scale, shift = 0, low, high) {
  const a = new Type(mesh.count * width);
  for (let i = 0; i < mesh.count; i++) for (let k = 0; k < n; k++) a[i * width + k] = clampInt((mesh.data[i * mesh.size + at + k] - (Array.isArray(shift) ? shift[k] : shift)) * scale, low, high);
  return a;
}
function box(mesh, at = 0) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < mesh.count; i++) for (let k = 0; k < 3; k++) { const v = mesh.data[i * mesh.size + at + k]; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }
  return { mid: lo.map((v, k) => (v + hi[k]) / 2), half: Math.max(...lo.map((v, k) => (hi[k] - v) / 2)) };
}
const packIndex = (lods, count) => { const all = lods.flatMap((l) => [...l]), T = count < 65536 ? Uint16Array : Uint32Array; let from = 0; return { array: T.from(all), ranges: lods.map((l) => { const r = [from, l.length]; from += l.length; return r; }) }; };

const X = await openOriginal(), { THREE } = X;
say('original loaded');

// ---- skeleton and clips, from the first archer. Everybody wears the same bones, dragons get eight more for the tail.
const CLIPS = ['Idle', 'Walk', 'Jog', 'Run', 'Roll', 'Hit', 'Death'];
function dress(hero) {
  const A = X.makeModelArcher('Ranger', null);
  X.cosmetics.applyLook(A.model, { ...hero.look, helmet: false, hair: 0, level: 1, crests: 0, cape: false });
  A.root.updateMatrixWorld(true);
  return A;
}
const inverse = (m) => new THREE.Matrix4().copy(m).invert();

const rig = { bones: [], clips: {}, ground: {}, heroes: {} }, buffers = [];
const first = dress(HEROES[4]); // a dragon, for the tail
{
  const mesh = first.model.userData.fitted.mesh, bones = mesh.skeleton.bones, armature = bones[0].parent, prop = first.model.getObjectByName('Ranger_Bow');
  const obj = armature.parent; // scaled so that the archer is 1.78 m tall
  rig.stand = { y: round(obj.position.y), scale: obj.scale.x, armature: { q: armature.quaternion.toArray(), s: armature.scale.x } };
  // The pose the aiming code measures against is the one the template rests in (idle, first frame)
  rig.bones = bones.map((b) => ({ name: b.name, parent: bones.indexOf(b.parent), p: b.position.toArray().map((v) => round(v, 1e6)), q: b.quaternion.toArray().map((v) => round(v, 1e6)), s: b.scale.toArray().map((v) => round(v, 1e4)) }));
  rig.inverses = mesh.skeleton.boneInverses.map((m) => m.toArray().map((v) => round(v, 1e8)));
  rig.prop = { bone: bones.indexOf(prop.parent), p: prop.position.toArray(), q: prop.quaternion.toArray(), s: prop.scale.toArray() };
  if (rig.prop.bone < 0) throw Error('the bow hangs on a bone that is not in the skeleton: ' + prop.parent.name);
  const FPS = 30, names = bones.slice(0, bones.length - 8), quats = [], places = [], mixer = new THREE.AnimationMixer(first.model);
  // Which bones move, not only turn?
  const moves = new Set();
  const sample = (fn) => { for (const k of CLIPS) { const clip = X.clipsFor.Ranger[k]; mixer.stopAllAction(); const a = mixer.clipAction(clip); a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play(); const n = Math.max(2, Math.round(clip.duration * FPS)); for (let f = 0; f <= n; f++) { a.time = (clip.duration * f) / n; mixer.update(0); fn(k, clip, f, n); } a.stop(); } };
  const base = names.map((b) => b.position.clone());
  let scaled = 0;
  sample(() => names.forEach((b, i) => { if (b.position.distanceTo(base[i]) > 2e-4) moves.add(i); scaled = Math.max(scaled, Math.abs(b.scale.x - 1), Math.abs(b.scale.y - 1), Math.abs(b.scale.z - 1)); }));
  rig.moves = [...moves].sort((a, b) => a - b);
  rig.turning = names.length;
  let frames = 0;
  const prev = names.map(() => new THREE.Quaternion());
  sample((k, clip, f, n) => {
    if (!f) rig.clips[k] = { from: frames, n, time: round(clip.duration) };
    names.forEach((b, i) => { const q = b.quaternion; if (f && q.dot(prev[i]) < 0) q.set(-q.x, -q.y, -q.z, -q.w); prev[i].copy(q); quats.push(q.x, q.y, q.z, q.w); });
    for (const i of rig.moves) places.push(...names[i].position.toArray());
    frames++;
  });
  rig.frames = frames;
  let most = 0;
  for (const v of places) most = Math.max(most, Math.abs(v));
  rig.placeScale = most;
  say(`skeleton ${bones.length} bones, ${frames} frames, moving bones: ${rig.moves.map((i) => names[i].name).join(' ')}, largest scale change ${round(scaled)}`);
  buffers.push(['quats', Int16Array.from(quats, (v) => clampInt(v * 32767, -32767, 32767)), 8], ['places', Int16Array.from(places, (v) => clampInt((v / most) * 32767, -32767, 32767)).length % 4 ? padded(places, most) : padded(places, most), 8]);
  for (const k in X.groundCurves.Ranger) rig.ground[k] = { c: [...X.groundCurves.Ranger[k]].map((v) => round(v, 1e4)), lead: round(X.groundCurves.Ranger[k].lead ?? 0) };
}
function padded(list, most) { const a = new Int16Array((list.length / 3) * 4); for (let i = 0; i < list.length / 3; i++) for (let k = 0; k < 3; k++) a[i * 4 + k] = clampInt((list[i * 3 + k] / most) * 32767, -32767, 32767); return a; }

// ---- bodies and bows
for (const hero of HEROES) {
  const A = dress(hero), fitted = A.model.userData.fitted, mesh = fitted.mesh, info = { body: mesh.name, scale: A.model.scale.x };
  // How far the body has to be lifted while it rolls or lies down, measured on this body
  const R = X.liftFor(A);
  for (const k of ['Roll', 'Death']) for (let i = 0; i < 80 && !R[k]; i++) X.sampleLift(A, k, R);
  info.lift = { Roll: [...R.Roll].map((v) => round(v, 1e4)), Death: [...R.Death].map((v) => round(v, 1e4)) };
  // Colours of the outfit
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' };
  mesh.material.onBeforeCompile(shader);
  info.tints = shader.uniforms.tints.value.map((c) => c.toArray().map((v) => round(v, 1e4)));
  // Where hats sit: the highest point of the skull near the middle axis of the head, in the space of the head bone
  X.animateArcher(A, { alive: true }, 0.001, 0);
  A.root.updateMatrixWorld(true);
  const head = A.model.getObjectByName('Head'), at = new THREE.Vector3().setFromMatrixPosition(head.matrixWorld), v = new THREE.Vector3(), g = mesh.geometry, top = [], ring = [];
  for (const o of [mesh, ...mesh.children.filter((c) => c.isSkinnedMesh && /^Hair/.test(c.name))]) {
    o.skeleton.update();
    for (let i = 0; i < o.geometry.attributes.position.count; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); const d = Math.hypot(v.x - at.x, v.z - at.z - 0.02); if (d < 0.05) top.push(v.y); if (v.y > at.y + 0.12) ring.push([v.y, d]); }
  }
  top.sort((a, b) => b - a);
  const crown = top[Math.min(6, top.length - 1)];
  info.head = head.worldToLocal(new THREE.Vector3(at.x, crown, at.z + 0.02)).toArray().map((x) => round(x, 1e6));
  info.up = new THREE.Vector3(0, 1, 0).transformDirection(inverse(head.matrixWorld)).toArray().map((x) => round(x));
  info.tall = round(crown, 1e3);
  // How wide the head is a little below its top: the lowest hat grows with it
  const wide = ring.filter(([y]) => y > crown - 0.1).map(([, d]) => d).sort((a, b) => a - b);
  info.wide = round(wide[Math.floor(wide.length * 0.8)] ?? 0.15, 1e3);
  info.female = mesh.name.endsWith('_Female');
  if (fitted.tail) { info.tail = mesh.skeleton.bones.slice(-8).map((b) => ({ p: b.position.toArray(), q: b.quaternion.toArray(), s: b.scale.toArray() })); info.tailInverses = mesh.skeleton.boneInverses.slice(-8).map((m) => m.toArray()); }
  rig.heroes[hero.id] = info;
  if (only.length && !only.includes(hero.id)) continue;
  say(`${hero.id}: ${mesh.name}, head top ${info.tall} m, head half width ${info.wide}`);

  // Body: position 3, normal 3, uv 2, slot, shade, joints 4, weights 4
  const meshes = [mesh, ...mesh.children.filter((o) => o.isSkinnedMesh && /^Hair/.test(o.name))];
  const parts = meshes.map(({ geometry: q }) => {
    const { position: p, normal: n, uv, _panel, _shade, skinIndex: j, skinWeight: w } = q.attributes;
    return { stride: 18, count: p.count, order: indices(q), get: (i, o) => o.set([p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), uv.getX(i), uv.getY(i), _panel.getX(i), _shade.getX(i), j.getX(i), j.getY(i), j.getZ(i), j.getW(i), w.getX(i), w.getY(i), w.getZ(i), w.getW(i)]) };
  });
  const all = gather(parts);
  say(`  body ${all.index.length / 3} triangles, ${all.count} vertices, uv`, ...range(all, 6, 2), 'shade', ...range(all, 9, 1), 'slots', [...new Set(Array.from({ length: all.count }, (_, i) => all.data[i * 18 + 8]))].sort((a, b) => a - b).map((x) => round(x, 10)).join(' '));
  // Weights: normal, uv, slot, shade. The slot must never blend: a big step makes crossing it expensive.
  const body = levels(all, [18000, 8000, 3000], [0.35, 0.35, 0.35, 0.6, 0.6, 1.5, 0.25], [0.012, 0.03, 0.12]);
  const b = box(body), uvBox = range(body, 6, 2), uvLow = Math.min(...uvBox.map((r) => r[0]), 0), uvSize = Math.max(...uvBox.map((r) => r[1]), 1) - uvLow;
  info.box = { mid: b.mid.map((x) => round(x, 1e4)), half: round(b.half, 1e4) };
  const ix = packIndex(body.lods, body.count);
  // joints with the same weight order pack better: heaviest first (they already are)
  const cloth = new Uint8Array(body.count * 4);
  for (let i = 0; i < body.count; i++) { cloth[i * 4] = clampInt(body.data[i * 18 + 8] * 10, 0, 255); cloth[i * 4 + 1] = clampInt(body.data[i * 18 + 9] * 128, 0, 255); }
  const weights = new Uint8Array(body.count * 4);
  for (let i = 0; i < body.count; i++) { let sum = 0; const w = [0, 1, 2, 3].map((k) => clampInt(body.data[i * 18 + 14 + k] * 255, 0, 255)); for (const q of w) sum += q; w[0] += 255 - sum; weights.set(w, i * 4); }
  const file = { hero: hero.id, body: { count: body.count, lods: ix.ranges, uvLow, uvSize, box: info.box }, bow: null }, data = [
    ['position', padInts(ints(body, 0, 3, Int16Array, 4, 32767 / b.half, b.mid, -32767, 32767)), 8],
    ['normal', ints(body, 3, 3, Int8Array, 4, 127, 0, -127, 127), 4],
    ['uv', ints(body, 6, 2, Uint16Array, 2, 65535 / uvSize, uvLow, 0, 65535), 4],
    ['cloth', cloth, 4], ['joints', ints(body, 10, 4, Uint8Array, 4, 1, 0, 0, 255), 4], ['weights', weights, 4], ['index', ix.array, 0],
  ];

  // Bow: metal, leather, wood and light in one mesh, straight and fully bent
  const full = A.model.getObjectByName('Ranger_Bow').userData.fullBow, group = A.model.getObjectByName('bowFull'), KIND = { 'bow-metal': 0, 'bow-hide': 1, 'bow-timber': 2, 'bow-light': 3 };
  const pieces = group.children.filter((o) => o.name in KIND).map((o) => {
    const q = o.geometry, { position: p, normal: n, color: c } = q.attributes, bp = q.morphAttributes.position[0], bn = q.morphAttributes.normal[0], kind = KIND[o.name];
    return { stride: 16, count: p.count, order: indices(q), get: (i, a) => a.set([p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), c.getX(i), c.getY(i), c.getZ(i), kind, bp.getX(i), bp.getY(i), bp.getZ(i), bn.getX(i), bn.getY(i), bn.getZ(i)]) };
  });
  const whole = gather(pieces);
  say(`  bow ${whole.index.length / 3} triangles, ${whole.count} vertices`);
  const bow = levels(whole, [3200, 1100, 420], [0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 2], [0.02, 0.06, 0.2]), bb = box(bow), bent = box(bow, 10), half = Math.max(bb.half, bent.half, ...[0, 1, 2].map((k) => Math.abs(bent.mid[k] - bb.mid[k]) + bent.half)), bx = packIndex(bow.lods, bow.count);
  const paint = new Uint8Array(bow.count * 4);
  for (let i = 0; i < bow.count; i++) { for (let k = 0; k < 3; k++) paint[i * 4 + k] = clampInt(Math.sqrt(Math.max(0, bow.data[i * 16 + 6 + k]) / 2) * 255, 0, 255); paint[i * 4 + 3] = Math.round(bow.data[i * 16 + 9]) * 60; }
  const bowTips = tipsOf(X, group, full);
  file.bow = { count: bow.count, lods: bx.ranges, box: { mid: bb.mid, half }, matrix: group.matrix.toArray(), tips: bowTips, rest: full.rest.toArray(), string: stringColor(group), color: hero.color };
  data.push(['bowPosition', padInts(ints(bow, 0, 3, Int16Array, 4, 32767 / half, bb.mid, -32767, 32767)), 8], ['bowNormal', ints(bow, 3, 3, Int8Array, 4, 127, 0, -127, 127), 4], ['bowBent', padInts(ints(bow, 10, 3, Int16Array, 4, 32767 / half, bb.mid, -32767, 32767)), 8], ['bowBentNormal', ints(bow, 13, 3, Int8Array, 4, 127, 0, -127, 127), 4], ['bowPaint', paint, 4], ['bowIndex', bx.array, 0]);
  writeFileSync(join(out, hero.id + '.bin'), pack(file, data, E));
  say(`  ${hero.id}.bin ${kb(hero.id + '.bin')}`);
}
writeFileSync(join(out, 'rig.bin'), pack(rig, buffers, E));
say('rig.bin', kb('rig.bin'));

function padInts(a) { return a; }
function range(mesh, at, n) { return Array.from({ length: n }, (_, k) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < mesh.count; i++) { const v = mesh.data[i * mesh.size + at + k]; lo = Math.min(lo, v); hi = Math.max(hi, v); } return [round(lo, 1e3), round(hi, 1e3)]; }); }
/** Ends of the string at rest and at full draw, in the space of the bow's socket. */
function tipsOf(X, group, full) {
  full.setDraw(0);
  const rest = full.tips.map((t) => t.toArray());
  full.setDraw(1);
  const bent = full.tips.map((t) => t.toArray());
  full.setDraw(0);
  return { rest, bent };
}
function stringColor(group) { const c = group.getObjectByName('bow-string').geometry.attributes.color; return [c.getX(40), c.getY(40), c.getZ(40)].map((v) => round(v, 1e3)); }

// ---- skins
const sharp = createRequire(import.meta.url)('sharp');
let total = 0;
for (const race of ['Elf', 'Orc', 'Ape', 'Dragonborn']) for (const sex of ['Male', 'Female']) for (const tone of [1, 2, 3]) {
  const name = `${race}_${sex}`, to = join(out, 'skins', `${name}-${tone}.webp`.toLowerCase());
  const r = await sharp(join(ORIGINAL, 'assets/fantasy', name + (tone > 1 ? '_' + tone : '') + '.jpg')).resize(768, 768, { kernel: 'lanczos3' }).webp({ quality: 80, effort: 6 }).toFile(to);
  total += r.size;
}
say('24 skins', Math.round(total / 1024), 'KB');
process.exit(0);
