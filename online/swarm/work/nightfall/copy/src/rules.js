// Executed by the trusted ONVO room worker. No simulation or opponent roles in the client.
import { spawns, hatches, killRange, reportRange, hunt, minPlayers, place, area, rooms } from './layout.js';
import { halt, pathTo, steer, step, within, distance, nearStation } from './deck.js';
const tidy = (x) => Math.round(x * 100) / 100;
const index = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
const order = (n) => Array.from({ length: n }, (_, i) => i);
const running = (g) => g.phase === 'play' || g.phase === 'vote';

export function conductor({ random = Math.random, stamp = () => Math.random().toString(36).slice(2) } = {}) {
  const options = { minutes: 4, tasks: 3, kill: 19, radio: 'meetings' };
  let host,
    people = [],
    reserved = [],
    g,
    nonce = 0;
  const roll = (n) => Math.floor(random() * n);
  function shuffled(n) {
    const values = order(n);
    for (let i = n - 1; i > 0; i--) {
      const j = roll(i + 1);
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }
  function position(p, spot) {
    Object.assign(p, spot, { face: 1, work: null, sealing: null, transition: (p.transition ?? 0) + 1 });
    halt(p);
  }
  function create(id, i) {
    const p = {
      id,
      i,
      alias: id
        .slice(-4)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, ''),
      done: [],
      ping: 0,
      scan: 0,
      sealing: null,
      ack: 0,
      dead: false,
      gone: false,
      called: false,
      announced: false,
    };
    position(p, spawns[i]);
    return p;
  }
  function setup(live) {
    const ids = live ? people : reserved;
    g = {
      token: stamp(),
      members: ids.map(create),
      phase: live ? 'play' : 'lobby',
      killer: live ? roll(ids.length) : -1,
      hunt: live && hunt(ids.length),
      t: 0,
      reset: 0,
      ready: live ? 2.45 : 0,
      options,
      until: live ? options.minutes * 60 + 2.45 : 0,
      leak: null,
      breach: 18,
      bodies: [],
      target: (ids.length - 1) * (ids.length === 3 ? Math.min(options.tasks, 2) : options.tasks),
      score: 0,
      blade: live ? (hunt(ids.length) ? 16 : 11) : 0,
      lights: 12,
      hatch: 0,
      blackout: 0,
      meeting: null,
      verdict: null,
      final: null,
      flash: null,
    };
  }
  setup(false);
  const find = (id) => g.members.find((p) => p.id === id);
  const remaining = (t) => Math.max(0, Math.ceil(t - g.t));
  const alive = () => g.members.filter((q) => !q.dead && !q.gone);
  const livingCrew = () => alive().filter((p) => p.i !== g.killer);
  const actual = (p) => p && people.includes(p.id);
  const killer = (p) => p?.i === g.killer;
  const dark = () => g.blackout > g.t;
  const radius = (p) => (!p ? 0 : dark() && !killer(p) && !p.dead ? 24 : 78);
  const seen = (p, q) => p === q || (!!p && !!q && (!q.dead || p.dead) && !q.gone && within(p, q, radius(p)));
  const stop = () =>
    g.members.forEach((p) => {
      p.work = null;
      p.sealing = null;
      halt(p);
    });
  function end(crew, reason, cancelled = false) {
    stop();
    g.leak = null;
    g.final = { crew, reason, killer: g.killer, cancelled };
    g.phase = 'result';
    g.meeting = null;
    g.blackout = 0;
    g.ready = 0;
    g.verdict = null;
  }
  function check() {
    if (!running(g)) return;
    if (g.members[g.killer]?.gone) return end(true, 'The killer left the room.');
    if (!livingCrew().length || (!g.hunt && livingCrew().length === 1))
      return end(false, g.hunt ? 'No one survived the hunt.' : 'Only one crew member survived.');
    if (g.score >= g.target) return end(true, 'The crew finished every task.');
  }
  function update(s) {
    host = s.host;
    people = s.players;
    reserved = s.reserved ?? people;
    if (g.phase === 'lobby') {
      if (reserved.join(',') !== g.members.map((p) => p.id).join(',')) {
        const old = g.members;
        g.members = reserved.map((id, i) => {
          const p = old.find((q) => q.id === id) ?? create(id, i);
          p.i = i;
          return p;
        });
        g.reset++;
      }
    } else if (running(g)) {
      for (const p of g.members) {
        if (!actual(p)) {
          halt(p);
          p.sealing = null;
          p.work = null;
        }
        if (!reserved.includes(p.id) && !p.gone) {
          p.gone = true;
          p.dead = true;
          p.announced = true;
          if (!killer(p))
            g.target = Math.max(
              g.score,
              g.target -
                Math.max(
                  0,
                  (g.members.length === 3 ? Math.min(options.tasks, 2) : options.tasks) - p.done.length,
                ),
            );
        }
      }
      if (!g.members.some((p) => !p.gone)) setup(false);
      else check();
    }
  }
  function nearest(p, list, range) {
    if (!p || p.dead) return;
    let best,
      d = range;
    for (const q of list) {
      if (q === p || !within(p, q, d)) continue;
      best = q;
      d = distance(p, q);
    }
    return best;
  }
  const bodyAt = (p) => nearest(p, g.bodies, reportRange);
  const target = (p) => (killer(p) ? nearest(p, livingCrew().filter(actual), killRange) : undefined);
  const tunnel = (p) => hatches.findIndex((h) => within(p, h, 10));
  function meeting(p, body) {
    if (g.hunt || p.dead) return;
    stop();
    g.blackout = 0;
    g.flash = null;
    g.leak = null;
    for (const q of g.members) q.announced = q.dead;
    g.meeting = {
      id: ++nonce,
      by: p.i,
      body: body?.i ?? -1,
      room: place(body ?? p),
      age: body ? Math.floor((g.t - body.at) / 5) * 5 : null,
      ballots: new Map(),
      until: g.t + 42,
    };
    g.phase = 'vote';
    g.bodies = [];
  }
  function resolve() {
    const m = g.meeting;
    const votes = g.members.map(() => 0);
    let skips = 0;
    for (const [i, n] of m.ballots) {
      if (g.members[i].dead) continue;
      if (n === -1) skips++;
      else if (!g.members[n].dead) votes[n]++;
    }
    const max = Math.max(...votes),
      choices = order(votes.length).filter((i) => votes[i] === max);
    const out = max > skips && choices.length === 1 ? choices[0] : -1;
    if (out >= 0) {
      g.members[out].dead = true;
      g.members[out].announced = true;
    }
    g.verdict = { out, votes, skips };
    g.meeting = null;
    if (out === g.killer) {
      end(true, 'You voted out the killer.');
      return;
    }
    g.phase = 'play';
    g.reset++;
    g.until += 42 - (m.until - g.t) + 3;
    g.ready = g.t + 3;
    g.blade = g.ready + Math.min(options.kill, 10);
    g.breach = g.ready + 14;
    g.lights = g.ready + 8;
    g.members.forEach((p) => position(p, spawns[p.i]));
    check();
  }
  // Each task has a small private puzzle. An answer is validated against the
  // current puzzle and action number, never a client-supplied completion flag.
  function work(p, i) {
    halt(p);
    const layouts = [
      shuffled(6),
      shuffled(9).slice(0, 4),
      shuffled(4),
      order(3).map(() => roll(3) + 1),
      shuffled(6),
      [],
      order(5).map(() => roll(4)),
    ];
    p.work = { id: ++nonce, i, layout: layouts[i], hits: [], step: 0, bad: 0 };
  }
  function input(p, a, b) {
    const w = p.work;
    if (!w || a !== w.id || !Number.isInteger(b)) return;
    const { i, hits, layout, step: n } = w;
    let solved = false;
    if (i === 0 || i === 1) {
      if (!layout.includes(b)) {
        if (i === 1) w.bad++;
        return;
      }
      if (hits.includes(b)) return;
      hits.push(b);
      solved = hits.length === layout.length;
    } else if (i === 2) {
      const left = Math.floor(b / 4),
        right = b % 4;
      if (!index(b, 16) || hits.includes(left)) return;
      if (layout[right] !== left) {
        w.bad++;
        return;
      }
      hits.push(left);
      solved = hits.length === 4;
    } else if (i === 3) {
      if (!index(b, 3)) return;
      layout[b] = (layout[b] + 1) % 4;
      solved = layout.every((v) => !v);
    } else if (i === 4 || i === 6) {
      if (b !== (i === 4 ? layout.indexOf(n) : layout[n])) {
        w.bad++;
        return;
      }
      solved = n === layout.length - 1;
    } else if (i === 5) {
      if (b !== n % 2) {
        w.bad++;
        return;
      }
      solved = n === 7;
    }
    w.step++;
    if (solved) {
      if (g.phase === 'play') {
        if (p.done.includes(i)) return;
        p.done.push(i);
        if (!killer(p)) g.score++;
      }
      p.finished = ++nonce;
      p.work = null;
      check();
    }
  }
  function command(id, msg) {
    if (!Array.isArray(msg) || msg[0] !== g.token || !people.includes(id)) return;
    const [, op, a, b, serial] = msg;
    if (op === 'set' && host === id && g.phase === 'lobby') {
      const choices = {
        minutes: [3, 4, 6],
        tasks: [2, 3, 4],
        kill: [12, 19, 26],
        radio: ['meetings', 'live'],
      };
      if (typeof a === 'string' && Object.hasOwn(choices, a) && choices[a].includes(b)) options[a] = b;
      return;
    }
    if (op === 'begin' && host === id && !running(g) && people.length >= minPlayers && people.length <= 8) {
      setup(true);
      return;
    }
    if (op === 'lobby' && host === id && g.phase === 'result') {
      setup(false);
      return;
    }
    const p = find(id);
    if (!p || p.gone) return;
    if (g.phase === 'vote') {
      const m = g.meeting;
      if (
        op === 'ballot' &&
        !p.dead &&
        !m.ballots.has(p.i) &&
        m.id === b &&
        (a === -1 || (index(a, g.members.length) && !g.members[a].dead))
      ) {
        m.ballots.set(p.i, a);
        if (alive().every((q) => m.ballots.has(q.i))) resolve();
      }
      return;
    }
    if (g.phase === 'result' || g.t < g.ready) return;
    if (op === 'seal' && g.leak && !p.dead && !killer(p) && !p.work) {
      const site = nearStation(p);
      if (g.leak.sites.includes(site) && !p.sealing) {
        halt(p);
        p.sealing = { site, until: g.t + 2.2 };
      }
      return;
    }
    if (op === 'exit') {
      p.sealing = null;
      p.work = null;
      return;
    }
    if (op === 'key') {
      input(p, a, b);
      return;
    }
    if (p.work) return;
    if (op === 'walk' || op === 'go') {
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isSafeInteger(serial) || serial <= 0) return;
      p.sealing = null;
      if (op === 'go') {
        if (a < -200 || b < -200 || a > 620 || b > 510) return;
        pathTo(p, a, b);
      } else {
        if (Math.abs(a) > 1 || Math.abs(b) > 1) return;
        steer(p, a, b, g.t);
      }
      p.ack = serial;
      return;
    }
    if (op === 'task' && !p.sealing) {
      const i = nearStation(p);
      if (index(i, 7) && !p.done.includes(i)) work(p, i);
      return;
    }
    if (g.phase !== 'play' || p.dead) return;
    if (op === 'report') {
      const body = bodyAt(p);
      if (body) meeting(p, body);
    }
    if (op === 'call' && !g.leak && !p.called && !g.hunt && nearStation(p) === 7 && g.t > 8) {
      p.called = true;
      meeting(p);
    }
    if (op === 'sonar' && !killer(p) && g.t >= p.ping && !dark()) {
      p.scan = g.t + 6;
      p.ping = g.t + 30;
    }
    if (!killer(p)) return;
    if (op === 'breach' && !g.leak && g.t >= g.breach && !dark()) {
      g.leak = { until: g.t + 42, sites: g.hunt ? [3] : [2, 3] };
      g.breach = g.t + 75;
      g.lights = Math.max(g.lights, g.t + 15);
    }
    if (op === 'kill' && g.t >= g.blade) {
      const q = target(p);
      if (!q || a !== q.i) return;
      const body = { at: g.t, x: tidy(q.x), y: tidy(q.y), i: q.i };
      g.bodies.push(body);
      g.flash = { ...body, until: g.t + 0.57 };
      q.dead = true;
      q.sealing = null;
      q.work = null;
      halt(q);
      g.blade = g.t + (g.hunt ? Math.min(options.kill, 12) : options.kill);
      check();
    }
    if (op === 'dark' && !g.leak && g.t >= g.lights) {
      g.blackout = g.t + 7;
      g.lights = g.t + 32;
    }
    if (op === 'hatch' && g.t >= g.hatch) {
      const i = tunnel(p);
      if (i < 0 || !index(a, hatches.length) || i === a) return;
      position(p, hatches[a]);
      g.hatch = g.t + 9;
    }
  }
  function tick(dt) {
    g.t += dt;
    if (g.phase === 'vote') {
      if (g.t >= g.meeting.until) resolve();
      return;
    }
    if (g.phase === 'result') return;
    if (g.t >= g.ready) g.verdict = null;
    if (g.phase === 'play' && g.t >= g.until) {
      end(false, 'The crew ran out of time.');
      return;
    }
    if (g.leak) {
      for (const p of g.members) {
        if (!p.sealing || !actual(p) || p.dead || g.t < p.sealing.until) continue;
        if (p.sealing.until <= g.leak.until && nearStation(p) === p.sealing.site)
          g.leak.sites = g.leak.sites.filter((i) => i !== p.sealing.site);
        p.sealing = null;
      }
      if (!g.leak.sites.length) {
        for (const p of g.members) p.sealing = null;
        g.leak = null;
      } else if (g.leak.until <= g.t) return end(false, 'The pressure breach flooded the lab.');
    }
    for (const p of g.members)
      if (actual(p) && !p.work && (p.dir || p.vertical || p.path.length)) step(p, dt, g.t);
  }
  function snapshot(id) {
    const p = find(id),
      m = g.meeting,
      inPlay = g.phase === 'play',
      k = killer(p),
      active = inPlay && p && !p.dead;
    const vote = m
      ? {
          id: m.id,
          by: m.by,
          room: m.room,
          age: m.age,
          body: m.body,
          left: remaining(m.until),
          cast: [...m.ballots.keys()],
          mine: m.ballots.get(p?.i) ?? null,
        }
      : null;
    const members = g.members.map((q) => {
      const pub = {
        i: q.i,
        alias: q.alias,
        away: !actual(q),
        gone: q.gone,
        dead: q === p || g.final || q.announced ? q.dead : false,
      };
      if ((!inPlay && g.phase !== 'lobby') || !seen(p, q)) return pub;
      return {
        ...pub,
        x: tidy(q.x),
        y: tidy(q.y),
        move: !!(tidy(q.vx) || tidy(q.vy)),
        face: q.face,
        transition: q.transition,
        vx: tidy(q.vx),
        vy: tidy(q.vy),
        ...(q === p ? { busy: !!q.work } : {}),
      };
    });
    let scan = null;
    if (active && !k && !dark() && p.scan > g.t) {
      scan = rooms.map(() => 0);
      for (const other of g.members) {
        const i = area(other);
        if (other !== p && actual(other) && !other.dead && i >= 0) scan[i]++;
      }
    }
    const flash = g.flash?.until > g.t && p && within(p, g.flash, radius(p)) ? g.flash.i : -1;
    return {
      token: g.token,
      phase: g.phase,
      me: p?.i ?? -1,
      host: host === id,
      count: people.length,
      reset: g.reset,
      ack: p?.ack ?? 0,
      time: members.some((q) => q.move) ? Math.round(g.t * 1000) : 0,
      players: members,
      hunt: g.hunt,
      options: g.options,
      scan,
      ping: active && !k ? remaining(p.ping) : 0,
      sealing: p?.sealing ? remaining(p.sealing.until) : 0,
      leak: g.leak ? { left: remaining(g.leak.until), sites: g.leak.sites } : null,
      role: p && g.phase !== 'lobby' ? (k ? 'killer' : 'crew') : null,
      intro: remaining(g.ready),
      left: inPlay ? remaining(g.until) : 0,
      score: g.score,
      target: g.target,
      done: p?.done ?? [],
      work: p?.work ?? null,
      finished: p?.finished ?? 0,
      flash,
      bodies:
        inPlay && p
          ? g.bodies.filter((b) => within(p, b, radius(p))).map(({ x, y, i }) => ({ x, y, i }))
          : [],
      report: active && !g.hunt ? (bodyAt(p)?.i ?? -1) : -1,
      call: !!(active && !g.leak && !g.hunt && !p.called && g.t > 8 && nearStation(p) === 7),
      dark: remaining(g.blackout),
      vote,
      verdict: g.verdict,
      final: g.final,
      ...(active && k
        ? {
            victim: target(p)?.i ?? -1,
            kill: remaining(g.blade),
            breach: remaining(g.breach),
            lights: remaining(g.lights),
            hatch: remaining(g.hatch),
            vent: tunnel(p),
            trail: g.hunt && g.t % 9 < 3 && g.t > 15 ? place(livingCrew()[0] ?? p) : null,
          }
        : {}),
      ...(active && !k && g.hunt ? { danger: seen(p, g.members[g.killer]) ? g.killer : -1 } : {}),
    };
  }
  return {
    // This data belongs exclusively to a trusted worker. A player's view
    // remains filtered through snapshot(id), including after a replacement.
    checkpoint() {
      const meeting = g.meeting ? { ...g.meeting, ballots: [...g.meeting.ballots] } : null;
      return { format: 1, game: { ...g, meeting }, nonce };
    },
    restore(saved) {
      if (saved?.format !== 1 || !Number.isSafeInteger(saved.nonce) ||
          !Array.isArray(saved.game?.members) || saved.game.members.length > spawns.length ||
          !['lobby', 'play', 'vote', 'result'].includes(saved.game.phase) ||
          (saved.game.phase === 'vote' && !Array.isArray(saved.game.meeting?.ballots)))
        throw Error('Unsupported Undertow checkpoint');
      nonce = saved.nonce;
      g = structuredClone(saved.game);
      if (g.meeting) g.meeting.ballots = new Map(g.meeting.ballots);
      Object.assign(options, g.options);
      g.options = options;
      // The room service supplies fresh connectivity and host information.
      people = [];
      reserved = [];
      host = undefined;
    },
    update,
    command,
    snapshot,
    tick,
    get state() {
      return g;
    },
  };
}
