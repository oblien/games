import {
  begin,
  practice,
  advance,
  player,
  reconcile,
  locomotion,
  SEARCH_TIME,
  isHidden,
  conceal,
  UNKNOWN,
  isBot,
} from './match.js';
import { dist, mix, turn, spots, floor, exitPoint } from './district.js';
import { validRules, encodeRules, parseRules } from './rules.js';
const q = (n) => Math.round(n * 100);
const flags = (c) =>
  (c.seek ? 1 : 0) |
  (c.grounded ? 2 : 0) |
  (c.out ? 4 : 0) |
  (c.exhausted ? 8 : 0) |
  (c.converted ? 16 : 0) |
  (c.flying ? 32 : 0);
// No position, entry, safe point or container ID of a hidden cat belongs
// in a public frame or checkpoint. Only the owner receives the private seat.
const version = 3;
export function packet(g, checkpoint = false) {
  const rows = g.cats.map((c) => {
    if (isHidden(c)) return [c.id, UNKNOWN, c.tags];
    const row = [
      c.id,
      q(c.x),
      q(c.y),
      q(c.z),
      q(c.yaw),
      q(c.vx),
      q(c.vy),
      q(c.vz),
      flags(c),
      c.checking,
      c.checking >= 0 ? Math.max(1, q(c.search)) : 0,
      q(c.cool),
      q(c.fuel),
      q(c.stamina),
      q(c.gait),
      c.tags,
      q(c.lift),
      q(c.stun),
    ];
    if (checkpoint) row.push(q(c.safe.x), q(c.safe.y), q(c.safe.z));
    return row;
  });
  return [
    2,
    g.round,
    g.phase,
    g.tick,
    q(g.time),
    g.winner,
    rows,
    version,
    encodeRules(g.rules),
    encodeRules(g.next),
    g.lit,
  ];
}
const safeInt = (n, cap = 10000) => Number.isInteger(n) && Math.abs(n) <= cap;
const validSpot = (i) => Number.isInteger(i) && i >= 0 && i < spots.length;
export function decode(a, previous) {
  if (!Array.isArray(a) || a[0] !== 2 || a.length !== 11 || a[7] !== version) return;
  const [, round, phase, tick, clock, winner, rows, , current, pending, lit] = a;
  const rules = parseRules(current),
    next = parseRules(pending);
  if (
    !rules ||
    !next ||
    !safeInt(lit, 3) ||
    lit < 0 ||
    (rules.mode !== 1 && lit !== 0) ||
    (lit === 3 && phase !== 'end')
  )
    return;
  if (
    !safeInt(round, 1e8) ||
    round < 0 ||
    !['roam', 'hide', 'hunt', 'end'].includes(phase) ||
    !safeInt(tick, 1e8) ||
    tick < 0 ||
    !safeInt(clock, 12000) ||
    clock < 0 ||
    !['', 'hide', 'seek'].includes(winner) ||
    !Array.isArray(rows) ||
    !rows.length ||
    rows.length > 8
  )
    return;
  const cats = [],
    ids = new Set();
  for (const row of rows) {
    if (
      !Array.isArray(row) ||
      typeof row[0] !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,48}$/.test(row[0]) ||
      ids.has(row[0]) ||
      !row.slice(1).every((v) => safeInt(v))
    )
      return;
    const [
      id,
      x,
      y,
      z,
      yaw,
      vx,
      vy,
      vz,
      f,
      checking,
      search,
      cool,
      fuel,
      stamina,
      gait,
      tags,
      lift,
      stun,
      rx,
      ry,
      rz,
    ] = row;
    ids.add(id);
    const prev = previous?.round === round ? previous.cats.find((v) => v.id === id) : null;
    if (row.length === 3 && x === UNKNOWN && y >= 0 && phase !== 'roam') {
      const c = player(id, false);
      c.hidden = UNKNOWN;
      c.tags = y;
      if (prev?.hidden >= 0) Object.assign(c, prev);
      cats.push(c);
      continue;
    }
    if (
      (row.length !== 18 && row.length !== 21) ||
      Math.abs(x) > 2120 ||
      Math.abs(z) > 2170 ||
      Math.abs(y) > 1200 ||
      Math.abs(yaw) > 316 ||
      Math.abs(vx) > 800 ||
      Math.abs(vz) > 800 ||
      Math.abs(vy) > 1800 ||
      checking >= spots.length ||
      checking < -1 ||
      search < 0 ||
      search > q(SEARCH_TIME) ||
      (checking >= 0 && (!search || !(f & 1) || f & 32)) ||
      (search > 0 && checking === -1) ||
      stamina < 0 ||
      stamina > 100 ||
      f < 0 ||
      f > 63 ||
      stun < 0 ||
      stun > 135 ||
      (f & 16 && (!(f & 1) || rules.mode !== 2)) ||
      (f & 32 && f & 2) ||
      fuel < 0 ||
      fuel > 100 ||
      cool < 0 ||
      cool > 700 ||
      lift < 0 ||
      lift > 66 ||
      gait < 0 ||
      gait > 629 ||
      tags < 0
    )
      return;
    if (
      rx !== undefined &&
      (Math.abs(rx) > 2120 ||
        Math.abs(rz) > 2150 ||
        ry < 0 ||
        ry > 1000 ||
        Math.abs(floor(rx / 100, rz / 100, ry / 100 + 0.2, 0.08) - ry / 100) > 0.25)
    )
      return;
    const c = player(id, Boolean(f & 1));
    Object.assign(c, {
      x: x / 100,
      y: y / 100,
      z: z / 100,
      yaw: yaw / 100,
      vx: vx / 100,
      vy: vy / 100,
      vz: vz / 100,
      grounded: !!(f & 2),
      exhausted: !!(f & 8),
      out: !!(f & 4),
      converted: !!(f & 16),
      flying: !!(f & 32),
      stun: stun / 100,
      checking,
      search: search / 100,
      cool: cool / 100,
      fuel: fuel / 100,
      stamina: stamina / 100,
      gait: gait / 100,
      tags,
      lift: lift / 100,
      grace: f & 2 ? 0.11 : 0,
    });
    if (rx !== undefined) c.safe = { x: rx / 100, y: ry / 100, z: rz / 100 };
    else if (c.grounded && floor(c.x, c.z) > -1) c.safe = { x: c.x, y: c.y, z: c.z };
    else if (prev) c.safe = prev.safe;
    cats.push(c);
  }
  return { rules, next, lit, round, phase, tick, time: clock / 100, winner, cats };
}
export function parseMove(a) {
  if (
    !Array.isArray(a) ||
    a.length !== 4 ||
    a[0] !== 1 ||
    !safeInt(a[1], 100) ||
    !safeInt(a[2], 100) ||
    ![0, 1, 2, 4].includes(a[3])
  )
    return null;
  const n = Math.max(100, Math.hypot(a[1], a[2]));
  return { dx: a[1] / n, dz: a[2] / n, sprint: a[3] === 1, up: a[3] === 2, down: a[3] === 4 };
}
const discrete = ['power', 'jump', 'fly'];
const echo = ['turn', 'light', 'go', 'tag', 'end', 'start'];
const personal = ['hide', 'leave', 'empty', 'full', 'search', 'recover', 'fly', 'landNow', 'glide'];
const fallback = () => ({ dx: 0, dz: 0 });
export function connect(game, notify, now = () => performance.now()) {
  let snapshot = game.snapshot,
    world,
    sendAt = 0,
    recordAt = 0,
    lastHeld = '',
    sinceInput = Infinity,
    saveJob,
    dirty = true,
    stamp = 0,
    cmdClock = 0;
  const commands = new Map(),
    shown = new Map(),
    held = new Map();
  const host = () => snapshot.host === snapshot.self;
  const mine = () => world.cats.find((c) => c.id === snapshot.self);
  const ready = () => snapshot.connected && snapshot.players.includes(snapshot.self);
  function install(next, reset = false) {
    if (!next) return;
    if (reset || next.round !== world?.round || (world?.phase === 'end' && next.phase !== 'end'))
      shown.clear();
    world = next;
    const self = mine();
    if (self?.hidden === UNKNOWN && seat?.round === world.round && cmdClock - seat.at < 2)
      conceal(self, seat.spot);
    if (self?.hidden !== UNKNOWN && seat && cmdClock - seat.at > 2) seat = null;
  }
  // Checkpoints and reliable events share one ONVO budget. A tag can
  // end a round on the very same tick. Send effects in order, then
  // checkpoint the latest state. Never queue replaceable movement.
  const pending = [];
  let nextEvent = 0;
  function reserve() {
    const rate = snapshot.rates?.playerEvents;
    if (!rate) return true;
    const time = now();
    if (time < nextEvent) return false;
    nextEvent = time + 1000 / rate;
    return true;
  }
  function flush() {
    while (pending.length && pending[0].to && !snapshot.players.includes(pending[0].to))
      pending.shift();
    if (pending.length && reserve()) {
      const { data, to } = pending.shift();
      game.emit(data, to).catch(() => {});
    }
  }
  function emit(data, to) {
    // Limit pending actions to one short burst even when an input is held.
    if (pending.length < 16) pending.push({ data, to });
    flush();
  }
  // Targeted handoff preserves cover without publishing a map of occupied props.
  function sendTo(data, id) {
    if (snapshot.online && id !== snapshot.self && snapshot.players.includes(id))
      emit(data, id);
  }
  let seat,
    priorHost,
    askAt = 0;
  function restore(c, index) {
    if (c?.hidden !== UNKNOWN || !validSpot(index) || world.cats.some((v) => v.hidden === index)) return;
    if (conceal(c, index)) {
      sendAt = 0;
      sendTo(['seat', world.round, index], c.id);
    }
  }
  function changed(old = snapshot) {
    snapshot = game.snapshot;
    const fresh = !world || snapshot.session !== old.session;
    const promote = snapshot.host !== old.host;
    if (promote) priorHost = old.host;
    if (fresh || promote || old.connected !== snapshot.connected) {
      pending.length = 0;
      if (fresh) nextEvent = 0;
      commands.clear();
      held.clear();
      lastHeld = '';
      saveJob = null;
      stamp++;
      sendAt = recordAt = 0;
      dirty = true;
    }
    if (fresh) {
      seat = null;
      priorHost = null;
      askAt = 0;
      install((snapshot.online && decode(snapshot.data)) || practice(snapshot.seats), true);
    } else if (snapshot.online && (!host() || promote || !old.connected)) {
      const next = decode(snapshot.data, world);
      if (next && (next.round > world.round || (next.round === world.round && next.tick >= world.tick)))
        install(next);
    }
    if (promote && old.host === snapshot.self && snapshot.online) {
      for (const c of world.cats)
        if (c.hidden >= 0) {
          sendTo(['transfer', world.round, c.id, c.hidden], snapshot.host);
          if (c.id !== snapshot.self) Object.assign(c, player(c.id), { hidden: UNKNOWN });
        }
    }
    if (!host() && (promote || fresh || !old.connected) && mine()?.hidden >= 0)
      sendTo(['resume', world.round, mine().hidden], snapshot.host);
    if (host()) {
      const before = world.cats.map((c) => c.id).join(',');
      reconcile(world, snapshot.seats);
      if (before !== world.cats.map((c) => c.id).join(',')) {
        dirty = true;
        sendAt = 0;
      }
      if (fresh || promote || !old.connected || snapshot.players.length !== old.players.length) {
        for (const c of world.cats)
          if (c.hidden >= 0 && !old.players.includes(c.id)) sendTo(['seat', world.round, c.hidden], c.id);
      }
      for (const id of commands.keys()) if (!snapshot.players.includes(id)) commands.delete(id);
    }
  }
  function cue(type, c, s) {
    const id = c?.id,
      from = s?.id;
    if (echo.includes(type)) {
      if (['start', 'go', 'tag', 'turn', 'light', 'end'].includes(type)) dirty = true;
      sendAt = 0;
      if (snapshot.online && host()) emit([type, id ?? '', from ?? '']);
    }
    if (personal.includes(type) && host()) {
      if (type === 'hide') sendTo(['seat', world.round, c.hidden], id);
      if (type !== 'hide') sendTo(['local', world.round, type], id);
      if (['hide', 'leave', 'fly', 'landNow'].includes(type)) {
        sendAt = 0;
        dirty = true;
      }
    }
    notify(type, id, from);
  }
  function input(action) {
    if (!ready() || !discrete.includes(action)) return;
    if (host()) {
      const m = commands.get(snapshot.self) ?? fallback();
      m[action] = true;
      commands.set(snapshot.self, m);
    } else {
      if (action === 'jump' && shown.has(snapshot.self)) shown.get(snapshot.self).jumpQueue = 0.15;
      emit([action], snapshot.host);
    }
  }
  function event(from, value) {
    if (!Array.isArray(value) || !snapshot.connected) return;
    if (value[1] === world.round) {
      if (from === snapshot.host && !host()) {
        if (value[0] === 'seat' && validSpot(value[2])) {
          seat = { round: world.round, spot: value[2], at: cmdClock };
          const c = mine();
          if (c?.hidden === UNKNOWN) conceal(c, seat.spot);
          notify('hide', snapshot.self);
          return;
        }
        if (value[0] === 'local' && personal.includes(value[2])) {
          if (value[2] === 'leave') seat = null;
          notify(value[2], snapshot.self);
          return;
        }
        if (value[0] === 'ask' && mine()?.hidden >= 0)
          sendTo(['resume', world.round, mine().hidden], snapshot.host);
      } else if (host() && snapshot.players.includes(from)) {
        if (value[0] === 'resume')
          restore(
            world.cats.find((c) => c.id === from),
            value[2],
          );
        if (value[0] === 'transfer' && from === priorHost)
          restore(
            world.cats.find((c) => c.id === value[2]),
            value[3],
          );
        if (value[0] === 'where') {
          const c = world.cats.find((c) => c.id === from);
          if (c?.hidden >= 0) sendTo(['seat', world.round, c.hidden], from);
        }
      }
    }
    if (
      from === snapshot.host &&
      value.length === 3 &&
      echo.includes(value[0]) &&
      typeof value[1] === 'string' &&
      typeof value[2] === 'string'
    ) {
      notify(...value);
      return;
    }
    if (!host() || !snapshot.players.includes(from) || value.length !== 1 || !discrete.includes(value[0]))
      return;
    const cmd = commands.get(from) ?? fallback();
    cmd[value[0]] = true;
    commands.set(from, cmd);
  }
  function signal(from, value) {
    if (!snapshot.connected) return;
    if (host()) {
      if (!snapshot.players.includes(from)) return;
      const cmd = parseMove(value);
      if (!cmd) return;
      commands.set(from, { ...commands.get(from), ...cmd });
      held.set(from, cmdClock);
    } else if (from === snapshot.host) {
      if (
        !Array.isArray(value) ||
        value[1] < world.round ||
        (value[1] === world.round && value[3] < world.tick)
      )
        return;
      const next = decode(value, world);
      if (!next) return;
      install(next);
    }
  }
  function configure(rules) {
    if (!host() || !ready() || !['roam', 'end'].includes(world.phase) || !validRules(rules)) return false;
    world.next = parseRules(encodeRules(rules));
    world.tick++;
    dirty = true;
    sendAt = recordAt = 0;
    return true;
  }
  function start(seek) {
    if (!host() || !ready() || !['roam', 'end'].includes(world.phase)) return;
    commands.clear();
    held.clear();
    install(begin(snapshot.seats, snapshot.self, seek, world.round + 1, world.next), true);
    cue('start');
  }
  function lobby() {
    if (host() && ready() && !snapshot.online && world.phase !== 'roam') {
      commands.clear();
      held.clear();
      install(practice(snapshot.seats, world.round, world.next), true);
      dirty = true;
      sendAt = 0;
      recordAt = 0;
    }
  }
  function store() {
    if (saveJob || pending.length || !snapshot.online || !host() || !ready() || !reserve()) return;
    const prior = stamp;
    dirty = false;
    recordAt = world.phase === 'end' ? Infinity : world.phase === 'roam' ? 4 : 1.65;
    saveJob = game
      .save(packet(world, true))
      .catch(() => {
        if (stamp === prior) recordAt = 0.35;
      })
      .finally(() => {
        if (prior === stamp) saveJob = null;
      });
  }
  function step(cmd, dt) {
    if (!ready()) return;
    cmdClock += dt;
    sinceInput += dt;
    sendAt -= dt;
    recordAt -= dt;
    if (!host() && mine()?.hidden === UNKNOWN && cmdClock >= askAt) {
      sendTo(['where', world.round], snapshot.host);
      askAt = cmdClock + 1;
    }
    if (host()) {
      for (const c of world.cats)
        if (c.hidden === UNKNOWN) {
          if (!c.requested) {
            sendTo(['ask', world.round], c.id);
            c.requested = cmdClock;
          }
          if (cmdClock - c.requested > (isBot(c.id) ? 0.65 : 2.5)) {
            const free = spots.find(
              (o) => !world.cats.some((v) => v.hidden === o.index) && exitPoint(o.index),
            );
            if (free) restore(c, free.index);
          }
        }
      commands.set(snapshot.self, { ...commands.get(snapshot.self), ...cmd });
      for (const [id, t] of held)
        if (cmdClock - t > 0.49) {
          commands.set(id, fallback());
          held.delete(id);
        }
      advance(world, dt, commands, cue);
      for (const c of commands.values()) c.jump = c.power = c.fly = false;
    } else {
      const predicted = shown.get(snapshot.self);
      if (
        predicted &&
        !predicted.out &&
        !isHidden(predicted) &&
        predicted.search <= 0 &&
        world.phase !== 'end' &&
        !(world.phase === 'hide' && predicted.seek)
      )
        locomotion(predicted, cmd, dt, 1, world.rules.flight);
    }
  }
  function send(cmd) {
    if (!snapshot.online || !ready()) return;
    if (pending.length) flush();
    const interval = 1 / (snapshot.rates?.playerHz || Infinity);
    if (host()) {
      const idle =
        world.phase === 'end' ||
        (world.phase === 'roam' && world.cats.every((c) => c.grounded && Math.hypot(c.vx, c.vz) < 0.05));
      const period = Math.max(interval, 1 / 16);
      if (sendAt <= 0 || (!idle && sendAt > period)) {
        game.signal(packet(world));
        sendAt = idle ? Math.max(period, 0.45) : period;
      }
      if (dirty || recordAt <= 0) store();
    } else {
      const input = [1, q(cmd.dx), q(cmd.dz), cmd.down ? 4 : cmd.up ? 2 : cmd.sprint ? 1 : 0],
        key = input.join();
      // Send direction changes promptly and refresh held input before its lease expires.
      if (sinceInput >= interval && (sendAt <= 0 || (key !== lastHeld && sinceInput >= 1 / 20))) {
        if (game.signal(input)) {
          lastHeld = key;
          sendAt = input[1] || input[2] || input[3] ? 0.155 : 0.85;
          sinceInput = 0;
        }
      }
    }
  }
  function display(dt) {
    if (host()) return world.cats;
    for (const id of shown.keys()) if (!world.cats.some((c) => c.id === id)) shown.delete(id);
    return world.cats.map((c) => {
      const local = c.id === snapshot.self;
      let v = shown.get(c.id);
      if (
        !v ||
        dist(c, v) > 2.25 ||
        c.hidden !== v.hidden ||
        c.flying !== v.flying ||
        c.seek !== v.seek ||
        c.out !== v.out ||
        Math.abs(v.y - c.y) > 2.1
      ) {
        v = { ...c };
        shown.set(c.id, v);
        return v;
      }
      const f = 1 - Math.exp(-dt * (local ? 6 : 14));
      const ahead = local && c.grounded ? 0.05 : 0;
      v.x = mix(v.x, c.x + c.vx * ahead, f);
      v.z = mix(v.z, c.z + c.vz * ahead, f);
      v.y = mix(v.y, c.y, f);
      v.yaw += turn(v.yaw, c.yaw) * f;
      if (!local || isHidden(c) || c.search > 0 || world.phase === 'end') {
        v.gait += turn(v.gait, c.gait) * f;
        v.vx = c.vx;
        v.vz = c.vz;
        v.vy = c.vy;
        v.grounded = c.grounded;
      }
      v.seek = c.seek;
      v.converted = c.converted;
      v.fuel = c.fuel;
      v.lift = c.lift;
      v.search = c.search;
      v.checking = c.checking;
      v.exhausted = c.exhausted;
      v.stamina = c.stamina;

      v.stun = c.stun;
      return v;
    });
  }
  changed();
  return {
    get world() {
      return world;
    },
    host,
    ready,
    mine,
    event,
    signal,
    input,
    cancelInput() {
      commands.delete(snapshot.self);
      const v = shown.get(snapshot.self);
      if (v) v.jumpQueue = 0;
      const m = mine();
      if (m) m.jumpQueue = 0;
      lastHeld = '';
      sendAt = 0;
      sinceInput = Infinity;
    },
    changed,
    start,
    configure,
    lobby,
    step,
    send,
    display,
  };
}
