// From the yard through the rounds to the podium: who hunts, how long, when it is over, what counts. Runs on the host.
import { createRng, hash } from '../../../../shared/rng.js';
import { DEG, angleDelta, clamp, cm, lineDistance, rotate, wrap, yawTo } from './math.js';
import { AWARDS, BLASTERS, CATS, GADGETS, GHOST, HIDER, HUMANS_HUNT, KINDS, MODES, NERVE, PATROL, POINTS, ROUNDS, TAIL, TIMES, WHISTLES, CAPACITY, offered, roundPlan } from './tables.js';
import { MOVER } from './space.js';
import { openZones } from './dress.js';
import { moveBody } from './motor.js';
import { FLAG } from './wire.js';
import { at3, createCat, isLive, isYard, newStats, storyScore, sum } from './game.js';
import { autoWhistle, dress, energy, equip, gun, late, sound } from './verbs.js';
import { tauntOf } from './game.js';

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times');

/** @param {ReturnType<import('./game.js').createGame>} g @param {any} lobby shared/lobby.js */
export function createFlow(g, lobby) {
  const people = () => g.seats.filter((s) => !s.isBot);
  /** Number of seats a round should have */
  const seatsWanted = (opts, humans) => Math.min(CAPACITY, Math.max(humans, opts.fill || 0, humans < 2 ? 2 : 0));

  // ---- the yard ----------------------------------------------------------------------------------------------------
  function yard(phase = 'lobby') {
    const s = g.s, want = s.lobby.opts.world, world = g.playable.includes(want) ? want : phase === 'podium' && s.round ? s.round.world : g.defaultWorld;
    s.round = blank(phase, world, hash('yard', world, s.count++), g.worlds[world].layout.zones.map(() => true));
    if (phase === 'podium') s.round.result = s.last;
    g.enter(s, g.ctx);
    for (const seat of g.seats) spawnYard(seat);
  }
  function spawnYard(seat) {
    const y = g.layout.yard, a = seat.index * 2.4, d = Math.min(y.r * 0.6, 1.2 + seat.index * 0.25), spot = g.freeSpot(y.x + Math.sin(a) * d, y.z + Math.cos(a) * d, y.y), yaw = yawTo(y.x - spot.x, y.z - spot.z);
    const cat = createCat(seat.index, 'yard', { ...spot, yaw, bot: seat.isBot, time: g.time });
    g.r.cats.set(seat.index, cat);
    g.warp(cat, spot.x, spot.y, spot.z, yaw, 1);
    return cat;
  }
  function blank(phase, world, seed, open) {
    return {
      phase, since: g.time, endsAt: 0, total: 0, world, mode: g.s.lobby.opts.mode, seed, open, plan: roundPlan(2), golden: false, of: 0, tail: null, event: null,
      cats: new Map(), movers: new Map(), moved: new Map(), items: [], haunts: new Map(), zoneRest: {}, stomps: [], tidy: [], caught: [], sorry: {}, hurt: 0,
      lastCatch: 0, lastDanger: 0, over: null, stopped: -1, winner: '', escaped: -1, reveal: null, result: null, skips: [], eased: false,
    };
  }

  // ---- match and rounds --------------------------------------------------------------------------------------------
  function startMatch() {
    const s = g.s, L = s.lobby, n = people().length;
    const world = g.playable.includes(L.opts.world) ? L.opts.world : g.playable[createRng(hash('surprise', s.count, g.time)).int(0, g.playable.length - 1)];
    s.match = {
      n: ++s.count, world, mode: offered(MODES).some((m) => m.id === L.opts.mode) ? L.opts.mode : 'classic', opts: { ...L.opts }, round: 0, rounds: L.opts.rounds || turns(n, L.opts),
      hunted: {}, totals: {}, stats: {}, grudges: {}, next: null, shift: 1,
    };
    for (const seat of g.seats) s.match.totals[seat.index] = 0;
    startRound();
  }
  /** Rounds until every person has hunted once */
  function turns(humans, opts) {
    const n = clamp(humans, 0, CAPACITY), plan = roundPlan(seatsWanted(opts, n), opts.patrol), each = clamp(HUMANS_HUNT[n], 1, plan.patrol);
    return Math.max(ROUNDS[n], Math.ceil(n / each));
  }
  /** Bots make up the numbers again after somebody came or left */
  function level() {
    const s = g.s, wanted = seatsWanted(s.match.opts, people().length);
    s.busy = true;
    while (g.ctx.seats.length > wanted) {
      const extra = g.ctx.seats.filter((x) => x.isBot && s.lobby.seats[x.id]?.filled).at(-1);
      if (!extra) break;
      g.ctx.removeBot(extra.id);
      delete s.match.totals[extra.index];
    }
    while (g.ctx.seats.length < wanted) {
      const seat = g.ctx.addBot();
      if (!s.lobby.seats[seat.id]) break;
      s.lobby.seats[seat.id].filled = true;
      s.match.totals[seat.index] ??= average() * 0.7;
    }
    s.busy = false;
    g.enter(s, g.ctx);
  }
  const average = () => {
    const all = Object.values(g.s.match?.totals ?? {});
    return all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : 0;
  };
  /** Seat indices that hunt in the coming round */
  function pickHunters(round) {
    const m = g.s.match, humans = people(), bots = g.seats.filter((s) => s.isBot), plan = roundPlan(g.seats.length, m.opts.patrol), rng = createRng(hash(m.n, round, 'hunters'));
    let chosen = [];
    const order = rng.shuffle(humans.map((s) => s.index)).sort((a, b) => (m.hunted[a] ?? 0) - (m.hunted[b] ?? 0) || (round > 1 ? (m.totals[a] ?? 0) - (m.totals[b] ?? 0) : 0));
    if (humans.length === 1) chosen = round % 2 === 0 ? [humans[0].index] : [];
    else if (humans.length === 2 && plan.patrol > 1) {
      // A hunts, B hunts, both hunt, both hide.
      const step = (round - 1) % 4, [a, b] = humans.map((s) => s.index).sort((x, y) => x - y), first = (m.n & 1) === 0 ? a : b;
      chosen = step === 0 ? [first] : step === 1 ? [first === a ? b : a] : step === 2 ? [a, b] : [];
    } else {
      const want = clamp(HUMANS_HUNT[clamp(humans.length, 0, 12)], plan.patrol - bots.length, plan.patrol), best = Math.max(...humans.map((s) => m.totals[s.index] ?? 0));
      const rested = order.filter((i) => !(m.hunted[i] > 0)), again = order.filter((i) => m.hunted[i] > 0).sort((a, b) => (m.totals[a] ?? 0) - (m.totals[b] ?? 0));
      // A spare place goes to the lowest score, never to the leader.
      chosen = [...rested, ...again.filter((i) => (m.totals[i] ?? 0) < best || best === 0), ...again].filter((v, i, all) => all.indexOf(v) === i).slice(0, want);
    }
    const rest = rng.shuffle(bots.map((s) => s.index)).sort((a, b) => (m.hunted[a] ?? 0) - (m.hunted[b] ?? 0));
    while (chosen.length < plan.patrol && rest.length) chosen.push(rest.shift());
    // Somebody has to hunt and somebody has to hide.
    if (!chosen.length) chosen = [order[0] ?? g.seats[0].index];
    if (chosen.length >= g.seats.length) chosen = chosen.slice(0, g.seats.length - 1);
    return chosen;
  }
  /** Zones for a round: connected, and with at least one escape bell */
  function chooseZones(layout, count, seed) {
    let open;
    for (let i = 0; i < 24; i++) {
      open = openZones(layout, count, seed + i);
      const bells = layout.bells.filter((b) => open[b.zone]).length;
      if (bells >= Math.min(count > 3 ? 2 : 1, layout.bells.length)) break;
    }
    return open;
  }
  function startRound() {
    const s = g.s, m = s.match;
    level();
    m.round++;
    const seats = g.seats, hunters = (m.next?.length && m.next.every((i) => g.byIndex.has(i)) ? m.next : pickHunters(m.round)).slice(0, seats.length - 1);
    const plan = roundPlan(seats.length, hunters.length), seed = hash(m.n, m.round, Math.round(g.time)) % 1e9, layout = g.worlds[m.world].layout, open = chooseZones(layout, plan.zones, seed);
    const r = (s.round = blank('role', m.world, seed, open));
    r.mode = m.mode;
    r.plan = { ...plan, hunt: Math.round(plan.hunt * (m.opts.length || 1)) };
    r.golden = m.round === m.rounds && m.rounds > 1;
    r.of = plan.hiders;
    m.next = null;
    g.enter(s, g.ctx);
    const spots = gates(hunters.length, seats.length - hunters.length), under = underdogs();
    let h = 0, p = 0;
    for (const seat of seats) {
      const hunts = hunters.includes(seat.index), spot = hunts ? spots.patrol[p++] : spots.hiders[h++];
      const cat = createCat(seat.index, hunts ? 'patrol' : 'hider', { ...spot, bot: seat.isBot, time: g.time });
      if (!seat.isBot && !seat.connected) cat.away = g.time;
      r.cats.set(seat.index, cat);
      if (seat.isBot) randomGear(seat.index, hunts);
      equip(g, cat);
      // The last ones in the table get a little more to play with.
      if (under.has(seat.index)) hunts ? (cat.left.gadget += cat.left.gadget ? 1 : 0) : cat.left.decoy++;
      g.warp(cat, spot.x, spot.y, spot.z, spot.yaw, 1);
      if (hunts) m.hunted[seat.index] = (m.hunted[seat.index] ?? 0) + 1;
    }
    setPhase('role', TIMES.role);
  }
  function randomGear(index, hunts) {
    const rng = createRng(hash(g.s.match.n, g.s.match.round, index, 'gear')), pick = (rows) => rows.indexOf(rng.pick(offered(rows).length ? offered(rows) : [rows[0]]));
    g.s.gear[index] = { blaster: hunts && rng.chance(0.3) ? pick(BLASTERS.slice(0, 2)) : 0, gadget: offered(GADGETS).length ? GADGETS.indexOf(rng.pick(offered(GADGETS))) : 0, perk: 0 };
  }
  function underdogs() {
    const m = g.s.match, rows = g.seats.map((s) => [s.index, m.totals[s.index] ?? 0]).sort((a, b) => a[1] - b[1]);
    if (m.round < 2 || !rows.length || rows[0][1] === rows.at(-1)[1]) return new Set();
    return new Set(rows.slice(0, Math.floor(rows.length / 3)).filter((v) => v[1] < rows.at(-1)[1]).map((v) => v[0]));
  }
  /** Where everybody starts. The spots of the layout when their zone is open, otherwise places on the open lanes */
  function gates(patrol, hiders) {
    const nav = g.nav(), points = [];
    for (const line of g.layout.lanes)
      for (let i = 1; i < line.length; i++)
        for (let t = 0; t <= 1; t += 0.25) {
          const x = line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, z = line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t, zone = g.space.zoneAt(x, z), f = g.space.floor(x, z);
          if (f && zone >= 0 && g.r.open[zone] && nav.walkable(x, z)) points.push({ x, y: f.y, z });
        }
    const openSpot = (o) => { const zone = g.space.zoneAt(o.x, o.z); return zone >= 0 && g.r.open[zone]; };
    const own = (list) => list.filter(openSpot).map((o) => ({ x: o.x, y: g.space.floor(o.x, o.z, o.y + 0.6)?.y ?? o.y, z: o.z, yaw: o.yaw * DEG }));
    const mid = points.reduce((a, p) => ({ x: a.x + p.x / points.length, z: a.z + p.z / points.length }), { x: 0, z: 0 }), hide = own(g.layout.gates.hiders), hunt = own(g.layout.gates.patrol);
    const anchorH = hide[0] ?? [...points].sort((a, b) => flat(a, mid) - flat(b, mid))[0] ?? { ...g.layout.gates.hiders[0], yaw: 0 };
    const anchorP = hunt[0] ?? [...points].sort((a, b) => flat(b, anchorH) - flat(a, anchorH))[0] ?? { ...g.layout.gates.patrol[0], yaw: 0 };
    const taken = [], around = (list, anchor, n, look) =>
      Array.from({ length: n }, (_, i) => {
        const wish = list[i] ?? anchor;
        let spot = null;
        for (let k = 0; k < 14 && !spot; k++) {
          const a = i * 2.4 + k * 1.1, d = k ? 0.4 + k * 0.22 : 0, s = g.freeSpot(wish.x + Math.sin(a) * d, wish.z + Math.cos(a) * d, wish.y, { reach: 1.4 });
          if (!taken.some((t) => flat(t, s) < 0.55) && nav.walkable(s.x, s.z)) spot = s;
        }
        spot ??= g.freeSpot(wish.x, wish.z, wish.y);
        taken.push(spot);
        return { ...spot, yaw: list[i]?.yaw ?? yawTo(look.x - spot.x, look.z - spot.z) };
      });
    return { hiders: around(hide, anchorH, hiders, mid), patrol: around(hunt, anchorP, patrol, mid) };
  }

  function setPhase(phase, seconds) {
    const r = g.r;
    r.phase = phase;
    r.since = Math.round(g.time);
    r.total = seconds;
    r.endsAt = Math.round(g.time + seconds * 1000);
    r.skips = [];
    g.emit('phase', { name: phase });
    g.ctx.save();
  }
  function startHunt() {
    const r = g.r, spots = gates(g.patrol().length, 0).patrol;
    setPhase('hunt', r.plan.hunt);
    r.lastCatch = g.time;
    g.patrol().forEach((cat, i) => {
      const at = spots[i] ?? cat.body;
      g.warp(cat, at.x, at.y, at.z, at.yaw ?? cat.body.yaw, 1);
    });
    for (const cat of g.of('hider')) {
      cat.left.become = g.swaps(cat);
      cat.lastWater = cat.lastHit = -1e9;
      cat.whistles = whistleTimes();
    }
  }
  function whistleTimes() {
    const r = g.r, list = WHISTLES[g.s.match.opts.whistles] ?? WHISTLES.normal;
    return list.filter((t) => t <= r.total - 8).map((t) => Math.round(r.endsAt - t * 1000 + g.rng() * 3000)).sort((a, b) => a - b);
  }
  /** At five seconds left everybody who still is a cat becomes the nearest thing */
  function lastCall() {
    for (const cat of g.of('hider')) {
      if (cat.mover >= 0) {
        if (!cat.locked && cat.driven) cat.mind?.settle?.(g, cat);
        continue;
      }
      let best = null, far = 9;
      g.space.around(cat.body.x, cat.body.z, 9, (i) => {
        const d = flat(i, cat.body);
        if (i.id < MOVER && d < far && KINDS[i.ref.index].cls !== 'huge' && !g.shut(i.x, i.z)) [best, far] = [i, d];
      });
      if (!best) continue;
      const kind = best.ref.index;
      dress(g, cat, kind, g.props[best.id].color, best.yaw);
      const b = cat.body, spot = g.space.settle(kind, b.x, b.y, b.z, b.yaw, { skip: MOVER + cat.mover, reach: 1.6 });
      if (spot) g.warp(cat, spot.x, spot.y, spot.z, spot.yaw);
      g.verbs.lock(g, cat, { x: b.x, y: b.y, z: b.z, yaw: b.yaw });
    }
  }

  // ---- last tail and the end ---------------------------------------------------------------------------------------
  function startTail(cat) {
    const r = g.r, left = clamp((r.endsAt - g.time) / 1000, TIMES.tailMin, TIMES.tailMax), hunters = g.patrol();
    const bells = g.layout.bells.map((b, i) => [i, r.open[b.zone] ? Math.min(...hunters.map((h) => flat(h.body, b)), 99) : -1]).filter((b) => b[1] >= 0).sort((a, b) => b[1] - a[1]);
    r.tail = { seat: cat.seat, bell: bells[0]?.[0] ?? -1, ring: 0, at: 0 };
    setPhase('tail', left);
    cat.left.become = Math.max(cat.left.become, g.swaps(cat));
    cat.left.decoy = Math.max(cat.left.decoy, HIDER.decoy.count);
    Object.assign(cat.at, { bolt: 0, burst: 0, hairball: 0, auto: 0 });
    cat.whistles = Array.from({ length: Math.floor(left / TAIL.whistle) }, (_, i) => Math.round(g.time + (i + 1) * TAIL.whistle * 1000 - g.rng() * 1500));
    g.points(cat, POINTS.tail);
    g.emit('tail', { s: cat.seat, bell: r.tail.bell });
  }
  function ringing() {
    const r = g.r, t = r.tail, cat = g.cat(t.seat), bell = g.layout.bells[t.bell];
    if (!cat || cat.out || !bell) return;
    const on = cat.mover < 0 && flat(cat.body, bell) < TAIL.bellReach && Math.abs(cat.body.y - bell.y) < 0.9;
    if (on && !t.at) {
      t.at = g.time;
      g.emit('ring', { s: t.seat, p: 0.01 });
    } else if (!on && t.at) {
      t.at = t.ring = 0;
      g.emit('ring', { s: t.seat, p: 0 });
    }
    if (!t.at) return;
    t.ring = clamp((g.time - t.at) / (TAIL.ring * 1000), 0, 1);
    if (t.ring < 1) return;
    cat.stats.escapes++;
    r.escaped = t.seat;
    g.points(cat, POINTS.escape);
    g.emit('escape', { s: t.seat, at: at3(cat.body) });
    finish('hiders');
  }
  /** The round is decided. A short breath, then the Reveal */
  function finish(winner) {
    const r = g.r;
    if (r.over) return;
    r.over = Math.round(g.time + (winner === 'patrol' ? 2200 : 1900));
    // The clock on every screen stops here, ms left
    r.stopped = Math.max(0, Math.round(r.endsAt - g.time));
    r.winner = winner;
    r.stomps = [];
    for (const cat of g.dryHiders()) {
      if (cat.lock) cat.lock.end = 2;
      g.points(cat, POINTS.survive);
    }
    if (winner === 'patrol') for (const cat of g.patrol()) g.points(cat, POINTS.sweep);
    else if (g.dryHiders().length) for (const cat of g.r.cats.values()) if (cat.role === 'ghost') g.points(cat, POINTS.haunted);
    g.emit('over', { winner });
  }
  function startReveal() {
    const r = g.r, stops = [];
    for (const cat of r.cats.values()) {
      if (cat.role === 'patrol' || cat.role === 'watch') continue;
      g.closeStory(cat);
      const l = cat.story;
      if (!l) continue;
      const best = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0], w = best(l.walked), k = best(l.looked);
      stops.push([storyScore(l) + (r.tail?.seat === cat.seat ? 3 : 0) + (r.caught[0] === cat.seat ? 1.5 : 0) + (cat.bot ? 0 : 2), {
        seat: cat.seat, kind: l.kind, color: l.color, x: cm(l.x), y: cm(l.y), z: cm(l.z), yaw: cm(l.yaw), walked: Math.round(sum(l.walked)), looked: Math.round(sum(l.looked)), by: Number(w?.[0] ?? k?.[0] ?? -1),
      }]);
    }
    stops.sort((a, b) => b[0] - a[0]);
    r.reveal = stops.slice(0, 4).map((s) => s[1]);
    scoreRound();
    setPhase('reveal', r.reveal.length ? Math.min(TIMES.reveal, r.reveal.length * 2.2 + 1.2) : 0.5);
  }

  // ---- points, awards, notes ---------------------------------------------------------------------------------------
  function scoreRound() {
    const s = g.s, m = s.match, r = g.r, factor = r.golden ? POINTS.golden : 1;
    for (const cat of r.cats.values()) {
      if (cat.role !== 'patrol') cat.gain += Math.floor((cat.dryTime ?? 0) / POINTS.dryEvery) * POINTS.dry + Math.floor(cat.nerve / POINTS.nervePer);
      cat.gain = Math.round(cat.gain * factor);
      m.totals[cat.seat] = Math.round((m.totals[cat.seat] ?? 0) + cat.gain);
      const all = (m.stats[cat.seat] ??= newStats());
      for (const k of Object.keys(all)) all[k] = k === 'longestLock' ? Math.max(all[k], cat.stats[k]) : Math.round((all[k] + cat.stats[k]) * 10) / 10;
    }
    m.hurt = (m.hurt ?? 0) + r.hurt;
    const last = m.round >= m.rounds;
    m.next = last ? null : pickHunters(m.round + 1);
    r.result = result(last ? 'match' : 'round');
  }
  function result(kind) {
    const m = g.s.match, r = g.r, rows = g.seats.map((s) => ({ seat: s.index, score: m.totals[s.index] ?? 0, gain: g.cat(s.index)?.gain ?? 0, notes: notes(s.index) })).sort((a, b) => b.score - a.score || b.gain - a.gain);
    return { kind, winner: r.winner, rows, awards: kind === 'match' ? awards() : [], hurt: r.hurt, next: Object.fromEntries((m.next ? g.seats : []).map((s) => [s.index, m.next.includes(s.index) ? 'patrol' : 'hider'])) };
  }
  /** One or two lines that make the next round personal */
  function notes(seat) {
    const m = g.s.match, out = [], cat = g.cat(seat), name = g.name, mine = Object.entries(m.grudges[seat] ?? {}).sort((a, b) => b[1] - a[1])[0];
    if (!cat) return out;
    if (mine) out.push(name(Number(mine[0])) + ' soaked you ' + times(mine[1]) + '.');
    const victims = Object.entries(m.grudges).map(([who, by]) => [Number(who), by[seat] ?? 0]).sort((a, b) => b[1] - a[1])[0];
    if (cat.role === 'patrol' && victims?.[1] > 0) out.push('You soaked ' + name(victims[0]) + ' ' + times(victims[1]) + '.');
    if (g.r.escaped === seat) out.push('You left through the front door.');
    else if (cat.role === 'hider' && !cat.out) out.push(sum(cat.story?.walked ?? {}) > 1 ? 'They walked past you ' + times(Math.round(sum(cat.story.walked))) + '.' : 'Nobody ever got you.');
    if (cat.stats.hauntHits) out.push('You tricked them into ' + (cat.stats.hauntHits === 1 ? 'one backfire.' : cat.stats.hauntHits + ' backfires.'));
    if (cat.role === 'patrol' && cat.stats.backfires > 4) out.push('You attacked ' + cat.stats.backfires + ' innocent objects.');
    return out.slice(0, 2);
  }
  /** Exactly one per player, rarest first */
  function awards() {
    const m = g.s.match, left = new Set(g.seats.map((s) => s.index)), out = [], value = (seat, key) => {
      const t = m.stats[seat];
      return !t || !key ? 0 : key === 'fit' ? (t.fitN ? (t.fitSum / t.fitN) * 10 : 0) : t[key] ?? 0;
    };
    const least = { nearTime: 6, hatTime: 5, longestLock: 25, fit: 24, swaps: 5, backfires: 5, tauntNerve: 5, misses: 2, hops: 2, swats: 2 };
    for (const a of AWARDS) {
      if (!a.key || !left.size) continue;
      const top = Math.max(...g.seats.map((s) => value(s.index, a.key))), rows = [...left].map((seat) => [seat, value(seat, a.key)]).sort((p, q) => q[1] - p[1]);
      if (rows[0][1] < (least[a.key] ?? 1) || rows[0][1] < top * 0.6) continue;
      left.delete(rows[0][0]);
      out.push({ seat: rows[0][0], id: a.id, n: Math.round(rows[0][1]) });
    }
    for (const seat of left) out.push({ seat, id: 'here', n: 0 });
    return out;
  }

  // ---- one step ----------------------------------------------------------------------------------------------------
  function step(dt) {
    const s = g.s, change = lobby.step(s.lobby, g.ctx);
    if (change) g.enter(s, g.ctx);
    if (change === 'play') startMatch();
    else if (change === 'lobby') {
      s.match = null;
      yard('lobby');
    } else if (change === 'countdown' && g.r.phase === 'podium') {
      g.r.phase = 'lobby';
      g.r.result = null;
    }
    const L = s.lobby, r = g.r, want = L.opts.world;
    // The host picked another world: everybody moves there at once.
    if (L.phase === 'lobby' && isYard(r) && (g.playable.includes(want) ? want : g.defaultWorld) !== r.world) yard('lobby');
    if (L.phase === 'play' && isYard(g.r)) startMatch();
    tick(dt);
    if (g.r.phase !== 'lobby' && g.r.phase !== 'podium') clock();
  }
  function clock() {
    const s = g.s, r = g.r, over = g.time >= r.endsAt, humans = people().filter((p) => p.connected);
    const skipped = humans.length > 0 && humans.every((p) => r.skips.includes(p.index));
    if (r.phase === 'role') return void (over && setPhase('hide', TIMES.hide));
    if (r.phase === 'hide') {
      if (!r.eased && r.endsAt - g.time < 5000) {
        r.eased = true;
        lastCall();
      }
      return void (over && startHunt());
    }
    if (r.phase === 'reveal') return void ((over || skipped) && (setPhase('score', TIMES.score), (r.shown = true)));
    if (r.phase === 'score') {
      if (!over && !skipped) return;
      if (s.match.round < s.match.rounds) return startRound();
      s.last = r.result;
      lobby.finish(s.lobby, { title: r.winner === 'patrol' ? 'Patrol wins' : 'Hiders win' }, g.ctx);
      return yard('podium');
    }
    if (r.over) return void (g.time >= r.over && startReveal());
    const dry = g.dryHiders();
    if (r.tail) ringing();
    if (r.over) return;
    if (!dry.length) return finish('patrol');
    if (!g.patrol().length) return finish('hiders');
    if (over) return finish('hiders');
    if (r.phase === 'hunt' && dry.length === 1 && r.of >= TAIL.from) startTail(dry[0]);
  }

  /** Everything that happens by itself, 30 times per second */
  function tick(dt) {
    const r = g.r, live = isLive(r) && !r.over;
    for (const cat of r.cats.values()) {
      if (cat.reloadAt) gun(g, cat);
      if (cat.soakedUntil && g.time >= cat.soakedUntil) {
        cat.soakedUntil = 0;
        cat.dry = PATROL.drying.after / CATS.patrol.dry;
      }
      if (cat.role === 'hider' && !cat.out && cat.left.become < g.swaps(cat) && g.time >= cat.at.become) {
        cat.left.become++;
        cat.at.become = Math.round(g.time + (g.perkOf(cat).every ?? HIDER.become.every) * 1000);
      }
      if (cat.out && cat.role === 'hider' && g.time >= cat.outAt) toGhost(cat);
      if (!live) continue;
      if (cat.role === 'patrol') {
        if (!cat.soakedUntil && cat.dry < 1 && g.time - cat.lastBack > PATROL.drying.wait * 1000) cat.dry = Math.min(1, cat.dry + ((PATROL.drying.rate + (cat.mods.dryRate ?? 0)) / CATS.patrol.dry) * dt);
        continue;
      }
      if (cat.role !== 'hider' || cat.out) continue;
      cat.dryTime = (cat.dryTime ?? 0) + dt;
      if (cat.dry < 1 && g.time - cat.lastWater > HIDER.drying.wait * 1000) {
        const cosy = g.layout.warm.some((w) => Math.abs(w.y - cat.body.y) < 1.5 && flat(w, cat.body) < HIDER.drying.warmReach);
        cat.dry = Math.min(1, cat.dry + (cosy ? HIDER.drying.warm : HIDER.drying.rate) * dt);
      }
      if (cat.whistles[0] <= g.time) {
        cat.whistles.shift();
        autoWhistle(g, cat);
      }
      if ((g.ctx.tick + cat.seat) % 6 === 0) watch(cat, 6 * dt);
    }
    for (const m of [...r.movers.values()]) {
      if (m.owner < 0 && m.whistleAt && g.time >= m.whistleAt) {
        m.whistleAt = 0;
        if (live || isYard(r)) sound(g, m, tauntOf(g, m.by), 1, m.id);
      }
      if (m.owner < 0 && isYard(r) && g.time - m.born > 25000) g.dropMover(m);
    }
    if (r.stomps.length) {
      for (const s of r.stomps) if (g.time >= s.due) late(g, g.cat(s.seat));
      r.stomps = r.stomps.filter((s) => g.time < s.due);
    }
    if (live && !r.pressed && g.time - r.lastCatch > PATROL.pressure * 1000) {
      r.pressed = true;
      for (const c of g.of('patrol')) if (c.at.stomp > g.time) c.at.stomp = g.time + (c.at.stomp - g.time) / 2;
    } else if (r.pressed && g.time - r.lastCatch < 1000) r.pressed = false;
    while (r.tidy.length && r.tidy[0][0] < g.time) {
      const [, id] = r.tidy.shift(), p = g.props[id];
      if (p && r.moved.has(id)) {
        r.moved.delete(id);
        g.space.put(id, p.kind, p.x, p.y, p.z, p.yaw);
      }
    }
  }
  g.pressure = () => !!g.r.pressed;
  function toGhost(cat) {
    const b = cat.body;
    cat.role = 'ghost';
    cat.at.ghost = Math.round(cat.outAt + TIMES.ghostAfter * 1000);
    cat.left.energy = GHOST.energy;
    cat.left.energyAt = Math.round(g.time);
    cat.whistles = [];
    b.y += 0.5;
    b.ground = false;
  }
  /** Who is near, who looks: nerve, the story of a hiding place, two awards. Five times per second and cat */
  function watch(cat, dt) {
    const b = cat.body, l = cat.lock, tall = cat.kind >= 0 ? KINDS[cat.kind].h / 2 : 0.25;
    let near = 0, close = false;
    for (const h of g.of('patrol')) {
      const d = flat(h.body, b);
      if (d > 14 || Math.abs(h.body.y - b.y) > 2.5) continue;
      const seen = g.space.sees(h.body.x, h.body.y + 0.6, h.body.z, b.x, b.y + tall, b.z);
      if (cat.kind >= 0 && seen && g.time >= h.soakedUntil) near = Math.max(near, d < NERVE.close[0] ? NERVE.close[1] : d < NERVE.near[0] ? NERVE.near[1] : 0);
      if (d < 3 && seen) close = true;
      if (!l) continue;
      l.at ??= {};
      if (d < 3 && seen && !l.at[h.seat]) {
        l.at[h.seat] = 1;
        l.walked[h.seat] = (l.walked[h.seat] ?? 0) + 1;
      } else if (d > 4.5 && l.at[h.seat]) l.at[h.seat] = 0;
      if (seen && Math.abs(angleDelta(h.lookYaw, yawTo(b.x - h.body.x, b.z - h.body.z))) < 10 * DEG) l.looked[h.seat] = Math.round(((l.looked[h.seat] ?? 0) + dt) * 10) / 10;
    }
    g.nerve(cat, near * dt);
    if (close && cat.locked) cat.stats.nearTime += dt;
    if (cat.locked) for (const o of g.of('hider')) if (o !== cat && o.locked && !o.out && flat(o.body, b) < 1.5) {
      g.nerve(cat, NERVE.set * dt);
      cat.stats.setTime += dt;
      break;
    }
  }

  // ---- people come and go --------------------------------------------------------------------------------------------
  function join(seat) {
    const s = g.s, r = g.r, m = s.match;
    if (s.busy || !r) return;
    if (isYard(r)) return void spawnYard(seat);
    m.totals[seat.index] = s.gone[seat.owner] ?? Math.round(average() * 0.7);
    delete s.gone[seat.owner];
    let role = r.phase === 'reveal' || r.phase === 'score' ? 'watch' : 'ghost';
    if (r.phase === 'role' || r.phase === 'hide' || (r.phase === 'hunt' && !r.over && g.time - r.since < TIMES.joinHunt * 1000)) role = 'hider';
    // Twelve is the limit. A bot leaves its place, its furniture stays behind as a decoy.
    if (g.ctx.seats.length > CAPACITY) {
      const bot = g.seats.filter((x) => x.isBot).sort((a, b) => Number(g.cat(a.index)?.role !== 'ghost') - Number(g.cat(b.index)?.role !== 'ghost'))[0];
      if (bot) g.ctx.removeBot(bot.id);
      g.enter(s, g.ctx);
    }
    let spot = { x: 0, y: 0, z: 0 };
    if (role === 'hider') spot = farSpot();
    else {
      const near = g.patrol()[0]?.body ?? { x: 0, y: 0, z: 0 };
      spot = { x: near.x + 1.5, y: near.y + 1.4, z: near.z + 1.5 };
    }
    const cat = createCat(seat.index, role, { ...spot, bot: seat.isBot, time: g.time });
    r.cats.set(seat.index, cat);
    equip(g, cat);
    g.warp(cat, spot.x, spot.y, spot.z, yawTo(-spot.x, -spot.z), 1);
    if (role === 'hider') {
      r.of++;
      cat.unseen = Math.round(g.time + TIMES.unseen * 1000);
      if (isLive(r)) cat.whistles = whistleTimes().filter((t) => t > g.time + 6000);
    } else {
      cat.out = true;
      cat.outAt = g.time;
      cat.at.ghost = Math.round(g.time);
      cat.left.energyAt = Math.round(g.time);
    }
  }
  /** An open place far away from every Patrol cat */
  function farSpot() {
    const nav = g.nav(), hunters = g.patrol(), rows = [];
    for (const p of g.layout.places) {
      const zone = g.space.zoneAt(p.x, p.z);
      if (zone < 0 || !g.r.open[zone]) continue;
      const c = nav.near(p.x, p.z);
      if (c >= 0) rows.push([Math.min(...hunters.map((h) => Math.hypot(h.body.x - nav.x(c), h.body.z - nav.z(c))), 99) + g.rng(), c]);
    }
    const c = rows.sort((a, b) => b[0] - a[0])[0]?.[1];
    if (c === undefined) return gates(0, 1).hiders[0];
    return g.freeSpot(nav.x(c), nav.z(c), nav.height[c]);
  }
  function leave(seat) {
    const s = g.s, r = g.r, m = s.match, cat = r?.cats.get(seat.index);
    if (s.busy || !r) return;
    if (!cat || isYard(r)) {
      if (cat) g.undress(cat);
      r?.cats.delete(seat.index);
      return;
    }
    if (seat.owner) {
      s.gone[seat.owner] = m.totals[seat.index] ?? 0;
      if (Object.keys(s.gone).length > 16) delete s.gone[Object.keys(s.gone)[0]];
    }
    r.cats.delete(seat.index);
    const move = (to) => {
      cat.seat = to;
      const mv = r.movers.get(cat.mover);
      if (mv) mv.owner = mv.by = to;
      for (const o of r.movers.values()) if (o.by === seat.index) o.by = to;
      if (r.tail?.seat === seat.index) r.tail.seat = to;
      m.totals[to] = m.totals[seat.index] ?? 0;
      if (to !== seat.index) delete m.totals[seat.index];
      m.hunted[to] = m.hunted[seat.index] ?? 0;
    };
    const plays = cat.role !== 'watch' && !cat.out && ['role', 'hide', 'hunt', 'tail'].includes(r.phase);
    if (plays && (seat.isBot === false || seat.isBot === undefined) && m.opts.fill > 0) {
      // Nobody is missed in the middle of a round: a bot sits down in the same furniture.
      s.busy = true;
      const bot = g.ctx.addBot();
      s.busy = false;
      if (s.lobby.seats[bot.id]) s.lobby.seats[bot.id].filled = true;
      g.enter(s, g.ctx);
      move(bot.index);
      Object.assign(cat, { bot: true, driven: true, away: 0, mind: null, statue: cat.role === 'hider' });
      r.cats.set(bot.index, cat);
      return;
    }
    // Without bots the furniture stays where it is, just empty.
    const mv = r.movers.get(cat.mover);
    if (mv) Object.assign(mv, { owner: -1, decoy: true, locked: true, act: 'still' });
    delete m.totals[seat.index];
    if (r.tail?.seat === seat.index) r.tail = null;
    if (plays && cat.role === 'hider') r.of = Math.max(0, r.of - 1);
  }
  function presence(seat, on) {
    const cat = g.r?.cats.get(seat.index);
    if (!cat) return;
    cat.awake = g.time;
    if (on) {
      cat.away = 0;
      cat.driven = false;
      cat.mind = null;
      g.warp(cat, cat.body.x, cat.body.y, cat.body.z, cat.body.yaw);
    } else {
      cat.away = g.time;
      // The furniture stops where it is and waits for its cat.
      if (cat.role === 'hider' && cat.mover >= 0 && !cat.locked) g.verbs.lock(g, cat, { ...cat.body });
    }
  }

  // ---- what people see -----------------------------------------------------------------------------------------------
  const role = (cat) => (cat.role === 'hider' && cat.out ? 'ghost' : cat.role);
  function roleOf(seat) {
    const cat = g.cat(seat);
    return cat ? role(cat) : 'watch';
  }
  return { step, startMatch, startRound, setPhase, startHunt, startTail, startReveal, finish, yard, join, leave, presence, result, seatsWanted, roleOf, lastCall, average, energy: (cat) => energy(g, cat) };
}
