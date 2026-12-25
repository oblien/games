// Draws frame.movers: goose, ducks, sheep, moles, bombs, Old Bramble and the rest. States: docs/PLAN.md section 4.
// Everything goes through the batch, so a stampede costs no extra draw call.
import * as THREE from 'three';
import { ITEMS } from '../../content.js';
import { Pose } from './batch.js';
import { DECAL } from './decals.js';
import { BAND } from './ribbons.js';

const P = new Pose(10), INK = new THREE.Color('#12081f'), RED = new THREE.Color('#ff2a3d'), GOLD = new THREE.Color('#ffd23f'), WHITE = new THREE.Color('#ffffff'), PURPLE = new THREE.Color('#c03bd6'), WATER = new THREE.Color('#9fe8ff');
const mixed = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k), clamp01 = (k) => (k < 0 ? 0 : k > 1 ? 1 : k);
/** Overshooting grow-in for 0..1. */
export const pop = (k) => (k >= 1 ? 1 : k <= 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);

/** How the neck reaches: head place relative to the shoulders for every mood. */
const NECK = { calm: [0, 1.0, 0.3], hunt: [0, 0.5, 0.92], bite: [0, 0.34, 1.16], sleep: [0.2, 0.2, -0.3], sit: [0, 0.86, 0.22] };

export function createMovers({ batch, decals, saws, ribbons }) {
  const seen = new Map();

  /**
   * Sir Honks. g: { x, y, z, yaw, scale, phase, walk 0..1, neck: [x, y, z], pitch, beak 0..1, wings 0..1 open, flap, low: metres the body sits lower, hat }
   */
  function goose(g) {
    const s = g.scale ?? 1.3, step = Math.sin(g.phase), roll = step * 0.17 * g.walk, hip = 0.46 - (g.low ?? 0);
    P.at(g.x, g.y, g.z, g.yaw, s);
    P.move(0, hip + Math.abs(step) * 0.05 * g.walk, 0);
    if (!g.low) for (const k of [-1, 1]) {
      const swing = Math.sin(g.phase + (k > 0 ? 0 : Math.PI));
      P.push().move(0.15 * k, -0.2 + Math.max(0, Math.cos(g.phase + (k > 0 ? 0 : Math.PI))) * 0.09 * g.walk, 0.02).turnX(-swing * 0.75 * g.walk);
      batch.add('gooseFoot', P);
      P.pop();
    }
    P.turnZ(roll).turnY(step * 0.12 * g.walk).turnX(-0.06 + (g.lean ?? 0));
    batch.add('gooseBody', P);
    for (const k of [-1, 1]) {
      P.push().move(0.36 * k, 0.13, 0.14).turnZ((-0.12 - g.wings * (0.95 + 0.5 * Math.sin(g.flap ?? 0))) * -k).turnY(-g.wings * 0.55 * k);
      P.scale(1 + g.wings * 0.35, 1 + g.wings * 0.25, 1 + g.wings * 0.3);
      batch.add(k < 0 ? 'gooseWingL' : 'gooseWingR', P);
      P.pop();
    }
    // Neck: a curve from the shoulders to the head, five balls long
    const [nx, ny, nz] = g.neck, bx = 0, by = 0.14, bz = 0.44, cx = nx * 0.2, cy = by + ny * 0.72, cz = bz + nz * 0.12 + 0.12;
    for (let i = 0; i < 5; i++) {
      const t = 0.04 + i * 0.21, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t;
      P.push().move(bx * a + cx * b + (bx + nx) * c, by * a + cy * b + (by + ny) * c, bz * a + cz * b + (bz + nz) * c).scale(1.18 - i * 0.075);
      batch.add('gooseNeck', P);
      P.pop();
    }
    P.push().move(0, by + 0.05, bz + 0.17).turnX(-0.3).turnZ(-roll);
    batch.add('gooseBow', P);
    P.pop();
    P.move(bx + nx, by + ny + 0.05, bz + nz).turnZ(-roll * 1.4).turnY(g.look ?? 0).turnX(g.pitch ?? 0);
    batch.add('gooseHead', P);
    if (g.hat !== false) { P.push().move(-0.02, 0.22, -0.03).turnX(-0.16).turnZ(0.12); batch.add('gooseHat', P); P.pop(); }
    P.push().move(0, 0.02, 0.2).turnX(-g.beak * 0.35); batch.add('gooseBeakUp', P); P.pop();
    P.push().move(0, -0.01, 0.2).turnX(g.beak * 0.62); batch.add('gooseBeakLow', P); P.pop();
  }

  const neck = [0, 0, 0], G = { x: 0, y: 0, z: 0, yaw: 0, phase: 0, walk: 0, neck, pitch: 0, beak: 0, wings: 0, flap: 0, low: 0, look: 0, lean: 0, hat: true, scale: 1.3 };
  const draw = {
    goose(o, st, f) {
      const t = f.time, hunt = o.state === 1, bite = o.state === 2, sit = o.state === 4, sleep = o.state === 0;
      const goal = bite ? NECK.bite : hunt ? NECK.hunt : sleep ? NECK.sleep : sit ? NECK.sit : NECK.calm, k = 1 - Math.exp(-f.dt * 10);
      st.neck ??= [...goal];
      for (let i = 0; i < 3; i++) neck[i] = st.neck[i] += (goal[i] - st.neck[i]) * k;
      const lunge = bite ? Math.max(0, Math.sin(t * 15)) : 0;
      neck[2] += lunge * 0.35;
      neck[1] += hunt ? Math.sin(st.phase * 2) * 0.05 : sleep ? Math.sin(t * 1.6) * 0.02 : 0;
      st.wings = mixed(st.wings ?? 0, bite ? 1 : hunt ? 0.62 : o.y > 0.2 ? 1 : 0, k);
      Object.assign(G, {
        x: o.x, y: o.y, z: o.z, yaw: o.yaw, phase: st.phase, walk: st.walk, wings: st.wings, flap: t * (bite ? 34 : 20), low: sit || sleep ? 0.27 : 0, scale: 1.32 * pop(st.age / 0.4),
        beak: bite ? 0.3 + 0.7 * lunge : hunt ? Math.max(0, Math.sin(t * 7)) ** 3 : sit ? Math.max(0, Math.sin(t * 2.2)) ** 9 : 0, pitch: hunt || bite ? 0.12 : sleep ? 0.5 : 0, look: sleep ? 2.6 : sit ? Math.sin(t * 0.9) * 0.7 : 0, lean: hunt ? 0.1 : 0,
      });
      goose(G);
      if (sit) { P.at(o.x, o.y, o.z, o.yaw, 1.15); batch.add('nest', P); P.move(0.1, 0.04, 0.42).scale(0.7); batch.add('egg', P); }
      if (sleep) zed(o.x, o.y + 1.5, o.z, t);
      decals.add(DECAL.shadow, o.x, 0, o.z, 1.05, INK, 0.5);
      if (hunt || bite) decals.add(DECAL.glow, o.x, 0, o.z, 1.9 + 0.2 * Math.sin(t * 9), RED, 0.55);
    },
    duck(o, st, f) {
      const step = Math.sin(st.phase), hit = o.state === 2;
      P.at(o.x, o.y + 0.24 + Math.abs(step) * 0.04, o.z, o.yaw + (hit ? f.time * 12 : 0), 1.5);
      for (const k of [-1, 1]) { P.push().move(0.13 * k, 0, 0).turnX(step * 0.8 * k * st.walk); batch.add('duckFoot', P); P.pop(); }
      P.turnZ(step * 0.14 * st.walk);
      batch.add('duckBody', P, null, hit ? 0.3 : 0);
      P.move(0, 0.16, 0.3 + Math.sin(st.phase * 2) * 0.05 * st.walk).turnY(Math.sin(f.time * 1.1 + o.id) * 0.3);
      batch.add('duckHead', P);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.65, INK, 0.45);
    },
    duckling(o, st, f) {
      const step = Math.sin(st.phase * 1.3 + o.id), hit = o.state === 2;
      P.at(o.x, o.y + 0.22 + Math.abs(step) * 0.09 * st.walk, o.z, o.yaw + (hit ? f.time * 14 : 0), 1.5).turnZ(step * 0.2 * st.walk);
      batch.add('lingBody', P);
      P.move(0, 0.08, 0.13).turnY(Math.sin(f.time * 2 + o.id * 2) * 0.35);
      batch.add('lingHead', P);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.36, INK, 0.42);
    },
    sheep(o, st, f) {
      const hit = o.state === 2, hop = Math.abs(Math.sin(st.phase * 0.7)), legs = Math.sin(st.phase * 1.4) * 0.7 * st.walk;
      P.at(o.x, o.y + 0.68 + hop * 0.2 * st.walk, o.z, o.yaw, 1.28);
      if (hit) P.turnX(-(f.time - st.stateAt) * 9).turnZ(Math.sin(f.time * 9) * 0.4);
      else P.turnX(Math.cos(st.phase * 1.4) * 0.1 * st.walk);
      batch.add('sheepBody', P, null, hit ? 0.25 : 0);
      P.push().move(0, -0.2, 0).turnX(legs); batch.add('sheepLegs', P); P.pop();
      P.push().move(0, -0.2, 0).turnX(-legs); batch.add('sheepLegs2', P); P.pop();
      P.move(0, 0.12, 0.46).turnX(0.2 + Math.sin(f.time * 2.4 + o.id) * 0.1).turnY(Math.sin(f.time * 1.3 + o.id * 3) * 0.25);
      batch.add('sheepHead', P);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.85, INK, 0.48);
    },
    golfball(o, st, f) {
      P.at(o.x, o.y + 0.36, o.z, f.time * 4, 1.25).turnX(f.time * 9 + o.id);
      batch.add('golf', P);
      const near = clamp01(1 - o.y / 12.6);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.5 + 0.9 * near, INK, 0.35 + 0.35 * near);
      if (o.y > 0.4) decals.add(DECAL.target, o.x, 0, o.z, 1.35, RED, 0.45 + 0.5 * near);
    },
    mole(o, st, f) {
      const t = f.time;
      if (o.state === 0) {
        const up = 0.22 + 0.3 * ease(clamp01(Math.sin(t * 2 + o.id) * 1.4 + 0.5));
        hill(o.x, o.z, o.yaw, 0.95 * pop(st.age / 0.3));
        P.at(o.x, o.y + up + 0.1, o.z, o.yaw + Math.sin(t * 1.7) * 0.7, 1.05);
        batch.add('mole', P);
        return;
      }
      const dizzy = o.state === 2, step = Math.sin(st.phase * 1.6);
      P.at(o.x, o.y + 0.5 + Math.abs(step) * 0.14 * st.walk, o.z, o.yaw + (dizzy ? Math.sin(t * 7) * 0.5 : 0), 1.1).turnX(dizzy ? -0.35 : 0.42).turnZ(step * 0.18);
      batch.add('mole', P, null, dizzy ? 0.2 : 0);
      if (!dizzy) { P.move(0, 0.2, -0.42).turnX(-0.4); batch.add('moleSack', P); }
      else stars(o.x, o.y + 1.5, o.z, t, 0.42);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.7, INK, 0.45);
    },
    saw(o, st, f, m, tint) {
      const skin = m?.info.look[3] ?? 0, t = f.time;
      saws.add(o.x, o.y + 0.75, o.z, 1.05, t * 24, skin, m && m.flags & 8 ? 0.01 : 0, 0.8, tint, Math.sin(t * 7) * 0.12);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.95, INK, 0.4);
      trail(st, o.x, o.y + 0.72, o.z, f, tint, 0.62, 0.32);
    },
    rusty(o, st, f, m, tint) {
      const t = f.time, bump = Math.sin(st.phase * 2) * 0.025 * st.walk;
      P.at(o.x, o.y + bump, o.z, o.yaw, 1.3).turnZ(Math.sin(st.phase) * 0.04 * st.walk);
      batch.add('rustyBody', P);
      P.push().move(0, 0.55, 0.06).turnY(Math.sin(t * 0.8) * 0.6 * (1 - st.walk)).turnZ(Math.sin(t * 2.1) * 0.1); batch.add('rustyHead', P); P.pop();
      const s = Math.sin(o.yaw), c = Math.cos(o.yaw);
      for (const k of [-0.42, 0.42]) saws.add(o.x + s * 0.85 + c * k, o.y + 0.42 + k * 0.08, o.z + c * 0.85 - s * k, 0.46, t * 11 * Math.sign(k), 0);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.8, INK, 0.45);
      if (tint) decals.add(DECAL.ring, o.x, 0, o.z, 0.95, tint, 0.8, { thick: 0.14 });
    },
    bomb(o, st, f, m, tint) {
      const t = f.time, fuse = f.time - st.stateAt, r = ITEMS[0].radius, beat = 0.5 + 0.5 * Math.sin(fuse * (10 + fuse * 22));
      decals.add(DECAL.dashes, o.x, 0, o.z, r * Math.min(1, 0.55 + st.age * 3), tint ?? RED, 0.95, { extra: 0.2 });
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.7, INK, 0.5);
      P.at(o.x, o.y + 0.62, o.z, t * 0.8, 1.55 * (1 + 0.13 * beat)).turnX(o.y > 0.2 ? t * 7 : 0);
      batch.add('bomb', P, null, beat * 0.55);
    },
    molehill(o, st, f, m, tint) {
      const k = pop(st.age / 0.35);
      hill(o.x, o.z, o.yaw, 0.95 * k);
      P.at(o.x + 0.42, 0.18, o.z - 0.2, Math.sin(f.time * 3 + o.id) * 0.35 + 0.4, 1.25 * k).turnZ(-0.12);
      batch.add('flag', P, tint ?? GOLD);
      P.at(o.x, 0.02 + 0.13 * Math.max(0, Math.sin(f.time * 1.6 + o.id)), o.z, Math.sin(f.time) * 0.8, 0.85 * k);
      batch.add('mole', P);
    },
    egg(o, st, f) {
      const t = f.time, k = pop(st.age / 0.4);
      P.at(o.x, o.y, o.z, 0, 1.25 * k); batch.add('nest', P);
      P.at(o.x, o.y + 0.16 + Math.abs(Math.sin(t * 2.4)) * 0.12, o.z, 0, 1.45 * k).turnZ(Math.sin(t * 6) * 0.12); batch.add('egg', P);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.75, INK, 0.45);
      decals.add(DECAL.glow, o.x, 0, o.z, 2 + 0.25 * Math.sin(t * 4), GOLD, 0.6);
    },
    weed(o, st, f) {
      const t = f.time, hp = Math.min(3, o.state), beat = Math.max(0, Math.sin(t * 5)) ** 4 * 0.12, hurt = clamp01(1 - (t - st.stateAt) / 0.3) * (st.changes ? 1 : 0), k = pop(st.age / 0.5) * (0.85 + hp * 0.14);
      decals.add(DECAL.splat, o.x, 0, o.z, 1.55 * k, PURPLE, 0.5, { extra: o.id });
      for (let i = 0; i < 5; i++) { P.at(o.x, 0.04, o.z, i * 1.2566 + o.id, 1.15 * k).turnX(Math.sin(t * 2 + i) * 0.08); batch.add('weedLeaf', P); }
      P.at(o.x, 0, o.z, o.yaw, 1.35 * k); batch.add('weedStem', P);
      P.move(0, 0.42, 0).turnZ(Math.sin(t * 2.2) * 0.12 + hurt * Math.sin(t * 50) * 0.3).scale(1 + beat + hurt * 0.15, 1 + beat - hurt * 0.2, 1 + beat + hurt * 0.15);
      batch.add('weedHeart', P, null, hurt * 0.8);
    },
    bramble(o, st, f) {
      const t = f.time, angry = o.state === 1, sneeze = o.state === 2, asleep = o.state === 0, since = t - st.stateAt, k = 1 - Math.exp(-f.dt * 6);
      // A sneeze: breathe in for 0.6 s, then snap forward.
      const breath = sneeze ? (since < 0.6 ? ease(since / 0.6) : -1.4 * Math.exp(-(since - 0.6) * 5)) : 0;
      st.nod = mixed(st.nod ?? 0.6, asleep ? 0.75 : 0, k);
      const sway = Math.sin(t * (angry ? 2.6 : 1.1)) * (angry ? 0.13 : 0.06);
      for (let i = 0; i < 6; i++) { P.at(o.x, 0.12, o.z, i * 1.0472 + 0.3, 1).turnX(-0.12 + Math.sin(t * 1.3 + i) * 0.05 - (angry ? Math.max(0, Math.sin(t * 5 + i * 2)) * 0.2 : 0)); batch.add('brambleLeaf', P); }
      P.at(o.x, 0, o.z, o.yaw, 1);
      for (let i = 0; i < 4; i++) { P.push().scale(1.15 - i * 0.12, 0.98, 1.15 - i * 0.12); batch.add('brambleStem', P); P.pop(); P.move(0, 0.94, 0).turnZ(sway * 0.5).turnX(st.nod * 0.16 - breath * 0.1); }
      P.move(0, 0.75, 0.25).turnX(st.nod * 0.6 - breath * 0.45 - 0.35).turnZ(-sway * 1.2);
      const puff = 1 + Math.max(0, breath) * 0.12 + Math.sin(t * 2) * 0.012;
      P.scale(puff);
      P.push().move(0, 0, -0.2).turnZ(Math.sin(t * 0.7) * 0.12); batch.add('brambleMane', P); P.pop();
      batch.add('brambleFace', P);
      const open = asleep ? 0.15 + 0.1 * Math.sin(t * 1.4) : sneeze ? (since < 0.6 ? 0.5 + breath * 0.6 : 1.3) : 0.35 + 0.3 * Math.max(0, Math.sin(t * 6));
      P.push().move(0, -0.55, 0.62).turnX(0.35).scale(1, open, 1); batch.add('brambleMouth', P); P.pop();
      if (asleep) zed(o.x + 1.2, o.y + 5.8, o.z, t, 2.4);
      decals.add(DECAL.shadow, o.x, 0, o.z, 3, INK, 0.55);
    },
    gnome(o, st, f) {
      P.at(o.x, o.y + Math.abs(Math.sin(f.time * 4)) * 0.18, o.z, o.yaw + Math.sin(f.time * 2) * 0.4, 1.25); batch.add('gnome', P);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.6, INK, 0.45);
      decals.add(DECAL.glow, o.x, 0, o.z, 1.8, GOLD, 0.5);
    },
    snowball(o, st) {
      P.at(o.x, o.y + 0.5, o.z, o.yaw, 1.3).turnX(st.far / 0.5); batch.add('snow', P);
      decals.add(DECAL.shadow, o.x, 0, o.z, 0.65, INK, 0.4);
    },
    sprinkler(o, st, f) {
      const t = f.time, on = o.state === 1, a = t * 5.5;
      P.at(o.x, o.y, o.z, o.yaw, 1.35 * pop(st.age / 0.4)); batch.add('sprinkBase', P);
      P.move(0, 0.52, 0).turnY(on ? a : 0.4); batch.add('sprinkArm', P);
      if (!on) return;
      decals.add(DECAL.ring, o.x, 0, o.z, 7, WATER, 0.35 + 0.15 * Math.sin(t * 5), { thick: 0.035, extra: 0.5 });
      // Drops on their way out along two spirals
      for (let i = 0; i < 18; i++) {
        const u = ((i / 18 + t * 0.9) % 1), b = o.yaw + a - u * 1.9 + (i & 1 ? Math.PI : 0), r = 0.6 + u * 6.2;
        P.at(o.x + Math.cos(b) * r, 0.75 + Math.sin(u * Math.PI) * 2.1, o.z - Math.sin(b) * r, 0, 0.9 + u); batch.add('water', P);
      }
    },
  };
  function hill(x, z, yaw, s) { P.at(x, 0, z, yaw, s); batch.add('hill', P); decals.add(DECAL.shadow, x, 0, z, 1.15 * s, INK, 0.4); }
  /** Letters that drift up from somebody asleep. */
  function zed(x, y, z, t, s = 1) {
    for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; P.at(x + (0.15 + u * 0.75) * s, y + u * 1.15 * s, z, Math.sin(t * 2 + i) * 0.3, (0.45 + u * 0.75) * s * Math.min(1, (1 - u) * 4)).turnZ(-0.2 + Math.sin(t * 3 + i * 2) * 0.2); batch.add('zed', P); }
  }
  /** Stars in a circle around somebody dizzy. */
  function stars(x, y, z, t, r = 0.62, n = 3) {
    for (let i = 0; i < n; i++) { const a = t * 6.5 + (i / n) * Math.PI * 2; P.at(x + Math.sin(a) * r, y + Math.sin(a * 2) * 0.07, z + Math.cos(a) * r, a * 1.5, 1.25); batch.add('star', P); }
  }
  /** A ribbon behind anything with its own memory `st`. on: false lets the rest of it fade. */
  function trail(st, x, y, z, f, tint, half, life, kind = BAND.plain, alpha = 0.75, on = true) {
    if (!on && !st.path?.n) return;
    const path = (st.path ??= { list: new Float32Array(26 * 4), n: 0 }), L = path.list;
    if (path.n && Math.hypot(L[0] - x, L[2] - z) > 5) path.n = 0; // jumped to another place
    if (on) {
      if (!path.n || Math.hypot(L[0] - x, L[2] - z) > 0.4) { L.copyWithin(4, 0, 25 * 4); path.n = Math.min(26, path.n + 1); L[3] = f.time; }
      L[0] = x; L[1] = y; L[2] = z;
    }
    while (path.n && f.time - L[(path.n - 1) * 4 + 3] > life) path.n--;
    if (path.n < 2 || !ribbons.open(kind, tint)) return;
    let far = 0;
    for (let i = 0; i < path.n; i++) {
      const a = Math.max(0, i - 1) * 4, b = Math.min(path.n - 1, i + 1) * 4, dx = L[a] - L[b], dz = L[a + 2] - L[b + 2], d = Math.hypot(dx, dz) || 1, k = clamp01(1 - (f.time - L[i * 4 + 3]) / life);
      if (i) far += Math.hypot(L[i * 4] - L[i * 4 - 4], L[i * 4 + 2] - L[i * 4 - 2]);
      ribbons.point(L[i * 4], L[i * 4 + 1], L[i * 4 + 2], (-dz / d) * half * (0.35 + 0.65 * k), 0, (dx / d) * half * (0.35 + 0.65 * k), far, alpha * k);
    }
    ribbons.close();
  }

  return {
    goose, stars, zed, trail, seen,
    /** @param {object} f Frame @param {(slot:number)=>THREE.Color|null} tintOf colour of a slot */
    frame(f, tintOf, fx, fz) {
      for (const st of seen.values()) st.here = false;
      for (const o of f.movers) {
        if (!draw[o.kind]) continue;
        let st = seen.get(o.id);
        if (!st || st.kind !== o.kind || Math.hypot(o.x - st.x, o.z - st.z) > 7) seen.set(o.id, (st = { kind: o.kind, x: o.x, z: o.z, at: f.time, phase: o.id * 1.7, walk: 0, v: 0, far: 0, state: o.state, stateAt: f.time, changes: 0 }));
        const d = Math.hypot(o.x - st.x, o.z - st.z), k = 1 - Math.exp(-f.dt * 10);
        if (f.dt > 0) st.v += (d / f.dt - st.v) * k;
        st.far += d;
        st.walk = Math.min(1, st.v / 2.5);
        st.phase += f.dt * (st.walk > 0.05 ? 5 + Math.min(9, st.v) * 1.5 : 0);
        st.x = o.x;
        st.z = o.z;
        st.age = f.time - st.at;
        if (st.state !== o.state) { st.state = o.state; st.stateAt = f.time; st.changes++; }
        st.here = true;
        if (Math.abs(o.x - fx) > 36 || Math.abs(o.z - fz) > 34) continue;
        const m = o.by >= 0 ? f.mowers[o.by] : null;
        draw[o.kind](o, st, f, m, o.by >= 0 ? tintOf(o.by) : null);
      }
      for (const [id, st] of seen) if (!st.here) seen.delete(id);
    },
    clear: () => seen.clear(),
  };
}

/** Items inside their bubbles: part, size, lift. */
const ITEM_PARTS = { boom: ['bomb', 1.05, 0], turbo: ['iTurbo', 1, 0], mega: ['iMega', 1, 0], double: ['iDouble', 0.95, 0], cash: ['iCash', 0.95, 0], mole: ['mole', 0.92, -0.1], magnet: ['magnet', 1.1, 0], overgrow: ['iGrow', 1.05, 0.02], goose: ['', 1, 0] };
export function drawItem(batch, index, x, y, z, yaw, s) {
  const [part, size, lift] = ITEM_PARTS[ITEMS[index]?.id] ?? ITEM_PARTS.boom;
  P.at(x, y + lift * s, z, yaw, size * s);
  if (part) return void batch.add(part, P);
  // Goose call: just the head, looking grumpy
  P.move(0, -0.06, -0.06).scale(1.55);
  P.push().move(0, -0.18, -0.02).scale(1.05, 1.5, 1.05); batch.add('gooseNeck', P); P.pop();
  batch.add('gooseHead', P);
  P.push().move(-0.02, 0.22, -0.03).turnX(-0.16).turnZ(0.12); batch.add('gooseHat', P); P.pop();
  P.push().move(0, 0.02, 0.2).turnX(-0.2); batch.add('gooseBeakUp', P); P.pop();
  P.push().move(0, -0.01, 0.2).turnX(0.35); batch.add('gooseBeakLow', P); P.pop();
}
/** Item spots: grow in, float, pop when somebody takes them. */
export function createSpots({ batch, decals, bubbles }) {
  let list = [];
  const tints = ITEMS.map((i) => new THREE.Color(i.color));
  return {
    frame(f, fx, fz) {
      const spots = f.arena.spots, text = f.shared.bubbles ?? '';
      while (list.length < spots.length) list.push({ item: 0, at: -9, gone: -9, was: 0 });
      list.length = spots.length;
      spots.forEach((p, i) => {
        const s = list[i], item = parseInt(text[i] ?? '0', 16) || 0;
        if (item !== s.item) { if (s.item && !item) (s.gone = f.time), (s.was = s.item); if (item) s.at = f.time; s.item = item; }
        if (Math.abs(p.x - fx) > 34 || Math.abs(p.z - fz) > 32) return;
        const t = f.time, bob = Math.sin(t * 2.2 + i * 2) * 0.13, y = 1.5 + bob, burst = (t - s.gone) / 0.3;
        if (item) {
          const k = pop((t - s.at) / 0.45);
          drawItem(batch, item - 1, p.x, y, p.z, t * 1.3 + i, 0.98 * k);
          bubbles.add(p.x, y, p.z, 0.98 * k, tints[item - 1]);
          decals.add(DECAL.shadow, p.x, 0, p.z, 0.8 * k, INK, 0.4);
          const u = (t * 0.55 + i * 0.3) % 1;
          decals.add(DECAL.ring, p.x, 0, p.z, 0.9 + u * 0.9, tints[item - 1], (1 - u) * 0.85, { thick: 0.12, extra: 0.3 });
        } else if (burst < 1) bubbles.add(p.x, y + burst * 0.6, p.z, 1 + burst * 0.9, tints[s.was - 1] ?? WHITE, 1 - burst);
      });
    },
    clear: () => (list = []),
  };
}
