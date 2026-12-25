# Relic Runner: online study (wave 2)

Unmarked facts about the code were read in the source. **[computed]** worked out from file or code numbers, **[modelled]** from a small paper model, **[estimate]** a guess, **[not run]** untested.
`game.js` = `S/ref/games/games/relic-runner/game.js`. S = `/tmp/claude-0/s/473610495019/scratchpad`.

## Verdict

| | |
|---|---|
| Online pivot | **Too many masks, not enough bodies.** Players are living masks. A mask that wears a body runs. All others fly ahead and throw the temple at the runners. Hit one and you take the body |
| Approach | Reuse assets and road builders, write a new core |
| Effort | About 3 hours elapsed for three agents in parallel, about 8 agent-hours in total, range 2.5 to 4.5 hours **[estimate]**. Basis in section 7 |
| Overlap | Close to the Galop study (`galop.md`). Do not build both as they stand, see section 3 |
| Fun | 7 of 10 as designed, a judgement that assumes the role swap reads clearly. Nearer 5 or 6 with the fallback in section 8. A race with ghosts on the same road would be a 3 |
| Biggest risk | The main mechanic is new and nobody has played it. Section 8 has a test after 45 minutes and a fallback |

## 1. What the game is

An endless runner in 3D, chase camera behind an explorer on a three-lane stone causeway through a jungle. Four inputs: left, right, jump, slide.
Avoid guardians (change lane), logs and gaps (jump), low beams (slide) and "broken road" (only one lane survives). Three hearts, coins, two pickups
(jade charm = one free hit, magnet). It ends when the hearts are gone, then distance and coins go to a world board.

Why it is enjoyable: one thumb is enough, the rhythm is clear, coins pull you towards danger, and speed rises quickly from 16 to 46 m/s. The top is
reached after 1,650 m, about 58 seconds **[computed]**. Why it does not last: all obstacles come from a random list, and nobody else matters.

## 2. Code map

One readable, commented file of 1,363 lines, two games in it: `initializeGame` (3D, lines 2-1065) and `initializeFallback` (2D canvas without WebGL2, 1083-1356).
Everything lives in one closure. Engine: three r185 with GLTFLoader in one global script (MIT). The shared stack uses 0.180, only standard classes are used.

| System | Where in `game.js` | Verdict |
|---|---|---|
| Main loop | `frame` 992, `simulate(dt)` 968 (sub-steps of 16.7 ms), then `updateCourse` 791, `animateRunner` 865, `updateCamera` 946 | replace |
| Player state | closure variables, line 350: `distance, speed, lane, x, jump, vy, slide, coins, power, lives, recovery` | replace |
| Physics | inside `simulate`, line 969: jump 11.6 m/s, gravity 24, fast fall +55, slide 1.1 s. Lane easing `x += (lane*2.3-x)*(1-exp(-12dt))` 866 | port the formulas |
| Collision | `updateCourse` 814-840 and `touchesVisibleObstacle` 360: up to 18 raycasts against the visible mesh, the log has 40,000 triangles | replace with boxes |
| Course | `COURSE_PATTERNS` 640, `generate` 672, `freePowerLane` 625, `minimumPatternSpacing` 668 | port, it is good |
| Seed | `seed=8240`, `rand()` 54 | unusable, see below |
| Input | `action(a)` 762, keys 774, buttons 773, swipe 778-779 (fires when the finger lifts, feels late) | shared `input.js`, it reports the swipe during the flick |
| Start, restart | `start` 754, `resetCourse` 637, `home` 756, `fail` 758 (hit and death) | replace |
| Road bend | `path(s)` 396, `worldX(s)` 397, `positionAlong` 398 | reuse as is |
| Road and props | `buildSegment` 156 (24 pieces of 8 m), `mergeStatic` 188, `buildBrokenDeck` 451, `makeObstacle` 410, `pillar` 151, `palm` 150 | reuse, then instance |
| Coins, glow | `bakeCoinGeometry` 545, `addRimLight` 263, `buildShieldFx` 297 | reuse |
| Test API | `window.__temple` 1061 (`step`, `setDistance`, `brokenAt`, `getState`) | idea for `__qa` |
| Platform calls | `window.mindblown` (viewer, run, leaderboard) 388, 757, 1008-1015, `localStorage` 371 | drop |

**Can it simulate without rendering? The 3D version cannot.** Obstacles are created as meshes, hits need raycasts, `fail` checks mesh visibility, the HUD is
written inside the rules. The 2D fallback almost can: `spawn` 1126, `hit` 1151 and `update(dt)` 1161-1192 are plain interval checks. Start the new core there.

**There is no usable world seed.** `rand()` also feeds textures, scenery, the fern load callback (229) and camera shake (953), and a restart does not reset it.
Two devices would get different roads. The new course needs its own `createRng(seed)`.

### Assets: 15 files, 7.9 MB (14 web files and a Mac launcher)

| File | Size | Triangles | To do |
|---|---|---|---|
| `runner.glb` | 2.05 MB | 39,880, 24 bones, no usable clip | simplify to about 7,000. Its texture is also fully emissive, so set `emissiveIntensity` near 0.2 or light will not affect him |
| `log.glb` | 1.56 MB | 40,000 | about 3,000 |
| `guardian.glb` | 0.64 MB | 11,999 | about 2,500 |
| `fern.glb` | 0.51 MB | 6,000, 24 of them placed along the road | about 800 |
| `jadeamulet.glb`, `magnet.glb` | 0.41, 0.37 MB | 7,000 each | about 900 each |
| `stone.jpg`, `carved.jpg` | 0.86 MB | 1024 px | WebP |
| `motion.json` | 149 KB | clips Run (0.7 s) and Idle (2 s) only | keep both |
| `jungle.mp3` | 169 KB | 12 s loop | keep as base layer |

Expected package after this: 4 to 5 MB **[estimate]**.

**Animation shortcut.** Jump, fall, tackle and get-up do not exist here. League of Football ships `assets/soma_clips_v22.json` (117 KB, 19 clips without root drift):
`run, sprint, slide_tackle, jump_header, knockdown_fall, knockdown_recover, gk_dive_left/right, ult_blast` and more. Its rig `src/skinnedSomaRig.js` retargets them
to any 24-bone rig of this type (`isMeshy24`, about line 701). Our runner has the same 26 nodes and the same parents **[computed]**, but rest rotations differ by up to
177 degrees at the shoulders. So bake through that rig, never copy the tracks. **[not run]** for this model.

## 3. Decision

| | A. Same road race | B. Runners against a temple master | C. Too many masks (chosen) |
|---|---|---|---|
| Idea | Everybody runs, shoves and ghosts | One team lays traps, then swap | Traps are players, a hit swaps the two, bodies run out |
| Friends affect each other | Rarely | One way | All the time, both ways |
| Waiting | After death | Whole half as a runner or master | None |
| Works with 2, with 12 | weak, crowded | good, fair | good, fair (section 6) |
| Climax | Finish line | Last metres | One body left, everybody wants it |

The library already has four racers (Too Close, Galop, −34°, Tramontane), another reason against A. B survives inside C.

**Overlap with Galop.** Its study (`S/swarm/wave2/galop.md`) arrived at a similar shape: lanes, jumping, shoving, taken players hunt at once, one survivor, a gate at the end. Nacre also turns
the last player into a hunter. What only Relic Runner has: friends *are* the obstacles, and one hit swaps both roles at once, many times per run. If only one lane game gets built, Galop is the cheaper and
safer one (its study: 2.26 MB, simulation runs without rendering, already seeded, no model work, about 2.5 hours). If both get built, give one of them a different ending.

## 4. Online design on one page

**Pitch.** You are an ancient mask. Masks need bodies to get out of the collapsing temple, and there are never enough. Wear one and run. Lose it and you become the
trap that takes somebody else's. Whoever sits on the last body at the gate escapes. The title stays Relic Runner.

**Room.** 2 to 12 players, best with 4 to 8, bots fill up to 6 (host can switch them off). Alone you play the same match against five bots. A match is 3 runs of 1:44, about 5:45 with intros and
tallies. Options: 1 or 5 runs.

**Runner.** Runs by itself, four moves. One hit and the mask flies off.
- Change lane into somebody: shove them one lane further, into a wall, a hole or a guardian.
- Slide into the runner ahead: they stumble and drop about 7 m back.
- Coins push you 0.4 m forward each. 15 coins make a jade charm that takes one hit.

**Loose mask.** Flies ahead of the leader and looks back at the pack, so you see their faces and your hits. The same four moves:
- Left and right: choose the lane. Everybody sees where you hover, so bluff.
- Up, RAISE: a stone guardian grows in your lane. Runners must change lane.
- Down, BREAK: 6 m of your lane fall away. Runners jump or change lane.
- WRATH, a third button every 14 s, set by your mask family: Log (all jump), Beam (all slide), Rift (two lanes gone for 40 m, everybody squeezes into one),
  Rolling Stone (changes lane once).
- JOIN: press within 0.5 s next to a friend's rising trap to widen it to two lanes. Free, and +1 if it hits.

**Snatch.** Your trap hits: hit-stop, their mask spins off, yours dives onto the head, the body gets your colours and 2 s of protection. If the owner of the trap already has
a body, or nobody owned it, the mask that has waited longest takes it. After 20 s loose the temple lends you a body, except in the finale.

**The bell.** Bells are spread evenly from 0:26 to the last one, at 1:14 with up to 5 players and at 1:32 from 6 players on. At each bell bodies crumble from the back of the line
until the number in the table is left, lent ones included. From 8 s before, a runner in danger sees LAST IN LINE.

| Players | Bodies at the start and after each bell |
|---|---|
| 2 | 1 (the bell only pays) |
| 3 / 4, 5 | 2-1 / 3-2-1 |
| 6 / 7 / 8 | 4-3-2-1 / 5-3-2-1 / 5-4-2-1 |
| 9 / 10, 11 / 12 | 6-4-2-1 / 7-5-3-2-1 / 8-6-4-2-1 |

So groups of up to 5 fight 30 s for the last body. From 6 players on two bodies run until 12 s before the gate. In the model this cuts the longest loose stretch with 6 players
from 42 to 46 s down to 27 to 28 s, and eleven masks hunting one target for half a minute would be dull.

**Finale.** The last body carries the glowing relic, the gate appears, drums, traps come faster. The last trap may be laid 1.3 s before the gate. Slow motion, ESCAPED!

**Points.** Escape 5, survive a bell 2, snatch 1. Most points after 3 runs wins.

**Rematch.** The last-second theft is the story of every match. The champion's mask turns gold, starts the next match loose and is worth 2 when snatched. The player in last
place chooses the next setting.

**First minute.** 0:00 pick a mask from the wall. 0:15 the run starts with 4 free seconds. 0:20 first trap with a friend's name on it. First snatch after 7 to 15 s of running **[modelled]**.

**Look.** Twelve invented animal masks (jaguar, toucan, frog, bat, crocodile, boar, owl, monkey, snake, tapir, sloth, axolotl). A worn mask sits on the **back** of the head, so it looks
at the chase camera and shows who runs there. A loose mask is 2.2 m wide with a wisp tail and glowing eyes that light its lane. No copies of real ceremonial masks.
The road falls into the gorge behind the last runner. Keep the original jade, gold and cream. Interface: `stage.js`, skin `parchment`, jade variables.

**Numbers.** Speed 18 to 30 m/s until 1:14, 33 in the finale, 2,770 m per run **[computed]**. Jump 11 m/s with gravity 30 (0.73 s in the air, the original 0.97 s is too floaty between
people). Slide 0.7 s. Masks fly `1.25 s x speed + 2 m` ahead. Trap rise 0.35 s. Traps on the road: 0.75 per second at first, 0.95 later, 1.25 in the finale, shared by the loose masks
(recharge = masks / rate, at least 1.4 s). Pack pace: up to 7% faster behind, 4% slower in front.

**Later, in this order.** Drowned Canyon and Ember Vault, omens (fog, low gravity, coin rain), team masks 2 x 2 to 2 x 6, the original endless run as a solo mode with a personal best.

## 5. Net model

A runner never turns around, so **the road metre `s` is the shared clock**. Every action is stamped with the metre where it happened ("jump at 1234.5"). All devices can then
show a jump exactly over its log, even if the message came late.

| Who | Simulates |
|---|---|
| Wearer's browser | Its own body: `s`, lane, jump, slide. Only shoves, tackles and the pack pace come from outside, so moving always feels local |
| Host | Course seed, traps, fairness, hits, shoves, bells, ownership, points, bots. Checks reported `s` against the allowed pace |
| Everybody else | Moves remote bodies forward with the known pace and smooths small errors. No interpolation delay along the road |

1. **Hits.** The host tests the reported path against each trap when the report has passed it, with the same pure `judge.js` the wearer uses for instant feedback.
2. **Seen rule.** Input frames carry the newest trap number the player has. A trap that was on their screen for less than 0.55 s passes through. Lag never costs a body.
3. **Ownership.** Each snatch raises the body's epoch. Reports with an old epoch are ignored, so two browsers never drive one body. The 2 s of protection hide the handover.
4. **Way out.** Before a trap is accepted, a small search over three lanes proves that a free route exists. If not, it moves up to 12 m further or is refused without cost.
5. **Silence.** After 0.8 s without input a bot brain runs the body, still snatchable.
6. **Trust.** A modified browser could lie about its own lane. The host only checks that the path is plausible. Fine among friends, not for ranked play.

Leader's reaction window with 150 ms of network delay: 1.14 s from the first rumble on their screen to contact, 0.8 s once the trap stands. It is the same at 18 and at 33 m/s
**[computed]**. Runners further back see it longer.

| Data | Channel | Size and rate |
|---|---|---|
| Bodies (5 bytes each), masks (2.5), last 12 traps (4 each), clock | `snapshot()` with `pack.js`, 15 per second | 4 bodies + 2 masks: 81 bytes packed, frame about 240. 8 + 4: 106, about 350. 1 + 11: 88, about 330. Limit 1,700 |
| Own path (`s`, lane, action, epoch) or mask lane, newest trap | `sendInput` + `press` | 70 to 90 bytes. 15 per second up to 7 players, 14 with 8, 11 with 10, 9 with 12 (formula in `net.js`) |
| Trap request | `net.act` (no input pacing) | below 60 bytes, at most 1.3 per second in the whole room |
| `trap, snatch, bump, bell, crumble, escape` | `ctx.broadcast` | 40 to 60 bytes each, about 3 per second |
| Seed, setting, bell times, points, lobby | `shared()` | below 1.5 KB, rarely changes |
| Coins | not sent. Same seed, everybody computes them. The count is in the snapshot | 0 |
| Checkpoint | `checkpoint()` | below 2 KB. Traps are not saved, everybody gets 2 s of protection after a restore |

That is about 5 KB per second to each player and 1.3 KB per second from a guest **[computed]**. **Late join:** you arrive as a loose mask within 2 seconds and can snatch at once. **Leave:** the longest-waiting
mask takes the body. No screen in this game says "wait for the next round". **Host away:** freeze with the overlay of `stage.js`. **Make host:** `net.js` hands over the checkpoint state.

## 6. Pacing check

Small paper model with the bell table above, 24 runs per row, 104 s runs, 13% or 20% failed reactions **assumed**. It leaves out WRATH, JOIN, charms and shoves. With so few runs single values
move by several seconds. It says nothing about fun, only about rhythm.

| Players | Snatches per run | First snatch (median) | Average time loose | Longest loose stretch (reached in 1 run of 10) | Bodies lent per run |
|---|---|---|---|---|---|
| 2 (no bots) | 4 to 7 | 11 to 15 s | 11 to 14 s | 20 s | below 1 |
| 4 | 14 to 19 | 7 to 15 s | 9 to 11 s | 32 to 33 s | 1 |
| 6 | 18 to 24 | 8 s | 9 to 11 s | 27 to 28 s | 3 to 4 |
| 8 | 23 to 29 | 7 s | 10 s | 22 to 29 s | 6 to 8 |
| 12 | 24 to 32 | 7 to 8 s | 12 to 13 s | 28 to 29 s | 13 to 16 |

Practically every player wore a body in every run. Before the last bell nobody was loose much longer than 20 s, because the temple lends bodies. The price shows in the last column: with 12 players
bodies stop being scarce, and scarcity is the point of the game. With 11 loose masks in the last 12 s each gets a trap only every 8 to 9 s. That is why JOIN and the two-body finale exist.
Scripts: `S/work/wave2/relic-runner/pacing_final.py` and `pacing_bell.py`.

## 7. Work packages

Folder `/home/games/online/games/relic-runner/`. Copy the wiring of
`/home/games/online/shared/example/src/main.js`. Manifest: category `party`, capacity 12, min_players 1, no pointer lock,
orientation `any`, layout `immersive`, `room_start: fresh`, format `html`.

First 10 minutes, package A writes `src/contract.js`, then it is frozen:

```js
frame = {                                    // built by net/client.js for every rendered frame
  phase: 'intro'|'run'|'finale'|'gate'|'tally', t, speed, gateS, collapseS,
  bell: { at, bodies, next, last },          // last = id of the body that would crumble now
  bodies: [{ id, seat, s, x, y, act: 'run'|'jump'|'slide'|'stumble'|'fall', k, charm, safe, rank }],
  masks:  [{ seat, s, x, lane, charges, recharge, wrath, dive }],
  traps:  [{ id, kind, lane, wide, s, owner, rise }],
  me: { seat, role: 'body'|'mask', body, coins, points } }
events: trap hit snatch bump tackle bell crumble lend relic gate escape
```

**A. Rules and network.** Files: `src/config.js` (every number above), `src/contract.js`, `src/sim/{course,path,judge,traps,run,match,bots}.js`, `src/net/{rules,wire,client}.js`,
`src/dev/feed.js` (bots playing, so B and C have live frames early), `test/*.test.mjs`.
- `path.js` and `judge.js` are pure and shared by host and guest. Port pattern list and spacing from `game.js` 640-752.
- Bots as runners: look 0.6 to 1.3 s ahead, react after 0.22 to 0.45 s, 8 to 14% mistakes, shove when it pays. As masks: follow a lane with delay, 25% bluffs.
- Done when: 10,000 random trap sets always leave a route. 200 bot runs for each size from 2 to 12: first snatch median at most 15 s, longest loose time before the finale at most 25 s
  in 90% of runs (the model gives 20 to 21 s). With `fakeRoom` at 60 ms, jitter 20, loss 5%: one owner per body at any time, no hit from a trap seen for less than 0.55 s, no warnings.

**B. World and art.** Files: `src/world/{road,scenery,moods,trapsView,collapse,gate,coins}.js`, `tools/shrink.mjs`, `art/blender/*.py`, `art/export/*`, `art/CREDITS.md`, `art/cover.jpg`.
- Shrink models first (`gltf-transform`, simplify, meshopt, WebP). Look at the skinned runner afterwards, broken weights show at shoulders and hips.
- Rebuild `buildSegment` as about 6 variants, instanced. The original merges per segment, which gives far more draw calls.
- One place in three moods (morning mist, gold, moonlight), one per run. Twelve masks, about 1,000 triangles each, strong silhouettes (ears, beak, horns).
- The road must look good forwards and backwards, because loose masks look back.
- Done when: at most 150 draw calls and 250,000 triangles with 8 bodies, 4 masks and 10 traps on the phone level, both views photographed.

**C. Actors, feel, interface.** Files: `src/actors/{body,mask,clips}.js`, `src/view/{camera,fx,scene}.js`, `src/ui/{hud,strings}.js`, `src/style.css`, `src/controls.js`, `src/sound.js`,
`tools/bake-clips.mjs`, `src/main.js` (the integrator takes it over), `test/online.mjs`.
- Start with `bake-clips.mjs` (section 2), limit 30 minutes, then switch to the fallback in section 8. Upper bodies tint to the player's colour.
- Runner camera as in `updateCamera` 950. Mask camera: 11 m in front of the mask, 4.6 m high, lens 40 degrees in portrait, follows 85% of its sideways motion. The leader is then 35 m
  (start) to 54 m (finale) away, 75 to 48 px tall on a phone 844 px high. The runner's lens would give 43 to 28. Narrow it to 32 degrees in the finale, which gives 61 **[computed]**.
  Mirror left and right for loose masks, so the finger always matches the screen.
- Snatch shot: 0.7 s, fly with the mask, swing behind the body. Setting "calm camera" replaces it with a short fade.
- HUD: bell clock with body icons, rank, LAST IN LINE. Loose: two big buttons, WRATH, "Hit someone to take their body". Name of the trap's owner on every hit.
- Done when: a full match with 2 real clients from title to rematch, on a phone view in portrait and landscape, touch only.

Order: contract 10 min, building in parallel 50 min with grey boxes playable after 45, integration 30, two rounds of testing and fixing 65, polish and final check 30. Most of this is
waiting for browser and Blender slots and looking at pictures. Basis: at 04:36 six teams of this job had 119 to 252 KB of source each, about 30 to 40 minutes after their design notes, so the
building step is grounded. None of them had finished testing, so integration, fixing and polish are a guess. If time is short, cut Rolling Stone, then JOIN, then the lent body. Never cut the snatch shot, the bell or the bots.

## 8. Risks

| Risk | Answer |
|---|---|
| **The mechanic is unproven.** Constant swapping may confuse people | After 45 minutes play it with grey boxes, two clients and bots. If the role change is unclear, switch to **Last Breath** by config: no lending, no bell, the fallen stay masks, last runner alive scores, rounds of 60 to 90 s. All parts are reused |
| Looking back turns the world around at every swap | Snatch shot, protection, mirrored input. Flag `maskCam: 'front'` in the same module |
| Clip retarget fails on this model | Fallback: key 6 short clips in Blender on this rig (jump, slide, stumble, fall, get up, cheer) |
| Eight bodies, four masks and traps on three lanes of a narrow phone | Bodies directly in front become transparent, trap runes on the ground use the owner's colour, at most two lanes closed at once |
| Big rooms: little to do per mask in the finale, and with 12 players the temple lends 13 to 16 bodies per run, so bodies are no longer scarce | Best size is 4 to 8. JOIN, two bodies until 12 s before the gate. Test with 12 bots, lower capacity to 8 if it stays dull |
| Depth is limited to four moves | Bluffing, shoving and bell timing carry it. Expect a strong half hour per evening rather than a game for months. Hence 7 and not 8 |
| Rights | The folder has no licence. The source is relic-runner.mindblown.ai, release status "unconfirmed", and the library's `CONTRIBUTING.md` says offline readiness grants no publication rights. Building is fine, the owner decides before publishing |

## 9. How this was checked

`game.js`, `net.js` and `lobby.js` were read in full, the shared guides too (audio only in part). Model sizes, bones, clips and log shape come from the file headers and vertex data. No browser, no Blender, and no game code
was run. The first version of the pacing model was too slow and used one CPU core for 60 s before its limit stopped it. The table comes from `pacing_final.py` and `pacing_bell.py`, which need less than 1 s each.
The miss chances in it are assumptions. The comparison with Galop and Nacre rests on their written studies, not on their code. Frame rates, the retarget
and every statement about feel are untested.
