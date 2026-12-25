# dune-spice-run -> WORM RODEO (working title)

Study for ONVO rooms, 25 Dec 2026. **[ran]** = I executed it in Node, **[read]** = from the source, **[est]** = estimate.
No browser was opened. Everything about looks comes from the screenshot, the shaders and a CPU render of the two models.

G = /tmp/claude-0/s/473610495019/scratchpad/ref/games/games/dune-spice-run
W = /tmp/claude-0/s/473610495019/scratchpad/work/wave2/dune-spice-run (my scripts, section 9)

## 0. Verdict

- **Build it: one giant worm, one saddle, everybody wants it.** The rider steers the worm and eats the others. The others hook onto its back, run to the saddle and throw the rider off.
- Approach: reuse the assets, shaders and worm physics, write a new simulation core. The original has one global player and cannot be patched into this.
- Fun 8 of 10 if running on the worm's back feels good, about 6.5 with the fallback in section 7. I skimmed the twelve existing designs and found no other game about climbing and fighting over one monster.
- Main unknown: the feel of three kinds of movement (on foot, on the back, in the saddle). A greybox has to answer that first.
- **Must change before release: every "Dune" word.** It is a real brand (section 8).

## 1. What the game is

- Solo, 3D, chase camera, endless desert. Two separate modes from the menu.
- **Worm**: steer a 210 unit sandworm, surge, leap out of the sand, dive under bombs, swallow aircraft, plough through spice fields. Ends when rider health is 0.
- **Aircraft**: fly an ornithopter, rockets with mouse aim, four wild worms leap at you. Ends when the hull is 0.
- Enjoyable because of weight: the body follows the exact path of the head over the dunes, sand bursts, craters shot into the skin, dying worms that collapse into skeletons.
- Weak because nothing ever answers back. Aircraft fly almost straight at 19 to 27 units/s and still need a hidden steering assist to be caught (`huntAssist`).
- Engine: three.js r185 in a custom bundle (`window.THREE`, says "with mindblown patches"), plain ES modules, no physics library.
- 33 files, 15.2 MB, about 3,000 readable lines. Not minified except three.js.

## 2. Code map

### Where things live

| What | Where | Notes |
|---|---|---|
| Main loop | `game.js:918 frame(now)` | order: input, step, hazards, `updateHero`, sand, aircraft, camera, HUD, `sand.render()` |
| Input read | `game.js:925-928`, object `input` at `game.js:42` | keys 858-870, touch pad 873-885, fire 886-904 |
| Restart | `game.js:233 resetRun()`, `249 start(role)`, `270 home()`, `279 finish(won)` | |
| Worm state | `rules.mjs:4 createRun()`, singletons `run` and `trail` at `game.js:19, 36` | one player only |
| Worm step | `rules.mjs:8 advance(run, input, dt, tune)` | pure, gravity and climb numbers are literals inside |
| Aircraft step | `flight-rules.mjs:14 advanceFlight` | pure |
| Wild worm brain | `flight-rules.mjs:167 stepThreat`, `worm-navigation.mjs:72 moveWorm` | pure, avoids rocks and other worms |
| Path of the body | `rules.mjs:87 trailPoint(trail, distance)` | list of points about 1 unit apart, linear search |
| **Point on the skin** | `worm-damage.mjs:59 wormSurface(worm, along, angle)` | position and normal. This makes climbing cheap |
| World to skin | `worm-damage.mjs:42 wormCoordinates` | for boarding and hits |
| Rock collision | `collision.mjs:3 collideRock(before, after, rock, radius)` | pure |
| Bite test | `rules.mjs:62 mouthContact` | pure |
| Ground height | `rules.mjs:147 heightAt(x, z)`, GLSL twin `world.mjs:3 groundGLSL` | change both together |
| World seed | `rules.mjs:127 desertCell(cx, cz)`, constant 619, 800 unit cells | infinite, deterministic |
| Other random | `game.js:16` seeded, `worm-effects.mjs:6` uses `Math.random` | visual only |
| Worm mesh and shader | `game.js:48 shapeWorm`, `711 bindWorm`, `341 updateHero` | body bent in the vertex shader from 32 path samples |
| Sand surface | `world.mjs:5 movingSandGLSL`, `35 createDesert` | banks, troughs, bulge over a buried worm, ripples |
| Sand particles | `sand.mjs:31 createSandEffects`, `sand-render.mjs` | 3,600 grains + 320 clouds, soft edges by a depth pass |
| Wounds, collapse, bones | `worm-damage.mjs`, `worm-effects.mjs`, `worm-remains.mjs` | |
| Aircraft model | `aircraft.mjs createOrnithopter` | built in code |
| Sounds | `sound.mjs`, 7 mp3, 266 KB | |

### Can it run without rendering?

- **Yes for the physics.** `rules`, `flight-rules`, `worm-navigation`, `worm-damage` and `collision` import only each other and run in Node unchanged **[ran]**.
- **No for the worm mode as a whole.** Bombs, aircraft, rock hits and fields are mixed with three.js and DOM in `game.js:400-555`. The body path is even recorded inside the drawing function (`game.js:344`).

### Feel numbers of the original [ran]

| | |
|---|---|
| Speed cruise / surge | 58 / 94, rises 0.65 per second of play up to 125 |
| Turning circle | radius 90 at cruise, 146 in a surge, 9.8 s for a full circle |
| One tap up | 71 high, 6.5 s in the air, about 400 units of ground. Far too long for an arena |
| Deepest dive | 24, forced back up after 4 s |
| Dunes near the origin | height -15 to 67, steepest slope 43 degrees |
| Rocks near the origin | none within 700 units. The arena needs its own layout |

### Traps

1. Six textures of 4096 x 4096: about 540 MB of GPU memory with mipmaps. A phone will crash. Use 2048 for the worm colour and normal, 1024 for the rest.
2. The worm is one mesh with 180,000 triangles, the rider has 90,000. No LOD.
3. One aircraft is 62 separate meshes. Six of them with shadows are 744 draw calls **[ran]**. Merge to one body and four wings.
4. The sand shader runs up to 33 loop passes, five times for each of 103,000 vertices. It knows one full worm and three simplified ones.
5. Pauses on blur and hidden tab (`game.js:871-872`). The host must keep simulating.
6. Will not load in ONVO as written: `new URL(..., import.meta.url)` in `sound.mjs:20`, `ImageBitmapLoader` by path in `sand.mjs:38`. Use `assets.js`.
7. Drop completely: `leaderboard.mjs`, every `window.mindblown` call, `index.html`, `style.css`.
8. The captured picture has no antialiasing, because it draws into a target without samples (`sand-render.mjs:3`).

## 3. The decision

| | A. Sky against sand | B. Worm War | **C. Worm Rodeo** | D. Hunting party |
|---|---|---|---|---|
| Idea | Pilots against worm riders, both original modes in one world | Everyone is a worm, bite each other's bodies | One worm, one saddle, everyone wants it | Friends in aircraft against wild worms |
| Contact in the first minute | Rare. Pilots do 78 to 118 with a ceiling of 210, a worm tops out at 145 for 6.5 s | Slow, a turn takes 10 s | Within 3 seconds | None, parallel play |
| With 2 / 12 people | weak / ok | ok / 12 huge worms are too heavy | good with bots / 3 worms | ok / no |
| Laughing | 2 | 3 | **5** | 2 |
| Cost | medium | medium | high | low |

C also fits the captured art best: the rider model is a hooded nomad who already holds two climbing hooks. B can come later as a mode.

## 4. Online design on one page

**Pitch.** One giant worm. One saddle. Everybody wants it, and the rider eats the rest.

**Round.** 4 minutes, 1 to 12 players, bots fill up to 5. One worm up to 5 riders, two from 6, three from 10.

**Start.** Everyone stands in a row on the worm's back, the saddle is empty. 3, 2, 1: run and shove. First rider after about 2.5 seconds. Whoever is last in the standings starts closest to the saddle.

**Stick and buttons.** The same three buttons change with where you are.

| Where | Stick | A | B | C | D |
|---|---|---|---|---|---|
| On foot | run | DASH | HOOK a worm, or a friend | SHOVE | |
| On the back | run along the body | HOLD tight | JUMP off | SHOVE | |
| In the saddle | steer | BITE | BUCK | KICK behind you | DIVE (hold) |

**The heart: waves travel down the body.** The body is the path of the head. When the rider bucks, a hump runs backwards along the worm. It reaches a climber 45 units back after 0.9 s, 120 units back after 2.4 s, 170 units back after 3.4 s **[ran]**. Everybody sees it coming and has to HOLD at the right moment, or flies. A dive does the same with sand. No extra network data is needed for it.

**Temper keeps the rider honest.** Riding, biting, bucking and diving anger the worm. Eating somebody calms it. At 100 it throws everybody off. So the rider has to hunt, and people on foot hurt the rider by dodging.

**The bite is a bullfight.** Mouth opens, roar, 0.45 s later a fast straight lunge. A good dash gets away. Lure the lunge into a rock and the worm is stunned, everyone is thrown off, the saddle is free.

**Eaten is not out.** 2.5 s in the glowing belly (mash to give the worm hiccups that nudge its steering), then shot out of the tail in a high arc. Score is kept.

**Why leave the rocks?** Rocks are safe but sink after 8 s with somebody on top. Points lie in two glowing amber patches on open sand.

**Points**

| | |
|---|---|
| In the saddle | 1 per second |
| Eat somebody | 5, the current leader 10, the same person again within 12 s only 2 |
| Throw the rider off | 5 |
| Dodge a lunge that crashes into a rock | 5 |
| Stand in amber | 1 per 0.8 s, 15 per patch, then it moves |

**Ending.** Last 20 seconds: horn, sandstorm, saddle pays triple, +10 for whoever sits in it at the final horn. Everyone storms the worm.

**Rematch.** Results name your nemesis ("Mia threw you off 4 times"). Throwing them off next round pays 8. Awards: longest ride, snack of the day, matador, backstabber. Next round starts on the worm again within 15 s.

**Late join.** Dropped from the supply plane within 3 s, 3 s protected, starts with the lowest current score.

**HUD.** Clock, temper bar, ranking, arrow to the nearest worm. Signature part: a **worm-shaped bar with everyone's face at their place on the body**, waves running along it as bumps.

**Content after the core.** P2: *Wranglers* (two teams, team-mates on the back defend their rider), steak (throw it at a friend, the worm turns towards them by itself), supply plane that can be eaten, maps *Boneyard* (giant ribs from `worm-remains.mjs`) and *Needles*, crashes leave craters and the third one kills the worm (original collapse and skeleton) before a new one erupts. P3: *Worm War*.

### Starting numbers (one file, `src/sim/tune.js`)

Scale: **1 unit = 0.3 m, a person is 6 units tall.** Then the worm (radius 17, length 210), the dunes and every constant in the shaders stay valid.

| Worm | | Person | |
|---|---|---|---|
| Arena radius | 330, cliffs around it at 370 to 420 | Run / slide downhill | 24 / up to 40 |
| Cruise, turn | 50, 0.85 rad/s | Dash | 22 in 0.25 s, every 3 s |
| Bite | wind-up 0.45 s, 105 for 1.1 s, turn 0.35, mouth 15 to each side | Hook | range 60, 0.45 s, every 3 s |
| After a bite | 0.8 s at 36 | Run on the back | 26 |
| Buck | launch 52, gravity 45: 27 high, 2.2 s | HOLD | 2.2 s of grip, refills 0.8 per s |
| Dive | 22 deep, 2.5 s at most | Shove | reach 9, pushes 16, every 0.7 s |
| Temper | +2/s (not in the last 20 s), bite +6, buck +4, dive +9/s, meal -40, falls 12/s without a rider | Throwing the rider off | 3 shoves, one comes back every 5 s |
| Crash | stunned 3.5 s, that rock is gone for 25 s | Rider's kick | reach 12, pushes 22, every 1.6 s |
| Dunes | half the original height: slopes up to 25 degrees | Needs HOLD | body rises faster than 28, or is deeper than 12 |

Rocks: 7 on two rings (radius 110 and 220), 20 wide.

### What the numbers rest on

- **A bite by mere contact does not work.** At our cruise speed (50, turn 0.85) a good rider always caught a runner, whatever the dash timing **[ran]**. Only a feint started 1.6 s ahead escaped, by 2 units. That is why the bite is a committed lunge.
- Eaten by a lunge from 60 / 80 / 100 units with exactly the numbers above **[ran]**: did not notice 100 / 100 / 100 %. Running, dash on cooldown 97 / 75 / 68 %. Well-timed dash 23 / 10 / 8 %. From 45 units and closer even a dash rarely helps (84 % and more).
- First draft without temper, 2 and 3 people **[ran]**: median reign 42 and 30 s, winner at about twice the second score. Temper brought the reign down to 17 and 13 s.
- Bots, flat ground, 8 matches per size, small sample **[ran]**:

| On one worm | Median / long reign | Riders per match | Everybody rode | Waiting | 1st / 2nd / last |
|---|---|---|---|---|---|
| 2 | 17 / 40 s | 9.5 | 100 % | 6 s | 212 / 134 / 134 |
| 5 | 8 / 26 s | 17 | 88 % | 4 s | 160 / 118 / 72 |
| 7 | 7 / 26 s | 20 | 50 % | 4 s | 154 / 121 / 47 |

- So two people need bots, and from 6 people a second worm. The model has no sinking rocks, no hiccups, no slopes and no real humans. Treat it as a start, not as proof.

## 5. Net model

| Thing | Who simulates | How it travels |
|---|---|---|
| Worms | host, 30 steps/s | head only. Every client runs the same step from the newest snapshot, so worms are drawn in the present |
| Body | every client | rebuilt from the head's path. Each snapshot also carries 15 path points of one worm, in turn, for late joiners and repair |
| Own person | that player at once | position in the input, host checks with `createMoveGuard` |
| Person on the back | that player at once | **only distance behind the head and angle**. No jitter, because everybody attaches it to their own picture of the worm |
| Saddle, hook, shove, throw, bite, crash, points | host | `press` in, snapshot and `broadcast` out |
| Scores, rocks, amber, lobby | host | `shared` |
| Sand, particles, footprints | every client | nothing |

- Why drawing worms in the present works: they turn slowly. If the rider reverses the reins right after a snapshot, the error is 1.1 units after 150 ms and 2 after 200 ms, with a body radius of 17 **[ran]**.
- Snapshot size with the real `pack.js` **[ran]**: 5 people and 1 worm 140 characters, 8 and 2: 200, 12 and 3: 269. The limit is 1,700. 15 per second.
- Input: 10 characters. 15 per second up to 6 people, 14 with 8, 9 with 12 (room budget).
- Host cost: under 0.5 ms CPU per step with three worms running the original AI navigation **[ran, server CPU]**.
- Checkpoint about 2.5 KB **[est]**: worms with 15 path points, people, scores, lobby.
- **State counter per person (3 bits).** Each time the host moves somebody (hooked, thrown, eaten, seated) it goes up. The client takes over the host's position, the host ignores positions with an old counter. Without it people snap back.
- **One fairness rule:** any "did you react in time" check (dash against bite, HOLD against a wave) waits 200 ms for a late press before it decides.
- Local at once: dash, hook throw, shove swing, HOLD pose, reins. The rope animation hides the round trip.

## 6. Look and sound

- Not the grey-brown of the screenshot. Warm apricot sand, teal sky, long shadows, a cliff bowl with flags, a painted worm with saddle, tassels and nose ring, capes and scarves in player colours.
- Worm: reduced to 18,000 triangles it looks identical, 6,000 is still good from a distance **[ran, W/out/lod.jpg]**. A few edges along the body are up to 24 units long after reduction. Split everything above 10, or the body creases when it bends.
- Sand: replace the per-vertex loops with one displacement texture for the whole arena (512 x 512, redrawn each frame from the worm paths, slowly fading). Cheaper, all worms equal, and tracks and footprints stay visible.
- Particles: the captured shader already fades against the ground formula. Leave out the depth pass, draw them as normal transparent objects in the shared post stack.
- The nomad is a single static mesh without bones. `league-of-football/assets/soma_clips_v22.json` (117 KB) has 19 motions for a 24-bone skeleton: idle, run, sprint, slide_tackle, gk_dive (dash), gk_throw (hook), gk_ready (HOLD and reins), kick_power (shove), knockdown_fall and _recover. Bake them offline into clips. That game's `docs/CODEMAP.md` explains the rig.
- Shared `gfx.js` and `audio.js` defaults think in metres. Multiply distances by about 3.3 (shadow area 260, fog to about 1400, particle scale, audio near and far).
- Budget: 90 draw calls with shadows. 280k triangles on desktop, 160k on a phone. Download about 4 to 5 MB **[est]** (worm colour 356 KB at 2048, sand atlas 652 KB as WebP **[ran]**).

## 7. Work packages for three agents

New folder `online/games/worm-rodeo/`. Start from `online/shared/example`. Nobody edits another agent's files.

**First 20 minutes, together.** Agent A splits `W/rodeo-proto.mjs` into modules, records one match as JSON and fixes the view contract. B and C can then draw real motion without waiting.

```js
view = { time, phase, lastCall,
  worms:  [{ id, x, z, off, yaw, v, steer, mode, anger, rider, path /* ring of x, z, off every 2 units */ }],
  people: [{ i, st, x, y, z, yaw, worm, along, ang, act, hold, color, score }],   // st: foot air rope back seat belly
  rocks:  [{ x, z, r, sink }], amber: [{ x, z, left }] }
```

| Agent | Files | Done when |
|---|---|---|
| **A. Rules and net** | `src/sim/{tune,ground,worm,people,contact,match,bots}.js`, `src/net/{codec,rules,predict}.js`, `test/*.test.mjs` | full round in Node with 2, 5, 8, 12 seats under 80 ms latency, 20 ms jitter and 5 % loss. Host change, reconnect and late join pass. Bot matches stay inside the targets below |
| **B. World** | `tools/prepare-assets.mjs`, `src/view/{world,sand,worm-view,sand-fx,arena}.js`, `art/blender/*`, `dev/world.html` | worm bends, dives, bucks, opens its mouth and carries a saddle. Tracks stay in the sand. Rocks sink. Inside the budget |
| **C. Riders and glue** | `tools/bake-nomad.mjs`, `src/view/{people-view,cameras}.js`, `src/{main,input,audio}.js`, `src/ui/*`, `onvo.json`, `build.mjs`, `test/online.mjs`, `art/cover.jpg` | three real clients play title to rematch, one of them a phone. No page errors |

- A, important: store the path in a ring buffer with a fixed step of 2 units, so a lookup is one index instead of a search. Local lift of the back is `(off(along) - off(along + 4)) / 4 * speed`.
- A, important: when a head is about to cross another worm it ducks to -20 by itself. A bite into another body shakes everyone on it. Near walls and rocks cruising steers away softly, only a bite can crash.
- B, order: asset tool, worm, sand, arena, effects. C, order: greybox capsules with cameras and controls, HUD, then the final nomad.
- Bot match targets with 5 seats: median reign 8 to 15 s, at least 10 riders per match, everybody rides in 90 %, second place at 70 % of the winner or better.

**Checkpoints**

| Hours | State |
|---|---|
| 0:20 | contract and recorded match |
| 1:15 | greybox in the real room: run, hook, climb, shove, saddle, bite, wave. **Decide about the fallback here** |
| 2:30 | final worm, sand and nomad, HUD, sound, bots |
| 3:30 | full round with three clients and a phone |
| 4:30 | camera, juice, balance, cover. Then *Wranglers* and a second map if time is left |

About 4.5 hours with all three working in parallel, 3.5 to 6 is realistic **[est]**. What that rests on:

- Around 8,500 lines. With rework that is 25 to 40 minutes of pure writing per agent.
- The rest is waiting for queued browser and Blender runs, and feel rounds. The machine is crowded: my last script needed 4.7 s of CPU and took 27 s.
- No earlier game of this swarm is finished yet, so there is no measured total to compare with.

**This does not fit into tonight.** `STATUS.md` says builds end at 06:50 and the target is 07:30. A cut version takes about 2.5 hours **[est]**, so even a start at 04:45 lands around 07:15: one map, one mode, the fixed steps from the fallback below, a nomad made of rigid parts with code-driven poses, no plane, steak or worm death. That is the 6.5 of 10 version. I would rather start it as the first game of the next session.

**Fallback if climbing feels bad at 1:15.** Replace free running on the back with six fixed steps from tail to saddle. HOLD, waves, shove and all rules stay.

**Cut in this order:** needles map, boneyard map, worm death, plane, steak, Wranglers. Never cut: start on the back, waves, temper, crash into rocks, last call.

## 8. Risks

| Risk | How bad | Answer |
|---|---|---|
| Brand. Title, "The spice must flow", Fremen, maker and melange come from Dune, the page calls itself a fan game | blocks release | new name, new words (amber, nomad). The worm's bristle mouth is close to the recent films, so restyle the head. Have the final name checked, I did not search for it |
| Three kinds of movement and four cameras | highest for fun | greybox first, fallback above |
| Camera: a person is 6 units tall next to a body 34 wide, dunes hide things | high | fade the worm when it stands between camera and player, halve the dunes, worm bar in the HUD, arrow |
| Phone GPU. This machine has none, so frame rate stays unproven | high | displacement texture, small worm LOD, judge by draw calls and triangles, ask for a test on a real phone |
| Rider too strong or too weak with real people | medium | all numbers in one file, temper is the one dial to turn |
| Thrown off too often: 15 times per person and match in the bot model | medium | landing takes under 1 s. If it annoys, raise the lift limit from 28 to 34 |
| Motions baked from another game look wrong on a cape figure | medium | cape as a simple shader cloth, procedural poses as plan B |
| Two people only | medium | bots to 5 by default, the host can switch them off |
| three r185 to 0.180 | low | only standard shader chunks are patched. Check once on the first worm render |

Credits: keep the mindblown.ai source and the three.js MIT notice in `art/CREDITS.md`. The captured folder has no licence text for the models.

## 9. Scripts in W (all short, plain Node)

| File | Shows |
|---|---|
| `rodeo-proto.mjs [matches] ['{"ride":2}'] ['[2,5]']` | the saddle fight with bots, the seed for `src/sim`. 2D, flat ground |
| `wave.mjs` | how a buck and a dive travel down the body |
| `lunge.mjs`, `duel.mjs` | odds of the bite, why mere contact fails |
| `bytes.mjs` | draft of the packet layout, sizes, drawing worms in the present |
| `numbers.mjs G` | runs the captured modules, feel numbers |
| `decimate.mjs G out.jpg`, `axial.mjs G x` | mesh reduction, long edges, texture sizes |
| `raster.mjs G out.jpg` | CPU pictures of worm and nomad (`out/models.jpg`, `out/lod.jpg`) |
