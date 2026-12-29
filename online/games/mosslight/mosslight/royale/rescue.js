import { ARENA } from './island-field.js';
import { mounted } from './kinetics.js';
import { distance } from './map.js';

const windowSeconds = 20;
export const channelTime = 2.2;

// A rescue is available once per ranger. Defeating the whole duo still
// eliminates it immediately, as does leaving a private match.
export function down(s, p, cause) {
  if (s.mode !== ARENA || !s.duos) return;
  p.rescuing = false;
  const ally = s.players[p.index ^ 1];
  if (!ally?.hp) {
    if (ally) ally.rescueUntil = 0;
    return;
  }
  if (p.rescued || cause === -3) return;
  const f = s.field;
  const floor = f.floor(p.x, p.z, p.y, 0.39);
  if (!f.fits(p.x, p.z, floor, 0.39)) {
    const spot = f.clearPoint(p.x, p.z, 0.6);
    Object.assign(p, spot, { y: f.ground(spot.x, spot.z) });
  } else p.y = floor;
  p.rescueUntil = s.time + windowSeconds;
  ally.rethink = ally.think = 0;
}
export function fallen(s, p) {
  if (!s.duos || s.mode !== ARENA) return;
  const q = s.players[p.index ^ 1];
  if (q && !q.hp && q.rescueUntil > s.time && (q.bot || q.id)) return q;
}
export function canRescue(s, p) {
  const q = fallen(s, p);
  return !!(
    q &&
    p.hp &&
    !p.chute &&
    !mounted(p) &&
    p.grounded &&
    Math.abs(q.y - p.y) < 1.9 &&
    distance(p, q) < 3.15 &&
    s.field.visible(p, q)
  );
}
export function rescue(s, p) {
  if (p.rescuing && p.heal > 0) {
    p.heal = 0;
    p.rescuing = false;
    return true;
  }
  if (!canRescue(s, p)) return false;
  p.reload = 0;
  p.rescuing = true;
  p.heal = channelTime;
  return true;
}
export function restore(p, x, y, z, hp) {
  Object.assign(p, {
    life: (p.life || 0) + 1,
    x,
    y,
    z,
    hp,
    armor: 0,
    rank: 0,
    attacker: -1,
    vy: 0,
    vx: 0,
    vz: 0,
    grounded: true,
    chute: false,
    lastHurt: -10,
    mantle: 0,
    climbed: false,
    slide: 0,
    chill: 0,
    glide: false,
    autoGlide: false,
    swim: false,
    move: false,
    crouch: false,
    rescuing: false,
    rescueUntil: 0,
    triggerUntil: 0,
    heat: 0,
    cool: 0.24,
    think: 0,
    goal: null,
  });
  Object.assign(p.control, { fire: false, jump: false, x: 0, z: 0 });
}
// Run before the ordinary healing timer advances. Cancelling never consumes
// a pack, and a completed rescue restores the teammate, not the rescuer.
export function rescueTick(s, p, dt) {
  if (!p.heal || !canRescue(s, p)) {
    p.heal = 0;
    p.rescuing = false;
    return;
  }
  if (p.heal > dt + 1e-8) return;
  p.heal = 0;
  p.rescuing = false;
  const q = fallen(s, p),
    f = s.field;
  if (!f.fits(q.x, q.z, q.y, 0.39)) {
    const spot = f.clearPoint(p.x, p.z, 0.6);
    restore(q, spot.x, f.ground(spot.x, spot.z), spot.z, 55);
  } else restore(q, q.x, q.y, q.z, 55);
  q.rescued = true;
  return q;
}
