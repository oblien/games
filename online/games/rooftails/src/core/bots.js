// Bots. They use the same verbs, bodies and limits as people. A Patrol bot never reads who sits in a prop: it holds a suspicion for every
// object, fed only by what it saw and heard. Hider bots look for a good place with the same rating the HUD shows as paws.
import { DEG, angleDelta, clamp, lineDistance, rotate, wrap, yawTo } from './math.js';
import { BLASTERS, BOTS, CHARACTERS, GADGETS, GHOST, HIDER, KINDS, PATROL, SUSPICION, TAIL, TAUNT, TAUNTS, offered } from './tables.js';
import { MOVER } from './space.js';
import { cameraRig } from './rig.js';
import { lockPose, lockable, rateFit } from './fit.js';
import { VERBS, aimAt, energy, turnTo } from './verbs.js';
import { isLive, isYard, tauntOf } from './game.js';

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const STAND = { x: 0, z: 0 };

export function createBots(g, flow) {
  const rng = g.rng;
  let paths = 0, samples = 0, visits = new Map(), places = [], placesOf = null;

  function mindOf(cat) {
    if (cat.mind) return cat.mind;
    const level = clamp(g.s.match?.opts.level ?? g.s.lobby.opts.level ?? 1, 0, 2), L = BOTS[level], old = cat.memory ?? {};
    cat.memory = null;
    return (cat.mind = {
      level, L, hops: L.hops, char: cat.statue ? 'statue' : old.char || rng.weighted(CHARACTERS), state: '', since: g.time, until: 0, home: old.home ?? null, hitsTaken: 0,
      path: null, step: 0, goal: null, checkAt: 0, checkX: 0, checkZ: 0, stuck: 0, side: 0, sideUntil: 0, tries: [], asked: 0, next: g.time + rng.range(6000, 16000), threat: null, unseen: 0,
      sus: new Map(), seen: new Map(), cleared: new Map(), prey: null, target: -1, alertAt: 0, fireAt: 0, shots: 0, q: 0, stompAt: g.time + rng.range(14, 26) * 1000, watchUntil: 0, hunchAt: g.time + rng.range(...SUSPICION.hunch) * 1000, heard: null,
      place: -1, placeUntil: 0, inspect: null, inspectAt: 0, targetUntil: 0, lookAround: 0, lookBase: 0, thinkAt: 0, cmd: STAND, face: null, lateSay: 0,
      hit: onHit, near: onNear, sorry: onSorry, caught: onCaught, got: onGot, settle: settleNow,
    });
  }

  // ---- getting around ------------------------------------------------------------------------------------------------
  /** One step towards a point. Returns null on arrival. Furniture in the way is walked around, jumped over or left alone */
  function walk(cat, m, x, z, { run = true, close = 0.3, danger } = {}) {
    const b = cat.body, d = Math.hypot(x - b.x, z - b.z);
    if (d < close) {
      m.path = null;
      return null;
    }
    const far = !m.goal || Math.hypot(m.goal[0] - x, m.goal[1] - z) > 0.6;
    if (far || !m.path || g.time > m.pathUntil) {
      if (paths > 0) {
        paths--;
        const cost = danger ? (px, pz, cell) => g.clutter(px, pz, cell) + danger(px, pz) : g.clutter;
        m.path = (d < 1 ? null : g.nav().path(b.x, b.z, x, z, cost)) ?? [[x, z]];
        m.path.at(-1)[0] = x;
        m.path.at(-1)[1] = z;
        m.step = 0;
        m.goal = [x, z];
        m.pathUntil = g.time + 5000;
      } else if (far || !m.path) return m.path && m.goal ? steer(cat, m, m.path[Math.min(m.step, m.path.length - 1)], run) : STAND;
    }
    let point = m.path[m.step];
    while (m.step < m.path.length - 1 && Math.hypot(point[0] - b.x, point[1] - b.z) < 0.34) point = m.path[++m.step];
    return steer(cat, m, point, run);
  }
  function steer(cat, m, [x, z], run) {
    const b = cat.body, dx = x - b.x, dz = z - b.z, l = Math.hypot(dx, dz) || 1;
    let jump = false, ax = dx / l, az = dz / l;
    const f = g.space.floor(x, z, b.y + 1.2);
    if (f && f.y > b.y + 0.22 && l < 1.2 && b.ground) jump = true;
    if (g.time > m.checkAt) {
      const moved = Math.hypot(b.x - m.checkX, b.z - m.checkZ);
      if (m.checkAt && moved < 0.14 && l > 0.2) {
        m.stuck++;
        if (m.stuck % 3 === 1) m.leap = g.time + 350;
        else {
          m.side = rng.sign();
          m.sideUntil = g.time + 420;
          if (m.stuck % 3 === 0) m.path = null;
        }
      } else if (moved > 0.4) m.stuck = 0;
      [m.checkX, m.checkZ, m.checkAt] = [b.x, b.z, g.time + 400];
    }
    if (g.time < (m.leap ?? 0) && b.ground) jump = true;
    if (g.time < m.sideUntil) [ax, az] = [ax * 0.3 - az * m.side, az * 0.3 + ax * m.side];
    return { x: ax, z: az, run, jump, hold: b.flap };
  }
  /** Places worth a visit: furniture scenes in open zones */
  function sights() {
    if (placesOf === g.built) return places;
    placesOf = g.built;
    visits = new Map();
    places = [];
    const nav = g.nav();
    g.layout.places.forEach((p, i) => {
      const zone = g.space.zoneAt(p.x, p.z), c = nav.near(p.x, p.z);
      if (zone >= 0 && g.r.open[zone] && c >= 0) places.push({ i, x: nav.x(c), z: nav.z(c), y: nav.height[c], px: p.x, pz: p.z });
    });
    return places;
  }
  /** Can any Patrol cat see this body? */
  const watched = (cat, range = 16) => {
    const b = cat.body, h = cat.kind >= 0 ? KINDS[cat.kind].h * 0.6 : 0.3;
    for (const p of g.of('patrol')) {
      const d = flat(p.body, b);
      if (d < range && (d < 2 || Math.abs(angleDelta(p.lookYaw, yawTo(b.x - p.body.x, b.z - p.body.z))) < 1.1) && g.space.sees(p.body.x, p.body.y + 0.6, p.body.z, b.x, b.y + h, b.z)) return p;
    }
    return null;
  };
  const nearestPatrol = (o) => {
    let best = null, far = Infinity;
    for (const p of g.of('patrol')) if (flat(p.body, o) < far) [best, far] = [p, flat(p.body, o)];
    return [best, far];
  };

  // ---- hiders --------------------------------------------------------------------------------------------------------
  const setState = (m, state) => {
    m.state = state;
    m.since = g.time;
    m.stuck = 0;
    m.path = null;
  };
  /** One sampled hiding place next to a piece of furniture. kind: keep this shape */
  function sample(cat, m, { x, z, r = 99, kind = -1 } = {}) {
    const p = rng.pick(g.props), t = p && g.thing(p.id);
    if (!t || p.hook || g.shut(t.x, t.z) || KINDS[p.kind].cls === 'huge' || KINDS[p.kind].id === 'wanderer' || (kind >= 0 && rng.chance(0.7) && t.kind !== kind)) return null;
    if (x !== undefined && Math.hypot(t.x - x, t.z - z) > r) return null;
    const me = kind >= 0 ? kind : t.kind, k = KINDS[me], o = KINDS[t.kind], skip = cat.mover >= 0 ? MOVER + cat.mover : undefined;
    const row = rng.chance(0.75), gap = rng.range(0.03, 0.16), side = rng.sign(), [dx, dz] = row ? rotate(side * ((k.w + o.w) / 2 + gap), rng.range(-0.05, 0.05), t.yaw) : rotate(rng.range(-0.1, 0.1), side * ((k.d + o.d) / 2 + gap), t.yaw);
    const px = t.x + dx, pz = t.z + dz, yaw = wrap(t.yaw + (k.round ? rng.range(-1, 1) : 0));
    if (g.shut(px, pz) || g.space.zoneAt(px, pz) < 0) return null;
    const spot = lockPose(g.space, me, px, t.y, pz, yaw, skip, 0.3);
    if (!spot || g.shut(spot.x, spot.z) || Math.abs(spot.y - t.y) > 0.3) return null;
    const cell = g.nav().near(spot.x, spot.z);
    if (cell < 0 || Math.hypot(g.nav().x(cell) - spot.x, g.nav().z(cell) - spot.z) > 1.3) return null;
    const fit = rateFit(g.space, me, spot.x, spot.y, spot.z, spot.yaw, { skip });
    let value = fit.paws * 10 + rng.range(0, 6) + { tiny: 2, small: 4, medium: 3, large: 0, huge: -4 }[k.cls];
    for (const h of g.dryHiders()) if (h !== cat && flat(h.body, spot) < 2.4) value -= 7;
    for (const h of g.dryHiders()) if (h !== cat && h.mind?.plan && flat(h.mind.plan, spot) < 2.4) value -= 7;
    const [, danger] = nearestPatrol(spot);
    if (isLive(g.r)) value -= Math.max(0, 9 - danger) * 2 + flat(spot, cat.body) * 0.6;
    else value -= flat(spot, cat.body) * 0.35;
    return { ...spot, kind: me, source: p.id, value, floor: g.nav().height[cell], cx: g.nav().x(cell), cz: g.nav().z(cell) };
  }
  function choose(cat, m, area) {
    const L = m.L, want = isLive(g.r) ? 6 : 12;
    if (samples > 0) {
      samples--;
      m.asked++;
      const s = sample(cat, m, area);
      if (s) m.tries.push(s);
    }
    if (m.tries.length < want && m.asked < want * 6) return false;
    m.asked = 0;
    if (!m.tries.length) return true;
    const list = m.tries.sort((a, b) => b.value - a.value), [lo, hi] = L.rank, pick = list[Math.min(list.length - 1, isLive(g.r) ? rng.int(0, 2) : rng.int(lo - 1, hi - 1))];
    m.tries = [];
    if (!KINDS[pick.kind].round && rng.chance(L.crooked)) {
      const yaw = wrap(pick.yaw + rng.sign() * rng.range(25, 50) * DEG);
      if (!lockable(g.space, pick.kind, pick.x, pick.y, pick.z, yaw, cat.mover >= 0 ? MOVER + cat.mover : undefined)) pick.yaw = yaw;
    }
    m.plan = pick;
    return true;
  }
  /** Lock near the place where it stands */
  function settleNow(_, cat) {
    const b = cat.body, m = mindOf(cat);
    if (cat.mover < 0 || cat.locked) return cat.locked;
    const spot = lockPose(g.space, cat.kind, b.x, b.y, b.z, b.yaw, MOVER + cat.mover, 0.33) ?? g.space.settle(cat.kind, b.x, b.y, b.z, b.yaw, { skip: MOVER + cat.mover, reach: 1.1 });
    if (!spot) return false;
    if (flat(spot, b) > 0.3) g.warp(cat, spot.x, spot.y, spot.z, spot.yaw);
    if (!VERBS.lock(g, cat, spot)) return false;
    m.plan = null;
    setState(m, 'stay');
    return true;
  }
  function hide(cat, m) {
    const b = cat.body, live = isLive(g.r), age = g.time - m.since;
    if (!m.state) setState(m, cat.locked ? 'stay' : 'choose');
    if (cat.locked && !['stay'].includes(m.state)) setState(m, 'stay');
    if (g.r.tail?.seat === cat.seat && !m.tailed) {
      m.tailed = true;
      const bell = g.layout.bells[g.r.tail.bell];
      if (bell && nearestPatrol(bell)[1] > 8 && rng.chance([0.3, 0.45, 0.6][m.level])) {
        if (cat.mover >= 0) VERBS.burst(g, cat);
        setState(m, 'bell');
      }
    }
    switch (m.state) {
      case 'choose': {
        if (!choose(cat, m, live ? { x: b.x, z: b.z, r: 8, kind: cat.left.become < 1 ? cat.kind : -1 } : undefined)) return live && m.away ? walk(cat, m, m.away.x, m.away.z) ?? STAND : STAND;
        if (!m.plan) return void setState(m, live ? 'flee' : 'choose') ?? STAND;
        setState(m, 'go');
        return STAND;
      }
      case 'go': {
        const p = m.plan;
        if (!p) return void setState(m, 'choose') ?? STAND;
        const t = g.thing(p.source), d = flat(p, b);
        if (cat.kind !== p.kind && t && t.kind === p.kind && flat(t, b) < (live ? 2.4 : 1.9) + (live ? 0 : rng.range(0, 0.6)) && g.time > (m.tryAt ?? 0)) {
          m.tryAt = g.time + 250;
          if (VERBS.become(g, cat, { target: p.source })) setState(m, 'place');
          else if (g.time - cat.lastHit > 1200 && live && cat.left.become < 1) return void setState(m, 'flee') ?? STAND;
        } else if (cat.kind === p.kind && d < 2) setState(m, 'place');
        if (age > (live ? 7000 : 14000)) {
          m.plan = null;
          setState(m, cat.mover >= 0 && settleNow(g, cat) ? 'stay' : 'choose');
          return STAND;
        }
        return walk(cat, m, p.cx, p.cz, { run: true, close: 0.25 }) ?? steer(cat, m, [p.x, p.z], false);
      }
      case 'place': {
        const p = m.plan, d = p ? flat(p, b) : 0, up = p ? p.y - b.y : 0;
        if (!p || cat.mover < 0) return void setState(m, 'choose') ?? STAND;
        b.yaw = turnTo(b.yaw, p.yaw, 0.16);
        if (d < 0.2 && Math.abs(up) < 0.12 && b.ground) {
          if (VERBS.lock(g, cat, { x: p.x, y: p.y, z: p.z, yaw: p.yaw })) {
            m.home = { x: p.x, y: p.y, z: p.z };
            m.plan = null;
            setState(m, 'stay');
          } else if (!settleNow(g, cat)) setState(m, 'choose');
          return STAND;
        }
        if (age > (live ? 2600 : 5000)) {
          if (!settleNow(g, cat)) setState(m, 'choose');
          return STAND;
        }
        const cmd = steer(cat, m, [p.x, p.z], d > 1.4);
        if (up > 0.2 && d < 1.7 && b.ground) cmd.jump = true;
        return cmd;
      }
      case 'stay':
        if (!cat.locked && cat.mover >= 0) {
          if (!settleNow(g, cat)) setState(m, 'choose');
          return STAND;
        }
        if (cat.mover < 0) return void setState(m, 'choose') ?? STAND;
        return live ? act(cat, m) : STAND;
      case 'flee':
        return flee(cat, m);
      case 'bell': {
        const bell = g.layout.bells[g.r.tail?.bell], [p, near] = nearestPatrol(b);
        if (!bell || cat.mover >= 0) return void setState(m, 'choose') ?? STAND;
        if (near < 3.4 && flat(b, bell) > 3) {
          m.threat = { x: p.body.x, z: p.body.z };
          return void setState(m, 'flee') ?? STAND;
        }
        return walk(cat, m, bell.x, bell.z, { close: 0.5, danger: afraid(cat) }) ?? STAND;
      }
    }
    return STAND;
  }
  /** Small things a locked cat cannot leave alone */
  function act(cat, m) {
    const b = cat.body, [p, near] = nearestPatrol(b);
    if (g.time < m.next) return STAND;
    m.next = g.time + rng.range(700, 1500);
    if (near < 3.2 && g.time >= cat.at.hairball && m.hitsTaken && rng.chance(0.25 + m.level * 0.2)) VERBS.hairball(g, cat, { yaw: yawTo(p.body.x - b.x, p.body.z - b.z) });
    if (m.char === 'showoff' && near < 8 && near > 2.2 && g.time >= cat.at.taunt && rng.chance(0.45)) {
      VERBS.taunt(g, cat, { n: rng.chance(0.6) ? tauntOf(g, cat.seat) : rng.int(0, 3) });
      m.next = g.time + rng.range(6000, 11000);
      if (rng.chance(0.3)) shuffle(cat, m, 0);
      return STAND;
    }
    if (m.char === 'fidget' && g.time > (m.fidgetAt ??= g.time + rng.range(5000, 16000))) {
      m.fidgetAt = g.time + rng.range(12000, 20000);
      if (!watched(cat) || rng.chance(0.14)) shuffle(cat, m, rng.range(0.5, 1.5));
      return STAND;
    }
    if (m.level > 0 && cat.left.decoy > 0 && near > 7 && !watched(cat) && rng.chance(0.012 * m.level) && VERBS.decoy(g, cat)) setState(m, 'choose');
    return STAND;
  }
  function shuffle(cat, m, reach) {
    const b = cat.body, skip = MOVER + cat.mover, a = rng() * 6.28, yaw = wrap(b.yaw + (KINDS[cat.kind].round ? 0 : rng.range(-0.3, 0.3)));
    for (let i = 0; i < 6; i++) {
      const spot = lockPose(g.space, cat.kind, b.x + Math.sin(a + i) * reach, b.y, b.z + Math.cos(a + i) * reach, yaw, skip, 0.2);
      if (!spot || g.shut(spot.x, spot.z)) continue;
      VERBS.unlock(g, cat);
      m.plan = { ...spot, kind: cat.kind, source: -1, cx: spot.x, cz: spot.z };
      return setState(m, 'place');
    }
  }
  const afraid = (cat) => {
    const list = g.patrol().map((p) => p.body);
    return (x, z) => {
      let c = 0;
      for (const p of list) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < 6) c += (6 - d) * 1.6;
      }
      return c;
    };
  };
  function flee(cat, m) {
    const b = cat.body, age = g.time - m.since, [p, near] = nearestPatrol(b), foe = watched(cat, 18);
    m.unseen = foe ? 0 : m.unseen + g.dt * 1000;
    if (!m.away) {
      const t = m.threat ?? p?.body ?? b, rows = sights();
      let best = null, top = -Infinity;
      for (let i = 0; i < 9 && rows.length; i++) {
        const q = rng.pick(rows), d = flat(q, b), from = Math.hypot(q.x - t.x, q.z - t.z), toward = ((q.x - b.x) * (t.x - b.x) + (q.z - b.z) * (t.z - b.z)) / ((d || 1) * (Math.hypot(t.x - b.x, t.z - b.z) || 1));
        const value = Math.min(from, 16) + (g.space.sees(t.x, (p?.body.y ?? b.y) + 0.6, t.z, q.x, q.y + 0.4, q.z) ? 0 : 6) - Math.max(0, toward) * 9 - Math.abs(d - 9) * 0.5 + rng.range(0, 3);
        if (d > 3 && value > top) [best, top] = [q, value];
      }
      m.away = best ?? { x: b.x, z: b.z };
    }
    if (cat.mover >= 0 && p && near < 6.5 && foe && cat.dry > HIDER.burst.dry && g.time > cat.at.burst && b.glide > 1.4 && !m.leaving && rng.chance([0.004, 0.011, 0.02][m.level])) m.leaving = g.time;
    if (p && near < 3.4 && g.time >= cat.at.hairball && rng.chance([0.01, 0.03, 0.06][m.level])) VERBS.hairball(g, cat, { yaw: yawTo(p.body.x - b.x, p.body.z - b.z) });
    if (m.leaving) {
      // Jump, jump: the disguise pops and the wings open.
      const t = g.time - m.leaving, cmd = walk(cat, m, m.away.x, m.away.z, { danger: afraid(cat) }) ?? { ...STAND };
      if (cat.mover >= 0 && !b.ground && t > 130) {
        VERBS.burst(g, cat);
        return { ...cmd, jump: true, hold: true };
      }
      if (t > 2600) m.leaving = 0;
      return { ...cmd, jump: b.ground && cat.mover >= 0, hold: true };
    }
    const cmd = walk(cat, m, m.away.x, m.away.z, { danger: afraid(cat) });
    if ((m.unseen > (m.level ? 700 : 1300) && g.time - cat.lastHit > 1300 && (near > 5 || m.unseen > 1800)) || (!cmd && !foe) || age > 9000) {
      m.away = null;
      m.plan = null;
      setState(m, 'choose');
      return cmd ?? STAND;
    }
    if (!cmd) m.away = null;
    return cmd ?? STAND;
  }
  function onHit(_, cat, by) {
    const m = mindOf(cat);
    m.hitsTaken++;
    m.threat = by ? { x: by.body.x, z: by.body.z } : null;
    m.away = null;
    m.tries = [];
    if (m.char === 'statue' && m.hitsTaken < 2 && !cat.locked && cat.mover >= 0) return void settleNow(g, cat);
    if (m.state !== 'flee' && !cat.locked) setState(m, 'flee');
    else if (cat.locked && m.hitsTaken > 1) {
      VERBS.bolt(g, cat);
      setState(m, 'flee');
    }
  }
  function onNear(_, cat, by) {
    const m = mindOf(cat);
    if (!cat.locked || !(m.char === 'bolter' || (m.char === 'fidget' && rng.chance(0.25)))) return;
    m.threat = { x: by.body.x, z: by.body.z };
    m.away = null;
    VERBS.bolt(g, cat);
    setState(m, 'flee');
  }

  // ---- ghosts --------------------------------------------------------------------------------------------------------
  function float(cat, m, dt) {
    const b = cat.body, live = isLive(g.r) && g.time > cat.at.ghost;
    if (!live) return;
    if (!m.prank || g.time > m.prank.until) {
      m.prank = null;
      const patrol = g.patrol().filter((p) => g.time > p.soakedUntil), rows = patrol.filter((p) => !p.bot), p = rng.pick(rows.length && rng.chance(0.7) ? rows : patrol);
      if (!p) return;
      const active = [...g.of('ghost')].filter((c) => c.bot).sort((x, y) => x.seat - y.seat).slice(0, SUSPICION.ghosts).includes(cat);
      let best = null;
      if (active)
        for (let i = 0; i < 14; i++) {
          const q = rng.pick(g.props), t = g.thing(q.id);
          if (!t) continue;
          const d = flat(t, p.body);
          if (d < 2 || d > 8 || Math.abs(angleDelta(p.lookYaw, yawTo(t.x - p.body.x, t.z - p.body.z))) > 0.9 || g.dryHiders().some((h) => flat(h.body, t) < GHOST.clear + 0.1) || !g.space.sees(p.body.x, p.body.y + 0.7, p.body.z, t.x, t.y + t.h * 0.7, t.z)) continue;
          best = t;
          break;
        }
      m.prank = { id: best?.id ?? -1, x: best?.x ?? p.body.x + rng.range(-3, 3), y: (best?.y ?? p.body.y) + 1.1, z: best?.z ?? p.body.z + rng.range(-3, 3), until: g.time + 5000, at: g.time + rng.range(400, 1600) };
    }
    const q = m.prank, dx = q.x - b.x, dy = q.y - b.y, dz = q.z - b.z, d = Math.hypot(dx, dy, dz), v = Math.min(d > 1.6 ? 7 : 1.2, d / dt) * dt;
    if (d > 0.4) {
      b.x += (dx / d) * v;
      b.y += (dy / d) * v;
      b.z += (dz / d) * v;
      b.yaw = turnTo(b.yaw, yawTo(dx, dz), 5 * dt);
      cat.lookYaw = b.yaw;
    }
    if (q.id >= 0 && d < 2.6 && g.time > q.at && g.time > (m.prankAt ?? 0)) {
      const tail = g.r.phase === 'tail', how = rng.weighted([['twitch', 6], ['hop', 3], ['whistle', 1]]);
      if (energy(g, cat) >= GHOST[how] && VERBS.haunt(g, cat, { target: q.id, how })) m.prankAt = g.time + rng.range(...(tail ? [1800, 4200] : [4500, 9000]));
      m.prank = null;
    }
  }

  // ---- patrol --------------------------------------------------------------------------------------------------------
  function suspect(m, id, n, t) {
    if ((m.cleared.get(id) ?? 0) > g.time) n *= 0.35;
    const s = m.sus.get(id) ?? { v: 0, at: g.time };
    s.v = Math.min(1.2, Math.max(0, s.v - ((g.time - s.at) / 1000) * SUSPICION.fade) + n);
    s.at = g.time;
    if (t) [s.x, s.y, s.z] = [t.x, t.y, t.z];
    m.sus.set(id, s);
    return s.v;
  }
  const level = (m, id) => {
    const s = m.sus.get(id);
    return s ? Math.max(0, s.v - ((g.time - s.at) / 1000) * SUSPICION.fade) : 0;
  };
  function canSee(cat, m, x, y, z, range = m.L.sight) {
    const b = cat.body, d = Math.hypot(x - b.x, z - b.z);
    if (d > range || (d > 1.4 && Math.abs(angleDelta(cat.lookYaw, yawTo(x - b.x, z - b.z))) > (m.L.cone / 2) * DEG)) return false;
    return g.space.sees(b.x, b.y + 0.62, b.z, x, y, z);
  }
  /** First sight of a thing since a while, or the first time from close by? */
  function fresh(m, id, d) {
    const s = m.seen.get(id), again = !s || g.time - s[0] > 9000, close = d < 4.5;
    m.seen.set(id, [g.time, close || (!again && s[1])]);
    return again || (close && !s[1]);
  }
  /** What the bot sees now. dt = seconds since its last look */
  function look(cat, m, dt) {
    const r = g.r;
    for (const mv of r.movers.values()) {
      const id = MOVER + mv.id, k = KINDS[mv.kind], y = mv.y + k.h * 0.6;
      if (!canSee(cat, m, mv.x, y, mv.z)) continue;
      const walks = mv.act !== 'still' && mv.act !== 'hop';
      if (walks) {
        const robot = k.id === 'wanderer' && mv.act === 'walk';
        if (!robot) suspect(m, id, SUSPICION.paws * dt * (mv.act === 'run' ? 2.2 : 1.3), mv);
        m.seen.delete(id);
      } else {
        // Was that always there? One look per visit and a second one from close by, better eyes notice more.
        if (fresh(m, id, flat(mv, cat.body)) && rng.chance(m.L.notice * odd(id, mv) * (g.time < m.alarm ? 1.5 : 1))) suspect(m, id, SUSPICION.isNew, mv);
      }
      if (m.prey?.id === id) Object.assign(m.prey, { x: mv.x, y: mv.y, z: mv.z, at: g.time });
    }
    for (const [id, p] of r.moved) {
      if (!p || !canSee(cat, m, p.x, p.y + 0.15, p.z)) continue;
      if (fresh(m, id, flat(p, cat.body)) && rng.chance(m.L.notice)) suspect(m, id, SUSPICION.isNew * 0.8, p);
    }
    for (const h of g.dryHiders()) {
      if (h.mover >= 0 || h.unseen > g.time || !canSee(cat, m, h.body.x, h.body.y + 0.25, h.body.z)) continue;
      if (!m.prey || m.prey.seat !== h.seat) {
        if (m.prey && g.time - m.prey.at < 500) continue;
        m.prey = { seat: h.seat, id: -1 };
        m.alertAt = Math.max(m.alertAt, g.time + 450);
        mark(cat, m, '!', 3);
      }
      Object.assign(m.prey, { x: h.body.x, y: h.body.y, z: h.body.z, at: g.time });
    }
  }
  /** Everything people hear and see happens to bots through the same events */
  g.onEvent = (name, d) => {
    if (!g.r || !isLive(g.r)) return;
    for (const cat of g.of('patrol')) {
      const m = cat.mind;
      if (!m || !cat.driven || g.time < cat.soakedUntil) continue;
      const b = cat.body, p = d.at ? { x: d.at[0], y: d.at[1], z: d.at[2] } : null, far = p ? flat(p, b) : 0;
      if (name === 'taunt' || (name === 'haunt' && d.how === 'whistle')) {
        const at = p ?? { x: d.to[0], y: d.to[1], z: d.to[2] }, reach = d.auto ? TAUNT.autoHear : TAUNTS[d.n].hear, away = flat(at, b);
        if (away > reach) continue;
        const e = m.L.earError * (0.4 + 0.6 * Math.min(1, away / 14)) * Math.sqrt(rng()), a = rng() * 6.28, x = at.x + Math.sin(a) * e, z = at.z + Math.cos(a) * e;
        let best = null, near = 2.4;
        g.space.around(x, z, 2.4, (i) => {
          const q = Math.hypot(i.x - x, i.z - z);
          if (q < near && Math.abs(i.y - at.y) < 1.6) [best, near] = [i, q];
        });
        if (best) suspect(m, best.id, SUSPICION.whistle, best);
        m.heard = { x, z, at: g.time };
        m.alarm = g.time + 7000;
        if (best && rng.chance(0.25)) mark(cat, m, '?', 0);
      } else if (name === 'late') {
        // It squeaks. Who sees it knows enough, who only hears it turns around.
        const mv = g.r.movers.get(d.m), near = mv ? flat(mv, b) : 99;
        if (near > 9) continue;
        if (canSee(cat, m, mv.x, mv.y + 0.3, mv.z, 9)) suspect(m, MOVER + d.m, SUSPICION.late + 0.35, mv);
        else if (!m.prey && m.target < 0) {
          suspect(m, MOVER + d.m, SUSPICION.late, mv);
          Object.assign(m, { heard: { x: mv.x + rng.range(-1, 1), z: mv.z + rng.range(-1, 1), at: g.time }, watchUntil: 0 });
        }
      } else if (name === 'shot') {
        // MEOW! Somebody found something, that is worth a run.
        const at = { x: d.to[0][0], z: d.to[0][2] };
        if (d.soak > 0 && d.s !== cat.seat && !m.prey && m.target < 0 && flat(at, b) < SUSPICION.help) Object.assign(m, { heard: { ...at, at: g.time }, alarm: g.time + 6000, inspect: null });
      } else if (name === 'haunt') {
        const t = g.thing(d.p);
        if (t && canSee(cat, m, t.x, t.y + t.h * 0.7, t.z)) suspect(m, d.p, d.how === 'hop' ? 0.55 : 0.45, t);
      } else if (name === 'poof' || name === 'bolt' || name === 'settle') {
        if (canSee(cat, m, p.x, p.y + 0.3, p.z)) suspect(m, MOVER + d.m, name === 'settle' ? 0.25 : 0.9, p);
      } else if (name === 'burst') {
        if (m.prey?.id === MOVER + d.m || canSee(cat, m, p.x, p.y + 0.4, p.z)) m.prey = { seat: d.s, id: -1, ...p, at: g.time };
      } else if (name === 'hairball') m.alarm = g.time + 4000;
      if (far < 0) return;
    }
  };
  function mark(cat, m, sign, n) {
    if (g.time < (m.sayAt ?? 0)) return;
    m.sayAt = g.time + (sign === '!' ? 2200 : 4200);
    VERBS.say(g, cat, { n, mark: sign });
  }
  function onSorry(_, cat, prop) {
    const m = mindOf(cat), id = m.target >= 0 ? m.target : prop;
    m.sus.delete(id);
    m.cleared.set(id, g.time + 45000);
    if (prop >= 0) {
      m.sus.delete(prop);
      m.cleared.set(prop, g.time + 45000);
    }
    m.target = -1;
    if (rng.chance(0.5)) {
      m.sayAt = 0;
      cat.at.say = 0;
      VERBS.say(g, cat, { n: 5 });
      m.sayAt = g.time + 3000;
    }
  }
  /** Water met a cat. Follow that thing with the eyes */
  function onGot(_, cat, prey) {
    const m = mindOf(cat);
    m.prey = { seat: prey.seat, id: prey.mover >= 0 ? MOVER + prey.mover : -1, x: prey.body.x, y: prey.body.y, z: prey.body.z, at: g.time };
    // The surprise costs a moment, that is when the furniture gets away.
    m.fireAt = Math.max(m.fireAt, g.time + rng.range(0.35, 0.8) * 1000 * m.L.react);
  }
  function onCaught(_, cat) {
    const m = mindOf(cat);
    m.prey = null;
    m.target = -1;
  }
  function shoot(cat, m, t, wild) {
    const b = cat.body, B = BLASTERS[cat.blaster];
    const aimNow = (yaw, pitch) => cameraRig({ role: 'patrol', kind: -1, locked: false, x: b.x, y: b.y, z: b.z, zoom: 0, portrait: false, mover: -1 }, yaw, pitch, g.space).aim;
    let [yaw, pitch] = aimAt({ x: b.x, y: b.y + 0.7, z: b.z }, t);
    const o = aimNow(yaw, pitch);
    [yaw, pitch] = aimAt(o, t);
    const e = m.L.aim * DEG * wild;
    yaw = wrap(yaw + rng.gauss(0, e));
    pitch = clamp(pitch + rng.gauss(0, e * 0.6), -1.2, 1.05);
    m.fireAt = g.time + B.every * 1000 * rng.range(1.02, 1.35);
    m.shots++;
    return VERBS.fire(g, cat, { q: ++m.q, x: o.x, y: o.y, z: o.z, yaw, pitch, seen: g.time, charge: 1 });
  }
  function hunt(cat, m, dt) {
    const b = cat.body, B = BLASTERS[cat.blaster];
    if (g.time < cat.soakedUntil) return STAND;
    if (g.time >= m.thinkAt) {
      look(cat, m, (g.time - (m.lookedAt ?? g.time - 130)) / 1000);
      m.lookedAt = g.time;
      m.thinkAt = g.time + 130;
      decide(cat, m);
    }
    const prey = m.prey;
    // 1. Something with legs runs in front of us.
    if (prey) {
      const lost = g.time - prey.at;
      if (lost > 3000) {
        m.prey = null;
        m.heard = { x: prey.x, z: prey.z, at: g.time };
        m.alarm = g.time + 9000;
        mark(cat, m, '?', 3);
      } else return chase(cat, m, prey, lost, dt);
    }
    // 2. That thing there.
    if (m.target >= 0) {
      const t = remembered(m, m.target);
      if (!t || level(m, m.target) < 0.3 || m.shots > 7 || g.time > m.targetUntil) {
        if (t && m.shots > 7) m.cleared.set(m.target, g.time + 20000);
        m.sus.delete(m.target);
        m.target = -1;
      } else return approach(cat, m, t, dt, B);
    }
    if (g.time < m.watchUntil) return STAND;
    if (m.inspect) {
      const cmd = inspect(cat, m, dt);
      if (cmd) return cmd;
    }
    // 3. A noise.
    if (m.heard) {
      if (g.time - m.heard.at > 9000 || flat(m.heard, b) < 1.4) {
        if (g.time - m.heard.at < 9000) {
          m.lookAround = g.time + 1500;
          m.lookBase = cat.lookYaw;
        }
        m.heard = null;
      } else {
        const cmd = walk(cat, m, m.heard.x, m.heard.z, { run: flat(m.heard, b) > 6, close: 1.2 });
        if (cmd) return face(cat, m, cmd, dt);
        m.heard = null;
      }
    }
    if (g.time < m.lookAround) {
      cat.lookYaw = turnTo(cat.lookYaw, m.lookBase + Math.sin((m.lookAround - g.time) / 260) * 1.1, 4 * dt);
      cat.lookPitch = -0.22;
      return STAND;
    }
    if (cat.tank < B.tank * 0.5 && !cat.reloadAt) VERBS.reload(g, cat);
    // 4. The usual round.
    const list = sights();
    if (g.time > m.placeUntil) m.place = -1;
    if (m.place < 0 || !list[m.place]) {
      m.placeUntil = g.time + 11000;
      let best = -1, top = -1;
      list.forEach((p, i) => {
        const value = (Math.min(80, (g.time - (visits.get(i) ?? g.time - 60000)) / 1000) * rng.range(0.6, 1.4)) / (5 + flat(p, b));
        if (value > top) [best, top] = [i, value];
      });
      m.place = best;
      if (best >= 0) visits.set(best, g.time);
      m.path = null;
    }
    const p = list[m.place];
    if (!p) return STAND;
    const cmd = walk(cat, m, p.x, p.z, { run: flat(p, b) > 7, close: 0.9 });
    if (!cmd || m.stuck > 5) {
      m.stuck = 0;
      m.place = -1;
      m.lookBase = yawTo(p.px - b.x, p.pz - b.z);
      m.lookAround = g.time + rng.range(900, 2000);
      return STAND;
    }
    return face(cat, m, cmd, dt);
  }
  const face = (cat, m, cmd, dt) => {
    if (cmd.x || cmd.z) cat.lookYaw = wrap(turnTo(cat.lookYaw, yawTo(cmd.x, cmd.z) + Math.sin(g.time / 700 + cat.seat) * 0.35, 5 * dt));
    cat.lookPitch = -0.15;
    return cmd;
  };
  /** The thing where this bot has last seen it. Nobody knows where something went that ran around a corner */
  function remembered(m, id) {
    const t = g.thing(id), s = m.sus.get(id);
    if (!t || id < MOVER || s?.x === undefined || flat(t, s) < 0.5) return t;
    return { ...t, x: s.x, y: s.y, z: s.z, gone: true };
  }
  /** How much a thing looks out of place. People see the same: alone, in the way, crooked */
  const odd = (id, t) => (id >= MOVER ? [1.55, 1.25, 1, 0.72][rateFit(g.space, t.kind, t.x, t.y, t.z, t.yaw, { skip: id }).paws] : 1);
  /** Walk up to something fishy and have a good look. Tension for whoever sits in it */
  function inspect(cat, m, dt) {
    const i = m.inspect, b = cat.body, t = remembered(m, i.id), done = (guilty) => {
      m.inspect = null;
      m.inspectAt = g.time + rng.range(1500, 3500);
      if (guilty) suspect(m, i.id, 0.75, t);
      else {
        m.sus.delete(i.id);
        m.cleared.set(i.id, g.time + rng.range(18000, 30000));
      }
      return null;
    };
    if (!t || g.time > i.until) return done(false);
    const mid = { x: t.x, y: t.y + t.h * 0.55, z: t.z }, d = flat(t, b), sees = d < 3.4 && g.space.sees(b.x, b.y + 0.7, b.z, mid.x, mid.y, mid.z);
    if (!sees) {
      i.look = 0;
      const cmd = m.stuck > 4 ? null : walk(cat, m, t.x, t.z, { run: d > 8, close: 1.1 });
      return cmd ? face(cat, m, cmd, dt) : done(false);
    }
    turnAt(cat, mid, dt, 5);
    i.look += dt;
    if (i.look < i.seconds) return d > 2.2 ? { ...steer(cat, m, [t.x, t.z], false), run: false } : STAND;
    // It remembers the tidy room from before the hunt, more or less. Untouched things only fool it now and then.
    const strange = i.id >= MOVER || !!g.r.moved.get(i.id);
    return done(!t.gone && rng.chance(strange ? Math.min(0.95, m.L.check * odd(i.id, t)) : m.L.fooled));
  }
  function decide(cat, m) {
    const b = cat.body, S = PATROL.stomp;
    if (m.prey) return;
    if (m.target < 0) {
      let best = -1, top = SUSPICION.shoot, fishy = -1, maybe = SUSPICION.look;
      for (const [id, s] of m.sus) {
        const v = level(m, id), t = v > 0.05 ? g.thing(id) : null;
        if (!t) {
          m.sus.delete(id);
          continue;
        }
        if (v >= top - 1e-6 && flat(t, b) < 15) [best, top] = [id, v];
        else if (v > maybe && !m.inspect && g.time > m.inspectAt && flat(t, b) < 11) [fishy, maybe] = [id, v];
      }
      if (best >= 0) {
        m.target = best;
        m.targetUntil = g.time + 8000;
        m.inspect = null;
        m.shots = 0;
        m.alertAt = g.time + m.L.react * 1000 * rng.range(0.85, 1.25);
        mark(cat, m, '!', 0);
      } else if (fishy >= 0) {
        m.inspect = { id: fishy, until: g.time + 8000, look: 0, seconds: rng.range(0.6, 1.3) * m.L.react };
        m.stuck = 0;
        mark(cat, m, '?', rng.pick([0, 3, 4]));
      }
    }
    // Hunches: people-like nonsense, sometimes suspiciously close to somebody. The director picks, not the bot.
    if (m.target < 0 && g.time > m.hunchAt) {
      m.hunchAt = g.time + rng.range(...SUSPICION.hunch) * 1000;
      const close = rng.chance(SUSPICION.hunchNear) ? g.dryHiders().filter((h) => flat(h.body, b) < 13) : [], spot = close.length ? rng.pick(close).body : b, reach = close.length ? SUSPICION.hunchReach : 7, rows = [];
      g.space.around(spot.x, spot.z, reach, (i) => {
        if (i.id < MOVER && flat(i, b) > 1.2) rows.push(i);
      });
      const pick = rng.shuffle(rows).slice(0, 8).find((i) => (m.cleared.get(i.id) ?? 0) < g.time && canSee(cat, m, i.x, i.y + i.h * 0.7, i.z, 12));
      if (pick) suspect(m, pick.id, 0.85, pick);
    }
    // A stomp where something whistled, or in a room full of things.
    if (g.time > m.stompAt && g.time >= cat.at.stomp && g.time - g.r.since > SUSPICION.mercy * 500) {
      let count = 0, warm = m.heard && flat(m.heard, b) < 4;
      g.space.around(b.x, b.z, S.reach - 0.5, (i) => {
        count++;
        if (level(m, i.id) > 0.25) warm = true;
      });
      if ((warm && count > 4) || (count > 14 && rng.chance(0.05))) {
        if (VERBS.stomp(g, cat)) {
          m.stompAt = g.time + SUSPICION.stompEvery * 1000 * (g.pressure() ? 0.6 : 1);
          m.watchUntil = g.time + 1700;
        }
      }
    }
  }
  function turnAt(cat, t, dt, speed = 7) {
    const [yaw, pitch] = aimAt({ x: cat.body.x, y: cat.body.y + 0.7, z: cat.body.z }, t);
    cat.lookYaw = wrap(turnTo(cat.lookYaw, yaw, speed * dt));
    cat.lookPitch = pitch;
    return Math.abs(angleDelta(cat.lookYaw, yaw));
  }
  /** Walk up to a suspicious object and give it some water */
  function approach(cat, m, t, dt, B) {
    const b = cat.body, d = flat(t, b), mid = { x: t.x, y: t.y + t.h * 0.55, z: t.z }, sees = g.space.sees(b.x, b.y + 0.7, b.z, mid.x, mid.y, mid.z), good = B.drops > 1 ? 3.6 : 7;
    if (KINDS[t.kind].cls === 'tiny' && d < 1.05 && g.time > cat.at.swat && g.time > m.alertAt) {
      VERBS.swat(g, cat, { target: t.id });
      m.cleared.set(t.id, g.time + 15000);
      m.sus.delete(t.id);
      m.target = -1;
      return STAND;
    }
    if (!sees || d > good) {
      if (m.stuck > 4) {
        m.sus.delete(m.target);
        m.target = -1;
        m.stuck = 0;
      }
      return face(cat, m, walk(cat, m, t.x, t.z, { run: d > 9, close: 1.3 }) ?? STAND, dt);
    }
    const off = turnAt(cat, mid, dt);
    if (off < 0.12 && g.time > m.alertAt && g.time > m.fireAt && cat.tank > 0 && !cat.reloadAt && g.time > cat.jamUntil) shoot(cat, m, mid, 1);
    return d > good * 0.75 ? { ...steer(cat, m, [t.x, t.z], false), run: false } : STAND;
  }
  function chase(cat, m, prey, lost, dt) {
    const b = cat.body, body = prey.id >= 0 ? g.r.movers.get(prey.id - MOVER) : g.cat(prey.seat)?.body, sees = lost < 260 && body;
    // Eyes need a moment. The bot aims where the thing was just before.
    const speed = sees ? Math.hypot(body.x - (prey.lx ?? body.x), body.z - (prey.lz ?? body.z)) / dt : 0;
    if (sees) [prey.lx, prey.lz] = [body.x, body.z];
    const t = { x: prey.x, y: prey.y + (prey.id >= 0 && body ? KINDS[body.kind].h * 0.55 : 0.22), z: prey.z }, d = flat(t, b), off = turnAt(cat, t, dt, 5.5);
    if (sees && off < 0.2 && d < 11 && g.time > m.alertAt && g.time > m.fireAt && cat.tank > 0 && !cat.reloadAt && g.time > cat.jamUntil) shoot(cat, m, t, 1.25 + Math.min(6, speed) * 0.55);
    if (d < 2.6 && sees) return STAND;
    return walk(cat, m, prey.x, prey.z, { run: true, close: 1 }) ?? STAND;
  }

  // ---- the yard ------------------------------------------------------------------------------------------------------
  function play(cat, m) {
    const b = cat.body, y = g.layout.yard;
    if (g.time > m.until) {
      m.until = g.time + rng.range(2500, 7000);
      if (cat.locked) VERBS.bolt(g, cat);
      const near = [...g.r.cats.values()].filter((c) => c !== cat && c.mover < 0 && flat(c.body, b) < 6);
      if (cat.mover < 0 && near.length && rng.chance(0.4)) {
        const t = rng.pick(near).body, [yaw, pitch] = aimAt({ x: b.x, y: b.y + 0.5, z: b.z }, { x: t.x, y: t.y + 0.25, z: t.z });
        cat.lookYaw = b.yaw = yaw;
        VERBS.fire(g, cat, { q: ++m.q, x: b.x, y: b.y + 0.5, z: b.z, yaw, pitch, seen: g.time });
      } else if (cat.mover < 0 && rng.chance(0.5)) {
        let best = null;
        g.space.around(b.x, b.z, 3, (i) => void (best = i.id < MOVER ? i : best));
        if (best) VERBS.become(g, cat, { target: best.id });
      } else if (cat.mover >= 0) rng.chance(0.6) ? settleNow(g, cat) : VERBS.burst(g, cat);
      const a = rng() * 6.28, d = rng() * y.r * 0.7;
      m.spot = { x: y.x + Math.sin(a) * d, z: y.z + Math.cos(a) * d };
    }
    if (cat.locked || !m.spot) return STAND;
    return walk(cat, m, m.spot.x, m.spot.z, { run: false, close: 0.6 }) ?? STAND;
  }

  return {
    begin() {
      paths = 2;
      samples = 3;
    },
    think(cat, dt) {
      const m = mindOf(cat);
      if (isYard(g.r)) return play(cat, m);
      if (g.r.over && cat.role === 'patrol') return STAND;
      if (cat.role === 'ghost') return void float(cat, m, dt);
      if (cat.role === 'patrol') return isLive(g.r) ? hunt(cat, m, dt) : STAND;
      return cat.role === 'hider' ? hide(cat, m) : STAND;
    },
    mindOf, offered, flow, TAIL, GADGETS, lineDistance,
  };
}
