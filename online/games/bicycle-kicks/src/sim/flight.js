// The ball between two touches. A Launch is all that travels, everything else follows from it on every machine: arc, bounces, fence,
// posts, net, roll. No random numbers, no state. Frozen contract, tested in test/flight.test.mjs.
/**
 * @typedef {object} Launch
 * @property {number} id    counts up, 0..255
 * @property {number} t0    room time in ms
 * @property {[number,number,number]} p   x y z of the centre of the ball, sim metres
 * @property {[number,number,number]} v   m/s
 * @property {string} kind  LAUNCHES in protocol.js
 * @property {number} by    seat index, 8 / 9 for the keepers of side 0 / 1, 15 for nobody
 * @property {number} q     0 nothing, 1 scuffed, 2 good, 3 perfect
 */
/** @typedef {ReturnType<typeof import('../data.js').fieldFor>} Field */
/**
 * @typedef {object} Mark   something the ball meets on its way
 * @property {number} t     seconds after the launch
 * @property {'bounce'|'fence'|'post'|'bar'|'goal'|'net'|'out'|'rest'} kind
 * @property {number} x @property {number} y @property {number} z
 * @property {number} power speed into the obstacle, m/s
 * @property {-1|1} [side]  goal at -length or +length
 */
/** @typedef {{ launch: Launch, field: Field, segs: {t0:number,t1:number,x:number,y:number,z:number,vx:number,vy:number,vz:number,roll:boolean}[], marks: Mark[] }} Plan */

const EPS = 1e-4;
/** @returns {Plan} */
export function plan(launch, field) {
  const f = field, segs = [], marks = [], { r } = f;
  let [x, y, z] = launch.p, [vx, vy, vz] = launch.v, t = 0, inNet = 0, out = false;
  y = Math.max(r, y);
  const mark = (kind, power, side) => marks.push({ t, kind, x, y, z, power, ...(side ? { side } : {}) });
  for (let guard = 0; guard < 40; guard++) {
    const speed = Math.hypot(vx, vz), roll = y <= r + EPS && Math.abs(vy) < EPS;
    if (roll && speed < 0.05) { mark('rest', 0); segs.push({ t0: t, t1: Infinity, x, y: r, z, vx: 0, vy: 0, vz: 0, roll: true }); break; }
    // how long until something happens
    let dt = roll ? speed / f.roll : (vy + Math.sqrt(Math.max(0, vy * vy + 2 * f.g * (y - r)))) / f.g, what = roll ? 'rest' : 'ground';
    // time to travel a distance along one axis
    const reach = (pos, vel, wall) => {
      if (Math.abs(vel) < 1e-6 || (wall - pos) * vel <= 0) return Infinity;
      const d = (wall - pos) / vel;
      if (!roll) return d;
      const k = f.roll / speed, disc = 1 - 2 * k * d;
      return disc < 0 ? Infinity : (1 - Math.sqrt(disc)) / k;
    };
    const sx = Math.sign(vx) || 1, sz = Math.sign(vz) || 1;
    const consider = (time, name) => { if (time < dt - EPS && time > EPS) { dt = time; what = name; } };
    if (inNet) { consider(reach(x, vx, inNet * (f.halfLen + f.netDepth - r)), 'net'); consider(reach(z, vz, sz * (f.goalHalf - r)), 'netside'); }
    else {
      if (Math.abs(x) < f.halfLen && sx * vx > 0) consider(reach(x, vx, sx * f.halfLen), 'line');
      consider(reach(x, vx, sx * (f.fenceX - r)), 'fenceX');
      consider(reach(z, vz, sz * (f.fenceZ - r)), 'fenceZ');
    }
    if (out && what !== 'ground' && what !== 'rest') { dt = roll ? speed / f.roll : (vy + Math.sqrt(Math.max(0, vy * vy + 2 * f.g * (y - r)))) / f.g; what = 'ground'; }
    segs.push({ t0: t, t1: t + dt, x, y, z, vx, vy, vz, roll });
    // move to the end of the segment
    if (roll) { const k = f.roll / Math.max(speed, EPS), s = dt - (k * dt * dt) / 2; x += vx * s; z += vz * s; const left = Math.max(0, 1 - k * dt); vx *= left; vz *= left; }
    else { x += vx * dt; y += vy * dt - (f.g * dt * dt) / 2; z += vz * dt; vy -= f.g * dt; }
    t += dt;
    if (what === 'rest') { vx = vz = 0; continue; }
    if (what === 'ground') {
      y = r;
      const hit = -vy;
      if (out) { mark('rest', hit); segs.push({ t0: t, t1: Infinity, x, y, z, vx: 0, vy: 0, vz: 0, roll: true }); break; }
      vy = hit * f.bounce; vx *= f.keep; vz *= f.keep;
      if (hit > 0.7) mark('bounce', hit);
      if (vy < f.stop) vy = 0;
    } else if (what === 'line') {
      const a = Math.abs(z), side = sx, top = y - f.goalH;
      if (a < f.goalHalf - r * 0.4 && y < f.goalH - r * 0.4) { mark('goal', Math.hypot(vx, vy, vz), side); inNet = side; vx *= 0.75; vz *= 0.75; x += side * EPS * 10; }
      else if (a < f.goalHalf + 0.17 && y < f.goalH + 0.15) {
        const bar = a < f.goalHalf - r * 0.4;
        mark(bar ? 'bar' : 'post', Math.abs(vx), side);
        vx *= -0.62; x -= side * EPS * 10;
        if (bar) vy = top > 0 ? Math.abs(vy) * 0.6 + 3 : -Math.abs(vy) * 0.6 - 1.5; else vz = (Math.sign(z) * (a < f.goalHalf ? -1 : 1)) * (Math.abs(vz) * 0.5 + 1.4);
      } else x += side * EPS * 10;
    } else if (what === 'net') { mark('net', Math.abs(vx), inNet); vx *= -0.08; vz *= 0.3; vy = Math.min(vy, 0.4); }
    else if (what === 'netside') vz *= -0.15;
    else {
      const flat = what === 'fenceX' ? Math.abs(vx) : Math.abs(vz);
      if (y > f.fenceH) { mark('out', flat); out = true; continue; }
      mark('fence', flat);
      if (what === 'fenceX') { vx *= -f.fenceBounce; x -= sx * EPS * 10; } else { vz *= -f.fenceBounce; z -= sz * EPS * 10; }
    }
  }
  return { launch, field, segs, marks };
}
/** Place and speed of the ball t seconds after the launch. Negative t holds the start. */
export function at(p, t, o = {}) {
  let s = p.segs[0];
  for (const n of p.segs) { if (n.t0 > t) break; s = n; }
  const d = Math.max(0, Math.min(t, s.t1) - s.t0);
  if (s.roll) {
    const speed = Math.hypot(s.vx, s.vz), k = speed > EPS ? p.field.roll / speed : 0, q = d - (k * d * d) / 2, left = Math.max(0, 1 - k * d);
    o.x = s.x + s.vx * q; o.y = s.y; o.z = s.z + s.vz * q; o.vx = s.vx * left; o.vy = 0; o.vz = s.vz * left;
  } else { o.x = s.x + s.vx * d; o.y = s.y + s.vy * d - (p.field.g * d * d) / 2; o.z = s.z + s.vz * d; o.vx = s.vx; o.vy = s.vy - p.field.g * d; o.vz = s.vz; }
  return o;
}
/** Next moment after `from` at which the ball falls through height h: { t, x, z } or null. */
export function fallsTo(p, h, from = 0) {
  for (const s of p.segs) {
    if (s.t1 < from || s.roll) continue;
    const top = s.y + (s.vy * s.vy) / (2 * p.field.g) * (s.vy > 0 ? 1 : 0);
    if (top < h) continue;
    const d = (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * p.field.g * (s.y - h)))) / p.field.g, t = s.t0 + d;
    if (t >= from && t <= s.t1 + EPS && d >= 0) return { t, x: s.x + s.vx * d, z: s.z + s.vz * d };
  }
  return null;
}
/** Speed that takes a ball from a to b [x, y, z] in a straight, flat arc of the given speed along the ground. */
export function shotTo(a, b, speed, g) {
  const dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1, time = d / speed;
  return [(dx / d) * speed, (b[1] - a[1]) / time + (g * time) / 2, (dz / d) * speed];
}
/** Speed for a lob from a to b with its top at height apex. Also returns the flight time. */
export function lobTo(a, b, apex, g) {
  const top = Math.max(apex, a[1] + 0.2, b[1] + 0.2), vy = Math.sqrt(2 * g * (top - a[1])), time = vy / g + Math.sqrt((2 * (top - b[1])) / g);
  return { v: [(b[0] - a[0]) / time, vy, (b[2] - a[2]) / time], time };
}
