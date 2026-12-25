// The puppet show: a store full of life without any rules, for the demo pages of world, people and ui.
// It fills a real Sim object, sends it through encodeFrame like the host does, and fires the same facts. Not in the game package.
//   const demo = createDemo({ map: 'corner-shop', clerks: 4 });   demo.update(dt);   demo.model ...   demo.play('timber')
import { ACT, BTN, CS, FX, HOLD, NS, PHASE, encodeFrame } from '../protocol.js';
import { GOODS, THING } from '../data/goods.js';
import { APRONS, CLERK_COLORS, HATS, NPC } from '../data/people.js';
import { MAP_IDS } from '../data/maps.js';
import { DAYS } from '../data/shift.js';
import { lobby } from '../data/lobby.js';
import { createModel } from '../client/model.js';
import { createSim, loadMap, makeClerk, nextId } from '../sim/state.js';
import { gridPath, slotSpot } from '../sim/layout.js';
import { turnTo } from '../sim/body.js';

const NAMES = ['Mia', 'Noah', 'Ava', 'Finn', 'Lea', 'Max', 'Zoe', 'Ben'];

/** @param {{map?:string, clerks?:number, phase?:string, mode?:string, seed?:number, busy?:boolean}} [options] busy: things go wrong by themselves */
export function createDemo({ map = 'corner-shop', clerks = 4, phase = PHASE.OPEN, mode = 'team', seed = 7, busy = true } = {}) {
  if (map === 'break-room' && phase === PHASE.OPEN) phase = PHASE.BREAK;
  const S = createSim(seed), model = createModel(), rng = S.rng;
  for (let i = 0; i < clerks; i++) S.clerks.push(makeClerk(i, 'seat-' + i, { bot: i >= 2, team: mode === 'rival' ? i % 2 : 0, apron: APRONS[i % APRONS.length].id }));
  loadMap(S, map, { stock: 8 });
  const spots = [...S.layout.racks.flatMap((r) => r.stands.slice(0, 3)), ...S.layout.tills.map((t) => t.clerk), ...S.layout.spawns];
  const players = S.clerks.map((c) => ({ index: c.id, id: c.seat, name: NAMES[c.id], color: CLERK_COLORS[c.id].color ?? CLERK_COLORS[c.id], isBot: c.bot, ready: true, connected: true }));
  const minds = new Map(), later = [];
  let clock = 1000, sent = 0, trouble = 3, cash = 640, shared = null;

  // The slow part, as the host would share it.
  S.lobby = lobby.init({ time: 0, seats: [], isHost: true });
  S.lobby.opts.mode = mode;
  players.forEach((p, i) => (S.lobby.seats[p.id] = { team: mode === 'rival' ? i % 2 : 0, pick: APRONS[i % 8].id, color: p.color, ready: i !== 1 }));
  players.forEach((p, i) => (S.looks[p.id] = i % HATS.length));
  const day = Math.max(0, DAYS.findIndex((d) => d.map === map));
  Object.assign(S.round, { n: 1, mode, phase, map, day, opensAt: 1000, closesAt: 151000, until: 151000, crew: clerks, stars: [900, 1400, 1900], limit: 6, upgrades: [['sneakers', 'mop'], ['belt']], week: [2, 3].slice(0, day) });
  const say = (name, data = {}, wait = 0) => (wait ? later.push([clock + wait * 1000, name, data]) : model.event(name, data, clock));
  const at = (o) => ({ x: o.x, z: o.z });

  function person(kind, spot) {
    const n = { id: nextId(S, 'npc'), kind, x: spot.x, y: 0, z: spot.z, yaw: rng.range(-3, 3), vx: 0, vz: 0, st: NS.WALK, stT: 0, mood: 5, want: rng.int(1, 6), ask: false, bag: 0 };
    S.npcs.push(n);
    return n;
  }
  function follow(b, dt, speed) {
    let m = minds.get(b);
    if (!m) minds.set(b, (m = { path: null, rest: rng.range(0, 1) }));
    if ((m.rest -= dt) > 0) return false;
    if (!m.path?.length) {
      m.path = gridPath(S.layout, b, m.goal ?? rng.pick(spots)) ?? [];
      m.rest = m.path.length ? 0 : 0.5;
      return false;
    }
    const p = m.path[0], dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), step = Math.min(d, speed * dt);
    if (d > 0.01) (b.x += (dx / d) * step), (b.z += (dz / d) * step), (b.yaw = turnTo(b.yaw, Math.atan2(dx, dz), 12 * dt));
    if (d < 0.12) m.path.shift();
    if (m.path.length) return false;
    m.rest = rng.range(0.4, 1.6);
    return true;
  }
  /** Things that can be shown one by one: demo.play('timber') */
  const show = {
    spill(k = rng.int(0, 4)) {
      const p = rng.pick(spots), s = { id: nextId(S, 'spill'), k, x: p.x, z: p.z, r: 0.7, by: 0 };
      if (S.spills.length > 4) S.spills.shift();
      S.spills.push(s);
      say('break', { by: 0, t: 0, ...at(p) });
      say('spill', { k, by: 0, ...at(p) });
    },
    mopped() {
      const s = S.spills.shift();
      if (s) say('mopped', { k: s.k, by: 1, ...at(s) });
    },
    timber() {
      const i = rng.int(0, S.layout.racks.filter((r) => r.kind === 'shelf').length - 1), r = S.racks[i], spot = S.layout.racks[i];
      if (Math.abs(r.tilt) > 10) return;
      minds.set(r, { fall: 90 * rng.sign() });
      say('creak', { rack: i, ...at(spot) });
      say('timber', { rack: i, by: 0, n: 1, ...at(spot) }, 0.5);
      say('heaved', { rack: i, by: [1, 2], ...at(spot) }, 6);
      later.push([clock + 6000, () => minds.set(r, { fall: 0 })]);
    },
    boss() {
      const n = person(NPC.BOSS, S.layout.office[0] ?? S.layout.spawns[0]), who = S.clerks[0];
      say('boss', { on: 2 });
      later.push([clock + 3500, () => (n.st = NS.POINT, S.point = { who: who.id, x: who.x + 1, z: who.z, p: 0 })]);
      later.push([clock + 4900, () => { S.point = null, n.st = NS.WALK, who.fx |= FX.HEN, who.f = (who.f + 1) & 7; say('blamed', { who: who.id, what: 'spill', n: 3, by: 1, cost: 25, ...at(who) }); }]);
      later.push([clock + 14000, () => { S.npcs.splice(S.npcs.indexOf(n), 1), (who.fx &= ~FX.HEN); say('boss', { on: 0 }); }]);
    },
    thief() {
      const n = person(NPC.THIEF, S.layout.racks[1].stands[0]);
      n.st = NS.STORM;
      minds.set(n, { goal: S.layout.doors[0], rest: 0 });
      say('thief', { npc: n.id, ...at(n) });
      later.push([clock + 4000, () => { n.st = NS.DOWN; say('hit', { by: 1, how: 'item', who: -1, npc: n.id, down: 1, ...at(n) }); say('caught', { npc: n.id, by: 1, how: 'item', ...at(n) }); }]);
      later.push([clock + 7000, () => S.npcs.splice(S.npcs.indexOf(n), 1)]);
    },
    animal(kind = NPC.GOAT) {
      const n = person(kind, S.layout.racks[0].stands[0]);
      say('animal', { npc: n.id, kind, ...at(n) });
      later.push([clock + 12000, () => S.npcs.splice(S.npcs.indexOf(n), 1)]);
    },
    carry() {
      const [a, b] = S.clerks;
      if (!b || a.hold || b.st !== CS.WALK) return;
      a.hold = { k: HOLD.CLERK, a: b.id };
      b.st = CS.CARRIED;
      say('lift', { by: a.id, who: b.id, npc: -1, ...at(b) });
      later.push([clock + 2500, () => {
        a.hold = null, a.act = ACT.THROW, (b.st = CS.FLY);
        minds.set(b, { fly: 0, x: b.x, z: b.z, yaw: a.yaw });
        say('yeet', { by: a.id, who: b.id, npc: -1, ...at(a), yaw: a.yaw, spin: 0 });
      }]);
    },
    paper: () => say('paper', { team: 0, n: (S.slips[0] = (S.slips[0] + 1) % 6), x: 2, z: 10 }),
    star: () => say('star', { n: 1 }),
    rush: () => (S.round.rush = !S.round.rush, say('rush')),
    lastCall: () => (S.round.last = true, say('lastCall')),
    allHands: () => (S.clerks.forEach((c) => (c.fx ^= FX.ALLHANDS)), say('allHands', { by: 0 })),
    dark: () => (S.env.dark = !S.env.dark, say('power', { on: S.env.dark ? 0 : 1 })),
    five: () => say('five', { a: 0, b: 1, ...at(S.clerks[0]) }),
    speak: (id = 'shelf') => say('say', { id, v: 0, a: { name: 0, n: 3, item: 4, a: 0, b: 1, k: 3, total: 6 } }),
  };
  S.point = null;
  for (let i = 0; i < 7 && phase !== PHASE.BREAK; i++) person(rng.pick([0, 0, 1, 2, 3, 4]), rng.pick(spots));
  S.layout.tills.forEach((t, i) => { for (let k = 0; k < 3 - i; k++) { const n = person(0, t.queue[k]); n.st = k ? NS.QUEUE : NS.PAY, n.bag = 3; } });
  if (phase === PHASE.OPEN) {
    for (let i = 0; i < 5; i++) S.items.push({ id: nextId(S, 'item'), t: i, a: 0, x: 0, y: 0, z: 0, r: i, fly: false, ...at(rng.pick(spots)) });
    S.items.push({ id: nextId(S, 'item'), t: THING.BOX, a: 4, y: 0, r: 0.4, fly: false, ...at(S.layout.spawns[0]) });
    S.bigs.push({ id: 0, k: 0, ...at(S.layout.spawns.at(-1)), yaw: 0.4, lean: 0, a: -1, b: -1 });
    S.jobs = [
      { id: 1, k: 'till', x: S.layout.tills[0].x, z: S.layout.tills[0].z, p: -1, n: 1, by: [2], until: 0, team: 0, ref: 0 },
      { id: 2, k: 'restock', x: S.layout.racks[0].x, z: S.layout.racks[0].z, p: S.layout.racks[0].good, n: 1, by: [], until: 0, team: 0, ref: 0 },
      { id: 3, k: 'van', x: 1, z: 10, p: 4, n: 3, by: [0], until: 40000, team: 0, ref: 0 },
      { id: 4, k: 'spill', x: 6, z: 6, p: -1, n: 3, by: [], until: 0, team: 0, ref: 0 },
    ];
  }
  if (phase === PHASE.VOTE) S.round.mats = [{ id: 'sneakers', x: 4, z: 5 }, { id: 'belt', x: 7, z: 5 }, { id: 'jumbo', x: 10, z: 5 }];
  const demoResult = {
    title: '2 STARS', sub: 'Corner Shop, Monday', final: false, map, day, stars: 2, cash: 1580, prices: [900, 1400, 1900], missing: 320, winner: -1, totals: [1580, 0],
    lines: [['Shoppers served', '24'], ['Van orders', '2  +$180'], ['Tips', '$145'], ['Complaints', '3'], ['Fines', '-$50']],
    truth: [{ what: 'shelf', n: 3, blamed: 0, by: 1 % clerks }, { what: 'spill', n: 2, blamed: 1 % clerks, by: 1 % clerks }],
    awards: S.clerks.map((c, i) => ({ id: ['magnet', 'sly', 'bowling', 'day', 'mopstar', 'glue', 'taxi', 'here'][i], clerk: c.id, n: 3 })),
    rows: players.map((p, i) => ({ id: p.index, name: p.name, color: p.color, value: 620 - i * 70 })), next: MAP_IDS[1],
  };
  if (phase === PHASE.RESULTS) S.round.result = demoResult;

  function step(dt) {
    clock += dt * 1000;
    S.t = clock;
    for (let i = 0; i < later.length; ) {
      if (later[i][0] > clock) i++;
      else {
        const [, name, data] = later.splice(i, 1)[0];
        typeof name === 'function' ? name() : say(name, data);
      }
    }
    for (const c of S.clerks) {
      const m = minds.get(c);
      if (m?.fly !== undefined) {
        m.fly += dt / 0.6;
        Object.assign(c, { x: m.x + Math.sin(m.yaw) * 4 * m.fly, z: m.z + Math.cos(m.yaw) * 4 * m.fly, y: Math.max(0, 1.4 + 3 * m.fly - 4.4 * m.fly * m.fly) });
        if (m.fly >= 1) minds.delete(c), (c.y = 0), (c.st = CS.DOWN), (c.stT = 1.2), say('land', { who: c.id, npc: -1, hits: 0, ...at(c) });
        continue;
      }
      if (c.stT > 0 && (c.stT -= dt) <= 0) c.st = CS.WALK;
      if (c.actT > 0 && (c.actT -= dt) <= 0) c.act = ACT.NONE;
      if (c.st !== CS.WALK) continue;
      if (follow(c, dt, c.hold ? 3.6 : 4.4) && phase === PHASE.OPEN) {
        if (c.hold && c.hold.k < 24) {
          say(rng.chance(0.4) ? 'throw' : 'place', { by: c.id, t: c.hold.k, n: 1, ok: 1, rack: 0, ...at(c), yaw: c.yaw, w: 0.5 });
          c.hold = null, c.act = ACT.PLACE, (c.actT = 0.4);
        } else if (!c.hold && !(c.fx & FX.HEN)) {
          c.hold = rng.chance(0.4) ? { k: THING.BOX, a: rng.int(0, 5) } : rng.chance(0.2) ? { k: THING.MOP, a: 0 } : { k: rng.int(0, GOODS.length - 1), a: 0 };
          say('take', { by: c.id, t: c.hold.k, from: 'shelf', ...at(c) });
        }
      }
      if (rng.chance(dt * 0.12)) (c.act = rng.pick([ACT.SHOVE, ACT.SLAP, ACT.DANCE, ACT.CHEER])), (c.actT = 0.5), say(c.act === ACT.SLAP ? 'slap' : 'shove', { by: c.id, ...at(c), yaw: c.yaw });
    }
    for (const c of S.clerks) if (c.st === CS.CARRIED) Object.assign(c, { x: S.clerks[0].x, z: S.clerks[0].z, y: 1.3, yaw: S.clerks[0].yaw + Math.PI / 2 });
    for (const n of S.npcs) {
      if (n.st === NS.WALK || n.st === NS.STORM) follow(n, dt, n.st === NS.STORM ? 3.4 : 1.7);
      n.mood = Math.max(0, Math.min(7, n.mood + rng.range(-0.02, 0.018)));
      n.ask = n.mood < 2;
    }
    for (const r of S.racks) {
      const m = minds.get(r);
      if (m) (r.tilt += Math.sign(m.fall - r.tilt) * Math.min(Math.abs(m.fall - r.tilt), 220 * dt)), m.fall && Math.abs(r.tilt) > 80 && (r.slots = r.slots.map(() => 0));
      if (rng.chance(dt * 0.05)) r.slots[rng.int(0, 9)] = rng.chance(0.6) ? S.layout.racks[r.i].good + 1 : 0;
    }
    S.tills.forEach((t, i) => {
      Object.assign(t, { cashier: i ? -1 : clerks - 1, npc: i ? -1 : (S.npcs.find((n) => n.st === NS.PAY)?.id ?? -1), left: 3, cur: 1 + ((t.n * 3) % 9) });
      if (!i && (t.p += dt / 1.4) >= 1) {
        t.p = 0, (t.n = (t.n + 1) & 7);
        say('scan', { till: 0, by: clerks - 1, q: t.n % 3, n: t.n, ...at(S.layout.tills[0]) });
        if (t.n % 4 === 0) say('sale', { till: 0, by: clerks - 1, npc: 0, cash: 48, tip: 6, team: 0, ...at(S.layout.tills[0]) }), (cash += 54);
      }
    });
    if (S.point) S.point.p = Math.min(1, S.point.p + dt / 1.3), (S.point.x = S.clerks[0].x + 1), (S.point.z = S.clerks[0].z);
    S.env.deck = S.layout.twist === 'waves' ? Math.sin(clock / 2200) : 0;
    S.cash[0] = Math.round(cash);
    S.cash[1] = mode === 'rival' ? 700 : 0;
    if (busy && phase === PHASE.OPEN && (trouble -= dt) < 0) (trouble = 5), show[rng.pick(['spill', 'timber', 'boss', 'thief', 'animal', 'carry', 'paper', 'mopped', 'speak', 'five'])]();
  }

  const demo = {
    S, model, players, show, result: demoResult,
    /** A stand-in for net.js with the fields the interface reads. Calls are written down in net.calls */
    net: {
      calls: [], phase: 'live', isHost: true, me: players[0], players, delay: 0, rtt: 30, connected: true, leaveReason: null,
      get shared() { return shared; },
      byIndex: (i) => players.find((p) => p.index === i), time: () => clock, hostTime: () => clock, sendInput() {},
      press(name, data) { this.calls.push([name, data]); }, act(name, data) { this.calls.push([name, data]); return Promise.resolve(true); },
    },
    play: (name, ...args) => (show[name] ? show[name](...args) : say(name, ...args)),
    /** Once per frame, first thing. Views then read demo.model */
    update(dt) {
      step(Math.min(dt, 0.1));
      if (clock - sent >= 66 || !model.ready) {
        sent = clock;
        model.feed(encodeFrame(S, MAP_IDS.indexOf(S.round.map)), { time: clock });
        shared = { round: S.round, jobs: S.jobs, lobby: lobby.view(S.lobby), looks: S.looks, values: Object.fromEntries(players.map((p, i) => [p.index, 300 - i * 40])) };
        model.share(shared);
        model.setPeople(players, 0);
      }
      model.tick(clock, 100);
      const me = model.me;
      if (me) Object.assign(model.hands, { kind: me.hold ? 'drop' : 'take', x: me.x + Math.sin(me.yaw), z: me.z + Math.cos(me.yaw), ring: null });
      model.flush();
    },
  };
  void BTN, slotSpot;
  return demo;
}
