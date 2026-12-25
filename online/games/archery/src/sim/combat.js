// Damage, defeats, healing, pushes, statuses, ultimate charge. Everything that changes an archer from outside goes through here.
import { ACT, CFG } from '../config.js';
import { ULTIMATE } from '../data/heroes.js';
import { pushBody } from './move.js';
import { popHats } from './hats.js';

const F = CFG.FAIR;

export const r2 = (v) => Math.round(v * 100) / 100;
/** Tell everybody. Names and fields are listed in src/protocol.js. */
export const emit = (w, name, data) => w.events.push([name, data]);

export const enemies = (w, a, b) => a !== b && (a.team === null || a.team !== b.team);
/** a.ball: rolled up in a snowball, nothing else reaches him there. */
export const canBeHit = (w, a) => a.alive && !a.out && !a.ball && w.time >= a.safeUntil;
export const has = (w, a, status) => (a.st[status] ?? 0) > w.time;

/** The first part of a roll: untouchable. */
export const rolling = (a) => a.act === ACT.ROLL && a.actTime < CFG.ROLL_SAFE;
/** Was the roll of a person covering this moment, by his own clock? */
export const rolledAt = (a, t) => t >= a.rollAt - F.ROLL_SLACK && t <= a.rollAt + CFG.ROLL_SAFE * 1000 + F.ROLL_SLACK;
/** Where the owner's own page had him at a moment: between two of his reports in a straight line, after the last one straight on. null when nothing is known. */
export function ownPose(a, time) {
  const path = a.path, n = path.length;
  if (!n) return null;
  if (time <= path[0].t) return path[0];
  const last = path[n - 1];
  if (time >= last.t) {
    const s = Math.min(0.15, (time - last.t) / 1000);
    return s > 0 && a.claim ? { ...last, x: last.x + a.claim.vx * s, z: last.z + a.claim.vz * s } : last;
  }
  for (let i = n - 1; i > 0; i--) {
    const p = path[i - 1], q = path[i];
    if (time < p.t) continue;
    const k = (time - p.t) / (q.t - p.t || 1), near = k < 0.5 ? p : q;
    return { ...near, x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, z: p.z + (q.z - p.z) * k };
  }
  return path[0];
}
/**
 * Something that is not an arrow hits an archer now: a blast, a bolt, a bird. It asks his own screen just as arrows do: a roll in time saves him,
 * and what counts is where he stood there. Bots and the host's own player are judged at once, everybody else within 120 ms.
 * @param {(p:{x:number,y:number,z:number}) => void} apply called with the place he was at @param {() => void} [miss] called when he rolled away or cannot be hit any more
 */
export function areaHit(w, a, by, apply, miss = null) {
  if (!canBeHit(w, a)) return void miss?.();
  const t = w.time, dodge = () => {
    emit(w, 'dodge', { i: a.slot, by: by?.slot ?? -1, a: 0 });
    miss?.();
  };
  if (a.trusted) return void (rolling(a) ? dodge() : apply(a));
  w.pending.push({ slot: a.slot, t, area: () => (!canBeHit(w, a) ? miss?.() : rolledAt(a, t) ? dodge() : apply(ownPose(a, t) ?? a)) });
}

/** Give a status for some seconds. A longer one that is already running stays. */
export function setStatus(w, a, name, seconds) {
  a.st[name] = Math.max(a.st[name] ?? 0, w.time + seconds * 1000);
}
export function charge(w, a, n) {
  if (a.ult < CFG.ULT.MAX) a.ult = Math.min(CFG.ULT.MAX, a.ult + n * (w.cheer[a.team] ?? 1));
}
export function heal(w, a, n) {
  const before = a.hp;
  a.hp = Math.min(w.rules.hp, a.hp + n);
  if (a.hp > before) emit(w, 'heal', { i: a.slot, n: Math.round(a.hp - before) });
}

/** Push an archer. People move themselves, so they are told and get an allowance for it. Bots are pushed directly. */
export function pushArcher(w, a, x, y, z, why = 'hit') {
  if (!a.alive || a.out) return;
  a.extra += Math.hypot(x, z) * 0.9 + Math.max(0, y) * 0.3;
  if (a.body) pushBody(a.body, x, y, z);
  emit(w, 'push', { i: a.slot, x: r2(x), y: r2(y), z: r2(z), why });
}
/** Teleport. The epoch makes the owner's page jump and makes the host ignore positions sent before the jump. */
export function warpArcher(w, a, x, y, z, why) {
  a.ep = (a.ep + 1) & 7;
  a.x = x;
  a.y = y;
  a.z = z;
  a.vx = a.vz = 0;
  a.claim = null;
  a.path.length = 0;
  if (a.act !== ACT.BALL || !a.ball) (a.act = ACT.RUN), (a.actTime = 0);
  if (a.body) Object.assign(a.body, { x, y, z, vx: 0, vy: 0, vz: 0, kx: 0, kz: 0, act: a.act, t: 0 });
  emit(w, 'warp', { i: a.slot, x: r2(x), y: r2(y), z: r2(z), ep: a.ep, why });
}

/**
 * Damage. Returns true when it was a defeat.
 * @param {{by?:any, kind?:string, head?:boolean, id?:number, ox?:number, oy?:number, oz?:number, dist?:number}} info ox..oz: impact relative to the victim's feet
 */
export function hurt(w, a, amount, info = {}) {
  const by = info.by ?? null;
  if (!canBeHit(w, a)) return false;
  let n = Math.round(amount * (w.rules.damage ?? 1));
  if (w.mods.oneHit && by && by !== a && n > 0) n = Math.max(n, a.hp);
  a.hp = Math.max(0, a.hp - n);
  a.c.taken++;
  a.hitAt = w.time;
  if (by && by !== a) {
    by.c.damage += n;
    a.lastBy = { slot: by.slot, at: w.time };
    if (w.rules.damage && !ULTIMATE[info.kind] && info.kind !== 'bolt') charge(w, by, info.head ? CFG.ULT.HEAD : CFG.ULT.BODY); // an ultimate does not pay for the next one
  }
  emit(w, 'hit', { i: a.slot, by: by?.slot ?? -1, d: n, h: info.head ? 1 : 0, hp: Math.round(a.hp), k: info.kind ?? 'arrow', a: info.id ?? 0, ox: r2(info.ox ?? 0), oy: r2(info.oy ?? 1), oz: r2(info.oz ?? 0) });
  if (a.hp > 0) return false;
  defeat(w, a, by, info.kind ?? 'arrow', info);
  return true;
}

/** Out of the fight. All hats fall off. by may be null (a fall with nobody to blame). */
export function defeat(w, a, by, how, info = {}) {
  if (!a.alive) return;
  if (!by && a.lastBy && w.time - a.lastBy.at < 5000) by = w.archers[a.lastBy.slot];
  if (by === a) by = null;
  const wore = a.hats.length;
  a.alive = false;
  a.ball = 0;
  a.hp = 0;
  a.st = {};
  a.armed = '';
  a.drawing = 0;
  a.defeatedAt = w.time;
  a.respawnAt = w.rules.respawn === null ? Infinity : w.time + w.rules.respawn * 1000;
  a.c.downs++;
  if (how === 'fall') a.c.falls++;
  if (by) {
    by.c.defeats++;
    by.lastDefeatAt = w.time;
    by.c.streak++;
    charge(w, by, CFG.ULT.DEFEAT);
    if (by.act === ACT.AIR || by.act === ACT.PAD) by.c.airDefeats++;
    if (info.head) by.c.heads++, (by.c.longHead = Math.max(by.c.longHead, info.dist ?? 0));
  }
  a.c.streak = 0;
  const double = !!by && !by.alive && w.time - by.defeatedAt < 250;
  emit(w, 'defeat', { i: a.slot, by: by?.slot ?? -1, how, h: info.head ? 1 : 0, n: wore, dbl: double ? 1 : 0, dist: Math.round(info.dist ?? 0), back: w.rules.respawn ?? 0 });
  w.mode.beforeDrop?.(w, a, by, how);
  popHats(w, a, { from: 0, why: 'defeat', by });
  w.mode.onDefeat?.(w, a, by, how);
}

/** Everyone within the radius, damage falling from `damage` in the centre to `edge` at the rim. Mates are never hurt, `self` is what the shooter gets himself. */
export function blast(w, { x, y, z, by, radius, damage = 0, edge = damage, push = 0, lift = 0, hats = 0, kind, self = null, selfPush = 0, skip = null }) {
  emit(w, 'blast', { x: r2(x), y: r2(y), z: r2(z), r: radius, k: kind, i: by?.slot ?? -1 });
  for (const a of w.archers) {
    const own = a === by;
    if (a === skip || (own ? self === null : by && !enemies(w, by, a)) || Math.hypot(a.x - x, a.z - z) > radius + 2.5 || !canBeHit(w, a)) continue;
    const apply = (p) => {
      const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, p.y + 0.9 - y, dz);
      if (d > radius) return;
      const flat = Math.hypot(dx, dz) || 1, force = own ? selfPush : push;
      if (force || lift) pushArcher(w, a, (dx / flat) * force, lift, (dz / flat) * force, kind);
      const n = own ? self : damage + (edge - damage) * (d / radius);
      if (hats && !own) popHats(w, a, { n: hats, why: kind, by });
      if (n) hurt(w, a, n, { by: own ? null : by, kind, oy: 1 });
    };
    // A bomb jump must feel instant, nobody dodges his own blast.
    if (own) apply(a);
    else areaHit(w, a, by, apply);
  }
}
