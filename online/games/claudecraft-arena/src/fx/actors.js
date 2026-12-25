// Things that live longer than one event and are moved by code: projectiles, dashes, flying coins, the hammer of light, falling meteors.
// Every kind has a fixed number of places.
import * as THREE from 'three';
import { ABILITIES } from '../data/abilities.js';
import { linear, R } from './colors.js';
import { due, MOVES, SHOTS } from './moves.js';
import { B, H, N, P } from './recipes.js';
import { SIGN } from './batches.js';

const rnd = Math.random, spread = (e) => (rnd() * 2 - 1) * e, between = (a, b) => a + (b - a) * rnd(), smooth = (t) => t * t * (3 - 2 * t), clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const places = (count, extra) => Array.from({ length: count }, () => ({ on: false, t: 0, dur: 1, ...extra() }));
const COIN = linear('#ffc53d', 1.05), LIGHT = linear('#ffbe55', 1.25);
/** The meteor comes in over this way */
const SKY = { x: -9, y: 24, z: -7 };

export function createActors(k, moment) {
  const shots = places(26, () => ({ acc: {}, trail: null, x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 1, p: 1, e: 0, ax: 0, ay: 0, az: 0, by: 0, to: 0, what: '', kind: null, fire: false, side: 0 }));
  const coins = places(40, () => ({ from: 0, to: 0, side: 0, up: 1, spin: 0, delay: 0, p: 1, x: 0, y: 0, z: 0 }));
  const dashes = places(12, () => ({ slot: 0, what: '', trails: [null, null, null], acc: {}, p: 1, x: 0, z: 0, yaw: 0, landed: false }));
  const hammers = places(6, () => ({ slot: 0, yaw: 0, p: 1, x: 0, y: 0, z: 0 }));
  const meteors = places(8, () => ({ x: 0, z: 0, p: 1, acc: {}, trail: null }));
  const spot = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), axis = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const free = (list) => list.find((s) => !s.on) ?? list.reduce((a, b) => (a.t / a.dur > b.t / b.dur ? a : b));

  const api = {
    shots, coins, dashes, hammers, meteors,
    /** Something flies from by to to and arrives after ms */
    shot(e) {
      const move = MOVES[e.what], kind = SHOTS[move?.shot], from = k.unit(e.by), to = k.unit(e.to);
      if (!kind || !from || !to || !to.on) return null;
      const s = free(shots), a = k.at(e.by, 'hand', spot);
      s.trail?.stop();
      const step = from.act === 'strike3';
      Object.assign(s, { on: true, t: 0, dur: Math.max(0.05, e.ms / 1000), ax: a.x, ay: a.y, az: a.z, x: a.x, y: a.y, z: a.z, by: e.by, to: e.to, what: e.what, kind, p: k.power(e.by, e.to), fire: e.what === 'mage.strike' && step, e: 0, side: spread(0.25) });
      s.trail = kind.trail ? k.ribbons.trail(kind.trail.look, kind.trail.life, { w: kind.trail.w * (s.fire ? 1.6 : 1), ramp: R[s.fire ? 'fire' : kind.trail.ramp], alpha: s.p }) : null;
      return s;
    },
    /** Coins stream from the victim to the thief */
    steal(from, to, count, p = 1) {
      for (let i = 0; i < count; i++) {
        const c = free(coins), a = k.at(from, 'chest', spot);
        Object.assign(c, { on: true, t: -i * 0.045, dur: between(0.5, 0.66), from, to, side: spread(1.1), up: between(0.7, 1.7), spin: rnd() * 6, p, x: a.x + spread(0.3), y: a.y + spread(0.3), z: a.z + spread(0.3) });
      }
    },
    dash(e, what) {
      const move = MOVES[what], a = ABILITIES[what], d = free(dashes), u = k.unit(e.by);
      if (!move || !u) return;
      for (const t of d.trails) t?.stop();
      const time = move.blink ? 0.07 : a.speed ? a.range / a.speed : 0.4;
      Object.assign(d, { on: true, t: 0, dur: time, slot: e.by, what, p: k.power(e.by), x: e.x ?? u.x, z: e.z ?? u.z, yaw: e.yaw ?? u.yaw, landed: false });
      d.trails.fill(null);
      // A wide soft comet and two bright threads beside it
      if (move.trail) for (let i = 0; i < 3; i++) d.trails[i] = k.ribbons.trail(B.tail, i ? 0.36 : 0.3, { w: i ? 0.075 : move.trail.wide, ramp: R[i ? move.trail.edge : move.trail.ramp], alpha: d.p * (i ? 0.95 : 0.8), bright: i ? 1.2 : 1 });
    },
    /** The hammer of light: rises behind the shoulder and falls in front of the paladin */
    hammer(slot, yaw, windup, p) {
      const h = free(hammers);
      Object.assign(h, { on: true, t: 0, dur: windup + 0.16, slot, yaw, p, wind: windup });
    },
    meteor(x, z, seconds, p) {
      const s = free(meteors);
      s.trail?.stop();
      Object.assign(s, { on: true, t: 0, dur: seconds, x, z, p });
      s.trail = k.ribbons.trail(B.tail, 0.4, { w: 1.1, ramp: R.fire, alpha: p, bright: 1.1 });
    },

    update(dt) {
      for (const s of shots) {
        if (!s.on) continue;
        s.t += dt;
        const u = k.unit(s.to), e = clamp01(s.t / s.dur), goal = u?.on ? k.at(s.to, 'chest', spot) : spot.set(s.x, s.y, s.z), px = s.x, py = s.y, pz = s.z, long = Math.hypot(goal.x - s.ax, goal.z - s.az), sway = Math.sin(Math.PI * e);
        const nx = -(goal.z - s.az) / (long || 1), nz = (goal.x - s.ax) / (long || 1);
        s.e = e;
        s.x = s.ax + (goal.x - s.ax) * e + nx * sway * s.side;
        s.y = s.ay + (goal.y - s.ay) * e + sway * s.kind.arc * (0.5 + long * 0.08);
        s.z = s.az + (goal.z - s.az) * e + nz * sway * s.side;
        const l = Math.hypot(s.x - px, s.y - py, s.z - pz);
        if (l > 1e-4) (s.dx = (s.x - px) / l), (s.dy = (s.y - py) / l), (s.dz = (s.z - pz) / l);
        else if (long > 1e-3) (s.dx = (goal.x - s.ax) / long), (s.dy = 0), (s.dz = (goal.z - s.az) / long);
        s.trail?.add(s.x, s.y, s.z);
        if (e >= 1) {
          s.on = false;
          s.trail?.stop();
          s.trail = null;
          continue;
        }
        s.kind.head(k, s, dt);
      }
      for (const c of coins) {
        if (!c.on) continue;
        c.t += dt;
        if (c.t < 0) continue;
        const e = clamp01(c.t / c.dur), u = k.unit(c.to);
        if (e >= 1 || !u) {
          c.on = false;
          if (u) k.sprites.put(N.glint, ...arr(k.at(c.to, 'chest', spot)), 0, 0.5, 0, 1.5, 0, 0, R.coin, 1, c.p);
          continue;
        }
        const g = k.at(c.to, 'chest', spot), t = smooth(e) * 0.4 + e * e * 0.6, x = c.x + (g.x - c.x) * t, y = c.y + (g.y - c.y) * t + Math.sin(Math.PI * e) * c.up, z = c.z + (g.z - c.z) * t, l = Math.hypot(g.x - c.x, g.z - c.z) || 1, w = Math.sin(Math.PI * e) * c.side;
        k.solids.live('coin', 'metal', COIN, x - ((g.z - c.z) / l) * w, y, z + ((g.x - c.x) / l) * w, q.setFromAxisAngle(axis.set(0.2, 1, 0).normalize(), c.spin + c.t * 15), 0.3, 0.3, 0.3, 0.5);
        if (rnd() < dt * 16) k.sprites.put(N.glint, x, y, z, 0, 0, 0, 0.8, 0, 0, R.coin, 0.8, c.p);
      }
      for (const d of dashes) {
        if (!d.on) continue;
        d.t += dt;
        const u = k.unit(d.slot), move = MOVES[d.what], over = d.t >= d.dur, tall = u ? k.tall(u) : 1.8;
        if (!u || (!u.on && !over)) {
          d.on = false;
          for (const t of d.trails) t?.stop();
          continue;
        }
        const tr = move.trail, dx = Math.sin(d.yaw), dz = Math.cos(d.yaw), speed = Math.hypot(u.vx, u.vz);
        if (tr) {
          for (let i = 0; i < 3; i++) {
            const side = i === 0 ? 0 : i === 1 ? 0.5 : -0.5;
            d.trails[i]?.add(u.x - dz * side - dx * 0.2, u.y + tall * (i === 0 ? 0.42 : i === 1 ? 0.7 : 0.24), u.z + dx * side - dz * 0.2);
          }
          for (let i = due(d.acc, 'dust', tr.dust * k.density, dt); i > 0; i--) k.puffs.put(P.step, u.x + spread(0.4), 0.12, u.z + spread(0.4), -dx * 1.5, 0.6, -dz * 1.5, 1.7, 0, 0, 1, k.ground(), d.p);
          if (speed > 4) for (let i = due(d.acc, 'lines', tr.lines * d.p, dt); i > 0; i--) k.sprites.put(N.line, u.x + spread(0.7), u.y + between(0.2, tall), u.z + spread(0.7), -dx * 7, 0, -dz * 7, 1.5, 0, 0, R[tr.ramp], 1, d.p);
        }
        if (over) {
          d.on = false;
          for (const t of d.trails) t?.stop();
          d.trails.fill(null);
          const m = moment(d.what, d.slot, null, u.x, u.z, d.yaw);
          move.land?.(k, m);
          if (move.link) {
            const long = Math.hypot(u.x - d.x, u.z - d.z);
            if (long > 1) k.ribbons.beam(move.link.look, 0.36, u.x, 0.9, u.z, d.x, 0.9, d.z, move.link.wide, { ramp: R[move.link.ramp], alpha: d.p * 0.9, w1: move.link.wide * 0.3, fadeTop: 0 });
          }
        }
      }
      for (const h of hammers) {
        if (!h.on) continue;
        h.t += dt;
        const u = k.unit(h.slot);
        if (h.t >= h.dur || !u?.on || u.form !== 'fighter') {
          h.on = false;
          continue;
        }
        // Angle from straight up: back over the shoulder, then down to the floor in front
        const up = h.wind * 0.68, t = h.t, a = t < up ? 1.1 - smooth(t / up) * 1.75 : t < h.wind ? -0.65 + ((t - up) / (h.wind - up)) ** 2 * 2.55 : 1.9, grow = Math.min(1, t / 0.16), fade = t > h.wind ? 1 - (t - h.wind) / (h.dur - h.wind) : 1;
        const dx = Math.sin(h.yaw), dz = Math.cos(h.yaw), size = 3.05 * (0.5 + grow * 0.5), px = u.x + dx * 0.25, py = u.y + 1.15, pz = u.z + dz * 0.25;
        q.setFromAxisAngle(axis.set(dz, 0, -dx), a).multiply(q2.setFromAxisAngle(Y, h.yaw - Math.PI / 2));
        k.solids.live('hammer', 'light', LIGHT, px, py, pz, q, size * 1.05, size, size * 1.05, 0.5 + 0.5 * fade, (0.25 + 0.75 * fade) * (0.6 + 0.4 * h.p));
        const hx = px + dx * Math.sin(a) * size * 0.84, hy = py + Math.cos(a) * size * 0.84, hz = pz + dz * Math.sin(a) * size * 0.84;
        k.sprites.live(60, hx, hy, hz, 1.7, R.holy, { soft: true, add: 1, alpha: 0.55 * fade * h.p });
        if (rnd() < dt * 60) k.sprites.put(N.glint, hx + spread(0.5), hy + spread(0.4), hz + spread(0.5), 0, 0, 0, 1.5, 0, 0, -1, 1, h.p);
      }
      for (const s of meteors) {
        if (!s.on) continue;
        s.t += dt;
        const e = clamp01(s.t / s.dur), fall = clamp01((e - 0.3) / 0.7) ** 1.35, away = 1 - fall, x = s.x + SKY.x * away, y = 0.6 + SKY.y * away, z = s.z + SKY.z * away;
        k.signs.put(SIGN.disc, s.x, k.floor(s.x, s.z), s.z, 1.2 + e * 2.4, SHADOW, 0.25 + e * 0.5, { thick: 0 });
        if (e >= 1) {
          s.on = false;
          s.trail?.stop();
          s.trail = null;
          continue;
        }
        if (e < 0.3) continue;
        const l = Math.hypot(SKY.x, SKY.y, SKY.z), ux = SKY.x / l, uy = SKY.y / l, uz = SKY.z / l, big = 0.8 + 0.45 * fall;
        s.trail?.add(x, y, z);
        q.setFromAxisAngle(axis.set(0.5, 0.8, 0.2).normalize(), s.t * 9);
        k.solids.live('chunk', 'rock', ROCK, x, y, z, q, 1.7 * big, 1.7 * big, 1.7 * big, 1);
        k.sprites.live(60, x, y, z, 3 * big, R.fire, { soft: true, add: 1, alpha: 0.85 * s.p });
        k.sprites.live(15, x, y, z, 1.35 * big, R.fire, { rot: s.t * 5, add: 0.6, alpha: 0.9 * s.p });
        if (due(s.acc, 'comet', 14, dt)) k.shells.put(H.comet, x - ux * 0.7, y - uy * 0.7, z - uz * 0.7, { ax: ux, ay: uy, az: uz, k: big, alpha: s.p });
        for (let i = due(s.acc, 'fire', 34 * k.density, dt); i > 0; i--) k.puffs.put(P.fire, x + spread(0.4), y + spread(0.4), z + spread(0.4), ux * 3, uy * 3, uz * 3, 1, 0, 0, 0.8, undefined, s.p);
        for (let i = due(s.acc, 'ember', 30 * s.p, dt); i > 0; i--) k.sprites.put(N.ember, x + spread(0.6), y + spread(0.6), z + spread(0.6), spread(2), 2, spread(2), 1.7, 0, 0, R.fire, 1, s.p);
      }
    },
    clear() {
      for (const list of [shots, coins, dashes, hammers, meteors])
        for (const s of list) {
          s.on = false;
          if (s.trail) s.trail = null;
          if (s.trails) s.trails.fill(null);
        }
    },
  };
  return api;
}
const SHADOW = [0.01, 0.006, 0.004], ROCK = [0.16, 0.1, 0.08];
const triple = [0, 0, 0];
const arr = (v) => ((triple[0] = v.x), (triple[1] = v.y), (triple[2] = v.z), triple);
