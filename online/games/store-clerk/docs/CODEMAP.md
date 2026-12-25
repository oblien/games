# Store Clerk: code map of the captured original

Source (read-only): `S/ref/games/games/store-clerk/`, where S = `/tmp/claude-0/s/473610495019/scratchpad`.
`game.js` is 3,222 lines of readable, commented source, not minified. "L123" means line 123 of that file. It never changes, so the lines are stable.
Numbers marked *measured* come from the scripts listed in section 14. Everything else is from reading the code.

## 1. The short version

- **What it is:** one-screen isometric store, 30 x 24 m. three.js + cannon-es + DOM HUD in a single module. All art is procedural: no models, no image files.
- **Recommendation: keep the art, the character rig, the sounds and the tuning. Write a new headless sim (no cannon), and bake the meshes.**
- **Why not wrap it:** rules, physics, DOM and three.js are mixed inside the same functions, and one global `player` appears 225 times on 147 lines.
- **Why not keep cannon:** with 8 clerks `world.step` takes 7 to 9 ms CPU per 60 Hz step on this server (*measured*). A phone host is slower and also has to render, so I rule it out (estimate, no phone tested).
- **Why bake:** the scene graph asks for 750 to 1,600 draws per frame. The original hides this with a privately patched three.js. Stock three 0.180 has no such patch (section 9).
- **It dies in the ONVO sandbox today** at L1579 (`localStorage`), confirmed in Chromium. Section 8 lists every breaker with its fix.

## 2. Files

| File | Size | What it is | Use it? |
|---|---|---|---|
| `game.js` | 224 KB | everything: rules, art, AI, HUD, loop | port in parts, see section 10 |
| `index.html` | 27 KB | HUD markup and all CSS (inline `<style>`) | take the palette and the look, not the layout |
| `tune.json` | 1.4 KB | 14 tuning values, same as `DEF` (L11) | inline as constants |
| `cannon-es.min.js` | 125 KB | physics 0.20.0 | no |
| `vendor/.../three.min.js` | 1,034 KB | three r185, privately patched, sets `window.THREE` | no, use npm 0.180 |
| `fonts/*.woff2` | 64 KB | Bagel Fat One (headings, signs), Fredoka 300-700 (text), latin + latin-ext | yes |
| `snd/*.mp3` | 374 KB | 1 music loop, 17 effects | yes, see section 7 |

Everything loads at boot, nothing on demand: fonts through `fonts/fonts.css`, sounds through `snd/manifest.json`, then `fetch` and `decodeAudioData` in `async function loadSounds` (L1584).
30 files, 1.85 MB in total. Only the three.js build carries a licence note (MIT). Fonts and sounds have none in the folder, so say so in `art/CREDITS.md`.

## 3. Boot and frame order

**Boot** runs top to bottom as one module with top-level `await`:
tuning `let T = await (mb?.tune` (L10) > renderer, lights, `PMREMGenerator` room light (L31-61) > wait for fonts, max 2.5 s (L126) > canvas textures (L129+) > physics world (L210) > walls and furniture (L243-406) > classes > sound > shelves (L1961) > HUD, second WebGL context for icons (L2743) > `populate()` and `requestAnimationFrame(frame)` (L3211).

**Every frame**, `function frame(t)` (L3037), with variable `dt` up to 0.05 s:
1. Return early if paused or in hit-stop, `if (hitStop > 0)` (L3041). This freezes the whole simulation.
2. Read input, run customer and staff AI, then `Actor.update(dt)`. That one call does rules, movement **and** the limb animation.
3. Tug of war, then `world.step(FIXED` (L3052), then the `deferred` queue (actions that may not run inside a physics step).
4. Sync items, carts and shelves. Carts shed goods, fallen shelves spill stock.
5. Tills take goods from anyone standing in the ring. Spills grow. Effects move. Navigation grid is rebuilt once per second.
6. Shift clock, then `shiftTick`: director twice per second, task checks every frame.
7. Markers, aim ring, camera, sun follows the camera, HUD at 10 Hz, render.

**Navigation aids:** `window.__state` (L3216) and `window.__game` (L3221) expose the live game for experiments.

## 4. State model

All state is module-level and global. There is no serialisable state object.

| Lives in | Type | Main fields |
|---|---|---|
| `game` (L63) | object | `state` title/play/end, `time`, `day`, `score`, `tasks[]`, `stats`, `slots{type:[slot]}`, `next*` timers, `charge`, `tut` |
| `player` (L565) | Actor | the only human. Also an entry in `actors` |
| `actors` | `class Actor {` (L928) | `kind`, `role` player/rival/staff/cashier, `body`, `yaw`, `input{x,z,grab,shove,slap,drop,throwPow}`, `held`, `cart`, `down`, `stagger`, `daze`, `guard`, `grabbing`, `grabbedBy`, `escape`, `tug`, `grudge`, `wants[]`, `target`, `path[]`, `request`, `fight`, `leaving`, `ejected`, `gone` |
| `items` | `class Item {` (L568) | `type`, `def`, `body`, `mesh`, `state` free/held/cart/gone, `home` (slot), `holder`, `cart`, `thrownBy`, `thrownT`, `lastCause`, `lastCauseT` |
| `shelves` | `class Shelf {` (L689) | `body` (45 kg, can topple), `home{x,z,yaw}`, `product`, `hitBy`, `hitT`, `lift`, `spilled`, `downSince` |
| `carts` | `class Cart {` (L775) | `body`, `items[]`, `holder`, `ramT`, `ramBy` |
| `spills`, `tugs`, `checkouts` | plain objects | `{x,z,r,type,by,mop,mopBy}`, `{a,b,it,p,t}`, `{x,z,r,rides[]}` |
| `solids`, `statics`, `navGrid` | arrays | fixed boxes with height, blockers for navigation, 60 x 48 cells of 0.5 m |

A **slot** is one standing place: `{shelf,lx,ly,lz,tier,sec}` on a shelf, or `{x,y,z}` in a pyramid. A fresh store has 228 slots, 151 of them filled. Another 28 sauce jars are decoration outside the slot system (*measured*).

**Create and remove:** `populate()` (L2069) builds a day, `clearDynamic()` (L2059) empties it. Constructors add their own mesh and body. Removal goes through `Item.remove`, `removeActor`, `removeSpill`.

**Blame and credit** is already per actor, and worth keeping: `function causeOf(` (L2178), `lastCause`, `hitBy`, `spill.by`, `mopBy`, `liftedBy`.

**Randomness:** `Math.random` everywhere (29 direct calls, 104 `rand()`), shared by rules and effects. **Time:** the global `now` in game seconds, plus wall-clock `setTimeout` for the rush hour (L2532).

**Saves:** only `mb.load/save('progress')` with `{schemaVersion:2,best,day,records}`, `async function loadBest(` (L2925). Outside its home site nothing is saved.

## 5. The verbs and their feel

Keep these numbers. They are the character of the game. Ranges in metres, times in seconds.

| Verb | Code | Rule |
|---|---|---|
| Move | `  update(dt) {` (L1268) | 4.6 m/s. Velocity eases by `16/(1+0.28*mass)*dt`, turning by `14/(1+0.35*mass)*dt`. Speed x `1/(1+0.13*mass)`, cart x0.88, dragging a person x0.7, winding up x0.55 |
| Grab | `grabTarget(filter) {` (L1165) | priority: wanted item in someone's hands > loose item within 1.15 > goods in someone's cart > any item in someone's hands > let go of own cart > take a cart > person within 1.1 |
| Throw | `throwVel(it, pow` (L1023) | hold 0.15 to 0.9 s for power 1 to 1.9. Light goods fly flat, heavy ones (mass >= 1.15) short and lobbed |
| Drop / place | `dropHeld() {` (L1042) | next to an empty slot of its type (reach 1.9): slots in. In STOCK: stacks on a pallet. Else at your feet |
| Shove | `doShove() {` (L1218) | reach 1.35, cooldown 0.7. Force `1+0.45*run+0.3*from behind`. Above 1.55, or if the victim carries something: knockdown. Else 0.6 stagger |
| Slap | `function slapHit(` (L1450) | reach 1.3, cooldown 0.42. Knocks the held item loose. Third slap within 1.3 s: knockdown (that is the code, two scripted tries never triggered it) |
| Grab person | `grabPerson(v) {` (L1092) | dragged 0.72 in front, wriggles free, `throwPerson() {` (L1102) with a spin bonus up to x1.6 |
| Knockdown | `knock(dir, power` (L985) | down `1.5+0.3*power`, launch 5 forward and 4 up, drops everything. 0.9 s immunity after getting up. Each mash -0.22 s |
| Tug of war | `function updateTugs(` (L1495) | each GRAB press moves the meter 12%, max 3.6 s, loser falls over |
| Cart | `class Cart {` (L775) | holds 8, sheds goods above 5 at speed. Heavy goods and mops cannot go in |
| Mop | `function updateTasks(` (L2535) | 2.2 units of work, 1.7 per s while moving, 0.8 standing |
| Lift shelf | same function | push into it for 1.4 s with empty hands |
| Slip | `update` | on a spill above 2.6 m/s, chance 2.2 per second |

**Measured outcomes** (original physics, open floor, one run each, so treat as targets and not as averages):

| | Tap: lands / rests | Full charge: lands / rests |
|---|---|---|
| chips, tp, soda, cereal | 6 m / 7 to 12 m | 9 m / 12 to 18 m |
| supply box, basket | 5 m / 5 to 6 m | 8 to 9 m / 11 to 14 m |
| melon | 3.5 m / 14 m (rolls) | 5 m / 18 m |
| water jug | 3.2 m / 3.6 m | 4.7 m / 7 m |
| crate | 2.3 m / 2.1 m | 3.1 m / 5.4 m |
| milk, jam (eggs at full charge) | break on landing | break on landing |

- Shove: 0.7 s stagger, moved 2.6 m. Shoving someone who carries goods: 1.9 s down, slides 13 m.
- Throwing a person: 16 m, with full spin 28 m (more than the store is deep). Clamp this in small layouts.
- **One clerk did not topple a shelf, not even with 4 shoves in a row (max tilt 22 degrees). Two clerks shoving together topple it at once.** A ready-made co-op and sabotage rule.
- A rammed cart (set to 11 m/s, 8.4 measured) trips and falls over after 1.6 m. This is a flaw of the physics setup, not a feature.

## 6. Customers, director, score

**AI:** `function rivalThink(` (L1773) is one priority list: held or stunned > spinning a victim > ejected > fighting > grudge > leaving > waiting for help > clumsy accidents > browsing > choose target (item, mug, look, checkout, wander).
Helpers: `function steerTo(` (L1689, path following, yielding to the clerk, unsticking), `function duel(` (L1747), `function findPath(` (L1661, A* on the grid, about 0.1 ms, *measured*), `function rebuildNav(` (L1625, about 0.3 ms).
Personalities: `const PERS = {` (L850): regular (sun, sky), impatient (berry), clumsy (gran, from day 2).
Day 1 is always the training, `game.tutorial =` (L2940). Real shifts start on day 2.
`function staffThink(` (L1910) is a co-worker, off by default (`staff` is 0). It mops (without holding a mop) and lifts shelves. Its restock branch is dead code, because nothing ever fills `game.restock`. Treat it as a seed for clerk bots, not as a finished one.

**Tasks:** `const TASK = {` (L2162), created in `function directorTick(` (L2476), judged in `updateTasks`, paid in `function closeTask(` (L2217). `d` = day.

| Task | Points / penalty | Appears | Expires after |
|---|---|---|---|
| restock | 60 | 2 or fewer of a product standing. Closes itself at 4 | never |
| help | 50 / -25 | customer finds nothing, or asks | impatient `max(18, 32-2d)`, others `max(26, 50-3d)` |
| till request | 50 / -20 | every `max(25, 60-6d)` s, max 2 open | `max(32, 70-5d)` |
| fight | 70 / -30 | from day 2, every `max(55, 120-8d)` s | `max(50, 80-3d)` |
| clean | 40 | any spill | never |
| lift shelf | 50 | 1 s after it fell | never |
| tidy | 20 | product 2 s out of place, max 4 open | never |
| delivery | 25 per box | from day 2, every `max(50, 110-10d)` s, 3 to 5 boxes | never |

- Your own mess (clean, lift, tidy) pays 0. Quick work pays x1.25 or x1.15.
- Fines: broken -10, customer knocked down -10, customer slipped -5, goods lost off the edge -15. Score never drops below 0.
- Customers: one every `max(5, 15-1.5d)` s, at most `min(10, 3+d)`. From day 3 a rush brings 3 more at half time.
- End of day: open tasks count as missed. `function storeCondition(` (L2618) gives 0 to 100. `function gradeOf(` (L2961) gives S/A/B/C/D against `220+120d`.

**The owner's wish against what exists**

| Exists, port it | Missing, must be new |
|---|---|
| spills and mops, fights and throwing people out, deliveries to pallets, toppling shelves, carts, rush hour, impatient and clumsy customers, help and till requests, tug of war, throwing people | thieves, tills worked by clerks (customers pay by themselves today), wrong-shelf state (only a toast exists), catching throws, two-person carry, upgrades, star ratings, more layouts, versus, any per-clerk score |

## 7. Art, camera, HUD, audio

**Camera** (L69-88, per frame L3117-3127): orthographic, direction `(1, 1.1, 1)`, never rotates. Shows 160 m2 (16 x 10 m on desktop), 900 on the title, x0.78 in portrait.
Input mapping with screen right = +x, screen down = +y: `worldX = (x+y)/1.414`, `worldZ = (y-x)/1.414`.
**Because of this camera, products only sit on shelf sides that face +x or +z.** New layouts must keep shelves at 0 or 90 degrees.

**Light:** hemisphere, one sun with a 2048 shadow map covering +-17 m that slides with the camera, one fill light, room environment at 0.35, neutral tone mapping. No post passes.

**People:** `function buildPerson(` (L859) and `syncVis(dt, hs) {` (L1352): a black toy figure with coloured hat and apron. Every limb is a spring (`spr`, L950) toward a pose. Poses exist for run, carry light, carry heavy, mop, cart, wind-up, shove, slap, grab, grabbed, tug, stagger, down, slipping, cheer, idle look-around.
X-ray silhouettes behind shelves come from two extra meshes with `depthFunc: GreaterDepth` and `renderOrder` 5 before 10. Keep that, coloured per clerk.

**HUD** is DOM: receipt task list `function renderList(` (L2775), shift clock, stamp, toasts, comic words `function popWord(` (L1518), charge bar, tug bar, off-screen arrow. Guidance: `function guidePos(` (L2259) says where a task wants you next.
Palette for `stage.js`: coral `#FF6F5E`, cream `#FFF4DE`, teal `#1FA7A0`, dark teal `#127A76`, ink `#17161C`, sun `#FFC83D`, berry `#FF4F9A`, lime `#9BE15D`, sky `#4FC3FF`, paper `#FFFBF1`. Style: thick ink outlines, pills, slight tilt. The closest shared skin is `comic`.

**Sounds** (*measured*, all 44.1 kHz mp3, effects mono)

| File | Length | Used for | | File | Length | Used for |
|---|---|---|---|---|---|---|
| `bgm` | 20.0 s stereo, 281 KB | music loop | | `shove` | 0.16 s | shove, break free |
| `thud` | 0.26 s | impacts, stacking | | `slap` | 0.63 s | slap, clash |
| `clatter` | 0.81 s | cart spill, unpacking | | `yoink` | 0.21 s | stealing |
| `crash` | 0.68 s | carts, shelves | | `struggle` | 1.07 s | tug, fight, heave |
| `splat` | 0.42 s | jar breaks | | `whoosh` | 0.24 s | throws |
| `grab` | 0.29 s | pick up, place | | `slip` | 0.47 s | slipping, clean floor |
| `bonk` | 0.37 s | knockdown | | `stamp` | 0.34 s | big stamp, missed |
| `coin` | 0.63 s | points | | `alert` | 0.86 s | new task |
| `register` | 0.39 s | task done | | `beep` | 0.16 s | till scan |

`splat` and `clatter` have a mean level about 10 dB below the others. A 20 s loop is too short for a 5 minute shift, so more music is needed.
All effects are generic and reusable in other games. I did not judge them by ear.

## 8. What breaks in the ONVO sandbox

| Problem | Where | Fix |
|---|---|---|
| `localStorage` throws, module dies, no frame is ever drawn (*confirmed in a sandboxed iframe*) | L1579, L2830 | delete. Use ONVO's `sound(enabled)` handler and `game.storage` |
| Top-level `await`: the page's `load` event fires before the game is ready (*confirmed*), and ONVO calls `OnvoGame.mount` right after `load`. esbuild also refuses it in `iife` output (2 errors) | L10, L126 | define `OnvoGame.mount` synchronously, load inside it |
| `window.THREE` from a script tag | L4 | import npm three 0.180 plus `RoundedBoxGeometry` and `RoomEnvironment` from `three/examples/jsm`. Boots with an identical scene in Node (*measured*) |
| `window.mindblown` platform references (23) and the text "played on mindblown" | L5, L2925-3022 | remove |
| Phone held upright: game pauses behind a "turn your phone" card | `function checkRotate(` (L2840) | remove, support portrait |
| Help screen pauses the game | L3023 | never pause a room |
| HUD placed with `innerWidth` and `env(safe-area-*)` | CSS, L77 | use the `viewport` handler's insets. ONVO's bar sits on top of the receipt and clock |
| Rules run inside `requestAnimationFrame` and `setTimeout` | L3037, L2532 | fixed-step sim in `shared/net.js` |
| `fetch('tune.json')`, `fetch('snd/...')` | L8, L1584 | plain strings, so they work in `html` format. Inline the tuning, load sounds through `assets.js` |
| Second WebGL context plus 12 PNG encodes for icons | `function makeIcons(` (L2743) | render icons into one atlas with the main renderer, or bake at build time. Shelf tags, signs and speech bubbles need them too |
| Leaderboard links with `target=_blank` | L3013 | remove, popups are blocked |

Not present, so nothing to fix: workers, wasm, `eval`, `new Function`, `Request` objects, sockets, external URLs. Use the `html` format, because of fonts and sounds.

## 9. Cost (*measured*)

**Scene:** 1,532 meshes, 143 materials, 210 geometries, 321k triangles, 29 textures, 274 physics bodies with 339 shapes.

| Draws per frame (scene graph, main + shadow) | Desktop | Phone landscape | Phone portrait |
|---|---|---|---|
| Shift, 1 clerk, 8 camera positions | 753 to 1,270 | 735 to 1,283 | 798 to 1,273 |
| Shift, 8 clerks | 745 to 1,587 | not measured | not measured |
| Title screen, whole store | 2,233 | 2,185 | 1,991 |

**These counts are what stock three will submit.** The vendored build has a private `renderer.autoBatch` (compatible meshes move into `BatchedMesh` multi-draws after two frames on screen) and a shadow-caster culler. In Chromium one frame used 107 + 44 plain draw calls where the scene graph held 670 + 618. The multi-draw batches on top were not counted.
Port the scene graph unchanged to three 0.180 and you get the full number.

Hotspots: goods are 1 to 9 meshes each (supply box 9, eggs 8), 215 of them. Carts have 23 meshes, all casting shadows. A clerk has 24, a shelf 27.

**Physics** (day 6, 8 clerks running about and using their verbs, CPU time per 60 Hz step on this server; the wall-clock tail includes load from other jobs)

| Setup | CPU avg | Wall p95 |
|---|---|---|
| Original cannon world | 7.2 to 9.4 ms | 27 to 42 ms |
| Goods on shelves are data, not bodies | 2.5 ms | 27 ms on the loaded run, 3.8 ms on the calm one |
| Same, shelves fixed too | 2.1 ms | 2.2 to 19 ms |
| **Prototype: circles against boxes, no engine**, 22 people + 80 loose goods | **0.03 ms** | not measured |

The prototype covers movement, wall and person collisions, flying and bouncing goods, with about 8 of the 80 goods in motion at a time. It has no AI, verbs or path finding, so expect the real sim to cost several times more. That is still far below cannon.

## 10. What to reuse

| Piece | Verdict | Needs |
|---|---|---|
| `function buildPerson(` (L859), `syncVis`, `spr` | **lift as is.** Proven: runs alone, without cannon or DOM, 20 people in 0.18 ms | palette, `M`, `RB`, `G`, `mesh`, `starGeo`, `blobTex`. Colours become a parameter |
| `const TYPES = {` (L409), `function buildTypeMesh(` (L446) | lift. Trap: the sizes in the table are multiplied at load, 1.6 x wide and deep, 1.08 x tall (`PHS`, `PVS`, L440). Props and melon are not | same helpers |
| `function chunkyStock(` (L631), `setSign(type)`, `setTags(front)` | lift | icon atlas |
| `buildCheckout`, `buildFreezer`, `wallRack`, `fruitBin`, `tpTower`, `pedestal`, `divider` (L261-1997) | lift the mesh half | each also creates a collision box and adds itself to the scene: split into data + builder |
| Canvas textures: floor, belt, wire, signs, mats, splats (L129-406) | lift | wait for the fonts first |
| `findPath`, `rebuildNav`, `nearestFree`, `lineFree` | lift, plain math | grid from layout data |
| `rivalThink`, `duel`, `attack`, `steerTo`, `staffThink` | port the logic | replace `player` with "nearest or responsible clerk", events instead of `popWord` and `sfx` |
| `directorTick`, `updateTasks`, `closeTask`, `storeCondition` | port the rules | loop over clerks, scale by player count |
| `slotWorld`, `emptySlotsNear`, `placeSpot`, `stackSpot` | port the rules | slots become data |
| cannon world, `Item/Shelf/Cart/Actor` bodies, `deferred`, `snapLoose` | drop | |
| Training steps `const TUT = [` (L2645) | drop the code, keep the texts as how-to cards | |

### Render diet, prototyped on the real meshes

- **People:** 6 rigid bones (`wob`, `headG`, 2 legs, 2 arms) reproduce every pose exactly (error below 1e-14 m). One vertex-coloured geometry per person type, 1,400 to 2,300 vertices, 1 draw.
- **Goods:** each type welds into one geometry: 18 instanced meshes plus 2 odd ones (melon texture, water glass).
- **Furniture:** 157 meshes merge into 1 geometry (22k vertices). Shelf frame 17 into 1, cart frame 19 into 1, both instanced.
- **Estimate with everything in view and 20 people: 89 main + 44 shadow draws.** Counted, not rendered.
- Trap: `RoundedBoxGeometry` has no index, the other shapes do. Call `toNonIndexed()` on all before merging, then `mergeVertices`.
- Trap: merging drops per-material roughness (0.15 to 0.85). Store it as a vertex attribute or use 2 to 3 buckets.
- `gfx.js` already offers `mergeStatic`, `mergeParts` and `createBlobShadows`.

## 11. Recommendation and seams

**Strategy: keep renderer art and assets, write a new headless sim.** The alternatives, judged on evidence:

| Option | Why not |
|---|---|
| Wrap the original and sync entities | one global `player`, variable time step, `Math.random`, hit-stop freezes the world, physics too slow for a phone host, no way to predict a guest's own movement |
| Extract the sim with cannon | rules read positions from meshes (`getWorldPosition`, 5 places) and write to the DOM. After the work, the CPU cost remains |
| Rebuild everything | throws away a charming, coherent art set and a tuned feel |

It *can* run in Node: the untouched `game.js` boots there with stubbed DOM and WebGL. Good for comparing feel, not for shipping. It only reaches about 5 x real time with one idle clerk.

### Modules

```
src/sim/      no three, no DOM, seeded rng.js, fixed step. Used by host, solo, bots, tests
  layouts.js    stores as data: shelves, furniture boxes, tills, doors, stock zone, mop homes, spawns
  goods.js      TYPES: mass, size, breaks, price, tags
  move.js       people and loose goods against boxes. The guest runs the same function to predict itself
  verbs.js      grab, drop, place, throw, catch, shove, slap, drag, tug, mop, lift
  customers.js  personalities, shopping, fights, thieves
  director.js   tasks, rush, deliveries, score, stars
  bot.js        clerk bot, from staffThink
src/view/     three only, reads snapshots, never decides anything
  store.js goods.js people.js juice.js
src/net.js    createNet(game, {...})      src/ui.js  createStage(root, {...}), receipt list
```

### State on the host

```js
{ t, day, phase, score, cash, upgrades,
  clerks:    [{ seat, x, y, z, yaw, vx, vy, vz, st, stT, daze, guard, hold, cart, drag, tug, stats }],
  customers: [{ ...same body, kind, wants, target, path, request, fight }],
  stock:     { s1: Uint8Array, ... },   // one byte per slot: 0 empty, else type + 1
  loose:     [{ id, type, x, y, z, vx, vy, vz, yaw, rest, by, byT }],
  shelves:   [{ tilt, push, down, lift }],  carts: [], spills: [], tasks: [] }
```

- **Goods on a shelf are bytes, not bodies.** They become a loose object only when taken, bumped or spilled. A foreign type in a slot *is* the "wrong shelf" mechanic, for free.
- **Shelves are a small state machine:** shoves add `push`, which decays. One clerk stays below the limit, two within about 0.7 s exceed it. The fall is a scripted tilt that throws out N goods.
- **Pyramids and stacks** are slots too. A hit turns the top N into loose goods.

### Wiring to `shared/net.js` (read on the day of writing, it may still move)

| Hook | Carries |
|---|---|
| `input` | move direction and strength, wind-up held, mash counter |
| `action` | grab, drop, throw(power), shove, slap. The host checks state, reach and cooldown |
| `step`, `bot`, `join`, `leave` | sim step, clerk bots, drop held goods when a clerk leaves |
| `snapshot` (limit 1.7 KB) | people, moving goods, moving carts. Packed: 270 B calm, 578 B in chaos, 946 B with 60 goods in flight (*measured*) |
| `shared` | day, score, tasks, spills, shelves, and **one key per shelf**, because only changed keys are resent |
| `checkpoint` (limit 7.9 KB) | about 1.5 KB for 60 loose goods, 14 tasks, 8 clerks, 12 customers (*measured on a sketch*) |
| `broadcast` | one-shot events for `juice.js`, below |

**Rate:** a free room carries 120 motion messages per second. With 8 players that is 15 each, with nothing to spare. Plan for 12.

### Where one `player` must become many

| Function | New meaning |
|---|---|
| `playerSupply`, `unpack`, `placeSpot`, mopping, `liftShelf` | any clerk. Progress adds up, so two are faster |
| `causeOf(it) === player`, "own mess pays nothing" | the clerk at fault, for blame, fines and end-of-day awards |
| `wantedByTask`, `guidePos`, `hintFor`, `currentTask` | per clerk, computed locally in the view |
| Yielding in `steerTo`, facing in `rivalThink` | nearest clerk |
| `hitFeel`, `game.charge`, camera, `toast` | local view only. Hit-stop must never stop the sim |

### Juice table (rules call these inline today, turn each into an event)

| Event | Sound | Word | Extra |
|---|---|---|---|
| shove / clash / knockdown | shove / slap / bonk | OOF!, HEY! / CLASH! | shake, stars |
| slap / third slap | slap | SLAP! SMACK! WHAP! / COMBO! | puff |
| throw person / with spin | whoosh + shove | YEET! / SPIN THROW! | shake |
| grab person / break free | grab / shove | GOTCHA! / BREAK FREE! | |
| steal / tug starts / defended | yoink / struggle / grab | YOINK! / TUG! / MINE! | |
| place / stack / unpack | grab / thud / clatter | PLACED! / STACKED! / UNPACKED! | ring |
| jar breaks / floor clean | splat / slip | SPARKLING! | puff |
| shelf hit by a person / lifting | crash / struggle | WHAM! / HEAVE! | shake |
| thrown out | register | OUT YOU GO! | puff |

## 12. The original store as level 1

Top view, one character = 0.5 m wide, one row = 1 m deep. `#` blocked, `:` half blocked, digits = aisles, `m` mop, `c` cart, `P` start. Screen up is the top-left corner.

```
#:##########:####::##########::##########::#######::::::####
#.#######c##.####..##########..##########...............####
#.:::::::c##.::::..........................................#
#.#STOCK..###########.......####.......####.....::::::.....#
#.####....###########.......####.......####.....###F##.....#
#.........##m....####.......####.......####.....::::::.....#
#................##1#.......##3#.......##5#.....::::::.....#
#................####.......####.......####.....######.....#
###########......####.......####.......####.....::::::.....#
###########T1...........................................m::#
#........................................................::#
#................::::.......::::.......::::................#
#................####.......####.......####.......:::::#####
#................####.......####.......####.......##D#######
###########T2....##2#.......##4#.......##6#.......:::::....#
#::::::::::......####.......####.......####..#W##..........#
##.........::::..####.......####.......####..####..........#
##.........##W#..::::.......::::.......::::...:::.#####....#
##.........::::....................P..........###.##D##....#
#..........::::...................................:::::..c.#
EXIT.......##D#...############m############................#
#..........####...######7#####:######8#####...........c.c..#
#...................::::::::.................#######..c.c..#
#:::::c:c:::::::::::########:::::::::::::::::#######:::::::#
```

| Thing | Data (x, z in metres, centre is 0,0) |
|---|---|
| Shelves, 5 x 1.1 x 1.65, tiers at 0.2 / 0.71 / 1.21 | facing +x: 1 milk (-5.5,-6), 2 cereal (-5.5,2.5), 3 eggs (0,-6), 4 jam (0,2.5), 5 soda (5.5,-6), 6 toilet paper (5.5,2.5). Facing +z: 7 cheese (-3,9), 8 chips (3.5,9) |
| Slots per product | milk 14, cereal 18, eggs 18, jam 27, soda 37, toilet paper 31, cheese 28, chips 32, melon 9, juice 14 |
| Tills | counters 4 x 0.95 at (-12,-3) and (-12,2.6), pay ring radius 1.15 at (-8.9, z+0.2) |
| Stock zone, pallets | x -14.8..-9.7, z -11.8..-5.7. Pallets (-13,-10.4), (-11.2,-10.4), (-13.2,-7.9) |
| Door and EXIT mat | (-13.9, 8.6), radius 1.3. Customers enter at (-13.4, 8.6), deliveries appear at (-13.7, 10.5) |
| Mops | (-8.55,-6.2), (0.25,8.05), (13.3,-2.45), each with bucket and cone |
| Displays | toilet paper (11.2,1.6), soda (11.2,6.2), cheese (-8.4,8.8), chips (-8.4,5.6), juice (8.4,3.9), melons (10.5,-7.6) |

Supply box = 5 units, crate = 10. There are no outer walls: goods can fall off the slab, people cannot. 453 of 720 m2 are walkable (*measured*).

## 13. Bugs in the original, do not port

- **Negative first time step.** `let last = performance.now()` (L3035) is taken after a long boot, but the first animation timestamp is older. In a slow browser `dt` was -12 s, the camera became NaN and the store stayed invisible. Clamp `dt` at both ends.
- Hit-stop and pause freeze the whole world. The rush hour uses wall-clock `setTimeout`.
- `soap` is in the filler list but no shelf holds it, so it never appears.
- A 13th spill silently deletes the oldest one. Its task closes unpaid, unless the clerk had touched it with the mop: then it pays in full (*measured*).
- The sun's shadow box slides with the camera without snapping to texels, so expect shimmering edges.

## 14. Evidence and open points

Scripts in `S/work/store-clerk/tools/` (scratch, not deliverables). Run from `S/work/store-clerk` with `node tools/<name>`.

| Script | Shows |
|---|---|
| `boot.mjs`, `e1.mjs` | headless boot of the untouched game, entity counts with both three versions |
| `e2.mjs` | draw calls and triangles per camera position |
| `e4.mjs` | feel table: throws, shoves, carts, toppling |
| `e3.mjs`, `e5.mjs`, `e8.mjs` | CPU of the original, of reduced cannon, of the prototype. Snapshot and checkpoint sizes |
| `e6.mjs`, `browser-check.mjs`, `browser-draws.mjs` | sandbox crash, mount race, real GL calls, negative time step |
| `slots.mjs`, `spillcap.mjs` | slot counts, what happens to the task of a deleted spill |
| `e9.mjs`, `extract-rig.mjs` | mesh baking, the rig running alone (`extract/rig.mjs` is a usable starting point) |

Not verified: frame rate on a real phone or GPU, how many multi-draw calls the original really issues, how the art looks under three 0.180 (Node only, r180 also filters shadows differently from r185), sound quality by ear, the full training run, the new draw count in a real render.
