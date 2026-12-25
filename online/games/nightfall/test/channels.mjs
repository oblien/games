import { choose } from '../../../test-target.mjs';
import assert from 'node:assert/strict';
const {
  origin,
  open,
  errors,
  browser,
  listening,
  hear,
  micOff,
  status,
} = await import('./voice-support.mjs');
import { picture } from './browser.mjs';
const join = async (link, phone = false) => {
  const p = await open(link, phone);
  await p.fill('#code', 'TEAM');
  await p.click('#create');
  await p.locator('#panel').waitFor({ state: 'hidden' });
  await p.click('#people');
  await listening(p);
  return p;
};
const waitCount = (page, selector, count) =>
  page.waitForFunction(
    ([selector, count]) => document.querySelectorAll(selector).length === count,
    [selector, count],
  );
const send = async (page, text) => {
  await page.fill('#message', text);
  await page.click('#compose button');
  await page.locator('#log').getByText(text, { exact: true }).waitFor();
};
const noAudio = async (p) => {
  assert.equal(await p.locator('audio[data-voice-peer]').count(), 0);
  assert.equal((await p.evaluate(() => window.received())).packets, 0);
};
try {
  const host = await open(origin + '/game/nightfall');
  await host.click('#invite');
  await choose(host.locator('#access'), 'code');
  await host.fill('#code', 'TEAM');
  await host.click('#roomSetup summary');
  await host.check('#startDirect');
  await host.click('#create');
  await host.locator('#roster').waitFor();
  const link = await host.locator('#link').inputValue();
  const peer = await join(link, true),
    other = await join(link);
  const pages = [host, peer, other];
  await waitCount(host, '.person', 3);
  await host.click('#channelSettings summary');
  for (const [i, name] of ['Coral', 'Tide'].entries()) {
    await host.fill('#groupName', name);
    await host.click('#addGroup button');
    await waitCount(host, '#groups .row', i + 1);
  }
  await choose(host.locator('#textMode'), 'both');
  await host.waitForTimeout(300);
  await choose(host.locator('#voiceMode'), 'group');
  await waitCount(host, '#voice[hidden]', 1);
  await picture(host, 'undertow-channels');
  async function move(i, label) {
    const menu = host.locator('.person details').nth(i);
    if (!(await menu.evaluate((d) => d.open))) await menu.locator('summary').click();
    await choose(menu.locator('.assignGroup'), { label });
    await host.locator('.person').nth(i).locator('.personInfo').filter({ hasText: label }).waitFor();
  }
  await move(0, 'Coral');
  await move(1, 'Coral');
  await move(2, 'Tide');
  await Promise.all(pages.map(listening));
  for (const page of pages.slice(0, 2)) {
    await page.click('#voiceMic');
    await status(page, 'Mic on');
  }
  await Promise.all([hear(host), hear(peer)]);
  await noAudio(other);
  console.log('Two-way LiveKit audio on Coral. Zero incoming audio packets on Tide.');
  await Promise.all(pages.map((p) => p.click('#chatTab')));
  for (const p of pages) await choose(p.locator('#chatTarget'), 'group');
  await send(peer, 'coral message');
  await host.locator('#log').getByText('coral message').waitFor();
  assert.equal(await other.locator('#log').getByText('coral message').count(), 0);
  await peer.click('#resume');
  await choose(host.locator('#chatTarget'), { index: 2 });
  await send(host, 'private message');
  await peer.locator('#unread').waitFor();
  assert.equal(await peer.locator('#floatingChat').textContent(), '');
  await peer.click('#chat');
  await choose(peer.locator('#chatTarget'), { index: 2 });
  await peer.locator('#log').getByText('private message').waitFor();
  assert.equal(
    await other
      .locator('#chatTarget')
      .textContent()
      .then((s) => s.includes('●')),
    false,
  );
  await peer.waitForTimeout(480);
  await picture(peer, 'undertow-private-phone');
  await host.click('#roomTab');
  await move(1, 'Tide');
  await micOff(peer);
  await peer.waitForFunction(() => document.querySelector('#chatTarget').textContent.includes('Tide'));
  assert.equal(await peer.locator('#log').textContent(), '');
  await other.click('#roomTab');
  await other.click('#voiceMic');
  await status(other, 'Mic on');
  await hear(peer);
  await host.waitForFunction(
    () =>
      document.querySelector('#voiceBox').dataset.connected === 'true' &&
      !document.querySelector('audio[data-voice-peer]'),
  );
  await noAudio(host);
  console.log(
    'Private thread stayed private. Moving to Tide stopped capture, cleared history and changed the actual audio peers.',
  );
  await host.click('#endRoom');
  await Promise.all(pages.map(micOff));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
