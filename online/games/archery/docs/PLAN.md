# Archery: build plan

For the engineers. Read `S/swarm/BRIEF.md` (binding), then this file, then your own brief. `docs/DESIGN.md` holds every rule and number in detail, `docs/CODEMAP.md` explains the original code.
Where this plan and DESIGN.md differ, **this plan wins**. `S` = `/tmp/claude-0/s/473610495019/scratchpad`, `A` = `S/ref/games/games/archery` (original, read-only).

**The game in one line:** shoot rivals, grab the hats that burst off them, run home with a wobbling tower on your head.

---

## 1. What runs today

The skeleton is a playable online game drawn with boxes: walk, roll, vault, draw, shoot, pop hats, bank and rob, bots, late join, host change. Do not rebuild it, grow it.

| Verified | Result |
|---|---|
| Rules, protocol, rooms in memory (`node --test test/*.test.mjs`) | 23 of 23 pass in 40 s |
| Real ONVO room, desktop host and phone guest, `test/online.mjs` | guest walks, host sees him within 1.5 m, 6 archers fight, no page errors, largest snapshot 201 characters |
| Fair arrows: "the shooter's screen showed a hit" against "the host agreed", 105 shots and 36 to 46 seen hits per row | 97 % at 80 ms, 96 % at 160 ms, 97 % at 220 ms round trip |
| Original battle visuals on three 0.180 | render correctly, 272 draw calls, 1.64 M triangles, 60 shader programs: right look, far too heavy |
| Bot matches 3 against 3, Sun Court: 12, then the first 6 again after the last rule change | Blue 6 : 6 Red, then 4 : 2. No hat lost or doubled, but every match ran into the clock with 0 to 13 hats a side. Per match about 49 defeats, 15 hats banked, 1.3 robbed: **bots bank too rarely, targets are too high** |

Not there yet: 11 of 16 abilities (3 specials, 8 ultimates are a plain explosive arrow), Showdown, Festival, Rival Road, decrees, pickups, hecklers, awards, all real graphics, sound design, progress.

## 2. Is it fun with 2, 4 and 8? What I changed

| Question | Answer |
|---|---|
| 2 people | Hat Heist with four bots is fun but not personal. Default for two is **Showdown on the falling Aqueduct**: 3 to 4 minutes, hats on heads are the score, everything can turn in round 8 |
| 3 to 5 | **King's Festival** filled to 6. Nobody is out for longer than a round, skill matters less |
| 6 to 8 | **Hat Heist**. The walk home with loot is what creates fights, greed and comebacks. Without it this is a plain shooter |
| Too much for one night? | Yes, if everything starts at once. Every brief is an ordered list. **Finish a point to a high standard before starting the next** |
| Network | Fits, but only just in message count: 113 of 120 motion messages per second with eight people. The messages themselves are small, see section 5 |

Changes against DESIGN.md, final:

1. **No extra plaza lobby.** The lobby is a playable warm-up on the chosen map: hats pop, nobody loses health. Saves a load and a scene.
2. **Rewind 400 ms instead of 250.** Measured: 250 ms loses every fourth true hit at 160 ms round trip, because the delay of the picture and half the round trip add up. F2 and F3 (roll and wall) protect the target.
3. **People may pick the same hero.** Friends get who they want. Bots take heroes that are free on their side.
4. **One bot level "Auto", Squire, Archer, Champion.** Values in `src/data/modes.js`.
5. **Crowd cheer, swap shoulder, gamepad, daily goals and bow mastery** come last.

### Scope

**Must** (the game is not finished without it)
- Hat Heist on Sun Court with target, robbing, last call, overtime, five decrees (big heads, moon, boom, ice, crown), pies, crates, and the score option "defeats"
- Showdown on the Aqueduct and Sun Court with hecklers. King's Festival: Target Fair, Last Hat Standing, King of the Keep, Royal Rumble
- Eight heroes with their own special and ultimate, bots that use them, fair arrows for all of them
- The real look: original castle, characters and bows, 25 hats, wobbling towers, bow spirits, light, post
- HUD for desktop, phone landscape and portrait, touch controls, hint line, title, lobby, results with one award each, hat debt, rematch
- Late join, leave, reconnect, host change. Sound and music

**Should:** Fountain Square, warm-up dummy and first-minute hints, hat collection and levels in `game.storage`, Rival Road, defeat camera, portraits.

**Could, first to go:** hat tricks, Rival Road twists, Chicken Rain, bow mastery, daily goals, swap shoulder, fake Hawks (then: 3 s invisible).

**Never cut:** the tower, robbery, fair arrows, hecklers, the hat debt.

## 3. Architecture

```
 hands ──> ui/input.js ──Controls──> net/client.js ──pose 14/s, shots as "press"──> net/game.js (host's page)
                                      │  own body, own arrow at once                 lobby + sim/world.js + modes/* + bots/*
                                      │                                                     │
                                      └──────────── ViewState, once per frame <── snapshots 15/s, events, shared, checkpoint
                                                      │
                          view/index.js ── camera ── actors + hats ── fx ── world          ui: HUD, menus, sound
```

- **One path for solo, host and guest.** The host's own page plays through the same client as everybody.
- `src/sim`, `src/modes`, `src/bots`, `src/data` never touch DOM, three.js, `Math.random` or `Date`. They run in Node.
- The world is the truth, visuals only read. Nothing in `view` or `ui` changes the state it is given.
- Mode logic knows no pictures. It sets public state and emits events, the pictures follow.

### Conventions

| | |
|---|---|
| Axes everywhere | x east, y up, z south, metres. Yaw 0 looks east, turning right increases it. Direction = `(cos yaw · cos pitch, sin pitch, sin yaw · cos pitch)` |
| three.js models that face +Z (glTF, gfx.js) | `rotation.y = Math.PI / 2 - yaw`. Models that face +X: `rotation.y = -yaw` |
| Original code (`A/src`) | ground is x, y and height is z. When you port: `p.y -> z`, height `-> y` |
| Time | host ms for `at, t, from, until, ends`. Durations in seconds unless the name ends in `Ms` |
| Slot `i` | place 0 to 7 in the match, stable when a bot or another person takes over. A seat is an ONVO player. Hats belong to slots, 15 is nobody |

### Modules and owners

| Path | Content | Owner |
|---|---|---|
| `src/config.js` `src/protocol.js` `src/types.js` | rule numbers, wire format and contracts, types | core |
| `src/data/{heroes,hats,maps,stand}.js` | heroes and abilities, hats, maps, pegs | core |
| `src/sim/{collide,move,pilot,hats,combat,arrows,abilities,world}.js` | the simulation | core |
| `src/net/{game,client}.js` | host glue, player's side | core |
| `src/view/camera.js` `src/view/fx/**` | camera, arrows, trails, spirits, blasts, zones, movers, bursts | core |
| `test/{protocol,kernel,room,fair,abilities}.test.mjs` `test/helpers.mjs` | | core |
| `src/modes/**` `src/bots/**` `src/data/{modes,awards}.js` | modes, decrees, pickups, hecklers, result, bots | modes |
| `test/{heist,showdown,festival,bots,results}.test.mjs` `tools/matches.mjs` | rules of the modes, balance runs | modes |
| `src/view/actors/**` `src/data/portraits.js` `tools/bake/**` `art/export/heroes/**` `art/files/heroes.mjs` | characters, animation, hats and towers | heroes |
| `src/view/index.js` `src/view/world/**` `src/data/pictures.js` `tools/world/**` `art/blender/**` `art/export/world/**` `art/files/world.mjs` | renderer, light, quality, maps, props | world |
| `src/ui/**` `src/style.css` `test/{ui,profile}.test.mjs` `tools/audio/**` `art/export/audio/**` `art/files/ui.mjs` | screens, HUD, controls, sound, progress | ui |
| `src/main.js` `build.mjs` `onvo.json` `package.json` `README.md` `art/CREDITS.md` `art/cover.jpg` `test/online.mjs` `tools/look.mjs` | wiring | integrator |

Files in this table that do not exist yet are written by their owner. Nobody edits a file of another owner. **If you need a change there,** work around it on your side and list it in your final message under "Wiring" with file, line and the exact change. Additions to a contract (new event, new field) are made by its owner,
so treat the tables below as fixed.

## 4. Contracts

The precise text is in the code: `src/protocol.js` (`EVENTS`, `ACTIONS`, `REQUESTS`, `ZONES`, `MOVERS`, `MODE_STATUS`), `src/types.js`, the heads of `src/modes/index.js` and `src/modes/results.js`. Summary:

### Simulation (`src/sim/world.js`)

```js
createWorld({ map, mode, seed, time, rules, online }) -> World     addArcher(w, { name, team, hero, hat, look, seat, person, level }) -> Archer
stepWorld(w, dt, think)          // w.time is already the end of the step. think(w, archer, dt) -> Intent for everyone nobody plays
spawn(w, a, { x, z, y? }, { safe, hats })      spawnPoint(w, a)      act(w, a, name, data)      claimPose(w, a, pose)
freshField(w, { map })           // next round or event of the same match: archers keep hats, counters, charge. Spawn everybody afterwards
hurt(w, a, amount, info)  blast(w, {...})  pushArcher  warpArcher  setStatus  charge  heal  emit(w, name, data)          // sim/combat.js
makeHat  popHats(w, a, { n | from, why, by, to })  grab  scatter  loseHats  hatError(w) === 0 always                      // sim/hats.js
addZone(w, k, x, y, z, r, seconds, by, extra)    SPECIALS[id] = { hit?, land? }    ULTS[id] = { cast }                     // sim/abilities.js
```

**Hats are money.** Every hat enters through `makeHat` and leaves through `loseHats`. `hatError(w)` must be 0 after every step, the tests check it.

**Rules and mods.** A mode sets `w.rules` once: `teams, save, damage, hp, respawn (null: out until the round ends), maxHats, ownHat, plain (no specials), sameBow`. Decrees set `w.mods`: `gravity, grip, roll, pad, head, boom, boomBlast, oneHit`. Both reach every page.

### Modes (`src/modes/<id>.js`, registered in `src/modes/index.js`)

`{ id, rules, start(w, opts, last), step(w, dt), status(w), goals(w, a), save(w), load(w, json), spawnPoint?, onDefeat?, beforeDrop?, onGrab?, onRoll?, onLand?, onLeave?, onAction?, lateJoin? }`.
State lives in `w.m` as plain JSON. `w.result = { win, why, score }` ends the match, `summary(w)` in `modes/results.js` turns it into the `Result` everybody receives.
`status(w)` returns exactly what `MODE_STATUS` lists. It changes at most a few times per second: send end times, not countdowns.

### View (`src/view`)

`createView(root, { assets, reducedMotion }) -> { canvas, eye, ready, render(view, dt), project(x, y, z) -> { x, y, behind }, head(slot, out), resize, prepare(map), handlers, stats, dispose }`.
Inside, four parts share `ctx = { THREE, renderer, scene, camera, assets, settings { phone, tier, reducedMotion }, head, bow, burst, shake, punch }`:

| Part | Interface |
|---|---|
| `world/index.js` | `createScenery(ctx) -> { show(map): Promise, prepare(map), update(view, dt), dispose }` |
| `actors/index.js` | `createActors(ctx) -> { ready, update(view, dt), head(slot, out), bow(slot, out), dispose }` |
| `fx/index.js` | `createEffects(ctx) -> { update(view, dt), burst(kind, x, y, z, { color, n, size }), dispose }` |
| `camera.js` | `createCamera(ctx) -> { eye, update(view, dt), shake(0..1), punch(degrees) }` |

Who draws what is written next to every entry of `ZONES` and `MOVERS`. Unknown kinds are ignored, never an error. Hats on stands: the tree is scenery (world), the hats are drawn by heroes at `peg(i)` from `src/data/stand.js`.

### ViewState: all that visuals, HUD and sound know

`dt time host ready n phase lobby mode map cut mods rules status me body look holding armed archers[] arrows[] loose[] movers[] zones[] stands[] pickups[] board[] events[]`, every field explained in `src/types.js`.
Use `host` for clocks: `(status.ends - view.host) / 1000`. `events` holds what is due in this frame, already delayed to match the picture. Own actions come at once as `my:shot my:spark my:roll my:pad my:vault my:land my:air my:fall`.

### UI (`src/ui/index.js`)

`createUI(root, { game, client, view }) -> { refresh, controls(dt) -> Controls, update(view, dt), viewport, focus, look, sound, screen, loading(part, label), dispose }`. Requests go out with `client.net.act(name, data)`.
`refresh` runs whenever the lobby, the players or the phase change.

## 5. What travels

| Message | Content | Rate | Measured |
|---|---|---|---|
| Snapshot, host to all | packed text: map, world number, archers (position 2 cm, aim, health, draw, act, 15 status bits, charge, cooldown, **whole hat tower**), loose hats, movers | 15 per second | 2 archers 43 characters, 4: 162, 6: 220, 8: 320, worst case with 12 hats each, 48 loose hats and 28 movers: 1,012 |
| Pose, guest to host | epoch, time, position, velocity, aim, draw, act, idle | 14 per second | 19 characters |
| Press, guest to host | shot, roll, pad, arm, tip, tomato, yell. Travels with the pose until received | on press | under 120 characters |
| Events, host to all | `EVENTS`, bundled by `net.js` | on event | 8 people fighting: about 5 per second |
| Shared, host to all | keys `lobby cast match zones stands pickups board`, only what changed | up to 10 per second | 8 people: 2.1 KB for all keys together |
| Checkpoint | lobby, world number, seed, wear, and per archer: seat, hero, position, health, charge, tower, 18 counters. Stands, mode state, clock | 2 s | 8 people: 2.6 KB of 8 |

Towers and loose hats are in every snapshot on purpose: a lost event can never leave a wrong tower on screen. Arrows are events only, every page flies them itself.

**Budget of a free room:** 15 + 7 × 14 = 113 of 120 motion messages per second with eight people. **Do not raise any rate.**

## 6. Net model

- `net.js` runs `createRules()` (`src/net/game.js`) on the host: `init join leave presence input action step snapshot shared checkpoint restore`.
- **Moving:** every page moves its own archer and reports poses. The host checks speed and walls and corrects with a `warp`. So pushes, ice, brambles, rift pull, being carried and falls must be applied **by the owner's page**: zones through `groundOf` in `sim/move.js`, one-off pushes as `push` event, jumps as `warp`.
- **Shooting:** `net.press('shot', { n, t, v, x, y, z, a, p, d, k })`. `t` release time, `v` time of the picture the shooter saw. The host rewinds everyone else to `v` (400 ms at most), flies the arrow, and waits up to 120 ms for the target's own input for that moment: a roll in time or 120 ms behind cover wins.
- **Everything that can hit a person uses the same check.** A new ability never tests against "now" when the shooter aimed it at what he saw.
- **Bots** return the same `Intent` that hands produce and go through the same `stepPilot`. They cannot shoot faster, turn special or see more than the code of a person allows.
- **World number `n`:** changes with every match, round and event. Pages drop everything they know when it changes. `freshField` does it for you.
- **Late join:** takes over the bot on the smaller side with its tower. No bot: spawns, or sits as heckler if `lateJoin` says `'wait'`. **Leave:** a bot plays on as "Tom · bot". **Silent page** (3 s): the bot plays until the page reports again. **Host change:** checkpoint plus the newest snapshot of the new host.

## 7. HUD: what is read from where

| On screen | Source |
|---|---|
| Clock, score, round, event | `view.status`, shape in `MODE_STATUS` |
| Health, special, ultimate, tower | `view.me.hp .cool .ult .hats`, `view.armed` |
| Draw ring, golden window | `view.holding`, `HERO[me.hero].draw`, `CFG.GOLDEN` |
| Sentence under the crosshair | status, `view.me`, `view.stands`, distance to the stand |
| Kill feed, markers, numbers | events `defeat hit pop bank rob grab dodge` |
| Name tags | `view.archers[]`, `view.head(slot, out)`, `view.project` |
| Scoreboard | `view.board` per slot: defeats, downs, banked, robbed, saved, heads |
| Result | `lobby.results` = `Result` of `modes/results.js` |

## 8. Assets

Untouched originals: list them in `art/files/<you>.mjs`, the build copies them. Everything made or changed goes to `art/export/<you>/` and arrives as `./assets/<you>/…`. Total download at most **12 MB**, playable after about **5 MB**.

| Asset | Source | Budget MB | Owner |
|---|---|---|---|
| 8 bodies with outfit, two detail levels, one skeleton, clips | original `assets/fantasy/*.glb`, `Ranger.fbx` and friends, `anim/ual.fbx` (CC0 Quaternius), dressed by `cosmetics/*`, baked with `tools/bake` | 2.5 | heroes |
| 24 skins | original `assets/fantasy/*.jpg`, WebP 768 | 0.4 | heroes |
| 8 bows | original `cosmetics/bow*.js`, baked | 0.3 | heroes |
| 25 hats | code, vertex colours, at most 400 triangles each | 0 | heroes |
| Portraits, hat icons | rendered from our own models | 0.3 | heroes |
| Sun Court | original `assets/arena/arena.glb` and `war/arena.js`, baked | 2.2 | world |
| Aqueduct | new: Blender kit or code, arches from `war/horizon.js` | 0.6 | world |
| Fountain Square | original `props/fountain.glb`, façades of `props/shops.glb`, `props/props.glb` | 1.1 | world |
| Painted textures, sky | original `tex/painted`, `sky`, WebP | 0.7 | world |
| Battle, folk, crowd, sound sheet | original `assets/audio`, MP3 | 2.0 | ui |
| Fonts, key art | original `fonts/*.woff2`, `loading.webp` | 0.2 | ui |
| Code with three.js | | 1.6 | all |

Licences: characters and clips CC0 (Quaternius). The capture has no licence note for audio and painted textures: say so in `art/CREDITS.md`.

## 9. Performance budget

| Per frame | Phone | Desktop |
|---|---|---|
| Draw calls, shadows included | 110 | 200 |
| Triangles | 350,000 | 900,000 |
| of these shadows | 60,000 (own archer, near cover), round contact shadows for the rest | 400,000 |
| One archer: own / others / beyond 25 m | 20,000 / 8,000 / 3,000 | 40,000 / 18,000 / 6,000 |
| Pixels | 1.0 megapixel | 2.1 megapixel, adaptive |
| Particles alive | 250 | 800 |
| Shader programs | 25 | 40 |
| Post | grade in the material output only | bloom, soft ambient occlusion, grade |
| Simulation on the host | 2 ms per step (now 0.3) | |

All hats in one draw call, all arrows in one, all ground patches in one material. One archer is prepared per frame, never eight at once. Nothing allocates per frame. No GPU here: judge `__qa.view.stats()`, not frame rates.
The draw counts of the three view parts together must stay below: world 60, heroes 35, effects 15 on a phone; 110, 60, 30 on desktop.

## 10. Tests

| Test | What | Time |
|---|---|---|
| `node --test test/*.test.mjs` | rules, wire, modes, bots, rooms in memory with delay, leaving and host change. `every mode and map the lobby offers starts without an error` guards each new mode | about 40 s |
| `test/fair.test.mjs` | shooter's screen against host's verdict at 120, 160, 220 ms | 10 s |
| `tools/matches.mjs` | balance (modes extends it): winners, length, banked, defeats and hats per hero over many bot matches | on demand |
| `test/online.mjs` | real ONVO player and worker, desktop host and phone guest | 1 min |
| `tools/look.mjs` | one picture of any situation | 30 to 60 s |

**The real-room scenario** (integrator, one minute): desktop host and phone guest meet in the warm-up, the guest shoots the host's hat off, the host starts Hat Heist, both see the same score, the guest is given two hats, walks home and banks them (host's score rises), the guest
drops the connection and returns to his archer, a third person joins and takes over a bot, the clock is moved to the bell, everybody sees the same result with one award each, rematch.

In every test page `window.__qa` = `{ client, view, ui, state, world }`. `__qa.world` exists on the host only and is the real world: set `archers[0].ult = 100`, add hats with `made++`, move the clock with `m.ends`.

## 11. Working side by side

- **Private builds.** `node build.mjs --as <you>` builds into `dist-<you>/`. `node tools/look.mjs out.jpg --as <you> --mode heist --map sunCourt --hats 7 --view phone --run "__qa.world.archers[0].ult=100"` builds, plays and takes a picture. Never build into `dist/`, it belongs to the integrator.
- **Never save a broken file.** Everybody builds the same `src/`. Write a file completely, `node --check` it, keep every export of the skeleton. If a build fails in someone else's file, wait half a minute and try again.
- Browser slots are scarce (5 for the whole machine) and render slowly in software: 7 to 30 s for the first frame of a heavy scene. Check rules in Node, collect several views in one run, look at every picture you take.
- Pictures, logs and experiments go to `S/work/archery/<you>/`.
- Known fault in the shared library: `stage.toast(text)` without an `icon` throws. Always pass one.

## 12. Integration

1. `node build.mjs`, all tests, `test/online.mjs`. Fix the "Wiring" points of the five final messages.
2. Loading order: title and lobby at once, own hero and current map before the first round, everything else in the background. `ui.loading()` shows the progress of `assets`.
3. `view.handlers` (graphics settings) and `ui.look` (camera inversion) reach ONVO through `main.js`.
4. Play every mode once on desktop, phone portrait and phone landscape. Measure `stats()` in the worst scene: 8 archers, 12 hats each, storm cloud, rift, falling segment.
5. Extend `test/online.mjs` to the scenario above. Host change and reload of the host with 5 hats on a head and 12 on a stand.
6. `README.md`, `art/CREDITS.md`, `art/cover.jpg` (1600 × 900, real gameplay: a tower of hats in the foreground, the castle behind it, an arrow on its way).

## 13. Risks

| Risk | Plan |
|---|---|
| Dressing the original characters takes 3 s for eight and 54,000 triangles each | bake once, ship GLB. Fallback: original code at run time, one archer per frame, behind the same interface |
| Sun Court needs 3.4 to 6.3 s to build | bake to merged meshes. Fallback: build during the title screen, one part per frame |
| More content than one night allows | ordered briefs, cut list in section 2 |
| Bots decide whether solo and small groups are fun | balance runs with numbers, bots leave glory to people |
| Fairness was measured for plain arrows only | every ability gets a fake-room test at 160 ms |
| Shared library still changes | rebuild before the final test, file problems in `S/swarm/issues/` |
