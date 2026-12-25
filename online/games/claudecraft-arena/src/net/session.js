// The match as the screen sees it: network, prediction, smoothing. Views read `frame` and get events, they never see the network.
//
// createSession(game) -> { net, frame, lobby, handlers, update(dt), setIntent(intent), press(button), lock(slot | null | 'next'), act(name, data), onEvent(fn), onChange(fn), dispose() }
//   act: everything of the lobby, and boon { id }, say { line }, swap, hat { hat }. Rejects with a sentence for people.
//   practice(on)   the title screen of a solo player was left (or shown again): the line-up changes from the five classes to the people
//
// Three clocks (docs/PLAN.md section 4): others are shown at net.time() - net.delay, warnings and casts at net.time(), my own body one round trip ahead.
// host.js has the rules side, own.js my own body.
import { createInterpolator, follow } from '../../../../shared/interp.js';
import { createNet } from '../../../../shared/net.js';
import { ability, BUTTONS } from '../data/abilities.js';
import { ARENA_IDS } from '../data/arenas.js';
import { BOON, TWIST } from '../data/boons.js';
import { CLASS_IDS, CLASSES } from '../data/classes.js';
import { unitColor } from '../data/palette.js';
import { COMBAT, ROUND } from '../data/rules.js';
import { isFfa, makeLobby } from '../lobby.js';
import { emptyFrame, has, packInput, packPress, readEvent, readSnapshot } from '../protocol.js';
import { fireRadius, sight } from '../sim/arena.js';
import { reach, whyNot } from '../sim/allow.js';
import { angleOff, angleTo, gap } from '../sim/kit.js';
import { lineup } from '../sim/lineup.js';
import { createHost } from './host.js';
import { createOwn } from './own.js';

const EMPTY = [], ZERO_CD = { mark: 0, smash: 0, big: 0, dash: 0, hush: 0, break: 0 };
/** Warnings are shown the moment they arrive, everything else waits until the bodies are there. */
const AT_ONCE = new Set(['zone', 'cast', 'castEnd', 'stage', 'round', 'crown', 'ring', 'fill', 'say', 'mark']);

export function createSession(game) {
  const frame = emptyFrame(), lobby = makeLobby(), host = createHost(lobby), listeners = new Set(), changes = new Set();
  const bodies = createInterpolator({ yaw: 'angle' }, { snap: 5 }), objects = createInterpolator({ yaw: 'angle' }, { snap: 9 });
  const intent = { x: 0, z: 0, yaw: 0, strike: false, flex: false, look: 0 };
  /** newest snapshot, raw */
  let last = null, lastAt = 0, seconds = 0, practice = false, locked = null, watching = null, watchUntil = 0, screen = 'title', wasOnline = false, wasLive = false, pending = null, phaseSeen = '';
  let waiting = []; // events that wait for their moment
  let echoes = []; // what I already showed and the host will tell again
  const casts = new Map(), starts = new Map(), zones = new Map(), smooth = frame.units.map(() => ({ x: 0, z: 0, at: -1 }));

  const changed = () => {
    for (const fn of changes) fn();
  };
  function tell(e) {
    for (const fn of listeners) fn(e, frame);
  }
  /** An event of my own hands, right now. */
  const fire = (name, data) => digest({ name, ...data, at: net.time(), local: true });
  const expect = (name, what, by) => echoes.push({ name, what, by, until: net.time() + 1500 + net.rtt });

  const own = createOwn({ fire, expect });

  const net = createNet(game, {
    ...host.rules,
    onSnapshot(text, info) {
      if (info.reset) forget();
      const s = text ? readSnapshot(text) : null;
      if (!s) return void (last = null);
      last = s;
      lastAt = info.time;
      for (const u of s.units) u.t = info.time;
      bodies.push(info.time, s.units.map((u) => [u.slot, u]));
      objects.push(info.time, s.things.map((t) => [t.id * 32 + t.kind.length, t]));
      const me = mySlot(), row = me == null ? null : s.units.find((u) => u.slot === me), crew = net.shared.crew?.[me];
      if (row && crew && own.settle(row, net.time(), (info.local ? 34 : net.rtt + 67), crew.cls)) smooth[me].at = -1;
    },
    onEvent(name, data, { time }) {
      if (name !== 'e') return;
      const e = readEvent(data);
      if (!e) return;
      e.at = time;
      arrive(e);
    },
    onShared: changed,
    onPlayers: changed,
    onPhase(now) {
      if (now !== 'solo') practice = false;
      if (now === 'solo') wasLive = false;
      if (now === 'solo' || (now === 'joining' && !wasLive)) forget();
      changed();
    },
  });

  function forget() {
    bodies.reset();
    objects.reset();
    own.reset();
    waiting = [];
    echoes = [];
    casts.clear();
    starts.clear();
    zones.clear();
    pending = null;
  }
  const mySlot = () => {
    const id = net.me?.id, crew = net.shared.crew;
    if (!id || !crew) return null;
    const i = crew.findIndex((c) => c.seat === id);
    return i < 0 ? null : i;
  };

  // ---------------------------------------------------------------- events

  function arrive(e) {
    const me = mySlot();
    if (e.by === me && me != null) {
      // Already seen: my own hands were faster than the message.
      if ((e.name === 'use' || e.name === 'shot') && e.what?.endsWith('.strike')) return;
      const i = echoes.findIndex((x) => x.name === e.name && x.by === e.by && (x.what === undefined || x.what === e.what));
      if (i >= 0) {
        const [echo] = echoes.splice(i, 1);
        // The host knows the real number of the warning and the real target.
        if (echo.name === 'cast') casts.set(me, { at: e.at, ms: e.ms, what: e.what, delays: 0 });
        return;
      }
    }
    if (AT_ONCE.has(e.name) || e.by === me || e.to === me || e.to === undefined && e.by === undefined) return digest(e);
    waiting.push(e);
  }
  /** The moment has come: change what the frame says, then tell the views. */
  function digest(e) {
    const now = net.time(), me = mySlot();
    if (e.name === 'cast') casts.set(e.by, { at: e.local ? now : e.at, ms: e.ms, what: e.what, delays: 0 });
    else if (e.name === 'castEnd') casts.delete(e.by);
    else if (e.name === 'peck' && e.to != null && casts.has(e.to)) {
      const c = casts.get(e.to);
      if (c.delays++ < 2 && !ability(CLASS_IDS.find((id) => c.what.startsWith(id)), 'big').channel) c.ms += 300;
    } else if (e.name === 'zone') zones.set(e.local ? 'me' : e.id, { ...e, start: e.local ? now : e.at, end: (e.local ? now : e.at) + e.ms });
    else if (e.name === 'round' && (e.kind === 'ready' || e.kind === 'intro')) {
      casts.clear();
      zones.clear();
      starts.clear();
      own.reset();
      locked = null;
    }
    if (me != null && !e.local) {
      if (e.to === me && ['cc', 'knock', 'punt', 'slip', 'fall', 'hatch'].includes(e.name)) own.feel(e, now, net.isHost ? 0 : net.rtt, frame.units[me]);
      if (e.by === me && e.name === 'castEnd') own.castOver(e.how, now);
    }
    tell(e);
  }

  // ---------------------------------------------------------------- the frame

  /** Which lobby state counts, and what is on the screen. The same decision as stage.flow(). */
  function whichScreen() {
    const L = net.shared.lobby;
    if (!net.online) {
      if (wasOnline) (practice = false), (wasOnline = false);
      if (!L || L.phase === 'lobby') return practice ? 'lobby' : 'title';
      practice = true;
      return L.phase;
    }
    wasOnline = true;
    if (net.phase === 'live') wasLive = true;
    // While the host changes everybody waits for the first word of the new one. The picture stays.
    return !L?.phase || (net.phase === 'joining' && !wasLive) ? 'joining' : L.phase;
  }
  const facts = { mode: 'arena', arena: 'tusk', size: 2, ffa: false };
  /** Before a match the frame already shows the chosen arena and sides. */
  function preview(L) {
    const m = frame.match, o = L?.opts ?? {}, n = net.shared.night?.matches ?? 0;
    facts.mode = o.mode === 'ringteams' ? 'ring' : (o.mode ?? 'arena');
    facts.arena = ARENA_IDS.includes(o.arena) ? o.arena : ARENA_IDS[n % ARENA_IDS.length];
    facts.ffa = isFfa(o);
    if (net.shared.match) Object.assign(m, net.shared.match);
    else Object.assign(m, facts, { n: n + 1, twist: o.twist ?? 'none', phase: 'none', round: 0, score: [0, 0], points: EMPTY, ring: null, winner: null, king: null, startsAt: 0, endsAt: 0 });
  }
  function clean(u) {
    Object.assign(u, { on: false, seat: null, me: false, ally: false, form: 'out', y: 0, vx: 0, vz: 0, hp: 1, shield: 0, hype: 0, castT: 0, status: 0, mark: 'none', markT: 0, markBy: null, target: null, size: 1 });
    Object.assign(u.cd, ZERO_CD);
  }
  /** Title, lobby, countdown, results: people stand in front of the camera. */
  function stand(L, dt) {
    const kind = screen === 'results' ? 'results' : screen === 'title' || screen === 'joining' ? 'title' : 'lobby', m = frame.match, my = net.me?.id;
    let crew;
    if (kind === 'title') {
      const pick = L?.seats?.[my]?.pick ?? 'warrior';
      crew = CLASS_IDS.map((cls, i) => ({ seat: null, cls, team: i % 2, me: cls === pick, name: '', isBot: false, hat: cls === pick ? net.shared.hats?.[my] : 'none', color: CLASSES[cls].color }));
    } else if (kind === 'results' && net.shared.crew) {
      crew = net.shared.crew.map((c, i) => ({ ...c, me: c.seat === my, name: net.player(c.seat)?.name ?? '', isBot: !!net.player(c.seat)?.isBot, color: unitColor(c.team, i, m.ffa) }));
    } else {
      crew = net.players.slice(0, frame.units.length).map((p, i) => {
        const row = L?.seats?.[p.id], team = facts.ffa ? i : (row?.team ?? 0);
        return { seat: p.id, cls: row?.pick ?? 'warrior', team, me: p.id === my, name: p.name, isBot: p.isBot, hat: net.shared.hats?.[p.id], color: unitColor(team, i, facts.ffa) };
      });
    }
    const places = lineup(crew, kind, kind === 'lobby' ? facts.ffa : m.ffa, kind === 'results' ? m.mode === 'arena' ? (m.score[0] === m.score[1] ? null : m.score[0] > m.score[1] ? 0 : 1) : m.winner : null);
    const mine = crew.find((c) => c.me);
    frame.units.forEach((u, i) => {
      const c = crew[i], p = places[i];
      if (!c) return clean(u);
      const same = u.act === p.act && u.on;
      clean(u);
      Object.assign(u, { on: true, seat: c.seat, cls: c.cls, team: c.team, me: c.me, name: c.name, isBot: c.isBot, hat: c.hat ?? 'none', boons: c.boons ?? EMPTY, color: c.color, ally: !mine || c.team === mine.team, x: p.x, z: p.z, yaw: p.yaw, act: p.act, form: p.form, actT: same ? u.actT + dt : 0, hpMax: c.hpMax ?? CLASSES[c.cls].health });
    });
    frame.me = frame.units.find((u) => u.on && u.me) ?? null;
    frame.watch = frame.me;
    frame.target = null;
    frame.zones.length = frame.things.length = 0;
    Object.assign(frame, { fire: 99, dampen: 0, draft: null, clock: 0 });
    frame.heat = follow(frame.heat, screen === 'results' ? 0.7 : 0.25, 2, dt);
  }

  const castOf = (slot, cls, boons) => {
    const a = ability(cls, 'big');
    return a.channel ? a.channel.time + (boons.includes('tornado') ? BOON.tornado.time : 0) : a.cast;
  };
  const sizeOf = (u) => (u.boons.includes('dinner') ? 1.08 : 1) * (has(u, 'ult') ? { warrior: 1.25, paladin: 1.12 }[u.cls] ?? 1 : 1);

  function play(dt) {
    const m = frame.match, now = net.time(), shown = now - net.delay, crew = net.shared.crew ?? EMPTY, me = mySlot(), rows = bodies.sample(shown), team = me == null ? null : crew[me].team;
    const raw = new Map((last?.units ?? EMPTY).map((u) => [u.slot, u]));
    const T = Math.max(0, (now - m.startsAt) / 1000);
    frame.clock = m.phase === 'fight' ? T : m.phase === 'intro' || m.phase === 'ready' ? Math.min(0, (now - m.endsAt) / 1000) : (last?.clock ?? 0);
    frame.fire = m.phase === 'fight' && m.mode === 'arena' ? fireRadius(frame.clock, TWIST[m.twist]?.fire ?? 0) : 99;
    frame.dampen = last?.dampen ?? 0;
    frame.heat = follow(frame.heat, last?.heat ?? 0.2, 6, dt);

    frame.units.forEach((u, i) => {
      const c = crew[i], mine = i === me, r = mine ? raw.get(i) : rows.get(i);
      if (!c || !r) return clean(u);
      const p = net.player(c.seat), s = smooth[i];
      Object.assign(u, { on: true, seat: c.seat, name: p?.name ?? '', isBot: !!p?.isBot, me: mine, ally: team == null ? false : c.team === team, cls: c.cls, team: c.team, color: unitColor(c.team, i, m.ffa), hat: c.hat, boons: c.boons, hpMax: c.hpMax, form: r.form, hp: r.hp, shield: r.shield, hype: r.hype, status: r.status, mark: r.mark, markBy: r.markBy, target: r.target });
      const age = Math.max(0, ((mine ? now : shown) - r.t) / 1000);
      u.markT = Math.max(0, r.markT - age);
      for (const b in u.cd) u.cd[b] = Math.max(0, r.cd[b] - age);
      u.size = sizeOf(u);
      if (!mine) {
        const jump = Math.hypot(r.x - s.x, r.z - s.z);
        if (s.at < 0 || jump > 2.6 || dt <= 0) (u.vx = u.vz = 0);
        else {
          u.vx = follow(u.vx, (r.x - s.x) / dt, 14, dt);
          u.vz = follow(u.vz, (r.z - s.z) / dt, 14, dt);
        }
        Object.assign(s, { x: r.x, z: r.z, at: now });
        Object.assign(u, { x: r.x, y: r.y, z: r.z, yaw: r.yaw });
        pose(u, i, r, shown);
      }
      // The yellow ring is shown as early as possible: it is the moment that asks for a reaction.
      const cast = casts.get(i);
      if (cast && u.form === 'fighter') {
        const spin = !!ability(c.cls, 'big').channel, full = castOf(i, c.cls, c.boons), t = (now - cast.at) / 1000;
        if (now > cast.at + cast.ms + 1200 + net.rtt) {
          casts.delete(i);
          if (mine && own.undo('cast', now)) digest({ name: 'castEnd', by: i, what: cast.what, to: null, how: 'cancel', at: now, local: true });
        } else Object.assign(u, { act: spin ? 'channel' : 'cast', actT: spin ? Math.max(0, t) : Math.min(1, Math.max(0, t / (cast.ms / 1000))) * full, castT: full });
      } else u.castT = 0;
    });

    // ---- me
    const u = me == null ? null : frame.units[me];
    frame.me = u?.on ? u : null;
    choose(u?.on ? u : null, dt);
    if (frame.me) body(u, raw.get(me), m, now, dt);
    frame.watch = whom(now);
    warnings(now, team);

    let n = 0;
    for (const t of objects.sample(shown).values()) frame.things[n++] = t;
    frame.things.length = n;
    frame.draft = net.shared.draft ?? null;
  }
  /** Time inside an animation runs smoothly although snapshots only come 15 times a second. */
  function pose(u, i, r, shown) {
    const from = r.t - r.actT * 1000, s = starts.get(i);
    if (!s || s.act !== r.act || Math.abs(s.from - from) > 170) starts.set(i, { act: r.act, from });
    u.act = r.act;
    u.actT = r.act === 'none' ? 0 : Math.max(0, (shown - starts.get(i).from) / 1000);
  }

  function body(u, row, m, now, dt) {
    const b = own.body, rtt = net.isHost ? 34 : net.rtt, still = net.phase !== 'live' && net.phase !== 'solo';
    const me = { slot: u.slot, cls: u.cls, boons: u.boons, form: u.form, hp: u.hp, hype: u.hype, row: row ?? u, arena: m.arena, phase: m.phase, since: (now - m.startsAt) / 1000 + rtt / 1000, clock: frame.clock, foe: frame.target, foes: frame.units.filter((v) => v.on && !v.ally && v.form === 'fighter' && v.hp > 0), rtt };
    if (pending && now > pending.until) pending = null;
    else if (pending && attempt(pending.button, true)) pending = null;
    if (!still) {
      // Two half steps at low frame rates, so a dash cannot jump through a person.
      const parts = dt > 0.034 ? 2 : 1;
      for (let i = 0; i < parts; i++) own.step(intent, me, now, dt / parts);
      own.strike(intent, me, now);
    }
    const [act, actT] = own.pose(now, row);
    Object.assign(u, { x: b.x, y: b.y, z: b.z, yaw: b.yaw, vx: b.vx, vz: b.vz });
    if (u.castT === 0) Object.assign(u, { act, actT });
    if (act === 'fall') u.form = 'fighter';
    for (const key of BUTTONS) if (key in u.cd) u.cd[key] = own.cooldown(key, now, u.cd[key]);
    u.cd.break = own.cooldown('break', now, u.cd.break);
    if (!still) net.sendInput(packInput({ x: intent.x, z: intent.z, yaw: intent.yaw, strike: intent.strike, flex: intent.flex, target: frame.target?.slot ?? null, px: b.x, pz: b.z }));
  }

  // ---------------------------------------------------------------- whom do I fight, whom do I watch

  const visible = (me, v) => !has(v, 'fade') || gap(me, v) <= CLASSES.rogue.passive.seen;
  const foeOf = (me, v) => v.on && !v.ally && v.form === 'fighter' && v.hp > 0 && (!me || visible(me, v));
  function choose(me) {
    if (!me || me.form === 'egg' || me.form === 'out') return void (frame.target = null);
    if (locked != null) {
      const v = frame.units[locked];
      if (foeOf(me, v) && gap(me, v) <= 26) return void (frame.target = v);
      locked = null;
    }
    // Nearest to the middle of the picture, close, weak. The current one gets a bonus, so the lock does not flicker.
    let best = null, top = 0;
    for (const v of frame.units) {
      if (!foeOf(me, v)) continue;
      const d = gap(me, v);
      if (d > COMBAT.lockRange) continue;
      let score = 0.35 + 1.5 * (1 - angleOff(intent.look ?? me.yaw, angleTo(me, v)) / Math.PI) + 1.5 * (1 - d / COMBAT.lockRange) + 0.35 * (1 - v.hp);
      if (!sight(frame.match.arena, me.x, me.z, v.x, v.z)) score *= 0.7;
      if (v === frame.target) score *= COMBAT.lockStick;
      if (score > top) (top = score), (best = v);
    }
    frame.target = best;
  }
  /** Me, or while I have no body the one worth looking at. Stays at least four seconds. */
  function whom(now) {
    const me = frame.me;
    if (me && me.form !== 'out') return me;
    const old = watching == null ? null : frame.units[watching];
    if (old?.on && old.form !== 'out' && now < watchUntil) return old;
    const alive = frame.units.filter((u) => u.on && u.form === 'fighter' && u.hp > 0);
    const best = alive.find((u) => has(u, 'ult')) ?? alive.find((u) => u.slot === frame.match.king) ?? alive.find((u) => u.castT > 0) ?? alive.sort((a, b) => a.hp - b.hp)[0] ?? frame.units.find((u) => u.on) ?? null;
    watching = best?.slot ?? null;
    watchUntil = now + 4000;
    return best;
  }
  function warnings(now, team) {
    frame.zones.length = 0;
    for (const [id, z] of zones) {
      if (now >= z.end) {
        zones.delete(id);
        continue;
      }
      z.view ??= { id: z.local ? 4000 : z.id, shape: z.shape, what: z.what, by: z.by, ally: z.by != null && team != null && frame.units[z.by].team === team, x: z.x, z: z.z, yaw: z.yaw, r: z.r, angle: z.angle, t: 0, left: 0 };
      z.view.left = (z.end - now) / 1000;
      z.view.t = Math.min(1, Math.max(0, 1 - (z.end - now) / Math.max(1, z.end - z.start)));
      frame.zones.push(z.view);
    }
  }

  // ---------------------------------------------------------------- buttons

  /** Whoever stands in a yellow ring closest to the end, else my target. */
  function hushTarget(me, foe) {
    const a = ability(me.cls, 'hush'), far = a.range + (a.range < 5 ? COMBAT.stepIn : 0) + 0.3, now = net.time();
    let best = null, least = 1e9;
    for (const [slot, c] of casts) {
      const v = frame.units[slot];
      if (!foeOf(me, v) || gap(me, v) > far || (a.range > 5 && !sight(frame.match.arena, me.x, me.z, v.x, v.z))) continue;
      const left = c.at + c.ms - now;
      if (left > 0 && left < least) (least = left), (best = v);
    }
    return best ?? foe;
  }
  /** @returns {boolean} true when it was sent */
  function attempt(button, quiet = false) {
    const me = frame.me, m = frame.match, now = net.time();
    if (!me || !BUTTONS.includes(button)) return false;
    if (me.form === 'egg') return false;
    const b = own.body, f = own.facts(now), bird = me.form === 'chicken';
    if (m.phase !== 'fight' && !(bird && (button === 'hush' || button === 'dash'))) return false;
    let foe = button === 'hush' && !bird ? hushTarget(me, frame.target) : frame.target;
    if (bird) foe = nearestFoe(b, 1.85);
    const at = { cls: me.cls, form: me.form, hp: me.hp, hype: me.hype, boons: me.boons, x: b.x, z: b.z, cd: me.cd, ...f };
    const birdNear = button === 'smash' && !bird && frame.units.some((v) => v.on && v.form === 'chicken' && !(v.hp > 0) && gap(b, v) < reach(me.cls, 'smash', me.boons) + 0.9);
    const why = whyNot(button, at, foe, m.arena, { slack: 0.35, bird: birdNear });
    if (why) {
      // A little too early: keep it in the finger for a moment.
      const soon = (why === 'cooldown' && me.cd[button] < 0.28) || why === 'busy' || (why === 'stunned' && !quiet);
      if (!quiet) {
        if (soon) pending = { button, until: now + 280 };
        if (!(soon && why !== 'stunned')) fire('deny', { what: button, why });
      }
      return false;
    }
    const breaks = button === 'dash' && me.cd.break <= 0 && ((bird && me.hp > 0) || (!bird && (f.held || f.root)));
    if (foe && button !== 'dash' && button !== 'ult' && !bird && locked == null) frame.target = foe;
    // Facing first: the packet and the picture use the same direction.
    const yaw = intent.yaw;
    if (!foe && !bird && button !== 'dash') b.yaw = yaw;
    net.press('b', packPress(button, now, foe?.slot ?? null, yaw, intent.x, intent.z));
    own.act_(button, { cls: me.cls, slot: me.slot, boons: me.boons, form: me.form, hp: me.hp, arena: m.arena, breaks, rtt: net.isHost ? 34 : net.rtt, raging: has(me, 'ult') }, foe, intent, now);
    return true;
  }
  function nearestFoe(b, range) {
    let best = null, d = range;
    for (const v of frame.units) if (v.on && !v.ally && v.form === 'fighter' && v.hp > 0 && gap(b, v) < d) (d = gap(b, v)), (best = v);
    return best;
  }

  const session = {
    net, frame, lobby: lobby.def, handlers: net.handlers,
    setIntent(next) {
      Object.assign(intent, next);
      const n = Math.hypot(intent.x, intent.z);
      if (n > 1) (intent.x /= n), (intent.z /= n);
    },
    press: (button) => attempt(button),
    lock(slot) {
      const me = frame.me;
      if (slot === 'next') {
        const list = frame.units.filter((v) => foeOf(me, v)).sort((a, b) => a.slot - b.slot);
        if (!list.length) return;
        const next = list[(list.indexOf(frame.target) + 1) % list.length];
        locked = next.slot;
        frame.target = next;
      } else if (slot == null) locked = null;
      else if (frame.units[slot] && foeOf(me, frame.units[slot])) (locked = slot), (frame.target = frame.units[slot]);
    },
    act: (name, data) => net.act(name, data),
    practice(on) {
      practice = !!on;
      changed();
    },
    onEvent: (fn) => (listeners.add(fn), () => listeners.delete(fn)),
    onChange: (fn) => (changes.add(fn), () => changes.delete(fn)),
    update(dt) {
      const L = net.shared.lobby, away = net.phase === 'host-away' || net.phase === 'reconnecting' || (net.phase === 'joining' && wasLive);
      frame.dt = away ? 0 : Math.min(0.1, Math.max(0, dt));
      seconds += frame.dt;
      frame.time = seconds;
      const next = whichScreen();
      if (next !== screen) {
        screen = next;
        if (next !== 'play') forget();
      }
      frame.screen = screen;
      preview(L);
      frame.tally = net.shared.tally ?? EMPTY;
      if (screen !== 'play' || !net.shared.match) {
        stand(L, frame.dt);
        if (net.online) net.sendInput([0, 0, 0, 15, 0, 0, 0]);
        return frame;
      }
      if (phaseSeen !== m_()) phaseSeen = m_();
      if (away) return frame; // the picture stands still until the host is back
      const now = net.time(), shown = now - net.delay;
      if (waiting.length) {
        const ripe = waiting.filter((e) => e.at - 20 <= shown);
        if (ripe.length) (waiting = waiting.filter((e) => e.at - 20 > shown)), ripe.forEach(digest);
      }
      if (echoes.length) echoes = echoes.filter((x) => x.until > now);
      play(frame.dt);
      return frame;
    },
    dispose() {
      listeners.clear();
      changes.clear();
      net.dispose();
    },
  };
  const m_ = () => frame.match.phase + frame.match.round;

  if (typeof window !== 'undefined' && window.__QA__) {
    const ask = (fn, ...args) => (net.isHost ? Promise.resolve(host.qa(net.state, fn, args)) : net.act('qa', { fn, args }));
    window.__qa = {
      session, state: () => (net.isHost ? host.qa(net.state, 'state', []) : { screen: frame.screen, phase: frame.match.phase, round: frame.match.round, score: frame.match.score, slots: frame.units.filter((u) => u.on).map((u) => ({ slot: u.slot, name: u.name, me: u.me, form: u.form, hp: Math.round(u.hp * u.hpMax), x: +u.x.toFixed(2), z: +u.z.toFixed(2), act: u.act, mark: u.mark })) }),
      ...Object.fromEntries(['skip', 'hp', 'hype', 'place', 'kill', 'cast'].map((fn) => [fn, (...args) => ask(fn, ...args)])),
    };
  }
  return session;
}
export { ROUND };
