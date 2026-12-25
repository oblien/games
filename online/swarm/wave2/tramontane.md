# Tramontane: wave 2 study

Source (read-only): `/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/tramontane/`
Working copies, called **W**: `/tmp/claude-0/s/473610495019/scratchpad/work/wave2/tramontane/` (all scripts beautified, small helper scripts in `W/tools/`)
Line numbers refer to the files in W. Marks: **[read]** seen in the code, **[measured]** counted or run, **[calc]** arithmetic on constants from the code, **[est]** judgement.

## 0. Verdict

| | |
|---|---|
| Build it? | **Yes, but not as a race.** The library already has several racers, and a plain 4-player race is even hidden inside the captured code |
| Online form | **"Trail Crew": everybody secretly builds one thing into the same mountain bike trail, then everybody has to ride it. Four runs, and the trail gets worse every time** |
| Fun | **7 of 10** expected [est]: 8 if the traps can be read at speed, 5 to 6 with the fallback "Big Descent", 5 as a plain race |
| Players | 2 to 8, bots fill to 5. Up to 12 fits the network budget [calc], raise the capacity only after a test with 12 |
| Approach | Patch the original client: keep track, physics, world and picture. New shell, rules, network, traps and rider |
| Effort | About **3.5 h elapsed for three agents in parallel**, about 10 agent-hours, range 2.5 to 5 [est], basis in section 12 |
| Tonight? | Not in full. The cut version in section 12 needs about 2 h [est], so a start at 05:10 ends after the 06:50 build limit |
| Main blocker | The third-person rider model `models/pilote.bin` was never captured. It has to be built (section 10) |

## 1. What the game is

First-person downhill mountain biking. You see your gloves on the handlebar, a real trail through forest or desert, and spectators with flags. Steer with the arrows, brake, sprint out of the saddle, hold Space to crouch and release to jump. Six courses of 2.0 to 2.8 km [calc], one run takes about 2.5 to 4 minutes, the goal is a time worth three flowers.

Why it is enjoyable:
- **The bike feels right.** Suspension, grip, banked turns, pumping over bumps, a charged jump. Physics runs at 240 steps per second [read].
- **It looks expensive.** Dense forest, evening light, light shafts, motion blur, mud on the lens. Well above a normal browser party game.
- **Kind rules.** The bike follows the trail partly by itself, a crash costs only 1.45 s.
- Tricks in a chain give breath back for sprinting.

What it lacks for friends: nobody can do anything to anybody. The hidden 4-player mode has a soft body push and nothing else.

## 2. Files [measured]

40 files, 3.19 MB in total. 29 of them are art and fonts (1.98 MB), the rest is code.

| Part | Content |
|---|---|
| `assets/moteur-…js` 1.05 MB | three.js r180 (line 1 to about 24,440) and the game itself after that |
| `assets/ouvrier-…js` 129 KB | Web worker: builds the mountain, forest and terrain meshes |
| `assets/jeu-…js` 78 KB | Constants, six courses as plain data, HUD, file loader |
| `assets/plusieurs-…js`, `rivaux-…js`, `equipes-…js` | The original's own online mode (WebSocket), drawing of other riders, 4 team colours |
| `models/` | `cockpit.bin` (front of the bike, gloves, sleeves; 79k triangles), `nature.bin` (15 plants and rocks), `public.bin` (4 spectators) |
| `textures/petit`, `ciels` | 19 WebP textures, one evening sky with its gain map |
| Audio files | **None.** Every sound is synthesised in code |

Not captured although the original asks for them: `models/pilote.bin`, the noon, fog and rain skies, the medium and large textures. All six courses therefore use the evening sky with their own light settings.

Finished package [est]: about 35 files and 4 MB. Far below both limits.

## 3. Code map

### 3a. Simulation: no DOM, no three.js, runs without a picture [read]

| Symbol | Where | What |
|---|---|---|
| `pt` | `jeu` | All bike constants (grip 1.1, jump `detente [1.5, 3.2, 0.9]`, charge 0.55 s, sprint, breath) |
| `je` | `jeu` | Four assist levels. Fields: `main` steering, `suivi` follows the trail, `freinage` auto brake, `bord` edge help, `choc` and `arbre` crash limits in m/s |
| `Ve Te Se Pe Ae ke` | `jeu` | Courses morzine, whistler, fortwilliam, andorre, valdisole, moab as rows `[heading, metres, {rayon, releve, saut, table, bosses, marche, pierres, racines, large, foret, fete}]` |
| `yx` | `moteur` 24559 | **Track.** Centre line every 0.5 m. `situer(x,z)` gives `{s, lat, dist}`, `point(s, lat)`, `hauteur(x,z)`, `normale`. Private `#c` adds small bumps from a 2 m grid (`cases`), `ajouterBosses` fills it |
| `_x` | `moteur` 24501 | **Obstacles** in 4 m cells: `{x, z, y, h, r, matiere, mou}`. You are above one as soon as `y > ground + h - 0.12`, so jumping over things already works |
| `wf` | `moteur` 25115 | **Bike and player state.** `poser(s, v, lat)`, `avancer(dt, input)`, `tomberDe`, `secours`, `vitesseSure`, `vider()` returns events. Input `{tourner, pedale, frein, elan, sprint}` |
| `ny` | `moteur` 31980 | Trick scoring |

- **Seed:** there is no world seed parameter. The world follows from the section rows, integer hashes and a noise table started from the constant **20261** (`jeu` 1833 and a second copy at `ouvrier` line 5). New trail = new rows. New mountain = change both constants.
- The only `Math.random` in the simulation is the side you fall to (`tomberDe`, 25564).

### 3b. Picture, loop, input, restart

| Symbol | Where | What |
|---|---|---|
| `qf` | 33109 | **Main loop** (requestAnimationFrame) |
| `Wf(dt)` | 32934 | **Simulation step** including countdown and finish |
| `Ml` | 33026 | **Render** one frame |
| `Ha(course)` | 32690 | **Start and restart.** Accepts `{place, depart, grille, heure(), image(), aide(), fini(), quitter()}`, the original's own online seam |
| `fy(place)` | 32528 | Opens a world: disposes the old one, talks to the worker, waits for the first 420 m |
| `ry`, `ay` | 32166, 32189 | **Input**: keyboard and gamepad, touch |
| `wy` | 33006 | Fly-over camera 3.4 m above the trail. Ready-made for the build phase |
| `Ax`, `Rx`, `x_`, `M_`, `A_` | 25652, 25702, 28525, 29119, 29310 | Terrain, ground shader, forest, grass, decor |
| `D_`, `N_` | 29829, 29969 | Sky and light, post stack |
| `q_`, `K_`, `Q_`, `ey` | 30683, 30936, 31122, 31520 | Cockpit with arms, head camera, particles, sound synthesiser |
| `yy` | 32874 | Turns bike events into sound, mud and shake |
| `Ry`, `Ar` | 33123, 33142 | Automatic resolution. Touch devices: at most 1 megapixel, no AO, no shafts |
| Rider drawing | `rivaux` `O`, `xt` | `recevoir(packet)`, `avancer` (moves others forward to "now" along the trail), body contact `frotter` (484) |
| World worker | `ouvrier` 4853 | `onmessage {lieu, id}`, answers `lieu`, `plan`, then one `morceau` per terrain piece |

### 3c. Names for lifting the code out of the bundle

Found by scanning `type` strings and constant values (`W/tools/idents.mjs`), not yet proven by running.

- Math: `A` Vector3, `Ee` Vector2, `st` Vector4, `vn` Quaternion, `un` Euler, `Be` Matrix4, `He` Color, `xn` Sphere, `_i` Box3
- Objects: `Rt` Object3D, `en` Group, `Rr` Scene, `ot` Mesh, `Fa` InstancedMesh, `Na` Camera, `Zt` PerspectiveCamera, `_f` DirectionalLight, `gx` WebGLRenderer, `Rn` WebGLRenderTarget, `Ic` PMREMGenerator, `Px` GLTFLoader
- Geometry: `Bt` BufferGeometry, `Ca` InstancedBufferGeometry, `Pt` BufferAttribute, `ht` Float32, `il` Uint16, `cn` InstancedBufferAttribute, `Gn` Plane, `ts` Box, `ws` Cylinder, `Oa` Icosahedron, `Ra` Tube, `Lc` CatmullRomCurve3
- Materials and textures: `ln` Standard, `Vn` Physical, `Ii` Basic, `gf` Depth, `Ln` ShaderMaterial, `It` Texture, `ff` CanvasTexture, `rl` DataTexture, `ll` DepthTexture
- Constants: `Vt` DoubleSide, `Hn` RepeatWrapping, `di` ClampToEdge, `Wt` LinearFilter, `Oi` HalfFloat, `wn` Float, `Dn` UnsignedByte, `es` UnsignedInt, `Ft` SRGB, `Yt` LinearSRGB, `hi` NoColorSpace, `el` DynamicDraw, `Bh` PCFSoftShadowMap, `$h` RGBADepthPacking, `Wo` CustomBlending, `qo` One, `gr` OneMinusSrcAlpha, `br` EquirectangularReflection
- Helpers from `jeu`: `Ze` constants, `Zf` levels, `qc` courses, `je` clamp (inside `moteur`), `Pe` smoothstep, `lt` damp, `Qf` lerp, `rn` fbm, `sn` perlin, `_e` hash, `zn` settings, `Rs` yield

The installed three is also 0.180, so there is no version mix.

### 3d. Three rules for everything new in the picture [read]

1. **Alpha is a mask, not transparency.** Pixels with alpha below 0.5 skip temporal smoothing and motion blur, and dust is never drawn over them. Own bike, riders, cow, swinging log, boulder: write alpha 0. Fixed traps and signs: alpha 1. No blended sprites in the world.
2. **Name tags go into HTML**, as the original did, not into the 3D scene.
3. The shadow map is only redrawn when the camera has moved far enough. Moving things need the soft blob shadow that `rivaux` uses.

## 4. Which online form?

| Form | Fun [est] | Why |
|---|---|---|
| Same course with ghosts | 3 | Parallel solo play |
| Original 4-player race | 5 | Works, but the best rider wins every time and nothing funny happens |
| Race with elbows and slipstream ("Big Descent") | 5 to 6 | Good fallback, close to other racers in the library |
| Chase, storm, sabotage by the eliminated | 6 to 7 | Taken by `minus-34`, `galop`, `relic-runner` |
| **Build the trail, then ride it** | **7, up to 8** | Not found in any other design here. Beginners can win by building. It escalates by itself. One short trail per match means one loading time |

Why it fits this code so well: bumps and obstacles live in two small lookup tables, so a trap can be added while the game runs, without rebuilding terrain.

## 5. Trail Crew on one page

**In one sentence:** build something nasty, survive everybody else's.

**A match** is four runs on one trail of about 500 m. One run takes about 77 s, a match about 5 min [calc, 500 m at 11 m/s].

1. **Build, 15 s (12 s from run 2).** A drone camera floats over the trail. You get three cards, pick one, slide it along the trail, choose left, middle or right, press Build. Everybody builds at the same time. In run 1 a card is already placed at a good spot, so doing nothing also works.
2. **Countdown, 3 s.** "6 new surprises on the trail." Nobody is told where.
3. **Ride, 40 to 60 s.** Mass start. A crash costs about 3 s and nobody is out. The gate closes 12 s after the first rider reaches the finish (never before 35 s, never after 75 s).
4. **Scores, 5 s.** Who fell into whose trap, then straight to building.

**The first minute:** at about 20 s you ride into the first thing a friend built, and the feed says "Mia's cow got Tom".

**What friends do to each other**
- Traps with the owner's colour and face on a warning sign 25 m ahead. **Your own trap can get you too.**
- **Elbow** to the left or right. On the ground it moves a rider about 1.2 m, in the air far more.
- Body contact and mud thrown up by the rider in front (both exist in the original).
- **Combinations:** the wind machine does almost nothing on the ground but carries you 2 m in the air, so it belongs behind somebody else's ramp.

**Escalation:** 5 to 8 traps in run 1, 20 at the end. Above 20 the oldest collapses in a cloud of dust. If nobody crashed in a run ("Too easy!"), everybody builds two next time. The last run counts double.

**Comebacks:** the start grid is in reverse order of the score. The last-placed rider may choose a **big card** (boulder, herd). The original's help for riders 8 to 45 m behind stays on at 60%.

**Points**

| | |
|---|---|
| Finish 1st, 2nd, 3rd, later | 5, 4, 3, 2 |
| Run without a crash | +2 |
| Somebody else crashes because of your trap | +2 each, at most +6 per run |
| Your elbow leads to a crash within 2.5 s | +1 |

So the fastest rider gets about 7 in a run and a good builder up to 8 [calc].

**Nobody waits:** the winner waits at most 12 s. Late joiners follow the leader with the drone and build in the next run, at most about a minute later.

**Reason for a rematch:** awards (Architect, Crash Test Dummy, Clean Line, Dirty Elbows), the champion wears a golden helmet in the next match, and the last-placed rider picks the next trail.

**Alone:** the same match with four bots, plus "Play with friends".

**Second mode, also the fallback: "Big Descent".** One of the full 2.0 to 2.8 km mountains, one run of 3 to 4.5 min, everybody places two traps before the start, mass start with elbows. Later ideas: tandem (one steers, one jumps), keep-away with a wheel of cheese.

**Look and tone:** keep the original's fonts (Limelight, Josefin Sans) and colours: fir `#2c6a57`, paper `#fbf0d9`, honey `#f4b858`, coral `#ea6f55`, ink `#16332f`. Replace blood on the lens with mud. All text in English. Invent trail names, because the originals are real places.

## 6. Start numbers

### 6a. Six trails cut out of the original tables [calc]

Rows are zero-based. Raise `large` to at least 1.1 everywhere, which makes the trail about 4.5 m wide instead of 2.3 m.

| Trail (working name) | Source rows | Length | Character |
|---|---|---|---|
| Cedar Loops (first trail) | whistler 1 to 6 | 509 m | 2 jumps, bump line, hairpin, 3 banked turns |
| Dry Canyon | moab 12 to 17 | 487 m | rocks, 1.1 m drop, hairpin, big jump, bump line |
| Red Moon | andorre 11 to 16 | 514 m | 2 jumps, rocks, roots, hairpin, moonlight |
| Evening Pass | morzine 21 to 26 | 496 m | jump, bump line, small drop, no hairpin |
| Rain Moor | fortwilliam 16 to 20 | 509 m | 2 hairpins, then the two biggest jumps |
| Root Cellar | valdisole 7 to 14 | 510 m | roots everywhere, 7 turns |

### 6b. Movement

- One assist level for everybody, "party": `main 0.6, suivi 0.72, freinage 0.7, bord 0.55, choc 13, arbre 6.5` [est]. Do not use the easiest original level: its full edge help makes it nearly impossible to push somebody off the trail.
- Moving 1.5 m sideways at 12 m/s takes about 1.1 s, or 13 m [calc]. A trap must therefore be readable at least 25 m ahead.
- Jump [calc]: half charge (0.28 s) reaches 0.55 m, full charge (0.55 s) 1.13 m and 0.96 s in the air. **A tap clears a log, only a full charge clears a hay wall.** The full jump is over a 0.8 m obstacle for 0.6 s, which is 7 m of trail at 12 m/s, so it is forgiving.
- Elbow: 5 m/s sideways on the ground (1.2 m), 3 m/s in the air (1.5 m in half a second), 2.5 s cooldown, reach 1.8 m along and 1.7 m across. No elbow against somebody who respawned less than 2 s ago.
- Start grid: three per row at -1.4, 0, +1.4 m, rows 3.2 m apart. Twelve riders fit into the existing 16 m run-in.

### 6c. Traps

| Trap | What it does | How you survive | Hook | Start numbers |
|---|---|---|---|---|
| Log | Crash or hard bounce | Short jump | obstacle row | full width, h 0.45 |
| Hay wall | Bounce, crash above about 31 km/h | Use the gap or a full jump | obstacles, `mousse` | h 0.8, gap 1.4 m |
| Ramp | Throws you | Steer around it, or enjoy it | bump, new kind 3 | 3.2 m long, 1.7 wide, 0.75 high |
| Mud | Slow and slippery, dirt on the lens | Other side, or jump | zone | 5 m, 60% of the width, grip x 0.45, 12 to 10 m/s |
| Boost planks | Too fast for the next turn | Steer around, or brake after | zone | 4 m, 12 to 16 m/s |
| Trampoline | 2.1 m high, 1.3 s in the air | Steer around it | zone | r 0.8, upwards 6.5 m/s |
| Wind machine | Pushes you while you are in the air | Stay on the ground | zone | 12 m long, 5 m/s2 |
| Cow | Walks across the trail | Pass behind her | moving obstacle | +-1.3 m in 5 s, r 0.55 |
| Swinging log | Hits you from the side | Timing | moving obstacle | +-1.8 m in 3.2 s, r 0.35 |
| Rope | Knocks you off if you sit upright | Hold jump = crouch, do not release | crossing check | 1.15 m high |
| **Boulder** (big card) | Rolls across the trail | Watch and listen | moving obstacle | r 0.7, 5 m/s, every 5 s |
| **Herd** (big card) | Three cows | Good luck | moving obstacle | three phases |

**Placement rules, checked by the host:** not in the first 25 m or last 15 m, not on an original take-off (9 m before to 2 m after `sauts.s`), 12 m between traps, 18 m after anything that covers the full width. An occupied spot is not refused, the trap moves to the nearest free one. Every trap leaves a gap or can be jumped, so a rideable line always exists.

### 6d. Bots

Same bike class, input from a small driver: steer towards the trap's safe line, brake with `vitesseSure`, charge the jump about 0.65 s before a log. Each trap definition has a function `line(time)` that returns the safe lateral position or "jump". A bot notices a trap with a probability of 0.55 to 0.9 depending on its skill. Bots build too.

## 7. Net model

**Principle:** every browser simulates only its own bike at full rate, so steering never lags. The host owns everything that is worth points.

| What | Who decides | How it travels |
|---|---|---|
| Own bike | Own browser | Pose as input, up to 15 per second. The host checks it with `createMoveGuard({ axes: ['s'], maxSpeed: 30 })`. Top speed is 24.5 m/s [calc] |
| Bots | Host | Part of the snapshot |
| Other riders on screen | Everybody | Snapshot 15 per second, then moved forward to "now" in trail coordinates, as `O.avancer` in `rivaux` does. Limit 0.35 s |
| Traps | Host | `place` as an action. Hidden from the others until the countdown, then a row in `shared` |
| Cow, log, boulder | Nobody | Position is a function of `net.hostTime()`. Nothing to send |
| Crash | Own browser, host checks | Action `fell {trap, by, s}`. Valid if the trap exists and the last pose is within 15 m. Reporting only hurts the reporter |
| Finish | Host | Action `finish {t}`, accepted if the time is at most 0.4 s old and the pose fits |
| Elbow | Host | `press('elbow')`, host picks the target from current poses, broadcast `{from, to, v}`, the victim's browser applies the push |
| Body contact | Both browsers | Each pushes itself away, formula from `frotter` |
| Phases, points | Host | `shared` and checkpoint |

**Numbers**
- One pose is 19 characters, an input message 45 bytes [measured with `pack.js`].
- Snapshot including acknowledgements: 196 bytes for 4 riders, 351 for 8, **505 for 12** [measured with sample data]. The limit is 1,700.
- `shared` with 20 traps, 12 scores and a lobby: about 1.6 KB [measured with sample data]. The limit is 7 KB. The same data is the checkpoint (limit 7.9 KB).
- Guest rate: 15 per second with 4 players, 14 with 8, 9 with 12 [calc from `net.js`].
- A guest's pose is about 150 to 170 ms old when another guest sees it, assuming 40 ms per hop [calc]. That is 2 m at 12 m/s, but moving it forward leaves about 0.1 m of error even under full braking. That is good enough for elbows. **The pose must carry its own time**, otherwise this does not work.

**Edge cases:** late join gets `shared` and the drone view. When the host drops, riding stops with "Waiting for the host". After "Make host" or a host reload, the current run restarts with its countdown, traps and points stay. A player who loses the connection rolls on without control and returns at the next respawn point.

## 8. What changes in the original code

**Simulation, about ten small patches**
1. `yx` and its twin `D0` in the worker (`ouvrier` 3482) take a definition object instead of a place name. The worker message becomes `{def, id}`. **Both sides must receive the same object**, or the picture and the physics disagree.
2. `yx.#c`: new kind 3, a ramp with direction, length, width and height. Public `addBump` and `removeBump`.
3. `_x`: `add`, `remove`, and a short list `moving` that is checked next to the 4 m cells.
4. `wf.#t`: a `zone {grip, roll, push, boost}` that is looked up once per frame. It enters the lines for rolling resistance, grip and acceleration.
5. `wf`: `shove(v)`, the same two lines as in `frotter`.
6. Events `choc` already carry the obstacle `o`. Give trap obstacles `o.trap`, then the culprit is known. For ramp, trampoline, wind, planks and mud: the last trap touched within 3 s before a crash.
7. `tomberDe`: pass in the random side, so tests repeat exactly.

**Shell for ONVO**
- Worker: load the code as text and start it from a blob.
- `et` (file loader) adds `?v=` and uses AbortController. Replace it with `assets.js`.
- Remove: WebSocket client, leaderboard, share code, clipboard, `location`, history, `localStorage`.
- Replace: HUD, menus and all French text (`Xe` in `jeu`) with `stage.js`. Input with `input.js`. The loop `qf` with our own frame function.
- Terrain start rule `s < 420` covers almost the whole short trail. Lower it to about 200 if loading feels long.

## 9. Contract (`src/contract.js`, written first, then frozen)

```js
import { struct, uint, range, angle, list } from '../../../shared/pack.js';
export const RUNS = 4, MAX_TRAPS = 20, GATE_MS = 12000, BUILD_MS = [15000, 12000];
export const PHASES = ['load', 'build', 'count', 'ride', 'score'];
export const FLAG = { ground: 1, down: 2, brake: 4, sprint: 8, pedal: 16, crouch: 32, safe: 64 };
export const Pose = struct({
  t: uint(16),                       // host time in ms, modulo 65536
  s: range(0, 655, 0.005), lat: range(-10, 10, 0.01), h: range(0, 10, 0.02),
  v: range(0, 31, 0.125), vl: range(-7.9, 7.9, 0.125), vy: range(-15.9, 15.9, 0.125),
  heading: angle(8), pitch: range(-1.5, 1.5, 0.025), lean: range(-1.5, 1.5, 0.025), bar: range(-0.6, 0.6, 0.04),
  flags: uint(7), crank: uint(5),
});
export const Riders = list(struct({ i: uint(4), pose: Pose }), 12);
// Trap in shared:  [id, type, s*10, lat*10, owner index, run]
// Actions:  place {card, s, lane} -> {id, s, lat}   ready {}   fell {trap, by, s}   finish {t}
// Press:    elbow {side: -1 | 0 | 1}                (0 = the closer side, used by touch)
// Events:   elbow {from, to, v}   feed {kind, who, by, trap}
```

Module interfaces:
- `createRide({ trail, traps, level })` gives `{ bike, step(dt, input, hostTime), events() }`. Simulation only, also used by bots and tests.
- `createView({ canvas, trail, quality })` gives `{ ready, setTraps(rows), setRiders(rows), setCamera('ride' | 'drone' | 'follow', target), frame(dt, bike, hostTime), dispose() }`.
- `createRules(ctx)` gives `{ step, action, press, shared, checkpoint, restore }`. No track needed, only poses.

## 10. The missing rider

What the original drawing code expects [read]:
- Metres, y up, **front is -z** (our library uses +z). Origin on the ground between the wheels. Wheelbase 1.24, wheel radius 0.37, bottom bracket at (0, 0.345, 0), cranks 0.165, head angle 63.5 degrees.
- Rest pose is the riding pose: hips near (0, 1.065, 0.333), neck about 0.47 m further up and forward. Elbows and knees slightly bent, because the code reads the bending direction from the rest pose.
- Node names. Body, directly below `os`: `bassin`, `buste`, `tete`, and with `_g` (left, -x) and `_d` (right): `bras`, `avant`, `main`, `cuisse`, `mollet`, `pied`. Bike: `direction`, `roue_av`, `roue_ar`, `pedalier`, `pedale_g`, `pedale_d`.
- The original is one skinned mesh. Rigid parts below the same nodes should also work, because the code only moves nodes by name [read, not tried]. That is much easier to build.
- Vertex colour: red = ambient occlusion, green x 16 = colour zone. Zones, partly inferred from roughness: 1 jersey, 2 stripes, 3 trousers, 4 and 5 gloves and shoes, 6 and 7 helmet, 8 goggles, 9 and 10 frame, 11 tyres, 12 metal, 0 and 13 black parts. Name and number are printed on the back by the shader.

Plan: Blender script with rounded parts, at most 8,000 triangles, plus a far version of about 2,000. Fork, handlebar and front wheel can be taken from `cockpit.bin`. **Until it is ready, a stand-in made of capsules and rings in code with the same node names**, so nobody waits for Blender.

## 11. Work packages (no shared files)

**Step 0, about 15 min, all three at once:** A writes `src/contract.js`. B writes `tools/lift.mjs`, which cuts the line ranges out of the beautified files and puts the import table from 3c in front. C copies the shared example and gets a lobby running.

**A: simulation and rules** (no DOM, everything runs in Node)
- `src/sim/{noise, track, obstacles, bike, tune}.js` lifted and patched, `src/sim/{trails, traps, ride, driver}.js`, `src/rules/{match, placement, score, awards}.js`
- `test/sim.test.mjs`, `test/rules.test.mjs`
- **Done when** a bot finishes all six trails without traps in under 65 s, and in 100 random games with 20 legal traps per trail no trail becomes impassable. A full match with 5 bots runs through in Node.

**B: world, rider, camera**
- `tools/lift.mjs`, `src/world/{engine, worker, world, post, cockpit, camera, particles, rider, traps, signs, shadows}.js`, `art/blender/{rider, traps}.py`, `art/export/`, `art/cover.jpg`
- **Done when** a short trail loads in the real player through the blob worker, all 12 traps and their signs are recognisable in still pictures from 25 m, and the rider looks right while riding, jumping and falling.

**C: online and interface**
- `src/main.js`, `src/net/{game, poses}.js`, `src/ui/{hud, build, results, strings}.js`, `src/style.css`, `src/input.js`, `src/audio.js` (lifted `ey` plus shared music), `build.mjs`, `onvo.json`, `package.json`, `README.md`, `docs/`, `test/net.test.mjs` (fake room), `test/online.mjs`
- **Done when** two browsers play a match to the end and press rematch, a third joins late, "Make host" and a short host drop work, and a phone page can build and ride by touch alone.

Touch: left thumb steers, right thumb has jump (large), elbow and sprint. The bike pedals by itself on touch, as in the original. Keyboard: arrows or WASD, Space, Shift, Q and E for elbows, R back to the trail.

## 12. Order, gates, time

| After | Gate |
|---|---|
| 60 min | **G1:** the lifted world draws a short trail in the real player, and the bike rides on it without errors |
| 90 min | **G2, the important one:** two browsers, stand-in riders, log, cow and ramp with signs. Pictures from 40, 25 and 12 m. Can you see what it is and which side is free? **If not after one round of larger props and signs: switch to "Big Descent"** |
| 2.5 h | **G3:** full match with bots, results, rematch, phone layout |
| 3.5 h | **G4:** all traps, six trails, sound, cover, balance |

**Basis for 3.5 h [est].** About 4,900 new lines. The original parts (roughly 11,000 lines) are moved by a script, not rewritten. An agent writes 1,000 tokens in about 7 s, so even with several passes writing stays under half an hour per package. The rest is waiting: about 25 to 30 browser runs each for B and C, about 10 Blender runs, 2 to 3 min each with queue. The loading time of this heavy world in the test browser is not known and is the largest uncertainty.

**Cut version, about 2 h [est]:** Trail Crew only, two trails (Cedar Loops, Dry Canyon), six traps (log, hay wall, ramp, mud, cow, planks), stand-in rider polished in code, first person only, capacity 8.

**Fallback "Big Descent", about 2.5 h [est]:** full mountains through the existing seam `Ha(course)`, elbows, two traps per rider placed before the start. Uses the same net model, rider and traps, so nothing done before G2 is wasted.

## 13. Risks

| # | Risk | How bad | Answer |
|---|---|---|---|
| 1 | **Traps are not readable from the saddle.** Low camera, motion blur, 40 km/h | Decides the fun | G2 before anything is polished. Props at least 1 m tall or in strong colours, signs 25 m ahead, less motion blur than the original |
| 2 | **Rider model missing** | Certain, medium effort | Stand-in from minute one, Blender in parallel |
| 3 | **Phones.** 4x antialiasing in half float, forest, many passes | High, not measured | The original has a light profile for touch devices. Fewer riders in full detail, short trail |
| 4 | Loading time | Medium, not measured | 500 m instead of 2 km. Build the next trail during the results |
| 5 | Lifting code from a minified bundle | Medium. One wrong name breaks the start | Import table in 3c, load in small steps, G1 |
| 6 | Too hard for beginners, or 20 traps are simply annoying | Medium | Party level, a crash costs 3 s, the cap is one number |
| 7 | Building feels slow or confusing | Medium | A useful default is always placed, only two decisions, 12 s |
| 8 | Motion sickness in first person | Some players | The original has switches for head movement and blur. Respect reduced motion |
| 9 | Crowding with 9 to 12 riders | Medium | Capacity 8 first |
| 10 | **Rights.** The page says "Créé par freudix.games". three.js and fflate carry MIT notices, there is no licence text for the game itself | Can stop publication | The brief allows reuse for this job. Keep the credit. The owner decides before publishing |

## 14. Checked and not checked

- **Done:** read all game modules, counted files and sizes, looked at the screenshot, listed the nodes and triangles of the three models, calculated course lengths, jumps, elbows, wind and timing, measured the packed message sizes with the shared `pack.js`. Searched the designs in `online/games` and the wave 2 notes for a "build, then ride" game: none found.
- **Not done:** the game was never started here, neither in a browser nor in Node. Frame rate, loading time, cost of a bot's physics, the import table and the feel of every trap are unproven. No player has tried this mechanic. The original with its real rider model was not available for comparison.
