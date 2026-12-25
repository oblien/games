// Everything that lasts: the Hush ring, warnings on the floor, marks on bodies, stuns, roots, burning, ultimates, fire and poison on the
// ground, dust under feet. Read from the frame every picture, nothing here waits for an event that could have been missed.
import * as THREE from 'three';
import { ABILITIES } from '../data/abilities.js';
import { CLASSES } from '../data/classes.js';
import { HUSH } from '../data/palette.js';
import { has } from '../protocol.js';
import { SIGN } from './batches.js';
import { CLASS_LIGHT, linear, R } from './colors.js';
import { FEET } from './kit.js';
import { due, MOVES } from './moves.js';
import { B, H, N, P } from './recipes.js';

const rnd = Math.random, TAU = Math.PI * 2, spread = (e) => (rnd() * 2 - 1) * e, between = (a, b) => a + (b - a) * rnd(), clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const YELLOW = linear(HUSH, 1.02), DANGER = linear('#ff3b1f', 1.15), LAVA = linear('#ff5a14', 1), TOXIC = linear('#5fce2c', 0.8);
const PALE = linear('#fff1dc', 0.85);

/** Radius of the Hush ring in metres: a little larger for big bodies and far away, so that the eye finds it on a phone */
export const ringRadius = (cls, size, distance) => (0.82 + CLASSES[cls].radius * 0.75) * Math.max(1, size) * (1 + Math.min(0.45, Math.max(0, distance - 9) * 0.022));
/** How far a cast has come, or -1 when there is nothing to hush */
export function castShare(u) {
  if (u.form !== 'fighter') return -1;
  if (u.act === 'cast') return clamp01(u.actT / (u.castT || ABILITIES[u.cls + '.big'].cast || 1.4));
  if (u.act === 'channel') return clamp01(u.actT / (u.castT || ABILITIES[u.cls + '.big'].channel?.time || 2.4));
  return -1;
}

export function createStates(k, fx) {
  const { ctx, moment } = fx, camera = ctx.engine.camera;
  const own = Array.from({ length: 12 }, () => ({ act: '', actT: 0, cast: {}, aura: {}, mark: {}, step: 0, yolk: 0, feathers: 0, blades: null, trail: null, wx: 0, wy: 0, wz: 0, hop: false, wasOn: false, casting: false }));
  const spot = new THREE.Vector3(), hand = new THREE.Vector3(), things = new Map();

  // ---------------------------------------------------------------- the most important picture of the game
  function hushRing(u, s, frame) {
    const share = castShare(u);
    if (share < 0) return void (s.casting = false);
    if (k.hidden(u)) return;
    const d = Math.hypot(camera.position.x - u.x, camera.position.z - u.z), r = ringRadius(u.cls, u.size, d), enemy = !u.ally && !!frame.me, mine = u.me, target = frame.target === u && enemy;
    const thick = (enemy ? 0.15 : mine ? 0.115 : 0.075) * (1 + Math.min(1, d * 0.028)), pulse = target ? 0.5 + 0.5 * Math.sin(k.now * 11) : enemy ? 0.12 : 0, y = k.floor(u.x, u.z) + 0.03;
    k.signs.put(SIGN.ring, u.x, y, u.z, r + 0.9, YELLOW, enemy || mine ? 1 : 0.62, { t: share, thick, pulse, yaw: fx.rig.yaw, angle: r, depth: 0.05 });
    // A low curtain of light, so the ring is seen from the side and behind other bodies
    if (due(s.cast, 'curtain', enemy ? 5 : 2.5, frame.dt)) k.ribbons.ring(B.hushWall, 0.42, 0, 0.05, 0, r + thick, r + thick, 0.1, { anchor: FEET + u.slot, h: enemy ? 0.5 : 0.28, alpha: enemy ? 0.8 : 0.45 });
    if (target && share > 0.5 && due(s.cast, 'spark', 14, frame.dt)) {
      const a = rnd() * TAU;
      k.sprites.put(N.glint, Math.cos(a) * r, 0.1, Math.sin(a) * r, 0, between(1, 2.2), 0, 1.1, FEET + u.slot, 0, R.hush, 1, 1);
    }
  }
  function casting(u, s, dt) {
    if (castShare(u) < 0) {
      if (s.cast.blades) for (const t of s.cast.blades) t?.stop();
      s.cast.blades = null;
      return;
    }
    if (k.hidden(u)) return;
    const move = MOVES[u.cls + '.big'], a = ABILITIES[u.cls + '.big'];
    if (!move.casting) return;
    const m = moment(a.id, u.slot, u.target);
    m.time = u.castT || a.cast || a.channel?.time || 1.4;
    move.casting(k, m, dt, s.cast);
  }

  // ---------------------------------------------------------------- warnings
  function zones(frame) {
    for (const z of frame.zones) {
      const foe = !z.ally, cls = frame.units[z.by]?.cls, rgb = foe ? DANGER : (CLASS_LIGHT[cls]?.rgb ?? PALE), y = k.floor(z.x, z.z), mine = frame.me && z.by === frame.me.slot, alpha = foe ? 1 : mine ? 0.5 : 0.36;
      const kind = z.shape === 'cone' ? SIGN.cone : z.shape === 'line' ? SIGN.line : SIGN.circle;
      k.signs.put(kind, z.x, y + 0.01, z.z, z.r, rgb, alpha, { t: z.t, angle: kind === SIGN.cone ? (z.angle || 1) / 2 : 1.1, yaw: z.yaw, thick: foe ? 0.085 : 0.055, pulse: foe && !ctx.settings?.flashes ? 1 : 0, seed: (z.id % 7) * 0.13 });
    }
  }
  /** Fire and poison that stay. state is the radius in half metres */
  function grounds(frame, dt) {
    for (const t of frame.things) {
      if (t.kind !== 'flame' && t.kind !== 'cloud' && t.kind !== 'barrel' && t.kind !== 'totem') continue;
      let s = things.get(t.id);
      if (!s) things.set(t.id, (s = { seen: 0, x: t.x, z: t.z }));
      s.seen = k.now;
      if (t.kind === 'barrel') {
        const v = Math.hypot(t.x - s.x, t.z - s.z) / Math.max(0.001, dt);
        if (v > 1) {
          for (let i = due(s, 'dust', 20 * k.density, dt); i > 0; i--) k.puffs.put(P.step, t.x + spread(0.5), 0.15, t.z + spread(0.5), 0, 0.6, 0, 2, 0, 0, 1.1, k.ground());
          if (due(s, 'chip', 7, dt)) k.sprites.burst(N.chip, 1, t.x, 0.2, t.z);
        }
        s.x = t.x; s.z = t.z;
        continue;
      }
      if (t.kind === 'totem') {
        if (due(s, 'pulse', 1, dt)) k.wave(t.x, t.z, 6, R.heal, { p: 0.6, life: 0.8, w: 0.4 });
        for (let i = due(s, 'plus', 5, dt); i > 0; i--) k.sprites.put(N.plus, t.x + spread(0.5), 0.6, t.z + spread(0.5), 0, 1.2, 0, 1, 0, 0, -1, 1, 0.8);
        continue;
      }
      const r = Math.max(0.4, t.state / 2), fire = t.kind === 'flame', friend = frame.me ? t.team === frame.me.team && !frame.match.ffa : false, p = friend ? 0.62 : 1, y = k.floor(t.x, t.z);
      k.signs.put(SIGN.pool, t.x, y, t.z, r, fire ? LAVA : TOXIC, 0.95 * p, { seed: (t.id % 9) * 0.21 });
      if (fire) {
        for (let i = due(s, 'flame', (4 + r * r * 5) * k.density * p, dt); i > 0; i--) {
          const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.92;
          k.sprites.put(N.flame, t.x + Math.cos(a) * d, y + 0.32, t.z + Math.sin(a) * d, 0, between(0.6, 1.6), 0, between(0.85, 1.35), 0, 0, -1, 1, p);
        }
        for (let i = due(s, 'ember', 2 + r * 2, dt); i > 0; i--) k.sprites.put(N.ember, t.x + spread(r * 0.7), y + 0.3, t.z + spread(r * 0.7), spread(0.5), between(1, 2.4), spread(0.5), 1.2, 0, 0, R.fire, 1, p);
        if (due(s, 'smoke', 1.5 * k.density, dt)) k.puffs.put(P.smoke, t.x + spread(r * 0.5), 0.8, t.z + spread(r * 0.5), 0, 1.2, 0, 1, 0, 0, 1, undefined, 0.55 * p);
      } else {
        for (let i = due(s, 'fog', (2 + r * 2.4) * k.density, dt); i > 0; i--) {
          const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.8;
          k.puffs.put(P.poison, t.x + Math.cos(a) * d, y + 0.45, t.z + Math.sin(a) * d, spread(0.4), 0.15, spread(0.4), 1.25, 0, 0, 1.1, undefined, p);
        }
        for (let i = due(s, 'bubble', (3 + r * 4) * p, dt); i > 0; i--) k.sprites.put(N.bubble, t.x + spread(r * 0.75), y + 0.1, t.z + spread(r * 0.75), 0, between(0.5, 1.1), 0, 1.35, 0, 0, -1, 1, p);
      }
    }
    if (things.size) for (const [id, s] of things) if (k.now - s.seen > 1) things.delete(id);
  }

  // ---------------------------------------------------------------- marks: one glance tells which one it is
  function mark(u, s, dt, p) {
    if (u.mark === 'none' || u.form === 'egg') return;
    const c = k.at(u.slot, 'chest', spot), x = c.x, y = c.y, z = c.z, tall = k.tall(u), late = u.markT < 1.6 ? 0.55 + 0.45 * Math.sin(k.now * 16) : 1, a = p * late, m = s.mark, beat = 0.5 + 0.5 * Math.sin(k.now * 6 + u.slot);
    const near = k.towards(x, y, z, 0.55), nx = near.x, ny = near.y, nz = near.z;
    if (u.mark === 'cracked') {
      k.sprites.live(60, x, y, z, 1.15, R.ember, { soft: true, add: 1, alpha: 0.42 * a });
      k.sprites.live(69, nx, ny, nz, 0.5 + beat * 0.05, R.ember, { add: 0.55, bright: 1.1, alpha: a, rot: 0.4 + u.slot });
      for (let i = due(m, 'a', 9 * p, dt); i > 0; i--) k.sprites.put(N.ember, spread(0.35), tall * between(0.3, 0.75), spread(0.35), spread(0.6), -0.6, spread(0.6), 1.15, FEET + u.slot, 0, -1, 1, a);
    } else if (u.mark === 'charged') {
      k.sprites.live(60, x, y, z, 1.15, R.storm, { soft: true, add: 1, alpha: 0.4 * a });
      if (due(m, 'a', 8 * p + 2, dt)) {
        const h = rnd() * TAU, g = h + between(1, 2.6), r = 0.5;
        k.ribbons.bolt(B.boltThin, 0.17, Math.cos(h) * r, between(0.2, tall), Math.sin(h) * r, Math.cos(g) * r, between(0.2, tall), Math.sin(g) * r, 0.055, { anchor: FEET + u.slot, alpha: a, arms: 1, jag: 0.35 });
      }
      for (let i = due(m, 'b', 6 * p, dt); i > 0; i--) k.sprites.put(N.zap, spread(0.45), tall * between(0.2, 1), spread(0.45), 0, 0.4, 0, 1.1, FEET + u.slot, 0, -1, 1, a);
    } else if (u.mark === 'venom') {
      k.sprites.live(60, x, y, z, 1.15, R.acid, { soft: true, add: 1, alpha: 0.4 * a });
      for (let i = due(m, 'a', 11 * p, dt); i > 0; i--) k.sprites.put(N.drip, spread(0.35), tall * between(0.45, 0.95), spread(0.35), 0, 0, 0, 1.35, FEET + u.slot, 0, -1, 1, a);
      for (let i = due(m, 'b', 7 * p, dt); i > 0; i--) k.sprites.put(N.bubble, spread(0.5), tall * between(0.1, 0.7), spread(0.5), 0, 0.8, 0, 1.1, FEET + u.slot, 0, -1, 1, a);
    } else if (u.mark === 'frozen') {
      k.sprites.live(60, x, y, z, 1.15, R.frost, { soft: true, add: 1, alpha: 0.42 * a });
      k.sprites.live(22, nx, ny + tall * 0.05, nz, 0.42 + beat * 0.04, R.frost, { add: 0.5, alpha: 0.9 * a, rot: k.now * 0.8 });
      for (let i = due(m, 'a', 9 * p, dt); i > 0; i--) k.sprites.put(N.flake, spread(0.5), tall * between(0.2, 1), spread(0.5), 0, -0.4, 0, 1.2, FEET + u.slot, 0, -1, 1, a);
      if (due(m, 'b', 3 * k.density, dt)) k.puffs.put(P.frost, spread(0.3), 0.25, spread(0.3), spread(0.5), 0, spread(0.5), 0.65, FEET + u.slot, 0, 0.9, undefined, 0.8 * a);
    } else if (u.mark === 'judged') {
      k.sprites.live(60, x, y, z, 1.15, R.holy, { soft: true, add: 1, alpha: 0.42 * a });
      const h = k.at(u.slot, 'head', spot), far = k.towards(h.x, h.y, h.z, -0.4);
      k.sprites.live(66, far.x, far.y, far.z, 0.6 + beat * 0.05, R.holy, { add: 0.5, alpha: 0.95 * a, rot: k.now * 0.9 });
      for (let i = due(m, 'a', 7 * p, dt); i > 0; i--) k.sprites.put(N.glint, spread(0.5), between(0.1, tall), spread(0.5), 0, 1.1, 0, 1.1, FEET + u.slot, 0, -1, 1, a);
    }
  }

  // ---------------------------------------------------------------- what somebody suffers or enjoys
  function status(u, s, dt, p, frame) {
    const tall = k.tall(u), a = FEET + u.slot;
    if (has(u, 'stun') || u.act === 'stun' || has(u, 'dizzy') || u.act === 'dizzy') {
      const h = k.at(u.slot, 'over', spot), x = h.x, y = h.y - 0.08, z = h.z, r = 0.24 + tall * 0.1;
      for (let i = 0; i < 4; i++) {
        const t = k.now * 5 + (i / 4) * TAU;
        k.sprites.live(59, x + Math.cos(t) * r, y + Math.sin(t * 2) * 0.05, z + Math.sin(t) * r, 0.17, R.impact, { add: 0.1, rot: t, alpha: p, cool: 0 });
      }
    }
    if (has(u, 'root')) {
      for (let i = due(s.mark, 'root', 8 * p, dt); i > 0; i--) k.sprites.put(N.flake, spread(0.6), between(0.05, 0.5), spread(0.6), 0, 0.3, 0, 1, a, 0, -1, 1, p);
      k.signs.put(SIGN.dashes, u.x, k.floor(u.x, u.z), u.z, 0.85, CLASS_LIGHT.mage.rgb, 0.75 * p, { angle: 6, t: 0.62, thick: 0.055, pulse: 0 });
    }
    if (has(u, 'slow')) {
      k.signs.put(SIGN.dashes, u.x, k.floor(u.x, u.z), u.z, 0.72, SLOWED, 0.6 * p, { angle: 3, t: 0.55, thick: 0.05, pulse: -0.5 });
      for (let i = due(s.mark, 'slow', 5 * p, dt); i > 0; i--) k.sprites.put(N.drip, spread(0.4), between(0.3, 0.8), spread(0.4), 0, 0, 0, 0.9, a, 0, R.wind, 1, 0.8 * p);
    }
    if (has(u, 'burn') || (frame.fire < 90 && u.on && fx.burning(u))) {
      for (let i = due(s.mark, 'burn', 16 * k.density * p, dt); i > 0; i--) k.sprites.put(N.flame, spread(0.32), tall * between(0.1, 0.85), spread(0.32), 0, between(0.9, 1.8), 0, 0.85, a, 0, -1, 1, p);
      if (due(s.mark, 'burnsmoke', 3 * k.density, dt)) k.puffs.put(P.smoke, spread(0.2), tall, spread(0.2), 0, 1.2, 0, 0.6, a, 0, 0.9, undefined, 0.6 * p);
    }
    if (has(u, 'poison') && u.mark !== 'venom') for (let i = due(s.mark, 'poison', 6 * p, dt); i > 0; i--) k.sprites.put(N.bubble, spread(0.4), tall * between(0.2, 0.9), spread(0.4), 0, 0.8, 0, 0.95, a, 0, -1, 1, p);
    if (has(u, 'weak') && u.mark !== 'cracked') for (let i = due(s.mark, 'weak', 3 * p, dt); i > 0; i--) k.sprites.put(N.ember, spread(0.3), tall * between(0.4, 0.8), spread(0.3), 0, -0.8, 0, 1, a, 0, -1, 1, p);
    if (has(u, 'immune')) bubble(u, s, dt, R.white, 0.5 * p, tall);
    if (has(u, 'safe')) bubble(u, s, dt, frame.match.ffa ? R[CLASS_LIGHT[u.cls].main] : u.team ? R.blue : R.red, 0.55 * p, tall);
    if (u.shield > 0.02 && due(s.mark, 'shield', 1.1, dt)) k.shells.put(H.bubble, 0, 0, 0, { anchor: a, ramp: R.holy, k: tall / 2.15, alpha: 0.34 * p, life: 1.7 });
    if (has(u, 'ult') && u.form === 'fighter') {
      const move = MOVES[u.cls + '.ult'], m = moment(u.cls + '.ult', u.slot, u.target);
      m.p = Math.max(0.7, p);
      move.aura?.(k, m, dt, s.aura);
    }
    if (has(u, 'crown') && due(s.mark, 'crown', 6, dt)) {
      const h = k.at(u.slot, 'over', spot);
      k.sprites.put(N.glint, h.x + spread(0.3), h.y + spread(0.15), h.z + spread(0.3), 0, 0.5, 0, 1, 0, 0, R.holy, 1, 1);
    }
    if (u.hype >= 100 && u.form === 'fighter' && (u.me || !u.ally)) for (let i = due(s.mark, 'full', 7, dt); i > 0; i--) k.sprites.put(N.ember, spread(0.4), between(0, 0.6), spread(0.4), 0, between(1, 2), 0, 1.1, a, 0, R[CLASS_LIGHT[u.cls].main], 1, 0.9 * p);
  }
  function bubble(u, s, dt, ramp, alpha, tall) {
    if (due(s.mark, 'bubble', 4, dt)) k.shells.put(H.bubble, 0, 0, 0, { anchor: FEET + u.slot, ramp, k: tall / 2.1, alpha, life: 0.95 });
  }

  // ---------------------------------------------------------------- feet
  function steps(u, s, dt, p) {
    const speed = Math.hypot(u.vx, u.vz), air = u.y > 0.25;
    if (s.hop && !air && u.y < 0.05) {
      k.dust(u.x, u.z, 5, 0.6, p);
      if (u.me) fx.rig.kick?.(0.12);
    }
    s.hop = air;
    if (speed > 3.6 && !air && u.form !== 'egg') {
      s.step += dt * speed;
      const long = u.form === 'chicken' ? 1.2 : 2.1;
      if (s.step > long) {
        s.step -= long;
        k.puffs.put(P.step, u.x - (u.vx / speed) * 0.3 + spread(0.1), 0.08, u.z - (u.vz / speed) * 0.3 + spread(0.1), -u.vx * 0.12, 0.35, -u.vz * 0.12, u.form === 'chicken' ? 0.6 : 0.95, 0, 0, 1, k.ground(), 0.8 * p);
      }
    }
    if (s.yolk > 0) {
      s.yolk -= dt;
      for (let i = due(s.mark, 'yolk', 26, dt); i > 0; i--) k.sprites.put(N.splat, u.x + spread(0.15), k.floor(u.x, u.z) + 0.04, u.z + spread(0.15), 0, 0, 0, between(0.35, 0.6), 0, 0, -1, 1, 1, 0.7);
    }
    if (s.feathers > 0) {
      s.feathers -= dt;
      for (let i = due(s.mark, 'feathers', 24, dt); i > 0; i--) k.sprites.put(N.feather, u.x + spread(0.2), u.y + 0.4, u.z + spread(0.2), spread(1), 1, spread(1), 1, 0, 0, -1, 1, 1);
    }
  }
  /** The real path of the weapon, when the body knows it */
  function weapon(u, s, dt, p) {
    const swings = CLASSES[u.cls].melee && (u.act.startsWith('strike') || u.act === 'smash' || u.act === 'mark');
    if (!swings || dt <= 0) {
      if (s.trail) s.trail.stop(), (s.trail = null);
      s.seen = false;
      return;
    }
    const w = k.at(u.slot, 'weapon', spot), h = k.at(u.slot, 'hand', hand), v = s.seen ? Math.hypot(w.x - s.wx, w.y - s.wy, w.z - s.wz) / dt - Math.hypot(u.vx, u.vz) : 0;
    s.wx = w.x; s.wy = w.y; s.wz = w.z;
    s.seen = true;
    if (v < 5) return;
    if (!s.trail?.on || !s.trail.open) s.trail = k.ribbons.trail(u.cls === 'rogue' ? B.violet : u.cls === 'paladin' ? B.holy : B.ember, 0.13, { alpha: p * 0.8 });
    s.trail.add(h.x + (w.x - h.x) * 0.45, h.y + (w.y - h.y) * 0.45, h.z + (w.z - h.z) * 0.45, w.x, w.y, w.z);
  }

  const calmed = () => {
    for (const s of own) (s.yolk = s.feathers = 0), (s.cast.blades = null);
    things.clear();
  };
  return {
    own, clear: calmed,
    update(frame, dt) {
      if (frame.screen !== 'play') {
        // Line-up: only the breath of the winners
        if (frame.screen === 'results') for (const u of frame.units) if (u.on && u.act === 'win' && due(own[u.slot].mark, 'win', 7, dt)) k.sprites.put(N.confetti, u.x + spread(1), 3.4 + rnd(), u.z + spread(0.8), spread(0.5), -0.4, spread(0.5), 1.1, 0, 0, PARTY_RAMPS[(rnd() * PARTY_RAMPS.length) | 0], 1.8, 1);
        return;
      }
      zones(frame);
      grounds(frame, dt);
      for (const u of frame.units) {
        const s = own[u.slot];
        if (!u.on || u.form === 'out') {
          s.act = '';
          continue;
        }
        hushRing(u, s, frame);
        casting(u, s, dt);
        if (k.hidden(u)) continue;
        const p = u.me ? 1 : u.ally ? 0.62 : 0.92;
        // A strike whose event has not come: the act of the body is enough
        if (u.act.startsWith('strike') && (u.act !== s.act || u.actT < s.actT - 0.05) && u.actT < 0.3) fx.events.strike(u.slot, u.cls + '.strike', Number(u.act.slice(-1)));
        s.act = u.act;
        s.actT = u.actT;
        mark(u, s, dt, p);
        status(u, s, dt, p, frame);
        steps(u, s, dt, p);
        weapon(u, s, dt, p);
      }
    },
  };
}
const PARTY_RAMPS = [R.cluck, R.frost, R.ember, R.violet, R.heal, R.white, R.blue];
const SLOWED = linear('#9fd9e6', 0.8);
