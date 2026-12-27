// Reads people.bin and dresses the figures. The shapes come from two film characters of the
// Blender Studio (see CREDITS.md), made light for phones. All eight people are made of these
// two: another face, hair, colours and clothes for each of them.
//
// Inside a figure: +x is the person's left, +y is up, +z is forward. 1 is a metre.
import { Bone, BufferAttribute, BufferGeometry, Color, Matrix4, Skeleton, Vector3 } from './three.js';
import { KIND } from './flesh.js';

let pack = null, loading = null;

async function unzip(buffer) {
  if (globalThis.DecompressionStream) return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const { gunzip } = await import('./gunzip.js');
  return gunzip(new Uint8Array(buffer)).buffer;
}
// Reads the file and says how far it is: 0 … 1.
async function read(answer, step) {
  const all = +answer.headers.get('content-length') || 800000, reader = answer.body?.getReader?.();
  if (!reader) return answer.arrayBuffer();
  const parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    (parts.push(value), (size += value.length), step(Math.min(1, size / all)));
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) (out.set(p, at), (at += p.length));
  return out.buffer;
}
export function loadFigures(step = () => {}, url = new URL('./people.bin', import.meta.url)) {
  return (loading ??= (async () => {
    const answer = await fetch(url);
    if (!answer.ok) throw new Error('people.bin ' + answer.status);
    let data = await read(answer, step);
    // Some servers unpack it on the way.
    const start = new Uint8Array(data, 0, 2);
    if (start[0] === 0x1f && start[1] === 0x8b) data = await unzip(data);
    const long = new Uint32Array(data, 0, 1)[0],
      head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long)));
    pack = { data, from: 4 + long, head };
  })().catch((e) => ((loading = null), Promise.reject(e))));
}
export const ready = () => !!pack;

/* ---- Unpacking ---- */

const bytes = (at, n) => new Uint8Array(pack.data, pack.from + at, n);
function steps(at, n, scale) {
  const b = bytes(at, n * 6), out = new Float32Array(n * 3);
  for (let k = 0; k < 3; k++) for (let i = 0, a = 0; i < n; i++) ((a = ((a + (b[k * n + i] | (b[(k + 3) * n + i] << 8))) << 16) >> 16), (out[i * 3 + k] = a * scale));
  return out;
}
function levels(at, n, size) {
  const b = bytes(at, n * size), out = new Float32Array(n * size);
  for (let k = 0; k < size; k++) for (let i = 0, a = 0; i < n; i++) ((a = (a + b[k * n + i]) & 255), (out[i * size + k] = a / 255));
  return out;
}
const cache = new Map();
function part(who, name) {
  const key = who + name;
  if (cache.has(key)) return cache.get(key);
  const h = pack.head[who], p = h.parts[name], n = p.n, out = { role: p.role, name, n, v: steps(p.v, n, 1 / 10000), shade: levels(p.a, n, 1), c: p.c !== undefined ? levels(p.c, n, 3) : null, morph: {} };
  for (const k of ['x', 'b']) if (p[k] !== undefined) out[k] = levels(p[k], n, 1).map((x) => x * 2 - 1);
  const raw = bytes(p.i, p.t * 6);
  out.i = new Uint16Array(p.t * 3);
  for (let k = 0, top = 0; k < out.i.length; k++) ((out.i[k] = top - (raw[k] | (raw[k + p.t * 3] << 8))), (top = Math.max(top, out.i[k] + 1)));
  // The lighter versions: m for the table, l for the shadow.
  out.light = ['m', 'l'].map((k) => {
    const [t, at] = p[k], b = bytes(at, t * 6), q = new Uint16Array(t * 3);
    const two = (k, i) => b[2 * k * t + i] | (b[(2 * k + 1) * t + i] << 8);
    for (let i = 0, a = 0; i < t; i++) ((a = (a + two(0, i)) & 65535), (q[i * 3] = a), (q[i * 3 + 1] = a + two(1, i)), (q[i * 3 + 2] = a + two(2, i)));
    return q;
  });
  out.j = new Uint8Array(n * 4);
  out.w = new Float32Array(n * 4);
  for (let i = 0; i < n; i++)
    if (p.j1 !== undefined) ((out.j[i * 4] = p.j1), (out.w[i * 4] = 1));
    else for (let k = 0; k < 4; k++) ((out.j[i * 4 + k] = bytes(p.j, n * 4)[k * n + i]), (out.w[i * 4 + k] = bytes(p.w, n * 4)[k * n + i] / 255));
  for (let i = 0; i < n * 4; i += 4) {
    const all = out.w[i] + out.w[i + 1] + out.w[i + 2] + out.w[i + 3];
    for (let k = 0; k < 4; k++) out.w[i + k] /= all;
  }
  for (const m in p.k) {
    const [count, gap, at] = p.k[m], g = new Uint16Array(pack.data.slice(pack.from + gap, pack.from + gap + count * 2)), d = steps(at, count, 1e-5), full = new Float32Array(n * 3);
    for (let i = 0, a = 0; i < count; i++) ((a += g[i]), full.set(d.subarray(i * 3, i * 3 + 3), a * 3));
    out.morph[m] = full;
  }
  cache.set(key, out);
  return out;
}

/* ---- Another face ---- */

const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const near = (x, y, z, r) => Math.exp(-(x * x + y * y + z * z) / (r * r));
// Where things are in the two faces: nose, mouth, chin, corner of the jaw, cheek, ear.
const PLACE = {
  girl: { nose: [0, 1.418, 0.158], mouth: [0, 1.39, 0.14], chin: [0, 1.345, 0.125], jaw: [0.072, 1.385, 0.045], cheek: [0.058, 1.425, 0.115], ear: [0.115, 1.46, 0.02], neck: 1.3 },
  boy: { nose: [0, 1.562, 0.17], mouth: [0, 1.534, 0.15], chin: [0, 1.468, 0.135], jaw: [0.078, 1.505, 0.045], cheek: [0.058, 1.575, 0.12], ear: [0.12, 1.61, 0.02], neck: 1.41 },
};
// Moves the points of a head (and all that is on it) a little, so that it is somebody else.
function another(v, who, w, count = v.length / 3) {
  const p = PLACE[who], eye = pack.head[who].eye;
  for (let i = 0; i < count * 3; i += 3) {
    let x = v[i], y = v[i + 1], z = v[i + 2];
    const f = soft(p.neck, p.neck + 0.06, y), s = Math.sign(x) || 1, ax = Math.abs(x);
    if (!f) continue;
    let dx = 0, dy = 0, dz = 0;
    if (w.nose || w.noseLong || w.noseWide) {
      const k = near(x, (y - p.nose[1]) * 0.9, (z - p.nose[2]) * 0.8, 0.03);
      ((dx += (x - 0) * k * ((w.nose ?? 0) + (w.noseWide ?? 0))), (dy += (y - p.nose[1] - 0.012) * k * (w.nose ?? 0)), (dz += k * (0.02 * (w.nose ?? 0) + 0.02 * (w.noseLong ?? 0))));
    }
    if (w.eye) { const k = near(ax - eye[0], y - eye[1], (z - eye[2] - 0.03) * 0.6, 0.042); ((dx += s * (ax - eye[0]) * k * w.eye), (dy += (y - eye[1]) * k * w.eye)); }
    if (w.eyeTilt) { const k = near(ax - eye[0], y - eye[1], (z - eye[2] - 0.03) * 0.6, 0.045); dy += (ax - eye[0]) * k * w.eyeTilt; }
    if (w.lips) { const k = near(x * 0.7, y - p.mouth[1], z - p.mouth[2], 0.026); ((dy += (y - p.mouth[1]) * k * w.lips), (dz += 0.004 * k * w.lips)); }
    if (w.mouth) { const k = near(x * 0.6, y - p.mouth[1], z - p.mouth[2], 0.04); dx += x * k * w.mouth; }
    if (w.jaw) { const k = 1 - soft(p.jaw[1] - 0.005, p.jaw[1] + 0.075, y); dx += x * k * w.jaw * soft(0.02, 0.06, ax); }
    if (w.chin) { const k = near(x * 0.8, y - p.chin[1], z - p.chin[2], 0.045); ((dy -= 0.02 * k * w.chin), (dz += 0.01 * k * w.chin)); }
    if (w.cheek) { const k = near(ax - p.cheek[0] - 0.02, y - p.cheek[1] + 0.02, (z - p.cheek[2] + 0.02) * 0.7, 0.05); ((dx += s * 0.016 * k * w.cheek), (dz += 0.006 * k * w.cheek)); }
    if (w.long) dy += (y - eye[1]) * w.long * (y < eye[1] ? 1 : 0.5);
    if (w.wide) dx += x * w.wide;
    if (w.ear) { const k = near((ax - p.ear[0]) * 0.8, y - p.ear[1], z - p.ear[2], 0.045); ((dx += s * (ax - p.ear[0] + 0.03) * k * w.ear), (dy += (y - p.ear[1]) * k * w.ear), (dz += (z - p.ear[2]) * k * w.ear)); }
    ((v[i] = x + dx * f), (v[i + 1] = y + dy * f), (v[i + 2] = z + dz * f));
  }
}
// Where a pattern on a shirt finds its place: the shoulder (x, y) and the middle of the chest.
export function chest(who) {
  const h = pack.head[who], at = (j) => h.pos[h.joints.indexOf(j)];
  return [at('upper.L')[0], at('upper.L')[1], at('ribs')[1] - 0.02];
}
// A rounder or broader body.
function build(v, who, w) {
  const h = pack.head[who], at = (j) => h.pos[h.joints.indexOf(j)], hip = at('hips')[1], sh = at('upper.L'), chest = at('ribs')[1];
  for (let i = 0; i < v.length; i += 3) {
    const x = v[i], y = v[i + 1], z = v[i + 2], ax = Math.abs(x);
    if (ax < sh[0] * 1.25) {
      const low = Math.exp(-(((y - hip - 0.09) / 0.13) ** 2)), up = Math.exp(-(((y - chest) / 0.14) ** 2)), k = 1 + (w.belly ?? 0) * low + (w.broad ?? 0) * up;
      ((v[i] = x * k), (v[i + 2] = z * k + (z > 0 ? 0.03 * (w.belly ?? 0) * low : 0)));
    } else if (y > sh[1] - 0.16 && w.arm) {
      const t = soft(at('hand.L')[0] - 0.05, sh[0] * 1.3, ax), k = 1 + w.arm * t;
      ((v[i + 1] = sh[1] + (y - sh[1]) * k), (v[i + 2] = z * k));
    }
  }
}

/* ---- Putting a person together ---- */

const LOOK = { skin: KIND.skin, brow: KIND.hair, lash: KIND.plain, gum: KIND.wet, teeth: KIND.wet, tongue: KIND.wet, eye: KIND.eye, hair: KIND.hair, cap: KIND.hair, band: KIND.cloth, top: KIND.cloth, over: KIND.cloth, trousers: KIND.cloth, shoes: KIND.cloth };
const FIXED = { lash: '#0b0706', gum: '#b04a48', teeth: '#fff9ee', tongue: '#cf5a62', eye: '#ffffff' };
const C = new Color(), T = new Color(), HAIR = new Color();
const mean = {};
function average(who) {
  if (mean[who]) return mean[who];
  const { c, n } = part(who, 'face.head.skin'), m = [0, 0, 0];
  for (let i = 0; i < n; i++) (C.setRGB(c[i * 3], c[i * 3 + 1], c[i * 3 + 2], 'srgb'), (m[0] += C.r / n), (m[1] += C.g / n), (m[2] += C.b / n));
  return (mean[who] = m);
}

const LONG = 0.42; // metres from the middle to the end of a long sleeve
// Melts parts into one geometry. things: extra shapes that hang on one joint, already in place:
// [geometry with colours, joint, kind].
function melt(who, look, names, things = []) {
  const h = pack.head[who], parts = names.map((n) => part(who, n)), p = PLACE[who], eye = h.eye;
  let n = 0, f = 0;
  for (const q of parts) ((n += q.n), (f += q.i.length));
  for (const [g] of things) ((n += g.attributes.position.count), (f += g.index.count));
  const v = new Float32Array(n * 3), c = new Float32Array(n * 3), kind = new Float32Array(n), spot = new Float32Array(n * 3), j = new Uint8Array(n * 4), w = new Float32Array(n * 4), light = [[], []], morph = {};
  let index = new Uint16Array(f);
  const skin = average(who), want = new Color(look.skin), tint = [want.r / skin[0], want.g / skin[1], want.b / skin[2]];
  HAIR.set(look.hairColour);
  let a = 0, b = 0;
  // Under a long sleeve nobody sees the arm. It is left out, or it would show through where
  // the sleeve bends. The person stands with the arms stretched out to the sides here.
  let sleeve = 0;
  for (const q of parts) if (q.role === 'top' || q.role === 'over') for (let i = 0; i < q.n; i++) sleeve = Math.max(sleeve, Math.abs(q.v[i * 3]));
  for (const q of parts) {
    const under = (i) => Math.abs(q.v[i * 3]) > 0.2 && Math.abs(q.v[i * 3]) < sleeve - 0.05,
      seen = (list) => (q.name !== 'skin' || sleeve < LONG ? list : list.filter((_, i) => { const t = i - (i % 3); return !(under(list[t]) && under(list[t + 1]) && under(list[t + 2])); }));
    const own = q.v.slice(), onHead = q.name.startsWith('face') || q.name.startsWith('hair') || q.name.startsWith('extra');
    if (onHead) another(own, who, look.face ?? {});
    else build(own, who, look.body ?? {});
    // Skin at the neck belongs to both.
    if (q.name === 'skin') another(own, who, look.face ?? {});
    v.set(own, a * 3);
    const wear = Array.isArray(look[q.role]) && look[q.role], main = wear && new Color(wear[0]), trim = wear && new Color(wear[1] ?? wear[0]);
    for (let i = 0; i < q.n; i++) {
      const o = a + i, x = q.v[i * 3], y = q.v[i * 3 + 1], z = q.v[i * 3 + 2];
      let dark = q.shade[i];
      kind[o] = LOOK[q.role];
      if (q.role === 'skin') {
        C.setRGB(q.c[i * 3], q.c[i * 3 + 1], q.c[i * 3 + 2], 'srgb');
        ((C.r *= tint[0]), (C.g *= tint[1]), (C.b *= tint[2]));
        if (q.name !== 'skin') {
          const ax = Math.abs(x), front = soft(0, 0.06, z),
            mouth = near(x * 0.55, (y - p.mouth[1]) * 1.25, 0, 0.0145) * soft(p.mouth[2] - 0.03, p.mouth[2] - 0.012, z);
          // Natural lips, warm cheeks, hair on the head, a beard.
          C.lerp(T.setRGB(want.r * 0.86, want.g * 0.5, want.b * 0.47), mouth * (look.lips ?? 0.45));
          const warm = near(ax - p.cheek[0] - 0.004, y - p.cheek[1], 0, 0.03) * front * 0.5 + near(x, y - p.nose[1], z - p.nose[2], 0.02) * 0.4;
          spot[o * 3 + 2] = Math.min(1, near(ax - p.cheek[0], y - p.cheek[1], 0, 0.05) * front + near(x, y - p.nose[1], z - p.nose[2], 0.03) + soft(0.085, 0.11, ax) * 0.8);
          C.lerp(T.setRGB(want.r * 1.02, want.g * 0.68, want.b * 0.62), warm * (look.blush ?? 0.5));
          if (look.beard && q.b) C.lerp(T.copy(HAIR).multiplyScalar(1.2), Math.max(0, q.b[i]) * look.beard);
          if (q.x) C.lerp(HAIR, soft(-0.12, 0.35, q.x[i]) * (look.scalp ?? 1));
        }
        dark = 0.35 + 0.65 * dark;
        C.r *= dark ** 0.75; C.g *= dark ** 1.1; C.b *= dark ** 1.25;
      } else {
        if (q.role === 'hair') (C.copy(HAIR), q.c && C.multiplyScalar(0.55 + 0.75 * q.c[i * 3]), (dark = 0.25 + 0.75 * dark));
        else if (q.role === 'cap') (C.copy(HAIR).multiplyScalar(0.8), (dark = 1));
        else if (q.role === 'brow') (C.copy(HAIR).multiplyScalar(0.8), (dark = 1));
        else if (q.role === 'band') C.set(look.band ?? '#c8433a');
        else if (q.role === 'eye') {
          const s = x > 0 ? 1 : -1, r = who === 'girl' ? 0.031 : 0.028;
          (spot.set([(x - s * eye[0]) / r, (y - eye[1]) / r, s], o * 3), C.set('#ffffff'), (dark = 1));
        } else if (q.role === 'trousers') { const g = q.c[i * 3] + q.c[i * 3 + 1] + q.c[i * 3 + 2]; C.copy(main).multiplyScalar(0.55 + 0.6 * g); }
        else if (main) {
          C.copy(main).lerp(trim, q.c ? q.c[i * 3] : 0);
          // Only the plain part of the shirt has a pattern.
          if (q.role === 'top' && !(q.c && q.c[i * 3] > 0.02)) spot[o * 3] = 1;
        } else C.set(FIXED[q.role] ?? '#cccccc');
        dark = q.role === 'teeth' ? 0.72 + 0.28 * soft(p.mouth[2] - 0.05, p.mouth[2] - 0.025, z) : q.role === 'gum' || q.role === 'tongue' ? 0.45 + 0.55 * soft(p.mouth[2] - 0.055, p.mouth[2] - 0.02, z) : 0.3 + 0.7 * dark;
        C.multiplyScalar(dark);
      }
      c.set([C.r, C.g, C.b], o * 3);
    }
    (j.set(q.j, a * 4), w.set(q.w, a * 4));
    const all = seen(q.i);
    for (let i = 0; i < all.length; i++) index[b + i] = a + all[i];
    q.light.forEach((l, k) => seen(l).forEach((i) => light[k].push(a + i)));
    for (const m in q.morph) (morph[m] ??= new Float32Array(n * 3)).set(q.morph[m], a * 3);
    ((a += q.n), (b += all.length));
  }
  for (const [g, joint, k] of things) {
    const at = g.attributes, m = at.position.count, own = at.position.array.slice(0, m * 3);
    another(own, who, look.face ?? {});
    (v.set(own, a * 3), c.set(at.color.array.subarray(0, m * 3), a * 3), kind.fill(k ?? KIND.plain, a, a + m));
    for (let i = a; i < a + m; i++) ((j[i * 4] = h.joints.indexOf(joint)), (w[i * 4] = 1));
    for (let i = 0; i < g.index.count; i++) ((index[b + i] = a + g.index.getX(i)), light[0].push(index[b + i]));
    ((a += m), (b += g.index.count));
    g.dispose();
  }
  ((f = b), (index = index.slice(0, b)));
  const out = new BufferGeometry();
  // One list of triangles: first all of them, then the two lighter versions.
  const whole = new Uint16Array(f + light[0].length + light[1].length);
  (whole.set(index), whole.set(light[0], f), whole.set(light[1], f + light[0].length));
  out.setIndex(new BufferAttribute(whole, 1));
  out.userData.levels = [[0, f], [f, light[0].length], [f + light[0].length, light[1].length]];
  out.setDrawRange(0, f);
  for (const [k, list, size] of [['position', v, 3], ['color', c, 3], ['kind', kind, 1], ['spot', spot, 3], ['skinIndex', j, 4], ['skinWeight', w, 4]]) out.setAttribute(k, new BufferAttribute(list, size));
  // Two colours of one shirt meet in points that lie on each other. They look the same way.
  const twin = weld(v, kind);
  const curly = /curls|mop/.test(names.join()) ? kind : null;
  const flat = normals(v, index, twin, curly);
  out.setAttribute('normal', new BufferAttribute(flat, 3));
  const list = h.morphs.filter((m) => morph[m]);
  if (list.length) {
    out.morphTargetsRelative = true;
    out.morphAttributes.position = list.map((m) => new BufferAttribute(morph[m], 3));
    // A smile moves only a part of the face. Only the triangles there are looked at again.
    const wasN = raw(v, index), touch = new Uint8Array(n);
    out.morphAttributes.normal = list.map((m) => {
      const d = morph[m], r = new Float32Array(n * 3), moved = [];
      for (let i = 0; i < n; i++) touch[i] = d[i * 3] || d[i * 3 + 1] || d[i * 3 + 2] ? 1 : 0;
      for (let i = 0; i < index.length; i += 3) if (touch[index[i]] | touch[index[i + 1]] | touch[index[i + 2]]) moved.push(i);
      for (const i of moved) {
        const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
        cross(v, a, b, c, null, B0);
        cross(v, a, b, c, d, B1);
        for (const k of [a, b, c]) for (let e = 0; e < 3; e++) r[k + e] += B1[e] - B0[e];
      }
      for (let i = 0; i < r.length; i += 3) {
        if (!r[i] && !r[i + 1] && !r[i + 2]) continue;
        const x = wasN[i] + r[i], y = wasN[i + 1] + r[i + 1], z = wasN[i + 2] + r[i + 2], l = Math.hypot(x, y, z) || 1;
        ((r[i] = x / l - flat[i]), (r[i + 1] = y / l - flat[i + 1]), (r[i + 2] = z / l - flat[i + 2]));
      }
      return new BufferAttribute(r, 3);
    });
  }
  return { geometry: out, morphs: list };
}
const B0 = [0, 0, 0], B1 = [0, 0, 0];
// The normal of one triangle, as long as the triangle is big. d: how far its points have moved.
function cross(v, a, b, c, d, out) {
  const ax = v[a] + (d ? d[a] : 0), ay = v[a + 1] + (d ? d[a + 1] : 0), az = v[a + 2] + (d ? d[a + 2] : 0),
    x1 = v[b] + (d ? d[b] : 0) - ax, y1 = v[b + 1] + (d ? d[b + 1] : 0) - ay, z1 = v[b + 2] + (d ? d[b + 2] : 0) - az,
    x2 = v[c] + (d ? d[c] : 0) - ax, y2 = v[c + 1] + (d ? d[c + 1] : 0) - ay, z2 = v[c + 2] + (d ? d[c + 2] : 0) - az;
  ((out[0] = y1 * z2 - z1 * y2), (out[1] = z1 * x2 - x1 * z2), (out[2] = x1 * y2 - y1 * x2));
}
function raw(v, index) {
  const n = new Float32Array(v.length);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
    cross(v, a, b, c, null, B0);
    for (const k of [a, b, c]) ((n[k] += B0[0]), (n[k + 1] += B0[1]), (n[k + 2] += B0[2]));
  }
  return n;
}
function weld(v, kind) {
  const seen = new Map(), out = [];
  for (let i = 0; i < kind.length; i++) {
    if (kind[i] !== KIND.cloth) continue;
    const key = Math.round(v[i * 3] * 2e4) + ',' + Math.round(v[i * 3 + 1] * 2e4) + ',' + Math.round(v[i * 3 + 2] * 2e4), first = seen.get(key);
    if (first === undefined) seen.set(key, i);
    else out.push(first, i);
  }
  return out;
}
function normals(v, index, twin = [], curly = null) {
  const n = new Float32Array(v.length);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3,
      x1 = v[b] - v[a], y1 = v[b + 1] - v[a + 1], z1 = v[b + 2] - v[a + 2], x2 = v[c] - v[a], y2 = v[c + 1] - v[a + 1], z2 = v[c + 2] - v[a + 2],
      x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2;
    for (const k of [a, b, c]) ((n[k] += x), (n[k + 1] += y), (n[k + 2] += z));
  }
  for (let i = 0; i < twin.length; i += 2) for (let k = 0; k < 3; k++) n[twin[i] * 3 + k] += n[twin[i + 1] * 3 + k];
  for (let i = twin.length - 2; i >= 0; i -= 2) for (let k = 0; k < 3; k++) n[twin[i + 1] * 3 + k] = n[twin[i] * 3 + k];
  // Curls have few points. Their light is taken from the neighbours too, so they look round.
  if (curly)
    for (let turn = 0; turn < 2; turn++) {
      const old = n.slice();
      for (let i = 0; i < index.length; i += 3) {
        if (curly[index[i]] !== KIND.hair) continue;
        for (let k = 0; k < 3; k++) { const a = index[i + k] * 3, b = index[i + ((k + 1) % 3)] * 3; for (let d = 0; d < 3; d++) ((n[a + d] += old[b + d] * 0.35), (n[b + d] += old[a + d] * 0.35)); }
      }
    }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; ((n[i] /= l), (n[i + 1] /= l), (n[i + 2] /= l)); }
  return n;
}

const PARENT = (j) => {
  const [a, s] = j.split('.'), e = s ? '.' + s : '';
  if (!s) return { hips: null, spine: 'hips', chest: 'spine', ribs: 'chest', neck: 'ribs', head: 'neck' }[a];
  const arm = { clav: 'ribs', upper: 'clav' + e, fore: 'upper' + e, twist: 'fore' + e, hand: 'twist' + e, thigh: 'hips', shin: 'thigh' + e, foot: 'shin' + e };
  return a in arm ? arm[a] : a.endsWith('1') ? 'hand' + e : a.slice(0, -1) + (+a.slice(-1) - 1) + e;
};
// Bones without any turn of their own: every bone looks along the axes of the figure.
export function bones(who) {
  const h = pack.head[who], out = {}, at = Object.fromEntries(h.joints.map((j, i) => [j, new Vector3(...h.pos[i])]));
  const list = h.joints.map((j) => ((out[j] = new Bone()), (out[j].name = j), out[j]));
  for (const j of h.joints) {
    const up = PARENT(j);
    out[j].position.copy(at[j]);
    if (up) (out[j].position.sub(at[up]), out[up].add(out[j]));
  }
  const back = h.joints.map((j) => new Matrix4().makeTranslation(-at[j].x, -at[j].y, -at[j].z));
  return { bone: out, at, skeleton: new Skeleton(list, back) };
}
export function dress(look, things = []) {
  const who = look.who, has = pack.head[who].parts, names = Object.keys(has);
  const on = (joint) => things.filter((t) => (t[1] === 'head') === joint);
  return {
    face: melt(who, look, names.filter((n) => n.startsWith('face.'))),
    body: melt(who, look, ['skin', 'top.' + (look.over ? 'under' : look.wears), ...(look.over ? ['over.jacket'] : []), 'trousers', 'shoes', 'hair.' + look.hair, ...(look.extras ?? []).map((x) => 'extra.' + x)], [...on(true), ...on(false)]),
  };
}
export const places = (who) => ({ ...PLACE[who], eye: pack.head[who].eye });
