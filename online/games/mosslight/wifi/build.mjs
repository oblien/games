import { build } from 'esbuild';
import { copyFile, writeFile, mkdir } from 'node:fs/promises';
const dir = 'dist/wifi/';
await mkdir(dir, { recursive: true });
await build({
  entryPoints: ['wifi/server.cjs'],
  outfile: dir + 'server.cjs',
  format: 'cjs',
  platform: 'node',
  bundle: true,
  target: 'node22',
  external: ['bufferutil', 'utf-8-validate'],
});
for (const f of ['index.html', 'play.js']) await copyFile('wifi/' + f, dir + f);
await copyFile('dist/game.js', dir + 'game.js');
await copyFile('node_modules/ws/LICENSE', dir + 'WebSocket-LICENSE.txt');
await writeFile(dir + 'Play.cmd', '@echo off\r\ncd /d "%~dp0"\r\nnode server.cjs\r\npause\r\n');
await writeFile(dir + 'Play.command', '#!/bin/sh\ncd "$(dirname "$0")"\nnode server.cjs\n', {
  mode: 0o755,
});
await copyFile('wifi/PLAY.txt', dir + 'PLAY.txt');
