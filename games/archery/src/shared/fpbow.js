// OWNER: feel. First-person bow pose shared by the arena (war/camera.js) and the training yard (town/yard.js),
// so drawing, holding and releasing feel the same in both.
//   springStep(o, key, vkey, dt, k, c)  spring toward 0 on o[key] / o[vkey], sub-stepped at 1/120 s
//   recoilImpulse(power)                velocity to add to the recoil spring on release (power = draw 0..1)
//   stringBuzz(t)                       string offset, t = seconds left of VIB_T
//   poseFpBow(holder, bow, f, aspect, fullHold, kick, recoil, vibT, bob, hide, fx, tint)
//   KICK_T, VIB_T                       timers to start on release (forward impulse, string buzz)
import { lerp } from './constants.js';
import { comfort } from '../fx/comfort.js';

export const KICK_T = 0.15;   // short forward impulse, seconds
export const VIB_T = 0.3;     // string buzz length, seconds
const VIB_W = 70;             // rad/s (11 Hz): well under half of 30 fps, so it never aliases into flicker
const VIB_A = 0.02;           // metres at the release, falling to 0 over VIB_T
const STEP = 1 / 120;

/** Semi-implicit Euler spring toward 0, in steps of at most 1/120 s so a long frame cannot make it ring. */
export function springStep(o, key, vkey, dt, k = 170, c = 15) {
  let x = o[key], v = o[vkey];
  if (x === 0 && v === 0) return;
  const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)), h = dt / n;
  for (let i = 0; i < n; i++) { v += (-k * x - c * v) * h; x += v * h; }
  if (Math.abs(x) < 1e-5 && Math.abs(v) < 1e-4) x = v = 0;
  o[key] = x; o[vkey] = v;
}

/** Release kick for the recoil spring (same numbers as the arena shot in war/world.js). */
export const recoilImpulse = power => (0.35 + 0.55 * power) * (comfort.reduced ? 0.3 : 1);

/** Decaying string buzz after the release. Off under reduced motion. */
export function stringBuzz(t) {
  if (!(t > 0) || comfort.reduced) return 0;
  const k = Math.min(1, t / VIB_T);
  return Math.sin((VIB_T - t) * VIB_W) * VIB_A * k * k;
}

/**
 * Place the first-person bow holder (a child of the camera) for this frame. Bow only: the camera never moves with it.
 * f draw 0..1, aspect camera aspect, fullHold seconds held at full draw, kick seconds left of KICK_T,
 * recoil release spring value, vibT seconds left of VIB_T, bob walk bob (m), hide 0..1 lowers the bow out of view.
 */
export function poseFpBow(holder, bow, f, aspect, fullHold, kick, recoil, vibT, bob = 0, hide = 0, fx, tint) {
  // Portrait screens are narrow: shrink the bow and pull it in so it doesn't fill the right edge.
  const k = Math.min(1, Math.max(0.55, aspect / 1.4)); holder.scale.set(-k, k, k);
  const state = holder.userData, eased = f * f * (3 - 2 * f);
  // Follow through from the pose just shown. Snapping to the resting pose
  // on mouse-up used to move the whole bow sideways in one frame.
  if (state.lastDraw > 0 && f === 0 && vibT > 0 && hide < 0.5) {
    state.power = state.lastDraw;
    fx?.loose(bow.nocked, state.power, tint, true);
  }
  state.lastDraw = f;
  const age = VIB_T - vibT;
  const relax = Math.min(1, Math.max(0, (age - 0.045) / 0.255));
  const power = state.power || 0;
  const carry = power * power * (3 - 2 * power) * (1 - relax * relax * (3 - 2 * relax));
  const fe = Math.max(eased, carry);
  const impulse = Math.sin(Math.PI * kick / KICK_T) * (0.35 + 0.65 * power);
  // tremble at full draw: tiny at first, grows over ~3 s of holding (the arm tires); breathing sway while drawn
  const now = performance.now() / 1000, mk = comfort.reduced ? 0 : 1;
  const tr = f >= 1 ? (0.0012 + 0.005 * Math.min(1, fullHold / 3)) * mk : 0;
  const trX = tr * (0.6 * Math.sin(now * 31) + 0.4 * Math.sin(now * 53 + 1.3)), trY = tr * (0.6 * Math.sin(now * 37 + 0.7) + 0.4 * Math.sin(now * 61));
  const breath = f * Math.sin(now * 1.6) * 0.006 * mk;
  const drop = hide > 0 ? hide * hide * (3 - 2 * hide) * 0.45 : 0;
  const drive = impulse * mk;
  holder.position.set(-lerp(0.2, 0.112, fe) * k + trX, -0.22 * k + 0.029 * fe + bob * 0.5 + breath + trY - drop + 0.016 * drive, -0.5 - 0.057 * drive);
  holder.rotation.z = -lerp(0.28, 0.1, fe) + trX * 3 - 0.075 * drive;
  holder.rotation.x = -recoil * 1.6 - drop * 1.2;        // release: the bow snaps up and settles
  if (bow.poseCord) bow.poseCord(holder,f,stringBuzz(vibT));
  else if (bow.string) bow.string.position.z = f > 0 ? 0 : stringBuzz(vibT);
  if (f > 0 && hide < 0.5) fx?.charge(bow.nocked, f, fullHold + f * 0.4, tint, true);
}
