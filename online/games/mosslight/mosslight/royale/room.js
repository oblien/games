import { presentation, physicsStep } from './interpolation.js';
import { packArena, unpackArena, applyArenaFrame } from './arena-packet.js';
import { ARENA, HUNT, CLASSIC } from './island-field.js';
import { delta, mix } from './map.js';
import { motion } from './combat.js';
import { inWorld, choosing, dropTime } from './deployment.js';
import { makeMatch, input, defeat, command, tick } from './match.js';

// The room host simulates all health, inventory, hits, bots and storm changes.
// Each replaceable frame is self-contained, including late join and loot state.
// Positions use centimetres. The ONVO motion fallback allows a 2048-byte frame.
const q = (n) => Math.round(n * 100),
  angle = (n) => Math.round(n * 1000);
const finite = (a) => Array.isArray(a) && a.every((n) => Number.isFinite(n) && Math.abs(n) < 1e8);
export function encode(s, seats) {
  const rows = s.players.map((p) => [
    p.bot ? -1 : p.id ? seats.indexOf(p.id) : -2,
    q(p.x),
    q(p.y),
    q(p.z),
    angle(s.field.island && Math.abs(p.yaw) > 3.142 ? delta(p.yaw, 0) : p.yaw),
    angle(p.pitch),
    p.hp,
    p.armor,
    +p.crouch + 2 * p.move + 4 * p.chute + 8 * p.aim + 16 * p.fast + 32 * p.slot + 64 * p.grounded,
    p.kills,
    p.rank,
    p.shots,
    q(p.reload),
    q(p.heal),
    p.med * 10 + p.frag,
    ...p.bag.map((g) => g.id * 100000 + g.ammo * 1000 + g.stock),
    p.damage,
  ]);
  const bits = [];
  for (let i = 0; i < s.loot.length; i++) bits[i >> 4] = (bits[i >> 4] || 0) | (+s.loot[i].gone << i % 16);
  const boxes = s.loot.slice(s.fixed).map((i) => [q(i.x), q(i.z), q(i.y)]);
  const markers = [];
  s.markers.forEach((v, i) => {
    if (v?.end > s.time) markers.push([i, q(v.x), q(v.z), q(v.end)]);
  });
  const gren = s.grenades.map((g) => [q(g.x), q(g.y), q(g.z), q(g.fuse), g.by]);
  const packet = [
    s.seed,
    +s.duos,
    +s.bots,
    s.level,
    q(s.time),
    s.winner,
    rows,
    bits,
    boxes,
    gren,
    markers,
    s.events,
  ];
  return s.field.island ? packArena(s, packet) : packet;
}
// Protect renderers and event handlers that index weapon and dragon tables.
function validEvent(e, count) {
  if (
    !Array.isArray(e) ||
    e.length > 6 ||
    !finite([e[0], ...e.slice(2)]) ||
    !e.every((v, i) => i === 1 || Number.isInteger(v))
  )
    return false;
  const [, type, a, b, c, d] = e;
  const player = (i) => i >= 0 && i < count,
    dragon = (i) => i >= 0 && i < 3;
  switch (type) {
    case 'out':
      return (
        player(a) &&
        (b === -1 || player(b)) &&
        c >= -6 &&
        c <= 9 &&
        (d === undefined || (d >= 0 && d <= 15))
      );
    case 'hit':
      return (a === 12 || player(a)) && (b === 12 || player(b)) && c >= 0 && d >= 0 && d <= 3;
    case 'drop':
      return true;
    case 'get':
      return player(a) && b >= 0 && b <= 11;
    case 'blast':
    case 'break':
      return c !== undefined;
    case 'build':
    case 'blocked':
      return player(a);
    case 'fall':
    case 'bond':
    case 'slain':
      return player(a) && dragon(b);
    case 'slash':
      return player(a) && (e.length === 3 || e.length === 6);
    case 'revive':
      return player(a) && player(b);
    case 'warn':
      return dragon(a) && player(b);
    case 'spawn':
      return dragon(a);
    case 'impact':
      return dragon(a) && d !== undefined;
    case 'cast':
      return player(a) && d !== undefined;
    case 'chain':
      return (a === 12 || player(a)) && (b === 12 || player(b));
    default:
      return false;
  }
}
export function decode(old, packet, seats, save) {
  if (!Array.isArray(packet)) return null;
  const arena = packet.length === 8 ? unpackArena(packet) : null;
  if (arena) packet = arena.packet;
  if (packet.length !== 12) return null;
  const mode = arena?.mode ?? CLASSIC;
  const [seed, duo, bots, level, t, winner, rows, bits, boxes, gren, pins, events] = packet;
  if (
    !Number.isInteger(seed) ||
    seed < 1 ||
    seed > 1e7 ||
    ![0, 1].includes(duo) ||
    ![0, 1].includes(bots) ||
    ![0, 1, 2].includes(level) ||
    !Number.isInteger(t) ||
    t < 0 ||
    t > (mode === CLASSIC ? 20000 : 24600) ||
    (winner !== null && (!Number.isInteger(winner) || winner < -1 || winner > 11)) ||
    !Array.isArray(rows) ||
    rows.length > 12 ||
    rows.length < (mode === HUNT ? 1 : 2) ||
    (bots && rows.length !== 12) ||
    !rows.every(
      (r) =>
        finite(r) &&
        r.length === 18 &&
        Number.isInteger(r[0]) &&
        (mode === ARENA
          ? inWorld(r[1] * 0.01, r[3] * 0.01, -0.1) && Math.abs(r[2]) < 13000
          : Math.abs(r[1]) < 12000 && Math.abs(r[3]) < 12000 && Math.abs(r[2]) < 6000) &&
        r[6] >= 0 &&
        r[6] <= 100 &&
        r[15] >= 0 &&
        r[15] < 600000 &&
        r[16] >= 0 &&
        r[16] < 600000,
    ) ||
    !finite(bits) ||
    bits.length > 12 ||
    ![boxes, gren, pins].every(
      (v, i) =>
        Array.isArray(v) && v.length <= 12 && v.every((r) => finite(r) && r.length === [3, 5, 4][i]),
    ) ||
    !Array.isArray(events) ||
    events.length > 7 ||
    !events.every((e) => validEvent(e, rows.length))
  )
    return null;
  const fresh =
    !old || seed !== old.seed || old.mode !== mode || (mode === HUNT && old.players.length !== rows.length);
  if (old && seed === old.seed && old.time > t * 0.01 + 0.0001) return null;
  const s = fresh
    ? makeMatch(
        seed,
        Array.from({ length: rows.length }, () => ''),
        !!duo,
        !!bots,
        level,
        mode,
        save,
      )
    : old;
  if (s.players.length !== rows.length || s.time > t * 0.01 + 0.0001) return null;
  s.time = t * 0.01;
  if (fresh) s.viewAt = s.time;
  s.winner = winner;
  s.events = events;
  rows.forEach((r, j) => {
    const p = s.players[j],
      flags = r[8],
      x = r[1] * 0.01,
      y = r[2] * 0.01,
      z = r[3] * 0.01;
    const nextId = seats[r[0]] ?? '';
    const changedSeat = nextId !== p.id || (r[0] === -1) !== p.bot;
    p.id = nextId;
    p.bot = r[0] === -1;
    p.goal = { x, y, z, yaw: r[4] / 1000, pitch: r[5] / 1000 };
    // A fallen ranger is no longer interpolated. Put the beacon at the
    // authoritative position immediately, including short falls. Snap the
    // first frame of a rescue or a replacement seat for the same reason.
    if (
      fresh ||
      changedSeat ||
      !p.hp ||
      !r[6] ||
      Math.abs(x - p.x) + Math.abs(z - p.z) > 6 ||
      Math.abs(y - p.y) > 7
    )
      Object.assign(p, p.goal);
    p.hp = r[6];
    p.armor = r[7];
    p.crouch = !!(flags & 1);
    p.move = !!(flags & 2);
    p.chute = !!(flags & 4);
    p.aim = !!(flags & 8);
    p.fast = !!(flags & 16);
    p.slot = (flags >> 5) & 1;
    p.grounded = !!(flags & 64);
    p.kills = r[9];
    p.rank = r[10];
    p.shots = r[11];
    p.reload = r[12] / 100;
    p.heal = r[13] / 100;
    p.med = Math.floor(r[14] / 10);
    p.frag = r[14] % 10;
    p.bag = r
      .slice(15, 17)
      .map((v) => ({ id: Math.floor(v / 100000), ammo: Math.floor(v / 1000) % 100, stock: v % 1000 }));
    p.damage = r[17];
  });
  s.loot.length = s.fixed;
  for (const [x, z, y] of boxes) s.loot.push({ x: x * 0.01, y: y * 0.01, z: z * 0.01, k: 6 });
  s.loot.forEach((v, i) => (v.gone = !!(bits[i >> 4] & (1 << i % 16))));
  s.grenades = gren.map(([x, y, z, fuse, by]) => ({
    x: x * 0.01,
    y: y * 0.01,
    z: z * 0.01,
    fuse: fuse * 0.01,
    by,
  }));
  s.markers = [];
  for (const [i, x, z, end] of pins)
    if (Number.isInteger(i) && i >= 0 && i < 12) s.markers[i] = { x: x / 100, z: z / 100, end: end / 100 };
  if (arena) applyArenaFrame(s, arena);
  return s;
}
export function joinSeats(s, snap) {
  const used = () => s.players.filter((p) => !p.bot).map((p) => p.id);
  for (const p of s.players)
    if (!p.bot && !snap.seats.includes(p.id)) {
      if (s.bots) {
        p.bot = true;
        p.id = '';
        p.control = input();
        p.think = 0;
        p.rethink = 0;
        p.focus = -1;
      } else {
        if (p.hp > 0) defeat(s, p, null, -3);
        p.rescueUntil = 0;
        p.id = '';
      }
    }
  for (const id of snap.players) {
    if (used().includes(id)) continue;
    let p = s.players.find((q) => q.bot && q.hp > 0);
    if (s.mode === HUNT) {
      const index = s.players.findIndex((q) => !q.id);
      if (index < 0 && s.players.length >= 8) continue;
      p = makeMatch(s.seed, [id], false, false, s.level, HUNT).players[0];
      p.index = index >= 0 ? index : s.players.length;
      const leader = s.players.find((q) => q.hp > 0);
      if (leader) {
        const spot = s.field.clearPoint(leader.x + 3, leader.z, 1);
        Object.assign(p, spot, {
          y: s.field.ground(spot.x, spot.z),
          bonds: leader.bonds,
          element: leader.element,
        });
      }
      s.players[p.index] = p;
    }
    if (!p) continue;
    p.id = id;
    p.bot = false;
    p.control = input();
    p.control.yaw = p.yaw;
    p.control.pitch = p.pitch;
    p.viewAt = null;
    p.lastFrame = p.lastCmd = 0;
    p.kills = p.damage = p.earned = 0;
    p.lastPress = 0;
    p.lastInput = s.time;
    p.triggerUntil = 0;
  }
}
const actions = [
  'get',
  'med',
  'frag',
  'primary',
  'secondary',
  'slot',
  'pin',
  'reload',
  'jump',
  'wall',
  'bloom',
  'ride',
  'cycle',
  'cut',
  'site',
];
function receive(s, p, list) {
  if (!Array.isArray(list)) return;
  for (const row of list.slice(-5)) {
    if (!finite(row) || row.length !== 4) continue;
    const [seq, id, x, z] = row;
    if (!Number.isSafeInteger(seq) || seq <= (p.lastCmd || 0) || !actions[id]) continue;
    p.lastCmd = seq;
    if (actions[id] === 'jump') p.control.jump = true;
    else command(s, p, actions[id], x, z);
  }
}
export function accept(s, from, data) {
  if (
    !Array.isArray(data) ||
    data.length < 8 ||
    data.length > 10 ||
    data[0] !== s.seed ||
    s.winner !== null ||
    !finite(data.slice(0, 7))
  )
    return;
  const p = s.players.find((a) => !a.bot && a.id === from);
  if (!p || !p.hp) return;
  const [, x, z, yaw, pitch, flags, press, list, serial] = data;
  if (!Number.isInteger(press) || press < 0 || !Number.isInteger(flags) || flags < 0 || flags > 255) return;
  if (Math.abs(x) > 1.01 || Math.abs(z) > 1.01 || Math.abs(yaw) > Math.PI + 0.01 || Math.abs(pitch) > 1.48)
    return;
  // The unreliable channel can repeat an old hold after the release
  // has arrived. Ignore the whole stale frame, including its movement.
  const seen = data[9];
  if (data.length === 10 && (!Number.isInteger(seen) || seen < 0 || seen > Math.round(s.time * 100) + 1))
    return;
  if (data.length >= 9) {
    if (
      !Number.isSafeInteger(serial) ||
      serial < 1 ||
      serial > 1e8 ||
      serial < press ||
      serial <= (p.lastFrame || 0)
    )
      return;
    p.lastFrame = serial;
  } else if (p.lastFrame || press < (p.lastPress || 0)) return;
  Object.assign(p.control, {
    x,
    z,
    yaw,
    pitch,
    aim: !!(flags & 1),
    crouch: !!(flags & 2),
    fast: !!(flags & 4),
    first: !!(flags & 32),
    narrow: !!(flags & 64),
    lift: !!(flags & 128),
    assist: !!(flags & 8),
    fire: !!(flags & 16),
  });
  if (press > (p.lastPress || 0)) p.triggerUntil = s.time + 0.105;
  p.lastPress = press;
  p.lastInput = s.time;
  p.viewAt = data.length === 10 ? seen * 0.01 : null;
  receive(s, p, list);
  if (choosing(s)) p.control.yaw = p.yaw;
}
export function session(game, onScreen, unlock = () => {}) {
  const snap = () => game.snapshot;
  const host = () => !snap().online || snap().self === snap().host;
  let screen = 'island',
    state = null,
    display,
    acc = 0,
    sent = -10,
    seq = 0,
    pending = [],
    enabled = true,
    stamp = 0,
    press = 0;
  // The quick bot pairing on this device must not change a room's format.
  const settings = { bots: true, duos: false, partner: false, level: 1, mode: ARENA };
  const local = () => state?.players.find((p) => !p.bot && p.id === snap().self);
  // Some local adapters also have a personal save. Only report a player's
  // own victories, even if the room already knows that dragon.
  let trophies = 0;
  function collect() {
    if (!snap().online || !game.earnBonds) return;
    const earned = local()?.earned || 0;
    if (earned & ~trophies) game.earnBonds(earned);
    trophies |= earned;
  }
  function show(next) {
    screen = next;
    sent = -10;
    acc = press = trophies = 0;
    // A guest reloading into a reserved seat starts ahead of their
    // preceding commands, even when the host never removed that seat.
    seq = state && !host() ? Math.round(state.time * 1000) : 0;
    pending = [];
    if (screen !== 'play') state = null;
    display = state && host() ? presentation(state) : null;
    onScreen(screen);
  }
  function launch() {
    if (!host() || !snap().connected || snap().connection === 'joining') return;
    const names = snap().online
      ? [snap().self, ...snap().players.filter((id) => id !== snap().self)]
      : [snap().self];
    const bots = settings.bots || !snap().online;
    if (settings.mode !== HUNT && !bots && names.length < (settings.duos ? 3 : 2)) return;
    state = makeMatch(
      1 + Math.floor(Math.random() * 9e6),
      names,
      snap().online ? settings.duos : settings.partner && settings.mode === ARENA,
      bots,
      settings.level,
      settings.mode,
      snap().data,
    );
    if (snap().online) state.history = [];
    show('play');
    sent = -10;
  }
  function action(name, x = 0, z = 0) {
    const p = local();
    if (!p || !p.hp || !state || state.winner !== null || !snap().connected) return;
    const item = [++seq, actions.indexOf(name), x, z];
    if (host()) receive(state, p, [item]);
    else {
      if (name === 'jump') p.control.jump = true;
      pending.push(item);
      if (pending.length > 5) pending.shift();
      if (name === 'pin') state.markers[p.team] = { x, z, end: state.time + 35 };
      sent = -10;
    }
  }
  function update(dt, now, controls) {
    const room = snap();
    if (!room.connected || room.connection === 'joining' || room.hostReturnAt) return;
    const p = local();
    if (state && state.winner === null) {
      if (p && p.hp > 0 && controls) {
        const c = p.control;
        // Send both edges promptly. A short click between network
        // samples must still fire once, and releasing stops a long burst.
        if (!host() && (controls.pressed || (c.fire && !controls.fire))) sent = -10;
        if (controls.pressed) {
          press = ++seq;
          p.triggerUntil = state.time + 0.105;
        }
        Object.assign(c, controls);
        if (choosing(state)) c.yaw = p.yaw;
        // A tap is buffered by triggerUntil and consumed on the first
        // shot. Treat only a real hold as automatic fire on long frames.
        c.fire = !!controls.fire;
        controls.pressed = false;
        if (controls.jump) {
          c.jump = true;
          controls.jump = false;
        }
      }
      if (host()) {
        if (room.online)
          for (const peer of state.players) {
            if (!peer.bot && peer !== p && state.time - (peer.lastInput ?? 0) > 0.38) {
              peer.control.lift = peer.control.fire = false;
              peer.control.x = peer.control.z = 0;
            }
          }
        if (enabled || room.online) {
          acc += dt;
          while (acc >= physicsStep) {
            // Long frames may advance several steps. Only the last two
            // poses can contribute to the next picture.
            if (acc < 2 * physicsStep) (display ??= presentation(state)).beforeStep();
            tick(state, physicsStep);
            if (state.rewards && state.rewards !== state.reported) {
              state.reported = state.rewards;
              unlock(state.rewards);
              collect();
            }
            acc -= physicsStep;
          }
        }
      } else {
        // Send the time of the rendered pose, not a local clock value.
        state.viewAt = mix(state.viewAt, state.time, 1 - Math.exp(-dt * 15));
        for (const a of state.players) {
          if (!a.goal || a.hp <= 0) continue;
          if (a === p) {
            for (let rest = dt; rest > 0.0001; rest -= physicsStep) {
              motion(a, a.control, Math.min(physicsStep, rest), state);
              a.control.jump = false;
            }
          }
          const f = 1 - Math.exp(-dt * (a === p ? 5 : 15));
          for (const k of ['x', 'z', 'y']) a[k] = mix(a[k], a.goal[k], f);
          if (a !== p) {
            a.yaw += delta(a.goal.yaw, a.yaw) * f;
            a.pitch = mix(a.pitch, a.goal.pitch, f);
          }
        }
      }
    }
    if (!room.online) return;
    const hz = Math.max(
      1,
      Math.min(
        14,
        room.rates?.playerHz || 14,
        (room.rates?.roomHz || 120) / Math.max(room.players.length, 1),
      ),
    );
    // Keep room bandwidth available for island travel. A switch announces
    // itself immediately, then refreshes for reconnects and late arrivals.
    const interval = screen === 'island' ? 1.5 : state && state.winner === null ? 1 / hz : 0.36;
    if (now - sent < interval) return;
    sent = now;
    if (host()) {
      if (state) game.sync('br.state', encode(state, room.seats));
      else game.sync('br.mode', [screen, +settings.duos, +settings.bots, settings.level, settings.mode]);
    } else if (p && p.hp > 0 && state.winner === null) {
      const i = p.control;
      game.sync('br.input', [
        state.seed,
        i.x,
        i.z,
        i.yaw,
        i.pitch,
        +i.aim +
          2 * i.crouch +
          4 * i.fast +
          8 * !!i.assist +
          16 * !!controls?.fire +
          32 * !!i.first +
          64 * !!i.narrow +
          128 * !!i.lift,
        press,
        pending,
        ++seq,
        q(state.viewAt),
      ]);
    }
  }
  return {
    launch,
    skipDrop() {
      if (!snap().online && choosing(state)) state.time = dropTime;
    },
    show,
    local,
    host,
    settings,
    action,
    update,
    get state() {
      return state;
    },
    picture() {
      return display ? display.at(acc) : state;
    },
    get screen() {
      return screen;
    },
    get waiting() {
      return snap().online && !host() && performance.now() - stamp > 3100;
    },
    pause(value) {
      enabled = !value;
    },
    change(prev) {
      const room = snap();
      if (room.connection === 'joining' || room.connection === 'reconnecting') return;
      if (room.session !== prev.session || room.online !== prev.online || room.host !== prev.host) {
        stamp = performance.now();
        sent = -10;
        if (!room.online) {
          settings.duos = false;
          settings.bots = true;
          show('island');
        } else if (screen !== 'island') show('lobby');
      }
      if (room.online && state && host() && state.winner === null) joinSeats(state, room);
    },
    sync(from, name, data) {
      const room = snap();
      if (!room.online) return;
      if (host()) {
        if (state && name === 'br.input') accept(state, from, data);
        return;
      }
      if (from !== room.host) return;
      if (
        name === 'br.mode' &&
        Array.isArray(data) &&
        ['lobby', 'island'].includes(data[0]) &&
        [0, 1, 2].includes(data[3])
      ) {
        stamp = performance.now();
        Object.assign(settings, {
          duos: !!data[1],
          bots: !!data[2],
          level: data[3],
          mode: [0, 1, 2].includes(data[4]) ? data[4] : ARENA,
        });
        if (data[0] !== screen) show(data[0]);
      }
      if (name === 'br.state') {
        const seed = state?.seed;
        const next = decode(state, data, room.seats, room.data);
        if (!next) return;
        stamp = performance.now();
        state = next;
        settings.mode = state.mode;
        if (screen !== 'play' || state.seed !== seed) show('play');
        collect();
      }
    },
  };
}
