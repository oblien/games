import { createView } from '/home/games/online/games/league-of-football/src/view/index.js';
import { newFrame } from '/home/games/online/games/league-of-football/src/net/frames.js';
import { ARENAS } from '/home/games/online/games/league-of-football/src/data/arenas.js';
const root = document.body, view = (window.view = createView(root));
const f = (window.f = newFrame());
const HERO = ['kira', 'nova', 'zane', 'warden', 'nova', 'zane', 'kira', 'warden'];
const body = (slot, x, z, yaw, more = {}) => ({ slot, team: slot >> 2, keeper: (slot & 3) === 3, hero: HERO[slot], name: 'P' + slot, human: slot === 0, auto: false, me: slot === f.me, boosts: [], x, y: 0, z, yaw, vx: 0, vz: 0, speed: 0, act: 0, at: 0, status: 0, left: 0, flags: 0, flux: 60, ult: 40, cd: 0, size: 1, spd: 1, grip: 1, hop: 0, hasBall: false, ...more });
const ballOf = (o = {}) => ({ id: 0, x: 0, y: 0.22, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, owner: -1, last: -1, charge: 0, fuse: 0, el: 0, fake: false, flight: 0, ft: 0, r: 0.22, ...o });
f.info = { mode: 'league', arena: 'colosseum', score: [2, 1], names: ['BLUE', 'RED'], series: [0, 0], colors: ['#2e8bff', '#ff3b4e'], golden: false };
f.bodies = Array(8).fill(null); f.balls = [ballOf()]; f.ball = f.balls[0]; f.me = 0; f.phase = 'play'; f.clock = 67; f.goalW = 6.4; f.goalH = 2.45;
let t = 0;
window.scene = (s) => {
  const { bodies, ball, balls, view: _v, ...rest } = s;
  Object.assign(f, rest);
  f.team = f.me >= 4 ? 1 : 0;
  if (bodies) { f.bodies = Array(8).fill(null); for (const [slot, x, z, yaw, more] of bodies) f.bodies[slot] = body(slot, x, z, yaw, { speed: Math.hypot(more?.vx ?? 0, more?.vz ?? 0), ...more }); }
  if (ball) { f.balls = [ballOf(ball)]; f.ball = f.balls[0]; }
};
window.step = (seconds, dt = 1 / 30, each) => { for (let k = 0; k < seconds / dt; k++) { t += dt; f.time += dt * 1000; f.phaseTime += dt; each?.(dt, t); view.draw(dt, f, t); view.world.particles?.update(dt); view.world.fx.update(dt); } };
window.shoot = (q = 0.86, cam = null) => {
  const w = view.world, g = w.gfx;
  if (cam) { w.camera.position.set(cam[0], cam[1], cam[2]); g.fit(w.camera, { fov: cam[6] ?? 50 }); w.camera.lookAt(cam[3], cam[4], cam[5]); w.camera.updateMatrixWorld(); } g.renderer.info.reset(); g.time = t;
  w.sun.update(view.camera.focus); g.render(w.scene, w.camera);
  const url = g.canvas.toDataURL('image/jpeg', q), i = g.renderer.info; return { url, calls: i.render.calls, tris: i.render.triangles, w: g.canvas.width, h: g.canvas.height, programs: i.programs?.length, cam: w.camera.position.toArray().map((v) => +v.toFixed(2)) };
};
window.boot = async () => { await view.load(); return true; };
