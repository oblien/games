import { choose } from '../../../test-target.mjs';
// End-to-end playback, device replacement and movement in the same room.
// Only synthetic samples enter this test. Never save a participant's audio.
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const temp = await mkdtemp(join(tmpdir(), 'onvo-mic-'));
const tone = join(temp, 'test.wav');
const rate = 48000;
const wav = Buffer.alloc(44 + rate * 8);
wav.write('RIFF', 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(wav.length - 44, 40);
for (let i = 0; i < rate * 4; i++) {
  const t = (2 * Math.PI * i) / rate;
  wav.writeInt16LE(
    Math.round((7500 + 6100 * Math.cos(2 * t)) * Math.sin(400 * t + 40 * Math.sin(3 * t))),
    44 + 2 * i,
  );
}

await writeFile(tone, wav);
process.env.ONVO_TEST_TONE = tone;
const { origin, open, errors, browser, micOff, hear, listening, status } = await import(
  './voice-support.mjs'
);
try {
  const host = await open(origin + '/game/nightfall', false);
  await host.click('#invite');
  await choose(host.locator('#access'), 'code');
  await host.fill('#code', 'WAVE');
  await host.click('#create');
  await host.locator('#roster').waitFor();
  const guest = await open(await host.locator('#link').inputValue(), true);
  await guest.fill('#code', 'WAVE');
  await guest.tap('#create');
  await guest.locator('#count').filter({ hasText: '2' }).waitFor();
  await guest.tap('#people');
  const clients = [host, guest];
  await Promise.all(clients.map(listening));
  for (const page of clients) assert.equal(await page.evaluate(() => window.requests.length), 0);
  await Promise.all(
    clients.map(async (p) => {
      await p.click('#voiceMic');
      await status(p, 'Mic on');
    }),
  );
  await Promise.all(clients.map(hear));
  await choose(guest.locator('#voiceDevice'), { index: 2 });
  await guest.waitForFunction(
    () => window.microphones[0].readyState === 'ended' && window.microphones.at(-1).readyState === 'live',
  );
  await guest.tap('#resume');
  await host.click('#resume');
  const frame = (p) => p.frameLocator('#game');
  await frame(host).locator('#start').click();
  await Promise.all(clients.map((p) => frame(p).locator('#play').waitFor()));
  const stats = (p) => p.evaluate(() => window.audioStats());
  const before = await Promise.all(clients.map(stats));
  // Walk about with held keys once the role cards are gone.
  await guest.waitForTimeout(2800);
  for (const k of ['KeyA', 'KeyD', 'KeyS', 'KeyW']) {
    await Promise.all(clients.map((p) => p.keyboard.down(k)));
    await guest.waitForTimeout(700);
    await Promise.all(clients.map((p) => p.keyboard.up(k)));
  }
  await guest.waitForTimeout(1200);
  const after = await Promise.all(clients.map(stats));
  for (let j = 0; j < 2; j++) {
    const packets = after[j].received - before[j].received;
    assert.ok(packets > 45, 'Expected continuous media while walking');
    console.log('Audio packets during travel', packets);
  }
  await Promise.all(clients.map(hear));
  await guest.tap('#voice');
  await micOff(guest);
  await host.click('#people');
  await host.click('#endRoom');
  await micOff(host);
  assert.deepEqual(errors, []);
  console.log('Opt-in microphones, device replacement, two-way audio during travel and mic release passed.');
} finally {
  await browser.close();
  await rm(temp, { recursive: true, force: true });
}
