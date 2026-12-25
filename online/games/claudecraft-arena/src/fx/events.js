// What the picture answers to every event of the rules. One entry per event name in REACT, or its name stands in SILENT with a reason.
// Also the juice table of DESIGN.md section 7: hit-stop, squash, flash, shake and colour split.
import { ABILITIES } from '../data/abilities.js';
import { ARENAS } from '../data/arenas.js';
import { CLASSES } from '../data/classes.js';
import { MARKS } from '../data/marks.js';
import { HAZARDS } from '../data/rules.js';
import { has } from '../protocol.js';
import { CLASS_LIGHT, linear, MARK_LIGHT, R } from './colors.js';
import { FEET, ICE, SNOW, STONE, UP } from './kit.js';
import { chainBolt, chest, floorFire, MOVES, popConfetti, skyBolt } from './moves.js';
import { B, G, H, N, P } from './recipes.js';

const rnd = Math.random, TAU = Math.PI * 2, spread = (e) => (rnd() * 2 - 1) * e, between = (a, b) => a + (b - a) * rnd();

/** Events that have no picture in the 3D world, and who shows them instead */
export const SILENT = {
  say: 'speech bubble of the interface',
  deny: 'message of the interface, never sent',
};

/** stop ms, shake 0-1, squash, flash ms, punch (colour split). DESIGN.md section 7 */
export const JUICE = {
  strike: { stop: 0, shake: 0, flash: 60 },
  strike3: { stop: 40, shake: 0.1, flash: 90 },
  mark: { stop: 30, shake: 0.05, flash: 80 },
  smash: { stop: 70, shake: 0.25, squash: 0.85, flash: 90 },
  pop: { stop: 60, shake: 0.2, flash: 90, punch: 0.35 },
  combo: { stop: 120, shake: 0.45, squash: 0.8, flash: 120, punch: 0.9 },
  hush: { stop: 100, shake: 0.3, flash: 80, punch: 0.4 },
  bonk: { stop: 90, shake: 0.4, squash: 0.7, flash: 80, punch: 0.4 },
  barrel: { stop: 90, shake: 0.4, squash: 0.7, flash: 80 },
  slip: { stop: 0, shake: 0.1 },
  cluck: { stop: 60, shake: 0.15 },
  steal: { stop: 40, shake: 0 },
  ult: { stop: 0, shake: 0.35, punch: 0.5 },
  down: { stop: 110, shake: 0.35, punch: 0.5 },
  last: { stop: 140, shake: 0.5, punch: 1 },
  pecked: { stop: 200, shake: 0.5, punch: 1 },
  meteor: { stop: 0, shake: 0.4 },
  peck: { stop: 0, shake: 0.05, flash: 50 },
};
/** Last takedown: how slow and for how long (seconds of the player) */
export const SLOW = { scale: 0.35, time: 1.2 };

/** Blows that belong to no class: colour, size, how it looks */
export const SOURCE_LOOK = {
  combo: { ramp: 'impact', k: 0.8 }, fire: { ramp: 'fire', k: 0.6, fire: true }, spikes: { ramp: 'impact', k: 1.1 }, pillar: { ramp: 'impact', k: 1 }, statue: { ramp: 'impact', k: 1 }, brazier: { ramp: 'fire', k: 0.7, fire: true }, barrel: { ramp: 'dust', k: 1.2, wood: true },
  peck: { ramp: 'white', k: 0.5 }, egg: { ramp: 'yolk', k: 0.6 }, venom: { ramp: 'acid', k: 0.5, drops: true }, lastcluck: { ramp: 'cluck', k: 1.2 }, hotfeet: { ramp: 'fire', k: 0.5, fire: true }, totem: { ramp: 'heal', k: 0.6 }, thorns: { ramp: 'steel', k: 0.6 },
  loudmouth: { ramp: 'silence', k: 1 }, drumstick: { ramp: 'heal', k: 0.6 }, lunch: { ramp: 'heal', k: 0.6 }, burn: { ramp: 'fire', k: 0.5, fire: true }, fork: { ramp: 'storm', k: 0.7 },
};

export function createEvents(k, fx) {
  const { ctx, moment, actors } = fx;
  const played = Array.from({ length: 12 }, () => ({ what: '', at: -9 })), chains = Array.from({ length: 12 }, () => ({ at: -9, last: 0 })), swung = new Float32Array(12).fill(-9), odd = new Uint8Array(12);
  let slowed = -99, fallen = -99;
  const fighters = () => ctx.parts.fighters, settings = () => ctx.settings ?? {};

  /** Hit-stop for the bodies involved, shake for the one who watches */
  function juice(name, by, to, share = 1) {
    const j = JUICE[name], frame = k.frame, me = frame.me?.slot, mine = by === me || to === me, f = fighters();
    if (j.stop) {
      if (by != null) f?.freeze?.(by, j.stop * share);
      if (to != null && to !== by) f?.freeze?.(to, j.stop * share);
    }
    if (j.squash && to != null) f?.squash?.(to, (1 - j.squash) * 2.8);
    let near = mine ? 1 : 0;
    const at = k.unit(to ?? by), eye = frame.watch;
    if (!mine && at && eye) near = Math.max(0, 1 - Math.hypot(at.x - eye.x, at.z - eye.z) / 16) * 0.45;
    if (j.shake && near > 0.02) fx.rig.shake(j.shake * near * share);
    if (j.punch && mine && !settings().flashes) ctx.engine.post?.punch?.(j.punch * share);
  }
  const flash = (slot, color, ms) => fighters()?.flash?.(slot, color, settings().flashes ? ms * 0.5 : ms);
  /** Fills the reused moment with a victim: position of its chest, direction from the attacker */
  function struck(what, by, to) {
    const v = k.unit(to), a = k.unit(by), m = moment(what, by, to);
    const c = k.at(to, 'chest');
    m.x = c.x; m.y = c.y; m.z = c.z;
    if (a && v && a !== v) {
      const dx = v.x - a.x, dz = v.z - a.z, l = Math.hypot(dx, dz);
      if (l > 0.05) (m.dx = dx / l), (m.dz = dz / l), (m.yaw = Math.atan2(dx, dz));
    }
    return m;
  }

  // ---------------------------------------------------------------- blows
  /** A swing, seen from the act of the body or from its `use`, whichever is first */
  function strike(slot, what, step = 0) {
    if (k.now - swung[slot] < 0.2) return;
    swung[slot] = k.now;
    odd[slot] ^= 1;
    const u = k.unit(slot);
    if (!u || k.hidden(u)) return;
    const m = moment(what, slot, u.target);
    m.step = step || Number(u.act.slice(-1)) || 1;
    m.odd = odd[slot];
    m.ult = has(u, 'ult');
    MOVES[what]?.use?.(k, m);
  }
  /** The moment of a smash. Comes from the wind-up on this device and from `boom` of the host: only the first one counts */
  function blow(what, by, x, z, yaw) {
    const last = played[by];
    if (last.what === what && k.now - last.at < 0.75) return;
    last.what = what;
    last.at = k.now;
    const u = k.unit(by), m = moment(what, by, u?.target ?? null, x, z, yaw);
    MOVES[what]?.blow?.(k, m);
    const a = ABILITIES[what];
    if (a?.button === 'smash') {
      const me = k.frame.me, near = me ? Math.max(0, 1 - Math.hypot(m.x - me.x, m.z - me.z) / 15) : 0.3;
      fx.rig.shake(JUICE.smash.shake * (by === me?.slot ? 0.8 : near * 0.5));
    }
  }
  const windup = (_, what, by) => {
    const u = k.unit(by);
    if (!u?.on || u.form !== 'fighter' || has(u, 'stun')) return;
    const face = u.target != null && k.unit(u.target)?.on && ABILITIES[what].shape === 'target' ? Math.atan2(k.unit(u.target).x - u.x, k.unit(u.target).z - u.z) : u.yaw;
    blow(what, by, u.x, u.z, face);
  };

  // ---------------------------------------------------------------- the Hush ring, its end
  function ringDone(u, p) {
    const y = k.floor(u.x, u.z) + 0.12;
    k.ribbons.ring(B.hushRing, 0.32, u.x, y, u.z, 1.15, 2.5, 0.34, { alpha: p });
    k.ribbons.ring(B.hushWall, 0.26, u.x, y, u.z, 1.2, 1.8, 0.1, { alpha: p, h: 0.7 });
    k.sprites.burst(N.glint, 10 * p, u.x, 0.4, u.z, { ramp: R.hush, r: 1.8, alpha: p });
  }
  function ringBreaks(u, p) {
    // Pieces of the ring jump up and turn to soot
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU, c = Math.cos(a), s = Math.sin(a);
      k.sprites.put(N.shard, u.x + c * 1.25, 0.15, u.z + s * 1.25, c * between(1, 3.5), between(2.5, 5.5), s * between(1, 3.5), 1.05, 0, 0, i % 3 ? R.soot : R.hush, 0.9, p);
    }
    k.sprites.burst(N.soot, 16 * p, u.x, 0.2, u.z, { r: 2, k: 1.25, alpha: p });
    k.puffs.burst(P.black, 9, u.x, 0.5, u.z, { k: 0.95, r: 2.2, alpha: p });
    k.ribbons.ring(B.ring, 0.3, u.x, 0.14, u.z, 1.2, 0.15, 0.35, { ramp: R.soot, alpha: p });
  }

  // ---------------------------------------------------------------- pops
  const POPS = {
    /** Armour bursts: hot iron, splinters, a crack in the floor */
    cracked(x, y, z, s, p) {
      k.sprites.burst(N.splinter, 14 * s * p, x, y, z, { ramp: R.steel, dir: UP, k: s, alpha: p });
      k.sprites.burst(N.ember, 16 * s * p, x, y, z, { k: 1.4 * s });
      const near = k.towards(x, y + 0.1, z, 0.9);
      k.sprites.put(N.broken, near.x, near.y, near.z, 0, 0.4, 0, 1.25 * s, 0, 0, -1, 1.1, p);
      k.puffs.burst(P.fire, 7 * s, x, y - 0.3, z, { k: 0.95 * s, alpha: p });
      k.decal(G.crackHot, x, z, 1.9 * s, { life: 2.6, alpha: p });
      k.rubble(x, z, 7 * s, 1.1, p, null, 1);
      k.wave(x, z, 3 * s, R.ember, { p, wall: 0.6 });
    },
    /** The charge leaves into everything around it */
    charged(x, y, z, s, p) {
      for (let i = 0; i < 6 * s; i++) {
        const a = (i / (6 * s)) * TAU + spread(0.3), d = between(1.6, 2.8) * s;
        k.ribbons.bolt(B.bolt, 0.28 + rnd() * 0.12, x, y, z, x + Math.cos(a) * d, between(0.1, 2.6), z + Math.sin(a) * d, 0.1 * s, { alpha: p, arms: 2, jag: 0.24, delay: rnd() * 0.05 });
      }
      k.shells.put(H.bubble, x, 0, z, { ramp: R.storm, k: 1.25 * s, alpha: p, life: 0.8 });
      k.sprites.burst(N.zap, 9 * s * p, x, y, z, { k: 1.5 * s, alpha: p });
      k.decal(G.burn, x, z, 1.9 * s, { alpha: p });
      k.wave(x, z, 2.8 * s, R.storm, { p, wall: 0.5 });
      if (s > 1.2) skyBolt(k, x, z, p, 0.28, 1);
    },
    /** A wet green burst that leaves a cloud */
    venom(x, y, z, s, p) {
      k.sprites.burst(N.drop, 26 * s * p, x, y, z, { dir: UP, k: 1.2 * s, alpha: p });
      k.sprites.burst(N.bubble, 14 * s * p, x, y - 0.4, z, { k: 1.4 * s, r: 1.6, alpha: p });
      k.puffs.burst(P.poison, 10 * s, x, 0.6, z, { k: 1.25 * s, r: 2.5, speed: 1.8, alpha: p });
      k.sprites.put(N.skull, x, y + 0.7, z, 0, 0.9, 0, 1.5 * s, 0, 0.06, -1, 1, p);
      k.decal(G.splash, x, z, 2.3 * s, { alpha: p });
      k.wave(x, z, 3 * s, R.acid, { p, wall: 0.4 });
    },
    /** Glass: crystals everywhere */
    frozen(x, y, z, s, p) {
      k.crystals(x, y, z, 13 * s, 1.1 * s, p);
      k.sprites.burst(N.shard, 20 * s * p, x, y, z, { k: 1.3 * s, alpha: p });
      k.sprites.burst(N.flake, 14 * s * p, x, y, z, { k: 1.4 * s, alpha: p });
      k.sprites.put(N.hex, ...near3(k.towards(x, y, z, 0.8)), 0, 0, 0, 1.7 * s, 0, 0, -1, 1, p);
      k.puffs.burst(P.frost, 9 * s, x, 0.7, z, { k: 1.2 * s, speed: 1.4, alpha: p });
      k.decal(G.frost, x, z, 2.3 * s, { alpha: p });
      k.wave(x, z, 3 * s, R.frost, { p, wall: 0.7 });
    },
    /** A verdict from above that heals the team */
    judged(x, y, z, s, p) {
      k.shells.put(H.pillar, x, 0, z, { k: 1.1 * s, alpha: p });
      k.sprites.put(N.sunrays, ...near3(k.towards(x, y + 0.2, z, 0.8)), 0, 0, 0, 1.9 * s, 0, 0, -1, 1.1, p);
      k.sprites.burst(N.glint, 18 * s * p, x, y, z, { k: 1.8 * s, alpha: p });
      k.decal(G.holy, x, z, 2.4 * s, { life: 1.1, alpha: p });
      k.wave(x, z, 3.2 * s, R.holy, { p, wall: 0.6 });
    },
  };

  /** A fighter goes down */
  function takedown(e) {
    const u = k.unit(e.to);
    if (!u) return;
    const c = k.at(e.to, 'chest'), x = c.x, y = c.y, z = c.z, pecked = e.what === 'peck', team = teamRamp(u), p = Math.max(0.8, k.power(e.by, e.to));
    k.impact(x, y, z, R.white, { k: 1.9, p, sparks: 14, star: N.shock, ring: true, second: team });
    k.sprites.burst(N.spark, 14, x, y, z, { ramp: team, k: 1.5 });
    k.puffs.burst(P.white, 9, x, y - 0.2, z, { k: 1.25 });
    k.sprites.burst(N.feather, pecked ? 34 : 15, x, y, z, { k: pecked ? 1.8 : 1.4 });
    k.wave(x, z, 3.2, team, { wall: 0.6 });
    k.dust(x, z, 8, 1);
    fallen = k.now;
    const { frame } = k, m = frame.match;
    const alive = frame.units.some((o) => o.on && o !== u && o.team === u.team && o.form === 'fighter' && o.act !== 'fall' && o.hp > 0);
    const last = m.mode === 'arena' && (m.phase === 'fight' || m.phase === 'end') && !alive;
    juice(pecked ? 'pecked' : last ? 'last' : 'down', e.by, e.to);
    if (last || pecked) slow(pecked && !last ? 0.6 : 1);
    if (last) fx.rig.finale?.(e.to, e.by);
  }
  /** Slow motion of the picture only. The network and the rules go on */
  function slow(share = 1) {
    if (k.now - slowed < 3 || !ctx.engine.gfx) return;
    slowed = k.now;
    fx.slowFor(SLOW.scale, SLOW.time * share);
  }
  const teamRamp = (u) => (k.frame.match.ffa ? R[CLASS_LIGHT[u.cls].main] : u.team === 0 ? R.red : R.blue);

  // ---------------------------------------------------------------- landing after a flight
  function landing(_, slot, hard) {
    const u = k.unit(slot);
    if (!u?.on || k.hidden(u)) return;
    k.dust(u.x, u.z, 7, 0.85, hard);
    if (slot === k.frame.me?.slot) fx.rig.kick?.(0.35 * hard);
  }
  const waves = (_, x, z, ramp, r, p) => k.wave(x, z, r, ramp, { p });

  const REACT = {
    // ---- somebody acts
    use(e) {
      const u = k.unit(e.by), what = e.what, button = what.split('.')[1];
      if (!u?.on) return;
      if (button === 'strike') return strike(e.by, what);
      const move = MOVES[what], a = ABILITIES[what];
      if (!move || !a) return;
      const m = moment(what, e.by, e.to, e.x || u.x, e.z || u.z, e.yaw);
      m.time = a.channel?.time ?? a.cast ?? 0;
      move.use?.(k, m);
      if (button === 'smash') k.later(a.windup, windup, what, e.by);
      if (button === 'dash') actors.dash(e, what);
      if (button === 'ult') {
        // Half a second in which everybody looks here
        ctx.parts.world?.dim?.(0.35, 650);
        const L = CLASS_LIGHT[u.cls];
        k.sprites.burst(N.mote, 34, 0, k.tall(u) * 0.55, 0, { anchor: FEET + e.by, ramp: R[L.main], k: 2.6, r: 1.3, delay: 0.02 });
        k.shells.put(H.core, 0, 0, 0, { anchor: FEET + e.by, ramp: R[L.main], alpha: 0.7, life: 1.3, k: 1.2 });
        k.wave(u.x, u.z, 0.3, R[L.main], { from: 3.8, life: 0.5, w: 0.4 });
      }
    },
    cast(e) {
      const u = k.unit(e.by), move = MOVES[e.what];
      if (!u?.on || !move) return;
      const m = moment(e.what, e.by, e.to);
      m.time = e.ms / 1000;
      move.cast?.(k, m);
      k.wave(u.x, u.z, 1.25, R.hush, { from: 2.6, life: 0.28, w: 0.3, p: m.p, look: B.hushRing });
    },
    castEnd(e) {
      const u = k.unit(e.by), move = MOVES[e.what];
      if (!u?.on) return;
      const m = moment(e.what, e.by, e.to);
      if (e.how === 'done') {
        ringDone(u, m.p);
        move?.done?.(k, m);
        if (e.what === 'shaman.big') {
          const c = chains[e.by];
          c.at = k.now;
          c.last = e.by;
        }
      } else if (e.how === 'hushed') ringBreaks(u, Math.max(0.8, m.p));
      else k.puffs.burst(P.smoke, 4, u.x, k.tall(u) * 0.8, u.z, { k: 0.5, alpha: m.p });
    },
    shot: (e) => void actors.shot(e),
    zone(e) {
      // The warning itself is drawn from frame.zones. Meteors need something that falls
      if (e.what === 'mage.ult') actors.meteor(e.x, e.z, e.ms / 1000, Math.max(0.8, k.power(e.by)));
    },
    boom(e) {
      const button = String(e.what).split('.')[1], u = k.unit(e.by);
      if (button === 'smash') {
        if (!u) return;
        const target = ABILITIES[e.what]?.shape === 'target';
        return blow(e.what, e.by, target ? u.x : e.x, target ? u.z : e.z, target ? Math.atan2(e.x - u.x, e.z - u.z) || u.yaw : u.yaw);
      }
      if (e.what === 'mage.ult') {
        MOVES['mage.ult'].blow(k, moment(e.what, e.by, null, e.x, e.z));
        const eye = k.frame.watch;
        if (eye) fx.rig.shake(JUICE.meteor.shake * Math.max(0, 1 - Math.hypot(e.x - eye.x, e.z - eye.z) / 18));
        return;
      }
      if (e.what === 'lastcluck') {
        popConfetti(k, e.x, 0.8, e.z, 1, 26, 1.4);
        k.sprites.burst(N.feather, 30, e.x, 0.8, e.z, { k: 2 });
        k.puffs.burst(P.pink, 14, e.x, 0.6, e.z, { k: 1.6, speed: 1.6 });
        k.wave(e.x, e.z, e.r || 5, R.cluck, { wall: 1.1 });
        return fx.rig.shake(0.3);
      }
      const ramp = u ? R[CLASS_LIGHT[u.cls].main] : R.impact, r = e.r || 3, p = k.power(e.by);
      k.wave(e.x, e.z, r, ramp, { p, wall: r * 0.18 });
      k.impact(e.x, 0.6, e.z, ramp, { k: 0.8 + r * 0.2, p, sparks: 12, star: N.shock });
      k.dust(e.x, e.z, 8, 1, p);
    },
    ult(e) {
      const u = k.unit(e.by);
      if (!u) return;
      if (!e.on) {
        if (u.on) k.wave(u.x, u.z, 2, R[CLASS_LIGHT[u.cls].main], { life: 0.5, p: 0.6 });
        if (u.cls === 'rogue') ctx.parts.world?.dim?.(0, 500);
        return;
      }
      const L = CLASS_LIGHT[u.cls], m = moment(u.cls + '.ult', e.by, null);
      k.shells.put(H.pillar, u.x, 0, u.z, { ramp: R[L.main], k: 1.9, kh: 1.5, life: 1.5 });
      k.shells.put(H.core, u.x, 0, u.z, { ramp: R[L.main], k: 2, kh: 1.4, life: 1.6 });
      k.wave(u.x, u.z, 5, R[L.main], { wall: 1.3, w: 0.8, life: 0.5 });
      k.wave(u.x, u.z, 7, R[L.second], { w: 0.4, life: 0.6, delay: 0.08, p: 0.7 });
      k.impact(u.x, k.tall(u) * 0.6, u.z, R[L.main], { k: 2.6, sparks: 24, star: N.shock });
      k.dust(u.x, u.z, 12, 1.3, 1, 1.5);
      MOVES[m.what]?.ult?.(k, m);
      if (u.cls === 'rogue') ctx.parts.world?.dim?.(0.55, ABILITIES['rogue.ult'].time * 1000);
      juice('ult', e.by, null, e.by === k.frame.me?.slot ? 1 : 1);
    },
    flex(e) {
      const u = k.unit(e.by);
      if (!u?.on) return;
      if (e.how === 'start') {
        k.shells.put(H.spot, 0, 0, 0, { anchor: FEET + e.by });
        k.sprites.burst(N.glint, 8, 0, 1.2, 0, { anchor: FEET + e.by, ramp: R.white, k: 1.6 });
      } else if (e.how === 'done') {
        const h = k.at(e.by, 'head');
        k.sprites.burst(N.coin, 14, h.x, h.y, h.z, { k: 1.2 });
        k.sprites.burst(N.star5, 9, h.x, h.y, h.z, { k: 1.3 });
        k.impact(h.x, h.y, h.z, R.holy, { k: 1.3, sparks: 6, star: N.sun });
        k.wave(u.x, u.z, 2.2, R.holy);
      } else {
        const h = k.at(e.by, 'head'), x = h.x, y = h.y, z = h.z;
        k.puffs.burst(P.black, 5, x, y, z, { k: 0.6 });
        k.sprites.burst(N.star5, 7, x, y, z, { ramp: R.steel });
        k.sprites.burst(N.coin, 6, x, y, z);
        k.impact(x, y, z, R.red, { k: 0.9, sparks: 5 });
      }
    },

    // ---- somebody feels it
    hit(e) {
      const v = k.unit(e.to);
      if (!v?.on) return;
      const m = struck(e.what, e.by, e.to), a = k.unit(e.by), [cls, button] = String(e.what).split('.'), look = SOURCE_LOOK[e.what];
      m.how = e.how;
      m.step = a?.act === 'strike3' ? 3 : a?.act === 'strike2' ? 2 : 1;
      m.ult = !!a && has(a, 'ult');
      if (e.how === 'immune') {
        k.shells.put(H.bubble, 0, 0, 0, { anchor: FEET + e.to, ramp: R.white, k: k.tall(v) / 2.1, alpha: 0.9 * m.p });
        return k.sprites.put(N.crest, m.x, m.y, m.z, 0, 0, 0, 0.9, 0, 0, R.white, 1, m.p);
      }
      if (e.how === 'tick') {
        // Damage over time: small and frequent, never a star
        const ramp = R[look?.ramp ?? CLASS_LIGHT[cls]?.main ?? 'impact'];
        if (look?.fire) k.sprites.put(N.flame, m.x + spread(0.25), m.y, m.z + spread(0.25), 0, 1.2, 0, 1, 0, 0, -1, 1, m.p);
        else k.sprites.burst(look?.drops || cls === 'rogue' ? N.drip : N.glint, 3, m.x, m.y, m.z, { ramp: cls === 'rogue' ? R.acid : ramp, alpha: m.p });
        return;
      }
      if (e.how === 'shield') {
        k.shells.put(H.bubble, 0, 0, 0, { anchor: FEET + e.to, ramp: R.holy, k: k.tall(v) / 2.1, alpha: 0.6 * m.p });
      }
      const move = MOVES[e.what];
      if (move?.hit) move.hit(k, m);
      else if (button === 'ult' && cls === 'shaman') MOVES['shaman.ult'].hit(k, m);
      else {
        const l = look ?? { ramp: CLASS_LIGHT[cls]?.main ?? 'impact', k: 0.8 };
        k.impact(m.x, m.y, m.z, R[l.ramp], { k: l.k, p: m.p, sparks: 6 });
        if (l.fire) k.puffs.burst(P.fire, 3, m.x, m.y - 0.3, m.z, { k: 0.6, alpha: m.p });
        if (l.wood) woods(m.x, m.y, m.z, 16, m.p), k.dust(m.x, m.z, 10, 1.1, m.p);
        if (l.drops) k.sprites.burst(N.drop, 4, m.x, m.y, m.z, { dir: UP, alpha: m.p });
      }
      if (e.how === 'back' || e.how === 'ambush') {
        const big = e.how === 'ambush', near = k.towards(m.x, m.y, m.z, 0.8);
        k.sprites.put(N.claw, near.x, near.y, near.z, 0, 0, 0, big ? 1.7 : 1, 0, 0, R.violet, 1.2, m.p);
        if (big) k.puffs.burst(P.shadow, 8, m.x, m.y - 0.3, m.z, { alpha: m.p }), k.impact(m.x, m.y, m.z, R.violet, { k: 1.8, p: m.p, sparks: 14, star: N.shock, ring: true });
      }
      // Chain lightning runs from the last body to this one
      if (e.what === 'shaman.big') link(e, R.storm);
      if (e.what === 'fork' && a) chainBolt(k, e.by, e.to, R.storm, 0.09, m.p);
      const kind = button === 'smash' ? 'smash' : button === 'mark' ? 'mark' : button === 'strike' ? (m.step === 3 && a && CLASSES[a.cls].melee ? 'strike3' : 'strike') : button === 'dash' || button === 'big' ? 'smash' : e.what === 'barrel' ? 'barrel' : e.what === 'peck' ? 'peck' : 'strike';
      if (JUICE[kind].flash) flash(e.to, '#ffffff', JUICE[kind].flash);
      juice(kind, e.by, e.to, button === 'big' ? 0.6 : 1);
    },
    heal(e) {
      const u = k.unit(e.to);
      if (!u?.on) return;
      const m = moment(e.what, e.by, e.to, u.x, u.z);
      if (e.what === 'paladin.big') return MOVES['paladin.big'].heal(k, m);
      if (e.what === 'shaman.big') link(e, R.heal);
      const p = m.p * (e.amount > 60 ? 1 : 0.7);
      k.sprites.burst(N.plus, (e.amount > 60 ? 9 : 4) * p, 0, 0.4, 0, { anchor: FEET + e.to, alpha: p, k: 1.2 });
      k.sprites.put(N.glow, 0, k.tall(u) * 0.5, 0, 0, 0, 0, 0.9, FEET + e.to, 0, R.heal, 1, p * 0.7);
    },
    mark(e) {
      const u = k.unit(e.to), ramp = R[MARK_LIGHT[e.mark]];
      if (!u?.on || ramp === undefined) return;
      const c = k.at(e.to, 'chest'), p = k.power(e.by, e.to), near = k.towards(c.x, c.y, c.z, 0.8);
      k.sprites.put(N.ring, near.x, near.y, near.z, 0, 0, 0, 1.1, 0, 0, ramp, 1, p);
      k.wave(u.x, u.z, 1.5, ramp, { p, life: 0.35 });
      flash(e.to, MARKS[e.mark].color, 110);
      juice('mark', e.by, e.to);
    },
    pop(e) {
      const u = k.unit(e.to);
      if (!u?.on || !POPS[e.mark]) return;
      const c = chest(k, e.to), x = c.x, y = c.y, z = c.z, friend = e.how === 'friend', stolen = e.how === 'stolen', s = friend ? 1.5 : stolen ? 1.25 : 1, p = Math.max(friend ? 0.9 : 0.75, k.power(e.by, e.to));
      POPS[e.mark](x, y, z, s, p);
      const own = R[MARK_LIGHT[e.mark]], smasher = k.unit(e.by);
      k.impact(x, y, z, stolen ? R.white : own, { k: 1.8 * s, p, sparks: 14, star: N.shock, ring: true, second: stolen ? R.white : own });
      if (friend && smasher) {
        // The second colour of the combo: whoever smashed
        const other = R[CLASS_LIGHT[smasher.cls].main];
        k.wave(x, z, 5.2, other, { p, wall: 1, w: 0.7, life: 0.5, delay: 0.07 });
        k.sprites.burst(N.star5, 9, x, y, z, { k: 1.4, ramp: other });
        k.sprites.burst(N.dart, 14, x, y, z, { ramp: other, k: 1.5, delay: 0.03 });
      }
      if (stolen) k.wave(x, z, 4, R.white, { p, wall: 0.8 }), k.sprites.burst(N.star5, 8, x, y, z, { ramp: R.white });
      flash(e.to, stolen ? '#ffffff' : MARKS[e.mark].color, friend ? 130 : 90);
      juice(friend || stolen ? 'combo' : 'pop', e.by, e.to);
      if (e.mark === 'judged') healTeam(e.by, x, z);
    },
    hush(e) {
      const u = k.unit(e.to), a = k.unit(e.by);
      if (!e.ok || !u?.on) {
        // Nothing to hush: three grey dots over the own head
        if (!a?.on) return;
        for (let i = 0; i < 3; i++) k.sprites.put(N.dot, (i - 1) * 0.24, k.tall(a) * 1.12, 0, 0, 0.25, 0, 1, FEET + e.by, i * 0.12, -1, 1, k.power(e.by));
        if (u?.on) {
          const c = chest(k, e.to);
          k.puffs.burst(P.smoke, 3, c.x, c.y, c.z, { k: 0.5 });
        }
        return;
      }
      const m = struck(CLASSES[a?.cls ?? 'mage'].id + '.hush', e.by, e.to), p = Math.max(0.75, m.p);
      MOVES[m.what]?.hit?.(k, m);
      const h = k.at(e.to, 'head'), near = k.towards(h.x, h.y - 0.12, h.z, 0.75);
      // Tape over the mouth
      k.sprites.put(TAPE, near.x, near.y, near.z, 0, 0, 0, 1, 0, 0.03, R.white, 1, p);
      k.sprites.burst(N.soot, 10 * p, h.x, h.y, h.z, { k: 1.1, alpha: p });
      k.puffs.burst(P.black, 5, h.x, h.y, h.z, { k: 0.75, alpha: p });
      k.wave(u.x, u.z, 2.4, R.silence, { p, life: 0.4 });
      flash(e.to, '#1a100a', 160);
      juice('hush', e.by, e.to);
    },
    hype(e) {
      const u = k.unit(e.to), from = k.unit(e.from);
      if (!u?.on) return;
      const p = k.power(e.to, e.from);
      if ((e.why === 'steal' || e.why === 'butter') && from?.on && e.amount > 0) {
        actors.steal(e.from, e.to, Math.max(4, Math.min(14, Math.round(e.amount / 2.6))), p);
        return juice('steal', e.from, e.to);
      }
      if (e.amount < 0 || e.why === 'drain') return k.sprites.burst(N.coin, 2, u.x, k.tall(u), u.z, { ramp: R.steel, alpha: p });
      if (e.to !== k.frame.me?.slot && e.why !== 'combo') return;
      k.sprites.burst(N.coin, Math.min(9, 2 + e.amount / 4), u.x, k.tall(u) * 0.9, u.z, { alpha: p });
    },
    cc(e) {
      const u = k.unit(e.to);
      if (!u?.on) return;
      const c = k.at(e.to, 'chest'), x = c.x, y = c.y, z = c.z, p = k.power(e.by, e.to), tall = k.tall(u), time = e.ms / 1000;
      if (e.kind === 'stun') k.sprites.burst(N.star5, 6, x, tall, z, { alpha: p });
      else if (e.kind === 'root') {
        const vines = k.unit(e.by)?.cls === 'shaman';
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU + spread(0.3), d = 0.42 + rnd() * 0.25;
          k.solids.erupt(vines ? 'spike' : 'crystal', vines ? 'rock' : 'ice', vines ? VINE : ICE, u.x + Math.sin(a) * d, -0.05, u.z + Math.cos(a) * d, between(0.75, 1.35), between(1.1, 1.7), { yaw: a, tilt: between(0.25, 0.6), life: time + 0.25, delay: rnd() * 0.05, glow: 0.45 });
        }
        k.decal(vines ? G.nature : G.frost, u.x, u.z, 1.5, { life: time + 0.4, alpha: p });
        k.puffs.burst(P.frost, 5, x, 0.35, z, { k: 0.8, alpha: p });
      } else if (e.kind === 'down') k.dust(u.x, u.z, 6, 0.8, p);
      else if (e.kind === 'disarm') {
        k.sprites.put(N.sigil, x, y + 0.3, z, 0, 0, 0, 1, 0, 0, R.violet, 1.2, p);
        k.sprites.burst(N.dart, 7, x, y, z, { ramp: R.steel, alpha: p });
      } else if (e.kind === 'chicken') {
        // Cluck! Pink thunder, feathers and somebody very small
        k.puffs.burst(P.pink, 15, x, 0.7, z, { k: 1.25, alpha: Math.max(0.8, p) });
        k.sprites.burst(N.feather, 24, x, y, z, { k: 1.6 });
        k.impact(x, y, z, R.cluck, { k: 2, p: Math.max(0.8, p), sparks: 12, star: N.sun, ring: true });
        k.shells.put(H.bubble, x, 0, z, { ramp: R.cluck, k: 1.2, alpha: p, life: 0.9 });
        k.wave(x, z, 2.9, R.cluck, { p, wall: 0.6 });
        k.decal(G.smudge, x, z, 1.9, { alpha: p });
        juice('cluck', e.by, e.to);
      } else if (e.kind === 'slow') k.wave(x, z, 1.4, R.wind, { p: p * 0.8, life: 0.4 });
      else if (e.kind === 'immune') {
        k.shells.put(H.bubble, 0, 0, 0, { anchor: FEET + e.to, ramp: R.white, k: tall / 2.1, life: 1.2 });
        k.sprites.put(N.crest, x, y, z, 0, 0, 0, 1.1, 0, 0, R.white, 1, p);
      }
    },
    /** Break Free: chains fly off */
    free(e) {
      const u = k.unit(e.by);
      if (!u?.on) return;
      const c = chest(k, e.by), x = c.x, y = c.y, z = c.z, p = Math.max(0.75, k.power(e.by));
      k.impact(x, y, z, R.white, { k: 2, p, sparks: 14, star: N.shock, ring: true });
      k.sprites.burst(N.link, 11, x, y, z, { k: 1.2, alpha: p });
      k.shells.put(H.dome, u.x, 0, u.z, { ramp: R.white, k: 2.6, kh: 2.4, alpha: p, life: 1.1 });
      k.wave(u.x, u.z, 3.2, R.white, { p, wall: 0.8 });
      if (e.by === k.frame.me?.slot) fx.rig.shake(0.2);
    },
    knock(e) {
      const u = k.unit(e.to);
      if (!u?.on) return;
      const p = k.power(e.by, e.to), v = Math.hypot(e.vx, e.vz);
      if (v < 3) return;
      for (let i = 0; i < 9 * p; i++) k.sprites.put(N.line, spread(0.5), between(0.2, k.tall(u)), spread(0.5), -e.vx * 0.5, spread(0.5), -e.vz * 0.5, 1.6, FEET + e.to, rnd() * 0.22, R.white, 1, p * 0.8);
      k.puffs.burst(P.dustRing, 5, u.x, 0.2, u.z, { k: 0.8, rgb: k.ground(), alpha: p });
      k.later(Math.max(0.1, e.ms / 1000), landing, e.to, p);
      if (e.to === k.frame.me?.slot) fx.rig.punch?.(e.vx, e.vz);
    },
    bonk(e) {
      const u = k.unit(e.to), p = Math.max(0.8, k.power(e.by, e.to)), x = e.x || (u?.x ?? 0), z = e.z || (u?.z ?? 0), stone = e.kind === 'pillar' || e.kind === 'statue';
      if (!u) return;
      // The wall is on the far side of the body: the flash sits between both
      const y = k.tall(u) * 0.55;
      if (e.kind === 'brazier') {
        k.puffs.burst(P.fire, 14, x, 1, z, { k: 1.4 });
        k.sprites.burst(N.ember, 26, x, 1.2, z, { k: 1.7, ramp: R.fire });
        floorFire(k, u.x, u.z, 1.1, 10, p);
        k.impact(x, y, z, R.fire, { k: 1.9, p, sparks: 14, star: N.sun, ring: true });
      } else if (stone) {
        const rgb = k.frame.match.arena === 'lion' ? SNOW : STONE;
        for (let i = 0; i < 12; i++) k.solids.fly('chunk', 'rock', rgb, x + spread(0.4), y + spread(0.5), z + spread(0.4), spread(5), between(1.5, 5.5), spread(5), between(0.12, 0.34), { life: between(0.7, 1.2) });
        k.sprites.burst(N.chip, 14, x, y, z, { k: 1.2 });
        k.puffs.burst(P.white, 8, x, y - 0.3, z, { k: 1, rgb: k.ground() });
        k.impact(x, y, z, R.impact, { k: 1.8, p, sparks: 10, star: N.shock, ring: true });
      } else {
        woods(x, y, z, 20, p);
        k.impact(x, y, z, R.red, { k: 1.9, p, sparks: 14, star: N.spike, ring: true });
        k.sprites.put(N.spike, ...near3(k.towards(x, y, z, 0.8)), 0, 0, 0, 1.3, 0, 0, R.impact, 1, p);
      }
      k.sprites.burst(N.star5, 9, x, y + 0.4, z, { k: 1.3 });
      k.dust(u.x, u.z, 10, 1.1, p);
      flash(e.to, HAZARDS[e.kind]?.time ? '#ff8a3c' : '#ffffff', JUICE.bonk.flash);
      juice('bonk', e.by, e.to);
    },
    fall: takedown,
    hatch(e) {
      const u = k.unit(e.to), x = e.x || (u?.x ?? 0), z = e.z || (u?.z ?? 0);
      if (!u) return;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        k.solids.fly('shell', 'metal', SHELL_WHITE, x, 0.4, z, Math.cos(a) * between(1.5, 3), between(2.5, 4.5), Math.sin(a) * between(1.5, 3), between(0.4, 0.75), { life: 1.1 });
      }
      k.puffs.burst(P.white, 7, x, 0.4, z, { k: 0.8 });
      if (e.as === 'fighter') {
        const ramp = teamRamp(u);
        k.shells.put(H.pillar, x, 0, z, { ramp, k: 1.2 });
        k.wave(x, z, 2.8, ramp, { wall: 0.7 });
        k.impact(x, 1.1, z, ramp, { k: 1.7, sparks: 12, star: N.sun });
        k.sprites.burst(N.feather, 14, x, 1, z, { k: 1.4 });
      } else {
        k.sprites.burst(N.feather, e.as === 'hen' ? 40 : 11, x, 0.6, z, { k: e.as === 'hen' ? 2.2 : 1.1 });
        k.impact(x, 0.5, z, R.white, { k: 0.9, sparks: 5, star: N.sun });
      }
    },
    boon(e) {
      const u = k.unit(e.by);
      if (!u?.on) return;
      const c = chest(k, e.by), x = c.x, y = c.y, z = c.z;
      if (e.boon === 'confetti' || /confetti|exit/i.test(e.boon ?? '')) return popConfetti(k, x, y, z, 1, 40, 1.2);
      if (/lunch|dinner/i.test(e.boon ?? '')) return k.sprites.burst(N.plus, 10, 0, 0.4, 0, { anchor: FEET + e.by, k: 1.3 });
      k.sprites.burst(N.glint, 12, 0, 1.2, 0, { anchor: FEET + e.by, k: 1.6 });
      k.sprites.put(N.sunrays, x, y, z, 0, 0, 0, 1.1, 0, 0, R.white, 1, 1);
    },

    // ---- poultry
    peck(e) {
      const v = k.unit(e.to);
      if (!v?.on) return;
      const m = struck('peck', e.by, e.to), y = k.tall(v) * 0.32;
      k.impact(m.x - m.dx * 0.3, y, m.z - m.dz * 0.3, R.white, { k: 0.6, p: m.p, sparks: 4, star: N.spike });
      k.sprites.burst(N.feather, 3, m.x - m.dx * 0.5, y, m.z - m.dz * 0.5, { k: 0.9 });
      flash(e.to, '#ffffff', JUICE.peck.flash);
      juice('peck', e.by, e.to);
    },
    egg(e) {
      k.puffs.burst(P.white, 3, e.x, 0.25, e.z, { k: 0.4 });
      k.sprites.burst(N.feather, 3, e.x, 0.4, e.z, { k: 0.8 });
      k.wave(e.x, e.z, 0.9, R.bone, { life: 0.3 });
    },
    slip(e) {
      const x = e.x, z = e.z;
      k.sprites.put(N.splat, x, k.floor(x, z) + 0.05, z, 0, 0, 0, 1.15, 0, 0, -1, 1, 1);
      k.sprites.burst(N.smudge, 12, x, 0.15, z, { dir: UP });
      for (let i = 0; i < 5; i++) k.solids.fly('shell', 'metal', SHELL_WHITE, x, 0.15, z, spread(2.4), between(2, 4), spread(2.4), between(0.3, 0.5), { life: 1.4 });
      fx.yolk(e.to, 0.9);
      juice('slip', e.by, e.to);
    },
    bawk(e) {
      const u = k.unit(e.by);
      if (!u?.on) return;
      const h = k.at(e.by, 'head'), near = k.towards(h.x, h.y + 0.25, h.z, 0.3);
      for (let i = 0; i < 2; i++) k.sprites.put(N.shout, near.x, near.y, near.z, 0, 0.5, 0, 0.85, 0, i * 0.12, R.white, 1, 1);
      k.sprites.burst(N.feather, 2, h.x, h.y, h.z, { k: 0.8 });
    },
    /** A chicken leaves the arena the short way */
    punt(e) {
      const u = k.unit(e.to);
      if (!u?.on) return;
      const m = struck('punt', e.by, e.to), p = Math.max(0.8, m.p);
      k.impact(m.x, 0.6, m.z, R.white, { k: 1.8, p, sparks: 12, star: N.shock, ring: true, dir: UP });
      k.sprites.burst(N.feather, 18, m.x, 0.6, m.z, { k: 1.5 });
      k.sprites.burst(N.star5, 8, m.x, 0.6, m.z, { k: 1.2 });
      k.dust(m.x, m.z, 8, 0.9, p);
      fx.feathers(e.to, 0.8);
      juice('smash', e.by, e.to, 0.7);
    },

    // ---- the arena
    stage(e) {
      const ms = e.ms / 1000;
      if (e.kind === 'warn') {
        k.wave(e.x, e.z, 5, R.red, { life: 0.6, wall: 1 });
        k.dust(e.x, e.z, 9, 1.4);
      } else if (e.kind === 'barrels') {
        k.dust(e.x, e.z, 16, 1.7, 1, 1.4);
        fx.rig.shake(0.2);
      } else if (e.kind === 'roar') {
        // The lion of the Lion Court: a wall of breath in a cone
        const dx = Math.sin(e.yaw), dz = Math.cos(e.yaw);
        for (let i = 0; i < 3; i++) k.shells.put(H.gust, e.x + dx, 2.2, e.z + dz, { ax: dx, ay: -0.06, az: dz, r1: 5, h: 11, delay: i * 0.12, life: 1.5, alpha: 1 });
        for (let i = 0; i < 5; i++) k.ribbons.ring(B.wall, 0.5, e.x + dx * (1 + i * 2), 1.8, e.z + dz * (1 + i * 2), 0.5 + i * 0.5, 1.4 + i * 0.95, 0.45, { ramp: R.wind, nx: dx, ny: 0, nz: dz, delay: i * 0.07 });
        for (let i = 0; i < 22; i++) k.puffs.put(P.frost, e.x + dx + spread(1), 0.7, e.z + dz + spread(1), dx * between(8, 16) + spread(4), 0.3, dz * between(8, 16) + spread(4), 1.6, 0, rnd() * 0.25, 1.1);
        fx.rig.shake(0.35);
      } else if (e.kind === 'drumstick') {
        k.shells.put(H.core, e.x, 0, e.z, { ramp: R.heal, k: 1.8, life: 2.4, alpha: 0.7 });
        k.sprites.burst(N.star5, 8, e.x, 1, e.z, { ramp: R.heal, k: 1.2 });
        k.later(Math.max(0, ms), waves, e.x, e.z, R.heal, 2.4, 1);
      } else if (e.kind === 'burn') {
        const { rx = 30, rz = 36 } = ARENAS[k.frame.match.arena]?.field ?? {}, eye = k.frame.watch;
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU, x = Math.sin(a) * (rx - 1.5), z = Math.cos(a) * (rz - 1.5);
          k.puffs.burst(P.fire, 1, x, 1, z, { k: 3, delay: rnd() * 0.3 });
          k.sprites.burst(N.ember, 4, x, 1.5, z, { k: 2.6, ramp: R.fire });
        }
        if (eye) k.wave(eye.x, eye.z, 9, R.fire, { life: 0.8, wall: 0.8, w: 0.9 });
        fx.rig.shake(0.4);
      } else if (e.kind === 'eggs') k.sprites.burst(N.feather, 14, e.x, 5, e.z, { k: 2 });
      else if (e.kind === 'boo') {
        // Tomatoes from the stands at whoever hides
        const eye = k.frame.watch;
        if (eye) for (let i = 0; i < 3; i++) k.later(0.25 + i * 0.22, tomato, eye.x + spread(1.8), eye.z + spread(1.8));
      } else if (e.kind === 'overtime') {
        k.wave(e.x, e.z, 7, R.white, { life: 0.8, wall: 1.4 });
        fx.rig.shake(0.2);
      }
    },
    eat(e) {
      const u = k.unit(e.by);
      if (!u?.on) return;
      k.sprites.burst(N.plus, 14, 0, 0.4, 0, { anchor: FEET + e.by, k: 1.5 });
      k.wave(u.x, u.z, 2, R.heal);
      const h = k.at(e.by, 'head');
      k.sprites.burst(N.chip, 6, h.x, h.y - 0.1, h.z, { ramp: R.dust });
    },

    // ---- the match
    round(e) {
      if (e.kind === 'intro' || e.kind === 'ready') {
        fx.rig.snap(e.kind);
        fx.calm();
      } else if (e.kind === 'go') {
        const eye = k.frame.watch;
        if (eye) k.wave(eye.x, eye.z, 6, R.white, { wall: 0.7, life: 0.6 });
        fx.rig.kick?.(0.3);
      } else if (e.kind === 'end') {
        if (k.now - fallen < 1.2) slow();
        for (const u of k.frame.units) if (u.on && u.form === 'fighter' && u.team === e.winner) k.sprites.burst(N.confetti, 6, u.x, 2.4, u.z, { ramp: teamRamp(u), k: 1.2, delay: 0.5 });
      } else if (e.kind === 'over') {
        const eye = k.frame.watch;
        if (eye) for (let i = 0; i < 4; i++) k.later(0.3 + i * 0.4, party, eye.x + spread(4), eye.z + spread(4));
      }
    },
    crown(e) {
      const u = k.unit(e.to);
      if (!u?.on) return;
      const h = k.at(e.to, 'over'), x = h.x, y = h.y, z = h.z;
      k.impact(x, y, z, R.holy, { k: 1.7, sparks: 12, star: N.sun, ring: true });
      k.sprites.burst(N.star5, 10, x, y, z, { ramp: R.holy, k: 1.2 });
      k.shells.put(H.core, 0, 0, 0, { anchor: FEET + e.to, ramp: R.holy, k: 1.3, life: 2 });
      if (e.from != null && k.unit(e.from)?.on) actors.steal(e.from, e.to, 8);
    },
    ring(e) {
      k.shells.put(H.pillar, e.x, 0, e.z, { ramp: R.white, k: 2.2, kh: 2, life: Math.max(2, e.ms / 400), alpha: 0.8 });
      k.wave(e.x, e.z, 7, R.white, { wall: 1.2, life: 0.8 });
      k.later(e.ms / 1000, waves, e.x, e.z, R.white, 7.2, 1);
    },
    goal(e) {
      popConfetti(k, e.x, 1.4, e.z, 1, 60, 1.8);
      k.shells.put(H.pillar, e.x, 0, e.z, { ramp: e.team ? R.blue : R.red, k: 2.4, kh: 1.6, life: 1.8 });
      k.sprites.burst(N.feather, 24, e.x, 1.5, e.z, { k: 2 });
      fx.rig.shake(0.3);
    },
    grab(e) {
      const u = k.unit(e.by);
      if (!u?.on) return;
      k.sprites.burst(N.feather, 9, u.x, 1.2, u.z, { ramp: R.holy, k: 1.2 });
      k.wave(u.x, u.z, 1.8, R.holy);
    },
    drop(e) {
      k.sprites.burst(N.feather, 10, e.x, 0.8, e.z, { ramp: R.holy, k: 1.2 });
      k.dust(e.x, e.z, 5, 0.7);
    },
    fill(e) {
      const u = k.unit(e.to);
      if (!u?.on) return;
      k.shells.put(H.core, 0, 0, 0, { anchor: FEET + e.to, ramp: teamRamp(u), k: 1.4, life: 1.6 });
      k.wave(u.x, u.z, 1.8, teamRamp(u));
    },
  };

  /** Next piece of the lightning chain */
  function link(e, ramp) {
    const c = chains[e.by];
    if (!c || e.to === e.by) return;
    if (k.now - c.at > 0.9) c.last = e.by;
    c.at = k.now;
    if (c.last !== e.to && k.unit(c.last)?.on) chainBolt(k, c.last, e.to, ramp, 0.17, Math.max(0.7, k.power(e.by, e.to)));
    c.last = e.to;
  }
  function healTeam(by, x, z) {
    const a = k.unit(by);
    if (!a) return;
    for (const u of k.frame.units)
      if (u.on && u.form === 'fighter' && u.team === a.team && !(k.frame.match.ffa && u !== a) && Math.hypot(u.x - x, u.z - z) < MARKS.judged.healRange) {
        k.ribbons.beam(B.beam, 0.45, x, 1.6, z, u.x, 1.2, u.z, 0.16, { ramp: R.holy, w1: 0.08, alpha: 0.8, fadeTop: 0 });
        k.sprites.burst(N.plus, 5, 0, 0.4, 0, { anchor: FEET + u.slot, ramp: R.heal });
      }
  }
  function woods(x, y, z, count, p) {
    k.sprites.burst(N.splinter, count * p, x, y, z, { dir: UP, k: 1.25, alpha: p });
    k.puffs.burst(P.white, 5, x, y - 0.3, z, { k: 0.85, rgb: k.ground(), alpha: p });
  }
  function tomato(_, x, z) {
    k.sprites.put(N.splat, x, 0.06, z, 0, 0, 0, 0.8, 0, 0, R.red, 0.8, 1);
    k.sprites.burst(N.smudge, 9, x, 0.2, z, { ramp: R.red, dir: UP });
  }
  const party = (_, x, z) => popConfetti(k, x, 3.2, z, 1, 42, 1.4);

  return {
    REACT, juice, strike, blow, POPS, slow,
    on(e, frame) {
      REACT[e.name]?.(e, frame);
    },
  };
}
const TAPE = { ...N.cross, rot: Math.PI / 4, life: [0.9, 1], s0: [0.4, 0.4], s1: [0.4, 0.4], k1: 1, sizePow: 1, hold: 0.7, add: 0.05, rampId: R.bone, cool: 0 };
const VINE = linear('#4f8a3a'), SHELL_WHITE = linear('#f6ecd8', 0.9);
const triple = [0, 0, 0];
const near3 = (v) => ((triple[0] = v.x), (triple[1] = v.y), (triple[2] = v.z), triple);
