// My own clerk: moves at once on this screen, with exactly the walking rules of the host (sim/body.js, sim/feet.js).
// The host believes the reported position as long as `f` matches. When f changes, the host has taken the body (shoved, lifted, on the floor) or gives
// it back: then the snapshot rules, and the visible jump is blended away. b is where I am, the row in the model is where I am shown.
import { collide, pushApart, stepFeet, turnTo } from '../sim/body.js';
import { feet } from '../sim/feet.js';
import { solidsNow } from '../sim/layout.js';
import { modOf } from '../sim/state.js';
import { CS, HOLD, PHASE, isFree } from '../protocol.js';
import { TUNE } from '../data/tune.js';

const W = TUNE.walk, STEP = 1 / 60;
const c2 = (v) => Math.round(v * 100) / 100;
/** Bodies that are not on the floor push nobody */
const inWay = (c) => c.y < 0.6 && c.st !== CS.CARRIED && c.st !== CS.FLY && c.st !== CS.RIDE && c.st !== CS.AWAY;

export function createSelf(model) {
  const b = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0 }, off = { x: 0, z: 0 }, shown = { x: 0, z: 0 }, trail = [];
  let f = -1, map = '', free = false, move = { x: 0, z: 0 }, lunge = 0, checked = 0, wrong = 0;

  /** Move the picture's origin without moving the picture. */
  function rebase(x, z) {
    off.x = shown.x - x;
    off.z = shown.z - z;
    if (Math.hypot(off.x, off.z) > 4) off.x = off.z = 0; // a new store or a respawn: be there
  }
  /** One frame on my own feet. */
  function walkOn(dt, me, wish, aim, grab) {
    const solids = solidsNow(model.layout, model), mod = modOf(model, me);
    let hit = 0;
    for (let left = dt; left > 1e-5; left -= STEP) {
      const h = Math.min(left, STEP);
      (me.x = b.x), (me.z = b.z), (me.yaw = b.yaw);
      const o = feet(model, me, model.layout, solids, mod, lunge, grab);
      if (aim && !o.cart) o.face = Math.atan2(aim.x, aim.z);
      hit |= stepFeet(b, wish.x, wish.z, h, o);
      lunge = Math.max(0, lunge - h);
    }
    const near = (c) => c.id !== me.id && Math.abs(c.x - b.x) < 0.8 && Math.abs(c.z - b.z) < 0.8 && inWay(c), k = 1 - 0.5 ** (dt * 30);
    const held = me.hold?.k === HOLD.CLERK ? me.hold.a : -1, led = me.hold?.k === HOLD.NPC ? me.hold.a : -1;
    const x = b.x, z = b.z;
    pushApart(b, [...model.clerks.values()].filter((c) => near(c) && c.id !== held), W.r, k);
    pushApart(b, [...model.npcs.values()].filter((n) => Math.abs(n.x - b.x) < 0.8 && Math.abs(n.z - b.z) < 0.8 && n.y < 0.6 && n.id !== led), W.r, k * 0.6);
    if (x !== b.x || z !== b.z) collide(b, W.r, solids);
    return hit;
  }
  /** The host may disagree for good, for example when a shelf fell between us. Then it is right. Small and short differences are only the line. */
  function agree(lag) {
    trail.push(model.clock, b.x, b.z);
    if (trail.length > 180) trail.splice(0, 3);
    if (model.freshAt === checked || !model.fresh) return;
    checked = model.freshAt;
    const then = checked - lag;
    let i = trail.length - 3;
    while (i > 0 && trail[i] > then) i -= 3;
    const ex = model.fresh.x - trail[i + 1], ez = model.fresh.z - trail[i + 2];
    wrong = Math.hypot(ex, ez) > 1.4 ? wrong + 1 : 0;
    if (wrong < 8) return; // half a second of frames
    wrong = 0;
    b.x += ex;
    b.z += ez;
    rebase(b.x, b.z);
    trail.length = 0;
  }

  return {
    body: b,
    get free() {
      return free;
    },
    /** The step forward of a shove, felt before anybody else knows about it. */
    lunge() {
      if (free) lunge = TUNE.shove.time;
    },
    /**
     * Call after model.tick: it overwrites model.me with where I really am. wish: wanted direction in the world, length up to 1.
     * @param {{aim?:{x:number,z:number}|null, grab?:boolean, wind?:number, lag?:number}} [o] aim: look there instead of where I walk. wind: 0 to 1. lag: round trip in ms
     */
    update(dt, wish, { aim = null, grab = false, wind = 0, lag = 0 } = {}) {
      const me = model.me, step = Math.min(dt, 0.1);
      move = wish;
      if (!me) return void ((f = -1), (free = false));
      const now = isFree(me.st), raw = model.fresh ?? me;
      me.wind = wind;
      if (me.f !== f || now !== free || model.map !== map) {
        const first = f < 0 || model.map !== map;
        (f = me.f), (free = now), (map = model.map), (lunge = 0), (wrong = 0), (trail.length = 0);
        if (now) {
          Object.assign(b, { x: raw.x, y: 0, z: raw.z, yaw: raw.yaw, vx: 0, vz: 0 });
          first ? (off.x = off.z = 0) : rebase(b.x, b.z);
        } else first ? (off.x = off.z = 0) : rebase(me.x, me.z);
      }
      if (free) {
        if (model.round?.phase === PHASE.CARD) (b.vx = b.vz = 0), (lunge = 0);
        else walkOn(step, me, wish, aim, grab), agree(lag);
      } else {
        Object.assign(b, { x: me.x, z: me.z, vx: 0, vz: 0 });
        // In a cart the rider looks around freely.
        if (me.st === CS.RIDE) {
          const d = aim ?? (Math.hypot(wish.x, wish.z) > 0.1 ? wish : null);
          if (d) b.yaw = turnTo(b.yaw, Math.atan2(d.x, d.z), 12 * step);
        } else b.yaw = me.yaw;
      }
      const fade = Math.exp(-9 * dt);
      off.x *= fade;
      off.z *= fade;
      shown.x = b.x + off.x;
      shown.z = b.z + off.z;
      Object.assign(me, { x: shown.x, z: shown.z, yaw: b.yaw, vx: b.vx, vz: b.vz });
    },
    /** For net.sendInput. bits: BTN */
    input: (bits) => ({ p: [c2(b.x), c2(b.z)], y: c2(b.yaw), m: [c2(move.x), c2(move.z)], b: bits, f: Math.max(0, f) }),
    /** First three numbers of every press */
    at: () => [c2(b.x), c2(b.z), c2(b.yaw)],
  };
}
