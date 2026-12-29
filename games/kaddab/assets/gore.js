// What a bullet does: the head bursts into pieces, or it keeps a hole. Blood on the table, on the clothes and on the
// friends. Everything here is made by the page itself, there is nothing to load. Who does not want to see it turns the
// blood off in the menu, then there is only smoke and stars (fx.js).
import * as THREE from './three.js';
import { NOISE, V, clamp, cloud } from './folk.js';
import { TOP, WIDE } from './place.js';
import { CROWD } from './crowd.js';
import { pictures } from './fx.js';

// Every device has to see the same, so nobody rolls dice: it follows from who it is and which pull it was.
export const bursts = (look, pulls) => (look + pulls) % 3 !== 0;

const FALL = 8.2, DROPS = 380, LUMPS = 90, STAINS = 190, POOLS = 12, UP = V(0, 1, 0), M = new THREE.Matrix4(), S = V(), Q = new THREE.Quaternion(), P = V(), Z = V(0, 0, 1);
const dice = (seed) => { let x = (seed * 7919 + 13) | 0; return () => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ---- The shapes of blood ---- */

// Four pictures in one: three splashes and a pool. Thick places are darker, and they shine like something wet.
const CELL = 192;
let art;
export function splashes() {
  if (art) return art;
  const n = CELL * 2, h = new Float32Array(n * n), r = dice(5);
  const blob = (c, x, y, rad) => {
    const ox = (c & 1) * CELL, oy = (c >> 1) * CELL, far = Math.ceil(rad * 2);
    for (let v = Math.max(1, Math.floor(y - far)); v < Math.min(CELL - 1, y + far); v++) for (let u = Math.max(1, Math.floor(x - far)); u < Math.min(CELL - 1, x + far); u++) h[(oy + v) * n + ox + u] += Math.exp((-1.1 * ((u - x) ** 2 + (v - y) ** 2)) / (rad * rad));
  };
  const mid = CELL / 2, k = CELL / 256;
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < 7; i++) { const a = r() * 6.3, d = r() * 22 * k; blob(c, mid + Math.cos(a) * d, mid + Math.sin(a) * d, (14 + r() * 13) * k); }
    const rays = 12 + c * 3;
    for (let i = 0; i < rays; i++) {
      const a = ((i + r() * 0.8) / rays) * 6.283, long = (38 + r() ** 1.6 * 78) * k, thin = (3 + r() * 4) * k;
      for (let d = 14 * k; d < long; d += thin * 0.7) blob(c, mid + Math.cos(a) * d, mid + Math.sin(a) * d, thin * (1.25 - (0.75 * d) / long));
      if (r() < 0.75) blob(c, mid + Math.cos(a) * long, mid + Math.sin(a) * long, thin * (0.9 + r() * 0.8));
      if (r() < 0.5) { const d = Math.min(116 * k, long + (8 + r() * 16) * k); blob(c, mid + Math.cos(a) * d, mid + Math.sin(a) * d, thin * 0.6); }
    }
  }
  // a pool has bays and tongues, no pool is round
  const shore = (a) => (46 + 34 * cloud(Math.cos(a) * 1.7 + 11, Math.sin(a) * 1.7 + 11, 4) + 22 * (cloud(Math.cos(a) * 4 + 40, Math.sin(a) * 4 + 40, 9) - 0.5)) * k;
  for (let i = 0; i < 90; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 90) * shore(a); blob(3, mid + Math.cos(a) * d, mid + Math.sin(a) * d, 13 * k); }
  for (let i = 0; i < 9; i++) { const a = r() * 6.3, d = shore(a) + (14 + r() * 16) * k; blob(3, mid + Math.cos(a) * d, mid + Math.sin(a) * d, (4 + r() * 6) * k); }
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, high = (i) => Math.sqrt(clamp((h[i] - 0.3) / 0.7)), colour = new Uint8Array(n * n * 4), bend = new Uint8Array(n * n * 4), seen = new Uint8ClampedArray(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, a = step(0.27, 0.4, h[i]), z = high(i), l = x ? high(i - 1) : 0, e = x < n - 1 ? high(i + 1) : 0, u = y ? high(i - n) : 0, d = y < n - 1 ? high(i + n) : 0;
    let nx = (l - e) * 2.2, ny = (u - d) * 2.2; const m = Math.hypot(nx, ny, 1); ((nx /= m), (ny /= m));
    const thick = step(0.5, 1, z), j = i * 4;
    ((colour[j] = 122 - 34 * thick), (colour[j + 1] = 5 - 3 * thick), (colour[j + 2] = 5 - 3 * thick), (colour[j + 3] = a * 255));
    ((bend[j] = 128 + 127 * nx), (bend[j + 1] = 128 - 127 * ny), (bend[j + 2] = 128 + 127 / m), (bend[j + 3] = 255));
    const lit = 1.35, shine = Math.max(0, -0.55 * nx - 0.62 * ny + 0.56 / m) ** 26 * 190, dark = 1 - 0.5 * Math.max(0, 0.6 * nx + 0.7 * ny);
    ((seen[j] = colour[j] * dark * lit + shine), (seen[j + 1] = colour[j + 1] * dark + shine * 0.86), (seen[j + 2] = colour[j + 2] * dark + shine * 0.82), (seen[j + 3] = a * 244));
  }
  const texture = (data, space) => Object.assign(new THREE.DataTexture(data, n, n), { colorSpace: space, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
  const page = Object.assign(document.createElement('canvas'), { width: n, height: n });
  page.getContext('2d').putImageData(new ImageData(seen, n, n), 0, 0);
  return (art = { map: texture(colour, THREE.SRGBColorSpace), normal: texture(bend, THREE.NoColorSpace), page, cell: CELL });
}

/* ---- A head in pieces ---- */

const MEAT = 'float fibre_ = cloud( vRest * vec3( 130., 60., 130. ) ) * .5 + cloud( vRest * 290. ) * .3 + cloud( vRest * 620. ) * .2; vec3 meat_ = mix( vec3( .085, .003, .003 ), vec3( .30, .022, .018 ), smoothstep( .25, .8, fibre_ ) );';
function cut(o, hairy) { // outside like the character, inside meat
  const m = new THREE.MeshStandardMaterial({ roughness: 0.82, side: THREE.DoubleSide, envMapIntensity: 0.8, ...o });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade, raw; varying float vShade, vRaw; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade = shade; vRaw = raw; vRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vShade, vRaw; varying vec3 vRest; ${NOISE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${MEAT} float raw_ = smoothstep( .3, .55, ( gl_FrontFacing ? vRaw : ${hairy ? '.0' : '1.'} ) + ( cloud( vRest * 60. ) - .5 ) * .7 ); diffuseColor.rgb = mix( diffuseColor.rgb * mix( .55, 1., vShade ), meat_, raw_ );`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, .22 + .3 * fibre_, raw_ );');
  };
  m.customProgramCacheKey = () => `kd-cut-${!!hairy}`;
  return m;
}
// Takes the head of a person apart, once, when the person is loaded. People lose hat and moustache, animals burst.
export function pieces(man) {
  const { head, geos, maps } = man.data, H = man.k.head, beast = !!CROWD.find((c) => c.id === man.data.name)?.animal, on = new Set([H]), joint = man.at[H], list = [], roll = dice(head.moves.length + head.groups.skin.n);
  man.par.forEach((p, i) => on.has(p) && on.add(i));
  const mats = {};
  for (const g of ['skin', 'cloth', 'hat', 'hair']) {
    const geo = geos[g];
    if (!geo || (g === 'skin' && !beast)) continue;
    const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, uv = geo.attributes.uv.array, sh = geo.attributes.shade.array, si = geo.attributes.skinIndex.array, sw = geo.attributes.skinWeight.array, idx = geo.index.array, n = pos.length / 3;
    const mine = new Uint8Array(n);
    for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < 4; j++) if (on.has(si[i * 4 + j])) w += sw[i * 4 + j]; mine[i] = w > 127 ? 1 : 0; }
    const tris = [];
    for (let i = 0; i < idx.length; i += 3) if (mine[idx[i]] + mine[idx[i + 1]] + mine[idx[i + 2]] > 1) tris.push(i);
    if (tris.length < 8) continue;
    // points at the same place are one point
    const seen = new Map(), same = new Uint32Array(n);
    for (let i = 0; i < n; i++) { if (!mine[i]) { same[i] = i; continue; } const k = (Math.round((pos[i * 3] + 2) * 3e4) * 131072 + Math.round((pos[i * 3 + 1] + 1) * 3e4)) * 131072 + Math.round((pos[i * 3 + 2] + 2) * 3e4), f = seen.get(k); if (f === undefined) (seen.set(k, i), (same[i] = i)); else same[i] = f; }
    const mid = new Float32Array(tris.length * 3);
    tris.forEach((t, i) => { for (let c = 0; c < 3; c++) mid[i * 3 + c] = (pos[idx[t] * 3 + c] + pos[idx[t + 1] * 3 + c] + pos[idx[t + 2] * 3 + c]) / 3; });
    // Where the pieces begin: far away from each other. What hangs together in a hat stays together.
    const of = new Int16Array(tris.length);
    let count = g === 'skin' ? 13 : g === 'cloth' ? 3 : 1;
    if (g === 'hat') {
      const up = new Map(), root = (x) => { while (up.get(x) !== undefined && up.get(x) !== x) x = up.get(x); return x; };
      for (const t of tris) { const a = root(same[idx[t]]); for (const q of [1, 2]) { const b = root(same[idx[t + q]]); if (a !== b) up.set(b, a); } }
      const parts = new Map(); tris.forEach((t, i) => { const a = root(same[idx[t]]); parts.has(a) ? parts.get(a).push(i) : parts.set(a, [i]); });
      const big = [...parts.values()].sort((a, b) => b.length - a.length), where = (l) => { const c = [0, 0, 0]; for (const i of l) for (let q = 0; q < 3; q++) c[q] += mid[i * 3 + q] / l.length; return c; }, main = big.slice(0, 5).map(where);
      big.forEach((l, i) => { let to = i; if (i >= 5) { const c = where(l); to = main.reduce((b, m, j) => (Math.hypot(m[0] - c[0], m[1] - c[1], m[2] - c[2]) < Math.hypot(main[b][0] - c[0], main[b][1] - c[1], main[b][2] - c[2]) ? j : b), 0); } for (const q of l) of[q] = to; });
      count = Math.min(5, big.length);
    } else if (count > 1) {
      const seeds = [Math.floor(roll() * tris.length)], d = new Float32Array(tris.length).fill(9);
      const far = (i, s) => { const x = mid[i * 3] - mid[s * 3], y = mid[i * 3 + 1] - mid[s * 3 + 1], z = mid[i * 3 + 2] - mid[s * 3 + 2]; return Math.sqrt(x * x + y * y + z * z) + 0.016 * cloud(mid[i * 3] * 48, mid[i * 3 + 1] * 48, mid[i * 3 + 2] * 48); };
      for (let s = 0; s < count; s++) { let next = 0, most = 0; for (let i = 0; i < tris.length; i++) { const x = far(i, seeds[s]); if (x < d[i]) ((d[i] = x), (of[i] = s)); const y = d[i] * (0.75 + 0.5 * cloud(i * 0.37, s, 2)); if (y > most) ((most = y), (next = i)); } seeds.push(next); }
    }
    // which points lie on an edge between two pieces
    const owner = new Int16Array(n).fill(-1);
    tris.forEach((t, i) => { for (const q of [0, 1, 2]) { const v = same[idx[t + q]]; owner[v] = owner[v] === -1 || owner[v] === of[i] ? of[i] : -2; } });
    mats[g] = g === 'hair' ? cut({ map: maps.hair, color: 0xcfc4ba, alphaTest: 0.35 }, true) : cut(g === 'skin' ? { map: maps.skin, normalMap: maps.skinN, normalScale: new THREE.Vector2(0.75, -0.75) } : { map: maps.cloth, normalMap: maps.clothN, normalScale: new THREE.Vector2(1, -1) });
    const thick = g === 'skin' ? 0.013 : 0;
    for (let c = 0; c < count; c++) {
      const my = tris.filter((_, i) => of[i] === c);
      if (my.length < 6) continue;
      const at = new Map(), A = { p: [], n: [], u: [], s: [], r: [] }, I = [], centre = [0, 0, 0], lo = [9, 9, 9], hi = [-9, -9, -9];
      for (const t of my) for (const q of [0, 1, 2]) { const v = idx[t + q]; for (let x = 0; x < 3; x++) ((lo[x] = Math.min(lo[x], pos[v * 3 + x])), (hi[x] = Math.max(hi[x], pos[v * 3 + x]))); }
      for (let x = 0; x < 3; x++) centre[x] = (lo[x] + hi[x]) / 2;
      const put = (v, inner) => {
        const k = v * 2 + (inner ? 1 : 0), f = at.get(k);
        if (f !== undefined) return f;
        const i = A.s.length, deep = inner ? thick : 0;
        for (let x = 0; x < 3; x++) (A.p.push(pos[v * 3 + x] - centre[x] - (nor[v * 3 + x] / 127) * deep), A.n.push(((inner ? -1 : 1) * nor[v * 3 + x]) / 127));
        (A.u.push(uv[v * 2] / 65535, uv[v * 2 + 1] / 65535), A.s.push(sh[v] / 255), A.r.push(inner ? 1 : owner[same[v]] === -2 || !mine[v] ? 0.62 : 0), at.set(k, i));
        return i;
      };
      const edges = new Map();
      for (const t of my) {
        const v = [idx[t], idx[t + 1], idx[t + 2]];
        I.push(put(v[0]), put(v[1]), put(v[2]));
        if (!thick) continue;
        I.push(put(v[0], 1), put(v[2], 1), put(v[1], 1));
        for (const q of [0, 1, 2]) { const a = v[q], b = v[(q + 1) % 3], k = Math.min(same[a], same[b]) * 65536 + Math.max(same[a], same[b]); edges.has(k) ? edges.set(k, null) : edges.set(k, [a, b]); }
      }
      for (const e of edges.values()) if (e) { const [a, b] = e; I.push(put(a), put(a, 1), put(b), put(b), put(a, 1), put(b, 1)); }
      const q = new THREE.BufferGeometry();
      for (const [name, l, k] of [['position', A.p, 3], ['normal', A.n, 3], ['uv', A.u, 2], ['shade', A.s, 1], ['raw', A.r, 1]]) q.setAttribute(name, new THREE.BufferAttribute(new Float32Array(l), k));
      q.setIndex(new THREE.BufferAttribute(A.s.length > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
      const mesh = new THREE.Mesh(q, mats[g]), few = [], every = Math.max(1, Math.floor(A.s.length / 26));
      ((mesh.castShadow = mesh.receiveShadow = true), (mesh.frustumCulled = false));
      for (let i = 0; i < A.s.length; i += every) few.push(V(A.p[i * 3], A.p[i * 3 + 1], A.p[i * 3 + 2]));
      list.push({ mesh, few, from: V(...centre).sub(joint), soft: g !== 'skin', size: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), hat: g === 'hat' });
    }
  }
  if (beast) for (const e of man.eyes) {
    const r = head.eyes.r, mesh = new THREE.Mesh(e.geometry, e.material), back = new THREE.Mesh(lump(), wet());
    (back.scale.setScalar(r * 0.93), back.position.set(0, 0, -r * 0.2), mesh.add(back), (mesh.castShadow = true));
    list.push({ mesh, few: Array.from({ length: 14 }, (_, i) => V(Math.sin(i * 2.4) * Math.sqrt(1 - ((i + 0.5) / 7 - 1) ** 2), (i + 0.5) / 7 - 1, Math.cos(i * 2.4) * Math.sqrt(1 - ((i + 0.5) / 7 - 1) ** 2)).multiplyScalar(r)), from: e.position.clone(), soft: false, size: r * 2, eye: true });
  }
  // what is left on the neck
  let wide = 0, many = 0; const skin = geos.skin, sp = skin.attributes.position.array, i4 = skin.attributes.skinIndex.array, w4 = skin.attributes.skinWeight.array;
  for (let i = 0; i < sp.length / 3; i++) { let w = 0; for (let j = 0; j < 4; j++) if (on.has(i4[i * 4 + j])) w += w4[i * 4 + j]; if (w > 40 && w < 200) ((wide += Math.hypot(sp[i * 3] - joint.x, sp[i * 3 + 2] - joint.z)), many++); }
  const r = clamp(many ? wide / many : 0.05, 0.036, 0.085), stump = new THREE.Group(), meat = new THREE.Mesh(torn(), raw()), bone = new THREE.Mesh(lump(), wet(0xb9a27c));
  (meat.scale.set(r * 1.1, r * 0.8, r * 1.1), bone.scale.set(r * 0.24, r * 0.36, r * 0.24), bone.position.set(0, r * 0.02, -r * 0.18), stump.add(meat, bone), (stump.visible = false), (meat.castShadow = true));
  stump.position.copy(joint).sub(man.at[man.k.neck_01]);
  man.bones[man.k.neck_01].add(stump);
  return { list, stump, beast, wide: r };
}

let ball;
const lump = () => {
  if (ball) return ball;
  ball = new THREE.SphereGeometry(1, 14, 11);
  const p = ball.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.55 * cloud(x * 1.7 + 9, y * 1.7 + 9, z * 1.7 + 9) + 0.16 * (cloud(x * 5 + 20, y * 5 + 20, z * 5 + 20) - 0.5); p.setXYZ(i, x * k, y * k, z * k); }
  ball.computeVertexNormals();
  return ball;
};
// A torn neck: ragged flaps all around, and a wet hollow in the middle.
let neck;
const torn = () => {
  if (neck) return neck;
  const N = 40, rows = [[1.02, -0.95], [1.06, -0.5], [1.1, -0.1], [1.12, 0.3], [0.9, 0.22], [0.76, -0.06], [0.52, -0.2], [0.26, -0.14], [0, -0.16]], p = [], c = [], I = [];
  rows.forEach(([q, y], j) => {
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), rag = cloud(x * 3.4 + 8, 3, z * 3.4 + 8) * 0.75 + cloud(x * 8 + 30, 5, z * 8 + 30) * 0.5 - 0.55, up = j === 3 ? rag * 1.15 : j === 2 || j === 4 ? rag * 0.5 : 0, out = j === 3 ? rag * 0.35 : 0, n = (cloud(x * q * 5 + 3, y * 6 + 3, z * q * 5 + 3) - 0.5) * (j > 3 ? 0.34 : 0.1);
      p.push(x * (q + out + (j < 7 ? n * 0.5 : 0)), y + up + n, z * (q + out + (j < 7 ? n * 0.5 : 0)));
      const k = j < 4 ? 0.6 + n * 1.5 : 0.85 + n * 1.2, d = j > 5 ? 0.45 : 1;
      c.push(1.5 * k * d, 1.4 * k * d, 1.4 * k * d);
      if (j && i < N) { const u = (j - 1) * (N + 1) + i, v = j * (N + 1) + i; I.push(u, v, u + 1, u + 1, v, v + 1); }
    }
  });
  neck = new THREE.BufferGeometry();
  (neck.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), neck.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)), neck.setIndex(I), neck.computeVertexNormals());
  return neck;
};
let rawMat;
const raw = () => {
  if (rawMat) return rawMat;
  rawMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 0.9 });
  rawMat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position * .07;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRest; ${NOISE}`).replace('#include <color_fragment>', `${MEAT} diffuseColor.rgb = meat_ * vColor;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = .2 + .55 * fibre_;');
  };
  rawMat.customProgramCacheKey = () => 'kd-raw';
  return rawMat;
};
const wets = {};
const wet = (colour = 0x7c0a08) => (wets[colour] ??= new THREE.MeshStandardMaterial({ color: colour, roughness: 0.2, envMapIntensity: 1.1 }));

/* ---- Everything that flies and lies about ---- */

export class Gore {
  constructor(scene) {
    ((this.scene = scene), (this.shots = []), (this.drops = []), (this.lumps = []), (this.parts = []), (this.next = 0), (this.pools = []), (this.much = 1));
    this.r = Math.random;
  }
  // Makes the shapes. Gives a group with one of each kind, so the graphics card can get ready before it is needed.
  ready() {
    if (this.group) return this.group;
    const { map, normal } = splashes(), g = (this.group = new THREE.Group()), many = (geo, mat, n, colours) => { const m = new THREE.InstancedMesh(geo, mat, n); ((m.count = 0), (m.frustumCulled = false)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (colours) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); g.add(m); return m; };
    this.dropMesh = many(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshStandardMaterial({ color: 0x7a0404, roughness: 0.2, emissive: 0x140000 }), DROPS);
    this.lumpMesh = many(lump(), new THREE.MeshStandardMaterial({ roughness: 0.22, envMapIntensity: 1.1 }), LUMPS, true);
    this.lumpMesh.castShadow = true;
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), film = new THREE.MeshStandardMaterial({ map, normalMap: normal, normalScale: new THREE.Vector2(0.8, 0.8), transparent: true, depthWrite: false, roughness: 0.14, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    film.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vMapUv * .5 + cell; vNormalMapUv = vNormalMapUv * .5 + cell;'); };
    film.customProgramCacheKey = () => 'kd-blood';
    this.film = many(flat, film, STAINS + POOLS);
    this.cells = new THREE.InstancedBufferAttribute(new Float32Array((STAINS + POOLS) * 2), 2);
    flat.setAttribute('cell', this.cells);
    ((this.film.receiveShadow = true), (this.film.renderOrder = 1));
    this.mist = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pictures().cloud, color: 0xe02a22, transparent: true, depthWrite: false })); s.visible = false; g.add(s); return s; });
    for (const m of [this.dropMesh, this.lumpMesh, this.film]) (m.setMatrixAt(0, M.makeScale(0.0001, 0.0001, 0.0001)), (m.count = 1));
    this.scene.add(g);
    return g;
  }
  clean() {
    for (const x of this.parts) this.scene.remove(x.mesh);
    ((this.shots = []), (this.drops = []), (this.lumps = []), (this.parts = []), (this.pools = []), (this.next = 0));
    if (!this.group) return;
    for (const m of [this.dropMesh, this.lumpMesh, this.film]) m.count = 0;
    for (const s of this.mist) s.visible = false;
    this.fog = null;
  }
  // man: the person, broken: its pieces, muzzle: where the gun is, burst: does the head go?, seen: is that me? late: I came later,
  // it has happened already.
  shoot({ actor, broken, muzzle, burst, seed, me = false, late = false, others = [] }) {
    this.ready();
    this.r = dice(seed);
    const { man } = actor, bone = man.bones[man.k.head], joint = late ? actor.group.localToWorld(man.at[man.k.head].clone()) : bone.getWorldPosition(V()), turn = late ? actor.group.getWorldQuaternion(new THREE.Quaternion()) : bone.getWorldQuaternion(new THREE.Quaternion());
    const mid = joint.clone().add(V(0, 0.1, 0.03).applyQuaternion(turn)), away = late ? V(1, 0, 0).applyQuaternion(turn) : mid.clone().sub(muzzle).setY(0).normalize();
    const s = { actor, broken, burst, me, joint, turn, mid, away, t: 0, done: false, leak: 0, others };
    this.shots.push(s);
    if (late) for (let i = 0; i < 100; i++) this.tick(1 / 30);
    return s;
  }
  #splash(from, dir, n, { wide = 0.6, fast = [1, 3.6], up = 0.8, size = [0.0028, 0.0085] } = {}) {
    const r = this.r;
    for (let i = 0; i < n * this.much; i++) {
      if (this.drops.length >= DROPS) return;
      const a = r() * 6.283, b = Math.acos(1 - r() * (1 - Math.cos(wide * Math.PI))), v = V(Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)).applyQuaternion(Q.setFromUnitVectors(Z, dir)).multiplyScalar(fast[0] + (fast[1] - fast[0]) * r() ** 1.5);
      v.y += up * r();
      this.drops.push({ p: from.clone().addScaledVector(v, 0.012), v, r: size[0] + (size[1] - size[0]) * r() ** 2.2 });
    }
  }
  #meat(from, dir, n, size = [0.007, 0.019], fast = 2.2) {
    const r = this.r;
    for (let i = 0; i < n; i++) {
      if (this.lumps.length >= LUMPS) return;
      const a = r() * 6.283, y = r() * 1.5 - 0.35, v = V(Math.cos(a), y, Math.sin(a)).multiplyScalar(fast * (0.35 + 0.65 * r())).addScaledVector(dir, 0.9), k = r(), z = size[0] + (size[1] - size[0]) * r() ** 1.5;
      this.lumps.push({ p: from.clone().addScaledVector(v, 0.015), v, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), w: V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(26), s: V(z * (0.8 + r() * 0.8), z * (0.6 + r() * 0.4), z), c: k < 0.14 ? [0.62, 0.5, 0.33] : k < 0.5 ? [0.36, 0.03, 0.025] : [0.17, 0.006, 0.006], low: z * 0.62 });
    }
  }
  #go(s) {
    const { actor, broken, burst, joint, turn, mid, away } = s, r = this.r, man = actor.man;
    s.done = true;
    const inward = V(-joint.x, 0, -joint.z).normalize(); // most of it comes down on the table
    for (const [o, near] of s.others) o.man.look.spray.value = Math.max(o.man.look.spray.value, near);
    const throwOut = (x, dir, fast) => {
      const mesh = x.mesh, p = joint.clone().add(x.from.clone().applyQuaternion(turn)), v = dir.multiplyScalar(fast * (0.75 + 0.5 * r()));
      (mesh.position.copy(p), mesh.quaternion.copy(turn), mesh.scale.setScalar(1), (mesh.visible = true), this.scene.add(mesh));
      this.parts.push({ mesh, few: x.few, v, w: V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(x.eye ? 14 : 17 * (0.4 + r())), soft: x.soft, rest: 0, size: x.size, eye: x.eye, bled: x.soft ? 9 : 0 });
    };
    if (burst) {
      for (const x of broken.list) { const d = x.from.clone().add(V(0, -0.08, -0.02)).applyQuaternion(turn).normalize(); d.addScaledVector(away, 0.4).addScaledVector(inward, 0.62); d.y += x.hat ? 1.5 : 0.65; throwOut(x, d, x.hat ? 1.7 : x.eye ? 2 : 1.55); }
      this.#splash(mid, UP, 170, { wide: 0.72, fast: [0.6, 4.2], up: 1.2, size: [0.0035, 0.015] });
      this.#splash(mid, away, 34, { wide: 0.22, fast: [2, 5], up: 1, size: [0.003, 0.009] });
      this.#meat(mid, away, broken.beast ? 26 : 40);
      this.#fog(mid, 16, 0.5);
    } else {
      for (const x of broken.list) if (x.hat) throwOut(x, away.clone().add(V(0, 1.1, 0)), 1.3);
      const out = mid.clone().addScaledVector(away, 0.09);
      this.#splash(out, away, 84, { wide: 0.17, fast: [0.8, 5], up: 0.9, size: [0.003, 0.011] });
      this.#splash(mid.clone().addScaledVector(away, -0.1), away.clone().negate(), 16, { wide: 0.3, fast: [0.5, 2], size: [0.002, 0.005] });
      this.#meat(out, away.clone().multiplyScalar(1.6), 9, [0.005, 0.012], 1.3);
      this.#fog(out, 9, 0.34);
    }
  }
  #fog(at, n, wide) { this.fog = { at: at.clone(), n, wide, t: 0 }; }
  // A stain on the table. long: how far it is stretched along `dir`.
  #stain(x, z, size, cell, dir = 0, long = 1) {
    const room = WIDE - 0.012 - Math.hypot(x, z);
    if (room < size * 0.42) { if (room < 0.004) return; size = room * 2; long = 1; }
    const i = POOLS + (this.next++ % STAINS);
    this.film.count = Math.max(this.film.count, i + 1);
    this.#lay(i, x, z, size, size * long, dir, cell);
  }
  #lay(i, x, z, a, b, dir, cell) {
    this.film.setMatrixAt(i, M.compose(P.set(x, TOP + 0.0006 + i * 2e-6, z), Q.setFromAxisAngle(UP, dir), S.set(a, 1, b)));
    this.cells.setXY(i, (cell & 1) * 0.5, (cell >> 1) * 0.5);
    this.cells.needsUpdate = this.film.instanceMatrix.needsUpdate = true;
  }
  tick(dt) {
    if (!this.shots.length && !this.parts.length) return;
    dt = Math.min(dt, 0.05);
    const r = this.r;
    for (const s of this.shots) {
      const was = s.t;
      s.t += dt;
      if (!s.done && s.t >= (s.burst ? 0.05 : 0)) this.#go(s);
      if (!s.done) continue;
      // It comes out of the neck like from a broken pipe, with every beat of the heart, and gets weaker.
      const { stump } = s.broken, neck = stump.getWorldPosition(V()), top = V(0, 1, 0).applyQuaternion(stump.getWorldQuaternion(Q));
      if (s.me) neck.copy(s.joint);
      const last = s.burst ? 2.5 : 1.3;
      if (s.t < last) {
        const beat = Math.max(0, Math.sin(s.t * 10.5 + 0.7)) ** 0.7, k = 1 - s.t / last;
        s.leak += dt * (s.burst ? 210 : 60) * beat * (0.35 + 0.65 * k);
        const n = Math.floor(s.leak);
        s.leak -= n;
        if (n) s.burst ? this.#splash(neck, top, n, { wide: 0.055, fast: [1.5 * k + 0.4, 2.7 * k + 0.6], up: 0.1, size: [0.005, 0.0135] }) : this.#splash(s.actor.man.bones[s.actor.man.k.head].getWorldPosition(V()).addScaledVector(s.away, -0.1).add(V(0, 0.07, 0)), s.away.clone().negate(), n, { wide: 0.1, fast: [0.3, 1.2 * k + 0.3], up: 0, size: [0.004, 0.009] });
      }
      // A pool grows where the neck, or the head, lies.
      if (s.t > 0.75) {
        if (!s.pool) {
          const at = s.burst || s.me ? neck : s.actor.head(), d = Math.hypot(at.x, at.z), most = WIDE - 0.27, k = Math.min(1, most / d);
          s.pool = [[at.x * k, at.z * k, s.burst ? 0.68 : 0.6, r() * 6], [at.x * k * 0.7 + (r() - 0.5) * 0.24, at.z * k * 0.7 + (r() - 0.5) * 0.24, s.burst ? 0.42 : 0.32, r() * 6]].map((p) => ({ p, i: this.pools.push(p) - 1 })).filter((x) => x.i < POOLS);
          this.film.count = Math.max(this.film.count, POOLS);
        }
        if (was < 4.5) { const e = 1 - (1 - clamp((s.t - 0.75) / 3.6)) ** 2.6; for (const { p: [x, z, big, dir], i } of s.pool) this.#lay(i, x, z, big * e, big * e * 0.86, dir, 3); }
      }
    }
    // drops
    let n = 0;
    this.drops = this.drops.filter((d) => {
      d.v.y -= FALL * dt;
      d.v.multiplyScalar(1 - 0.5 * dt);
      const y = d.p.y;
      d.p.addScaledVector(d.v, dt);
      if (d.p.y <= TOP && y > TOP - 0.02 && Math.hypot(d.p.x, d.p.z) < WIDE) {
        const flat = Math.hypot(d.v.x, d.v.z), big = d.r > 0.0058;
        this.#stain(d.p.x, d.p.z, d.r * (big ? 11 + r() * 8 : 5 + r() * 3), big ? Math.floor(r() * 3) : 3, Math.atan2(d.v.x, d.v.z), 1 + Math.min(1.5, flat * 0.32));
        return false;
      }
      if (d.p.y < 0) return false;
      const fast = d.v.length();
      this.dropMesh.setMatrixAt(n++, M.compose(d.p, Q.setFromUnitVectors(Z, P.copy(d.v).divideScalar(fast || 1)), S.set(d.r, d.r, d.r * (1 + Math.min(3.2, fast * 0.75)))));
      return true;
    });
    ((this.dropMesh.count = n), (this.dropMesh.instanceMatrix.needsUpdate = true));
    // lumps and pieces: they bounce once or twice and stay
    const spin = (q, w, h) => { const a = w.length() * h; if (a > 1e-5) q.premultiply(Q.setFromAxisAngle(P.copy(w).normalize(), a)); };
    const hit = (x, p, low) => {
      if (low < TOP - 0.06 || low >= TOP || Math.hypot(p.x, p.z) > WIDE) return false;
      p.y += TOP - low;
      const speed = -x.v.y;
      if (speed > 0.5) this.#stain(p.x, p.z, (x.size ?? x.low * 3) * (0.55 + 0.5 * r()), Math.floor(r() * 3), r() * 6);
      x.v.y = speed > 0.55 ? speed * (x.eye ? 0.42 : 0.24) : 0;
      const d = Math.hypot(p.x, p.z) || 1; // nothing stays in the middle, there are the cards
      const push = d < 0.36 ? 0.9 : 0;
      ((x.v.x = x.v.x * 0.62 + (p.x / d) * push), (x.v.z = x.v.z * 0.62 + (p.z / d) * push));
      x.w.multiplyScalar(0.5);
      return true;
    };
    n = 0;
    let moved = false;
    this.lumps = this.lumps.filter((x) => {
      if (!x.still) {
        moved = true;
        ((x.v.y -= FALL * dt), x.p.addScaledVector(x.v, dt), spin(x.q, x.w, dt));
        if (hit(x, x.p, x.p.y - x.low) && Math.hypot(x.v.x, x.v.z) < 0.06 && x.v.y === 0) x.still = true;
        if (x.p.y < 0.2) return false;
      }
      return true;
    });
    if (moved || this.lumpMesh.count !== this.lumps.length) {
      for (const x of this.lumps) (this.lumpMesh.setMatrixAt(n, M.compose(x.p, x.q, x.s)), this.lumpMesh.instanceColor.setXYZ(n++, ...x.c));
      ((this.lumpMesh.count = n), (this.lumpMesh.instanceMatrix.needsUpdate = this.lumpMesh.instanceColor.needsUpdate = true));
    }
    this.parts = this.parts.filter((x) => {
      if (x.rest > 0.25) return true;
      const m = x.mesh;
      ((x.v.y -= FALL * dt), m.position.addScaledVector(x.v, dt), spin(m.quaternion, x.w, dt));
      let low = 9, foot = null;
      for (const f of x.few) { const y = P.copy(f).applyQuaternion(m.quaternion).y; if (y < low) ((low = y), (foot = V(P.x, P.y, P.z))); }
      if (hit(x, m.position, m.position.y + low)) {
        // It tips over to its flat side: away from the point on which it stands.
        x.w.add(V(foot.z, 0, -foot.x).multiplyScalar(-9 * dt * 60 * 0.12 / (0.02 + x.size)));
        x.w.clampLength(0, 9);
        x.rest = x.v.y === 0 && Math.hypot(x.v.x, x.v.z) < 0.09 ? x.rest + dt : 0;
      } else x.rest = 0;
      if (x.bled < 8 && r() < dt * 26) (x.bled++, this.drops.length < DROPS && this.drops.push({ p: m.position.clone(), v: x.v.clone().multiplyScalar(0.4), r: 0.003 + 0.004 * r() }));
      if (m.position.y < 0.15) return (this.scene.remove(m), false);
      return true;
    });
    if (this.fog) {
      const f = this.fog, t = (f.t += dt);
      this.mist.forEach((q, i) => {
        const k = clamp((t - i * 0.004) / 0.75), e = 1 - (1 - k) ** 3, a = i * 2.4, h = ((i * 0.61) % 1) * 2 - 0.7;
        q.visible = i < f.n && k > 0 && k < 1;
        if (!q.visible) return;
        q.position.copy(f.at).add(P.set(Math.sin(a) * e * f.wide * 0.6, (h * 0.42 * e - 0.35 * k * k) * f.wide, Math.cos(a) * e * f.wide * 0.6));
        q.scale.setScalar(0.12 + f.wide * 0.95 * e);
        ((q.material.rotation = a + t), (q.material.opacity = (1 - k) ** 1.2));
      });
      if (t > 1) this.fog = null;
    }
  }
}
