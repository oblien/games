// audio.js: every sound of the game, played through WebAudio: recorded takes from assets/audio/ where a file
// exists, and otherwise made by code.
//
// Recorded sounds (assets/audio/). manifest.json lists the files that exist: { files: { <id>: { takes, gap?,
// sounds? } } }, each <id>.mp3. A file holds one family's takes one after another, apart by at least `gap` s
// (default 0.2) of silence; they are cut at the silences after decoding. FILES below says which sounds each id
// feeds (a manifest entry's own `sounds` overrides it: an array of names, or { name: [take indices] }). A loop
// file (amb_*) is one stretch, made seamless here by folding its end over its start. Files are fetched and
// decoded once, in the background, after the manifest; a sound with no file, or whose file failed, keeps its
// synthesized version (rendered last, and only if still needed). Sounds that only exist as files (ambience
// recordings, voices) are silent without them.
//
// Each sound is a small graph of noise, oscillators, filters and envelopes. The graphs are rendered once, off
// the main thread, by OfflineAudioContexts into AudioBuffers (several takes of each, so nothing repeats like a
// machine), most important sounds first. Playing a sound is then one buffer source into a voice from a fixed
// pool. Positioned voices are panned, lose level and highs with distance, and feed one shared convolution
// reverb whose impulse responses are also made here, one per environment. The mix runs through a levelling
// compressor, as a body camera's microphone does: a shot ducks the air around it.
// Nothing here needs three.js. Nothing sounds, and no AudioContext exists, before unlock().
//
// Exported API
//   createAudio(opts?) -> audio            never throws; without WebAudio every call below does nothing
//     opts.voices3d   20      positioned voices (panned)            } the hard voice limit is the sum
//     opts.voicesNear 10      positioned voices with head-related   }
//                             panning: steps, handling, shouts      }
//     opts.voicesFlat 10      voices in the head (not positioned)   }
//     opts.voicesTalk 4       shouts (their own bus and volume)     }
//     opts.voicesUi   4       interface voices                      }
//     opts.voicesRadio 2      the radio: headquarters, team-mates   }
//     opts.hrtf       false   true: head-related panning for every positioned voice (costs CPU per voice)
//     opts.files      true    false: no recorded sounds, code only (tests)
//     opts.agc        true    the body camera's levelling compressor on everything but the interface
//     opts.render     true    false: do not start rendering the sounds at once (call audio.render() later)
//     opts.jobs       3       offline renders running at the same time
//     opts.context            a BaseAudioContext to play into (tests pass an OfflineAudioContext)
//
//   audio.unlock() -> boolean              call from the first click or key; makes and resumes the context. Safe to repeat.
//   audio.setEnabled(on)                   the host's sound switch: off fades out and suspends, on resumes
//   audio.setVolume({ master, sfx, ambience, ui, voice, music })   each 0..1, any subset (a slider's value; applied
//                                          squared)
//   audio.setListener(pos, forward, up)    each [x, y, z] or { x, y, z }; call every frame from the camera
//   audio.hush(on)                         the match is not heard (shots, steps, air, voices); interface and music are
//   audio.setEnv(name, o?)                 'yard' | 'street' | 'hall' | 'rooms' | 'tunnel': the reverb. o = { bed: true,
//                                          fade: 1.2 }; bed false: no ambience and no creaks (menus, the cameras)
//   audio.setAmbience(kind)                'day' | 'night' | 'warehouse' | 'inside' | null: the map's ambience, played
//                                          when its recording is there (nothing is made by code: it was static)
//   audio.setIndoor(x)                     0..1, how enclosed the listener is: on an open map the ambience crossfades
//                                          to a room's and the reverb becomes a room's; ignored on a map all inside
//   audio.startMusic() -> boolean          the soundtrack (assets/music/, MUSIC_TRACKS): from a random track, each one
//                                          then the next, round and round. Call it from a click or key: it plays an
//                                          <audio> element. Again does nothing. Follows master and setEnabled().
//   audio.setMusicLevel(x)                 0..1 of the music volume: 1 in the menus, MUSIC_PLAY in a match; a change
//                                          fades over MUSIC_FADE s. Call it as often as you like.
//   audio.musicState() -> { on, index, track, time, duration, level }   musicSeek(seconds): a jump (tests)
//   audio.play(name, o?) -> boolean        a one-shot. o = { pos: [x,y,z] | null, vol: 1, pitch: 1, delay: 0, occ: 0,
//                                          max } pos null: in the head. occ 0..1: how much a wall is in the way (it
//                                          dulls and lowers the sound). max: metres past which it is not heard (a
//                                          sound's own range when absent). delay: seconds from now; past 0.06 s it
//                                          waits for update() to start it.
//                                          false when it did not sound (not rendered yet, too far, no voice).
//   audio.gunshot(weaponClass, o?) -> boolean   'ar' | 'smg' | 'pistol' | 'shotgun' | 'dmr' | 'sniper' | 'lmg'
//                                          (another name falls back to the nearest: 'rifle' ar, 'revolver' pistol ...)
//                                          o = { own: true, suppressed } your own shot, or
//                                          o = { own: false, pos, dist, occ, vol, pitch, delay, suppressed } somebody
//                                          else's: close, mid and far layers are blended by dist (metres; taken from
//                                          pos when absent), highs fall with distance, and it arrives dist / 343 s
//                                          late. suppressed: the muffled shot of a gun with a suppressor.
//   audio.footstep(surface, gait, o?)      play('step_<surface>_<gait>', o); surface may be a material key. o.pos null:
//                                          the listener's own step, kept low in the mix. Others' steps fall off
//                                          with distance and are gone past 28 m; pass o.occ when a wall is between.
//   audio.impact(surface, o?)              play('imp_<surface>', o); surface may be a material key or 'body'. Hits on
//                                          one material close together in time are thinned (metal most).
//   audio.foley(name, o?) -> boolean       a weapon-handling sound: 'mag_out' 'mag_drop' 'pouch' 'mag_in' 'bolt_back'
//                                          'bolt_release' 'slide_release' 'cylinder_open' 'cylinder_close' 'shell_in'
//                                          'raise' 'lower'. o as play(): pos for somebody else's, none for your own.
//                                          o.kind 'shotgun': the bolt's two strokes are the pump's.
//   audio.ui(name, o?) -> boolean          an interface sound: 'hover' 'click' 'back' 'whoosh' 'intro_hit'
//                                          'intro_swell' (and the other ui_* names without the prefix)
//   audio.say(name, o?) -> boolean         a shout (voice.js): play() on the shouts' own bus and voices. o.take: which
//                                          take (play() takes it too); o.radio 0..1: the same take also over the
//                                          radio at that level. A radio sound (vo_hq_*) is only heard over the radio.
//   audio.loop(name, o?) -> handle         o = { pos, vol, pitch, fade }. handle.set({ vol, pitch, pos }) may be
//                                          called every frame; handle.stop(fadeSeconds = 0.3). A one-shot name
//                                          plays once but can be stopped early (the slide).
//   audio.update(dt)                       once a frame: starts the sounds that were on their way (a far shot, a
//                                          delay) and the loops whose sound has arrived, and the yard's creaks
//   audio.render() -> Promise<stats>       starts (or returns) the rendering of all sounds
//   audio.ready                            the same promise once rendering was started, else null
//   audio.progress() -> 0..1               share of the sounds rendered
//   audio.has(name) -> boolean             is this sound rendered (or loaded from its file) and playable
//   audio.takes(name) -> number            how many takes it has (0 when it has none yet)
//   audio.recorded(name) -> boolean        does it play a recorded file
//   audio.files -> Promise<{ loaded, failed }> | null   the recorded files, once the manifest was read
//   audio.stats() -> { state, voices, waiting, played, stolen, dropped, loops, rendered, total, buildMs, sliceMs,
//                      wallMs, seconds }   buildMs: main-thread time spent on rendering, in all; sliceMs: its
//                                          longest single piece; wallMs: start to last sound ready
//   audio.context() -> AudioContext | null
//   audio.dispose()
//
//   soundNames() -> string[]               every sound made by code
//   fileSounds() -> string[]               every sound that only exists as a recording (ambience, voices)
//   VOICES, SHARED, RADIO, LINES           the shouts' speakers ([side][i], e.g. 'k'), each side's shared one, the
//                                          radio's, and the line ids (see "Recorded sounds")
//   soundInfo(name) -> { name, len, takes, rate, channels, loop, bus, vol } | null
//   renderSound(name) -> Promise<AudioBuffer[]>     the takes of one sound (rendered once, then cached)
//   renderAll(jobs?) -> Promise<stats>     render everything, most important first; stats as in audio.stats()
//   synthImpulse(env, sampleRate) -> AudioBuffer    an environment's impulse response (stereo)
//   AUDIO_ENVS, GUN_CLASSES, STEP_SURFACES, STEP_GAITS, IMPACT_SURFACES     the names above, as arrays
//   DROP_SECONDS, DEATH_FALL_SECONDS       the times baked into 'respawn_drop' and 'death'
//
// Sound names
//   guns       gun_<class>_own | _close | _mid | _far (use gunshot())
//              gun_<class>_sup (suppressed: own and others alike)
//   handling   mag_out mag_in bolt dry_fire ads_in ads_out weapon_swap light_click shell_tink_concrete shell_tink_metal
//              mag_drop pouch bolt_back bolt_release slide_release cyl_open cyl_close shell_in raise lower (foley())
//              pump_back pump_fwd (recordings only)
//   impacts    imp_concrete imp_metal imp_wood imp_dirt imp_glass imp_body ricochet near_miss whiz
//              glass_break glass_tinkle melee_swing melee_hit
//   movement   step_<concrete|metal|wood|dirt|gravel|water>_<walk|run|crouch> scuff jump land_soft land_hard
//              hand_touch gear_rattle slide; loop: gear
//   player     hit death respawn_drop; loop: heartbeat
//   interface  ui_hover ui_click ui_back ui_whoosh ui_intro_hit ui_intro_swell ui_deploy ui_error kill_confirm
//              headshot kill_medal round_start round_end cam_switch
//   ambience   one-shot: creak (the yard's steel); recordings only, looped: amb_day amb_night amb_warehouse amb_inside
//   voices     recordings only: vo_<speaker>_<line> (voice.js: VOICES, LINES), vo_pain, vo_death, vo_hq_deploy

// ---------------------------------------------------------------------------------------------------------------
// Numbers. Those marked "spec" come from docs/spec/look_lens_light_audio.md and deploy_cctv_menu.md.
// ---------------------------------------------------------------------------------------------------------------

export const DROP_SECONDS = 3.0;          // spec: the drop from above lasts 3.0 s; 'respawn_drop' lands then
export const DEATH_FALL_SECONDS = 1.0;    // spec: the dead camera falls for 1.0 s; 'death' hits the ground then

const RATE = 48000;               // render rate of full-band sounds
const RATE_MID = 32000;           // sounds with nothing above 12 kHz: mid-distance shots, ambience beds
const RATE_LOW = 24000;           // sounds with nothing above 6 kHz: far shots, the heartbeat
const NOISE_SECONDS = 4;          // length of the shared noise buffers; ambience loops are a multiple of it
const LOOP_PRE = 0.5;             // a loop renders this long before its kept part, so its filters have settled
const BLAST_T = 0.0008;           // seconds of the shared blast pulse's positive swing, before it is stretched
const BLAST_LEN = 0.016;          // seconds of the whole pulse
const LEAD = 0.0005;              // silence before a sound's first sample: no click, no audible delay
const TRIM_DB = -56;              // a take ends where it has fallen this far below its peak ...
const TRIM_TAIL = 0.02;           // ... plus this much, faded
const SPEED_OF_SOUND = 343;       // m/s: how late a distant shot arrives

// Distance falloff, spec 9.2: full level inside `inner`, a straight line down to silence over `fall` metres.
const GUN_INNER = 25, GUN_FALL = 100;            // spec 'ReallyFarRange'
// Two laws of level by distance. Linear (law 0): full up to inner, gone at inner + fall (the spec's ranges).
// Inverse (law 1): full up to inner, then halved with every doubling of the distance (6 dB, as in open air),
// and faded out over the last 40% before max, where it is gone. Steps, hits, handling and shouts use the second:
// the linear one kept a step at half its level 30 m away, which made them sound everywhere.
const IMPACT_INNER = 2, IMPACT_MAX = 45;
const GLASS_INNER = 2, GLASS_MAX = 30;
const STEP_INNER = 2, STEP_MAX = 28;
const NEAR_INNER = 1.5, NEAR_MAX = 16;           // handling and spent cases of other players
const TALK_INNER = 3, TALK_MAX = 45;             // shouts (voice.js passes a shorter max for the other side)
const FADE_FROM = 0.6;                           // the inverse law's fade starts at this share of max
// Ours, on top of the spec's line: inside the inner radius a shot still gets a little quieter with distance,
// so a gun at 5 m and one at 25 m do not sound equally close.
const GUN_NEAR_REF = 4, GUN_NEAR_POWER = 0.35;
const GUN_CLOSE_FADE = [10, 36];  // metres over which the close layer gives way to the mid layer
const GUN_FAR_FADE = [60, 115];   // metres over which the far layer takes over
const GUN_LAYER_MIN = 0.12;       // a layer with less than this share of a shot's power is not worth a voice
const AIR_METRES = 70;            // every this many metres the highest frequency left falls by 1/e
const AIR_FLOOR_HZ = 1100;
const BEHIND_DULL = 0.55;         // with plain panning, a source straight behind keeps this share of its highs
const OCCLUDED_HZ = 650, OCCLUDED_GAIN = 0.5;    // fully behind a wall: the highs close to this, and this share of the level
const OCCLUDED_FLOOR_HZ = 380;
const WET_METRES = 30;            // the reverb's share of a sound doubles over this distance
const GUN_WET_MAX = 1.4;          // ... a shot's grows to this many times its own at most (the more reverb, the more
                                  // earshot hears a far shot as one inside a container)
const PRIO_PER_METRE = 0.02;      // a far sound gives way to a near one of the same kind
const GUN_PRIO_PER_METRE = 0.03;  // and a shot a long way off gives way to a hit landing next to the listener
const LOOKAHEAD = 0.06;           // a sound with a delay takes its voice only this long before it sounds
const QUEUE_SIZE = 48;            // how many sounds may be waiting for their moment at once
const STALE = 0.25;               // a waiting sound this late (the page was in the background) is not played at all
const STEAL_FADE = 0.006;         // a stolen voice is faded this fast before it is reused
const GROUP_FADE = 0.05;          // the oldest sound of a crowded group fades this fast
const LOOP_SMOOTH = 0.06;         // time constant of a loop following set()
const CREAK_GAP = [22, 55];       // seconds between the yard's creaks of steel
const CREAK_RANGE = [14, 34];     // metres from the listener

// Foley levels, spec 8.1 and 8.4: gain by kind x FootstepVolume 0.5, for takes at the spec's level targets.
// The game passes loudness (and 0.8 for the player's own feet) as o.vol. A sprint is clearly louder than a
// walk, a crouch barely there; the listener's own feet sit low in the mix, under everything that matters.
const STEP_VOL = { walk: 0.17, run: 0.34, crouch: 0.07 };
const OWN_STEP = 0.55;
const LAND_VOL = 0.42, SCUFF_VOL = 0.12, SLIDE_VOL = 0.5;
const IMPACT_VOL = 0.3;           // spec: impacts play at 0.2 of a shot's level; ours carry less energy per peak
// Hits on one material closer together than this (seconds) are thinned: of a burst into a steel wall, a few
// hits are heard, not every round. Over the gap they all sound again.
const IMPACT_GAP = { metal: 0.16, glass: 0.12, concrete: 0.05, wood: 0.05, dirt: 0.05, body: 0.03 };

// Recorded sounds: where the files are, and how takes inside one are told apart.
const FILE_DIR = '../../assets/audio/';
const FILE_FLOOR_DB = -45;        // a take ends where the file stays this far under its peak ...
const FILE_GAP = 0.2;             // ... for this long (seconds); a manifest entry may ask for a longer gap
const FILE_LEAD = 0.002, FILE_TAIL = 0.02;       // kept before a take's onset, and after its last loud sample
const FILE_JOBS = 3;              // files fetched and decoded at the same time
const LOOP_SKIP = 0.06;           // a loop's decoded ends cut away (the codec's padding) ...
const LOOP_FOLD = 1.5;            // ... and this many seconds of its end folded over its start

// The soundtrack: the user's three tracks (Pixabay), levelled to -14 LUFS, streamed in this order round and round
// from a random one. MUSIC_PLAY: its share during a match against the menus' ("like at 30%").
const MUSIC_DIR = '../../assets/music/';
export const MUSIC_TRACKS = ['loka_music-dark-trap.mp3', 'berrydeep-action-sport-rock.mp3', 'berrydeep-technolology-electro.mp3'];
export const MUSIC_PLAY = 0.3;
const MUSIC_FADE = 1.5;           // s from one level to the other

// ---------------------------------------------------------------------------------------------------------------
// Small maths
// ---------------------------------------------------------------------------------------------------------------

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashName(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const arch = (x, p) => Math.pow(Math.sin(Math.PI * x), p);     // 0 at both ends, 1 in the middle

// ---------------------------------------------------------------------------------------------------------------
// Raw material shared by every render: noise in three colours, one blast pulse, one saturation curve
// ---------------------------------------------------------------------------------------------------------------

let shared = null;

function sharedBuffers() {
  if (shared) return shared;
  const n = NOISE_SECONDS * RATE, runIn = 16384;
  const make = (len) => new AudioBuffer({ length: len, sampleRate: RATE, numberOfChannels: 1 });
  const white = make(n), pink = make(n), brown = make(n);
  const w = white.getChannelData(0), p = pink.getChannelData(0), b = brown.getChannelData(0);
  const rnd = mulberry(0x51ED5EED);
  for (let i = 0; i < n; i++) w[i] = (rnd() * 2 - 1) * 0.52;
  // Pink and brown are white through filters. The filters first run over the buffer's end, so the last
  // sample leads into the first and a looping bed has no step where it wraps.
  let b0 = 0, b1 = 0, b2 = 0, br = 0, sp = 0, sb = 0;
  for (let i = n - runIn; i < 2 * n; i++) {
    const j = i % n, x = w[j];
    b0 = 0.99765 * b0 + x * 0.0990460;
    b1 = 0.96300 * b1 + x * 0.2965164;
    b2 = 0.57000 * b2 + x * 1.0526913;
    br = 0.996 * br + x * 0.09;
    if (i >= n) {
      p[j] = b0 + b1 + b2 + x * 0.1848; b[j] = br;
      sp += p[j] * p[j]; sb += br * br;
    }
  }
  // All three at the same loudness (RMS 0.3), so a builder's levels mean the same for each colour.
  const gp = 0.3 / Math.sqrt(sp / n), gb = 0.3 / Math.sqrt(sb / n);
  for (let i = 0; i < n; i++) { p[i] *= gp; b[i] *= gb; }

  // A blast wave: a sharp rise, a fall through zero, a shallow negative swing (its area is zero, so no DC).
  // Played faster or slower it is a smaller or a bigger gun.
  const blast = make(Math.round(BLAST_LEN * RATE)), bl = blast.getChannelData(0);
  for (let i = 0; i < bl.length; i++) {
    const x = i / RATE / BLAST_T;
    bl[i] = (1 - x) * Math.exp(-x) * Math.min(1, i / 3);
  }

  const sat = new Float32Array(4097);
  for (let i = 0; i < sat.length; i++) sat[i] = Math.tanh(4 * (i / 2048 - 1));

  shared = { white, pink, brown, blast, sat };
  return shared;
}

// ---------------------------------------------------------------------------------------------------------------
// The kit: what a sound's builder draws with. One kit per offline render.
// ---------------------------------------------------------------------------------------------------------------

function makeKit(ctx, seed) {
  const S = sharedBuffers();
  const rnd = mulberry(seed);
  const stereo = ctx.destination.channelCount > 1;
  let out = ctx.destination;
  let loopLen = 0;

  const k = {
    ctx,
    stereo,
    rnd,
    r: (a, b) => a + (b - a) * rnd(),

    // A take's own output, shut at the take's end so nothing rings into the next take's slot.
    begin(t, len) {
      const g = ctx.createGain(), fade = Math.min(0.02, len / 8);
      g.gain.setValueAtTime(1, t + len - fade);
      g.gain.linearRampToValueAtTime(0, t + len);
      g.connect(ctx.destination);
      out = g;
    },
    // A loop keeps `len` seconds; everything in it must repeat after `len`.
    beginLoop(len) { loopLen = len; out = ctx.destination; },
    send(node, level) {
      if (level === undefined || level === 1) node.connect(out);
      else k.gain(level, node).connect(out);
    },

    gain(v, src) {
      const g = ctx.createGain();
      g.gain.value = v;
      if (src) src.connect(g);
      return g;
    },
    mix(...nodes) {
      const g = ctx.createGain();
      for (const n of nodes) n.connect(g);
      return g;
    },
    // Low-pass and high-pass take their resonance in dB (-3 is flat to the corner); the others take a real Q.
    filt(type, src, hz, q, db) {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = Math.min(hz, ctx.sampleRate * 0.47);
      f.Q.value = q === undefined ? (type === 'lowpass' || type === 'highpass' ? -3 : 0.707) : q;
      if (db !== undefined) f.gain.value = db;
      if (src) src.connect(f);
      return f;
    },
    // A filter that opens or closes. Once per render block is enough for a sweep and costs far less.
    fsweep(f, t, hz0, hz1, dur) {
      const top = ctx.sampleRate * 0.47;
      f.frequency.automationRate = 'k-rate';
      f.frequency.setValueAtTime(Math.min(hz0, top), t);
      f.frequency.exponentialRampToValueAtTime(Math.min(hz1, top), t + dur);
    },
    glide(param, t, v0, v1, dur) {
      param.setValueAtTime(v0, t);
      param.exponentialRampToValueAtTime(v1, t + dur);
    },

    noise(color, t, dur) {
      const s = ctx.createBufferSource();
      s.buffer = S[color];
      s.loop = true;
      s.start(t, rnd() * (NOISE_SECONDS - 0.01));
      s.stop(t + dur);
      return s;
    },
    // Noise that never stops and repeats with the loop (the whole buffer, from a random place).
    bed(color) {
      const s = ctx.createBufferSource();
      s.buffer = S[color];
      s.loop = true;
      s.start(0, rnd() * (NOISE_SECONDS - 0.01));
      return s;
    },
    osc(type, hz, t, dur) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = hz;
      o.start(t);
      if (dur !== undefined) o.stop(t + dur);
      return o;
    },
    // The blast pulse, `ms` long in its positive swing.
    pulse(t, ms) {
      const s = ctx.createBufferSource();
      s.buffer = S.blast;
      s.playbackRate.value = BLAST_T * 1000 / ms;
      s.start(t);
      return s;
    },

    // Silent, up to `peak` in `a` seconds, then an exponential fall with time constant `tau`.
    env(src, t, a, tau, peak) {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.setTargetAtTime(0, t + a, tau);
      if (src) src.connect(g);
      return g;
    },
    // Noise under such an envelope; the source stops once it is 60 dB down.
    burst(color, t, a, tau, peak) {
      return k.env(k.noise(color, t, a + tau * 7), t, a, tau, peak);
    },
    // An envelope drawn by fn(x), x from 0 to 1 over `dur`; it starts and ends at zero.
    curve(src, t, dur, level, fn) {
      const n = Math.max(8, Math.ceil(dur * 2000)), arr = new Float32Array(n);
      for (let i = 1; i < n - 1; i++) arr[i] = level * fn(i / (n - 1));
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setValueCurveAtTime(arr, t, dur);
      if (src) src.connect(g);
      return g;
    },
    // An envelope of `count` short grains that thin out over `dur`: gravel, debris, crackle, static.
    grains(src, t, dur, count, level, ms, even) {
      const n = Math.max(16, Math.ceil(dur * 4000)), arr = new Float32Array(n);
      const w = Math.max(1, Math.round((ms || 2.5) * 4));
      for (let i = 0; i < count; i++) {
        const x = even ? rnd() : Math.pow(rnd(), 1.7);
        const c = 1 + Math.floor(x * (n - w - 3));
        const a = level * (even ? 1 : 1 - x * 0.8) * (0.35 + 0.65 * rnd());
        for (let j = 0; j <= w; j++) {
          const y = a * (1 - j / (w + 1));
          if (arr[c + j] < y) arr[c + j] = y;
        }
      }
      arr[0] = 0; arr[n - 1] = 0;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setValueCurveAtTime(arr, t, dur);
      if (src) src.connect(g);
      return g;
    },
    // A value that repeats with the loop: fn(x), x from 0 to 1 across the loop, must end where it starts.
    cycle(param, n, fn) {
      const span = LOOP_PRE + loopLen, arr = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = ((i / (n - 1)) * span - LOOP_PRE) / loopLen;
        arr[i] = fn(x - Math.floor(x));
      }
      param.setValueCurveAtTime(arr, 0, span);
    },
    // A slow wander between -1 and 1 that repeats with the loop: a few sines with random phases.
    wander(parts) {
      const ph = [], am = [];
      let sum = 0;
      for (let i = 0; i < parts; i++) { ph.push(rnd() * 6.283); am.push(1 / (i + 1)); sum += am[i]; }
      return (x) => {
        let v = 0;
        for (let i = 0; i < parts; i++) v += am[i] * Math.sin(6.283185 * (i + 1) * x + ph[i]);
        return v / sum;
      };
    },

    // Sines that ring and die, each [hz, time constant, level]: metal, glass, a bell, a tone in the ear.
    ring(t, parts, a) {
      const sum = ctx.createGain(), at = a === undefined ? 0.0003 : a;
      for (const p of parts) k.env(k.osc('sine', p[0], t, at + p[1] * 7), t, at, p[1], p[2]).connect(sum);
      return sum;
    },
    // Resonances rung by whatever is fed in, each [hz, ring time constant, level]. A band gets narrower as
    // its ring gets longer and lets less through, so each is made up by its ring time; `makeup` sets the
    // scale for the kind of thing fed in (48 brings a 1 ms burst of noise to about `level`).
    modes(src, parts, makeup) {
      const sum = ctx.createGain(), up = (makeup || 1) / 0.004;
      for (const p of parts) {
        const f = k.filt('bandpass', src, p[0], Math.max(0.5, Math.PI * p[0] * p[1]));
        k.gain(p[2] * p[1] * up, f).connect(sum);
      }
      return sum;
    },
    // Soft clipping: out = tanh(amount * in). What a loud sound does to a small microphone.
    sat(src, amount) {
      const pre = k.gain(amount / 4, src), ws = ctx.createWaveShaper();
      ws.curve = S.sat;
      pre.connect(ws);
      return ws;
    },
    // One late copy: an echo off something.
    tap(src, seconds, level, lpHz) {
      const d = ctx.createDelay(1);
      d.delayTime.value = seconds;
      src.connect(d);
      return k.gain(level, k.filt('lowpass', d, lpHz));
    },
    pan(src, p) {
      if (!stereo) return src;
      const sp = ctx.createStereoPanner();
      sp.pan.value = p;
      src.connect(sp);
      return sp;
    },
  };
  return k;
}

// Pieces many sounds are made of.

// A hard little knock: a millisecond of noise rings a few resonances.
function knock(k, t, parts, level) {
  return k.gain(level, k.modes(k.burst('white', t, 0.0002, 0.0009, 1), parts, 48));
}
// A low thump: a sine that falls in pitch as it dies. `a`: seconds it takes to arrive (2 ms unless given).
function thump(k, t, hz0, hz1, tau, level, a) {
  const at = a === undefined ? 0.002 : a, o = k.osc('sine', hz0, t, at + tau * 7);
  k.glide(o.frequency, t, hz0, hz1, tau * 1.5);
  return k.env(o, t, at, tau, level);
}
// Filtered noise with an attack and an exponential fall.
function puff(k, t, color, type, hz, q, a, tau, level) {
  return k.filt(type, k.burst(color, t, a, tau, level), hz, q);
}
// Band-passed noise under a drawn envelope: cloth, scrapes, swishes.
function rustle(k, t, dur, color, hz, q, level, fn) {
  return k.filt('bandpass', k.curve(k.noise(color, t, dur), t, dur, level, fn), hz, q);
}
// A rough swell: rises and falls, never smooth.
function rough(k, p, depth) {
  return (x) => arch(x, p) * (1 - depth * k.rnd());
}
// A hard part meeting a hard part. Steel and polymer have too many notes to hear one of them, so a clack is
// noise with an edge, a few high notes that die at once, and under a heavy part a lower knock. Clean ringing
// notes here would be a wooden block. size 0..1: a catch, a magazine seating, a bolt slamming home.
function clack(k, t, size, level) {
  const s = k.r(0.92, 1.08);
  const out = k.mix(
    k.filt('lowpass', puff(k, t, 'pink', 'highpass', (2500 - 1300 * size) * s, -3, 0.0002, 0.003 + 0.003 * size, 4 + 4 * size), 9000),
    knock(k, t, [[2600 * s, 0.0015, 1], [4200 * s, 0.0015, 1], [6100 * s, 0.0012, 0.7], [8300 * s, 0.001, 0.3]], 0.5 + 0.3 * size));
  if (size > 0.3) puff(k, t, 'pink', 'bandpass', (1200 - 700 * size) * s, 1, 0.0005, 0.006 + 0.009 * size, 6 * size).connect(out);
  return k.gain(level, out);
}
// Small parts of kit knocking together: buckles, a sling swivel, a magazine in its pouch.
function gearTick(k, t, level) {
  const s = k.r(0.8, 1.3);
  return knock(k, t, [[2300 * s, 0.004, 1], [3900 * s, 0.003, 0.7], [1100 * s, 0.005, 0.5]], level);
}

// ---------------------------------------------------------------------------------------------------------------
// The sound table
// ---------------------------------------------------------------------------------------------------------------

const G_GUN_OWN = 1, G_GUN_OTHER = 2, G_STEP = 3, G_IMPACT = 4, G_SHELL = 5, G_HANDLE = 6, G_TALK = 7;
const G_KILL = 8, G_MEDAL = 9;

const SOUNDS = Object.create(null);

// len: seconds per take. takes: how many. rate, ch: of the render. loop: a seamless loop of exactly len.
// order: rendered sooner when smaller. bus: 'sfx' | 'ui' | 'amb' | 'talk'. vol: level when played. prio: who
// keeps a voice. group, poly: at most poly of a group sound at once. inner and max (the inverse law) or inner
// and fall (the linear law): distance falloff. near: head-related panning. wet: share sent to the reverb. pv,
// gv: random pitch (fraction) and level (dB) per play. A sound with no build exists only as a recording.
function sound(name, props, build) {
  const law = props.fall !== undefined ? 0 : 1;
  const inner = props.inner !== undefined ? props.inner : NEAR_INNER;
  SOUNDS[name] = {
    name, len: 0.5, takes: 1, rate: RATE, ch: 1, loop: false, peak: 0.9, order: 50,
    bus: 'sfx', vol: 0.5, prio: 4, group: 0, poly: 0, inner, max: NEAR_MAX, near: false, wet: 1, pv: 0.03, gv: 1,
    next: 0, build: build || null, ...props, law,
  };
  if (!law) SOUNDS[name].max = inner + props.fall;
}

// Level by distance under a sound's law; max: where it is gone.
function distGain(d, dist, max) {
  if (dist >= max) return 0;
  if (!d.law) return Math.min(1, 1 - (dist - d.inner) / (max - d.inner));
  return (dist > d.inner ? d.inner / dist : 1) * (1 - smooth(max * FADE_FROM, max, dist));
}

// ---- guns ------------------------------------------------------------------------------------------------------

// What a gun's sound is built from. blast: ms of the pressure pulse. snap: how much bright edge. crack: Hz and
// seconds of the crack. honk: Hz of the barrel's voice. body: seconds the dense noise lasts and where it closes
// to. thump: Hz from and to, seconds. sub: weight of the low end. tail: seconds and Hz of what the air does
// after. drive: how hard it hits the microphone. mech: when the action's parts hit, and how high they ring.
const GUNS = {
  ar:      { blast: 0.42, snap: 1.0, crack: 3300, crackTau: 0.014, honk: 1150, body: 0.046, bodyEnd: 650, thump: [150, 50], thumpTau: 0.070, sub: 0.9, tail: 0.30, tailHz: 700, drive: 1.28, mech: [0.027, 0.056], mechHz: 1.0, mechVol: 0.5, len: 1.0, takes: 3, vol: 1.0 },
  smg:     { blast: 0.50, snap: 0.9, crack: 2700, crackTau: 0.010, honk: 1400, body: 0.036, bodyEnd: 760, thump: [190, 75], thumpTau: 0.045, sub: 0.65, tail: 0.22, tailHz: 950, drive: 1.12, mech: [0.022, 0.050], mechHz: 1.15, mechVol: 0.75, len: 0.9, takes: 3, vol: 0.9 },
  pistol:  { blast: 0.46, snap: 0.9, crack: 2600, crackTau: 0.010, honk: 1650, body: 0.032, bodyEnd: 820, thump: [215, 85], thumpTau: 0.040, sub: 0.6, tail: 0.20, tailHz: 950, drive: 1.2, mech: [0.030, 0.052], mechHz: 1.3, mechVol: 0.6, len: 0.9, takes: 2, vol: 0.9 },
  shotgun: { blast: 0.95, snap: 0.65, crack: 1800, crackTau: 0.022, honk: 620, body: 0.085, bodyEnd: 420, thump: [115, 36], thumpTau: 0.120, sub: 1.35, tail: 0.50, tailHz: 450, drive: 1.6, mech: [0.040, 0.085], mechHz: 0.8, mechVol: 0.5, len: 1.7, takes: 2, vol: 1.0 },
  dmr:     { blast: 0.55, snap: 1.0, crack: 2900, crackTau: 0.018, honk: 980, body: 0.060, bodyEnd: 560, thump: [125, 44], thumpTau: 0.090, sub: 1.1, tail: 0.46, tailHz: 600, drive: 1.44, mech: [0.032, 0.066], mechHz: 0.9, mechVol: 0.5, len: 1.5, takes: 2, vol: 1.0 },
  sniper:  { blast: 0.70, snap: 0.8, crack: 2300, crackTau: 0.022, honk: 700, body: 0.075, bodyEnd: 420, thump: [100, 34], thumpTau: 0.130, sub: 1.3, tail: 0.66, tailHz: 440, drive: 1.6, mech: [], mechHz: 0.8, mechVol: 0, len: 2.0, takes: 2, vol: 1.0 },
  lmg:     { blast: 0.58, snap: 0.9, crack: 2800, crackTau: 0.016, honk: 900, body: 0.055, bodyEnd: 580, thump: [130, 46], thumpTau: 0.080, sub: 1.05, tail: 0.36, tailHz: 620, drive: 1.44, mech: [0.024, 0.052, 0.07], mechHz: 0.85, mechVol: 0.7, len: 1.2, takes: 3, vol: 1.0 },
};

// The same shot heard from four places. crack, body, thump: how much of each is left. tail: how much of the
// sound is air and echo, and how much longer it lasts. lp: what distance has done to the highs. echoes: how
// many late copies come back off the surroundings.
const GUN_VIEWS = {
  own:   { crack: 1.0, body: 1.0, thump: 1.0, tail: 0.5, tailMul: 1.0, lp: 0, echoes: 0, rate: RATE, ch: 2, lenMul: 1.0, takes: 0, order: 12 },
  close: { crack: 0.9, body: 1.0, thump: 0.85, tail: 0.7, tailMul: 1.2, lp: 0, echoes: 0, rate: RATE, ch: 1, lenMul: 1.1, takes: 2, order: 45 },
  mid:   { crack: 0.45, body: 1.0, thump: 0.8, tail: 1.1, tailMul: 1.8, lp: 5200, echoes: 2, rate: RATE_MID, ch: 1, lenMul: 1.6, takes: 2, order: 50 },
  far:   { crack: 0.08, body: 0.9, thump: 0.6, tail: 1.6, tailMul: 2.6, lp: 2600, echoes: 4, rate: RATE_LOW, ch: 1, lenMul: 2.2, takes: 2, order: 55 },
};
// How a shot's layers are weighed against each other before they hit the microphone, for every gun. Found by
// rendering variants and listening to them (tools/audio_lab.mjs).
const SHOT = {
  pulse: 1.6, snap: 5, crack: 6, edgeDrive: 1.4, top: 13000,          // the edge: the blast pulse, its snap, the crack
  cluster: 14, clusterSpan: 0.032, clusterTau: 0.012, clusterLevel: 1,   // the early pulses behind the first
  fast: 5, fastTau: 0.009, slow: 3, honk: 2, bodyMix: 1.4,            // the body: bright gas, dense noise, the barrel
  low: 2.2, note: 0.45, lowMix: 1.0,                                  // the weight: low noise and a short low note
  hiss: 0.7,                                                          // gas still escaping
  tail: 5, tailBright: 2.6, tailLumps: 7, tailFloor: 0.6,             // the air afterwards
};
const ECHO_AT = [0.09, 0.17, 0.29, 0.44], ECHO_LEVEL = [0.45, 0.32, 0.22, 0.15], ECHO_HZ = [2400, 1800, 1300, 900];

// What the air does after the shot: mid noise that closes as it dies, with a brighter part that dies sooner.
// It does not die smoothly: what comes back from the surroundings comes back in lumps.
function gunTail(k, t, g, m) {
  const tau = g.tail * m.tailMul, dur = Math.min(tau * 6, g.len * m.lenMul - 0.03), lumps = [];
  for (let i = 0; i < SHOT.tailLumps; i++) lumps.push([k.r(0.04, 0.7) * dur, k.r(0.008, 0.03), k.r(0.5, 1.6)]);
  const shape = (x) => {
    const s = x * dur;
    let v = SHOT.tailFloor;
    for (const l of lumps) { const d = (s - l[0]) / l[1]; v += l[2] * Math.exp(-d * d); }
    return Math.min(1, s / 0.012) * Math.exp(-s / tau) * v;
  };
  const n = k.mix(
    k.filt('bandpass', k.curve(k.noise('pink', t, dur), t, dur, SHOT.tail * m.tail, shape), g.tailHz, 0.5),
    k.filt('bandpass', k.burst('white', t, 0.008, tau * 0.45, SHOT.tailBright * m.tail * m.crack), 2800, 0.6));
  const f = k.filt('lowpass', n, 8000);
  k.fsweep(f, t, 8000, 900, tau * 2.5);
  return f;
}

function buildGun(k, t, g, m, own) {
  const t0 = t + LEAD, bright = m.crack * g.snap;
  // The edge: one pressure pulse (longer for a bigger gun), the snap of it, and the crack a rifle has and
  // a shotgun mostly lacks. Behind it a cluster of smaller pulses: the same blast coming back off the ground,
  // the gun and the shooter within the first hundredths of a second. This is what makes it a shot and not a
  // burst of noise. All of it is clipped on its own, so the low end cannot push its highs flat.
  const front = k.mix(
    k.gain(SHOT.pulse, k.pulse(t0, g.blast)),
    k.filt('highpass', k.burst('white', t0, 0.0001, 0.002, SHOT.snap * bright), 3000),
    k.filt('bandpass', k.burst('white', t0, 0.0003, g.crackTau, SHOT.crack * bright), g.crack * k.r(0.94, 1.06), 0.7));
  for (let i = 0; i < SHOT.cluster; i++) {
    const dt = 0.0015 + SHOT.clusterSpan * Math.pow(k.rnd(), 2.2);
    const lv = (k.rnd() < 0.5 ? -1 : 1) * k.r(0.4, 1) * Math.exp(-dt / SHOT.clusterTau) * SHOT.clusterLevel;
    k.gain(lv, k.pulse(t0 + dt, g.blast * k.r(0.8, 2.4))).connect(front);
  }
  const edge = k.filt('lowpass', k.sat(front, g.drive * SHOT.edgeDrive), SHOT.top);
  // The body: the gas behind the bullet, bright and gone in a hundredth of a second, then the denser, darker
  // noise that carries the gun's size, with the barrel's own voice in it.
  const fast = k.filt('lowpass', k.burst('white', t0, 0.0004, SHOT.fastTau, SHOT.fast * m.body * (0.4 + 0.6 * bright)), 12000);
  k.fsweep(fast, t0, 12000, 3000, 0.03);
  const slow = k.filt('lowpass', k.burst('pink', t0, 0.0006, g.body, SHOT.slow * m.body), 7000);
  k.fsweep(slow, t0, 7000, g.bodyEnd, g.body * 3);
  const honk = k.filt('bandpass', k.burst('pink', t0, 0.0005, 0.03, SHOT.honk), g.honk * k.r(0.95, 1.05), 2.2);
  const body = k.sat(k.mix(fast, slow, honk), g.drive);
  // The weight: low noise, and a short low note under it. Kept short and rough: a long clean note here is a drum.
  const low = k.sat(k.mix(
    k.filt('lowpass', k.burst('brown', t0, 0.0015, g.thumpTau * 0.6, SHOT.low * g.sub * m.thump), 280),
    thump(k, t0, g.thump[0], g.thump[1], g.thumpTau * 0.35, SHOT.note * g.sub * m.thump)), g.drive);
  // Hot gas still hissing out after the body has gone.
  const hiss = k.filt('highpass', k.burst('white', t0, 0.0005, 0.03 + g.body * 0.4, SHOT.hiss * bright), 4500);
  const shot = k.mix(edge, k.gain(SHOT.bodyMix, body), k.gain(SHOT.lowMix, k.filt('highpass', low, 45)), hiss);

  if (own) {
    k.send(shot);
    k.send(k.pan(gunTail(k, t0, g, m), -0.8));
    k.send(k.pan(gunTail(k, t0, g, m), 0.8));
    // The action cycling next to the ear: the bolt back, then home.
    for (let i = 0; i < g.mech.length; i++) {
      const tm = t0 + g.mech[i] * k.r(0.95, 1.05), s = g.mechHz * (i ? 1 : 1.12), lv = g.mechVol * (i ? 1 : 0.7);
      const hit = k.mix(
        knock(k, tm, [[1900 * s, 0.006, 1], [3300 * s, 0.0045, 0.9], [5100 * s, 0.003, 0.6], [7400 * s, 0.002, 0.35], [760 * s, 0.008, 0.7]], lv * 0.3),
        thump(k, tm, 260 * s, 180 * s, 0.01, lv * 0.2));
      k.send(k.pan(hit, 0.25));
    }
    return;
  }
  const heard = k.mix(shot, gunTail(k, t0, g, m));
  const air = m.lp ? k.filt('lowpass', heard, m.lp) : heard;
  k.send(air);
  for (let i = 0; i < m.echoes; i++) k.send(k.tap(air, ECHO_AT[i] * k.r(0.8, 1.25), ECHO_LEVEL[i], ECHO_HZ[i]));
}

const GUN_NAMES = Object.create(null);
for (const cls of Object.keys(GUNS)) {
  const g = GUNS[cls];
  GUN_NAMES[cls] = {};
  for (const view of Object.keys(GUN_VIEWS)) {
    const m = GUN_VIEWS[view], own = view === 'own', name = 'gun_' + cls + '_' + view;
    GUN_NAMES[cls][view] = name;
    sound(name, {
      len: g.len * m.lenMul, takes: m.takes || g.takes, rate: m.rate, ch: m.ch, order: m.order + (cls === 'ar' ? 0 : 1),
      vol: g.vol, prio: own ? 9 : 7, group: own ? G_GUN_OWN : G_GUN_OTHER, poly: own ? 4 : 8,
      inner: GUN_INNER, fall: GUN_FALL, wet: 1, pv: 0.025, gv: 0.8,
    }, (k, t) => buildGun(k, t, g, m, own));
  }
}

// A suppressed shot: the can takes the blast's edge and most of its level. What is left is a dull cough of
// gas, the action working, and for a rifle round the bullet's own small crack. One sound, own and others'.
function buildSuppressed(k, t, g, supersonic) {
  const t0 = t + LEAD;
  k.send(k.sat(k.mix(
    thump(k, t0, 190 / (0.7 + 0.3 * g.sub), 70, 0.025 + 0.012 * g.sub, 0.9),
    puff(k, t0, 'pink', 'bandpass', 650, 0.7, 0.0008, 0.022 + 0.01 * g.sub, 4)), 1.1));
  k.send(puff(k, t0, 'pink', 'lowpass', 2000, -3, 0.0005, 0.012, 1.6));
  k.send(puff(k, t0 + 0.004, 'white', 'bandpass', 1300, 0.6, 0.002, 0.03, 0.5));
  for (const m of g.mech) k.send(clack(k, t0 + m, 0.35, 0.3 + 0.5 * g.mechVol));
  if (supersonic) k.send(puff(k, t0 + 0.002, 'white', 'highpass', 3200, -3, 0.0001, 0.0018, 1.1));
}
for (const cls of Object.keys(GUNS)) {
  const g = GUNS[cls];
  GUN_NAMES[cls].sup = 'gun_' + cls + '_sup';
  sound('gun_' + cls + '_sup', {
    len: 0.5, takes: 3, order: 47, vol: g.vol * 0.6, prio: 8, group: G_GUN_OTHER, poly: 6, inner: 3, max: 60,
    wet: 0.8, pv: 0.03, gv: 0.8,
  }, (k, t) => buildSuppressed(k, t, g, cls !== 'pistol' && cls !== 'smg'));
}

// A class this table does not have is played as the nearest one it does.
const GUN_NEAREST = [
  ['sniper', 'sniper'], ['bolt', 'sniper'], ['marksman', 'dmr'], ['dmr', 'dmr'], ['battle', 'dmr'], ['lmg', 'lmg'],
  ['machinegun', 'lmg'], ['mg', 'lmg'], ['shotgun', 'shotgun'], ['pump', 'shotgun'], ['smg', 'smg'], ['pdw', 'smg'],
  ['pistol', 'pistol'], ['revolver', 'pistol'], ['handgun', 'pistol'], ['sidearm', 'pistol'], ['rifle', 'ar'],
  ['carbine', 'ar'], ['assault', 'ar'],
];
const gunAlias = Object.create(null);
function gunClass(cls) {
  if (GUN_NAMES[cls]) return cls;
  if (gunAlias[cls]) return gunAlias[cls];
  const s = String(cls || '').toLowerCase();
  let to = 'ar';
  for (const [key, c] of GUN_NEAREST) if (s.indexOf(key) >= 0) { to = c; break; }
  gunAlias[cls] = to;
  return to;
}

// ---- weapon handling -------------------------------------------------------------------------------------------

const HANDLE = { prio: 6, group: G_HANDLE, poly: 5, near: true, wet: 0.4, pv: 0.025, gv: 1, order: 30, vol: 0.32 };

sound('mag_out', { ...HANDLE, len: 0.45, takes: 2 }, (k, t) => {
  // the catch, the magazine sliding down the well, the magazine coming free
  k.send(clack(k, t + 0.004, 0.2, 0.5));
  k.send(k.mix(
    rustle(k, t + 0.04, 0.1, 'pink', 1900, 1.5, 1.2, rough(k, 0.6, 0.5)),
    rustle(k, t + 0.04, 0.1, 'white', 3800, 2, 0.15, rough(k, 0.6, 0.5))));
  const tc = t + 0.15 + k.r(0, 0.01);
  k.send(clack(k, tc, 0.5, 1));
  k.send(gearTick(k, tc + 0.06, 0.2));
});

sound('mag_in', { ...HANDLE, len: 0.5, takes: 2, vol: 0.36 }, (k, t) => {
  // the magazine finding the well, then seated hard, then the catch
  const s = k.filt('bandpass', k.curve(k.noise('pink', t, 0.09), t, 0.09, 1.2, rough(k, 0.7, 0.5)), 1200, 1.5);
  k.fsweep(s, t, 1200, 2400, 0.09);
  k.send(s);
  const tc = t + 0.105 + k.r(0, 0.008);
  k.send(clack(k, tc, 0.9, 1));
  k.send(clack(k, tc + 0.014, 0.2, 0.5));
  k.send(gearTick(k, tc + 0.085, 0.15));
});

sound('bolt', { ...HANDLE, len: 0.7, takes: 2, vol: 0.4 }, (k, t) => {
  // the charging handle drawn back over its ratchety travel, its stop, then the bolt let go: it slams home,
  // the carrier lands behind it, and the buffer spring sings for a moment
  k.send(rustle(k, t, 0.13, 'pink', 2400, 2.5, 1.6, (x) => arch(x, 0.5) * (0.25 + 0.75 * Math.pow(Math.abs(Math.sin(x * 26)), 3))));
  k.send(clack(k, t + 0.13, 0.5, 0.6));
  const tc = t + 0.3 + k.r(0, 0.015);
  k.send(rustle(k, tc - 0.03, 0.03, 'pink', 3000, 2, 0.8, (x) => x * x));
  k.send(clack(k, tc, 1, 1));
  k.send(clack(k, tc + 0.045, 0.5, 0.6));
  k.send(k.ring(tc, [[1290, 0.05, 0.03], [1930, 0.04, 0.025], [2710, 0.03, 0.02]], 0.002));
});

sound('dry_fire', { ...HANDLE, len: 0.2, takes: 2, vol: 0.3 }, (k, t) => {
  // the hammer falling on nothing: small and dry, the spring behind it
  k.send(clack(k, t + LEAD, 0.15, 1));
  k.send(k.ring(t + LEAD, [[3100, 0.02, 0.02], [4700, 0.015, 0.015]], 0.001));
});

sound('ads_in', { ...HANDLE, len: 0.3, takes: 2, vol: 0.16, wet: 0.3 }, (k, t) => {
  // cloth as the arms come up, a sling swivel, the stock finding the shoulder
  k.send(rustle(k, t, 0.17, 'pink', 1900, 0.8, 1.2, rough(k, 0.8, 0.35)));
  k.send(rustle(k, t, 0.17, 'white', 5200, 0.8, 0.12, rough(k, 0.8, 0.35)));
  k.send(gearTick(k, t + 0.02, 0.12));
  k.send(thump(k, t + 0.12, 120, 95, 0.018, 0.12));
  k.send(puff(k, t + 0.12, 'pink', 'lowpass', 600, -3, 0.002, 0.014, 0.8));
});

sound('ads_out', { ...HANDLE, len: 0.26, takes: 2, vol: 0.14, wet: 0.3 }, (k, t) => {
  k.send(rustle(k, t, 0.14, 'pink', 1400, 0.8, 1.2, rough(k, 0.6, 0.35)));
  k.send(rustle(k, t, 0.14, 'white', 4400, 0.8, 0.1, rough(k, 0.6, 0.35)));
  k.send(gearTick(k, t + 0.1, 0.1));
});

sound('weapon_swap', { ...HANDLE, len: 0.75, takes: 2, vol: 0.3 }, (k, t) => {
  // one gun away on its sling, the other caught and settled in the hands
  const sw = k.filt('bandpass', k.curve(k.noise('pink', t, 0.26), t, 0.26, 1.4, rough(k, 0.7, 0.3)), 1500, 0.8);
  k.fsweep(sw, t, 1500, 2600, 0.26);
  k.send(sw);
  for (const dt of [0.08, 0.17, 0.26]) k.send(gearTick(k, t + dt * k.r(0.9, 1.1), 0.22));
  const tg = t + 0.34 + k.r(0, 0.02);
  k.send(puff(k, tg, 'pink', 'bandpass', 1300, 0.7, 0.003, 0.02, 1.4));
  k.send(thump(k, tg, 160, 120, 0.02, 0.25));
  k.send(clack(k, tg + 0.06, 0.4, 0.5));
  k.send(rustle(k, tg, 0.2, 'pink', 2100, 0.8, 0.6, rough(k, 0.5, 0.4)));
});

sound('light_click', { ...HANDLE, len: 0.12, vol: 0.3, pv: 0, gv: 0, wet: 0.3 }, (k, t) => {
  k.send(clack(k, t + LEAD, 0, 1));
  k.send(clack(k, t + 0.012, 0, 0.35));
});

// The steps of a reload, one sound each, for foley() at the animation's keyframes.
sound('mag_drop', { ...HANDLE, len: 0.6, takes: 3, vol: 0.26 }, (k, t) => {
  // an empty magazine hitting the floor: polymer and steel, one bounce, a short skid
  const t0 = t + LEAD, tb = t0 + k.r(0.07, 0.11);
  k.send(clack(k, t0, 0.6, 1));
  k.send(thump(k, t0, 260, 160, 0.012, 0.3));
  k.send(clack(k, tb, 0.3, 0.45));
  k.send(rustle(k, tb + 0.02, 0.12, 'pink', 2600, 1, 0.5, (x) => Math.pow(1 - x, 2)));
});
sound('pouch', { ...HANDLE, len: 0.5, takes: 3, vol: 0.2, wet: 0.3 }, (k, t) => {
  // a hand into a vest pouch: the flap's hook-and-loop torn open, cloth, the magazine drawn out
  const t0 = t + LEAD;
  k.send(k.filt('bandpass', k.grains(k.noise('white', t0, 0.12), t0, 0.12, 50, 1.4, 1.5), 3200, 0.9));
  k.send(rustle(k, t0, 0.12, 'pink', 2400, 1.2, 0.8, rough(k, 0.5, 0.6)));
  k.send(rustle(k, t0 + 0.14, 0.22, 'pink', 1600, 0.9, 0.9, rough(k, 0.8, 0.4)));
  k.send(gearTick(k, t0 + 0.3, 0.2));
});
sound('bolt_back', { ...HANDLE, len: 0.3, takes: 2, vol: 0.36 }, (k, t) => {
  // the charging handle drawn back over its ratchety travel, to its stop
  k.send(rustle(k, t, 0.13, 'pink', 2400, 2.5, 1.6, (x) => arch(x, 0.5) * (0.25 + 0.75 * Math.pow(Math.abs(Math.sin(x * 26)), 3))));
  k.send(clack(k, t + 0.13, 0.5, 0.6));
});
sound('bolt_release', { ...HANDLE, len: 0.36, takes: 2, vol: 0.4 }, (k, t) => {
  // the bolt let go: it slams home, the carrier lands behind it, the buffer spring sings a moment
  const tc = t + 0.03;
  k.send(rustle(k, tc - 0.03, 0.03, 'pink', 3000, 2, 0.8, (x) => x * x));
  k.send(clack(k, tc, 1, 1));
  k.send(clack(k, tc + 0.045, 0.5, 0.6));
  k.send(k.ring(tc, [[1290, 0.05, 0.03], [1930, 0.04, 0.025], [2710, 0.03, 0.02]], 0.002));
});
sound('slide_release', { ...HANDLE, len: 0.3, takes: 2, vol: 0.36 }, (k, t) => {
  // a pistol's slide let go: a short run forward and a hard, bright stop
  const tc = t + 0.022;
  k.send(rustle(k, t + LEAD, 0.02, 'pink', 3400, 2, 0.6, (x) => x));
  k.send(clack(k, tc, 0.7, 1));
  k.send(k.ring(tc, [[2100, 0.03, 0.03], [3300, 0.02, 0.02]], 0.001));
});
sound('cyl_open', { ...HANDLE, len: 0.3, takes: 2, vol: 0.3 }, (k, t) => {
  // a revolver's cylinder swung out: the latch, the crane turning, a ratchet's tick
  k.send(clack(k, t + LEAD, 0.2, 0.7));
  k.send(rustle(k, t + 0.02, 0.08, 'pink', 2800, 2, 0.5, (x) => arch(x, 1)));
  k.send(gearTick(k, t + 0.1, 0.4));
});
sound('cyl_close', { ...HANDLE, len: 0.3, takes: 2, vol: 0.34 }, (k, t) => {
  k.send(rustle(k, t + LEAD, 0.04, 'pink', 2600, 2, 0.5, (x) => x * x));
  k.send(clack(k, t + 0.045, 0.6, 1));
  k.send(gearTick(k, t + 0.07, 0.3));
});
sound('shell_in', { ...HANDLE, len: 0.28, takes: 3, vol: 0.3 }, (k, t) => {
  // a shell pushed into the tube: brass and plastic past the gate, the spring taking it
  k.send(rustle(k, t + LEAD, 0.05, 'pink', 1800, 1.5, 0.7, (x) => x));
  k.send(clack(k, t + 0.05, 0.4, 0.8));
  k.send(thump(k, t + 0.05, 300, 200, 0.01, 0.2));
});

// A shotgun's pump, back and forward: recordings only (foley() plays bolt_back and bolt_release without them).
sound('pump_back', { ...HANDLE, vol: 0.4 });
sound('pump_fwd', { ...HANDLE, vol: 0.42 });
sound('raise', { ...HANDLE, len: 0.4, takes: 2, vol: 0.18, wet: 0.3 }, (k, t) => {
  // the gun brought up: cloth, the sling's hardware, the stock finding the shoulder
  k.send(rustle(k, t, 0.22, 'pink', 1700, 0.8, 1.2, rough(k, 0.8, 0.35)));
  k.send(rustle(k, t, 0.22, 'white', 4800, 0.8, 0.1, rough(k, 0.8, 0.35)));
  k.send(gearTick(k, t + 0.05, 0.15));
  k.send(gearTick(k, t + 0.14, 0.1));
  k.send(thump(k, t + 0.2, 120, 95, 0.018, 0.12));
});
sound('lower', { ...HANDLE, len: 0.36, takes: 2, vol: 0.15, wet: 0.3 }, (k, t) => {
  k.send(rustle(k, t, 0.2, 'pink', 1300, 0.8, 1.2, rough(k, 0.6, 0.35)));
  k.send(rustle(k, t, 0.2, 'white', 4000, 0.8, 0.1, rough(k, 0.6, 0.35)));
  k.send(gearTick(k, t + 0.12, 0.14));
});

// A spent case on the floor: a small brass tube that rings high and bounces a few times, each bounce on
// another part of it. On steel the floor answers.
function shellTink(k, t, metal) {
  let tb = t + LEAD, gap = k.r(0.09, 0.14), lv = 1;
  const bounces = 3 + Math.floor(k.rnd() * 2);
  for (let i = 0; i < bounces; i++) {
    const b = (k.rnd() < 0.5 ? 3350 : 4100) * k.r(0.95, 1.05), ringT = metal ? 1.5 : 1;
    k.send(k.ring(tb, [[b, 0.012 * ringT, lv], [b * 1.52, 0.009 * ringT, lv * 0.7], [b * 2.26, 0.006 * ringT, lv * 0.45], [b * 2.93, 0.004 * ringT, lv * 0.25]], 0.0002));
    k.send(puff(k, tb, 'white', 'highpass', 4000, -3, 0.0002, 0.0008, lv * 1.5));
    if (metal) {
      const p = k.r(0.9, 1.15);
      k.send(knock(k, tb, [[1400 * p, 0.012, 1], [2300 * p, 0.01, 0.8], [3700 * p, 0.008, 0.6], [640 * p, 0.014, 0.5]], lv * 0.5));
    }
    tb += gap; gap *= 0.55; lv *= 0.6;
  }
}
const SHELL = { prio: 2, group: G_SHELL, poly: 3, wet: 0.8, pv: 0.06, gv: 2, order: 44, vol: 0.1, takes: 4 };
sound('shell_tink_concrete', { ...SHELL, len: 0.5 }, (k, t) => shellTink(k, t, false));
sound('shell_tink_metal', { ...SHELL, len: 0.62 }, (k, t) => shellTink(k, t, true));

// ---- bullet impacts --------------------------------------------------------------------------------------------

const IMPACT = { prio: 5, group: G_IMPACT, poly: 6, inner: IMPACT_INNER, max: IMPACT_MAX, wet: 1, pv: 0.08, gv: 1.5, order: 40, vol: IMPACT_VOL, takes: 3 };

sound('imp_concrete', { ...IMPACT, len: 0.45, takes: 4 }, (k, t) => {
  const t0 = t + LEAD, core = k.gain(1);
  k.gain(1.2, k.pulse(t0, 0.15)).connect(core);
  puff(k, t0, 'white', 'highpass', 1500, -3, 0.0002, 0.009, 2.5).connect(core);
  puff(k, t0, 'pink', 'bandpass', k.r(1500, 2200), 0.9, 0.0003, 0.022, 3).connect(core);
  thump(k, t0, 190, 110, 0.018, 0.3).connect(core);
  k.send(k.sat(core, 0.9));
  // what it knocked loose
  k.send(k.filt('bandpass', k.grains(k.noise('white', t0, 0.22), t0, 0.22, 10, 0.9, 2), 4200, 1.2));
  k.send(k.filt('bandpass', k.grains(k.noise('pink', t0, 0.2), t0, 0.2, 7, 1.2, 3), 1800, 1));
  for (let i = 0; i < 2; i++) k.send(knock(k, t0 + k.r(0.08, 0.26), [[k.r(3000, 6000), 0.002, 1]], 0.1));
});

sound('imp_metal', { ...IMPACT, len: 0.6, takes: 4, vol: IMPACT_VOL * 0.75 }, (k, t) => {
  // a round into thick steel (a container's wall, a beam, a door): a hard, dull knock and a short low ring.
  // The thin sheet that rang bright for a second was the harshest sound of a firefight, heard on every miss.
  const t0 = t + LEAD, b = k.r(480, 620), core = k.gain(1);
  k.gain(0.8, k.pulse(t0, 0.1)).connect(core);
  puff(k, t0, 'white', 'bandpass', k.r(2600, 3200), 0.8, 0.0001, 0.004, 3.5).connect(core);
  thump(k, t0, 230, 120, 0.02, 0.45).connect(core);
  k.send(k.filt('lowpass', k.sat(core, 0.8), 7000), 0.8);
  // the wall's own notes, gone in about a tenth of a second
  const ratios = [1, 1.47, 2.09, 2.76, 3.6], parts = [];
  for (let i = 0; i < ratios.length; i++) parts.push([b * ratios[i] * k.r(0.98, 1.02), 0.07 * Math.pow(0.75, i) * k.r(0.85, 1.15), 0.35 * Math.pow(0.85, i)]);
  k.send(k.ring(t0, parts, 0.0005));
  // a few short high notes: enough to say steel, none that rings
  const high = [];
  for (let i = 0; i < 6; i++) high.push([k.r(2000, 5000), k.r(0.006, 0.018), k.r(0.25, 0.6)]);
  k.send(k.modes(k.burst('white', t0, 0.0002, 0.003, 1), high, 30));
});

sound('imp_wood', { ...IMPACT, len: 0.34 }, (k, t) => {
  // spec 9.3: about 4 kHz for a quarter of a second: the fibres cracking and the splinters after them, the
  // board's own knock under it
  const t0 = t + LEAD;
  k.send(k.sat(k.mix(k.gain(1, k.pulse(t0, 0.12)), puff(k, t0, 'white', 'bandpass', 3600, 0.8, 0.0002, 0.012, 4)), 0.9));
  k.send(puff(k, t0, 'pink', 'bandpass', k.r(2600, 3600), 1.2, 0.001, 0.06, 5));
  k.send(knock(k, t0, [[k.r(280, 340), 0.014, 1], [k.r(600, 700), 0.010, 0.8], [1150, 0.006, 0.6], [2400, 0.004, 0.5]], 1.4));
  k.send(k.filt('bandpass', k.grains(k.noise('white', t0, 0.24), t0, 0.24, 14, 1.6, 2), 3400, 1.2));
});

sound('imp_dirt', { ...IMPACT, len: 0.45 }, (k, t) => {
  // the round burying itself, and the earth it throws up
  const t0 = t + LEAD;
  k.send(thump(k, t0, 120, 60, 0.03, 0.5));
  k.send(puff(k, t0, 'pink', 'lowpass', 900, -3, 0.001, 0.03, 4));
  k.send(rustle(k, t0, 0.24, 'pink', 1500, 0.7, 2.2, (x) => Math.min(1, x * 14) * Math.pow(1 - x, 2) * (1 - 0.5 * k.rnd())));
  k.send(k.filt('bandpass', k.grains(k.noise('white', t0 + 0.01, 0.2), t0 + 0.01, 0.2, 9, 0.8, 3), 2800, 0.8));
});

sound('imp_glass', { ...IMPACT, len: 0.85, inner: GLASS_INNER }, (k, t) => {
  // spec 9.3: about 7.5 kHz, 20 dB down after 0.3 s: the hole punched with a crack, the pane's many small
  // notes, chips falling
  const t0 = t + LEAD, parts = [];
  k.send(k.sat(k.mix(k.gain(0.8, k.pulse(t0, 0.08)), puff(k, t0, 'white', 'highpass', 3500, -3, 0.0001, 0.008, 4)), 0.9));
  for (let i = 0; i < 12; i++) parts.push([k.r(2800, 8500), k.r(0.01, 0.045), k.r(0.3, 1)]);
  k.send(k.modes(k.burst('white', t0, 0.0002, 0.003, 1), parts, 30));
  k.send(k.filt('highpass', k.grains(k.noise('white', t0, 0.6), t0, 0.6, 26, 1.6, 1.2), 4200));
});

// A body hit: the dull thud of it, and the slap of cloth and kit over that. Nothing wet.
function bodyThud(k, t, weight) {
  k.send(k.sat(k.mix(thump(k, t, 170, 75, 0.03 * weight, 0.5), puff(k, t, 'pink', 'bandpass', 520, 0.6, 0.0005, 0.02 * weight, 5)), 1));
  k.send(puff(k, t, 'pink', 'bandpass', 1800, 0.7, 0.001, 0.018, 5));
  k.send(rustle(k, t + 0.004, 0.12 * weight, 'pink', 2400, 0.8, 1.6, (x) => Math.pow(1 - x, 2) * (1 - 0.4 * k.rnd())));
}
sound('imp_body', { ...IMPACT, len: 0.4, vol: IMPACT_VOL * 1.2 }, (k, t) => bodyThud(k, t + LEAD, 1));

sound('ricochet', { ...IMPACT, len: 0.8, vol: IMPACT_VOL * 0.9, pv: 0.05 }, (k, t) => {
  // the hit, then the bent bullet tumbling away: a whine that falls and flutters
  const t0 = t + LEAD, f0 = k.r(3800, 5200), f1 = k.r(900, 1500), dur = k.r(0.35, 0.55);
  k.send(puff(k, t0, 'white', 'highpass', 2500, -3, 0.0002, 0.004, 2.5));
  k.send(k.gain(0.8, k.pulse(t0, 0.12)));
  const hiss = k.filt('bandpass', k.noise('white', t0, dur + 0.15), f0, 12);
  k.fsweep(hiss, t0, f0, f1, dur);
  const tone = k.osc('triangle', f0, t0, dur + 0.15);
  k.glide(tone.frequency, t0, f0, f1, dur);
  const wob = k.osc('sine', k.r(34, 48), t0, dur + 0.15);
  k.glide(wob.frequency, t0, wob.frequency.value, 16, dur);
  k.gain(f0 * 0.03, wob).connect(tone.frequency);
  const voice = k.env(k.mix(k.gain(5, hiss), k.gain(0.3, tone)), t0, 0.004, dur / 2.6, 1);
  const flutter = k.gain(0.6, voice);
  k.gain(0.4, wob).connect(flutter.gain);
  k.send(flutter);
});

sound('near_miss', { ...IMPACT, len: 0.45, vol: 0.5, prio: 7, group: 0, poly: 0, inner: 2, fall: 12 }, (k, t) => {
  // a supersonic bullet passing: its crack, the crack again off the ground, the air closing behind it
  const t0 = t + LEAD;
  const crack = k.sat(k.mix(k.gain(1.4, k.pulse(t0, 0.12)), puff(k, t0, 'white', 'highpass', 3500, -3, 0.0001, 0.0025, 4)), 0.9);
  k.send(crack);
  k.send(k.tap(crack, k.r(0.004, 0.008), 0.3, 6000));
  const wz = k.filt('bandpass', k.curve(k.noise('white', t0, 0.2), t0 + 0.003, 0.19, 1.6, (x) => Math.min(1, x * 20) * Math.pow(1 - x, 2.5)), 5200, 5);
  k.fsweep(wz, t0, k.r(4600, 5600), k.r(1400, 1900), 0.15);
  k.send(wz);
});

sound('whiz', { ...IMPACT, len: 0.4, vol: 0.35, prio: 6, group: 0, poly: 0, inner: 2, fall: 12 }, (k, t) => {
  // a slower bullet going by: no crack, a short buzz that drops as it passes
  const f0 = k.r(3200, 4200), f1 = k.r(1100, 1500);
  const wz = k.filt('bandpass', k.curve(k.noise('white', t, 0.3), t + LEAD, 0.28, 3, (x) => arch(Math.pow(x, 0.7), 1.5)), f0, 6);
  k.fsweep(wz, t, f0, f1, 0.24);
  k.send(wz);
  const tone = k.osc('triangle', f0, t, 0.3);
  k.glide(tone.frequency, t, f0 * 0.5, f1 * 0.5, 0.24);
  k.send(k.curve(tone, t + LEAD, 0.28, 0.12, (x) => arch(Math.pow(x, 0.7), 1.5)));
});

sound('glass_break', { ...IMPACT, len: 1.1, vol: 0.5, prio: 5, inner: GLASS_INNER, max: GLASS_MAX, pv: 0.06 }, (k, t) => {
  // the pane giving way, then its pieces ringing as they fall and land
  const t0 = t + LEAD;
  k.send(k.sat(k.mix(puff(k, t0, 'white', 'highpass', 2500, -3, 0.0002, 0.02, 4), k.gain(1, k.pulse(t0, 0.2))), 0.9));
  k.send(k.filt('highpass', k.grains(k.noise('white', t0, 0.8), t0, 0.8, 46, 1.6, 2), 4000));
  const parts = [];
  for (let i = 0; i < 26; i++) parts.push([k.r(2600, 9000), k.r(0.006, 0.03), k.r(0.1, 0.4), Math.pow(k.rnd(), 1.5) * 0.6]);
  for (const p of parts) k.send(k.ring(t0 + p[3], [[p[0], p[1], p[2]], [p[0] * 1.53, p[1] * 0.7, p[2] * 0.5]], 0.0002));
});

sound('glass_tinkle', { ...IMPACT, len: 0.36, vol: 0.2, prio: 2, inner: GLASS_INNER, max: GLASS_MAX, pv: 0.09 }, (k, t) => {
  const n = 3 + Math.floor(k.rnd() * 3);
  for (let i = 0; i < n; i++) {
    const f = k.r(3000, 8500), ti = t + LEAD + Math.pow(k.rnd(), 1.4) * 0.18;
    k.send(k.ring(ti, [[f, k.r(0.008, 0.03), 0.5], [f * 1.53, 0.008, 0.25]], 0.0002));
    k.send(puff(k, ti, 'white', 'highpass', 5000, -3, 0.0002, 0.001, 0.8));
  }
});

sound('melee_swing', { ...HANDLE, len: 0.3, takes: 2, vol: 0.25, pv: 0.06 }, (k, t) => {
  const sw = k.filt('bandpass', k.curve(k.noise('pink', t, 0.24), t, 0.24, 3, (x) => arch(Math.pow(x, 0.8), 1.6)), 500, 1.1);
  k.fsweep(sw, t, 500, 1500, 0.13);
  k.send(sw);
  k.send(rustle(k, t + 0.02, 0.2, 'white', 3600, 0.8, 0.3, rough(k, 1, 0.3)));
});

sound('melee_hit', { ...IMPACT, len: 0.35, takes: 2, vol: 0.5, inner: NEAR_INNER, max: NEAR_MAX }, (k, t) => {
  bodyThud(k, t + LEAD, 1.3);
  k.send(gearTick(k, t + 0.02, 0.15));
});

// ---- movement --------------------------------------------------------------------------------------------------

// A step is the heel, then the ball of the foot. gap: seconds between them. hard: how hard the boot comes
// down. bright: a faster foot rings the ground higher. scuff: how much the sole drags. atk: a careful foot
// lands slower.
const GAITS = {
  walk:   { gap: 0.06, hard: 0.8, bright: 1.0, scuff: 0.3, atk: 0.0008 },
  run:    { gap: 0.035, hard: 1.0, bright: 1.22, scuff: 0.6, atk: 0.0005 },
  crouch: { gap: 0.100, hard: 0.5, bright: 0.8, scuff: 0.15, atk: 0.003 },
};

// What each ground answers with. amp: this contact's weight. br: brightness. toe: the second, lighter contact.
const GROUNDS = {
  concrete(k, t, amp, br, toe, g) {
    // the sole coming down flat and dull, and the grit under it grinding for a tenth of a second
    if (!toe) k.send(thump(k, t, 115, 80, 0.014, 0.1 * amp));
    k.send(k.filt('highpass', puff(k, t, 'pink', 'lowpass', (toe ? 2000 : 1200) * br * k.r(0.9, 1.1), -3, g.atk, toe ? 0.012 : 0.015, 3 * amp), 160));
    k.send(puff(k, t, 'white', 'highpass', 2600 * br, -3, g.atk, 0.005, 0.4 * amp));
    const len = 0.09 + 0.1 * g.scuff;
    k.send(k.filt('bandpass', k.curve(k.grains(k.noise('white', t, len), t, len, 18, 1, 3, true), t, len, (2 + 2 * g.scuff) * amp, (x) => Math.pow(1 - x, 1.5)), 3800 * br, 0.8));
  },
  metal(k, t, amp, br, toe, g) {
    // a container floor: sheet steel has too many notes to hear one, so its answer is noise with a colour: a
    // low boom under the heel, a higher clank under the toe, with a hint of the sheet's own note
    const body = k.burst('pink', t, g.atk, toe ? 0.026 : 0.05, 1);
    const bands = toe ? [[1150, 5, 1], [2300, 6, 0.8], [3600, 6, 0.5]] : [[210, 4, 1.3], [420, 5, 1.2], [760, 6, 1], [1300, 6, 0.8], [2400, 6, 0.5]];
    for (const [hz, q, lv] of bands) k.send(k.filt('bandpass', body, hz * br * k.r(0.93, 1.07), q), 3 * lv * amp);
    k.send(knock(k, t, [[k.r(500, 560), 0.03, 0.5], [k.r(830, 900), 0.02, 0.4]], 0.2 * amp));
    k.send(puff(k, t, 'white', 'highpass', 2500 * br, -3, g.atk, 0.004, 0.8 * amp));
  },
  wood(k, t, amp, br, toe, g) {
    const up = toe ? 1.4 : 1;
    k.send(knock(k, t, [[k.r(165, 195) * up, 0.016, 1], [k.r(380, 440) * up, 0.012, 0.7], [k.r(820, 900) * br, 0.006, 0.35]], (toe ? 0.6 : 1) * amp));
    if (!toe) k.send(thump(k, t, 100, 75, 0.016, 0.2 * amp));
    k.send(puff(k, t, 'pink', 'bandpass', 1500 * br, 0.8, g.atk, 0.005, 3 * amp));
  },
  dirt(k, t, amp, br, toe, g) {
    if (!toe) k.send(thump(k, t, 90, 60, 0.02, 0.3 * amp));
    k.send(puff(k, t, 'pink', 'bandpass', 480 * br, 0.6, g.atk * 2, toe ? 0.018 : 0.026, 6 * amp));
    k.send(k.filt('bandpass', k.grains(k.noise('white', t, 0.07), t, 0.07, 7, 2.2 * amp, 3), 1900 * br, 0.8));
  },
  gravel(k, t, amp, br, toe) {
    if (!toe) k.send(thump(k, t, 95, 65, 0.016, 0.4 * amp));
    const dur = toe ? 0.09 : 0.12;
    k.send(k.filt('bandpass', k.grains(k.noise('white', t, dur), t, dur, toe ? 9 : 14, 3 * amp, 2.5), 2500 * br, 0.7));
    k.send(k.filt('bandpass', k.grains(k.noise('pink', t, 0.11), t, 0.11, 8, 4 * amp, 4), 1100 * br, 0.9));
  },
  water(k, t, amp, br, toe) {
    // a puddle: the slap, the spray, a drop or two closing after
    if (!toe) k.send(thump(k, t, 100, 70, 0.016, 0.5 * amp));
    k.send(puff(k, t, 'white', 'bandpass', 1400 * br, 0.7, 0.001, 0.012, 3 * amp));
    k.send(rustle(k, t, 0.2, 'white', 2600 * br, 0.8, 1.5 * amp, (x) => Math.min(1, x * 10) * Math.pow(1 - x, 1.6) * (1 - 0.6 * k.rnd())));
    if (toe) {
      for (let i = 0; i < 2; i++) {
        const f = k.r(700, 1500), td = t + k.r(0.03, 0.14), o = k.osc('sine', f, td, 0.08);
        k.glide(o.frequency, td, f, f * 1.7, 0.03);
        k.send(k.env(o, td, 0.002, 0.009, 0.3 * amp));
      }
    }
  },
};

function buildStep(k, t, ground, g) {
  ground(k, t + LEAD, g.hard, g.bright, false, g);
  ground(k, t + LEAD + g.gap * k.r(0.85, 1.15), g.hard * 0.6, g.bright * 1.15, true, g);
}

const STEP = { prio: 3, group: G_STEP, poly: 8, inner: STEP_INNER, max: STEP_MAX, near: true, wet: 0.45, pv: 0.06, gv: 2, order: 35, takes: 5 };
const STEP_LEN = { concrete: 0.3, metal: 0.42, wood: 0.34, dirt: 0.36, gravel: 0.36, water: 0.42 };
const STEP_NAMES = Object.create(null);
for (const surface of Object.keys(GROUNDS)) {
  STEP_NAMES[surface] = {};
  for (const gait of Object.keys(GAITS)) {
    const name = 'step_' + surface + '_' + gait;
    STEP_NAMES[surface][gait] = name;
    sound(name, { ...STEP, len: STEP_LEN[surface] + GAITS[gait].gap, vol: STEP_VOL[gait], order: surface === 'concrete' ? 34 : 36 },
      (k, t) => buildStep(k, t, GROUNDS[surface], GAITS[gait]));
  }
}

// The sole dragging: a push-off, a turn on the spot, a crawl.
function scuff(k, t, level) {
  k.send(puff(k, t, 'pink', 'bandpass', 1200, 0.9, 0.012, 0.03, 2 * level));
  k.send(k.filt('bandpass', k.curve(k.grains(k.noise('white', t, 0.18), t, 0.18, 30, 1, 4, true), t, 0.18, 2.4 * level, rough(k, 0.6, 0.3)), 2600, 0.8));
}
// Two boots coming down, one just after the other.
function boots(k, t, weight) {
  for (const dt of [0, k.r(0.02, 0.035)]) {
    k.send(k.sat(k.mix(thump(k, t + dt, 110, 48 + 22 / weight, 0.028 * weight, 0.7), puff(k, t + dt, 'pink', 'lowpass', 1200, -3, 0.001, 0.02 * weight, 5)), 0.8 * weight));
    k.send(puff(k, t + dt, 'white', 'highpass', 2500, -3, 0.0006, 0.006, 1.2));
  }
}

sound('scuff', { ...STEP, len: 0.26, takes: 3, vol: SCUFF_VOL }, (k, t) => scuff(k, t + LEAD, 1));

sound('jump', { ...STEP, len: 0.36, takes: 2, vol: SCUFF_VOL * 1.3 }, (k, t) => {
  scuff(k, t + LEAD, 1);
  k.send(rustle(k, t + 0.03, 0.22, 'pink', 2300, 0.7, 0.9, rough(k, 0.7, 0.35)));
  k.send(gearTick(k, t + k.r(0.04, 0.07), 0.14));
  k.send(gearTick(k, t + k.r(0.1, 0.14), 0.1));
});

sound('land_soft', { ...STEP, len: 0.42, takes: 3, vol: LAND_VOL * 0.7 }, (k, t) => {
  boots(k, t + LEAD, 1);
  k.send(rustle(k, t + 0.02, 0.2, 'pink', 2000, 0.7, 0.6, rough(k, 0.5, 0.4)));
  k.send(gearTick(k, t + k.r(0.035, 0.06), 0.13));
});

sound('land_hard', { ...STEP, len: 0.65, takes: 3, vol: LAND_VOL }, (k, t) => {
  boots(k, t + LEAD, 1.9);
  k.send(rustle(k, t + 0.02, 0.3, 'pink', 1800, 0.7, 0.9, rough(k, 0.5, 0.4)));
  for (let i = 0; i < 5; i++) k.send(gearTick(k, t + k.r(0.03, 0.22), k.r(0.1, 0.3)));
});

sound('hand_touch', { ...STEP, len: 0.2, takes: 3, vol: 0.12 }, (k, t) => {
  // a gloved hand planted on something to get over it
  k.send(puff(k, t + LEAD, 'pink', 'lowpass', 1300, -3, 0.001, 0.012, 3));
  k.send(thump(k, t + LEAD, 180, 130, 0.012, 0.2));
  k.send(rustle(k, t + 0.01, 0.1, 'pink', 2200, 0.8, 0.5, rough(k, 0.5, 0.4)));
});

sound('gear_rattle', { ...STEP, len: 0.34, takes: 4, vol: 0.1 }, (k, t) => {
  k.send(rustle(k, t, 0.14, 'pink', 2100, 0.7, 1, rough(k, 0.8, 0.4)));
  const n = 2 + Math.floor(k.rnd() * 2);
  for (let i = 0; i < n; i++) k.send(gearTick(k, t + k.r(0.01, 0.16), k.r(0.15, 0.35)));
});

sound('slide', { ...STEP, len: 1.25, takes: 3, vol: SLIDE_VOL, pv: 0.02, poly: 0, group: 0 }, (k, t) => {
  // spec 8.6: in fast, held for half a second, then dying, high-passed at 70 Hz
  const shape = (x) => {
    const s = x * 1.25;
    return Math.min(s / 0.035, 1) * (s < 0.55 ? 1 : Math.exp(-(s - 0.55) / 0.26)) * Math.min((1.25 - s) / 0.08, 1) * (1 - 0.35 * k.rnd());
  };
  const grit = k.mix(
    k.filt('bandpass', k.curve(k.noise('pink', t, 1.25), t, 1.25, 1.2, shape), 900, 0.6),
    k.filt('bandpass', k.curve(k.grains(k.noise('white', t, 1.25), t, 1.25, 170, 1, 5, true), t, 1.25, 4, shape), 2400, 0.7),
    k.filt('bandpass', k.curve(k.grains(k.noise('pink', t, 1.25), t, 1.25, 90, 1, 9, true), t, 1.25, 5, shape), 800, 0.7),
    k.filt('lowpass', k.curve(k.noise('brown', t, 1.25), t, 1.25, 0.8, shape), 260));
  k.send(k.filt('highpass', grit, 70));
});

// Cloth and kit on a moving body, as a bed whose level the game sets from speed: rustles that come and go,
// a buckle now and then. Nothing in it is regular, so it does not fight the footsteps' own rhythm.
sound('gear', { len: 4, loop: true, order: 37, vol: 0.16, peak: 0.6, wet: 0.3, prio: 5 }, (k, t) => {
  const bumps = [];
  for (let i = 0; i < 11; i++) bumps.push([k.rnd(), k.r(0.012, 0.03), k.r(0.5, 1)]);
  const swells = (x) => {
    let v = 0.12;
    for (const b of bumps) { let d = Math.abs(x - b[0]); if (d > 0.5) d = 1 - d; v += b[2] * Math.exp(-(d * d) / (b[1] * b[1])); }
    return v;
  };
  for (const [color, hz, q, lv] of [['pink', 2100, 0.7, 1], ['white', 4800, 0.8, 0.14], ['pink', 700, 0.8, 0.5]]) {
    const g = k.gain(0, k.bed(color));
    k.cycle(g.gain, 512, (x) => lv * swells(x));
    k.send(k.filt('bandpass', g, hz, q));
  }
  for (let i = 0; i < 6; i++) k.send(gearTick(k, t + k.r(0.1, 3.7), k.r(0.04, 0.1)));
});

// ---- the player's own state ------------------------------------------------------------------------------------

sound('hit', { len: 1.2, takes: 2, ch: 2, order: 38, vol: 0.7, prio: 9, wet: 0, pv: 0.03, gv: 0.5 }, (k, t) => {
  // a round stopping in the vest: the thud, and the ear ringing after it
  const t0 = t + LEAD;
  k.send(k.sat(k.mix(thump(k, t0, 130, 55, 0.05, 0.9), puff(k, t0, 'pink', 'lowpass', 700, -3, 0.0008, 0.03, 3.5)), 1.1));
  k.send(puff(k, t0, 'white', 'bandpass', 1800, 0.8, 0.0004, 0.01, 2.5));
  const f = k.r(3500, 4300);
  k.send(k.pan(k.ring(t0, [[f, 0.3, 0.18], [f / 2.02, 0.2, 0.04]], 0.03), -0.35));
  k.send(k.pan(k.ring(t0, [[f * 1.011, 0.3, 0.18]], 0.03), 0.35));
});

sound('heartbeat', { len: 0.9, loop: true, rate: RATE_LOW, order: 58, vol: 0.5, peak: 0.8, wet: 0, prio: 8 }, (k, t) => {
  // two beats in the ear, soft-edged; saturated so that small speakers, which have no 60 Hz, still carry them
  const beat = (tb, hz, tau, lv) => k.sat(k.mix(
    thump(k, tb, hz, hz * 0.7, tau, lv, 0.012),
    thump(k, tb, hz * 2, hz * 1.4, tau * 0.8, lv * 0.5, 0.012),
    puff(k, tb, 'pink', 'lowpass', 300, -3, 0.012, tau * 0.7, lv * 2)), 1.8);
  k.send(beat(t + 0.02, 62, 0.05, 1));
  k.send(beat(t + 0.3, 78, 0.035, 0.7));
});

sound('death', { len: DEATH_FALL_SECONDS + 1.4, ch: 2, order: 42, vol: 0.7, prio: 10, wet: 0, pv: 0, gv: 0 }, (k, t) => {
  // the hit that ends it, the world going dull, and after the fall the camera meeting the ground
  const t0 = t + LEAD;
  k.send(k.sat(k.mix(thump(k, t0, 140, 45, 0.08, 1), puff(k, t0, 'pink', 'lowpass', 800, -3, 0.0008, 0.04, 4)), 1.3));
  k.send(puff(k, t0, 'white', 'bandpass', 1700, 0.8, 0.0004, 0.012, 2.4));
  const f = k.r(3300, 3900);
  k.send(k.pan(k.ring(t0, [[f, 0.5, 0.11]], 0.04), -0.4));
  k.send(k.pan(k.ring(t0, [[f * 1.013, 0.5, 0.11]], 0.04), 0.4));
  for (const p of [-0.7, 0.7]) {
    const dull = k.filt('lowpass', k.burst('pink', t0, 0.05, 0.45, 0.8), 3000);
    k.fsweep(dull, t0, 3000, 200, 1.0);
    k.send(k.pan(dull, p));
  }
  k.send(k.env(k.osc('sine', 55, t0, 2.2), t0, 0.1, 0.5, 0.2));
  const tg = t + DEATH_FALL_SECONDS;
  k.send(k.sat(k.mix(thump(k, tg, 95, 45, 0.07, 1), puff(k, tg, 'pink', 'lowpass', 800, -3, 0.001, 0.03, 3)), 1));
  k.send(knock(k, tg + 0.004, [[900, 0.008, 1], [1900, 0.006, 0.8], [3300, 0.004, 0.5]], 0.5));
  for (let i = 0; i < 4; i++) k.send(k.pan(gearTick(k, tg + k.r(0.03, 0.2), k.r(0.12, 0.3)), k.r(-0.5, 0.5)));
  k.send(rustle(k, tg + 0.08, 0.26, 'pink', 800, 0.8, 0.8, rough(k, 0.5, 0.5)));
});

sound('respawn_drop', { len: DROP_SECONDS + 0.6, ch: 2, order: 10, vol: 0.5, prio: 10, wet: 0, pv: 0, gv: 0 }, (k, t) => {
  // the fall from above: air rushing harder and higher until the boots meet the ground
  const tl = t + DROP_SECONDS, cut = DROP_SECONDS + 0.05;
  for (const p of [-0.75, 0.75]) {
    const turb = k.wander(9);
    const rush = (x) => { const s = Math.min(1, x * cut / DROP_SECONDS); return x * cut > DROP_SECONDS ? 0 : (0.04 + 0.96 * Math.pow(s, 1.8)) * (0.8 + 0.2 * turb(s)); };
    const wind = k.filt('bandpass', k.curve(k.noise('pink', t, cut), t, cut, 3, rush), 380, 0.9);
    k.fsweep(wind, t, 380, 1900, DROP_SECONDS);
    k.send(k.pan(wind, p));
    k.send(k.pan(k.filt('highpass', k.curve(k.noise('white', t, cut), t, cut, 0.4, (x) => Math.pow(rush(x), 1.5)), 3000), p));
  }
  k.send(k.filt('lowpass', k.curve(k.noise('brown', t, cut), t, cut, 0.8, (x) => (x * cut > DROP_SECONDS ? 0 : Math.pow(x * cut / DROP_SECONDS, 1.4))), 180));
  boots(k, tl, 1.1);
  k.send(rustle(k, tl + 0.02, 0.25, 'pink', 2000, 0.7, 0.5, rough(k, 0.5, 0.4)));
  k.send(k.pan(gearTick(k, tl + 0.05, 0.14), 0.3));
  k.send(k.pan(gearTick(k, tl + 0.11, 0.09), -0.3));
});

// No static anywhere (the user's word: annoying): the feed-lost interference, the monitor's hiss, the radio's
// squelch and the camera switch's breath of static are gone, and so are the noise beds earshot heard as static.

// ---- interface -------------------------------------------------------------------------------------------------

const UI = { bus: 'ui', prio: 10, wet: 0, pv: 0, gv: 0, order: 0 };

// A short clean tone that slides from hz0 to hz1.
function blip(k, t, type, hz0, hz1, a, tau, level) {
  const o = k.osc(type, hz0, t, a + tau * 7);
  if (hz1 !== hz0) k.glide(o.frequency, t, hz0, hz1, tau * 2);
  return k.env(o, t, a, tau, level);
}

sound('ui_hover', { ...UI, len: 0.07, vol: 0.12 }, (k, t) => {
  k.send(blip(k, t + LEAD, 'sine', 2400, 2100, 0.001, 0.008, 0.5));
  k.send(puff(k, t + LEAD, 'white', 'highpass', 5000, -3, 0.0003, 0.002, 0.5));
});

sound('ui_click', { ...UI, len: 0.12, vol: 0.25 }, (k, t) => {
  k.send(puff(k, t + LEAD, 'white', 'highpass', 2800, -3, 0.0002, 0.003, 1.6));
  k.send(blip(k, t + LEAD, 'sine', 1500, 1150, 0.0008, 0.014, 0.7));
  k.send(blip(k, t + LEAD, 'sine', 380, 380, 0.001, 0.012, 0.4));
});

sound('ui_back', { ...UI, len: 0.18, vol: 0.25 }, (k, t) => {
  k.send(blip(k, t + LEAD, 'sine', 880, 560, 0.001, 0.03, 0.7));
  k.send(puff(k, t + LEAD, 'white', 'highpass', 2500, -3, 0.0002, 0.003, 0.8));
});

sound('ui_whoosh', { ...UI, len: 0.42, takes: 2, ch: 2, vol: 0.2 }, (k, t) => {
  // a soft swipe of air from one side to the other, for a panel coming in
  for (const p of [-0.5, 0.5]) {
    const sw = k.filt('bandpass', k.curve(k.noise('pink', t, 0.36), t + LEAD + (p > 0 ? 0.03 : 0), 0.33, 1.6, (x) => arch(Math.pow(x, 0.75), 1.8)), 650, 1.1);
    k.fsweep(sw, t, 650, 2500, 0.22);
    k.send(k.pan(sw, p));
  }
});

sound('ui_intro_hit', { ...UI, len: 3.2, ch: 2, vol: 0.55 }, (k, t) => {
  // the title's hit: a deep drop under a body of low noise, and a dark ring that dies slowly
  const t0 = t + LEAD;
  k.send(k.sat(thump(k, t0, 72, 36, 0.35, 1), 1.2));
  for (const p of [-0.6, 0.6]) {
    k.send(k.pan(puff(k, t0 + (p > 0 ? 0.004 : 0), 'brown', 'lowpass', 420, -3, 0.002, 0.25, 3), p));
    k.send(k.pan(puff(k, t0, 'pink', 'bandpass', 1300, 0.8, 0.0005, 0.05, 1.5), p));
  }
  k.send(k.ring(t0, [[110, 0.9, 0.1], [164.8, 0.7, 0.07], [220.5, 0.6, 0.05], [331, 0.45, 0.03], [497, 0.3, 0.015]], 0.004));
});

sound('ui_intro_swell', { ...UI, len: 3.4, ch: 2, vol: 0.4 }, (k, t) => {
  // a dark swell that builds to a stop: air rising in level and pitch over a low drone
  const dur = 3.2, shape = (x) => Math.pow(x, 2.4) * Math.min(1, (1 - x) * 40);
  for (const p of [-0.7, 0.7]) {
    const air = k.filt('bandpass', k.curve(k.noise('pink', t, dur), t + LEAD, dur, 1.4, shape), 300, 0.9);
    k.fsweep(air, t, 300, 2400, dur);
    k.send(k.pan(air, p));
  }
  const drone = k.filt('lowpass', k.mix(k.osc('sawtooth', 55, t, dur), k.gain(0.6, k.osc('sawtooth', 55.4, t, dur))), 200);
  k.fsweep(drone, t, 200, 900, dur);
  k.send(k.curve(drone, t + LEAD, dur, 0.5, (x) => Math.pow(x, 1.8) * Math.min(1, (1 - x) * 40)));
});

sound('ui_deploy', { ...UI, len: 0.7, vol: 0.4 }, (k, t) => {
  // "go": two rising tones through a radio's small speaker, a weight under the second
  const voice = k.filt('lowpass', k.mix(
    k.curve(k.osc('triangle', 620, t, 0.08), t + LEAD, 0.075, 0.6, (x) => Math.min(1, x * 12) * Math.min(1, (1 - x) * 8)),
    k.env(k.osc('triangle', 930, t + 0.085, 0.5), t + 0.085, 0.004, 0.07, 0.7)), 3000);
  k.send(voice);
  k.send(k.sat(thump(k, t + 0.085, 120, 70, 0.07, 0.5), 1));
  const air = k.filt('bandpass', k.curve(k.noise('pink', t, 0.09), t + LEAD, 0.088, 0.9, (x) => x * x), 1200, 1);
  k.fsweep(air, t, 1200, 4000, 0.09);
  k.send(air);
  k.send(k.ring(t + 0.085, [[1860, 0.12, 0.1], [2790, 0.09, 0.06]], 0.002));
});

sound('ui_error', { ...UI, len: 0.3, vol: 0.3 }, (k, t) => {
  // refused: two short flat buzzes
  const buzz = k.filt('highpass', k.filt('lowpass', k.mix(k.osc('sawtooth', 196, t, 0.3), k.gain(0.5, k.osc('square', 147, t, 0.3))), 2600), 380);
  const gate = (x) => Math.min(1, x * 20) * Math.min(1, (1 - x) * 14);
  k.send(k.curve(buzz, t + LEAD, 0.07, 0.6, gate));
  k.send(k.curve(buzz, t + 0.11, 0.08, 0.6, gate));
});

// The hit is immediate. The medal rings after the crack, with the high partials arriving in two waves.
function killImpact(k, t, head) {
  const body = k.mix(
    thump(k, t, 168, 65, .078, .77, .009),
    puff(k, t, 'pink', 'bandpass', 570, .7, .007, .05, 5.4),
    puff(k, t, 'white', 'highpass', 3100, -3, .004, .021, 1.3),
    puff(k, t + .018, 'white', 'bandpass', 6800, .6, .026, .025, 2.65),
    k.ring(t, [[290, .038, .32], [570, .042, .26], [1180, .032, .2]], .003));
  if (!head) { k.send(k.sat(body, 1.65)); return; }
  const snap = k.mix(body,
    k.ring(t + .018, [[756, .035, .36], [1290, .035, .25]], .026),
    puff(k, t + .038, 'white', 'bandpass', 3900, 1.1, .004, .02, 1));
  k.send(k.sat(snap, 1.52));
  k.send(k.ring(t + .018, [[2220, .17, .073]], .026));
}

const IMPACT_CUE = { ...UI, len: .47, vol: .64, group: G_KILL, poly: 1 };
sound('kill_confirm', IMPACT_CUE, (k, t) => killImpact(k, t + LEAD, false));
sound('headshot', { ...IMPACT_CUE, len: .65, vol: .85 }, (k, t) => killImpact(k, t + LEAD, true));

sound('kill_medal', { ...UI, len: .55, vol: .287, group: G_MEDAL, poly: 1 }, (k, t) => {
  const at = t + LEAD;
  k.send(puff(k, at, 'white', 'bandpass', 3900, 2, .032, .011, .72));
  k.send(puff(k, at + .026, 'white', 'bandpass', 10240, 4, .009, .012, 1.8));
  k.send(thump(k, at + .032, 158, 54, .029, .83, .009));
  k.send(k.ring(at + .034, [[11810, .017, .095], [6960, .029, .094]], .016));
  k.send(k.ring(at + .055, [[3192, .077, .16]], .054));
  k.send(k.ring(at + .073, [[6890, .01, .172]], .04));
  k.send(k.ring(at + .116, [[5360, .013, .066]], .021));
  k.send(k.ring(at + .139, [[5286, .023, .051]], .015));
  k.send(k.ring(at + .124, [[11813, .022, .128]], .029));
});

sound('round_start', { ...UI, len: 1.3, ch: 2, vol: 0.45 }, (k, t) => {
  // air drawn in, then a weight and a horn-like fifth
  for (const p of [-0.6, 0.6]) {
    const air = k.filt('bandpass', k.curve(k.noise('pink', t, 0.47), t + LEAD, 0.46, 1.4, (x) => Math.pow(x, 2.2) * Math.min(1, (1 - x) * 30)), 500, 1);
    k.fsweep(air, t, 500, 3000, 0.45);
    k.send(k.pan(air, p));
  }
  const th = t + 0.45;
  k.send(k.sat(thump(k, th, 96, 55, 0.16, 0.35), 1.2));
  const horn = k.filt('lowpass', k.mix(k.osc('sawtooth', 220, th, 0.9), k.gain(0.7, k.osc('sawtooth', 330.4, th, 0.9)), k.gain(0.3, k.osc('sawtooth', 110, th, 0.9))), 2800);
  k.fsweep(horn, th, 2800, 700, 0.6);
  k.send(k.env(horn, th, 0.012, 0.2, 0.5));
  k.send(k.ring(th, [[1760, 0.16, 0.06], [2640, 0.12, 0.04]], 0.003));
});

sound('round_end', { ...UI, len: 1.5, ch: 2, vol: 0.45 }, (k, t) => {
  // three notes going down, the last with a weight under it, and air falling away
  const notes = [[0, 660], [0.14, 554], [0.28, 440]];
  for (const [at, hz] of notes) {
    const v = k.filt('lowpass', k.mix(k.osc('triangle', hz, t + at, 0.8), k.gain(0.3, k.osc('sine', hz * 2.005, t + at, 0.8))), 2500);
    k.send(k.env(v, t + at + LEAD, 0.004, at === 0.28 ? 0.22 : 0.08, 0.5));
  }
  k.send(k.sat(thump(k, t + 0.28, 92, 55, 0.18, 0.4), 1.1));
  for (const p of [-0.6, 0.6]) {
    const air = k.filt('lowpass', k.burst('pink', t + 0.28, 0.02, 0.32, 0.8), 1500);
    k.fsweep(air, t + 0.28, 1500, 300, 0.8);
    k.send(k.pan(air, p));
  }
});

// ---- the bomb mode ----
// The charge's beep: two close tones off a small hard buzzer, the case ringing with them.
sound('bomb_beep', { prio: 8, inner: 5, max: 70, wet: 0.8, pv: 0, gv: 0, order: 41, vol: 0.5, len: 0.22 }, (k, t) => {
  const o = k.mix(k.osc('square', 2960, t, 0.12), k.gain(0.5, k.osc('sine', 3720, t, 0.12)));
  k.send(k.env(k.filt('bandpass', o, 3100, 1.6), t + LEAD, 0.002, 0.026, 0.5));
  k.send(k.ring(t + LEAD, [[1480, 0.03, 0.03], [5200, 0.012, 0.02]], 0.001));
});
sound('bomb_set', { ...UI, len: 1.2, ch: 2, vol: 0.5 }, (k, t) => {
  for (const [at, hz] of [[0, 740], [0.11, 740], [0.22, 988]]) k.send(blip(k, t + at + LEAD, 'triangle', hz, hz, 0.003, 0.05, 0.45));
  k.send(k.sat(thump(k, t + 0.24, 84, 46, 0.2, 0.5), 1.2));
});
sound('bomb_safe', { ...UI, len: 1.0, ch: 2, vol: 0.45 }, (k, t) => {
  k.send(clack(k, t + LEAD, 0.3, 1));
  for (const [at, hz] of [[0.1, 988], [0.2, 740], [0.32, 494]]) k.send(blip(k, t + at, 'triangle', hz, hz, 0.003, 0.06, 0.4));
});
sound('round_won', { ...UI, len: 1.7, ch: 2, vol: 0.42 }, (k, t) => {
  for (const [at, hz] of [[0, 392], [0.13, 523], [0.26, 659], [0.39, 784]]) {
    const v = k.filt('lowpass', k.mix(k.osc('triangle', hz, t + at, 1), k.gain(0.3, k.osc('sine', hz * 2.004, t + at, 1))), 3200);
    k.send(k.env(v, t + at + LEAD, 0.005, at > 0.3 ? 0.28 : 0.09, 0.42));
  }
  k.send(k.sat(thump(k, t + 0.39, 98, 58, 0.18, 0.4), 1.1));
});
sound('round_lost', { ...UI, len: 1.7, ch: 2, vol: 0.4 }, (k, t) => {
  for (const [at, hz] of [[0, 440], [0.17, 370], [0.36, 294]]) {
    const v = k.filt('lowpass', k.mix(k.osc('triangle', hz, t + at, 1), k.gain(0.25, k.osc('sine', hz * 1.996, t + at, 1))), 1900);
    k.send(k.env(v, t + at + LEAD, 0.008, at > 0.3 ? 0.3 : 0.1, 0.42));
  }
});
// The blast: the pressure, the crack of it, the roar that rolls away, and what comes down afterwards.
sound('bomb_blast', { prio: 10, inner: 26, max: 400, wet: 1, pv: 0.02, gv: 0, order: 42, vol: 1, len: 4.6, takes: 1 }, (k, t) => {
  const t0 = t + LEAD;
  k.send(k.sat(thump(k, t0, 92, 24, 0.42, 1.5), 1.7));
  k.send(k.sat(k.filt('lowpass', k.burst('white', t0, 0.0008, 0.05, 1.4), 7000), 1.5));
  const roar = k.filt('lowpass', k.burst('brown', t0, 0.01, 0.75, 3.4), 1500);
  k.fsweep(roar, t0, 1500, 140, 2.2);
  k.send(k.sat(roar, 1.4));
  const air = k.filt('bandpass', k.burst('pink', t0 + 0.05, 0.05, 0.9, 1.1), 520, 0.5);
  k.send(air);
  for (let i = 0; i < 16; i++) k.send(k.gain(k.r(0.03, 0.14), clack(k, t0 + 0.7 + i * 0.16 + k.r(0, 0.14), k.r(0.1, 0.4), k.r(0.5, 1.1))));
});

sound('cam_switch', { ...UI, len: 0.32, takes: 2, vol: 0.35 }, (k, t) => {
  // a surveillance monitor changing feed: the relay's click
  const t0 = t + LEAD;
  k.send(knock(k, t0, [[1100, 0.006, 1], [2700, 0.004, 0.8], [4600, 0.003, 0.4]], 0.8));
  k.send(thump(k, t0, 230, 190, 0.01, 0.5));
});

// ---- ambience --------------------------------------------------------------------------------------------------

const BED = { loop: true, ch: 2, rate: RATE_MID, bus: 'amb', peak: 0.6, wet: 0, prio: 10, pv: 0, gv: 0, order: 60 };

// The code's noise beds (wind, a street, a hall's air handling, rooms, a tunnel, the camera room's monitor) are gone:
// earshot heard them as static (the yard's as 'radio static noise' over 'wind', the monitor's as tape hiss), and
// the music now carries the quiet. A map's ambience is a recording or nothing.

sound('creak', { len: 1.7, takes: 3, order: 65, vol: 0.13, prio: 1, inner: 10, fall: 70, wet: 1.6, pv: 0.08, gv: 2 }, (k, t) => {
  // a steel box settling in the wind: metal dragging on metal, sticking and slipping faster and slower, each
  // slip ringing the box's high notes so that together they groan; then a knock as it lets go
  const n = 28, path = new Float32Array(n);
  let f = k.r(30, 50);
  for (let i = 0; i < n; i++) { f = Math.min(150, Math.max(22, f * k.r(0.8, 1.3))); path[i] = f; }
  const drag = k.osc('sawtooth', path[0], t, 1.3);
  drag.frequency.setValueCurveAtTime(path, t, 1.25);
  const s = k.r(0.85, 1.2), t1 = k.r(0.35, 0.6);
  const fits = (x) => (x < t1 ? arch(x / t1, 0.8) : 0.7 * arch((x - t1) / (1 - t1), 1.2)) * (0.55 + 0.45 * k.rnd());
  const slips = k.curve(k.filt('highpass', drag, 500), t + LEAD, 1.2, 1, fits);
  k.send(k.modes(slips, [[640 * s, 0.03, 0.5], [1130 * s, 0.03, 0.8], [1720 * s, 0.025, 1], [2540 * s, 0.02, 0.8], [3650 * s, 0.012, 0.4]]));
  k.send(k.gain(0.5, k.filt('bandpass', slips, 2000 * s, 0.7)));
  const tk = t + 1.22;
  k.send(k.filt('bandpass', k.burst('pink', tk, 0.001, 0.03, 4), k.r(380, 460), 3));
  k.send(puff(k, tk, 'pink', 'lowpass', 900, -3, 0.001, 0.015, 1));
});

// ---------------------------------------------------------------------------------------------------------------
// Environments: the reverb. The impulse responses are computed here, sample by sample.
// ---------------------------------------------------------------------------------------------------------------

// wet: how much of an ordinary sound goes to the reverb. gunWet: the same for the player's own shots.
// ir.len: seconds. pre: seconds before anything comes back. taps: single early echoes [seconds, level, pan].
// smear: how rough the reflecting surfaces are (seconds each echo is spread over). ring: what the first
// echoes set ringing [hz, time constant, level] (steel walls, a tube). flutter: [period, level, decay, count]
// of an echo trapped between two parallel walls. The diffuse tail: t60 for the lows and t60hi for the highs
// (seconds to fall 60 dB), split between them at `split` Hz, tailDb its energy against the early echoes,
// swell the seconds it takes to arrive. top: above this, air and walls give almost nothing back.
// No environment rings: a resonance in the response is what made every shot and hit in the yard sound as if it
// were fired inside an empty container (earshot heard the old yard's response as a small room's, 82 % of its
// energy at 150-500 Hz from the steel notes it rang).
const ENVS = {
  yard: {
    // open air between stacks of containers: one soft slap off the nearest steel wall and a short wash that
    // loses its highs fast. More echoes than that (a run of six was tried) and earshot hears a container again.
    wet: 0.16, gunWet: 0.14,
    ir: { len: 1.0, pre: 0.015, smear: 0.012,
      taps: [[0.045, 0.22, 0.3]],
      ring: null, flutter: null,
      t60: 0.6, t60hi: 0.2, split: 900, top: 2600, tailDb: 2, swell: 0.05 },
  },
  street: {
    wet: 0.26, gunWet: 0.24,
    ir: { len: 1.8, pre: 0.012, smear: 0.004,
      taps: [[0.035, 0.6, 0.4], [0.082, 0.5, -0.6], [0.151, 0.38, 0.7], [0.243, 0.26, -0.3], [0.37, 0.15, 0.5]],
      ring: null, flutter: null,
      t60: 1.5, t60hi: 0.7, split: 1800, top: 4500, tailDb: -6, swell: 0.15 },
  },
  hall: {
    // a warehouse: a big room's reverb, without the flutter between parallel walls that made it a corridor
    wet: 0.34, gunWet: 0.28,
    ir: { len: 2.0, pre: 0.012, smear: 0.004,
      taps: [[0.009, 0.7, -0.4], [0.016, 0.6, 0.5], [0.023, 0.5, 0.1], [0.031, 0.45, -0.7], [0.042, 0.4, 0.6], [0.055, 0.34, -0.2], [0.071, 0.28, 0.3], [0.089, 0.22, -0.6]],
      ring: null, flutter: null,
      t60: 1.6, t60hi: 0.8, split: 2000, top: 5000, tailDb: 0, swell: 0.04 },
  },
  rooms: {
    wet: 0.3, gunWet: 0.26,
    ir: { len: 0.6, pre: 0.002, smear: 0.0015,
      taps: [[0.004, 0.9, 0.3], [0.007, 0.8, -0.4], [0.011, 0.7, 0.6], [0.016, 0.6, -0.6], [0.022, 0.5, 0.1], [0.029, 0.4, -0.2]],
      ring: null, flutter: null,
      t60: 0.45, t60hi: 0.28, split: 2500, top: 6500, tailDb: 0, swell: 0.012 },
  },
  tunnel: {
    wet: 0.55, gunWet: 0.42,
    ir: { len: 3.2, pre: 0.005, smear: 0.002,
      taps: [[0.008, 0.8, 0.2], [0.015, 0.7, -0.3], [0.027, 0.6, 0.5], [0.041, 0.5, -0.5]],
      ring: null, flutter: [0.037, 0.3, 0.6, 5],
      t60: 3.1, t60hi: 1.4, split: 1200, top: 3800, tailDb: 4, swell: 0.06 },
  },
};

const impulses = new Map();

export function synthImpulse(env, sampleRate) {
  const key = env + '@' + sampleRate;
  if (impulses.has(key)) return impulses.get(key);
  const p = ENVS[env].ir, n = Math.ceil(p.len * sampleRate);
  const buf = new AudioBuffer({ length: n, sampleRate, numberOfChannels: 2 });
  const rnd = mulberry(hashName(env) ^ 0x9E3779B9);
  const at = (seconds) => Math.min(n - 1, Math.floor((p.pre + seconds) * sampleRate));
  const smear = Math.max(1, Math.round(p.smear * sampleRate));
  const chans = [buf.getChannelData(0), buf.getChannelData(1)];
  const tails = [new Float32Array(n), new Float32Array(n)];
  let energyEarly = 0, energyTail = 0;

  for (let c = 0; c < 2; c++) {
    const early = chans[c], tail = tails[c];
    // One echo: a few samples scattered over the surface's roughness, so a wall is not a perfect mirror.
    const echo = (seconds, level, pan) => {
      const g = level * Math.min(1, c === 0 ? 1 - pan : 1 + pan) / 2;
      const i0 = at(seconds) + (c ? 2 : 0);
      for (let s = 0; s < 4; s++) {
        const i = Math.min(n - 1, i0 + Math.floor(rnd() * smear));
        early[i] += g * (rnd() < 0.5 ? -1 : 1) * (0.6 + 0.8 * rnd());
      }
    };
    for (const tp of p.taps) echo(tp[0], tp[1], tp[2]);
    if (p.flutter) {
      let lv = p.flutter[1];
      for (let j = 1; j <= p.flutter[3]; j++) { echo(p.taps[0][0] + j * p.flutter[0], lv, j % 2 ? 0.5 : -0.5); lv *= p.flutter[2]; }
    }
    // What the first echo sets ringing: a two-pole resonator per note, no sine per sample.
    if (p.ring) {
      for (const rg of p.ring) {
        const w = 2 * Math.PI * rg[0] * (1 + (rnd() - 0.5) * 0.04) / sampleRate, r = Math.exp(-1 / (rg[1] * sampleRate));
        const a1 = 2 * r * Math.cos(w), a2 = -r * r, from = at(p.taps[0][0]), end = Math.min(n, from + Math.ceil(rg[1] * 5 * sampleRate));
        let y1 = Math.sin(w) * rg[2] * 1.7 * (c ? 0.9 : 1), y2 = 0;
        for (let i = from; i < end; i++) {
          early[i] += y1;
          const y = a1 * y1 + a2 * y2; y2 = y1; y1 = y;
        }
      }
    }
    // The early echoes lose their top on the way, twice over.
    const top = 1 - Math.exp(-2 * Math.PI * p.top / sampleRate);
    let e1 = 0, e2 = 0;
    for (let i = 0; i < n; i++) { e1 += top * (early[i] - e1); e2 += top * (e1 - e2); early[i] = e2; }
    // The diffuse tail: noise in two bands, the highs dying sooner, arriving after the first echoes. Its noise
    // comes from a generator written out here: a call per sample would cost more than the rest of the loop.
    const dLo = Math.exp(-6.908 / (p.t60 * sampleRate)), dHi = Math.exp(-6.908 / (p.t60hi * sampleRate));
    const a = 1 - Math.exp(-2 * Math.PI * p.split / sampleRate), dSw = Math.exp(-1 / (p.swell * sampleRate));
    let lo = 0, m1 = 0, m2 = 0, eLo = 1, eHi = 1, sw = 1, seed = (rnd() * 4294967296) | 0;
    for (let i = at(0); i < n; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      m1 += top * (seed * 4.656612873e-10 - m1);
      m2 += top * (m1 - m2);
      lo += a * (m2 - lo);
      tail[i] = (lo * eLo * 1.6 + (m2 - lo) * eHi) * (1 - sw);
      eLo *= dLo; eHi *= dHi; sw *= dSw;
    }
    for (let i = 0; i < n; i++) { energyEarly += early[i] * early[i]; energyTail += tail[i] * tail[i]; }
  }
  // The tail's level is set against the early echoes, then the whole response is brought to unit energy and
  // its cut end faded: every environment's reverb is then as loud as its `wet` says.
  const tailGain = Math.sqrt(energyEarly * Math.pow(10, p.tailDb / 10) / energyTail);
  let total = 0;
  for (let c = 0; c < 2; c++) {
    const d = chans[c], tl = tails[c];
    for (let i = 0; i < n; i++) { d[i] += tl[i] * tailGain; total += d[i] * d[i]; }
  }
  const norm = 1 / Math.sqrt(total / 2), fade = Math.round(0.05 * sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = chans[c];
    for (let i = 0; i < n; i++) d[i] *= norm * Math.min(1, (n - 1 - i) / fade);
  }
  impulses.set(key, buf);
  return buf;
}

// ---------------------------------------------------------------------------------------------------------------
// Recorded sounds
// ---------------------------------------------------------------------------------------------------------------

// The shouts: recorded speakers, vo_<speaker>_<line>, each with one or more takes (assets/audio/vo_<speaker>.mp3;
// the manifest names every take). VOICES[side]: the speakers a side's soldiers are handed, 0 the special operators
// (Kenney's soldier, the trooper, DocKarl's: English), 1 the insurgents (the four VOiD1 military voices the original
// game gave them). SHARED[side]: a voice anyone of that side may shout with instead (the insurgents' Arabic
// shouts). RADIO: headquarters, on the player's own radio. LINES: what a speaker may have (not every one has every
// line): contact, reload, cover_me, covering (the answer to it), cover ("Get down!"), go, kill ("Enemy down!"),
// nice ("Good shot!"), man_down, backup, hit ("I'm hit!"), pain (its own grunt). Anyone's pain and death cries:
// vo_pain, vo_death; the radio's: vo_hq_deploy.
export const VOICES = [['k', 't', 'd'], ['e1', 'e2', 'e3', 'e4']];
export const SHARED = [null, 'a'];
export const RADIO = 'hq';
export const LINES = ['contact', 'reload', 'cover_me', 'covering', 'cover', 'go', 'kill', 'nice', 'man_down', 'backup', 'hit', 'pain'];
const TALK = { bus: 'talk', group: G_TALK, poly: 3, prio: 7, inner: TALK_INNER, max: TALK_MAX, near: true, wet: 0.5, pv: 0, gv: 0.5, vol: 0.8 };
for (const v of [...VOICES[0], ...VOICES[1], SHARED[1]]) for (const line of LINES) sound('vo_' + v + '_' + line, line === 'pain' ? { ...TALK, vol: 0.6, gv: 1.5 } : TALK);
sound('vo_pain', { ...TALK, vol: 0.6, pv: 0.03, gv: 1.5 });
sound('vo_death', { ...TALK, vol: 0.75, poly: 0, pv: 0.03 });
sound('vo_' + RADIO + '_deploy', { ...TALK, radio: true, vol: 0.5, prio: 8, gv: 0 });

// Ambience recordings (crossfaded loops), played only when they are there.
for (const name of ['amb_day', 'amb_night', 'amb_warehouse', 'amb_inside']) sound(name, { ...BED, vol: 0.5 });
const AMBIENCES = {
  day:       { out: 'amb_day', room: 'amb_inside', outVol: 1 },
  night:     { out: 'amb_night', room: 'amb_inside', outVol: 0.75 },
  warehouse: { out: 'amb_warehouse', room: null, outVol: 1 },
  inside:    { out: 'amb_inside', room: null, outVol: 1 },
};

// Which sounds each file feeds (a manifest entry's own `sounds` wins).
const FILES = Object.create(null);
for (const g of ['concrete', 'metal', 'wood', 'dirt', 'gravel', 'water']) FILES['steps_' + g] = ['walk', 'run', 'crouch'].map((x) => 'step_' + g + '_' + x);
for (const s of ['concrete', 'metal', 'wood', 'dirt', 'glass']) FILES['imp_' + s] = ['imp_' + s];
FILES.imp_body = ['imp_body', 'melee_hit'];
for (const cls of Object.keys(GUNS)) FILES['gun_' + cls] = ['own', 'close', 'mid'].map((v) => GUN_NAMES[cls][v]);   // the air darkens the mid layer
FILES.gun_ar = FILES.gun_ar.concat(FILES.gun_lmg);       // the Rook uses these recordings at a lower pitch
FILES.gun_far = Object.keys(GUNS).map((cls) => GUN_NAMES[cls].far);
FILES.gun_sup = Object.keys(GUNS).map((cls) => GUN_NAMES[cls].sup);
FILES.shells = ['shell_tink_concrete', 'shell_tink_metal'];
for (const n of ['mag_out', 'mag_in', 'mag_drop', 'pouch', 'bolt_back', 'bolt_release', 'slide_release', 'cyl_open', 'cyl_close', 'shell_in', 'pump_back', 'pump_fwd']) FILES['f_' + n] = [n];
FILES.f_raise = ['raise', 'ads_in'];
FILES.f_lower = ['lower', 'ads_out'];
for (const n of ['ui_whoosh', 'ui_intro_hit', 'ui_intro_swell']) FILES[n] = [n];
for (const n of ['amb_day', 'amb_night', 'amb_warehouse', 'amb_inside']) FILES[n] = [n];
// The voices' files (vo_<speaker>) and gun_far name what each of their takes is in the manifest (`sounds`).

const bank = Object.create(null);        // name -> AudioBuffer[] once rendered or loaded
const rendering = Object.create(null);   // name -> Promise<AudioBuffer[]>
const bankStats = { rendered: 0, total: 0, buildMs: 0, sliceMs: 0, wallMs: 0, seconds: 0 };
const fromFile = Object.create(null);    // name -> AudioBuffer[] of recorded takes
let listed = null;                       // Promise: the manifest read (and what it covers marked), or null
let filesPromise = null;                 // Promise<{ loaded, failed }>: every listed file loaded or given up

// The sounds a file feeds: { name: take indices | null (all) }.
function fileMap(id, entry) {
  const m = entry && entry.sounds ? entry.sounds : FILES[id];
  if (!m) return null;
  if (!Array.isArray(m)) return m;
  const o = {};
  for (const n of m) o[n] = null;
  return o;
}

// A file's takes: each one starts where the file rises over FILE_FLOOR_DB under its peak and ends where it
// has stayed under that for `gap` seconds; the edges are faded.
function cutTakes(buf, gap) {
  const sr = buf.sampleRate, ch = buf.numberOfChannels, n = buf.length;
  const blk = Math.max(1, Math.round(sr / 1000)), nb = Math.ceil(n / blk), env = new Float32Array(nb);
  let peak = 0;
  for (let c = 0; c < ch; c++) {
    const x = buf.getChannelData(c);
    for (let b = 0; b < nb; b++) {
      let m = env[b];
      for (let i = b * blk, e = Math.min(n, i + blk); i < e; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > m) m = v; }
      env[b] = m;
      if (m > peak) peak = m;
    }
  }
  const takes = [];
  if (peak < 1e-5) return takes;
  const floor = peak * Math.pow(10, FILE_FLOOR_DB / 20), quietMax = Math.round(gap * sr / blk);
  for (let b = 0; b < nb;) {
    while (b < nb && env[b] < floor) b++;
    if (b >= nb) break;
    const first = b;
    let last = b, quiet = 0;
    for (; b < nb && quiet < quietMax; b++) { if (env[b] >= floor) { last = b; quiet = 0; } else quiet++; }
    const s0 = Math.max(0, first * blk - Math.round(FILE_LEAD * sr)), s1 = Math.min(n, (last + 1) * blk + Math.round(FILE_TAIL * sr));
    if (s1 - s0 > 0.01 * sr) takes.push(copyRange(buf, s0, s1));
  }
  return takes;
}

function copyRange(buf, s0, s1) {
  const len = s1 - s0, out = new AudioBuffer({ length: len, sampleRate: buf.sampleRate, numberOfChannels: buf.numberOfChannels });
  const fin = Math.min(len >> 1, Math.round(0.001 * buf.sampleRate)), fout = Math.min(len >> 1, Math.round(0.012 * buf.sampleRate));
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const y = out.getChannelData(c);
    y.set(buf.getChannelData(c).subarray(s0, s1));
    for (let i = 0; i < fin; i++) y[i] *= i / fin;
    for (let i = 0; i < fout; i++) y[len - 1 - i] *= i / fout;
  }
  return out;
}

// A recorded stretch as a seamless loop: its decoded ends cut away (an MP3 starts and ends with the codec's
// padding), then its last LOOP_FOLD seconds folded over its start with an equal-power crossfade, so that the
// loop's end runs on into the sound its start was made of.
function foldLoop(buf) {
  const sr = buf.sampleRate, skip = Math.round(LOOP_SKIP * sr), n = buf.length - 2 * skip;
  const fold = Math.min(Math.round(LOOP_FOLD * sr), Math.round(n / 4)), len = n - fold;
  if (len < sr / 2) return buf;
  const out = new AudioBuffer({ length: len, sampleRate: sr, numberOfChannels: buf.numberOfChannels });
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const x = buf.getChannelData(c), y = out.getChannelData(c);
    y.set(x.subarray(skip, skip + len));
    for (let i = 0; i < fold; i++) {
      const a = (i / fold) * Math.PI / 2;
      y[i] = x[skip + i] * Math.sin(a) + x[skip + len + i] * Math.cos(a);
    }
  }
  return out;
}

const decodeWith = (ctx, data) => new Promise((ok, fail) => {
  const p = ctx.decodeAudioData(data, ok, fail);       // the callbacks for old Safari, the promise elsewhere
  if (p && typeof p.then === 'function') p.then(ok, fail);
});

// Reads the manifest, then fetches and decodes every file it lists, FILE_JOBS at a time. Never throws; a file
// that fails leaves its sounds to the code.
function loadFiles() {
  if (filesPromise) return filesPromise;
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const none = { loaded: 0, failed: 0 };
  if (!Offline || typeof fetch !== 'function' || typeof AudioBuffer !== 'function') {
    listed = Promise.resolve();
    filesPromise = Promise.resolve(none);
    return filesPromise;
  }
  const here = (file) => new URL(FILE_DIR + file, import.meta.url).href;
  let list = null;
  listed = fetch(here('manifest.json'))
    .then((r) => (r.ok ? r.json() : null))
    .then((m) => {
      list = m && m.files && typeof m.files === 'object' ? m.files : null;
      if (!list) return;
      for (const id of Object.keys(list)) {
        const map = /^[a-z0-9_]{1,40}$/.test(id) ? fileMap(id, list[id]) : null;
        if (!map) { delete list[id]; continue; }
        for (const name of Object.keys(map)) if (SOUNDS[name]) SOUNDS[name].covered = (SOUNDS[name].covered || 0) + 1;
      }
    })
    .catch(() => { list = null; });
  filesPromise = listed.then(async () => {
    const res = { loaded: 0, failed: 0 };
    if (!list) return res;
    const ids = Object.keys(list);
    let next = 0, decoder = null;
    const one = async (id) => {
      const entry = list[id], map = fileMap(id, entry);
      try {
        const r = await fetch(here(id + '.mp3'));
        if (!r.ok) throw new Error('HTTP ' + r.status);
        if (!decoder) decoder = new Offline(1, 1, 44100);
        const buf = await decodeWith(decoder, await r.arrayBuffer());
        const loop = /^amb_/.test(id) || entry.loop === true;
        const gap = Math.min(2, Math.max(0.05, Number(entry.gap) || FILE_GAP));
        const takes = loop ? [foldLoop(buf)] : cutTakes(buf, gap);
        const want = Number(entry.takes) || 0;
        if (want && takes.length !== want) {
          // a file whose takes are named one by one (a voice's lines) is only used when every one was found
          if (Object.values(map).some((v) => v)) throw new Error(takes.length + ' takes where ' + want + ' were listed');
          console.warn('audio: ' + id + '.mp3 has ' + takes.length + ' takes, the manifest says ' + want);
        }
        if (!takes.length) throw new Error('no sound in it');
        for (const name of Object.keys(map)) {
          if (!SOUNDS[name]) continue;
          const idx = map[name], got = idx ? idx.map((i) => takes[i]).filter(Boolean) : takes;
          if (!got.length) continue;
          fromFile[name] = (fromFile[name] || []).concat(got);
          bank[name] = fromFile[name];
          SOUNDS[name].next = 0;
        }
        res.loaded++;
      } catch (e) {
        res.failed++;
        console.warn('audio: could not use ' + id + '.mp3 (' + (e && e.message) + '), its sounds stay made by code');
      }
      for (const name of Object.keys(map)) if (SOUNDS[name]) SOUNDS[name].covered--;
    };
    const worker = async () => { while (next < ids.length) await one(ids[next++]); };
    const workers = [];
    for (let i = 0; i < FILE_JOBS; i++) workers.push(worker());
    await Promise.all(workers);
    return res;
  });
  return filesPromise;
}

// ---------------------------------------------------------------------------------------------------------------
// Rendering the bank
// ---------------------------------------------------------------------------------------------------------------

let bankPromise = null;

const now = () => performance.now();

function offline(ch, frames, rate) {
  const Ctor = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  return new Ctor(ch, frames, rate);
}

// One take out of a render: levelled to the sound's peak, cut where it has died away, its end faded.
function cutTake(src, start, frames, d) {
  const chans = src.numberOfChannels;
  let peak = 0, last = 0;
  for (let c = 0; c < chans; c++) {
    const x = src.getChannelData(c);
    for (let i = start, end = start + frames; i < end; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > peak) peak = v; }
  }
  const gain = peak > 1e-7 ? d.peak / peak : 0;
  let len = frames;
  if (!d.loop) {
    const floor = peak * Math.pow(10, TRIM_DB / 20);
    for (let c = 0; c < chans; c++) {
      const x = src.getChannelData(c);
      let i = start + frames - 1;
      while (i > start && (x[i] < 0 ? -x[i] : x[i]) < floor) i--;
      if (i - start > last) last = i - start;
    }
    len = Math.min(frames, last + Math.round(TRIM_TAIL * src.sampleRate));
  }
  const out = new AudioBuffer({ length: Math.max(len, 16), sampleRate: src.sampleRate, numberOfChannels: chans });
  const fade = d.loop ? 0 : Math.min(len, Math.round(0.012 * src.sampleRate));
  for (let c = 0; c < chans; c++) {
    const x = src.getChannelData(c), y = out.getChannelData(c);
    for (let i = 0; i < len; i++) y[i] = x[start + i] * gain;
    for (let i = 0; i < fade; i++) y[len - 1 - i] *= i / fade;
  }
  return out;
}

export function renderSound(name) {
  if (rendering[name]) return rendering[name];
  const d = SOUNDS[name];
  if (!d) return Promise.reject(new Error('audio: no sound named ' + name));
  if (!d.build) return Promise.reject(new Error('audio: ' + name + ' only exists as a recording'));
  rendering[name] = (async () => {
    const t0 = now();
    let rate = d.rate, ctx;
    const frames = () => (d.loop ? Math.round(LOOP_PRE * rate) + Math.round(d.len * rate) : Math.round(d.len * rate) * d.takes);
    try { ctx = offline(d.ch, frames(), rate); } catch (e) { rate = RATE; ctx = offline(d.ch, frames(), rate); }   // an old browser that refuses low rates
    const slot = Math.round(d.len * rate), pre = d.loop ? Math.round(LOOP_PRE * rate) : 0;
    const k = makeKit(ctx, hashName(name));
    if (d.loop) { k.beginLoop(d.len); d.build(k, pre / rate, 0); }
    else for (let v = 0; v < d.takes; v++) { k.begin(v * slot / rate, d.len); d.build(k, v * slot / rate, v); }
    const built = now() - t0;
    bankStats.buildMs += built;
    const out = await ctx.startRendering();
    const t1 = now(), takes = [];
    for (let v = 0; v < (d.loop ? 1 : d.takes); v++) takes.push(cutTake(out, pre + v * slot, slot, d));
    if (!fromFile[name]) bank[name] = takes;           // a recording that arrived first keeps its place
    const cut = now() - t1;
    bankStats.buildMs += cut;
    bankStats.sliceMs = Math.max(bankStats.sliceMs, built, cut);
    bankStats.seconds += out.duration;
    bankStats.rendered++;
    return takes;
  })();
  return rendering[name];
}

// Every sound made by code, most important first. When recordings were asked for, the manifest is read first
// (it is small; never waited on for more than FILES_WAIT ms): a sound a file will cover goes to the end of the
// queue, and when its turn comes it is made only if its file failed.
const FILES_WAIT = 1500;
export function renderAll(jobs) {
  if (bankPromise) return bankPromise;
  const t0 = now();
  const queue = Object.values(SOUNDS).filter((d) => d.build);
  bankStats.total = queue.length;
  bankPromise = (async () => {
    if (listed) await Promise.race([listed, new Promise((ok) => setTimeout(ok, FILES_WAIT))]);
    queue.sort((a, b) => ((a.covered > 0) - (b.covered > 0)) || a.order - b.order);
    let next = 0;
    const worker = async () => {
      while (next < queue.length) {
        const d = queue[next++];
        if (d.covered > 0 && filesPromise) await filesPromise;
        if (fromFile[d.name]) { bankStats.rendered++; continue; }
        try { await renderSound(d.name); } catch (e) { console.warn('audio: could not render ' + d.name + ': ' + (e && e.message)); }
      }
    };
    const workers = [];
    for (let i = 0; i < Math.max(1, jobs || 3); i++) workers.push(worker());
    await Promise.all(workers);
    bankStats.wallMs = now() - t0;
    return bankStats;
  })();
  return bankPromise;
}

export function soundNames() { return Object.keys(SOUNDS).filter((n) => SOUNDS[n].build); }
export function fileSounds() { return Object.keys(SOUNDS).filter((n) => !SOUNDS[n].build); }

export function soundInfo(name) {
  const d = SOUNDS[name];
  return d ? { name, len: d.len, takes: d.loop ? 1 : d.takes, rate: d.rate, channels: d.ch, loop: d.loop, bus: d.bus, vol: d.vol } : null;
}

export const AUDIO_ENVS = Object.keys(ENVS);
export const GUN_CLASSES = Object.keys(GUNS);
export const STEP_SURFACES = Object.keys(GROUNDS);
export const STEP_GAITS = Object.keys(GAITS);
export const IMPACT_SURFACES = ['concrete', 'metal', 'wood', 'dirt', 'glass', 'body'];

// A material key (docs/ARCHITECTURE.md) or a loose word, as the ground it sounds like underfoot or when shot.
const STEP_OF = {
  asphalt: 'concrete', concrete_dark: 'concrete', brick: 'concrete', plaster: 'concrete', tile: 'concrete', lino: 'concrete',
  rubber: 'concrete', plastic: 'concrete', glass: 'concrete', stone: 'concrete', hard: 'concrete',
  metal_painted: 'metal', metal_bare: 'metal', metal_rust: 'metal', corrugated: 'metal', grate: 'metal', steel: 'metal',
  plywood: 'wood', fabric: 'dirt', grass: 'dirt', soft: 'dirt', sand: 'dirt', mud: 'water', puddle: 'water',
};
const IMPACT_OF = {
  ...STEP_OF, gravel: 'dirt', water: 'dirt', mud: 'dirt', puddle: 'dirt', glass: 'glass', flesh: 'body', rubber: 'dirt', plastic: 'wood',
  fabric: 'dirt', lino: 'wood',
};
const IMPACT_NAMES = Object.create(null);
for (const s of IMPACT_SURFACES) IMPACT_NAMES[s] = 'imp_' + s;

// ---------------------------------------------------------------------------------------------------------------
// The live system
// ---------------------------------------------------------------------------------------------------------------

const WAITING = 0, PLAYING = 1, STOPPING = 2, DEAD = 3;
const noop = () => {};
const DEAD_LOOP = { name: '', set: noop, stop: noop };

export function createAudio(opts = {}) {
  const Live = globalThis.AudioContext || globalThis.webkitAudioContext;
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  let supported = !!(Offline && (Live || opts.context) && typeof AudioBuffer === 'function');
  const n3d = opts.voices3d || 20, nFlat = opts.voicesFlat || 10, nUi = opts.voicesUi || 4;
  const nNear = opts.voicesNear || 10, nTalk = opts.voicesTalk || 4;

  let ctx = null, ownsContext = false, realtime = true;
  let on = true, suspendAt = -1;
  const vols = { master: 0.8, sfx: 1, ambience: 0.8, ui: 0.7, voice: 1, music: 1 };
  let master = null, sfxBus = null, ambBus = null, uiBus = null, talkBus = null, mute = null, reverbIn = null, musicBus = null;
  // the soundtrack: an <audio> element streaming into its own gain (the menus' or a match's level), then musicBus
  const music = { el: null, gain: null, want: false, at: 0, level: 1, fails: 0 };
  const conv = [null, null], convGain = [null, null];
  let convNow = 0, convClearAt = -1;
  const pool3d = [], poolNear = [], poolTalk = [], poolFlat = [], poolUi = [], poolRadio = [], voices = [];
  const nRadio = opts.voicesRadio || 2;
  let radioIn = null;
  let lastTake = -1;                   // the take launch() started last: say() copies it to the radio
  const loops = [];
  // envName: the environment the game set; revName: the one whose reverb sounds (a room's while indoors)
  let envName = 'yard', revName = 'yard', envWet = ENVS.yard.wet, bedOn = true;
  let bedOut = { name: '', h: null }, bedIn = { name: '', h: null };
  let ambKind = null, indoorWant = 0, indoorNow = 0, bedCheckIn = 0.5;
  const impactNext = Object.create(null);
  let lx = 0, ly = 0, lz = 0, fx = 0, fy = 0, fz = -1;
  let creakIn = 12, warmTick = 0, queued = 0;
  const queue = [];
  for (let i = 0; i < QUEUE_SIZE; i++) queue.push({ d: null, pool: null, vol: 0, pitch: 1, when: 0, prio: 0, wet: 0, placed: false, x: 0, y: 0, z: 0, dist: 0, occ: 0, take: -1 });
  const warned = Object.create(null);
  const stat = { state: 'none', voices: 0, waiting: 0, played: 0, stolen: 0, dropped: 0, loops: 0, rendered: 0, total: 0, buildMs: 0, sliceMs: 0, wallMs: 0, seconds: 0 };
  const scratchPos = [0, 0, 0], scratchOpts = { pos: scratchPos, vol: 1 };
  const ownStep = { pos: null, vol: 1, pitch: 1, delay: 0 };
  const mouth = [0, 0, 0];
  let ready = null, files = null;

  const warnOnce = (what) => { if (!warned[what]) { warned[what] = true; console.warn('audio: ' + what); } };
  const render = () => { if (!ready) ready = supported ? renderAll(opts.jobs) : Promise.resolve(bankStats); return ready; };
  if (supported && opts.files !== false) files = loadFiles();
  const ramp = (param, value, seconds) => {
    const t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(value, t + seconds);
  };

  function makeVoice(kind) {
    const v = { gain: ctx.createGain(), lp: null, pan: null, wet: null, src: null, prio: 0, group: 0, level: 0, startT: 0, endT: 0, fading: false, onEnded: null };
    v.gain.gain.value = 0;
    v.onEnded = (e) => { if (e.target === v.src) { v.src = null; v.fading = false; } };
    if (kind === 'ui') { v.gain.connect(uiBus); return v; }
    if (kind === 'radio') { v.gain.connect(radioIn); return v; }
    v.wet = ctx.createGain();
    v.wet.gain.value = 0;
    v.wet.connect(reverbIn);
    if (kind === 'flat') { v.gain.connect(sfxBus); v.gain.connect(v.wet); return v; }
    v.lp = ctx.createBiquadFilter();
    v.lp.type = 'lowpass';
    v.lp.Q.value = -3;
    v.lp.frequency.value = 20000;
    v.pan = ctx.createPanner();
    // near and talk voices place by the head's own filtering (front, back, above): steps and shouts are where
    // a player listens for somebody
    v.pan.panningModel = opts.hrtf || kind === 'near' || kind === 'talk' ? 'HRTF' : 'equalpower';
    v.pan.distanceModel = 'inverse';
    v.pan.rolloffFactor = 0;          // the panner only pans; level by distance is worked out here, by the spec's law
    v.gain.connect(v.lp);
    v.lp.connect(v.pan);
    v.lp.connect(v.wet);
    v.pan.connect(kind === 'talk' ? talkBus : sfxBus);
    return v;
  }

  function build() {
    ctx = opts.context || new Live({ latencyHint: 'interactive' });
    ownsContext = !opts.context;
    realtime = typeof ctx.resume === 'function' && !(Offline && ctx instanceof Offline);
    master = ctx.createGain();
    mute = ctx.createGain();
    sfxBus = ctx.createGain(); ambBus = ctx.createGain(); uiBus = ctx.createGain(); talkBus = ctx.createGain();
    const preMaster = ctx.createGain();
    sfxBus.connect(preMaster); ambBus.connect(preMaster); talkBus.connect(preMaster);
    if (opts.agc === false) preMaster.connect(master);
    else {
      // A body camera's microphone rides its own gain: a shot pushes everything down, and the air comes back after.
      const agc = ctx.createDynamicsCompressor();
      agc.threshold.value = -20; agc.knee.value = 10; agc.ratio.value = 6; agc.attack.value = 0.003; agc.release.value = 0.3;
      preMaster.connect(agc); agc.connect(master);
    }
    uiBus.connect(master);
    // the music past the levelling: a shot does not pump it
    musicBus = ctx.createGain();
    musicBus.connect(master);
    master.connect(mute);
    mute.connect(ctx.destination);
    mute.gain.value = on ? 1 : 0;
    master.gain.value = vols.master * vols.master;
    sfxBus.gain.value = hushed ? 0 : vols.sfx * vols.sfx;
    ambBus.gain.value = hushed ? 0 : vols.ambience * vols.ambience;
    uiBus.gain.value = vols.ui * vols.ui;
    talkBus.gain.value = hushed ? 0 : vols.voice * vols.voice;
    musicBus.gain.value = vols.music * vols.music;

    reverbIn = ctx.createGain();
    for (let i = 0; i < 2; i++) {
      conv[i] = ctx.createConvolver();
      conv[i].normalize = false;
      convGain[i] = ctx.createGain();
      convGain[i].gain.value = 0;
      reverbIn.connect(conv[i]); conv[i].connect(convGain[i]); convGain[i].connect(sfxBus);
    }
    // The radio: a small speaker's band and nothing else (no drive, no crackle), on the shouts' bus: headquarters,
    // and a team-mate's words in the listener's earpiece.
    radioIn = ctx.createGain();
    let node = radioIn;
    for (const [type, hz, q, db] of [['highpass', 320, 0.7, 0], ['peaking', 1700, 0.8, 3], ['lowpass', 3800, 0.7, 0]]) {
      const f = ctx.createBiquadFilter();
      f.type = type; f.frequency.value = hz; f.Q.value = q; f.gain.value = db;
      node.connect(f); node = f;
    }
    node.connect(talkBus);

    for (let i = 0; i < n3d; i++) pool3d.push(makeVoice('3d'));
    for (let i = 0; i < nNear; i++) poolNear.push(makeVoice('near'));
    for (let i = 0; i < nTalk; i++) poolTalk.push(makeVoice('talk'));
    for (let i = 0; i < nFlat; i++) poolFlat.push(makeVoice('flat'));
    for (let i = 0; i < nUi; i++) poolUi.push(makeVoice('ui'));
    for (let i = 0; i < nRadio; i++) poolRadio.push(makeVoice('radio'));
    voices.push(...pool3d, ...poolNear, ...poolTalk, ...poolFlat, ...poolUi, ...poolRadio);

    revName = reverbFor();
    conv[0].buffer = synthImpulse(revName, ctx.sampleRate);
    convGain[0].gain.value = 1;
    convNow = 0;
    envWet = ENVS[revName].wet;
    writeListener();
    applyBed(0.6);
    for (let i = 0; i < loops.length; i++) startLoop(loops[i]);
  }

  function unlock() {
    if (!supported) return false;
    if (!ctx) {
      try { build(); } catch (e) { supported = false; ctx = null; console.warn('audio: no sound, WebAudio failed to start: ' + (e && e.message)); return false; }
      render();
    }
    if (on && realtime && ctx.state !== 'running') ctx.resume().catch(noop);
    return true;
  }

  function setEnabled(value) {
    on = !!value;
    if (!ctx) return;
    if (on) {
      suspendAt = -1;
      if (realtime && ctx.state !== 'running') ctx.resume().catch(noop);
      ramp(mute.gain, 1, 0.05);
      if (music.el && music.want) music.el.play().catch(noop);
    } else {
      ramp(mute.gain, 0, 0.05);
      suspendAt = ctx.currentTime + 0.12;
      clearQueue();
      if (music.el) music.el.pause();         // where it was, for when the sound comes back
    }
  }

  // The match behind a screen that is no part of it (the shop) is not heard; the interface and the music are.
  let hushed = false;
  function hush(yes) {
    if (hushed === !!yes) return;
    hushed = !!yes;
    setVolume({});
  }

  function setVolume(v) {
    if (!v) return;
    for (const key of ['master', 'sfx', 'ambience', 'ui', 'voice', 'music']) if (typeof v[key] === 'number' && v[key] === v[key]) vols[key] = Math.min(1, Math.max(0, v[key]));
    if (!ctx) return;
    ramp(master.gain, vols.master * vols.master, 0.05);
    const k = hushed ? 0 : 1;
    ramp(sfxBus.gain, k * vols.sfx * vols.sfx, 0.05);
    ramp(ambBus.gain, k * vols.ambience * vols.ambience, 0.05);
    ramp(uiBus.gain, vols.ui * vols.ui, 0.05);
    ramp(talkBus.gain, k * vols.voice * vols.voice, 0.05);
    ramp(musicBus.gain, vols.music * vols.music, 0.05);
  }

  // ---- the soundtrack ----

  // Its first track (a random one), started from a click or key: an <audio> element may only begin playing there.
  function startMusic() {
    if (music.want) return true;
    if (!supported || !ctx || !realtime || typeof Audio !== 'function' || typeof ctx.createMediaElementSource !== 'function') return false;
    try {
      const el = new Audio();
      el.preload = 'auto';
      el.addEventListener('ended', () => musicTrack(music.at + 1));
      // a track that will not load is skipped, but two rounds of failures end it (no files, no network)
      el.addEventListener('error', () => { if (++music.fails < 2 * MUSIC_TRACKS.length) musicTrack(music.at + 1); });
      el.addEventListener('playing', () => { music.fails = 0; });
      music.gain = ctx.createGain();
      music.gain.gain.value = music.level;
      ctx.createMediaElementSource(el).connect(music.gain);
      music.gain.connect(musicBus);
      music.el = el;
    } catch (e) {
      warnOnce('no music: ' + (e && e.message));
      return false;
    }
    music.want = true;
    musicTrack(Math.floor(Math.random() * MUSIC_TRACKS.length));
    return true;
  }

  function musicTrack(i) {
    const n = MUSIC_TRACKS.length;
    music.at = ((i % n) + n) % n;
    const url = new URL(MUSIC_DIR + MUSIC_TRACKS[music.at], import.meta.url);
    if (typeof location !== 'undefined' && url.origin !== location.origin) music.el.crossOrigin = 'anonymous';
    music.el.src = url.href;
    if (on) music.el.play().catch(noop);
  }

  function setMusicLevel(x) {
    const v = x > 0 ? (x < 1 ? x : 1) : 0;
    if (v === music.level) return;
    music.level = v;
    if (music.gain) ramp(music.gain.gain, v, MUSIC_FADE);
  }

  function musicState() {
    const el = music.el;
    return {
      on: !!(el && !el.paused), index: music.at, track: el ? MUSIC_TRACKS[music.at] : '', time: el ? el.currentTime : 0,
      duration: el && el.duration > 0 && el.duration < Infinity ? el.duration : 0, level: music.level,
      gain: music.gain ? music.gain.gain.value : 0,
    };
  }

  function musicSeek(seconds) {
    if (music.el && seconds >= 0) music.el.currentTime = seconds;
  }

  function writeListener() {
    const l = ctx.listener;
    if (l.positionX) {
      l.positionX.value = lx; l.positionY.value = ly; l.positionZ.value = lz;
    } else l.setPosition(lx, ly, lz);
  }

  function setListener(pos, forward, up) {
    if (pos.x !== undefined) { lx = pos.x; ly = pos.y; lz = pos.z; } else { lx = pos[0]; ly = pos[1]; lz = pos[2]; }
    let ux = 0, uy = 1, uz = 0;
    if (forward) { if (forward.x !== undefined) { fx = forward.x; fy = forward.y; fz = forward.z; } else { fx = forward[0]; fy = forward[1]; fz = forward[2]; } }
    if (up) { if (up.x !== undefined) { ux = up.x; uy = up.y; uz = up.z; } else { ux = up[0]; uy = up[1]; uz = up[2]; } }
    if (!ctx) return;
    writeListener();
    const l = ctx.listener;
    if (l.forwardX) {
      l.forwardX.value = fx; l.forwardY.value = fy; l.forwardZ.value = fz;
      l.upX.value = ux; l.upY.value = uy; l.upZ.value = uz;
    } else l.setOrientation(fx, fy, fz, ux, uy, uz);
  }

  // The reverb that sounds: the environment's, or a room's while the listener is indoors on an open map.
  function reverbFor() {
    const a = ambKind && AMBIENCES[ambKind];
    if (!a || !a.room) return envName;
    const inside = revName === 'rooms' ? indoorNow > 0.35 : indoorNow > 0.65;     // a margin each way: no flapping in a doorway
    return inside ? 'rooms' : envName;
  }

  function applyReverb(fade) {
    const want = reverbFor();
    if (want === revName) return;
    revName = want;
    envWet = ENVS[want].wet;
    const to = 1 - convNow, t = ctx.currentTime;
    conv[to].buffer = synthImpulse(want, ctx.sampleRate);
    ramp(convGain[to].gain, 1, fade);
    ramp(convGain[convNow].gain, 0, fade);
    convNow = to;
    convClearAt = t + fade + 0.2;
  }

  // The beds: the map's outdoor one and, on an open map, a room's, crossfaded by how indoors the listener is.
  // Recordings only, each starting when it arrives.
  function bedNames() {
    const a = bedOn && ambKind && AMBIENCES[ambKind];
    if (!a) return ['', ''];
    const pick = (name) => (name && bank[name] ? name : '');
    return [pick(a.out), pick(a.room)];
  }

  function swapBed(b, want, vol, fade) {
    if (want === b.name) { if (b.h) b.h.set({ vol }); return b; }
    if (b.h) b.h.stop(fade);
    if (!want || vol < 0.002) return { name: '', h: null };      // a bed at nothing is not played until it is needed
    return { name: want, h: loop(want, { vol, fade }) };
  }

  function applyBed(fade) {
    const [wantOut, wantIn] = bedNames(), a = ambKind && AMBIENCES[ambKind];
    const outVol = a ? a.outVol : 1, x = a && a.room ? indoorNow : 0;
    bedOut = swapBed(bedOut, wantOut, outVol * Math.cos(x * Math.PI / 2), fade);
    bedIn = swapBed(bedIn, wantIn, Math.sin(x * Math.PI / 2), fade);
  }

  function setEnv(name, o) {
    let next = name;
    if (!ENVS[next]) { warnOnce('no environment named ' + name + ', using yard'); next = 'yard'; }
    const fade = o && o.fade !== undefined ? o.fade : 1.2;
    envName = next;
    bedOn = !(o && o.bed === false);
    if (!ctx) { revName = reverbFor(); envWet = ENVS[revName].wet; return; }
    applyReverb(Math.min(fade, 0.6));
    applyBed(fade);
  }

  function setAmbience(kind) {
    const next = kind && AMBIENCES[kind] ? kind : null;
    if (kind && !next) warnOnce('no ambience named ' + kind);
    if (next === ambKind) return;
    ambKind = next;
    if (!ctx) return;
    applyReverb(0.6);
    applyBed(1.2);
  }

  function setIndoor(x) {
    indoorWant = x > 0 ? (x < 1 ? x : 1) : 0;
  }

  // The voice a new sound gets: a free one, else the least important one sounding (the oldest of those),
  // and none at all when everything sounding matters more.
  function claim(pool, prio, t) {
    let worst = null;
    for (let i = 0; i < pool.length; i++) {
      const v = pool[i];
      if (!v.src || t > v.endT + 0.05) { v.src = null; return v; }
      if (!worst || v.prio < worst.prio || (v.prio === worst.prio && v.startT < worst.startT)) worst = v;
    }
    if (worst && worst.prio <= prio) { stat.stolen++; return worst; }
    stat.dropped++;
    return null;
  }

  // Keeps a group from piling up: when `poly` of it will be sounding as a new one starts, the oldest of those
  // fades out then. A sound still waiting for its own start (a far shot on its way) is never the one cut.
  function thin(group, poly, when) {
    let count = 0, oldest = null;
    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      if (!v.src || v.group !== group || v.fading || v.startT > when || when > v.endT) continue;
      count++;
      if (!oldest || v.startT < oldest.startT) oldest = v;
    }
    if (count < poly || !oldest) return;
    const g = oldest.gain.gain;
    g.cancelScheduledValues(when);
    g.setValueAtTime(oldest.level, when);
    g.linearRampToValueAtTime(0, when + GROUP_FADE);
    oldest.src.stop(when + GROUP_FADE);
    oldest.fading = true;
    oldest.endT = when + GROUP_FADE;
  }

  // One take of a sound into a voice, now or `delay` seconds from now. take >= 0: that one (a shout every page
  // picks alike), else any take but the one played last (two takes alternate): a run of steps never repeats one.
  function launch(d, pool, vol, pitch, delay, prio, wet, placed, x, y, z, dist, occ, take) {
    const takes = bank[d.name];
    if (!takes) return false;
    const t = ctx.currentTime;
    if (d.poly) thin(d.group, d.poly, t + delay);
    const v = claim(pool, prio, t);
    if (!v) return false;
    const n = takes.length;
    let pick = 0;
    if (take >= 0) pick = take % n;
    else if (n > 2) { pick = Math.floor(Math.random() * (n - 1)); if (pick >= d.next) pick++; } else if (n === 2) pick = 1 - d.next;
    d.next = pick;
    lastTake = pick;
    const buf = takes[pick];
    const rate = pitch * (1 + (Math.random() * 2 - 1) * d.pv);
    const level = vol * Math.pow(10, (Math.random() * 2 - 1) * d.gv / 20);
    let when = t + delay;
    const g = v.gain.gain;
    g.cancelScheduledValues(t);
    if (v.src) {
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + STEAL_FADE);
      v.src.stop(t + STEAL_FADE);
      if (when < t + STEAL_FADE) when = t + STEAL_FADE;
    }
    g.setValueAtTime(level, when);
    if (v.wet) v.wet.gain.value = wet;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    src.onended = v.onEnded;
    src.connect(v.gain);
    src.start(when);
    v.src = src; v.prio = prio; v.group = d.group; v.level = level; v.startT = when; v.endT = when + buf.duration / rate; v.fading = false;
    if (placed) place(v, x, y, z, dist, occ);
    stat.played++;
    return true;
  }

  // Every one-shot goes through here. A sound still on its way (a far shot, a click set for later) waits in
  // the queue and takes no voice until just before it sounds: voices are for what can be heard. When the
  // queue is full, the least important one waiting gives up its place.
  function start(d, pool, vol, pitch, delay, prio, wet, placed, x, y, z, dist, occ, take) {
    if (!bank[d.name]) return false;
    if (delay <= LOOKAHEAD) return launch(d, pool, vol, pitch, delay, prio, wet, placed, x, y, z, dist, occ, take);
    let q = null;
    for (let i = 0; i < QUEUE_SIZE; i++) {
      const c = queue[i];
      if (!c.d) { q = c; break; }
      if (!q || c.prio < q.prio) q = c;
    }
    if (q.d) {
      stat.dropped++;
      if (q.prio > prio) return false;
    } else queued++;
    q.d = d; q.pool = pool; q.vol = vol; q.pitch = pitch; q.when = ctx.currentTime + delay; q.prio = prio; q.wet = wet;
    q.placed = placed; q.x = x; q.y = y; q.z = z; q.dist = dist; q.occ = occ; q.take = take >= 0 ? take : -1;
    return true;
  }

  function clearQueue() {
    for (let i = 0; i < QUEUE_SIZE; i++) { queue[i].d = null; queue[i].pool = null; }
    queued = 0;
  }

  // Where a positioned voice is, and what the air, a wall and the back of the head have done to its highs.
  function place(v, x, y, z, dist, occ) {
    let hz = 22000 * Math.exp(-dist / AIR_METRES), floor = AIR_FLOOR_HZ;
    if (occ) {
      // through a wall the highs close down to OCCLUDED_HZ (a geometric blend, so half a wall is half the way)
      if (hz > OCCLUDED_HZ) hz = Math.pow(hz, 1 - occ) * Math.pow(OCCLUDED_HZ, occ);
      floor = OCCLUDED_FLOOR_HZ;
    }
    if (v.pan.panningModel !== 'HRTF' && dist > 0.3) {
      const front = ((x - lx) * fx + (y - ly) * fy + (z - lz) * fz) / dist;
      if (front < 0) hz *= 1 + (1 - BEHIND_DULL) * front;
    }
    v.lp.frequency.value = hz < floor ? floor : hz > 20000 ? 20000 : hz;
    if (v.pan.positionX) { v.pan.positionX.value = x; v.pan.positionY.value = y; v.pan.positionZ.value = z; } else v.pan.setPosition(x, y, z);
  }

  function play(name, o) {
    if (!ctx || !on) return false;
    const d = SOUNDS[name];
    if (!d) { warnOnce('no sound named ' + name); return false; }
    const vol = d.vol * (o && o.vol !== undefined ? o.vol : 1);
    const pitch = o && o.pitch ? o.pitch : 1, delay = o && o.delay ? o.delay : 0, take = o && o.take >= 0 ? o.take | 0 : -1;
    let pos = o ? o.pos : null;
    if (d.bus === 'ui') return start(d, poolUi, vol, pitch, delay, d.prio, 0, false, 0, 0, 0, 0, 0, take);
    if (d.radio) return start(d, poolRadio, vol, pitch, delay, d.prio, 0, false, 0, 0, 0, 0, 0, take);
    if (!pos && d.bus === 'talk') {
      // the listener's own shout: on the shouts' bus like anyone's, from just in front of the face
      mouth[0] = lx + fx * 0.25; mouth[1] = ly + fy * 0.25 - 0.1; mouth[2] = lz + fz * 0.25;
      pos = mouth;
    }
    if (!pos) return start(d, poolFlat, vol, pitch, delay, d.prio, d.wet * envWet, false, 0, 0, 0, 0, 0, take);
    let px, py, pz;
    if (pos.x !== undefined) { px = pos.x; py = pos.y; pz = pos.z; } else { px = pos[0]; py = pos[1]; pz = pos[2]; }
    const dist = Math.sqrt((px - lx) * (px - lx) + (py - ly) * (py - ly) + (pz - lz) * (pz - lz));
    const att = distGain(d, dist, o && o.max > 0 ? o.max : d.max);
    if (att <= 0) return false;
    const occ = o && o.occ > 0 ? (o.occ < 1 ? o.occ : 1) : 0;
    let wet = d.wet * envWet * Math.min(3, 1 + dist / WET_METRES);
    if (d.bus === 'talk') wet *= vols.voice * vols.voice;          // the reverb of a shout follows the shouts' volume
    const pool = d.bus === 'talk' ? poolTalk : d.near ? poolNear : pool3d;
    return start(d, pool, vol * att * (1 - (1 - OCCLUDED_GAIN) * occ), pitch, delay, d.prio - dist * PRIO_PER_METRE, wet, true, px, py, pz, dist, occ, take);
  }

  // A shout: play() on the shouts' bus and voices. o.take: which take (every page picks the same one); o.radio
  // 0..1: the same take over the radio too, at that level (a team-mate's words in the listener's earpiece). A
  // radio sound (headquarters) is heard only over the radio, with no squelch: static was what annoyed.
  function say(name, o) {
    if (!ctx || !on) return false;
    const d = SOUNDS[name];
    if (!d) { warnOnce('no sound named ' + name); return false; }
    lastTake = -1;
    if (!play(name, o)) return false;
    if (lastTake < 0 || d.radio || !(o && o.radio > 0)) return true;      // waiting for its moment, or no copy
    start(d, poolRadio, d.vol * Math.min(1, o.radio) * (o.vol !== undefined ? o.vol : 1), o.pitch || 1, 0, d.prio - 1, 0, false, 0, 0, 0, 0, 0, lastTake);
    return true;
  }

  // A suppressed shot: one layer, its own range; own shots in the head.
  function suppressedShot(d, o) {
    const vol = d.vol * (o.vol !== undefined ? o.vol : 1), pitch = o.pitch || 1, delay = o.delay || 0;
    const pos = o.pos || null;
    if (o.own === true || (!pos && o.dist === undefined)) return start(d, poolFlat, vol, pitch, delay, d.prio + 1, ENVS[revName].gunWet * 0.7, false, 0, 0, 0, 0, 0);
    let px = 0, py = 0, pz = 0, dist = o.dist;
    if (pos) {
      if (pos.x !== undefined) { px = pos.x; py = pos.y; pz = pos.z; } else { px = pos[0]; py = pos[1]; pz = pos[2]; }
      if (dist === undefined) dist = Math.sqrt((px - lx) * (px - lx) + (py - ly) * (py - ly) + (pz - lz) * (pz - lz));
    }
    const att = distGain(d, dist, d.max);
    if (att <= 0) return false;
    const occ = o.occ || 0, wet = envWet * Math.min(GUN_WET_MAX, 1 + dist / WET_METRES);
    return start(d, pos ? pool3d : poolFlat, vol * att * (1 - (1 - OCCLUDED_GAIN) * occ), pitch, delay + dist / SPEED_OF_SOUND,
      d.prio - dist * GUN_PRIO_PER_METRE, wet, !!pos, px, py, pz, dist, occ);
  }

  function gunshot(cls, o) {
    if (!ctx || !on) return false;
    const names = GUN_NAMES[gunClass(cls)];
    if (o && o.suppressed) return suppressedShot(SOUNDS[names.sup], o);
    const vol = o && o.vol !== undefined ? o.vol : 1, pitch = o && o.pitch ? o.pitch : 1, delay = o && o.delay ? o.delay : 0;
    if (!o || o.own === true) {
      const d = SOUNDS[names.own];
      return start(d, poolFlat, d.vol * vol, pitch, delay, d.prio, ENVS[revName].gunWet, false, 0, 0, 0, 0, 0);
    }
    const pos = o.pos || null;
    let px = 0, py = 0, pz = 0, dist = o.dist;
    if (pos) {
      if (pos.x !== undefined) { px = pos.x; py = pos.y; pz = pos.z; } else { px = pos[0]; py = pos[1]; pz = pos[2]; }
      if (dist === undefined) dist = Math.sqrt((px - lx) * (px - lx) + (py - ly) * (py - ly) + (pz - lz) * (pz - lz));
    }
    if (dist === undefined) dist = 0;
    const line = 1 - (dist - GUN_INNER) / GUN_FALL;
    if (line <= 0) return false;
    const occ = o.occ || 0;
    const att = Math.min(1, line) * Math.pow(GUN_NEAR_REF / Math.max(dist, GUN_NEAR_REF), GUN_NEAR_POWER) * (1 - (1 - OCCLUDED_GAIN) * occ);
    let wClose = 1 - smooth(GUN_CLOSE_FADE[0], GUN_CLOSE_FADE[1], dist), wFar = smooth(GUN_FAR_FADE[0], GUN_FAR_FADE[1], dist);
    let wMid = Math.max(0, 1 - wClose - wFar);
    if (bank[names.close] && bank[names.mid] && bank[names.close][0] === bank[names.mid][0]) {
      // a recording: its close and mid layers are the same takes and its far one is cut from them. Two of them
      // at once would comb against each other (a hollow, phasing shot), so one plays, darkened by the air
      const far = dist > (GUN_FAR_FADE[0] + GUN_FAR_FADE[1]) / 2;
      wClose = far ? 0 : 1; wMid = 0; wFar = far ? 1 : 0;
    }
    const late = delay + dist / SPEED_OF_SOUND, prio = 7 - dist * GUN_PRIO_PER_METRE;
    const wet = envWet * Math.min(GUN_WET_MAX, 1 + dist / WET_METRES);
    let any = false;
    for (let i = 0; i < 3; i++) {
      const w = i === 0 ? wClose : i === 1 ? wMid : wFar;
      if (w < GUN_LAYER_MIN) continue;
      const d = SOUNDS[i === 0 ? names.close : i === 1 ? names.mid : names.far];
      // equal-power blend: two layers that do not line up add in power, not in level
      if (start(d, pos ? pool3d : poolFlat, d.vol * vol * att * Math.sqrt(w), pitch, late, prio, wet, !!pos, px, py, pz, dist, occ)) any = true;
    }
    return any;
  }

  function footstep(surface, gait, o) {
    const s = STEP_NAMES[surface] || STEP_NAMES[STEP_OF[surface]] || STEP_NAMES.concrete;
    const name = s[gait] || s.walk;
    if (o && o.pos) return play(name, o);
    // the listener's own feet: there, but under everything else
    ownStep.vol = OWN_STEP * (o && o.vol !== undefined ? o.vol : 1);
    ownStep.pitch = o && o.pitch ? o.pitch : 1;
    ownStep.delay = o && o.delay ? o.delay : 0;
    return play(name, ownStep);
  }

  function impact(surface, o) {
    const s = IMPACT_NAMES[surface] ? surface : IMPACT_OF[surface] && IMPACT_NAMES[IMPACT_OF[surface]] ? IMPACT_OF[surface] : 'concrete';
    if (ctx) {
      // a burst into one material: a few of its hits are heard, not every round
      const t = ctx.currentTime;
      if (t < (impactNext[s] || 0)) return false;
      impactNext[s] = t + IMPACT_GAP[s] * (0.7 + Math.random() * 0.6);
    }
    return play(IMPACT_NAMES[s], o);
  }

  const FOLEY = {
    mag_out: 'mag_out', mag_drop: 'mag_drop', pouch: 'pouch', mag_in: 'mag_in', bolt_back: 'bolt_back', bolt_release: 'bolt_release',
    slide_release: 'slide_release', cylinder_open: 'cyl_open', cylinder_close: 'cyl_close', shell_in: 'shell_in', raise: 'raise', lower: 'lower',
  };
  const PUMP = { bolt_back: 'pump_back', bolt_release: 'pump_fwd' };
  function foley(name, o) {
    let s = FOLEY[name] || (SOUNDS[name] && SOUNDS[name].group === G_HANDLE ? name : '');
    if (!s) { warnOnce('no foley named ' + name); return false; }
    // a shotgun's action is its pump, when the pump's recordings are there
    if (o && o.kind === 'shotgun' && PUMP[s] && bank[PUMP[s]]) s = PUMP[s];
    return play(s, o);
  }

  function ui(name, o) {
    return play(SOUNDS['ui_' + name] ? 'ui_' + name : name, o);
  }

  // ---- loops ----

  function loopLevel(h) {
    if (!h.pan) return h.d.vol * h.vol;
    const dist = Math.sqrt((h.x - lx) * (h.x - lx) + (h.y - ly) * (h.y - ly) + (h.z - lz) * (h.z - lz));
    return h.d.vol * h.vol * distGain(h.d, dist, h.d.max);
  }

  function startLoop(h) {
    if (h.state !== WAITING || !ctx || !bank[h.name]) return;
    const t = ctx.currentTime, d = h.d;
    h.src = ctx.createBufferSource();
    h.src.buffer = bank[h.name][0];
    h.src.loop = d.loop;
    h.src.playbackRate.value = h.pitch;
    h.gain = ctx.createGain();
    h.gain.gain.value = 0;
    h.src.connect(h.gain);
    const bus = d.bus === 'amb' ? ambBus : d.bus === 'ui' ? uiBus : sfxBus;
    if (h.placed) {
      h.pan = ctx.createPanner();
      h.pan.panningModel = opts.hrtf ? 'HRTF' : 'equalpower';
      h.pan.rolloffFactor = 0;
      if (h.pan.positionX) { h.pan.positionX.value = h.x; h.pan.positionY.value = h.y; h.pan.positionZ.value = h.z; } else h.pan.setPosition(h.x, h.y, h.z);
      h.gain.connect(h.pan); h.pan.connect(bus);
    } else h.gain.connect(bus);
    h.sentVol = loopLevel(h);
    h.sentPitch = h.pitch;
    h.gain.gain.setValueAtTime(0, t);
    h.gain.gain.linearRampToValueAtTime(h.sentVol, t + Math.max(0.005, h.fade));
    h.src.start(t);
    h.state = PLAYING;
    if (!d.loop) { h.state = STOPPING; h.deadAt = t + h.src.buffer.duration / h.pitch + 0.05; }
  }

  // Follows set() and a moving listener. An event goes to the audio thread only when the value really moved.
  function followLoop(h) {
    if (!h.gain || h.state === DEAD || h.fadingOut) return;
    const t = ctx.currentTime, level = loopLevel(h);
    if (Math.abs(level - h.sentVol) > 0.004 * (level + h.sentVol) + 1e-5) { h.gain.gain.setTargetAtTime(level, t, LOOP_SMOOTH); h.sentVol = level; }
    if (Math.abs(h.pitch - h.sentPitch) > 0.002) { h.src.playbackRate.setTargetAtTime(h.pitch, t, LOOP_SMOOTH); h.sentPitch = h.pitch; }
  }

  function setLoop(h, o) {
    if (!o || h.state === DEAD) return;
    if (o.vol !== undefined) h.vol = o.vol;
    if (o.pitch !== undefined) h.pitch = o.pitch;
    if (o.pos && h.placed) {
      if (o.pos.x !== undefined) { h.x = o.pos.x; h.y = o.pos.y; h.z = o.pos.z; } else { h.x = o.pos[0]; h.y = o.pos[1]; h.z = o.pos[2]; }
      if (h.pan) { if (h.pan.positionX) { h.pan.positionX.value = h.x; h.pan.positionY.value = h.y; h.pan.positionZ.value = h.z; } else h.pan.setPosition(h.x, h.y, h.z); }
    }
    if (ctx) followLoop(h);
  }

  function stopLoop(h, fadeSeconds) {
    if (h.state === DEAD || h.fadingOut) return;
    if (!h.gain) { h.state = DEAD; return; }
    const t = ctx.currentTime, fade = Math.max(0.005, fadeSeconds === undefined ? 0.3 : fadeSeconds), g = h.gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + fade);
    h.src.stop(t + fade + 0.02);
    h.fadingOut = true;
    h.state = STOPPING;
    h.deadAt = t + fade + 0.05;
  }

  function loop(name, o) {
    const d = SOUNDS[name];
    if (!d) { warnOnce('no sound named ' + name); return DEAD_LOOP; }
    if (!supported) return DEAD_LOOP;
    const pos = o ? o.pos : null;
    const h = {
      name, d, state: WAITING, vol: o && o.vol !== undefined ? o.vol : 1, pitch: o && o.pitch ? o.pitch : 1,
      fade: o && o.fade !== undefined ? o.fade : 0.3, placed: !!pos, x: 0, y: 0, z: 0,
      src: null, gain: null, pan: null, sentVol: 0, sentPitch: 1, fadingOut: false, deadAt: 0, set: null, stop: null,
    };
    if (pos) { if (pos.x !== undefined) { h.x = pos.x; h.y = pos.y; h.z = pos.z; } else { h.x = pos[0]; h.y = pos[1]; h.z = pos[2]; } }
    h.set = (p) => setLoop(h, p);
    h.stop = (fadeSeconds) => stopLoop(h, fadeSeconds);
    loops.push(h);
    startLoop(h);
    return h;
  }

  // ---- once a frame ----

  function update(dt) {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (suspendAt >= 0 && t >= suspendAt) { suspendAt = -1; if (realtime && !on) ctx.suspend().catch(noop); }
    if (convClearAt >= 0 && t >= convClearAt) { convClearAt = -1; conv[1 - convNow].buffer = null; }
    for (let i = loops.length - 1; i >= 0; i--) {
      const h = loops[i];
      if (h.state === WAITING) startLoop(h);
      else if (h.state === STOPPING && t >= h.deadAt) {
        h.gain.disconnect();
        if (h.pan) h.pan.disconnect();
        h.state = DEAD;
      } else if (h.pan) followLoop(h);
      if (h.state === DEAD) { loops[i] = loops[loops.length - 1]; loops.pop(); }
    }
    if (!on) return;
    // Sounds that were on their way and are now due.
    if (queued) {
      for (let i = 0; i < QUEUE_SIZE; i++) {
        const q = queue[i];
        if (!q.d || q.when - t > LOOKAHEAD) continue;
        if (t - q.when < STALE) launch(q.d, q.pool, q.vol, q.pitch, q.when > t ? q.when - t : 0, q.prio, q.wet, q.placed, q.x, q.y, q.z, q.dist, q.occ, q.take);
        q.d = null; q.pool = null;
        queued--;
      }
    }
    // Impulse responses for the other environments are made ahead of need, one every half second or so,
    // so walking through a door never waits for one.
    if (warmTick < AUDIO_ENVS.length * 30 && ++warmTick % 30 === 0) synthImpulse(AUDIO_ENVS[warmTick / 30 - 1], ctx.sampleRate);
    // Indoors and out: the beds follow the listener smoothly (a doorway takes about a second), the reverb
    // switches with a margin; an ambience recording that has arrived starts.
    const amb = ambKind && AMBIENCES[ambKind];
    if (amb && amb.room && indoorNow !== indoorWant) {
      const step = dt * 1.2;
      indoorNow = Math.abs(indoorWant - indoorNow) <= step ? indoorWant : indoorNow + Math.sign(indoorWant - indoorNow) * step;
      applyBed(0.6);
      if (reverbFor() !== revName) applyReverb(0.4);
    }
    bedCheckIn -= dt;
    if (bedCheckIn <= 0) {
      bedCheckIn = 0.5;
      const [wantOut, wantIn] = bedNames();
      if (wantOut !== bedOut.name || wantIn !== bedIn.name) applyBed(2.5);
    }
    if (bedOn && envName === 'yard' && revName === 'yard' && indoorNow < 0.5) {
      creakIn -= dt;
      if (creakIn <= 0) {
        creakIn = CREAK_GAP[0] + Math.random() * (CREAK_GAP[1] - CREAK_GAP[0]);
        const a = Math.random() * 6.283, r = CREAK_RANGE[0] + Math.random() * (CREAK_RANGE[1] - CREAK_RANGE[0]);
        scratchPos[0] = lx + Math.cos(a) * r; scratchPos[1] = ly + 1 + Math.random() * 3; scratchPos[2] = lz + Math.sin(a) * r;
        scratchOpts.vol = 0.5 + Math.random() * 0.5;
        play('creak', scratchOpts);
      }
    }
  }

  function stats() {
    let active = 0;
    if (ctx) { const t = ctx.currentTime; for (let i = 0; i < voices.length; i++) if (voices[i].src && t <= voices[i].endT) active++; }
    stat.state = ctx ? ctx.state : supported ? 'locked' : 'unsupported';
    stat.voices = active;
    stat.loops = loops.length;
    stat.waiting = queued;
    stat.rendered = bankStats.rendered; stat.total = bankStats.total;
    stat.buildMs = bankStats.buildMs; stat.sliceMs = bankStats.sliceMs; stat.wallMs = bankStats.wallMs; stat.seconds = bankStats.seconds;
    return stat;
  }

  function dispose() {
    if (music.el) { music.el.pause(); music.el.removeAttribute('src'); music.el = null; music.want = false; }
    for (let i = 0; i < loops.length; i++) stopLoop(loops[i], 0.01);
    if (ctx && ownsContext && ctx.close) ctx.close().catch(noop);
    ctx = null;
    supported = false;
  }

  if (supported && opts.render !== false) render();

  return {
    unlock, setEnabled, setVolume, hush, setListener, setEnv, setAmbience, setIndoor, play, gunshot, footstep, impact, foley, ui,
    say, loop, update, render, startMusic, setMusicLevel, musicState, musicSeek,
    get ready() { return ready; },
    get files() { return files; },
    progress: () => (bankStats.total ? bankStats.rendered / bankStats.total : 0),
    has: (name) => !!bank[name],
    takes: (name) => (bank[name] ? bank[name].length : 0),
    recorded: (name) => !!fromFile[name],
    stats,
    context: () => ctx,
    dispose,
  };
}
