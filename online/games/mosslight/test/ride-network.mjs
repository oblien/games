import { testOrigin, testGrant } from '../../../test-target.mjs';
/* global ride, rooms, room, finishRide */
// Isolate network jitter from GPU load. Two separate Chromium contexts use
// the live ONVO browser SDK and room without the player UI or WebGL.
import { strict as assert } from 'node:assert';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { makeDrive } from './ride-replay.mjs';

const origin = testOrigin;
const grant = await testGrant(origin + '/v3', 'mosslight');
const { outputFiles } = await build({
  stdin: {
    contents: `export { createClient } from 'onvo';
      export { acceptMotion, advanceMotion } from './mosslight/multiplayer.js';
      export { acceptDrive, advanceDrive, followCar } from './mosslight/ride.js';
      export { spawn, empty } from './mosslight/island.js';`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  globalName: 'ride',
  format: 'iife',
  write: false,
});
const browser = await chromium.launch({ channel: 'chromium' });
try {
  const [driver, passenger] = await Promise.all(
    [0, 1].map(async (index) => {
      const page = await browser.newPage();
      // A real listing establishes the same network origin as the player
      // without mounting WebGL. Intercepted documents lose that context.
      let listing = await page.goto(origin + '/v3/games/mosslight');
      // The loopback collection lab serves its index at / and omits the
      // public store API. It uses the same SDK and room transport.
      if (listing.status() === 404 && ['localhost', '127.0.0.1'].includes(new URL(origin).hostname))
        listing = await page.goto(origin + '/');
      assert.equal(listing.status(), 200);
      assert.equal(new URL(page.url()).origin, origin);
      await page.addScriptTag({ content: outputFiles[0].text });
      await page.evaluate(
        (token) => {
          window.rooms = ride.createClient({
            gameId: 'mosslight',
            endpoint: location.origin + '/v3',
            getToken: token ? () => token : undefined,
          }).rooms;
        },
        index === 0 ? grant : undefined,
      );
      return page;
    }),
  );
  let bytes = 0;
  driver.on('websocket', (ws) =>
    ws.on('framesent', ({ payload }) => {
      if (Buffer.isBuffer(payload)) bytes += payload.length;
    }),
  );
  const id = await driver.evaluate(async () => {
    window.room = await rooms.create({ capacity: 2 });
    return room.id;
  });
  await passenger.evaluate(async (id) => {
    window.room = await rooms.join(id);
  }, id);
  for (const physics of [false, true]) {
    const { samples, seconds } = makeDrive({ physics, seconds: 16 });
    await passenger.evaluate((physics) => {
      const peer = { pose: ride.spawn() },
        rider = ride.spawn(),
        world = ride.empty();
      let previous = 0,
        first = 0,
        received = 0,
        active = true;
      const errors = [],
        intervals = [];
      const off = room.onSignal(({ name, data }) => {
        if (name !== (physics ? 'sync.drive' : 'sync.move')) return;
        const ok = physics
          ? ride.acceptDrive(peer, data, previous)
          : ride.acceptMotion(peer, data, previous);
        if (ok) received++;
      });
      function frame(ms) {
        if (!active) return;
        const t = ms / 1000,
          dt = t - previous;
        previous = t;
        if (peer.pending) {
          if (!first) first = t;
          const { x, z } = rider;
          if (physics) ride.advanceDrive(peer, dt, world);
          else ride.advanceMotion(peer, t, dt);
          ride.followCar(rider, peer.pose);
          if (t - first > 1 && t - first < 15 && dt > 0) {
            errors.push(Math.abs(Math.hypot(rider.x - x, rider.z - z) / dt - Math.abs(rider.speed)));
            intervals.push(dt * 1000);
          }
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
      window.finishRide = () => {
        off();
        active = false;
        const p95 = (values) => values.sort((a, b) => a - b)[Math.floor(values.length * 0.95)];
        return {
          received,
          frames: intervals.length,
          p95FrameMs: p95(intervals),
          p95SpeedError: p95(errors),
          peakSpeedError: Math.max(...errors),
        };
      };
    }, physics);
    bytes = 0;
    await driver.evaluate(
      async ({ physics, samples }) => {
        const start = performance.now();
        for (const { at, pose } of samples) {
          await new Promise((resolve) =>
            setTimeout(resolve, Math.max(0, at * 1000 + start - performance.now())),
          );
          if (!room.sync(physics ? 'sync.drive' : 'sync.move', pose)) throw Error('send failed');
        }
      },
      { physics, samples },
    );
    await passenger.waitForTimeout(500);
    const metrics = await passenger.evaluate(() => finishRide());
    console.log(JSON.stringify({ physics, seconds, sent: samples.length, bytes, ...metrics }));
    assert.ok(metrics.frames > 100 && metrics.received >= samples.length * 0.95);
  }
  await driver.evaluate(() => room.end());
} finally {
  await browser.close();
}
