// The rules of the game. Pure: no DOM, no three.js, no clock and no luck of its own. The host runs it for everybody, tests and bots run it in Node.
//
//   const sim = createSim({ emit: (name, fields) => ... });       fields as in EVENTS of protocol.js
//   const S = {};                                                  the state is plain data, the caller keeps it
//   sim.start(S, { mode: 'arena', arena: 'tusk', twist: 'none', size: 2, ffa: false, seed: 7, crew: [{ seat, isBot, cls, team, hat }] }, now);
//   sim.step(S, (slot) => input, 1 / 30, now)                      'over' once when the match has ended
//   sim.press(S, slot, { button, seen, target, yaw, x, z }, now)   null or a reason of DENY
//
// kit.js small questions, pace · allow.js may I press this · combat.js damage, control, knocks, pops, Hype · moves.js the seven buttons
// chicken.js falling, egg, poultry · things.js eggs, barrels, fire on the ground · timeline.js rounds, draft · ring.js King of the Ring · awards.js the end
import { ability, COOLDOWNS } from '../data/abilities.js';
import { CLASSES } from '../data/classes.js';
import { MARK_IDS } from '../data/marks.js';
import { COMBAT, RING, ROUND } from '../data/rules.js';
import { BOON, BOON_IDS } from '../data/boons.js';
import { STATUS, STAT_KEYS } from '../protocol.js';
import { steer } from './allow.js';
import { awards, emptyStats, fame } from './awards.js';
import { chicken } from './chicken.js';
import { combat } from './combat.js';
import { separate, stepBody } from './body.js';
import { alive, dice, fighting, gate, holdGate, pace, poultry, stillPhase } from './kit.js';
import { moves } from './moves.js';
import { ring } from './ring.js';
import { things } from './things.js';
import { timeline } from './timeline.js';

const STILL = { x: 0, z: 0, yaw: null, strike: false, flex: false, target: null, px: null, pz: null };
const BIT = Object.fromEntries(STATUS.map((name, i) => [name, 1 << i]));

export function createSim({ emit = () => {} } = {}) {
  /** All rules by name. They call each other through k, so every file stays small. */
  const k = { emit, dice };
  for (const part of [combat, moves, chicken, things, timeline, ring]) Object.assign(k, part(k));

  const doing = (u, now) => (now < u.actEnd ? u.act : 'none');

  function makeSlot(i, row) {
    return {
      i, seat: row.seat ?? null, isBot: !!row.isBot, cls: CLASSES[row.cls] ? row.cls : 'warrior', team: row.team, hat: row.hat ?? 'none', boons: row.boons ?? [], stats: row.stats ?? emptyStats(), score: row.score ?? { bonks: 0, eggs: 0, last: 0 },
      hype: row.hype ?? 0, grudge: null, target: null, booAt: 0, jumped: 0, want: null, pull: null, actEnd: 0, act: 'none', actAt: 0, form: 'chicken', hp: 0, hpMax: 1, shield: 0, until: {}, ready: { mark: 0, smash: 0, big: 0, dash: 0, hush: 0, break: 0, strike: 0, flex: 0, pose: 0, peck: 0, egg: 0, flutter: 0, bawk: 0 },
      strike: { step: 0, at: 0 }, dots: [], meals: [], controls: { head: [], feet: [] }, hurtBy: {}, used: {}, cast: null, ult: null, mark: null, cluck: null, flung: null, rush: null, queue: null, flexAt: 0, busy: 0, hurtAt: 0, dealtAt: 0, bonkAt: 0, faded: false, eggAt: 0, hatchAt: 0, backAt: 0, spare: 0, bolts: null, fireTime: 0, heldAt: 0, might: 1,
      body: { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, radius: 0.35, drive: null },
    };
  }
  function base(S) {
    return Object.assign(S, { things: [], zones: [], shots: [], draft: null, ids: { thing: 0, zone: 0 }, heat: 0.2, dampen: 0, fire: 99, lasted: 0, pairs: {}, own: [], told: {}, next: null, turn: 1, tallyTurn: 0, tally: [], decideAt: 0, fightAt: 0, dt: 1 / 30, standing: [0, 0] });
  }

  function start(S, setup, now) {
    for (const key of Object.keys(S)) delete S[key];
    base(S);
    S.now = now;
    S.rng = setup.seed >>> 0;
    const ffa = !!setup.ffa, mode = setup.mode ?? 'arena', people = setup.crew.length;
    S.slots = setup.crew.map((row, i) => makeSlot(i, { ...row, team: ffa ? i : (row.team ?? i % 2) }));
    const size = setup.size ?? Math.max(1, ...[0, 1].map((t) => S.slots.filter((u) => u.team === t).length));
    S.m = {
      n: setup.n ?? 1, mode, arena: setup.arena ?? 'tusk', twist: setup.twist ?? 'none', seed: S.rng, size, ffa, phase: 'none', startsAt: Math.round(now), endsAt: 0, round: 0, score: [0, 0],
      goal: mode === 'arena' ? ROUND.toWin : ffa ? (people <= 2 ? RING.goal.two : RING.goal.ffa) : people <= 2 ? RING.goal.two : RING.goal.teams, points: [], ring: null, winner: null, king: null, sudden: false,
    };
    if (mode === 'ring') k.startRing(S);
    else k.startRound(S, true);
    return S;
  }

  function travel(S, u, want) {
    const b = u.body, now = S.now, dt = S.dt, m = S.m;
    if (u.form === 'out' || u.form === 'egg') return void (b.vx = b.vz = 0);
    const door = gate(m.phase, (now - m.startsAt) / 1000, k.clock(S), b.z), act = doing(u, now);
    const speed = pace({ cls: u.cls, form: u.form, act, boons: u.boons, held: k.held(u, now) || (u.until.dizzy > now && !!b.drive), root: u.until.root > now, slow: u.until.slow > now, dizzy: u.until.dizzy > now, still: stillPhase(m.phase) });
    // A person says where he sees himself. Small differences are given to him, big ones are corrected on his side.
    if (want !== u.want) {
      u.want = want;
      const dx = (want.px ?? b.x) - b.x, dz = (want.pz ?? b.z) - b.z, d = Math.hypot(dx, dz);
      u.pull = want.px != null && d < 1.2 && d > 0.03 && !b.drive && speed > 0 && now - u.jumped > 500 ? { x: dx, z: dz } : null;
    }
    if (u.pull && !b.drive && speed > 0) {
      const d = Math.hypot(u.pull.x, u.pull.z), s = Math.min(d, 1.5 * dt);
      b.x += (u.pull.x / d) * s;
      b.z += (u.pull.z / d) * s;
      u.pull = d - s > 0.03 ? { x: u.pull.x * (1 - s / d), z: u.pull.z * (1 - s / d) } : null;
    }
    if (u.rush?.to != null && fighting(S.slots[u.rush.to])) {
      steer(b, S.slots[u.rush.to].body, dt);
      if (b.drive) Object.assign(u.rush, { dx: Math.sin(b.yaw), dz: Math.cos(b.yaw) });
    }
    const x = b.x, z = b.z, hit = stepBody(m.arena, b, want, speed, dt, door > 0);
    if (door === 2) k.shut = holdGate(b);
    const float = u.until.ult > now ? (ability(u.cls, 'ult').float ?? 0) : 0;
    if (float && !b.drive) b.y = Math.min(float, b.y + 12 * dt);
    if (hit && u.flung) k.bonk(S, u, hit);
    if (u.rush) k.rush(S, u);
    if (u.act === 'win' && Math.hypot(b.vx, b.vz) > 1.5) u.actEnd = now;
    if (m.phase !== 'fight') return;
    if (u.form === 'chicken' && !(u.hp > 0)) u.stats.chickenTime += dt;
    else u.stats.metres += Math.min(1, Math.hypot(b.x - x, b.z - z));
  }

  /** @param {(slot: number) => typeof STILL} inputs @returns {'over'|null} */
  function step(S, inputs, dt, now) {
    S.now = now;
    S.dt = dt;
    const wants = S.slots.map((u) => inputs(u.i) ?? STILL);
    let most = 0;
    S.standing[0] = S.standing[1] = 0;
    for (const u of S.slots) if (alive(u)) {
      if (u.team < 2) S.standing[u.team]++;
      if (u.hype > most) most = u.hype;
    }
    const loud = 0.16 + 0.12 * (most / 100);
    S.heat += (loud - S.heat) * Math.min(1, dt * 0.4);
    k.due(S);
    for (const u of S.slots) k.retry(S, u);
    for (const u of S.slots) k.casts(S, u);
    for (const u of S.slots) {
      k.grow(S, u);
      if (!alive(u)) continue;
      k.overTime(S, u);
      k.ults(S, u);
      k.fade(S, u);
      k.recharge(S, u);
      k.flex(S, u.i, wants[u.i].flex, now);
      k.flexing(S, u);
      if (wants[u.i].target != null) u.target = wants[u.i].target;
    }
    if (S.m.phase === 'fight') for (const u of S.slots) {
      if (fighting(u)) k.strikes(S, u, wants[u.i]);
      else if (u.form === 'chicken' && wants[u.i].strike) k.peck(S, u, true);
    }
    for (const u of S.slots) travel(S, u, wants[u.i]);
    const solid = S.slots.filter((u) => fighting(u) && !u.rush && u.body.y < 1);
    separate(solid.map((u) => u.body));
    k.live(S);
    if (S.zones.length) S.zones = S.zones.filter((z) => z.land > now);
    return S.m.mode === 'ring' ? k.rule(S) : k.arena(S);
  }

  // ---------------------------------------------------------------- what others see

  const left = (at, now) => Math.max(0, (at - now) / 1000);
  function status(S, u) {
    const now = S.now, t = u.until;
    let n = 0;
    if (t.stun > now) n |= BIT.stun;
    if (t.root > now) n |= BIT.root;
    if (t.down > now) n |= BIT.down;
    if (t.slow > now) n |= BIT.slow;
    if (t.immune > now) n |= BIT.immune;
    if (t.safe > now) n |= BIT.safe;
    if (u.faded) n |= BIT.fade;
    if (t.unarmed > now) n |= BIT.unarmed;
    if (t.burn > now) n |= BIT.burn;
    if (t.weak > now) n |= BIT.weak;
    if (t.ult > now) n |= BIT.ult;
    if (S.m.king === u.i) n |= BIT.crown;
    if (t.dizzy > now) n |= BIT.dizzy;
    if (u.dots.some((d) => d.what !== 'brazier')) n |= BIT.poison;
    if (u.ready.break <= now) n |= BIT.breakReady;
    return n;
  }
  function cooldowns(S, u) {
    const now = S.now, r = u.ready;
    // A chicken has other buttons in the same places: egg, peck, flutter, bawk.
    if (u.form === 'chicken') return { mark: left(r.egg, now), smash: left(r.peck, now), big: 0, dash: left(r.flutter, now), hush: left(r.bawk, now), break: left(r.break, now) };
    const cd = { break: left(r.break, now) };
    for (const b of COOLDOWNS) cd[b] = b === 'dash' && u.spare > 0 ? 0 : left(r[b], now);
    return cd;
  }
  function view(S, now = S.now) {
    const units = S.slots.filter((u) => u.form !== 'out').map((u) => {
      const b = u.body, act = doing(u, now), c = u.cast;
      let actT = act === 'none' ? 0 : (now - u.actAt) / 1000;
      // A peck pushes the bar back a little: progress is what counts, the length on screen stays the same.
      if (c && act === 'cast') actT = Math.min(1, (now - c.at) / c.ms) * ability(u.cls, 'big').cast;
      return {
        slot: u.i, form: u.form, x: b.x, y: b.y, z: b.z, yaw: b.yaw, hp: u.hp / u.hpMax, shield: Math.min(1, u.shield / u.hpMax), hype: u.hype, act, actT, status: status(S, u), mark: u.mark?.id ?? MARK_IDS[0], markT: u.mark ? left(u.mark.until, now) : 0, markBy: u.mark?.by ?? null, target: u.target, cd: cooldowns(S, u),
      };
    });
    return { clock: k.clock(S), fire: S.fire, dampen: S.dampen, heat: S.heat, units, things: S.things.map((t) => ({ id: t.id, kind: t.kind, x: t.x, y: t.y, z: t.z, yaw: t.yaw, state: Math.min(31, Math.round(t.state)), team: t.team })) };
  }
  function shared(S) {
    // Numbers of the table change with every blow. Everybody gets them with the next fall or phase, not each time.
    const falls = S.slots.reduce((n, u) => n + u.stats.falls, 0), turn = S.turn * 1000 + falls;
    if (S.tallyTurn !== turn) {
      S.tallyTurn = turn;
      S.tally = S.slots.map((u) => [u.stats.takedowns, u.stats.falls, u.stats.assists, Math.round(u.stats.damage), Math.round(u.stats.healed), fame(u)]);
    }
    return {
      match: { ...S.m, points: [...S.m.points] },
      crew: S.slots.map((u) => ({ seat: u.seat, cls: u.cls, team: u.team, hat: u.hat, boons: u.boons, hpMax: u.hpMax })),
      draft: S.draft ? { endsAt: S.draft.endsAt, cards: S.draft.cards, picked: S.draft.picked } : null,
      tally: S.tally,
    };
  }
  /** Rows and awards by slot. The session knows the names and seats. */
  function results(S) {
    const m = S.m, winner = m.mode === 'arena' ? (m.score[0] === m.score[1] ? null : m.score[0] > m.score[1] ? 0 : 1) : m.winner;
    const won = (u) => (m.ffa ? u.i === winner : u.team === winner);
    const rows = S.slots.map((u) => ({ slot: u.i, takedowns: u.stats.takedowns, falls: u.stats.falls, damage: Math.round(u.stats.damage), healing: Math.round(u.stats.healed), fame: fame(u, won(u)), won: won(u) }));
    return { winner, winners: S.slots.filter(won).map((u) => u.i), rows, awards: awards(S.slots.map((u) => ({ slot: u.i, stats: u.stats, isBot: u.isBot })), S.pairs) };
  }

  // ---------------------------------------------------------------- people come and go

  /** Another person or bot takes the body. Health, cooldowns, boons and stats stay. */
  function replace(S, slot, seat, isBot = false, hat = null) {
    const u = S.slots[slot];
    if (!u) return false;
    u.seat = seat;
    u.isBot = isBot;
    if (hat) u.hat = hat;
    u.want = null;
    u.queue = null;
    if (S.draft && !S.draft.picked[slot]) S.draft.auto[slot] = isBot ? S.now + 900 : 0;
    S.turn++;
    return true;
  }
  /** A new body for somebody who comes late: a chicken now, a fighter with the next round. @returns {number|null} slot */
  function add(S, row) {
    if (S.slots.length >= 12) return null;
    const i = S.slots.length, u = makeSlot(i, { ...row, team: S.m.ffa ? i : row.team });
    S.slots.push(u);
    u.hpMax = CLASSES[u.cls].health;
    if (S.m.points.length && S.m.ffa) S.m.points[i] = 0;
    const d = dice(S);
    Object.assign(u.body, { x: d.range(-5, 5), z: d.range(-4, 4) });
    u.jumped = S.now;
    k.hatch(S, u);
    S.turn++;
    return i;
  }

  // ---------------------------------------------------------------- saving

  const thin = (v) => JSON.parse(JSON.stringify(v, (_, x) => (typeof x === 'number' && !Number.isInteger(x) ? Math.round(x * 100) / 100 : x)));
  const FACTS = ['seat', 'isBot', 'cls', 'team', 'hat', 'hype', 'score', 'grudge'];
  const crewRow = (u) => ({ ...Object.fromEntries(FACTS.map((key) => [key, u[key]])), boons: u.boons.map((id) => BOON_IDS.indexOf(id)), stats: STAT_KEYS.map((key) => Math.round(u.stats[key])) });
  /** Small and public: what a reloaded host needs. The running round starts again from it. */
  const save = (S) => thin({ v: 1, m: S.m, t: Math.max(0, k.clock(S)), crew: S.slots.map(crewRow), pairs: S.pairs, own: S.own, rng: S.rng });
  const LIVE = ['form', 'hp', 'hpMax', 'shield', 'until', 'ready', 'body', 'cast', 'ult', 'mark', 'dots', 'meals', 'cluck', 'used', 'faded', 'eggAt', 'hatchAt', 'backAt', 'spare', 'might', 'act', 'actAt', 'actEnd', 'hurtAt', 'dealtAt', 'target', 'fireTime', 'controls'];
  /** Exact and private: the next host goes on in the same moment. */
  function hand(S) {
    const lean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && !(typeof v === 'number' && v < S.now)));
    return thin({
      ...save(S), live: S.slots.map((u) => ({ ...Object.fromEntries(LIVE.map((key) => [key, u[key]])), until: lean(u.until), ready: lean(u.ready) })),
      S: { fire: S.fire, dampen: S.dampen, lasted: S.lasted, told: S.told, next: S.next, eventAt: S.eventAt, foodAt: S.foodAt, share: S.share, fightAt: S.fightAt, draft: S.draft, ids: S.ids, heat: S.heat, things: S.things.slice(-12), decideAt: S.decideAt },
    });
  }
  /** @returns {object} a new state. Without `live` the round starts again, score and boons stay */
  function load(saved, now) {
    const S = base({});
    S.now = now;
    S.rng = saved.rng >>> 0;
    S.pairs = saved.pairs ?? {};
    S.own = saved.own ?? [];
    S.m = { ...saved.m };
    S.slots = saved.crew.map((row, i) => makeSlot(i, { ...row, boons: (row.boons ?? []).map((n) => BOON_IDS[n]).filter((id) => BOON[id]), stats: Object.fromEntries(STAT_KEYS.map((key, n) => [key, +row.stats?.[n] || 0])) }));
    S.slots.forEach((u, i) => (u.grudge = saved.crew[i].grudge ?? null));
    if (saved.live) {
      Object.assign(S, saved.S);
      S.slots.forEach((u, i) => {
        const { until, ready, ...rest } = saved.live[i];
        Object.assign(u, rest);
        u.until = { ...until };
        Object.assign(u.ready, ready);
      });
      return S;
    }
    const m = S.m;
    if (m.phase === 'over') return S;
    if (m.mode === 'ring') {
      const { points, king, ring: was } = m, own = S.own, t = saved.t;
      k.startRing(S);
      Object.assign(m, { points, king });
      // The circle stays where it has moved to. A warning that was running comes again.
      if (was) Object.assign(m.ring, { x: was.x, z: was.z });
      S.own = own;
      S.resume = Math.min(t, RING.limit - 10);
      return S;
    }
    // A decided round counts, a running one starts again.
    if (m.phase !== 'end' && m.phase !== 'draft') m.round = Math.max(0, m.round - 1);
    if (Math.max(...m.score) >= m.goal) k.phase(S, 'end', 1);
    else k.startRound(S);
    return S;
  }

  return { start, step, press: k.press, flex: k.flex, view, shared, results, replace, add, pick: k.pick, save, hand, load, clock: k.clock, rules: k, poultry, limits: COMBAT };
}
