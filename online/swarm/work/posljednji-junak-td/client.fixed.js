// Everybody's side: snapshots -> one persistent ViewState, plus prediction of the own hero. SKELETON, package "core" completes it.
//
// Prediction idea: a private little world that holds only the own hero. The same pressHero, heroSpeed and stepWorld run in it at once,
// the host's answer arrives later and only corrects.
import { createInterpolator } from '../../../../shared/interp.js';
import { SLOTS, HELD, createViewState, openSnapshot, fromAge, fromSoon, packInput, dist } from '../protocol.js';
import { createWorld, pressHero, stepWorld, enterPlace, setTwist } from '../sim/index.js';

/**
 * @typedef {Object} Intent        what the screens package reads from keys, mouse, touch and pad, once per frame
 * @property {number} x            stick -1 to 1
 * @property {number} y
 * @property {number|null} look    aim angle from mouse, drag or right stick. null = aim help decides
 * @property {{guard:boolean, rally:boolean, weapon:boolean}} held
 * @property {{name:string, a:number|null}[]} presses   names of PRESSES that happened in this frame
 * @property {boolean} active      false while a menu is open: the hero stands still
 */
/** @param {{net: object}} parts */
export function createClient({ net }) {
  const state = createViewState();
  const heroes = createInterpolator({ a: 'angle' }, { snap: 90 }), foes = createInterpolator({ a: 'angle' }, { snap: 90 }), things = createInterpolator({ a: 'angle' }, { snap: 120 });
  const mine = createWorld({ seed: 1 });
  let newest = null, newestTime = 0, cueSeen = -1, scene = -1, accepted = -1, slot = -1;
  const slotOfMe = () => state.crew.findIndex((c) => c.seat && c.seat === net.me?.id);

  function own(dt, now, intent) {
    const me = state.me, row = newest?.heroes.find((h) => h.slot === me);
    if (me < 0 || !row) return null;
    const hero = mine.heroes[me];
    if (me !== slot) { slot = me; accepted = -1; } // another slot, for example from solo play into a room: its position number may be the same by chance
    mine.now = now;
    if (mine.place !== state.run.place) { enterPlace(mine, state.run.place); accepted = -1; }
    if (mine.twist !== (state.megdan?.twist ?? '')) setTwist(mine, state.megdan?.twist);
    if (newest.ring && mine.ring) Object.assign(mine.ring, newest.ring);
    Object.assign(hero, { on: true, hero: state.crew[me].hero, weapon: state.crew[me].weapon, hpMax: state.crew[me].hpMax, hp: row.hp, downUntil: state.crew[me].downUntil ?? 0, rally: row.rally });
    if (row.q !== accepted) { hero.x = row.x; hero.y = row.y; accepted = row.q; }
    const a = intent.look ?? (Math.hypot(intent.x, intent.y) > 0.2 ? Math.atan2(intent.y, intent.x) : hero.a);
    const help = intent.look === null ? near(hero, 210) : null;
    const aim = help ? Math.atan2(help.y - hero.y, help.x - hero.x) : a;
    hero.input = { x: intent.x, y: intent.y, px: hero.x, py: hero.y, a: help && intent.held.guard ? aim : a, h: (intent.held.guard ? HELD.guard : 0) | (intent.held.rally ? HELD.rally : 0) | (intent.held.weapon ? HELD.weapon : 0), t: now, q: accepted };
    for (const p of intent.presses) {
      const press = { t: now, a: p.a ?? aim, v: net.time() - net.delay };
      net.press(p.name, { t: Math.round(press.t), a: Math.round(press.a * 100) / 100, v: Math.round(press.v) });
      pressHero(mine, hero, p.name, press);
    }
    stepWorld(mine, dt);
    net.sendInput(packInput({ ...hero.input, px: hero.x, py: hero.y }));
    for (const c of mine.cues) state.cues.push({ ...c, foe: null, mine: true });
    mine.cues.length = mine.said.length = 0;
    return hero;
  }
  const near = (at, far) => { let best = null, d = far; for (const f of state.foes) if (f.on) { const e = dist(f, at); if (e < d) { d = e; best = f; } } return best; };

  return {
    state,
    /** net onSnapshot */
    snapshot(data, { time, reset }) {
      const s = openSnapshot(data);
      if (!s) return;
      if (reset || s.scene !== scene) { heroes.reset(); foes.reset(); things.reset(); scene = s.scene; cueSeen = accepted = -1; }
      newest = s; newestTime = time;
      heroes.push(time, s.heroes.map((h) => [h.slot, { ...h, at: fromAge(time, h.age, 16) }]));
      foes.push(time, s.foes.map((f) => [f.id, { ...f, until: fromSoon(time, f.soon) }]));
      things.push(time, s.things.map((t) => [t.id, t]));
      for (const c of s.cues) {
        if (cueSeen >= 0 && ((c.n - cueSeen + 256) % 256 === 0 || (c.n - cueSeen + 256) % 256 > 128)) continue;
        cueSeen = c.n;
        if (c.who === state.me && ['swing', 'dash', 'sweep', 'shot'].includes(c.kind)) continue; // already shown when the button was pressed
        state.cues.push({ ...c, foe: state.foes.find((f) => f.on && f.id === c.foe) ?? null, mine: c.who === state.me });
      }
    },
    /** net onShared */
    shared(shared) {
      if (shared.run) state.run = shared.run;
      if (shared.crew) state.crew = shared.crew;
      for (const key of ['goal', 'megdan', 'vote', 'tally']) state[key] = shared[key] ?? null;
    },
    /** Call once per frame before drawing. */
    frame(dt, intent) {
      const now = net.hostTime(), at = net.time() - net.delay;
      state.now = now; state.dt = dt; state.me = slotOfMe();
      const body = own(dt, now, intent);
      const rows = heroes.sample(at);
      for (let slot = 0; slot < SLOTS; slot++) {
        const v = state.heroes[slot], r = rows.get(slot), crew = state.crew[slot];
        v.on = !!r && !!crew.seat;
        if (!v.on) continue;
        const x = body && slot === state.me ? body.x : r.x, y = body && slot === state.me ? body.y : r.y;
        moved(v, x, y, dt);
        Object.assign(v, { mine: slot === state.me, hero: crew.hero, weapon: crew.weapon, hpMax: crew.hpMax, a: r.a, act: r.act, at: r.at, hp: r.hp, stamina: r.stamina, rally: r.rally, beats: r.beats, aid: r.aid / 31, downUntil: crew.downUntil ?? 0, safe: r.safe, fast: r.fast, slow: r.slow, shield: r.shield });
        if (v.mine && body && body.hp > 0) Object.assign(v, { a: body.a, act: body.act, at: body.at, stamina: body.stamina, beats: body.beats });
      }
      state.watch = state.me >= 0 ? state.me : Math.max(0, state.heroes.findIndex((h) => h.on));
      fill(state.foes, foes.sample(at), dt, (v, r) => { v.kind = r.kind; v.a = r.a; v.hp = r.hp / 15; if (v.state !== r.state) { v.state = r.state; v.at = now; } v.until = r.until; });
      fill(state.things, things.sample(at), dt, (v, r) => { v.kind = r.kind; v.a = r.a; v.holder = r.holder; v.v = r.v / 63; });
      simple(state.shots, newest?.shots ?? [], (v, r) => {
        v.at = fromAge(newestTime, r.age, 16); v.until = v.at + r.span * 16;
        const k = Math.min(1, Math.max(0, (now - v.at) / (v.until - v.at || 1)));
        Object.assign(v, { kind: r.kind, by: r.by, fx: r.x, fy: r.y, tx: r.tx, ty: r.ty, x: r.x + (r.tx - r.x) * k, y: r.y + (r.ty - r.y) * k, z: Math.sin(Math.PI * k) * 60, a: Math.atan2(r.ty - r.y, r.tx - r.x) });
      });
      simple(state.zones, newest?.zones ?? [], (v, r) => { v.at = fromAge(newestTime, r.age, 32); Object.assign(v, { kind: r.kind, x: r.x, y: r.y, a: r.a, r: r.r, len: r.len, until: v.at + r.span * 32 }); });
      simple(state.kolos, (newest?.kolos ?? []).map((k, id) => ({ ...k, id })), (v, r) => Object.assign(v, { mask: r.mask, x: r.x, y: r.y, r: r.r, spin: r.spin, until: newestTime + r.left * 125, pulls: r.pulls }));
      const boss = newest?.boss;
      Object.assign(state.boss, { on: !!boss, foe: boss ? state.foes.find((f) => f.on && f.id === boss.id) ?? null : null, hp: (boss?.hp ?? 0) / 1023, phase: boss?.phase ?? 0, guard: boss?.guard ?? 0 });
      Object.assign(state.ring, { on: !!newest?.ring, ...newest?.ring });
      state.bar = (newest?.bar ?? 0) / 100; state.dawn = (newest?.dawn ?? 0) / 100;
      return state;
    },
    /** Call after drawing: cues live for one frame */
    done() { state.cues.length = 0; },
  };
  function moved(v, x, y, dt) {
    const dx = x - v.x, dy = y - v.y, d = Math.hypot(dx, dy);
    v.x = x; v.y = y;
    if (dt > 0 && d < 80) { v.speed += (d / dt - v.speed) * Math.min(1, dt * 14); if (d > 0.05) v.way = Math.atan2(dy, dx); } else v.speed = 0;
  }
  /** Rows by id into persistent pool objects. An object keeps its id as long as the thing exists. */
  function fill(pool, rows, dt, write) {
    const waiting = new Map(rows);
    for (const v of pool) if (v.on) { const r = waiting.get(v.id); if (r) { moved(v, r.x, r.y, dt); write(v, r); waiting.delete(v.id); } else v.on = false; }
    for (const [id, r] of waiting) { const v = pool.find((o) => !o.on); if (!v) break; Object.assign(v, { on: true, id, x: r.x, y: r.y, speed: 0, hit: -1e9, hold: 0 }); write(v, r); }
  }
  function simple(pool, rows, write) { pool.forEach((v, i) => { v.on = i < rows.length; if (v.on) { v.id = rows[i].id; write(v, rows[i]); } }); }
}
