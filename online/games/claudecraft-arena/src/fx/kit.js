// The tool box between the batches and the moves: loads the sheets, knows where bodies are, how strong an effect may be, throws the
// building blocks every blow is made of, and plays things later without closures.
import * as THREE from 'three';
import { CLASSES } from '../data/classes.js';
import { has } from '../protocol.js';
import { ANCHORS, createDecals, createPuffs, createShared, createShells, createSigns, createSprites } from './batches.js';
import { CLASS_LIGHT, D, linear, R } from './colors.js';
import { B, G, H, N, P } from './recipes.js';
import { createRibbons } from './ribbons.js';
import { createSolids } from './solids.js';

export const FEET = 1, WEAPON = 13, CHEST = 25, WORLD = 37;
const UNITS = 12, PART = { feet: 0, chest: 0.58, head: 0.88, over: 1.15, hand: 0.55, weapon: 0.6 };
export const SAND = [0.69, 0.36, 0.13], SNOW = [0.75, 0.82, 0.9], STONE = [0.35, 0.31, 0.27];

export function createKit(ctx) {
  const { scene, camera, gfx } = ctx.engine, shared = createShared(), { uniforms, anchors } = shared;
  const sprites = createSprites(scene, shared), puffs = createPuffs(scene, shared), decals = createDecals(scene, shared), signs = createSigns(scene, shared), ribbons = createRibbons(scene, shared), shells = createShells(scene, shared), solids = createSolids(scene, shared);
  const spot = new THREE.Vector3(), feet = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), ahead = new THREE.Vector3(), out = { x: 0, y: 0, z: 0 };
  const jobs = Array.from({ length: 160 }, () => ({ at: Infinity, fn: null, a: 0, b: 0, c: 0, d: 0, e: 0, f: 0 }));
  let now = 0, frame = null, nextWorld = 0, few = 1;

  const kit = {
    ctx, sprites, puffs, decals, signs, ribbons, shells, solids, shared,
    N, P, G, B, H, D, R,
    get now() {
      return now;
    },
    get frame() {
      return frame;
    },
    /** Quality 0..1 of the particle count */
    get density() {
      return few;
    },
    async load(assets) {
      const get = (name, repeat = false, anisotropy = 1) => assets.texture('fx/' + name + '.webp', { srgb: false, flipY: false, repeat, anisotropy });
      const [shapes, puff, ground, circles, noise] = await Promise.all([get('shapes'), get('puff'), get('ground', false, 8), get('circles', false, 8), get('noise', true)]);
      Object.assign(uniforms.uShapes, { value: shapes });
      Object.assign(uniforms.uPuff, { value: puff });
      Object.assign(uniforms.uGround, { value: ground });
      Object.assign(uniforms.uCircles, { value: circles });
      Object.assign(uniforms.uNoise, { value: noise });
      for (const b of [sprites.pool.mesh, puffs.pool.mesh, decals.pool.mesh, signs.mesh, ribbons.mesh, shells.pool.mesh, solids.mesh]) for (const key in b.material.uniforms) if (uniforms[key]) b.material.uniforms[key] = uniforms[key];
    },
    /** Particle budget of a quality level: 1600 on desktops, 500 on phones */
    quality(share, phone) {
      few = phone ? 0.5 * Math.min(1, share * 1.2) : Math.max(0.4, share);
      sprites.density = few;
      puffs.density = phone ? 0.55 : Math.max(0.5, share);
      sprites.pool.most(phone ? 390 : 1300 * Math.max(0.45, share));
      puffs.pool.most(phone ? 110 : 300 * Math.max(0.45, share));
    },
    meshes: [sprites.pool.mesh, puffs.pool.mesh, decals.pool.mesh, signs.mesh, ribbons.mesh, shells.pool.mesh, solids.mesh],

    // ---- where things are
    unit: (slot) => (slot == null ? null : (frame?.units[slot] ?? null)),
    floor: (x, z) => ctx.parts.world?.height?.(x, z) ?? 0,
    tall: (u) => (u.form === 'fighter' ? CLASSES[u.cls].height * (u.size || 1) : 0.7),
    /** Position of a part of a body. Shared vector: copy what you keep */
    at(slot, part = 'chest', to = spot) {
      const u = frame.units[slot], fighters = ctx.parts.fighters;
      const p = fighters?.position?.(slot, to, part);
      if (p && Number.isFinite(p.x + p.y + p.z)) return p;
      return to.set(u.x, u.y + kit.tall(u) * PART[part], u.z);
    },
    feet: (slot) => {
      const u = frame.units[slot];
      return feet.set(u.x, u.y, u.z);
    },
    /** Unit vectors of a body: right, up, ahead */
    axes(yaw, tilt = 0) {
      ahead.set(Math.sin(yaw), 0, Math.cos(yaw));
      right.set(-ahead.z, 0, ahead.x);
      up.set(0, 1, 0);
      if (tilt) ahead.multiplyScalar(Math.cos(tilt)), (ahead.y = Math.sin(tilt));
      kit.right = right; kit.up = up; kit.ahead = ahead;
      return kit;
    },
    right, up, ahead,
    /** An anchor in the world for things that turn around a point (swirl) */
    pin(x, y, z) {
      const i = WORLD + (nextWorld = (nextWorld + 1) % (ANCHORS - WORLD));
      anchors[i].set(x, y, z, 0);
      return i;
    },
    /** How loud an effect may be: full when it is mine or meets me, 60% for friends, a bit less for strangers */
    power(by, to = null) {
      const me = frame?.me;
      if (!me || frame.screen !== 'play') return 0.85;
      if (by === me.slot || to === me.slot) return 1;
      const from = by == null ? null : frame.units[by];
      return from?.ally ? 0.6 : 0.85;
    },
    hidden: (u) => !u.on || u.form === 'out' || (has(u, 'fade') && !u.ally),

    /** Run fn(kit, a, b, c, d, e, f) later. No closures needed */
    later(seconds, fn, a, b, c, d, e, f) {
      let job = jobs[0];
      for (const j of jobs) if (j.at === Infinity) {
        job = j;
        break;
      }
      Object.assign(job, { at: now + seconds, fn, a, b, c, d, e, f });
    },

    // ---- building blocks. p: strength 0..1
    /** The flash of a blow */
    impact(x, y, z, ramp, { k = 1, p = 1, sparks = 8, dir = null, star = N.star, ring = false, second = -1 } = NONE) {
      const near = kit.towards(x, y, z, 0.45);
      sprites.put(star, near.x, near.y, near.z, 0, 0, 0, k * (0.8 + 0.2 * p), 0, 0, ramp, 1, p);
      sprites.put(N.halo, near.x, near.y, near.z, 0, 0, 0, k * 1.1, 0, 0, ramp, 1, p * 0.8);
      if (sparks) sprites.burst(N.spark, sparks * p, x, y, z, { dir: dir ?? UP, k: 0.75 + k * 0.35, ramp, alpha: p });
      if (ring) sprites.put(N.ring, near.x, near.y, near.z, 0, 0, 0, k, 0, 0.02, second >= 0 ? second : ramp, 1, p);
    },
    /** A point moved towards the camera, so that a body does not cover the flash */
    towards(x, y, z, by) {
      const dx = camera.position.x - x, dy = camera.position.y - y, dz = camera.position.z - z, l = Math.hypot(dx, dy, dz) || 1;
      out.x = x + (dx / l) * by; out.y = y + (dy / l) * by; out.z = z + (dz / l) * by;
      return out;
    },
    ground(rgb = null) {
      return rgb ?? (frame?.match.arena === 'lion' ? SNOW : SAND);
    },
    dust(x, z, count = 10, k = 1, p = 1, speed = 1) {
      puffs.burst(P.dustRing, count * p, x, kit.floor(x, z) + 0.12, z, { k, speed, rgb: kit.ground(), alpha: 0.6 + 0.4 * p });
    },
    /** A flat wave over the floor and a low wall behind it */
    wave(x, z, r, ramp, { p = 1, life = 0.42, from = 0.3, wall = 0, w = 0.5, look = B.ring, delay = 0, bright = 1 } = NONE) {
      const y = kit.floor(x, z) + 0.09;
      ribbons.ring(look, life, x, y, z, from, r, w * (0.7 + r * 0.12), { ramp, alpha: p, delay, bright });
      if (wall) ribbons.ring(B.wall, life * 0.9, x, y, z, from, r * 0.97, 0.1, { ramp, alpha: p * 0.85, h: wall, wave: 0.35, lean: 0.12, delay, bright });
    },
    decal(e, x, z, size, opt) {
      decals.put(e, x, kit.floor(x, z), z, size, opt);
    },
    /** Small stones that jump out of the floor */
    rubble(x, z, count, k = 1, p = 1, dir = null, glow = 0) {
      const rgb = frame?.match.arena === 'lion' ? SNOW : STONE, n = Math.round(count * p * Math.max(0.6, few));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = (2 + Math.random() * 3.5) * k, s = (0.08 + Math.random() * 0.16) * k;
        solids.fly('chunk', 'rock', rgb, x + Math.cos(a) * 0.4 * k, 0.15, z + Math.sin(a) * 0.4 * k, Math.cos(a) * v * 0.7 + (dir?.x ?? 0) * v, 3 + Math.random() * 4 * k, Math.sin(a) * v * 0.7 + (dir?.z ?? 0) * v, s, { life: 0.7 + Math.random() * 0.5, glow });
      }
    },
    crystals(x, y, z, count, k = 1, p = 1, rgb = ICE) {
      const n = Math.round(count * p * Math.max(0.6, few));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = (2.5 + Math.random() * 4) * k, s = (0.35 + Math.random() * 0.5) * k;
        solids.fly('crystal', 'ice', rgb, x, y, z, Math.cos(a) * v, 1.5 + Math.random() * 4.5, Math.sin(a) * v, s, { life: 0.6 + Math.random() * 0.5, glow: 0.5, stretch: 1.2, spin: 12 });
      }
    },

    // ---- frame
    begin(next, dt) {
      frame = next;
      now += dt;
      uniforms.uNow.value = now;
      for (let i = 0; i < UNITS; i++) {
        const u = frame.units[i], off = !u || kit.hidden(u) ? 1 : 0;
        if (off) {
          anchors[FEET + i].w = anchors[WEAPON + i].w = anchors[CHEST + i].w = 1;
          continue;
        }
        anchors[FEET + i].set(u.x, u.y, u.z, 0);
        const w = kit.at(i, 'weapon');
        anchors[WEAPON + i].set(w.x, w.y, w.z, 0);
        const c = kit.at(i, 'chest');
        anchors[CHEST + i].set(c.x, c.y, c.z, 0);
      }
      sprites.begin(now);
      puffs.begin(now);
      decals.begin(now);
      shells.begin(now);
      signs.begin();
      solids.begin();
      for (const j of jobs)
        if (j.at <= now) {
          const { fn } = j;
          j.at = Infinity;
          fn(kit, j.a, j.b, j.c, j.d, j.e, j.f);
        }
    },
    end(dt) {
      ribbons.begin(now, camera);
      ribbons.flush(dt);
      solids.update(dt, kit.feet);
      solids.flush();
      signs.flush();
      sprites.flush();
      puffs.flush();
      decals.flush();
      shells.flush();
    },
    /** Alive now, for budgets */
    count: () => ({ sprites: sprites.pool.count(now), puffs: puffs.pool.count(now), signs: signs.count, solids: solids.count, sections: ribbons.count, draws: kit.meshes.reduce((n, m) => n + (m.visible ? 1 : 0), 0) }),
    clear() {
      sprites.pool.clear();
      puffs.pool.clear();
      decals.pool.clear();
      shells.pool.clear();
      ribbons.clear();
      solids.clear();
      for (const j of jobs) j.at = Infinity;
    },
    light: (cls) => CLASS_LIGHT[cls] ?? CLASS_LIGHT.warrior,
    phone: () => gfx.phone,
  };
  uniforms.uSun.value.copy(ctx.engine.sun?.direction ?? uniforms.uSun.value);
  return kit;
}
const NONE = Object.freeze({});
export const UP = Object.freeze({ x: 0, y: 1, z: 0 });
export const ICE = linear('#8fd6ff', 0.9);
