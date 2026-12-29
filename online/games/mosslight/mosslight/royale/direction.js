import { delta } from './map.js';
import { deck } from '../island.js';
import { mounted } from './kinetics.js';

// Play footsteps by distance travelled. A stationary ranger walking into a
// wall stays quiet. Keep a cue where the sound was made, never on a moving
// player. This uses already visible poses and adds no room traffic.
export function direction(sounds) {
  const paths = Array.from({ length: 12 }, () => ({}));
  const cues = [];
  let listener;
  function reset() {
    for (const entry of paths) entry.actor = null;
    cues.length = 0;
    listener = null;
  }
  function mark(a, shot, now) {
    const cue = (cues[a.index] ??= {});
    if (!shot && cue.shot && cue.end > now) return;
    cue.x = a.x;
    cue.z = a.z;
    cue.shot = shot;
    cue.end = now + (shot ? 0.88 : 0.51);
  }
  function hear(a, p, field, yaw, shot, now, dt) {
    if (listener !== p) {
      reset();
      listener = p;
    }
    const path = paths[a.index];
    const travel = Math.hypot(path.x - a.x, path.z - a.z);
    const walking = a.move && a.grounded && !a.chute && !mounted(a);
    if (!walking || path.actor !== a || travel > 3.7) path.stride = 0;
    else path.stride += Math.min(travel, dt * 14);
    path.actor = a;
    path.x = a.x;
    path.z = a.z;
    const length = a.swim ? 2.45 : a.slide ? 4 : a.crouch ? 1.32 : a.fast ? 2.52 : 2.06;
    const step = path.stride >= length;
    if (!step && !shot) return;
    if (step) path.stride %= length;
    const self = a === p;
    const dist = Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z);
    const pan = self ? 0 : Math.sin(Math.atan2(a.x - p.x, p.z - a.z) - yaw);
    const audible = a.crouch && !a.slide ? 4.5 : a.fast || a.slide ? 19 : 13;
    if (!shot && dist > audible) return;
    const clear = self || field.visible(a, p);
    const enemy = p.team !== a.team;
    if (shot) {
      const level = self ? 1 : (clear ? 0.59 : 0.31) / (1 + dist * 0.055);
      if (mounted(a)) sounds.breath(a.mount, level, pan);
      else sounds.shot(a.bag[a.slot].id, level, pan);
      if (enemy && dist < (clear ? 60 : 34)) mark(a, true, now);
    }
    if (!step || dist > audible) return;
    const weight =
      (self ? 0.89 : (clear ? 1.04 : 0.46) * (1 - dist / audible)) *
      (a.slide ? 1.14 : a.crouch ? 0.29 : a.fast ? 1 : 0.8);
    const surface = a.swim
      ? 'water'
      : a.slide
        ? 'slide'
        : field.island && Math.abs(deck(a.x, a.z) - a.y) < 0.13
          ? 'wood'
          : 'grass';
    sounds.step(weight, pan, surface);
    if (enemy && weight > 0.15 && (!a.crouch || a.slide)) mark(a, false, now);
  }
  return { hear, cues, reset };
}

export function paintDirections(c, cues, p, now) {
  // The compass edges represent sounds outside the field of view.
  // Two chevrons distinguish the rear half of the island.
  c.save();
  c.shadowBlur = 4;
  c.shadowColor = '#081621';
  for (const cue of cues) {
    if (!cue || now >= cue.end) continue;
    const angle = delta(Math.atan2(cue.x - p.x, p.z - cue.z), p.yaw);
    const offscreen = Math.abs(angle) > 0.58;
    const side = angle < 0 ? -1 : 1;
    const x = 370 + (offscreen ? side * 260 : angle * 430);
    c.globalAlpha = Math.min(1, (cue.end - now) * 4);
    c.fillStyle = cue.shot ? '#ff9b49' : '#72faff';
    if (!offscreen) {
      if (cue.shot) {
        c.beginPath();
        c.moveTo(x, 56);
        c.lineTo(x - 14, 79);
        c.lineTo(x + 14, 79);
        c.fill();
      } else {
        c.fillRect(x - 14, 61, 11, 18);
        c.fillRect(x + 3, 53, 11, 18);
      }
    } else {
      for (let j = 0; j < (Math.abs(angle) > Math.PI * 0.5 ? 2 : 1); j++) {
        const h = x + side * j * 19;
        c.beginPath();
        c.moveTo(h + side * 14, 66);
        c.lineTo(h - side * 3, 52);
        c.lineTo(h - side * 3, 80);
        c.fill();
      }
    }
  }
  c.restore();
}

// Feedback for the first click can precede the host's reply. Suppress the
// matching report once. Ammunition, tracers, impacts and damage still come
// exclusively from the host, including on rejected or delayed inputs.
export function triggerFeedback() {
  let pending;
  return (p, now, requested, reported) => {
    if (
      pending &&
      (pending.actor !== p ||
        now >= pending.until ||
        pending.id !== p.id ||
        pending.slot !== p.slot ||
        mounted(p))
    )
      pending = null;
    if (reported) {
      const heard = pending && p.shots === pending.expected;
      pending = null;
      if (!heard) return true;
    }
    if (
      requested &&
      !pending &&
      p.hp > 0 &&
      !p.chute &&
      !mounted(p) &&
      !p.reload &&
      !p.heal &&
      !p.cut &&
      !p.cool &&
      p.bag[p.slot].ammo > 0
    ) {
      pending = { actor: p, id: p.id, slot: p.slot, expected: p.shots + 1, until: now + 0.48 };
      return true;
    }
    return false;
  };
}
