// Everything that is heard. Reads the Frame: events at their places, paws and boots from the speed of movers and actors, heartbeat,
// song and ambience of the world. recipes.js = how things sound, cues.js = what plays when. Decides no rules.
import { createAudio } from '../../../../shared/audio.js';
import { GHOST, KINDS, PATROL } from '../core/tables.js';
import { MOVER } from '../core/space.js';
import { OUT, createTour } from '../ui/news.js';
import { CLASS_PITCH, cuesFor, musicLevel, stepHear, stepRate } from './cues.js';
import { AMBIENCE, RECIPES } from './recipes.js';

/** Made before the first round, so the first shot is not late */
const FIRST = ['ui', 'thwip_drizzler', 'thwip_splosher', 'blob', 'paw', 'boot', 'heavyPaw', 'poof', 'burstOut', 'latch', 'meow1', 'meow2', 'meow3', 'meow4', 'meow5', 'meow6', 'burp', 'faceful', 'stompBoom', 'clatter', 'bigBell', 'heartbeat', 'taunt3', 'lateSqueak', ...['wood', 'clay', 'metal', 'plastic', 'cloth', 'paper', 'straw'].map((m) => 'knock_' + m)];
const LATER = ['yowl1', 'yowl2', 'yowl3', 'yowl4', 'breath', 'pump', 'loaded', 'taunt0', 'taunt1', 'taunt2', 'taunt4', 'taunt5', 'taunt6', 'taunt7', 'catchSting', 'caughtSting', 'curtain', 'drumroll', 'tada', 'fanfare', 'win', 'lose', 'swipe', 'zip', 'hack', 'deflate', 'mumble', 'landing', 'flap', 'drip'];
const MUSIC = 0.55, AMBIENT = 0.8;

/**
 * @param {{game?:any, worlds:Record<string, any>, audio?:any}} o audio = a stand-in for tests
 * @returns {{update:(frame:import('../core/types.js').Frame) => void, ui:(name:string) => void, focus:(active:boolean) => void, enabled:(on:boolean) => void,
 *   volumes:(v:{music?:number, sfx?:number}) => void, dispose:() => void, audio:any}}
 */
export function createSound({ worlds, audio: given }) {
  const songs = Object.fromEntries(Object.entries(worlds).map(([id, w]) => [id, { song: w.theme?.music?.song ?? 'cozy', volume: w.theme?.music?.volume ?? 1 }]));
  const audio = given ?? createAudio({ sounds: RECIPES, music: Object.fromEntries(Object.entries(songs).map(([id, s]) => [id, s.volume === 1 ? s.song : { song: s.song, volume: s.volume }])), preload: FIRST, volumes: { music: 0.7 * MUSIC, ambience: AMBIENT }, spatial: { near: 2, far: 30, rolloff: 1, width: 0.85 }, voices: 30 });
  let world = '', beds = [], inside = 0, checkAt = 0, was = null, level = -1, beat = 0, glide = null, purr = null, still = 0, later = false, stop = -1, music = 0.7, bedNow = -1, tapeAt = 0;
  const tour = createTour(), walkers = new Map(), kinds = new Map(), tanks = new Map(), poses = new Map();

  const play = (cue, ears, delay = 0) => {
    const { name, at, far = 30, volume = 1, detune = 0 } = cue;
    if (!at) return audio.play(name, { volume, detune, delay: (cue.delay ?? 0) + delay });
    const d = Math.hypot(at[0] - ears.x, at[1] - ears.y, at[2] - ears.z);
    if (d > far) return null;
    return audio.play(name, { pos: [at[0], at[1], at[2]], near: Math.min(2.5, far * 0.25), far, volume, detune, delay: (cue.delay ?? 0) + delay });
  };

  /** Beds of a world: rain everywhere, a humming sign at its place */
  function settle(id) {
    if (id === world) return;
    world = id;
    for (const b of beds) b.stop?.(1.2);
    beds = (worlds[id]?.theme?.ambience ?? []).map((a) => {
      const placed = a.x !== undefined;
      return audio.play(AMBIENCE[a.sound] ?? a.sound, { loop: true, bus: 'ambience', volume: a.volume ?? 0.6, fadeIn: 1.5, priority: 3, ...(placed && { pos: [a.x, a.y ?? 1, a.z], near: (a.range ?? 10) * 0.2, far: a.range ?? 10 }) });
    });
  }
  /** Under a roof the rain is further away */
  function roof(f, ears) {
    if (f.clock < checkAt) return;
    checkAt = f.clock + 0.25;
    const hit = f.round?.space?.ray?.(ears.x, ears.y + 0.3, ears.z, 0, 1, 0, 7, { floors: true, props: false });
    const now = hit && hit.kind !== 'none' && hit.t < 6.9 ? 1 : 0;
    inside += (now - inside) * 0.5;
    const v = Math.round((1 - 0.62 * inside) * AMBIENT * 20) / 20;
    if (v !== bedNow) {
      audio.volume('ambience', (bedNow = v));
      audio.space(inside > 0.5 ? 'room' : 'open');
    }
  }

  /** Paws and boots. Everybody hears the same thing at the same place: loudness only depends on the distance and on running */
  function walk(key, form, kind, o, f, ears, mine) {
    const hear = stepHear(form, kind, o.speed), rate = stepRate(form, kind, o.speed);
    let w = walkers.get(key);
    if (!w) walkers.set(key, (w = { phase: 0.6, seen: 0 }));
    w.seen = f.clock;
    if (!hear || o.air) return void (w.phase = Math.min(w.phase, 0.6));
    if ((w.phase += rate * f.dt) < 1) return;
    w.phase = Math.min(w.phase - 1, 0.5);
    const d = Math.hypot(o.x - ears.x, o.y - ears.y, o.z - ears.z);
    if (!mine && d > hear) return;
    const cls = kind >= 0 ? KINDS[kind].cls : '', name = form === 'patrol' ? 'boot' : cls === 'large' || cls === 'huge' ? 'heavyPaw' : 'paw';
    audio.play(name, { pos: [o.x, o.y, o.z], near: hear * 0.2, far: mine ? 99 : hear, volume: mine ? 0.5 * (hear > 5 ? 1 : 0.6) : 1, detune: cls ? CLASS_PITCH[cls] / 3 : 0 });
    // Wood on stone: heavier furniture gives itself away
    if ((cls === 'large' || cls === 'huge') && Math.random() < 0.3) audio.play('scuff_' + KINDS[kind].sound, { pos: [o.x, o.y, o.z], near: hear * 0.2, far: mine ? 99 : hear, volume: 0.6 });
  }

  function update(f) {
    const { me, match, camera } = f, phase = match.phase, film = phase === 'reveal' || phase === 'score' || phase === 'podium', ears = film ? camera : { x: me.x, y: me.y + 0.4, z: me.z };
    settle(match.world);
    audio.listener({ x: ears.x, y: ears.y, z: ears.z, yaw: camera.yaw });
    if (!later && f.clock > 4) {
      later = true;
      void audio.preload?.(...LATER);
    }
    roof(f, ears);
    for (const m of f.movers) kinds.set(m.id, m.kind);
    const kindOf = (id) => (id >= MOVER ? (kinds.get(id - MOVER) ?? -1) : (f.round?.props[id]?.kind ?? -1)), ctx = { me, kindOf };
    const placeOf = (seat) => {
      const a = f.actors.find((v) => v.seat === seat), m = a ? null : f.movers.find((v) => f.crew.get(v.id) === seat);
      return a ? [a.x, a.y + 0.4, a.z] : m ? [m.x, m.y + 0.3, m.z] : null;
    };

    // ---- events ----
    for (const e of f.events) {
      if (e.type === 'phase' || (e.type === 'say' && e.side === 'hider' && me.role === 'patrol')) continue;
      for (const cue of cuesFor(e, ctx)) {
        if (cue.mover !== undefined) {
          const m = f.movers.find((v) => v.id === cue.mover);
          if (m) play({ ...cue, at: [m.x, m.y + 0.3, m.z] }, ears);
        } else if (cue.seat !== undefined) {
          const at = cue.seat === me.seat ? undefined : placeOf(cue.seat);
          play({ ...cue, at: at ?? undefined, volume: at ? 1 : 0.6 }, ears);
        } else play(cue, ears);
      }
      if (e.type === 'stomp') {
        // The wave: props hop later the further away they stand
        const wait = Math.max(0, (e.when - f.time) / 1000) + PATROL.stomp.delay + PATROL.stomp.hop;
        play({ name: 'clatter', at: e.at, far: 34 }, ears, wait + PATROL.stomp.perMetre * 1.5);
        play({ name: 'clatter', at: e.at, far: 34, volume: 0.6, detune: 300 }, ears, wait + PATROL.stomp.perMetre * 4);
      }
      if (e.type === 'you.near' || e.type === 'you.hit') beat = Math.min(beat, 0.2);
    }

    // ---- phases, clocks ----
    const left = Math.ceil(match.left), counting = phase === 'lobby' && match.lobby?.phase === 'countdown';
    if (was && phase !== was.phase) for (const cue of cuesFor({ type: 'phase', name: phase }, ctx)) play(cue, ears, phase === 'reveal' ? 0.7 : 0);
    if (was && left !== was.left && left > 0) {
      if (phase === 'hide' && left <= 5) audio.play('countdown', { volume: 0.55 });
      else if ((phase === 'hunt' || phase === 'tail') && left <= 10) audio.play(left % 2 ? 'tick' : 'tock', { volume: left <= 3 ? 1.4 : 1 });
      else if (counting && left <= 3) audio.play('countdown', { volume: 0.7 });
    }
    // The Reveal: two eyes open, a wink, and out it jumps
    const { n: at, t: into } = tour(match, f.clock);
    if (at >= 0 && at !== stop) {
      const r = match.reveal[at], pos = [r.x, r.y + 0.3, r.z], detune = CLASS_PITCH[KINDS[r.kind].cls] / 2, wait = Math.max(0, OUT - into);
      if (into < 0.4) play({ name: 'eyes', at: pos, far: 40, delay: Math.max(0, 0.3 - into) }, ears);
      play({ name: 'burstOut', at: pos, far: 40, detune, volume: 0.8 }, ears, wait);
      play({ name: 'meow' + (1 + ((r.seat * 5 + 2) % 6)), at: pos, far: 40, detune }, ears, wait + 0.14);
      play({ name: 'laugh', at: pos, far: 40, volume: 0.7 }, ears, wait + 0.5);
    }
    stop = at;

    // ---- paws, boots, wings ----
    if (!film) {
      for (const a of f.actors) {
        const air = a.pose === 'jump' || a.pose === 'fall' || a.pose === 'glide' || a.pose === 'spin', mine = a.me;
        walk('a' + a.seat, a.form, -1, { x: a.x, y: a.y, z: a.z, speed: a.speed, air }, f, ears, mine);
        const hear = a.form === 'patrol' ? 9 : a.form === 'cat' ? 6 : 0, before = poses.get('a' + a.seat);
        if (before && !air && hear) play({ name: 'landing', at: [a.x, a.y, a.z], far: mine ? 99 : hear, volume: mine ? 0.55 : 0.8, detune: a.form === 'patrol' ? 0 : 400 }, ears);
        poses.set('a' + a.seat, air);
        // An empty tank is good news for furniture
        const tank = tanks.get(a.seat);
        if (a.form === 'patrol' && !mine && tank > 0 && a.tank <= 0) play({ name: 'pump', at: [a.x, a.y + 0.4, a.z], far: 12 }, ears, 0.15);
        tanks.set(a.seat, a.tank);
        if (a.pose === 'glide' && Math.random() < f.dt * 5) play({ name: 'flap', at: [a.x, a.y + 0.3, a.z], far: 12 }, ears);
      }
      for (const m of f.movers) {
        const air = m.act === 'air' || m.act === 'burst' || m.act === 'hop' || m.act === 'carried', speed = m.act === 'walk' || m.act === 'run' ? m.speed : 0;
        walk('m' + m.id, 'cat', m.kind, { x: m.x, y: m.y, z: m.z, speed, air }, f, ears, m.me);
        if (poses.get('m' + m.id) === 'air' && m.act !== 'air') play({ name: 'knock_' + KINDS[m.kind].sound, at: [m.x, m.y, m.z], far: m.me ? 99 : stepHear('cat', m.kind, 99) * 0.7, volume: m.me ? 0.45 : 0.7 }, ears);
        poses.set('m' + m.id, m.act);
      }
      // Wet things drip, guilty or not
      if (f.drips?.size && f.clock > tapeAt) {
        tapeAt = f.clock + 0.14 + Math.random() * 0.2;
        const ids = [...f.drips.keys()], id = ids[Math.floor(Math.random() * ids.length)], o = id >= MOVER ? f.movers.find((m) => m.id === id - MOVER) : (f.moved.get(id) ?? f.round?.props[id]);
        if (o) play({ name: 'drip', at: [o.x, o.y, o.z], far: 6 }, ears);
      }
    }
    if (walkers.size > 80) for (const [k, w] of walkers) if (f.clock - w.seen > 20) walkers.delete(k), poses.delete(k);
    if (me.gliding && !glide) glide = audio.play('windLoop', { loop: true, bus: 'sfx', volume: 0.9, fadeIn: 0.1, rate: 1.5 });
    if (!me.gliding && glide) glide.stop?.(0.25), (glide = null);

    // ---- me ----
    if (was) {
      if (me.role === 'patrol') {
        if (me.tank <= 0 && was.tank > 0) audio.play('pump', { delay: 0.12 });
        else if (me.reload < 1 && was.reload >= 1 && me.tank > 0) audio.play('pump');
        if (me.reload >= 1 && was.reload < 1) audio.play('loaded');
      }
      if (me.role === 'hider' && was.nerve > 0.6 && me.nerve < was.nerve - 0.4) audio.play('refill');
      if (me.locked && !was.locked && was.paws === 3) audio.play('perfect');
      if (me.role === 'ghost' && was.role === 'ghost' && Math.floor(me.energy + 0.01) > Math.floor(was.energy + 0.01) && me.energy >= GHOST.energy - 0.01) audio.play('breath', { volume: 0.35 });
    }
    const scared = !film && me.role === 'hider' ? Math.max(me.watched ?? 0, phase === 'tail' ? 0.45 : 0, (me.danger ?? 0) > 0.75 ? 0.35 : 0) : phase === 'tail' ? 0.3 : 0;
    if (scared > 0.25 && (beat -= f.dt) <= 0) {
      beat = 1.05 - 0.55 * scared;
      audio.play('heartbeat', { volume: 0.35 + 0.65 * scared });
    }
    // A cat with nothing to do purrs. Only in the yard, nobody hunts there
    still = phase === 'lobby' && me.kind < 0 && me.role === 'yard' && (f.actors.find((a) => a.me)?.speed ?? 1) < 0.1 ? still + f.dt : 0;
    if (still > 5 && !purr) purr = audio.play('purr', { loop: true, volume: 0.5, fadeIn: 1.5 });
    if (still === 0 && purr) purr.stop?.(0.3), (purr = null);

    // ---- song ----
    const want = Math.round(musicLevel(match, me, me.role === 'ghost') * 40) / 40;
    audio.music.play(match.world, { intensity: want });
    if (want !== level) audio.music.intensity((level = want));
    was = { phase, left, tank: me.tank, reload: me.reload, nerve: me.nerve, locked: me.locked, paws: me.fit?.paws ?? (me.locked ? was?.paws : -1), energy: me.energy, role: me.role };
  }

  return {
    audio, update,
    ui: (name) => void audio.play(name),
    focus: (active) => void audio.muffle(active ? 0 : 0.65, 0.3),
    enabled: (on) => audio.enabled(on),
    volumes(v) {
      if (v.music !== undefined && v.music !== music) audio.volume('music', (music = v.music) * MUSIC);
      if (v.sfx !== undefined) audio.volume('sfx', v.sfx);
    },
    dispose: () => audio.dispose(),
  };
}
