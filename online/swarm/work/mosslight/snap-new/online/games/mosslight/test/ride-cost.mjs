import { makeDrive } from './ride-replay.mjs';
import { acceptDrive, advanceDrive, followCar } from '../mosslight/ride.js';
import { acceptMotion, advanceMotion } from '../mosslight/multiplayer.js';
import { spawn, empty } from '../mosslight/island.js';
const cases = [false, true].map((physics) => makeDrive({ car: 1, physics }));
const fps = 60,
  dt = 1 / fps;
const world = empty();
function bench({ physics, samples, seconds }) {
  const peer = { pose: spawn() },
    rider = spawn();
  let i = 0,
    sum = 0;
  for (let f = 1; f <= seconds * fps; f++) {
    const now = f * dt;
    while (samples[i]?.arrival <= now) {
      const q = samples[i++].pose;
      if (physics) acceptDrive(peer, q, now - dt);
      else acceptMotion(peer, q, now - dt);
    }
    if (!peer.pending) continue;
    if (physics) advanceDrive(peer, dt, world);
    else advanceMotion(peer, now, dt);
    followCar(rider, peer.pose);
    sum += rider.x + rider.y + rider.z;
  }
  return sum;
}
// Alternate order and discard warmup rounds. Each observation is the
// mean time per display step over eight complete drives without rendering.
const runs = 8,
  warmup = 6,
  rounds = 21;
const durations = [[], []];
let total = 0;
for (let round = 0; round < warmup + rounds; round++)
  for (const n of round % 2 === 1 ? [1, 0] : [0, 1]) {
    const inp = cases[n];
    const start = performance.now();
    for (let i = 0; i < runs; i++) total += bench(inp);
    const dur = performance.now() - start;
    if (round >= warmup) durations[n].push((dur * 1e3) / (runs * inp.seconds * fps));
  }
if (!Number.isFinite(total)) throw Error('non finite');
console.log(
  JSON.stringify(
    durations.map((arr, i) => {
      arr.sort((a, b) => a - b);
      return {
        physics: !!i,
        totalTimedFrames: arr.length * runs * cases[i].seconds * fps,
        usPerFrame: arr[Math.floor(arr.length * 0.5)],
        p95BatchUsPerFrame: arr[Math.floor(arr.length * 0.95)],
      };
    }),
  ),
);
