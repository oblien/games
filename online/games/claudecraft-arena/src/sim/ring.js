// King of the Ring: hold the stone circle, wear the crown, take the king down.
import { ARENAS } from '../data/arenas.js';
import { CHICKEN, RING, ROUND } from '../data/rules.js';
import { spawnPoint } from './arena.js';
import { alive, angleTo, enemies, fighting, gap } from './kit.js';

export function ring(k) {
  const { emit } = k;
  const side = (S, u) => (S.m.ffa ? u.i : u.team);

  function startRing(S) {
    const m = S.m, d = k.dice(S);
    m.round = 1;
    m.winner = null;
    m.king = null;
    m.points = S.m.ffa ? S.slots.map(() => 0) : [0, 0];
    const [x, z] = RING.spots[0];
    m.ring = { x, z, next: null, at: 0, r: RING.radius, held: null, contested: false };
    Object.assign(S, { things: [], shots: [], zones: [], draft: null, dampen: 0, fire: 99, lasted: 0, next: null, told: {}, eventAt: ROUND.eventFirst - ROUND.eventWarn, share: {}, own: S.slots.map(() => 0), foodAt: ROUND.drumstickAt });
    const spots = d.shuffle(RING.spawns.slice(0, Math.max(6, S.slots.length)));
    for (const team of [0, 1]) S.slots.filter((u) => u.team === team).forEach((u, i, all) => !m.ffa && k.refresh(S, u, spawnPoint(team, i, all.length)));
    if (m.ffa) S.slots.forEach((u, i) => k.refresh(S, u, { x: spots[i % spots.length][0] * 0.75, z: spots[i % spots.length][1] * 0.75, yaw: Math.atan2(-spots[i % spots.length][0], -spots[i % spots.length][1]) }));
    k.phase(S, 'ready', ROUND.ready);
    emit('round', { kind: 'ready', n: 1, winner: null });
  }

  /** The place farthest from everybody who would like to hurt u. */
  function farSpawn(S, u) {
    let best = null, far = -1;
    for (const [x, z] of RING.spawns) {
      if (ARENAS[S.m.arena].solids.some((s) => gap(s, { x, z }) < s.r + 0.8)) continue;
      const d = Math.min(...enemies(S, u).map((v) => gap(v.body, { x, z })), 60) - 0.25 * gap({ x, z }, S.m.ring);
      if (d > far) (far = d), (best = { x, z });
    }
    best ??= { x: 0, z: 28 };
    return { ...best, yaw: angleTo(best, S.m.ring) };
  }
  function comeBack(S, u) {
    k.refresh(S, u, farSpawn(S, u));
    u.until.safe = S.now + RING.protect * 1000;
    k.act(u, 'hatch', 500, S.now);
    emit('hatch', { to: u.i, as: 'fighter', x: u.body.x, z: u.body.z });
  }
  const give = (S, u, n) => {
    S.m.points[side(S, u)] = (S.m.points[side(S, u)] ?? 0) + n;
    S.own[u.i] = (S.own[u.i] ?? 0) + n;
  };
  /** Called for every takedown. */
  function scored(S, v, a, helpers) {
    if (S.m.mode !== 'ring' || S.m.phase !== 'fight') return;
    give(S, a, RING.takedown);
    for (const i of helpers) give(S, S.slots[i], RING.assist);
    if (S.m.king !== v.i) return;
    give(S, a, RING.dethrone);
    S.m.king = a.i;
    a.stats.goals++;
    emit('crown', { to: a.i, from: v.i });
    k.cheer(S, 0.5);
  }

  function rule(S) {
    const m = S.m, t = k.clock(S);
    if (m.phase === 'ready') {
      if (S.now >= m.endsAt) k.go(S);
      return null;
    }
    if (m.phase === 'end') return S.now >= m.endsAt ? k.over(S) : null;
    if (m.phase !== 'fight') return null;
    k.common(S, t);
    if (t >= S.foodAt) (S.foodAt += 45), k.feed(S);

    // Where is the circle?
    const n = RING.moves.findIndex((at) => t < at), at = RING.moves[n];
    if (n >= 0 && !m.ring.next && t >= at - RING.warn) {
      const [x, z] = RING.spots[(n + 1) % RING.spots.length];
      m.ring.next = [x, z];
      m.ring.at = Math.round(m.startsAt + at * 1000);
      emit('ring', { x, z, ms: RING.warn * 1000 });
    }
    if (m.ring.next && S.now >= m.ring.at) {
      [m.ring.x, m.ring.z] = m.ring.next;
      m.ring.next = null;
      m.ring.at = 0;
      k.cheer(S, 0.3);
    }

    // Who is in it?
    const inside = S.slots.filter((u) => fighting(u) && gap(u.body, m.ring) <= RING.radius), sides = new Set(inside.map((u) => side(S, u)));
    m.ring.contested = sides.size > 1;
    m.ring.held = sides.size === 1 ? [...sides][0] : null;
    if (sides.size === 1) {
      const key = m.ring.held;
      for (const u of inside) u.stats.ring += S.dt;
      S.share[key] = (S.share[key] ?? 0) + S.dt * RING.point;
      if (S.share[key] >= 1) {
        S.share[key] -= 1;
        m.points[key] = (m.points[key] ?? 0) + 1;
        for (const u of inside) S.own[u.i] = (S.own[u.i] ?? 0) + 1;
      }
    }

    // The crown goes to whoever has earned most and still stands.
    const king = m.king == null ? null : S.slots[m.king], top = S.slots.filter(alive).sort((p, q) => (S.own[q.i] ?? 0) - (S.own[p.i] ?? 0))[0];
    if (king && !alive(king)) m.king = null;
    if (top && (S.own[top.i] ?? 0) >= 3 && m.king !== top.i && (m.king == null || (S.own[top.i] ?? 0) > (S.own[m.king] ?? 0))) {
      m.king = top.i;
      emit('crown', { to: top.i, from: null });
    }

    for (const u of S.slots) {
      if (u.form !== 'chicken' || u.hp > 0) continue;
      if (!u.backAt) u.backAt = S.now + RING.respawn * 1000;
      else if (S.now >= u.backAt) comeBack(S, u);
    }

    const best = Math.max(...m.points), first = m.points.indexOf(best), tie = m.points.filter((p) => p === best).length > 1;
    const late = t >= RING.limit;
    if (late && !S.told.overtime && (tie || m.ring.contested)) {
      S.told.overtime = true;
      emit('stage', { kind: 'overtime', x: m.ring.x, z: m.ring.z, yaw: 0, ms: RING.overtime * 1000 });
    }
    if (best >= m.goal || (late && ((!tie && !m.ring.contested) || t >= RING.limit + RING.overtime))) {
      S.lasted = t;
      m.winner = first;
      k.phase(S, 'end', ROUND.endPause);
      for (const u of S.slots) {
        if (u.cast) k.stopCast(S, u, 'cancel');
        k.endUlt(S, u);
        k.stopFlex(u);
        if (alive(u) && side(S, u) === first) k.act(u, 'win', 60000, S.now);
      }
      S.shots = [];
      S.zones = [];
      emit('round', { kind: 'end', n: 1, winner: first });
      k.cheer(S, 0.8);
    }
    return null;
  }
  return { startRing, rule, scored, comeBack, wait: CHICKEN.hatch };
}
