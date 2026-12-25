# audio.js

Sound and music without asset files: 160+ synthesised effects, 14 generated songs that follow the game's intensity, packaged files when you
have them, one mixer for everything. Sounds are rendered once in a worker and then played as plain buffers, so a busy scene is cheap on phones.

## Copy and paste
```js
import { createAudio } from '../../../shared/audio.js';

const audio = createAudio({
  music: { lobby: 'cozy', match: 'battle' },            // your names -> preset, file or song object
  sounds: {
    hit: 'swordHit',                                    // your name -> ready sound
    roar: './assets/roar.mp3',                          // packaged file
    step: ['./assets/s1.mp3', './assets/s2.mp3'],       // random variants
    thud: { use: 'land', level: -14 },                  // ready sound, changed
  },
  preload: ['ui', 'jump', 'land', 'coin', 'explosionSmall'],  // names or whole groups
  space: 'arena',
});

return { sound: audio.enabled, focus, viewport /* ... */ };   // ONVO's sound switch

// anywhere, any time
audio.play('tap');
audio.play('coin', { detune: 100 * combo });            // one semitone higher per combo step
audio.play('explosionBig', { pos: bomb.position });     // {x,y,z} or [x,y,z]
const engine = audio.play('engineLoop', { follow: car.position });
engine.set({ rate: 0.8 + speed / 20, volume: 0.6 });    // smooth, call it every frame if you like
engine.stop(0.3);

audio.listener({ x: me.x, y: me.y, z: me.z, yaw: cameraYaw });  // every frame
audio.music.play('match', { intensity: 0.35 });
audio.music.intensity(1);                               // last 30 seconds
```
With `stage.js`: `createStage({ game, sound: (name) => audio.play(name) })`. All its names exist here.

You do not need to unlock anything: the device opens on the first tap, click or key. Sounds asked for before that are dropped,
loops and music start as soon as it is open.

## API
`createAudio(options)`

| Option | Default | |
|---|---|---|
| `sounds` | `{}` | name -> ready sound name, file path, array of files (variants), ArrayBuffer, AudioBuffer, recipe, `{ use, ...changes }` or `{ url, volume, bus, loop, loopStart, loopEnd, gap, max, priority, vary, fallback }` |
| `music` | `{}` | name -> preset, file path, song object, `{ song, volume }` or `{ url, volume, loopStart, loopEnd, stream, key }` |
| `preload` | `[]` | names and groups to synthesise at once. Everything else is made on first use (about 10-40 ms later) |
| `volume`, `volumes` | `0.9`, all 1 | master, and `{ sfx, ui, music, ambience }` |
| `spatial` | `{ near: 5, far: 70, rolloff: 1, width: 0.85 }` | in YOUR world units: full volume inside `near`, silent at `far` |
| `space` | `'open'` | world reverb |
| `voices` | `32` | sounds at once. The least important one gives way |
| `background` | `'mute'` | `'play'` keeps sounding in a hidden tab |

| Method | |
|---|---|
| `play(name, { volume, rate, detune, pan, pos, follow, near, far, delay, loop, fadeIn, priority, vary, bus, duck })` | Returns a handle, always (a silent one if the sound was dropped), so no null checks. `detune` is in cents, `delay` in seconds, `vary: false` turns random variation off |
| handle `.stop(fade)` `.fade(volume, seconds)` `.set({ volume, rate, detune, pan, pos, near, far }, seconds)` `.playing` | |
| `stop(name?, fade)` | all sounds of a name, or all sounds |
| `define(name, value)` | add or replace a sound later |
| `preload(...names)` | promise, for loading screens |
| `listener({ x, y, z, yaw })` | ears. A three.js camera or mesh works too |
| `enabled(on?)` | give it to ONVO as `sound`. Fades, then puts the device to sleep |
| `volume(bus, value)` | `'master' 'sfx' 'ui' 'music' 'ambience'`; without value it reads |
| `duck(amount, seconds)` | pull music down for a moment. Loud library sounds do it by themselves |
| `muffle(amount, seconds)` | 0..1: knocked out, under water, paused. UI stays clear |
| `space(name)` | `none open room hall arena street forest cave water` |
| `music.play(name, { fade, intensity, volume, restart, seed })` | cross-fades. The same name again does nothing, so you may call it every frame |
| `music.stop(fade)` `music.intensity(0..1)` `music.tempo(0.5..1.6)` `music.name` `music.presets` `music.define(name, value)` | |
| `unlock()` | optional, returns a promise of true when audible |
| `stats()` | `{ state, voices, waiting, worker, megabytes }` |
| `dispose()` | closes the device, stops the worker, removes listeners |

`soundNames()` lists all sounds, `renderOffline(scene, { seconds })` renders a scene to an AudioBuffer (tests, baking).

## Ready sounds
Case, spaces and dashes do not matter: `'goal horn'` is `goalHorn`. Common synonyms work too (`click`, `select`, `cancel`, `boom`, `heal`, `cheer`, `footstep` ...).

| Group | Names |
|---|---|
| `ui` | tap hover confirm back error tick tock toggle open close message notify join leave ready pick announce warn emote keyTap |
| `match` | countdown go whistle whistleLong whistleEnd goalHorn warHorn win lose draw roundStart roundEnd fanfare tada drumroll |
| `collect` | coin coins pickup gem powerUp powerDown levelUp unlock sparkle heart cash chest |
| `move` | jump doubleJump land landHeavy dash slide whoosh whooshBig cloth roll swim climb |
| `steps` | stepGrass stepStone stepWood stepMetal stepWater stepSand stepSnow |
| `combat` | swordSwing swordHit parry block bowDraw arrowRelease arrowFly arrowHit hit punch crit hurt death revive explosionSmall explosionBig cannon shot laser zap shieldBreak stun slam |
| `magic` | castFire castIce castLightning castHeal castShield castDark freeze teleport spell chargeUp |
| `ball` | kick kickHard bounce net post bat |
| `crowd` | crowdCheer crowdOoh crowdBoo applause |
| `props` | door doorClose crateBreak glass pageTurn stamp typewriter bell bigBell gong scan hammer build upgrade grassCut fuse alarm heartbeat camera crunch gulp lever |
| `comic` | pop boing honk clownHorn squeak quack slideUp slideDown splat splash bubble tauntWhistle sadTrombone rimshot wobble kazoo |
| `loops` | engineLoop mowerLoop hoverLoop electricLoop rollLoop windLoop rainLoop oceanLoop streamLoop underwaterLoop fireLoop birdsLoop cricketsLoop caveLoop crowdLoop tensionLoop |

Loops loop by themselves until `stop()`. Melodic sounds (coin, win, confirm ...) are tuned to the key of the song that is playing.

## Songs
| Preset | Feels like | Meter, tempo |
|---|---|---|
| `sunny` | bright arcade: marimba, ukulele, claps | 4/4, 116 |
| `reef` | underwater mystery: vibraphone, glass, kalimba | 4/4, 80 |
| `nightmarket` | neon night market: koto, electric piano, lazy hip-hop beat | 4/4 swing, 88 |
| `village` | Balkan village dance: accordion, tambura, darbuka | 7/8 (3+2+2) |
| `battle` | heroic battle: horns, string ostinato, taiko | 4/4, 138 |
| `tournament` | medieval fair: recorder, lute, frame drum | 6/8 |
| `lounge` | supermarket bossa: flute, nylon guitar, rim clicks | bossa, 136 |
| `street` | street football funk: slap bass, clavinet, brass | 4/4 swing, 104 |
| `island` | island adventure: steel pan, congas | 4/4, 104 |
| `chaos` | comedy chase: clarinet, pizzicato, tuba | 4/4, 150 |
| `cozy` | quiet lobby: soft piano, electric piano | 4/4 swing, 76 |
| `pixel` | retro console action | 4/4, 150 |
| `turbo` | racing synthwave | 4/4, 128 |
| `haunted` | creepy music-box waltz | 3/4, 100 |

Every song has the same dial. `intensity` 0 is a sparse bed, 0.3 adds bass and light drums, 0.6 is the full band, 1 adds brass, doubles and
busy percussion and pushes the tempo a little. Good defaults: lobby 0.15, round 0.45, last 30 seconds 0.9, results 0.3. Drive it from state
(`0.35 + 0.5 * danger`), every client on its own. Instruments fade within a second, new patterns start on the next bar.

## Your own sounds
A recipe is data. One layer, or `layers: [...]` played together. Loudness is set by `level` in dB, not by juggling gains.
```js
audio.define('zing', {
  level: -18, reverb: [0.8, 0.15],
  layers: [
    { wave: 'saw', freq: [300, 1800, 0.12], unison: [3, 14], decay: 0.25, lowpass: [4000, 800] },
    { wave: 'noise', bandpass: [800, 5000], q: 1.2, attack: 0.05, decay: 0.2, volume: 0.4 },
    { at: 0.1, notes: 'C6 E6 G6', step: 0.05, fm: [2, [1.2, 0.05, 0.2]], decay: 0.4, volume: 0.5 },
  ],
});
```
Values marked ~ may be a number, a glide `[from, to, seconds]` or points `[[time, value], ...]`. Frequencies are Hz or note names (`'F#4'`).

| Layer field | Meaning |
|---|---|
| `wave` | `sine tri saw square pulse`, harmonic levels `[1, 0, 0.3]`, `noise pink brown`, `chip` (console noise), `dust` (`freq` random clicks per second), `metal` (cymbal), `modal` (struck object), `pluck` (string) |
| `freq` ~, `bend: [semitones, seconds]`, `vibrato: [Hz, semitones, delay]`, `unison: [voices, cents]`, `fm: [ratio, index ~]` | pitch |
| `modes` | for `modal`: `bar marimba wood stone glass bell metal blade drum` or `[[ratio, level, ring], ...]` |
| `attack`, `hold`, `decay` | seconds. `decay` ends in silence. `curve` 3 is round, 5.5 default |
| `volume` ~, `pan`, `width` (0..1 stereo), `tremolo: [Hz, depth]`, `gust: [Hz, depth]` (random swell) | level |
| `lowpass` ~, `highpass` ~, `bandpass` ~, `q`, `wander: [Hz, octaves]`, `vowel: 'a e i o u'`, `drive`, `crush: [bits, Hz]` | tone |
| `at`, `notes: 'C5 E5+G5 . -'` with `step`, `repeat: [times, gap, fade, freq factor]`, `scatter: [count, seconds, octaves, front-loading]` | when |

| Recipe field | Meaning |
|---|---|
| `level` | loudness in dB: UI -26, steps -29, hits -15, explosions -10, ambience -31 |
| `echo: [seconds, feedback, mix]`, `reverb: [seconds, mix, damping]`, also `lowpass highpass drive crush` on the sum | effects |
| `loop: seconds` | seamless loop of that length |
| `bus`, `priority` 0..10, `max` copies, `gap` seconds between starts, `variants`, `vary: [cents, volume]`, `duck: [amount, seconds]`, `tonal` (written in C, follows the music) | playback |

## Your own songs
Copy a preset from `music-engine.js` (`import { songs }`), change it, pass it as `music: { mine: { song } }`. Tokens in a bar share its length.
- `notes: { A: "5 . 3 5 | 1' - 7 [6 5]" }` scale degrees, `'` up and `,` down an octave, `#4 b7`, `-` holds, `.` rests, `~` grace note, `*` roll
- `chords: { A: 'Dm9 | G13 | Cmaj9 | A7b9' }`, `comp: 'x . D u 1 2 3 b'` hits, strums, single chord tones, bass note
- `bass: '1 - . 5 . 8 a'` chord degrees, `a` leads into the next chord, `beat: { kick: '8...8...', hat: '5.3.5.3.' }` velocity per step
- `on: [0.4, 0.6]` / `off: [...]` where a track fades in or out on the intensity dial, `form: 'A A2 B'` (`A2` falls back to `A`)

## Pitfalls
- Safari does not play Ogg Vorbis everywhere. Ship mp3 or m4a, or give `{ url: 'hit.ogg', fallback: 'swordHit' }`.
- Paths are strings relative to `index.html`. In the `script` packaging only `data:` URLs and synthesised sounds exist.
- `pos` is copied. For something that moves use `follow: mesh.position` (not a reused temp vector) or `handle.set({ pos })`.
- 2D games: pass pixels, set `spatial: { near: 200, far: 1200 }` and call `listener({ x: camera.x, y: camera.y })`.
- Third person: put the listener at the player, not at the camera, but use the camera's yaw.
- Long tracks decode to about 10 MB per minute and channel pair. Use `{ url, stream: true }` for anything over two minutes.
- Do not send sounds over the network. Derive them on every client from the same events that drive particles.
- The same sound within `gap` (40 ms by default) is dropped on purpose. Use `delay` for rhythms.
