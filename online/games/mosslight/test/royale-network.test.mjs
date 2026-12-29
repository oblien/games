import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { WebSocket } from 'ws';
import { makeMatch } from '../mosslight/royale/match.js';
import { decode, encode } from '../mosslight/royale/room.js';

test(
  'Local server handles eight participants, room capacity, host authority and departures',
  { timeout: 10000 },
  async (t) => {
    const processHost = spawn(process.execPath, ['wifi/server.cjs'], {
      env: { ...process.env, MOSSLIGHT_LOCAL: '1', PORT: '0' },
    });
    const users = [];
    t.after(() => {
      for (const socket of users) socket.terminate();
      processHost.kill();
    });
    const [buf] = await once(processHost.stdout, 'data');
    const base = buf.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
    const send = (ws, op, args = {}) => ws.send(JSON.stringify({ op, ...args }));
    const message = async (ws) => JSON.parse((await once(ws, 'message'))[0]);
    const connect = async (code) => {
      const socket = new WebSocket(base.replace('http', 'ws') + '/play', { origin: base });
      users.push(socket);
      await once(socket, 'open');
      send(socket, 'join', { code, name: 'Ranger ' + users.length });
      return message(socket);
    };
    const first = await connect('');
    assert.equal(first.base, base);
    assert.match(first.self, /^[a-f0-9]{20}$/);
    const host = users[0];
    for (let i = 1; i < 8; i++) {
      const guest = await connect(first.code);
      assert.equal(guest.users.length, i + 1);
      assert.equal(guest.users[0][0], first.self);
    }
    const rejected = await connect(first.code);
    assert.equal(rejected.op, 'error');
    assert.match(rejected.message, /full/);

    const peers = users.slice(1, 8);
    // A harmless host broadcast follows a guest's attempt to set a match result.
    // Other peers may only see the legitimate host broadcast.
    const seen = peers.map((ws) => message(ws));
    send(peers[0], 'sync', { key: 'br.state', data: ['invalid'] });
    const inputMessage = message(host);
    send(peers[0], 'sync', { key: 'br.input', data: [1, 0] });
    const input = await inputMessage;
    assert.equal(input.key, 'br.input');
    const roster = Array.from({ length: 8 }, (_, i) => 'player' + i);
    const state = makeMatch(270123, roster, true, true);
    send(host, 'sync', { key: 'br.state', data: encode(state, roster) });
    for (const packet of await Promise.all(seen)) {
      assert.equal(packet.from, first.self);
      assert.equal(packet.key, 'br.state');
      assert.equal(decode(null, packet.data, roster).players.filter((p) => !p.bot).length, 8);
    }
    const saved = [host, ...peers].map(message);
    send(host, 'save', { data: { picked: [1] } });
    for (const packet of await Promise.all(saved)) {
      assert.equal(packet.version, 1);
      assert.deepEqual(packet.data, { picked: [1] });
    }
    const handoff = message(peers[0]);
    send(host, 'leave');
    const changed = await handoff;
    assert.equal(changed.users.length, 7);
    assert.deepEqual(changed.data, { picked: [1] });
    assert.equal(changed.self, changed.users[0][0]);
    const newcomer = await connect(first.code);
    assert.equal(newcomer.users.length, 8);
  },
);
