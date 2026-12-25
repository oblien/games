# Odbrana: technical plan

Status 25 Dec, 05:40. The skeleton in this folder is a **walking skeleton**: it builds, draws both villages (`out/first-*.jpg`), plays whole battles of bots, and the
fake-room test with two people is green. Every package improves a running game, nobody waits for anybody.

**Open point:** `node test/online.mjs` (real ONVO player, two browsers) passed once at 05:21 with equal checksums on both devices. Four later runs did not get through: a worker start-up
timeout, two 20 s timeouts while opening the room, and the 110 s limit of the lab, at a machine load of about 72. The cause is not proven. The land painting blocks the page for
seconds under this load (4 to 8 s measured), so it no longer runs while joining. Package online looks at this first, package world splits the painting into short steps.

Read order: BRIEF, this file, your package brief, then only the parts of DESIGN.md that this file names. **Where PLAN and DESIGN differ, PLAN wins.**
CODEMAP.md is background about the original.

## 1. Is it fun? Decisions after the sceptical pass

| Question | Answer |
| --- | --- |
| 2 people? | Yes: Feud 2 v 2 with one bot partner each, 1 v 1, or both against bots. The hero, sheep and Shove give direct contact, a pure tower duel would not |
| 4 people? | The best size: 2 v 2 with a shared Rockfall, bonds and Oro. Campaign for four works from map 1 (16 pads) |
| 8 people? | 4 v 4 fits: straw is capped at 45 living per side, one hero of each kind in the room |
| Too much at once? | **This is the real danger.** The rules below hide systems until they are useful (7.2). First battle: build, hero, sheep, Barn, prank. Nothing else has a button |
| Phones | People are small when the whole valley is visible. Default camera = my half plus river (zoom about 1.45 upright, 1.2 wide), one button swings to the whole valley |
| Network | Lockstep: a snapshot is 45 bytes for 90 straw men. Bots cost nothing. The room budget is not a limit any more |
| One night? | Marshal mode, the weekly map, kits, "Ask Ana" and hat choreography are cut. They add rules, not laughs |

**Changes against DESIGN.md**

| Topic | Decision |
| --- | --- |
| Trades | Everybody builds and finishes everything. Own trade: 20% cheaper, 12% stronger. No Level III lock |
| Kits | Gone. Every hero has one fixed passive (`PERKS` in data.js) |
| Upgrades | Anybody on the side may pay for any building. The owner stays, only the owner sells |
| Asking for gold | `hat` is one tap, shows a bubble with a coin button on the friends' screens. Friends give 25 with `give`. No kneeling scene needed |
| Living straw | 45 per side, not 60. The Barn is closed while 90 more wait for that side (`RULES.yard`) |
| Heroes in a room | All different (8 heroes, 8 places) |
| Theme | Straw army everywhere, also in the Campaign. No Ottoman crescent, no soldiers, no guns on people. Emblems: ram (Upper, red) and goat (Lower, teal), straw army = a crow |
| Shouts, pings | Outside the simulation (`match.say`) |

**Scope**

- **Must:** Feud on 6 maps (1 v 1 to 4 v 4, Full and Quick), 8 buildings with forks and drill ranks, 8 heroes, Barn with tribute, Decoy, Giant, sheep (grab, steal, throw, drop),
  Shove, Recruits, Rockfall, Spite with Goats, Hay Cart, Bees, Fog, Magpies, Wedding, gate bells, purses, Cheer and Oro, bonds with 8 gifts, underdog gold, Last Sale, Golden Ram.
  Campaign co-op on all 48 maps with bosses, weather and stars. Lobby, first-battle hints, results with awards, rematch, late join, reconnect, host change, practice alone.
- **Should:** toys on the stones, Tax Collector, Sheep Costume, Night Watch, flock in the Campaign, vows, renown with a few hats and sashes, pings and shouts.
- **Could:** postcard on the results screen, crowd on the gate that counts hearts, record table of the Night Watch.
- **Cut:** Marshal, Watch of the Week, kits, 40 levels of unlocks.

Order inside every package: Feud on Two Bridges complete and beautiful first, then the other Feud maps, then Campaign, then the rest.

## 2. Architecture

```
 person ── ui/ ── match.act('build', pad, variant)
                      │ net.act (reliable)                        every device
            host: net/match.js checks, stamps tick + LEAD         ┌──────────────────────────────────────────┐
                      │ event 'c' row        fence 15/s           │ net/lockstep.js: rows + fences → ticks   │
                      └────────────────────────────────────────►  │ sim/battle.js   one Battle object        │
                                                                  │ bots/bots.js    think inside the battle  │
                                                                  └───────────────┬──────────────────────────┘
                                          battle (state) + battle.take() (events) │
                              view/board.js + view/cast.js · ui/ui.js · audio/sound.js   (read only)
```

One rule keeps this healthy: **the battle changes only in `step()` and `command()`**. View, HUD and sound read it and never write.

| File | Owner | Content |
| --- | --- | --- |
| `src/protocol.js` | online | ticks, command table `OPS`, `cleanCommand`, event list `EVENTS`, wire shapes. Others may ask for additions, additive only |
| `src/sim/data.js` | rules | every number and name |
| `src/sim/balance.js` | online | side sizes, co-op factors, Feud waves, health and pay (exported through data.js) |
| `src/sim/maps.js` | rules | 48 campaign rows, 6 Feud maps, pads, `loadMap(cfg) -> Field` |
| `src/sim/battle.js` | rules | class `Battle`: clock, waves, gold, commands, end |
| `src/sim/{friends,straw,forts,heroes,sheep,pranks,barn,bonds}.js` | rules | rules per topic |
| `src/sim/codec.js` | rules | `pack`, `load`, `keyframe`, `restore` |
| `src/sim/awards.js` | rules | headline, table, awards |
| `src/sim/{math,path}.js` | rules | exact arithmetic, roads |
| `src/bots/bots.js` | online | `think(battle, slot)` every tick for bot slots |
| `src/net/{match,lockstep,lobby,demo}.js` | online | room, host, guests, lobby options, battle of bots behind the menus |
| `src/view/board.js`, `src/view/village.js` (new), `src/view/engine/{core,props,camera,land,tables}.js` | world | canvas, camera, light, land, villages, picking, performance |
| `src/view/cast.js`, `src/view/actors/*` (new), `src/view/engine/{figures,units,towers,effects}.js` | actors | heroes, straw, sheep, buildings, pranks, effects |
| `src/ui/*`, `src/audio/*`, `src/style.css` | ui | screens, HUD, input, hints, sound, progress. `ui.cover()` tells the camera what the HUD hides |
| `src/main.js`, `build.mjs`, `onvo.json`, `package.json`, `README.md`, `art/*` | integrator | wiring, cover, credits |
| `dev/shot.mjs`, `dev/preview.js` | world | pictures without a room |

**Interfaces between the packages** (exist now, main.js already uses all of them)

| Object | Members |
| --- | --- |
| `createMatch(game, { onChange, onSay, onPhase, onBattle })` | `net, room.def, battle, info, lobby, slot, side, fraction, frame(), act(op, a, b, c), say(kind, value, x, y), lobbyAct(name, data), progress(map), nameOf(slot), isPerson(slot), debug, handlers, dispose()` |
| `createBoard(root, { reduced })` | `element, resize(w, h, covered), show(battle, side), before(), events(list), paint({ fraction, slot, select, low }), screen(p, height), world(px), pick(px, reach) -> [{ kind, id, distance }], look(zoom, x, y), view, graphics(choice), stats, renderer, cast, dispose()` |
| `createCast({ reduced })` | `reset(battle), events(list, battle), draw(frame)`. `Frame` and `Select` are typed in board.js |
| `createUi(root, { game, match, board, sound })` | `stage, select, screen, menus(), frame(ms), events(list), say(slot, kind, value, x, y), cover(), viewport(view), focus(on), dispose()` |
| `createSound()` | `audio, events(list, pan), ui(name), music(mood, heat), dispose()` |
| `demoBattle(seed, skip, options)` | battle of bots for menus, tests and pictures: `battle, fraction, run(seconds), frame(ms)` |

Order in one picture frame (main.js): `board.before()` keeps old positions → `match.frame()` steps → `battle.take()` → `board.events`, `sound.events`, `ui.events` → `board.paint` → `ui.frame`.
The camera moves of a battle (glide at the start, gate at the end) belong to board.js: it sees the new battle in `show()` and the end in `events()`.

## 3. Battle state (what everybody reads)

`new Battle(cfg)`, `cfg = { mode, map, sizes: [n] | [n, n], length, hard, vow, seed, slots: [{ side, hero, bot }] }`. Full JSDoc is in the files, this is the overview.

| Field | Meaning |
| --- | --- |
| `tick`, `time`, `mode` | 60 ticks per second. `'plan'` build phase, `'active'`, `'over'` with `result { winner, reason, points, stars }` |
| `wave`, `waves`, `act`, `countdown`, `span`, `lastWave`, `lastLight`, `lastSale`, `ramTime` | clock of the battle. `countdown` counts to the next wave or the last bell |
| `field` | `width, height, roads[], gates[], sites[], village[side] { gate, pen, barn, bridge }, weather, toy, boss, river, duel` |
| `sides[i]` | `hearts, max, bells, aid, slide` (seconds until ready)`, future[]` (straw groups in the yard)`, yard[]` (bought)`, fog, magpies, toy, flash` |
| `slots[i]` | player or bot: `side, place, hero, unit, gold, tribute, spite, card, shove, skill, cheer, hat, hatWait, carry, errand, lift, vote, bot, stats[]` |
| `bases[pad]` | building or null: `variant, level, fork, rank, owner, cd, kick, born, priority, flag, cheer, oro, goat, taps, mate, guest` |
| `friends[]`, `enemies[]` | units, see `friends.js` and `straw.js`. Same object as long as it lives, also across keyframes |
| `shots[]`, `sheep[]`, `purses[]`, `actors[]`, `bonds[]`, `toy` | see `forts.js`, `sheep.js`, `pranks.js` |
| `points(side)`, `behind(side)`, `strength(side)`, `callable` | questions |
| `forts.price / blocked / reach / reachOf / refund / levelCap`, `barn.barnPrice / barnBlocked`, `bonds.bondBlocked`, `heroes.skillWait / shoveWait` | the same functions decide in the rules and grey out the buttons. The HUD never repeats a formula |

**Commands** `battle.command(slot, op, a, b, c)`: list with argument kinds in `OPS`. **Events** `battle.take()`: list in `EVENTS`. Both lists are the contract, new entries go to the end.

**Exact arithmetic.** In `src/sim` and `src/bots` only `+ - * /`, `Math.sqrt min max floor round abs imul sign`. Sorting always has a final tie-break by id or index. `test/sim.test.mjs` greps for the rest.

## 4. Network

`shared/net.js` with `tick: 60, snapshotHz: 15, privateReplies: true`. One simulation step per net step on the host.

| Traffic | Size | Rate |
| --- | --- | --- |
| Snapshot = fence `[round, tick, rows, keyTick, keySum]` | about 45 bytes, 95 with the frame of net.js | 15/s from the host |
| Command row `[seq, tick, slot, op, a, b, c]` | 28 bytes | 8 people, at most 6/s each, usually 1/s |
| `shared.info` (config, seats, names, tally) | about 900 bytes | when it changes |
| `shared.lobby` | about 700 bytes, results 2.5 KB | when it changes |
| Sync answer (key + rows) | up to 5.4 KB, only to the one who asked | late join, resync |

- **Command:** `match.act` → host checks type, range, seat, rate → row with tick `now + LEAD` (6 ticks) → `ctx.broadcast('c', row)`. Every device runs it at that tick through
  `battle.command`, which refuses what is impossible *at that moment*. The promise only says "accepted for the queue". The HUD shows results from the state.
- **Guest clock:** a fence `tick k, n rows` allows playing to `k + LEAD - 1` once all n rows are here. The clock runs 4% faster or slower to keep a small reserve.
- **Keyframe:** every 600 ticks each device writes its state to text, reads it back (rounding) and stores the checksum. A guest with another checksum asks for `sync`.
- **Late join, reload, hidden tab, wrong state:** the same `sync`, then fast forward without events.
- **People and bots:** `info.seats[slot]` is a net seat or null = bot. Joining during a battle takes a bot's place on the side with fewer people (`auto` 0), leaving gives it back.
  No free bot: watch until the next battle.
- **Host reload:** checkpoint. **Make host:** the new host continues its own running battle, guests get a new epoch and ask for a sync.
- **Feedback under 50 ms:** the sound, a ghost of the scaffold and a ring appear on the tap, before the row returns (package ui draws the ring and plays the sound, world draws the ghost from `select`).

**Checkpoint, at most 7.9 KB:** `{ v, lobby 1.2 KB, info 0.9 KB, sync { key up to 5.2 KB, rows up to 0.4 KB }, tick, endAt }`.

**Keyframe size.** Bits after packing, base85 adds 25%:

| Thing | Bits each | Most | Bytes |
| --- | --- | --- | --- |
| Straw man | about 125 | 90 | 1410 |
| Friend (hero +40) | about 150 | 45 | 880 |
| Building | about 115 | 28 | 400 |
| Shot | about 120 | 30 | 450 |
| Group in the yard | 40 | 40 | 200 |
| Player with stats | about 420 | 8 | 420 |
| Sheep, actors, purses, rest | | | 250 |

Sum about 4.0 KB, 5.0 KB as text in the worst case. Measured in the skeleton over whole battles: 4184 characters at most in 4 v 4, 3714 in 2 v 2, 2018 on campaign map 42 with four. Limit in the tests: 5200.

## 5. Picture

`board.paint()` opens a frame, draws land and pads, calls `cast.draw(frame)`, then weather and post. `Frame` is documented in board.js. Things are drawn as **instances**:
`v.put(key, matrix, builder)` builds the geometry of `key` once and adds one instance. Same key = same geometry = one draw call per material group, whatever the number.

| State | Picture |
| --- | --- |
| `unit.stride, run, faceX, swing, hurt, fighting` | gait and strokes: `Gh`, `So` in engine/figures.js |
| `unit.air { t, time }` | arc: height = 4 k (1 - k) x 90 u, spinning |
| `base.born` | scaffold for 0.9 s, then pop |
| `base.goat, taps`, `side.fog`, `actors[]` | pranks |
| `bases[bond.a] / [bond.b]` | string of pennants |
| `sheep[].state` | graze, on the shoulders of `slots[by].unit`, arc, trot |
| `sides[].hearts` | villagers on the gate, damage of the gate |
| `countdown / battle time` | sun: morning 0:00, noon 2:10, long shadows 3:10, sunset 4:30, dusk 5:00 (Feud) |

**Dictionary of the engine** (minified names of the original, kept so that code can be compared):

| Name | Meaning |
| --- | --- |
| `go()` | the one renderer (class `Qf`): `mount, resize, setLight, put, lamp, guard, contact, xy, pick, visible, end`, `sparks/dust/shadow.add(x, y, z, w, h, colour, alpha, ...)`, `scenery`, `fixed(builder)` |
| `De(x,y,z,yaw,pitch,roll,sx,sy,sz)`, `Yt(parent, ...)`, `ta(a, b)` | matrix, child matrix, matrix that stretches from point a to b |
| `Rd` | geometry builder passed to `put`: `at(matrix, fn)`, `atPoint(x,y,z,yaw,fn,scale)`, `block(x,y,z,w,h,d,colour,material,bevel)`, `round`, `rod(a,b,r,colour,material,r2,sides)`, `cone(x,y,z,r1,h,r2,colour,material,sides)`, `oval(x,y,z,rx,ry,rz,colour,material,sides)`, `sculpt`, `loft`, `face`, `fabric`, `frond`, `timber` |
| materials | `ee` 0 stone, `Z` 1 wood, `me` 2 iron, `Se` 3 brass, `$e` 4 cloth, `r3` 7 paint, `cn` 8 glowing, `Pt` 11 skin, `_d` 12 roof tiles, `co` 15 flag (two sides, waves), `Oe` 19 leather, `Nt` 20 hair, `yf` 21 embers, 22-28 foliage |
| `N`, `pe`, `Bt`, `Qe`, `fe`, `te(colour, k)` | clamp, lerp, lerp, random generator, two pi, shade a colour |
| `tu`, `qh`, `Yi(ctx, path, fill, stroke, width)` | camera atlas, ink overlay, small vector icon |
| `su`, `L4(field)`, `hold(o, road, side)`, `ET` | land painter, light of a map, gate, colours of a map |
| `So(v, pose)`, `uT`, `Gh`, `Fd`, `Wh`, `A4` | draw a person, far away person, gait, position sampler, cannon, horse |
| `Wd`, `du.post`, `BT(g, variant, level, fork)`, `fp`, `ca(v,x,y,z,yaw,size,perched)`, `XT`, `y4`, `ZT`, `GT` | one unit, one building, its model, stone base, falcon, flag, effects, shot, number |

Every file sets its values up in a lazy function (`ie(() => ...)`). `boot()` in board.js calls them in the right order. New code should be normal modules that import what they need after boot.

## 6. Budgets

Measured now (software GPU, same counts as real): Two Bridges, 4 v 4 at 1:15: **693 draw calls, 1.44 M triangles**. A map of the original has about 530 calls. That is too much for phones.

| | Desktop | Phone (`low`) |
| --- | --- | --- |
| Draw calls, whole frame with shadow passes | 260 | 140 |
| Triangles | 900 k | 350 k |
| Shadow maps | 2048 static (only when dirty), 1024 for people | 1536 static, people get round contact shadows only |
| Post | tone, bloom at a quarter, tilt blur, silhouettes | tone and bloom only |
| Particles | 500 sprites | 160 |
| Battle step (now 0.33 ms with 8 bots on this machine) | 0.3 ms average, 3 ms worst | 1.5 ms average |
| Land painting | under 1.5 s, behind the loading or countdown screen | under 3 s |
| Heap | 260 MB | 200 MB |

How: merge scenery into tiles of one mesh, buildings into the static shadow map instead of the per-frame one, far figures (`uT`) from a larger distance, no scatter flowers in `low`,
one geometry per building key, no `getContext('2d')` reads per frame. `low` = `board.stats.software`, a phone (`pointer: coarse` and short side under 500 px) or ONVO `graphics: 'low'`.

## 7. HUD

### 7.1 What it reads
Points `b.points(side)`, hearts `sides[].hearts`, clock `countdown / span`, gold and next pay `100 + 10 x act + tribute + 5 per sheep` times share, Spite ring `slot.spite`, card `PRANKS[slot.card]`,
ability `slot.skill / skillWait`, Shove `slot.shove / shoveWait`, shared powers `side.aid, side.slide`, yard of the neighbours `sides[mine].yard` (what comes at me), names `match.nameOf(slot)`.

### 7.2 What is visible when
| Moment | New on screen |
| --- | --- |
| Start | gold, pads, hero |
| First sheep on screen, or 12 s | hint "Grab that sheep" |
| Wave 1 | Barn button |
| First card | Prank button |
| Something to shove within 90 u | Shove (always there from battle 2 on) |
| Two buildings that can be bonded | heart between them, 60 gold |
| Own building tapped | Cheer |
| Friend's name tapped | give 25 gold |

## 8. Assets

| Asset | Source | Size |
| --- | --- | --- |
| Land, trees, houses, people, buildings, horses, weather | code of the original 3D client (MIT, Stevan Bogosavljević), in `src/view/engine` | 256 KB source |
| Straw army, sheep, goats, cart, barns, pens, hats, new heroes | new code with the same builder (package world, actors) | 60 KB |
| 15 sounds, 3 minute track | `library('odbrana/3d/audio/...')` at build time | 0.32 + 2.4 MB |
| More sounds, menu music `cozy`, feast `village` | `shared/audio.js`, synthesised | 0 |
| Vollkorn, Source Sans (OFL 1.1) | `library('odbrana/3d/fonts/...')` | 0.17 MB |
| three.js 0.180 (MIT) | npm, notice added by build.mjs | 0.7 MB |
| Cover 1600 x 900, `art/CREDITS.md`, `README.md` | integrator, real gameplay | 0.4 MB |

No Blender models: they would not match the hand-made look. Package now 4.0 MB, budget 8 MB, `maxMB` 12.

## 9. Tests

| Test | Owner | Content |
| --- | --- | --- |
| `test/sim*.test.mjs` | rules | exact functions, maps, restore = continue, keyframe size, one test per rule (prices, bell, tribute, sheep, pranks, bonds, bosses, stars, tie) |
| `test/net*.test.mjs` | online | fake room: 2 to 8 people, 60-150 ms, loss 5%, late join, leave, host reload, make host, hidden tab, bad commands. All with equal checksums |
| `test/bots*.test.mjs` | online | bots finish battles on every map, all 8 heroes, no command storms |
| `dev/balance.mjs` | online | hundreds of bot battles in parts of a minute, table of results |
| `test/ui*.test.mjs` | ui | pure parts: hint order, texts, layout maths |
| `test/online.mjs` | online, integrator | real player, about a minute: desktop host + phone guest, start, build, sheep, Barn, prank, reload of the guest, equal checksum, `--draw` for pictures |

The machine has a load of 80 on 12 cores. Test logic in Node, use a browser only for pictures and for the final room test, and never keep a slot open.

## 10. Working in parallel

1. Only write files you own (table in 2). Need something from another package: write three lines to `S/swarm/issues/odbrana-3d-<topic>.md` and work around it.
2. Keep the exported names and signatures that exist now. Adding is fine, renaming is not.
3. `node build.mjs`, `node --test test/*.test.mjs` must stay green after every change you save. Others build from the same folder: save whole working files, not halves.
4. Do not edit `docs/`, `onvo.json`, `package.json`. Do not commit.
