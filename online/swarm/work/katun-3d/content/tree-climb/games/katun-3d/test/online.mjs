// The real build in a real room: two browsers (desktop and phone) over the lab's relay. About a minute.
// node build.mjs && node test/online.mjs                 no pictures, about a minute
// node test/online.mjs /some/folder                      also photographs the host's screen. Compiling the scene in software
//                                                        takes most of a minute on a busy machine, so nobody else draws
// SKELETON of the scenario in docs/PLAN.md 9.3. CONTENT extends it: lift, throw, shove, bell, contest, host change, late join.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { openLab } from '../../../testkit/lab.mjs';

const out = process.argv[2];
if (out) fs.mkdirSync(out, { recursive: true });
const began = Date.now(), say = (text) => console.log(((Date.now() - began) / 1000).toFixed(1) + ' s', text);
const lab = await openLab({ game: 'katun-3d', players: 2, view: ['desktop', 'phone'], draw: out ? ['first', false] : false, latency: 60, jitter: 20, seconds: out ? 240 : 110 });
try {
  const [a, b] = lab.players;
  say('room is open ' + JSON.stringify(lab.timings));
  for (const p of lab.players) await p.until(() => window.__katun?.net.phase === 'live' && window.__katun.client.view.ready, null, { timeout: 40000 });
  say('both are live');
  if (out) await a.shot(path.join(out, 'lobby.jpg'));
  await a.eval(() => window.__katun.net.act('start'));
  say('started');
  for (const p of lab.players) await p.until(() => window.__katun.client.view.match?.kind === 'season', null, { timeout: 25000 });
  say('spring');
  const before = await a.eval(() => ({ x: window.__katun.client.view.me.x, z: window.__katun.client.view.me.z }));
  await a.focusGame();
  await a.hold('KeyS', 900);
  const at = await a.eval(() => ({ id: window.__katun.client.view.myId, x: window.__katun.client.view.me.x, z: window.__katun.client.view.me.z }));
  assert.ok(Math.hypot(at.x - before.x, at.z - before.z) > 1.5, 'the key moves the host: ' + JSON.stringify({ before, at }));
  await new Promise((r) => setTimeout(r, 700));
  const seen = await b.eval((id) => { const r = window.__katun.client.view.bodies.get(id); return { x: r.x, z: r.z }; }, at.id);
  assert.ok(Math.hypot(seen.x - at.x, seen.z - at.z) < 1.2, 'both screens agree where the host stands: ' + JSON.stringify({ at, seen }));
  say('the guest sees the host walk');
  if (out) await a.shot(path.join(out, 'season.jpg'));
  console.log('host', JSON.stringify(await a.eval(() => window.__katun.net.stats)));
  console.log('host frame', JSON.stringify(await a.stats()));
  lab.assertClean();
  say('ok');
} finally {
  await lab.close();
}
