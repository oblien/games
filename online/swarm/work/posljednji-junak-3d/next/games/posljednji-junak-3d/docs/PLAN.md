# Posljednji Junak · technical plan

Read in this order: BRIEF.md (binding), this file, your brief. DESIGN.md holds rules, numbers and looks. CODEMAP.md explains the original code.
**Where this plan and DESIGN differ, this plan wins** (list in section 14). Numbers live in `src/data/tune.js` and `src/data/content.js`, not in prose.

Units: 1 u = world unit, a hero is a circle of 14 u. x right, y down, angles from +x towards +y. Times are ms on the host's clock.

## 1. Is it fun, does it fit, can it be finished?

| Question | Answer | What follows |
|---|---|---|
| Fun with 2 | Yes. Kolo is a pair spin, the golden swing needs both, Last Hero starts whenever one falls, the duel between missions is personal | One bot friend fills to 3 heroes. Megdan is best of 3 |
| Fun with 3 to 4 | Yes, best size. Carry relay, split camps, ring steered by four | Tune for 4 |
| Alone | Good practice, not the point | 2 bot friends |
| 5 to 8 people | Weak. Captains are four extra kits, extra HUD, extra balance, for a role few people meet | **Cut.** Capacity 4 |
| PvP at 150 ms round trip | A 0.24 s strike cannot be answered on sight, it is a guess. The glowing finisher (0.42 s) and weapon lines can | First beats do little damage. Finisher is the parry moment. Bots fight the same way |
| Network | 60 of 120 motion messages per second, 553 characters per snapshot in a normal fight | Plenty of room, see 5 |
| Look | The original renderer is excellent and **already draws our state** (`node dev/look.mjs fight`) | Keep it, port it, add what is new |
| 75 minutes | Yes, if every package starts from the running skeleton and works down its must list first | Section 12 |

Biggest risks: combat feel over the network, map building (3 to 5 s of CPU per map), and content that eats time before the core is good.

## 2. Scope

**Must** (the game is not done without it)
- Combat core with local prediction, hold for remote defenders, rewind for attackers, hit-stop in the picture only.
- Down, crawl, revive, Last Hero, Cheer, Oath Rally, candles, Inat.
- Kolo with Hop, Boost, carry and throw relay, golden swing (Together!), Golden Sabre.
- Expedition: road of three legs (mission, Megdan, camp stop), all six mission types on all 24 maps, the Commander as boss of every finale.
- Megdan: Duel and Last Hero Standing on threshing floor, old bridge, black lake. Ring-out, teeter, cabbages from the hay, 5 twists (sheep, ice, moustache, glass, cabbage).
- Vuk, Jela, Novak, Milica. Three weapons with two paths each. 12 gifts.
- Friend and rival bots, late join into a bot's slot, leave, reconnect, host change.
- Playable camp as lobby, three lanterns for beginners, HUD, touch, pad, results, awards, sound and music.
- Phone tier of the picture.

**Should** (in this order)
1. Krsto and Stana with Garo. 2. Until Dawn. 3. Keeper of the Mist, Frost Marshal, Great Drummer. 4. Fusions and gold thread. 5. Tower roof, remaining twists. 6. Companies 2 v 2. 7. Wardrobe and stored progress.

**Could**: Hold the Flag, Tied together, market and sheepfold arenas. Do not start them.

**Never cut:** crisp parry, late join, host change, touch layout.

## 3. Architecture

```
keys, touch, pad                                             host's browser only
   |  ui.poll -> Intent                                +------------------------------+
   v                                                   | net/authority.js             |
net/client.js --- net.sendInput / net.press ---------> |  lobby + sim + modes + bots  |
   |  private little world: own hero, same rules       |  stepWorld 60 Hz             |
   |                                                   +------------------------------+
   |  <--- snapshot 15 Hz, shared, events ---------------------'
   v
ViewState (one persistent tree) ---> view.draw   ui.update   sound.update
```

- **Rules know nothing about the picture.** `src/sim`, `src/modes`, `src/bots`, `src/net` run in Node.
- **Picture, HUD and sound only read ViewState and events.** They never call rules and never send rule data, except the HUD through `net.act`.
- The same `pressHero` and `stepWorld` run on the host and in the prediction. There is no second copy of a rule.

### 3.1 Files and owners

| Path | Owner | State today |
|---|---|---|
| `src/protocol.js`, `src/data/maps.js`, `src/data/places.js`, `src/data/lobby.js` | **fixed** | final contract |
| `src/main.js`, `src/dev/*`, `src/view/kit/original.js`, `build.mjs`, `onvo.json`, `package.json`, `test/protocol.test.mjs`, `dev/look.mjs` | **fixed** until the integrator | working |
| `src/sim/**`, `src/net/**`, `src/data/tune.js`, `test/contract.test.mjs`, `test/room.test.mjs`, `test/core-*.test.mjs` | `core` | working, simple |
| `src/modes/**`, `src/bots/**`, `src/data/content.js`, `test/table.mjs`, `test/balance.mjs`, `test/modes-*.test.mjs` | `modes` | one small mission |
| `src/view/index.js`, `src/view/frame.js`, `src/view/kit/**` (not original.js), `src/view/engine/**`, `src/view/world/**`, `dev/world-*.mjs` | `world` | original renderer, builds in one block |
| `src/view/actors/**`, `src/view/fx/**`, `dev/actors-*.mjs`, `art/portraits/**` | `actors` | walk, strike, guard, dash |
| `src/ui/**`, `src/audio/**`, `test/ui-*.test.mjs`, `dev/ui-*.mjs` | `ui` | plain stage.js screens |
| `test/online.mjs` | integrator | starter: two real clients meet, start, see soldiers |
| `art/cover.jpg`, `test/full.test.mjs` | integrator | missing |

### 3.2 Working together without waiting

- The skeleton **plays**: `node --test test/*.test.mjs` (14 green), `node build.mjs`, `node dev/look.mjs <scene>`.
- Write only your files. Need something from somebody else's file? Use what is there, write the wish into your final report, and work around it.
- Exported names and arguments stay. New exports and new optional fields are fine.
- Others import your files while you work. **Switch in one step**: write the new file beside the old one, `node --check` it, run your tests, then `mv` it over.
- If somebody else's file is broken for a moment, wait a minute. A frozen copy of the whole skeleton is in `S/work/posljednji-junak-td/skeleton/games/posljednji-junak-3d`.
- Browser slots are rare. Test rules in Node. Take pictures with `dev/look.mjs` (one scene, one shot) and look at every one of them.

## 4. Interfaces

### 4.1 Rules core (`src/sim/index.js`, used by modes, bots, net)

Types `World`, `Hero`, `Foe` are documented in the file. Everything is plain JSON.

| Group | Functions |
|---|---|
| World | `createWorld({seed, now})`, `enterPlace(world, place, spots)`, `stepWorld(world, dt, hooks)`, `random(world)` (the only dice), `setTwist(world, id)` |
| Space | `walk(world, body, dx, dy, radius)`, `isFree(world, x, y, radius)`, `rocksOf(world)` |
| Find | `crew`, `standing`, `isDown`, `nearestHero(world, at, far)`, `nearestFoe`, `heads(world)`, `difficulty(world)` |
| Tell | `cue(world, kind, at, {a, who, p, foe})`, `say(world, event, data)`, `deed(world, hero, name, n)`, `charge(hero, amount)` |
| Slots | `fillSlot`, `emptySlot`, `dress(world, hero, id, weapon)`, `learnGift(world, hero, id)`, `learnPath(world, hero, path)`, `placeHero`, `pushHero` |
| Health | `hurtHero(world, hero, blow)`, `downHero`, `reviveHero`, `heal`, `cheer(world, hero, taps)` |
| Foes | `spawnFoe(world, kind, x, y, {band, hp, goal, delay})`, `hurtFoe`, `stunFoe`, `foeWind`, `foeShoot`, `foeBomb`, `foeGold`, `foeCast` |
| Ground | `addZone`, `addShot`, `addThing`, `giveThing`, `dropThing`, `throwThing`, `removeThing`, `thingOf` |
| Buttons | `pressHero(world, hero, name, {t, a, v})` |

Hooks of `stepWorld`: `think(world, foe, dt)` every 100 ms per walking foe, `beaten(world, foe, by, how)`, `full(world, zone)`, `landed(world, shot)`, `caught(world, thing, hero, from)`,
`out(world, hero, 'edge' | 'health' | 'time', by)`.

Who decides what:

| Topic | core | modes |
|---|---|---|
| Foes | moves them to `foe.goal`, keeps distance, runs every started attack to its end | which foe, where, goal, when to attack, at most `CROWD.attackers` per hero |
| Down | down time, crawl, revive, **Last Hero** (writes `run.last`, `run.lastUntil`), Cheer charge, Oath Rally | `out` with `'time'`: `act = 'away'`, comes back later. Nobody standing: candle, Inat, checkpoint |
| Megdan | clock DUEL, damage and push between heroes, edge test, teeter, cabbage flight, grip, `mods` | rounds, points, twists, arena, shrinking `world.ring.r`, putting people into `hay` |
| Gifts, paths, passives, fusions | all effects | cards, when they appear, first card if nobody picks |
| Things | carry, throw, catch, drop | what a letter, log or cart means |
| Glory | `deed` for parry, counter, finisher, foes, revive, boost, hop, together, cheer, oath | all other deeds, sabre bonus, awards |

`run.sabre`, `run.inat` and `hero.embers` are only **set** by modes. Their effect (damage, health, Glory factor, push) is applied by the core.

In Megdan `world.megdan.teams[slot]` decides who is a rival (-1 = everybody). In the camp two heroes inside `CAMP.chalk` can push each other without damage.

### 4.2 Flow (`src/modes/index.js` exports `flow`)

`fresh, begin, camp, step, hooks, action, shared, save, load`, typed in the file. `begin(world, opts)` gets the options of `src/data/lobby.js`: `mode, book, level, bots, sabre`.

| `run.phase` | `run.place` | Length | `run.next` |
|---|---|---|---|
| `camp` (lobby) | `camp` | open | map of the opener as soon as the road is known |
| `intro` | `map:n` | 4 s, control from second 1 | '' |
| `mission` | `map:n` | 3 to 5 min | '' |
| `tally` | `map:n` | 8 s | `ring:x` |
| `megdan` | `ring:x` | up to 60 s, Crown 90 s | `camp` |
| `stop` | `camp` | 15 s, ends early when all people skip | next map |
| `end` | stays | results 25 s by the lobby | `camp` |

- Road of a book: opener picked by the seed, **middle map by vote** (opens with the first tally, 20 s, tie: sabre holder), finale fixed. So `next` is always known early.
- Every new place raises `run.scene`. Never change place without `enterPlace`.
- Option `sabre` off: no Megdan between missions. Mode `dawn`: camp, intro, mission, end. Mode `megdan`: camp, rounds, end.

### 4.3 Net (`src/net`)

- `createAuthority({flow, think})` returns the options of shared `createNet`. `packWorld(world, cues)` builds the snapshot.
- `createClient({net})` returns `{state, snapshot, shared, event?, frame(dt, intent), done}`. `Intent` is typed in `client.js`:
  `{x, y, look, held: {guard, rally, weapon}, presses: [{name, a}], active}`.

### 4.4 Picture

```js
createView({root, canvas, overlay, game}) -> { resize(w, h, insets), enter(place, {seed}), prepare(place, {seed}), ready, draw(state, dt), pick(sx, sy), project(x, y, z), quality(tier), stats(), event?, handlers?, dispose }
createActors(stage, ink)                  -> { draw(state, dt), shake: {x, y}, zoom, quality(tier), reset() }     // actors/index.js, called by view.draw
```

What `actors` uses of the stage, `world` keeps it alive with the same meaning:
`stage.time scale w h`, `groundY(x, y)`, `xy(x, height, y) -> {x, y}`, `visible(x, height, y, r)`, `put(key, matrix, build)`, `contact(x, height, y, r)`, `lamp(x, height, y, power)`, `shadow dust sparks .add(...)`, `trails.record(...)`, `guard(x, height, y, slot)` (see-through behind houses, slots 0 to 3), `gl`.
`ink` is the `Overlay` of `fx/overlay.js` (2D canvas, CSS px): `at line stroke spot ring circle aimed meter trail prompt`.

Who draws what:

| `world` | `actors` |
|---|---|
| ground, buildings, water, sky, weather, camp, arenas, crowds | heroes, soldiers, leaders, bosses, falcon, dog, sheep |
| goal rings, seal, gold edge arrow, braziers, bonfire, woodpiles, cages, cart, flag (things `flag cart fire cage brazier`) | things `letter log apple cheese pistol scout sheep dog drum hat sabre`, shots, danger zones, Kolo ring, trails, all cues, foot rings, health arcs, diamonds, revive ring |
| camera, light, quality tier, building ahead | shake and zoom wishes |

### 4.5 Screens and sound

- `createUI(root, {game, net, client, view, sound, surface})` returns `{poll, update, refresh, event, viewport, focus, dispose}`.
- `createSound({game})` returns `{update(state, dt), event(name, data, state), ui(name), enabled(on), dispose}`.
- Names over heads, emote bubbles, friend arrows and everything with text belongs to `ui` (DOM through `view.project`). Pictures of heroes: `assets/portraits/<hero>.webp`, 256 px, made by `actors`. **They may be missing**: fall back to a disc in hero colour with the first letter.

### 4.6 Words shared by modes and ui

So that both can write at the same time. `ui` owns the sentences in `src/ui/strings.js`, `modes` only sends keys.

| Where | Keys |
|---|---|
| `goal.text` | `letters` `snatched` `yard` · `fires` `signal` · `caravan` `ambush` `heave` · `scouts` `pass` · `wave` `rest` · `camps` `boss` · `dawn` `embers` · `fight` (skeleton) |
| event `wave.kind` | `alarm` `ambush` `reinforcements` `leader` `signal` `watch` `thaw` |
| event `goal` | same `text` keys, sent once when a step begins or ends |
| event `sabre.why` | `won` `revive` `found` `dropped` |
| event `thing.what` | `taken` `lost` `delivered` `caught` `stolen` |
| refusals of `net.act` | `Not possible now` `Not on the field` `Too late` `Not your turn` |
| result for the lobby | `{ title, rows: [{ id: seat, score }], awards: [{ title, player: seat, text }] }`, title is a finished sentence |

Unknown key: the HUD shows `n / of` without a sentence and logs it in QA. Nothing breaks.

## 5. Network

| Need | Channel | Details |
|---|---|---|
| Move, look, held buttons, own position | `net.sendInput(packInput(frame))` | about 95 characters, 15/s |
| strike parry dash weapon rally link toss | `net.press(name, {t, a, v})` | exactly once, inside input frames |
| hero path gift vote twist emote cheer look skip | `net.act(name, data)` | answer or error text |
| World | snapshot | 15/s, stands on its own |
| Slow facts: `lobby run crew goal megdan vote tally` | shared | on change. Glory at most once per second |
| Rare moments (`EVENTS`) | `say()` -> broadcast | together under 10/s |

**Rates:** 3 guests x 15 + host 15 = 60 motion messages per second of 120.

**Snapshot** (`Snap` in protocol.js, measured with pack.js):

| Row | Characters | Cap |
|---|---|---|
| hero / foe / shot / zone / thing / cue | 11.6 / 8.8 / 13 / 12.5 / 7.4 / 8.5 | 4 / 64 / 24 / 20 / 16 / 24 |
| 4 heroes, 28 foes, some shots and cues | **553** | |
| everything at its cap (64 foes, 24 shots, 12 zones, 24 cues) | **1,408** | 1,700 allowed |

Lossy by design: every cue is sent three times with a running number. Rules never depend on a cue.

**Netfeel, the seven promises**

1. A press answers in the same frame: act, movement, trail, sound come from the private world.
2. Position of the own hero belongs to the player. The host checks speed (`createMoveGuard`) and only overrides with a new `q` (push, teleport, throw).
   For `kolo fly tumble away hay` the host drives, the client blends over 120 ms.
   Every client first runs a moment as its own solo host, then enters the room: forget `q` on another slot, scene or host (found in the real room, tested).
3. Wind-ups travel as state plus time to contact and are drawn against `state.now` = `net.hostTime()`. Late packets start late, never end late.
4. **The defender's screen wins.** A blow on a remote hero waits until their input is newer than the contact, at most `NET.hold` = 140 ms. A parry or dash stamped in time counts.
5. **The attacker's eyes count.** Hero blows test foes where the attacker saw them (`v`, `createHistory`, at most 220 ms back, 12 u tolerance).
6. Own blows show sparks, sound and hit-stop at contact against the foes on screen. The host's `hit` cue for the same blow is then dropped, health follows the host.
7. Megdan: presses of the host wait for the median one-way delay of the guests, at most 60 ms.

**Hit-stop** is only in the picture: the client sets `HeroView.hold` and `FoeView.hold` from `JUICE`, actors freeze that pose and catch up within 80 ms. **The simulation never slows down.**

**Checkpoint** (`Saved`, every 4 s and at each objective): lobby, run, 4 crew rows (hero, weapon, path, gifts, health, place, rally, downs, deeds, glory, look), goal script state, Megdan score, dice. Target under 2.5 KB, hard limit 7.9 KB.
Soldiers, shots, zones and cues are not saved: `load` places the rest of the wave again at least 300 u away from every hero and gives 3 s of peace.

**Coming and going**

| Case | Rule |
|---|---|
| Joins in camp | free slot, runs in from `CAMP.arrive` |
| Joins in a mission | takes the bot slot closest to a person, keeps its gifts, health and Glory, stands beside the nearest friend, `FRESH.arrive` with half damage |
| Joins in Megdan | `hay`, fights next round with the lowest score |
| Leaves or loses the connection | bot plays the slot at once. Same seat returns: gets it back |
| 25 s without any input in a mission | bot plays until the next touch |
| Host changes | `restore`, 3-2-1, same objective, candles, gifts and boss health |

## 6. State to picture and sound

| ViewState | Picture (`actors`) | Sound (`ui`) |
|---|---|---|
| foe `wind`, kit with `reach` | cone fills until contact, white diamond over the head turns gold for the last 300 ms | tick at gold, only if `marked` |
| foe `wind` / `charge`, kit with `charge` | lane of length speed x time along `a` fills, then dust | boots |
| foe `aim` | thin red line, thick and steady for the last 300 ms | click, shot |
| foe `gold` | wide golden cone, one diamond per missing parry (`boss.guard`) | rising bowl |
| foe `broken` | sits, stars, hat off, gold rim | cymbal |
| zone `disc lane shock slam` | red-orange, **full exactly at `until`** | bomb: fuse |
| zone `drum mend fire ice light mark smoke` | yellow, mint, flames, pale blue, warm, seat colour, grey | own loop or none |
| cue `hit` p 0 / 1 / 2 | 6 sparks / dust ring / gold line, target squashes 8% | wav-06 07 08, finisher deeper |
| cue `parry` | white cross 90 ms, gold ring 140 u | bell, +2 semitones per parry in a row |
| cue `hurt down up heal` | red puff, fall, pull-up, mint | wav-20, drums stop, chime |
| cue `clap hop` | dust spiral, wave of 220 u | clap on the beat, full chord |
| cue `out splat land` | 40 straws and one shoe, 5 leaves, crater or splash | "ooh" and thump, splat |
| all other cues | see DESIGN 7.6, `JUICE` for hold and shake | DESIGN 7.5 |
| `run.last` = slot | gold rim, picture of the others at 35% colour, soldiers gasp | bowed string and heartbeat only |
| `ring.hot` | burning hay at the edge | drum speeds up |
| `dawn` | sun rises, long shadows turn | theme with voices from 0.95 |

Shake: `JUICE.x.shake`, full for the own hero, fading to 0 at 300 u, at most 7 u, camera shift only.

### HUD reads

| Element | From |
|---|---|
| Friends: portrait ring, name, bot leaf, down clock | `crew[]`, `heroes[].hp hpMax downUntil aid` |
| Own health, stamina, rally with marks at 50 and 100 | `heroes[me]` |
| Goal line, clock, bar | `goal.text n of until`, `bar`, `dawn`, `boss.hp phase` |
| Road, candles, Inat | `run.leg stars candles inat` |
| Glory | `crew[].glory`, sabre: `run.sabre` |
| Gift cards, path cards, vote, twist | `crew[me].cards cardsUntil askPath`, `vote`, `megdan.cards picker` |
| Strike button label Throw / Cabbage / Hop | `heroes[me].carry`, act `hay`, act `kolo` |
| Megdan score, round, alive | `megdan` |
| Down: CHEER, helper hints | own act `down`, `run.last` |
| Results | shared lobby results through `stage.flow` |

## 7. Places

- **24 maps:** `src/data/maps.js` (colliders, roads, stops, start, exit, seal, zones, weather). `world/map.js` builds them exactly like the original (proved pixel by pixel).
- **Camp and four Megdan floors:** layout in `src/data/places.js` and `ARENAS`, picture new, from the same kit.
- **Building:** 3 to 5 s of CPU per map today. New: every `fixed()` builder goes into a queue, 6 ms per frame, 14 ms during `intro`. **Same order as today**, the seeded dice depend on it. `prepare(run.next)` builds the next place while the camp is on screen.
  Ground and road first, then houses. What is missing is simply not drawn: play never waits for a picture.

## 8. Assets

| Asset | Source | Size |
|---|---|---|
| All geometry, materials, ground, foliage | original 3D edition (MIT), code in `src/view` | in game.js |
| New figures and props: Krsto, Stana, Garo, sheep, cabbage, hay, cart, ice, arenas, crowd | procedural with `MeshBuilder`, same kit and materials | 0 |
| `assets/music/track.mp3`, 21 `assets/sfx/wav-NN.wav` | original edition (MIT) | 2.6 MB |
| New sounds, combat and Megdan music | shared `audio.js`, synthesised | 0 |
| Vollkorn and Source Sans, 4 woff2 | original edition (OFL) | 0.2 MB |
| Portraits of 6 heroes and 4 bosses, 256 px webp | rendered from the game by `dev/actors-portraits.mjs` | under 0.2 MB |
| `art/cover.jpg` 1600 x 900 | screenshot of real play, integrator | not in the package |

Nothing is downloaded, no Blender needed. Package today 3.6 MB, limit 12 MB. Licence texts: `art/LICENSES.txt`, shipped as `LICENSES.txt`.
The white cross on the original's red flag is replaced by a neutral sun emblem.

## 9. Picture budget

| | Phone (tier 0 and 1) | Desktop (2 and 3) | Skeleton today |
|---|---|---|---|
| Draw calls | 110 | 220 | 258 (4 heroes, 28 foes) |
| Triangles | 250 k | 700 k | 520 k |
| Shadow maps | sun 1024, soft discs under figures | sun 2048 + moving 1024 | both |
| See-through outline pass | off, own hero gets a ring through roofs | 75% size | on |
| Bloom, post | one blur, cheap post | full | full |
| Pixel ratio | 1.5, sinks to 1.0 | up to 2, sinks | adaptive |
| Particles | 600 | 1,800 | |
| Soldier bodies | low (`body-rank.js`), 20 poses per second | low when far, full when near | |

How: merge static meshes per 470 u tile and material, instance soldiers per body part, skip passes per tier. Tier starts from `pointer: coarse`, cores and ONVO's graphics setting, and drops when frames are slow.
Telegraphs, sight distance and rules never depend on the tier. Software rendering here says nothing about frames per second: judge calls and triangles with `view.stats()`.

## 10. Rules budget

One step with 64 soldiers under 2 ms in Node. Brains 10 Hz, staggered by id. No allocation storms: the host's phone also draws.

## 11. Tests

| Level | File | Checks |
|---|---|---|
| Contract | `test/protocol.test.mjs`, `test/contract.test.mjs` | wire, budgets, what modes may expect of the core. Only add, never loosen |
| Core | `test/core-*.test.mjs` | parry window at both ends, dash safety, chain, brace, Kolo with 2 and 4, Hop, Boost, relay, Last Hero, Oath, Megdan push, teeter, feint, every gift and path |
| Net | `test/room.test.mjs` | 4 players at 150 ms round trip, 30 ms jitter, 2% loss: a parry pressed in the local window is accepted in at least 97%, own hero never jumps more than 6 u without a push |
| Modes | `test/modes-*.test.mjs` | each mission type won and lost, leave and join in the middle, save and load in every phase |
| Balance | `test/balance.mjs` (not part of `npm test`) | bots: 24 missions, 200 duels. Goals in DESIGN 10.2 |
| Full match | `test/full.test.mjs` (integrator) | fake room, 4 seats, whole road with speed-up through the rules, host change in the middle, `room.assertClean()` |
| Real room | `test/online.mjs` (integrator), about 60 s | see below |

Real room: 1 host (desktop), 1 guest (phone), 1 late guest. (1) both live in camp, each sees the other walk. (2) Start by a real click, countdown, mission, foes on both screens. (3) guest strikes and a foe loses health, guest parries a wind-up staged by `__qa`.
(4) `__qa` downs the host, guest revives. (5) late guest joins and controls a former bot slot within 5 s. (6) `makeHost` to the guest: play goes on, same candles. (7) `__qa` jumps to Megdan: a ring-out is counted once on all screens. (8) `lab.assertClean()`.

## 12. Order of work

| Minute | Every package |
|---|---|
| 0 to 10 | Read, run the tests and one picture, plan files |
| 10 to 50 | Must list from top to bottom. After each item: tests or a picture, switch it in |
| 50 to 65 | Should list from the top, only if every must item is good |
| 65 to 75 | `node --test test/*.test.mjs`, `node build.mjs`, last pictures, short report: done, missing, wishes to others |

## 13. Integration

1. Replace remaining uses of `src/view/kit/original.js` helpers that nobody calls any more, delete what is dead.
2. `main.js`: `view.prepare`, `view.event`, graphics handler, `game.storage` looks, `__qa` helpers (`jump(phase)`, `down(slot)`, `spawn(kind)`, `speed(n)`, `state()`), errors shown in QA only.
3. Read all reports for wishes, tune hold, shake and sound together in one real fight.
4. Tests of section 11, budgets of 9 on all 24 maps, pictures at 1440x900, 844x390, 390x844, 320x568.
5. Cover from a real fight.

## 14. Changes against DESIGN

| DESIGN | Now | Why |
|---|---|---|
| Up to 8 people, captains (3.9) | 4 seats, no captains | depth before breadth |
| Slow motion for Last Hero, broken guard, last KO | foes step back, frozen poses up to 160 ms, zoom, colour | shared slow motion breaks prediction |
| Road vote before each leg | only the middle map, during the first tally | next map can be built ahead |
| Six arenas, 760 x 130 bridge | four, bridge 760 x 150 | bodies are 28 u wide |
| Ten twists | eight in data, five must | |
| `src/sim/tune.js` | `src/data/tune.js`, `src/data/content.js` | read by HUD and picture too |
| Emblem, collar, titles in the wardrobe | later | |
| Lift the original rules | new rules core with the original numbers | the old one is written for exactly two heroes and pauses the world |
| 12 Hz input for full rooms | always 15 Hz | only 4 seats |

## 15. Verified and not verified

Verified by the technical director: the split renderer equals the original (maps 1, 5 and 16 compared pixel by pixel: 0 to 0.5% differ), all 24 maps equal the original data, snapshot sizes, four players with real net.js in a simulated room (60 ms, 2% loss), four bots finish the skeleton mission, the picture from ViewState in Chromium,
and the walking skeleton in the real ONVO player with two Chromium clients (`node test/online.mjs`: meet, start, walk seen by the other, soldiers on both screens, no errors; drawing switched off).
Seen in that run: the map build in one block froze both clients for many seconds on this busy machine. Building in slices is the first job of `world`.
Not verified: feel on a real phone, real frame rates, sound by ear, mission lengths with people. Mission length, push and ring size are model values: **the first dials to turn**.
