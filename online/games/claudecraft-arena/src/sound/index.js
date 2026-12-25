// All sound: the original takes, a little synth comedy, music that follows the fight.
//
// createSound(ctx) -> { preload() Promise, update(frame, dt) listener, crowd bed, loops and music, onEvent(event, frame), ui(name) for stage.js, enabled(on), dispose() }
//
// map.js decides what an event sounds like (pure), levels.js is the mix, bank.js decodes, shared/audio.js mixes and plays.
import { createAudio } from '../../../../shared/audio.js';
import { isPhone } from '../../../../shared/gfx.js';
import { has } from '../protocol.js';
import { createBank } from './bank.js';
import { cues, HEAVY, LOOPS, MUSIC_FOR, needed, STEPS, UI } from './map.js';

const { abs, exp, floor, hypot, max, min, random } = Math;
const near = (value, goal, half, dt) => value + (goal - value) * (1 - exp((-Math.LN2 * dt) / half));
/** Loudness of the buses at full settings. */
const BUS = { sfx: 0.95, ui: 0.8, music: 0.5, ambience: 0.55 };

export function createSound(ctx) {
  const { assets, settings } = ctx, phone = isPhone();
  const audio = createAudio({ spatial: { near: 6, far: 58, rolloff: 0.9, width: 0.8 }, space: 'arena', voices: phone ? 18 : 24, volumes: { ...BUS } }), bank = createBank(assets, audio);
  const loops = new Map(), last = { hp: 1, cd: {}, hype: 0, tick: 0, pulse: 0, used: null, classes: '', arena: '' };
  let open = false, disposed = false, time = 0, volumeKey = '', music = null, crowd = 0.3, stir = 0, heat = 0;
  const where = { x: 0, y: 0, z: 0 };

  /** @param {number|number[]|null} at slot, place or nowhere */
  function place(at) {
    if (at == null) return undefined;
    if (Array.isArray(at)) return at;
    const u = ctx.session.frame.units[at];
    return u?.on && Number.isFinite(u.x + u.y + u.z) ? [u.x, u.y + 1.1, u.z] : undefined;
  }
  function play(cue) {
    if (cue.v <= 0.02) return;
    const o = { volume: min(1.6, cue.v), rate: cue.r, delay: cue.d, pos: place(cue.at) };
    if (cue.duck) o.duck = [cue.duck, 0.5];
    if (bank.has(cue.s)) {
      if (bank.ready(cue.s)) return void audio.play(cue.s, o);
      // Not decoded yet: play it when it is, unless the moment is over.
      const asked = time;
      return void bank.want(cue.s).then((ok) => ok && !disposed && time - asked < 0.25 && audio.play(cue.s, o));
    }
    o.volume *= 0.8; // the synth library is a little louder than our takes
    audio.play(cue.s, o);
  }

  // ---------------------------------------------------------------- things that go on

  /** Keeps a loop alive as long as somebody asks for it every frame. */
  function hold(key, name, volume, follow, rate = 1) {
    let l = loops.get(key);
    if (l && l.name !== name) l.handle?.stop(0.15), loops.delete(key), (l = null);
    if (!l) {
      if (volume < 0.02) return;
      loops.set(key, (l = { name, handle: null, seen: 0, volume: -1, spot: follow ? { x: follow.x, y: follow.y, z: follow.z } : null }));
      bank.want(name).then((ok) => {
        if (ok && !disposed && loops.get(key) === l) l.handle = audio.play(name, { loop: true, volume, rate, follow: l.spot ?? undefined, fadeIn: 0.12 });
      });
    }
    l.seen = time;
    if (l.spot && follow) (l.spot.x = follow.x), (l.spot.y = follow.y + 1), (l.spot.z = follow.z);
    if (l.handle && abs(volume - l.volume) > 0.02) l.handle.set({ volume, rate }, 0.15), (l.volume = volume);
  }
  function sweep(frame) {
    for (const [key, l] of loops) {
      if (time - l.seen < 0.06) continue;
      l.handle?.stop(0.14);
      loops.delete(key);
    }
  }

  // ---------------------------------------------------------------- music

  /** The fight has two tapes that run in step: the tune, and drums that are only heard when it gets serious. */
  function tune(name, hot) {
    if (music?.name !== name) {
      const old = music;
      music = { name, base: null, drums: null, level: 0 };
      const mine = music;
      old?.base?.stop(1.4);
      old?.drums?.stop(1.4);
      if (!name) return;
      const layered = name.startsWith('kamp');
      Promise.all([bank.music(name), layered ? bank.music(name + '_slag') : false]).then(([ok, drums]) => {
        if (!ok || disposed || music !== mine) return;
        const loop = name !== 'seier' && name !== 'tap';
        mine.base = audio.play('music.' + name, { loop, volume: 1, offset: loop ? 0.25 : 0.001, fadeIn: 0.7, bus: 'music', vary: false });
        if (drums) mine.drums = audio.play('music.' + name + '_slag', { loop: true, volume: 0.001, offset: 0.25, bus: 'music', vary: false });
        mine.started = time;
      });
      return;
    }
    if (!music?.drums) return;
    const goal = hot ? 1 : 0;
    if (goal !== music.level) (music.level = goal), music.drums.fade(goal ? 0.95 : 0.001, goal ? 0.9 : 2.2);
  }
  function direct(frame) {
    const { screen, match, me } = frame;
    if (screen !== 'play') {
      if (screen === 'results' && !(music?.started && time - music.started > 19)) {
        const won = me && match.winner != null && (match.ffa ? match.winner === me.slot : match.winner === me.team);
        return tune(won || !me ? 'seier' : 'tap', false);
      }
      return tune('meny', false);
    }
    if (match.phase === 'draft') return tune('forberedelse', false);
    if (match.phase === 'over') return tune(null, false);
    const point = match.phase === 'fight' && match.mode === 'arena' && match.goal > 1 && max(...match.score) >= match.goal - 1;
    const weak = me && me.hp > 0 && me.hp < 0.25 && (me.form === 'fighter' || me.form === 'chicken'); // a fallen chicken has no health, a clucked one does
    tune(MUSIC_FOR[match.arena] ?? 'kamp1', match.phase === 'fight' && (weak || point || frame.fire < 40 || (match.mode === 'ring' && match.points?.some((p) => p >= match.goal * 0.85))));
  }

  // ---------------------------------------------------------------- every frame

  function levels() {
    const fx = settings.effects ?? 1, mu = settings.music ?? 1, key = fx + '/' + mu;
    if (key === volumeKey) return;
    volumeKey = key;
    audio.volume('sfx', BUS.sfx * fx);
    audio.volume('ui', BUS.ui * fx);
    audio.volume('ambience', BUS.ambience * fx);
    audio.volume('music', BUS.music * mu);
  }
  /** My own body and buttons: heartbeat, "ready again", countdown. */
  function self(frame, dt) {
    const { me, match } = frame;
    if (frame.screen === 'countdown' || match.phase === 'ready') {
      const left = match.phase === 'ready' ? -frame.clock : 99, n = Math.ceil(left);
      if (n > 0 && n <= 3 && n !== last.tick) play({ s: 'uttelling', v: 1, at: null, r: 1 + (3 - n) * 0.06, d: 0 });
      last.tick = n;
    } else last.tick = 0;
    if (!me || frame.screen !== 'play') return;
    if (match.phase === 'fight' && me.form === 'fighter') {
      if (me.hp < 0.25 && me.hp > 0 && (last.pulse -= dt) <= 0) {
        last.pulse = 0.95;
        play({ s: 'puls', v: 0.9, at: null, r: 1, d: 0 });
      }
      for (const button of ['big', 'hush', 'smash']) {
        if (last.cd[button] > 0 && me.cd[button] <= 0) play({ s: 'ui_klar', v: button === 'big' ? 0.5 : 0.28, at: null, r: button === 'big' ? 1 : 1.25, d: 0 });
        last.cd[button] = me.cd[button];
      }
      if (me.hype >= 100 && last.hype < 100) play({ s: 'ui_klar', v: 0.9, at: null, r: 0.8, d: 0 }), play({ s: 'sparkle', v: 0.7, at: null, r: 1, d: 0.08 }), play({ s: 'crowdCheer', v: 0.35, at: null, r: 1, d: 0.1 });
      last.hype = me.hype;
    }
  }
  function step(slot, x, z, speed, bird) {
    if (!open) return;
    const u = ctx.session.frame.units[slot], ears = ctx.session.frame.watch, d = ears ? hypot(ears.x - x, ears.z - z) : 0;
    if (!u || d > 26) return;
    const pair = STEPS[ctx.session.frame.match.arena] ?? STEPS.tusk, heavy = !bird && (u.cls === 'warrior' || u.cls === 'paladin' || u.cls === 'shaman'), mine = u.me ? 1 : 0.7, name = pair[heavy ? 0 : 1];
    if (has(u, 'fade') && !u.ally) return;
    const o = { volume: mine * (bird ? 0.35 : 0.55 + min(0.4, speed * 0.04)), rate: bird ? 1.5 : u.cls === 'mage' ? 1.25 : 1, pos: [x, 0, z], far: 30 };
    if (bank.ready(name)) audio.play(name, o);
    if (HEAVY[u.cls] && !bird && random() < 0.35 && bank.ready(HEAVY[u.cls])) audio.play(HEAVY[u.cls], { volume: mine, pos: [x, 1, z], far: 24 });
  }

  const api = {
    async preload() {
      try {
        await bank.open();
      } catch (error) {
        return void console.warn('Sound is missing: ' + error.message); // the game goes on without it
      }
      open = true;
      if (ctx.parts.fighters) ctx.parts.fighters.onStep = step;
      await bank.want('ui_klikk');
      void bank.music('meny');
      void bank.prepare(['ui_bytt', 'ui_bekreft', 'ui_klar', 'ui_ikkeklar', 'ui_start', 'uttelling', LOOPS.crowd, LOOPS.wind]);
      audio.preload('crowdOoh', 'crowdCheer', 'crowdBoo', 'coins', 'coin', 'squeak', 'crunch', 'pop', 'splat', 'sadTrombone', 'kickHard', 'sparkle');
    },
    update(frame, dt) {
      time += dt || 1 / 60;
      levels();
      if (!open) return;
      const { match, watch } = frame, cam = ctx.engine.camera.position, rig = ctx.parts.fx?.rig;
      // Ears between camera and body: what happens around me is close, left and right belong to the camera.
      const k = watch && frame.screen === 'play' ? 0.6 : 0;
      where.x = cam.x + ((watch?.x ?? cam.x) - cam.x) * k;
      where.y = cam.y + ((watch ? watch.y + 1.5 : cam.y) - cam.y) * k;
      where.z = cam.z + ((watch?.z ?? cam.z) - cam.z) * k;
      if (Number.isFinite(where.x + where.y + where.z)) audio.listener({ x: where.x, y: where.y, z: where.z, yaw: (rig?.yaw ?? 0) + Math.PI });

      // Decode what this crew needs, before they need it.
      let classes = '';
      for (const u of frame.units) if (u.on && !classes.includes(u.cls)) classes += u.cls + ' ';
      if (classes !== last.classes || match.arena !== last.arena) {
        last.classes = classes;
        last.arena = match.arena;
        void bank.prepare(needed(classes.trim().split(' ').filter(Boolean), match.arena));
        const next = MUSIC_FOR[match.arena];
        if (next && frame.screen !== 'title') void bank.prepare([]).then(() => !disposed && bank.music(next).then(() => bank.music(next + '_slag')));
      }

      const playing = frame.screen === 'play', live = playing && match.phase !== 'none';
      for (const u of live ? frame.units : []) {
        if (!u.on || u.form !== 'fighter') continue;
        const hidden = has(u, 'fade') && !u.ally, mine = u.me ? 1 : 0.8;
        if (hidden) continue;
        const cast = u.act === 'cast' ? LOOPS.cast[u.cls] : u.act === 'channel' ? LOOPS.channel[u.cls] : null;
        if (cast) hold('cast' + u.slot, cast, mine, u, u.act === 'cast' && u.castT > 0 ? 1 + min(1, u.actT / u.castT) * 0.16 : 1);
        if (has(u, 'ult')) hold('ult' + u.slot, LOOPS.ult[u.cls], mine * 0.9, u);
        if (has(u, 'burn')) hold('burn' + u.slot, LOOPS.burn, 0.6 * mine, u);
      }
      // The crowd follows the heat, jumps when something happens, and talks quietly in the lobby.
      heat = near(heat, playing ? frame.heat : 0.12, 0.5, dt);
      stir = near(stir, 0, 1.1, dt);
      crowd = min(1, 0.22 + heat * 0.7 + stir);
      hold('crowd', LOOPS.crowd, playing ? crowd : 0.16, null, 1 + stir * 0.05);
      hold('wind', LOOPS.wind, playing ? 0.35 : 0.5, null);
      if (live && frame.fire < 60 && watch) {
        const d = max(0, frame.fire - hypot(watch.x, watch.z));
        hold('fire', LOOPS.fire, min(1, 0.25 + max(0, 1 - d / 14)), null);
      }
      self(frame, dt);
      direct(frame);
      sweep(frame);
    },
    onEvent(event, frame) {
      if (!open) return;
      // My own press sounds at once. The answer of the host would be an echo.
      if (event.name === 'use' && !event.local && event.by === frame.me?.slot && ctx.session.echo !== true) {
        if (last.used && last.used.what === event.what && time - last.used.at < 0.8) return;
      }
      if (event.name === 'use' && event.local) last.used = { what: event.what, at: time };
      for (const cue of cues(event, frame)) play(cue);
      stir = min(0.7, stir + ({ fall: 0.5, hush: 0.3, bonk: 0.25, pop: event.how === 'own' ? 0.08 : 0.3, ult: 0.35, punt: 0.35, slip: 0.25, goal: 0.6, crown: 0.4 }[event.name] ?? 0));
      if (event.name === 'fall' && event.to === frame.me?.slot) audio.muffle(0.7, 0.1), setTimeout(() => !disposed && audio.muffle(0, 0.9), 900);
    },
    /** Interface sounds by name, also called by the shared stage. */
    ui(name) {
      const own = name in UI ? UI[name] : name;
      if (own === null) return;
      if (bank.has(own)) play({ s: own, v: 1, at: null, r: 1, d: 0 });
      else audio.play(own, { volume: 0.6, bus: 'ui' });
    },
    enabled: (on) => audio.enabled(on),
    /** For demos. */
    debug: { audio, bank, loops, get music() { return music; } },
    dispose() {
      disposed = true;
      audio.dispose();
    },
  };
  return api;
}
