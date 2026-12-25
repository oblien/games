// Runs CPU-vs-CPU matches headless and measures the feel of the original simulation.
import { game } from './probe_play.mjs';

const MIN = Number(process.argv[2] || 6);
const g = await game('demo');
const { i32, f64, M } = g;
const ev = { bike: [], slide: [], dash: [], shot: [], pass: [], goal: [], header: [] };
const prev = { a: [], ball: null, score: '0,0', tick: -1 };
let maxRun = 0;
let gSamples = [];
let restit = [];
let roll = [];
const t0 = performance.now();
let ticks = 0;
let longest = 0;
for (let n = 0; n < MIN * 3600; n++) {
  const a0 = performance.now();
  g.adv(1);
  longest = Math.max(longest, performance.now() - a0);
  const m = M();
  const tick = i32(m + 12);
  if (tick === prev.tick) continue;
  ticks++;
  const contiguous = tick === prev.tick + 1;
  prev.tick = tick;
  const ball = { x: f64(m + 48), z: f64(m + 56), y: f64(m + 64), vx: f64(m + 72), vz: f64(m + 80), vy: f64(m + 88), owner: i32(m + 96), last: i32(m + 100), k1: i32(m + 116), k2: i32(m + 120), evt: i32(m + 128) };
  const ath = g.ath().map((p) => ({ x: f64(p), z: f64(p + 8), vx: f64(p + 16), vz: f64(p + 24), t64: i32(p + 64), t68: i32(p + 68), t72: i32(p + 72), t76: i32(p + 76), t80: i32(p + 80), t84: i32(p + 84), t108: i32(p + 108) }));
  const team = g.teams().map((p) => ({ ctl: i32(p), score: i32(p + 4), charge: i32(p + 20), q: i32(p + 16) }));
  if (contiguous && prev.ball) {
    const b = prev.ball;
    ath.forEach((p, i) => {
      const q = prev.a[i];
      if (!q) return;
      const sp = Math.hypot(p.vx, p.vz);
      if (!p.t64 && !p.t84 && !p.t108 && !p.t68) maxRun = Math.max(maxRun, sp);
      if (p.t108 > 0 && q.t108 <= 0) ev.bike.push({ tick, i, start: p.t108, ball: [ball.x - p.x, ball.z - p.z, ball.y].map((v) => +v.toFixed(2)), v: +sp.toFixed(1) });
      if (p.t84 > 0 && q.t84 <= 0) ev.slide.push({ from: p.t84, v: +sp.toFixed(1) });
      if (p.t68 > 0 && q.t68 <= 0) ev.dash.push({ from: p.t68, v0: +Math.hypot(q.vx, q.vz).toFixed(1), v: +sp.toFixed(1), cd72: p.t72 });
    });
    const dv = Math.hypot(ball.vx - b.vx, ball.vz - b.vz, ball.vy - b.vy);
    const speed = Math.hypot(ball.vx, ball.vz);
    if (ball.owner < 0 && b.owner >= 0 && speed > 4) {
      const who = ath[ball.last];
      (speed > 24 ? ev.shot : ev.pass).push({ s: +speed.toFixed(1), vy: +ball.vy.toFixed(1), y: +b.y.toFixed(2), k: ball.k1 + '/' + ball.k2, evt: ball.evt, bike: who ? who.t108 : 0 });
    } else if (ball.owner < 0 && dv > 8 && speed > 12) ev.header.push({ s: +speed.toFixed(1), y: +ball.y.toFixed(2), vy: +ball.vy.toFixed(1), k: ball.k1 + '/' + ball.k2, evt: ball.evt, t108: ath[ball.last]?.t108, t64: ath[ball.last]?.t64 });
    if (ball.owner < 0 && b.owner < 0 && ball.y > 0.3 && b.y > 0.3 && dv < 1) gSamples.push((ball.vy - b.vy) * 60);
    if (ball.owner < 0 && b.owner < 0 && b.vy < -1 && ball.vy > 0.2) restit.push(-ball.vy / b.vy);
    if (ball.owner < 0 && b.owner < 0 && ball.y < 0.02 && b.y < 0.02 && dv < 1 && speed > 3) roll.push(speed / Math.hypot(b.vx, b.vz));
  }
  const sc = team.map((t) => t.score).join();
  if (sc !== prev.score) ev.goal.push({ tick, sc, x: +ball.x.toFixed(1), z: +ball.z.toFixed(2), y: +ball.y.toFixed(2), last: ball.last });
  prev.score = sc;
  prev.a = ath;
  prev.ball = ball;
}
const med = (a) => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : NaN);
const rng = (a) => (a.length ? `${Math.min(...a).toFixed(1)}..${Math.max(...a).toFixed(1)} med ${med(a).toFixed(1)}` : '-');
console.log('sim ticks', ticks, 'wall s', ((performance.now() - t0) / 1000).toFixed(1), 'ms/advance', ((performance.now() - t0) / (MIN * 3600)).toFixed(3), 'longest', longest.toFixed(1));
console.log('max run m/s', maxRun.toFixed(2), '| gravity', med(gSamples).toFixed(2), '| bounce restitution', med(restit).toFixed(3), '| rolling keep per tick', med(roll).toFixed(4));
console.log('passes', ev.pass.length, 'speed', rng(ev.pass.map((p) => p.s)), 'vy', rng(ev.pass.map((p) => p.vy)));
console.log('shots', ev.shot.length, 'speed', rng(ev.shot.map((p) => p.s)), 'vy', rng(ev.shot.map((p) => p.vy)));
console.log('dashes', ev.dash.length, JSON.stringify(ev.dash.slice(0, 3)), 'speed', rng(ev.dash.map((p) => p.v)));
console.log('slides', ev.slide.length, JSON.stringify(ev.slide.slice(0, 3)));
console.log('bicycles', ev.bike.length, JSON.stringify(ev.bike.slice(0, 5)));
console.log('strikes without possession', ev.header.length, JSON.stringify(ev.header.slice(0, 8)));
console.log('goals', JSON.stringify(ev.goal.slice(0, 8)));
