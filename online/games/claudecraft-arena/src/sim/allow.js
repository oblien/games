// "Why does this button do nothing?" One answer for the host and for the device of the player, plus the geometry of the Dash.
// The device asks with less slack, so what it allows the host allows too.
import { ability } from '../data/abilities.js';
import { CLASSES } from '../data/classes.js';
import { BOON } from '../data/boons.js';
import { COMBAT } from '../data/rules.js';
import { collide, sight } from './arena.js';
import { makeDrive } from './body.js';
import { angleOff, angleTo, gap } from './kit.js';

/** Metres between bodies at which this move still connects, without slack. Close moves lunge forward a little. */
export function reach(cls, button, boons = []) {
  const a = button === 'strike' ? CLASSES[cls].strike : ability(cls, button);
  const wide = (button === 'strike' || button === 'smash') && boons.includes('bigweapon') ? BOON.bigweapon.reach : 1;
  return a.range * wide;
}
export const lunges = (cls, button) => (button === 'strike' ? !CLASSES[cls].strike.ranged : ability(cls, button).range < 5 && ability(cls, button).shape === 'target');

/**
 * @param {string} button
 * @param {{ cls: string, form: string, hp: number, hype: number, boons: string[], x: number, z: number, held: boolean, root: boolean, casting: boolean, busy: boolean, cd: Record<string, number> }} me
 *   held: stunned or down. busy: in the middle of a swing. cd: seconds left (mark smash big dash hush break). For a chicken: mark = egg, smash = peck, dash = flutter, hush = bawk
 * @param {{ x: number, z: number }|null} foe the locked enemy @param {string} arena @param {{ slack?: number, bird?: boolean }} [more] bird: a chicken is close enough to be punted
 * @returns {'cooldown'|'range'|'sight'|'target'|'hype'|'stunned'|'busy'|'chicken'|null}
 */
export function whyNot(button, me, foe, arena, { slack = 0, bird = false } = {}) {
  const cooling = me.cd[button] > 0;
  if (me.form === 'chicken') {
    if (button === 'dash' && me.hp > 0 && me.cd.break <= 0) return null;
    if (button === 'big' || button === 'ult') return 'chicken';
    return cooling ? 'cooldown' : null;
  }
  if (me.form !== 'fighter' || !(me.hp > 0)) return 'chicken';
  if (me.held) return button === 'dash' && me.cd.break <= 0 ? null : 'stunned';
  if (button === 'dash') {
    if (me.root) return me.cd.break <= 0 ? null : 'stunned';
    return cooling ? 'cooldown' : null;
  }
  if (me.casting || me.busy) return 'busy';
  if (button === 'ult') return me.hype >= 100 ? null : 'hype';
  if (cooling) return 'cooldown';
  const a = ability(me.cls, button);
  if (a.shape !== 'target') return null;
  if (button === 'smash' && bird) return null;
  if (!foe) return 'target';
  if (gap(me, foe) > reach(me.cls, button, me.boons) + (lunges(me.cls, button) ? COMBAT.stepIn : 0) + slack) return 'range';
  return a.range > 5 && !sight(arena, me.x, me.z, foe.x, foe.z) ? 'sight' : null;
}

/**
 * Where a Dash takes the body. The stick decides, without stick the enemy does. A charge bends a little towards the target.
 * @param {{ x: number, z: number, yaw: number, radius: number }} b @param {{ x: number, z: number, yaw: number }} want stick and facing @param {{ x: number, z: number, yaw: number }|null} foe
 * @returns {{ yaw: number, drive?: import('./body.js').Drive, blink?: { x: number, z: number } }}
 */
export function planDash(cls, b, want, foe, arena) {
  const a = ability(cls, 'dash'), stick = Math.hypot(want.x, want.z) > 0.25, away = foe && gap(b, foe);
  let dir = stick ? Math.atan2(want.x, want.z) : foe ? angleTo(b, foe) : want.yaw;
  const off = foe ? angleOff(dir, angleTo(b, foe)) : 9;
  if (a.shape === 'blink') {
    let p, metres = a.range;
    if (cls === 'rogue') {
      // Behind the target, unless the stick clearly points away from it.
      if (foe && away <= a.range + 1 && off < 2.2) {
        p = { x: foe.x - Math.sin(foe.yaw) * 1.35, z: foe.z - Math.cos(foe.yaw) * 1.35 };
        collide(arena, p, null, b.radius);
        return { yaw: angleTo(p, foe), blink: p };
      }
      metres = 7;
    } else if (!stick && foe && away < 9) dir += Math.PI; // the small one leaves
    p = { x: b.x + Math.sin(dir) * metres, z: b.z + Math.cos(dir) * metres };
    collide(arena, p, null, b.radius);
    return { yaw: dir, blink: p };
  }
  if (foe && a.stun && (off < 0.8 || !stick) && away < a.range + 4) dir = angleTo(b, foe);
  return { yaw: dir, drive: makeDrive(a.hop ? 'leap' : 'dash', Math.sin(dir), Math.cos(dir), a.range, a.range / a.speed, { hop: a.hop ?? 0 }) };
}
/** A charge follows the enemy it was aimed at. Radians per second: enough for somebody who runs sideways, not for somebody who dashes away. */
const STEER = 2.6;
export function steer(b, foe, dt) {
  const d = b.drive;
  if (!d || d.kind !== 'dash' || !foe) return;
  const speed = Math.hypot(d.vx, d.vz), now = Math.atan2(d.vx, d.vz), off = Math.atan2(Math.sin(angleTo(b, foe) - now), Math.cos(angleTo(b, foe) - now));
  if (Math.abs(off) > 1.1 || gap(b, foe) < 0.6) return;
  const yaw = now + Math.max(-STEER * dt, Math.min(STEER * dt, off));
  d.vx = Math.sin(yaw) * speed;
  d.vz = Math.cos(yaw) * speed;
  b.yaw = yaw;
}
/** Somebody in the way of a charge? */
export const bumps = (b, other, more = 0.45) => gap(b, other) < b.radius + (other.radius ?? 0.45) + more && (other.y ?? 0) < 1.6;
