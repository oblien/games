# Archery: code map of the captured original

Written for engineers who never opened this code. `A` = the captured game, `S/ref/games/games/archery` (`S` = scratchpad, see the
swarm brief), all code paths below are relative to `A/src` unless they start with `assets/`. Lines are exact for that copy.
Marks: **[RUN]** measured by a script in section 1, **[READ]** read in the code, **[OPEN]** not verified.

## 0. Verdict

- Readable ES modules, no build step, not minified. three.js r160 is vendored. 207 files, 44 MB.
- It was already an online game for another host ("Mindblown"): pure 20 Hz sim, view codec, snapshot interpolation, own-archer
  prediction, bot fill, seat <-> bot swap. The transport is useless for us, everything above the transport is good.
- `sim.js` (703 lines, zero imports) runs in plain Node, is deterministic and its state is plain JSON. **[RUN]**
- The original battle client runs **unmodified** on an injected `ctx.net` object. Proven in Node with a DOM stub: 8 archers,
  2,099 frames, fed by the original server rules. **[RUN]** That object is the seam.
- **Recommendation: keep the sim and the battle renderer, replace everything around them** (section 10).
- Three things must be fixed or the online game is bad:
  1. **No lag compensation.** A dead-on shot at a strafing target hits 3-6 % of the time at 60-200 ms RTT. With rewind + sub-tick test 100 %. **[RUN]**
  2. **Archers are 54,000 triangles each** and are built on first sight: 3.0 s frozen in one frame for 8 archers. **[RUN]**
  3. **15 MB of class FBX bodies are never drawn.** Only their skeleton and clips are used. **[RUN]**

## 1. Checks that were run

Scripts live in `S/work/archery/lab/` (temporary folder). Node 24 on a busy shared server, so times are upper bounds.

| Script | Question | Result |
|---|---|---|
| `simbench.mjs` | Sim in Node, cost, sizes | 5-15 us per tick, same seed = same hash, JSON round trip mid-match = same hash |
| `rulesbench.mjs` | Shipped `dist/rules.js` with 8 seats | works; `CFG` identical to `sim.js`; leave -> bot, return -> human, late join OK |
| `lagfair2.mjs` | Hit rate against latency | table in section 5 |
| `tickrate.mjs` | Sim at 20 / 30 / 60 Hz | 32.5 / 31.1 / 29.5 kills per min, bot hit rate 43 / 42 / 39 %: the step can be changed |
| `warnode.mjs`, `warnode2.mjs`, `warspec.mjs` | Original client on `ctx.net`, draw census, no own player | runs; numbers in section 9; no own player = crash |
| `viewsame.mjs` | Is one broadcast enough for all seats | yes |
| `three180.mjs` | One IIFE bundle, three 0.180 | IIFE OK (1.2 MB with three); client runs on 0.180; all 39 shader-patch anchors still exist |
| `fbxinfo.mjs` | FBX contents | six rigs: same 44 bones, rest pose differs by at most 6 mm |
| `assets.mjs`, `shrink.mjs` | Asset census, re-encoding | section 7 |
| `predbug.mjs` | Prediction while drawing | original bug found, section 12 |

Not run: any browser, any GPU frame, the ONVO sandbox itself.

## 2. How the original runs

- `index.html`: canvases `#gl` (3D), `#hud` (2D), DOM `#ui`, `#overlay/#panel`, `#boot`; 9 CSS files; `ui/boot.js` (loading bar), then `main.js`.
- `main.js` (top-level await): renderer -> profile -> progress -> input -> cosmetics -> ui -> **town** -> war -> chat -> net -> post.
  Modes `boot | menu | town | war` through `setMode`. The town is built even if you only want a battle.
- `frame(now)`: `dt` capped at 0.1 s, `tick(dt)`, render, post, HUD. `schedule()` uses rAF, `setTimeout(50)` when hidden.
- Fixed step only in the sim: `CFG.TICK = 1/20`. Offline accumulator in `war/index.js` `update()`; online the room is the clock.
- Shadows: `shadowMap.autoUpdate = false`, refreshed every 2nd-3rd frame or while moving. `adaptResolution` steps `renderScale` and `gfx.tier` down.
- Match state for the client is one module-global object: `W` in `war/ctx.js` (state, archers, looks, camera, juice timers). One match per page.

## 3. File map

| Keep (copy to `src/`, adapt) | Role |
|---|---|
| `sim.js` | the whole game rules, bots, arena layout |
| `net/codec.js` | `encodeView` / `decodeView`, Sim-shaped state on the client |
| `war/index.js` | match controller, interpolation, prediction, input read |
| `war/world.js`, `camera.js`, `hud.js`, `damage.js`, `pins.js`, `feel.js` | archers, arrows, view, 2D HUD, damage numbers, stuck arrows on bodies, shake / slow-mo / call-outs |
| `war/arena.js`, `horizon.js`, `flames.js` | castle arena, distant hills, braziers |
| `war/dragon.js`, `ultimate-vfx.js`, `streak-aura.js` | bow spirits, ultimate magic, kill-streak glow (all cosmetic, one batch each) |
| `war/bows.js`, `rewards.js` | bow balance, ranking |
| `shared/*` | characters, input, camera follow, shot guide, fx, post, audio, textures, gfx tier |
| `cosmetics/*` | races, outfits, sculpted bows, hair, helmets, mantles |
| `fx/*`, `ui/ribbon.js`, `progress/showcase.js`, `progress/bow-mastery.js` | small helpers the battle imports |
| `town/{builder,joinery,textures,garden,meadow,woodland,layout}.js` | building kit used by `arena.js` (46 KB minified) |

The battle client is 416 KB minified game code in 81 modules, without three. **[RUN]**

| Useful to mine, do not ship as is | Why |
|---|---|
| `dist/rules.js` | generated; its adapter source is not in the capture. Port `cleanInput`, `applyLook`, `slotTeam`, `arenaNewcomer`, "late packet is not a release", `wantBow` |
| `town/yard.js` (793 lines) | practice range: targets at 10/20/30/40 m, one on a rail at 25 m, ring scoring. Base for a target contest |
| `progress/precision.js` | 5-arrow course scoring (`precisionPoints`) |
| `ui/charpreview.js`, `ui/sanctum.js` | 3D hero preview for a hero picker (renders through the main renderer into a target) |
| `ui/tutorial.js` | first-match hints |

Drop: `main.js` (rewrite), `net/{index,transport,local,local-room,local-host.worker,mbLive,socket,town}.js`, `chat/*`, the other `town/*`, most
of `ui/*`, `progress/{league,season,saves,ui,progression,index}.js`, `war/runs.js`, `war/tuning.js`.

## 4. Simulation (`sim.js`)

World: metres, `x, y` on the ground, `z` up (three.js: x -> x, y -> z, z -> y). Flat 64 x 44 m, no jump, no crouch.
23 axis-aligned walls `{x, y, w, h, ht}`: 1.1 m shoot-over, 2.1 m medium, 3-4 m full cover. 10 spawns.

**State** `init({seed, mode:'ffa'|'team', players, adaptive, intro})`
`{ t, tick, seed, mode, players[], arrows[], stuck[], events[], feed[], firstBlood, over, winner, teamKills, winnerTeam, nextId, wind, ... }`

**Player** `id name color bot bow team  x y px py vx vy  aimX aimY aimP  hp alive ult armed respawnT invulnT  drawing drawT  dodgeT dodgeCd dx dy
kills deaths streak best lastKiller pins[] brain nextShotTick lastTap pull`

**Arrow** `id owner team  x y z vx vy vz px py pz  age dmg hdmg pushScale ultimate arc pull`

**Input per player and tick** `{ mx, my (world direction), ax, ay (aim direction), ap (pitch), draw (held), tap (press id), dodge, ultimate }`

**Events** (cleared at the start of each `step`) `spawn dodge arm shot stick hit kill over wind`

| Function | Line | Note |
|---|---|---|
| `init` / `respawn` / `faceOpponent` | 190 / 235 / 223 | respawn picks the spawn by distance to enemies |
| `step(s, inputsById)` | 274 | moves everybody, then `stepArrows` |
| `movePlayer(s, p, inp, dt)` | 313 | dodge, draw, release -> `fire`, walk, wall slide. Also used for client prediction |
| `fire` | 364 | creates the arrow, consumes the ultimate, ends spawn protection |
| `collideBody` / `arrowSurface` | 385 / 403 | circle vs walls / segment vs walls and ground (also used by the aim guide) |
| `stepArrows` | 427 | 12 substeps, `bodyEntry` (160) against every living enemy |
| `ultimateImpact` | 474 | storm bow = lightning to a second target, void bow = pull |
| `hit` / `damage` / `endMatch` | 503 / 521 / 542 | headshot above z 1.45; score, feed, win check |
| `setBot` / `botInput` / `botSkill` / `seekCover` | 554 / 589 / 566 / 579 | bots return the same input object as people |

Numbers: 100 HP, body 34, head 70, dodge 0.18 s at 15 m/s (arrows pass through), cooldown 1.2 s, respawn 3 s, spawn shield 2 s,
walk 6.6 m/s, 4.2 m/s while drawing, full draw 0.18 s, recovery 0.45 s, first to 10 (ffa) or 20 (team), 300 s.
**Arrows fly 300 m/s in a straight line** (15 m per tick), so it plays like hitscan. Hit radius 0.5 m.
8 bows in `war/bows.js`: hunting, long, recurve, heavy, frost, wild, storm, void.
Randomness: only `rand(s)` (seed in the state). `Math.random` appears in visuals only.

Match facts, bots only **[RUN]**: 1v1 131-203 s, 3v3 83-109 s, 4v4 74-84 s. 3.7 shots/s for 8 archers.

## 5. The existing netcode

- **Host rules** `dist/rules.js`: `init(seats, rng, context) / step(st, inputs, dt, rng, seats) / view(st, seat) / done(st)`.
- **View** (`net/codec.js`): `{ v, k: tick, t, you, m, o, tk, p: rows, a: arrows, e: events, S: roster (full view only), SK: stuck arrows (on join) }`.
  `decodeView(prev, view, 'you')` rebuilds a Sim-shaped state and renames your own id to `'you'` (constant `ME`). It needs one view with `S` first.
- **Sizes** **[RUN]**, JSON bytes, one view without roster:

| | p50 | p95 | max | with roster + stuck |
|---|---|---|---|---|
| 1v1 | 319 | 431 | 844 | 2,243 |
| 4v4 | 981 | 1,254 | 1,725 | 3,698 |
| 8 ffa, hard bots | 1,116 | 1,362 | 1,909 | 3,895 |

  Fits one 2 KB motion frame. The view differs per seat only in `you`, so **one broadcast serves everybody** (1,200 of 1,200 views identical **[RUN]**).
  Raw state is up to 28 KB (stuck arrows), too big for the 8 KB checkpoint. The full view fits.
- **`ctx.net` contract used by the battle** `{ onTick(fn) -> unsubscribe, send(input), isOnline(), leave() }`, tick = `{ view }` (the battle reads nothing else from it).
- **Client smoothing** (`war/index.js`): `netCapture` 62, `netFrame` 91 (renders `NET_DELAY` = 100 ms behind on a smoothed clock, copes with skipped
  ticks), `predictMe` 142 (runs `Sim.movePlayer` on a scratch copy, soft pull, snap above 1.5 m), `onNetTick` 304.
  `renderTick` (line 53) is exactly the tick the player is looking at. That is the number to send with a shot.

**Why shots feel unfair** **[RUN]** `lagfair2.mjs`: target strafes at 6.6 m/s, shooter aims exactly at the body on the screen, open field.

| Range | RTT | Original | Rewind | Rewind + sub-tick |
|---|---|---|---|---|
| 6 and 12 m | 0 ms | 100 % | 100 % | 100 % |
| 6 and 12 m | 60-200 ms | 3-6 % | 100 % | 100 % |
| 20 m | 0 ms | 3 % | 3 % | 100 % |
| 20 m | 60-200 ms | 3-6 % | 3-6 % | 100 % |

Reading: (1) the host tests arrows against current positions, a runner has left the 0.5 m cylinder after 76 ms. (2) Even with no latency, beyond
15 m the arrow needs a second tick and the victim jumps a whole tick at once. Both need fixing. The tested patch is in section 11.

## 6. Rendering and presentation

**Archers** (`war/world.js`, `shared/characters.js`, `cosmetics/`)
- Create: `syncWorld` sees an unknown player id -> `makeArcherFor` (25) -> `makeAnyArcher(char, color, parent)` -> `W.onArcher` -> `cosmetics.applyLook(model, look)`.
  `applyLook` dresses the body on the CPU (`wardrobe.js dress`, `armor.js forgeArmor`). This is the 3 s hitch.
- Look: `{ outfit, bow, race, skin, hair, helmet, level, mastery, crests, cape }`. Races elf, orc, ape, dragonborn; `skin` 0-5 = three tones, even male, odd female; 9 outfits, 8 bows.
- Animate: `animateArcher(A, p, dt, speed, dir, pitch)`: two mixer layers (legs / upper body), procedural draw, aim and release, roll, death.
- Remove: only `clearWorld()` (166) removes archers. A player who leaves must stay as a slot (bot) or you add a removal.

**Arrows**: one `Group` with 4 meshes per flying arrow in a Map (326 add, 370 remove), not pooled. Arrows in walls: 4 `InstancedMesh`. Arrows in bodies: `pins.js`.
**Effects**: `world.handleEvents(state, sound)` (452) turns sim events into particles, sounds, numbers. It is the only place where events become feedback.
**Camera** (`war/camera.js`, `shared/follow.js`): over the shoulder, boom 3.15 m, FOV 74, 15 degrees zoom while drawing, wall clearance from `WALLS`, V = first person, death cam.
**Aim** (`shared/shot-guide.js`): `solve()` casts the crosshair ray through walls and bodies and returns the aim that is sent. Keep it, third person aiming depends on it.
**HUD** (`war/hud.js`): 2D canvas, `drawHud(dt)`. Timer top centre, scoreboard top right, touch buttons `fireBtn` 21, `ultimateBtn` 22, `dodgeBtn` 56.
  No safe-area support at all: positions use the raw canvas size, ONVO's bar covers timer and scores.
**Input** (`shared/input.js`): WASD, mouse hold and release, right mouse / Space / Shift dodge, Q ultimate. Touch: left 40 % is the stick, FIRE button drags the view.
**Audio** (`shared/audio.js`): one sprite `effects.wav`, clip table in `sound-bank.js` in **32 kHz frames**; `sfx.*` calls; `landscape('war')` = music + crowd.
**Quality** (`shared/gfx.js`): tier 0/1/2 from the GPU name, every touch device is 0. `shared/post.js`: MSAA, bloom, AO (tier 2), grade; off on touch.
**Saves**: `profile.js` uses localStorage inside try/catch; `restoreSnapshot(snapshot)` is the hook for `game.storage`.

## 7. Assets

| File | Size | What | Decision | After, measured |
|---|---|---|---|---|
| 6 class `.fbx` (Ranger, Rogue, Monk, Cleric, Warrior, Wizard) | 14,782 K | CC0 Quaternius, 44 bones, 11-15 clips each | bake 1 skeleton + needed clips offline | about 64 K raw floats |
| `anim/ual.fbx` | 2,453 K | 7 clips (run, walk, idle, hit, death, roll, jog), CC0 | bake into the same file | 645 K raw floats |
| 7 class `.png` | 1,499 K | textures of bodies that are never visible | drop | 0 |
| `fantasy/*.glb` (8) | 4,612 K | the real bodies, 13-18k triangles, custom attributes `_PANEL _RIG _BLEND` | meshopt | 908 K |
| `fantasy/*.jpg` (24) | 2,230 K | 1024 px skins, 3 per body | 768 px WebP | 360 K |
| `arena/arena.glb` | 3,379 K | castle kit, Draco, 13 meshes without materials, 186,813 triangles | meshopt, needs a real decimation | 3,409 K |
| `tex/painted/*` (10) | 1,288 K | 1024 px tiles + normals, reusable elsewhere | WebP | 350 K |
| `audio/effects.wav` | 4,152 K | 66 s mono sprite | MP3 96k | 780 K |
| `audio/soundtrack-a_battle.mp3` | 751 K | 32 s loop | 112k | 438 K |
| `audio/arena-crowd-no-wind.mp3` | 189 K | 12 s ambience | 80k | 118 K |
| `sky/clouds.webp`, `tex/oldcity/sky.jpg` | 529 K | sky | keep | 529 K |
| `loading.webp` | 255 K | loading art 1671 x 941 | 1280 px | 120 K |
| fonts (4 woff2) | 69 K | Cinzel, impact figures, Source | keep | 69 K |
| `props/*.glb`, folk music, town ambience | 4.9 MB | town only (`props.glb` is nice reusable dressing, 8,884 triangles) | drop | 0 |

Expected total with code (1.2 MB) and the baked rig (under 0.8 MB): **about 9 MB instead of 44 MB**. The rig bake itself is not done yet. **[OPEN]**
Licences: characters and animations CC0 (Quaternius). Audio and painted textures carry no licence note in the capture. Say so in `art/CREDITS.md`.

## 8. What breaks in the ONVO sandbox, and the fix

| Breaks | Where | Fix |
|---|---|---|
| three r160 `FileLoader` calls `fetch(new Request())`, ONVO only patches string fetches | `characters.js:215`, `fantasy.js:48-52`, `war/arena.js:607-611` | `fetch('./assets/x.glb')` as string -> ArrayBuffer -> `loader.parseAsync` (shared `assets.js`) |
| `new URL('../../assets/..', import.meta.url)` throws "Invalid URL" with a blob or missing base **[RUN]** | `shared/audio.js:5` (at import), `shared/style.js:27`, `shared/oldcity.js:11`, `town/builder.js:434`, `war/arena.js:609` | plain relative strings |
| Top-level await in `shared/three.js` stops an IIFE build **[RUN]** | `shared/three.js:6,23,24` | static imports, then the IIFE builds |
| Import map and `?v=` keys, 207 files | `index.html` | one esbuild bundle |
| Draco decoder worker | `war/arena.js` | re-encode at build time with meshopt |
| localStorage, sessionStorage | `profile.js`, `ui/boot.js`, `progress/*` | `game.storage` + `profile.restoreSnapshot` |
| WebSocket, BroadcastChannel, Worker, Mindblown API | `net/*`, `chat/*` | drop, shared `net.js` |
| `confirm`, `prompt`, `navigator.share`, `history.replaceState`, `?room=` links | `ui/coop.js`, `progress/*` | drop, `game.openRoom()` |
| Canvas text before the font is ready | `war/hud.js` | `await document.fonts.load(...)` before the first HUD frame |

No `eval` or `new Function` in shipped code. `TextureLoader` with plain relative strings works as it is. **[READ]**

## 9. Cost

Census of the running client, 8 archers, third person **[RUN]** (counts, not GPU time):

| | Draws | Triangles | Shadow draws | Shadow triangles |
|---|---|---|---|---|
| Phone tier 0 | 259 | 918,705 | 133 | 697,258 |
| Desktop tier 1 | 225 | 1,195,047 | 97 | 725,336 |
| Desktop tier 2 | 192 | 1,272,002 | 61 | 670,342 |

Draws move by about 40 with active effects. Where it goes (tier 1): 8 archers 441 k, arena kit 187 k, other static 257 k, grass and ferns about 270 k.
One archer: body with armour 34-52 k, hair 8 k, bow 12 k; 7-15 draws.

CPU: `war.update` averages 4.5-13 ms in Node, depending on how busy this server was, `animateArcher` is 63 % of it (mixer 25 %, foot lift 11 %, IK pose 10 %). HUD 0.2-0.3 ms.
Startup on the same server: 5.3 s of FBX parsing, 3.4-6.3 s arena building, 3.0 s in one frame for dressing 8 archers.

Hotspots in order:
1. Archer level of detail. Decimated bodies for remote archers, cheap shadow casters.
2. Dress archers during loading or the lobby, one per frame, or bake dressed bodies offline.
3. Bake rig and clips, no FBX parser at runtime.
4. Arena kit: merge is fine (12 draws), triangles are not. Decimate in Blender for phones. Automatic simplify only got 187 k -> 162 k.
5. Animate far archers at half rate.

## 10. Recommended strategy

**Extract the headless sim (it already is one), run it on the host, and keep the original battle renderer behind its `ctx.net` / Sim-shaped-state seam.**

Evidence: the sim runs, serialises and replays in Node; the client runs unmodified on a fake `ctx.net`; views fit the motion budget; the client bundles
to one file and runs on the shared three 0.180.

Rejected:
- *Wrap the whole game and sync entities*: drags along town, chat, league, foreign transports, 44 MB, and keeps the unfair hits.
- *New sim, keep the renderer*: throws away tuned movement, eight bows, six bot styles, for no gain. The state shape would have to be copied anyway.
- *Rebuild with the art only*: the look lives in code (sculpted armour and bows, shader patches, grass, building kit), not in files.

```
host browser                                       every browser (host included)
 shared net.js -> inputs by seat                    shared input.js / original input.js -> readInput()
      |                                                   |  signal: movement, 12/s     emit: shot, dodge, ultimate
 cleanInput -> Sim.step (30 Hz) -> modes hooks            v
      |-- encodeView ---- signal 10-15/s ---------> ctx.net.onTick -> decodeView -> netFrame -> syncWorld -> camera -> HUD
      |-- events ---- emit, one batch per tick ---> handleEvents (sound, particles, feed)
      '-- full view ---- save (checkpoint) -------> late join, host change
```

Use this one path for solo too (host with zero latency). Do not keep the separate offline loop.

## 11. The seams, concretely

**A. Transport.** Implement `ctx.net` on top of shared `net.js`. Set `view.you` locally before handing the view to the battle.

**B. Budgets** (free room: 15 motion messages/s per player, 120/s per room, 20 events/s per player).
- 8 people: snapshots 15/s + 7 guests x 12/s = 99/s. Never tie inputs to snapshots 1:1 at 20 Hz as the original does.
- Set `CFG.TICK = 1/30` and send every second tick (30 Hz is tested with bots), or stay at 20 Hz and send at 10/s.
- Raise `NET_DELAY` to about two snapshot intervals (130 ms at 15/s, 200 ms at 10/s). In `predictMe` the `age` clamp is one tick, make it the snapshot interval.

**C. Events must leave the view.** In the original they travel inside the tick view. ONVO motion frames are "newest wins", so kills and hits would vanish.
Send them with `emit`, **batched per tick**: 8 bots average 9 events/s but the worst second had 24, above the 20/s limit if sent one by one. **[RUN]**

**D. Shots are reliable events, not samples.** Send `{ id, tick: renderTick, ax, ay, ap, f }` on release. At most 2.2 per second and player.
The host checks the draw time, the cooldown and that `ax, ay` is a unit vector. A missing movement packet must repeat the last `draw`, never count as a release.

**E. Lag compensation**, tested as variant "rewind + sub-tick":
```js
// step(), just before `stepArrows(s, dt)`: remember where everybody was (use a side Map if you save the raw state)
for (const p of s.players) { (p.hist ||= []).push([p.x, p.y]); if (p.hist.length > 12) p.hist.shift(); }
// fire(): how many ticks behind the shooter's picture was. The host computes and caps it (300 ms), it never trusts it.
a.lag = p.lag || 0;
// stepArrows(): test the body the shooter saw, moving inside the tick as well
const t = bodyEntry(ox, oy, oz, x-ox, y-oy, z-oz, seenAt(p, a.lag + 1 - (i + .5) / n));
function seenAt(p, lag) {                       // lag in ticks, fractional
  const h = p.hist; if (!lag || !h || !h.length) return p;
  const k = Math.min(h.length - 1, lag), i = Math.floor(k), f = k - i, a = h[h.length - 1 - i], b = h[Math.max(0, h.length - 2 - i)];
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f };
}
```
Still to do around it: `hit()` stores the pinned arrow as `a.x - p.x`, use the rewound position there or arrows float beside the body.
Dodge: count a miss if the target dodges **now** or dodged at the rewound time, so a dodge never fails on the dodger's own screen. Clear `hist` on respawn.

**F. Predict your own shot.** `predictMe` already simulates the release and throws the arrow away; it only plays the predicted `dodge`.
Play bow release, sound and trail from the predicted `shot` too, drop the host's copy by id. First fix the frozen scratch tick (section 12). **[OPEN]**

**G. Loader.** One module with string fetches and progress. `characters.js`, `fantasy.js`, `arena.js` ask it for parsed objects.

**H. No own player** (spectator, late joiner) crashes in the first frame: `updateCamera` reads `me.alive` of undefined **[RUN]**. `me` is used in
`camera.js` (17 lines, from 57), `hud.js` (21 lines), `war/index.js` and `feel.js`, mostly without a check. Add a `viewTarget()` that returns your
archer or the one you follow, and a follow camera.

**I. Insets.** Pass a safe rectangle instead of `V.w, V.h` to `hud.js`, take it from ONVO's `viewport`.

**J. Checkpoint.** Full view + mode state + looks, under 8 KB. Restore = build the state from it, stuck arrows may be lost.

## 12. Hooks for the design, and traps

| Want | Hook |
|---|---|
| Win rules, king of the hill, last archer standing | `damage` (score), `respawn` (lives), `endMatch`, a per-tick mode function at the end of `step` |
| Target contest | targets as extra bodies in `stepArrows`, scoring from `progress/precision.js`, look from `town/yard.js` |
| Special arrows | set fields in `fire`, react in `stepArrows` / `ultimateImpact` (chain and pull are the two existing examples) |
| Hero abilities | extend input with one action id, same path as `ultimate` |
| Mutators | `progress/showcase.js`: overcharge, windrunner, lifebloom, phase step |
| New maps | `WALLS`, `SPAWNS`, `CFG.W/H` are module constants read by `sim.js`, `arena.js`, `camera.js`, `world.js`, `hud.js`. Make them per match. `arena.glb` matches only the original layout, but `arena.js` has procedural cover that follows any `WALLS` |

Traps:
1. **Bots never charge ultimates** (`hit`: `!shooter.bot`). Decide on purpose.
2. **Prediction bug in the original** **[RUN]**: the scratch state's `tick` never advances, so after your first shot the client predicts 6.6 m/s while the host
   moves you at 4.2 m/s during a draw. Result: rubber-banding whenever you aim. Copy the tick into `scr.tick`.
3. `onNetTick` ignores views with `k <= W.state.tick`. A rematch restarts at tick 0, so reset `W.state` first.
4. `readInput` runs once per snapshot. With 10-15 snapshots per second your own steering gets that latency. Read input every frame, send on a timer.
5. FFA updates players in fixed order, later ones see fresher targets. Rotate it as team mode does.
6. Only one copy of three in the bundle. Use npm 0.180 for both the game and shared `gfx.js`; shaders on 0.180 need a visual check. **[OPEN]**
7. MP3 adds encoder padding. ffmpeg decodes the sprite with offset 0 **[RUN]**, browsers may not. Put a marker click at the start or keep separate files. **[OPEN]**
8. Quantising the arena or bodies moves UVs outside 0..1 into a scale and offset. Restore it, or tiles stretch. `wardrobe.js:333` reads raw arrays.
9. `soundtrack-c_arena.mp3` is referenced by `audio.js:108` but missing in the capture.
10. `hitStop` and slow-mo are visual only online. Keep it that way.

## 13. Suggested split

1. Rules: `sim.js` -> `src/sim/` with modes, per-match map, section 11 E, unit tests (`lagfair2.mjs` is a ready test idea).
2. Net: `ctx.net` adapter, events, late join, checkpoint, fake-room tests.
3. Client: new `main.js` with `OnvoGame.mount`, loader, `war/*` + `shared/*`, spectator, insets, touch.
4. Assets: baked rig, body LODs, arena decimation, audio, `build.mjs`.
5. Content: modes, heroes, arrows, maps, lobby on shared `stage.js`.

1 and 4 can start at once. 2 needs only the state shape above. 3 can start against `dist/rules.js` in the page, as `warnode.mjs` does.

## 14. Not verified

- No browser or sandbox run, no frame rate on any device. Section 8 comes from reading ONVO's player and the game code, except the marked rows.
- The seam test covered 40 s of play, not a match end or a rematch. It used a DOM stub and an already decoded `arena.glb` (no Draco worker in Node).
- The rewind patch was tested on an open field with a scripted shooter, not with people, walls, dodges or jitter.
- `/home/games/games` (the offline library named in the brief) did not exist when this was written. Check what `library()` resolves to before relying on it.
