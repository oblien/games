# Undertow: build plan

Read in this order: `S/swarm/BRIEF.md` (safety, platform), this file, your package brief, then the parts of `docs/DESIGN.md` named here. DESIGN.md has every number and the look. Where this plan differs from DESIGN.md, this plan wins. The code of today's prototype is described in `docs/CODEMAP.md`; the old files are only a reference now.

S = the scratch folder named in the brief. All paths below are relative to `games/nightfall/`.

## 0. Where we stand

The skeleton is not a set of empty files. **It is a playable round without art.** Rules, wind-ups, sealed network, referee, prediction and stand-ins for every part on screen run in the real ONVO player.

| Checked on Dec 25 | Result |
|---|---|
| `npm test` | 18 tests: contract, rules, rooms in memory, referee, client model. All pass, about 30 s on the loaded machine |
| `node test/rounds.mjs 6 4,6,8,10` | 24 rounds with wind-ups only, all end, four different endings (Launch, all Lurkers out, caught, sabotage), mean 1.4 to 4.1 min. The crew wins too often: 67 to 83%, on Black Trench 5 of 5 |
| Ten seats in a fake free room | snapshot frame at most 982 of 1,700 bytes, 0 messages too large, 0 errors. Whole ten-player rounds: checkpoint under 7.2 of 7.9 KB |
| `node test/online.mjs --lab plain` in the real ONVO player, 3 browsers | start, walk, flood, statements, votes, lost connection, run, results, rematch: passed on the loaded machine in 85 s, checkpoint 4.9 KB, no warnings |
| `node test/online.mjs --lab plain --referee`, 3 browsers | live, start, walk through the server referee: passed |
| Host reload, leaver, late joiner, new host during a meeting | same roles, same charge, guests stay live |
| Pictures of `dist-lab/plain` in the ONVO player | title, tide, blackout, meeting on phone and desktop |

Not proven yet: feel on a real phone, balance, anything that looks good. That is your job.

## 1. Skeptic's verdict

**Is it fun with 2, 4 and 10?**

| People | Problem | Decision |
|---|---|---|
| 1 | Classic hidden roles are dead alone | Wind-ups that work, lie, accuse and can be read. They are half of this game, not an extra |
| 2 | "One of us two" is no secret. Deep Trouble with 6 wind-ups is fine but not special | Deep Trouble works from the first minute. Odd Fish (spot the human) is the best game for two, but it is a second game: **last item of core**, only when Deep Trouble is finished |
| 4 | One kill decides too much | Wind-ups fill to 8 by default. Own numbers per lobby size (`LOBBY`) |
| 10 | Meetings explode, phones drown | Statements with two taps, 28 s floor, quick close when three quarters voted, at most 8 claims each |

**What carries the fun.** 1. Buddy jobs: you need a partner and the partner may be the Lurker. 2. The sea takes a third of the lab every tide, so nobody can play it safe. 3. Red strings: a lie shows up as a contradiction on the screen, without voice. 4. Every round ends in a run, not in a table. 5. The Truth Tape shows who lied.

**Changed against DESIGN.md:** Blackwater, Night Shift, Hermit, Captain, Reverse Flow, pets and swordfish are cut for tonight. Black Trench is a must (the owner asked for two maps, the data is done and checked). When everybody human has voted, wind-ups vote at once. A run ends the moment enough crew are aboard. A meeting clears a running sabotage. A body or button meeting with 20 s or less on the clock counts as the tide meeting. Results lead to the lobby, a majority of rematch votes starts the next round at once.

## 2. Scope

**Must (tonight, polished):** Deep Trouble for 1 to 10 on Reef Lab and Black Trench · three tides that flood wings · 18 solo jobs · Twin Crank and Crossed Keys with secret spoiling · kill, body, report, button, tunnels · Deckhand, Medic, Plumber, Spark, Tracker, Stalker, Inkjet, Puffer, Mimic, Clownfish · Pressure Breach, Blackout, Kraken Grip, Slam · meeting with statements, claims, red strings, spotlight, sealed votes, exit scene · Launch, Last Swim, Last Breath · cameras and vitals · ghosts with Plankton Rush · wind-ups on three levels · five Tide Cards · looks, levels, Truth Tape, awards · host mode with sealed views, reload, handover, late join, reconnect · referee mode with the same rules · phone portrait and landscape, desktop, gamepad.

**Should (in this order, only on top of a finished must):** Lookout, Coroner · Heavy Crate, Blind Claw · Code Red, Static · ghost haunts and bets · door log panel on Black Trench · Barnacle, Janitor · Uniform Day · Odd Fish · second exit scene per map.

**Could:** Drill the Core, Make the Beds, Captain, more hats. Everything in the data tables has `built`. Set it to `true` only when the rule, the picture and the sound exist. The conductor never deals what is not built.

## 3. Architecture

```
            host browser or solo                              operator's room worker (optional)
  sim/conductor.js  createRules()  <- data/*.js           net/referee.js  -> the same sim/conductor.js
        | view / mine / shared                                   | the same three functions
  net/session.js (net.js + seal.js)  <------ one Session ------> net/session.js (referee door)
        |
  client/model.js    predicts me, smooths others, turns changes into cues  ->  Frame
        |
  main.js loop:  hud.poll -> model.update -> director -> world -> actors -> hud -> sound -> draw
```

- **Rules are pure.** `src/sim`, `src/data`, `src/jobs/logic.js`, `src/jobs/duo.js`, `src/story/tape.js`: no DOM, no three.js, no `Date`, no `Math.random`. A test checks it.
- **Three ways out of the rules, no fourth:** `shared(s)` for everybody, `mine(s, seat)` for one seat, `view(s, seat)` for what one seat perceives now. A secret never leaves in any other way.
- **Parts on screen read the `Frame` and nothing else.** Only the HUD talks to the session (`session.act`).
- **Coordinates:** map metres, x east, y south. Angles 0 = east, PI/2 = south. In 3D `position = (x, height, y)`, `rotation.y = PI/2 - facing`, models look along +Z. Rule time in ms from `session.time()`.

### Files and owners

| Files | Owner | State |
|---|---|---|
| `src/sim/{conductor,state,flow,acts,alarm,sight,claims,plankton,reach,deck}.js` | core | works, see section 6 for open points |
| `src/sim/bots.js` | core | first brain: works, helps, hunts, reports, votes. Grow it to DESIGN 4 |
| `src/net/{protocol,seal,session,referee}.js`, `src/net/referee-entry.mjs` | core | works |
| `src/data/{config,maps,kits,sabotage,cards,claims}.js` | core | complete |
| `src/story/{tape,progress}.js` | core | loads and saves, first lines of tape and awards |
| `src/client/model.js`, `dev/scenes.js`, `test/rounds.mjs`, `test/unit/{contract,rules,net,model}.test.mjs` and new ones except the two of jobs | core | works |
| `src/world/**`, `art/package/world/**`, `art/credits/world.md` | world | stand-in |
| `src/actors/**`, `src/data/looks.js`, `art/credits/actors.md` | actors | stand-in, table complete |
| `src/hud/**`, `src/data/strings.js`, `art/package/hud/**`, `art/credits/hud.md` | hud | stand-in, texts started |
| `src/jobs/**`, `src/audio/**`, `src/data/jobs.js`, `test/unit/{jobs,audio}.test.mjs`, `art/credits/jobs.md` | jobs | buddy rules work, job check only counts steps, sound silent |
| `src/main.js`, `src/client/{parts,director}.js`, `dev/plain/**`, `build.mjs`, `onvo.json`, `package.json`, `README.md`, `test/{online,shots}.mjs`, `art/{cover.jpg,CREDITS.md}`, removal of old files | integrator | works |

Rules for working in parallel: write only your files. Need something from another part? Read `client/parts.js` and `client/model.js`, it is probably there. If not, work around it and say so in your final message. In data tables you may change values and add fields, never rename, reorder or remove. Do not touch the old flat files in `src/*.js`, `src/style.css`, `referee.mjs`, `test/*.mjs` that are not listed above.

## 4. The contract

Types are in the code, this is the map. **`src/net/protocol.js`** Shared, Mine, View, Input, actions. **`src/client/model.js`** Frame, ActorFrame, Cue. **`src/client/parts.js`** World, Actors, Hud, Panel, Sound. **`src/sim/reach.js`** Choice. **`src/sim/deck.js`** Deck and Plan.

### 4.1 Data on the wire

| Channel | Content | Size | Rate |
|---|---|---|---|
| Motion, host to all | `sealViews`: one text with one sealed section per connected guest. Section = own state 16 B, +7 B per visible actor, +3.5 B per body, +4.6 B per thing, +3.8 B per effect, +5 B sonar, +3 B plankton, +4 B buddy job. Cut at 120 B, least important last | 9 guests: quiet 212, typical 527, busy 1,022, everybody visible 1,337 characters. Measured mean section 49 B | 12/s |
| Motion, guest to host | `sealInput`: position, facing, speed, warp number, hold, stick | 15 characters | 10/s, 9 guests = 90/s |
| Sum | 12 + 90 = 102 of 120 motion messages per second in a free room | | |
| Event, shared | only top-level keys that changed: `lobby 1.0 KB, cast 1.6 KB, round 130 B, lab 60 B, work 146 B, alarm 179 B, meet 1.4 KB, run 125 B, night` | all together at most 4.4 KB | on change |
| Event, private | `mine`: role, jobs, truth, notes, keys | at most 0.95 KB | on change, checked 10/s |
| Event, action | name + small JSON, answer or error code | < 200 B, `job` proof <= 700 B | on demand |

Sealing: ChaCha20 with a key per seat, delivered in `mine.key`, new after every connection. A modified client that records all frames learns nothing about others.

### 4.2 Actions (`session.act(name, data)`, all cleaned in `protocol.js`)

Lobby: `ready option start cancel rematch toLobby` (lobby.js) `look card emote wish`. Tide: `work step job duo turn spoil kill report button kit sabo fix hatch ride watch read dash`. Meeting: `say vote words bet taunt`. Reserved for Odd Fish: `net paint whistle snip dirty`. Errors are codes, texts in `data/strings.js` (`errorText`). Events with name `emote {i,n}` and `taunt {i,n}` arrive as cues.

Things you **hold** (`Input.hold`): board, burp, valves, breaker, push door. Progress comes back in `view.me.hold`. Everything else is one action. `choices()` says which is which.

### 4.3 Phases (`shared.round.phase`)

`lobby` → `deal` 6 s → `tide` 90/80/70 s → `flood` 2.5 s → `slam` 2.5 s → `alibi` 9 s → `floor` 18/28/60 s → `reveal` 3.5 s → `exit` 5 s (2 s if nobody) → `tide` … → `masks` 1.8 s → `run` 25 or 47 s → `win` 5 s → results (lobby.js, 20 s).

### 4.4 Cues

`f.cues` holds what happened since the last picture. Full list with fields in `client/model.js`. `fx` cues are local moments (FX in protocol.js): you get one only when this player could see or hear it, `i` is -1 when it was only heard.

## 5. Net model on shared/net.js

- `createNet`: tick 30, snapshots 12 Hz, inputs 10 Hz, checkpoint every 5 s, `privateReplies: true`. The host's own picture comes straight from the state at 30 Hz.
- **Movement:** the owner moves its body at once with `plan.slide`. The host accepts the claimed position with a speed budget of 112% and the same walls. When the host moves somebody (meeting, tunnel, slap) `warp` changes and the client snaps. More than 1.6 m apart for 0.5 s: the host's place wins.
- **Checkpoint** (public in the room): `{ o: lobby, night, looks, round id, n, z }`. `z` is the packed state, compressed and encrypted. Its key lies in the host's own `game.storage`. The host reloads, finds the key, the round goes on. Without the key (3 s) the lobby opens with all scores.
- **Handover** ("Make host"): the whole packed state goes privately to the new host, new seat keys follow.
- **Leaver:** body stands 3 s, then a wind-up plays on with the same role. **Late joiner:** takes over a living wind-up after 5 s, watches when there is none. **Asleep for 45 s:** a wind-up helps out until the first touch.
- **Referee:** `snapshot.rulesOnly` switches `session.js` to the referee door. Same `Session`, same `Frame`. Checked with three browsers in a real room. The server also splits chat and voice. `dist/referee.mjs` is one file without dependencies.
- **Trust (README must say it):** without the referee the roles live in the host's browser and can be inspected there. Other players receive only their own view. ONVO chat and voice reach everybody, so ghosts have their own silent emotes and chat lines.

## 6. Rules core: done and open

`createRules({seed})` → `init join leave presence input action step shared mine view pack unpack open reopen`. The state is plain JSON (`state.js`), `pack()` leaves defaults out.

**Open, in this order:**
1. Not produced yet although the wire has room: things `print` (wet steps after a tunnel, 6 s), `wake` (Stalker), `tag` (Tracker's mark for its owner, a = actor), door log `s.passes` at the four gates of Black Trench, goals and score of the puffer ball, `highfive` only when both are there.
2. Wind-ups (section 7) and the balance.
3. `src/story/tape.js`: all moments and awards of DESIGN 9.2 and 9.3, with map dots. `src/story/progress.js`: deeds, merge of the old `undertow` record.
4. Spotlight answer, last words, bet pearls, haunt: the actions exist, finish the effects.
5. One test per rule in DESIGN 2.3 to 2.9.
6. Should list of section 2, `src/sim/oddfish.js` last. It is its own `mode: 'duel'` with phases of its own, the hub plus one wing, workers as actors 2 to 11, all grey. The lobby offers it only when `DUEL_BUILT` in `data/config.js` is true, and that needs rule, picture and HUD.

## 7. Wind-ups

`runBrain(state, actor, dt, ctx, rules)` runs for wind-ups, leavers and sleepers. A brain may read only `m.view`, `m.mine`, `m.shared`, `m.deck` and what it remembers. The places where the skeleton peeks into the state (spots it stands at, `s.actors[i].alive`, who has voted) are the rule-side of things a person sees too; keep it that way. It acts through the same `ACTS` as people.

DESIGN 4 has the behaviours. What makes them believable, in this order: they walk like people (pauses, look around, never two on one line) · they react to a body with a scream and a delay · they say what they saw and that is true unless they lie · they answer when a person accuses them · Lurkers fake jobs, wait for a lonely victim, use tunnels, spoil one buddy job in three · at most two wind-ups accuse the same person without a hard fact · each character has one habit you can learn.

**Balance:** `node test/rounds.mjs 200 8`. Crew wins 45 to 60% at every size from 4 to 10, every ending of DESIGN 2.8 appears, no dead time over 10 s, mean 3 to 5 min at 8. Turn `LOBBY`, `WORK`, `RUN`, bot levels, in this order.

## 8. From state to picture

| State | World | Actors | HUD | Sound |
|---|---|---|---|---|
| `light` noon, dusk, red | light set, sea colour, caustics | rim and shadow tint through `light.patch` | clock colour | music layer |
| `sight` poly, cone, blind | darkness buffer | nothing (hidden actors are not sent) | vignette, flash | muffle |
| `lab.wet`, cue `flood` | wing fills with water, tubes stay | everybody braces | banner, map | siren, rush |
| `lab.shut`, cue `door` | bulkhead slides down, hazard lamp | `push` pose | hold ring | slam, groan |
| `alarm` | kraken arm, steam jets, lamps out | `hold`, `whack`, `slapped` | red edge, instruction, arrow | alarm loop |
| `work.spots` | cyan beam at both ends, one end busy = bright | `work`, `crank` | pill, faces | call |
| `me.work`, `ActorFrame.work` | machine lights | pose and ring over the head | job panel | step notes |
| cue `died` | world freezes behind | close-up scene | steps aside, then ghost frame | own sting |
| `round.win` with all roles | | dance, cry | | |
| `bodies` | puddle light | boots and body, stars | report button | violin scratch at first sight |
| `screen` meeting | camera glides to the table, room dims | sit, point, shrug, bang, sweat | cards, strings, votes | clock, twang |
| cue `spotlight` | one cone | sweat, all look there | big card | low drum |
| cue `exit` | | tube or crane scene | verdict letter by letter | whoosh, gulp |
| `screen` run | exits glow, alarm lamps | `glow` eyes, `run` pose, wakes | aboard counter, arrow | drums |
| `motes` | plankton swarms | ghosts swim | counter, combo | chimes |
| `screen` win, results | dawn light, confetti | dance, cry | results, tape, cards | fanfare, tango, circus |

## 9. World: how the picture is made

One toon look for everything: three-step ramp, ink outlines on characters and key props, painted vertex colours, thin fog. Direction in DESIGN 7.1 to 7.3, target picture `art/chase.png`.

- **Camera:** 30° lens, 55° down, north up. The 13 m sight circle fits the free rectangle of `viewport`. On a 390 px phone let the circle be cut by up to 1 m on each side rather than getting smaller than 34 px per metre.
- **Light buffer:** a render target (256 px phone, 384 px desktop) over the visible floor. First pass: lamps as soft discs in additive RGB with their colour, dynamic lights (flash, weld, alarm, lamps of the sub, lights carried by things). Second pass: the sight polygon `f.sight.poly` as a triangle fan into alpha, edge blurred by 0.6 m. `light.patch(material)` samples it in world space: `colour = albedo * (ambient + lamps) * mix(0.28, 1, seen)`, outside sight saturation 35%, plus caustics (two scrolled samples of a generated texture). Cost: two tiny passes instead of dynamic lights.
- **Level:** built once per map from `getDeck(id)`. One merged mesh per room and material, rooms outside the screen are invisible. Walls north and side 2.6 m, front walls 0.5 m. Everything stands where the deck says, `plan.solids` and the table are the only obstacles in rooms, so tall props hug the walls and stay clear of stations, doors, hatches.
- **Warm:** `warm()` builds both maps and compiles all variants before the first round. No hitch later.

## 10. Actors

One skinned mesh per axolotl, one draw call plus one for the outline. Body as smooth union of ellipsoids (each belongs to a bone, so the skin weights come for free), about 2,600 triangles, 14 bones, animated by code: springs for gills, tail, head, squash on stops. Face from one generated atlas (12 faces). Hats and boots are part of the vertex buffer or one extra mesh. Colour by uniform. The 32 poses are blend targets for the same bones, 120 ms cross-fade. Far more important than polygons: weight, timing and eyes. Everything that goes on with a body is visible to everybody, so nothing in the look may give a Lurker away before `glow`.

Scenes (`play`) run in their own small three.js scene through `world.show`, times in `SCENES` of `data/looks.js`.

## 11. Assets and size

| Asset | Source | Size |
|---|---|---|
| Lab, machines, props, sea life | procedural geometry in `src/world` | 0, code < 160 KB |
| Axolotls, hats, boots, faces, scene props | procedural in `src/actors` | 0, code < 90 KB |
| Lilita One, Nunito 800 | `library('rainbow-mower/assets/...')`, SIL OFL 1.1 | 27 KB |
| Key art for title, loading, results | `art/chase.png` shrunk to WebP 1600 px | < 260 KB |
| Sea floor under the lab | `art/reef.png` shrunk to WebP 1024 px | < 180 KB |
| Icons, job art | SVG and canvas in code | < 120 KB |
| Sounds and music | recipes and songs as data on `shared/audio.js` | 0, code < 60 KB |
| Shared modules and three.js | bundled | 1 MB |
| **Package** | hard stop in `build.mjs`: 12 MB | **aim < 3 MB** |

New downloads only CC0 with an entry in `art/credits/<key>.md`. The prototype's pictures are the owner's own art. Blender is allowed but not needed.

## 12. Performance budget

| | Phone | Desktop |
|---|---|---|
| Draw calls, triangles in a tide with 10 visible | 110, 120k | 200, 350k |
| Meeting with 10 at the table | 90, 110k | 160, 300k |
| Particles | 350 | 1,200 |
| Shadows | one 1024 map for characters, blobs on low | 2048 |
| Full-screen passes | none on low and medium, light buffer 256 px | half-resolution bloom, grade |
| Model + HUD per frame | < 3 ms on a mid phone | < 2 ms |
| Rules on the host with 10 actors | measured 1.0 ms per step on the loaded machine (30 per second) | |

No allocation per frame in loops over actors, things and points. HUD writes to the DOM only when a value changed.

## 13. Tests

| What | How | Time |
|---|---|---|
| Rules, contract, rooms in memory, referee | `npm test` (`test/unit/*.test.mjs`) | < 40 s |
| Balance and crash test | `node test/rounds.mjs 200 8 normal reef` | about 3 s per round under load |
| Pictures | `node test/shots.mjs walk,kill,floor --view phone,desktop [--lab hud] [--side lurker] [--map trench]` into `test/out/` | 1 slot, up to 8 pictures per run |
| Real room | `node test/online.mjs [--lab plain] [--referee]`: 3 browsers, start, walk, flood, statements, vote, lost connection, run, results, rematch | about 60 s |

Scenes: `title lobby deal walk crowd kill body blackout pressure kraken flood meeting floor ghost run swim trench results`. In the console of any test page: `await __qa.scene('blackout', { side: 'lurker', map: 'trench', spot: 3 })`. `__qa.session.debug.state` is the live state of the host.

**Lab builds:** `node build.mjs --lab world` uses the real world and stand-ins for the rest, so your part runs in a full round from the first minute and nobody's unfinished code can break it. Several parts: `--lab world,actors`. Output `dist-lab/<name>`. Browser slots are few: prepare, then take several pictures in one run.

## 14. Order of work

1. **First 15 minutes:** every part shows its own first version in its lab build. No plans in comments, no empty functions.
2. **Then the must list,** most visible first. After each step the lab build still runs a whole round.
3. **Last 15 minutes:** pictures in both formats, fix what is ugly, numbers of section 12, your tests. Then stop adding.
4. **Integrator:** `node build.mjs` with all five parts, fix the seams, run every test, remove the old files, cover, README, credits.

## 15. Risks

| Risk | Answer |
|---|---|
| Too much for one night | Must list first, `built` switches, stand-ins stay valid until a part is ready |
| Phone drops frames | Light buffer instead of lights, one draw per axolotl, levels of quality from `gfx.js` |
| Wind-ups feel stupid or unfair | They see what people see, have delays and habits, `test/rounds.mjs` shows the numbers |
| Host's computer is slow or its tab hidden | net.js keeps the clock going, the lab shows "waits for its host" |
| Somebody inspects the host's browser | Said openly in the lobby and README. The referee closes it |
| ONVO chat and voice cannot be split without the referee | Meeting works completely without them |
| `run.mjs` and `creator.mjs` outside our folder expect `dist/game.js` and two players | Not ours to change. The manager has to adapt them to `dist/site` |
