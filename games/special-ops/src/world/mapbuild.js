// mapbuild.js: a map definition (sim/mapkit.js) as a drawn, merged, lit place.
//
// Everything a map shows is built here into one THREE.Group: the ground slab and the land beyond it,
// every solid with vis 'plain', every object through world/props.js, a surveillance camera at each of
// def.cams and a fitting at every lamp that no object carries. All of it is merged BY MATERIAL into one
// mesh each (the paint of every piece is a vertex colour, so a blue and a maroon container share one
// material), then lit by world/lightbake.js. The yard is about twenty meshes; it is not cut into
// spatial chunks, because the sun's shadow pass draws the whole map anyway and the whole map is well
// inside the triangle budget.
//
// Exports
//   buildMap(libs, def, world, opts) -> Promise<map>
//       libs     { engine, tex, mats, geo } of docs/ARCHITECTURE.md 6. engine may be absent (then nothing
//                is said to the sky and the lights, and opts.quality picks the detail)
//       def      the map definition; world: its collision world (sim/world.js), built here when null
//       opts     { onProgress(0..1), quality (a row of the engine's QUALITY table; default engine.quality),
//                compile (false: do not compile the shaders and send the buffers to the GPU before returning) }
//       map.group                 THREE.Group to add to the scene (the caller adds it)
//       map.update(dt, t)         blinks the camera lights, sways the grass. t: the clock in seconds (when
//                                 left out, dt is added up instead)
//       map.dispose()             takes the group out of its scene and frees what was made here
//       map.cams                  [{ index, name, position: Vector3, yaw, pitch, fov, sweep }] one per def.cams:
//                                 where the view of that surveillance camera is taken from
//       map.stats                 { objects, solids, meshes, materials, vertices, triangles, shadowTriangles,
//                                 ms: { env, build, bake, finish, total }, bake: what bakeStatic returned,
//                                 byMaterial: { key: triangles }, slices: { count, worstMs, worstAt }: the
//                                 longest stretch the page was held without a turn, and what it was }
//   It applies the map's sky and sun through the engine (engine.setEnvironment(def.env, def.bounds)) and
//   resolves when the place is ready to draw.

import { THREE, compileShaders } from '../three.js';
import { HANDHELD } from '../engine/device.js';
import * as G from '../engine/geo.js';
import { buildWorld, rayWorld, RAY_BULLET } from '../sim/world.js';
import { farTown } from './town.js';
import { propParts, propOwnMaterial, propsClear, propsWarm } from './props.js';
import { bakeStatic, bakeYield } from './lightbake.js';

const OWN_KEYS = { foliage: 1, moss: 1, glow: 1, led: 1 };
const NO_SHIFT = { decal_sign: 1, decal_number: 1, decal_stripes: 1, decal_leak: 1, foliage: 1, moss: 1, glow: 1, led: 1, corrugated: 1 };
const SLICE_MS = HANDHELD ? 30 : 9;         // work this long, then let the page breathe (a phone's loading screen needs fewer pictures than it needs to end)
const FAR_GROUND = 470;      // metres: just inside the camera's far plane
const hit = { t: 0, nx: 0, ny: 0, nz: 0, i: 0, surf: 0 };

function hash01(n) {
  let t = (n + 0x6D2B79F5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function objectMatrix(obj) {
  const m = new THREE.Matrix4().makeRotationY(obj.yaw || 0);
  m.setPosition(obj.p[0], obj.p[1], obj.p[2]);
  if (obj.pitch && obj.s) {
    // tilted about the middle of the box, its +X end going up
    const h = obj.s[1] / 2;
    m.multiply(new THREE.Matrix4().makeTranslation(0, h, 0)).multiply(new THREE.Matrix4().makeRotationZ(obj.pitch)).multiply(new THREE.Matrix4().makeTranslation(0, -h, 0));
  }
  return m;
}

// The hollow of an open container, measured from the collision world, in the container's own frame.
function probeInner(world, obj, m) {
  const s = obj.s;
  const lying = obj.axis === 'z';
  const L = lying ? s[2] : s[0];
  const H = s[1];
  const W = lying ? s[0] : s[2];
  const frame = lying ? m.clone().multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)) : m;
  const o = new THREE.Vector3();
  const d = new THREE.Vector3();
  const cast = (lx, ly, lz, dx, dy, dz, max) => {
    o.set(lx, ly, lz).applyMatrix4(frame);
    d.set(dx, dy, dz).transformDirection(frame);
    if (!rayWorld(world, o.x, o.y, o.z, d.x, d.y, d.z, max, hit, RAY_BULLET)) return -1;
    return hit.t <= 0 ? -2 : hit.t;
  };
  const farthest = (dx, dy, dz, max, pts) => {
    let best = -1;
    for (const p of pts) {
      const t = cast(p[0], p[1], p[2], dx, dy, dz, max);
      if (t > best) best = t;
    }
    return best;
  };
  const line = [-0.38, -0.2, 0, 0.2, 0.38].map((f) => [f * L, H * 0.8, 0]);
  const mid = [-0.38, -0.2, 0, 0.2, 0.38].map((f) => [f * L, H * 0.5, 0]);
  const ends = [[0, H * 0.8, -W * 0.25], [0, H * 0.8, W * 0.25], [0, H * 0.6, 0]];
  const zp = farthest(0, 0, 1, W / 2 + 0.1, line);
  const zn = farthest(0, 0, -1, W / 2 + 0.1, line);
  const up = farthest(0, 1, 0, H * 0.5 + 0.1, mid);
  const dn = farthest(0, -1, 0, H * 0.5 + 0.1, mid);
  const xp = farthest(1, 0, 0, L / 2 + 0.1, ends);
  const xn = farthest(-1, 0, 0, L / 2 + 0.1, ends);
  const r = (v) => Math.round(v * 1000) / 1000;
  return {
    zp: r(zp > 0.3 ? Math.min(zp, W / 2 - 0.04) : W / 2 - 0.131),
    zn: r(zn > 0.3 ? -Math.min(zn, W / 2 - 0.04) : -W / 2 + 0.131),
    y1: r(up > 0.3 ? Math.min(H * 0.5 + up, H - 0.03) : H - 0.088),
    y0: r(dn > 0.3 ? Math.max(H * 0.5 - dn, 0.04) : 0.138),
    xp: r(xp > 0.5 ? Math.min(xp, L / 2 - 0.04) : L / 2 - 0.088),
    xn: r(xn > 0.5 ? -Math.min(xn, L / 2 - 0.04) : -L / 2 + 0.088),
  };
}

// The land beyond the slab: rings from the slab's outline out to the far plane, flat near the yard,
// rolling a little far away so the horizon is not a ruled line.
// The lie of the land beyond the slab: low swells, and with hills > 0 ridges that tall further out.
function landHeight(slab, hills) {
  const cx = (slab[0] + slab[2]) / 2;
  const cz = (slab[1] + slab[3]) / 2;
  const hx = Math.max(1, (slab[2] - slab[0]) / 2 - 0.6);
  const hz = Math.max(1, (slab[3] - slab[1]) / 2 - 0.6);
  return (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    const edge = 1 / Math.max(Math.abs(dx / r) / hx, Math.abs(dz / r) / hz);
    const amp = Math.min(1, Math.max(0, (r - edge - 25) / 160));
    const hill = Math.sin(x * 0.013 + 1.3) * Math.cos(z * 0.017 + 0.4) * 0.6 + Math.sin(x * 0.031 + z * 0.027) * 0.4;
    let y = hill * amp * amp * 9;
    if (hills) {
      const t = Math.min(1, Math.max(0, (r - edge - 18) / 300));
      const a = Math.atan2(dz, dx);
      const ridge = 0.5 + 0.28 * Math.sin(a * 3 + 0.7) + 0.16 * Math.sin(a * 7 + r * 0.011) + 0.09 * Math.sin(a * 17 - r * 0.03) + 0.05 * Math.sin(x * 0.11) * Math.sin(z * 0.09);
      y += hills * t * Math.sqrt(t) * Math.max(0.12, ridge);
    }
    return y;
  };
}

function terrainGeo(slab, baseY, radius, hills) {
  const land = landHeight(slab, hills);
  const cx = (slab[0] + slab[2]) / 2;
  const cz = (slab[1] + slab[3]) / 2;
  const hx = Math.max(1, (slab[2] - slab[0]) / 2 - 0.6);
  const hz = Math.max(1, (slab[3] - slab[1]) / 2 - 0.6);
  const rings = hills ? 34 : 16;
  const around = hills ? 168 : 72;
  const pos = [];
  const uv = [];
  const idx = [];
  for (let k = 0; k <= rings; k++) {
    const f = Math.pow(k / rings, 2.3);
    for (let a = 0; a <= around; a++) {
      const th = a / around * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);
      const edge = 1 / Math.max(Math.abs(c) / hx, Math.abs(s) / hz);
      const r = edge * (1 - f) + Math.max(radius, edge + 10) * f;
      const x = cx + c * r;
      const z = cz + s * r;
      pos.push(x, baseY + land(x, z), z);
      uv.push(x * 0.3, z * 0.3);
    }
  }
  const row = around + 1;
  for (let k = 0; k < rings; k++) {
    for (let a = 0; a < around; a++) {
      const i0 = k * row + a;
      const i1 = i0 + 1;
      const i2 = i0 + row;
      const i3 = i2 + 1;
      // wound to face the sky
      idx.push(i0, i1, i2, i1, i3, i2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) {
    const I = g.index.array;
    for (let i = 0; i < I.length; i += 3) {
      const t = I[i + 1];
      I[i + 1] = I[i + 2];
      I[i + 2] = t;
    }
    g.computeVertexNormals();
  }
  return g;
}

// Phones and tablets: the triangles of a big merged mesh sorted into squares of the map, so that what lies behind the
// player is not drawn at all and what is near is drawn first (what it hides is then never shaded). It stays ONE mesh
// and one round through three.js, which is what a draw costs the processor: three.js draws the nearest square in view,
// and the others follow straight after it with the same program and buffers.
const CUT_OVER = 6000;       // triangles
const CUT_CELLS = 4;         // squares a side
const CUT_REACH = 60;        // metres from the middle of the map: what stands further out is one square more
const cutFrustum = new THREE.Frustum();
const cutMatrix = new THREE.Matrix4();
let cutFrame = -1;
function cutSquares(mesh) {
  const geo = mesh.geometry;
  const index = geo.index.array;
  const tris = index.length / 3;
  if (tris < CUT_OVER) return;
  const P = geo.attributes.position.array;
  const box = geo.boundingBox;
  const x0 = Math.max(box.min.x, -CUT_REACH);
  const z0 = Math.max(box.min.z, -CUT_REACH);
  const w = Math.max(1, Math.min(box.max.x, CUT_REACH) - x0) / CUT_CELLS;
  const d = Math.max(1, Math.min(box.max.z, CUT_REACH) - z0) / CUT_CELLS;
  const cells = CUT_CELLS * CUT_CELLS;
  const cellOf = new Uint8Array(tris);
  const at = new Uint32Array(cells + 2);
  for (let t = 0; t < tris; t++) {
    const a = index[t * 3] * 3;
    const b = index[t * 3 + 1] * 3;
    const c = index[t * 3 + 2] * 3;
    const i = Math.floor(((P[a] + P[b] + P[c]) / 3 - x0) / w);
    const k = Math.floor(((P[a + 2] + P[b + 2] + P[c + 2]) / 3 - z0) / d);
    const cell = i < 0 || k < 0 || i >= CUT_CELLS || k >= CUT_CELLS ? cells : k * CUT_CELLS + i;
    cellOf[t] = cell;
    at[cell + 1]++;
  }
  for (let c = 0; c <= cells; c++) at[c + 1] += at[c];
  const squares = [];
  for (let c = 0; c <= cells; c++) if (at[c + 1] > at[c]) squares.push({ start: at[c] * 3, count: (at[c + 1] - at[c]) * 3, box: new THREE.Box3(), far: 0 });
  const sorted = new index.constructor(index.length);
  const next = at.slice();
  for (let t = 0; t < tris; t++) {
    const o = next[cellOf[t]]++ * 3;
    sorted[o] = index[t * 3];
    sorted[o + 1] = index[t * 3 + 1];
    sorted[o + 2] = index[t * 3 + 2];
  }
  const v = new THREE.Vector3();
  for (const q of squares) {
    for (let i = q.start; i < q.start + q.count; i++) q.box.expandByPoint(v.fromArray(P, sorted[i] * 3));
    q.box.expandByScalar(0.6);             // grass sways, a camera shot off its arm hangs lower
  }
  geo.setIndex(new THREE.BufferAttribute(sorted, 1));
  const bytes = sorted.BYTES_PER_ELEMENT;
  const seen = [];
  // the shadow pass asks nothing here: between two draws the mesh is whole
  mesh.onBeforeRender = (renderer, scene, camera) => {
    if (renderer.info.render.frame !== cutFrame) {
      cutFrame = renderer.info.render.frame;
      cutFrustum.setFromProjectionMatrix(cutMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    }
    seen.length = 0;
    const eye = v.setFromMatrixPosition(camera.matrixWorld);
    for (const q of squares) {
      if (!cutFrustum.intersectsBox(q.box)) continue;
      q.far = q.box.distanceToPoint(eye);
      let i = seen.length;
      while (i > 0 && seen[i - 1].far > q.far) { seen[i] = seen[i - 1]; i--; }
      seen[i] = q;
    }
    if (seen.length) geo.setDrawRange(seen[0].start, seen[0].count); else geo.setDrawRange(0, 0);
  };
  mesh.onAfterRender = (renderer) => {
    geo.setDrawRange(0, Infinity);
    const gl = renderer.getContext();
    const type = bytes === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    for (let i = 1; i < seen.length; i++) gl.drawElements(gl.TRIANGLES, seen[i].count, type, seen[i].start * bytes);
  };
}

function boundsOfParts(parts) {
  const b = new THREE.Box3();
  for (const p of parts) {
    if (!p.geo.boundingBox) p.geo.computeBoundingBox();
    b.union(p.geo.boundingBox);
  }
  if (b.isEmpty()) return [1, 1, 1];
  return [2 * Math.max(Math.abs(b.min.x), Math.abs(b.max.x)), Math.max(0.05, b.max.y), 2 * Math.max(Math.abs(b.min.z), Math.abs(b.max.z))];
}

export async function buildMap(libs, def, worldIn, opts = {}) {
  const tStart = performance.now();
  const engine = libs && libs.engine;
  const mats = libs.mats;
  const quality = opts.quality || (engine && engine.quality) || { name: 'medium', bakeDensity: 1 };
  const density = quality.bakeDensity || 1;
  const world = worldIn || buildWorld(def);
  const progress = (v) => {
    if (opts.onProgress) opts.onProgress(Math.min(1, Math.max(0, v)));
  };
  const ms = { env: 0, build: 0, bake: 0, finish: 0, total: 0 };

  // The work is cut into slices with a turn for the page between them; the longest one is kept, with its name.
  let sliceStart = performance.now();
  const slices = { count: 0, worstMs: 0, worstAt: '' };
  const rest = async (where) => {
    const took = performance.now() - sliceStart;
    if (took > slices.worstMs) {
      slices.worstMs = took;
      slices.worstAt = where;
    }
    slices.count++;
    await bakeYield();
    sliceStart = performance.now();
  };
  const breathe = async (where) => {
    if (performance.now() - sliceStart >= SLICE_MS) await rest(where);
  };

  // ---- the sky and the sun -----------------------------------------------------------------------
  progress(0);
  if (engine) {
    if (engine.setEnvironment) engine.setEnvironment(def.env, def.bounds);
    else {
      engine.sky.apply(def.env);
      engine.lights.apply(def.env, def.bounds);
    }
  }
  ms.env = performance.now() - tStart;
  await rest('sky');
  const tBuild = performance.now();

  // ---- collect: every piece goes into the bucket of its material ---------------------------------
  const buckets = new Map();
  const white = new THREE.Color(1, 1, 1);
  const tmp = new THREE.Color();
  const paintOf = new Map();

  function matKey(key) {
    if (OWN_KEYS[key] || mats.has(key)) return key;
    return 'concrete';
  }

  // The paint a key shows with no tint given: vertex tinting replaces it, so it has to be written in.
  function ownPaint(key) {
    if (!paintOf.has(key)) {
      const info = !OWN_KEYS[key] && mats.surfaceOf ? mats.surfaceOf(key) : null;
      paintOf.set(key, info && info.tint ? new THREE.Color(info.tint) : null);
    }
    return paintOf.get(key);
  }

  function put(geo, m, o) {
    const key = matKey(o.mat);
    const cast = o.cast !== false && key !== 'glass' && !OWN_KEYS[key] && !key.startsWith('decal');
    const id = key + (cast ? '' : '#');
    let b = buckets.get(id);
    if (!b) {
      b = { id, key, cast, items: [], verts: 0, indices: 0, sway: false };
      buckets.set(id, b);
    }
    if (!geo.index) {
      const n = geo.attributes.position.count;
      const idx = new Array(n);
      for (let i = 0; i < n; i++) idx[i] = i;
      geo.setIndex(idx);
    }
    b.items.push({ geo, m, tint: o.tint || null, paint: geo.attributes.color ? null : ownPaint(key), uv: o.uv || null, mode: o.mode || 'vertex', box: o.box || null, value: o.value, cam: o.cam });
    b.verts += geo.attributes.position.count;
    b.indices += geo.index.count;
    if (geo.attributes.sway) b.sway = true;
  }

  // the ground: the slab the yard stands on, cut fine enough to hold a gradient of baked light
  const gr = def.ground || { m: 'concrete', size: 200 };
  const bmin = def.bounds.min;
  const bmax = def.bounds.max;
  const slab = gr.slab || [bmin[0] - 6, bmin[2] - 6, bmax[0] + 6, bmax[2] + 6];
  const floorY = def.floorY || 0;
  {
    const w = slab[2] - slab[0];
    const d = slab[3] - slab[1];
    const g = G.plateGeo(w, d, { axis: 'y', seg: 1.5 / density });
    put(g, new THREE.Matrix4().makeTranslation((slab[0] + slab[2]) / 2, floorY, (slab[1] + slab[3]) / 2), { mat: gr.m || 'concrete', tint: gr.tint ? new THREE.Color(gr.tint) : null, cast: false });
    const far = terrainGeo(slab, floorY - 0.07, Math.min(FAR_GROUND, Math.max(70, (gr.size || 400) * 0.78)), gr.hills || 0);
    if (gr.far) {
      const land = landHeight(slab, gr.hills || 0);
      for (const p of farTown((x, z) => floorY - 0.07 + land(x, z), gr.far)) put(p.geo, null, { mat: p.mat, tint: null, cast: false, mode: 'none', value: 1 });
      await breathe('far town');
    }
    let land = null;
    if (gr.outerTint) {
      // the map gives the land as it looks from above; on a surface with a colour of its own only the hue is used
      tmp.set(gr.outerTint);
      const top = Math.max(tmp.r, tmp.g, tmp.b, 0.001);
      land = new THREE.Color(tmp.r / top * 0.5, tmp.g / top * 0.58, tmp.b / top * 0.5);
    } else if (gr.tint) {
      land = new THREE.Color(gr.tint);
    }
    put(far, null, { mat: gr.outer || gr.m || 'concrete', tint: land, cast: false, mode: 'none', value: 1 });
  }

  // solids drawn as they are
  let plain = 0;
  for (let i = 0; i < def.solids.length; i++) {
    const s = def.solids[i];
    if (s.vis !== 'plain') continue;
    plain++;
    const sx = s.max[0] - s.min[0];
    const sy = s.max[1] - s.min[1];
    const sz = s.max[2] - s.min[2];
    const cx = (s.min[0] + s.max[0]) / 2;
    const cz = (s.min[2] + s.max[2]) / 2;
    const m = new THREE.Matrix4().makeRotationY(s.yaw || 0);
    m.setPosition(cx, s.min[1], cz);
    let g;
    if (s.k === 'cyl') {
      g = G.cylGeo(sx / 2, sy, { seg: 20 });
    } else if (s.k === 'ramp') {
      const dir = (s.dir || 0) & 3;
      const run = dir & 1 ? sz : sx;
      const wide = dir & 1 ? sx : sz;
      g = G.extrudeGeo([[-run / 2, 0], [run / 2, 0], [run / 2, sy]], wide, { center: true, bevel: Math.min(0.01, sy * 0.2) });
      m.multiply(new THREE.Matrix4().makeRotationY(-dir * Math.PI / 2));
    } else {
      const small = Math.min(sx, sy, sz);
      g = G.boxGeo(sx, sy, sz, { origin: 'base', bevel: small > 0.08 ? 0.012 : 0, seg: 2.5 / density });
    }
    put(g, m, { mat: s.m, tint: s.tint ? new THREE.Color(s.tint) : null });
    await breathe('solids');
  }
  await breathe('ground');

  // which lamp of the map lights which object
  const lights = def.lights || [];
  const claimed = new Array(lights.length).fill(false);
  const v3 = new THREE.Vector3();
  const lampNear = (x, y, z, reach) => {
    let best = -1;
    let bestD = reach;
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      const dd = Math.hypot(l.p[0] - x, l.p[1] - y, l.p[2] - z);
      if (dd < reach) claimed[i] = true;
      if (dd < bestD) {
        bestD = dd;
        best = i;
      }
    }
    return best < 0 ? null : lights[best].color || '#fff2d6';
  };

  // objects
  const objects = def.objects || [];
  for (let i = 0; i < objects.length; i++) {
    let obj = objects[i];
    const m = objectMatrix(obj);
    if (obj.k === 'container' && obj.hollow && obj.s && obj.axis !== 'y' && !obj.inner) {
      obj = Object.assign({}, obj, { inner: probeInner(world, obj, m) });
    } else if (obj.k === 'lamp' && obj.s && !obj.glow) {
      v3.set(-obj.s[0] / 2 + 0.2, obj.s[1] - 0.45, 0).applyMatrix4(m);
      const c = lampNear(v3.x, v3.y, v3.z, 1.7);
      if (c) obj = Object.assign({}, obj, { glow: c });
    } else if (obj.k === 'workbench' && !obj.glow) {
      v3.set(0, 2.05, -0.3).applyMatrix4(m);
      const c = lampNear(v3.x, v3.y, v3.z, 1.0);
      if (c) obj = Object.assign({}, obj, { glow: c });
    }
    const parts = propParts(obj.k, obj, libs);
    let box = null;
    const seed = obj.seed || i * 131;
    for (let k = 0; k < parts.length; k++) {
      const p = parts[k];
      let mode = p.bake || 'box';
      let value;
      if (p.value !== undefined) value = p.value;
      if (obj.pitch && mode === 'vertex') {
        // a tilted container lies inside the upright box that stands in for it in the collision world
        mode = 'none';
        value = 0.8;
      }
      if ((mode === 'box' || mode === 'point') && !box) {
        const s = obj.s && !(obj.s[0] === 1 && obj.s[1] === 1 && obj.s[2] === 1) ? obj.s : boundsOfParts(parts);
        box = { m, size: [s[0], s[1], s[2]] };
      }
      let uv = null;
      if (p.uv) uv = p.uv;
      else if (p.uv !== false && !NO_SHIFT[p.mat]) uv = [Math.floor(hash01(seed + k * 7) * 64) * 0.15, Math.floor(hash01(seed + k * 13 + 5) * 64) * 0.15];
      put(p.geo, m, { mat: p.mat, tint: p.tint ? new THREE.Color(p.tint) : null, cast: p.cast, uv, mode, box, value });
    }
    await breathe('object ' + obj.k);
    if ((i & 15) === 15) progress(0.02 + 0.2 * i / objects.length);
  }

  // a surveillance camera at each of the map's cameras
  const cams = [];
  const dcams = def.cams || [];
  for (let i = 0; i < dcams.length; i++) {
    const c = dcams[i];
    const yaw = c.yaw || 0;
    // the wall it hangs on is behind it
    let arm = 0.5;
    if (rayWorld(world, c.p[0], c.p[1], c.p[2], Math.sin(yaw), 0, Math.cos(yaw), 1.4, hit, RAY_BULLET) && hit.t > 0.05) arm = hit.t;
    const m = new THREE.Matrix4().makeRotationY(yaw);
    m.setPosition(c.p[0], c.p[1], c.p[2]);
    const parts = propParts('cctv', { pitch: c.pitch !== undefined ? c.pitch : -0.45, arm, s: [0.14, 0.3, 0.5], seed: i }, libs);
    const box = { m: m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.1, 0.2)), size: [0.2, 0.35, 0.5] };
    for (const p of parts) put(p.geo, m, { mat: p.mat, tint: null, cast: p.cast, uv: null, mode: 'point', box, cam: i });
    cams.push({ index: i, name: c.name || 'CAM ' + (i + 1), position: new THREE.Vector3(c.p[0], c.p[1], c.p[2]), yaw, pitch: c.pitch !== undefined ? c.pitch : -0.45, fov: c.fov || 75, sweep: c.sweep !== undefined ? c.sweep : 0.45 });
  }

  // a fitting for every lamp that no object carries
  for (let i = 0; i < lights.length; i++) {
    if (claimed[i]) continue;
    const l = lights[i];
    const d = l.dir || [0, -1, 0];
    const m = new THREE.Matrix4();
    // the fitting's -Y is the way the lamp shines
    const down = new THREE.Vector3(d[0], d[1], d[2]).normalize();
    m.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), down));
    m.setPosition(l.p[0], l.p[1], l.p[2]);
    const parts = propParts('light_fixture', { glow: l.color || '#fff2d6', tube: l.k === 'tube' ? l.len || 1.2 : 0, s: [0.3, 0.1, 0.16], seed: 0 }, libs);
    for (const p of parts) put(p.geo, m, { mat: p.mat, tint: null, cast: false, uv: null, mode: 'none', value: 1 });
  }
  await breathe('cameras');
  progress(0.24);

  // ---- merge each bucket into one geometry in world space ----------------------------------------
  const merged = [];
  const camBits = [];           // where each surveillance camera's points lie in the merged meshes: setCams breaks them
  let itemNo = 0;
  for (const b of buckets.values()) {
    const n = b.verts;
    const P = new Float32Array(n * 3);
    const N = new Float32Array(n * 3);
    const U = new Float32Array(n * 2);
    const C = new Float32Array(n * 3);
    const S = b.sway ? new Float32Array(n) : null;
    const I = n > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);
    const ranges = [];
    let vo = 0;
    let io = 0;
    for (const it of b.items) {
      const g = it.geo;
      const gp = g.attributes.position.array;
      const gn = g.attributes.normal.array;
      const gu = g.attributes.uv ? g.attributes.uv.array : null;
      const gc = g.attributes.color ? g.attributes.color.array : null;
      const gs = g.attributes.sway ? g.attributes.sway.array : null;
      const gi = g.index.array;
      const cnt = g.attributes.position.count;
      const e = it.m ? it.m.elements : null;
      const t = it.tint || it.paint || white;
      const du = it.uv ? it.uv[0] : 0;
      const dv = it.uv ? it.uv[1] : 0;
      for (let i = 0; i < cnt; i++) {
        const x = gp[i * 3];
        const y = gp[i * 3 + 1];
        const z = gp[i * 3 + 2];
        const nx = gn[i * 3];
        const ny = gn[i * 3 + 1];
        const nz = gn[i * 3 + 2];
        const o = (vo + i) * 3;
        if (e) {
          P[o] = e[0] * x + e[4] * y + e[8] * z + e[12];
          P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          N[o] = e[0] * nx + e[4] * ny + e[8] * nz;
          N[o + 1] = e[1] * nx + e[5] * ny + e[9] * nz;
          N[o + 2] = e[2] * nx + e[6] * ny + e[10] * nz;
        } else {
          P[o] = x; P[o + 1] = y; P[o + 2] = z;
          N[o] = nx; N[o + 1] = ny; N[o + 2] = nz;
        }
        if (gu) {
          U[(vo + i) * 2] = gu[i * 2] + du;
          U[(vo + i) * 2 + 1] = gu[i * 2 + 1] + dv;
        }
        if (gc) {
          C[o] = gc[i * 3] * t.r; C[o + 1] = gc[i * 3 + 1] * t.g; C[o + 2] = gc[i * 3 + 2] * t.b;
        } else {
          C[o] = t.r; C[o + 1] = t.g; C[o + 2] = t.b;
        }
        if (S) S[vo + i] = gs ? gs[i] : 0;
      }
      for (let i = 0; i < gi.length; i++) I[io + i] = gi[i] + vo;
      if (it.cam !== undefined) camBits.push({ cam: it.cam, key: b.key, start: vo, count: cnt, geo: null, m: it.m, from: merged.length });
      if (it.mode !== 'vertex') ranges.push({ start: vo, count: cnt, mode: it.mode, box: it.box, value: it.value });
      vo += cnt;
      io += gi.length;
      if ((++itemNo & 7) === 0) await breathe('merge ' + b.id);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    if (S) geo.setAttribute('sway', new THREE.BufferAttribute(S, 1));
    geo.setIndex(new THREE.BufferAttribute(I, 1));
    for (const q of camBits) if (!q.geo && q.from === merged.length) q.geo = geo;
    merged.push({ bucket: b, geo, ranges });
    b.items = null;
    await breathe('merge ' + b.id);
  }
  propsClear();
  ms.build = performance.now() - tBuild;
  progress(0.3);
  await rest('merge');

  // ---- light it ----------------------------------------------------------------------------------
  const tBake = performance.now();
  const bake = await bakeStatic(merged.map((x) => ({ geo: x.geo, ranges: x.ranges })), world, def, density, (f) => progress(0.3 + 0.62 * f));
  ms.bake = performance.now() - tBake;
  sliceStart = performance.now();

  // ---- meshes ------------------------------------------------------------------------------------
  const tFinish = performance.now();
  const group = new THREE.Group();
  group.name = 'map_' + def.id;
  const own = [];
  const timers = [];
  const byMaterial = {};
  let atlas = null;
  let vertices = 0;
  let triangles = 0;
  let shadowTriangles = 0;
  // the materials first, each in a slice of its own; the foliage atlas is drawn a cell at a time
  if (merged.some((x) => x.bucket.key === 'foliage' || x.bucket.key === 'moss')) {
    await rest('before atlas');
    while (propsWarm()) await rest('atlas cell');
  }
  for (const x of merged) {
    const b = x.bucket;
    if (OWN_KEYS[b.key]) {
      await rest('before material');
      x.material = propOwnMaterial(b.key, libs, b.key === 'foliage' || b.key === 'moss' ? atlas : null);
      if ((b.key === 'foliage' || b.key === 'moss') && !atlas) atlas = x.material.map;
      own.push(x.material);
      timers.push(x.material.userData.time);
      await rest('material ' + b.key);
    } else {
      x.material = mats.get(b.key, { vertexTint: true, baked: true });
      await breathe('material ' + b.key);
    }
  }
  for (const x of merged) {
    const b = x.bucket;
    const material = x.material;
    x.geo.computeBoundingSphere();
    x.geo.computeBoundingBox();
    const mesh = new THREE.Mesh(x.geo, material);
    mesh.name = b.id;
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.key !== 'glow' && b.key !== 'led';
    mesh.matrixAutoUpdate = false;
    if (HANDHELD) cutSquares(mesh);
    group.add(mesh);
    const tris = x.geo.index.count / 3;
    vertices += x.geo.attributes.position.count;
    triangles += tris;
    if (b.cast) shadowTriangles += tris;
    byMaterial[b.id] = tris;
    await breathe('mesh ' + b.id);
  }
  await rest('meshes');
  if (engine && opts.compile !== false && engine.renderer && engine.renderer.compileAsync) {
    // Compile the shaders now, off the main thread where the browser can, a mesh at a time. A program
    // depends on what it is drawn into, so the engine's own scene target is bound while each is set up.
    const renderer = engine.renderer;
    const target = engine.post && engine.post.sceneTarget ? engine.post.sceneTarget : null;
    const waits = [];
    try {
      for (const mesh of group.children) {
        const before = renderer.getRenderTarget();
        renderer.setRenderTarget(target);
        waits.push(compileShaders(renderer, mesh, engine.camera, engine.scene));
        renderer.setRenderTarget(before);
        await rest('compile ' + mesh.name);
      }
      await Promise.all(waits);
    } catch (err) {
      // the first frame compiles what this could not
    }
    sliceStart = performance.now();
    // Then draw each mesh once into a few pixels, one a turn, so its buffers and textures are on the GPU
    // and the shadow pass has its shader: otherwise the first real frame pays for all of it at once.
    // Not on a software renderer, where every one of those small frames costs as much as a whole one.
    const prime = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
    const scene = engine.scene;
    const software = !!(engine.stats && engine.stats.software);
    try {
      for (const mesh of software ? [] : group.children) {
        mesh.visible = false;
        mesh.frustumCulled = false;
      }
      if (!software) scene.add(group);
      for (const mesh of software ? [] : group.children) {
        const before = renderer.getRenderTarget();
        mesh.visible = true;
        renderer.setRenderTarget(prime);
        renderer.render(scene, engine.camera);
        renderer.setRenderTarget(before);
        mesh.visible = false;
        await rest('prime ' + mesh.name);
      }
    } catch (err) {
      // the first frame uploads what this could not
    }
    scene.remove(group);
    for (const mesh of group.children) {
      mesh.visible = true;
      mesh.frustumCulled = true;
    }
    prime.dispose();
    sliceStart = performance.now();
  }
  ms.finish = performance.now() - tFinish;
  ms.total = performance.now() - tStart;
  progress(1);

  let disposed = false;
  let clock = 0;

  // The cameras that were shot out, a bit each: the housing hangs off its joint, the lamp is dark.
  let camsOff = 0;
  const bv = new THREE.Vector3();
  const bn = new THREE.Vector3();
  function setCams(bits) {
    const b32 = bits | 0;
    if (b32 === camsOff) return false;
    const changed = b32 ^ camsOff;
    camsOff = b32;
    for (const q of camBits) {
      if (!(changed & (1 << q.cam)) || !q.geo) continue;
      const pos = q.geo.attributes.position;
      const nor = q.geo.attributes.normal;
      const n3 = q.count * 3;
      if (!q.p0) {
        q.p0 = pos.array.slice(q.start * 3, q.start * 3 + n3);
        q.n0 = nor.array.slice(q.start * 3, q.start * 3 + n3);
      }
      if (b32 & (1 << q.cam)) {
        const pitch = cams[q.cam].pitch;
        const level = new THREE.Matrix4().makeRotationX(-pitch).multiply(q.m.clone().invert());
        const drop = new THREE.Matrix4().makeTranslation(0, 0.05, 0.2)
          .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.95 - pitch, 0.35, 0.55)))
          .multiply(new THREE.Matrix4().makeTranslation(0, -0.05, -0.2));
        const back = q.m.clone().multiply(new THREE.Matrix4().makeRotationX(pitch)).multiply(drop);
        const turn = back.clone().multiply(level);
        for (let i = 0; i < q.count; i++) {
          const o = (q.start + i) * 3;
          bv.set(q.p0[i * 3], q.p0[i * 3 + 1], q.p0[i * 3 + 2]).applyMatrix4(level);
          if (Math.abs(bv.x) > 0.07 || bv.y < -0.06 || bv.y > 0.07 || bv.z > 0.38) continue;      // the arm stays
          if (q.key === 'led') bv.set(0, 0, 0.2);
          bv.applyMatrix4(back);
          bn.set(q.n0[i * 3], q.n0[i * 3 + 1], q.n0[i * 3 + 2]).transformDirection(turn);
          pos.array[o] = bv.x; pos.array[o + 1] = bv.y; pos.array[o + 2] = bv.z;
          nor.array[o] = bn.x; nor.array[o + 1] = bn.y; nor.array[o + 2] = bn.z;
        }
      } else {
        pos.array.set(q.p0, q.start * 3);
        nor.array.set(q.n0, q.start * 3);
      }
      pos.addUpdateRange(q.start * 3, n3);
      nor.addUpdateRange(q.start * 3, n3);
      pos.needsUpdate = true;
      nor.needsUpdate = true;
    }
    return true;
  }

  return {
    group,
    cams,
    setCams,
    stats: {
      objects: objects.length, solids: plain, meshes: merged.length, materials: merged.length, vertices, triangles, shadowTriangles,
      ms, bake, byMaterial, slices,
    },
    update(dt, t) {
      clock = t !== undefined ? t : clock + (dt || 0);
      for (const timer of timers) timer.value = clock;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (group.parent) group.parent.remove(group);
      for (const x of merged) x.geo.dispose();
      for (const material of own) {
        for (const tex of material.userData.owned || []) tex.dispose();
        material.dispose();
      }
      group.clear();
    },
  };
}
