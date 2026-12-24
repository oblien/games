import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const task = process.argv[2];
const root = new URL('./games/', import.meta.url);
const games = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
assert.deepEqual(games, ['mosslight', 'nightfall', 'rooftails']);
for (const id of games) {
  const dir = new URL(id + '/', root);
  if (['build', 'ci', 'test'].includes(task)) {
    const args = task === 'ci' ? ['ci'] : ['run', task];
    execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
      cwd: fileURLToPath(dir),
      stdio: 'inherit',
    });
    if (task !== 'build') continue;
  } else if (task !== 'check') throw Error('Expected ci, build, test or check');
  const read = (path) => readFileSync(new URL(path, dir));
  const manifest = JSON.parse(read('onvo.game.json'));
  assert.equal(manifest.game, id);
  assert.equal(manifest.online, true);
  assert.equal(manifest.min_players, id === 'nightfall' ? 2 : 1);
  assert.ok(manifest.capacity >= manifest.min_players && manifest.capacity <= 16);
  assert.ok(manifest.player.layout && manifest.player.room_start);
  const bytes = read('dist/game.js');
  const bundle = bytes.toString('utf8');
  assert.ok(bytes.length <= 1_500_000 && Buffer.byteLength(JSON.stringify({ bundle })) <= 2_000_000);
  assert.doesNotMatch(
    bundle,
    /\b(?:WebSocket|RTCPeerConnection|MediaRecorder|createPlatform|ONVO_ACCESS_TOKEN|ONVO_ENDPOINT)\b|\/v3\/play\/|wss?:\/\//i,
  );
  // Parse the entry point without executing the game outside ONVO's sandbox.
  new Script(bundle, { filename: id + '/game.js' });
  assert.match(bundle, /\bOnvoGame\s*=/);
  assert.match(bundle, /\bmount\b/);
  const cover = read('dist/cover.jpg');
  assert.ok(cover.length <= 6 * 1024 * 1024 && cover.readUInt16BE() === 0xffd8);
  console.log(id, bytes.length, 'bytes', createHash('sha256').update(bytes).digest('hex'));
}
