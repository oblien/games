// Tools for the online tests: several devices play one battle, each with its own Room, over
// a pretend ONVO room and with a clock of their own.
import assert from 'node:assert/strict';
import { Room } from '../assets/room.js';
import { checkOf } from '../assets/online.js';
import { pack } from '../assets/save.js';
import { homeOf, near, playing } from '../assets/field.js';
import { Clock, PretendRoom } from '../onvo/pretend.mjs';

// The real packing needs real time. It has a test of its own.
export const zipper = globalThis.CompressionStream;
globalThis.CompressionStream = undefined;

// The same "accidents" in every run.
export const dice = (seed) => () => (((seed = (seed * 48271) % 2147483647) - 1) / 2147483646);

export class Device {
  notes = [];
  news = []; // who has come and gone
  asleep = false; // draws no pictures
  stuck = false; // and does nothing else either, like a page that is busy loading
  constructor(world, game, handlers) {
    (Object.assign(this, { world, game, stop: [] }), (this.wrong = []));
    const { clock } = world;
    const view = {
      enter: () => this.notes.push('enter'),
      draw() {},
      battle: (b) => (this.notes.push('battle'), b.arrived.then(() => clock.after(this.slow ?? 300, () => b.show()))),
      closed: () => this.notes.push('closed'),
      left: (b, why) => (this.notes.push('left'), (this.rest = b), (this.why = why)),
      wrong: (text) => this.wrong.push(text),
      swapped: () => this.notes.push('swapped'),
      came: (name) => this.news.push('+' + name),
      went: (name) => this.news.push('-' + name),
    };
    this.room = new Room(game, view, { now: clock.now, wait: clock.wait, clock: (beat, ms) => (this.stop.push(clock.every(ms, () => this.stuck || beat())), () => this.stop.forEach((f) => f())) });
    handlers.event = (from, data) => this.room.event(from, data);
    handlers.change = () => this.room.look();
    this.room.look();
  }
  get seat() {
    return this.game.snapshot.self;
  }
  get b() {
    return this.room.battle;
  }
  frame(dt) {
    if (this.asleep) return;
    this.b?.play(dt);
    if (this.b?.state) this.b.state.events.length = 0;
  }
  give(order) {
    const bad = this.b.refuse(order);
    return bad || this.b.give(order);
  }
}
export function world({ delay = 40, jitter = 60, ...more } = {}) {
  const clock = new Clock(),
    luck = dice(11),
    room = new PretendRoom({ now: clock.now, after: clock.after, delay: () => delay + luck() * jitter, ...more }),
    w = { clock, room, devices: [] };
  w.add = (owner, options) => {
    const handlers = {},
      d = new Device(w, room.join({ owner, handlers, ...options }), handlers);
    return (w.devices.push(d), d);
  };
  // The page is loaded again: the old one is gone at once.
  w.again = (d, same) => {
    d.stop.forEach((f) => f());
    const handlers = {};
    w.devices[w.devices.indexOf(d)] = d.next = new Device(w, room.reload(d.seat, { same, handlers }), handlers);
    return d.next;
  };
  let frames = 0;
  w.run = (seconds, each = () => {}) =>
    clock.run(seconds * 1000, () => {
      if (++frames % 3 === 0) for (const d of w.devices) d.frame(0.03);
      each();
    });
  return w;
}
// People who press things all the time.
export function busy(d, luck) {
  const b = d.b,
    s = b?.state,
    me = b?.me;
  if (!s || b.over || me === undefined || !playing(s, me) || luck() > 0.02) return;
  const mine = s.entities.filter((e) => e.team === me && e.hp > 0),
    any = (list) => list[Math.floor(luck() * list.length)],
    workers = mine.filter((e) => e.kind === 'worker'),
    army = mine.filter((e) => ['soldier', 'spitter', 'guardian'].includes(e.kind)),
    spot = (x, z) => near(s, me, x + luck() * 14, z + luck() * 14);
  const all = [
    () => ({ type: 'produce', id: mine.find((e) => e.kind === 'nest')?.id, kind: 'worker' }),
    () => ({ type: 'produce', id: mine.find((e) => e.kind === 'barracks')?.id, kind: any(['soldier', 'spitter']) }),
    () => ({ type: 'build', ids: [any(workers)?.id], kind: any(['farm', 'nursery', 'tower']), point: spot(14, 60) }),
    () => ({ type: 'attackMove', ids: army.map((e) => e.id), point: homeOf(s, any(s.sides.map((_, i) => i).filter((i) => i !== me))) }),
    () => ({ type: 'order', ids: army.slice(0, 4).map((e) => e.id), point: spot(30, 50) }),
    () => ({ type: 'order', ids: workers.slice(0, 3).map((e) => e.id), point: spot(20, 60), target: any(s.entities.filter((e) => e.kind === 'leaf'))?.id }),
    () => ({ type: 'stop', ids: army.map((e) => e.id) }),
  ];
  const order = any(all)();
  if (order.id === undefined && order.ids?.[0] === undefined) return;
  d.orders = (d.orders ?? 0) + (d.give(order) ? 0 : 1);
}
// Lets everyone finish the same turn and compares the whole battle.
export async function same(w, devices = w.devices) {
  const host = devices.find((d) => d.b.leads);
  host.b.sealing = false;
  await w.run(4);
  const [a, ...rest] = devices.map((d) => ({ turn: d.b.turn, check: checkOf(d.b.state), all: JSON.stringify(pack({ ...d.b.state, events: [] })) }));
  for (const b of rest) {
    assert.equal(b.turn, a.turn, 'the same turn');
    assert.equal(b.check, a.check, 'the same number');
    assert.equal(b.all, a.all, 'the same battle');
  }
  host.b.sealing = true;
  return a;
}
export async function meet(w, owners, table = {}) {
  const devices = owners.map((o) => w.add(o));
  await w.run(0.5);
  devices[0].room.set(table);
  await w.run(0.5);
  devices[0].room.start();
  await w.run(2);
  return devices;
}
