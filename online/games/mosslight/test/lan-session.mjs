// Real local transport for a full roster and the touch rescue test. Each
// participant runs a separate copy of the game's room state machine.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { session } from '../mosslight/royale/room.js';
import { input } from '../mosslight/royale/match.js';
import { empty } from '../mosslight/island.js';

export async function until(fn, description, timeout = 9000) {
  const expires = performance.now() + timeout;
  while (!fn()) {
    if (performance.now() >= expires) throw Error('Timed out waiting for ' + description);
    await delay(12);
  }
}

export async function server(compiled = false) {
  const url = compiled ? '../dist/wifi/server.cjs' : '../wifi/server.cjs';
  const proc = spawn(process.execPath, [fileURLToPath(new URL(url, import.meta.url))], {
    env: { ...process.env, MOSSLIGHT_LOCAL: '1', PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const guests = [];
  let output = '';
  proc.stdout.on('data', (chunk) => (output += chunk));
  async function close() {
    for (const ws of guests) ws.terminate();
    if (proc.exitCode === null) {
      const ended = once(proc, 'exit');
      proc.kill();
      await ended;
    }
  }
  try {
    await until(
      () => output.includes('http://127.0.0.1:') || proc.exitCode !== null,
      'the local test server',
    );
    const origin = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    if (!origin) throw Error('The local server did not start');
    let code = '';
    async function join(name = 'Ranger') {
      const ws = new WebSocket(origin.replace('http:', 'ws:') + '/play', { origin });
      guests.push(ws);
      await once(ws, 'open');
      const send = (data) => ws.send(JSON.stringify(data));
      const game = {
        snapshot: { online: false },
        sync(key, data) {
          send({ op: 'sync', key, data });
        },
      };
      const room = session(game, () => {});
      const stats = { frames: 0, bytes: 0 };
      ws.on('message', (raw) => {
        const m = JSON.parse(raw);
        if (m.op === 'error') stats.error = m.message;
        if (m.op === 'room') {
          const prev = game.snapshot;
          const seats = m.users.map((r) => r[0]);
          code = m.code;
          game.snapshot = {
            online: true,
            connected: true,
            connection: 'connected',
            self: m.self,
            session: code,
            host: seats[0],
            seats,
            players: seats,
            data: m.data,
            version: m.version,
          };
          room.change(prev);
        }
        if (m.op === 'sync') {
          room.sync(m.from, m.key, m.data);
          if (m.key === 'br.state') {
            stats.frames++;
            stats.bytes = Math.max(stats.bytes, Buffer.byteLength(JSON.stringify(m.data)));
          }
        }
      });
      send({ op: 'join', code, name, data: code ? null : empty() });
      await until(() => game.snapshot.online || stats.error, 'room membership');
      let now = 0;
      const update = (dt = 0.1, keys = {}) => room.update(dt, (now += 1), { ...input(), ...keys });
      return { ws, room, stats, game, update };
    }
    return {
      origin,
      join,
      close,
      get invite() {
        return origin + '/?join=' + code;
      },
    };
  } catch (error) {
    await close();
    throw error;
  }
}
