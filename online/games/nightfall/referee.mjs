import { randomUUID, randomInt } from 'node:crypto';
import { conductor } from './src/rules.js';
import { encode } from './src/frames.js';

// Operator-installed ONVO rules. This file is never in the browser bundle.
export default function create(room) {
  if (room.game !== 'nightfall') return;
  room.authoritative();
  const sim = conductor({ random: () => randomInt(16777216) / 16777216, stamp: randomUUID });
  let last = performance.now(),
    previous = '',
    policy = '',
    timer,
    delay = 0,
    closed = false;
  const seen = new Map();
  function permissions(players) {
    const g = sim.state;
    const split =
      (g.phase === 'play' || g.phase === 'vote') &&
      (!g.hunt ||
        g.members.some((p) => p.dead) ||
        g.members.length > 2 ||
        players.some((id) => !g.members.some((p) => p.id === id)));
    const quiet =
      !g.hunt && g.phase === 'play' && g.options.meetings === 'on' && g.options.radio === 'meetings';
    const signature = split
      ? g.token + Number(quiet) + g.members.map((p) => (p.gone ? '-' : p.dead ? 'x' : 'o')).join('')
      : '';
    if (signature === policy) return;
    policy = signature;
    if (!split) return room.restrict(null);
    const members = {};
    for (const p of g.members) {
      if (p.gone) continue;
      members[p.id] = p.dead
        ? { group: 'ghosts' }
        : quiet
          ? { group: 'live', voice: 'off', text: 'off' }
          : { group: 'live' };
    }
    room.restrict({
      groups: [
        { id: 'live', label: quiet ? 'Radio silent until meeting' : 'Crew discussion' },
        { id: 'ghosts', label: 'Ghosts' },
      ],
      members,
    });
  }
  function advance() {
    const now = performance.now();
    const seats = room.seats();
    const key = seats.host + ':' + seats.players.join(',') + ':' + seats.reserved.join(',');
    if (key !== previous) {
      sim.update(seats);
      previous = key;
      for (const id of seen.keys()) if (!seats.players.includes(id)) seen.delete(id);
    }
    let remaining = Math.min(0.35, (now - last) / 1000);
    last = now;
    if (seats.players.length)
      while (remaining > 0) {
        const step = Math.min(remaining, 0.05);
        sim.tick(step);
        remaining -= step;
      }
    return { now, players: seats.players };
  }
  function publish({ now, players }, only) {
    permissions(players);
    for (const id of players) {
      if (only && only !== id) continue;
      const frame = encode(sim.snapshot(id), seen.get(id), now);
      if (!frame) continue;
      if (room.send(id, frame.packet))
        seen.set(id, { key: frame.key, moving: frame.moving, next: frame.next });
      else seen.delete(id);
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (closed) return;
    const g = sim.state;
    const moving = g.members.some((p) => p.dir || p.vertical || p.path.length);
    delay = moving ? 50 : g.phase === 'lobby' || g.phase === 'result' ? 350 : 180;
    timer = setTimeout(() => {
      publish(advance());
      schedule();
    }, delay);
    timer.unref();
  }
  schedule();
  return {
    checkpoint() {
      return sim.checkpoint();
    },
    restore(saved) {
      sim.restore(saved);
      last = performance.now();
      previous = '';
      policy = null;
      seen.clear();
      permissions(room.seats().players);
    },
    receive(id, msg) {
      const sample = advance();
      if (msg === 'hello') {
        seen.delete(id);
        publish(sample, id);
        return;
      }
      sim.command(id, msg);
      // Acknowledge actions without waiting for the next tick. Movement never
      // restarts the simulation timer, so busy players can't stall their peers.
      if (Array.isArray(msg) && (msg[1] === 'walk' || msg[1] === 'go')) {
        publish(sample, id);
        if (delay !== 50) schedule();
      } else {
        publish(sample);
      }
    },
    close() {
      closed = true;
      clearTimeout(timer);
      seen.clear();
    },
  };
}
