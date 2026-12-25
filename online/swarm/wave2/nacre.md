# Nacre: online study

Verdict: reuse the look, the swimming and the sea life, write a new rules core. Fun 7 of 10 as designed below, 4 to 5 if the original co-op is only
switched back on. About 4 hours for three agents working in parallel (range 3 to 6, about 10 agent-hours in total). The slow part is the renderer,
because this machine has no GPU.

Based on reading the code only. No game code, browser or benchmark was run. Only the snapshot sizes in section 4 were checked, with the shared packer.
Numbers marked (est.) must be measured by the team first. All speeds, times and distances in section 3 are starting values for tuning.

Paths
- Capture, read-only: `/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/nacre/`. All line numbers below refer to these files.
- `M` = `assets/moteur-DhIiCw-h.js` (engine and game), `J` = `assets/jeu-ChYnO-Pn.js` (rules, HUD, menus, old protocol).
- Game folder to create: `/home/games/online/games/nacre/`.

## 1. What it is

Third-person swimming game. You are a 13 cm clownfish on a coral reef. Approach giant clams slowly (they shut if you rush), take one pearl at a time,
carry it home to your anemone, and store 8 pearls before night. By day a barracuda hunts you, at night a shark, and sprinting at night lights up the
plankton and betrays you. Moray eels sit in holes. You can hide in coral, ride currents and shelter under a turtle. A run takes 5 to 8 minutes.

Why it is enjoyable: the fish feels wonderful to steer, the camera is calm, the fish has a face, going slow or fast is a real decision, and the light
moves from noon to a glowing night. It looks far better than most browser games.

It used to be a 1 to 6 player online co-op with a shared necklace. The client side is still in the capture, the server is gone, and the capture hides
the menu entry. That mode had friends side by side with almost no effect on each other.

| Fact | Value |
| --- | --- |
| Files, size | 6 files, 1.4 MB. One font (Winky Sans), no images, models or sound files |
| Engine | three.js r180, bundled. Same version as `/home/games/node_modules/three` |
| Rendering | Own WebGL2 deferred renderer: G-buffer, 3 shadow cascades, screen-space GI, volumetric light, TAA upscaling, depth of field, bloom |
| Content | All procedural: signed-distance reef, corals, fish, synthesised sound |
| Code state | Formatted, one-letter locals, but French class, method and field names and the shader comments survive |
| Sandbox | No eval, workers, fetch, blobs. WebSocket, localStorage, clipboard, history and share code exists and must go |

## 2. Code map

Game code is `M` 30606 to 38053 (about 7,450 lines). Everything before it is three.js. All 102 top-level statements there start in column 0, so a
script can split the file by line ranges.

| Part | Where | Notes |
| --- | --- | --- |
| rAF loop | `M:37950 zt` | reads input, calls `ht` |
| Frame | `M:37917 ht(dt, input, draw)` | steps of at most 0.05 s, then draws if `draw` |
| Rules step | `M:36465 $2.avancer` | class `$2` from 36016: `demarrer` 36095, `cueillir` 36265, `deposer` 36330, `mordre` 36195, `chasse` 36173, `heure` 36147, `decor` 36653, `bilan` 36938 |
| Start, restart | `M:37760 nt` -> `$2.demarrer` | |
| Boot | `M:37461 lS` | menus, pause, context loss |
| World seed | `M:31510 Sd(graine)` | seeds `[3,5,8,11,14,17,21,26]` in `J:858`. Runtime swap `M:37525 z(seed)` |
| World maths | `Sd.dist` 31666, `normale` 31675, `rayon` 31687, `abri` 31699, `sol` 31528, `massif` 31539 | pure maths, runs in Node |
| Rock mesher | `Sd.mailler` 31717 | generator, 0.105 m cells on desktop, 0.17 m on phones |
| Reef builder | `M:32851 Ad` (`batir` 32860, `sable` 32886, `planter` 33004, `trier` 33163) | fixed spots per seed in table `p2` 32542 |
| Player | `M:34233 T2` | state: `pos, vel, lacet, tangage, roulis, vueL, vueT, souffle, sonne, pousse, poids`. `avancer` 34277, `bords` 34349, `toucher` 34366, `choc` 34274 (knockback). Uses only three's maths |
| Camera | `M:34385 A2` | |
| Hunters | `M:34852 I2`, `M:34930 Od` | `nager` 34869 steers around rock, reuse for bots |
| Eels, clams | `M:35081 zd`, `M:35249 Bd` | `Bd` also draws pearls. Logic and meshes are mixed, rewrite the logic |
| Currents, turtle, schools | `M:34801 Fd`, `M:34751 P2`, `M:34619 Nd` | time-based or cosmetic, can run locally |
| Input | `M:35515 H2`, `lire` 35660 | returns `{x,z,y,sprint,guide,dormir,dx,dy}` |
| Sound | `M:35812 X2` | 15 effects and 3 loops, no music |
| Fish | `Bo` 33300 geometry, `Vo` 33467 material, `ko` 33488 instances, clownfish `us` 33644, coats `Un` 33588, barracuda `w2` 33964, shark `E2` 34060 | |
| Renderer | `M:31083 $b`, `dessiner` 31374, `taille` 31263 | shared uniforms `be` 30695, materials `Rs` 30757, `Xn` 30788 |
| Quality | `M:36977 tS` | adaptive resolution ladder |
| Old co-op | `J:877 Ye`, `J:898 Ze` (17-byte pose), `J:967 Ct` (socket), `M:37042 nS` (remote fish), `M:37200` (name tags) | keep `nS` and tags as reference, drop `Ct` |
| Tuning | `J:329` to `J:337` | fish: cruise 1.55, sprint 3.5 m/s, breath 3.2 s, recovery 2.4 s |

Can it simulate without rendering? Yes in principle: `?essai` exposes `window.NACRE.avance(seconds, input, drawnFrames)` (`M:38031`). But hunters, eels and
clams own meshes, so it needs a page. `Sd`, `T2`, `Fd` and the score class `Et` (`J:362`) are clean enough to move to a Node-testable core.

Useful seam: every opaque material ends in the GLSL function `put(albedo, normal, roughness, ao, translucency, id, aux)` (`M:30748`). Redefining `put` to light
the pixel directly gives a one-pass "lite" renderer for weak phones and for affordable screenshots here.

## 3. Online design

**Pearl Raid. Steal pearls by day. At nightfall, whoever is last becomes the shark.**

2 to 12 players, 3:50 per round, bots fill up to 5 or 6. Free for all up to 8, teams of 2 to 3 from 7 players.

### Reef
Shrink the reef and keep the fish. Shader noise, fog, coral sizes and camera are tuned to a 13 cm fish, so scaling the fish would mean retuning all of them.
The original reef takes 43 s to cross. The new one takes 8 to 10 s.

| | Small (up to 6 nests) | Large (7 or 8 nests, or teams) |
| --- | --- | --- |
| Radius | 6.5 m | 8 m |
| Rocks | 1 centre + 5 | 1 centre + 7 |
| Nests on a ring | 5.1 m from the centre, 3.3 s to the neighbour with 6 nests | 6.2 m, 3.1 s with 8 nests |
| Clams | 11 | 15 |

Play ceiling 4.6 m as a soft push. Leave `SURF=12.` in the shaders, so the water still looks deep. Fish 0.16 m, camera distance 0.56 m.

### Round
| Time | Phase | What happens |
| --- | --- | --- |
| 0:00 to 2:20 | Day | Collect, ram, rob. The giant clam in the middle opens at 0:20, 1:05 and 1:50 after a horn: one black pearl worth 3. It pulls everyone together within the first half minute |
| 2:20 to 2:30 | Dusk | Ranking on screen. The lowest-ranked human turns into the shark, with a short transformation everyone sees |
| 2:30 to 3:50 | Night | Deliveries count double. Sprinting leaves a glowing trail. The shark hunts |
| last 10 s | Last call | Pearls that are not home are lost |
| then 12 s | Results | Awards, "eaten by" list, rematch on a new reef |

### What friends do to each other
- **Ram.** A 1.6 m dash (5 m/s for 0.32 s, cooldown 2.5 s) with soft homing (30 degrees, 1.3 m). The target tumbles for 0.8 s and spills half its pearls. 1.5 s immunity after.
- **Tow.** Up to 5 pearls trail behind you on a string. Each costs 6 % speed, and everyone sees who is rich.
- **Rob.** Hover in a rival's anemone: one pearl per 0.8 s, then it stings and throws you out after 2.5 s. The owner gets an alarm. Nests with 2 pearls or fewer are safe.
- **Slam.** Sprint past an open clam and it shuts. A rival with its head inside is stuck for 2 s, tail wiggling. Anyone can ram it free, or rob it.
- **Bait.** Lead a chaser past a moray, or tow a lot so that the barracuda (once, about 1:30) prefers somebody else.

### The shark
- Length 1.3 m, cruise 2.1 m/s, lunge 4.6 m/s for 0.7 s, cooldown 3.5 s, turn rate 1.9 rad/s in a lunge.
- Collision radius 0.46 m, tunnels 0.40 m: fish fit, the shark does not. It cannot bite a fish in cover (`abri` at least 0.75).
- A bite takes the string and a quarter of the nest (1 to 4 pearls). They count for the shark. The victim is back at its nest after 3 s.
- A ram on the tail stuns it for 1.2 s and makes it spit out a pearl, so prey can fight back.
- Balance target from bot rounds: the shark wins 20 to 30 %. More than that and people will lose on purpose.
- In teams the shark comes from the last team and cannot bite its own side.

### Drop in, drop out
A late player takes over a bot's nest at once. A leaver's fish becomes a bot. Nobody waits longer than the 3 s respawn.

### Why a rematch
A new reef each round, a different shark almost every time, a "revenge" mark on whoever ate you, six coats to unlock (saved in `game.storage`).

### Priorities
1. Pearl Raid on the small and the large reef, 4 seeds each, bots, solo practice.
2. Shark Night: one shark, everyone eaten returns as a barracuda, the last clownfish wins. Tides as round modifiers: strong currents, low tide, black water, pearl rain.
3. Great Necklace: the original rules as co-op and solo mode.

Rejected: original co-op as the main mode (parallel solo play, 8-minute rounds), and a pure shark-against-fish game (one weak hunter spoils it, eaten players wait,
and Rooftails already covers the hunt).

## 4. Net model

`net.js`, host at 30 Hz, snapshots 15 per second.

| Who | Simulates |
| --- | --- |
| Host | round, pearls, clams, nests, eels, barracuda, bots, ram and bite hits (rewind up to 250 ms), scores |
| Each player | own fish or shark on the same distance field, camera, instant feedback for ram and pickup |
| Everyone, from seed and time (0 bytes) | reef, corals, schools, turtle, currents, particles |

Players report their pose. The host checks it with `createMoveGuard({ maxSpeed, axes: ['x','y','z'] })` per role, tests it against the distance field, and calls
`guard.allow` after a ram, a hit, a current or a respawn. Pickups, hits and robberies are always decided by the host.

Sizes (positions at 5 mm):

| Item | Bits |
| --- | --- |
| Fish: index 4, x 12, z 12, y 11, yaw 8, pitch 7, speed 5, flags 6, carried 3, kind 2 | 70 |
| Loose pearl | 39 |
| Clam | 4 |
| Eel | 14 |
| Barracuda or bot shark | 60 |

Encoded with `shared/pack.js` and the contract below, filled with random positions. The message column includes the `net.js` envelope with one input receipt
per guest, which is the largest case.

| Players | Packed snapshot | Whole message | Host upload at 15/s |
| --- | --- | --- | --- |
| 2 | 82 chars | 145 B | 2.1 KB/s |
| 6 | 153 chars | 268 B | 3.9 KB/s |
| 8 | 199 chars | 340 B | 5.0 KB/s |
| 12 | 267 chars | 461 B | 6.8 KB/s |

The limit is 1,700 B per snapshot, so size is no concern. The room budget limits the input rate instead: 15 per second up to 7 players, 14 at 8, 11 at 10, 9 at 12.
One pose is 13 characters, 39 B with the envelope.

- `shared`: `round {phase, endsAt, seed, arena, mode}`, `nests [{seat or team, pearls}]`, `roles`, `lobby`, `stats`. A few changes per second.
- Events: `ram, spill, slam, free, rob, store, bite, stun, giant, dusk, shark`. Expect at most 6 per second (est.), merged by `net.js`.
- Checkpoint: lobby, round, nests, position, load and role of each seat. About 2 KB (est.), limit 7.9 KB.
- Host cost: 4,000 to 7,000 distance-field calls per second with 12 bots (est.), roughly 1 to 3 % of a desktop core. Measure in Node first.

Contract to write first (`src/contract.js`):

```js
export const ARENAS = { small: { R: 6.5, rocks: 5, clams: 11 }, large: { R: 8, rocks: 7, clams: 15 } };
const H = range(-9, 9, 0.005), V = range(-1, 5, 0.005);
export const FLAG = { sprint: 1, ram: 2, stunned: 4, trapped: 8, immune: 16, hidden: 32 };
const Fish = struct({ i: uint(4), x: H, z: H, y: V, yaw: angle(8), pitch: range(-1.25, 1.25, 0.02), v: range(0, 6.2, 0.2), f: uint(6), n: uint(3), k: uint(2) });
const Loose = struct({ i: uint(5), x: range(-9, 9, 0.01), z: range(-9, 9, 0.01), y: range(-1, 5, 0.01), c: uint(2) });
const Npc = struct({ k: uint(2), x: H, z: H, y: V, yaw: angle(8), pitch: range(-1.25, 1.25, 0.02), jaw: uint(3), v: range(0, 6.2, 0.2) });
export const Snap = struct({ fish: list(Fish, 12), loose: list(Loose, 16), clams: list(uint(4), 16), eels: list(struct({ s: uint(2), t: uint(12) }), 3), npc: list(Npc, 2) });
export const Pose = struct({ x: H, z: H, y: V, yaw: angle(8), pitch: range(-1.25, 1.25, 0.02), v: range(0, 6.2, 0.2), f: uint(4), at: uint(16) });
// presses: net.press('ram', { yaw, pitch, at })   actions: lobby only
// layout(seed, arena) -> { rocks, nests: [[x,y,z]], clams: [[x,y,z,nx,ny,nz]], holes: [[x,y,z,nx,ny,nz]], giant: [x,y,z] }
```

## 5. Work packages

All three agree on `src/contract.js` in the first 10 minutes. After that nobody edits another package's files.

### A. Rules, net, bots
Files: `src/contract.js`, `src/sim/{tune,reef,layout,fish,pearls,nests,clams,hunters,shark,round,bots}.js`, `src/net/rules.js`, `tools/bake-layouts.mjs`, `test/*.test.mjs`

1. Port `Sd` to `sim/reef.js` with a radius parameter. Keep `massif`, `roche`, `dist`, `normale`, `rayon`, `abri`. New placement loop, `sol` bowl relative to R, tunnel radius 0.40 m.
   Replace `Math.random` everywhere with `shared/rng.js`.
2. `layout.js`: nests, clams and eel holes found on the distance field, never on the mesh, because phones and desktops mesh at different resolution. Bake and store 8 layouts.
3. Port `T2.avancer`, `bords` and `toucher` to plain numbers in `sim/fish.js`. Client and host use the same function.
4. Round, ram, string, robbery, slam, shark, scores, awards, late join, takeover of bot nests.
5. Bots with the same inputs as people. Steering from `I2.nager`.

Done when: fakeRoom rounds with 2, 6 and 12 seats finish cleanly with lag and loss, host change and late join pass, and 200 bot rounds show 20 to 30 % shark wins and
at least one hit, robbery or slam per player every 20 s.

### B. World and picture
Files: `tools/extract.mjs`, `src/engine/{glsl,passes,renderer,lite,materials,corals,reefmesh,fishmesh,clams,creatures,particles,quality}.js`, `src/view/{world,camera,fish,pearls,nests,shark,effects}.js`

1. `extract.mjs` cuts `M` 30606 to 38053 into modules, renames the mangled three classes and imports `three`. Commit the result as readable source.
2. Lite path through `put`: sun with caustics, one shadow map, ambient, water fog, small bloom. Default on phones.
3. Small reef from A's layout. Until A delivers, use a fixed layout by hand.
4. Several fish at once: `uHeros` is a single `vec4` (coral bends around one fish only), so make it an array of 4. The home anemone has room for one instance, it needs 8 with a tint.
5. Readability: name tags, a coloured trail, the pearl string, glowing pearls, arrows to the nest and to the alarm.
6. Giant clam, transformation into the shark, night plankton trail for every fish.

Done when: a 6-player scene draws without errors in both paths, screenshots of day, dusk and night look like the original, and remote fish move smoothly at 9 inputs per second.

### C. Shell, controls, sound, release
Files: `index.html`, `src/main.js`, `src/ui/*`, `src/input.js`, `src/audio/*`, `src/style.css`, `onvo.json`, `package.json`, `build.mjs`, `art/*`, `test/online.mjs`, `README.md`, `docs/*`

1. Wire `net.js`, `lobby.js` and `stage.js` from `shared/example`. Start with placeholder boxes, so A can play the rules before B is ready.
2. Controls. Desktop: mouse look, WASD, Space and C, click to ram, Shift to sprint. Touch: left thumb swims and sprints at the edge, right thumb looks, one large Ram button. Forward follows the view, so there is no separate depth control.
3. HUD: timer, ranking, own string, nest alarm, breath, shark warning. All text new and in English (the original is French).
4. Sound: port the synth `X2`, add music for day, dusk and night from the shared engine, one horn for the giant clam.
5. Pictured how-to with three cards: collect, ram, beware of last place.
6. Two-client browser test over a full round with a rematch. A `__qa` flag skips reef meshing where nothing is drawn.
7. Keep the credit "Créé par freudix.games" plus the three.js and font licences in `art/CREDITS.md` and the README.

### Order
| Time (est.) | Milestone |
| --- | --- |
| 0:10 | contract fixed |
| 0:50 | grey-box round with bots in the browser. **Decision point:** if ramming and robbing is not funny on a phone-sized view, change scale, homing and speeds before any more art |
| 2:00 | real reef in the lite path, all rules, HUD |
| 3:00 | full renderer, shark show, sound, two-client test |
| 4:00 | balance, phone layout, screenshots, README |

## 6. Risks

| Risk | Weight | Answer |
| --- | --- | --- |
| Rivals are small on a phone: in landscape (390 px high) a 0.16 m fish is 14 px long at 4 m and 9 px at 6 m | high | tags, trails, homing, low ceiling. Check at the decision point. If it fails, fish 0.20 m |
| Aiming a ram in 3D with thumbs | high | homing, generous hit radius of 0.22 m, forward follows the view |
| Deferred renderer on mid phones is unmeasured (about 80 draws plus up to 150 for shadows and 26 full-screen passes, est.) and slow to check here without a GPU | high | lite path is the phone default, full renderer for desktop |
| One-letter locals in 7,450 lines | medium | treat the renderer as a black box, rewrite only rules and state |
| Last place on purpose | medium | bot simulations, 20 to 30 % target |
| Reef build time, about 1 s on desktop for the small reef (est.), longer on phones | medium | build in slices behind the lobby, coarser cells on phones |
| Close to other titles in the portfolio: Undertow is also underwater, Katun and Archery also steal | medium | lean on the swimming and the shark turn |
| Rights: the folder holds no licence for the game's own code | low for building, check before publishing | keep the credit. The font is believed to be OFL, not confirmed |

No hard blocker found.
