# minus-34 ("−34° Endless Rally"): study for an online version

Read-only study, 25 Dec 2026. The game was not run: no browser, no build, no tests. Small scripts split the file for reading and measured the Too Close car models. "Calculated" means by hand, "unknown" still has to be checked.

**Verdict.** Worth doing. Working title **WHITEOUT −34°**. A blizzard chases friends down one icy forest road at night. It swallows whoever is last. Whoever it swallows comes back as a snow plough with orange beacons and hunts the rest. Approach: patch the original client. Fun estimate 7 of 10. Work estimate about 4 hours for three agents in parallel (section 7).

Line numbers are lines of `S/ref/games/games/minus-34/index.html`. A reading copy with the large data strings cut out is `S/work/wave2/minus-34/app.js` (its line + 46642 = index.html line).

---

## 1. What the game is

First-person night drive from inside an old rear-wheel-drive saloon on a snowy forest road. Two solo modes: Endless Rally (as far as you can) and Sprint (2.5 km against the clock). There are no other cars, no bots and no exterior car model.

Why it is enjoyable:
- The slides. A hand-written 4-wheel model on snow with handbrake turns, lift-off slides and catches that feel earned.
- The cockpit. Gloved hands, gear changes, three working mirrors, wipers, snow sticking to the glass.
- The mood. Lamps glowing in fog, headlights on snow, a synthesized straight-six.

Facts:
- 2 files, 9.4 MB. One `index.html` holds everything (65,023 lines), plus a 74-byte launcher.
- three.js r187 with custom shaders, WebGL2. App code is about 18,400 readable lines with original names, but all inside **one closure**, `mountDrive`.
- 6.1 MB of the file is base64 inside the app code, mostly raw wiper, impact and engine sound. After compressing sound and removing the radio I expect 3 to 4 MB in total (calculated, not built).

### The best part is hidden 30 km into the run
The endless road has three authored zones, chosen only by distance. `newCar(metres)` starts anywhere, and the game itself uses that after a crash. So we get three maps without new art:

| Zone | Distance | What is there |
|---|---|---|
| Forest | 0 to 20 km | narrow road, trees from 7 m off the centre, a lamp about every 42 m |
| White plain | 30.3 to 48 km | no trees, 65 m of open snow on both sides, lamps get rarer and then red |
| The wave | 48.3 to 63 km | the road ahead bends up into a wall (a vertex-shader effect, physics stays flat), trees return at 48.8 km, own sound layer |

Off the road a normal car bogs down at roughly 20 km/h (calculated from the drag terms in `stepCar`). A plough without that drag could race beside the road across the plain.

---

## 2. Code map

### Start, loop, restart
| What | Symbol | Line |
|---|---|---|
| Entry. `launch = {fragment:'#rally=0123ABCD', record:false, hud:true}` skips the menu | `mountDrive(launch)` | 47363 |
| Seed (32 bit from the fragment, otherwise random) | `endless`, `rallySeed` | 51260, 51263 |
| Frame loop, fixed step 1/120 s. Clamps a frame to 0.083 s, so a hidden tab loses time | `animate` | 62599 |
| One simulation step | `stepSimulation` → `driveTick` | 62539, 62518 |
| Restart. Always starts at 0 m, needs a start parameter | `restart(toGrid)` | 61472 |
| Stream road, forest, posts around ONE position | `streamAround(s)` | 61338 |
| Input `{steer, digital, throttle, brake, handbrake, assist}` | `inputState` | 62431 |
| Full state snapshot | `takeSnapshot` | 62697 |

### World (the seed is all that has to be sent)
| What | Symbol | Line |
|---|---|---|
| Road generator, 720 m sectors, `x, profile, dist, station, bendsBetween, note` | `rally` | 51269 |
| Coordinates: road is `x = roadX(s)`, world `z = -s`, never loops | `roadX, roadSlope, roadLevel, trackDistance, roadStation` | 52000, 51990, 52067, 52076, 52184 |
| **Road width. Mesh, trees, lamps, markers and physics all ask this one function** | `outerWidening(s, side)` | 52092 |
| Zones: tree density, open snow, lamps, road curl | `lanternDensity, gladeWidth, lampFixture, lanternBend` | 52144, 52156, 53110, 51585 |
| Trees, seeded per 36 m block, ±6 blocks | `buildForest` / `fillBlock` | 48280 / 48755 |
| Snow surface, 48 m tiles, ±6 tiles. `surface(s, off)` also computes rows far away, slowly | `buildRoad` | 49370 |

### Car
| What | Symbol | Line |
|---|---|---|
| State: `s, x, body, u, v, yawRate, delta, gear, sprayL/R, crashing, wakeAge, ...` | `newCar(metres)` | 52285 |
| Physics step, pure maths | `stepCar(c, input, h)` | 52610 |
| Tree collision by impulse, car box 1.41 × 4.29 m | `advanceBody` | 52433 |
| Recovery after a crash. Only from 10 km on, must always be on online | `rallyProtection`, `returnToRoad` | 52282, 52595 |
| Lamp and wire posts that fall and go dark. Record `{s,dx,ds,sx,ss,skidTime,angle,base,age,duration}` by id `l:n` / `u:n` | `poleImpacts`, `knock` | 53784, 53836 |

### Picture and sound
| What | Symbol | Line |
|---|---|---|
| Lights and fog shader. One headlight pair, 6 lamps | `WORLD_LIGHT`, `lightUniforms` | 51699, 51841 |
| Lamp list `Vector4(x, y, z, kind)`. Kind 0 cold white, 1 amber, 2 rose, 3 to 12 red | `allLamps`, `updateScene` | 51964, 59091 |
| Camera. Flag `peek` hides the cockpit, basis for an outside camera | `cameraPose`, `renderDriveFrame` | 59037, 59142 |
| Snow plumes from any car state | `winterParticles` / `updSnow.step(st)` | 57914 |
| Snow on the glass (`scatter` is private), wiper | `makeGlassSnow`, `scatter`, `wipeNow` | 54801, 54847, 54997 |
| Red words hanging in the fog, with a player name | `createLanternWords` | 58396 |
| Map of the next 240 m (Sprint only today) | `createSprintGuide` | 61063 |
| Engine sound worklet, built from `fn.toString()` | `makeStraightSix`, `inCarAudio` | 59423, 59783 |
| Hit sounds: `marker`, `pole`, `tree` | `registerImpact` | 59342 |

### Can it simulate without drawing?
Yes, from reading. `stepCar` and `rally` touch no DOM and no three.js, and `stepCar` already checks `typeof roadSurface` and `typeof poleImpacts` and falls back to a simple surface. Trees need the small `treeProfiles` table. It comes from a seeded random sequence that also paints textures, so export it once.

### Remove or replace
- **Real brands:** steering-wheel badge (49981, 50218 to 50277), "BMW E34" caption and aria labels (1874, 1891, 2309), Pioneer radio (`buildRadio` 50643, player 63842 to 65021), page title (9, 2265).
- **Systems:** leaderboard, driver profile, movie export, radio, flags, language menu, links to the author's profile (keep the credit in `CREDITS.md`).
- The driving code still calls them. Stub `window.pioneer` (`open, focus, playing, playback, mix, linkLevel, bind, attach, stopEntry`), `onlineBoard` (`enabled:false`), `driverBook` (`name:''`), `movie` (`active:false, blocked:false, step, stop, modeChanged`), and leave `rankedRun` null.
- `localStorage`, `history.replaceState`, `location.reload`, `window.prompt`. Default text is Russian, switch to English.

---

## 3. Online design

**Players** 2 to 12, best 4 to 8. Bots fill up to 6 cars. **Match** 3 rounds, one per zone, about 12 minutes. A single round is a lobby option.

| Round | Start | Length | Character |
|---|---|---|---|
| Forest | 11 to 15 km, picked by seed | 4.2 km | tight, bumping, lamp posts |
| White plain | 29.4 km | 4.2 km | the trees end after 900 m and ploughs overtake across the open snow |
| The wave | 47.4 km | 4.2 km | the road curls up, friends ahead drive up the wall, red lamps |

4.2 km at an average 75 km/h is about 3:20.

**The one rule: do not be last.** The storm follows the last survivor and closes in. The HUD shows its distance in metres. When it reaches you, you are taken. Then it drops back and closes in on the next one.
- Timing: the first catch comes no later than 0:45 and the last at about 3:00, spaced so that about a quarter of the cars can reach the shelter. That is one every 45 s with 6 cars and one every 17 s with 12. A catch by a plough resets the timer.
- Top speed of the storm is 105 km/h, so a really clean run can hold it off.
- Within 70 m the view shrinks to about 50 m, frost grows on the glass and the wind roars.

**Taken: you become a plough.** Eyes close, 2.5 s, you wake at the storm front in a heavy plough with orange beacons.
- Four-wheel drive and chains, 2.2 times the mass, almost no drag in deep snow, limiter at 118 km/h. More engine power would not help: up to about 85 km/h grip is the limit (calculated).
- **Ram:** 1.2 s push, 7 s cooldown. Hitting a survivor at 18 km/h or more closing speed takes them. Slower contact only shoves.
- **Ambush:** hold brake while your eyes are closed and you wake 240 m ahead of the leader, facing the pack, lights off until 110 m. Once every 45 s. This keeps the leader honest.
- A plough that falls behind the storm is lifted back to its front.

**What survivors do to each other**
- **Slush:** slide or pull the handbrake in front of somebody and their windscreen is covered until they wipe (1.46 s stroke). Switch off the automatic wipe for these hits.
- **Lights out:** knock down a lamp post and that stretch goes dark for everybody behind.
- **Shove** a rival into the bank, or tuck in behind for a small speed gain. The leader breaks fresh snow and is slightly slower.
- **Fog words:** pick one of 8 preset lines. It hangs over the road where you were, in red, for the drivers behind. The game uses the same words: "IT TOOK MIA", "SHELTER 800 M". No free text.

**Finish.** A lit shelter. The first car in starts a 10 s door timer. Whoever is outside when it shuts is taken. If nobody makes it, the ploughs win.

**Points.** In the shelter 4, plus 3/2/1 for the first three. One per kilometre survived. Plough: 3 per catch, 1 for an assist, 2 each if nobody reaches the shelter. An early victim with two catches beats somebody who only survived halfway.

**First minute.** Three cars per row on a road widened by 1.4 m per side (`outerWidening`). Bumping and spray start with the green light. First plough by 0:45.

**Nobody waits.** Late joiners wake up as a plough. In the last 15 s they watch from a chase camera.

**Why a rematch.** New bends from a new seed, the lowest score starts in front, and awards: most lamps, slush king, longest slide, closest escape, best ambush.

**Easy to drive.** Steering help on. On phones the gas is automatic: steer, brake, wipe, ram. Edge arrows show cars within 12 m that the cockpit hides. `C` switches to a chase camera.

**After the core is excellent**
1. **Crew:** two people per car. The co-driver sits in the existing right-hand seat, is the only one who sees the road map, calls turns with five large buttons and throws snowballs at other cars. Halves the number of cars. Must work without voice: ONVO voice needs a room created by a Plus member.
2. **Thin ice:** 80-second sumo on a frozen lake that breaks from the rim. Needs a new arena and a good chase camera.

---

## 4. Net model

Each browser simulates its own car at 120 Hz. The host simulates bots and decides storm, roles, catches, doors and points.

**Pose, 12 bytes (16 characters)**

| Field | Bits | Field | Bits |
|---|---|---|---|
| distance from round start, 1.6 cm | 19 | steering angle | 5 |
| offset from centre, ±70 m | 12 | gas, brake, handbrake | 3 |
| heading relative to the road | 10 | spray left/right | 4 |
| forward speed | 9 | wiper, horn, beam, ram, crash, reverse | 6 |
| side speed | 8 | sample time | 12 |
| yaw rate | 8 | **total** | **96** |

- **Player to host:** `net.sendInput(pose)`, 7 to 15 per second, paced by `net.js`. With 12 players, 9 per second each plus the host's 15 makes 114 of the 120 messages a free room allows.
- **Host to all:** `snapshot()` 15 per second. 8 bytes for the storm, clock and doors plus 13 bytes per car: 164 bytes or about 220 characters with 12 cars. The limit is 1.7 KB.
- **Reliable:** `shared` for seed, zone, round, roles, scores and ids of fallen posts. `act` for `hit`, `post` (about 90 bytes), `say`, `ambush`. `ctx.broadcast` for `caught`, `doors`, `storm`.
- **No message needed:** slush. The spray bits are in the pose, so each client checks whether it sits in a rival's plume.

**Rivals** are drawn at "now", extrapolated in road coordinates from speed and yaw rate, with corrections blended over 0.2 s. Low grip helps: full grip is about 5.7 m/s², so an unexpected manoeuvre is off by 11 cm at 200 ms and 26 cm at 300 ms (calculated). I assume 60 ms per hop, not measured.

**Contact.** Each client treats a rival as three moving circles (radius 0.85 m) inside the existing tree test in `advanceBody`, with relative speed and mass ratio, and moves only its own car. The other client does its half. A catch counts only when the host confirms it: one side claims, and the host's own history has the cars within 3.5 m at that time (±150 ms).

**Checks on the host.** `createMoveGuard` with 48 m/s in road coordinates, offset within 66 m, claims rate-limited.

**Join, leave, hidden tab.** A late joiner needs `shared` and one snapshot. No input for 0.8 s hands that car to the bot driver, also for the host's own car. Checkpoint under 1 KB. A host who leaves pauses the room, `net.js` already handles that.

---

## 5. Work packages

One contract first, so that nobody waits. Write it into `docs/PLAN.md` before coding:

```js
// src/sim/world.js   createWorld({ seed, extraWidth }) -> { roadX, slope, level, tilt, station, metres, width, note, surfaceLite, trunksNear }
// src/sim/car.js     newCar(world, metres, offset)   stepCar(world, car, input, h, { role, rivals, draft })
// src/sim/rules.js   createMatch({ world, rng, options }) -> { step(dt, cars), act(seat, msg), view(), save(), load() }
// src/net/pose.js    packPose(car, t)   unpackPose(str)   predict(pose, now) -> { s, off, heading, u, v, yaw }
// src/client/drive.js mountDrive({ root, seed, startM, hooks }) -> { car, setRivals, setStorm, setRole, say, slush, setCamera, dispose }
```

### Agent A: simulation and rules (no DOM, no three.js)
**Files:** `src/sim/{world,trees,car,contact,bot,storm,rules,tuning}.js`, `test/*.test.mjs`
1. Lift `rally`, the road functions and `stepCar` with its helpers into modules, unchanged. Export `treeProfiles`.
2. Start at any metre and lane, recovery always on, blackout 2.2 s instead of 4, wake up in a free lane.
3. Roles: plough grip, front-wheel drive share, mass, snow drag.
4. Contact, storm, catches, doors, points, awards. `advanceBody` skips every test within 3 m of the centre line. Rivals must be tested there too, in small substeps.
5. Bots: aim 12 to 25 m ahead on the centre line, brake for the speed in `note(m)`, small mistakes, both roles. Use `surfaceLite` (one point), not `surface()`, which builds two whole 193-column rows per call when far away.

**Done when** the same seed gives the same road and posts as the original client, two half-contacts exchange similar momentum, 6 bots finish 100 rounds in Node with the first catch by 0:45, and rounds last 2 to 4 minutes.

### Agent B: car, world and sound
**Files:** `src/client/{drive,rivals,car-models,plough,storm-view,fog-words,camera,car-sound,quality}.js`, `src/client/original/**`, `art/**`
1. Fork `mountDrive`, stub the removed systems, remove brands, English text. Boot straight into 47.4 km and take the first screenshot. **Also measure frame time here.**
2. Rival cars. `too-close/assets/{hatch,wagon,pickup}-*.bin` and `wheel-*.bin` contain finished exterior cars, 1.8 m wide and about 4 m long, front towards −z like ours, axles at −1.36 / +1.32 m (ours 1.35 / 1.41). Loader: `too-close/game.js` 3358 to 3409. The small level in `plain-*.bin` is about 2,300 triangles per car. Remove the roof instruments, scale the off-road wheels, add snow on the roof, repaint. Draw with the recipe of `poleMat` (next to line 51963) and include `LANTERN_VERTEX`, or rivals will not follow the curl.
3. Rival lights without touching the shader: put headlights (kind 0), beacons (kind 1) and brake lights (kind 3 and up) into the lamp list, at most 2 of the 6 slots. In `updateShadows2` (47561) skip their shadow tile and set their matrix to zeros, otherwise every moving lamp redraws a 640 × 640 tile each frame.
4. Plough: pickup body plus a curved blade and light bar, built in code or Blender. In the cockpit the blade edge replaces the bonnet.
5. Storm: add a `storm` density to the exponent in all three copies of the fog formula (`transmittance` about 51746, `cacheFog` 51851, `emitter` 51892). Do not animate `fogLimit` below 100: lamp distances switch formula there and lamps would jump.
6. More lamps for the wave round, turning red towards the shelter. The original has only about one lamp in seven there (`lampFixture`, calculated at 51.6 km).
7. Slush (`scatter`), rival plumes (larger particle ring), fog words with new text, chase camera, rival engine and beacon sounds.

**Done when** screenshots of all three zones show rivals, plough, storm and shelter, and the measured frame time is written down for desktop and a phone-sized view.

### Agent C: online, interface, release
**Files:** `src/main.js`, `src/game.js`, `src/net/{pose,rival-buffer,claims}.js`, `src/ui/{hud,lobby,results,touch,text}.js`, `onvo.json`, `package.json`, `build.mjs`, `test/online.mjs`, `README.md`, `docs/`
1. Room, bots, options, countdown, roles, results and rematch on `net.js`, `lobby.js`, `stage.js`. Start with boxes instead of cars.
2. Pose packing, prediction, claims, hidden tab, late join, host change.
3. HUD: storm distance, survivors left, place, shelter distance, ram and ambush, edge arrows, next bend. No pause that stops the car.
4. Touch controls, settings through `game.storage`, sound toggle.
5. Build in `html` format with three.js r187 vendored from the bundle. The shared copy is 0.180, and `skipDarkCabinLights` edits shader text by pattern, so do not swap versions.

**Done when** two real browsers play a full match, a third joins late, one leaves and returns, and the host changes.

---

## 6. Risks

| Risk | What to do |
|---|---|
| **Frame time.** The scene is already heavy, and rivals, plumes and lights come on top. Unknown on phones | Measure before adding anything. Nearest 4 cars detailed, the rest small. Reduce mirrors first |
| **The cockpit hides rivals** | Edge arrows, larger mirrors, chase camera |
| **Driving is hard for casual players** | Wider road, steering help, automatic gas, quick recovery |
| **The chase feels unfair** | Every number in `tuning.js`, tune with bots first, then with several clients |
| **One 18,000-line closure** | Agent B adds hooks first. A's modules replace the inner copies only after the comparison test passes |
| **Sound worklet breaks when minified** | It is built from function source. Build without `keepNames`, test the minified file. The page policy allows `blob:` scripts, and a ScriptProcessor fallback exists |
| **Similar to Too Close** (cars and a tornado) | Stay first person, at night, fleeing, with changing roles |
| **Rights.** The library lists the author's itch.io page as source. I found no licence for the game code, only MIT for the flags | The owner has to settle this before any release. Same question for the Too Close cars |

---

## 7. Order and time

1. Two browsers, two cars on one road.
2. Forest round complete: storm, plough, shelter, points, rematch.
3. White plain and the wave.
4. Sound, words, awards, phone, tuning.

**About 4 hours** with three agents in parallel, give or take 1.5. Writing the code is under half an hour per agent. The rest is screenshots of a heavy scene, online runs that queue for a slot, and tuning. Steps 1 and 2 alone are about 2.5 hours and already make a playable game. Neither number is measured. Started at 05:00, steps 1 and 2 would just fit before the 07:30 target, the rest would not.

## 8. Not checked

- How the three zones, the curl and rivals look on screen. I only read their code.
- Frame time anywhere, and the real delay between players.
- Whether filtering the Too Close models by part removes the roof instruments cleanly.
- What the embedded 390 KB sound `<audio id="sound">` contains.
