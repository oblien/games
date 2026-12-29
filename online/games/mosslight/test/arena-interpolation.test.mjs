import { firingLane } from './arena-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { presentation, physicsStep } from '../mosslight/royale/interpolation.js';
import { session, encode } from '../mosslight/royale/room.js';
import { ARENA, HUNT } from '../mosslight/royale/island-field.js';
import { makeMatch, command, tick } from '../mosslight/royale/match.js';
import { delta } from '../mosslight/royale/map.js';

const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, x + ' != ' + y);
function simulated(online) {
  const snapshot = { online, connected: true, host: 'me', self: 'me', players: ['me'], seats: ['me'] };
  const room = session({ snapshot, sync() {} }, () => {});
  room.settings.mode = HUNT;
  room.launch();
  return room;
}

test('Walking on a 30–240 Hz screen advances every frame while the same 40 Hz simulation runs', () => {
  let end;
  for (const online of [true, false]) {
    for (const hz of [30, 60, 90, 120, 144, 240]) {
      const room = simulated(online);
      const input = { yaw: 0, pitch: 0, x: 0, z: 1, fire: false };
      let position = room.local().z;
      let min = Infinity,
        max = 0;
      for (let n = 1; n <= hz; n++) {
        room.update(1 / hz, n / hz, input);
        const camera = room.picture().players[0];
        const speed = (position - camera.z) * hz;
        if (n > hz * 0.45) {
          min = Math.min(min, speed);
          max = Math.max(max, speed);
        }
        position = camera.z;
      }
      assert.ok(min > 4 && max - min < 0.1, 'speed ' + min + ' to ' + max + ' at ' + hz + ' fps');
      end ??= position;
      close(end, position);
      const frozen = position;
      if (!online) {
        room.pause(true);
        room.update(0.18, 1.18, input);
        close(room.picture().players[0].z, frozen);
      }
    }
  }
});

test('Aiming across the angle seam takes the short path. A new life or seat snaps to its own pose', () => {
  const s = makeMatch(93, ['a', 'b'], false, false, 1, ARENA);
  const draw = presentation(s);
  const p = s.players[1];
  p.yaw = Math.PI - 0.05;
  draw.beforeStep();
  p.x += 0.1;
  p.yaw = -Math.PI + 0.05;
  const prev = draw.at(physicsStep / 2).players[1];
  close(prev.x, p.x - 0.05);
  close(delta(prev.yaw, Math.PI), 0);
  for (const prop of [{ life: 1 }, { id: 'c' }, { mount: 0 }, { hp: 0 }, { hp: 55 }]) {
    draw.beforeStep();
    p.x += 0.3;
    Object.assign(p, prop);
    close(draw.at(0.01).players[1].x, p.x);
  }
  draw.beforeStep();
  p.z += 14;
  close(draw.at(0.01).players[1].z, p.z);
  draw.beforeStep();
  p.y += 0.4;
  s.winner = 1;
  close(draw.at(0).players[1].y, p.y);
});

test('Rendering cannot move the body used for collision, duplicate a shot or delay the magazine', () => {
  const seats = ['a', 'b'];
  const s = makeMatch(104, seats, false, false, 1, ARENA);
  const draw = presentation(s);
  firingLane(s);
  const p = s.players[0];
  p.control.fire = true;
  p.control.aim = true;
  p.control.z = 1;
  draw.beforeStep();
  tick(s, physicsStep);
  const packet = encode(s, seats);
  for (let i = 0; i < 32; i++) {
    const image = draw.at((i * physicsStep) / 32).players[0];
    assert.equal(image.shots, 1);
    assert.equal(image.bag[0].ammo, 29);
    if (!i) image.renderShots = image.shots;
    assert.equal(image.renderShots, 1);
    assert.equal(p.renderShots, undefined);
    assert.ok(image.z > p.z);
    assert.deepEqual(encode(s, seats), packet);
  }
  p.control.fire = false;
  for (let i = 0; i < 12; i++) tick(s, physicsStep);
  command(s, p, 'frag', 0, 0.12);
  draw.beforeStep();
  const g = s.grenades[0],
    z = g.z;
  tick(s, physicsStep);
  close(draw.at(physicsStep / 2).grenades[0].z, (g.z + z) * 0.5);
  s.grenades.length = 0;
  assert.equal(draw.at(0.012).grenades.length, 0);
});
