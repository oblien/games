import { spawn } from '../island.js';
import { dragonCeiling } from '../dragon-lands.js';
import { skinOK } from './garage.js';
import { delta, dist } from './routes.js';
import { ground } from './tour.js';

const round = (v) => Math.round(v * 1000) / 1000;
const horizontal = (q) => Math.hypot(q.x, q.z) <= 126;
const flag = (b, weight) => (b ? weight : 0);
// Race positions and results are private. Only the player's presence and
// free-roam poses are shared through the existing Mosslight room transport.
export function encode(sim) {
  if (sim.race) return [1];
  const p = sim.p,
    car = sim.driving ? p : sim.car;
  return [
    flag(p.grounded, 2) |
      flag(p.flying, 4) |
      flag(p.brake, 8) |
      flag(p.boost > 0, 16) |
      flag(sim.rider, 32) |
      flag(p.sprinting, 64),
    p.vehicle,
    p.dragon,
    sim.options.skin,
    round(p.x),
    round(p.y),
    round(p.z),
    round(delta(0, p.yaw)),
    round(p.speed),
    round(Math.max(-1, Math.min(1, p.autoWheel || p.steer))),
    round(p.bank),
    round(p.runSpeed),
    round(p.wingSpeed),
    round(car.x),
    round(car.z),
    round(delta(0, car.yaw)),
  ];
}
export function decode(a) {
  if (!Array.isArray(a) || a.length !== 16 || !a.every(Number.isFinite)) return;
  const [
    flags,
    vehicle,
    dragon,
    skin,
    x,
    y,
    z,
    yaw,
    speed,
    steer,
    bank,
    runSpeed,
    wingSpeed,
    cx,
    cz,
    cyaw,
  ] = a;
  if (
    !Number.isInteger(flags) ||
    flags < 0 ||
    flags > 126 ||
    flags & 1 ||
    ![-1, 0, 1].includes(vehicle) ||
    ![-1, 0, 1, 2].includes(dragon) ||
    !skinOK(skin) ||
    Math.abs(yaw) > 3.15 ||
    Math.abs(cyaw) > 3.15 ||
    Math.abs(speed) > 40 ||
    Math.abs(steer) > 1.01 ||
    Math.abs(bank) > 2 ||
    Math.abs(runSpeed) > 35 ||
    Math.abs(wingSpeed) > 60 ||
    y < -2 ||
    y > dragonCeiling
  )
    return;
  const car = { x: cx, z: cz, yaw: cyaw, grounded: true, speed: 0, steer: 0 };
  const pose = {
    x,
    y,
    z,
    yaw,
    speed,
    steer,
    bank,
    runSpeed,
    wingSpeed,
    vehicle,
    dragon,
    grounded: !!(flags & 2),
    flying: !!(flags & 4),
    brake: !!(flags & 8),
    boost: flags & 16 ? 1 : 0,
    sprinting: !!(flags & 64),
  };
  if (
    !horizontal(pose) ||
    !horizontal(car) ||
    (vehicle >= 0 && (dragon !== -1 || pose.flying)) ||
    (dragon >= 0 && !pose.flying)
  )
    return;
  car.y = ground(cx, cz);
  return { pose, car, skin, full: !!(flags & 32) };
}

const timeout = 6800;
export function convoy(game, current, notify) {
  const peers = new Map(),
    presence = new Map();
  let asked = null,
    expires = 0,
    lastSent = -Infinity,
    lastCheck = 0,
    previous = '';
  const playerName = (id) => game.players.find((p) => p.id === id)?.displayName || 'Friend';
  const online = () => game.snapshot.online && game.snapshot.connected && game.snapshot.players.length > 1;
  const known = (id) => game.snapshot.self !== id && game.snapshot.players.includes(id);
  function send(packet) {
    return game.sync ? game.sync('bay', packet) : game.signal({ kind: 'bay', pose: packet });
  }
  function message(to, op) {
    if (online() && known(to)) game.emit({ kind: 'bay', op }, to).catch(() => {});
  }
  function detach(report = true) {
    const s = current();
    asked = null;
    if (!s) return;
    const id = s.passenger || s.rider;
    if (s.passenger) {
      s.passenger = null;
      // Dismount beside the host while keeping the passenger's own parked car.
      const saved = s.car;
      s.p.vehicle = 0;
      s.p.grounded = true;
      s.p.y = ground(s.p.x, s.p.z);
      s.park();
      s.car = saved;
    }
    s.rider = null;
    if (id && report) message(id, 'exit');
    lastSent = -Infinity;
  }
  function remove(id) {
    const s = current();
    if (s?.passenger === id || s?.rider === id) detach(false);
    presence.delete(id);
    peers.delete(id);
    if (asked === id) asked = null;
  }
  function sync(id, data) {
    if (!known(id) || !Array.isArray(data)) return;
    if (data.length === 0) return remove(id);
    const s = current(),
      now = performance.now();
    if (data.length === 1 && data[0] === 1) {
      remove(id);
      presence.set(id, now);
      return;
    }
    const decoded = decode(data);
    if (!decoded) return;
    presence.set(id, now);
    if (!s) return;
    const { pose, car, skin, full } = decoded;
    let r = peers.get(id);
    if (!r) {
      r = { pose: { ...spawn(), ...pose }, seat: Math.max(0, game.snapshot.seats.indexOf(id)), walk: 0 };
      peers.set(id, r);
    }
    if (dist(pose, r.pose) > 8 || pose.vehicle !== r.pose.vehicle || pose.dragon !== r.pose.dragon)
      Object.assign(r.pose, pose);
    Object.assign(r, { target: pose, name: playerName(id), car, skin, full });
    if (s.passenger === id && pose.vehicle !== 0) detach(false);
    if (s.rider === id && pose.vehicle !== 1 && now > r.giveUp) detach();
  }
  function near() {
    const s = current();
    if (!s || s.passenger || s.driving || s.race || !s.p.grounded) return;
    let distance = 4.25,
      closest;
    for (const [id, r] of peers) {
      const d = dist(s.p, r.pose);
      if (
        !r.full &&
        r.pose.vehicle === 0 &&
        r.pose.grounded &&
        Math.abs(r.pose.speed) < 3 &&
        d < distance
      ) {
        distance = d;
        closest = id;
      }
    }
    return closest;
  }
  function ride() {
    const id = near();
    if (!id || asked) return;
    asked = id;
    expires = performance.now() + 3600;
    message(id, 'ride');
    notify('Joining ' + playerName(id) + '…');
  }
  function follow(s, p) {
    Object.assign(s.p, {
      x: p.x,
      y: p.y,
      z: p.z,
      yaw: p.yaw,
      vehicle: 1,
      speed: p.speed,
      steer: p.steer,
      grounded: p.grounded,
      dragon: -1,
      flying: false,
      sprinting: false,
      brake: p.brake,
    });
  }
  function event(id, op) {
    const s = current(),
      r = peers.get(id);
    if (!known(id) || !s || !r) return;
    if (
      op === 'horn' &&
      !s.race &&
      r.pose.vehicle === 0 &&
      dist(r.pose, s.p) < 35 &&
      (r.honked ?? -2) + 0.84 < s.time
    ) {
      r.honked = s.time;
      s.emit('reply');
      return;
    }
    if (op === 'exit' && (s.passenger === id || s.rider === id)) detach(false);
    if (op === 'ride') {
      if (
        !s.driving ||
        s.rider ||
        s.race ||
        !s.p.grounded ||
        Math.abs(s.p.speed) >= 3 ||
        !r.target.grounded ||
        r.target.vehicle >= 0 ||
        dist(r.target, s.p) > 5.3
      )
        return;
      s.rider = id;
      r.giveUp = performance.now() + 3550;
      lastSent = -Infinity;
      message(id, 'ok');
      notify(r.name + ' hopped in');
    } else if (op === 'ok' && asked === id) {
      asked = null;
      if (s.driving || s.race || s.p.flying || s.passenger || r.pose.vehicle !== 0 || dist(s.p, r.pose) > 6)
        return message(id, 'exit');
      s.passenger = id;
      follow(s, r.pose);
      lastSent = -Infinity;
      s.emit('camera');
      notify('Riding with ' + r.name);
    }
  }
  function step(now, dt) {
    const s = current();
    if (!s) return;
    for (const [id, t] of presence) if (now - t > timeout) remove(id);
    for (const [id, r] of peers) {
      const p = r.pose,
        q = r.target,
        amount = 1 - Math.exp(-dt * 15);
      const x = p.x + (q.x - p.x) * amount,
        y = p.y + (q.y - p.y) * amount,
        z = p.z + (q.z - p.z) * amount,
        yaw = p.yaw + delta(p.yaw, q.yaw) * amount;
      r.walk += Math.hypot(x - p.x, z - p.z);
      Object.assign(p, q, { x, y, z, yaw, walk: r.walk });
      if (s.passenger === id) follow(s, p);
    }
    if (asked && now > expires) {
      asked = null;
      notify('Pull up beside a stopped car to ride');
    }
    if (!online()) return;
    const { rates, players } = game.snapshot;
    const hz = rates ? Math.min(12, rates.playerHz, rates.roomHz / players.length) : 12;
    if (now - lastCheck < 1000 / hz && lastSent > 0) return;
    lastCheck = now;
    const packet = encode(s),
      key = packet.join();
    if (key === previous && now - lastSent < 1250) return;
    if (send(packet)) {
      lastSent = now;
      previous = key;
    }
  }
  return {
    peers,
    honk() {
      const s = current();
      if (!s?.driving || s.race || !online()) return;
      for (const [id, r] of peers) if (dist(s.p, r.pose) < 35) message(id, 'horn');
    },
    ride,
    near,
    sync,
    event,
    step,
    detach,
    remove,
    away(id) {
      return presence.has(id) && performance.now() - presence.get(id) < timeout;
    },
    leave() {
      detach();
      if (online()) send([]);
      peers.clear();
    },
    change(old) {
      const v = game.snapshot;
      if (v.session !== old.session || !v.connected) {
        detach(false);
        peers.clear();
        presence.clear();
      } else for (const id of presence.keys()) if (!known(id)) remove(id);
      if (v.session !== old.session || v.players.length !== old.players.length || !old.connected)
        lastSent = -Infinity;
    },
  };
}
