import { SPEED, slide, stride, distance, pathTo, step } from './deck.js';
import { clamp } from './layout.js';
// Only the local seat gets prediction. Peers use a short timestamped history.
// Dropping sight of a diver immediately drops their samples as well. What fades out
// after that is only the last thing this browser was shown.
const FADE = 0.6;
export function motion() {
  const actors = [],
    leaving = [];
  let serial = 0,
    stamp = 0,
    dispatch = 0,
    lag = 0.05,
    dx = 0,
    dy = 0,
    key = '',
    destination = null,
    path = null,
    ack = 0;
  function intent(x, y, id = 0, point = null) {
    destination = point;
    path = null;
    dx = x;
    dy = y;
    serial = id;
    dispatch = performance.now() / 1000;
  }
  function receive(s) {
    const t = performance.now() / 1000;
    const k = s.token + '-' + s.reset + '-' + s.phase;
    if (k !== key) {
      actors.length = 0;
      leaving.length = 0;
      key = k;
      intent(0, 0);
    }
    if (s.ack && s.ack === serial && ack !== serial) {
      ack = serial;
      // The acknowledged position is a full round trip old by the time it is drawn.
      lag = clamp(0.65 * lag + 0.35 * (t - dispatch), 0.008, 0.4);
    }
    stamp = t;

    for (const p of s.players) {
      if (p.x == null) {
        const b = actors[p.i];
        // Walked round a wall: carry on for a moment and fade. A body replaces its owner at once.
        if (
          b?.view &&
          t - b.last < 0.3 &&
          p.i !== s.me &&
          !p.gone &&
          !p.dead &&
          !s.bodies.some((q) => q.i === p.i)
        )
          leaving[p.i] = { b, x: b.x, y: b.y, shown: b.shown, last: t };
        else if (b) leaving[p.i] = null;
        actors[p.i] = null;
        continue;
      }
      const b = (actors[p.i] ??= { samples: [], shown: leaving[p.i]?.shown ?? 0 });
      leaving[p.i] = null;
      const h = b.samples;
      if (!s.time || !h.at(-1)?.time || h.at(-1).time > s.time || p.transition !== b.transition) h.length = 0;
      if (h.length && h.at(-1).time === s.time) h.pop();
      h.push({ time: s.time, x: p.x, y: p.y });
      if (h.length > 8) h.shift();
    }
  }
  function pose(p, s, dt, time) {
    const b = (actors[p.i] ??= { samples: [], shown: 0 }),
      own = p.i === s.me;
    let face = p.face,
      move = p.move;
    const age = clamp(time - stamp, 0, 0.14);
    const snap =
      (s.phase !== 'play' && s.phase !== 'lobby') ||
      s.intro ||
      p.busy ||
      !b.last ||
      time - b.last > (own ? 1 : 0.3) ||
      p.dead !== b.dead ||
      p.transition !== b.transition;
    if (snap) {
      b.x = p.x;
      b.y = p.y;
    } else if (own) {
      const pending = serial !== 0 && serial !== s.ack && time - dispatch < 1.2;
      // Tap movement follows the same collision-aware path as the referee.
      // Keep predicting through the gap before the first server sample.
      if (destination && !pending && !p.move) destination = null;
      const local = dx || dy || destination;
      if (destination) {
        if (!path) {
          path = { x: b.x, y: b.y, face };
          pathTo(path, destination.x, destination.y);
        }
        const x = path.x,
          y = path.y;
        step(path, dt, time);
        face = path.face;
        move = distance(path, { x, y }) > 0.005;
        slide(b, path.x - x, path.y - y);
      } else if (local) {
        const x = b.x,
          y = b.y;
        stride(b, dx * SPEED * dt, dy * SPEED * dt);
        if (dx) face = Math.sign(dx);
        move = distance(b, { x, y }) > 0.005;
      }
      // Never pull back towards a pre-input sample. This includes releasing a
      // key, so a delayed packet cannot make you drift after a stop.
      if (!pending) {
        const goal = { x: p.x, y: p.y };
        slide(goal, p.vx * (age + lag), p.vy * (age + lag));
        const error = distance(goal, b);
        const ratio = error > 24 ? 1 : 1 - Math.exp(-dt * (local ? 6 : 34));
        // The referee follows this diver's own reports, so small differences while
        // walking are only network jitter. Correcting them is what looked like rubber.
        if (!local || error > (destination ? 9 : 5)) slide(b, (goal.x - b.x) * ratio, (goal.y - b.y) * ratio);
      } else if (!local) move = false;
    } else {
      const history = b.samples;
      // Toward the buffered server clock, monotonically. A delayed packet
      // may slow a peer a little, but cannot run its animation backwards.
      const ideal = s.time + age * 1000 - 86;
      if (!s.time || !b.clock || history.length < 2 || Math.abs(ideal - b.clock) > 240) b.clock = ideal;
      else
        b.clock = Math.min(
          s.time + 55,
          b.clock + dt * 1000 * clamp(1 + (ideal - b.clock - dt * 1000) / 240, 0.8, 1.2),
        );
      const at = b.clock;
      let j = history.findIndex((a) => a.time >= at);
      if (j === 0) {
        b.x = history[0].x;
        b.y = history[0].y;
      } else if (j > 0) {
        const a = history[j - 1],
          z = history[j],
          u = (at - a.time) / (z.time - a.time);
        b.x = a.x + (z.x - a.x) * u;
        b.y = a.y + (z.y - a.y) * u;
      } else {
        b.x = p.x;
        b.y = p.y;
        const ahead = clamp((at - s.time) / 1000, 0, 0.055);
        slide(b, (p.vx ?? 0) * ahead, (p.vy ?? 0) * ahead);
      }
    }
    b.last = time;
    b.dead = p.dead;
    b.transition = p.transition;
    b.shown = own ? 1 : Math.min(1, b.shown + dt / 0.16);
    b.view = { ...p, move, face };
    return { p: b.view, b, x: b.x, y: b.y, own, shown: b.shown };
  }
  // Divers who just went out of view, on their way out.
  function fading(dt) {
    const out = [];
    for (const [i, a] of leaving.entries()) {
      if (!a) continue;
      a.shown -= dt / FADE;
      if (a.shown <= 0) {
        leaving[i] = null;
        continue;
      }
      const p = a.b.view;
      if (p.move) slide(a, (p.vx ?? 0) * dt, (p.vy ?? 0) * dt);
      out.push({ p, b: a.b, x: a.x, y: a.y, own: false, shown: a.shown });
    }
    return out;
  }
  // Where this browser currently draws a diver, reported along with each input.
  function where(i) {
    const b = actors[i];
    return b?.x == null ? null : { x: b.x, y: b.y, transition: b.transition };
  }
  return { receive, pose, fading, intent, where };
}
