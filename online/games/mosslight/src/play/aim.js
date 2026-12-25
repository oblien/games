// Aiming without three.js: what the middle of the screen shows, and a soft magnet for thumbs.
// Lengths on the screen are counted in screen heights, so 0.13 is the same on a phone and on a monitor.
import { clear, muzzle } from '../core/ray.js';
import { NOBODY } from '../core/protocol.js';
import { SCALES, SPLASHERS, BREATH } from '../core/content.js';
import { targets as range } from '../rules/county.js';
import { terrain } from '../rules/island.js';

const { sin, cos, tan, atan2, hypot, asin, PI, min, max } = Math;
export const MAGNET = 0.13;
/** Things a jet can hit besides people, and how high above their origin the middle is. */
const THINGS = { balloon: 0, barnacle: 0.2, bubble: 0, duckbomb: 0 };

/** A world point seen by the camera. x to the right, y up, in screen heights from the middle. depth < 0: behind. */
export function project(view, x, y, z, out = {}) {
  const dx = x - view.x, dy = y - view.y, dz = z - view.z;
  const sy = sin(view.yaw), cy = cos(view.yaw), sp = sin(view.pitch), cp = cos(view.pitch);
  const ahead = dx * sy - dz * cy, depth = ahead * cp + dy * sp, k = 0.5 / tan((view.fov * PI) / 360) / max(0.01, Math.abs(depth));
  out.depth = depth;
  out.x = (dx * cy + dz * sy) * k;
  out.y = (dy * cp - ahead * sp) * k;
  return out;
}

const reachOf = (st, dragon) => (dragon ? BREATH.reach : SPLASHERS[st.gun].reach);

/** Everything worth a splash right now. Rows are reused. @param {import('../core/types.js').Frame} f */
export function targetsOf(f, rows = []) {
  const me = f.me;
  let n = 0;
  const add = (key, x, y, z) => {
    const r = (rows[n++] ??= {});
    r.key = key; r.x = x; r.y = y; r.z = z;
  };
  if (me) {
    const playing = f.event?.who.includes(f.slot), team = me.st.team;
    for (const a of f.actors) {
      const st = a.st;
      if (a.me || !a.seen || st.out || st.safe || st.form === 'watch' || st.holder !== NOBODY || (team && st.team === team)) continue;
      if (playing && !f.event.who.includes(a.i)) continue;
      add(a.i, a.x, a.y + (a.mode === 'dragon' ? 2.5 : 1.12 * SCALES[st.scale]), a.z);
    }
    if (playing) for (const e of f.ents) if (e.kind in THINGS && e.owner !== f.slot) add(e.kind + e.id, e.x, e.y + THINGS[e.kind], e.z);
    if (!playing && me.mode !== 'dragon') range.forEach(([x, z], i) => f.world.targets?.includes(i) || add('range' + i, x, terrain(x, z) + 1.67, z));
  }
  rows.length = n;
  return rows;
}

const at = {};
/**
 * The target closest to the middle of the screen, or null. The current one keeps a small advantage, so it does not flicker.
 * @param {import('../core/types.js').Frame} f
 * @param {{x:number, y:number, z:number}} body
 * @param {{radius?:number, keep?:any}} [o]
 */
export function magnet(f, body, { radius = MAGNET, keep = null } = {}, rows) {
  let best = null, error = Infinity;
  const st = f.st, dragon = body.dragon >= 0, y = body.y + muzzle(st.scale, dragon ? 'dragon' : body.vehicle >= 0 ? 'car' : 'walk'), reach = reachOf(st, dragon);
  for (const t of targetsOf(f, rows)) {
    const far = hypot(t.x - body.x, t.y - y, t.z - body.z);
    if (far < 0.4 || far > reach) continue;
    project(f.view, t.x, t.y, t.z, at);
    if (at.depth < 1) continue;
    // Somebody close fills half the screen: the allowed error grows with the size of the body on the screen.
    const size = (0.5 / tan((f.view.fov * PI) / 360) / at.depth) * 0.9;
    const e = max(0, hypot(at.x, at.y * 0.8) - size * 0.5) * (t.key === keep ? 0.75 : 1);
    if (e > radius || e >= error) continue;
    if (far > 3 && clear(f.field, body.x, y, body.z, (t.x - body.x) / far, (t.y - y) / far, (t.z - body.z) / far, far) < far - 1.6) continue;
    best = t;
    error = e;
  }
  return best;
}

/** The world point under the middle of the screen, at least a little in front of the body. */
export function centre(f, body, far, out = {}) {
  const { view: v } = f, dx = sin(v.yaw) * cos(v.pitch), dy = sin(v.pitch), dz = -cos(v.yaw) * cos(v.pitch);
  // Start beside the body: a wall between the camera and the player is not a target.
  const start = max(0.5, (body.x - v.x) * dx + (body.y + 1.3 - v.y) * dy + (body.z - v.z) * dz);
  const d = start + clear(f.field, v.x + dx * start, v.y + dy * start, v.z + dz * start, dx, dy, dz, far);
  out.x = v.x + dx * d;
  out.y = v.y + dy * d;
  out.z = v.z + dz * d;
  return out;
}

/**
 * Yaw and pitch from the muzzle to a point.
 * @param {number} [lob] speed of a thrown balloon: aim higher, so that it comes down on the point
 */
export function aimAt(body, height, point, lob = 0, gravity = 21) {
  const dx = point.x - body.x, dy = point.y - body.y - height, dz = point.z - body.z, flat = hypot(dx, dz);
  let pitch = atan2(dy, flat);
  if (lob && flat > 1) {
    const s = (gravity * (dy * dy + flat * flat)) / 2;
    const v2 = lob * lob, root = v2 * v2 - gravity * (gravity * flat * flat + 2 * dy * v2);
    pitch = root > 0 ? atan2(v2 - Math.sqrt(root), gravity * flat) : s > 0 ? PI / 4 : pitch;
  }
  return { aim: atan2(dx, -dz), pitch: min(1.45, max(-1.45, pitch)) };
}
export const tiltOf = (dy, far) => asin(max(-1, min(1, dy / (far || 1))));
