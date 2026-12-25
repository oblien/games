# Ants of Empire: study and online plan

S = `/tmp/claude-0/s/473610495019/scratchpad`. Game (read-only): `S/ref/games/games/ants-of-empire/`. My helper files: `S/work/wave2/ants-of-empire/`.

| | |
|---|---|
| Original | Single-player 3D strategy game. One ant colony against one AI colony, roughly 10 to 20 minutes (est.) |
| Online pivot | **Ants of Empire: Picnic War.** Every friend is an ant queen with a small swarm. Grab picnic food and heave it home while a rival swarm pulls on the other side |
| Players, round | 2 to 12 (alone with bots), 4 minutes plus at most 20 s overtime |
| Approach | Reuse the look (renderer, ants, forest, art) with a new simulation. The old rules do not fit |
| Fun | **7.5** expected: 8 if the tug feels right, 6 if it does not. As a plain online strategy game: 5 |
| Effort | About **3.5 h wall clock for three agents**. Priority 1 alone about 2.5 h |
| Biggest risk | The whole idea rests on how the tug FEELS, and nobody here can play it by hand on a real GPU |
| Fallback | "Colony Clash" (section 10), a card battle that keeps the original simulation |

**How sure is this?** The game was only read, never run. "(est.)" marks numbers I worked out from the code. Three things were checked by script:
which outside names the reusable code ranges need, the size of the proposed snapshot with the real `pack.js`, and the pull rule on its own.

## 1. What the game is
- Orthographic view from above (40 degrees down, no rotation, so up on the screen is always -Z). Teal colony (you) against red (AI) on a 100 x 100 forest floor.
- Workers gather food, leaves and amber. You build nursery, barracks, farm, tower, shrine, lodge, go through three ages and destroy the red nest (1,850 HP).
  Five ant types, two powers, a Sun Relic in the middle (hold it 8 s for extra amber), three maps, four difficulty levels, English and French.
- Controls: click or box select, right-click orders, hotkeys. Touch: tap, drag, pinch.
- Pace on normal: the first AI attack comes at 143 s, then every 106 s.

**Why it is enjoyable:** a very pretty living miniature forest, dozens of busy ants that carry things, visible growth (three looks per building) and big messy clashes.
The strategy itself is simple. So the ants and the forest are the treasure, not the rules.

## 2. Package
- 68 files, 7.97 MB: art 2.18, js/css/fonts 1.02, sound 3.43, forest textures 1.34. Far below both limits.
- three.js r180 (same version as npm three 0.180.0), WebGL 2, all models built in code, DOM interface, own simulation at 20 steps per second, plain WebAudio.
- Code state: formatted, but with one- and two-letter names. Workable. No WebSocket, no eval.
- Ship list for the port, about 6 to 7 MB (est.): 8 forest textures, `art/kingdom.webp` (painted crowned queen ant, ideal title art), the 12 card icons, `crown.webp`,
  4 `.woff2` fonts, sound. Not needed: `.woff`, `map-*.webp`, `radar-*.webp`, `tiers-*.webp`.

## 3. Code map

### 3.1 `assets/index-Cm8bdb08.js` (2,899 lines: data, simulation, menus, sound)
**Lines 525 to 1968 are the complete simulation and need only `zr`, `rt`, `ze` (lines 289 to 291) from outside.** No DOM, clock or random numbers in there, and the state is
plain JSON. It can run without rendering. Ready-made copy: `slice-sim.js`.

| What | Where |
|---|---|
| Create a match (state) | `tn(seed, difficulty)` 1139. State: `seed, time, entities[], obstacles[], sides[2], events[], regrowth[], claim, ai` |
| One step, catch-up loop | `hn(state, dt)` 1941, `Tn(state, dt)` 1962 (steps of 0.05 s) |
| Player commands | `Cn` 1369: build, produce, improve, power, order, attackMove, stop, rally, cancel |
| Maps | `en(seed)` 1041 from `Zr` 955, `_r` 972, `Jr` 1004, `Xr` 1009. Hand-placed, mirrored by 180 degrees. "Seed" is just map 1 to 3 |
| Movement | `xe` 1422 move to, `on` 1443 separation (compares all pairs), `Ne` 548 push out of circles, `be` 528 free line |
| Path finding | `Nr` 607, A* on a 101 x 101 grid. Lines 525 to 670 need nothing from outside: `slice-path.js` |
| Fighting, winner | `Vt` 1643, `vt` 1619 |
| Economy, relic | `sn` 1470 gather, `un` 1581 production, `fn` 1702 relic |
| AI | `pn` 1807 |
| Numbers | unit and building stats `z` 701 and `Gr` 717, speeds `Or` 707, attack periods `Ur` 708, upgrade costs `_e` 671 |
| Menus, start, restart | `He(action)` 2732, case `again` 2799 calls `Ye()` 2664, which starts a match. Game over `zn` 2635, autosave `pe` 2648 (`localStorage`) |
| Sound | files `Rr` 429, slices `Br` 430 as [file, start, length, gain, rate], player `ke` 504 |

### 3.2 `assets/game-DLOMsln0.js` (6,834 lines: renderer, interface, input)
**Lines 84 to 4884 (140 KB) hold every model, shader and the whole forest. They need only three.js, three tiny helpers and one `document.createElement`.** Copy: `slice-renderer.js`.
Lines 84 to 792 (`slice-ants.js`) are the mesh builder and all ants, and need only three.js.

| What | Where |
|---|---|
| Main loop | `Match` = class `Ao` 6227, method `tick` 6339 |
| Input | `Ao.bind` 6497, `keyDown` 6645 |
| Mesh builder | class `vs` 189: `place animate surface lathe oval stem ring crystal leaf bundle illumination finishMesh`. Material `K(color, gloss, glow, team, grain)` 170. Baked shading `gs` 84 |
| Ants | `ks` 542 (worker, soldier, spitter, guardian), `Ms` 677 beetle, `Ss` 774 carried loads |
| Buildings | `zs` 1250 nest, `$s` nursery, `Cs` barracks, `As` farm, `Ps` tower, `Is` shrine, `Fs` 1797 lodge. Any model: `qe(kind, instanced, tier)` 2939 |
| Food-like models | `_t` 2713 strawberry, `Vs` 2757 berry patch, `Gs` 2834 amber, `Ks` 2874 relic |
| Instancing | `Zs` 3154: 512 per model, built on first use (expect a hitch). Attribute `creature` = team, phase, action, glow/hit. Action 0 idle, 1 walk, 2 gather, 3 to 4 bite, negative = growing building |
| Team colours | shader lines 3048 to 3050, only team 1 and 2. Team 0 is the baked teal |
| Forest | `mo(scene, state)` 4824. Reads **only `state.seed` and `state.obstacles`** (`{kind: tree, rock, stump or pond, x, z, r}`), so it can grow a forest for any layout |
| Trails | `eo` 3511. `dab(x, z, radius, channel, strength)` paints paths. Grass and flowers keep away from paths by themselves |
| Forest random numbers | line 4825: `state.seed * 4956127 + 735`, then a simple generator |
| Camera | class `po` 4948, `updateEye` 5036. 31 to 54 m wide, on portrait phones at least 19 m |

### 3.3 Lifting the renderer
1. Copy lines 84 to 4884 by script and put this in front (complete, taken from the original import lists):
```js
import { Matrix4 as Z0, Vector3 as v0, Euler as Ie, Color as Q0, BufferGeometry as se, Float32BufferAttribute as X0, BufferAttribute as de, Group as Fe,
  MeshPhongMaterial as oe, DoubleSide as B0, Mesh as Pt, MeshDepthMaterial as ts, RGBADepthPacking as es, DataTexture as ie, RedFormat as ss, LinearFilter as ae,
  LinearMipmapLinearFilter as os, RepeatWrapping as It, TextureLoader as Te, ShaderMaterial as je, InstancedMesh as Y0, PlaneGeometry as ne, DynamicDrawUsage as rt,
  AdditiveBlending as is, InstancedBufferAttribute as as, MeshBasicMaterial as Le, SphereGeometry as ns, MeshLambertMaterial as ot, RGBAFormat as Re, Vector2 as fe,
  CatmullRomCurve3 as rs, SRGBColorSpace as cs, HemisphereLight as ls, DirectionalLight as ue, PCFSoftShadowMap as hs, Scene as ds, OrthographicCamera as fs,
  WebGLRenderer as us, RingGeometry as ms } from 'three';
const m0 = (k) => ['worker', 'soldier', 'spitter', 'guardian', 'beetle'].includes(k), D0 = (k) => ['food', 'leaf', 'amber'].includes(k);
const Ve = {}; // attack periods, only used for the bite pose
```
2. Textures are loaded by URL at 3024 and 3699. That fails on ONVO. Load them with shared `assets.js` first and hand them in.
3. Replace the two-nest trails (`eo` constructor, 3513 to 3581) and nest flowers (4676 to 4698) with loops over the colonies.
4. Give palette (1 to 3) and random seed separate numbers, so every round gets a new forest.
5. Then split into readable modules with real names.

### 3.4 What breaks on ONVO
Absolute paths (`/art`, `/forest`, `/audio`, fonts), three's texture loader, `localStorage`, `requestFullscreen`, a dynamic `import()`. All of these are in code we replace, except the textures.

## 4. Why not simply put the strategy game online?

| Form | Fun | Reason |
|---|---|---|
| Strategy game with 2 to 4 players or teams | 5 | 10 to 20 min, no contact for two minutes, box selection is painful on phones, whoever is behind stays behind. The rules are written for exactly two sides (`Et` 1050, `Pt` 1051, AI, about 45 places in renderer and interface) |
| Friends share one colony against the AI | 5.5 | Cheapest, but friends work next to each other, not on each other |
| "Colony Clash", tap cards, ants march by themselves | 7 | Safe, short, keeps the old simulation. Familiar genre. Fallback |
| **"Picnic War", swarm tug-of-war** | **7.5** | Contact within 20 s, funny to watch, easy on a phone, uses what this game does best: many ants carrying things |

## 5. Online design on one page
**Pitch:** A picnic falls from the sky. Grab the cookie, heave it home. Somebody already grabbed the other side.

**Every 10 seconds:** run to food, grab, HEAVE, deliver, your swarm grows, bigger food becomes possible.

**What friends do to each other**
1. **Tug:** several swarms pull the same food. A ring closes on it every 1.1 s; pressing HEAVE on the ring pulls much harder. Dead even? It tears in two and both swarms tumble.
2. **Charge:** dash into a rival swarm and send ants flying. A pulling swarm cannot charge, so the third player always has a say.
3. **Steal ants:** tossed ants lie dizzy for 2.6 s. The first queen to walk over them keeps them.
4. **Raid:** sneak into a larder and drag out a sack of points while the owner is away. A horn warns them.
5. **Gang up, then betray:** the sandwich and the cake are too heavy alone.

**Controls:** one stick, one big button that changes its meaning (Grab, HEAVE!, Charge), a small one (Let go, Charge), a power once unlocked.
Keyboard: WASD, Space, Shift, Q, cards 1 to 3.

**A round (4:00)**
- 0:00 nine ants, crumbs at home and a berry halfway to each neighbour. First tug at about 0:10 (est.: the berry is 2 to 4 s away)
- 0:40 first Picnic Drop, then every 25 s. A shadow shows the place 3 s ahead, and it squashes whoever stands there
- 1:20 golden acorn (double points) near the player in last place. 2:40 royal sandwich
- 3:10 **THE CAKE** lands in the middle. Every tear breaks off a slice, so everybody gets something out of the chaos
- 4:00 end. Overtime up to 20 s while the cake is within 8 m of a nest. Most points win

**Growth:** at 10, 26 and 50 delivered points the nest gets its next look and you pick 1 of 3 cards (chosen for you after 10 s, the game never stops).
Priority 1: Soldier Brood, Acid Spitters, Guardian, Siege Beetle, Leafcutters, Serrated Jaws, Royal Surge, Thorn Tower.
Priority 2: Hardened Shells, Nursery, Fungus Farm, Canopy Lodge. Every card has a finished icon in the original, ants and buildings also a finished model. Effects: section 6.

**Nobody waits:** a knocked-out queen is back after 3 s and is never eliminated. Below 8 ants, eggs hatch faster. Late players join the last colony as a second queen with
their own swarm and get their own nest next round. With fewer than 4 people, bots fill up to 4 colonies (can be switched off for a duel).

**The crown:** the current leader wears it. She is harder to knock out, but sacks from her larder are worth 50% more.

**Rematch:** the winner starts the next round with the crown, so everybody hunts her. Awards (Iron Grip, Backstabber, Larder Thief, Perfect Heave, Rescue Ranger),
"lost by one berry" line, new forest and palette each round.

**Modes**
- Priority 1: **Picnic War** (everyone for themselves) and **Team Feast** (2 to 4 teams, one nest each). Same code if a colony is not the same thing as a seat.
- Priority 2: **Last Slice**, 90 s, one cake, best of three. Priority 3: **Red Tide**, friends together against a huge red colony.

## 6. Starting numbers

**Pull rule.** Working code: `S/work/wave2/ants-of-empire/tug.mjs` (`node tug.mjs` prints the table). Copy `pull()` into the simulation.
- Strength S: queen 2, worker 1, soldier 0.6, spitter 0.6, guardian 3, beetle 8. Force = sum of direction x S x heave factor.
- `spare = force - 0.6 w`, `speed = 4.6 * spare / (spare + 0.8 w)` m/s, stuck when spare is 0 or less.
- Heave factor for 0.45 s: within 90 ms of the ring x2.5, within 200 ms x1.8, else x1.2. Allies who heave together +25% each. Once per ring.
- Tension grows only with force wasted against each other, at most 0.25 per second, and calms down when all pull the same way. At 1 the food tears.

| Food | Weight w | Points | Most ants per colony |
|---|---|---|---|
| Crumb | 3 | 1 | 6 |
| Berry (acorn: double points) | 8 | 4 | 14 |
| Cookie | 14 | 8 | 22 |
| Sandwich | 22 | 12 | 28 |
| Sack from a larder | 5 | 8% of the owner's points, 3 to 15 | 10 |
| Cake | 0.75 x strength of the four strongest colonies | the larger of 25 and 30% of all delivered points | 60 |

Only that many ants pull, the rest run alongside. A torn food becomes two halves, one per side, each with half the points and half the weight.

**Food supply:** never more than 24 at once. One berry on every border between neighbours, back 8 s after it is gone. Three crumbs per nest at the start, then a new one every 5 s
while slots are free. A Picnic Drop brings one cookie and two berries. Two slots stay free for drops and the cake. No slot left for a second half: both sides get their half of the points at once.

What the pull rule gives (script result; 11 = queen with nine workers at the start):

| Situation | Result |
|---|---|
| Berry alone / with good heaves | 2.3 / 2.7 m/s |
| Cookie alone / with good heaves | 0.9 / 1.5 m/s |
| Sandwich alone / good heaves / two allies | stuck / 0.5 / 2.2 m/s |
| Berry 11 v 11, nobody heaves / both good | tears after 6.6 s / 4.4 s |
| Berry 11 perfect v 11 good | 2.7 m won, tears after 4.4 s |
| Berry 11 perfect v 15 good | dead even: good timing is worth four ants |
| Cake, 4 players, all to their own nest / three against one | tears after 9 s / 27 m won in 18 s (the nest is 26 m away) |
| Cake, 12 players, all to their own nest | tears after 4 s |

**Swarm:** start 9 ants, limit 12 + 8 per level + 4 with Nursery. Hard limit per queen 40 (up to 6 players), 30 (8), 24 (10), 20 (12), so never above 240 ants in total.
One egg per 1.2 s plus one per delivered point.

**Cards**

| Card | Effect | Icon |
|---|---|---|
| Soldier Brood | 4 soldiers at once, later every third egg is a soldier | `soldier` |
| Acid Spitters | 3 spitters. They shoot rivals within 6.4 m, also while you pull: one dizzy ant every 2 s | `spitter` |
| Guardian | 1 guardian. Pulls like three, stops a charge | `guardian` |
| Siege Beetle (third pick only) | 1 beetle. Pulls like eight, takes 4 places in the swarm | `beetle` |
| Leafcutters | 20% faster while nobody pulls against you, crumbs are picked up by themselves | `leaf` |
| Serrated Jaws | Stolen sacks are worth 50% more, thorns do not toss you | `attack` |
| Royal Surge (power) | 4 s with pull x1.5 and speed +20%, cooldown 30 s | `surge` |
| Thorn Tower | Guards your larder within 9 m, tosses every 0.5 s | `tower` |
| Hardened Shells | Toughness +1 for all ants, knockout only 2 s | `armor` |
| Nursery | Limit +4, one egg per 0.9 s | `nursery` |
| Fungus Farm | 1 point every 10 s | `farm` |
| Canopy Lodge | Delivery circle 3 m larger, dizzy ants within 10 m of home wake at once | `lodge` |

**Charge:** 7 m in 0.8 s, cooldown 3.5 s, turns up to 25 degrees to each side towards a target. Bite: worker 1, soldier 3, guardian 3, beetle 8.
Toughness: worker 2, soldier 3, guardian 8, queen 10 (13 with crown), 1 less while pulling. At most 8 ants tossed per charge. They fly 0.6 s, lie 2.6 s, are picked up within 1.6 m,
and return to their owner if nobody comes. A knocked-out queen leaves half her swarm dizzy.

**Raid:** hold 1.6 s inside the larder. The nest tosses one intruder every 0.9 s within 7 m.

**Arena:** nests on a circle around (50, 50). Play radius = R + 8, at most 49. Queen speed 5.2 m/s.

| Players | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R in m | 20 | 22 | 26 | 29 | 32 | 35 | 38 | 41 | 41 | 41 | 41 |
| Distance to the neighbour in m | 40 | 38 | 37 | 34 | 32 | 30 | 29 | 28 | 25 | 23 | 21 |

One sector is designed and repeated around the circle, so every seat is equal: one rock 6 m outside the halfway berry, one stump at half the radius, one pond with up to 4 players.
Keep 7 m around the centre and 4 m around each berry free. With few players a ring of rocks, stumps and high grass closes the arena.
Team Feast: nests at R 26 with up to 6 people and R 32 above, queens start around their shared nest.

**Bots** use the same input as people: seek, pull home, contest, raid, rescue. Path with `Nr` once per second. Heave error 260, 150 or 80 ms by level.

## 7. Net model
The host simulates everything at 30 steps per second and sends 15 snapshots per second.

| Part | Bits | Fields |
|---|---|---|
| Queen | 84 + ants | index 4, x and z 11 each (5 cm), yaw 6, state 3, food slot 5, heave 3, surge 1, 40-bit mask of filled ant slots |
| Ant | 25 | kind 3, state 2 (follow, pull, flying, dizzy), x and z 10 each (10 cm) |
| Food, up to 24 | 42 | slot 5, kind 4, x and z 11 each, yaw 5, squash 2, tension 4 |

**Measured** with the real `pack.js`, everything full, frame and acknowledgements included (limit 1,700 B). Script: `snapshot-size.mjs`.

| Players x ants | 2 x 40 | 4 x 40 | 6 x 40 | 8 x 30 | 10 x 24 | 12 x 20 |
|---|---|---|---|---|---|---|
| Bytes per snapshot | 575 | 951 | 1,325 | 1,387 | 1,449 | **1,514** |

- Host upload at most about 23 KB/s. A guest input is about 100 B, 15 times per second with up to 7 people, 14 with 8, 11 with 10, 9 with 12.
- **Input:** own position, yaw, stick. **Presses** (`net.press`): grab, heave with host time, let go, charge with direction, power. **Request** (`net.act`): card.
- **`shared`** (reliable): `lobby`, `round` (palette, seed, colonies, times, cake), `colonies` (points, level, cards, crown), `notice` (next drop).
- **Events** (sound and effects only, the state is always in the snapshot): toss, recruit, deliver, tear, steal, knockout, drop, level. **Private:** the three offered cards.
- **Checkpoint** under 3 KB (est.): colonies, foods, queens and ant counts by kind. Ants reappear around their queen.
- **Own queen:** predicted locally, checked with `createMoveGuard({ maxSpeed: 7 })`, plus `guard.allow(memory, 7)` when the host accepts a charge. While pulling, the food decides
  her position, so show the host's. A heavy load hides 120 to 200 ms of delay. All others are interpolated.
- **Heave stays fair with lag:** the ring follows the host clock, `(time + slot * 137) % 1100`. The press carries `net.hostTime()`, the host judges that time and accepts now - 400 to now + 50 ms.
- Never let every client simulate the ants on its own: `Math.sin` and `Math.atan2` may differ between browsers and the swarms would drift apart.

## 8. Contract, written first (`src/contract.js`, 10 minutes, then fixed)
```js
export const KINDS = ['worker', 'soldier', 'spitter', 'guardian', 'beetle'];
export const FOODS = ['crumb', 'berry', 'cookie', 'sandwich', 'acorn', 'sack', 'cake', 'slice'];
const P05 = range(0, 102.35, 0.05), P1 = range(0, 102.3, 0.1);           // 11 and 10 bits. Rounder limits cost one bit more
const Ant = struct({ k: uint(3), s: uint(2), x: P1, z: P1 });
const Queen = struct({ i: uint(4), x: P05, z: P05, yaw: angle(6), s: uint(3), item: uint(5), heave: uint(3), surge: bool, lo: uint(20), hi: uint(20), ants: list(Ant, 40) });
const Item = struct({ n: uint(5), k: uint(4), x: P05, z: P05, yaw: angle(5), sq: uint(2), ten: uint(4) });
export const Snap = struct({ q: list(Queen, 12), f: list(Item, 24) });
// round = { palette: 1..3, seed, colonies: [{ c, seats: [id], color, x, z, yaw }], obstacles: [{ kind, x, z, r }], t0, t1, cake: null | { w, points } }

// The world module implements this, the shell calls it, the rules never do.
// createView(canvas, { quality }) -> { load(onProgress), round(round), draw({ time, me, queens, ants, items, colonies }, dt), event(name, data),
//   stick(x, y) -> { x, z }, screen(x, z, y) -> { x, y }, radar(canvas), quality(level), resize(viewport), dispose() }
```
`queens` and `ants` are already interpolated. Key an ant by `queen * 40 + slot`: the mask keeps the slot stable. A stolen ant starts at the same spot in its new swarm, so only its colour changes.

## 9. Work packages for three agents
Start from `/home/games/online/shared/example/`. Game folder: `/home/games/online/games/ants-of-empire/`. No file belongs to two packages.

**A. `rules`: simulation, network, bots, tests**
- Files: `src/contract.js` (first), `src/sim/{layout,ants,queen,pull,charge,larder,cards,timeline,bots,path,round}.js`, `src/net/{rules,pack}.js`, `src/greybox.js`, `test/*.test.mjs`
- First 30 minutes: a grey-box page (`src/greybox.js`, canvas 2D like the shared example) with two swarms and one berry over the network. It feeds the feel gate and does not wait for 3D.
- Order inside a step: timeline, input, queens, ants follow or grip, charge, pull, tear, deliver and raid, hatch and cards, end of round.
- Ants keep places in a sunflower pattern behind the queen and push apart with a cell grid (not all pairs like `on` 1443). Collision with `Ne`, paths with `Nr`.
- Balance runs with bots over many seeds and 2, 4, 8 and 12 players. Design targets: first contact before 0:30 in 95% of rounds, at least 3 changes of the leader,
  the leader at 2:00 wins at most 60% (4 players), no seat wins 6 points more often than its fair share, median tug 3 to 7 s, the cake changes the winner in 25 to 45%.
- Also: `fake-room` with 12 seats, 150 ms delay and 5% loss, late join, host change, reload from checkpoint, all snapshots under 1,700 B.

**B. `world`: everything in 3D**
- Files: `src/world/{view,camera,mesh,forest,materials,colonies,effects,radar,quality,demo}.js`, `src/world/models/{ants,queen,foods,nests,buildings}.js`, `art/**` except the cover, `art/CREDITS.md`
- Lift as in 3.3 and get the original look on screen with a fake snapshot before changing anything.
- Then: 12 colours (`vColor.rgb = mix(vColor.rgb, vColor.g * tint[team], finish.z)` plus a coloured disc under each swarm and a banner on each queen),
  queen model (large ant with crown), 8 foods with the `vs` builder, dizzy and flying poses through the instance matrix, larder that fills up, effects.
- Camera: `createTopDownCamera` with tilt 40, yaw 0. About 24 m wide in portrait, 31 to 36 in landscape. Arrows at the edge to nest and cake.
- Speed work is part of this package, see risk 2: simple ant model, cached forest shadow, all models built behind the loading bar.

**C. `shell`: everything around it**
- Files: `src/main.js`, `src/ui/{hud,cards,screens,tutorial}.js`, `src/input.js`, `src/audio.js`, `src/strings.js`, `src/style.css`, `build.mjs`, `onvo.json`, `package.json`,
  `README.md`, `docs/**`, `art/cover.jpg`, `test/online.mjs`
- `stage.js` with the `parchment` skin and the original look: `--gold #e5c27b`, `--light #fff1c8`, `--metal #99733f`, Cinzel for titles, Alegreya for text. Title art `kingdom.webp`.
- Heave ring and weight over the food ("7/12"), one-time hints in the first minute, cards that do not cover the tug on a phone, leader crown, alarm for a raid.
- Sound: `audio.js` can start inside a file but not stop at a length, so cut the slices listed in `Br` once with `ffmpeg-static`. `horn` alarm, `gong` cake and win, `swords` toss.
- Real two-player test: join, grab, tug, deliver, result, rematch. Manifest: capacity 12, min_players 1, category party, pointer_lock false, room_start fresh.

**Feel gate after 60 to 75 minutes:** two swarms, one berry, real input through the network, grey-box or 3D. Is the tug tense, readable and funny in screenshots and in the bot numbers?
If two rounds of tuning do not fix it, switch to section 10. World and shell keep almost all their work.

## 10. Fallback: "Colony Clash"
Two teams of up to 6 share a nest. Everyone has four cards and their own amber. Drag a card onto your half: ants, tower or power. Ants march by themselves (`attackMove`) and the relic in the
middle pays amber. 3 to 4 minutes, then sudden death. Keep `slice-sim.js` (its two sides are what we need), remove gathering and the AI, add hands and amber per seat. The same packing works
(84 ants per side at most). Fun 7, low risk, about 2.5 h (est.).

## 11. Effort for three agents in parallel (est.)

| Step | Hours |
|---|---|
| Contract and writing the code | 0.4 |
| Own tests, tuning, screenshots | 1.1 |
| Integration | 0.6 |
| Two rounds of playtest and fixes | 1.0 |
| Polish, cover, README, last check | 0.4 |
| **Total** | **3.5** |

Priority 1 only, with one playtest round: about 2.5 h. The wait for browser slots is the part I cannot predict.

## 12. Risks
1. **Feel.** The rule is checked as arithmetic only. Fun needs squash, strain, sound and shake at the right moment. Use the feel gate.
2. **Phone graphics.** From the code: about 1,700 to 3,000 triangles per ant. 240 ants are about 456,000, and drawing their shadows doubles that. The aim for a whole phone frame is 400,000.
   The forest adds about 200,000 in view and 320,000 for shadows that are redrawn every frame (est.). Needed: an ant with about 450 triangles for phones, round contact shadows for ants there,
   forest shadow drawn only when the camera has moved 4 to 6 m. The original also draws a full-screen 2D layer with glow every frame: do not copy it.
3. **Readability** with 12 colours and 240 ants. Colour alone is not enough: banners, discs, name tags, my own swarm brighter.
4. **Bots** must pull, let go and raid believably, or practice and small groups are dull.
5. **New core.** Only path finding, collision and the look come from the original. The rules are new code.
6. **Rights.** I found no licence or credit text in the package. The origin of the music and the painted pictures is unknown. Texture names match Poly Haven (CC0), the fonts are normally OFL: check both.
   If in doubt use the generated music of `audio.js`.
7. Orthographic camera with the shared particles is unconfirmed (`gfx.js` supports it for `fit` and `createTopDownCamera`). Test this first.

## 13. Not checked
Nothing of the original was executed, so frame rate, memory, load time and match length are not measured. Host computing time for 240 ants is unknown; I expect it to be small with a cell grid.
