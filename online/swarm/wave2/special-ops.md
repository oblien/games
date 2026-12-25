# special-ops: study for an online version

Study by reading only. The game was never executed. Section 9 says what is checked and what is a guess.
Labels: **[read]** taken from code or comments, **[computed]** arithmetic with my own script, **[estimate]** judgement, **[not run]** nobody has measured it.

- R = `/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/special-ops` (read-only original). Paths without a prefix are below `R/src/`.
- W = `/tmp/claude-0/s/473610495019/scratchpad/work/wave2/special-ops` (my small scripts, mainly `soi_info.py`, `webp_dims.py` and `budget.py`)

## 0. Verdict

| Question | Answer |
|---|---|
| Build it? | Yes, but it needs an owner's decision on rights and tone before it is published (section 8, rows 1 and 2) |
| Pivot | A paint-round training facility. **Ladder**: every kill hands you the next of 11 guns. **Control Room**: short bomb rounds in which everybody who is out runs the wall cameras for their team |
| Approach | **Patch the original client.** Keep the rules, movement, weapons and renderer. Replace the net channel, menus and platform services |
| Fun | **7 of 10**: about 8 on desktop with 4 to 8 friends, about 5 on phones [estimate] |
| Effort | About **4 hours elapsed for three agents in parallel**, about 10 agent-hours in total, range 3 to 6 [estimate], basis in section 7 |
| Fits the 07:30 target? | Not in full if it starts around 05:00. The cut version in section 7 is about 2.5 hours |
| Biggest risk | Phones: frame rate and load time are unknown, and there is no aim help for touch at all |
| Why bother | None of the online games in progress is first person or uses guns. The closest is Archery (third person, bows). Undertow (folder `nightfall`) already covers hidden roles and Rooftails covers prop hunt, so neither mode is proposed here |

## 1. What it is and why it is fun

"Special Ops: Insurgent" is a realistic first-person tactical shooter with a bodycam look: a wide lens, film grain, a swaying chest camera. You sprint, slide, lean round corners, vault crates and climb onto container roofs. There are 5 maps, 11 guns with fitted parts, bots at four selectable levels and three modes: team deathmatch, free for all and a bomb mode with one life per round. Rounds today go to 40 team kills or 10 minutes.

It is fun for three reasons:

1. **Movement.** Slide, lean, vault, climb and a safe roll (`game/player.js`) make small maps feel large.
2. **Fast, readable fights.** The M4A1 kills in about 0.3 s without plates and 0.6 s with light plates [computed]. You are back in 3 s.
3. **Wall cameras.** Every map has 7 to 10 surveillance cameras. The dead already watch through them, and the living can already shoot them out. In the original the dead can only look. Letting them act is the best opening for an online version.

Controls: WASD, mouse, Shift sprint, Space jump or vault, C crouch or slide, Q/E lean, R reload, 1/2 weapons, G use, F light, Tab board. Touch and gamepad are built in.

## 2. Files

211 files, 55.3 MB [computed]. No licence file is in the capture.

| Part | MB | Plan |
|---|---|---|
| Six soldiers, `.soi` geometry (about 30,000 triangles near, 7,300 far) | 7.0 | Keep four, two per team |
| Six soldiers, 2048 px webp | 12.2 | Convert to 1024 px. The game loads full size only on the high and ultra tiers, 1024 px on low and medium, 512 px on phones (`main.js:3174-3177`). Loss: slightly softer soldiers close up on strong desktops |
| Guns, parts and hands, `.soi` | 2.4 | Keep |
| Guns, parts and hands, webp up to 4096 px | 13.5 | Halve every side |
| Music, 3 mp3 | 8.8 | Drop. Origin not stated. Use the shared music engine |
| Map and mode previews | 3.2 | Keep the five map stills (jpg), drop the animated webp |
| Voices: Kenney, trooper, DocKarl, hurt noises, radio | 0.9 | Keep `vo_k`, `vo_t`, `vo_d`, `vo_hq` with credits. Drop `vo_x` (dying sounds) |
| Voices `vo_e1` to `vo_e4` ("VOiD1 Gaming's Military Voice Pack") | 2.4 | Drop. No licence given in `manifest.json` |
| Voice `vo_a` (Arabic shouts for the enemy side) | 0.2 | Drop. Wrong tone for this platform |
| Recorded guns, steps, impacts ("First Person Shooter Kit") | 1.2 | Drop. No licence given. `game/audio.js` makes a sound by code when its file is missing [read], so nothing goes silent |
| three r185 with patches | 1.0 | Keep (row 7 of section 8) |

Expected package: **about 18 MB, about 70 files** [estimate: pictures shrink to a third when their sides are halved].

Trap: `workTarget` in `engine/textures.js:1954` draws **every** generated surface through one shared buffer per size. The lab's `draw: 'first'` mode lets only the first two frames of each framebuffer through, so nearly all surfaces would show the wrong picture. Call `player.draw(true)` until the map is up, then `draw(false)` [read, not run].

## 3. Code map

The source is readable, commented ES modules. The comments refer to a `docs/` folder that was not captured.

| Topic | Where | Verdict |
|---|---|---|
| Rules contract: `init`, `step`, `view`, `waiting`, `done` | `sim/rules_entry.js` | **Keep.** Plain JSON state, 50 ms tick, random numbers passed in, no DOM and no three.js. It runs without rendering |
| Match, seats, shots, damage, rounds | `sim/match.js` (2017 lines) | Keep, extend |
| Player state | `mt_newActor` `sim/match.js:600`, lives in `state.a[slot]` | Keep, add ladder step and handicap |
| Input handling | `mt_input` `:1542`, `mt_position` `:1468`, `mt_shot` `:1360` | Keep |
| Damage and kill | `mt_hurt` `:1161`, `mt_kill` `:1104` | Ladder hooks into `mt_kill` |
| Restart | `mt_newRound` `:842`, `mt_startRound` `:932`, bomb: `bm_start` in `sim/bomb.js` | Keep |
| What a player is told | `mt_view` `:1914`, `bm_view` in `sim/bomb.js` | Split into the ONVO channels (section 6) |
| Bots | `bot_step` `sim/bots.js:2228` | Keep |
| Physics step | `stepBody` `sim/move.js:293` | Keep. Same function for people and bots |
| World queries | `getWorld` `sim/world.js:85`, `rayWorld` `:731`, `bodyFits` `:444` | Keep |
| Maps | `sim/maps/*.js`, `sim/mapkit.js` | Keep. **There is no world seed**: maps are fixed. Only the match dice are seeded |
| Walking graph for bots | `getNav` `sim/nav.js:83` | Keep. Built in one go on first use, so the host must call it behind the loading screen |
| Room channel to imitate | `createLocalRoom` `net/localroom.js:32` | **The seam.** An ONVO channel with the same shape leaves `client.js` and most of `main.js` alone |
| Client: interpolation, resending rounds, events | `createClient` `net/client.js:128` | Keep |
| Main loop | `tick(now)` `main.js:2677` | Keep, cut the menu states |
| Session start | `beginSession` `main.js:1145`, `startOffline` `:1595`, `startOnline` `:1620`, `setState` `:1706` | Rewrite around one ONVO session |
| Input device layer | `createInput` `game/input.js:331`, `fillInput` `main.js:1200` | Keep, add aim help |
| Map loading | `wantStage` `main.js:754`, `warmUp` `:3006` | Keep. Work is sliced, 9 ms desktop, 30 ms phone |
| Watching when out | `updateSpectate` `main.js:452`, `game/cctv.js`, `game/spectate.js` | Extend into the control room |
| Drop | `game/{mb,platform,ranked,screens_ranked,screens_mb,squadui,shop,shopstage,coins,armoury,rank,rankart,menu,menuscene}.js`, `net/{online,squad}.js`, `R/world.js` | About 8,400 lines leave the bundle [computed] |

Must change for the package format:
- `fetch(new URL(..., import.meta.url))` in `actors/models.js:30,247`, `game/previews.js:19`, `game/audio.js:1751,1771,2165`. The bundle is an iife, so `import.meta.url` is empty. Use plain string paths.
- `/vendor/mindblown/three-0.185.1/three.min.js` in `index.html` is an absolute path.
- `localStorage` and `fetch('tune.json')` in `game/mb.js`, `requestFullscreen` in `main.js:1589`.
- No eval, workers, sockets or wasm were found.

## 4. Which online form

| Option | People act on each other | Waiting | Extra work | Verdict |
|---|---|---|---|---|
| Plain port of the three modes | Yes | Bomb: up to 100 s after an early death | Least | Fallback only |
| **Ladder** (gun game) | From second 10, everybody against everybody | 2 s | Small | **Default** |
| **Control Room** (bomb with live cameras) | Yes, also after you are out | None | Medium | **Signature** |
| Hidden traitor | Yes | Some | Medium | No, Undertow is that game |
| Prop hunt | Yes | Some | Large | No, Rooftails is that game |
| Infection with melee | Yes | None | Large: the rules have no melee at all | No |

## 5. Online design on one page

Working title: **Blind Spot** (name not checked for conflicts). 2 to 12 people, best with 4 to 8. Bots fill to at least 8 bodies.

**Fiction.** A training facility with paint rounds. This explains the bodycams, wall cameras, dummy charge and respawns without blood. You are "tagged", not killed. Hits leave paint in the shooter's colour. Blood decals already carry a colour per vertex (`bCol` in `game/fx.js`), so this is a re-tint with a neutral picture in `engine/blood.js`. Bodies flop over and fade after about 2 s.

**Ladder, 3 to 4 minutes.** Default for every group size.
- Ladder works on all five maps. You are back after 2 s instead of 3 s.
- Each kill gives you the next gun at once: TSR-9, Kestrel, Shade, M4, Rook, Breacher, Marksman, Longshot, Falcon, Warden, Mastiff. First kill with the Mastiff wins. Hard stop at 5:00.
- From the third gun on the leader glows on everybody's map. Tag the leader and you climb two guns while they fall back one.
- Tagged three times without a kill: you take 26 % less damage until your next kill. The rules already divide damage by `a.am` for each player (`match.js:1172`), so this is `am = 1.35`.
- Late joiners start two guns below the middle of the field.

**Control Room, 3 to 5 minutes.** Two teams, first to 3 rounds, 70 s per round, fuse 25 s.
- One life per round. Once out you are at the camera desk in under a second. You pick a wall camera, turn it and **mark** an enemy in view. Your team sees them through walls for 2.5 s, then you wait 4 s.
- Once per round each desk can call **lights out**: 6 s of darkness, only gun lights left. Lamp light is a baked vertex attribute that enters the shader in one line (`engine/materials.js:131`), so one shared uniform dims the whole map.
- The living answer by shooting cameras out. That already works in the rules (`mt_camShot` `match.js:1208`, a bit per camera in `state.cx`). A camera with somebody behind it shows a red light.
- A person may choose the desk from the start, one per team of three or more. **This is the good role for a phone**: it needs tapping, not aiming.
- Maps: Night Terminal and Cold Store, because both are lit by lamps. Only Qanat has designed bomb sites. The other maps fall back to two spawn points (`bm_sites`), so both need `d.sites` with two places each. Qanat is the daylight map without lights out.

**The first minute.** Load, 3 s drop-in, first contact after about 5 to 6 more seconds: half of Night Terminal is 30 m, half of Qanat 34 m, and sprint is 5.74 m/s [computed].

**Why a rematch.** The room keeps an evening score. The result shows your nemesis ("Mia tagged you 6 times"). Last place picks the next map: `mt_newRound` already takes one seat's wish (`state.next`, today always seat 1, `match.js:1563`). The last winner starts in a gold helmet and is marked from the first second.

**Aim help, so that phones and mice can share a room.** Nothing exists today. All three parts fit existing hooks: slow the view near a target (`input.lookScale`), a light pull (`player.addLook`), optional automatic fire for touch (`input.setOverride`). Off for the mouse.

## 6. Net model

The host's browser runs `rules.step` 20 times a second for everybody, bots included. Each player moves their own body and does their own hit test. The host checks speed, collision, fire rate, ammunition, line of sight and whether the victim really was there. This is how the captured game already works.

| Channel | Content | Size |
|---|---|---|
| `snapshot()` 15/s, `pack.js` | 12 bodies: flags, position to 1 cm, yaw, pitch, health, gun (78 bits each). Per person: ack of rounds, magazines, plates, hits landed, last attacker (50 bits). Clock, charge, camera bits, marks. Newest shots (61 bits each) | **298 characters typical, 432 worst case** for 12 people, plus about 12 for marks and desk seats. The limit is 1.7 KB [computed] |
| `sendInput` 9 to 15/s | Position, view, stance, use key, desk camera, plus all unacknowledged rounds | **15 characters idle, 62 with 4 rounds, 289 with 24.** The limit is 900 bytes [computed] |
| `shared()` | Map, mode, phase, names, loadouts, ladder steps, kills, evening score, votes | Changes a few times a minute |
| `broadcast` | Tagged, spawned, round, charge, camera out, lights out | 1 to 2 per second [estimate] |
| `ctx.send` to one seat | Position correction, spawn place, place of a dropped charge (attackers only) | Rare |
| `checkpoint` | Map, mode, clock, scores, steps, loadouts. After a host change everybody respawns protected | Well under 7.9 KB [estimate] |

Input falls with room size: 15/s up to 7 people, 14 with 8, 11 with 10, 9 with 12 [computed from the formula in `net.js:645`].

**Lag compensation has to grow.** When a hit claim reaches the host, the shooter's picture is about 260 ms old with up to 7 people and 282 ms with 12, and 400 to 443 ms on a bad connection [computed with 45 ms each way and 40 ms jitter]. The rules remember 0.4 s (`MT_HISTORY = 9`). Raise it to 13, which is 0.6 s. The price: in a full room you are sometimes tagged just after reaching cover.

**Fairness.** The host has no network delay. Draw other people 130 ms late for the host as well.

**Bots.** Use the bots in the rules, not the lobby's. Set the lobby's fill to 0, or both will add bots.

Trust: every browser receives every position, as in the original. Fine among friends.

## 7. Work packages

Target folder `/home/games/online/games/special-ops/`. The captured game runs offline, so all three can start with a running game and `localroom.js`. **Contract before anybody starts:** the view keeps the shape of `mt_view`, plus `ld` (ladder step per slot), `mk` (marked until, per slot), `dk` (dark until), `op` (camera per person at the desk).

**A. Rules and network.** Files: `src/sim/**`, `src/net/{channel,wire,room}.js`, `test/{rules,wire,room}.test.mjs`
1. `net/channel.js` with the shape of `createLocalRoom`. `net/wire.js` with the packed snapshot and input. `net/room.js` with the `createNet` definition, tick 20.
2. `sim/modes.js`: Ladder. Hook `mt_kill`. Change the gun of a living player with a variant of `mt_refit` (`:1524`), because the original goes back to slot 0 and trims the kit to the supply points. Falcon, Warden, Mastiff and Kestrel sit in slot 1, the others in slot 0. Refuse shots from the other slot in `mt_shot`, same for bots. Respawn 2 s.
3. Control Room: marks with a check of camera angle and `losClear`, lights out, desk seats, shorter bomb times, sites for two maps, result phase 8 s instead of 25 s (`MT_OVER_MS`). Bots go to marks and see less far in the dark.
4. Handicap, late join, leave, host change, history 13.
- **Done when** fake-room tests with 12 seats, 80 ms latency and 5 % loss finish both modes, no snapshot is over 600 characters, and a host change in mid-round continues with the same score.

**B. Engine, assets, tone.** Files: `src/engine/**`, `src/world/**`, `src/actors/**`, `src/game/{fx,audio,voice}.js`, `art/**`, `build.mjs`
1. Loader paths, three as a local file, package under 20 MB. Convert pictures with sharp. Alpha carries occlusion and roughness, so keep it.
2. Paint instead of blood, no wounds, no face mosaic, neutral gun names, two clear team colours. Fallen bodies fade after about 2 s instead of lying there for five lives (`CORPSE_KEEP`, `actors/soldier.js:2216`), which also saves draw calls.
3. Lights-out uniform, camera light, outline for marked players and the leader.
4. `art/CREDITS.md` with every source from `assets/audio/manifest.json` and the three.js notice.
- **Done when** the build passes, all five maps load from the package, and `stats()` shows draw calls and triangles for 8 bodies at the phone tier.

**C. Page, flow, touch.** Files: `src/main.js`, `src/game/page.js` (from the captured `main.js`), `src/game/{hud,input,cctv,spectate,minimap,outro}.js`, `src/style.css`, `test/online.mjs`
1. Cut the dropped modules. Lobby, options, result and rematch through `stage.js` and `lobby.js`.
2. HUD for the ladder, the desk with marks and lights out, nemesis and evening score.
3. Aim help. Touch layout without lean and gunsmith. Three ready kits replace the gunsmith.
4. Line-up of the best three inside the 8 s result, next map built in the background meanwhile.
- **Done when** two browsers play Ladder to the end and press rematch, a third joins late, and a phone page can work the desk by touch alone.

**Order:** A1 and B1 first, in parallel with C1. First online match after about 90 minutes [estimate]. The last hour is for playing, balancing and fixing.

**Basis for the 4 hours [estimate].** About 5,800 new or changed lines. Agents write 1,000 tokens in about 7 s, so writing is under 25 minutes per package even with several passes. Most of the time is browser runs: roughly 30 to 35 each for B and C at 2 to 3 minutes with queue and loading in software WebGL. That load time has not been measured and is the largest unknown.

**Cut version, about 2.5 hours:** Ladder only, Night Terminal and Cold Store, desktop first with the original touch controls plus aim slow-down, no desk, no lights out.

## 8. Risks

| # | Risk | How bad | Answer |
|---|---|---|---|
| 1 | **Rights.** Captured from special-ops.mindblown.ai, no licence in the files. Origin of soldiers, guns and music is not stated. Two sound packs come without a stated licence | Can stop publication | The brief allows reuse for this job. The owner decides before publishing. Drop the sounds listed in section 2 |
| 2 | **Tone.** Realistic guns, blood, bodies, an "insurgent" side | Can stop publication | Paint training fiction, package B2. Not optional |
| 3 | **Phones.** HDR chain, shadows, 12 skinned bodies, surfaces and light computed at load | High. Frame rate and load time not run | The game has its own phone tiers and speed control. With a phone in the room, bots fill only to 8 bodies. If loading is too slow, bake the light offline and ship it |
| 4 | Touch against mouse | High for mixed groups | Aim help, desk role, handicap |
| 5 | Skill gap between friends | Medium | Ladder setback, leader mark, handicap |
| 6 | Host load: rules, 11 bots and rendering in one page | Medium, not run | Ask a desktop player to host. Build the walking graph behind the loading screen |
| 7 | three r185 against the shared r180. Materials patch shader text | Medium if mixed | Ship r185, do not use `gfx.js` |
| 8 | Lag with 10 to 12 people | Medium | History 0.6 s, recommend 4 to 8 |
| 9 | No GPU on the build machine | Slow tests, no real frame rates | Rules in Node, few pictures, `draw(true)` while loading |

## 9. How this was checked

- Read: the rules core, net layer, `main.js`, map files, loaders, quality tables, audio manifest, `net.js`, `pack.js` and the lab.
- Skimmed only: most of `bots.js`, `nav.js`, `props.js`, `town.js`, `viewmodel.js`, `soldier.js` and the body of `player.js`.
- Computed with my own scripts: package sizes, picture sizes, triangle counts, wire sizes, input rates, claim ages.
- **Not run:** the game, its rules, any test, any browser. Load time, frame rate, host load and real match length are open.
- The 3 to 4 minutes for Ladder rest on a source comment: bots at skill 1 make about 24 kills a minute in a free for all of eight. That is 3 per body and minute. A winner at 1.5 to 2 times that needs about 1.8 to 2.4 minutes for 11 kills, plus setbacks.
- First three checks for a team: load time of Night Terminal on a real phone, time of one `rules.step` with 12 bots in Node, length of a bot-only ladder.
