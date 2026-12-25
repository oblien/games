// Onboarding: one short prompt at a time, on the thing it talks about, each at most twice in a lifetime (profile.seen). Pure.
// The words are in strings.js TEXT.tips. ask(c, dt) -> { id, anchor } or null, c describes what the player does right now, see context().
import { TEXT } from '../strings.js';

export const LIFETIME = 2;
const hiding = (c) => c.role === 'hider' || c.role === 'yard', prop = (c) => hiding(c) && c.kind >= 0;
/**
 * anchor: name of a button verb, or 'aim' (crosshair), 'stick', 'prop' (own body).
 * when = the moment has come, done = the player did it, so the prompt leaves early and never returns.
 */
export const TIPS = [
  { id: 'move', anchor: 'stick', when: (c) => hiding(c) && c.walked < 1 && c.time > 0.8, done: (c) => c.walked > 2 },
  { id: 'become', anchor: 'main', when: (c) => hiding(c) && c.kind < 0 && (!!c.target || c.time > 4), done: (c) => c.became > 0 },
  { id: 'turn', anchor: 'lock', when: (c) => prop(c) && !c.locked && c.sincePoof > 0.8, done: (c) => c.turned > 0.25 },
  { id: 'lock', anchor: 'lock', when: (c) => prop(c) && !c.locked && c.sincePoof > 1.2 && c.speed < 0.3, done: (c) => c.locks > 0 },
  { id: 'company', anchor: 'prop', when: (c) => c.role === 'hider' && prop(c) && !c.locked && c.paws >= 0 && c.paws < 2 && c.sincePoof > 2, done: (c) => c.paws > 1 },
  { id: 'fly', anchor: 'jump', when: (c) => (c.role === 'yard' && prop(c) && c.locks > 0) || (c.role === 'hider' && c.hitAgo < 2), done: (c) => c.flew > 0 },
  { id: 'squirt', anchor: 'stomp', when: (c) => c.role === 'yard' && c.became > 0 && c.time > 14, done: (c) => c.shots > 0 },
  { id: 'taunt', anchor: 'taunt', when: (c) => c.role === 'hider' && c.locked && c.phase === 'hunt' && c.danger > 0.15 && c.danger < 0.7 && c.sinceLock > 4 && c.has('taunt'), done: (c) => c.taunts > 0 },
  { id: 'bolt', anchor: 'jump', when: (c) => c.role === 'hider' && c.locked && c.watched > 0.5, done: (c) => !c.locked },
  { id: 'remember', anchor: 'aim', when: (c) => c.role === 'patrol' && c.phase === 'hide' && c.time > 5, done: () => false },
  { id: 'shoot', anchor: 'main', when: (c) => c.role === 'patrol' && c.phase === 'hunt' && c.time > 2, done: (c) => c.shots > 1 },
  { id: 'innocent', anchor: 'aim', when: (c) => c.role === 'patrol' && c.backfireAgo < 1.5, done: () => false },
  { id: 'stomp', anchor: 'stomp', when: (c) => c.role === 'patrol' && c.phase === 'hunt' && c.time > 12 && c.has('stomp') && c.ready('stomp'), done: (c) => c.stomps > 0 },
  { id: 'pick', anchor: 'aim', when: (c) => c.role === 'ghost' && c.time > 1, done: (c) => !!c.target },
  { id: 'twitch', anchor: 'main', when: (c) => c.role === 'ghost' && !!c.target, done: (c) => c.haunts > 0 },
  { id: 'ghostHop', anchor: 'hop', when: (c) => c.role === 'ghost' && c.haunts > 1, done: () => false },
  { id: 'bell', anchor: 'aim', when: (c) => c.role === 'hider' && c.phase === 'tail' && c.last, done: () => false },
];
const LONGEST = 7, SHORTEST = 1.6, PAUSE = 0.9;

/** @param {{seen:Record<string, number>, save?:() => void}} o seen = how often each tip was shown in this lifetime. It is changed in place */
export function createCoach({ seen, save = () => {} }) {
  let now = null, age = 0, rest = 1, lately = new Set();
  const finish = (tip, learned) => {
    if (learned) seen[tip.id] = LIFETIME;
    now = null;
    rest = PAUSE;
    save();
  };
  return {
    /** A new round may show a tip again that was missed in the last one */
    round: () => void (lately = new Set()),
    /** @returns {{id:string, anchor:string}|null} */
    ask(c, dt) {
      if (now) {
        age += dt;
        if (now.done(c)) {
          if (age >= Math.min(SHORTEST, 0.7)) finish(now, true);
        } else if (age > LONGEST || (age > SHORTEST && !now.when(c) && now.id !== 'innocent')) finish(now, false);
        else if (now.id === 'innocent' && age > 3) finish(now, false);
        return now;
      }
      if ((rest -= dt) > 0) return null;
      now = TIPS.find((t) => (seen[t.id] ?? 0) < LIFETIME && !lately.has(t.id) && !t.done(c) && t.when(c)) ?? null;
      if (!now) return null;
      age = 0;
      lately.add(now.id);
      seen[now.id] = (seen[now.id] ?? 0) + 1;
      return now;
    },
    get current() { return now; },
  };
}
export const tipText = (id, touch) => TEXT.tips[id][touch ? 'touch' : 'keys'];

/** Counts what a player did in this round, from Frames and Controls. Feeds ask(). */
export function createTracker() {
  const zero = () => ({ time: 0, walked: 0, became: 0, locks: 0, flew: 0, shots: 0, taunts: 0, stomps: 0, haunts: 0, turned: 0, sincePoof: 99, sinceLock: 99, hitAgo: 99, backfireAgo: 99 });
  let s = zero(), role = '', phase = '', last = null;
  return {
    /** @param {import('../core/types.js').Frame} frame @param {any} controls */
    step(frame, controls) {
      const { me, match, dt, events } = frame;
      if (me.role !== role || (match.phase === 'role' && phase !== 'role')) s = zero();
      if (match.phase !== phase && match.phase === 'hunt' && me.role === 'patrol') s.time = 0;
      [role, phase] = [me.role, match.phase];
      for (const k of ['time', 'sincePoof', 'sinceLock', 'hitAgo', 'backfireAgo']) s[k] += dt;
      const speed = last ? Math.hypot(me.x - last.x, me.z - last.z) / Math.max(dt, 1e-3) : 0;
      if (last && speed < 30) s.walked += speed * dt;
      if (last && me.kind >= 0 && me.kind !== last.kind) {
        s.became++;
        s.sincePoof = 0;
      }
      if (last && me.locked && !last.locked) {
        s.locks++;
        s.sinceLock = 0;
      }
      if (last && me.gliding && !last.gliding) s.flew++;
      if (controls) {
        s.turned += Math.abs(controls.turn);
        if (controls.taunt >= 0) s.taunts++;
        if (controls.stomp && me.role === 'patrol') s.stomps++;
        if (me.role === 'ghost' && (controls.main || controls.hop) && me.target?.ok) s.haunts++;
        if ((me.role === 'patrol' && controls.main) || (me.role === 'yard' && controls.stomp)) s.shots++;
      }
      for (const e of events) {
        if (e.type === 'you.hit') s.hitAgo = 0;
        if (e.type === 'burst' && e.s === me.seat) s.flew++;
        if (((e.type === 'shot' && e.s === me.seat && e.sure !== 0) || e.type === 'verdict') && e.back) s.backfireAgo = 0;
      }
      last = { x: me.x, z: me.z, kind: me.kind, locked: me.locked, gliding: me.gliding };
      return { ...s, role: me.role, phase: match.phase, kind: me.kind, locked: me.locked, target: me.target?.ok ? me.target : null, speed, paws: me.fit ? me.fit.paws : -1, danger: me.danger ?? 0, watched: me.watched ?? 0, last: match.tail?.seat === me.seat, has: (t) => !!me.tools?.[t]?.show, ready: (t) => !!me.tools?.[t]?.ready };
    },
  };
}
