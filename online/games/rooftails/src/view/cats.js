// All cats of the picture in one BatchedMesh: heads, legs, tails, raincoats, tanks, and the paws below walking furniture.
// Ghosts are the same parts in a second, see-through batch. The poses come from catpose.js.
import * as THREE from 'three';
import { BLASTERS, COATS, KINDS } from '../core/tables.js';
import { toGeometry } from './geometry.js';
import { surfaceMaterial } from './surface.js';
import { MUZZLE, PART, PARTS, buildPart } from './catkit.js';
import { advance, createGait, point, poseCat, posePatrol, posePaws, recycle } from './catpose.js';
import { INNOCENTS } from './props.js';

const PATTERNS = ['plain', 'tuxedo', 'calico', 'tabby', 'siamese', 'zebra', 'galaxy'], MAX = 900, MAX_GHOST = 420;
/** Rows of the coat texture: one per coat, 16 + n for raincoats */
function coatTexture() {
  const data = new Float32Array(4 * 32 * 4), c = new THREE.Color();
  COATS.forEach((coat, row) => coat.colors.forEach((hex, i) => {
    c.set(hex);
    data.set([c.r, c.g, c.b, i === 3 ? PATTERNS.indexOf(coat.pattern) / 255 : 1], (row * 4 + i) * 4);
  }));
  const t = new THREE.DataTexture(data, 4, 32, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

/** Collects parts of one picture into a BatchedMesh with a fixed number of places */
function crowd(name, max, material, geometries, shadow) {
  let vertices = 0, indices = 0;
  for (const g of geometries) [vertices, indices] = [vertices + g.attributes.position.count, indices + g.index.count];
  const batch = new THREE.BatchedMesh(max, vertices, indices, material), ids = geometries.map((g) => batch.addGeometry(g));
  batch.name = name;
  batch.castShadow = shadow;
  batch.receiveShadow = shadow;
  batch.frustumCulled = false;
  batch.perObjectFrustumCulled = false;
  batch.sortObjects = false;
  for (let i = 0; i < max; i++) batch.setVisibleAt(batch.addInstance(ids[0]), false);
  batch.setColorAt(0, new THREE.Vector4(0, 0, 0, 0));
  const M = batch._matricesTexture.image.data, C = batch._colorsTexture.image.data, info = batch._instanceInfo;
  C.fill(0);
  let used = 0, before = 0;
  return {
    batch,
    get used() { return used; },
    begin() { used = 0; },
    add(geometry, m, a, b, c, d) {
      if (used >= max) return;
      const o = used * 16, row = info[used], id = ids[geometry];
      M[o] = m[0]; M[o + 1] = m[1]; M[o + 2] = m[2]; M[o + 3] = 0;
      M[o + 4] = m[3]; M[o + 5] = m[4]; M[o + 6] = m[5]; M[o + 7] = 0;
      M[o + 8] = m[6]; M[o + 9] = m[7]; M[o + 10] = m[8]; M[o + 11] = 0;
      M[o + 12] = m[9]; M[o + 13] = m[10]; M[o + 14] = m[11]; M[o + 15] = 1;
      C[used * 4] = a; C[used * 4 + 1] = b; C[used * 4 + 2] = c; C[used * 4 + 3] = d;
      if (row.geometryIndex !== id) batch.setGeometryIdAt(used, id);
      if (!row.visible) batch.setVisibleAt(used, true);
      used++;
    },
    end() {
      for (let i = used; i < before; i++) batch.setVisibleAt(i, false);
      before = used;
      batch._matricesTexture.needsUpdate = batch._colorsTexture.needsUpdate = true;
      batch._visibilityChanged = true;
      batch.visible = used > 0;
    },
    dispose() {
      batch.removeFromParent();
      batch.dispose();
    },
  };
}

export function createCats(scene, light) {
  const coats = coatTexture(), material = surfaceMaterial(light, { defines: { CAT: 1 }, uniforms: { uCoats: { value: coats } } });
  const ghostly = surfaceMaterial(light, { defines: { GHOST: 1 }, uniforms: { uGhostA: { value: new THREE.Color('#4f8fe0') }, uGhostB: { value: new THREE.Color('#d9f6ff') } }, transparent: true, depthWrite: false });
  const geometries = PARTS.flatMap(([name]) => [toGeometry(buildPart(name, 0)), toGeometry(buildPart(name, 1))]);
  const solid = crowd('cats', MAX, material, geometries, true), clear = crowd('ghosts', MAX_GHOST, ghostly, geometries, false), gaits = new Map(), muzzles = new Map(), heads = new Map(), flung = [];
  for (const g of geometries) g.dispose();
  // Ghosts first write only their depth. Then a ghost is one smooth shape instead of a pile of glass parts. Same batch, second material.
  const veil = surfaceMaterial(light, { defines: { GHOST: 1, DEPTH_ONLY: 1 }, transparent: true, colorWrite: false }), shell = Object.create(clear.batch);
  Object.assign(shell, { material: veil, renderOrder: 3, name: 'ghost depth', parent: null, children: [] });
  clear.batch.renderOrder = 4;
  scene.add(solid.batch, clear.batch, shell);
  let market = true, lod = 13;

  const memory = (key, seed) => {
    if (!gaits.has(key)) gaits.set(key, createGait(seed));
    return gaits.get(key);
  };
  /** Writer for one cat: part name to instance, with coat, wetness and flash */
  const writer = (to, far, row, rain, wet, flash, alpha) => (name, m) => {
    const p = PART[name];
    if (far && (name === 'lid' || name === 'glass')) return;
    to.add(p.index * 2 + far, m, (p.place === 6 || name === 'coat' || name === 'sleeve' ? 16 + rain : row) / 32, to === clear ? alpha : (name === 'coat' || name === 'sleeve' ? 6 : p.place) / 32, wet, flash);
  };

  const cats = {
    material, solid, clear, gaits,
    /** Which tank and blasters: neon toy or copper sprayer */
    skin: (world) => void (market = world !== 'village'),
    /** Something happened to a cat: shot, blow (backfire), hurt, stomp. t = view clock */
    react(seat, what, t) {
      const g = gaits.get(seat);
      if (g) g[what] = t;
    },
    /** A soaked cat spins out of its broken disguise */
    fling: (seat, at, coat, t) => void flung.push({ seat, at, coat, t }),
    muzzle: (seat) => muzzles.get(seat) ?? null,
    head: (seat) => heads.get(seat) ?? null,

    update(frame, clock, dt, camera, director, props, fx) {
      recycle();
      solid.begin();
      clear.begin();
      const eye = camera.position, seen = new Set(), { phase } = frame.match, wetOf = (a) => (a.wet ? 1 : 0);
      muzzles.clear();
      heads.clear();
      if (phase !== 'podium') for (const a of frame.actors) {
        const g = memory(a.seat, a.seat * 1.7 + 0.3);
        seen.add(a.seat);
        if (g.form !== a.form) Object.assign(g, createGait(a.seat * 1.7 + 0.3), { form: a.form });
        advance(g, a, clock, dt);
        const d = Math.hypot(a.x - eye.x, a.y + 0.4 - eye.y, a.z - eye.z), far = d > lod ? 1 : 0, coat = a.looks[0] % COATS.length, flash = Math.max(0, 1 - (clock - g.hurt) / 0.16);
        // The camera is inside the own cat when it stands with its back to a wall.
        if (d < 0.42) continue;
        const alpha = a.alpha ?? 1, o = { x: a.x, y: a.y, z: a.z, yaw: a.yaw, pitch: a.pitch, t: clock, pose: a.pose, wet: a.wet, collar: a.looks[1], wings: a.looks[3], tank: a.tank / (BLASTERS[a.blaster]?.tank ?? 8), blaster: a.blaster, market };
        if (a.form === 'ghost' || alpha < 0.95) {
          const write = writer(clear, far, coat, a.looks[2], 0, 0, a.form === 'ghost' ? (a.me ? 0.5 : 0.95) * alpha : alpha);
          if (a.form === 'ghost') Object.assign(o, { fly: true, sheet: a.looks[5] === 1, lift: Math.sin(clock * 1.7 + a.seat) * 0.035 - 0.05, pose: 'glide' });
          if (a.form === 'patrol') posePatrol(write, g, o);
          else poseCat(write, g, o);
          continue;
        }
        const write = writer(solid, far, coat, a.looks[2], wetOf(a), flash, 1);
        if (a.form === 'patrol') {
          const r = posePatrol(write, g, o), m = MUZZLE[a.blaster] ?? MUZZLE[0];
          muzzles.set(a.seat, point(r.gun, m[0], m[1], m[2]));
          heads.set(a.seat, point(r.head, 0, 0, -0.1));
        } else heads.set(a.seat, point(poseCat(write, g, o), 0, 0.14, -0.3));
      }
      for (const key of gaits.keys()) if (typeof key === 'number' && !seen.has(key)) gaits.delete(key);

      // Paws and tail below everything that walks
      if (props?.round) for (let i = INNOCENTS; i < props.poses.length; i++) {
        const q = props.poses[i];
        if (!q.on || q.paws <= 0) continue;
        const k = KINDS[q.kind], far = Math.hypot(q.x - eye.x, q.y - eye.y, q.z - eye.z) > lod ? 1 : 0;
        posePaws(writer(solid, far, 0, 0, q.wet, 0, 1), { x: q.x, y: q.y, z: q.z, yaw: q.yaw, k, amount: q.paws, step: q.step, act: q.act, t: clock, id: i });
      }

      for (let i = flung.length - 1; i >= 0; i--) {
        const f = flung[i], t = clock - f.t;
        if (t > 1.15) {
          flung.splice(i, 1);
          continue;
        }
        const g = memory('flung' + f.seat, f.seat), y = f.at[1] + 0.25 + 3.4 * t - 3.6 * t * t, shrink = 1 - Math.max(0, (t - 0.85) / 0.3);
        advance(g, { x: f.at[0], y: f.at[1], z: f.at[2], yaw: 0, speed: 0, pose: 'fall', form: 'cat' }, clock, dt);
        poseCat(writer(solid, 0, f.coat % COATS.length, 0, 1, Math.max(0, 1 - t * 5), 1), g, { x: f.at[0], y: Math.max(f.at[1], y), z: f.at[2], yaw: t * 13, t: clock, pose: 'fall', wet: true, scale: Math.max(0.05, shrink) });
      }
      for (const a of fx?.alarms ?? []) {
        const q = props?.at(a.id), t = clock - a.t;
        if (!q?.on) continue;
        const u = Math.min(1, t / 0.16), s = (0.6 + 0.55 * Math.sin(u * 2.2)) * (1 - Math.max(0, (t - 0.85) / 0.25)) * 1.15, yaw = camera.rotation.y;
        writer(solid, 0, 0, 0, 0, 0, 1)('alarm', [Math.cos(yaw) * s, 0, -Math.sin(yaw) * s, 0, s, 0, Math.sin(yaw) * s, 0, Math.cos(yaw) * s, q.x, q.y + KINDS[q.kind].h + 0.08 + Math.abs(Math.sin(t * 9)) * 0.05, q.z]);
      }
      for (const i of frame.items ?? []) if (PART[i.type]) {
        const a = i.type === 'sprinkler' ? clock * 7 : i.id * 1.3;
        writer(solid, 0, 0, 0, 0, 0, 1)(i.type, [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a), i.x, i.y, i.z]);
      }

      // The Reveal: the furniture opens its eyes, winks, and out comes the cat.
      const s = director?.stop;
      if (s && s.t > 0.3) {
        const k = KINDS[s.kind], seat = frame.seats.find((q) => q.seat === s.seat), row = (seat?.looks[0] ?? 0) % COATS.length, open = Math.min(1, (s.t - 0.3) / 0.12) * (Math.abs(s.t - 0.62) < 0.05 ? 0.2 : 1), wink = s.t > 0.82 && s.t < 1.1 ? 1 : 0;
        if (s.t < 1.3) {
          const big = Math.max(0.75, Math.min(2, k.h * 1.5)), y = s.y + Math.max(0.1, k.h * (k.h > 0.8 ? 0.74 : 0.6)), front = (k.round ? k.w : k.d) / 2, write = writer(solid, 0, row, 0, 0, 0, 1);
          for (const e of [-1, 1]) {
            const x = e * Math.min(k.w * 0.26, 0.058 * big + 0.012), shut = e > 0 && wink, c = Math.cos(s.yaw), q = Math.sin(s.yaw), z = -front - 0.012 * big + (k.round ? front - Math.sqrt(Math.max(0, front * front - x * x)) : 0), m = [c * big, 0, -q * big, 0, big * (shut ? 1 : open), 0, q * big, 0, c * big, s.x + c * x + q * z, y, s.z - q * x + c * z];
            write(shut ? 'lid' : 'eye', m);
          }
        } else {
          const t = s.t - 1.3, g = memory('reveal', s.seat), up = Math.max(0, 0.75 * Math.sin(Math.min(1, t / 0.55) * Math.PI)), yaw = Math.atan2(-(eye.x - s.x), -(eye.z - s.z));
          advance(g, { x: s.x, y: s.y, z: s.z, yaw, speed: 0, pose: t < 0.5 ? 'jump' : 'laugh', form: 'cat' }, clock, dt);
          poseCat(writer(solid, 0, row, 0, 0, 0, 1), g, { x: s.x, y: s.y + up, z: s.z, yaw, t: clock, pose: t < 0.5 ? 'jump' : 'laugh', collar: seat?.looks[1], scale: Math.min(1.25, 0.5 + t * 3) });
        }
      }

      // Podium: the best three on their blocks
      const p = director?.podium;
      if (phase === 'podium' && p && frame.match.result) {
        const rows = [...frame.match.result.rows].sort((a, b) => b.score - a.score), c = Math.cos(p.yaw), q = Math.sin(p.yaw), at = (x, z) => [p.x + c * x + q * z, p.z - q * x + c * z];
        [[0, 0.46], [-0.95, 0.32], [0.95, 0.22]].forEach(([x, h], i) => {
          const r = rows[i], [wx, wz] = at(x, 0);
          if (!r) return;
          const seat = frame.seats.find((v) => v.seat === r.seat), row = (seat?.looks[0] ?? r.seat) % COATS.length, write = writer(solid, 0, row, seat?.looks[2] ?? 0, 0, 0, 1), g = memory('podium' + i, i * 1.3 + 0.4);
          write('block' + (i + 1), [c, 0, -q, 0, 1, 0, q, 0, c, wx, p.y, wz]);
          advance(g, { x: wx, y: p.y + h, z: wz, yaw: p.yaw, speed: 0, pose: 'idle', form: 'cat' }, clock, dt);
          const o = { x: wx, y: p.y + h, z: wz, yaw: p.yaw + x * -0.18, t: clock, pose: 'idle', collar: seat?.looks[1], happy: true, wings: seat?.looks[3], tank: 1, market, blaster: 0, scale: i === 0 ? 1.22 : 1.1, pitch: 0.1 };
          if (seat?.role === 'patrol') posePatrol(write, g, o);
          else poseCat(write, g, { ...o, pose: 'sit' });
        });
      }
      solid.end();
      clear.end();
      shell.visible = clear.batch.visible;
    },
    quality(q) {
      lod = q.cats;
    },
    dispose() {
      solid.dispose();
      shell.removeFromParent();
      clear.dispose();
      veil.dispose();
      material.dispose();
      ghostly.dispose();
      coats.dispose();
    },
  };
  return cats;
}
