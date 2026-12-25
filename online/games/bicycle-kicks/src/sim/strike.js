// When to press and what comes of it. The host judges with these functions, every client draws the ring and predicts its own leap with
// the same ones. Pure. Frozen contract, tested in test/strike.test.mjs.
import { STRIKE, TIMING, KID, HEADER_CONE, KEEPUP } from '../data.js';
import { fallsTo } from './flight.js';

/** Does the stick (sim direction, length 0..1) point at the enemy goal? Then a high ball is headed instead of kicked over the head. */
export const wantsHeader = (stick, attack) => { const l = Math.hypot(stick.x, stick.z); return l > HEADER_CONE.stick && (stick.x * attack) / l > HEADER_CONE.dot; };

/**
 * The strikes that a falling ball offers after room time `now`, soonest press first.
 * @param {import('./flight.js').Plan} plan
 * @param {number} now   room time, ms
 * @param {{ header?: boolean, riding?: boolean, jump?: number }} [o]  header: wantsHeader(), riding: on THE BIKE, jump: extra reach of the twist
 * @returns {{ kind:string, press:number, contact:number, x:number, z:number, y:number }[]}  press, contact in room ms
 */
export function chances(plan, now, o = {}) {
  const kinds = o.riding ? ['bikebike'] : [o.header ? 'header' : 'bicycle', 'volley'], out = [], from = Math.max(0, (now - plan.launch.t0) / 1000 - TIMING.scuff);
  for (const kind of kinds) {
    const s = STRIKE[kind], y = s.best + (kind === 'volley' ? 0 : (o.jump ?? 0) * 0.7), f = fallsTo(plan, y, from);
    if (!f) continue;
    const contact = plan.launch.t0 + f.t * 1000;
    out.push({ kind, press: contact - s.wind * 1000, contact, x: f.x, z: f.z, y });
  }
  return out.sort((a, b) => a.press - b.press);
}
/** How wide the windows are. @param {{ perfect?:number, lob?:number, wheels?:boolean, touches?:number, scale?:number }} m  perfect: perk, lob: factor of the lob, touches of the own juggle */
export function windows(m = {}) {
  const k = (m.lob ?? 1) * (m.wheels ? TIMING.wheels : 1) * TIMING.juggle ** (m.touches ?? 0) * (m.scale ?? 1);
  return { perfect: Math.min(TIMING.capPerfect, (m.perfect ?? TIMING.perfect) * k), good: Math.min(TIMING.capGood, TIMING.good * k), scuff: Math.max(TIMING.scuff, Math.min(TIMING.capGood, TIMING.good * k) + 0.06) };
}
/**
 * Judge a press.
 * @param {ReturnType<typeof chances>} list @param {number} press room ms @param {ReturnType<typeof windows>} w
 * @param {{x:number,z:number}} at   the kid at the press @param {number} [reach]
 * @returns {{ kind:string, q:'perfect'|'good'|'scuff'|'whiff'|'early', err:number, contact:number, x:number, z:number, y:number }|null}  null: no air ball for this kid
 */
export function judge(list, press, w, at, reach = KID.strikeReach) {
  let best = null;
  for (const c of list) {
    if (Math.hypot(c.x - at.x, c.z - at.z) > reach + 0.6) continue;
    const err = (press - c.press) / 1000;
    if (!best || Math.abs(err) < Math.abs(best.err)) best = { kind: c.kind, err, contact: press + STRIKE[c.kind].wind * 1000, x: c.x, z: c.z, y: c.y };
  }
  if (!best) return null;
  const e = Math.abs(best.err), far = Math.hypot(best.x - at.x, best.z - at.z) > reach;
  best.q = best.err < -TIMING.ignoreEarlier ? 'early' : far || e > w.scuff ? 'whiff' : e <= w.perfect ? 'perfect' : e <= w.good ? 'good' : 'scuff';
  return best;
}
/** Quality as the number that travels. */
export const Q = { none: 0, scuff: 1, good: 2, perfect: 3 };
/** Window of a B.I.K.E. touch in seconds. @param {{ touches:number, behind:number, duel:boolean, last:string, mine:string }} o */
export const keepupWindow = (o) => Math.max(KEEPUP.windowMin, KEEPUP.window * (o.duel ? KEEPUP.duelShrink : KEEPUP.windowShrink) ** o.touches) * (1 + KEEPUP.helpPerLetter * o.behind) * KEEPUP.shots[o.last][2] * KEEPUP.shots[o.mine][1];
