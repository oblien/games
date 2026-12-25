// Feed the same driver ticks through the two renderers. Simulated transport
// delay varies by send time (not send count), with ordered, bursty arrivals.
import { empty, spawn } from '../../src/rules/island.js';
import { drive, garage, seatPlayer, deltaAngle } from '../../src/rules/drive.js';
import { acceptMotion, advanceMotion, movement, needsCorrection } from '../../src/rules/multiplayer.js';
import { acceptDrive, advanceDrive, driveSample, followCar, needsDrive } from '../../src/rules/ride.js';
import { strict as assert } from 'node:assert';
import { pathToFileURL } from 'node:url';

const pct = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)];
const controls = { throttle: 1, wheel: 0, slide: false, cruise: true };
const delay = (tick) =>
  [45, 80, 31, 65, 110, 53, 38, 45, 72, 48, 105, 56, 38, 88, 34, 96, 142, 41, 58][tick % 19] / 1000;

export function makeDrive({ car = 1, seconds = 24, physics = true, send = () => {} } = {}) {
  const data = empty(),
    obs = garage.filter((_, i) => i !== car);
  const p = spawn(),
    samples = [],
    truth = [];
  seatPlayer(p, garage[car], car);
  let prev,
    last = 0,
    arrival = 0;
  for (let f = 0; f <= seconds * 60; f++) {
    const { x, y, z } = p;
    if (f) drive(p, 1 / 60, controls.throttle, controls.wheel, controls.slide, data, obs, controls.cruise);
    truth.push({ ...p });
    if (f % 4) continue;
    const at = f / 60;
    const q = physics ? driveSample(p, at, controls, true) : movement(p, x, y, z, 1 / 60, false, false);
    if (!(physics ? needsDrive(prev, q) : needsCorrection(prev, q, at - last))) continue;
    prev = q;
    last = at;
    arrival = Math.max(arrival, at + delay(f / 4));
    send(physics ? 'sync.drive' : 'sync.move', q);
    const pose = Object.fromEntries(
      Object.entries(q).map(([k, v]) => [k, typeof v === 'number' ? Math.fround(v) : v]),
    );
    samples.push({ arrival, at, pose });
  }
  return { samples, truth, physics, seconds };
}

export function replay({ samples, truth, physics, seconds }, fps = 60) {
  const data = empty(),
    peer = { pose: spawn() },
    rider = spawn();
  const speedError = [],
    yawRate = [],
    positionError = [],
    lag = [];
  let i = 0,
    jumping = false;
  const dt = 1 / fps;
  for (let f = 1; f <= seconds * fps; f++) {
    const t = f * dt;
    while (samples[i]?.arrival <= t) {
      const q = samples[i++].pose;
      assert.ok(physics ? acceptDrive(peer, q, t - dt) : acceptMotion(peer, q, t - dt));
    }
    if (!peer.pending) continue;
    const { x, z, yaw } = rider;
    if (physics) advanceDrive(peer, dt, data);
    else advanceMotion(peer, t, dt);
    followCar(rider, peer.pose);
    if (t <= 1) continue;
    const ds = Math.hypot(rider.x - x, rider.z - z);
    speedError.push(Math.abs(ds / dt - Math.abs(rider.speed)));
    yawRate.push(Math.abs(deltaAngle(rider.yaw, yaw) / dt));
    if (!rider.grounded) jumping = true;
    if (physics) {
      const clock = peer.ride.clock;
      lag.push(t - clock);
      const coord = clock * 60,
        j = Math.floor(coord),
        a = truth[j],
        b = truth[j + 1] ?? a;
      const err = (k) => rider[k] - (a[k] + (b[k] - a[k]) * (coord - j));
      positionError.push(Math.hypot(err('x'), err('y'), err('z')));
    }
  }
  const metrics = {
    updates: samples.length,
    frames: speedError.length,
    jumping,
    p95SpeedError: pct(speedError, 0.95),
    p99SpeedError: pct(speedError, 0.99),
    peakSpeedError: Math.max(...speedError),
    peakYawRate: Math.max(...yawRate),
  };
  if (physics)
    Object.assign(metrics, {
      p95PositionError: pct(positionError, 0.95),
      maxPositionError: Math.max(...positionError),
      p50BehindDriverMs: pct(lag, 0.5) * 1000,
      p95BehindDriverMs: pct(lag, 0.95) * 1000,
    });
  return metrics;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Use the installed SDK encoder so header and changed-field bytes count.
  const { MotionWriter } = await import(new URL('./motion.js', import.meta.resolve('onvo')));
  for (const car of [1, 3])
    for (const physics of [false, true]) {
      const writer = new MotionWriter();
      let bytes = 0;
      const trip = makeDrive({
        car,
        physics,
        send: (name, q) => {
          bytes += writer.encode(name, q, undefined, true).length;
        },
      });
      for (const fps of [30, 60, 120]) {
        console.log(JSON.stringify({ car, physics, fps, bytes, ...replay(trip, fps) }));
      }
    }
}
