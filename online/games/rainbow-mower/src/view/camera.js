// The camera. Fixed heading while driving: right on the stick is always right on the screen. OWNER: world.
// A pose is a point on the lawn that is looked at, a distance, a pitch, a heading and a field of view. Every screen has its own pose,
// changes between them are eased.
import { follow } from '../../../../shared/interp.js';
import { F } from '../protocol.js';

const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, k) => a + (b - a) * k;

export const CAMERA = {
  tall: { fov: 50, pitch: 56, width: 20, ahead: 2.5 }, // portrait: at least 20 m of lawn from left to right
  wide: { fov: 42, pitch: 50, depth: 26, width: 24, ahead: 3 }, // landscape: at least 26 m from top to bottom
  sawZoom: 0.1, // farther away with the widest saw
  frenzyZoom: 0.08,
  flight: 2.5, // seconds over the arena before the start
  settle: 0.8, // the flight ends this long before MOW!
  rise: 3.6, // seconds up to the picture of the whole lawn
};

/** Distance to the mower for a free area of the given shape. */
export function distanceFor(aspect) {
  const c = aspect < 1 ? CAMERA.tall : CAMERA.wide, half = (c.fov / 2) * RAD, p = c.pitch * RAD;
  const across = c.width / (2 * Math.tan(half) * aspect);
  const deep = c.depth ? c.depth / (Math.sin(p) * (1 / Math.tan(p - half) - 1 / Math.tan(p + half))) : 0;
  return Math.max(across, deep);
}

/** @param {import('./index.js').Stage3D} stage */
export function createCamera({ camera, gfx, uniforms, settings }) {
  const me = { x: 0, z: 0, ax: 0, az: 0, zoom: 1, seen: false }; // smoothed mower
  const now = { x: 0, y: 0, z: 0, far: 26, pitch: 50, yaw: 0, fov: 42 }, from = { ...now }, goal = { ...now };
  let insets = { top: 0, right: 0, bottom: 0, left: 0 }, blend = 1, length = 1, screen = '', lastView = -1, glide = 0, turnaround = 0;

  const free = () => {
    const w = Math.max(80, gfx.width - insets.left - insets.right), h = Math.max(80, gfx.height - insets.top - insets.bottom);
    return { w, h, aspect: w / h, dx: insets.left + w / 2 - gfx.width / 2, dy: insets.top + h / 2 - gfx.height / 2 };
  };
  function track(f) {
    const m = f.mowers[f.view];
    if (!m) return;
    if (f.view !== lastView) (lastView = f.view), (glide = me.seen ? 0.8 : 0);
    glide = Math.max(0, glide - f.dt);
    const rate = !me.seen ? 1e9 : glide > 0 ? 4 : 13, c = free().aspect < 1 ? CAMERA.tall : CAMERA.wide, v = Math.min(1.3, m.v / 7.6) * c.ahead;
    me.x = follow(me.x, m.x, rate, f.dt);
    me.z = follow(me.z, m.z, rate, f.dt);
    me.ax = follow(me.ax, Math.sin(m.yaw) * v, me.seen ? 2.2 : 1e9, f.dt);
    me.az = follow(me.az, Math.cos(m.yaw) * v, me.seen ? 2.2 : 1e9, f.dt);
    const zoom = 1 + CAMERA.sawZoom * clamp((m.width - 2.6) / 3.4, 0, 1) + (m.flags & F.FRENZY ? CAMERA.frenzyZoom : 0);
    me.zoom = follow(me.zoom, zoom, me.seen ? 2.5 : 1e9, f.dt);
    me.seen = true;
  }
  /** Behind the own mower. Near the fence the picture leans a little towards the lawn. */
  function driving(out) {
    const { aspect } = free(), c = aspect < 1 ? CAMERA.tall : CAMERA.wide;
    return Object.assign(out, { x: me.x * 0.95 + me.ax, y: 0.4, z: me.z * 0.95 + me.az, far: distanceFor(aspect) * me.zoom, pitch: c.pitch, yaw: 0, fov: c.fov });
  }
  /** Low and far away: the lawn, the hero on the horizon, the sky. */
  function postcard(out, a, time, near = 1) {
    const { aspect } = free(), tall = aspect < 1, size = Math.max(a.w, a.h * 1.25);
    return Object.assign(out, {
      x: Math.sin(time * 0.07) * a.w * 0.1, y: tall ? 7 : 6.5, z: -a.h * 0.1, far: (tall ? size * 1.02 : size * 0.78) * near, pitch: tall ? 20 : 14.5,
      yaw: Math.sin(time * 0.045 + 0.6) * 22, fov: tall ? 58 : 42,
    });
  }
  /** Straight down on everything, for the count at the end. */
  function above(out, a) {
    const { aspect } = free(), fov = 34, need = Math.max(a.h + 9, (a.w + 7) / aspect);
    return Object.assign(out, { x: 0, y: 0, z: 0, far: need / (2 * Math.tan((fov / 2) * RAD)), pitch: 80, yaw: 0, fov });
  }
  function apply(pose) {
    const { h, dx, dy } = free(), p = pose.pitch * RAD, y = pose.yaw * RAD;
    camera.aspect = gfx.width / Math.max(1, gfx.height);
    camera.fov = camera.userData.fov = (2 * Math.atan(Math.tan((pose.fov / 2) * RAD) * (gfx.height / h))) / RAD;
    if (Math.abs(dx) + Math.abs(dy) > 0.5) camera.setViewOffset(gfx.width, gfx.height, -dx, -dy, gfx.width, gfx.height);
    else if (camera.view?.enabled) camera.clearViewOffset();
    camera.position.set(pose.x + Math.sin(y) * Math.cos(p) * pose.far, pose.y + Math.sin(p) * pose.far, pose.z + Math.cos(y) * Math.cos(p) * pose.far);
    camera.lookAt(pose.x, pose.y, pose.z);
    camera.updateProjectionMatrix();
    uniforms.uFocus.value.set(pose.x, pose.z);
  }
  const start = (seconds) => (Object.assign(from, now), (blend = 0), (length = settings.motion === false ? 0.001 : seconds));

  return {
    arena() {
      me.seen = false;
      screen = '';
    },
    frame(f) {
      const first = !screen;
      track(f);
      if (f.screen !== screen) {
        // Into the game: the flight below does it. Everything else is one long move, or a cut when motion is off or the world is new.
        if (!first) start(f.screen === 'results' ? CAMERA.rise : f.screen === 'title' ? 2.4 : 1.1);
        else blend = 1;
        screen = f.screen;
      }
      if (screen === 'results') above(goal, f.arena);
      else if (screen === 'title') postcard(goal, f.arena, f.time);
      else driving(goal);
      if (blend < 1) blend = Math.min(1, blend + f.dt / length);
      const k = ease(blend);
      for (const key in now) now[key] = blend < 1 ? mix(from[key], goal[key], k) : goal[key];
      if (screen === 'countdown' && settings.motion !== false && f.t < 0.05) { // not when a stopped match goes on
        // 2.5 s over the arena, on the mower exactly when the last numbers count.
        const left = clamp((f.startsIn - CAMERA.settle) / CAMERA.flight, 0, 1);
        if (left > 0) {
          postcard(from, f.arena, 9, 1);
          from.yaw = me.x > 0 ? -34 : 34;
          from.x = -me.x * 0.3;
          const go = 1 - ease(left);
          for (const key in now) now[key] = mix(from[key], goal[key], go);
          now.far += Math.sin(go * Math.PI) * 6;
          blend = 1;
        }
      }
      if (turnaround > 0) {
        turnaround = Math.max(0, turnaround - f.dt);
        const s = Math.sin((1 - turnaround / 1.5) * Math.PI) ** 2; // Rainbow Rush: a short look up
        now.pitch -= 13 * s;
        now.far *= 1 + 0.12 * s;
      }
      apply(now);
    },
    event(e) {
      if (e.type === 'rush' && settings.motion !== false && screen === 'play') turnaround = 1.5;
    },
    /** ONVO's bar and the notch: keep the mower in the middle of what is left. */
    viewport(view) {
      const i = view?.insets ?? {};
      insets = { top: +i.top || 0, right: +i.right || 0, bottom: +i.bottom || 0, left: +i.left || 0 };
    },
    pose: () => now,
  };
}
