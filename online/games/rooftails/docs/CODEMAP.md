# Rooftails CODEMAP

Map of the current cat-hiding prototype, written for the team turning it into a two-world online Prop Hunt.
Anchors are `file:line` in `src/`. **[ran]** = measured or reproduced headless in Node 24. **[read]** = from the code. **[est]** = estimate.
`S` = the swarm scratchpad. Helper scripts and beautified references are in `S/work/rooftails/`.

## 1. Verdict

**Keep the market's rendering technique and art vocabulary, write a new headless sim, build the village as a second world pack from the Katun/Junak builders.**

| Option | Verdict | Evidence |
| --- | --- | --- |
| Wrap and sync entities | No | Already online with its own `network.js`. Hard cap of 8 rows (`network.js:94`), JSON rows, no buffer-based interpolation. |
| Extract a headless sim | Already done, wrong rules | 38/38 tests pass without a DOM [ran]. But a hider is "container index 0..29", not an object with kind, yaw, lock and hp. |
| **Keep renderer + art, new sim** | **Yes** | Props can be isolated and baked to one geometry each, and the shader's custom attributes fit that (names checked, not drawn; section 6). About 250 lines of controller math are covered by those tests and portable. |
| Rebuild from scratch | Village only | No village source exists here. The reference builders run in Node, and Katun's output metre-scale meshes (section 9). |

Three facts that shape everything:
1. **No object exists in the scene graph.** The town is 9,490 primitive instances in 102 batches grouped by primitive (box, tube, plane ...), not by prop. You cannot hide, move or copy "the crate".
2. **Live objects and scenery are drawn differently today, so a disguised player would be visible as fake** (section 6, "Tells"). Draw innocents, decoys and disguised players through one shared path.
3. **The world is a set of module-level singletons with one hard-coded map and no interiors.** All 12 shops are solid boxes. Two packs need `createSpace(layout)` instances.

## 2. Files

| File | Lines | Role | Verdict |
| --- | --- | --- | --- |
| `index.js` | 191 | `mount(root, game)`, loop, event-to-sound/toast glue | Rewrite around shared `net.js`/`stage.js` |
| `match.js` | 366 | Round rules, player state, `locomotion` | Port `locomotion` (215-258). Replace the rest |
| `district.js` | 325 | Map data **and** collision, sight, mover | Split: math to `core/space.js`, data to `worlds/market/layout.js` |
| `routes.js` | 196 | Nav grid, BFS, bot `brain` | Port graph/BFS with floors. New brains |
| `rules.js`, `rounds.js` | 158 | Modes, options, lantern routes, setup dialog | Replace |
| `network.js` | 635 | Packets, validation, host logic, hand-off, smoothing | Replace with shared `net.js` + `pack.js`. Keep ideas in section 7 |
| `controls.js` | 206 | Keyboard, pointer lock, stick, buttons | Replace with shared `input.js`. Keep the `stickVector` curve (4-10) |
| `interface.js`, `hud.css` | 1,201 | HUD DOM and style | Replace. Keep palette, SVG icons, inset variables |
| `view.js` | 413 | Camera, passes, adaptive quality, rain | Port camera, `fit`, mirror, rain |
| `render.js` | 394 | Shaders, `Batch` instancing | Port. `Batch` for architecture only |
| `ink.js` | 420 | Noise, 35-tile sign atlas, light volume | Port, parametrise bounds, pre-render atlas |
| `city.js` | 560 | Builds the whole market | Split into prop kit and shell |
| `cat.js` | 182 | Immediate-mode cat | Rebuild as baked parts (36k triangles today) |
| `sound.js` | 84 | Synth cues and rain | Move recipes to shared `audio.js` |
| `profile.js` | 204 | Private stats, room coats, rate limiter | Keep nearly as is |

Usable unchanged: `random clamp mix dist turn` (`district.js`), `stickVector` (`controls.js:4`), `traceCamera` (`view.js:70`, needs only `blocked`), `drizzle` (`view.js:7`), `patina` (`ink.js:5`).

### Assets

There is **no model, texture, font or audio file**, and nothing is loaded at run time.

| Asset | What | Loaded | Quality | Reuse |
| --- | --- | --- | --- | --- |
| `art/cover.jpg` | Listing cover, 1600 x 900, 509 KB | copied to `dist/` by `build.mjs` | good | Market until recaptured; village needs its own |
| `art/{hiding,mobile,online}.jpg` | Phone captures, 390 x 844, 59-75 KB | docs only | blocky low tier | No |
| `art/{landscape,rounds,lantern,party}.jpg` | Captures, 844 x 390 and 984 x 622, 49-134 KB | docs only | current look | No |
| `patina()` `ink.js:5` | 512 px noise texture | computed at mount | good | Both packs |
| `decalAtlas()` `ink.js:79` | 2048 px canvas, 35 signs and panels | drawn at mount | good, but text uses device fonts | Market |
| `radiance()` `ink.js:388` | 112 x 36 x 112 RGBA light volume, 1.8 MB | computed at mount | good, the market's signature | Both, for lamp-lit rooms |
| `occlusion()` `render.js:334` | 1024 px contact-shade canvas | drawn at mount | fair | Fixed architecture only |
| Cat rig `cat.js:9` | 87 primitives | re-emitted every frame | good silhouette, far too heavy | Rebuild |
| Icons `interface.js:16` | inline SVG | in the bundle | good | Yes |
| `dist/game.js` | 600 KB bundle, three.js included | `script` package | | |

Village sources and spare GLB props are in section 9.

## 3. Boot and loop [read]

- `mount` (`index.js:11`) -> `interfaceFor` writes `root.innerHTML` -> `createView` -> `connect` -> two drivers: `requestAnimationFrame(render)` and `setInterval(simulate, 1000/30)` (157-158).
- `simulate` (90): fixed `STEP` = 1/60 s accumulator. Elapsed is clamped to 0.5 s, so **a hidden host tab (1 Hz timers) runs the world at half speed or worse**. Shared `net.js` must own this.
- `render` (104) draws at display rate, or about 12 fps while ONVO's panel has focus.
- Phases: `roam -> hide -> hunt -> end` (`match.js:297`). Seekers = `ceil(n/3)` (77). Other seats rotate by round; the host always picks his own side (69-80).

## 4. State [read]

World: `{rules, next, lit, phase, time, round, cats[], winner, tick}`. Player (`match.js:28`):

| Group | Fields |
| --- | --- |
| Pose | `x y z yaw vx vy vz grounded gait` |
| Movement | `stamina exhausted fuel flying lift jumpQueue grace stun safe{x,y,z}` |
| Role | `seek out converted tags cool` |
| Hiding | `hidden` (-1 free, >=0 container, -2 unknown to this client), `exit`, `checking`, `search` |
| Bot | `mind {route, ttl, choice, stuck, stay, target}`, never synced |

Create: `begin`/`practice`/`reconcile`. Remove: `reconcile` when the seat leaves. Move: `locomotion` -> `move` (`district.js:282`). Animate: `cat()` re-emits every ellipsoid each frame from velocity, `gait`, `flying`, `stun` and `search`; there is no skeleton and no clip. Nothing else spawns: there are no projectiles, pickups or movable props.

Tuning worth keeping: walk 4.12 seeker / 3.88 hider m/s, sprint +2.54, pounce 7.85, gravity 17.6, standing jump apex 1.23 m [ran], coyote 0.11 s, jump buffer 0.15 s, step-up about 0.17 m, body radius 0.205 m, head 0.42 m. The drawn cat is 0.73 m tall at the ears, 0.46 m wide and 1.34 m long with its tail [ran], but collides as a 0.205 m circle 0.42 m high. A Katun barrel (0.73 m) is as tall as the cat.

## 5. Input, camera, HUD, audio, saves, random, AI [read]

- **Input**: `controls.read` returns camera-relative `{dx, dz, up, down, sprint}`. Discrete `power`, `jump`, `fly` go through `network.input`. Pointer lock on C, drag-look otherwise. There is no aim, fire or crosshair.
- **Camera**: `cameraPath` (`view.js:55`) third person, 2.86 m boom, 38 collision samples, raises the boom when blocked. Yaw/pitch live in `controls.view` and are never sent. Seekers need a shoulder offset and aim angles on the wire.
- **HUD**: `paint` (`interface.js:73`) every frame, guarded by a string key. Insets arrive as `--t --r --b --l`.
- **Audio**: 14 synth cue names and a rain loop. No music, no positional sound. Whistles and taunts need panning.
- **Saves**: `game.storage` key `profile` = `{wins, rounds, coat}`. **Existing players have this document**: extend it, keep those keys valid. `roomData('coats')` holds one integer per owner.
- **Random**: seeded LCG `random(seed)` (`district.js:7`). `Math.random` only in rain noise. The city uses **one shared stream**, so adding a prop reshuffles all later dressing [ran]. Seed per object instead.
- **AI**: BFS on a 0.5 m grid every 0.33 s, deterministic target choice. Seeker bots see only exposed cats (`routes.js:101`). Keep the test idea "bot decisions stay independent of concealed positions" (`rounds.test.mjs`): new seeker bots must act on suspicion (seen movement, sound), never on the owner field.

## 6. Rendering

Order (`view.js:288`): camera -> optional mirror pass (town only, flipped camera, 0.43 scale target) -> town -> live actors, blob shadows, rain. **No shadow maps, no post stack, no tone mapping.** The look is a baked 3D light volume + noise patina + planar wet reflection + fog and vignette inside one material (`render.js:34`).

### Cost [ran headless; GPU time not measured]

| Item | Draws | Instances | Triangles |
| --- | --- | --- | --- |
| Town | 102 | 9,490 | 152,644 (102,162 reduced) |
| Seen from spawn | 80 | | 148,226, and the mirror pass repeats a similar set |
| One near cat | 3 shared pools (fur, ear, tube) + blob shadow | 87 | **36,316** (flying 37,476) |
| One distant cat (> 13 m, phone 8 m) | same pool | 5 | 1,424 |

- Culling barely works: 97 % of triangles survive from spawn. Tubes are 40 % of the town.
- **Pool overflow**: 12 near cats need 924 `fur` instances, capacity is 768 (`render.js:232`), with no bounds check.
- **Startup hotspot**: building the town took 0.5 s on one run and 3.3 s on another while the server was busier, with the canvas atlas stubbed out. In a CPU profile `radiance` was 68 % of it and `patina` 16 % [ran]. Allow several seconds on a phone [est]: bake the light volume at build time, show progress, build only the chosen pack.
- First bot route builds the nav graph: 40-100 ms hitch. Build it during loading.
- Sim cost is negligible: 10 us/step with 8 players, 24 us with bots.
- README's old SwiftShader figures (50 ms still, 133 ms turning) were not re-run.

### Tells: how a disguised player would give himself away today

1. Mirror pass renders `town` only (`view.js:350`): players have no reflection in the wet floor.
2. On reduced quality, while the camera moves, scenery switches to the `quick` material (`view.js:357`); pool meshes have no such variant [ran].
3. Scenery has baked contact shade from `objects` (`render.js:334`), live things get a round blob.
4. `skylineCache` (`view.js:131`) freezes the town image after 3 still frames on slow devices with a buffer under 900k pixels. A locked hider's camera always rests: **movable props must never be children of `town`**.
5. Patina is sampled in world space, so the surface swims when a prop moves. Use object-space coordinates for all props.

### Prop kit extracted from `city.js:319-415` [ran]

| Kind | Copies | Primitives | Triangles | Size w x h x d (m) |
| --- | --- | --- | --- | --- |
| Crate | 15 | 13 | 116 | 0.89 x 0.71 x 0.89 |
| Tea chest / Locker / Basket | 3 each | 34 / 16 / 22 | 368 / 182 / 544 | about 1.1 wide, 0.97 / 1.67 / 1.04 high |
| Carton / Fish cooler | 3 each | 9 / 7 | 58 / 74 | 1.06 x 0.95 x 1.06 |
| Planter | 19 | 36 | 296 | 1.82 x 1.10 x 0.97 |
| AC unit | 17 | 7 | 64 | 1.02 x 1.14 x 1.63 |
| Duct / Water tank | 8 / 5 | 7 / 26 | 64 / 1,050 | too large for disguises |
| Shop (5 styles) | 12 | 47-305 | 822-6,400 | solid, no interior |

About 9 usable kinds and 8.4 non-shop props per 100 m2 of walkable roof. **Far too sparse and too uniform for prop hunt.** Suggested target per pack: 35+ kinds, 250+ props, 4+ copies of each.

**Baking a prop should need no shader edit**: `tint` (rgb + glow) and `detail` (atlas tile, mode) are plain attributes, so they can be per-vertex in a merged geometry and the mesh can still be an `InstancedMesh` [ran: attribute names match; not drawn in a browser]. Tell 5 does need one: an object-space pattern coordinate.

## 7. Networking and platform limits

Free room, from the pinned platform code: 15 motion/s per player, 120/s per room, 20 events/s per player, 160/s per room. A checkpoint also costs one event. Seat schema maximum is 16; `onvo.json` says 8 today. There is no `openRoom()` call, so the brief's Play with friends button is missing.

**The SDK paces every sender, host included, to `min(playerHz, roomHz / players)`** (`S/onvo-pin/packages/onvo/src/index.ts`, `pace()`), and each stream name spends from the same credit:

| Seats | 8 | 10 | 12 | 16 |
| --- | --- | --- | --- | --- |
| Max sends/s per player and host | 15 | 12 | **10** | 7.5 |

- **12 seats look feasible [est]**: 10 Hz snapshots, one stream per sender, 150-200 ms interpolation. Slow props and hitscan with host rewind should tolerate this. Test it early with 12 clients.
- Size limit 2,048 bytes per motion frame including the envelope. Today's JSON with long ids: 1,041 bytes at 8 cats, 1,515 at 12, and `decode` rejects the 12 [ran]. Packed at about 15 bytes per player, 12 players need under 300 characters [est].
- Shots are reliable events `{seq, aim, time}` to the host. Host validates rate, ammo, position and line of sight, then broadcasts one result.
- Innocent props come from the shared layout, so sync only changes: a 250-bit "gone" set is 32 bytes.
- `signal`/`sync` reach every seat. Seekers' clients therefore receive hider positions. Accept this casual-trust limit, but send "prop N is player X" only by directed `emit` to hiders, and never pass an owner field to the renderer.

Ideas to keep: input lease of 0.49 s (`network.js:515`), strict decode with bounds, private seat event and hand-off on host change (294-333), event queue that respects `playerEvents` (265).

## 8. Traps when extending this code

| # | Trap | Where | Fix |
| --- | --- | --- | --- |
| 1 | `floor(x,z)` defaults to the **highest** surface. Props, spawns and nav nodes inside a building land on its roof | `district.js:84,94`, `match.js:32`, `routes.js:14` | Always pass a level or start height |
| 2 | No ceilings. Only `type === 'gate'` stops upward motion | `district.js:298` | General head test against `o.b` |
| 3 | Collision grid is private and static: solids added later are ignored [ran] | `district.js:15` | `space.add/remove` |
| 4 | `sight()` samples every 0.19 m and misses a 9 cm wall in 48 % of tries [ran] | `district.js:240` | Analytic ray/box test for bullets. Never use `sight` for the gun |
| 5 | Player radius and height are constants | `district.js:221-229` | Per-kind body `{r, h}`, plus "does the new shape fit here" on morph |
| 6 | Boxes are axis-aligned, `angle` is quarter turns | `district.js:93` | Circle body for moving, oriented box for hits |
| 7 | World bounds hard-coded in nine places | move clamp `district.js:287`, nav `routes.js:6-11`, decode `network.js:143,177`, light volume `render.js:26,51` + `ink.js:389`, occlusion `render.js:85,341`, spawns `match.js:9`, flight cap `match.js:205,226`, lanterns `rules.js:31`, towers/wires `city.js:416+` | `layout.bounds` |
| 8 | Eleven modules import from `district.js`; `spots`, `objects`, `roofs`, `bridges` are global arrays | section 2 | Pass `space`/`layout` explicitly |
| 9 | LOD is chosen by mesh name | `render.js:193` | LOD per kind in the prop field |
| 10 | Canvas `antialias` is fixed at creation, and the two looks want different paths | `view.js:209` | `antialias:false`, one render target with samples, for both packs |

### Sandbox check

Current source and bundle use no storage, fetch, worker, wasm, eval, blob or external URL [ran: static scan], so nothing should break today. I did not run it in the real sandbox. Risks when growing:

| Risk | Fix |
| --- | --- |
| `script` format forbids fonts, `<audio>`, blobs, workers | Move to `html`. `OnvoGame.mount` is still called there |
| three.js loaders use `Request`, which does not resolve | `fetch('./assets/x.glb')` with a string, or shared `assets.js` |
| Sign text uses the device's CJK font, so signs differ per phone | Pre-render the 2048 x 2048 atlas to WebP at build time. Also saves startup time |
| Draco and meshopt GLBs need wasm, which `script` format blocks | Decode at build time, ship plain GLB |
| 256 files or 250 MiB per package | Not close: 2 files today. One baked kit file per pack keeps it that way |
| Reference apps use top-level `await fetch`, `localStorage`, `sessionStorage` | Port only builders and GLSL, never their app shell |
| Offline practice | `connection === 'solo'`; `ready()` is already false while joining |

## 9. Reference looks (village pack)

Katun, Odbrana and Junak are **fully procedural**: no model files, vertex colours + a material id + one uber-shader. MIT, (c) 2026 Stevan Bogosavljevic: keep the notice in `art/CREDITS.md`.

**Base the village on Katun**: perspective camera with a walk mode. Odbrana and Junak are orthographic, so their fog and depth terms need changes; use them for props and material ideas.

Katun recipe (`S/work/rooftails/katun-3d.beauty.js`; the GLSL comments and names survive in the original as search anchors):

| Part | Line | Notes |
| --- | --- | --- |
| Mesh builder `Re` | 23437 | `box` (auto-bevel), `rod`, `lathe`, `oval`, `quad`, `stamp`. Attributes `position, normal, pigment u8x3, finishId u8`. Port this class |
| Finish ids | 23423 | plain, limestone, plank, post, crossbeam, tile, iron, lamp, needles, fleece, embers, karst |
| `materialPaint` | 30189 | painted wear per finish |
| Surface shaders | 30664, 30735 | two shadow maps, cloud shade, warm/cool light, lamp glow, fog |
| Sky / print pass | 30899, 30942 | print = edge AA, two-ring contact darkening from depth, split-tone grade, bloom, light shafts, vignette, paper grain |
| Renderer `Kl` | 31042 | static shadow 2048 on demand, moving shadow 1024 per frame, colour+depth target, quarter-res glow, DPR cap 1.6 / 2.56 MP, adaptive |

Builders that already ran headless [ran], see the contact sheets `S/work/rooftails/katun-props.jpg` and `junak-small.jpg`. "Anchor" is a number that occurs once in the original minified `S/ref/games/games/{katun,posljednji-junak}/3d/game.js`.

| Katun (1 unit = 1 m) | Triangles | Anchor | | Junak (about 1/49 m per unit, from barrel height) | Triangles | Anchor |
| --- | --- | --- | --- | --- | --- | --- |
| Barrel `_0` | 478 | 10704677 | | Barrel `Ut` / Crate `pn` | 184 / 188 | 10313008 / 9195820 |
| Lantern `I0` | 332 | 16760388 | | Lantern post `Ai` / hand lantern `rn` | 352 / 160 | 8419180 / 16756030 |
| Fence `zn` | 252 | 8734497 | | Fence `i_` / Drum `KA` | 528 / 416 | 9595207 / 10365976 |
| Window + flowers `U0` | 740 | 16757813 | | Sacks `_r` / Logs `rr` | 624 / 1,120 | 12097132 / 12421464 |
| House `Go` (5 kinds) | 10k-18.6k | 7825239 | | Anvil `Zm` / Workbench `s_` | 512 / 1,976 | 4730142 / 9004101 |
| Haystack `W1`, well `i3` | not run | 10180889, 5851965 | | Cart `W0` / Winch `$M` | 2,938 / 2,844 | line 39373 / 3613976 |
| | | | | Tent `k0` / Door `cM` / Window `yl` | 495 / 668 / 124 | 12232054 / 2627875 / 16752695 |

- Katun houses are about 4.5-5 m wide and **exterior shells**. Interiors must be designed: walls with door gaps, ceiling slab, larger footprint.
- Fastest route: run the builders at build time and write one baked kit file. `stubs.mjs`, `katun-props.mjs`, `junak-small.mjs` in `S/work/rooftails/` do everything except the export (`junak-props.mjs` writes the `junak-lib.gen.mjs` that `junak-small.mjs` reads).
- Ready-made extras with vertex colours, metre scale, no textures: `S/ref/games/games/archery/assets/props/props.glb` (bench, cart, logs, planters, pots, sacks, troughs, vegetables, apples; 12 meshes, 8,884 triangles) and `shops.glb` (**two 9 x 8.4 m shops, bowyer and tailor**, 43k triangles, one merged mesh per material). No licence text ships with them: record the source in `CREDITS.md`.
- Missing for a cosy interior: chair, stool, table, bed, cat bed, hat, bowl, books, rug, clock, pan, broom, sign. Model them with `Re`.

## 10. Seams to build

```
src/core/     no three, no DOM, runs in Node
  space.js    from district.js: floor clear blocked ramp move; createSpace(layout), add/remove, ray()
  motor.js    from match.js locomotion; body {r,h}, speed per kind
  nav.js      from routes.js; nodes per floor level
  sim.js      createMatch({layout, seed, roster, options}): step, snapshot, restore
  bots.js  wire.js
src/worlds/<market|village>/
  layout.js   pure data, imported by sim AND view
  kit.js      kind -> geometry        look.js   materials, lights, passes
src/view/     propfield.js  hunter.js  camera.js  fx.js
src/ui/  src/main.js
```

Freeze these contracts first; then sim, market, village and UI can proceed in parallel.

```js
// layout.js
{ id, bounds, killY, kinds: [{ id, r, h, box:[w,h,d], hp, speed }],   // array index = wire id
  solids: [{ x, z, w, d, b, h, type } /* wall, slab, roof, ramp */],
  props:  [[kind, x, y, z, yaw]],                                     // innocents, order = id
  zones, spawns: { hunters, props }, lamps }

// propfield.js: innocents, decoys and disguised players in ONE list. No owner field, so no tells.
field.draw([{ kind, x, y, z, yaw, squash, flash }])     // one InstancedMesh per kind, in every pass

// look.js
createLook(renderer, layout) -> { material, beginFrame(camera, t), passes(scenes), quality(q), dispose() }
```

- `approach()` (`district.js:264`: nearest reachable target with sight) is the right shape for "change into the object next to me".
- Two listings from one source: esbuild `define: { DEFAULT_WORLD: '"village"' }` plus a second `onvo.json` and cover. The brief ties a folder to an id, so **the manager must decide** whether `rooftails-village` gets its own thin folder.
- Ported tests: `physics.test.mjs` (bridges, jumps, camera). Rewrite rounds, modes, network tests. Browser tests move to the shared testkit.

## 11. Not verified

- Nothing was rendered in a browser. The shared testkit did not exist when this study started; its files appeared during it and were not used. GPU frame time, the baked-prop material and the Katun shader at cat height need a first screenshot early.
- Phone timings and packed sizes are estimates.
- Junak unit scale and its material ids matching Odbrana's shader are inferred.
- Triangle and density targets are suggestions, not measurements.
- 31 of 69 Junak functions gave no geometry with generic arguments, and its rock `ci` came out broken, so it is not listed above.
