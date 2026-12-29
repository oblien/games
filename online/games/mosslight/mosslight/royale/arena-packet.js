// An island frame is a single replaceable sync message. A full roster, boss,
// 14 walls, 8 springs, 8 grenades, loot and pings still fit under 2048 bytes.
// A new guest needs only this frame plus the room's existing island save.
import { delta } from './map.js';
import { wall, HUNT, ARENA } from './island-field.js';
import { mapCenter } from './deployment.js';

const names = [
  'out',
  'hit',
  'drop',
  'blast',
  'get',
  'fall',
  'build',
  'blocked',
  'break',
  'warn',
  'slain',
  'spawn',
  'cast',
  'bond',
  'impact',
  'chain',
  'revive',
  'slash',
];
const check = (v) => {
  if (!v) throw new RangeError('Bad arena frame');
};
export function packArena(s, packet) {
  const [seed, duo, bots, level, t, winner, rows, bits, boxes, gren, pins, events] = packet;
  const bytes = new Uint8Array(1490);
  const view = new DataView(bytes.buffer);
  let at = 0;
  const byte = (v) => view.setUint8(at++, Math.round(v)),
    short = (v) => {
      view.setUint16(at, Math.round(v), true);
      at += 2;
    };
  // Signed centimetres span 655.36 m. Moving the origin to the centre of
  // the chart preserves the far north without making any packet larger.
  const bias = s.mode === ARENA ? mapCenter * 100 : 0;
  const pos = (v) => short(Math.max(-32768, Math.min(32767, v * 100)));
  const north = (z) => pos(z - bias / 100);
  const angle = (v) => short((Math.abs(v) > 3.142 ? delta(v, 0) : v) * 1000);
  byte(rows.length);
  for (const [i, row] of rows.entries()) {
    const p = s.players[i];
    byte(row[0] + 2);
    for (let n = 1; n <= 5; n++) short(row[n] - (n === 3 ? bias : 0));
    for (let n = 6; n <= 10; n++) byte(row[n]);
    short(row[11]);
    short(row[12]);
    short(row[13]);
    byte(row[14]);
    for (const g of p.bag) {
      byte(g.id);
      byte(g.ammo);
      short(g.stock);
    }
    short(row[17]);
    for (const k of ['vx', 'vy', 'vz']) pos(p[k]);
    byte(p.bonds | (p.element << 3) | ((p.mount + 1) << 5));
    byte(p.wingHP);
    byte(p.energy);
    byte(
      +!!p.glide +
        2 * !!p.swim +
        4 * !!p.autoGlide +
        8 * (p.earned || 0) +
        64 * !!p.heldCrouch +
        128 * !!p.rescuing,
    );
    byte(Math.max(0, (p.rescueUntil || 0) - s.time) * 10);
    byte(128 * !!p.climbed + (p.mantle || 0) * 100);
    byte((p.slideWait || 0) * 100);
    byte((p.springWait || 0) * 100);
    byte(127 + 200 * (p.bank || 0));
    byte(p.slide * 100);
    byte(p.chill * 100);
    byte(p.flight * 10);
    byte(p.rest * 10);
    byte(p.dash * 100);
    byte(p.dashWait * 100);
    byte(Math.min(255, (p.altitude || 0) * (bias ? 4 : 8)));
    byte(p.buildWait * 100);
    byte(p.cool * 100);
    byte(p.heat * 100);
    byte((p.attacker ?? -1) + 1);
    byte((p.cause ?? 0) + 16);
    byte((p.cut || 0) * 100);
    if (p.lastImpact) {
      byte(1);
      pos(p.lastImpact.x);
      pos(p.lastImpact.y);
      north(p.lastImpact.z);
    } else byte(0);
  }
  for (const [k, list] of [bits, boxes, gren, pins].entries()) {
    byte(list.length);
    for (const entry of list) {
      if (k === 0) short(entry);
      else for (let j = 0; j < entry.length; j++) short(entry[j] - (j === (k === 1 ? 1 : 2) ? bias : 0));
    }
  }
  byte(events.length);
  for (const [seq, type, ...args] of events) {
    short(seq);
    byte(names.indexOf(type));
    byte(args.length);
    for (const n of args) short(n);
  }
  byte(s.rewards);
  byte(s.cleared);
  byte(s.field.crates.length);
  for (const c of s.field.crates) byte(c.hp);
  byte(s.field.walls.length);
  for (const a of s.field.walls) {
    pos(a.x);
    north(a.z);
    byte(a.axis);
    byte(a.owner);
    pos(a.born);
    byte(a.hp);
  }
  byte(s.field.blooms.length);
  for (const a of s.field.blooms) {
    pos(a.x);
    pos(a.y);
    north(a.z);
    byte(a.owner);
    pos(a.born);
  }
  const b = s.boss;
  byte(b ? 1 : 0);
  if (b) {
    byte(b.id);
    short(b.hp);
    short(b.maxHP);
    pos(b.x);
    pos(b.y);
    north(b.z);
    angle(b.yaw);
    pos(b.bank);
    pos(b.vy);
    pos(b.wingSpeed);
    pos(b.born);
    pos(b.died || 0);
    pos(b.next);
    short(b.flinch * 100);
    byte(b.target);
    byte(b.enraged ? 1 : 0);
    const a = b.attack;
    byte(a ? 1 : 0);
    if (a) {
      pos(a.x);
      pos(a.y);
      north(a.z);
      angle(a.angle);
      pos(a.r);
      pos(a.at);
      byte(+a.hit + 2 * a.fury);
    }
  }
  return [seed, duo, bots, level, t, winner, s.mode, btoa(String.fromCharCode(...bytes.subarray(0, at)))];
}
export function unpackArena(frame) {
  try {
    check(
      frame.length === 8 &&
        [0, 1].includes(frame[6]) &&
        typeof frame[7] === 'string' &&
        frame[7].length <= 1988,
    );
    const mode = frame[6];
    const raw = Uint8Array.from(atob(frame[7]), (c) => c.charCodeAt(0));
    const data = new DataView(raw.buffer);
    let at = 0;
    const byte = () => data.getUint8(at++);
    const short = () => {
      const v = data.getUint16(at, true);
      at += 2;
      return v;
    };
    const int = () => {
      const v = data.getInt16(at, true);
      at += 2;
      return v;
    };
    const bias = mode === ARENA ? mapCenter * 100 : 0;
    const pos = () => int() / 100;
    const north = () => (int() + bias) / 100;
    const list = (limit, read) => {
      const count = byte();
      check(count <= limit);
      return Array.from({ length: count }, read);
    };
    const extra = [];
    const rows = list(12, () => {
      const row = [
        byte() - 2,
        int(),
        int(),
        int() + bias,
        int(),
        int(),
        byte(),
        byte(),
        byte(),
        byte(),
        byte(),
        short(),
        short(),
        short(),
        byte(),
      ];
      for (let k = 0; k < 2; k++) {
        const id = byte(),
          ammo = byte(),
          reserve = short();
        check(id < 6 && ammo <= 36 && reserve <= 260);
        row.push(id * 100000 + ammo * 1000 + reserve);
      }
      row.push(short());
      const vx = pos(),
        vy = pos(),
        vz = pos(),
        bits = byte(),
        wingHP = byte(),
        energy = byte(),
        state = byte();
      const rescueTime = byte(),
        climb = byte();
      const p = {
        vx,
        vy,
        vz,
        bonds: bits & 7,
        element: (bits >> 3) & 3,
        mount: (bits >> 5) - 1,
        wingHP,
        energy,
        glide: !!(state & 1),
        swim: !!(state & 2),
        autoGlide: !!(state & 4),
        earned: (state >> 3) & 7,
        heldCrouch: !!(state & 64),
        rescuing: !!(state & 128),
        rescueUntil: rescueTime ? frame[4] / 100 + rescueTime / 10 : 0,
        mantle: (climb & 127) / 100,
        climbed: !!(climb & 128),
        slideWait: byte() / 100,
        springWait: byte() / 100,
        bank: (byte() - 127) / 200,
        slide: byte() / 100,
        chill: byte() / 100,
        flight: byte() / 10,
        rest: byte() / 10,
        dash: byte() / 100,
        dashWait: byte() / 100,
        altitude: byte() / (bias ? 4 : 8),
        buildWait: byte() / 100,
        cool: byte() / 100,
        heat: byte() / 100,
        attacker: byte() - 1,
        cause: byte() - 16,
        cut: byte() / 100,
      };
      check(p.mount < 3 && p.element < 3 && energy <= 100 && wingHP <= 95 && row[0] < 8 && row[7] <= 75);
      check(p.mount < 0 || (p.mount === p.element && p.bonds & (1 << p.mount)));
      check(
        p.cause >= -6 && p.cause <= 9 && p.cut <= 0.6 && p.attacker < 12 && p.rest <= 17 && p.flight <= 14,
      );
      if (byte()) p.lastImpact = { x: pos(), y: pos(), z: north(), len: 0 };
      extra.push(p);
      return row;
    });
    const bits = list(12, short),
      boxes = list(12, () => [int(), int() + bias, int()]),
      gren = list(8, () => [int(), int(), int() + bias, short(), short()]),
      pins = list(12, () => [short(), int(), int() + bias, short()]);
    const events = list(7, () => {
      const seq = short(),
        name = names[byte()];
      check(name);
      return [seq, name, ...list(4, int)];
    });
    const rewards = byte(),
      cleared = byte();
    const crates = list(16, byte);
    const walls = list(14, () => wall(pos(), north(), byte(), byte(), pos(), byte()));
    const blooms = list(8, () => ({ x: pos(), y: pos(), z: north(), owner: byte(), born: pos() }));
    check(walls.every((w) => w.axis < 16 && w.owner < rows.length));
    check(blooms.every((b) => b.owner < rows.length));
    let boss = null;
    if (byte()) {
      boss = {
        boss: true,
        index: 12,
        team: -1,
        id: byte(),
        hp: short(),
        maxHP: short(),
        x: pos(),
        y: pos(),
        z: north(),
        yaw: int() / 1000,
        bank: pos(),
        vy: pos(),
        wingSpeed: pos(),
        born: pos(),
        died: pos(),
        next: pos(),
        flinch: pos(),
        target: byte(),
        enraged: !!byte(),
        flying: true,
        scale: mode === HUNT ? 1.43 : 1.18,
      };
      check(boss.id < 3 && boss.maxHP > 0 && boss.hp <= boss.maxHP && boss.target < rows.length);
      if (byte()) {
        const a = (boss.attack = {
          x: pos(),
          y: pos(),
          z: north(),
          angle: int() / 1000,
          r: pos(),
          at: pos(),
        });
        const flag = byte();
        a.hit = !!(flag & 1);
        a.fury = !!(flag & 2);
      }
    }
    check(at === raw.length && rewards <= 7 && cleared <= 3 && crates.length === 16);
    check(extra.every((p) => (p.earned & rewards) === p.earned));
    check(mode !== HUNT || (!frame[1] && !frame[2] && rows.length <= 8));
    return {
      packet: [...frame.slice(0, 6), rows, bits, boxes, gren, pins, events],
      mode,
      extra,
      boss,
      rewards,
      cleared,
      walls,
      blooms,
      crates,
    };
  } catch {
    return null;
  }
}
export function applyArenaFrame(s, frame) {
  const { extra, cleared, rewards, boss, walls, blooms, crates } = frame;
  const old = s.boss;
  if (old && boss && old.id === boss.id) {
    // Smooth only the displayed dragon. Hit tests always use its actual pose.
    boss.visual = old.visual;
  }
  Object.assign(s, { cleared, rewards, boss });
  // Collision queries close over the original lists. Update in place so
  // guests predict against the same walls and springs their renderer shows.
  s.field.walls.splice(0, s.field.walls.length, ...walls);
  s.field.blooms.splice(0, s.field.blooms.length, ...blooms);
  crates.forEach((hp, i) => (s.field.crates[i].hp = hp));
  extra.forEach((p, i) => {
    const a = s.players[i];
    Object.assign(a, p);
    if (a.lastImpact)
      a.lastImpact.len = Math.hypot(a.lastImpact.x - a.x, a.lastImpact.y - a.y, a.lastImpact.z - a.z);
  });
}
