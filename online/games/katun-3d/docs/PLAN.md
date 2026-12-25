# Katun: build plan

Binding for everybody who builds. `docs/DESIGN.md` is background and mood; where it differs, this file wins. `docs/CODEMAP.md` explains the original source.
The skeleton in `src/` runs today: lobby, a whole year on the clock, walking with prediction, sheep that flee, gates, collars, banking, late join, host change, painted valley, HUD.
Every package replaces its own stubs. Nobody waits for anybody.

## 0. The game in five lines

Two or three households, one mountain valley, four loud seasons of 60 to 80 seconds. Sheep belong to whoever has them in the fold when the bell rings.
Carry, throw, shove, shout. Spring: herd before the flood. Summer: cheese down the gully past the bear. Autumn: hay before the storm. Winter: fire against wolves, sheep count double.
Between the seasons an 11 second contest and a blueprint to build. Or everybody together in One Village, generation after generation.

## 1. What was changed after a hard look

| Doubt | Answer |
| --- | --- |
| "Life and economy" easily becomes a menu game | Every resource is an object on somebody's back or on the ground. No trade screen, no inventory, no price list. The only menu during a match is one tap on a blueprint card while you already walk |
| Fun with 2? | Two mirrored homes, one cousin each, the third home is Grandpa Joko's with four tempting ewes. Plus Sheep Thieves, made for exactly two |
| Fun with 6? | 2/2/2 with friendly fire that only stumbles, or 3 v 3 |
| Fun alone? | One Village and Rivals against cousins, who steal, forget gates and freeze in gusts |
| Too much to learn | One new verb per season, one line of call-out, USE always shows what it would do |
| Network budget | Measured: fullest snapshot 778 characters (12 villagers, 26 animals, 8 beasts, 48 items, mown cells), typical 280 to 425. Limit is 1700. Checkpoint 4 to 5.5 KB of 7.9 |
| Phone budget | One draw call per species through RigBatch. The skeleton scenes cost 29 to 42 draws and 400k to 570k triangles, all passes. The triangles are the problem to solve, see 11 |
| Five engineers, 75 minutes | The simulation is the critical path, so it owns nothing else. Bots, modes and contests are a package of their own (a deviation from "core includes bots") |

**Must.** Rival Households (whole year 6:19, short year about 3:00). One Village with generations. Four seasons with their threats. All body verbs. Six villagers with big moves. Bato, Zvonko, wolves, Old Grey,
bear, caravan. Nine blueprints. Contests Ram Ring, Stone Throw, Shear Derby. Map Kuči. Cousins in three levels. Results with awards, rematch. Late join, leaving, sleepwalking, host change. Keyboard, mouse, gamepad, touch in portrait and landscape. Sound, music.
**Should.** Sheep Thieves. Hold the Cheese. Map Durmitor. Tug of sheep. Moba. Good neighbour. Walkable lobby. Playable Feast with kolo. Family Book with eight hats.
**Could.** Map Bjelasica. Three-way Tug. Photo of the year.
**Cut.** Wolf in the Flock, hand cart, orchard, bell tower, swap handshake, goat spectator, manger chore (the flock eats from the stack by itself), fog bank. A "should" that is not finished is removed from every menu: delete its row in `src/data/modes.js` or `contests.js`. Never ship half a mode.

## 2. Rules (package `core`, numbers in `src/data/`)

### 2.1 One step
`src/sim/sim.js` runs 30 steps per second: clock and segments, elements, brains, presses, held work, movement, lunges, apart, flock, goods, beasts, caravan, building, segment step, stakes every 0.5 s.
Everything receives one handle `g` (typedef `Game` in `sim.js`): `m` match data, `now`, `t` ms in this segment, `el` elements, `rng`, `ground`, `moving`, `scene`, `emit(name, data)`, `body(id)`, `animal(id)`, `sameSide(a, b)`, `press(b, verb)`, `built(home, id)`, `next()`.
No `Math.random`, no `Date`, no DOM. State is plain JSON, except `mown` (Uint8Array).

### 2.2 The body
| Verb | Rule |
| --- | --- |
| Run | `BODY.run` 5.6 m/s times load, talent, surface (gully 0.6, mud, ice grip). Movement lives in `move.js` and is shared with prediction: **a change there changes both sides** |
| SHOVE, hands empty | Lunge 2.4 m in 0.18 s, hits inside 1.1 m. Target flies 2.6 m, drops everything, is down 0.7 s, immune 1.5 s. Cooldown 1.2 s. Mates only stumble. Bato gets angry. A wolf takes a hit |
| SHOVE, hands full | Throws, ranges in `THROW`, aim help 25 degrees towards rivals, mates and own stations within 3 m. A hit knocks down for 0.6 s and the load bursts. A free-handed mate catches |
| SHOUT | Cone 8 m, 70 degrees. Sheep panic 1.6 s away from you, wolves flinch 1 s, Bato gets angry, the bear counts it. Cooldown 2.5 s |
| BIG | `VILLAGERS[v].big`, numbers in `BIG`. Slipper homes in and is stopped by houses. Lift carries a person or Bato, three taps free the victim. Dash bowls people over, a wall ends it. Šarko drives 8 sheep home. Salt crowds sheep for 5 s, can be thrown back. Gusle: rivals within 5.5 m dance for 3 s at 40% speed |
| Knock-downs | One entry point `knock()` in `acts.js`: immunity, big-move protection of 3 s, load spill, events, counters |
| Fairness | `at` of a press is clamped to 150 ms back. Shoves and grabs test the target's position at that time (`createHistory` in shared/interp.js, bodies and animals) |
| Cliffs | Nobody climbs. Whoever steps on one slides down and sits for 0.45 s |

### 2.3 What USE does, first match wins (`aim.js`, same code for host, button icon and bots)
1. **save**: floating or dragged sheep in reach. 2. **grab**: any free animal in reach (lambs up to two). An animal in a rival's arms within 0.3 s of his grab starts the **tug** (1.5 s, taps count, the loser sits).
3. **gate** of the own home 0.3 s, of a rival 1.2 s (3 s with a stone wall). First touch emits `alarm`. 4. **over**: lift a sheep out over a rival's fence, 0.8 s, silent.
5. **milk** a full ewe 0.8 s. 6. **steal**: rack wheel 1.0 s, stack bundle 1.0 s, part of a building site 0.8 s. 7. **hammer** the own site when all parts are there. 8. **chop** (3 blows of 0.42 s, tree falls where you look, 2 logs; two people at one tree saw: 5 logs in 2 s) and **mine** (4 blows, 2 stones).
9. **mow** on uncut grass in Autumn: hold and walk, 2.2 m swath at 60% speed. 10. **torch** at a burning own fire in Winter. 11. **snowball** on snow in Winter, 0.5 s. 12. **pull the salt**, **pet Šarko** (nothing but joy).
A tap does one unit. Holding repeats. Walking away or being hit cancels. Progress is `prog` 0..1 with the mode (`milk`, `mow`, `chop` ...).
Walking picks up loose goods (0.85 m) and unloads one piece per 0.12 s at the station where it pays. `paysAt(scene, b)` names that place for the golden arrow, for the unloading and for the bots.

### 2.4 The flock (`flock.js`)
Animals per map and pay: `ANIMALS`, `FLOCK`. Sheep walk away from people within 2.2 m (Vasilije half), run from runners within 3.2 m, copy 35% of the direction of neighbours within 4 m. A driven group averages 3.4 m/s.
Within 3 m of an open gate they are pulled into the gap by 40%: **herding must feel generous**. Ewes within 9 m drift after Zvonko, also while he is carried. A lamb trots after its last carrier for 12 s.
1 s inside a fold gives the collar; stolen when it had another one. One animal more than the fold holds and one hops out every 3 s. Animals never climb cliffs or the gully.
Bato: angry when shouted at or shoved, scrapes 0.9 s, direction locked after 0.6 s, charges 12 m. Villager flies 5 m. Haystack loses 3 bundles. Fence gets a 1.5 m hole for 8 s. Wolf becomes a star. Bear: both sit. Then dazed 2 s, calm 4 s.
Start of a season: everybody stands where it was counted, lost animals return to the commons, gates of folds stay as they are.

### 2.5 Goods and work (`goods.js`)
Hay, logs, stones, wheels lie, roll and fly (`ITEMS`, cap 48, oldest hay goes first, wheels never). Wheels roll 6 m/s on flat ground, 7 to 9 in the gully, bounce off well, houses and rocks, knock people down above 3 m/s and pay when they roll into an own larder.
From four pieces on hay sways: a sharp turn at full speed or a gust drops the top one. 5 s on clover fills a ewe, 10 s the next time. Vat: 2 milk make a wheel in 4 s, rack holds 3. Fire: a log every 9 s, light `4 + 0.75 per log`, at most 10 m.
Winter: the flock of a fold eats one bundle per 12 s for every five animals from the own stack. Empty for 6 s: every 2 s a sheep jumps the fence and walks to the nearest home with hay.
Rain from 67 s in Autumn: loose hay shrinks and is gone at the bell. Trees and rocks return after one season.

### 2.6 Where every star is paid (always through `bank(g, house, n, why, x, z, body)`)
| Source | Stars | When | `why` |
| --- | --- | --- | --- |
| Ewe 2, lamb 1, Bato 3, Zvonko 4 in the fold, doubled in Winter | | bell | bell |
| Wheel in the own larder | 4 | at once | wheel |
| Bundle on the stack, tallest stack | 1, +5 | Autumn bell | stack |
| Caravan wish; both wishes filled by two different houses | 4; 7 each | at once | wish, duo |
| Contest, three houses / two houses | 8 4 2 / 8 3 | at once | contest |
| Blueprint finished | 3 | at once | blueprint |
| Bear chased off by two houses within 1.5 s | 3 each | at once | bear |
| Old Grey: per hit (at most 4 per house), last hit | 1, 4 | at once | grey |
| Good neighbour: saved sheep brought to its owner's fold | 4 | at once | neighbour |

`stats.stars` of the body that did it grows with every one of them, for the results. Tie: golden lamb, then more sheep.

### 2.7 Seasons (`seasons/<name>.js`, timetable and elements in `src/data/seasons.js`)
| | What happens |
| --- | --- |
| Spring 60 s | Everything loose on the commons, gates open. 20 s and 35 s: three lambs each plop out. 40 s brown water. 45 to 60 s flood: brook 1.2 to 4 m wide, carries people (ashore after 2.5 s) and sheep (gone at the river unless pulled out) |
| Summer 80 s | Clover on the pasture, so flocks climb two trails and mix. Caravan 25 to 55 s. Bear at 30 s sits on a trail, swats 5 m, eats passing wheels. 60 s dusk: **collared sheep trot home at 2 m/s by themselves**, two wolves hunt what is still up there |
| Autumn 75 s | 53 bundles in three meadows. Caravan 20 to 48 s. Thunder 49 s, gusts at 50, 56, 62, 68 s announced by a wave 1.2 s before: everybody is pushed 1.5 m east, loads of four or more fall **unless you stand still**. Rain at 67 s |
| Winter 70 s | Fire, hunger, wolves: 2 at 8 s, 3 at 24 s, 2 and Old Grey at 42 s. Caravan 18 to 40 s. Dawn, bell, everything double |

### 2.8 Beasts, caravan, building, help
Wolves come from the den of the fold they want, prefer the leader, fear light and torches (3 m), need 2 s to grab, drag at 2.8 m/s. Two hits free the sheep where it stands. Old Grey: 8 hits by anybody. Nobody is ever hurt, stolen sheep are seen at the Feast playing cards with the wolves.
Caravan at `map.caravan`: two wishes from `WISHES`. Building: winner card becomes `home.site` on `plots[season - 1]`, parts in any order, then 8 blows of 0.35 s. Effects in `EFFECTS`.
Moba: last house 8 or more behind at the start of Summer, Autumn, Winter gets three cousins for 25 s (`temp`), 12 bodies at most.

## 3. Content (package `content`)

### 3.1 Cousins (`src/sim/bots/`)
`think(g, b, dt)` runs for every body without a person and for sleepwalkers. It sets `b.input` and calls `g.press(b, verb)`: same stick, same buttons, same cooldowns as people. It knows what is within 18 m or was announced.
Every 0.4 s it scores jobs `value * need / (travel + work)`, keeps the current one unless another is 25% better, then steers with `ground.way()` (0.2 ms, at most every 200 ms per body, spread over the bodies). Total budget of all brains: 0.6 ms per step.
Jobs are the names in `JOBS` (protocol.js); set `b.job` 0.5 s before acting, the view shows it as a thought. Levels in `LEVELS`. Bots leave a human mate's job alone, never do the last action of a win, come when a mate says "Help!".
Mistakes that people can use: hoards six bundles and topples, pets the dog, admires a rolling wheel until it hits, forgets the gate. A thief tiptoes for the first second.

### 3.2 Modes (`src/sim/modes/`)
A mode is a plan (rows `{ kind, ms, season?, contest?, last? }`) plus `MODE_HOOKS`. Segment kinds of `core`: yard, intro, season, count. Kinds of this package: contest, pick, golden, feast (`MODE_SEGMENTS`).
- **Rival Households**: intro 5 s, then season, count 5 s, contest 16 s, pick 6 s ... Winter, final count 8 s, golden lamb only on a tie (20 s), Feast. Short year: one of Spring/Summer, one of Autumn/Winter, one break.
- **pick**: `m.vote = { until, cards, votes, done }`, action `vote { card }`. Most votes win, a tie is drawn, nobody voted: the cousins choose. Cousins vote after 2 s. Everybody can walk meanwhile.
- **One Village**: all homes belong to house 0, demands in `DEMANDS` (H = villagers, at least 3), measured at the bell, `m.demand` is public. A miss puts out a hearth: `home.dark`, no fire, no fold. Three dark hearths end the run. A kept year goes to the next generation with `GENERATIONS` mods. Results show the generation, `s.gen` is kept by `net/rules.js` through `results.gen`.
- **Sheep Thieves**: two houses, no seasons: six bells of 30 s on Spring to Winter light, animals stay, ewe 1, Zvonko 3, first to 50, one card from `THIEVES.cards` after each bell.
- **Feast**: sim keeps running behind the results screen. Winners dance the kolo (`HOLD.dance`), losers serve plates.

### 3.3 Contests (`src/sim/contests/<id>.js`, 2 s title, 11 s play, 3 s end)
Public data in `m.contest`, bodies are placed on `ground.ring()` and moved back to nowhere: after the contest everybody walks home from the floor. Loads are put down before.
- **ring**: circle of 6.5 m. Bato charges every 1.6 s at whoever shouted last. Outside means out, out means serving water. Last house standing, then time.
- **stone**: a line of throwers, bar swings once per 0.9 s, gold 78 to 90%. The player's own screen measures and sends `net.act('release', { power })`; host accepts 0..1 while the throw is open. Above 90% you fall over backwards. Two throws.
- **shear**: one giant ewe per house, 6 s of held USE in total, bolts every 1.2 s. The most shorn wins. A regular ewe of that house stays `shorn` (sweater) until the year ends.
- **cheese**: one giant wheel, whoever's house holds it at the horn. Shoves drop it.
In One Village the target is `PAR`. Cousins play all of them at their level.

### 3.4 Results and awards (`src/sim/awards.js`)
`resultsOf(g)` returns `{ winner, order: [{house, stars}], rows: [{id, name, house, stars, ...}], awards: [{ player, icon, title, text }], gen?, demandMissed? }`. `player` and `rows.id` are seat ids. Every person gets exactly one award, the one where they stand out most: Sheep Thief, Human Haystack, Big Cheese, The Diplomat, Wet Socks, Wolf's Nightmare, Loudest in the Valley, Master Builder, Matador, Butterfingers, Cheese Victim, Slipper Magnet, Good Neighbour, Wrong Fold. Counters: `src/data/stats.js`.

## 4. Architecture

```
src/data/*      tables, no behaviour          core (additive), read by all
src/protocol.js wire formats, events, shapes  core (additive), read by all
src/sim/*       rules, headless               core; modes contests bots awards: content
src/net/*       createNet options, client     core
src/engine/*    lifted renderer and models    world (additive for others)
src/world/*     valley, light, camera         world          src/fx/*  effects      world
src/actors/*    everything alive or usable    actors
src/ui/* src/audio/* src/strings.js src/style.css   ui
src/main.js build.mjs onvo.json README.md art/      integrator
src/dev/puppet.js dev/look.mjs dev/page.js          integrator, everybody uses them
```

### 4.1 Network model on `shared/net.js`
The host's browser simulates. Guests send `[x*100, z*100, hold]` 15 times per second and presses as events with the time they saw.
| Channel | Content | Size |
| --- | --- | --- |
| snapshot, 15 Hz | `packSnapshot(match)`: every body, animal, beast, item, mown cells. Stands on its own | 280 to 425 typical, 778 worst, limit 1700 |
| shared, on change per key | `lobby` + `SHARED_KEYS`: facts that change slowly | homes 721 B, bodies 1277 B, animals 992 B |
| events | `EVENTS`, one line each | below 120 B |
| private | not used | |
| checkpoint, 4 s and `ctx.save()` | `saveMatch`: shared + snapshot + plan, rng, counters | 4 to 5.5 KB, limit 7.9 |

Never put anything into `shared` that changes every step. Clocks are `t0` and `t1`, stakes change every 0.5 s. Flood, gusts, light, storm are pure functions of `match.t0`: no message at all.
Messages for six people: 15 snapshots + 5 x 15 inputs = 90 of 120 per second. Events stay below 5 per second and player.

### 4.2 What the screen reads: `View` (typedef in `src/net/client.js`)
`client.frame(dt)` gives one object per frame: `time now dt ready shared match t left el cues ground bodies animals beasts items mown mownRev me myId aim pays`. Maps are reused, copy what you keep. `bodies` rows carry `info` (name, house, villager, hat, bigAt, job, seat), `animals` rows `info` (kind, name, shorn).
`me` is the own row, predicted. Its mode is `lunge`, `slide` or what the host says. Draw everything from the View, never from `net.state`.

### 4.3 Parts and their methods
| Part | Made by | Methods |
| --- | --- | --- |
| world | `createWorld(host, { phone })` | `canvas ink camera quality parts`, `fit(w, h)`, `update(view, dt)`, `render(raw)`, `project(x, y, z, out)`, `pick(px, py)`, `freeze(ms)`, `pace(dt)`, `camera.shot = 'title' ... or null`, `camera.zoom`, `camera.shake(n)` |
| actors | `createActors(world)` | `update(view, dt)`, `event(name, data, view)`, `head(row, view, out)`, `quality(q)` |
| fx | `createFx(world)` | `update(view, dt)`, `event(name, data, view)`, `quality(q)` |
| ui | `createUI(root, { game, net, client, world, actors, sound, lobby })` | `refresh()`, `update(view, dt)`, `event(name, data, view)`, `viewport(v)`, `focus(on)`, `screen` |
| sound | `createSound()` | `update(view, dt)`, `event(name, data, view)`, `ui(name)`, `enabled(on)` |

Frame order in `main.js`: client.frame, ui.update, world.update, actors, fx, sound, world.render.
Layers of the renderer (`ink.js`): `env` receives shadows, `props` still shadow (call `ink.touch()` after a change), `cast` moving meshes, `rigs` RigBatch, `air` transparent and last.

### 4.4 Rules for a shared, live tree
All packages work in the same folder at the same time.
1. Write only your files. Need something from another package: write one line into `docs/notes/<your key>.md` under "Wishes" and work around it.
2. A file on disk always parses and keeps its exported names. Large rewrites: write `x.new`, `node --check`, then `mv`.
3. Somebody else's half-finished file breaks your test: wait a minute, run again. Do not repair it.
4. Contracts (`src/protocol.js`, `src/data/`) grow only at the end of lists. Only `core` edits them; `content` asks in its notes, except `src/data/contests.js` and `src/data/modes.js`, which `content` owns.
5. At the end `docs/notes/<key>.md` says in 10 to 30 lines what works, what is missing, what the integrator has to know.
6. Safety rules of BRIEF.md section 2 apply to every command. Browser runs only through testkit.

## 5. World (package `world`)

Style: a hand-painted diorama. Teal shadows, warm light, brush-stroke grass, folded fir skirts, red roofs. The skeleton already renders it; `dev/look.mjs` photographs any staged scene.

### 5.1 Land
One ground mesh from `ground.height()` with vertex pigment (r: mix of the two season colours, g: brightness 0.5 = 1, b: bare earth). Cliffs of the plateau as painted rock walls (WOODLAND/STONE pigment, chunks), trails with stones, the Cheese Gully as a worn chute with the well at its foot, brook with banks, stones, planks, foam, the wide river in the east, far hills, mountains (`buildMountains`) and far forest. Playable area x -34..34, z -32..30.
Grass, flowers, ferns: instanced tufts (`LEAF` material), density by quality `scatter`, none on paths. Meadows: tall grass and hay-coloured ears per mowing cell; `view.mown` cells become stubble (`mownRev` tells when). Clover patches in Summer.
Trees and rocks of `ground.trees` / `ground.rocks` are instanced and fall or vanish with `shared.nodes`; event `chop` with `left` 0 plays the fall into `yaw`.
Houses, huts, well, jetty, backdrop village: `addHouse` and friends baked into `props`, at most 40 chunks. Everything state-dependent at a home belongs to `actors`.

### 5.2 Light, seasons, weather
`light.js` blends the keyframes in `data/seasons.js` into uniforms. No rebuild between seasons: grass colours, snow cover (also on roofs and branches), leaf colour of broadleaf trees are uniforms. Season change: 1.2 s wipe of petals, leaves or snow from the west.
Weather: rain, snow, drifting leaves, petals (one instanced mesh each, positions in the shader), cloud shadows, gust wave (`el.wave` runs west to east through grass and branches), lightning at `thunder`, storm wall. Flood: water level and width from `ground.waterLevel(el)`, brown, foam, planks awash. Ice in Winter on Durmitor. Chimney smoke, birds that leave on `shout`.
Winter: light circles of the fires (`uniforms.fires`) are gameplay, their edge must be readable.

### 5.3 Camera
Fixed heading, north up. Landscape and desktop: FOV 34, 25 m, 52 degrees. Portrait: FOV 56, 26 m, 56 degrees. 2 m look-ahead. 10% wider while four or more sheep run near you, 25% closer in contests. Scenic shots in `SHOTS`. Roofs and trees between camera and own villager are cut out with a dither around the player (uniform with his screen position, in the material, no sorting).

### 5.4 Effects (`src/fx/`)
Pooled instanced quads and small meshes, one mesh per blend mode. At most 400 pieces on desktop, 220 on phones, scaled by `particles`.
| Event | Effect |
| --- | --- |
| grab, throw, put | puff of dust, straw or wool, bounce of the target |
| hit | white dust star, 70 ms freeze and small shake when it is you, 120 ms for `ram`, spinning stars over the head while down |
| spill, topple | straw rain, tumbling logs |
| shout | ring running through the grass, letters-free sound waves at the mouth |
| collar, bank | ring in house colour, stars that fly to the crest row (ui draws the number, fx the sparks) |
| splash, washed | crown of drops, wet trail |
| wheel rolling | dust trail, line of its path ahead |
| bato angry, charge, star | steam puffs, red ground line in the locked direction, twinkle in the sky |
| fire fed, low | whoomp of sparks, circle grows; flicker below two logs |
| mown, chop, mine, hammer | straw, chips, sparks, dust |
| born, golden | plop star, golden glow |

## 6. Actors (package `actors`)

### 6.1 Templates (one RigBatch each, 1 draw + 1 shadow draw)
Villagers: six templates from `makePerson` parts, restyled: three to three and a half heads tall, big hands and shoes, silhouettes readable in black (`VILLAGERS[v].look`). Faces: brows, eyes that blink, moustache, open mouth for shouting. All parts rigid: the original woman's skirt deforms on the CPU, build it from two or three swinging cones instead.
Hats: `HATS`, one instanced mesh per hat, set on the head matrix. Sheep: ewe, lamb, Zvonko (bell), Bato (horns, dark face), giant ewe, shorn ewe with sweater. Belly and fleece are parts that scale. Beasts: wolf, Old Grey (scar, bigger), bear, dog Šarko.
### 6.2 Dye slots (`mesh.userData.dye`)
Slot 1 house colour (sash, cap band, sleeves; collar on animals), 2 cloth, 3 skin or fleece, 4 accent. Collars also differ by pattern: plain, striped, dotted.
### 6.3 Poses
Every entry of `BODY_MODES`, `ANIMAL_MODES`, `BEAST_MODES` has a readable pose on top of the gait: anticipation, squash of 15% on lift, overhead carry, tool in hand (scythe, axe, pick, hammer, shears), kolo, sulking with crossed arms, shiver near a cold fire, nightcap for `nap`, blinking while `safe`. Loads sit on the back or overhead and sway with the turn rate; four and more bundles lean before they fall. Check with `node dev/look.mjs modes modes:page=1 modes:page=2 animals beasts loads items`.
### 6.4 Homes and things
Fence panels, holes and swinging gate of each fold, bell on the gate, flags and crest in the colours of the house that lives there (`homes[p].house`), haystack that grows 0.35 m per bundle, larder shelf with wheels, vat with milk level and steam, rack, wood pile, fire by logs (flames, embers), building site with ghost outline, delivered parts and blows, nine finished blueprints, dark home. Caravan with donkey, Vida and two wish signs. Contest props. Goods instanced, wheels turn with their way.
### 6.5 Pictures for the interface
`dev/actors-pictures.mjs` photographs the real models: `art/portraits/<villager id>.webp` (320 x 320, six) and `art/cards/<blueprint id>.webp` (320 x 240, nine), together below 400 KB. The build ships them as `assets/portraits/` and `assets/cards/` as soon as the folders exist. `ui` falls back to icons while they are missing.

Budget: all actors, homes and goods at most 60 draws and 130k triangles with 12 bodies, 26 animals, 8 beasts.

## 7. Interface (package `ui`)

`shared/stage.js` with skin `parchment`, `stage.flow()` for title, lobby, countdown, results, plus own parts in `src/ui/`. Ink `#14242B`, cream `#FFF0CE`, gold `#EFBF72`, Vollkorn for titles and numbers, Source for text. Text 14 px or larger, house = colour + crest + pattern, minimum width 320 px, everything inside ONVO's insets (`viewport`).
- **HUD**: top centre: year ring (season colours, minute hand, red in the last 10 s), season name, crest row `31 +8` per house (banked, at stake), own one framed. Top left: feed, three lines, 4 s, with names. Edge chips with an arrow: own gate alarm, mate, caravan, Zvonko, bear. Call-out one line, 2.5 s. Golden arrow to `view.pays` while loaded. Fold counter "9 of 12" near the own fold, hunger, logs, vat and site progress as small world labels near you. Winter: fire warning.
- **Aim**: gold rim is drawn by `ui` as a bracket over `view.aim`, its icon and word sit on the USE button. Progress ring while working.
- **Name tags** with crest colour, sleepwalker "zzz", cousin thought bubbles from `info.job`, quick chat bubbles from event `say`.
- **Blueprint cards**: three at the bottom while `match.kind` is `pick`: picture, name, cost, gain, votes of the house. One tap or keys 1 to 3.
- **Count**: folds counted by hopping sheep, numbers climb, tallest stack, leader crown. **Contest**: title card, how-to line, bar for Stone Throw (measured here, `net.act('release', { power })`), progress for Shear, order at the end. **Demand** card in One Village with three hearths.
- **Results**: album page: house order, award per person with a line, votes for next year, "Change mode".
- **Family Book**: `game.storage`, one key below 4 KB: lifetime stars, years, best generation, hat, seen hints, settings. Hats at `HATS[i].at`, `net.act('wear', { hat })`.
- **First steps**: hints shown when the situation exists, five words at most, gone after two successes: walk, USE, throw, shout, gate.
- **Controls**: WASD, arrows, left stick, floating stick on the left 45%. USE `E` / left click on a target / A, SHOVE or THROW `Space` or `F` / right click / X, SHOUT `Shift` or `Q` / B, BIG `R` / Y, chat hold `C` or 1 to 6, dance `G`. Touch: USE 88 px, SHOVE 64, SHOUT 64, BIG 56, quarter circle around the right thumb; left-handed switch; click or tap on the ground walks there. Buttons show cooldown rings and change icon and word (SHOVE becomes THROW).
- All words in `src/strings.js`.

## 8. Sound (package `ui`)
`shared/audio.js`. Original recordings by event: 01 fanfare, 02 build, 03 shears, 04 trade, 05 fire, 06 sheep, 07 wood, 09 milk, 12 to 15 steps, 16 stone, 17 hay, 18 cheese, 19 click, 21 storm. Listen to 08, 10, 11, 20 (render a spectrum or compare lengths, or do not use them).
The rest from the 160 ready effects or recipes: gate bell, Zvonko's bell, whoosh, thud, wheel rumble by speed, slipper whistle and slap, boing, growl, howl, thunder, gust, rooster, horn, cheer, six mumbling shout voices by pitch and vowel. Bells, wheels, gates and wolves are positioned in space: thieves are found by ear.
Music: original theme in title, lobby and Feast. In the seasons generated songs of `audio.js` with tempo `SEASONS[i].bpm`, intensity follows: calm, last 10 s, storm, Old Grey. Horn and drum roll at `horn`. Duck under call-outs.

## 9. Tests

### 9.1 Unit (`node --test`, no browser, whole suite under 40 s)
`contract.test.mjs` tables, budgets, maps. `core-*.test.mjs` one file per area: carry and throw, shove and immunity, gates and collars, full fold, Bato, flood, milk to star, bear, mowing, gust, fire and hunger, wolves, caravan, building, checkpoint in the middle of everything. `content-*.test.mjs`: plan lengths, votes, demands, contests, awards, bots do each job.
### 9.2 Simulated room (`testkit/fake-room.mjs`, helpers in `test/helpers.mjs`)
`net.test.mjs`: start, prediction within 0.25 m at rest at 120 ms round trip and 3% loss, late join, leaving, host change, six players inside the budget. `room.assertClean()` at the end of every test.
### 9.3 Real room (`node test/online.mjs`, about a minute)
Runs today with the skeleton: 49 s, guest sees the host walk, host step 0.21 ms, checkpoint 3.2 KB. The full scenario: desktop host and phone guest, 60 ms latency. Lobby, start with a click, both see Spring, the host walks and lifts a ewe, the guest sees it, the guest shoves him (touch), bell, contest, host change, no errors. Nobody draws unless a folder for pictures is given, then only the host: the first drawn frame costs most of a minute of shader compiling on the shared machine.
### 9.4 Balance (`node test/balance.mjs`, bots only, on demand)
300 years: share of wins per home 26 to 41%, winner not leading after Autumn 25 to 45%, 90 to 170 stars per house, no source above 50%, 8 or more animals change collars after Spring, 60 or more comedy events per year with six villagers. Tune in `src/data/` through `core`.

## 10. Assets
| Asset | Source | Size |
| --- | --- | --- |
| Villagers, animals, houses, trees, rocks, fences, mountains, water, shaders | Lifted code of the original (MIT, 2026 Stevan Bogosavljević), restyled in `src/engine`, `src/actors` | in game.js, about 1.1 MB |
| Bear, wolves, caravan, blueprints, props | New, same MeshBuilder | code |
| Ground, paper, relief textures | Generated at start | 0 |
| Music theme | library `katun/3d/media-2JHMD3N4.mp3` | 2.7 MB |
| 21 effects | library `katun/3d/audio/wav-01..21.wav` | 0.42 MB |
| Fonts Vollkorn, Source, two files each (Latin, and the letters of Šarko and Kuči) | library `katun/3d/media-PJXOXPUE`, `-PPOXWGFZ`, `-ILI3Y2TR`, `-BXY22JBL.woff2` (SIL OFL) | 173 KB |
| Songs and other effects | `shared/audio.js`, synthesised | 0 |
| Portraits, blueprint cards | Pictures of our own models, `dev/actors-pictures.mjs` | 0.4 MB |
| Cover 1600x900 | Real gameplay picture, integrator | 0.4 MB |

No Blender needed, nothing downloaded. Build today: 4.3 MB, limit 25. Credits and licences: `art/CREDITS.md`.

## 11. Performance budget
| | Desktop | Phone |
| --- | --- | --- |
| Draw calls, all passes | 140 | 110 |
| Triangles, all passes | 700k | 350k |
| Pixels | 2.5 million, ratio at most 2 | 1.25 million |
| Shadow maps | still 2048 (on change of light), moving 1024 every frame | 1024 and 1024, moving every second frame |
| Post | glow at quarter size, print pass | print pass, glow off below "high" |
| Particles | 400 | 220 |
| Simulation on the host | 2.5 ms per step on average, 6 at most | same code, 4 ms |
| Start to first frame | 3 s | 5 s |

Where the triangles are today (counted), and what each model may cost on a phone. Living things are drawn twice, picture and moving shadow:
| Model | Today | Target | Owner |
| --- | --- | --- | --- |
| Ewe, lamb, dog | 3842, 5266, 2772 | 1200, 900, 1500 | actors |
| Villager | 6850 | 3000 | actors |
| Wolf, Old Grey, bear | none | 1500, 1800, 2500 | actors |
| House, hut | 18850, 14010 | 7000, 4000 | world |
| Haystack, fence per 8 m | 912, 384 | 900, 384 | actors |
| Near fir, far fir | 541, 48 | 541, 48 | world |
| Ground, water, far forest | 24200, 756, 8700 | 30000 together, plus 60000 of grass and flowers | world |

Fewer segments in the ovals and rods of the lifted builders do it: at 50 to 100 pixels nobody sees the difference, the print pass draws the outline. The still shadow map draws all `props` again whenever the sun has moved by half a degree.

Shared `createQuality(ink)` steps down by measured frame time: scatter, shadows, pixels. `node dev/look.mjs` prints draws and triangles of every picture.

## 12. Packages
| Key | Owns | Heaviest risk |
| --- | --- | --- |
| core | `src/sim/` except modes, contests, bots, awards; `src/net/`, `src/protocol.js`, `src/data/` except modes and contests; `test/contract.test.mjs`, `test/net.test.mjs`, `test/core-*`, `test/helpers.mjs` | Order: carry, folds and bell first, then Summer, Winter, Autumn, then big moves |
| content | `src/sim/modes/`, `src/sim/contests/`, `src/sim/bots/`, `src/sim/awards.js`, `src/data/modes.js`, `src/data/contests.js`, `test/content-*`, `test/balance.mjs`, `test/online.mjs` | Bots before contests |
| world | `src/engine/`, `src/world/`, `src/fx/`, `dev/world*` | Phone triangles |
| actors | `src/actors/`, `dev/actors*`, `art/portraits/`, `art/cards/` | Poses of six people |
| ui | `src/ui/`, `src/audio/`, `src/strings.js`, `src/style.css`, `dev/ui*` | Portrait layout |

Everybody: `docs/notes/<key>.md`.
