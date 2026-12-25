# Mosslight CODEMAP

For engineers who never opened this code. All 30 source modules (8,450 lines) were read in full.
Marks: **[M]** measured by a script: the real, unmodified `main.js` headless in Node (fake DOM, counting renderer, in-memory
room with the platform's own rate buckets), or the pure modules called directly. **[P]** read in the platform source. No mark = read in this code.
Nothing here was measured on a GPU, in a browser or on a phone. Section 15 lists what is unverified.
Line numbers are from the current files; the function name is the search anchor.

## 0. Facts to know first

1. **It is already a networked game.** Each player owns their movement (streams `move`, `drive`). The world is one JSON checkpoint that the host validates and saves.
2. **The rules are already pure.** 11 modules, 2,150 lines, no three.js, no DOM. 40/40 unit tests pass in under 2 s. The mess is `main.js`: one 1,680-line closure.
3. **There are no asset files.** Every mesh, texture and sound is generated at boot. The bundle is 692 KB (206 KB gzip), 73% of it three.js.
4. **The checkpoint is full.** 8,078 of 8,192 bytes at maximum content [M]. Party state does not fit until `blocks` is packed (5,291 -> 1,322 bytes, proven). `shared/net.js` saves at most 7,900 bytes, so a full island could not be saved through it at all.
5. **The motion budget is full.** 8 active players use 91-111 of 120 messages/s [M]. A host stream for bots or a boss needs avatars capped near 8 Hz first.
6. **Combat scoring breaks from about 4 players.** Every hit costs one `emit`, every batch of hits one whole-world `save`. Both draw from one bucket of 20/s with a burst of 2, and nothing retries a refused save [P]. Modelled: 4 players in a splash fight, 64 of 83 score saves refused; 2 players, 0 of 17 [M]. `online.mjs` plays with two people and the 8-client `traffic.mjs` only flies, so no test sees it.
7. **Why it feels like solo play side by side:** almost every activity writes a room-shared set (`rings`, `stamps`, `popped` ...). Once anybody does it, it is done for everybody. Only `tags` and `wounds` are per player.
8. **Avatars are the render hotspot.** 77 meshes and 25k triangles each, 61 visible draws. 8 players = 488 of 632 draw calls [M].
9. **Boot is one blocking call** with no progress UI, and walking north past z = -48 builds the whole Dragon Lands in one frame (100-190 ms on this server) [M].
10. **Unused platform features:** display names, `game.storage`, `connection`, `hostReturnAt`, `openRoom()`, `roomData`, the `graphics` handler (ONVO's quality settings). There are no bots and no synced clock.
11. **The recommended seam has been run, not only drawn.** The untouched rules work as the authority of `shared/net.js`: 8 players, no hit lost, identical world on every guest (section 13.2).

## 1. Modules

**Pure layer** (safe in Node, on the host, in bots). Import order, lowest first:

| File | Lines | Owns | Main entry points |
| --- | --- | --- | --- |
| `county.js` | 128 | roads, 8 gates, 3 jumps, 8 cars, 8 animals, arena | `route()` `radius()` `lanes()` `asphalt()` `mainland()` `animalAt()` |
| `sky.js` | 170 | 3 sky isles, 9 rings, 7 balloons, songs, wings | `takeOff()` `fold()` `dash()` `through()` `onIsle()` `skyApply()` `skyValid()` |
| `dragon-lands.js` | 119 | 3 dragons, 6 shrines, towers, north terrain | `dragonLand()` `inNorth()` `onDragon()` `atNest()` `icePath()` |
| `groves.js` | 122 | tree ids, burning and regrowth, spatial index | `groveIndex()` `burnAge()` `validGroves()` `contactFires()` |
| `dragon-battle.js` | 68 | HP per rider and dragon | `health()` `damage()` `opponents()` `restTime()` |
| `island.js` | 519 | terrain, trees, colliders, blocks, walking and wings | `terrain()` `footing()` `blocked()` `step()` `site()` `activity()` `apply()` `valid()` `validPose()` |
| `drive.js` | 334 | car physics, seats, water pistol, coast actions | `drive()` `driveAction()` `spray()` `scoreSplash()` `releaseMissing()` `countyValid()` |
| `dragon-flight.js` | 228 | dragon physics, breath raycast | `saddle()` `flap()` `rush()` `dragonStep()` `breath()` `awaken()` |
| `dragon-world.js` | 160 | parking, casts with damage, fire, chain bolts | `castAt()` `stableAction()` `hitch()` `parked()` `canRide()` |
| `multiplayer.js` | 114 | walk/fly stream: sample, send test, playback | `movement()` `needsCorrection()` `acceptMotion()` `advanceMotion()` |
| `ride.js` | 188 | shared car stream, runs `drive()` on every client | `driveSample()` `needsDrive()` `acceptDrive()` `advanceDrive()` `followCar()` |

**Render layer** (13 modules, 3,775 lines): `mesh` (Batch builder), `light` (all materials), `scene` (home island), `sky-scene`, `county-scene`,
`dragon-scene` + `dragon-model` + `dragon-fire`, `grove-scene` (fire, stumps, ropes), `wildlife` (ducks), `vehicle` (cars, water particles), `actor` + `wings` (avatar).
**UI:** `ui.js` (HUD markup, map, compass), `dashboard.js` (car radar, engine sound), `camera-input.js` (pointer lock, drag look), `style.css`.
**Glue:** `main.js` (everything else), `dragon-aim.js` (pure except `touchAim()`).

Import side effect: `island.js` generates all trees and colliders at import (about 100 ms [M]) from seeded random. 1,256 trees, 1,492 colliders.
**Tree ids are array positions in `forest`** (`island.js:211 forest`) and are stored in saves (`burns`, `parked`). Changing a `plant()` rule, a road, a car or an animal position shifts ids. Append new props after `forest`, never inside it.

## 2. Boot and main loop

`OnvoGame.mount(root, game)` -> `main.js:75 mount`. Order inside:
`ui(root)` writes the HUD into `root.innerHTML` (76) -> `WebGLRenderer` (78, canvas `#view`, antialias, no tone mapping, no shadow map) -> camera fov 54, far 430 (79)
-> `createScene()` (80) -> `skyScene()` (83) -> read checkpoint (84) -> own avatar (88-89) -> `countryScene()` (131) -> 8 cars (132) -> `dragonScene()` (153, lazy)
-> input binding (1256-1434) -> `reconcile()`, `present(0)`, first `requestAnimationFrame(frame)` (1721-1725) -> returns handlers (1726). No `graphics` handler, no dispose.

`main.js:1640 frame` per display frame:
1. `dt` clamped to 0.27 s, `time += dt` (local clock, starts at 0 per client).
2. `advancePeers(dt)`: remote poses.
3. Input to a camera-relative direction. Then one of `driveTick` / `dragonStep` / `step`, in slices of at most 1/60 s. The last slice is a remainder, so this is **not** a fixed step.
4. Ring and music pad checks, held attacks, `attachRiders()`, `motion()` (network send).
5. `present(dt)`: camera, uniforms, all scene updates, HUD, `renderer.render`. Skipped when ONVO has focus (`!focused`).
6. Every 15 frames: adaptive resolution (1712).

Host authority does **not** depend on this loop. `submit()` runs on a promise queue; with the host's frames frozen a guest's pickup still resolved [M]. Anything new placed in `frame()` would stop in a hidden tab.

## 3. State model

### 3.1 World checkpoint `data` (saved, shared, 8 KB)

Created by `island.js:269 empty`, checked by `island.js:286 valid` and `drive.js:15 countyValid`. Treated as immutable: rules return a new object or `undefined`.

| Field | Content | Scope |
| --- | --- | --- |
| `blocks` | `[x, z, height 0-6, type 0-3]`, max 330. No author stored | shared |
| `picked` `lights` `fish` | shard ids 0-17, shrine ids 0-2, 3 counters | shared |
| `ducks` | 3 entries: 0 lost, 1 home, or seat id of the guide | mixed |
| `rings` `loops`, `chests`, `popped` `rounds` `bolt`, `beat` `songs` | sky progress | shared |
| `night` | host toggle | shared |
| `stamps` `tricks` `fed` `targets` | arches, jumps, animals, disks | shared |
| `tags` | `[seat, hits]` water hits, max 8 rows | **per player** |
| `fleet` | 8 x `{x, z, yaw, driver, rider}`. While driven, the live pose is the driver's stream | shared |
| `sigils` | dragon shrines 0-5 | shared |
| `wounds` | `[seat, [hp, epochMs] or null x 3]` | **per player** |
| `burns` | `[treeId, epochMs]`, max 16. 10 s fire, back after 120 s | shared |
| `parked` | `[seat, dragon, x*10, y*10, z*10, yaw*100, treeId or -1]` | per player |

Unknown extra fields already pass both validators [M], so new state can be added without breaking old saves.

**Trap: ids.** A seat id must be 20 hex digits (or `solo`) in four places: `drive.js:6 member`, `island.js:306`, `dragon-battle.js:16`, `groves.js:90`.
`net.js` names bots `bot-3` and the shared fake room names seats `seat0001`. One such id in `tags`, `wounds`, `fleet`, `parked` or `ducks` makes the **whole checkpoint invalid** [M]. An invalid checkpoint is shown as an empty island, and the host's next save then overwrites the real one.
First change to make: one exported `isSeat(id)` for all four, accepting hex, `solo` and `bot-N`.

### 3.2 Own avatar `p` (`island.js:102 spawn`)

`x y z yaw vy walk(phase) grounded glide flying bank boost cooldown flightHeight dragon(-1..2) downed landing wingSpeed vehicle(-1..7) speed steer armed brake`, plus `slip` (set by `drive.js:240 seatPlayer`) and `playerId wave cast` (set in `present`).
Mode is implicit: `vehicle >= 0` in a car, `dragon >= 0` riding, `flying` on wings, `y < 0.12` over deep water swimming, else on foot.

### 3.3 Remote players: `others` (`main.js:90 others`)

`Map<seat, { model, tag, pose, pending, moving, received, ride }>`. `pose` is displayed, `pending` is the last accepted raw sample. Rules read `pending` through `main.js:135 latest`; visuals read `pose` through `main.js:129 lookup`. Keep that split.
Created and removed in `main.js:636 reconcile`, only from `snapshot.players`. The model stays hidden until the first pose arrives.

### 3.4 Other entities

Cars, ducks, animals, balloons, rings, chests, targets have **no objects of their own**. They are ids into constant tables plus the checkpoint sets above; renderers derive visibility each frame. Particles, casts and burning patches are client-only.

## 4. Rules: reuse as they are

All take `(data, command, pose, who, players, lookup)` style arguments and return the next `data`. Dispatch is in `main.js:852 submit`.

| Commands | Function | Host checks |
| --- | --- | --- |
| `gem light catch guide return add remove` | `island.js:376 apply` | distance, duplicates, build site |
| `chest pop note ring restartRings refill` | `sky.js:122 skyApply` | distance, ring segment crossing, beat |
| `board park feed stamp trick replay* refillRange` | `drive.js:91 driveAction` | seat ownership, distance, speed |
| `spray` | `drive.js:282 spray` -> `drive.js:328 scoreSplash` | aim only; 27 m, cover, 275 ms cooldown |
| `breath` | `dragon-world.js:106 castAt` | aim only; 42-46 m, cover, 980 ms cooldown |
| `mount settle hitch` | `dragon-world.js:54 stableAction` | grounded, HP, free tree |
| `skyTime resetShrines` | inline, `main.js:909` | host only / all six lit |

Weak spot: a guest's `act` message carries its own claimed `pose`, and `island.js:500 validPose` only checks world bounds.
Do not simply replace it with the tracked pose: `apply('add')` recomputes the exact cell from the pose, so half of all blocks placed while walking were refused (135 of 267). Keep the claimed pose if it is within 4 m of the tracked one: 1 of 267 refused, normal gap p95 1.0 m, max 1.9 m on foot [M]. Cars and dragons need a larger limit.
The fish species is also chosen by the client (`main.js:1225`).

## 5. Netcode

| Path | Use | Content |
| --- | --- | --- |
| `sync('move')` | foot, wings, dragon | `multiplayer.js:11 movement`: position, velocity, yaw, vehicle, dragon, flags. 19 fields |
| `sync('drive')` | driver only | `ride.js:14 driveSample`: controls plus physics checkpoint |
| `emit({kind:'act', cmd, pose}, host)` | every guest action | about 300 bytes |
| `emit({kind:'water'})`, `emit({kind:'element'})` | host broadcast per shot | hit visuals |
| `save(data)` | host, **once per action** (once per batch for shots), whole world | three calls: `main.js:840`, `main.js:879`, `main.js:926` |

Playback: walk/fly extrapolates velocity for at most 260 ms and smooths the error (no buffer). Cars replay the same physics about 50 ms behind; replay test p95 speed error 0.22 vs 19.9 without it [M]. Keep `ride.js` untouched.

**Budgets on a free room [P]:** motion 15/s per player and 120/s per room, shared by all stream names, newest wins, 4 stream names per sender, at most 32 numbers + 32 flags for the compact codec.
Reliable: 20/s per player and 160/s per room, **`emit` and `save` draw from the same bucket, burst 2**. Checkpoint 8,192 bytes.

Traffic with real clients, 8 unless stated, 15-20 s, constant input [M]:

| Activity | Motion /s of 120 | Host reliable traffic | Outcome |
| --- | --- | --- | --- |
| walking / wings / dragons | 106 / 109 / 111 | low | at the cap |
| splash, 8 players | 91 | over budget | 41% of host hit events lost, 88 of 120 saves refused |
| splash, 4 / 2 players | 45 / 22 | | 64 of 83 / 0 of 17 saves refused |
| duel, 8 / 4 / 2 players | 111 / 55 / 28 | | 9 of 48 / 10 of 29 / 0 of 9 saves refused |
| building | 97 | 15 saves/s | 2.6 KB per save at 220 blocks, grows to 5+ KB |

A refused save loses the action (neither the SDK nor the player page retries [P]) and shows the host "World changed. Try that action again."

Lower avatar rate is cheap. Same send and playback functions, 60-100 ms latency, random turning [M]:

| Cap | Sent /s | Walk p95 error | Wings p95 | Dragon p95 |
| --- | --- | --- | --- | --- |
| 15 Hz | 13-14 | 0.24 m | 0.37 m | 0.47 m |
| 8 Hz | 7 | 0.36 m | 0.37 m | 0.58 m |
| 6 Hz | 5.5 | 0.35 m | 0.48 m | 0.74 m |

Room changes: new `session` -> `main.js:662 relocate` (respawn) and clear casts. Host change -> state is in the checkpoint; `main.js:817-843` releases cars and ropes of missing seats.
Clock: `clockOffset` (`main.js:171`) is only corrected after a dragon breath and only when more than 1.6 s off.

## 6. Input, camera, HUD, audio, randomness, AI

- **Keys:** `keydown` listener `main.js:1309`. Held keys in `keys`, read by `held()`. **Touch:** `#stick` 1368-1395, `pedal()` 505, `bindAction()` 1277 (one press per pointer; use it for every new button). **Look, lock, tap:** `camera-input.js:3 cameraInput`.
- **Primary action:** `main.js:1184 use` decides by context. Its label is chosen separately in `present` (1612-1634). Change both.
- **Travel:** `main.js:1064 destination` teleports by key. This is the base for one-tap join.
- **Camera:** `main.js:1436 aim`: follow orbit with blend weights (`viewDrive dragonView flightView buildView gardenView shoulder overhead`), terrain and prop collision, also sets render resolution. `yaw pitch zoom` are closure locals.
- **HUD:** all markup in `ui.js:63 ui`, looked up by id. Taken: top left `#route`/`#ride`, top right `#journal` + `.gear`, bottom centre (desktop) or bottom right (touch) `#actions`, bottom left `#stick`, centre `#reticle`. Free: left and right middle bands. Insets arrive as `--onvo-top/left/right/bottom`.
- **Messages:** `ui.js:165 say` has one slot; a new text replaces the old one. A festival needs its own banner and queue.
- **Audio:** three synth sounds wired straight to the output: `main.js:601 chime` (used for nearly everything), `main.js:336 roar`, `dashboard.js:40 motor`. No music, mixer or 3D sound.
- **Saves:** solo uses the same `game.save`. `game.storage` is unused, so there is no personal progress yet.
- **Random:** seeded `island.js:16 random` for world and scenery. `Math.random` only in effects and the fish choice. The pure layer has none.
- **AI:** none. Animals follow a fixed path on each client's local clock (`county.js:120 animalAt`), so two players can see the same animal up to 3 m apart.

## 7. Rendering

**One material family.** Geometry comes from `mesh.js:20 Batch` (`tri quad box pole clump dot`, then `mount(parent, material)`) with sRGB colours baked in attribute `ink`.
`light.js:4 lighting` returns `paint`: `land county solid grass flat` (meshes), `leaf` (points), `sky`, `water`, `shadow()`, and one shared `uniforms` object (`time night dusk lamps breathGlow aurora ...`).
**`light.js:102 grade` is the only place for haze, sunset, night, headlights and breath light.** Weather and a real day cycle go there. The sun direction is hard-coded in `light.js:97 sunDirection`; `dusk` depends on distance from the island centre, not on time.
Single pass, no shadow map, no post. Static shadows are blobs painted into a 2048 px canvas at build time and read by ground materials only. Dragon Lands ground receives none.

| Entity | Create | Per frame | Remove |
| --- | --- | --- | --- |
| Avatar | `actor.js:40 actor` | `.update(p, groundY, t, moving)`, colour `.outfit(slot)` | `.destroy()` |
| Dragon | `dragon-model.js:390 wyrm` | `.draw(q, groundY, t, dt, roost, casting, rider)` returns the mouth position | `.hide()` `.destroy()` |
| Which dragons exist | `dragon-scene.js:373 dragonScene` | `.update(...)`, `.cast()` | automatic beyond 126 m |
| Car | `vehicle.js:31 coupe` | returned `draw(q, viewer, dt)` | none |
| Fire/frost/bolt beam | `dragon-fire.js:7 breathEffect` | `.show(from, hit, age, glow, paint)` | `.destroy()` |
| Water, dust | `vehicle.js:180 particles` | `.splash({start, end})` | pooled, 240 |
| Sparkle burst | `sky-scene.js:196 burst` as `sky.burst(x, y, z, n, r)` | internal | pooled, 440 |
| Player blocks | `scene.js:420 rebuild` | rebuilt as one mesh on any change | replaced |
| Burned trees | `grove-scene.js:97 setCut` | moves the tree's vertices to -500 | restores them |

All of these work outside this game given a `paint` from `lighting()`. Balloon, hoop, chest, altar and animal builders are private functions in their files; export them when needed.

Traps:
- **Post-processing:** seven custom shaders write final display colours: `light.js:206` (all ground, props, leaves), `light.js:256` (sky), `light.js:284` (water), `dragon-fire.js:96`, `grove-scene.js:70`, `dragon-model.js:413`, `vehicle.js:151`. The avatar uses `MeshStandardMaterial`, which outputs linear colour and lets three convert it. `createPost()` in `shared/gfx.js` draws into an HDR buffer, so the world would come out washed out (a mid tone of 0.45 becomes 0.70).
  Fix, right after each of those writes: `gl_FragColor=sRGBTransferEOTF(gl_FragColor);` and, on its own line, `#include <colorspace_fragment>`. Both exist in every `ShaderMaterial` of three 0.180. On the canvas the pair is the identity (error under 0.01/255, computed), in an HDR buffer the colour stays linear. This also covers the lowest quality level, which skips the buffer.
- The avatar has separate lights (`actor.js:224 lights`) and never passes through `grade()`: no haze, night tint or headlights on characters.
- Leaf size depends on `paint.uniforms.pixelScale`, set in `aim()`. A second camera must set it too.
- Meshes closer than 0.85 m and leaves closer than 1 m to the camera are discarded.

## 8. Generated assets

There are no model, texture, font or sound files. The only binary is `cover.jpg` (220 KB, 1280x720; the brief asks for 1600x900).

| Asset | Source | Size [M] | Quality / reuse |
| --- | --- | --- | --- |
| Home island | `scene.js` | 211 meshes, 317k tris, 740k vertices | strong style; grass and leaves are heavy |
| Coast and county | `county-scene.js` | 439 meshes, 302k tris | good; roads are drawn in the shader |
| Sky isles, rings, balloons | `sky-scene.js` | 52 meshes, 30k tris | good, ideal party props |
| Dragon Lands | `dragon-scene.js` | 60 meshes, 96k tris | good |
| Dragon, 3 colour sets | `dragon-model.js` | 21 meshes, 3.9k tris | best asset, fully animated |
| Car, 8 liveries | `vehicle.js` | 12 meshes, 2.5k tris | good |
| Avatar, 8 colours | `actor.js`, `wings.js` | 77 meshes, 25k tris | charming, far too many parts; no face, hat or emote variants |
| Animals, ducks | `county-scene.js`, `wildlife.js` | small | fine, can become pets |
| Shadow 2048², noise 512² | `light.js` | built at boot | no files to load |

## 9. ONVO sandbox

The bundle has **zero** uses of storage, fetch, Request, XHR, workers, wasm, eval, blob URLs, sockets or external URLs (checked in `dist/game.js`). Nothing breaks today in the `script` format. If assets are added:

| Need | `script` format | `html` format | Do this |
| --- | --- | --- | --- |
| GLB, large audio | blocked (`connect-src 'none'`) | `fetch('./assets/x.glb')` with a **plain string** | switch to `html`, load through shared `assets.js` |
| three.js loaders by URL | blocked | FileLoader builds a `Request`, which is not rewritten | fetch bytes, then `loader.parse()` |
| Fonts | blocked (system font used now) | package files or data URLs | `@font-face` with a relative path |
| Worker for boot geometry | blocked | blob worker only | or slice the work on the main thread |
| Draco / Basis | blocked | needs a worker or wasm | use meshopt, wasm is allowed |
| Personal progress | `game.storage`, async, 256 KB | same | never localStorage |
| File count | 1 file | 256 files, 250 MB | far below |

Both formats call `window.OnvoGame.mount(root, game)`, so the entry point does not change.

## 10. Cost

| View [M] | Draws | Triangles | Points |
| --- | --- | --- | --- |
| Meadow, 1 / 8 players | 198 / 632 | 215k / 364k | 66k |
| Splash park, 1 / 8 players | 207 / 668 | 206k / 365k | 15k |
| Dragons in the air, 1 / 8 | 118 / 286 | 98k / 151k | 4k |
| Wildlife trail, solo (most triangles) | 307 | 378k | 15k |
| Ring start, solo (most points) | 240 | 304k | 98k |

- Memory after boot: 784 geometries, 1.56 M vertices, 42 MB of attributes. Dragon Lands adds 4 MB.
- `mount()`: 1.1 s here. Share by profile: home island 66% (grass and trees 36%, light and shadow maps 12%, ground 12%), county 23%, sky isles 3%. Expect several seconds on a phone (estimate).
- Game JavaScript per frame, without GL: about 0.3-1.6 ms on this server in most scenes, noisy, no clear growth with players.
- `rebuild()` with 330 blocks: 45-70 ms, on **every** client, for **every** placement. 60 blocks: 5 ms.
- Dragon wings are bent on the CPU and re-uploaded every frame: 213 KB per frame with 8 dragons.
- Simulation: `step` 7 us, `dragonStep` 6 us, `drive` 6 us, `breath` 64 us, `spray` 110 us, both validators 25 us. Eight bots are free.

## 11. Problems, in the order to fix them

| # | Problem | Fix |
| --- | --- | --- |
| 1 | Checkpoint full, ids too strict | Pack `blocks` at the load/save boundary (13.3), one `isSeat()` (3.1) |
| 2 | `emit` + `save` per hit exceeds the reliable budget | `net.js`: `broadcast()` batches, `checkpoint` saves every 4 s (13.2) |
| 3 | Motion at the room cap | Cap avatars at 8 Hz in `main.js:966`, put bots and event objects in one host snapshot |
| 4 | Progress is room-shared | Keep it for free roam; festival scores live in their own per-player state |
| 5 | 61 draws per avatar | Merge to one rigid-skinned mesh on the `solid` material, about 4k tris |
| 6 | Whole block mesh rebuilt, whole world saved per placement | 16 m mesh chunks, rebuild only the changed one |
| 7 | Blocking boot, hitch at `z < -48` (`dragon-scene.js:403`) | Build near tiles first in time slices behind a progress bar; build Dragon Lands in the background |
| 8 | Resolution only drops below 17 fps (`main.js:1714`) and rises above 40 | Target 50+ fps |
| 9 | Host trusts the claimed pose | Keep it, but check it against the tracked pose (section 4) |
| 10 | Name tags read "Player 9ABC" (`main.js:653`) | `game.players` -> `displayName`, as plain text |
| 11 | No UI while the host is away | Read `connection` and `hostReturnAt` |
| 12 | Wing bending on the CPU (`dragon-model.js:300 flap`) | Move to the vertex shader: phase, air, flurry as uniforms |

## 12. Recommendation: extract the headless authority, keep everything else

**Lift the host logic out of `main.js` into a pure `reduce()`, run it as the authority of `shared/net.js`, and add the festival as a second pure module in the same loop. Keep the rules, the `move`/`drive` streams and the renderer.**

Evidence:
- **It runs.** The untouched rule modules on `net.js`, 8 scripted players for 20 s, against today's client (table in 13.2) [M].
- The hard part exists: 2,150 pure lines, 40 passing tests, rules that already take `players`, `seats`, `lookup` and `now` as arguments. That is what bots and a headless host need.
- The host logic left in `main.js` is about 110 lines (`submit`, the repair block in `update`, one branch of `receive`) and touches the renderer in only two calls (`splashFX`, `impact`).
- The renderer reads plain `data` and `p`. It does not care who produced them.

Rejected: *wrap and sync entities*, there are no entity objects to wrap and sync already exists. *New simulation*, it would replace tested code and gain nothing. *Rebuild from the art*, the art is code that shares `terrain()` and `route()` with the physics. *Move avatars to host simulation*, it would add input delay to driving and flying and throw away the tested car replay.

## 13. Seams

### 13.1 Splitting `main.js`

Its functions communicate through closure variables. First move those into one `ctx` object (`game data p others fleet time view input mode`), then cut along these lines without changing behaviour:

| New module | From `main.js` | Pure |
| --- | --- | --- |
| `sim/authority.js` | 136, 817-843, 849-929, `act` branch of 938 | yes |
| `sim/pack.js` | new | yes |
| `net/avatars.js` | 636-661, 938-1012 | no |
| `client/avatar.js` (modes, travel, use) | 160-334, 370-446, 468-504, 558-600, 1013-1237, 1640-1696 | no |
| `client/camera.js` | 1436-1519 | no |
| `client/controls.js` | 363-369, 505-524, 1246-1434 | no |
| `client/announce.js` (checkpoint diff -> text and sound) | 683-816 | no |
| `client/present.js` | 447-467, 525-557, 1520-1636 | no |
| `client/sound.js` | 335-358, 601-616 | no |

The brief wants `src/`. Keep file basenames: 7 unit test files and 4 scripts import `../mosslight/<name>.js`, so the move is one search and replace.

### 13.2 On `shared/net.js`

It already provides the fixed tick (also in a hidden tab), synced clock, replies, bots, batching, throttled saves, late join and host change. Version read and used: 2026-12-25 04:08, still being edited.

```js
const net = createNet(game, {
  tick: 30, snapshotHz: 7, checkpointMs: 4000, soloCheckpoint: true,
  init:       () => ({ world: readOldSave(game.snapshot.data) ?? empty(), fest: null }),
  restore:    (app, ctx, last) => fromSaved(app, last.shared),   // app can be null; last.shared is fresher than app
  checkpoint: (s) => ({ world: packWorld(s.world), fest: packFest(s.fest) }),
  step:       (s, dt, ctx) => { releaseMissingSeats(s, ctx); festival.tick(s, dt, ctx, poseOf); },
  action:     (s, seat, name, d, ctx) => reduce(s, seat.id, d.cmd, claimed(poseOf(seat.id), d.pose), ctx, poseOf),
  bot:        (s, seat, dt, ctx) => locals.think(s, seat, dt, ctx),
  shared:     (s) => ({ ...packWorld(s.world), fest: publicFest(s.fest) }),    // only changed keys travel
  snapshot:   (s) => ({ bots: packPoses(s), props: packProps(s) }),
  onShared:   (shared) => update(unpackWorld(shared)),                         // feeds today's diff -> text and sound
  onEvent:    (name, d) => (name === 'water' ? splashFX(d) : impact(d)),
});
return { ...net.handlers, change(old) { net.handlers.change(old); reconcile(); }, sync: receiveMotion, viewport, look, focus, sound };
```

- `reduce()` is the body of `submit()`: `data` becomes `s.world`, `game.emit(hit)` becomes `ctx.broadcast('water', hit)`, `game.save` disappears.
- `perform(cmd)` becomes `net.act('act', { cmd, pose: pose() })` and gets a real answer: done, or the reason why not.
- `poseOf(id)` returns the last raw sample merged over `spawn()` defaults. Raw samples lack fields that `validPose` needs, and rules then refuse silently.
- `roomTime()`: put the host's `Date.now() - ctx.time` into `shared` once, then use `net.shared.epoch + net.time()`.

| 8 players [M] | Today | Same rules on `net.js` |
| --- | --- | --- |
| Splash fight | 41% of host hit events lost, 88 of 120 saves refused | 440 of 440 hits seen by all 7 guests, 16 host packets/s, refused saves retried |
| Building | 15 whole-world saves/s | 266 blocks, 5 saves, 10 host packets/s, answer after 0.16 s |
| Motion | 91-111 /s | 63 /s (avatars at 8 Hz, snapshots at 7 Hz) |
| World on guests | not compared | identical in every run |

Both columns use the server's bucket sizes, but different harnesses: today's is the full real client, the other has scripted players without rendering.

Sharp edges for this game, each one run or read:

| Edge | Do this |
| --- | --- |
| Bots are `bot-N`, which invalidates the world | `isSeat()` first (3.1) |
| A room has **one** checkpoint and `net.js` wraps it as `{ net, time, app, roster }`. `main.js:84` and `main.js:688` would read that as an empty island [M] | Remove all three `game.save` calls. Read `net.shared` |
| Old saves are not passed to `restore()` | Read `game.snapshot.data` in `init()`: progress kept, otherwise lost [M] |
| Solo progress is saved only with `soloCheckpoint: true` [M] | Set it. It is missing from the typedef |
| Saves over 7,900 bytes are skipped with a warning | Pack blocks before switching |
| `press()` is never sent before the first `sendInput()`, and input frames share the 15/s with `move` | Use `act()` only. Do not call `sendInput()` |
| The host's snapshot and its own `move` share 15/s | 7 + 8 as above, or put the host's pose into a 15 Hz snapshot and skip its `move` |
| Shots as a flag in an 8 Hz pose arrive 250 or 375 ms apart. The 275 ms host cooldown then refused about 30% (303 of 440 left) [M] | Give the host cooldown a credit of 2 shots, or send shots with `act()` |

### 13.3 Budgets to design against

- **Checkpoint:** each block is 23 bits = 4 characters, `(((x+195)*391 + z+195)*7 + height)*4 + type`. Round trip verified on 330 random blocks [M]. A full world becomes 4,121 bytes, so **about 3,700 bytes are free** under the 7,900 limit, minus about 250 for the roster. Accept old array saves. Extend the size test in `world.test.mjs`.
- **Motion:** 63/s as run. `docs/DESIGN.md` plans 7 x 10 + one host frame at 15 = 85/s, which also fits 120.
- **Reliable, host:** `net.js` sends as soon as it may, 13-16 of 20 packets/s in a fight. More events ride in the same packets. Do not add direct `game.emit` or `game.save` calls beside it.
- **Host snapshot:** 1,700 bytes of JSON. Seven bots with the 19 fields of `movement()` do not fit. Use `shared/pack.js`.

### 13.4 Hooks for the events in `docs/DESIGN.md`

| Needed for | Already there | Hook |
| --- | --- | --- |
| Push, toss, bucket, sneeze | nothing: walking has no horizontal velocity | impulse fields on `p`, applied through `move()` inside `island.js:430 step`. Others see it without extra data, because `movement()` derives velocity from positions |
| Slower or faster people | constants | one `p.pace` factor on the `speed` line of `step` |
| Splash hits, drops | `drive.js:282 spray` returns the victim, with range and cover | count in `fest`, not in `tags`. Ammunition is new |
| Soggy Rally gunner | cars, gates, `ride.js` replay, 881 m lap in 32 s | `spray()` refuses shooters in cars and skips targets in cars: write a separate function. Use a temporary fleet, not `data.fleet`. Speed caps are constants in `drive.js:183 drive` |
| Lily Stage, Mossback's shell | `sky.js:47 isleAt` is a platform above water | `island.js:424 footing` is the only ground query for walkers. A moving shell must be a function of `net.time()` |
| Cloud King | Sunspire (r 8.4), rim, fall, spring flowers | the throne is only a zone. Bucket push as above |
| Counting Sheep | critter builder `county-scene.js:257 critter` | `animalAt()` runs on local time: pass the synced clock |
| Egg Snatch | `castAt()`, HP, safe glide down | `recovery` (15 s) in `dragon-battle.js:5` is a constant, make it a parameter |
| Feather Dash | `sky.js:80 through` tests segments, so the host can judge from streamed poses | ring radius 3.15 and the 2.4 s of `sky.js:72 dash` become parameters |
| Balloon Heist | balloon builder | balloons are not spray targets: add them to the `hit()` list in `spray` |
| Mystery Build, block cover | `site()`, `apply()` | plots need their own block list, or 240 blocks eat the 330 limit. The splash plaza (101, 38) is the only flat ground: elsewhere no 16 m disc has less than 1 m of height difference [M] |
| The Big Bath | `spray()` and `breath()` can hit any id you pass in [M] | keep boss health in `fest`. `castAt()` writes damage to `wounds`, and a boss id there invalidates the checkpoint |
| Day cycle, weather | `light.js:102 grade`, `night` uniform | `night` is an on/off field in the checkpoint: replace by a clock value |

### 13.5 Order of work

1. Split `main.js` with no behaviour change. 40 tests stay green. Everyone waits for this step.
2. `isSeat()`, packing, `reduce()`. Accept when 8 clients in a splash fight lose no hit and end with identical worlds.
3. Client on `net.js`: `perform`, `update`, names, connection states, avatars at 8 Hz.
4. Then in parallel: festival rules and bots (pure) / avatar mesh, block chunks, staged boot, light / HUD, audio, cosmetics, storage.

## 14. Tests and tools

- `npm test`: 7 files, 40 tests, Node only. Also Node only: `ride-replay.mjs`, `ride-cost.mjs`.
- `solo adventure grove` need Chromium and `dist/solo.html`. `online dragons coast capture ride-network` need Chromium and the old dev stack on ports 39805/39806. Port them to `/home/games/online/testkit`.
- Browser tests rely on these ids: `view hud qty use build tray remove fly down jump stick routeText journal weather home quest reticle running saddleTools ride pedals speed car cruise labels` and `[data-travel] [data-type]`, on `#tray[aria-label^="n /"]`, and on button texts such as Boost, Open, Pop, Gather, Drive, Exit.
- Headless scripts (temporary folder, copy into `test/` if useful): `/tmp/claude-0/s/473610495019/scratchpad/work/mosslight/`.
  `authority.mjs <players> <act|flag> <seconds> <splash|build>` = rules on `net.js`, `migrate.mjs` = old saves, `ids.mjs` = id checks. `fake.mjs` = DOM and virtual clock that run the real `main.js`, `crowd.mjs`, `cost.mjs` = draw counts, `traffic-n.mjs <wander|fly|splash|duel|build> <seconds> <players>` = today's traffic, `boot.mjs`, `budget.mjs`, `thin.mjs`.
- `testkit/fake-room.mjs` does not charge saves to the event budget and uses non-hex ids. The server does both differently [P]. Reported in `swarm/issues/mosslight-fake-room.md`; `fake-room-strict.mjs` is a corrected private copy.

## 15. Not verified

- No browser, GPU, shader compile time, real phone or real room was measured. Losses in section 5 come from a model with the server's bucket sizes and 60 ms latency. Confirm once in the real lab.
- The `net.js` prototype covered walking, splashing, building and old saves. Not covered: cars, dragons, bots, late join, host change.
- The shader colour fix was calculated, not rendered.
- `shared/` is still changing and mostly undocumented. Check names against its docs before coding.
- Traffic runs use constant steering, the busy case. Straight movement sends about 6/s, standing still 0.1/s [M].
