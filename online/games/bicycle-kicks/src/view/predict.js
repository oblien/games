// My own kid, without waiting for the wire. A private world with nobody else in it runs the host's rules on my inputs, snapshots pull it
// gently to the truth. Clock: net.time(), so whatever the host reports arrives on time as long as the round trip is shorter than a wind-up.
// Owned by the core package.
import { createSelf } from '../../../../shared/interp.js';
import { KID_STATES, NOBODY } from '../protocol.js';
import { addKid, createWorld, press, setState, stepAlone } from '../sim/world.js';

/** States that only the host can put me in. */
const FORCED = new Set(['tumble', 'bonk', 'trip', 'spin', 'whiff', 'joy', 'grief', 'hang', 'ride', 'wheelie', 'crash', 'out', 'sit', 'away']);
export function createPredictor() {
  const self = createSelf({ ignore: 0.12, snap: 3.5, gain: 0.18 });
  let P = null, kid = null, key = '', acc = 0, pressed = -1e9, left = -1;
  return {
    get kid() { return kid; },
    get world() { return P; },
    /** Another pitch, side or character: start over. */
    use(slot, info, rules, id) {
      const next = [slot, info.side, info.kid, rules.size, rules.place, rules.twist, id].join();
      if (next === key && P) return;
      key = next; acc = 0;
      P = createWorld({ size: rules.size, place: rules.place, mods: rules.mods });
      P.phase = 'live';
      kid = addKid(P, { i: slot, id: 'me', side: info.side, kid: info.kid, human: true, wheels: info.wheels });
      kid.fresh = true;
      self.reset();
    },
    drop() { P = kid = null; key = ''; },
    /** The host reports a flight or an owner. */
    launch(l) { if (P) { P.ball.launch = l; P.ball.own = NOBODY; P.ball.dead = false; P.ball.last = l.by; } },
    own(i) { if (P) { P.ball.launch = null; P.ball.own = i; } },
    /** @returns {[string, object][]} what happens at once: strike (the leap), ball (a flick, pass or juggle of mine that is on its way) */
    press(name, data, now) {
      if (!P) return [];
      P.time = now; P.out.length = 0; pressed = now;
      const has = P.ball.own, launch = P.ball.launch;
      press(P, kid, name, data);
      const out = P.out.splice(0);
      if (out.some((e) => e[0] === 'ball')) left = now; else { P.ball.own = has; P.ball.launch = launch; }
      return out;
    },
    step(now, dt, stick) {
      if (!P) return;
      kid.stick = stick;
      acc = Math.min(0.1, acc + dt);
      P.time = now - acc * 1000;
      while (acc >= 1 / 60) { stepAlone(P, kid, 1 / 60); acc -= 1 / 60; }
      P.out.length = 0;
      self.record(now, kid);
    },
    /** A snapshot row of mine. time: of the snapshot */
    correct(row, time, now, rtt) {
      if (!P) return;
      const st = KID_STATES[row.st];
      if (kid.fresh || st === 'ride') { Object.assign(kid, { x: row.x, z: row.z, yaw: row.yaw, vx: 0, vz: 0, fresh: false }); self.reset(); }
      else { const fix = self.correct(row, now, rtt + 66); kid.x += fix.x; kid.z += fix.z; }
      const quiet = now - pressed > rtt + 180;
      if (kid.st !== st && (FORCED.has(st) || (quiet && !kid.strike))) { setState(P, kid, st); kid.at = time - row.t * 1000; if (FORCED.has(st)) kid.strike = null; }
      if (quiet && (st === 'move') !== (kid.st === 'move') && st === 'move') setState(P, kid, 'move');
    },
    get left() { return left; },
  };
}
