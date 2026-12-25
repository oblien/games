# Mosslight: plan

One island day of ridiculous festival games for 1 to 8 people. `docs/DESIGN.md` says what it should feel like, `docs/CODEMAP.md` what the old code does, this file what we build and how the parts meet.
**Where DESIGN and PLAN differ, PLAN wins** (section 2 lists every change). The old game stays untouched in `mosslight/` as the reference; nothing in `src/` imports it.

State of the skeleton, measured on Dec 25: 90 of 90 Node tests pass. Two in-memory parties play from the bell to the podium and a whole short day to the results, with a person who leaves and a Local who takes over. In the real ONVO room (desktop and phone, 40 ms) both players appear, walk with real keys, fly to the Lily Stage with four Locals, play Hot Duck to the end, and "Make host" on the island keeps slots and names. No page errors. The old scene costs 266 draw calls and 280k triangles there. `node build.mjs` gives 1.13 MB with one copy of three.

## 1. Scope

| | Must (ships tonight) | Should, in this order | Could |
|---|---|---|---|
| Day | gathering, programme, cannon, glow, last place picks, ceremony, results, "Another day!" · Open Island with calls and bell · Rivals for two · solo with Locals | perks on the podium | Bath Night (boss only) |
| Events | Hot Duck, Splash War, Cloud King, Soggy Rally, Counting Sheep, Egg Snatch, finale The Big Bath | Balloon Heist, Feather Dash, Mystery Build (all on the owner's list) | dragon specials |
| Between events | Crown Chase, Mayor Says | odd jobs pay glow | |
| Rules | splash, drops, ducked, Duck Toss · Pocket Squirter and Bucket · pranks Bubble, Umbrella, Honey, Wind Horn, Giant Shroom · twists Moon Jump, Tiny Town, Big Heads, Quack Day | Swap Whistle, Bee Jar, Duck Bomb, Balloon Sling · Rain, Turbo, Windy, Fog | Reed Blower |
| Island | every activity of today: shards, shrines, fishing, ducklings, building, wings, rings, chests, chimes, targets, cars, dragons, night switch, map, journal | stickers | |
| People | travellers with faces, eight emotes, 1 lantern that grows with glow, hats, wings, ducks, companions up to level 12 · seven Locals · Mayor Puddle · Old Mossback | levels 13 to 30 | companion tricks |
| Look and sound | day cycle, sun shadows, water, grass, sky, petals, fireflies, post on desktop · music per phase · every moment in DESIGN 7.4 heard and seen | rain and fog with their twists, god rays | |

**Cut order when time runs out**: Could, later pranks and twists, perks, stickers, Mystery Build, Feather Dash. **Never cut**: the duck, the toss, Mayor Says, the turtle, the lighthouse, late join, old saves.
An event, prank or act exists for the director, the bell and the menus only when it is listed in its registry (`DEFS`, `PRANK`, `ACTS`). Unfinished work never breaks the game, so list it when it plays well and not before.

## 2. Skeptic's changes to the design

| Design | Problem | Decision |
|---|---|---|
| Soggy Rally with driver and gunner | the gunner aims from a car another browser simulates: every shot is judged two trips late. Sitting is dull on a phone, odd head counts break pairs, a seat swap costs a second start | **everybody drives an own car** (car id = slot) **and splashes from it**. Two coast laps, one heat, the race ends 12 s after the winner or after 100 s. Five hits within 6 s spin the target: 1.1 s, speed x0.4 |
| Pick phase of 8 s | three times eight seconds of waiting | the pick runs on top of the interlude: `fest.pick` is open for its first 8 s, everybody keeps playing |
| Travel by events: "hits in 8 batches per second" | still a second channel to keep in step | **shots cost no messages at all**. `fire` is a flag in the pose, every client draws the jet itself (`frame.shots`), the host runs the weapon clock and confirms with one `fx` row per hit |
| Motion: 7 players at 10 Hz | cars and dragons look rough at 10 Hz | one packed frame of 23 to 27 characters at 14 Hz. Measured with 8 people: 113.8 of 120 messages per second |
| CODEMAP 13.2: every action through `act()` | grab, prank and splash need no answer and would eat the event budget | they are counters and flags in the motion frame: a lost frame loses nothing. `act()` stays for choices and island actions |
| Two people | six bodies, but the friends may never meet | sides "against" by default, Locals show mercy, the feed only shows lines with a person in it, Rivals is offered first when exactly two are here |
| Eight dragons at once | heaviest scene | dragons are merged to 4 draws at most, breath of others is one ribbon, no shadows from dragons on phones |
| Text "The host changes when the host leaves" | not how ONVO works | host gone: freeze, "Mayor Puddle is having tea", up to 60 s, then everybody is back on their own island with a message. The host changes only through "Make host" |

**Is it fun with 2, 4, 8?** 2: Rivals plus duels inside a crowd of four Locals. 4: two against two with Locals as spice. 8: no Locals, two hot ducks, two shepherds, four against four. The numbers per head count are in DESIGN 3.3 and 8.4. The test for every event: *somebody laughs at somebody else within 20 seconds.* If an event does not do that with Locals in the demo page, change numbers before adding features.

## 3. Architecture

```
 every client                                    only the host (also solo)
 ┌────────────────────────────────────────┐      ┌──────────────────────────────────────────┐
 │ play/controls -> Intent                │      │ sim/index   options for shared/net.js      │
 │ play/self     own body, core/body.js   │─────>│ sim/master  seats, weapon, drops, ducks,   │
 │ play/peers    others, 110 ms behind    │motion│             push, carry, things, Locals    │
 │ play/session  net + Frame              │<─────│ sim/director day, cannon, glow, ceremony   │
 │   │ frame, once per picture            │ snap │ sim/acts    crown, mayor, bath             │
 │   ├─ world/  island, light, cars,dragons│shared│ sim/pranks  sim/mind  sim/sandbox (island) │
 │   ├─ cast/   people, things, effects   │  fx  │ events/*    one file per event             │
 │   ├─ audio/  sounds, music             │      └──────────────────────────────────────────┘
 │   └─ ui/     HUD, menus, profile       │        core/* tables and codecs   rules/* old island rules
 └────────────────────────────────────────┘        (both pure: no DOM, no three.js, no Math.random, no Date)
```

| Folder | Owner | Files (● exists and works, ○ to write) |
|---|---|---|
| `src/core/` | **contract** | ● `protocol` `content` `tempo` `sites` `types` `ids` `body` `field` `arc` `ray` `worldpack` `mesh` |
| `src/rules/` | **contract** | ● 11 old pure modules, 40 ported tests |
| `src/sim/` | core | ● `index` `master` `director` `sandbox` `mind` `pranks` `acts/index` ○ `acts/crown` `acts/mayor` `acts/bath` `awards` `draft` |
| `src/events/` | events | ● `index` `tools` `hotduck` ○ `splashwar` `cloudking` `rally` `sheep` `eggsnatch` `heist` `feather` `build` |
| `src/play/`, `src/ui/`, `src/main.js` | play | ● `session` `self` `peers` `controls` `camera` `ui/strings` (first versions), old `camera-input` `dashboard` `dragon-aim` ○ `island-actions` `aim`, `ui/hud` `ui/screens` `ui/journal` `ui/map` `ui/profile` `ui/emotes` |
| `src/world/`, `src/audio/` | world | ● `index` (first version on the old render modules) ○ `day` `water` `grass` `sky` `weather` `chunks` `dressing` `cars` `dragons` `quality`, `audio/cues` `audio/music` |
| `src/cast/`, `art/` | cast | ● `index` (old avatars and coloured balls) ○ `rig` `traveller` `pose` `faces` `duck` `wardrobe` `pets` `mayor` `mossback` `things/*` `effects` `tags` `portrait` |

Contract files are fixed. If one must change, make the smallest compatible addition and report it. `core` applies additions to `src/core` and `src/rules` when two packages need the same.

### Conventions that cause bugs when forgotten
- **Yaw 0 looks to -z**, forward is `(sin yaw, 0, -cos yaw)`. A three.js object uses `rotation.y = -yaw`. `shared/gfx.js` assumes models that face +Z: turn models by PI or do not use its follow camera.
- **Slots.** A traveller is a slot 0..7, given out by the sim, published as `people[slot].id`. Never use `net.me.index` (it passes 7 when Locals are in the roster). When a Local takes over, the slot, side, score and colour stay.
- **Time** is `frame.now` = `net.time()` in ms, the same on every screen. Never `Date.now()`. Durations go through `dur()` of `core/tempo.js`, so a test can play a day in a minute.
- `frame.*` objects are reused every frame. Copy what you keep.
- On the host `ent.kind` is a number (`KIND.crate`), in `frame.ents` and `hud(v)` it is the name.
- three must come from the root `node_modules`. `build.mjs` has the alias, demo pages built with `node build.mjs demo <name>` too.

## 4. Network

| Channel | Direction | Rate | Content | Size |
|---|---|---|---|---|
| motion | each client -> all | 14 Hz | `encode(Motion, m)` | 23 characters, in a car 27 |
| snapshot | host -> all | 15 Hz | `encode(Snapshot, { seats, ents, nums })` | see below |
| shared | host -> all, on change | rare | `blocks` ≤ 1,320 · `isle` ≤ 2,800 · `fest` 350 · `event` ≤ 1,200 · `people` 1,050 | bytes |
| fx | host -> all, reliable | batched per step | rows of `FX` | 20-40 each |
| action | client -> host, reliable, answered | on press | `ACTIONS` | |

Snapshot = 15 + 32 per person (49 with a shove and a warp) + 12 per thing: **199** characters with 2 people and 10 things, **512** with 8 and 20, **752** with 8 and 40, worst case **980** (all with warp and push, 48 things). Limit 1,700.
Measured with 8 people in Hot Duck: 113.8 motion messages and 3.8 events per second for the whole room (limits 120 and 160). The host alone may use 20 events per second: `fx` rows of one step travel in one message. **Never put a per-shot or per-frame thing into `fx`.**

**Who decides what**

| Thing | You see at once | Truth |
|---|---|---|
| Your movement | `play/self.js` runs `stepBody / stepCar / stepDragon` of `core/body.js` | you. The host checks speed and bounds and answers a jump in position with a warp |
| Being pushed | - | host raises `status.push.n`, your client calls `shove()` on its own body once per number. In a car a shove is a spin |
| Being moved (event start, tossed out, umbrella) | - | host sets `status.warp {n}`. Your client jumps there and answers with `motion.ack = n`. Until then the host ignores your frames |
| Splash | jet, sound, spark on whoever `frame.shots[].on` names | host: weapon clock, rewinds the others to what you saw (`NET.viewDelay` 110 ms plus your trip, 450 ms at most) |
| Grab, prank | hand reaches | `motion.grab` and `motion.prank` count presses modulo 8 |
| Carried by somebody | body sits on the carrier's hands on every screen | `status.holder` |
| Speed and forbidden buttons | - | the host multiplies all reasons into `status.pace` and `status.lock`. The controller obeys and needs no event knowledge |
| Cannon, sheep, throne, balloons, boss, gates | - | pure functions of `fest.fly` or `event.seed` and the clock: no traffic. `def.scene(doc, now, out)` |
| Score, glow, places, awards | - | the host only |

**Other travellers.** `session.handlers.signal` reads the frames of all guests directly (one trip) and the host's copy in the snapshot as a fallback (two trips). The newer frame wins, shown `NET.viewDelay` = 110 ms late, 160 ms of careful guessing at most.
**Fair dodges and hops.** Ask `g.past(i, ms)` 250 ms after the moment: it is the body by its owner's own clock.
**Locals** are simulated inside `master.step` with the same bodies, tanks and cooldowns as people. `ctx.addBot/removeBot` only keep them in the roster. An event gives them `think(g, seat) -> Intent`, built from `g.mind(i)` (`go flee wander foe shoot grab prank often dist`). Without `think` they idle.
**Late join.** Free slot outside a running event: umbrella over the green. During `play`: takes the Local with the lowest score (body, side, score). No Local left: `def.join(g, seat)` or spectator in the Mayor's balloon (`form 'watch'`).
**Leaving in an event**: a Local takes over slot, body, side and score for good. **4 s without connection, or 25 s without input in an event**: a Local plays for the person (`people[slot].auto`). Their client shows the host's copy of the body and sends `busy: true`. The first real input sends `busy: false`, the host answers with a warp to the body's place and they are back.
**Host change** ("Make host"): the old host sends a fresh `checkpoint()` to the new one (that is `handover` of `net.js`), and the new one calls `restore(app, ctx, last)`. `last.snapshot` is at most 0.1 s old and holds every body, status, thing and counter, `last.shared.event` the whole event document. Only what the event keeps privately is missing: that is `e.x`.
**Host reload** (same person within 60 s): `restore(app, ctx, null)`, only the checkpoint. Bodies start at the event's `starts`, things come from `setup()`.

### Checkpoint (at most 7,900 bytes)
```
{ v: 2,
  w: packed island (packWorld),                                              68 empty, at most 4,121
  o: seat id of the owner of this island,
  f: fest without fly/land/sent, clocks as `left`,                           about 350
  p: [[seatId, slot, look, glow, level, [15 stats], ownerId?, team, wins]],  about 760 with 8
  e: { id, seed, at, who, teams, rows: [[slot, score, drops, formIndex, carry, role, out]], x: def.keep(g) }   at most 900, keep() at most 600 }
```
Written on every phase change, on join and leave, on a capture or elimination (once per second at most), and every 5 s. Together at most about 6,200 bytes.
**Coming back**: `master.open(id, { who, teams, seed, t0: now - at })` runs `setup()` again with the same seed, then `last.snapshot` (things, counters, status) or else the saved rows are applied, `start()` is skipped when `at > 0`, then `def.back(g, x)`. So chance in `setup()` must come from `g.rnd`, and `g.e` is **plain JSON with slots and entity ids**. Then the default works without a line of code: `keep` = `g.e`, `back` = `Object.assign(g.e, x)`.
**Old saves** (raw island of the old game, no `v`) load through `readWorld`. Wall-clock fires and wounds are dropped, all else stays.

## 5. The event interface

`src/events/hotduck.js` is the complete example, `src/core/types.js` has every field. In short:

```js
export default {
  id, camera: { distance, pitch, fov }, pranks: ['honey', ...] | [] | undefined,
  setup(g)      // at the call: g.doc.starts, clear, ride, mounts, rules, spawn things. Only g.rnd for chance
  start(g)      // GO
  step(g, dt)   // 30 Hz
  splash(g, who, victim, hit), target(g, ...ray), ducked, fluffed, landed, dropped, grab, action, join, leave
  think(g, seat) -> Intent        result(g) -> { rows: [{ i, points, place? }], teams?, note? }
  scene(doc, now, out)            // pure: derived things, ids from 64 up. The host calls the same function to judge
  decks(doc, now) -> [{x,z,r,y}]  // pure: extra round platforms
  hud(v) -> HudModel              // pure, on every client
  keep(g) -> small JSON, back(g, kept)
}
```
Rules for `g.e`: plain JSON, slots instead of seats, entity ids instead of entities (`g.ent(id)`), at most 600 bytes or write `keep/back`. Extra fields on an entity (`e.t`) are not in the snapshot: put what must survive into `g.e`.
Teams come from the director in `g.doc.teams` (slot -> 1..4). Events never draft. `g.golden` doubles `g.score()` by itself.
Main button: `hud().main.send` turns the press into `net.act('event', send)` and arrives in `def.action(g, slot, data)`.

**Scores to glow** (director): places among people only (ties share the better place), `GLOW.place`, `GLOW.team` + best, `GLOW.pairs`, last event x1.5, finale x2.5 or x3. Locals earn grey glow, in solo they compete for real.

## 6. The day

`free -> gather -> [call -> play -> home -> inter]* -> call bath -> play -> ceremony -> results`. Times in `core/tempo.js`.

| Phase | On the island | HUD | Buttons |
|---|---|---|---|
| `free` | Open Island. A call every 150 s: pill for 20 s, one tap and you fly. Others are left alone | quest line, map, pill | bell: Festival, Rivals, single event |
| `gather` | on the green, Mayor Says unscored | who is here, options for the host | host START (always allowed), guests I'M READY. Starts by itself never |
| `call` | card 3.5 s, cannon 2.5 s, 6 s on site, 3-2-1 | event card with three pictures and four words | look, aim |
| `play` | the event | `hud(v)` | |
| `home` | cannon to the green, podium 6.5 s | places, glow flies into the lanterns, perks (should) | emotes |
| `inter` | Crown Chase or Mayor Says, 35 s | on top for the first 8 s: "Your pick" with three cards, or "Ben is choosing" | |
| `ceremony` | lanterns rise, three medals, the lighthouse burns, title cards | one card at a time | emotes |
| `results` | on the lawn | table, awards, XP, unlocks | Another day! (all people ready: 5 s), Island |

Director rules are DESIGN 3.11. Draft: snake by glow; "together" puts up to four people on one side. With 2 or 3 people "against". Auto mood of the Locals: half a step per event so that the best person ends second or third among six.

## 7. State to picture

`session.update(dt, intent)` makes one **Frame** (`core/types.js`). Views read the Frame and nothing else, they never write to it and never call the sim.

| Frame | world | cast | audio | ui |
|---|---|---|---|---|
| `fest.hour`, `twist`, `champ` | sky, light, fog, wind, lighthouse colour | lantern glow, scale | music | clock icon |
| `fest.phase`, `t0`, `t1`, `last`, `medals` | podium, paper lanterns | poses, Mayor over the next site | song, stingers | screens |
| `event.doc` | arches, fountains' basins, hidden blocks (`frame.field`) | | | |
| `actors[]` | cars, dragons, grass bends, ripples | bodies, faces, tags, lanterns, drops, pets | steps, engines, wings | tags at the edge, table |
| `shots[]` | breath of dragons, wet spots | water jets, splash crowns | squirts | reticle tick |
| `ents[]` | - | all kinds in `KINDS` | ticks, bees, waves | marks |
| `hud` | - | - | last ten seconds | everything of the event |
| fx rows | crater rings on water, sky flash | bursts, feathers, stars | cues | feed, banners, numbers |

`frame.st` is your own Status (`tank drops prank carry lock pace`). `frame.phase` is the net phase (`solo live reconnecting host-away`).
**Cars and dragons belong to world, the person in them to cast**: world offers `island.saddle(slot)`, an Object3D that is valid after `island.update()`, cast copies its world matrix. `main.js` updates in the order island, cast, sound, ui.
**Counting Sheep must not leak.** While somebody has `form 'sheep'`: no tag, no lantern, no colour, no steps sound, no map dot, no feed. Same mesh, same walk cycle, same shadow as the derived sheep (`frame.ents`, kind `sheep`), drawn by the same code.

**Old Mossback** lies in the cove from the first minute as a mossy islet: cast always draws him (without a `turtle` entity asleep, nothing gives him away), his shell is `SHELL` in `core/sites.js`, terraces everybody can walk on, also out of the water. In the finale the entity `turtle` carries the act (`BOSS`) and its progress 0..255.

### Colours, a trap
The old shaders in `src/world/` (`light.js` three places, `dragon-fire`, `grove-scene`, `dragon-model`, `vehicle`) write display colours. That is right only without tone mapping and post. As soon as `createPost` or a tone mapping is on, each of them needs, after its last write: `gl_FragColor = sRGBTransferEOTF(gl_FragColor);` and then `#include <colorspace_fragment>`. New materials should be standard three materials with `patchMaterial`, `addWind`, `addRim` of `gfx.js`: they get sun shadows for free.

## 8. Assets

Everything small enough to stay code. Package limit for this game: **8 MB**, first playable frame after at most 2 MB.

| Asset | Source | Budget |
|---|---|---|
| Island, trees, rocks, bridges, coast, Dragon Lands | generated, old code in `src/world/` | 0 |
| Water, grass, sky, clouds, weather, particles, tags | `shared/gfx.js` | 0 |
| Traveller body, hats, wings, pets, ducks | code first (rounded shapes, one skinned mesh, `cast/rig.js`). Blender parts with the same names replace them one by one: `art/blender/traveller.py` | 600 KB |
| Old Mossback (22 m, shell garden, eyes), Mayor Puddle and balloon | Blender: `art/blender/mossback.py`, `mayor.py`. A simple code version comes first, so the event never waits for a model | 900 KB, 400 KB |
| Songs | 14 ready songs of `shared/audio.js` (generated) | 0 |
| Effects | 160 ready sounds plus recipes of our own (goose, sheep, bad human baa, Mayor's croak, boing) | 0 |
| Icons | `stage.js` and `input.js` icons, inline SVG for events and pranks | 40 KB |
| Cover | real gameplay, 1600 x 900, `art/cover.jpg` | 350 KB |

GLB goes to `art/export/` and is served as `./assets/<name>.glb`, loaded with `shared/assets.js`. Blender only through `testkit/blender.mjs`. Every downloaded or reused asset gets a line in `art/CREDITS.md` (source, licence). No download is needed for the plan.

## 9. Performance

| Per frame | Desktop high | Phone medium | Phone low |
|---|---|---|---|
| Pixels | 2.2 MP | 1.15 MP | 0.8 MP |
| Draw calls, everything | 240 | **180** | 120 |
| Triangles | 900k | **380k** | 250k |
| of these world (chunks, trees, grass, water, sky) | 110 calls | 75 | 50 |
| travellers 8 x 2, their gear, tags | 40 | 32 | 24 |
| things and effects | 35 | 30 | 20 |
| cars and dragons near you | 25 | 20 | 14 |
| sun shadow pass | 2048, 70 m | 1024, 35 m | characters only, 1024, 28 m |
| Post | bloom, grade, vignette, msaa | grade in one pass, small bloom | none |
| Particles | 1,200 | 700 | 350 |
| Grass tufts | 24,000 to 55 m | 10,000 to 34 m | 4,000 to 22 m |
| CPU per frame outside three | 4 ms | 6 ms | 6 ms |
| Host simulation step | 1.5 ms average, 5 ms worst | | |

Rules: levels come from `island.quality` (`quality.use(part)`), never from your own guess. No allocation per frame in loops over people or things. No new materials after loading. The old boot blocks for seconds: load in slices of at most 50 ms with progress, the player may walk before Dragon Lands and the far coast exist. Block edits rebuild one 16 m chunk, not the island (today 45-70 ms). There is no GPU on this machine: judge `stats()` (calls, triangles), not the frame rate.

## 10. Tests

| What | Where | Who |
|---|---|---|
| Island rules, unchanged assertions | `test/rules/*.test.mjs` (40), the same old ones against `mosslight/` in `test/*.test.mjs` (40) | nobody may break them |
| Contracts: sizes, stamps, packing, looks | `test/contract.test.mjs` | core |
| Party in memory | `test/party.test.mjs` with `test/harness.mjs`: `openParty` (real net.js, clients, latency), `bare({ people, locals, seed })` (only the simulation, for balance and whole days), `pilot` | core |
| Director, acts, pranks, takeover, checkpoint | `test/sim-*.test.mjs` | core |
| Room budget with 8 firing, loss, reconnect, Make host, host reload | `test/net-*.test.mjs` | core |
| Each event with 2, 4, 8 bodies | `test/events-*.test.mjs` | events |
| Controller, warp, push, island actions, profile merge | `test/play-*.test.mjs` | play |
| Pictures | demo pages in `test/demo/` (`still()` all forms and kinds, `live()` a real festival in one page) | world, cast, play |
| Real room | `test/online.mjs` | integrator |

Pictures on this server: one frame of the old scene takes about 5 s in software with MSAA under load. `src/world/index.js` therefore turns MSAA off and the pixel budget down when `globalThis.__QA__` is set. Keep that switch, give `shot()` a `timeout` of 60000 or more, and let only one player of a room draw (`draw: ['first', false]`).
`bare()` runs about 30 times faster than real life with 7 bodies on this busy server (1.1 ms per step), `openParty` about 3 times. Plan test lengths with that: 20 short days at `setTempo(0.3)`, not 200.
Virtual time: an action answered by the host only resolves while `party.run()` runs. Never `await` it before. Keep each file below a minute on a busy machine.

**The real-room scenario (about 60 s, `test/online.mjs`)**: two players, `desktop` and `phone`, 40 ms latency, `setTempo(0.12)` on both. 1 both see each other within 8 s. 2 the guest walks 5 m with real keys, the host sees it within 0.3 m. 3 guest rings the bell for Hot Duck, both land on the Lily Stage, somebody goes bang, places are the same on both screens. 4 host taps START THE FESTIVAL, phases run to `results`. 5 in the middle the guest's connection drops for 3 s: same slot, same score. 6 `makeHost(guest)` during an event: clock within 1 s, scores equal, the event ends. 7 a third player joins during `play` and moves within 5 s. 8 no page errors, no warnings in `net.stats`, no refused messages.

## 11. Who builds what

`core` (rules, day, acts with the finale, net, tests) · `events` (eight events) · `play` (controls, camera, HUD, screens, journal, profile, main) · `world` (island, light, water, sky, cars, dragons, speed, audio) · `cast` (people, things, effects, models, cover). No file has two owners. Until the others are done each package works against the skeleton, `still()` and `live()`.

**Wiring for the integrator** is in the structured plan. In short: `src/main.js` already creates everything in the right order; each package keeps its factory name and signature.

## 12. What the skeleton does not do yet

Known and expected: the Lily Stage, bell, podium and all things are coloured balls or invisible. `gather`, `pick`, `inter`, medals, twists, Rivals and calls are not played. A running event does not survive "Make host" or a reload (the day goes on with the next event). The old island activities work on the host (`sim/sandbox.js`), the client half (`use()` and friends of the old `main.js`) is not ported. Boot is one long task. In the busy real room `net.stats.retries` was 29 of 72 events: worth a look by core.

## 13. Risks

1. **Counting Sheep leaks** through a tag, a sound, a different walk or the order of drawing. Test with two screenshots of the same moment: shepherd and sheep.
2. **Eight dragons** on a phone. Measure with `live({ event: 'eggsnatch', locals: 8 })` before adding detail.
3. **Post and the old shaders** (section 7, Colours). Compare screenshots before and after.
4. **The motion budget has 6 messages left.** Nobody adds a stream.
5. **The finale is the biggest event** and the last thing people remember: core builds it before pranks and twists, with a simple turtle.
6. **Boot on phones.** One long task and a joiner misses ONVO's deadlines (seen on this busy server).
7. **Locals that annoy.** Two on one person at most, never the last scrub, no toss on somebody who was a duck within 6 s.
