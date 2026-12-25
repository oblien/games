# ClaudeCraft Arena: production plan

Read `BRIEF.md` first, then this, then your package brief. `DESIGN.md` holds the full tables and the reasons, `CODEMAP.md` the original code.
Where this plan and DESIGN.md differ, **this plan wins**. Numbers live in `src/data/*.js`, not in documents.

State of the skeleton (built and looked at, 25 Dec 04:40): `node build.mjs` gives 90 files, 21.5 MB with everything converted. The mock game shows all five original fighters,
animated, in the original Tusk Ring, with HUD and controls. `node --test test/*.test.mjs`: 11 of 11 pass.

## 1. Direction and changes to the design

The captured engine (WebGPU, 23 abilities per class, 3.7 M triangles, own netcode) is dropped. We keep the **art**: five fighters, 236 animation
clips, two arenas, sounds, music, icons, portraits. We write a small seeded simulation with 7 buttons per class and render with three.js WebGL.
One sentence for every decision: *mark, smash and hush each other; whoever falls comes back as a chicken.*

| Question | Answer |
|---|---|
| Fun with 2? | Team size **Auto** is at least 2 against 2, so each person has a bot friend and combos exist from the first minute. Both people in one team = co-op against bots. 1v1 stays an option |
| Fun with 3 and 5? | Bots fill the smaller side, or King of the Ring (everyone for themselves) |
| Fun with 4 and 6? | 2v2 and 3v3 people only. This is the heart, everything is tuned for it |
| Dead time? | None. Fallen, late and waiting people are chickens: they peck, lay slippery eggs, can win the round's last hit |
| Between rounds? | 3.5 s end, at most 8 s boon draft (ends as soon as all have picked), 3 s ready. About 14 s per round of 60 s |
| Too many buttons for a phone? | Strike runs by itself on touch. Five thumb buttons, the ultimate appears only when ready. No hidden buttons, hints of at most 6 words |

Cut: Duel Night, Gauntlet and Henrietta, the map vote cards, staged tutorial, titles, feathers, trails. Changed: draft 8 s, casts land 0.25 s
after the bar is full (snapshot delay + input pacing need more than 0.2 s), Cluck! cooldown 16 s.

### Scope
**Must** (nothing else starts before this is good)
- Arena mode, Auto/1v1/2v2/3v3/4v4, first to 3 rounds, boon draft, dampening, closing fire, both arenas in turns
- King of the Ring, free-for-all and teams: moving stone circle, crown, bounty, respawn as chicken then fighter
- 5 classes complete: strike, mark, smash, Big One, dash/break free, hush, ultimate, passive. 5 marks, 25 named combos, Hype, flex
- Chicken: peck, egg, flutter, bawk, punt. Knock-ins: spikes, pillar, statue, fence, brazier
- Bots with 3 levels that mark, combo with people, hush, dodge, leave the fire
- Title, lobby with class select, team sides, options, countdown, HUD for desktop and phone (portrait and landscape), results with one award each, rematch, night score
- Late join, leave, reconnect, host change, spectating without a seat, solo with bots and "Play with friends"
- Sound for every event, music with drum layer, crowd that reacts
**Should**, in this order: Barrel Run and Lion Roar, drumstick, all 26 boons, 6 twists, hats with Fame levels, winner scene with slow motion, Chicken Rush
**Could**: ultimate cut-in portraits, tomatoes for cowards, nemesis line, emblems on the sand

A card, twist or mode that is not finished is **removed from its table**. Nothing says "coming soon".

## 2. Architecture

```
 controls (ui) --intent, presses--> session (net) --input 15/s, presses--> host: sim (rules) <-- bots
                                       |  ^                                   |
                             prediction |  | snapshots 15/s, events, shared <--+
                                       v
                        Frame (one object, reused) + events
                 /            |             |            |            \
              world       fighters          fx          ui          sound
```
- **One truth**: the host runs `src/sim` for everybody. Every device runs `stepBody()` from `src/sim/body.js` for its own body only.
- **Views never see the network.** They read `Frame` and get events. All types are in `src/protocol.js` (JSDoc). Read that file before anything else.
- **Slots, not seats.** A *slot* (0-11) is a body in the match, a *seat* is a person or bot in the room. `crew[slot].seat` connects them. A bot takes the slot
  of somebody who leaves, a newcomer takes the slot of a bot, the body goes on. `frame.units[slot]` always exists, check `unit.on`.
- **Line-up.** In title, lobby, countdown and results `frame.units` holds the people of the room standing in front of the camera (`src/sim/lineup.js`).
  So the lobby is a real 3D scene for free: same models, same animations, class changes visible to all.
- Times: `ms` in state and events, seconds in `Frame`. Yaw 0 looks along +z. Positions in metres. South gate (z > 0) is team 0.

### Files and owners
| Owner | Files |
|---|---|
| core | `src/protocol.js` (additions only), `src/lobby.js`, `src/data/{abilities,arenas,awards,boons,bots,classes,marks,rules}.js`, `src/sim/**`, `src/bots/**`, `src/net/**`, `test/{contract,sim,arena-mode,ring,net,bots,balance}*.test.mjs`, `test/helpers/**` |
| world | `src/engine.js`, `src/world/**`, `src/dev/world.js`, `art/tools/world*.mjs`, `art/export/world/**` |
| fighters | `src/fighters/**`, `src/sound/**`, `src/dev/{fighters,sound}.js`, `art/tools/{fighters,pack-clips,sound}.mjs`, `art/export/{fighters,sound}/**`, `test/{fighters,sound}.test.mjs` |
| fx | `src/fx/**`, `src/dev/fx.js`, `art/tools/fx*.mjs`, `art/export/fx/**`, `test/fx.test.mjs` |
| ui | `src/ui/**`, `src/style.css`, `src/data/strings.js`, `src/dev/ui.js`, `art/tools/{icons,ui*}.mjs`, `art/export/ui/**`, `test/ui.test.mjs` |
| integrator | `src/main.js`, `src/dev/{game,mock}.js`, `tools/**`, `build.mjs`, `onvo.json`, `package.json`, `README.md`, `art/cover.jpg`, `art/CREDITS.md`, `test/online.mjs`. `src/data/palette.js` is fixed |

Each package also writes `art/credits/<package>.md` when it adds an asset: file, source, licence.

### Working without waiting
- `src/net/session.js` exports the **mock** until core replaces it. `src/dev/mock.js` has the same interface and plays every ability, mark, combo, chicken and hazard in a loop.
- `node tools/preview.mjs game --view wide,phone` photographs the whole game with the mock. `node tools/preview.mjs <demo>` does it for `src/dev/<demo>.js`.
  It builds into `dist-preview/<demo>/`, never into `dist/`. Useful: `--run "__demo.calm(), __demo.place(0,0,6,3.1), __demo.play('mage.big',3,1)"`, `--shots 4 --every 300`,
  `--step "..."`, `--wait`, `--assets world,fighters`. The computer has no GPU: one picture takes 1 to 2 minutes, two views at most.
- `node art/tools/glbinfo.mjs file.glb` prints meshes, attributes and sizes.
- Always write `ctx.parts.fx?.rig`, `ctx.parts.fighters?.position(...)`: other parts may be missing.

## 3. The simulation (core)

`src/sim/index.js`, pure, seeded with `createRng`, no `Date`, no `Math.random`, no DOM:
```js
createSim({ emit })            // emit(name, fields): see EVENTS in protocol.js
  .start(S, setup, now)        // setup { mode:'arena'|'ring'|'rush', arena, twist, size, ffa, seed, bots, crew:[{ seat, isBot, cls, team, hat }] } -> S.m, S.slots
  .step(S, inputs, dt, now)    // inputs(slot) -> sanitised input. Moves bodies, casts, zones, statuses, timeline, round flow. Returns 'over' once
  .press(S, slot, press, now)  // readPress() result. Returns null or a reason of DENY
  .flex(S, slot, held, now)
  .view(S, now)                // argument of packSnapshot()
  .shared(S)                   // { match, crew, draft, tally }
  .results(S)                  // { title, winner, rows, awards } for lobby.finish
  .replace(S, slot, seat)      // person <-> bot, keeps health, cooldowns, boons
  .save(S) / .load(saved, now) // checkpoint. load starts the running round again, score and boons stay
```
State shape (internals may grow, names stay):
```js
S.m      = MatchView + { nextEvent, burnTold, ... }
S.slots  = [{ seat, isBot, cls, team, hat, boons:[], stats, body:Body, form, hp, hpMax, shield, hype, act, actAt,
              cast:{ what, to, at, ms, delays }|null, until:{ stun, root, down, slow, immune, safe, unarmed, weak, burn, fade, ult, chicken },
              mark:{ id, by, until }|null, ready:{ mark, smash, big, dash, hush, break, strike, flex }, strike:{ step, at }, controls:[times], hurtAt, hurtBy:{ slot: at } }]
S.things = [{ id, kind, x, y, z, yaw, state, team, by, until, vx, vz }]    S.zones, S.shots = pending blows [{ at, ... }]
S.draft  = { endsAt, cards:[slot][], picked:[slot] }|null
```
**Order of one step**: pending shots and zones that are due → casts that finish (`at + ms + castGrace`) → timers and damage over time → strikes → movement (`stepBody`),
contacts become `bonk` → `separate()` → things (eggs, barrels, clouds, totems) → fire, dampening, Hype, events → win check → round flow. Damage goes through one
function `hurt(from, to, amount, what, how)`, control through one `control(to, kind, ms, by)`, knockback through one `knock()`. All boons and twists hook in there.

**Round flow** (Arena): `intro` 5 s in round 1 (gate opens after 3 s, `room = true` until then) or `ready` 3 s → `fight` → `end` 3.5 s → `draft` ≤ 8 s → `ready` … → `over`. Hard limit 130 s.
`frame.clock` is the time since `fight` began. King of the Ring: `ready` → `fight` → `over`. Chicken Rush the same.

**Fairness online**
- Press carries `seen` (sim ms of the picture). Hush counts when the cast was running at `seen`, `seen` is at most `hushWindow` old, and the cast has not landed.
- Range and cone checks allow `rangeSlack` 0.8 m and use positions of now. Melee strikes step in up to 1.6 m.
- Refused presses answer nothing. The client knows the same rules, says `deny` at once, and corrects its cooldown from the next snapshot.

## 4. Session and netcode (core)

`createSession(game)` returns `{ net, frame, lobby, handlers, update(dt), setIntent(intent), press(button), lock(slot | null | 'next'), act(name, data), onEvent(fn), onChange(fn), dispose() }`.
The mock shows the exact behaviour. `setIntent` gets `{ x, z, yaw, strike, flex, look }`, `update` returns the frame.

| Channel | Content | Rate and size |
|---|---|---|
| `net.sendInput(packInput(...))` | direction, facing, target, strike/flex, my predicted position | 7-15/s, ~35 bytes |
| `net.press('b', packPress(...))` | a button | on press, exactly once, ~30 bytes |
| `net.act(...)` | lobby actions, `boon {id}`, `say {line}`, `swap`, `hat {hat}`, `lock` never | rare |
| `snapshot()` = `packSnapshot(sim.view())` | bodies 20.5 bytes, things 6.5 bytes | 15/s. 4 bodies 130 chars, 8 bodies + 8 things 290, 12 + 31 below 640 |
| `shared()` | `lobby`, `match` (MatchView), `crew` [{ seat, cls, team, hat, boons, hpMax }], `draft`, `tally`, `night` { score, mvp } | on change. `tally` is refreshed on takedowns and phase changes only, not on every hit |
| `ctx.broadcast('e', packEvent(name, fields))` | all events | ~25 bytes each, about 15/s in a 4v4, merged by net.js |
| `checkpoint()` | `{ v:1, lobby, m, crew + stats + hype, night }` | ≤ 3 KB, at phase changes and every 5 s in timed modes |
| `handover()` | checkpoint + bodies, health, cooldowns | ≤ 6 KB, the round goes on |

- The session fills what the snapshot leaves out: `castT` from the ability table, `hpMax` and `boons` from `crew`, `size` from boons and ultimate, `zones` from `zone` events, `name` and `color` from the seat.
- **Own body**: `stepBody` with the intent at frame rate. `dash`, `flutter` start at once; `knock`, `slip`, `cc`, `hatch` when their event arrives, shortened by its age. Correction with
  `createSelf({ ignore: 0.12, snap: 3.5, gain: 0.15 })`. On the host side the body is pulled to the reported position by at most 1.5 m/s when it is closer than 1.2 m and no drive runs.
- **Others**: `createInterpolator({ yaw: 'angle' })`, shown at `net.time() - net.delay`. Velocities from the difference of samples, smoothed.
- **Events of others** wait until the shown time reaches `time - 20 ms`, so blows and bodies match. Events by or to me fire at once. My own `use` is played locally at the press
  (`local: true`) and the echo of the host is dropped.
- **Target**: nearest by angle to the camera, distance and health within 22 m, current one gets +30%, never chickens or allies. `lock(slot)` pins it until it falls or is 26 m away.
- **watch**: me, or while I have no body: king, somebody who casts, lowest health; stays at least 4 s on one person.
- **People**: join during play → take over a bot slot of the smaller side at once, or hatch as a chicken in a free slot and fight from the next round. Leave during play →
  `ctx.addBot()` and `sim.replace`. No input for 20 s in a fight → bot plays the slot until the next input (seat stays).
- `net.phase === 'host-away'`: frame stands still. New host: `restore` gets handover or checkpoint. The match is never lost.
- Budget with 8 people: 7 guests × ~14 + host 15 = below 120 messages/s, enforced by net.js. Assert `net.stats` warnings are empty in tests.

**Bots** (`src/bots/brain.js`): `think(S, slot, now, rng) → { input, press | null }` at 4-6 Hz with the tables in `data/bots.js`, called in net.js `bot()`. They see what a player sees: no cooldowns of others,
faded rogues only within 6 m, casts after their reaction time.

## 5. Views

`ctx = { root, game, engine, assets, settings, session, parts }`, see `src/main.js`. Every part has `preload()`, `update(frame, dt)`, `onEvent(event, frame)`, `dispose()`; the exact interface stands in the head comment of each `index.js`.

| Seen on screen | Drawn by | Source |
|---|---|---|
| Arena, sky, trees, banners, fires, gates, crowd, closing fire wall, stone ring glow, tusk barricades, barrels, drumstick, totem | world | `match`, `fire`, `heat`, `things` |
| Fighters, weapons, chicken, eggs, Goldie, chicks, hats, crown, boon looks, team rim light, ghost of a faded rogue | fighters | `units`, `things` |
| Yellow Hush ring at the feet, warnings, projectiles, swings, impacts, mark glow, pops, status effects, ultimates, flames and clouds, camera, shake, slow motion | fx | `units`, `zones`, `things`, events |
| Name plates with health, mark icon, cast bar, damage numbers, portraits, buttons, banners, cards, results, minimap | ui | everything |
| Sounds, music, crowd noise | sound (in the fighters package) | events, `heat`, `match` |

Calls between views: `fighters.position(slot, out, where)`, `fighters.freeze/flash/squash` (by fx), `world.dim(share, ms)` (by fx), `rig.yaw/look/shake/snap` (by main), `sound.ui(name)` (by ui),
`ui.window()` (by the camera: the part of the screen that menus leave free for the line-up).
`HUSH` yellow is used for interruptible casts and nothing else.

**The lobby shows the real fighters.** The three panels of `stage.lobby` cover the whole line-up (seen in a picture, desktop and phone). The class panel becomes a window: no paper, no
placeholder picture, name and arrows at its edge, the 3D line-up behind it. `ui.window()` reports its rectangle, the camera frames the line-up inside (`camera.setViewOffset` or a shifted target).

Who announces what: **ui** shows words (combo name, HUSHED, SPIKED!, DETHRONED!), **fx** shows everything in the 3D world, **sound** plays. No text in fx, no particles in ui.

## 6. Assets

| Asset | Source | Tool | Size |
|---|---|---|---|
| 5 fighters (near 13-16k, far 5-9k triangles), 6 weapons | captured library | `art/tools/fighters.mjs` **done** | 5.2 MB |
| 236 clips | captured library | `pack-clips.mjs` **done** | 1.0 MB |
| Tusk Ring, Lion Court: 95-100k triangles + 33-62k land, textures | captured library | `world.mjs` **done** | 3.7 + ~3 MB |
| 76 icons, 5 portraits, 2 maps, gate painting | captured library | `icons.mjs` **done** | 0.6 MB |
| 209 sound takes + 14 loops, 8 pieces of music (MP3) | captured library | `sound.mjs` **done** | 2.0 + 4.0 MB |
| Chicken, egg, totem | captured code `vfx-BXEJCHVP.js` (`hkropp hhode hvinge hbein hegg`), port as code | fighters | 0 |
| Effect sheets `shapes puff ground circles noise` | captured library | `fx-sheets.mjs` **done** | 0.7 MB |
| Hats, crown, barrel, drumstick, barricade | built in code from primitives, vertex colours. Blender only if code looks poor | fighters, world | ≤ 0.2 MB |
| Crowd atlas | baked from the fighters | world | ≤ 0.5 MB |
| Rubik font | captured library `ui/fonts` (OFL) | ui | 0.1 MB |
| Generated sounds: crowd gasp, squeak, coins | `shared/audio.js` presets | sound | 0 |

Total limit **24.5 MB, below 130 files** (now 21.5 MB, 90 files). Old logo `ui/frames/logo.webp` is not used. Order of loading: code, interface, fighters + clips, first arena (about 12 MB until the title), then sound and the second arena.

## 7. Performance budget

| | Phone (`gfx.phone`, medium/low) | Desktop (high) |
|---|---|---|
| Frame rate | 30 minimum | 60 |
| Draw calls, shadows and post included | ≤ 120 | ≤ 170 |
| Triangles, shadows included | ≤ 260k | ≤ 480k |
| Fighters | `body_far` for everyone but me | `body_far` beyond 16 m |
| Shadow map | 1024, bodies only (scenery light is baked), blob shadows on low | 2048, bodies + pillars |
| Post | bloom + grade, no ssao | bloom, grade, msaa, ssao on high |
| Particles alive | 500 | 1600 |
| Texture memory | ≤ 200 MB: `maxTextureSize` 1024 | ≤ 400 MB |
| DOM | ≤ 8 plates, 12 pooled numbers, transform and opacity only | same |

Rules: no allocation per frame in update loops, no new materials or geometries during a fight (pools are made in `preload`), warm up all shaders behind the loading screen.
Everything of a fighter shares its geometry. Skinning: at most 85 joints, one skeleton per body, `applyPose` for bodies on screen only, every 2nd frame beyond 22 m on phones.

## 8. Tests

1. **Rules** (`test/sim*.test.mjs`, `arena-mode`, `ring`): the list at the end of DESIGN.md section 11, plus: Hush at the last moment, two hushes on one cast, control limits, dash cancels a cast,
   chicken breaks after 180 damage, eggs trip both teams, no round above 130 s over 200 seeds with bots, double knock-out, awards for 1 to 8 people, restore in the middle of a round.
2. **Balance** (`test/balance.test.mjs`, ≤ 40 s): 1v1 and 3v3 bot rounds in the real simulation. Every class 40-60%, target 42-58%. Strikes ≤ 55% of all damage.
3. **Network** (`test/net*.test.mjs` with `fakeRoom`): 8 people, 80 ms, 20 ms jitter, 3% loss, full match without warnings; late join, drop and return, leave, "Make host" in every phase; snapshot ≤ 700 characters, checkpoint ≤ 4 KB; malformed input; two clients see the same score.
4. **Real room** (`test/online.mjs`, about a minute, integrator): 3 pages (desktop draws, phone draws, one without). Title → room → lobby, classes picked → countdown → fight. `window.__qa` skips intro and sets health. Host pops a mark of a guest: both show the combo. A guest hushes a cast.
   One falls, hatches as a chicken and pecks. 4th player joins late and has a body within 5 s. One guest drops and returns to the same slot. Boon draft, match end, results with an award each, rematch. `lab.assertClean()`, pictures of lobby, fight, draft, results.

`window.__qa` (only with `window.__QA__`, made by core in the session): `state()`, `skip()` ends the current phase, `hp(slot, share)`, `hype(slot, n)`, `place(slot, x, z)`, `kill(slot)`, `cast(slot, button, to)`.

## 9. Risks

| Risk | Answer |
|---|---|
| Balance with real rules differs from the paper simulation | `test/balance.test.mjs` first, then feel. Levers are listed in DESIGN.md section 3 |
| Too many things flash at once in a 4v4 | Friends' effects at 60%, at most 6 numbers, own events have priority. Look at a picture with 8 bodies |
| Phone buttons cover the fight | Play area is the upper 60% in portrait, camera aims above the middle. Check 320x568 |
| Software rendering hides real frame rates | Judge draw calls and triangles, keep the low level honest |
| The name | "Claude" is Anthropic's name. One constant `TITLE` + `onvo.json`, fallback "Tuskgard Arena". The owner decides before a public release |
