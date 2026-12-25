# Formica: study and online plan

S = `/tmp/claude-0/s/473610495019/scratchpad`. Game (read-only): `S/ref/games/games/formica/`. My helper files: `S/work/wave2/formica/`.

| | |
|---|---|
| Original | Single-player first-person walk at ant eye level. Carry crumbs home one at a time, across a forest floor and through a labyrinth nest. About 10 minutes (est.). No enemy, no clock, no way to lose |
| Online pivot | **Not an Ant.** Some of the ants are your friends in ant suits. Steal sugar without being noticed, and unzip every friend you recognise |
| Players, round | 2 to 12, 3:30 per round, 12 s of results |
| Approach | Reuse the ant, the nest look and a few functions with a new core. The original rules contain nothing for two people |
| Fun | **7** expected with 4 to 8 people, about 6 with two or three. The original put online as it is: 3 |
| Effort | About **3 h elapsed for three agents** working in parallel. A decent first version after about 2 h |
| Biggest risk | Can a person pass for an ant and still be found? Only a playtest answers that |
| Stop rule | Playtest gate after 45 minutes (section 10). If it fails, stop. I have no good rescue plan |

**How sure is this?** The game was read and never played in a browser. "(measured)" came out of a script, "(model)" out of a paper simulation with invented players, "(est.)" is my estimate from the code. Everything else is design.

## 1. What the game is
- You are an ant on a photorealistic forest floor, camera 0.21 units above the ground, field of view 76 degrees. Grass blades are trees, puddles are lakes. 1 unit is about 1 cm, an ant is about 1.1 units long.
- Find seeds, nectar and fruit (15 items), carry one at a time to the nest hole, drop it in the pantry. Six pieces of food plus four discovered chambers finish the game. The colony grows by up to eight workers.
- Keys: WASD, ZQSD or arrows, mouse look, E or Space to interact, M map, P scent trail, Shift run. Touch: stick and button. Texts are French.
- **Why it is enjoyable:** the change of scale, the light, and the moment you step from the forest into the blue glowing nest. The rules are thin, and nothing in them involves a second player.
- 75 files, 27.8 MB (measured), so slightly above the 25 MB target. three.js r184 as plain modules, WebGL2, no physics library, no build step.
- It is heavy: the start view needs about 1,060 draw calls and 5.7 million triangles on "high", 980 calls and 4 million on the phone setting (measured from the scene, shadows not included). The nest is the cheap half: 365 calls and 0.62 million triangles in the queen's room.

## 2. Code map
Own code: `game.js` (986 dense lines with real names and comments), `microcosm.js` (380), `optics.js` (136). Lines below are in `game.js`.

| What | Where |
|---|---|
| Main loop | `frame(now)` 962, started by `requestAnimationFrame` at 975 |
| Player state | `state` 786, `keys` and `touchMove` 787 |
| Player movement | `movement(dt, t)` 918, `safeMove` 159, `walkable` 158 |
| World seed | `seed = 71921` and `rand()` 13. `microcosm.js` has its own `stream(206779)` at 7 and `stream(811343)` at 206 |
| Input | mouse 841, keys 843 and 847, touch look 848, stick 851, `interact()` 824 |
| Restart | **none.** `start()` 834 only resumes, a new game needs a page reload |
| Ant workers | `makeAnt` 635, `stepAnt` 743, `antSeparation` 742, `growColony` 772, `casteConfig` 614 |
| Ant gait | `animateImportedAnt` 707 (tripod gait, legs by inverse kinematics), `boneMap` 704, `importedScale` 613 |
| Nest shape | `corridors` 393, `chambers` 398, `field(x, z)` 400, `caveGround` 405, `roof` 406, `floorRoof` 407, `caveWalls` 417 |
| Nest dressing | `mushroom` 470, `landmarks` 490, `localLights` 858 |

**Useful for us:** floor, roof and walls are all generated from the one function `field`. Replace that function and the original code builds a new cave around it.

**Not useful:** the generated forest. One random stream runs through world building and drawing. If a single asset fails to load, everything after it shifts, so two browsers could get different obstacles.

**Can the simulation run without rendering?** Not as it is: `game.js` creates the renderer on import and builds obstacles while it builds meshes. I ran it in Node with stubs, and building the world took 5.7 s of CPU (measured). The small functions (`field`, `safeMove`, the gait) copy over easily. This is why the plan is a new core.

## 3. Ideas that lost

| Idea | Why not |
|---|---|
| Race or ghosts through the forest | You walk next to each other. Nothing happens between people |
| Build a colony together | Everyone does their own errands in parallel |
| Tug of war over food | Works in my model, but `ants-of-empire.md` already plans it with a better camera and food models. See section 13 |
| Hide in the crowd in a labyrinth of rooms and corridors, like the original nest | Too quiet: about 1 suit lost per minute with five people, and the corridors jam (ants reach 73 % of walking speed) (model, on a six-room map of mine) |
| **Hide in the crowd in one big hall** | **Chosen.** About 4 per minute with five people, traffic flows at 88 % (model) |

## 4. The online design on one page
**"Forty ants work in this hall. Four of them are your friends in ant suits."**

Everybody is a small thief bug (ladybird, snail, cricket and so on) inside a perfect ant suit. Real ants carry sugar, eggs and leaves between four places: pantry, queen, nursery, garden. You are here for the sugar.

1. **0:00** Everyone comes out of the cracks in the wall, mixed with real ants. Only you can see the zip on your back and the soft light under you.
2. **Steal.** Walk to the pantry, wait a moment like the others, press DO, carry a crumb. Real ants carry the same crumbs to the queen. Slip into a crack in the wall: **+1**. No real ant ever takes sugar to a crack, so the last few steps give you away.
3. **Unzip.** Get close to an ant and press BITE. It was a friend: ziiip, **+3**, the suit collapses and Ben stands there in striped underwear. It was a real ant: **your own suit tears**, and the whole hall hears it.
4. **Bare.** You have 5 s to run for a crack while real ants chase you. Caught costs 1 point. Either way you get a new suit 2 s later at a different crack. Nobody waits longer than 7 s, and running in underwear is the funny part.
5. **The drum.** Every 10 s the queen drums. A ring runs across the floor and every real ant freezes for 1.2 s as it passes. Let go of the stick in time. Somebody is always late.
6. **1:45, end of the shift.** Real ants go to bed one by one until fewer than half are left. Hiding gets harder, the last minute gets loud.
7. **3:30, lights on.** All suits fall off at the same moment and everyone sees who stood next to whom.

**Results: "Who was who".** A map with everyone's path, lines like "You walked beside Ben for 14 seconds", and awards: Best Ant (never unzipped), Friend of the Ants (most wrong bites), Sweet Tooth, So Close.

**Why another round?** Now you know how Ben walks, and Ben knows that you know. The last-placed player picks a twist.

**Controls.** Walk (stick or WASD), look (drag or mouse), DO (E), BITE (click or Space), RUN (Shift, or the outer ring of the stick). Running is fast, loud and very un-ant-like. Turning the camera is invisible to the others.

**Two rules that protect the secret**
- The feed says "Somebody unzipped Ben", never who did it. The results reveal it.
- The public score list only changes on the drum ("the queen counts her sugar"). Otherwise "+1 Ben" at the very second an ant enters a crack would expose him. You see your own score at once.

**With two or three people** there is a scent: your antennae tingle while another person is within about 6 units. From four people on it is switched off, because the model gets too wild with it.

**Priority 2:** Contract mode (one named target worth +5, everyone else +1), a crown (unzipping the leader is worth +5), and twists: Fast Drum, Night Shift (dark, every ant carries a small light), Tight Suit (a striped sock shows for half a second after each theft), Sugar Rush.

## 5. Numbers to start with
| People | Real ants, start to end | Scent | Notes |
|---|---|---|---|
| 1 (practice) | 30 to 14 | on, radius 5.4 | three bots as thieves |
| 2 | 30 to 14 | on, radius 6.2 | the host may add up to two bots |
| 3 | 32 to 14 | on, radius 5.8 | |
| 4 to 5 | 36 to 16 | off | |
| 6 to 8 | 42 to 19 | off | |
| 9 to 12 | 60 to 27 | off | deliberately chaotic |

```js
// All of this comes from paper/hall.mjs. x is the long axis of the hall.
WALK 2.2 u/s   RUN 3.6 (not modelled)   TURN 2.8 rad/s   PACE each ant +-4 %   ants push apart below 0.6
HALL  ellipse with half axes 11.5 x 8,  PILLARS [[0, 0, 1.7], [-5.2, 3.4, .8], [5.2, -3.4, .8]]   // x, z, radius
STATIONS  pantry [-8.6, -1.2]  nursery [-1.5, -6]  queen [8.6, 1.2]  garden [1.5, 6]      // stay 1.2 to 2.6 s
CRACKS  [4.6, -6.9]  [10.6, -2.4]  [7.6, 5.3]  [-4.6, 6.9]   and as exits only  [-7.6, -5.3]  [-10.6, 2.4]
field(x, z) = min((1 - sqrt((x/11.5)^2 + (z/8)^2)) * 8, distance to each pillar - its radius)          // > 0.35 is walkable
DRUM  first at 0:08, then every 10 s (6.5 s in the last quarter), ring 14 u/s, real ants react after 0.35 +- 0.09 s, freeze 1.2 s
DUTIES  pantry->queen sugar (2x), pantry->nursery sugar, queen->nursery egg, garden->nursery leaf, the way back empty, 12 % of walks at random
```
- The two exit-only cracks are 4 units, less than 2 s of walking, from the pantry (measured). As drop-off points they would be free points.
- From a random spot 71 % of the hall is in view, and 47 % is in view and closer than 9 units (measured). Pillars hide something, never everything.

## 6. What the paper model says
Invented players with invented rules of thumb: they bite at 50 % certainty, watch three ants during a drum and notice 30 % of the thefts they could see. They do **not** read movement, which real friends will. So trust the comparisons between rows, not the absolute numbers. 8 rounds per row (6 for the last one). A suit torn by a wrong bite counts as lost.

| Hall, 3:30 | Suits lost per minute, all players | Suits lost per player and round | First one after (median) | Share of wrong bites |
|---|---|---|---|---|
| 2 people, no scent / scent | 0.5 / 1.5 | 0.9 / 2.6 | 142 s / 35 s | 0 / 2 % |
| 3 people, no scent / scent | 1.2 / 3.7 | 1.4 / 4.3 | 48 s / 27 s | 3 / 7 % |
| 4 people, no scent / scent | 2.5 / 6.4 | 2.2 / 5.6 | 42 s / 18 s | 1 / 18 % |
| **5 people, no scent** / scent | **3.9** / 9.1 | **2.7** / 6.3 | **30 s** / 17 s | 1 / 26 % |
| 5 people, no scent and no drum | 3.3 | 2.3 | 48 s | 0 % |
| 8 people, no scent / scent | 9.7 / 19.3 | 4.3 / 8.4 | 13 s / 12 s | 2 / 39 % |
| 12 people, 60 real ants, no scent | 18.3 | 5.3 | 9 s | 1 % |

- **The scent rescues small groups** and ruins large ones. That is where the table in section 5 comes from.
- **The drum is seasoning, not a pillar.** Without it five people lose 15 % fewer suits and the first one goes later, with eight people nothing changes. The stolen sugar is what gives people away.
- Stealing earned about twice as much as hunting when an unzip was worth 2 points. That is why it is 3 above (not re-run).
- **A slow connection does not expose anyone.** 2.2 to 2.7 % of guests who react in time look late at up to 120 ms one way, 3.9 to 5.1 % at 200 ms. Real ants: 2.3 %. This needs rule 5 below.

## 7. The secret: rules that must never break
1. **One steering function** for people, bots and real ants, run by the host. Clients send a direction, never a position. Same speed, same turning limit.
2. Which ant belongs to whom is **never** in `snapshot`, `shared`, `broadcast` or `checkpoint`; every player can read those. Only `privateView(state, seat)` carries it. Set `privateReplies: true`.
3. A new suit is a new place in the ant list, and two real ants leave two other cracks at the same moment. Otherwise people simply watch the cracks.
4. Real ants need human habits: small course corrections, hesitating, turning back, greeting each other, now and then a pointless walk. If they glide along perfect lines, the game is over in ten seconds.
5. Drum: a person's ant freezes at `max(natural reaction, moment the host got the release)`. Being faster than an ant would be as suspicious as being late. The client learns its own freeze time privately, so nothing jumps on screen.
6. Same animation, same sounds, same shadow for everyone. Detail level depends on distance only. Zip and light are drawn on the owner's screen only.
7. No name tags, emotes or speech bubbles above ants during play. `stage.js` offers them, they belong in the corner list.
8. After a host change or reload everyone simply gets a new suit. The checkpoint holds clock and scores. No `handover` function is needed, and `recover` must not bring the old assignment back.

## 8. Net model
The host simulates all ants at 30 steps per second. The model needed about 0.07 ms per step including the thinking of all players (measured in Node on a busy machine).

| What | How | Size and rate |
|---|---|---|
| Every ant: x, z (0.025 units), direction 6 bits, action 4, load 2. Bare bugs | `snapshot()`, 15 per second | 173 characters with 32 ants, 224 with 41, 292 with 54, 384 with 72, 477 with 90 (measured with the real `pack.js`). With envelope 4 to 10.5 KB/s per person (calculated) |
| Clock, next drum, scores as of the last drum, real ants left | `shared()` | on change |
| My ant, tingle, my sugar, my score, my freeze time | `privateView` | on change, below 100 bytes (est.) |
| Unzipped, torn, caught, crack used | `ctx.broadcast` | below 2 per second for most rounds (est.) |
| Walking direction and pace | guest input | 15 per second up to 6 people, 14 with 8, 9 with 12 |
| DO, BITE | `press` | when pressed |

- Your own ant is predicted with the same steering function and `createSelf()`. Others go through `createInterpolator`.
- A bite is checked at the moment the biter saw: `net.time() - net.delay`, `createHistory()`, at most 250 ms back, reach 1.2 units.
- Joining late: a suit and a crack within 3 s, score 0. Leaving: the host's ant logic takes the suit over. "Ben left. His suit still works."
- Paths for "Who was who": one point per second and person, about 5 KB for twelve people (est.), sent in two parts after the round.

## 9. Look and budget
- **The hall is the original nest, enlarged:** damp earth walls, roots, blue glowing mushrooms, the queen on her bed, warm light at the pantry. Raise `roof` to about 6.5 units in the middle. Draw walls and roof on the inside only, so a camera that ends up behind a wall still sees in.
- Camera behind your ant, about 4.5 away and 2.8 high, so you look over the backs. The low original ant view is a nice extra on a key.
- **Ants:** one original ant costs 14 draw calls and 24,217 triangles, 19,508 of them in `assets/ant/worker.glb`. The mesh reduces to 5,000 triangles with 0.36 % deviation, and `simplifySloppy` gives 1,464 with 1.6 % (measured with meshoptimizer, not looked at). Weights in `skin.bin` stay valid because vertices keep their index. Merge split vertices first.
- Draw all ants as one instanced mesh and bake the gait into a small texture: 25 bones x 32 frames x 5 movements is about 96 KB (calculated). Drive the walk by distance covered, so feet do not slide at 2.2 u/s; the original gait is tuned for slower ants.
- The hall mesh is about 18,000 triangles at a 0.3 grid (measured). With 72 ants, mushrooms and bugs that is roughly 200,000 triangles and fewer than 60 draw calls (est.), which phones can take.
- Twelve bugs: one body, six shells, twelve colours, striped underwear. Shape, colour and name together, so colour alone never matters. The empty suit is the ant mesh squashed flat.
- Leave out the whole forest, both HDR images and all 2K textures that are not used. Rest as WebP at 1024. Package around 5 MB (est.).
- The sound library has taiko, gong, squeak, crunch and `caveLoop`. The zip has to be made, and it is the most important sound in the game.

## 10. Work packages
Agent A writes `src/contract.js` in the first ten minutes. It holds the numbers from section 5, the action list, the packed layouts and the function names between the packages. After that nobody edits a file of another package. `/home/games/online/shared/example/` is the starting skeleton.

**A, rules.** `src/contract.js`, `src/sim/{hall,steer,duties,crowd,thieves,drum,scent,bots,round}.js`, `src/net/rules.js`, `tools/balance.mjs` (start from my `paper/hall.mjs`), `test/{secrets,rules,crowd}.test.mjs`.
- `secrets.test.mjs` records everything public in a simulated round and fails if any value or order links an ant to a person who is not bare.
- `crowd.test.mjs`: nobody gets stuck, walking pace stays above 80 %, no ant leaves the hall.

**B, world.** `tools/bake-ant.mjs`, `src/world/{view,hall-mesh,mushrooms,ants,bugs,props,light,camera,effects,demo}.js`, `art/**`, `art/CREDITS.md`. `demo.js` shows the hall with 72 walking ants without any network, so B never waits for A.

**C, shell.** `src/main.js`, `src/ui/{hud,whowaswho,screens,tutorial}.js`, `src/play/{input,predict}.js`, `src/audio.js`, `src/strings.js`, `src/style.css`, `build.mjs`, `onvo.json`, `package.json`, `README.md`, `art/cover.jpg`, `test/online.mjs`.

| Time | State |
|---|---|
| 0:10 | Contract is fixed |
| 0:45 | **Gate.** Grey hall, simple ant shapes, real network, five clients |
| 1:30 | Real ants, hall, bugs, sound, HUD |
| 2:00 | Priority 1 complete and tested with 2, 5 and 12 clients |
| 3:00 | Two rounds of playtest and polish, phone check, priority 2 as far as time allows |

**The gate, as a test:** record 20 anonymous tracks of 30 s, 10 real ants and 10 driven by testers. Another tester says which are people. **60 to 80 % correct is right.** Around 50 % means nobody can ever be found, above 95 % means the suits are useless. Fix the ants' habits once (15 minutes) and repeat. If it still fails, stop: about 2 to 3 agent-hours are lost instead of 9.

**Cut in this order:** twists, Contract mode, path map (keep the awards), detail levels. **Never cut:** the bare run, "lights on", the secrets test.

## 11. Effort
3 h elapsed, so roughly 9 agent-hours. Basis: in this swarm teams wrote 125 to 360 KB of code per game in 20 to 25 minutes, yet all twelve first-wave games were still being worked on around 05:00, 45 minutes or more after their first files. The code is the small part. Believable ants, testing with several clients and polishing are the large one. Waiting for a free browser slot is not included; the machine is overloaded right now (load 74 on 12 cores).

## 12. Risks
| Risk | How likely | What to do |
|---|---|---|
| Real ants are too perfect or too stupid, everyone is recognised at once | high at first | The gate at 0:45, and one agent owns the ants' habits |
| Too wild with 9 to 12 people: a suit lost every 3 to 4 s in the model | medium | Slow the hunters: 2 s of standing still after each unzip. More real ants hardly help (72 instead of 60: 16.8 instead of 18.3 per minute) |
| Too quiet with two people | medium | Scent, up to two bots, shorter round of 2:30 |
| People camp at the cracks | medium | Rule 3 in section 7, exit chosen by the host |
| Nobody dares to bite because a mistake costs the suit | medium | The torn suit must be funny, not a punishment. Otherwise tear only every second time |
| Dark and hard to read on phones | medium | Bright pantry, light ants on dark ground, a real phone-size screenshot at every gate |
| The host can find out who is who in browser tools | certain, but harmless | Friends' game. Not solvable without a server |
| Two people in front of one screen | certain | The marker gives them away. Everyone needs their own device |

## 13. Overlap with other games
- **Mosslight, event "Counting Sheep":** the closest relative. 24 sheep, shepherds against hiders, and a whistle on which fake sheep hop late. Here everyone hides and hunts at once, for a full round, with something to steal. The drum is the same joke as the whistle. **To keep the two apart, drop the drum;** the model says little is lost.
- **Rooftails** hides players as furniture. Related feeling, different game: there you stand still, here you have to move correctly.
- **Ants of Empire** builds the tug of war. My model was made independently and supports its plan:

| 3 against 3, 4 minutes plus overtime (model) | Home runs per match | Time spent pulling | Longest tug of a match |
|---|---|---|---|
| Food tears when nobody gives way | 37 | 25 % | 9 s, worst tenth 10 s |
| Food never tears | 10 | 77 % | 118 s, worst tenth 248 s: unplayable |

  Also: drop food singly on the middle line, not mirrored (mirrored drops cut pulling to 12 to 16 %, everyone plays alone). Cap the number of pullers per side. A queen who helps the losing side with strength 1.5 raised comebacks from 3 to 10 in 32 matches, 2.5 was too strong. Code: `paper/tug2.mjs`.
- If only one ant game is built, take Ants of Empire if a strategy-like team game is missing, Not an Ant if a sneaky one is.

## 14. Not checked, and questions for the owner
**Not checked:** no browser, no graphics card, no frame rate, no loading time. The model knows neither running, chasing, bots in small groups, the +3 and +5 values nor the two exit-only cracks. The labyrinth comparison used my own six-room map and similar, not identical, rules. Nobody has played this idea here.

**For the owner, before publishing:**
1. May we publish art from this captured game (source: freudix.games)? The code only says that materials come from Poly Haven (CC0) and that the ant is a "Textured CC0 worker mesh", without naming its origin. There is no licence file. The safe way is a new ant model, half an hour to an hour of extra agent time (est.).
2. "Formica" is also a brand of laminate. I suggest the public title "Not an Ant" and keeping `formica` only as the id.

**My files** in `S/work/wave2/formica/`: `paper/hall.mjs` (this design), `paper/size2.mjs` (packet and mesh sizes), `paper/tells.mjs` (visibility), `paper/crowd.mjs` (six-room labyrinth), `paper/tug2.mjs` (tug), `headless/run.mjs` (scene count), `headless/rig.mjs` (ant reduction).
