// Everything that moves: gardeners on their mowers, saws, hay towers, loose bales, goose and friends. OWNER: actors.
// Eight skinned rigs (2 draws each), everything else shares one draw per kind, see actors/*.js. fx.js adds particles and rings and
// closes the shared buffers with stage.actors.flush(), because it runs after this part.
import * as THREE from 'three';
import { LAWN, GARDENERS } from '../content.js';
import { F } from '../protocol.js';
import { inkScale } from './bake.js';
import { createBatch, Pose } from './actors/batch.js';
import { createBubbles } from './actors/bubbles.js';
import { createDecals, DECAL } from './actors/decals.js';
import { createHay } from './actors/hay.js';
import { animate, Rider } from './actors/motion.js';
import { createMovers, createSpots } from './actors/movers.js';
import { PARTS } from './actors/parts.js';
import { createPortraits } from './actors/portrait.js';
import { BAND, createRibbons, POINTS } from './actors/ribbons.js';
import { createRig } from './actors/rig.js';
import { createSaws } from './actors/saws.js';

const AHEAD = 1.35, INK = new THREE.Color('#12081f'), WHITE = new THREE.Color('#ffffff'), RED = new THREE.Color('#ff2a3d'), BLUE = new THREE.Color('#4fc8ff'), CRIMSON = new THREE.Color('#e0415f'), NONE = [];
const OFF = [1.6, 0, 0.75]; // the player's own ring: size, unused, strength

/** @param {import('./index.js').Stage3D} stage @returns {import('./index.js').Part & { top:(slot:number)=>number, portrait:(look:number[], color:number|string)=>HTMLCanvasElement|null }} */
export function createActors(stage) {
  const { scene, toon, uniforms, settings, gfx, camera } = stage, material = toon({ vertexColors: true });
  const batch = createBatch(scene, material, PARTS), decals = createDecals(scene, uniforms), ribbons = createRibbons(scene, uniforms), saws = createSaws(scene, uniforms), hay = createHay(scene, toon), bubbles = createBubbles(scene, uniforms);
  const movers = createMovers({ batch, decals, saws, ribbons }), spots = createSpots({ batch, decals, bubbles }), portraits = createPortraits(stage);
  const riders = Array.from({ length: 8 }, (_, i) => new Rider(i)), rigs = Array(8).fill(null), tops = new Float32Array(8).fill(2.6);
  const tints = LAWN.map((l) => new THREE.Color(l.tip)), pose = new Pose(), V = new THREE.Vector3(), deck = new THREE.Vector3(), hayOptions = { dt: 0, time: 0, glow: false, show: true, frozen: false, deck };
  const twang = new Map(), opts = { won: false, over: false, scale: 1, motion: true };
  let frame = null, fresh = true;
  /** Index in LAWN: own colour, in Neighbour Feud the colour of the team. */
  const paint = (m) => (m.value >= 1 && m.value <= 8 ? m.value - 1 : m.info.color);
  const tintOf = (slot) => { const m = frame?.mowers[slot]; return m ? tints[paint(m)] : null; };

  function drop(slot) {
    const rig = rigs[slot];
    if (!rig) return;
    scene.remove(rig.object);
    rig.dispose();
    rigs[slot] = null;
  }
  /** At least one new rig per frame, more while there is time, so eight people joining at once do not freeze the picture. */
  function rebuild(f) {
    const start = performance.now();
    for (let i = 0; i < 8; i++) {
      const m = f.mowers[i], rig = rigs[i];
      if (!m) {
        if (rig) drop(i);
        riders[i].seen = false;
        continue;
      }
      const look = m.info.look, color = paint(m);
      if (rig && rig.a === look[0] && rig.b === look[1] && rig.c === look[2] && rig.color === color) continue;
      if (performance.now() - start > 14) return;
      drop(i);
      const made = (rigs[i] = createRig(look, LAWN[color], material));
      made.a = look[0];
      made.b = look[1];
      made.c = look[2];
      made.color = color;
      made.mesh.castShadow = true;
      made.mesh.renderOrder = made.hull.renderOrder = 2;
      scene.add(made.object);
      riders[i].squash.v = 3;
    }
  }

  function blades(r, m, spec, f, tint) {
    if (r.saw <= 0.02) return;
    const w = Math.max(1, r.wide.p), n = Math.min(9, Math.max(2, Math.ceil(w / 0.9))), R = Math.min(0.62, w / n / 1.5), skin = m.info.look[3] ?? 0, frenzy = m.flags & F.FRENZY, mega = m.flags & F.MEGA;
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), k = r.saw * r.size.p, step = n > 1 ? (w - 2 * R) / (n - 1) : 0, lift = r.up - (spec.float ?? 0);
    for (let i = 0; i < n; i++) {
      const side = -w / 2 + R + step * i, x = r.x + (c * side + s * AHEAD) * r.size.p, z = r.z + (-s * side + c * AHEAD) * r.size.p;
      saws.add(x, lift + spec.blade - 0.06 + (i & 1) * 0.06 + Math.max(0, r.kick.p) * 0.05, z, R * k * 1.12, r.angle * (i & 1 ? -1 : 1) + i, skin, frenzy ? 0.01 + i / n : 0, mega ? 0.95 : 0, mega ? BLUE : tint);
    }
  }
  /** One rope per pair, drawn by the lower slot. Rusty is 9. */
  function rope(f, m, r) {
    const other = m.rope - 1;
    let x, y, z;
    if (other === 8) {
      const rusty = f.movers.find((o) => o.kind === 'rusty' && (o.by === m.slot || o.by < 0));
      if (!rusty) return;
      (x = rusty.x), (y = 0.9), (z = rusty.z);
    } else {
      const o = riders[other];
      if (other <= m.slot || !f.mowers[other] || !o?.seen) return;
      (x = o.x), (y = 0.95 + o.up), (z = o.z);
    }
    const dx = x - r.x, dz = z - r.z, d = Math.hypot(dx, dz) || 1, nx = -dz / d, nz = dx / d, shock = Math.max(0, 1 - (f.time - (twang.get(m.slot) ?? -9)) / 0.7), sag = Math.max(0, 1 - d / 9.6) * 0.75, y0 = 0.95 + r.up;
    if (!ribbons.open(BAND.rope, WHITE)) return;
    for (let i = 0; i < POINTS; i++) {
      const k = i / (POINTS - 1), hang = Math.sin(k * Math.PI), wave = Math.sin(k * Math.PI * 5 - f.time * 16) * (0.05 + shock * 0.9) * hang;
      ribbons.point(r.x + dx * k + nx * wave, y0 + (y - y0) * k - sag * hang + Math.sin(k * 9 + f.time * 9) * 0.05 * hang, r.z + dz * k + nz * wave, nx * 0.2, 0.12, nz * 0.2, k * d, 1);
    }
    ribbons.close();
  }
  function selling(f, m, r, gone) {
    // The nearest rug gets the bales, wherever they are taken.
    let stall = null, best = 14;
    for (const s of f.arena.stalls ?? NONE) {
      const d = Math.hypot(s.x - m.x, s.z - m.z);
      if (d < best) (best = d), (stall = s);
    }
    if (!stall) return;
    const T = hay.towers[m.slot];
    for (let i = 0; i < Math.min(gone, 5); i++) {
      V.copy(T.top);
      deck.set(stall.x + Math.sin(i * 2.1 + f.time * 3) * 1.1, 0.9, stall.z - (stall.rz ?? 2) * 0.55 + Math.cos(i * 1.7) * 0.3);
      hay.fly(V, deck, { value: parseInt(r.lastPack?.[m.bales + i] ?? '9', 16), time: 0.42, high: 2.1, end: 0.45, wait: i * 0.05 });
    }
  }

  const shared = (stage.actors = {
    batch, decals, ribbons, hay, saws, movers, riders, rigs, tints, tintOf, twang,
    /** Called by fx.js when its own stars, coins and rings are in. */
    flush() {
      batch.end();
      decals.end();
      ribbons.end();
    },
  });

  return {
    arena(f) {
      fresh = true;
      hay.clear();
      movers.clear();
      spots.clear();
      twang.clear();
      for (const r of riders) Object.assign(r, { seen: false, tail: null, glow: null, lastPack: '', bales: 0 });
      frame = f;
    },
    frame(f) {
      frame = f;
      rebuild(f);
      batch.begin();
      decals.begin();
      ribbons.begin();
      saws.begin();
      hay.begin();
      bubbles.begin();
      const t = f.time, over = f.screen === 'results', far = over || f.screen === 'title' ? 200 : 33, focus = uniforms.uFocus.value, results = over ? f.shared?.lobby?.results : null;
      // Outlines stay about 1.7 pixels wide at every distance.
      const metre = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(V.set(focus.x, 0, focus.y))) / Math.max(200, gfx.height ?? 800);
      inkScale.value = Math.min(2.2, Math.max(0.75, (metre * 1.75) / 0.036));
      opts.over = over;
      opts.motion = settings.motion !== false;
      for (let i = 0; i < 8; i++) {
        const m = f.mowers[i], rig = rigs[i], r = riders[i];
        if (!m || !rig) {
          hay.gone(i);
          if (rig) rig.object.visible = false;
          continue;
        }
        const seen = Math.abs(m.x - focus.x) < far && Math.abs(m.z - focus.y) < far, flags = m.flags, tint = tints[rig.color], first = !r.seen;
        opts.won = over && !!results && (results.winners ?? NONE).includes(i);
        opts.scale = f.screen === 'title' ? 1.35 : 1;
        animate(r, rig, m, f, opts);
        rig.object.visible = seen && !(flags & F.SAFE && opts.motion && (t + i * 0.05) % 0.26 < 0.07);
        // Sold bales leave one by one
        if (!first && m.bales < r.bales && flags & F.SELL) selling(f, m, r, r.bales - m.bales);
        r.bales = m.bales;
        r.pack = m.pack;
        r.lastPack = m.pack;
        if (!seen) {
          hay.gone(i);
          tops[i] = 2.6;
          continue;
        }
        rig.object.updateMatrixWorld(true);
        const s = Math.sin(r.yaw), c = Math.cos(r.yaw), size = r.size.p;
        deck.set(r.x + s * 1.2, 0.8 + r.up, r.z + c * 1.2);
        Object.assign(hayOptions, { dt: f.dt, time: t, glow: !!(flags & F.DOUBLE), frozen: r.hold > 0, show: rig.object.visible || r.hold > 0 });
        hay.tower(r, rig.bones.pack.matrixWorld.elements, hayOptions);
        const tower = hay.towers[i].top.y - r.up, high = Math.max(2.45 * size, m.bales ? tower + 0.1 : 0);
        tops[i] = high;
        blades(r, m, rig.spec, f, tint);

        // On the ground
        const air = Math.max(0, 1 - r.up / 4);
        decals.add(DECAL.shadow, r.x - s * 0.1, 0, r.z - c * 0.1, 1.15 * size * (0.75 + 0.25 * air), INK, 0.52 * air);
        decals.add(DECAL.shadow, r.x + s * 1.2 * size, 0, r.z + c * 1.2 * size, (0.35 + r.wide.p * 0.3) * size, INK, 0.34 * air * r.saw);
        if (i === f.view && !over && f.screen !== 'title') decals.add(DECAL.ring, r.x, 0, r.z, OFF[0] + Math.sin(t * 3) * 0.05, WHITE, OFF[2], RING);
        if (flags & F.HUNTED) decals.add(DECAL.dashes, r.x, 0, r.z, 1.75 + Math.sin(t * 11) * 0.12, RED, 0.95, TURNING);
        if (flags & F.SAFE) decals.add(DECAL.ring, r.x, 0, r.z, 1.5, WHITE, 0.5 + 0.3 * Math.sin(t * 9), THIN);
        if (flags & F.MAGNET) {
          decals.add(DECAL.dashes, r.x, 0, r.z, 4, CRIMSON, 0.7, FILLED);
          const u = (t * 1.3) % 1;
          decals.add(DECAL.ring, r.x, 0, r.z, 4 * (1 - u) + 0.4, CRIMSON, u * 0.8, THIN);
          pose.at(r.x + s * 1.1, 1.75 + r.up + Math.sin(t * 5) * 0.08, r.z + c * 1.1, r.yaw, 1).turnX(1.1 + Math.sin(t * 17) * 0.08);
          batch.add('magnet', pose);
        }
        // Over the head
        if (flags & F.STUN) movers.stars(r.x, r.up + 2.25, r.z, t, 0.6, 4);
        if (flags & F.AUTO && !(flags & F.STUN)) movers.zed(r.x, r.up + 2.1, r.z, t + i, 1.15);
        if (flags & F.CROWN || opts.won) {
          pose.from(rig.bones.head.matrixWorld.elements).move(0, (rig.c ? 0.98 : 0.8) + Math.sin(t * 3) * 0.05, 0).turnY(t * 0.9).scale(1.15);
          if (opts.won && i === results.winners[0]) honks(rig, t);
          else batch.add('crown', pose);
        }
        // Flames on the wheels
        if (flags & (F.FIRE | F.TURBO) || (flags & F.BOOST && rig.spec.flames)) {
          const list = rig.spec.flames, big = flags & F.TURBO ? 1.35 : 1;
          for (let k = 0; k < 2; k++) {
            const [fx, fy, fz] = list?.[k] ?? SIDES[k];
            pose.at(r.x + (c * fx + s * fz) * size, r.up + fy * size, r.z + (-s * fx + c * fz) * size, r.yaw + Math.sin(t * 21 + k) * 0.12, size * big * (0.9 + 0.35 * Math.abs(Math.sin(t * 29 + k * 2)))).turnX(0.25);
            batch.add('flame', pose);
          }
        }
        // Bands behind the mower
        r.tail ??= {};
        r.glow ??= {};
        const fast = flags & (F.BOOST | F.TURBO | F.ZOOM), frenzy = !!(flags & F.FRENZY);
        movers.trail(r.glow, r.x - s * 0.5, 0.36 + r.up, r.z - c * 0.5, f, WHITE, r.wide.p * 0.42, 0.62, BAND.rainbow, 0.92, frenzy);
        movers.trail(r.tail, r.x - s * 0.4, 0.5 + r.up, r.z - c * 0.4, f, flags & F.TURBO ? RED : tint, flags & F.TURBO ? 0.5 : 0.62, 0.34, flags & F.TURBO ? BAND.fire : BAND.plain, 0.8, !!fast && !frenzy && !(flags & F.STUN));
        if (m.rope) rope(f, m, r);
      }
      hay.lying(f.loose, t, fresh);
      movers.frame(f, tintOf, over ? 0 : focus.x, over ? 0 : focus.y);
      if (!over) spots.frame(f, focus.x, focus.y);
      hay.end(f.dt);
      saws.end();
      bubbles.end();
      fresh = false;
    },
    event(e, f) {
      frame = f;
      const t = f.time, by = riders[e.by], to = riders[e.to], me = riders[e.slot];
      switch (e.type) {
        case 'ram':
          by?.freeze(0.08);
          to?.freeze(0.08);
          to?.hurt(t);
          if (by) by.kick.v += 6;
          break;
        case 'clang':
          for (const r of [by, to]) (r?.freeze(0.07), r?.hurt(t));
          break;
        case 'shove':
          if (by) by.squash.v -= 2;
          if (to) to.squash.v -= 3;
          break;
        case 'goose':
          if (e.state === 2 && to) (to.freeze(0.06), to.jump(t + 0.06, 0.9));
          break;
        case 'pick':
        case 'buy':
          if (!me) break;
          me.jump(t);
          me.wide.v += 5;
          break;
        case 'frenzy':
          if (e.on) (me?.jump(t, 1), me && (me.wide.v += 9));
          break;
        case 'use':
          if (me) (me.squash.v += 3), (me.kick.v += 6);
          break;
        case 'loop':
          if (me) me.squash.v += 3.5;
          break;
        case 'looped':
          riders[e.slot]?.hurt(t);
          break;
        case 'boost':
          if (me) me.squash.v -= 2.6;
          break;
        case 'rope':
          if (e.state === 2) for (const slot of [e.a, e.b]) if (riders[slot]) (twang.set(slot, t), riders[slot].hurt(t));
          break;
        case 'take': {
          const T = hay.towers[e.slot];
          if (!T?.seen) break;
          T.took = t;
          const lying = hay.near(e.x, e.z);
          for (let i = 0; i < Math.min(5, e.count); i++) hay.fly(V.set(e.x + Math.sin(i * 2) * 0.4, 0.4, e.z + Math.cos(i * 2) * 0.4), T.top, { value: i < e.gold ? 8 : lying?.value ?? 9, time: 0.3, high: 1.3, follow: e.slot, end: 0.9, wait: i * 0.05 });
          break;
        }
        default:
      }
    },
    /** Metres above the mower (add MowerView.y): top of the hay tower or of the head. */
    top: (slot) => tops[slot],
    /** @param {number[]} look @param {number|string} color index in LAWN or its tip colour */
    portrait(look, color) {
      const lawn = typeof color === 'number' ? LAWN[color] : LAWN.find((l) => l.tip === color);
      return portraits.get(look, lawn ?? LAWN[0]);
    },
    dispose() {
      for (let i = 0; i < 8; i++) drop(i);
      for (const part of [batch, decals, ribbons, saws, hay, bubbles, portraits]) part.dispose();
      material.dispose();
      if (stage.actors === shared) stage.actors = null;
    },
  };
  /** Sir Honks has found the best seat of the garden: the head of the winner. */
  function honks(rig, t) {
    const e = rig.bones.head.matrixWorld.elements, s = rig.object.scale.x;
    seat.x = e[12] + e[4] * 0.5;
    seat.y = e[13] + e[5] * 0.5;
    seat.z = e[14] + e[6] * 0.5;
    seat.yaw = rig.object.rotation.y + Math.sin(t * 1.3) * 0.5;
    seat.scale = 0.62 * s;
    seat.look = Math.sin(t * 2.1) * 0.6;
    seat.beak = Math.max(0, Math.sin(t * 3.1)) ** 5;
    seat.wings = Math.max(0, Math.sin(t * 1.55)) ** 3 * 0.8;
    seat.flap = t * 22;
    movers.goose(seat);
  }
}
const seat = { x: 0, y: 0, z: 0, yaw: 0, phase: 0, walk: 0, neck: [0, 0.86, 0.22], pitch: 0, beak: 0, wings: 0, flap: 0, low: 0.27, look: 0, lean: 0, hat: true, scale: 1 };
const RING = { thick: 0.09, extra: 0.15 }, THIN = { thick: 0.07, extra: 0.35 }, TURNING = { extra: 0.12 }, FILLED = { extra: 0.1 };
const SIDES = [[-0.62, 0.3, -0.35], [0.62, 0.3, -0.35]];
export { GARDENERS };
