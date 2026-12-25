# Katun 3D: code map

## Verdict

**Keep the original look, write a new game underneath.** Lift the renderer, procedural scenery, character rigs, walker and camera onto npm `three` 0.180. Write a new headless multiplayer simulation, and reuse the original rule tables and economy functions inside it.

| Evidence | Result |
|---|---|
| Lifted renderer in Chromium on stock three 0.180, without the original shell | WebGL2, 14 shader programs, 0 GL errors, 0 page errors; pictures checked by eye (farm, on foot, close, dusk) |
| Six extra people moved only by position and heading | legs stride correctly, 0.79 m foot spread at walking speed |
| Original rules in plain Node | no DOM or three needed, 20 to 30 us per step, same seed gives the same result |
| 6 walkers against 239 obstacles, plus 24 flocking sheep, in Node | 0.17 ms per step at 60 Hz |
| Captured game in ONVO's real sandbox | does not start as captured; starts once its own CSP tag is removed |

**Missing from the original, so it must be written:** a second player, wolves, fighting, carrying, any player effect on the flock, contests, action animations. The only gameplay on foot is finding three lost lambs. Everything else is clicking plots and panels.

Conventions: line numbers refer to `katun/3d/game.js` (31,998 lines, already formatted, so lines work as anchors). `S` is `/tmp/claude-0/s/473610495019/scratchpad`. `SRC` is `S/ref/games/games/katun`. Section 13 maps minified names to readable ones.

## 1. Files and assets

| File in `SRC/3d` | What | Size | Loaded by | Reuse |
|---|---|---|---|---|
| `game.js` | game + bundled three r180 + all art as code | 1,114,984 B | module script | lift ranges (section 13), drop the rest |
| `game.css` | 4,006 lines; `p-` classes = shell, `k-` = game | 73,039 B | link | take colours and fonts only |
| `media-2JHMD3N4.mp3` | music loop, 112 kbps, about 202 s | 2,823,566 B | `new Audio()` L1143 | yes, any rural game |
| `media-PPOXWGFZ`, `media-PJXOXPUE` `.woff2` | Vollkorn 400-900, latin-ext and latin | 37,620 + 46,356 B | CSS | yes, headings |
| `media-BXY22JBL`, `media-ILI3Y2TR` `.woff2` | "Source" sans 200-900, latin-ext and latin | 60,088 + 28,872 B | CSS | yes, body text |
| `audio/wav-01..21.wav` | effects, 24 kHz mono 16-bit, 0.10 to 1.23 s, peaks at or below 0.87 | 4.6 to 59 KB each | fetch, data URL, `atob` L1-37, L1053 | yes, any village or crafting game |

There are **no model or texture files**. Every tree, house, person and animal is built by code, and the few textures are generated at start.

CSS colours: ink `#14242b`, night `#101b24`, gold `#efbf72`, cream `#fff0ce`, red `#b42518`.

**Sounds** (named from where the code plays them; nobody has listened to them yet):

| No. | Use | No. | Use | No. | Use |
|---|---|---|---|---|---|
| 01 | season change, wedding | 08 | flourish | 16 | stone |
| 02 | knock, bridge step, place | 09 | milk | 17 | hay, planting |
| 03 | craft, shear | 10 | confirm, done | 18 | chime, cheese |
| 04 | trade, deliver | 11 | finish | 19 | UI tap |
| 05 | fire | 12-15 | grass footsteps | 20 | water |
| 06 | sheep | 07 | wood, build | 21 | wind gust, 1.23 s |

**Licence:** game MIT (c) 2026 Stevan Bogosavljevic; fonts SIL OFL 1.1; three MIT; music and effects "created with Google Lyria" (credits text at L663). Copy the notices from `SRC/3d/index.html` (`#game-license`, `#font-licenses`, `#three-license`) into `art/CREDITS.md`.

**The 2D edition (`SRC/pc`) has nothing extra to lift.** 80 of its 84 rule functions have the same body as the 3D ones. The four that did not match (flock step, `e3`, regional goals, medals) were not studied further. Its music, fonts and shared sounds are byte-identical; only the four grass footsteps are missing there.

## 2. Line map

Search for the exact text in the second column.

### Shell and platform (drop)
| Line | Search for | What it is |
|---|---|---|
| 1 | `The sound engine reads WAV data URLs` | top-level await: 21 fetches before anything runs |
| 43 | `window.highlands` | desktop and Steam save bridge, namespace `pc1876.katun.full.` |
| 124 | `function Ui(t, e)` | read a saved key |
| 135 | `function _i(t, e)` | write a saved key; memory fallback plus `mountain-storage-error` |
| 155 | `Ln = D2 === 'en'` | language flag; `D(montenegrin, english)` picks text everywhere |
| 282 | `var Wf = {` | achievements |
| 529 | `ln = {` | preferences: music, effects, motion |
| 584 | `function ui(t, e, i = !1, n)` | modal `<dialog>` |
| 776 | `function lp(t, e)` | global click bus for `button[data-pc]` |
| 854 | `var pd = ` | double-headed eagle crest; replace with our own |
| 1285 | `var Fp = 0` | bundled three r180 starts, runs to L22013 |
| 23524-24706 | (range) | 2D sketches and SVG icons; L23818-24187 is dead data from another game |
| 28161 | `var Yl = class` | software rasteriser used without WebGL2 |
| 30896 | `var D3 = {` | panel HTML, to L31324 |

### Audio
| Line | Search for | What it is |
|---|---|---|
| 1031 | `var Gs = localSoundEffects[0]` | names for the 21 sounds |
| 1063 | `var Md = class` | effect player: 12 voices, pitch jitter, pan, variants |
| 1123 | `var vd = class` | music through `new Audio()` |
| 1182 | `var ro = class` | mixer with scenes quiet, menu, run, end |
| 23039 | `dl = class` | footsteps by surface, driven by `walker.contacts` |

### Rules (pure, lift)
| Line | Search for | What it is |
|---|---|---|
| 438 | `function Lt(t)` | seeded random for rules |
| 23071 | `var Ot = {` | buildings: cost, time, goods |
| 23167 | `Ri = {` | wild plots: forest, stone, grass, pasture |
| 23228 | `function c1(t = !1, e = 0)` | base state |
| 23300 | `function v0(t, e)` | work a plot |
| 23448 | `function I4(t, e)` | flock step |
| 24827 | `function L1(t = 0, e = !1)` | household state |
| 25009 | `var Jn = [` | recipes |
| 25078 | `var Rl = [` | letters (small story choices) |
| 25170 | `var _l = [` | goals |
| 25293 | `var Ul = [` | feasts |
| 25329 | `var Ds = [` | caravans |
| 29506 | `M3 = {` | base prices |
| 29567 | `function id(t, e, i, n)` | price formula |
| 29667 | `v3 = [` | disasters |
| 29724 | `function lh(t, e, i, n = -1)` | can a building stand here |
| 29757 | `function Vg(t = 0, e = !1)` | new game |
| 29800 | `function Jg(t)` | save validator |
| 29854 | `function jg(t, e)` | one step |
| 29864 | `function Xg(t, e)` | next season |

### Land, scenery and buildings (lift)
| Line | Search for | What it is |
|---|---|---|
| 22054 | `ie = {` | surface finish ids for the shader |
| 22068 | `Re = class` | MeshBuilder |
| 22302 | `Hi = (t, e = 0` | group helper |
| 22306 | `function wn(t)` | dispose a tree of meshes |
| 22313 | `var al = 0.064` | map scale; river, bridge and road formulas follow |
| 22333 | `function g0(t = 0, e = 0, i = !1)` | land: height, walk height, colours, random stream, obstacle list |
| 22396 | `function Fo(t, e, i, n, a, r, s = 0, o = !0)` | fir |
| 22491 | `function b0(` | broadleaf tree |
| 22556 | `function bn(` | rock |
| 22593 | `function A4(t, e)` | mountains |
| 22671 | `function bs(` | flower; grass L22720, fern L22740 |
| 22877 | `function sl(t, e)` | build the whole valley |
| 25468 | `function G1(t, e)` | bridge |
| 25565 | `function zn(` | fence |
| 25714 | `function Go(t, e, i = 'home', n = 1, a = !1)` | home, hut, barn, dairy, sawmill |
| 25972 | `function W1(t, e, i = 1)` | haystack |
| 26092 | `function Bl(t, e, i)` | mesh and footprint for any plot |
| 26291 | `function q1(t, e, i)` | seven neighbour houses, signposts, bridge |

### Characters and movement (lift)
| Line | Search for | What it is |
|---|---|---|
| 26943 | `function Wo(t, e, i, n, a)` | two-bone IK |
| 26960 | `var Is = class` | gait tracker |
| 26992 | `function Ya(t, e, i, n, a = !1)` | sheep or dog |
| 27177 | `function $r(t, e, i = !0, n = !1, a = on, r = !1)` | person |
| 27256 | `let ve = S.toArray()` | hand targets, to L27291: action poses go here |
| 27307 | `var _s = (t, e, i = 0.29)` | blocked test |
| 27308 | `function kr(t, e, i = 0.29)` | nearest free spot |
| 27318 | `function cg(t, e, i, n, a, r, s, o)` | camera ray |
| 27328 | `Vl = class` | trail follower |
| 27360 | `Jl = class` | Walker |
| 27467 | `function r3(t, e, i)` | path search on a 117 x 86 grid |

### World views, renderer, controller
| Line | Search for | What it is |
|---|---|---|
| 27514 | `var jl = class` | PlotsView (lift with edits) |
| 27676 | `Xl = class` | CastView (replace) |
| 27826 | `function Ql(t, e = !1)` | birds (lift) |
| 27850 | `var Nl = class` | rain, snow, leaves: 620 instances (lift) |
| 27944 | `Zl = class` | painted ground mask, 768 x 768 (lift) |
| 28475 | `var pg = 0.76` | shaders, to L28803; shared GLSL L27989-28160 (lift) |
| 28843 | `Kl = class` | Renderer (lift with edits) |
| 29127 | `var Ol = class` | title scene: hero, close-up sheep, huts; good base for lobby or podium |
| 29923 | `P3 = Math.tan(` | camera rig follows, to L30084 (lift with edits) |
| 30085 | `var rf = (t)` | lost-lambs activity, to L30276 |
| 30330 | `rd = class t` | farm screen: pointer, keys, touch, labels (drop) |
| 31411 | `function mh(t, e = !1)` | start a farm |
| 31573 | `function h2(t)` | season change; rebuilds the whole scene |
| 31655 | `function Pf(t)` | command switch for every button and key |
| 31909 | `window.addEventListener('blur'` | pause on blur |
| 31921 | `function M2(t)` | main loop |

## 3. How it runs

- **Boot:** await 21 WAVs, mirror saves, build the title page with a live 3D scene, wait for `begin`. `mh(slot)` loads or creates state, `m2()` builds HUD, scenery and cast.
- **Main loop** (L31921): one `requestAnimationFrame`. Frame time is capped at 0.1 s, multiplied by speed 1, 2 or 4, and cut into slices of at most 1/30 s for `jg(state, dt)`. The HUD refreshes every 0.45 s and saves run every 7 s. An open dialog or hidden tab stops everything.
- **Input** (`rd.bind` L30672): pointer drag orbits, tap picks a plot or walks there, wheel or pinch zooms. WASD or arrows move, Q/E turn, Shift runs, J jumps, R works the nearest plot within 5.17 m, V switches between farm and walk view. Touch uses `.k-stick`, `.k-near` and `.k-leap`.
- **Camera** (L29920): overview at 27 degrees field of view, or third person at 53 (60 when running), 5.11 m behind (1.6 to 10), with collision.
- **HUD:** HTML strings diffed and written with `innerHTML` (L31450). Labels over the world come from `eyes.project()`.
- **Saves:** localStorage only; keys `katun.pc.2.<slot>`, `katun.recent`, `pc.prefs`, `pc.medals`, `pc.shortcuts`.
- **Randomness:** fully seeded. No `Math.random` or `Date.now` anywhere from L22014 on.
- **AI:** very little. The flock runs in a fixed spiral formation toward the chosen pasture. Dog and two adults follow it. Villagers and relatives are pure functions of time, so they need no syncing. Click-to-walk uses the path search.

**Objects:** create with `makePerson` or `makeAnimal`; move by setting `root.position` and `root.rotation.y`; animate by calling `pose()` every frame; remove with `root.removeFromParent()` and `disposeTree(root)`. Plots appear, change and disappear through `PlotsView.reconcile()`, which compares a stamp per slot.

## 4. State model

One plain JSON object for one household, held in the variable `te` (L31341). It has 82 top-level fields; these matter most:

| Group | Fields |
|---|---|
| Clock | `year season time since climate cloudIn weatherStep weatherSeed` |
| Land | `maps[2][96]` null or `{kind, level, wait, build, active}`; `layout[2][96]` `{x, y}`; `fields{'v12': {seed, age, watered}}`; `theme` |
| Moving | `sheep[] dog guide hand`, each `{x, y, vx, vy, walk, face, offset}` |
| Goods | `stock{wood stone hay milk cheese wool rye flax cabbage aged cream bread cloth rug coins}`, `work[{recipe, left}]` (3 at most) |
| Flock | `destination graze milked breeding[] pair sheared lambs` |
| Family | `kin[{id, name, born, parent, partner, job, years}] leader heir lineage house families paid hunger` |
| Neighbours | `friendship[3] favours[3] deliveries towns[3]{stock cash people flows tax export demand road} barter trip trips` |
| Story | `letters activities feast goal reputation visitors weddings gifts births ties` |
| Danger | `threat{stamp, left, result} protected losses` |
| Lambs | `strays{stamp, found, returned}` |
| Output | `events[{i, good, value}]`: drained for floating numbers and sounds |

- `maps[0]` is the village and `maps[1]` the summer highland. Season 1 plays on `maps[1]` in a different valley.
- Map units become metres with `x = (mapX - 500) * 0.064`, `z = (mapY - 320) * 0.064`.
- **Entities:** the flock starts at 5 sheep and may hold 4 + 6 per pen, 28 at most; one dog, two working adults, plus relatives and villagers for show.
- Size as JSON: 8,762 B new, 11,406 B after 900 s. Storing only used slots cuts a new game to 3,273 B.

**Geography in metres.** Walkable box: x -39 to 48, z -34 to 30. Buildings: within x +-32, z +-20.5. The river runs at x 34 to 38 and the only bridge is at (37.8, 4.5). About 86% of the box is free, and all but 16 of the 8,640 free cells are connected. Crossing the box takes 23 s walking or 13 s running.

## 5. Rules worth keeping

| Table | Content |
|---|---|
| Buildings (wood w, stone s) | home w7 s8; hut w5 s4; dairy w4 s3; pen w4 s1 (+6 sheep); haystack w4 s2; barn w7 s5; sawmill w5 s2; quarry w6 s1; spring w1 s5; orchard w4 s2; garden hay 1; wall s2; campfire w2 s1; pine w1 |
| Wild plots | forest 5 wood in 8 s; stone 4 in 9 s; grass 5 hay in 7 s; pasture milk = 0.61 x sheep in 13 s |
| Recipes | cheese milk 2, 6 s; cream milk 2, 7 s; aged cheese cheese 2, 14 s; bread rye 1, 6 s; cloth flax 2 + wool 1, 8 s; rug wool 3, 11 s |
| Prices | wood 2, stone 2, hay 1, milk 2, cheese 5, rye 3, flax 3, cabbage 2, wool 3, cream 6, aged 13, rug 11, cloth 12, bread 5; buying raises the price |
| Winter need | hay 6 + 0.8 x sheep (rounded up); wood 4 + years played, 10 at most |
| Weather | clear, rain, mist, hot, wind, snow; changes every 16 to 41 s |
| Disasters | flash flood (stopped by a wall or 4 stone), drought (spring, or wood 3 + stone 2), gale (planted pine or 4 wood), snowdrift (campfire or 1 cheese); 46 to 64 s warning; a loss costs a few goods |
| Neighbours | Jela of Medun, Mitar of Kolasin, Vida of Zabljak |
| Regions | Kuci; Durmitor (+2 wool); Bjelasica (faster crops) |

**Pacing does not carry over.** A bot that acts at once clears a season in about 10 s. Reuse the tables, retune the times for 2 to 6 minute rounds.

**The functions already support rival households.** Every one takes the state as its first argument. Tested: two states sharing one `towns` object compete on one market (A buys 12 rye, B's price goes from 3 to 5) while coins, goods and buildings stay separate.

## 6. Reusable parts

| Part | Signature | Notes |
|---|---|---|
| MeshBuilder | `box rod line ring join cap surface lathe oval stamp quad tri`, then `.geometry()` or `.mesh(parent, material, x, y, z, yaw)` | writes `position`, `pigment` (colour), `finishId`, `normal`; set `.finish` before adding parts |
| Land | `makeLand(season, region)` gives `y(x,z) walkY(x,z) hits rand` and colours | pure maths; heights do not change with the season |
| Valley | `buildValley(ink, land)` | fills `ink.env`, `ink.props`, `land.hits` |
| Plot mesh | `plotMesh(land, plot, field)` gives `{b, rx, rz, high, box}` | `b` is a MeshBuilder; the rest is the footprint |
| Person | `makePerson(parent, ink, female, hero, coat, plain)` gives `{root, pose}` | two body types; `coat` is a number |
| Animal | `makeAnimal(parent, material, isDog, seed, detailed)` gives `{root, pose}` | lambs are sheep scaled to about 0.7 |
| Pose | `pose(clock, phase, pace, footing?)` | idle, walk, run and jump only; without `footing` the stride comes from how far `root` moved |
| Walker | `step(dt, dx, dz, run, land, hits)`, `go(target, hits)`, `jump()`, `teleport(p, land, hits)`, `footing(land)` | walks 3.77, runs 6.69 m/s, jumps 0.72 m; no three or DOM; deterministic |
| Obstacles | `{x, z, y, rx, rz, box}`: `y` is the top, ellipse unless `box` | 173 inside the walk box = 5.5 KB of JSON, small enough to bake |
| Camera | `new CameraRig(camera, land)`: `update(dt) rotate dolly toggle(onFoot) project ground(u, v)` | `ground` turns a screen point into a terrain point |
| Season effects | `Weather`, `makeBirds`, `GroundMask` | use as they are |

**Reusable by reading, not tested:** goods icons `oi(good)` L25364, UI icons `Vn(kind)` L24700, face portraits `Rs(state, kin)` L25370, building sketches `x1` L24621. They return SVG text.

**Wolf:** no wolf model exists here or, by name, in the sibling games Odbrana and Posljednji junak. Build it from the dog in `makeAnimal`: drop the collar (L27086-27088), recolour, scale up.

## 7. Renderer

- **Groups:** `env` never casts shadows. `props` casts static shadows; call `ink.shade()` after changing it. `castMembers` casts moving shadows. `actors` is drawn without shadows (smoke, rings, contact shadows).
- **Passes per frame:** static shadow 2048 (only when marked dirty), moving shadow 1024 (always), main picture with depth, light scatter at quarter size (12 steps plus mipmaps), final pass (edge smoothing, ink lines, ambient occlusion, bloom, vignette, grain).
- **Materials:** one shader with a define per kind: stone, earth, mountain, stream, leaf, flat, actor, contact, smoke, woodland. Colour is per vertex. The vertex shader already handles `USE_INSTANCING`.
- **Resolution:** adapts between 0.62 and 1.6 x, at most 2.56 megapixels.
- **Night:** computed from the clock at L29025. Dusk begins at 28.8 s and day returns at 68.5 s, repeating every 88 s.

```js
const ink = new Renderer(); root.append(ink.canvas); ink.begin(false);
const land = landFor(view); buildValley(ink, land);
const eyes = new CameraRig(ink.camera, land);
const plots = new PlotsView(ink, eyes, view);
// every frame
ink.fit(width, height); eyes.resize(); eyes.update(dt); plots.update(clock, dt, hoverSlot, reducedMotion);
weather.update(eyes, clock, view.climate); ink.climate(view.climate);
ink.draw(clock, onFoot ? 0 : eyes.distance);
```

## 8. What breaks in ONVO

"Seen" means observed by running the captured game in the real ONVO sandbox through the test kit. "Read" means taken from the code.

| Problem | How known | Fix |
|---|---|---|
| Own `<meta>` CSP (`script-src 'self'`) blocks ONVO's blob script and stylesheet; the game never starts | Seen | do not ship that tag |
| `localStorage` and `sessionStorage` throw; the game falls back to memory and shows "Saving is blocked" | Seen | `game.storage` for personal progress, `game.save` for the room |
| `window` blur opens the Paused dialog, so clicking chat stops the game | Seen | remove; an online game never pauses |
| `location.reload()` ends the game ("The game stopped. Reload to play again.") | Seen | remove both uses, L68 and L190; the language button only shows a toast in the sandbox |
| Hidden tab stops the simulation, which would freeze the room when the host switches tab | Read | run the simulation in the shared `net.js` loop |
| State is over the 8 KB checkpoint | Measured | store used slots only |
| 21 sounds load before the first picture | Read | shared `audio.js`, load after the title |
| `new Audio()` for music | Read | allowed in the `html` format; the shared mixer is simpler |
| `requestFullscreen` L686 | Read | remove; ONVO owns fullscreen |
| `<dialog>` covers ONVO's and our own interface | Read | shared `stage.js` panels |
| Bundled three registers itself globally | Read | use npm three, drop L1285-22013 |

**No problem:** fonts loaded in the sandbox. There are no workers, wasm, `eval`, `Request` objects, URL loaders or outside addresses, and only 28 files. **Use the `html` format:** `script` would lose the fonts.

## 9. Cost

| Scene part (village, spring) | Meshes | Triangles |
|---|---|---|
| Land, grass, forest, mountains (`env`) | 224 | 344,327 |
| Buildings, near trees, rocks (`props`) | 54 | 260,666 |
| Original cast | 164 | 57,964 |
| Smoke, rings, birds and similar (`actors`) | 18 | 13,428 |

| One frame | Draw calls | Triangles |
|---|---|---|
| Original, farm view, in the sandbox | 463 | 574,649 |
| Plus 6 people and 18 animals, on foot | 1,058 | 655,686 |
| Plus 6 people and 18 animals, farm view | 1,278 | 810,401 |

One figure: woman with staff 17 meshes and 12,512 triangles; man 15 and 7,310; sheep 17 and 3,842; dog 17 and 2,772. `pose()` costs 36, 4 and 5 us for woman, man and sheep.

**Hotspots, worst first**

1. **Characters.** 15 to 17 meshes each, drawn twice because of the moving shadow. Merge each person into one or two meshes with a matrix per part. Draw the flock with one `InstancedMesh` per body part: 17 parts and one to three looks give 17 to 37 draws for any flock size, against 17 per sheep.
2. **Scenery on phones.** The built-in low-detail switch (`ink.software`) cuts scenery from 605k to 270k triangles, but raises meshes from 278 to 658 because it also shrinks the chunks (L22879). Split it into two options.
3. **Building the valley.** 0.36 to 0.81 s in Node here, 1.3 s in the loaded test browser. Never do it during play without covering it.
4. **Path search.** `findPath` took up to 176 ms. Bake blocked cells once (79 ms), then a full-map search takes 0.5 ms.
5. **Plot changes.** Each one re-uploads the 768 x 768 ground mask and redraws the static shadow. Growing gardens trigger it at every growth stage.
6. **Post effects.** Scatter and its mipmaps are the first thing to switch off on weak phones.

Frame rate on real phones and graphics cards is **not measured**.

## 10. Strategy

| Option | Verdict |
|---|---|
| Wrap the original and sync entities | No. One household is hard-wired, and the flock ignores the walking figure, which only carries the camera and is not part of the state |
| Extract the headless sim | Runs perfectly in Node, but contains no multiplayer game. Use it as a parts store |
| **Keep renderer and art, write a new sim** | **Yes.** The art needs 28 three aliases and one stub to run on its own; the look is already good |
| Rebuild using the art | No. The art is code, so a rebuild throws away what already works |

## 11. Seams

```
src/sim/      no three, no DOM; runs in Node, solo, host and bots
  land.js       L22313-22395   heights, river, road, bridge
  move.js       L27297-27513   Walker, obstacles, nearest free spot (path search on baked cells)
  obstacles.js  generated      one list per region and map
  rules.js      L23070-23523, 24707-25346, 29339-29919
  flock.js wolves.js jobs.js storm.js contests.js bots.js modes.js      new
src/engine/   three only, no game rules
  builder.js    L22014-22312     valley.js    L22396-23031
  buildings.js  L25385-26368     person.js    L26369-26991, 27177-27296
  animal.js     L26992-27176     effects.js   L27826-27988
  shaders.js    L27989-28160, 28475-28803
  renderer.js   L28804-29110     camera.js    L29920-30084
src/view/     plots.js (L27514-27675), actors.js (new), labels.js (new)
src/main.js   shared net, stage, input, audio
```

**Simulation interface**

```js
const sim = createSim({ seed, mode, region, seats });
sim.step(1 / 30, inputs);        // per seat: {mx, mz, run, jump, yaw}
sim.act(seat, verb, target);     // work, build, carry, drop, whistle, strike, trade -> {ok, reason}
sim.view;                        // all PlotsView reads: season region theme climate maps layout fields creative
sim.frame();                     // packed people and animals
sim.events;                      // sounds, floating numbers, banners
sim.save(); sim.load(blob);      // under 8 KB
```

`sim.view` is the whole contract with the kept scenery code. It was recorded with a proxy, and `PlotsView` was then run on a hand-made object with a plot added and removed. `landFor` reads only `season` and `region`.

**Avatars**

```js
rig.root.position.set(p.x, land.walkY(p.x, p.z) + p.air, p.z);
rig.root.rotation.y = p.yaw;
rig.pose(clock, 0, 0);                                    // remote: stride follows the movement
rig.pose(clock, 0, walker.pace, walker.footing(land));    // local: exact footing
```

**Network load on a free room (120 motion messages a second)**

| Stream | Rate | Total |
|---|---|---|
| 5 guests send input | 10 a second each | 50 |
| Host sends one packed frame | 12 a second | 12 |
| | | **62 of 120** |

One frame: 6 people x 8 B + 45 animals x 6 B + header = about 340 B, or 450 characters (limit 2 KB). Send plot, stock and score changes as events when they happen. Animal positions are guest-side interpolation only.

**Edits needed in the lifted code**

| Where | Edit |
|---|---|
| Renderer | remove the software branch; take dusk as an argument; add quality tiers |
| `buildValley` | separate chunk size from detail; one random stream for placement, another for looks |
| `CameraRig.update` | it also moves the walker (L30012); split input, movement and camera |
| `PlotsView.reconcile` | remove the local teleport (L27633); the simulation must push people out |
| `makePerson` | accept a palette and an action (scythe, carry, lift, strike, cheer) at the hand targets |
| `CastView` | replace with `actors.js` |

## 12. Traps

- **Summer is another valley.** None of the 230 spring obstacles exist there, because L22342 adds 835 to the seed. Either treat the drive to the highland as an event, or drop the offset to keep one village all year.
- **Winter moves trees.** 56 of the 230 obstacles shift, because placement and looks share one random stream. Autumn matches spring exactly.
- **Coat colour is not enough to tell six players apart.** It covers 260 of the woman's 16,912 vertices. Scarf, cap and belt colours are module constants (L26360-26368) and must become parameters.
- **Pass colours as numbers.** A CSS string turns the coat black.
- **Overview needs `eyes.distance` in `draw()`.** Fog starts 11 m plus 0.76 x that value from the camera (L28674). With 0 it washes the picture out, and near firs block the view.
- **One clock for all `pose()` calls.** A gap of 0.25 s or a jump of 1.65 m counts as a teleport and resets the stride.
- **`disposeTree` frees geometry.** Never call it on something that shares geometry with instances.
- **Contact shadows stop at 63.** That covers 6 people, 45 animals and 12 villagers, no more.
- **Sheep are as fast as a running player** (6.7 m/s). Herding needs roughly 2 to 4 m/s.
- **The night cycle ignores game time.** Drive it from the simulation so wolves come at dusk for everyone.

## 13. Names and lift recipe

**World:** `Re` MeshBuilder, `g0` makeLand, `wo` landFor, `Pt` riverX, `ma` roadZ, `Co` onBridge, `sl` buildValley, `Go` addHouse, `Bl` plotMesh, `q1` backdrop, `Ya` makeAnimal, `$r` makePerson, `Is` Gait, `Wo` twoBoneIK, `Jl` Walker, `Vl` Trail, `_s` blocked, `kr` nearestFree, `cg` cameraRay, `r3` findPath, `jl` PlotsView, `Xl` CastView, `Ql` makeBirds, `Nl` Weather, `Zl` GroundMask, `Kl` Renderer, `hh` CameraRig, `wn` disposeTree.

**Rules:** `Vg` newGame, `jg` step, `Xg` advanceSeason, `nd` canAdvance, `nt` plots, `Ci` plotPos, `lh` canPlace, `G0` findSpot, `wg` placeBuilding, `v0` work, `u1` upgrade, `k1` craft, `U1` plant, `$1` tend, `id` price, `Ig` trade, `Ug` deliver, `C1` barter, `z1` sendCaravan, `Q1` holdFeast, `W0` resolveThreat, `I4` stepFlock.

**three:** `w` Vector3, `gt` Vector2, `St` Matrix4, `Gt` Mesh, `$n` BufferGeometry, `ti` BufferAttribute, `Kt` Object3D, `ur` Scene, `ha` InstancedMesh, `la` DataTexture, `fi` ShaderMaterial, `Ni` WebGLRenderTarget, `pr` DepthTexture, `Si` PerspectiveCamera, `br` OrthographicCamera, `hr` MeshBasicMaterial, `mr` PlaneGeometry, `yo` Raycaster, `fr` Frustum, `il` WebGLRenderer, `ii` LinearFilter, `an` LinearMipmapLinearFilter, `Ti` NearestFilter, `Ca` RepeatWrapping, `hs` RedFormat, `zi` DoubleSide, `ko` LessEqualCompare, `Nu` DynamicDrawUsage.

**Recipe that works today.** The quickest start is to copy the generated `S/work/katun-3d/lift/gen/world.mjs` (166 KB) and `rules.mjs` (55 KB), which export both names, then split them as in section 11.

- Rules module: L435-445, 23070-23523, 24707-25346, 29339-29919, with `const Ln = true, D = (a, b) => b, kt = (t) => t[1];` for English text.
- World module: L22014-23031, 25369, 25385-28160, 28475-29110, 29920-30084, with the three aliases above, `nt Ci Dt Xn ft` from the rules module, and a stub for `Yl`.
- Movement only, without three: L22019-22022, 22313-22395, 26932-26934, 27297-27513 plus five small helpers (see `headless.mjs`).

## 14. What was checked

| Script in `S/work/katun-3d/lift` | Shows |
|---|---|
| `node lift.mjs SRC/3d/game.js ./gen` | writes `rules.mjs` and `world.mjs`; stops if a line has moved |
| `node free.mjs gen/rules.mjs` | rules use no outside names; world uses only `document` and `devicePixelRatio` |
| `node simtest.mjs` | speed, determinism, JSON round trip in three regions |
| `node walktest.mjs`, `node headless.mjs` | walker speeds, path cost, six-player step without three |
| `node measure.mjs`, `node views.mjs`, `node seasons.mjs` | triangles, draws per view, tree movement, low detail |
| `node fields.mjs`, `node households.mjs`, `node coat.mjs` | view contract, shared market, player colours |
| `node web/run.mjs` | lifted renderer in the queued test browser; pictures in `web/*.jpg` |
| `node ../sandbox/probe.mjs asis` or `nocsp` | the captured game in ONVO's sandbox |

**Not checked:** real phones or graphics cards, how the sounds and music sound, Safari and Firefox, and any multiplayer code, because none exists yet. The network numbers in section 11 are a plan, not a measurement. The scripts live in scratch and can disappear; section 13 is enough to rebuild them.
