import { choose } from '../../../test-target.mjs';
import { createClient } from 'onvo';
import { browse, visit, probe, game, picture, waitText, errors } from './browser.mjs';
import { decode } from '../src/network.js';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';

// One rendered player and seven independent SDK clients in a loopback-only room.
const url = 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805);
const endpoint = 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_API_PORT || 39806) + '/v3';
const browser = await browse(),
  peers = [],
  timers = [];
let page;
try {
  page = await visit(browser, url + '/game/rooftails');
  await page.click('#invite');
  await choose(page.locator('#access'), 'code');
  await page.fill('#code', 'FULL');
  await page.click('#create');
  await page.waitForSelector('#roster');
  const id = new URL(await page.locator('#link').inputValue()).searchParams.get('join');
  const join = () => createClient({ gameId: 'rooftails', endpoint }).rooms.join(id, { code: 'FULL' });
  for (let i = 0; i < 7; i++) peers.push(await join());
  await page.locator('#count').filter({ hasText: '8' }).waitFor();
  const host = peers[0].getSnapshot().hostId;
  assert.equal(new Set(peers[0].getSnapshot().members.map((m) => m.id)).size, 8);
  const received = peers.map(() => 0),
    chat = peers.map(() => 0),
    moved = new Set();
  let largest = 0,
    invalid = 0,
    backlog = 0;
  const start = new Map(),
    fliers = new Set();
  for (const [i, p] of peers.entries()) {
    p.onSignal(({ from, data }) => {
      if (from !== host || data[0] !== 2) return;
      const g = decode(data);
      if (!g) {
        invalid++;
        return;
      }
      if (g.phase === 'roam' || g.cats.length !== 8) return;
      largest = Math.max(
        largest,
        Buffer.byteLength(JSON.stringify({ type: 'signal', v: 1, name: 'play', data })),
      );
      received[i]++;
      for (const c of g.cats) {
        if (c.flying) fliers.add(c.id);
        if (!start.has(c.id)) start.set(c.id, c);
        const pos = start.get(c.id);
        if (Math.hypot(c.x - pos.x, c.z - pos.z) > 0.4 && c.id !== host) moved.add(c.id);
      }
    });
    p.onChat((msg) => {
      if (msg.text === 'Eight tails') chat[i]++;
    });
  }
  // First observe seven empty slots. Then change all seven appearances
  // together. The host should refresh only the invalidated keys.
  const changeCoats = async (prev = []) =>
    Promise.all(
      peers.map(async (p, i) => {
        const s = p.getSnapshot(),
          owner = s.members.find((m) => m.id === s.selfId).ownerId;
        return p.roomData('coats').set(owner, (i + prev.length) % 4, prev[i]?.revision ?? null);
      }),
    );
  await delay(1200);
  const prev = await changeCoats();
  await changeCoats(prev);
  await page.click('#resume');
  await game(page).locator('#coat').click();
  await game(page).locator('#options').click();
  await game(page).locator('[data-rule="head"][value="5"]').click();
  await game(page).locator('#apply').click();
  await game(page).locator('#seek').click();
  await waitText(page, 'alive', '5 left');
  const begin = performance.now();
  for (const [i, p] of peers.entries()) {
    timers.push(
      setInterval(() => {
        const theta = i * 2.7 + (performance.now() - begin) / 430;
        const x = Math.round(Math.cos(theta) * 94),
          z = Math.round(Math.sin(theta) * 94);
        if (!p.signal('play', [1, x, z, i % 2])) backlog++;
      }, 75),
    );
  }
  await peers[0].chat('Eight tails');
  await waitText(page, 'clock', /^1:/);
  await Promise.all(peers.slice(2).map((p) => p.send('play', ['fly'], { to: host })));
  await delay(3200);
  await picture(page, 'full');
  const state = await probe(page);
  console.log(
    'Full room',
    JSON.stringify({
      received,
      chat,
      moved: moved.size,
      flying: fliers.size,
      largest,
      invalid,
      backlog,
      coats: state.coats,
      errors: state.rejected.length,
    }),
  );
  assert.equal(moved.size, 7);
  assert.ok(fliers.size >= 3);
  assert.ok(received.every((n) => n > 20));
  assert.ok(chat.every((n) => n === 1));
  assert.ok(largest < 2048);
  assert.equal(invalid + backlog, 0);
  assert.ok(state.coats >= 14);
  assert.deepEqual(state.rejected, []);
  assert.deepEqual(errors, []);
  assert.ok(
    peers.every(
      (p) => p.getSnapshot().status === 'connected' && decode(p.getSnapshot().state)?.cats.length === 8,
    ),
  );
} finally {
  for (const timer of timers) clearInterval(timer);
  await Promise.allSettled(peers.map((p) => p.leave()));
  if (page)
    try {
      await page.click('#people', { timeout: 2000 });
      await page.click('#leave', { timeout: 2000 });
    } catch {}
  await browser.close();
}
