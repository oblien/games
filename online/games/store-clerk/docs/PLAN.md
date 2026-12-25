# Store Clerk: build plan

Order of authority: BRIEF.md, then this file, then the code comments in `src/protocol.js`, then DESIGN.md, then CODEMAP.md. Numbers live in `src/data/`, not here.
State on Dec 25, 04:50: the skeleton builds, runs in a real room with two people (grey boxes, walking, buttons) and passes `npm test`. Everybody can start now.

## 0. Skeptic's verdict

**Is it fun with 2, 4 and 6?** The core is strong because of three rules: one object needs one more hand than you have, every accident has a name on it, and Mr. Crumb blames whoever stands closest. That works from two people up. What was weak, and what changed:

| Problem in the design | Decision |
| --- | --- |
| With two people one of them is glued to the till, the least funny job | Helpers default to `auto`: a store never has fewer than three clerks. Two people get one bot that prefers the till, solo gets two. Host can change it. `crewSize()` in `data/lobby.js` |
| With six and more, people stand around on Monday | Crew scaling creates shared jobs (vans, big objects, thieves), see `CREW` in `data/shift.js`. Van orders from 4 clerks on Monday |
| Eight modes and stores at medium quality are worth less than one great shift | Fixed order below. Corner Shop from title to rematch comes first and must be excellent |
| A guest feels every shove 100 to 280 ms late | You own your feet: own walking, lunge, swing and throw start at once on your screen, the host confirms. Section 4 |
| Reading long texts while running | Loudspeaker lines babble and appear in one place, jobs are icons first |
| "Hidden traitor" mode needs six people and voice, and a week of balancing | Cut |

**Does it fit the network?** Yes. Measured with the real codec: 444 characters for a normal frame with 8 clerks, 958 for the worst case of section 5 (limit 1700). 15 frames and 7 x 12 inputs are 99 of 120 messages per second.
**Can five people build it in 75 minutes?** Only in this order: P1 first, visible and playable after about 30 minutes, then P2, then P3. Stop adding at minute 65, test and clean up.

## 1. Scope

**P1, must: one perfect store.** Title, playable Break Room, Team Shift on the Corner Shop with 1 to 8 people and bots, all verbs (walk, grab, place, throw, catch, shove, slap, lift and throw people, call), shelves that fall and topple neighbours, boxes and pallets, wrong shelves, spills, slips, mops, tills with the rhythm scan, patience, complaints, cash, three stars, rush, Last Call, one thief, Mr. Crumb with the red dotted line and the hen suit, loudspeaker, results with THE TRUTH and an award for everybody, next day, again, back to the Break Room. Late join, leave, reconnect, host change, AFK.

**P2, must: the week and the rivals.** The other five stores with their twists (gate, ice, waves, power cut), carts, two-person objects, van orders, fights, rage, goat, raccoon, freezer leak, wedding cake, aprons with their small perk, tier 1 upgrades voted by standing on mats, week rating, Clerk of the Month, Rival Stores on Main Street, tug of war, hats.

**P3, should and could:** Twin Mall, tier 2 upgrades, flash sale, golden shopper, call wheel with six calls, emotes, high five bonus, bots playing about behind the title screen. After that: CCTV replay, Guard Goose.

**Cut:** Inside Job, XP, levels, unlocks, patterns, titles (everything is unlocked, a party game must be complete in the first minute). Do not build them.
**Never cut:** blame line, hen suit, catching, loudspeaker, THE TRUTH.

## 2. Modules and owners

Only the owner writes a file. Contract files may grow, never change shape or order: add one line with a small edit, do not reformat, tell the integrator.

| Path | Owner | What |
| --- | --- | --- |
| `src/protocol.js` | contract, core keeps it | enums, types, frame codec, facts, presses, actions |
| `src/data/tune.js goods.js` | core may tune values | physics, masses, spills |
| `src/data/shift.js people.js maps.js awards.js lines.js upgrades.js lobby.js` | life may tune values | days, crew, aprons, stores, awards, loudspeaker, lobby definition |
| `src/data/strings.js` | ui | all interface text and comic words |
| `src/sim/**` | core | `state.js` create, load map, save; `layout.js` grid to numbers; `body.js` walking and collision; `world.js` step and verbs; `api.js` functions for life; `target.js` what GRAB means; `emit.js` facts. Split world.js as you like |
| `src/net/game.js` | core | options for `createNet` |
| `src/client/**` | core | `model.js` world as seen here, `self.js` prediction, `hands.js` buttons to presses, `client.js` glue |
| `src/life/**` | life | `index.js` entry (fixed exports), then nav, shoppers, trouble, boss, director, flow, score, jobs, speaker, bots |
| `src/view/scene.js director.js world/**`, `src/dev/world.js` | world | camera, light, store, goods, carts, objects, spills, themes, icons |
| `src/view/people/** view/fx/**`, `src/dev/people.js` | people | characters, portraits, particles, comic words, blame line |
| `src/ui/** src/style.css src/dev/ui.js art/CREDITS.md` | ui | screens, HUD, controls, sound, storage |
| `src/dev/demo.js harness.js blockout.js` | contract | puppet show for the three view packages. Extra scenes go into your own `src/dev/<you>.js` through `window.__demo.demo.S` |
| `test/contract.test.mjs` | contract | must stay green |
| `test/core-*.test.mjs net-*.test.mjs` / `test/life-*.test.mjs balance.mjs` | core / life | |
| `src/main.js test/online.mjs README.md` | integrator | already wires everything |

Imports across packages are allowed only through: `protocol.js`, `data/*`, `sim/{layout,body,emit,state,api,target,world}.js`, `life/index.js`, `client/client.js`, `view/world/{index,goods}.js`, `view/people/index.js`, `view/fx/index.js`, `ui/{index,controls,audio,look}.js`. `sim/world.js` and `life/index.js` import each other: fine, as long as nothing runs at import time.

## 3. Data flow

```
buttons -> ui/controls.js -> client/hands.js -> net.press / net.sendInput -> net/game.js -> sim/world.js (host only, 30/s)
                                                                                             | calls stepLife at the end of a step
host: Sim S --encodeFrame--> net snapshot 15/s --> client/model.js (smoothed Maps) --> views and HUD
      fact(S, name, data) --> life listeners at once (score, jobs, loudspeaker) and --> net broadcast --> model.on(name, fn) in views
      shared(): lobby, round, jobs, looks, values --> model.round, model.jobs, model.lobby ... --> HUD
```

- The host runs the same path as a guest: his views read the model, never `S`.
- Views never decide anything. Rules never import views. `Math.random` and `Date.now` are banned in `sim` and `life`: use `S.rng` and `S.t`.
- Coordinates: metres, `x` right, `z` down in the grid text, cell middle at `+0.5`, `yaw` 0 looks along `+z`. The camera stands in the `+x +z` corner, so goods face `+z` (rows) or `+x` (columns). Tall walls are at the top and left, a low kerb at the bottom and right.

### Core and life

| core does | life does |
| --- | --- |
| All bodies while they are forced: stumble, slip, fly, lie, carried, tugged, hen suit timer | All npcs while `npcFree(n)`: brain, path, `moveNpc()` once per step |
| Items, boxes, racks, carts, big objects, spills, mopping, pallet refill, tills and queues | Who comes, what they want, patience, prices, slips, incidents, Mr. Crumb |
| Physical effect of `S.env` (closed gate, ice, tilt of the deck) and `launch` by the bus | When `S.env` changes: gate cycle, waves, power cut, bus |
| `work` for mopping, heaving, holding a shelf | `work` for apologising (`sorry`), fuse and freezer (`fix`): clerks in reach with `BTN.GRAB` and empty hands |
| Marks the last clerk who touched something: `item.by`, `npc.by`, `rack.by`, `spill.by`, and stamps `byT = S.t` | Decides from that who is blamed, who gets credit, who gets an award |
| Facts about physics | Facts about people and money. Sets `S.point` for the red dotted line |

Hooks that core calls in `life/index.js`: `startLife stepLife joinLife leaveLife actLife thinkBot charge takeItem giveNpc saveLife shareLife`. Functions that life calls: everything in `sim/api.js`, `press()` of `sim/world.js` for bots, `loadMap toSpawn placeClerk has modOf` of `sim/state.js`.
Leaving the store is life's check: a thief, fighter or animal that lies, lands or is put down within 1.2 m of a door is out (`fact out`), and `npc.by` gets the credit.

## 4. Net model

`net/game.js` maps on `shared/net.js`: tick 30, snapshotHz 15, inputHz 12.

**You own your feet.** While `clerk.st` is `WALK`, the owner's page moves the clerk with `sim/body.js` and sends `{ p:[x,z], y, m:[x,z], b, f }`. The host accepts the position through `createMoveGuard` (8.2 m/s, plus `guard.allow` for a lunge) and pushes it out of solids. Whenever the host takes or teleports a body it raises `clerk.f` (`placeClerk` or `f = (f + 1) & 7`). A position with an old `f` is ignored, the page adopts the host's position and blends the jump away. No other reconciliation is needed. Bots and npcs are walked by the host with the same function.

**Presses** (`net.press`, table `PRESS`) ride in the input frames, arrive exactly once and are applied before that frame's position, so each carries its own `[x, z, yaw]` and the wanted target `(k, i)`. The host takes the wanted target if it is in reach plus 0.7 m, otherwise the best one from `bestTarget`. It never answers no with a message, the picture corrects itself.
**Actions** (`net.act`, table `ACTIONS`) are requests with an answer: everything of `shared/lobby.js`, plus `apron look claim next hello`.
**Felt at once:** walking, lunge, swing, wind-up and the release of a throw play locally. The echo of my own fact (`by === model.meId`) is skipped if it was already played. A thrown thing leaves my hand at once as a ghost and is replaced by the host's item (P2).
**Fair hits:** the host tests shove, slap and catch against positions as they are now, with 0.25 m extra reach for guests. Catching has a generous radius. No rewinding.
**The scan rhythm** runs on the cashier's screen: `q` 0 to 2 is judged against `model.tills[i].p` at the red line, the host checks the serial `n` (current or previous) and the minimum time of 0.5 s.

**Phases.** `lobby.phase` (shared/lobby.js) is `lobby`, `countdown`, `play`, `results`. Its `play` covers a whole match. `S.round.phase` is the finer clock, run by `life/flow.js`:

```
break --(lobby says play)--> card 7 s --> open 150 to 210 s --> closing 10 s --> results 16 s --+--> vote 15 s in the Break Room --> card of the next day
                                                                                                +--> last day or single day: lobby.finish(final result) --> rematch votes --> break
```

`card`: store loaded, camera flight, news, the last 3 s count down, nobody moves. `results`: people can still run about, nothing counts. Action `next`: when all present people pressed it, the phase ends early. Solo: "Start a shift" on the title calls `start` at once, helpers come by themselves, no Break Room in between.

**Join** in the Break Room: you drop in. During a shift: you fall out of a box at `layout.delivery` within 3 s, crew scaling changes at the next day. **Leave**: hold is dropped, after 15 s (net.js keeps the seat) a helper takes over if the store has fewer than 2 clerks or the teams are uneven, otherwise the clerk is gone. More than 8 clerks: a helper leaves. **AFK**: `FX.AFK` and a line after 20 s, `CS.NAP` after 45 s, naps do not count for ready, next and votes, any input wakes.
**Host change**: `restore(saved, ctx, last)` builds the world from the checkpoint and then lays the last frame over it (`decodeFrame(last.snapshot)`, at most a tenth of a second old): positions, racks, items, npcs, cash, slips, tills. Private memory (who dropped what, shopping lists) comes from the checkpoint or is made up again. All times (`opensAt closesAt until`, job deadlines) move by `ctx.time - saved.sim.t`, so a pause costs nobody seconds. Nobody may hold something that does not exist.

**Checkpoint** at most 5 KB: `{ sim: saveSim(S) (0.5 to 3 KB), lobby (0.6 KB), life (at most 2.5 KB: stats per clerk, blame records, director clock, upgrades, npc lists as short arrays) }`. Saved every 4 s and at each change of `round.phase` (`ctx.save()`).

## 5. Snapshot

One self-contained frame, `encodeFrame(S)` to `decodeFrame(text)`. Fields have the same names on both sides, so `sim/target.js` and `sim/body.js` work on the Sim and on the model. Everything physical is in every frame, a lost message repairs itself.

| Row | Bits | Most | Bytes |
| --- | --- | --- | --- |
| clerk: id x z y yaw st act hold wind work fx f | 63 + 12 when holding | 8 | 75 |
| npc: id kind x z y yaw st mood want ask bag | 58 | 24 | 174 |
| item: id type (product if box) x z y r fly | 43 + 4 | 48 | 270 |
| rack: tilt, 10 slots of 4 bits | 46 | 13 | 75 |
| till | 39 | 4 | 20 |
| pallet: up to 4 products | 24 | 8 | 20 |
| cart with load | 79 | 6 | 59 |
| big object | 48 | 2 | 12 |
| spill | 27 | 14 | 47 |
| header: map, red line, env, cash, slips | about 90 | 1 | 12 |

Sum about 765 bytes, 958 characters measured, limit 1700 with wrapper. Normal: 440 characters. Caps: `LIMIT`, `TUNE.item.max` 48, `TUNE.spill.max` 14.
Shared keys: `lobby`, `round` (with `result` up to 5 KB), `jobs` (at most 10 rows, send at most 4 times per second: round x and z to 0.5 m), `looks`, `values`. Send a changing clock never: views count from `closesAt`.

## 6. What views get

`createWorldView createPeopleView createFx createUi createDirector` receive `{ scene3, model }` (ui also `stage net client controls sounds people game`) and return `{ update(dt, time), dispose() }`. They read `model` every frame and subscribe to facts with `model.on(name, (data, late) => {})`. Skip sound and particles when `late > 400`.

| HUD element | Reads |
| --- | --- |
| Button label, highlight, throw ring, cooldowns | `model.hands` `{kind, k, i, x, y, z, wind, lift, ring, shoveCd, slapCd, mash, scan}`, labels in `LABELS` |
| Clock | `(round.closesAt - model.clock) / 1000` |
| Cash tape and stars | `model.cash[team]`, `round.stars` |
| Complaint spike | `model.slips[team]`, `round.limit` |
| Jobs receipt | `model.jobs`, `JOB_NAMES`, badge from `job.by` |
| Loudspeaker | fact `say` with `LINES` and `fill()` |
| Crew strip, Break Room | `model.lobby` (view of shared/lobby.js), `model.people`, `net.me`, `net.isHost` |
| Results | `round.result` (type `Result`), final one also in `lobby.results` |
| Vote | `round.mats`, clerks standing on them, `round.until` |

`model.me` is my clerk: predicted position, newest state. `model.clock` is host time now, `model.time` the shown past.

## 7. Assets

| Asset | Source | Size |
| --- | --- | --- |
| People, animals, furniture, goods, hats | procedural, ported from the original `game.js` (line numbers in CODEMAP.md and in the briefs) | 0 |
| Signs, labels, posters, icons, faces | canvas textures drawn at start, one 1024 atlas per kind | 0 |
| Fonts Bagel Fat One, Fredoka | library `store-clerk/fonts`, copied by `build.mjs` | 64 KB |
| 16 sounds, one music loop | library `store-clerk/snd`, copied by `build.mjs` | 374 KB |
| Everything else you hear | `shared/audio.js`, generated | 0 |
| Cover | `art/cover.jpg` from the running game, made last | under 300 KB |

Whole package under 3 MB, today 1.6 MB. No Blender and no downloads needed. Do not add models: the hand-made look of the original is the style.

## 8. Performance budget

Measured in the busy Corner Shop and in Rival Stores with 8 clerks and 20 shoppers, `scene3.gfx.stats()`, shadows included.

| | Phone (medium) | Desktop (high) |
| --- | --- | --- |
| Draw calls, all / world / people / effects | 120 / 60 / 40 / 20, never above 200 | 160 |
| Triangles | 150k | 250k |
| Shadow map | one sun, 1024, every second frame | 2048 |
| Post | one pass with small bloom, FXAA, vignette. No SSAO (it needs a perspective camera) | same, larger bloom |
| Particles alive | 120 | 300 |
| Real lights | sun and hemisphere, power cut: one spot per flashlight, at most 2 | same, at most 4 |
| Step of the simulation on the host | under 4 ms on a phone, 8 clerks and 24 npcs | under 1.5 ms |
| HTML writes per frame | only changed text, no layout reads | |

Static things of a store are merged per material. Goods, people and spills are instanced. Shelf goods cast no shadow. Nothing allocates per frame. Quality never changes rules.

## 9. Tests

1. `npm test`: contract, core and life tests in Node, under 60 s together. Rules: each verb, tip meter and domino chain, breakage, catch, box counts (no goods appear or vanish), immunity (seven attackers cannot hold one clerk for 4 s), till, blame order, slips and stars, flow through a whole week, awards for everybody, bots never stuck for 5 s.
2. `node test/balance.mjs`: bots play 30 seeds per day and crew size, prints stars, slips, knockdowns, spills, blames, catches, idle time. Targets in DESIGN.md 10.2.
3. `test/net-room.test.mjs` with `testkit/fake-room.mjs`: 8 seats, latency 80 to 200 ms, 3% loss. Join, start, late join, leave, reconnect, host change in the middle of a shift, message rate, frame, event and checkpoint size.
4. `test/online.mjs` with `openLab`: two real pages, desktop and phone, about 60 s: both walk in the Break Room, guest clocks in, host opens, guest takes a box by touch and restocks, a shove is seen on both screens, results (short day through `window.__qa`), rematch. No console errors.
5. Look: `testkit/cli.mjs shot` for desktop, phone portrait and landscape, compared with section 6 of DESIGN.md. Draw calls with `cli.mjs stats`.

## 10. Commands

```
cd /home/games/online/games/store-clerk
node --test "test/*.test.mjs"
node build.mjs                          the game, dist/
node build.mjs --dev world              your demo page, dist/dev/world/dist (also people, ui)
node /home/games/online/testkit/cli.mjs shot /home/games/online/games/store-clerk/dist/dev/world --solo --view phone --run "__demo.play('timber')" --wait 1200 --out <scratch dir>
```
`--run` is executed first, then `--wait` ms pass, then the picture is taken. Views: `desktop wide phone landscape small`.

In a demo page: `__demo.open({ map, clerks, phase, mode, busy })`, `__demo.play(name)`, `__demo.look(x, z, zoom)`, `__demo.follow(id)`, `__demo.stats()`. Phases `break card open closing results vote`. Names to play: `spill mopped timber boss thief animal carry paper star rush lastCall allHands dark five speak`, or any fact name with its data.

A browser start takes 20 to 60 s because all teams share the slots, so test rules in Node and take pictures in batches. Commands run longer than 100 s: start them in the background.
