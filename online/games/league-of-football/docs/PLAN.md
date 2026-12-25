# League of Football: build plan

Read order: BRIEF, this file, your package brief. DESIGN.md is the full wish list, this file decides what is built tonight. Where they differ, this file wins (section 13).
CODEMAP.md explains the original code. State of this file: 25 Dec, 05:08. Numbers marked *measured* were run, the others are targets.

## 1. Verdict of the sceptic

**Is it fun with 2, 4, 6?** Yes, because of one rule: every completed pass charges the ball, an overcharged ball gives a goal worth 2 and explodes after 5 s.
With 2 people each gets a bot partner and a bot Warden, so passing works from the first minute. With 7 or 8 the fourth person of a team is the Warden.
**Does it fit the network?** Easily. Snapshot 199 characters on average, 218 at most in 3v3, 459 with every slot full (limit 1700). Events 1.6 per second, 10 in the busiest second. Checkpoint 3.0 KB, handover 3.3 KB with eight people. *All measured.*
**Can it be finished tonight?** Not all of DESIGN.md: six heroes, three modes, three arenas, eight chaos cards and cosmetics are too much. So content carries a `ready` flag in `src/data/`.
Unfinished content never shows up in a menu, and one finished match beats three half ones.
**What was weak?** The splat (31.6 MB, blurry up close), clips computed per frame by a foreign library, a network layer for another platform. All three are gone, see section 3.

## 2. Scope

| Tier | Content |
|---|---|
| **P1 must** | LEAGUE MATCH in the Grand Colosseum from title to rematch. 1 to 8 people, 1v1, 2v2, 3v3, Wardens by bot or person. Flux Chain with fuse and Overload. KIRA, NOVA, ZANE with skill, ultimate, FLIGHT and IMPACT. Half-time cards (11 normal, 1 wild). SURGE, golden goal with growing goals and empty nets. Goal break: slow motion, celebration, replay. Results: podium, MVP, one award each, series score, rematch. Lobby with hero pick, teams, options and a playable warm-up. Join in play (JUMP IN or watch), leave, reconnect, host away, Make host, reload. Desktop, phone portrait, phone landscape, gamepad. Three bot levels. Full sound |
| **P2 should** | BRAX, PIP, AYLA (rules, effects, own models). DUEL and The Undercage. Cards LAST LAUGH, GOLDEN SOCK, WIDE LOAD. Combo banners. Career stats and collection in `game.storage`. Replay of the best goal on the results screen |
| **P3 could** | CHAOS CUP with 8 cards, Skyforge, cosmetics, levels, tournament |
| **Cut** | Cup Run, second skills, first person, free camera, manual player switching, XP that unlocks power |

Start P2 only when your P1 part is finished, tested and seen in a picture. P2 content that is not finished stays `ready: false`.

## 3. What happens to the original

- **Rules: rebuilt.** `src/sim/` is new, headless and deterministic. The original logic hangs on rendering and on another platform's client. Its numbers live on in `src/data/tuning.js`.
- **Characters: kept.** The three GLB files ship untouched. The 19 clips and 7 computed keeper poses are baked to plain joint rotations by `tools/bake-clips.mjs`, which runs the original rig in Node. *Measured: 26 clips x 3 heroes, 238 KB, 0.0 mm difference to the original rig.* `motionbricks` and its worker do not ship.
- **Stadium: rebuilt.** The city at dusk from the splat became a 453 KB panorama (`tools/bake-skyline.mjs`). Stands, crowd, goals and lights are real geometry.
- **Kept as they are:** three posters, gold HUD frames, turf textures, nine sounds, three music tracks.
- **Size:** 5.8 MB *measured* with the skeleton. Target at the end 14 MB, hard stop 25 MB.

## 4. Architecture

```
devices -> ui.poll() -> control -> client.frame(dt, control) -> ViewFrame -> view.draw / ui.frame / sound.frame
              |                         ^        |                ^
        client.press()                  |        |          client.on(event) -> view.event / sound.event / ui.event
              v                         |        v
   net.js: input frames ----> host: rules.js -> sim.step() 60 Hz -> snapshot 15 Hz, events, shared
```
Solo, host and guest run the same path. The view never reads the simulation, only ViewFrames, events and `info`/`roster`.

| Files | Owner | State |
|---|---|---|
| `src/protocol.js` | core, append only | ids, wire format, input, events, all shared types |
| `src/data/{tuning,arenas,modes,bots,awards}.js` | core | numbers, lobby definition |
| `src/data/{heroes,boosts,cards}.js` | powers | numbers and texts of heroes, elements, cards |
| `src/data/strings.js` | interface | every other text |
| `src/sim/{state,body,ball,play,warden,match,bots,index}.js` | core | complete match runs, needs tuning |
| `src/sim/powers/{index,flight}.js` + new files | powers | interface complete, only Kira works |
| `src/net/{rules,client,frames,replay}.js` | core | works in the fake room |
| `src/dev/qa.js`, `tools/soak.mjs` | core | test helpers |
| `src/view/{index,look,camera}.js`, `src/view/arena/**`, `tools/bake-skyline.mjs` | arena | plain pitch and stands |
| `src/view/heroes/**`, `tools/bake-clips.mjs` | heroes | original models with clips, no blending polish |
| `src/view/fx/**` | powers | ball, trail, a few particles |
| `src/ui/**`, `src/audio/**`, `src/style.css` | interface | shared stage with everything wired once |
| `src/main.js`, `build.mjs`, `onvo.json`, `package.json`, `README.md`, `art/CREDITS.md`, `art/cover.jpg` | integrator | works |

`build.mjs` copies `art/export/{arena,heroes,ui,audio}/` to `assets/<area>/`. Drop a file there and it ships. Nobody has to edit the build. Every package lists foreign art in `art/credits/<package>.md`.

**Seen in pictures at 05:05:** lobby with posters, teams and options works. In play the original models run with the baked clips on a lined pitch with goals, stands and the city behind them.
Clearly missing: the picture is far too dark, stands are bare boxes, no crowd, heroes are tinted by the night light instead of wearing a kit, the HUD is the plain stage, ability labels overlap.

## 5. Conventions

- Metres, seconds, y up. Blue is team 0 and attacks -z, red is team 1 and attacks +z. `yaw` 0 looks along +z, direction = (sin yaw, cos yaw), `rotation.y = yaw`. Models face +z.
- Eight fixed slots: 0 to 2 blue heroes, 3 blue Warden, 4 to 6 red heroes, 7 red Warden. `teamOf(slot)`, `isKeeper(slot)`. Unused slots are `null`.
- A bot is a body without a seat. Bots are not ONVO seats. Everybody, Wardens included, is driven by the same `Intent` and `press`.
- Simulation: no DOM, no three.js, no `Math.random`, no `Date`. Random numbers from `w.rng`. Stamps `...At` and `...Until` in milliseconds of `w.time`, durations in seconds.
- Stage, HUD and view run on real time `raw`. `dt` of the view slows down in hit-stops and slow motion. The simulation never slows down.

## 6. Simulation interface (`src/sim/index.js`)

```js
createWorld({ seed, time, mode, arena, perTeam, half, level, boosts, phase }) -> World
fillTeams(w, [{ seat, name, team, hero }])      startMatch(w, { first })      step(w, 1/60, (slot) => Intent | null) -> 'end' | null
press(w, body, name, data) -> boolean           takeBody / dropBody / pickCard      results(w)      snapshotOf(w)
applyStatus(w, body, 'knocked' | 'frozen' | 'zapped' | 'lifted' | 'pancake', seconds, { by, push: { x, z }, up, force }) -> boolean
```
`World`, `Body`, `Ball`: see `src/sim/state.js`, every field is there. Order of one step: phases and clock, intents (people, autopilot, bots), bodies, separation, `stepPowers`, balls, goals.
Pure functions used by host and client: `moveBody`, `stepBall`, `flightStep`, `planShot`, `planPass`, `aftertouch`, `passTarget`, `autoAim`, `carryPoint`. Never give them hidden state.

**Phases:** `warmup` (lobby is open) > `intro` 4 s > `kickoff` 3 s > `play` > `goal` 7 s > `kickoff` ... > `half` 12 s > `play` > (`golden`) > `end` 3.5 s > results by lobby.js.

**Powers hooks** (`src/sim/powers/index.js`, called by the football, filled by the powers package): `usePower(w, b, 'skill' | 'ult', { a, d })`, `stepPowers(w, dt)`, `onKick(w, ball, b, kind)`, `onImpact(w, ball, body | null)`,
`touchBall(w, fakeBall, b)`, `botPower(w, b, level)`, `onBoost(w, b, id)`, `startCard`, `endCard`, `clearPowers(w)`, `flightStep(ball, h, env)` (pure, runs on every client), `phased(ball)`.

## 7. On the wire

**Snapshot**, 15 per second, `encodeSnapshot(snapshotOf(w))`, base64 text of packed bits:

| Part | Bits | Content |
|---|---|---|
| Head | about 95 | phase, arena, clock, phase time and rest, goal width, height, offset, surge, card, gravity, ice, wind, kick-off team |
| Body, up to 8 | about 145 | position 2 cm, height 4 cm, yaw, velocity, action and age, status and rest, 9 flags, flux, ult, cooldown, size, spd, grip, hop |
| Ball, up to 7 | about 135 | position 1.5 cm, velocity, spin, owner, last, charge, fuse, element, fake, flight effect and age, radius, kick number |
| Zone, up to 15 | about 75 | id, type, team, position, yaw, two radii, age, rest |

*Measured:* 1v1 117 characters, 3v3 218, everything full 459.

**Input**, 15 per second: `{ m: [x, z], f: flags, a: aim }`, see `packInput`. World axes, red players' sticks are already turned.
**Presses** (`client.press`, exactly once, inside the input frames): `kick {p,a,h,q}`, `pass {to,a,lob}`, `tackle {a}`, `hop`, `skill {a,d}`, `ult {a,d}`, `call`, `mash`, `emote {id}`.
**Requests** (`client.act`, with an answer): everything of lobby.js, `jumpIn {slot?}`, `watch`, `hero {hero}`, `card {i}`, `skip`, `reroll`.
**Events** (reliable, `client.on`): the list with all fields is in `src/protocol.js`. Unknown events are ignored by everybody.
**Shared** (reliable, only changes): `lobby` 760 bytes, `match` 220, `roster` 1070, `draft` only at half-time. *Measured with 8 people, limit 7 KB per key.*
**Checkpoint** 3.0 KB: lobby, names, series, score, clock, half, best goal, and per body hero, seat, bot, ult, flux, cards, stats. A reload continues with a 3 s count and a jump ball. **Handover** adds places and the ball, 3.3 KB.

## 8. How it stays crisp online

Three clocks (in `src/net/client.js`):
1. **Others** are drawn in the past (`net.time() - net.delay`), interpolated.
2. **My body** is predicted with `moveBody` and pulled gently to the host's word. Hop, slide, poke, kick and pass start on the press.
3. **A free ball** is flown by every client with `stepBall`. Its clock slides between 1 and 2: mine when I kicked it last or it comes near me, the others' otherwise. At most 25 % faster or slower, so nobody sees it.
A carried ball is glued to the boots that are drawn. The host's `kick` event carries exact place, velocity and spin. My predicted kick is replaced by it and the small difference melts away.
The host forgives latency: a kick pressed up to 0.35 s before the ball arrives is a one-touch, and up to 0.12 s after a steal it still counts.
**Replays** need no data from the host: each client keeps the last 9 s of snapshots and events and plays them with the same feed.

**Seats:** connection lost > the bot plays at once, `(auto)` behind the name. Back > first stick movement takes over. 12 s without input > autopilot. Left for good > the body becomes a bot with its old bot name.
Joining in play > broadcast camera and JUMP IN. Host away > ONVO waits 60 s, everything freezes. Make host > `handover`. Host reload > `restore(checkpoint)`.

**Bots** (`src/sim/bots.js`) think 10 times per second and use stick and buttons. Levels change reaction, aim, passing and power use, never speed cheats. They like to pass to people (factor 1.6).

## 9. From state to picture

`ViewFrame` is defined at the end of `src/protocol.js`. Who reads what:

| Field | Heroes | Effects | Interface |
|---|---|---|---|
| `bodies[].act`, `at` | clip and time | swing trails | |
| `status`, `left` | fall, ice, shiver, float, pancake | ice block, sparks | big hint for me |
| `flags` | sprint lean, immune blink, giant hands | speed lines, aura | `(auto)`, CALL icon |
| `flux`, `ult`, `cd`, `load` | wind-up pose | glow in the boots | bars and buttons |
| `balls[]` | head looks at the ball, panic at charge 3 | ball, trail, fire ring, landing ring | charge pips, fuse, edge arrow |
| `zones[]` | | ice, singularity, wall ... | |
| `phase`, `clock`, `info`, `draft` | line-up, celebration, podium | confetti | everything on top |

Action to clip: table `ACTION` in `src/view/heroes/index.js`. Actions are functions of `at`, so replays and slow motion need no extra code.

## 10. Assets and size

| Asset | Source | Size | Owner |
|---|---|---|---|
| Kira, Nova, Zane GLB | library, untouched | 1.8 MB | heroes |
| Clips | baked from the original pack | 238 KB, measured | heroes |
| Team colour masks for the three | painted by script | 0.2 MB | heroes |
| Warden, Brax, Pip, Ayla | Blender script, rigid parts on the 24 joints | 4 x 0.4 MB | heroes |
| Faces and portraits | cropped from the posters (done), rendered for the new ones | 0.2 MB | heroes |
| Skyline | baked from the original splat | 453 KB, measured | arena |
| Turf | library | 0.5 MB | arena |
| Stands, goals, statues, lamps, crowd atlas | procedural and Blender | 2 MB | arena |
| Effects | procedural, one atlas at most | 0.3 MB | powers |
| Posters, HUD frames, icons, font (Kenney Future Narrow, CC0) | library and CC0 | 1 MB | interface |
| Music and sounds | library, the rest from audio.js | 2.4 MB | interface |

## 11. Performance budget

| | Desktop high | Phone medium | Low |
|---|---|---|---|
| Draw calls, shadow pass included | 140 | 90 | 60 |
| Triangles | 350 k | 180 k | 110 k |
| Particles | 1200 | 400 | 200 |
| Crowd cards | 4000 | 900 | 300 |
| Shadow map | 2048 over 32 m | 1024 | blob shadows |
| Post | bloom, vignette | bloom | none |

First picture after about 5 MB, music later. No allocation per frame in view code. No new material, light or shader during play: create pools in `load()`, `gfx.warmup` compiles them behind the loading bar. The number of lights is constant.
There is no GPU here. Judge draw calls and triangles, never the frame rate.

## 12. Tests

| What | Command | State |
|---|---|---|
| Rules, contract, fake room | `npm test` | 8 of 8 pass, 11 s |
| Balance | `node tools/soak.mjs 20 3 pro` | runs, targets not met yet |
| Real room | `npm run test:online` | first version passes: desktop host and phone guest, lobby, match, a goal arrives on the phone, 20 s |
| Pictures | `node /home/games/online/testkit/cli.mjs shot league-of-football ...` or a lab script | works |

**Real-room scenario, about 60 s:** host (desktop) and guest (phone) join, guest takes red and picks NOVA, host starts 2v2 with 1:00 halves. Guest runs, passes and shoots by touch, both see the same score after a goal set up with `__qa`.
A third player joins in play and jumps in. The guest drops and returns. Clock shortened by `__qa.clock`, results appear for all, both vote rematch, the next match starts. No page errors.

**Pictures on this machine** take long: shaders compile in software. Do it this way (about 30 s per picture):
```js
await p.until(() => window.__screen === 'title', null, 90000); await p.eval(() => __qa.tap('practice')); await p.eval(() => __qa.start({ size: 3, half: 60 }));
await p.draw(true); await p.eval(() => __qa.still(true, 'medium')); await p.shot(path, { frames: 1 }); await p.eval(() => __qa.still(false));
```
`p.click()` gives up after 1 s per try, which is too short while many teams render: use `__qa.tap(text)` for pictures and real clicks in `test/online.mjs`.
`window.__qa` (see `src/dev/qa.js`) works in solo and on the host: `tap(text), start, put(slot, {x,z,ult}), ball(slot, charge, [elements]), press(slot, name, data), status(slot, name, s), calm(), clock(s, half), score(a, b), still()`, plus `w` (world), `frame`, `view`, `ui`.
So every package can build any scene in the real game without waiting for another.

**Balance targets** for 3v3 Pro bots, 2 x 1:30: 5 to 9 points per match, 35 to 60 % of them from Flux goals, 2 to 4 overcharges per minute, 1 to 3 Overloads per match, 8 to 14 possession changes per minute, out of control under 12 %, blue share 45 to 55 %, golden goal under 25 %.
Now (4 matches): 14.3 points, 46 %, 9.5 overcharges and 0.3 Overloads per match, 13.0 changes per minute, 47 % blue. Bots shoot too early and too well, and ultimates come far too often (15 per match).

## 13. Where this plan differs from DESIGN.md

| DESIGN | Here | Why |
|---|---|---|
| Six heroes at once | three first, three behind `ready` | depth first |
| Three arenas | Colosseum, then Undercage, then Skyforge | one beautiful stadium first |
| Lobby and live warm-up on one screen | normal lobby of stage.js plus a WARM UP button that hides it | the shared lobby covers the picture, a phone has no room for both |
| Acceleration 18.5, brake 16.5 | 24 and 22 | crisper on a phone, the ball still feels heavy |
| Countdown when half of the people are ready | host starts, or all are ready | behaviour of lobby.js |
| Bots visible as seats | bots only on the pitch and in the roster | no ONVO seats wasted, ADD BOT is hidden |
| Rewind for tackles | grace times on the host | simpler, covers 100 ms |

## 14. Working side by side

- Write only your files. Never rename or remove an export that others use. New fields and events: fine, tell the others through a comment at the definition.
- Files on disk are always complete: write a finished file, run `node --check`, then `npm test`. If another package's file is broken for more than a minute, work on a copy of the project in the scratchpad.
- Build into your own folder when you take pictures while others build: copy the project to the scratchpad, or accept that the newest `dist/` contains everybody's state.
- Shared library problem: note it in `swarm/issues/league-of-football-<topic>.md` and work around it.
- Do not play with numbers of another package. Write the wish into your final message.

## 15. Traps already found

- `<img src="./assets/...">` and CSS `url(./assets/...)` stay empty in the sandbox. Use `await assets.url('ui/x.webp')` (gives a `blob:` address). `view.ctx.assets` is the one loader, `assets.json / bytes / get`.
- Never measure a skinned hero with `Box3`. The models are 1.8 m tall and face +z with the baked clips.
- `stage.toast(text)` without an icon throws. Always pass `icon`.
- Ball leaves the foot at the press. So kick clips must start just before their contact frame, not at 0.
- Exactly mirrored kick-offs are always won by the same side. `lineUp` jitters bot places by 0.4 m, keep that.
- A dash is a state (`b.dash`), not one velocity push, otherwise the next step brakes it.
- Host randomness (aim error, parry direction) must reach guests through the event or the snapshot, never be computed again.
- Body fields that hold functions do not survive a checkpoint. Plain data only.
- Snapshots are lossy and late joiners miss old events: a view must be able to start from any frame. Events only add spice (sound, sparks, text).
- One sound per emitter and moment: posts, walls and footsteps need a minimum gap.
- `view.draw` runs only after `load()`. Before that `client.frame` already works.

## 16. Integration, in this order

1. `npm test`, `npm run build`, solo match on desktop and phone. Fix what is broken between packages first.
2. `main.js` flow: title, lobby, warm-up toggle, walk-in, play, goal, replay, half-time cards, results on the podium, rematch. Sound state and camera follow `ui.screen`. Viewport insets reach camera and HUD.
3. Switch `ready` flags on for everything that passed the check of its package. READY_ARENAS likewise.
4. `test/online.mjs` twice in a row, then a match with 4 and with 8 clients (`draw: false`).
5. Pictures of title, lobby, play, ultimate, goal, half-time, results on desktop, phone portrait, phone landscape. Look at every one.
6. Description in `onvo.json` names only finished content (heroes, arenas, modes).
7. Budget of section 11 with `__qa.view.world.gfx.stats()`, package size, cover from real play at quality `high`, README, credits.
