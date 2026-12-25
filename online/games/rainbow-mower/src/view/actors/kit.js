// Modelling helpers for characters, machines and props: soft shapes with few triangles. No DOM.
// Every helper adds one mesh to a group. bakeRig() or flatten() melts them together, so meshes cost nothing at runtime.
//   to: group, tint: '#rrggbb', at: [x, y, z], options: { turn: [x, y, z] radians, scale, ink: outline metres (0 none), mask: true = takes the colour of the instance }
import * as THREE from 'three';

const shapes = new Map(), paints = new Map();
const shape = (key, make) => shapes.get(key) ?? (shapes.set(key, make()), shapes.get(key));
/** Never rendered, it only carries the colour to the baker. */
const paint = (tint) => paints.get(tint) ?? (paints.set(tint, new THREE.MeshBasicMaterial({ color: tint })), paints.get(tint));

export function put(to, geometry, tint, at = [0, 0, 0], { turn, scale, ink, mask } = {}) {
  const m = new THREE.Mesh(geometry, paint(tint));
  m.position.set(at[0], at[1], at[2]);
  if (turn) m.rotation.set(turn[0], turn[1], turn[2]);
  if (typeof scale === 'number') m.scale.setScalar(scale);
  else if (scale) m.scale.set(scale[0], scale[1], scale[2]);
  if (ink !== undefined) m.userData.outline = ink;
  if (mask) m.userData.tint = true;
  to.add(m);
  return m;
}
/** A group that may move later. */
export function bone(to, name, at = [0, 0, 0], turn) {
  const g = new THREE.Group();
  g.position.set(at[0], at[1], at[2]);
  if (turn) g.rotation.set(turn[0], turn[1], turn[2]);
  if (name) g.userData.bone = name;
  to.add(g);
  return g;
}
export const group = (to, at, turn, scale = 1) => { const g = bone(to, '', at, turn); g.scale.setScalar(scale); return g; };

const SPHERES = { '-1': [5, 3], 0: [7, 4], 1: [9, 6], 2: [13, 8] };
/** Ball or egg. r: radius or [rx, ry, rz]. q: -1 to 2, how round (20, 42, 90, 182 triangles) */
export const ball = (to, tint, at, r, o = {}) => put(to, shape('ball' + (o.q ?? 1), () => new THREE.SphereGeometry(1, ...SPHERES[o.q ?? 1])), tint, at, { ...o, scale: typeof r === 'number' ? r : r });
/** Upper half of a ball, open below. part: 0.5 = half */
export const dome = (to, tint, at, r, o = {}) => put(to, shape('dome' + [o.seg ?? 11, o.part ?? 0.5, o.rows ?? 3], () => new THREE.SphereGeometry(1, o.seg ?? 11, o.rows ?? 3, 0, Math.PI * 2, 0, Math.PI * (o.part ?? 0.5))), tint, at, { ...o, scale: r });
/** Flat round lens that looks along +z: eyes, buttons, lamps. */
export const lens = (to, tint, at, r, o = {}) => put(to, shape('lens' + (o.seg ?? 9), () => disc(o.seg ?? 9)), tint, at, { ink: 0, ...o, scale: typeof r === 'number' ? [r, r, r * 0.5] : r });
/** A shallow bowl: a fan of `seg` triangles with bulging normals. */
function disc(seg) {
  const position = [0, 0, 1], normal = [0, 0, 1], index = [], g = new THREE.BufferGeometry();
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
    position.push(x, y, 0);
    normal.push(x * 0.6, y * 0.6, 0.8);
    index.push(0, 1 + i, 1 + ((i + 1) % seg));
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}
/** Cylinder or cone frustum, axis y. size: [top radius, bottom radius, height] */
export const cyl = (to, tint, at, [a, b, h], o = {}) => put(to, shape('cyl' + [a, b, h, o.seg ?? 9, o.open], () => new THREE.CylinderGeometry(a, b, h, o.seg ?? 9, 1, !!o.open)), tint, at, o);
/** Round bar from one point to another. r: radius or [start, end] */
export function bar(to, tint, from, end, r, o = {}) {
  const a = new THREE.Vector3(...from), d = new THREE.Vector3(...end).sub(a), l = d.length(), [r0, r1] = typeof r === 'number' ? [r, r] : r;
  const m = put(to, shape('bar' + [r0, r1, l.toFixed(3), o.seg ?? 5, o.caps ?? 1], () => new THREE.CylinderGeometry(r1, r0, l, o.seg ?? 5, 1, o.caps === 0)), tint, [0, 0, 0], o);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
/** Capsule, axis y. */
export const pill = (to, tint, at, [r, len], o = {}) => put(to, shape('pill' + [r, len, o.seg ?? 8], () => new THREE.CapsuleGeometry(r, len, 3, o.seg ?? 8)), tint, at, o);
/** Box with cut edges: 44 triangles, flat faces and soft corners. */
export const box = (to, tint, at, [w, h, d], o = {}) => put(to, shape('box' + [w, h, d, o.cut], () => cutBox(w, h, d, o.cut ?? Math.min(w, h, d) * 0.28)), tint, at, o);
/** Plain box: 12 triangles, for tiny things. */
export const brick = (to, tint, at, size, o = {}) => put(to, shape('brick', () => new THREE.BoxGeometry(1, 1, 1)), tint, at, { ink: 0, ...o, scale: size });
/** Turned shape. points: [[radius, y], ...] from bottom to top */
export const lathe = (to, tint, at, points, o = {}) => put(to, shape('lathe' + points + (o.seg ?? 12) + (o.from ?? 0) + (o.arc ?? ''), () => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(Math.max(x, 0.0001), y)), o.seg ?? 12, o.from ?? 0, o.arc ?? Math.PI * 2)), tint, at, o);
/** Ring around y. size: [radius, thickness] */
export const ring = (to, tint, at, [R, r], o = {}) => put(to, shape('ring' + [R, r, o.seg ?? 11, o.sides ?? 4, o.arc], () => new THREE.TorusGeometry(R, r, o.sides ?? 4, o.seg ?? 11, o.arc ?? Math.PI * 2).rotateX(Math.PI / 2)), tint, at, o);
export const cone = (to, tint, at, r, h, o = {}) => put(to, shape('cone' + [r, h, o.seg ?? 7], () => new THREE.ConeGeometry(r, h, o.seg ?? 7, 1)), tint, at, o);
/** Bent horn, tail or tusk along points with radius from r0 to 0. */
export function horn(to, tint, points, r0, o = {}) {
  const geometry = shape('horn' + points + r0 + (o.end ?? 0) + (o.sides ?? 5) + (o.seg ?? 4), () => {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg = o.seg ?? 4, sides = o.sides ?? 5, g = new THREE.TubeGeometry(path, seg, 1, sides, false), p = g.attributes.position, n = g.attributes.normal, c = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      path.getPointAt(i / seg, c);
      const r = r0 + ((o.end ?? 0.008) - r0) * (i / seg) ** (o.curve ?? 1);
      for (let k = 0; k <= sides; k++) { const j = i * (sides + 1) + k; p.setXYZ(j, c.x + n.getX(j) * r, c.y + n.getY(j) * r, c.z + n.getZ(j) * r); }
    }
    return g;
  });
  return put(to, geometry, tint, [0, 0, 0], o);
}
/** Cut-out with thickness, looks along +z. points: [[x, y], ...] */
export const slab = (to, tint, at, points, depth, o = {}) => put(to, shape('slab' + points + '/' + depth, () => cutOut(points, depth)), tint, at, o);

function cutBox(w, h, d, cut) {
  const X = w / 2, Y = h / 2, Z = d / 2, c = Math.min(cut, X * 0.98, Y * 0.98, Z * 0.98), position = [], normal = [], index = [], id = {};
  // Three vertices per corner, one for each face it touches.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1])
    for (const axis of [0, 1, 2]) {
      id[[sx, sy, sz, axis]] = position.length / 3;
      position.push(sx * (axis === 0 ? X : X - c), sy * (axis === 1 ? Y : Y - c), sz * (axis === 2 ? Z : Z - c));
      const n = [sx * 0.32, sy * 0.32, sz * 0.32];
      n[axis] = [sx, sy, sz][axis];
      const l = Math.hypot(...n);
      normal.push(n[0] / l, n[1] / l, n[2] / l);
    }
  const v = (i) => new THREE.Vector3(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]);
  const face = (...q) => {
    // Turn every polygon so that it looks away from the middle.
    const a = v(q[0]), b = v(q[1]), e = v(q[2]), n = b.clone().sub(a).cross(e.clone().sub(a)), out = a.clone().add(b).add(e).dot(n) > 0;
    for (let i = 1; i + 1 < q.length; i++) out ? index.push(q[0], q[i], q[i + 1]) : index.push(q[0], q[i + 1], q[i]);
  };
  const S = [-1, 1];
  for (const axis of [0, 1, 2]) {
    const at = (s, a, b) => { const k = [0, 0, 0]; k[axis] = s; k[(axis + 1) % 3] = a; k[(axis + 2) % 3] = b; return k; };
    for (const s of S) face(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => id[[...at(s, a, b), axis]]));
    // Edges along `axis` join the two other faces.
    const p = (axis + 1) % 3, q = (axis + 2) % 3;
    for (const a of S) for (const b of S) face(id[[...at(-1, a, b), p]], id[[...at(1, a, b), p]], id[[...at(1, a, b), q]], id[[...at(-1, a, b), q]]);
  }
  for (const x of S) for (const y of S) for (const z of S) face(id[[x, y, z, 0]], id[[x, y, z, 1]], id[[x, y, z, 2]]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}
function cutOut(points, depth) {
  const list = points.map(([x, y]) => new THREE.Vector2(x, y));
  if (THREE.ShapeUtils.isClockWise(list)) list.reverse();
  const position = [], normal = [], index = [], z = depth / 2;
  for (const s of [1, -1]) for (const p of list) (position.push(p.x, p.y, s * z), normal.push(0, 0, s));
  const n = list.length;
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(list, [])) index.push(a, b, c, n + a, n + c, n + b);
  for (let i = 0; i < n; i++) {
    const p = list[i], q = list[(i + 1) % n], l = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = (q.y - p.y) / l, ny = -(q.x - p.x) / l, k = position.length / 3;
    position.push(p.x, p.y, z, q.x, q.y, z, q.x, q.y, -z, p.x, p.y, -z);
    for (let j = 0; j < 4; j++) normal.push(nx, ny, 0);
    index.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}
/** Points of a star for slab(). */
export const starPoints = (n, R, r, turn = Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = turn + (i * Math.PI) / n, k = i % 2 ? r : R; return [Math.cos(a) * k, Math.sin(a) * k]; });

// ---- colours

/** '#rrggbb' mixed with another one. */
export function mix(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  let out = 0;
  for (const s of [16, 8, 0]) out |= Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k) << s;
  return '#' + out.toString(16).padStart(6, '0');
}
export const light = (c, k = 0.35) => mix(c, '#ffffff', k);
export const dark = (c, k = 0.3) => mix(c, '#2a1840', k);
