// From network state to one picture. Everything on screen reads the Frame this file makes and nothing else.
// It moves my own body at once (the host checks it), smooths the others, and turns changes into cues. No DOM, no three.js. Owner: core.
import { createInterpolator, follow, clamp } from '../../../../shared/interp.js';
import { SIGHT } from '../data/config.js';
import { POSES, FACES, DEFAULT_LOOK } from '../data/looks.js';
import { CARDS } from '../data/cards.js';
import { STATUS, FLAG, emptyView, isMeeting } from '../net/protocol.js';
import { getDeck } from '../sim/deck.js';
import { choices, bodyNear } from '../sim/reach.js';
import { motesAt } from '../sim/plankton.js';

/**
 * @typedef {{color:number,hat:number,boots:number,style:number,dance:number,nose:boolean,crown:boolean,bot:string|null}} Dress
 * @typedef {object} ActorFrame one visible axolotl, me included. The object stays the same while its handle h lives, so keep your own data in a Map by h
 * @property {number} h @property {number} i whose look it wears @property {boolean} me @property {string} name @property {Dress} look
 * @property {number} x @property {number} y @property {number} vx @property {number} vy @property {number} speed m/s @property {number} facing radians
 * @property {string} pose name from POSES @property {number} poseAge seconds @property {string} face name from FACES @property {number} work 0..7 progress ring
 * @property {boolean} glow mask is off @property {boolean} shield @property {boolean} fast key turns fast @property {boolean} wet
 * @property {boolean} ghost @property {boolean} mate my fellow Lurker @property {string|null} side only when I may know it @property {number} fade 0..1, below 1 while leaving sight
 *
 * @typedef {{all:boolean, x:number, y:number, r:number, cone:{dir:number,angle:number,circle:number}|null, blind:boolean, poly:{n:number, xy:Float32Array}}} Sight
 *   all: no darkness (lobby, meetings, ghosts). poly: n points of the visible area in metres, counter-clockwise around x, y.
 * @typedef {{mode:'follow'|'table'|'eye'|'tunnel'|'title', x:number, y:number}} CameraWish
 * @typedef {{kind:'job'|'fix'|'exit'|'duo'|'body', x:number, y:number, meters:number, id:number, job?:string}} Guide where the arrow on the edge points
 * @typedef {{k:string, [key:string]:any}} Cue
 *   phase{from,to} count{n} tide{n} flood{wing} charge{v,up} alarm{kind} calm{kind} door{i,shut} spot{id,hands} meet{kind,by,body} alibis string{a,b,why} said{i,c} spotlight{i} voted{i}
 *   reveal{result} exit{out} masks{lurkers} opened aboard{i,exit} win{side,how,roles} results{tally} cast
 *   dealt{side,kits} jobDone{kind,bonus} died{by,style} ready{what} note{note} took{name} duo{kind,part} duoEnd body{i,x,y}
 *   fx{kind,x,y,i} emote{i,n} taunt{i,n}
 * @typedef {object} Frame one picture. Reused every frame: read it, do not keep or change it
 * @property {number} dt seconds @property {number} time rule time in ms @property {number} clock seconds since the start of the page
 * @property {'title'|'lobby'|'deal'|'play'|'meeting'|'run'|'win'|'results'} screen @property {string} phase @property {string} link session.phase
 * @property {number} age seconds since the phase began @property {number} left seconds until it ends, tide clock in play
 * @property {any} deck @property {any} plan @property {'noon'|'dusk'|'red'} light @property {any} card CARDS entry or null
 * @property {import('../net/protocol.js').Shared} shared @property {import('../net/protocol.js').Mine} mine @property {import('../net/protocol.js').View} view
 * @property {{i:number,x:number,y:number,facing:number,speed:number,alive:boolean,ghost:boolean,side:string|null,kits:string[],status:number,tunnel:boolean,hatch:number,eye:number,aboard:boolean,held:boolean,
 *   kill:number,kit:number,kit2:number,sabo:number,slam:number,target:number,hold:number}} me
 * @property {ActorFrame[]} actors @property {{i:number,x:number,y:number,look:Dress,name:string}[]} bodies @property {import('../net/protocol.js').Thing[]} things
 * @property {Sight} sight @property {CameraWish} camera @property {import('../sim/reach.js').Choice[]} choices @property {any} body body I could report
 * @property {Guide|null} guide @property {Float32Array|null} motes x, y of 24 plankton motes, view.motes says which are there @property {Cue[]} cues
 */

const names = (list) => Object.fromEntries(list.map((n, i) => [n, i]));
const P = names(POSES);

/** @param {import('../net/session.js').Session} session give model.on to createSession as its listeners */
export function createModel() {
  let session = null, entered = false, view = emptyView(), reset = true, was = null, mineWas = null, clock = 0;
  const units = createInterpolator({ facing: 'angle' }, { snap: 3.5, extrapolate: 140 }), objects = createInterpolator({}, { snap: 3, extrapolate: 120 });
  const my = { x: 0, y: 0, vx: 0, vy: 0, facing: Math.PI / 2, warp: -1, off: 0, path: [], hold: false, pose: 'idle', poseAge: 0 };
  /** @type {Map<number, ActorFrame>} */
  const cast = new Map();
  const pending = [], seenFx = new Map(), cues = [], fxQueue = [];
  const poly = { n: 0, xy: new Float32Array(1600) }, motes = new Float32Array(48);
  const cue = (k, data) => pending.push({ k, ...data });
  let readyWas = null, countWas = 0, bodiesWas = '';

  function shared(next, changed) {
    const a = was, b = next;
    was = { ...next };
    if (!a?.round || !b.round) return;
    if (a.round.phase !== b.round.phase) {
      cue('phase', { from: a.round.phase, to: b.round.phase });
      if (b.round.phase === 'masks') cue('masks', { lurkers: b.run?.lurkers ?? [] });
    }
    if (a.round.tide !== b.round.tide) cue('tide', { n: b.round.tide });
    if (b.lab.wet.length > a.lab.wet.length) cue('flood', { wing: b.lab.wet.at(-1) });
    if (a.work.charge !== b.work.charge) cue('charge', { v: b.work.charge, up: b.work.charge > a.work.charge });
    if (b.alarm && a.alarm?.kind !== b.alarm.kind) cue('alarm', { kind: b.alarm.kind });
    if (!b.alarm && a.alarm) cue('calm', { kind: a.alarm.kind });
    if (changed.includes('lab')) {
      const x = new Set(a.lab.shut.map((d) => d[0])), y = new Set(b.lab.shut.map((d) => d[0]));
      for (const i of y) if (!x.has(i)) cue('door', { i, shut: true });
      for (const i of x) if (!y.has(i)) cue('door', { i, shut: false });
    }
    if (changed.includes('work')) for (const s of b.work.spots) if (s.hands !== (a.work.spots.find((o) => o.id === s.id)?.hands ?? 0)) cue('spot', { id: s.id, hands: s.hands });
    const m = b.meet, w = a.meet;
    if (m && m.id !== w?.id) cue('meet', { kind: m.kind, by: m.by, body: m.body });
    if (m) {
      const old = w?.id === m.id ? w : { log: [], strings: [], voted: [], alibis: null, spot: null, result: null };
      if (m.alibis && !old.alibis) cue('alibis', {});
      for (const s of m.strings.slice(old.strings.length)) cue('string', s);
      const last = old.log.at(-1)?.n ?? -1;
      for (const row of m.log) if (row.n > last) cue('said', { i: row.i, c: row.c });
      if (m.spot && m.spot.i !== old.spot?.i) cue('spotlight', { i: m.spot.i });
      for (const i of m.voted) if (!old.voted.includes(i)) cue('voted', { i });
      if (m.result && !old.result) cue('reveal', { result: m.result });
      if (b.round.phase === 'exit' && a.round.phase !== 'exit') cue('exit', { out: m.result?.out ?? -1 });
    }
    if (b.run) {
      const aboard = (r) => r?.exits.flatMap((e, exit) => e.aboard.map((i) => ({ i, exit }))) ?? [];
      const old = new Set(aboard(a.run).map((x) => x.i));
      for (const x of aboard(b.run)) if (!old.has(x.i)) cue('aboard', x);
      if (b.run.exits.some((e) => e.open) && !a.run?.exits.some((e) => e.open)) cue('opened', {});
    }
    if (b.lobby.phase === 'results' && a.lobby.phase !== 'results') cue('results', { tally: b.lobby.results });
    if (b.round.phase === 'win' && a.round.phase !== 'win') cue('win', { ...b.round.win });
    if (changed.includes('cast')) cue('cast', {});
  }
  function mine(next) {
    const a = mineWas, b = next;
    mineWas = next;
    if (!a || !b) return;
    if (b.side && (a.side !== b.side || a.kits.join() !== b.kits.join())) cue('dealt', { side: b.side, kits: b.kits });
    for (const j of b.jobs) if (j.done && a.jobs.some((o) => o.id === j.id && !o.done)) cue('jobDone', { kind: j.kind, bonus: j.bonus });
    if (b.dead && !a.dead && b.killer) cue('died', { by: b.killer.by, style: b.killer.style });
    if (b.duo && a.duo?.id !== b.duo.id) cue('duo', { kind: b.duo.kind, part: b.duo.part });
    if (!b.duo && a.duo) cue('duoEnd', {});
    if (b.took && a.took?.at !== b.took.at) cue('took', { name: b.took.name });
    for (const n of b.notes) if (!a.notes.some((o) => JSON.stringify(o) === JSON.stringify(n))) cue('note', { note: n });
  }
  function motion(next, info) {
    if (info.reset || reset) units.reset(), objects.reset(), (reset = false), (my.warp = -1);
    view = next;
    units.push(info.time, next.actors.map((a) => [a.h, a]));
    objects.push(info.time, next.things.map((t) => [t.kind + t.id, t]));
    for (const f of next.fx) {
      if (info.time - (seenFx.get(f.n) ?? -1e9) < 1200) continue;
      seenFx.set(f.n, info.time);
      fxQueue.push({ at: f.i >= 0 && f.i === mineWas?.i ? 0 : info.time, f });
    }
  }

  function screenOf(s) {
    const lobby = s.lobby.phase, phase = s.round.phase;
    if (lobby === 'results') return 'results';
    if (lobby !== 'play') return session.phase === 'solo' && lobby === 'lobby' && !entered ? 'title' : 'lobby';
    return phase === 'deal' ? 'deal' : isMeeting(phase) ? 'meeting' : phase === 'masks' || phase === 'run' ? 'run' : phase === 'win' ? 'win' : 'play';
  }
  /** Way points for tap to walk and "walk to this room". */
  function walkTo(x, y) {
    my.path = frame.plan && !frame.me.ghost ? (frame.plan.deck.plan(frame.shared.lab.wet).route(my.x, my.y, x, y) ?? []) : [{ x, y }];
  }
  function pathIntent() {
    while (my.path.length && Math.hypot(my.path[0].x - my.x, my.path[0].y - my.y) < 0.25) my.path.shift();
    if (!my.path.length) return null;
    const dx = my.path[0].x - my.x, dy = my.path[0].y - my.y, d = Math.hypot(dx, dy), k = my.path.length > 1 ? 1 : Math.min(1, d / 0.5);
    return { x: (dx / d) * k, y: (dy / d) * k };
  }
  function walk(dt, intent, s) {
    const m = view.me, ghost = !!(m.status & STATUS.ghost);
    if (m.warp !== my.warp) {
      Object.assign(my, { x: m.x, y: m.y, vx: 0, vy: 0, warp: m.warp, off: 0, path: [] });
      if (isMeeting(s.round.phase) || s.round.phase === 'deal') my.facing = Math.atan2(frame.deck.table.y - m.y, frame.deck.table.x - m.x);
    }
    let ix = intent.x, iy = intent.y;
    const size = Math.hypot(ix, iy);
    if (size > 0.05) my.path = [];
    else ({ x: ix, y: iy } = pathIntent() ?? { x: 0, y: 0 });
    const n = Math.max(1, Math.hypot(ix, iy)), v = m.speed, slip = CARDS[s.round.card]?.n.stop ? 3 : 20;
    // Small steps, so that a slow device walks as far as a fast one and never through a wall.
    for (let left = Math.min(dt, 0.25); left > 0.0001; left -= 0.04) {
      const step = Math.min(left, 0.04);
      my.vx = v ? follow(my.vx, (ix / n) * v, slip, step) : 0;
      my.vy = v ? follow(my.vy, (iy / n) * v, slip, step) : 0;
      if (Math.hypot(my.vx, my.vy) < 0.02) continue;
      const nx = my.x + my.vx * step, ny = my.y + my.vy * step;
      if (ghost) (my.x = clamp(nx, 0.5, frame.deck.width - 0.5)), (my.y = clamp(ny, 0.5, frame.deck.height - 0.5));
      else frame.plan.slide(my.x, my.y, nx, ny, undefined, my);
    }
    const speed = Math.hypot(my.vx, my.vy);
    if (speed > 0.25) my.facing = Math.atan2(my.vy, my.vx);
    // The host may disagree for a while (a door closed first there). Give in slowly.
    const far = Math.hypot(m.x - my.x, m.y - my.y), fine = v * (session.rtt / 1000 + 0.25) + 0.7;
    my.off = far > fine ? my.off + dt : 0;
    if (my.off > 0.35) (my.x = follow(my.x, m.x, 9, dt)), (my.y = follow(my.y, m.y, 9, dt));
    my.hold = !!intent.hold;
    session.input({ x: my.x, y: my.y, facing: my.facing, go: v > 0 ? Math.min(1, speed / v) : 0, warp: my.warp, hold: my.hold, sx: clamp(ix, -1, 1), sy: clamp(iy, -1, 1) });
    return speed;
  }
  function dress(row) {
    return row ? { color: row.color, hat: row.hat, boots: row.boots, style: row.style, dance: row.dance, nose: row.nose, crown: row.crown, bot: row.bot } : { ...DEFAULT_LOOK, nose: false, crown: false, bot: null };
  }
  const nameOf = (i) => {
    const row = was?.cast?.find((c) => c.i === i);
    return row ? ((row.seat && session.nameOf(row.seat)) ?? row.name) : 'Somebody';
  };
  function put(h, src, dt, s, m) {
    let a = cast.get(h);
    if (!a) cast.set(h, (a = { h, x: src.x, y: src.y, vx: 0, vy: 0, speed: 0, pose: '', poseAge: 0, fade: 0 }));
    const row = s.cast.find((c) => c.i === src.i), pose = POSES[src.pose];
    const k = Math.min(1, dt * 12), vx = dt > 0 ? (src.x - a.x) / dt : 0, vy = dt > 0 ? (src.y - a.y) / dt : 0, jump = Math.hypot(src.x - a.x, src.y - a.y) > 1.5;
    a.vx = jump ? 0 : a.vx + (vx - a.vx) * k;
    a.vy = jump ? 0 : a.vy + (vy - a.vy) * k;
    a.speed = Math.hypot(a.vx, a.vy);
    a.poseAge = a.pose === pose ? a.poseAge + dt : 0;
    const known = m?.roles?.find((r) => r.i === src.i);
    Object.assign(a, {
      i: src.i, me: false, x: src.x, y: src.y, facing: src.facing, pose, face: FACES[src.face], work: src.work, glow: !!(src.flags & FLAG.glow), shield: !!(src.flags & FLAG.shield), fast: !!(src.flags & FLAG.fast), wet: !!(src.flags & FLAG.wet),
      ghost: src.pose === P.ghost, mate: !!m?.mates.includes(src.i) && h < 16, side: known?.side ?? (m?.mates.includes(src.i) && h < 16 ? 'lurker' : null), name: nameOf(src.i), look: dress(row), fade: Math.min(1, a.fade + dt * 7), live: true,
    });
    return a;
  }

  /** @type {Frame} */
  const frame = { dt: 0, time: 0, clock: 0, screen: 'title', phase: 'lobby', link: 'joining', age: 0, left: 0, deck: null, plan: null, light: 'noon', card: null, shared: null, mine: null, view, me: null, actors: [], bodies: [], things: [], sight: { all: true, x: 0, y: 0, r: 0, cone: null, blind: false, poly }, camera: { mode: 'title', x: 0, y: 0 }, choices: [], body: null, guide: null, motes: null, cues };

  const model = {
    /** Pass these to createSession. */
    on: { onShared: shared, onMine: mine, onMotion: motion, onEvent: (name, data) => cue(name, data ?? {}) },
    attach(s) {
      session = s;
    },
    frame, nameOf, walkTo,
    stopWalk: () => (my.path = []),
    /** The HUD calls this when the player leaves the title screen alone (true) or comes back to it (false). */
    enter(on = true) {
      entered = on;
    },
    /** Room changed: forget everything. */
    clear() {
      (was = mineWas = null), (reset = true), (view = emptyView());
      cast.clear(), units.reset(), objects.reset();
    },
    /**
     * Once per picture. @param {number} dt seconds, slowed by gfx.hitStop @param {{x:number, y:number, hold:boolean}} intent stick, y down
     * @param {number} [raw] real seconds: walking never slows down @returns {Frame|null} null until the first state is here
     */
    update(dt, intent, raw = dt) {
      const s = session.shared, m = session.mine;
      clock += dt;
      if (!s?.round || !m) return null;
      const phase = s.round.phase, time = session.time(), f = frame;
      Object.assign(f, { dt, time, clock, shared: s, mine: m, view, link: session.phase, phase, screen: screenOf(s), card: CARDS[s.round.card] ?? null });
      f.deck = getDeck(s.round.map);
      f.plan = f.deck.plan(s.lab.wet, s.lab.shut.filter((d) => d[1] > time).map((d) => d[0]));
      f.age = Math.max(0, (time - s.round.from) / 1000);
      f.left = phase === 'tide' || s.round.until ? Math.max(0, (s.round.until - time) / 1000) : 0;
      f.light = s.round.tide >= 3 ? 'red' : s.round.tide === 2 ? 'dusk' : 'noon';

      const speed = walk(raw, intent, s), v = view.me, st = v.status, ghost = !!(st & STATUS.ghost);
      f.me = { i: m.i, x: my.x, y: my.y, facing: my.facing, speed, alive: !m.dead && m.i >= 0, ghost, side: m.side, kits: m.kits, status: st, tunnel: !!(st & STATUS.tunnel), hatch: v.hatch, eye: v.eye, aboard: !!(st & STATUS.aboard), held: !!(st & STATUS.held), kill: v.kill, kit: v.kit, kit2: v.kit2, sabo: v.sabo, slam: v.slam, target: v.target, hold: v.hold / 15 };

      // Everybody else a little in the past, me right now.
      const at = time - session.delay;
      for (const a of cast.values()) a.live = false;
      f.actors.length = 0;
      if (m.i >= 0) {
        const moving = speed > 0.4, pose = moving ? (v.pose === P.panic || v.pose === P.run || v.pose === P.ghost || v.pose === P.swell ? v.pose : phase === 'run' ? P.run : P.walk) : v.pose === P.walk || v.pose === P.run ? P.idle : v.pose;
        const a = put(-1, { i: m.i, x: my.x, y: my.y, facing: my.facing, pose, face: v.face, flags: v.flags, work: v.work }, dt, s, m);
        a.me = true;
        a.side = m.side;
        if (!f.me.aboard) f.actors.push(a);
      }
      for (const [h, row] of units.sample(at)) if (row.i !== m.i || h >= 16) f.actors.push(put(h, row, dt, s, m));
      for (const [h, a] of cast)
        if (!a.live) {
          a.fade -= dt * 6;
          if (a.fade <= 0 || h === -1) cast.delete(h);
          else f.actors.push(a);
        }
      f.bodies = view.bodies.map((b) => ({ ...b, look: dress(s.cast.find((c) => c.i === b.i)), name: nameOf(b.i) }));
      const bodies = f.bodies.map((b) => b.i).join();
      if (bodies !== bodiesWas) for (const b of f.bodies) if (!bodiesWas.split(',').includes(String(b.i))) cue('body', { i: b.i, x: b.x, y: b.y });
      bodiesWas = bodies;
      f.things = [...objects.sample(at).values()];
      while (fxQueue.length && fxQueue[0].at <= at) cue('fx', fxQueue.shift().f);

      // Light, camera, what I can do here.
      const see = f.sight, eye = v.eye ? f.deck.map.watch.eyes[v.eye - 1] : null;
      see.all = ghost || m.i < 0 || (phase !== 'tide' && phase !== 'run');
      see.blind = !!(st & STATUS.blind);
      see.x = eye ? eye[0] : my.x;
      see.y = eye ? eye[1] : my.y;
      see.r = eye ? SIGHT.eye : st & STATUS.ink ? SIGHT.ink : st & STATUS.tunnel ? SIGHT.tunnel : m.side === 'lurker' ? SIGHT.lurker : (f.card?.n.sight ?? SIGHT.crew);
      see.cone = st & STATUS.lamp ? { dir: my.facing, angle: (SIGHT.lampAngle * Math.PI) / 180, circle: SIGHT.lampCircle } : null;
      if (!see.all) f.plan.vision(see.x, see.y, see.r, see.cone, poly);
      else poly.n = 0;
      const c = f.camera;
      if (f.screen === 'title') (c.mode = 'title'), (c.x = f.deck.sub.x), (c.y = f.deck.sub.y - 3);
      else if (phase === 'deal' || phase === 'flood' || isMeeting(phase)) (c.mode = 'table'), (c.x = f.deck.table.x), (c.y = f.deck.table.y);
      else (c.mode = eye ? 'eye' : st & STATUS.tunnel ? 'tunnel' : 'follow'), (c.x = see.x), (c.y = see.y);
      f.choices = choices({ deck: f.deck, x: my.x, y: my.y, shared: s, mine: m, view, now: time });
      f.body = f.me.alive && phase === 'tide' ? bodyNear(view, my.x, my.y) : null;
      f.guide = guideOf(f, s, m);
      f.motes = view.motes === null ? null : motesAt(f.deck, s.round.id, time, motes);

      const ready = [['kill', v.kill], ['kit', v.kit], ['kit2', v.kit2], ['sabo', v.sabo]];
      if (readyWas && phase === 'tide') for (const [what, left] of ready) if (left === 0 && readyWas[what] > 0) cue('ready', { what });
      readyWas = Object.fromEntries(ready);
      const n = s.lobby.phase === 'countdown' ? Math.max(1, Math.ceil((s.lobby.startsAt - time) / 1000)) : 0;
      if (n && n !== countWas) cue('count', { n });
      countWas = n;
      cues.length = 0;
      cues.push(...pending.splice(0));
      return f;
    },
  };
  function guideOf(f, s, m) {
    const to = (kind, p, id, extra = {}) => ({ kind, x: p.x, y: p.y, meters: Math.hypot(p.x - my.x, p.y - my.y), id, ...extra });
    if (!f.me.alive || f.me.aboard) return null;
    if (f.phase === 'run' && m.side !== 'lurker') return s.run ? s.run.exits.map((e, id) => to('exit', e, id)).sort((a, b) => a.meters - b.meters)[0] : null;
    if (f.phase !== 'tide') return null;
    if (s.alarm && s.alarm.kind !== 'blackout') return s.alarm.sites.map((p, id) => to('fix', p, id, { need: p.need - p.hands })).sort((a, b) => b.need - a.need || a.meters - b.meters)[0];
    const jobs = m.jobs.filter((j) => !j.done).map((j) => to('job', f.deck.stations[j.station], j.id, { job: j.kind }));
    return jobs.sort((a, b) => a.meters - b.meters)[0] ?? null;
  }
  return model;
}

