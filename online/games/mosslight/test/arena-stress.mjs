// Optional longer simulation. Use "node test/arena-stress.mjs 60" to
// reproduce 60 full rounds with deterministic controls and packet loss.
import assert from 'node:assert/strict';
import { empty, valid } from '../mosslight/island.js';
import { ARENA, HUNT, CLASSIC } from '../mosslight/royale/island-field.js';
import { makeMatch, tick, command, zone } from '../mosslight/royale/match.js';
import { accept, encode, decode, joinSeats } from '../mosslight/royale/room.js';
import { random, delta, distance } from '../mosslight/royale/map.js';
import { eye } from '../mosslight/royale/combat.js';
import { mounted } from '../mosslight/royale/kinetics.js';
import { followBoss } from '../mosslight/royale/controls.js';
import { danger } from '../mosslight/royale/encounter.js';

const rounds = Number(process.argv[2] || 18);
const totals = { ticks: 0, states: 0, largest: [0, 0, 0], shots: 0, finish: [0, 0, 0], seats: 0 };
const ids = Array.from({ length: 8 }, (_, n) => 'r' + n);
function simulate(index) {
  const seed = 41251 + index * 9209;
  const rng = random(seed + 237);
  const mode = [ARENA, HUNT, ARENA, CLASSIC, ARENA, HUNT][index % 6];
  const level = Math.floor(index / 6) % 3;
  const bots = index % 4 !== 2;
  const duos = index % 4 === 0 || index % 4 === 1;
  const roster = ids.slice(0, index % 3 === 0 ? 8 : bots ? 2 + (index % 4) : 4 + (index % 5));
  const save = {
    ...empty(),
    bonds: index % 8,
    blocks: [
      [-2, 11, 0, 0],
      [-2, 11, 1, 1],
      [-3, 11, 0, 0],
      [-1, 11, 0, 2],
    ],
  };
  assert.ok(valid(save));
  const s = makeMatch(seed, roster, duos, bots, level, mode, save);
  s.history = [];
  const controls = Array.from({ length: 12 }, () => ({ press: 0, seq: 0 }));
  let guest,
    lastTime = 0;
  let previousRadius = Number.MAX_VALUE;
  for (let n = 0; n < 9800 && s.winner === null; n++) {
    if (n === 572 && roster.length >= 3) {
      roster.pop();
      joinSeats(s, { players: roster, seats: roster });
      totals.seats++;
    }
    if (n === 646 && (s.bots || mode === HUNT) && roster.length < 8) {
      roster.push('new');
      joinSeats(s, { players: roster, seats: roster });
      totals.seats++;
    }
    if (n % 4 === 0)
      for (const p of s.players) {
        if (!p.id || p.bot || !p.hp) continue;
        const ctl = controls[p.index],
          i = p.control;
        const rival = s.players
          .filter((q) => q.hp && q.team !== p.team)
          .sort((a, b) => distance(a, p) - distance(b, p))[0];
        const aimAtBoss = !!(s.boss?.hp && (mode === HUNT || p.index % 3 === 1));
        let yaw = i.yaw,
          pitch = i.pitch;
        if (aimAtBoss) {
          const copy = { ...i };
          followBoss(s, p, copy, 0.1);
          yaw = copy.yaw;
          pitch = copy.pitch;
        } else if (rival) {
          yaw = Math.atan2(rival.x - p.x, p.z - rival.z);
          pitch = Math.atan2(rival.y + eye(rival) - 0.22 - p.y - eye(p), distance(p, rival));
        }
        const risk = s.field.island && danger(s, p);
        const firing = rng() > (aimAtBoss ? 0.04 : 0.36);
        const flags =
          (rng() < 0.4 ? 1 : 0) +
          (rng() < 0.1 ? 2 : 0) +
          (rng() < 0.57 ? 4 : 0) +
          8 +
          (firing ? 16 : 0) +
          (rng() < 0.5 ? 32 : 0) +
          (rng() < 0.3 ? 64 : 0) +
          (rng() < 0.17 ? 128 : 0);
        if (firing && !i.fire) ctl.press = ++ctl.seq;
        let cmd = -1;
        if (p.bonds && !mounted(p) && p.rest <= 0 && rng() < 0.3) cmd = 11;
        else if (n === 156 || rng() < 0.015) cmd = 2;
        else if (rng() < 0.15) cmd = [0, 1, 5, 6, 7, 8, 9, 10, 12, 13][Math.floor(rng() * 10)];
        const list = cmd < 0 ? [] : [[++ctl.seq, cmd, cmd === 2 ? yaw : 12, cmd === 2 ? pitch : -13]];
        const x = risk ? 1 : Math.sin(0.034 * n + p.index),
          z = mode === HUNT ? 0 : Math.cos(0.028 * n - p.index);
        const row = [
          s.seed,
          x,
          z,
          delta(yaw, 0),
          Math.max(-1.32, Math.min(1.31, pitch)),
          flags,
          ctl.press,
          list,
          ++ctl.seq,
          Math.max(0, Math.round((s.time - rng() * 0.13) * 100)),
        ];
        if (rng() > 0.08) accept(s, p.id, row);
        if (rng() < 0.22) accept(s, p.id, row);
        if (n === 432) command(s, p, 'pin', p.index * 2, 4);
      }
    tick(s, 0.025);
    totals.ticks++;
    for (const p of s.players) {
      assert.ok(Number.isFinite(p.x + p.y + p.z + p.vx + p.vy + p.vz + p.yaw + p.pitch + p.hp + p.damage));
      assert.ok(p.hp >= 0 && p.hp <= 100 && p.armor >= 0 && p.armor <= 75);
      assert.ok(p.frag >= 0 && p.med >= 0);
      if (mounted(p)) assert.ok(p.wingHP > 0 && p.bonds & (1 << p.mount));
    }
    if (n % 8 === 0 || s.winner !== null) {
      assert.ok(s.time >= lastTime);
      lastTime = s.time;
      const r = zone(s).r;
      assert.ok(r <= previousRadius + 0.0001);
      previousRadius = r;
      const wire = encode(s, roster);
      const bytes = Buffer.byteLength(JSON.stringify(wire));
      totals.largest[mode] = Math.max(totals.largest[mode], bytes);
      assert.ok(bytes <= 2048, 'Room frame of ' + bytes + ' bytes');
      guest = decode(guest, wire, roster, save);
      assert.ok(guest, 'Round ' + index + ' tick ' + n + ' failed to decode');
      totals.states++;
      for (const [j, p] of s.players.entries()) {
        const q = guest.players[j];
        assert.equal(q.hp, p.hp);
        assert.equal(q.armor, p.armor);
        assert.equal(q.damage, p.damage);
        assert.deepEqual(q.bag, p.bag);
        assert.equal(q.shots, p.shots);
      }
    }
  }
  assert.notEqual(s.winner, null);
  assert.equal(guest.winner, s.winner);
  totals.finish[mode]++;
  totals.shots += s.players.reduce((n, p) => p.shots + n, 0);
}

for (let n = 0; n < rounds; n++) {
  try {
    simulate(n);
  } catch (e) {
    console.error('Round', n, 'seed', 41251 + n * 9209, totals);
    throw e;
  }
  if ((n + 1) % 12 === 0) console.log(n + 1, JSON.stringify(totals));
}
console.log('Complete', JSON.stringify(totals));
