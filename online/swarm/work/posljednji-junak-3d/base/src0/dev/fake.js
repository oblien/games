// A scripted ViewState without rules and network. Picture, HUD and sound can be built and photographed against it from the first minute.
// Same objects, same fields, same clock behaviour as src/net/client.js. Deterministic: the same time gives the same picture.
//
//   const fake = createFake('fight'); each frame: const state = fake.step(dt); view.draw(state, dt); ui.update(state, dt); fake.done();
//   fake.at(7.5) jumps to second 7.5. SCENES lists what exists.
import { ACTS, CUES, EMOTES, FOES, FOE_STATES, GIFTS, HEROES, NOBODY, SEAT_COLORS, SHOTS, TAU, THINGS, WEAPONS, ZONES, createViewState } from '../protocol.js';
import { MAPS } from '../data/maps.js';
import { ARENAS, FOE_KITS, HERO_KITS, TWISTS } from '../data/content.js';

export const SCENES = ['camp', 'fight', 'horde', 'boss', 'last', 'kolo', 'boost', 'megdan', 'dawn', 'caravan', 'acts', 'foes', 'zones'];
const NAMES = ['Ana', 'Ivo', 'Mia', 'Savo'];
const START = 1e6; // the clock never starts at zero, like the real one

/** @param {string} scene one of SCENES @param {{me?:number, map?:number, arena?:string}} options */
export function createFake(scene = 'fight', { me = 0, map = 0, arena = 'guvno' } = {}) {
  const state = createViewState();
  let time = START;
  state.crew.forEach((c, i) => Object.assign(c, { seat: 'seat-' + i, name: NAMES[i], bot: i === 3, hero: HEROES[i], weapon: WEAPONS[i % 3], path: i % 3, gifts: Object.fromEntries(GIFTS.slice(i * 3, i * 3 + 3).map((g, k) => [g, k + 1])), hpMax: HERO_KITS[HEROES[i]].hp, glory: 90 - i * 13, embers: i }));
  Object.assign(state.run, { scene: 1, phase: scene === 'camp' ? 'camp' : scene === 'megdan' ? 'megdan' : 'mission', next: '', place: scene === 'camp' ? 'camp' : scene === 'megdan' ? 'ring:' + arena : 'map:' + (scene === 'caravan' ? 2 : scene === 'boss' ? 5 : scene === 'dawn' ? 4 : map), at: START, road: [0, 2, 5], sabre: 0 });
  const home = MAPS[Number(state.run.place.split(':')[1])]?.start ?? { x: 0, y: 0 };
  const cx = scene === 'boss' ? 0 : home.x, cy = scene === 'boss' ? 60 : home.y;

  const put = (v, x, y, dt) => { const dx = x - v.x, dy = y - v.y, d = Math.hypot(dx, dy); v.on = true; if (dt && d < 80) { v.speed = d / dt; if (d > 0.01) v.way = Math.atan2(dy, dx); } else v.speed = 0; v.x = x; v.y = y; };
  /** act that repeats: [name, length ms][] */
  const loop = (v, t, rows) => { let left = t % rows.reduce((n, r) => n + r[1], 0); for (const [act, ms] of rows) { if (left < ms) { if (v.act !== act || state.now - v.at > ms + 20) { v.act = act; v.at = state.now - left; } return left; } left -= ms; } return 0; };
  const cue = (kind, at, extra = {}) => state.cues.push({ kind, x: at.x, y: at.y, a: 0, who: NOBODY, p: 0, foe: null, mine: false, ...extra });
  const every = (ms, shift = 0) => Math.floor((time + shift) / ms) !== Math.floor((time + shift - state.dt * 1000) / ms) && state.dt > 0;
  const hero = (slot, x, y, a, dt, extra = {}) => { const v = state.heroes[slot]; put(v, x, y, dt); Object.assign(v, { mine: slot === me, hero: state.crew[slot].hero, weapon: state.crew[slot].weapon, hpMax: state.crew[slot].hpMax, hp: 100 - slot * 22, stamina: 60 + 40 * Math.sin(time / 900 + slot), rally: (time / 60 + slot * 25) % 101, a, z: 0, downUntil: 0, aid: 0 }, extra); return v; };
  const foe = (i, kind, x, y, a, dt, extra = {}) => { const v = state.foes[i]; put(v, x, y, dt); Object.assign(v, { id: i + 1, kind, a, hp: 1 }, extra); return v; };
  /** walk, wind-up with a real contact time, blow, rest */
  const attack = (v, t, warn, rest) => { const k = t % (warn + rest), wind = k < warn; if (wind && v.state !== 'wind') v.at = state.now - k; if (!wind && v.state === 'wind') { v.at = state.now; cue('swing', v, { a: v.a, foe: v }); } v.state = wind ? 'wind' : 'walk'; v.until = wind ? state.now + warn - k : 0; v.marked = wind && warn - k < 300; };

  const scenes = {
    camp(t, dt) { for (let i = 0; i < 4; i++) { const a = t / 2400 + i * 1.57; loop(hero(i, Math.cos(a) * (90 + i * 20), Math.sin(a) * 70 + 40, a + 1.57, dt), t + i * 700, [['idle', 2600], ['taunt', 1400]]); } const d = foe(0, 'dummy', 160, -60, 2.4, dt); attack(d, t, 900, 1500); if (every(4000)) Object.assign(state.heroes[1], { emote: EMOTES[Math.floor(t / 4000) % EMOTES.length], emoteUntil: state.now + 2000 }); },
    fight(t, dt, count = 28) {
      for (let i = 0; i < 4; i++) { const a = t / 3000 + i * 1.5, v = hero(i, cx + Math.cos(a) * 95 + i * 30, cy + Math.sin(a) * 60, a, dt), left = loop(v, t + i * 430, [['strike1', 390], ['strike2', 390], ['finisher', 566], ['parry', 330], ['idle', 500], ['dash', 275], ['weapon', 566], ['idle', 700]]); v.beats = { strike1: 1, strike2: 2, finisher: 3 }[v.act] ?? 0; if (left < 20) cue({ dash: 'dash', weapon: v.weapon === 'yatagan' ? 'sweep' : 'shot', parry: 'parry' }[v.act] ?? 'swing', v, { a, who: i, mine: i === me }); }
      for (let i = 0; i < count; i++) { const ring = 1 + (i % 3) * 0.55, a = i * 2.4 + t / 5200, kind = FOES[i % 9], v = foe(i, kind, cx + Math.cos(a) * 190 * ring, cy + Math.sin(a) * 130 * ring, a + Math.PI, dt); attack(v, t + i * 377, FOE_KITS[kind].warn, 1600); if (every(1900, i * 311)) { v.hit = state.now; v.hold = state.now + 40; cue(i % 5 ? 'hit' : 'beaten', v, { a, who: i % 4, p: i % 3, foe: v, mine: i % 4 === me }); } }
      for (let i = 0; i < (count > 40 ? 24 : 6); i++) { const s = state.shots[i], span = 900, k = ((t + i * 170) % span) / span, a = i * 1.1; Object.assign(s, { on: true, id: i, kind: SHOTS[i % SHOTS.length], by: i % 3 ? NOBODY : 0, fx: cx, fy: cy, tx: cx + Math.cos(a) * 420, ty: cy + Math.sin(a) * 300, a, at: state.now - k * span, until: state.now + (1 - k) * span }); s.x = s.fx + (s.tx - s.fx) * k; s.y = s.fy + (s.ty - s.fy) * k; s.z = ['bomb', 'cabbage', 'letter', 'log', 'shell'].includes(s.kind) ? Math.sin(Math.PI * k) * 90 : 25; }
      state.goal = { mission: 'letters', step: 2, text: 'letters', n: 1, of: 3, until: 0, boss: '', targets: [...MAPS[map].stops.map((p, i) => ({ ...p, r: 59, kind: 'letter', lit: i === 0, v: 0 })), { ...MAPS[map].exit, r: 90, kind: 'home', lit: false, v: 0.4 }, { ...MAPS[map].seal, r: 40, kind: 'seal', lit: false, v: 0 }] };
    },
    horde(t, dt) { scenes.fight(t, dt, 64); scenes.zones(t, dt, 12); },
    boss(t, dt) { scenes.fight(t, dt, 10); const v = foe(11, 'commander', cx + 150, cy - 40, Math.PI, dt), k = t % 9000; if (k < 1100) { if (v.state !== 'gold') v.at = state.now - k; v.state = 'gold'; v.until = v.at + 1100; } else if (k < 5000) { if (v.state !== 'broken') { v.at = state.now; cue('broken', v, { foe: v }); } v.state = 'broken'; v.until = v.at + 3900; } else attack(v, t, 850, 1200); Object.assign(state.boss, { on: true, foe: v, hp: 1 - (t % 60000) / 60000, phase: Math.floor((t % 60000) / 20000), guard: k < 1100 ? 2 : 0 }); state.goal = { mission: 'summit', step: 4, text: 'boss', n: 0, of: 1, until: 0, targets: [], boss: 'commander' }; },
    last(t, dt) { scenes.fight(t, dt, 20); for (let i = 1; i < 4; i++) Object.assign(state.heroes[i], { act: 'down', at: START, hp: 0, downUntil: state.now + 14000 - (t % 14000), aid: i === 1 ? (t % 2000) / 2000 : 0, speed: 0 }); Object.assign(state.run, { last: 0, lastUntil: state.now + 15000 - (t % 15000) }); },
    kolo(t, dt) { scenes.fight(t, dt, 24); const spin = t / 190, x = cx + Math.sin(t / 1500) * 80; Object.assign(state.kolos[0], { on: true, mask: 15, x, y: cy, r: 95, spin, until: state.now + 6000 - (t % 6000), pulls: [0, 1.5, 3, 4.4] }); for (let i = 0; i < 4; i++) { const a = spin + (i * TAU) / 4, v = hero(i, x + Math.cos(a) * 95, cy + Math.sin(a) * 95, a, dt); if (v.act !== 'kolo') { v.act = 'kolo'; v.at = state.now; } } if (every(500)) cue('clap', state.kolos[0]); if (every(6000)) cue('hop', state.kolos[0], { p: 7 }); },
    boost(t, dt) { scenes.fight(t, dt, 12); const k = (t % 2400) / 550, fly = k < 1, v = hero(1, cx - 60 + Math.min(1, k) * 330, cy, 0, dt, { z: fly ? Math.sin(Math.PI * k) * 95 : 0 }); if (fly && v.act !== 'fly') { v.act = 'fly'; v.at = state.now; cue('throw', v, { who: 1 }); } if (!fly && v.act === 'fly') { v.act = 'idle'; v.at = state.now; cue('land', v, { who: 1 }); } const b = hero(0, cx - 60, cy, 0, dt); b.act = 'brace'; },
    megdan(t, dt) { const duel = [0, 1, 2]; for (const i of duel) { const a = t / 2600 + (i * TAU) / 3, v = hero(i, Math.cos(a) * 110, Math.sin(a) * 90, a + Math.PI, dt); loop(v, t + i * 900, [['strike1', 520], ['strike2', 520], ['finisher', 950], ['idle', 600], ['parry', 330], ['tumble', 400], ['teeter', 700], ['taunt', 900]]); } const out = hero(3, 330, 40, Math.PI, dt); out.act = 'hay'; const r = 280 - Math.max(0, (t % 40000) - 20000) * 0.007; Object.assign(state.ring, { on: true, x: 0, y: 0, r, hot: r < 280 }); state.megdan = { rule: 'standing', arena, twist: 'sheep', round: 4, need: 15, score: [7, 4, 9, 2], teams: [-1, -1, -1, -1], alive: 7, stage: 'fight', until: 0, picker: 3, cards: Object.keys(TWISTS).slice(0, 3), winner: NOBODY, forSabre: true }; },
    dawn(t, dt) { scenes.fight(t, dt, 24); state.bar = 0.5 + 0.45 * Math.sin(t / 4000); state.dawn = (t % 60000) / 60000; const f = state.things[0]; put(f, cx, cy + 40, 0); Object.assign(f, { id: 1, kind: 'fire', v: state.bar }); const l = state.things[1]; put(l, state.heroes[2].x, state.heroes[2].y, 0); Object.assign(l, { id: 2, kind: 'log', holder: 2, z: 40 }); state.heroes[2].carry = l; state.goal = { mission: 'dawn', step: 1, text: 'dawn', n: 0, of: 0, until: state.now + 60000 - (t % 60000), boss: '', targets: [{ x: cx, y: cy + 40, r: 200, kind: 'fire', lit: true, v: state.bar }] }; },
    caravan(t, dt) { scenes.fight(t, dt, 18); const c = state.things[0]; put(c, cx - 40 + ((t / 1000) * 26) % 300, cy + 90, dt); Object.assign(c, { id: 1, kind: 'cart', v: 0.62, a: 0 }); state.bar = 0.62; state.goal = { mission: 'caravan', step: 1, text: 'caravan', n: 0, of: 1, until: 0, boss: '', targets: [{ x: c.x, y: c.y, r: 90, kind: 'cart', lit: false, v: 0.62, thing: 1 }] }; },
    acts(t, dt) { ACTS.filter((a) => a !== 'away').slice(Math.floor(t / 6000) * 4 % 24).slice(0, 4).forEach((act, i) => { const v = hero(i, cx - 90 + i * 60, cy, 1.57, dt); v.act = act; v.at = state.now - (t % 1500); if (act === 'down') v.hp = 0; }); },
    foes(t, dt) { FOES.forEach((kind, i) => { const v = foe(i, kind, cx - 260 + (i % 8) * 75, cy - 60 + Math.floor(i / 8) * 130, 1.57, dt), s = FOE_STATES[Math.floor(t / 2000) % 8]; if (v.state !== s) { v.state = s; v.at = state.now; } v.until = v.at + 1000; v.hp = 0.7; }); hero(0, cx, cy + 150, -1.57, dt); },
    zones(t, dt, count = ZONES.length) { for (let i = 0; i < count; i++) { const z = state.zones[i], span = 1600, k = (t + i * 130) % span; Object.assign(z, { on: true, id: i, kind: ZONES[i % ZONES.length], x: cx - 330 + (i % 6) * 130, y: cy - 150 + Math.floor(i / 6) * 150, a: 0.4, r: ['lane'].includes(ZONES[i % ZONES.length]) ? 22 : 55, len: 120, at: state.now - k, until: state.now + span - k }); } if (!state.heroes[0].on) hero(0, cx, cy + 60, 0, dt); THINGS.forEach((kind, i) => { const v = state.things[i]; put(v, cx - 330 + i * 44, cy + 190, 0); Object.assign(v, { id: i + 1, kind, v: 0.7 }); }); },
  };
  const api = {
    state, scenes: SCENES, colors: SEAT_COLORS,
    step(dt) {
      time += dt * 1000;
      state.now = time; state.dt = dt; state.me = me; state.watch = Math.max(0, me);
      (scenes[scene] ?? scenes.fight)(time - START, dt);
      return state;
    },
    at(seconds) { for (let t = Math.max(0, seconds - 1.5); t < seconds; t += 1 / 60) { time = START + t * 1000; api.step(1 / 60); state.cues.length = 0; } return api.step(1 / 60); },
    done() { state.cues.length = 0; },
    /** every cue once, for sound and effect work */
    cue: (kind = CUES[0], extra) => cue(kind, state.heroes[0], { who: 0, mine: true, ...extra }),
  };
  return api;
}
