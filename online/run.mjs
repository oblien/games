// npm run setup | build | test | check [-- id ...]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
import { listings } from './listings.mjs';

const [task, ...only] = process.argv.slice(2);
if (!['ci', 'build', 'test', 'check'].includes(task)) throw Error('Expected ci, build, test or check');
const root = fileURLToPath(new URL('./games/', import.meta.url));
const all = listings();
for (const id of only) if (!all.some((x) => x.id === id || x.folder === id)) throw Error('Unknown game ' + id);
const chosen = all.filter((x) => !only.length || only.includes(x.id) || only.includes(x.folder));
const npm = (cwd, ...args) =>
  process.env.npm_execpath
    ? execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, stdio: 'inherit' })
    : execFileSync('npm', args, { cwd, stdio: 'inherit' });

if (task === 'test' && !only.length)
  execFileSync(process.execPath, ['--test', 'shared/test/'], { cwd: join(root, '..'), stdio: 'inherit' });
// Shared packages live next to this file. Games with a lockfile of their own keep it.
if (task === 'ci') npm(join(root, '..'), 'ci');
for (const folder of new Set(chosen.map((x) => x.folder))) {
  if (task === 'ci') {
    if (existsSync(join(root, folder, 'package-lock.json'))) npm(join(root, folder), 'ci');
  } else if (task !== 'check') npm(join(root, folder), 'run', task);
}
if (task === 'build' || task === 'check')
  for (const { id, dir, manifest, dist } of chosen) {
    assert.equal(manifest.game, id, 'The ID in the manifest must match the folder and variant');
    assert.equal(manifest.online, true);
    assert.ok(manifest.min_players >= 1 && manifest.capacity >= manifest.min_players && manifest.capacity <= 16);
    assert.ok(manifest.title && manifest.description && manifest.category);
    assert.ok(manifest.player.layout && manifest.player.room_start);
    const site = join(dir, dist, 'site');
    const files = existsSync(join(site, 'index.html'))
      ? readdirSync(site, { recursive: true, withFileTypes: true })
          .filter((e) => e.isFile())
          .map((e) => join(e.parentPath, e.name))
      : [join(dir, dist, 'game.js')];
    const base = files.length > 1 || files[0].endsWith('index.html') ? site : join(dir, dist);
    const size = files.reduce((sum, f) => sum + statSync(f).size, 0);
    assert.ok(files.length <= 256, 'ONVO accepts 256 files');
    assert.ok(size > 0 && size <= 250 * 1024 * 1024, 'ONVO accepts 250 MiB');
    const digest = createHash('sha256');
    for (const file of files.sort()) {
      const bytes = readFileSync(file);
      digest.update(relative(base, file)).update('\0').update(bytes);
      if (!/\.m?js$/.test(file)) continue;
      const code = bytes.toString('utf8');
      assert.doesNotMatch(
        code,
        /\b(?:WebSocket|RTCPeerConnection|MediaRecorder|createPlatform|ONVO_ACCESS_TOKEN|ONVO_ENDPOINT)\b|\/v3\/play\/|wss?:\/\//i,
        relative(root, file),
      );
      // Parse without executing the game outside ONVO's sandbox.
      if (file.endsWith('game.js')) {
        new Script(code, { filename: id + '/game.js' });
        assert.match(code, /\bOnvoGame\s*=/);
        assert.match(code, /\bmount\b/);
      }
    }
    const cover = readFileSync(join(dir, dist, 'cover.jpg'));
    assert.ok(cover.length <= 6 * 1024 * 1024 && cover.readUInt16BE() === 0xffd8, id + ' needs a JPEG cover');
    console.log(id, files.length, 'files', size, 'bytes', digest.digest('hex'));
  }
