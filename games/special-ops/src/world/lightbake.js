// lightbake.js: light that never changes, worked out once at load and kept in two vertex attributes
// of the static geometry. The material library's { baked: true } materials read them
// (engine/materials.js): 'bakeAO' scales what comes from the sky and the surroundings, 'bakeL' is
// lamp light added on top.
//
//   bakeAO (float)  how open the sky is at the vertex: a fan of rays through the collision world
//                   (sim/world.js rayWorld), the same fan at every vertex so neighbours agree. A ray that
//                   gets out counts 1; one stopped close by counts 0; one stopped far away counts a
//                   little (that wall is lit too); one that lands on a floor counts nearly 1 when that
//                   floor itself sees the sky, so the foot of a wall in the open stays bright while the
//                   same wall under a bridge or inside a container goes dark. The darkest value written
//                   is AO_FLOOR (a fifth): see the note at that constant. A vertex that lies inside a
//                   solid (the ground under a container, a rod in a door's recess) looks round from just
//                   outside it, or takes what its neighbours along the surface have.
//   bakeL (vec3)    light of def.lights: inverse square, a window that closes at the lamp's range, a
//                   cone for spots, one shadow ray each. In the units of a three.js light: the surface
//                   shows albedo * bakeL.
//
// Exports
//   bakeStatic(parts, world, def, quality, onProgress) -> Promise<{ samples, rays, boxes, ms, slices, worstMs }>
//       parts     [{ geo, ranges }]. geo: a merged BufferGeometry in WORLD space with 'position' and
//                 'normal' (and an index, used to mend vertices buried in a solid from their neighbours).
//                 It gets the attributes 'bakeAO' and 'bakeL'.
//                 ranges (optional): [{ start, count, mode, box, value }] runs of vertices that are not
//                 lit vertex by vertex. Vertices in no range are mode 'vertex'.
//                   'vertex'  every vertex its own fan (shared by vertices a hand apart on the same face)
//                   'box'     a small thing: a few fans on each face of its box, blended by where the
//                             vertex is and which way it faces. box: { m: Matrix4 (the object's frame to
//                             the world), size: [x, y, z] }; the box stands on the frame's origin. Parts
//                             of one object share one box object, and one bake
//                   'point'   one fan above the box, for all its vertices (a tuft of grass)
//                   'none'    open sky, no lamps: value (default 1) for bakeAO
//       world     the collision world of the map (sim/world.js)
//       def       the map definition: def.lights, def.env
//       quality   a row of the engine's QUALITY table (bakeDensity), or the density itself: 0.5, 1, 2
//       onProgress(fraction 0..1)
//     It never holds the page for more than a few milliseconds at a time: the work is cut into slices.
//   bakeYield() -> Promise     gives the page one turn (for other loaders that slice their work)

import { THREE } from '../three.js';
import { HANDHELD } from '../engine/device.js';
import { rayWorld, RAY_BULLET } from '../sim/world.js';

const OFFSET = 0.05;        // metres off the surface a fan starts: clear of a recessed wall sheet
const LONG = 34;            // metres a ray is followed
const SLICE_MS = HANDHELD ? 30 : 9;         // work this long, then let the page breathe (a phone's loading screen needs fewer pictures than it needs to end)
const FLOOR_OPEN = 0.86;    // a ray that lands on a floor under the open sky
// The darkest a place gets, as a share of the open sky's light. Not lower: the engine's haze is added
// over the picture without knowing about roofs, and once the exposure has opened up for a darker
// place than this, that haze shows as a milky veil over it.
const AO_FLOOR = 0.2;
const BURIED = 0.2;         // a face nobody can see, or one whose neighbours are all buried too
const UNDERSIDE = 0.36;     // the bottom of a small thing

const hit = { t: 0, nx: 0, ny: 0, nz: 0, i: 0, surf: 0 };

let yieldQueue = null;
let yieldPort = null;

export function bakeYield() {
  if (typeof MessageChannel === 'undefined') return new Promise((resolve) => setTimeout(resolve, 0));
  if (!yieldQueue) {
    // a message is a task of its own with no minimum delay, which a zero timeout is not
    yieldQueue = [];
    const ch = new MessageChannel();
    ch.port1.onmessage = () => {
      const fn = yieldQueue.shift();
      if (fn) fn();
    };
    yieldPort = ch.port2;
  }
  return new Promise((resolve) => {
    yieldQueue.push(resolve);
    yieldPort.postMessage(0);
  });
}

function smooth(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// One sampler per bake: sample(px, py, pz, nx, ny, nz) fills out.ao, out.r, out.g, out.b and returns
// false when the point lies inside a solid.
function makeSampler(world, def, rayCount) {
  const interior = !!(def.env && (def.env.interior || def.env.sky === 'none'));
  const far = interior ? 0.9 : 0.34;
  // outdoors only a wall a good way off is lit well enough to count: the far end of a container is not
  const near = interior ? 0.3 : 4;
  const farAt = interior ? 4 : 16;
  const dirs = new Float32Array(rayCount * 3);
  for (let i = 0; i < rayCount; i++) {
    // an even spiral, weighted by the cosine: more rays near the normal
    const u = (i + 0.5) / rayCount;
    const r = Math.sqrt(u);
    const phi = i * 2.399963229728653;
    dirs[i * 3] = r * Math.cos(phi);
    dirs[i * 3 + 1] = r * Math.sin(phi);
    dirs[i * 3 + 2] = Math.sqrt(1 - u);
  }
  const lights = [];
  const c = new THREE.Color();
  for (const l of def.lights || []) {
    c.set(l.color || '#ffffff');
    const k = (l.power !== undefined ? l.power : 40) / Math.PI;
    const d = l.dir || [0, -1, 0];
    const dl = Math.hypot(d[0], d[1], d[2]) || 1;
    const base = {
      x: l.p[0], y: l.p[1], z: l.p[2], r: c.r * k, g: c.g * k, b: c.b * k, range: l.range || 14,
      spot: l.k === 'spot', dx: d[0] / dl, dy: d[1] / dl, dz: d[2] / dl,
      cosOuter: Math.cos(Math.min(1.55, l.angle || 0.9)), cosInner: Math.cos(Math.min(1.55, (l.angle || 0.9) * 0.72)),
    };
    if (l.k === 'tube') {
      // a tube is three lamps along its length
      const len = l.len || 1.2;
      for (const f of [-0.33, 0, 0.33]) {
        lights.push(Object.assign({}, base, { spot: false, x: base.x + base.dx * len * f, y: base.y + base.dy * len * f, z: base.z + base.dz * len * f, r: base.r / 3, g: base.g / 3, b: base.b / 3 }));
      }
    } else {
      lights.push(base);
    }
  }
  // A lamp may stand inside the collision box of the thing that carries it (a street lamp's box is its
  // whole outline): light that reaches that box has reached the lamp.
  for (const l of lights) {
    l.own = rayWorld(world, l.x, l.y, l.z, 0, -1, 0, 0.01, hit, RAY_BULLET) && hit.t <= 0 ? hit.i : -2;
  }
  const out = { ao: 1, r: 0, g: 0, b: 0, rays: 0 };
  const floorY = world.floorY !== undefined ? world.floorY : -1e9;
  const AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const order = [0, 1, 2, 3, 4, 5];
  const dots = [0, 0, 0, 0, 0, 0];

  const inSolid = (x, y, z) => {
    out.rays++;
    return y < floorY || (rayWorld(world, x, y, z, 0, 1, 0, 0.01, hit, RAY_BULLET) && hit.t <= 0);
  };

  function sample(px, py, pz, nx, ny, nz) {
    let ox = px + nx * OFFSET;
    let oy = py + ny * OFFSET;
    let oz = pz + nz * OFFSET;
    out.ao = 0;
    out.r = 0;
    out.g = 0;
    out.b = 0;
    if (inSolid(ox, oy, oz)) {
      // The face lies in a recess of its own solid (a rod in front of a door, the side of a corner post):
      // step out of the solid sideways, the way nearest the normal first, and look round from there.
      for (let k = 0; k < 6; k++) dots[k] = AXES[k][0] * nx + AXES[k][1] * ny + AXES[k][2] * nz;
      order.sort((a, b) => dots[b] - dots[a]);
      let found = false;
      for (let step = 0; step < 2 && !found; step++) {
        const d = step ? 0.15 : 0.075;
        for (let k = 0; k < 5 && !found; k++) {
          const a = AXES[order[k]];
          const x = px + nx * 0.02 + a[0] * d;
          const y = py + ny * 0.02 + a[1] * d;
          const z = pz + nz * 0.02 + a[2] * d;
          if (!inSolid(x, y, z)) {
            ox = x;
            oy = y;
            oz = z;
            found = true;
          }
        }
      }
      if (!found) return false;
    }
    // a frame round the normal; the same one for every vertex of a flat face
    let tx;
    let ty;
    let tz;
    if (Math.abs(ny) < 0.99) {
      const l = Math.hypot(nz, nx);
      tx = nz / l;
      ty = 0;
      tz = -nx / l;
    } else {
      tx = 1;
      ty = 0;
      tz = 0;
    }
    const bx = ny * tz - nz * ty;
    const by = nz * tx - nx * tz;
    const bz = nx * ty - ny * tx;
    let open = 0;
    for (let i = 0; i < rayCount; i++) {
      const a = dirs[i * 3];
      const b = dirs[i * 3 + 1];
      const n = dirs[i * 3 + 2];
      const dx = tx * a + bx * b + nx * n;
      const dy = ty * a + by * b + ny * n;
      const dz = tz * a + bz * b + nz * n;
      out.rays++;
      if (!rayWorld(world, ox, oy, oz, dx, dy, dz, LONG, hit, RAY_BULLET)) {
        open += 1;
        continue;
      }
      const t = hit.t;
      if (hit.ny > 0.5 && dy < 0 && !interior) {
        // a floor: bright if the sky stands over it
        out.rays++;
        if (!rayWorld(world, ox + dx * t, oy + dy * t + 0.02, oz + dz * t, 0, 1, 0, LONG, hit, RAY_BULLET)) {
          open += FLOOR_OPEN;
          continue;
        }
      }
      open += far * smooth(near, farAt, t);
    }
    out.ao = AO_FLOOR + (1 - AO_FLOOR) * Math.pow(open / rayCount, 0.85);

    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      let lx = l.x - ox;
      let ly = l.y - oy;
      let lz = l.z - oz;
      const d2 = lx * lx + ly * ly + lz * lz;
      if (d2 > l.range * l.range) continue;
      const d = Math.sqrt(d2) || 1e-6;
      lx /= d;
      ly /= d;
      lz /= d;
      const ndl = nx * lx + ny * ly + nz * lz;
      if (ndl <= 0) continue;
      let k = ndl / Math.max(d2, 0.05);
      const w = 1 - Math.pow(d / l.range, 4);
      k *= w * w;
      if (l.spot) {
        const cs = -(lx * l.dx + ly * l.dy + lz * l.dz);
        if (cs <= l.cosOuter) continue;
        k *= smooth(l.cosOuter, l.cosInner, cs);
      }
      out.rays++;
      if (d > 0.06 && rayWorld(world, ox, oy, oz, lx, ly, lz, d - 0.03, hit, RAY_BULLET) && hit.i !== l.own) continue;
      out.r += l.r * k;
      out.g += l.g * k;
      out.b += l.b * k;
    }
    return true;
  }
  return { sample, out };
}

// The six faces of a box as (normal axis, sign, the two axes across it).
const FACES = [[0, 1, 2, 1], [0, -1, 2, 1], [1, 1, 0, 2], [1, -1, 0, 2], [2, 1, 0, 1], [2, -1, 0, 1]];

export async function bakeStatic(parts, world, def, quality, onProgress) {
  const t0 = performance.now();
  const density = typeof quality === 'number' ? quality : (quality && quality.bakeDensity) || 1;
  const rayCount = density >= 2 ? 16 : density >= 1 ? 12 : 8;
  const cell = 0.5 / density;
  const boxCell = 1.7 / Math.sqrt(density);
  const sampler = makeSampler(world, def, rayCount);
  const out = sampler.out;
  const sample = sampler.sample;
  const stats = { samples: 0, rays: 0, boxes: 0, ms: 0, slices: 0, worstMs: 0 };

  let sliceStart = performance.now();
  const breathe = async () => {
    const now = performance.now();
    if (now - sliceStart < SLICE_MS) return;
    stats.worstMs = Math.max(stats.worstMs, now - sliceStart);
    stats.slices++;
    await bakeYield();
    sliceStart = performance.now();
  };

  // ---- 1. which fan each vertex uses --------------------------------------------------------------
  const sp = [];            // the fans: position and normal, six numbers each
  const fanOf = new Map();
  const work = [];
  const boxes = new Map();  // box object -> { faces, point }
  let total = 0;
  for (const part of parts) {
    const pos = part.geo.attributes.position;
    const nor = part.geo.attributes.normal;
    const n = pos.count;
    const P = pos.array;
    const N = nor.array;
    const fan = new Int32Array(n).fill(-1);
    const mode = new Uint8Array(n);        // 0 vertex, 1 box, 2 point, 3 none
    const owner = new Int32Array(n).fill(-1);
    const ranges = part.ranges || [];
    for (let r = 0; r < ranges.length; r++) {
      const g = ranges[r];
      const m = g.mode === 'box' ? 1 : g.mode === 'point' ? 2 : g.mode === 'none' ? 3 : 0;
      if (m === 0) continue;
      for (let i = g.start, e = g.start + g.count; i < e; i++) {
        mode[i] = m;
        owner[i] = r;
      }
      if ((m === 1 || m === 2) && g.box && !boxes.has(g.box)) boxes.set(g.box, { faces: null, point: null });
    }
    for (let i = 0; i < n; i++) {
      if (mode[i] !== 0) continue;
      const nx = N[i * 3];
      const ny = N[i * 3 + 1];
      const nz = N[i * 3 + 2];
      const qx = nx > 0.4 ? 2 : nx < -0.4 ? 0 : 1;
      const qy = ny > 0.4 ? 2 : ny < -0.4 ? 0 : 1;
      const qz = nz > 0.4 ? 2 : nz < -0.4 ? 0 : 1;
      const ix = Math.min(8191, Math.max(0, Math.round(P[i * 3] / cell) + 4096));
      const iy = Math.min(1023, Math.max(0, Math.round(P[i * 3 + 1] / cell) + 256));
      const iz = Math.min(8191, Math.max(0, Math.round(P[i * 3 + 2] / cell) + 4096));
      const key = ((ix * 8192 + iz) * 1024 + iy) * 32 + qx * 9 + qy * 3 + qz;
      let id = fanOf.get(key);
      if (id === undefined) {
        id = sp.length / 6;
        fanOf.set(key, id);
        sp.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], nx, ny, nz);
      }
      fan[i] = id;
      if ((i & 8191) === 8191) await breathe();
    }
    work.push({ part, fan, mode, owner, ranges });
    total += n;
    await breathe();
  }
  const fanCount = sp.length / 6;

  // how much there is to do, for the progress
  let boxFans = 0;
  for (const box of boxes.keys()) {
    const s = box.size;
    for (const f of FACES) {
      if (f[0] === 1 && f[1] < 0) continue;
      boxFans += Math.min(6, Math.max(2, Math.ceil(s[f[2]] / boxCell) + 1)) * Math.min(6, Math.max(2, Math.ceil(s[f[3]] / boxCell) + 1));
    }
  }
  const allFans = fanCount + boxFans + 1;
  let done = 0;
  const report = () => {
    if (onProgress) onProgress(Math.min(1, done / allFans));
  };

  // ---- 2. the fans of the big geometry ------------------------------------------------------------
  const fao = new Float32Array(fanCount);
  const fl = new Float32Array(fanCount * 3);
  const ok = new Uint8Array(fanCount);
  for (let i = 0; i < fanCount; i++) {
    if (sample(sp[i * 6], sp[i * 6 + 1], sp[i * 6 + 2], sp[i * 6 + 3], sp[i * 6 + 4], sp[i * 6 + 5])) {
      ok[i] = 1;
      fao[i] = out.ao;
      fl[i * 3] = out.r;
      fl[i * 3 + 1] = out.g;
      fl[i * 3 + 2] = out.b;
    }
    if ((i & 31) === 31) {
      done = i;
      await breathe();
      if ((i & 1023) === 1023) report();
    }
  }
  done = fanCount;
  report();

  // ---- 3. buried vertices take what their neighbours along the surface have -----------------------
  for (let pass = 0; pass < 2; pass++) {
    const sum = new Float32Array(fanCount * 4);
    const cnt = new Uint16Array(fanCount);
    for (const w of work) {
      const index = w.part.geo.index;
      if (!index) continue;
      const I = index.array;
      const fan = w.fan;
      for (let t = 0; t < I.length; t += 3) {
        for (let e = 0; e < 3; e++) {
          const a = fan[I[t + e]];
          if (a < 0 || ok[a]) continue;
          for (let o = 1; o < 3; o++) {
            const b = fan[I[t + (e + o) % 3]];
            if (b < 0 || !ok[b] || cnt[a] > 60000) continue;
            sum[a * 4] += fao[b];
            sum[a * 4 + 1] += fl[b * 3];
            sum[a * 4 + 2] += fl[b * 3 + 1];
            sum[a * 4 + 3] += fl[b * 3 + 2];
            cnt[a]++;
          }
        }
        if ((t & 32767) === 32766) await breathe();
      }
      await breathe();
    }
    let mended = 0;
    for (let i = 0; i < fanCount; i++) {
      if (ok[i] || !cnt[i]) continue;
      fao[i] = sum[i * 4] / cnt[i];
      fl[i * 3] = sum[i * 4 + 1] / cnt[i];
      fl[i * 3 + 1] = sum[i * 4 + 2] / cnt[i];
      fl[i * 3 + 2] = sum[i * 4 + 3] / cnt[i];
      ok[i] = 2;
      mended++;
    }
    if (!mended) break;
  }
  for (let i = 0; i < fanCount; i++) if (!ok[i]) fao[i] = BURIED;

  // ---- 4. the small things: fans on the faces of their boxes --------------------------------------
  const v = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const rot = new THREE.Matrix3();
  let boxNo = 0;
  for (const [box, res] of boxes) {
    const s = box.size;
    const h = [s[0] / 2, s[1] / 2, s[2] / 2];
    rot.setFromMatrix4(box.m);
    res.faces = [];
    for (const f of FACES) {
      const a = f[0];
      const sign = f[1];
      const ua = f[2];
      const va = f[3];
      const nu = Math.min(6, Math.max(2, Math.ceil(s[ua] / boxCell) + 1));
      const nv = Math.min(6, Math.max(2, Math.ceil(s[va] / boxCell) + 1));
      const grid = { nu, nv, d: new Float32Array(nu * nv * 4) };
      res.faces.push(grid);
      if (a === 1 && sign < 0) {
        for (let k = 0; k < nu * nv; k++) grid.d[k * 4] = UNDERSIDE;
        continue;
      }
      nrm.set(0, 0, 0).setComponent(a, sign).applyMatrix3(rot).normalize();
      let sum = 0;
      let good = 0;
      const bad = [];
      for (let j = 0; j < nv; j++) {
        for (let i = 0; i < nu; i++) {
          const q = [0, h[1], 0];
          q[a] += sign * h[a];
          q[ua] += (i / (nu - 1) * 2 - 1) * h[ua] * 0.9;
          q[va] += (j / (nv - 1) * 2 - 1) * h[va] * 0.9;
          v.set(q[0], q[1], q[2]).applyMatrix4(box.m);
          const k = (j * nu + i) * 4;
          if (sample(v.x, v.y, v.z, nrm.x, nrm.y, nrm.z)) {
            grid.d[k] = out.ao;
            grid.d[k + 1] = out.r;
            grid.d[k + 2] = out.g;
            grid.d[k + 3] = out.b;
            sum += out.ao;
            good++;
          } else {
            bad.push(k);
          }
        }
      }
      // a corner of the face inside a wall takes the face's own average; a face wholly inside is hidden
      for (const k of bad) grid.d[k] = good ? sum / good * 0.8 : BURIED;
      done += nu * nv;
    }
    v.set(0, s[1], 0).applyMatrix4(box.m);
    res.point = sample(v.x, v.y, v.z, 0, 1, 0) ? [out.ao, out.r, out.g, out.b] : [0.5, 0, 0, 0];
    res.inv = new THREE.Matrix4().copy(box.m).invert();
    res.rotT = new THREE.Matrix3().copy(rot).transpose();
    res.h = h;
    boxNo++;
    if ((boxNo & 3) === 3) {
      await breathe();
      report();
    }
  }
  stats.boxes = boxes.size;

  // ---- 5. write the attributes -------------------------------------------------------------------
  const q = [0, 0, 0];
  const nl = [0, 0, 0];
  for (const w of work) {
    const geo = w.part.geo;
    const P = geo.attributes.position.array;
    const N = geo.attributes.normal.array;
    const n = geo.attributes.position.count;
    const ao = new Float32Array(n);
    const L = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const m = w.mode[i];
      if (m === 0) {
        const f = w.fan[i];
        ao[i] = fao[f];
        L[i * 3] = fl[f * 3];
        L[i * 3 + 1] = fl[f * 3 + 1];
        L[i * 3 + 2] = fl[f * 3 + 2];
        if ((i & 16383) === 16383) await breathe();
        continue;
      }
      const g = w.ranges[w.owner[i]];
      const res = g.box ? boxes.get(g.box) : null;
      if (m === 3 || !res) {
        ao[i] = g.value !== undefined ? g.value : 1;
        continue;
      }
      if (m === 2) {
        ao[i] = res.point[0];
        L[i * 3] = res.point[1];
        L[i * 3 + 1] = res.point[2];
        L[i * 3 + 2] = res.point[3];
        continue;
      }
      // where the vertex is in its box (-1..1 on each axis) and which way it faces in the box's frame
      v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(res.inv);
      const height = v.y;
      q[0] = v.x / (res.h[0] || 1);
      q[1] = (v.y - res.h[1]) / (res.h[1] || 1);
      q[2] = v.z / (res.h[2] || 1);
      nrm.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).applyMatrix3(res.rotT);
      nl[0] = nrm.x;
      nl[1] = nrm.y;
      nl[2] = nrm.z;
      let wsum = 0;
      let a0 = 0;
      let r0 = 0;
      let g0 = 0;
      let b0 = 0;
      for (let a = 0; a < 3; a++) {
        const wt = nl[a] * nl[a];
        if (wt < 0.02) continue;
        const grid = res.faces[a * 2 + (nl[a] > 0 ? 0 : 1)];
        const f = FACES[a * 2];
        const gu = Math.min(1, Math.max(0, (q[f[2]] / 0.9 + 1) / 2)) * (grid.nu - 1);
        const gv = Math.min(1, Math.max(0, (q[f[3]] / 0.9 + 1) / 2)) * (grid.nv - 1);
        const iu = Math.min(grid.nu - 2, Math.floor(gu));
        const iv = Math.min(grid.nv - 2, Math.floor(gv));
        const fu = gu - iu;
        const fv = gv - iv;
        const k00 = (iv * grid.nu + iu) * 4;
        const k10 = k00 + 4;
        const k01 = k00 + grid.nu * 4;
        const k11 = k01 + 4;
        const w00 = (1 - fu) * (1 - fv) * wt;
        const w10 = fu * (1 - fv) * wt;
        const w01 = (1 - fu) * fv * wt;
        const w11 = fu * fv * wt;
        const d = grid.d;
        a0 += d[k00] * w00 + d[k10] * w10 + d[k01] * w01 + d[k11] * w11;
        r0 += d[k00 + 1] * w00 + d[k10 + 1] * w10 + d[k01 + 1] * w01 + d[k11 + 1] * w11;
        g0 += d[k00 + 2] * w00 + d[k10 + 2] * w10 + d[k01 + 2] * w01 + d[k11 + 2] * w11;
        b0 += d[k00 + 3] * w00 + d[k10 + 3] * w10 + d[k01 + 3] * w01 + d[k11 + 3] * w11;
        wsum += wt;
      }
      if (wsum < 1e-6) wsum = 1;
      // where it stands on something, its sides darken toward the foot
      const foot = nl[1] < 0.6 ? 0.72 + 0.28 * smooth(0, 0.22, height) : 1;
      ao[i] = a0 / wsum * foot;
      L[i * 3] = r0 / wsum;
      L[i * 3 + 1] = g0 / wsum;
      L[i * 3 + 2] = b0 / wsum;
      if ((i & 4095) === 4095) await breathe();
    }
    geo.setAttribute('bakeAO', new THREE.BufferAttribute(ao, 1));
    geo.setAttribute('bakeL', new THREE.BufferAttribute(L, 3));
    await breathe();
  }

  stats.samples = fanCount + boxFans;
  stats.rays = out.rays;
  stats.vertices = total;
  stats.ms = performance.now() - t0;
  if (onProgress) onProgress(1);
  return stats;
}
