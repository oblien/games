# Handoff: Katun

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 97 pass, 3 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs katun-3d`): FAILED with page errors, first one: `player 0: TypeError: Cannot destructure property 'me' of 'I' as it is undefined.`.

Failing tests (unfinished work, not yet looked at):

- at dusk every collared flock comes home by itself, for every home
- contests are decided by what people do, not by luck
- hold USE and walk: a 2.2 m swath at 60% speed, six cells make a bundle on the back

Nobody has played this version from start to finish. The playtest, fix, polish and verification steps have not run.

## The workflow

Script: `online/swarm/scripts/build.js` (one run per game, made by `make-build.mjs <id> <deadline> <rounds>`). Binding rules for every agent: `online/swarm/BRIEF.md`.

1. Build: one agent per work package below, in parallel, each only in its own files.
2. Integrate: one agent wires the packages in `src/main.js`, writes the full-round test and `test/online.mjs`.
3. Playtest: three independent testers (fun, network, look and feel).
4. Fix: findings fixed by area (sim, view). Steps 3 and 4 repeat.
5. Polish: world director and presentation director (cover, README, onvo.json).
6. Verify: a fresh agent runs the acceptance list. Only then is the game ready.

Steps 1 was interrupted twice (05:45 session loss, 07:45 stop). Packages are partly written: check each against its brief before continuing.

## The plan

One mountain valley, two or three rival households, four loud seasons in six minutes. Sheep belong to whoever has them in the fold when the bell rings, so you carry, throw, shove and shout: herd before the flood, roll cheese past a rude bear, stack hay while the storm knocks it off your back, and keep the fire burning when the wolves come and every sheep counts double. Alone with thieving cousins, two to six friends as rivals, or all together in One Village, generation after generation.

Strategy: The original renderer and procedural art (MIT, 2026 Stevan Bogosavljevic) were lifted out of the bundled source into readable modules in src/engine and adapted: seasons, snow and fires are now shader uniforms, and every species is drawn in one call through a new RigBatch. The slow management game itself is not reused: rules, network, bots, modes and interface are new, built on the shared net, lobby, stage, input, audio and gfx modules. The original melody, 21 sound effects and two fonts are packaged with their licence notices. A walking skeleton already runs in a real two-browser room (lobby, a whole year on the clock, predicted walking, fleeing sheep, gates, collars, banking, late join, host change), so all five packages replace stubs inside a live game and nobody waits for anybody.

Format: html, seats: 6. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/katun-3d.json`.

### Work packages

#### core: Core rules, seasons and network

Files: `src/sim/sim.js`, `src/sim/acts.js`, `src/sim/aim.js`, `src/sim/move.js`, `src/sim/state.js`, `src/sim/ground.js`, `src/sim/verbs.js`, `src/sim/flock.js`, `src/sim/goods.js`, `src/sim/beasts.js`, `src/sim/caravan.js`, `src/sim/build.js`, `src/sim/score.js`, `src/sim/seasons/**`, `src/net/**`, `src/protocol.js`, `src/data/rules.js`, `src/data/seasons.js`, `src/data/villagers.js`, `src/data/blueprints.js`, `src/data/maps.js`, `src/data/stats.js`, `test/contract.test.mjs`, `test/net.test.mjs`, `test/core-*.test.mjs`, `test/helpers.mjs`, `docs/notes/core.md`

GAME FOLDER: /home/games/online/games/katun-3d. Read first: the BRIEF.md your launcher names (its safety section 2 is binding for every command), then docs/PLAN.md sections 1, 2, 4, 9, 11. Nobody can answer questions: decide, write decisions into docs/notes/core.md, finish.

YOU BUILD the complete headless simulation. The skeleton runs a whole year today (sim.js, verbs.js, flock.js, goods.js, seasons/index.js are thin). You own the critical path, so work in this order and keep the tree working after every step:
1. Body verbs (PLAN 2.2, 2.3): held USE with progress (Body.work, prog, modes milk mow chop mine hammer saw), tap = one unit, hold repeats, cancel on hit or walking away. Full USE priority in aim.js (same function serves host, button icon and bots; keep it pure, it only reads the scene). Throwing with aim help, catching by mates, hits by thrown loads, tug of sheep, shoves of beasts and Bato, press time rewound by at most 150 ms with createHistory from ../../shared/interp.js.
2. Flock (2.4): herd copying, gate pull, Zvonko's pull, lambs that follow, full fold hop, collars and stolen, Bato (scrape, locked line, charge, hole in the fence, wolf to star, bear), floating and washed away. Herding must feel generous.
3. Goods (2.5): wheels rolling on slopes and through the gully (ground.surface/slope), bouncing, bowling people over, paying in the larder; vat, rack, fire with light radius, pile, swaying and toppling hay, clover and milk, winter feeding and hunger, rain dissolving hay, trees and rocks with regrowth.
4. Seasons in src/sim/seasons/{spring,summer,autumn,winter}.js with enter, cue, step, bell (2.7). Timetable and elements come from src/data/seasons.js. Between seasons animals stand where they were counted, lost ones return to the commons.
5. beasts.js (wolves, Old Grey, bear, dog Sarko), caravan.js (two wishes, duo), build.js (site, parts, hammering, EFFECTS of nine blueprints via g.built), Moba cousins (temp bodies, 12 at most), good neighbour (2.8).
6. Six big moves (BIG in src/data/villagers.js).
Stars are paid only through bank() exactly as in PLAN 2.6, deeds are counted with count(b, key) using keys of src/data/stats.js.

INTERFACES YOU MUST KEEP: the Game handle typedef in sim.js; segment objects {enter,step,exit}; imports from modes/index.js (planFor, MODE_SEGMENTS, MODE_HOOKS, modePress, modeAction, resultsOf) and bots/index.js (think), which the content package owns; flock and beasts skip animals with a.held because a contest moves them; packSnapshot row shapes; EVENTS names and fields; share() keys. Wire lists and enums are append only. You are the only one who edits src/protocol.js and your tables; read docs/notes/*.md for wishes of others every now and then and add what is reasonable. net/rules.js: also carry results.gen into s.gen (One Village), save the checkpoint with ctx.save() at every new segment, keep opts.n right.
move.js is shared with client prediction (PREDICTED modes): any change must stay deterministic and cheap, and test/net.test.mjs must still show less than 0.25 m difference at rest with 120 ms round trip and 3% loss.

RULES OF CODE: no Math.random, no Date, no DOM, no three.js in src/sim. State is plain JSON (mown is a Uint8Array). Nothing in shared may change every step. Budgets: snapshot 1700 characters hard and 1000 goal, checkpoint 7900 bytes, step 2.5 ms on average with 12 bodies, 26 animals, 8 beasts, 48 items (measure it in a test, ground.way at most every 200 ms per agent).

TESTS (node --test, no browser): test/core-<area>.test.mjs, one short file per area: carry and throw, shove, immunity and spill, gates and collars, full fold, Bato, flood, milk to star, bear, mowing, gust and standing still, fire, hunger, wolves, caravan duo, building and effects, every big move, checkpoint taken in the middle of all of it and revived (saveMatch/reviveMatch), six simulated players inside the message budget. During work run single files, the machine is shared and loaded.

SHARED TREE: write only your files; a file on disk always parses and keeps its exports (write x.new, node --check, mv). A break in somebody else's file: wait a minute, do not repair it. No git, no installs, no other folders.

DONE WHEN: npm test passes, a year with bots (once content lands) or scripted bodies plays every rule of PLAN 2, budgets are proven by tests, docs/notes/core.md lists what works, what is missing and what the integrator must know (10 to 30 lines).

#### content: Modes, contests, cousins, awards and proof

Files: `src/sim/modes/**`, `src/sim/contests/**`, `src/sim/bots/**`, `src/sim/awards.js`, `src/data/modes.js`, `src/data/contests.js`, `test/content-*.test.mjs`, `test/balance.mjs`, `test/online.mjs`, `docs/notes/content.md`

GAME FOLDER: /home/games/online/games/katun-3d. Read first: the BRIEF.md your launcher names (its safety section 2 is binding for every command), then docs/PLAN.md sections 1, 2, 3, 4.4, 9. Nobody can answer questions: decide, write decisions into docs/notes/content.md, finish.

YOU BUILD everything that turns the simulation into a match people want to repeat. The skeleton has working stubs: modes/index.js (plan of the year, empty segments), contests/index.js (empty registry), bots/index.js (strolling). The core package fills verbs, seasons and beasts at the same time in the same tree. You do not wait: lifting, throwing, shoving, shouting, gates, collars and banking already work; write the rest against src/sim/aim.js (aimUse, paysAt), src/data tables and the Game handle (typedef in src/sim/sim.js), and check again as core lands.

IN THIS ORDER:
1. Cousins (PLAN 3.1), src/sim/bots/: think(g, b, dt) for every body without a person and for sleepwalkers. Same stick (b.input = {x, z, hold}) and same verbs (g.press(b, 'use'|'shove'|'shout'|'big')) as people, never touch state directly. Scoring every 0.4 s, 25% stickiness, way() at most every 200 ms per body and spread over steps, all brains together 0.6 ms per step. Jobs for each season: herd and carry to the fold, close gates, milk, vat, wheels by gully or on the back, mow, stack, stand still in gusts, chop, feed the fire, fight wolves, free sheep, caravan, building, stealing, defending, contests. Set b.job (index of JOBS in src/protocol.js) 0.5 s before acting. Levels from LEVELS. The funny mistakes in 3.1 are part of the job. Cousins must never stand stuck: detect no progress for 1.5 s and choose anew.
2. Rival Households: whole year and short year, blueprint vote (action vote {card}, m.vote public, cousins vote after 2 s, draw on ties), golden lamb on a tie, Feast segment that keeps running behind the results.
3. Contests (3.3) as {id, enter, step, press, exit} in src/sim/contests: ring, stone (net.act release {power}), shear, then cheese. Public JSON data in m.contest. Set a.held on animals you move yourself, clear it on exit. Contests pay through bank(..., 'contest').
4. One Village with DEMANDS, dark hearths, GENERATIONS and results.gen. Then Sheep Thieves with bells every 30 s and trouble cards.
5. src/sim/awards.js and resultsOf (3.4): exactly one award per person, rows and players by seat id.
6. test/balance.mjs: bots play many years headless, print the table of PLAN 9.4 and exit 1 outside the targets; keep the default run under a minute and add --years for more. Tune your own numbers; for numbers in src/data/rules.js, seasons.js or villagers.js write the wanted value and the measurement into docs/notes/content.md under Wishes, core applies it.
7. test/online.mjs (the skeleton passes in 49 s): extend to the scenario of PLAN 9.3 without pictures: start by a real click, walk, lift a ewe, guest shoves the host by touch, bell, contest, host change, late join, assertClean. Keep it near a minute: use window.__katun.rules.skip() and rules.game on the host to jump between segments.

INTERFACES: planFor(m, opts) returns rows {kind, ms, season?, contest?, last?}; MODE_SEGMENTS, MODE_HOOKS {start, season, count, step}, modePress(g, b, verb, data) -> true when used up, modeAction(g, b, name, data) throws Error(reason) for a refusal, resultsOf(g). Keep these exports. Events only from EVENTS, counters only from src/data/stats.js (both tested).
No Math.random, Date, DOM or three.js. State is JSON, small, and must survive saveMatch/reviveMatch in the middle of a contest or vote: write a test for it.

TESTS: test/content-*.test.mjs: lengths of both plans, vote with people, cousins and ties, each contest from title to payout with cousins only, demands met and missed, generation mods, thieves to 50, awards unique, a cousin does each job from a set-up state, no cousin stuck during a full year.

SHARED TREE: write only your files; a file on disk always parses and keeps its exports (write x.new, node --check, mv). A break in somebody else's file: wait a minute, do not repair it. No git, no installs. Browsers only through /home/games/online/testkit.

A should-have that is not finished is removed from the menus (delete its row in src/data/modes.js or contests.js). Never ship half a mode.

DONE WHEN: a full year with six cousins plays through every season, contest and vote without a person, the balance table is printed and inside the targets or the gap is explained in your notes, all content tests and the online test pass, docs/notes/content.md is written (10 to 30 lines).

#### world: Valley, light, weather, camera and effects

Files: `src/engine/**`, `src/world/**`, `src/fx/**`, `dev/world*`, `docs/notes/world.md`

GAME FOLDER: /home/games/online/games/katun-3d. Read first: the BRIEF.md your launcher names (its safety section 2 is binding for every command), then docs/PLAN.md sections 1, 4, 5, 11 and docs/DESIGN.md section 7. Nobody can answer questions: decide, write decisions into docs/notes/world.md, finish.

YOU BUILD the stage: a hand-painted mountain diorama that makes people take screenshots. It already renders: src/engine/ink.js (renderer, still and moving shadow map, glow, print pass), shaders.js, src/world/{world,valley,light,camera}.js, src/fx/fx.js. Look at it before you start: `KATUN_OUT=<your scratch folder> node dev/look.mjs spring summer:shot=title autumn:shot=intro winter:shot=feast lake` writes JPEGs and prints draws and triangles. It needs no network and no other package (src/dev/puppet.js stages the scenes). Pictures queue for a browser slot and take 5 to 35 s each, so ask for several scenes in one call.

IN THIS ORDER:
1. Land (PLAN 5.1): plateau cliffs as painted rock, two trails, the Cheese Gully as a visible worn chute that ends at the well, brook banks with stones and foam, wide river in the east, mountains (buildMountains in engine/nature.js) and far forest so that low cameras never see an empty edge, backdrop village, jetty on Durmitor. engine/original-valley.js shows how the original got its density (its makeLand and buildValley are reference, the geography is ours: src/sim/ground.js and src/data/maps.js decide every height, position and radius).
2. Vegetation: instanced grass, flowers and ferns by quality level, meadows with tall grass per mowing cell that turns to stubble when view.mown changes (mownRev), clover patches, firs and rocks instanced so that shared.nodes can take them away and event chop with left 0 lets the tree fall. The summer grass is a little overexposed in the skeleton: tune light and season colours until all four seasons look as described in PLAN 5.2 and DESIGN 7.
3. Triangles: houses cost 18.8k and huts 14k today, target 7k and 4k. Reduce segments, keep silhouettes. Whole picture on a phone at most 350k triangles and 110 draws in all passes; your share is 95k triangles for land and vegetation plus houses.
4. Weather and time (5.2): snow on roofs and branches by uniform, 1.2 s season wipe, rain, snow, leaves and petals moved in the shader, gust wave running west to east (view.el.wave), lightning, storm wall, flood with brown water and foam, ice, cloud shadows, chimney smoke, birds. Everything reads view.el and view.match, nothing waits for messages. The edge of a fire's light circle is gameplay in Winter and must be readable.
5. Camera (5.3): follow camera as specified, zoom while driving four or more sheep, scenic SHOTS for title, lobby, intro, count, contest, feast (the title shot has a roof in the way today), dithered cut-out for roofs and trees that hide the own villager, soft shake, freeze.
6. Effects (5.4): src/fx/ with pooled instanced pieces, one mesh per blend mode, the table event to effect. Effects at a body or item take their position from the view.
7. Quality: quality(q) of ink and fx reacts to scatter, shadows, bloom, particles, pixels from ../../shared/gfx.js createQuality.

INTERFACES TO KEEP: createWorld(host, {phone}) with canvas, ink, camera, quality, parts, fit, update(view, dt), render(raw), project, pick, freeze, pace, dispose; createFx(world) with update, event, quality; paintKit; layers env, props (ink.touch() after changes), cast, rigs, air; the View typedef in src/net/client.js. The actors package draws everything that lives or changes state at a home (fences, gates, stacks, fires, sites, caravan, flags): when src/actors draws fold fences and haystacks, remove yours from valley.js after their note says so. Do not remove or rename exports of src/engine, other packages use them (person.js and animal.js stay as they are, actors makes its own copies).

SHARED TREE: write only your files; a file on disk always parses and keeps its exports (write x.new, node --check, mv). A break in somebody else's file: wait a minute, do not repair it. No git, no installs, no downloads. No absolute paths in shipped code.

DONE WHEN: pictures of all scenes in landscape and with --phone look like one painted world in five moods, budgets of PLAN 11 are met by the numbers look.mjs prints, no shader or console errors, no rebuild and no hitch at a season change, docs/notes/world.md is written (10 to 30 lines).

#### actors: Villagers, animals, beasts, homes and things

Files: `src/actors/**`, `dev/actors*`, `art/portraits/**`, `art/cards/**`, `docs/notes/actors.md`

GAME FOLDER: /home/games/online/games/katun-3d. Read first: the BRIEF.md your launcher names (its safety section 2 is binding for every command), then docs/PLAN.md sections 1, 4, 6, 11 and docs/DESIGN.md section 7. Nobody can answer questions: decide, write decisions into docs/notes/actors.md, finish.

YOU BUILD everything that lives, is carried or changes at a home. Today src/actors/actors.js shows one villager model, sheep and plain goods through src/actors/rig-batch.js. See it: `KATUN_OUT=<your scratch folder> node dev/look.mjs modes modes:page=1 modes:page=2 loads animals beasts items` (staged by src/dev/puppet.js, no network, no other package needed). Pictures queue for a browser slot and take 5 to 35 s each, so ask for several scenes in one call. Options: name:page=1, name:distance=9 for a close-up, name:at=3,-2, --phone, --size 960x540.

IN THIS ORDER:
1. Villagers (PLAN 6.1): six templates in src/actors/models/, derived from a copy of src/engine/person.js (never edit src/engine). Three to three and a half heads tall, big hands and shoes, silhouettes that differ in black: tiny bent Stana with scarf and apron, broad Petar with moustache, Jovana with braid, lanky Vasilije with straw hat and flute, Jela with shawl and pouch, round bearded Mitar with gusle. Data in VILLAGERS[v].look. All parts rigid (the original skirt deforms on the CPU: use two or three swinging cones). Dye slots (6.2): 1 house colour, 2 cloth, 3 skin or fleece, 4 accent. All members of a batch must create the same parts in the same order. At most 3000 triangles each (today 6850).
2. Poses (6.3): every entry of BODY_MODES on top of the gait, with anticipation and squash, tools in hand, overhead carry, loads that sway with the turn rate, nap with nightcap, blinking while safe, faces that move (brows, blink, open mouth when shouting). Then ANIMAL_MODES and BEAST_MODES.
3. Animals: ewe at 1200 triangles (today 3842), lamb 900, Zvonko with bell, Bato with horns, giant ewe for the contest, shorn ewe in a sweater, fat belly when full, collars in house colour with pattern plain, striped, dotted. Beasts: sneaky wolf 1500, scarred Old Grey 1800, large rude bear 2500, dog Sarko.
4. Homes (6.4): fold fence as instanced panels with holes and a swinging gate with bell, flag and crest of the house that lives there (shared.homes[p].house, -1 is Grandpa Joko), haystack growing 0.35 m per bundle, larder with wheels, vat with milk and steam, rack, wood pile, fire by logs, building site with ghost outline, delivered parts and blows, nine finished blueprints, dark home. The skeleton's valley.js draws a static fence, stack and hut today: when yours are ready, write that into docs/notes/actors.md so the world package removes its own.
5. Goods as instanced meshes with rolling wheels, hats (HATS), caravan with donkey, Vida and two wish signs, props of the four contests, golden lamb.
6. Pictures for the interface (6.5): dev/actors-pictures.mjs photographs your models with the testkit browser: art/portraits/<villager id>.webp (320 x 320, six) and art/cards/<blueprint id>.webp (320 x 240, nine), together below 400 KB. The build ships them automatically.

INTERFACES TO KEEP: createActors(world) with update(view, dt), event(name, data, view), head(row, view, out), quality(q). dt is 0 while the picture is frozen. Read only the View (typedef in src/net/client.js) and world.ink, world.parts, world.camera. Positions: x, z from the row, height is view.ground.walk(x, z, view.el) + row.up. Yaw 0 looks to +z. Modes, loads, item kinds and event names come from src/protocol.js and src/data. Materials from ink.mat or ink.material(kind, more), geometry from MeshBuilder in src/engine/kit.js, finishes from FINISH. Static things go to ink.props (then ink.touch()), moving ones to ink.cast, rigs through RigBatch, transparent ones to ink.air.
BUDGET: all of yours at most 60 draws and 130k triangles in the picture with 12 villagers, 26 animals, 8 beasts and full homes, posing under 2 ms per frame on a desktop.

SHARED TREE: write only your files; a file on disk always parses and keeps its exports (write x.new, node --check, mv). A break in somebody else's file: wait a minute, do not repair it. No git, no installs, no downloads. No absolute paths in shipped code.

DONE WHEN: every mode, load, animal, beast and home state is recognisable in the pictures at the play camera's distance on a phone, budgets are met by the printed numbers, no console errors, portraits and cards exist, docs/notes/actors.md is written (10 to 30 lines).

#### ui: Screens, HUD, controls, sound and texts

Files: `src/ui/**`, `src/audio/**`, `src/strings.js`, `src/style.css`, `dev/ui*`, `docs/notes/ui.md`

GAME FOLDER: /home/games/online/games/katun-3d. Read first: the BRIEF.md your launcher names (its safety section 2 is binding for every command), then docs/PLAN.md sections 1, 3.2 to 3.4, 4, 7, 8, docs/DESIGN.md sections 5 and 6, and the guides stage.md, input.md, audio.md in /home/games/online/shared/docs (read only). Nobody can answer questions: decide, write decisions into docs/notes/ui.md, finish.

YOU BUILD everything a player reads, presses and hears. The skeleton runs: src/ui/ui.js (stage.flow with skin parchment, timer, stars, name tags, camera choice), controls.js, src/audio/sound.js, src/strings.js. The lobby already looks right over the live scene.

IN THIS ORDER:
1. Controls (PLAN 7, last points) with ../../../../shared/input.js: keyboard, mouse, gamepad, floating stick on the left 45%, USE 88 px, SHOVE or THROW 64, SHOUT 64, BIG 56 in a quarter circle around the right thumb, left-handed option, click or tap on the ground walks there (world.pick), quick chat and dance. Buttons change icon and word with view.aim and the load, show cooldown rings (client.shoveIn; shout 2.5 s from your own shout event; big from me.info.bigAt) and shake when client.press returns false. Stick x is east, stick y is south.
2. HUD: year ring clock, season name, crest row 'banked +at stake' per house, feed with names, call-outs, edge chips with arrows, golden arrow to view.pays, bracket on view.aim with progress ring, fold counter, small world labels for hunger, logs, vat and site, fire warning, name tags, thought bubbles from info.job, chat bubbles, sleepwalkers. Use stage.hud where it fits and own DOM in stage layers for the rest. Portrait 320 px and up, landscape phones and desktop, everything inside ONVO's insets.
3. Between the seasons: count, contest title and bars (Stone Throw is measured here: net().act('release', { power })), blueprint cards while match.kind is 'pick' (net().act('vote', { card }), keys 1 to 3), demands and hearths of One Village.
4. Title, lobby (pass portraits: def with picks[i].icon = './assets/portraits/<id>.webp', fall back to icons while the files are missing; cards are './assets/cards/<id>.webp'), first steps as five-word hints that appear when the situation exists, results as an album page with house order, one award per person, votes for next year.
5. Sound (PLAN 8) with shared/audio.js: table event to sound with the original recordings in ./assets/sfx/wav-NN.wav and ready effects, positions in space, loops for water, wind, fire and rolling wheels, music: original theme (./assets/music/valley.mp3) in title, lobby and Feast, generated songs with the tempo of SEASONS[i].bpm in the seasons, intensity by the last ten seconds, storm and Old Grey, horn at the cue 'horn'. Listen by rendering lengths and spectra; leave out recordings you cannot identify (08, 10, 11, 20).
6. Family Book in game.storage (one key below 4 KB: lifetime stars, years, best generation, hat, seen hints, settings) with the eight HATS, net().act('wear', { hat }).

INTERFACES TO KEEP: createUI(root, { game, net, client, world, actors, sound, lobby }) with screen, refresh(), update(view, dt), event(name, data, view), viewport(v), focus(on), dispose(); createSound() with audio, ui(name), event, update, enabled. net is a getter: net(). Read the View (typedef in src/net/client.js), shared facts from view.shared (typedefs in src/protocol.js), clocks from view.left and view.now. Set world.camera.shot for scenic moments (null follows the player). ONVO wants every asset path as a plain string in fetch. All words live in src/strings.js; names of seasons, villagers, buildings and contests in src/data.
Colour never carries meaning alone: house = colour, crest and pattern. Text 14 px or larger. Buttons need labels for screen readers.

TRY IT: src/dev/puppet.js gives a View for any staged moment (createPuppet('winter')), so write dev/ui.mjs after the pattern of dev/look.mjs and dev/page.js: a page with createWorld and createUI fed by the puppet and a small fake net object, photographed in 390x844, 844x390 and 1440x900. For the real thing: node build.mjs, then /home/games/online/testkit/cli.mjs shot katun-3d with --players 2 --view desktop,phone. Pictures queue for a browser slot; on the loaded machine the first drawn frame of a page takes up to a minute, so ask for several pictures in one run.

SHARED TREE: write only your files; a file on disk always parses and keeps its exports (write x.new, node --check, mv). A break in somebody else's file: wait a minute, do not repair it. No git, no installs, no downloads. No absolute paths in shipped code.

DONE WHEN: pictures of title, lobby, each season's HUD, count, contest, cards and results in portrait, landscape and desktop show no overlap and nothing under ONVO's bar, a stranger on a phone sees within ten seconds what USE does, every event of EVENTS that a player should notice has a sound, there are no console errors, docs/notes/ui.md is written (10 to 30 lines).

### Integration

You own src/main.js, build.mjs, onvo.json, package.json, README.md, art/CREDITS.md, art/licences.txt, art/cover.jpg, src/dev/puppet.js, dev/look.mjs, dev/page.js. Start from docs/notes/*.md of the five packages and docs/PLAN.md 4.

WIRE AND CHECK, in this order:
1. Tree: node --check on every file, npm test, node build.mjs. Fix seams, not taste. No leftovers named *.new. Work through every line under Wishes in the notes.
2. Frame order in main.js is client.frame, ui.update, world.update, actors, fx, sound, world.render. Events go to actors, fx, sound and ui. world.quality.onChange reaches actors and fx. Handlers returned from mount: net.handlers, quality handlers, viewport, focus, sound, dispose.
3. Double drawing: fold fences, haystacks and huts exist once (static ones in src/world/valley.js must go when src/actors draws them). Check that uniforms.fires still shows light circles and dark homes have none.
4. Core and content: MODE_HOOKS, modePress, MODE_SEGMENTS, modeAction, resultsOf are called with the promised shapes; results.gen reaches s.gen; held animals are released after contests; cousins use every new verb; contest and vote survive a host change.
5. Interface against real data: aim icons for every value of aim.what that aim.js can return, call-outs for every id of the event call, texts for every award, cards for every blueprint, portraits present in the build.
6. Prediction: run test/net.test.mjs; walk, lunge, slide, be knocked down, be lifted and be washed away as a guest with 120 ms latency, no jumps when the host takes over and gives back.
7. Real room: node test/online.mjs (about a minute, no pictures). Then once with a folder argument for pictures of the host. Two phones and one desktop in One Village; six players in Rivals inside the message budget (net.stats, no limited sends in a normal minute).
8. Budgets: dev/look.mjs for all scenes in both formats against PLAN 11; host step time from net.stats.stepMs with cousins; build size below 25 MB (4.3 MB today).
9. Balance: node test/balance.mjs, agree on numbers, change them in src/data only.
10. Remove from the menus whatever is not finished (rows in src/data/modes.js, contests.js, maps.js options). 
11. Cover: 1600 x 900 JPEG of real gameplay with sheep, two houses and trouble in it. README and CREDITS match what ships.
Known traps: the machine is heavily loaded, a page that draws needs up to a minute for its first frame and can miss room deadlines, so only one page draws in room tests. Fonts are four files (Latin and extended per family). A wrapper with `| tail` hides exit codes, read the test's own last line.

### Risks

- The core package is the critical path. It is ordered so that carry, folds, bell and Summer land first; if time runs out, big moves of single villagers and Moba are the last items, never the seasons.
- Triangles on phones: counted today at 400k to 570k for all passes, budget 350k. The weight is in sheep (3842 each), lambs (5266), villagers (6850), all drawn twice, and in houses (18850) and huts (14010). Targets per model are in docs/PLAN.md section 11; without them mid-range phones will drop to low quality.
- No real graphics card has seen this yet: every picture and measurement comes from software WebGL. The shaders compile and look right there, but frame rates on real phones are unproven.
- Five packages change one live tree. The rules in PLAN 4.4 (own files only, always parsing, keep exports, notes for wishes) are what keeps it runnable.
- Cousins depend on verbs that core writes at the same time. They are written against aimUse, paysAt and the tables, and need a second pass when core is finished.
- Balance numbers come from a paper model. test/balance.mjs with bots shows only what bots do; real groups may steal far more.
- Herding can frustrate on touch. Gate pull, generous reach and carrying as plan B are must-haves, not polish.
- Browser tests are slow because the machine runs at a load of about 75 to 80. In one run a guest could not join within 20 seconds while its page compiled shaders, so room tests draw on one page at most.
- Shared modules are still being changed by other teams. Rebuild and run the tests before calling anything finished.

### Acceptance checks

- [ ] Opening the invite link on a phone puts a new player into the lobby with name, house and villager, without any text to read first; the host sees them within a few seconds.
- [ ] Alone, the title offers practice and Play with friends; practice starts a year with cousins in at most two taps.
- [ ] With two people Rival Households starts with two houses of one person and one cousin each, with three people three houses, with six people three houses of two.
- [ ] A whole year lasts between 6:10 and 6:30 from start to final count, a short year between 2:45 and 3:20.
- [ ] The own villager reacts to stick or key in the same frame at 120 ms latency, and after stopping stands within 0.25 m of where the host has him.
- [ ] Two screens show the same villager within about one step of each other while he runs.
- [ ] A sheep can be lifted, thrown over a fence, driven through a gate and shouted into a fold; one second inside gives it the collar of the house, visible on every screen.
- [ ] A shoved player flies, drops his load, sits for 0.7 seconds and cannot be shoved again for 1.5 seconds; a team mate only stumbles and keeps the load.
- [ ] The bell pays exactly the at-stake number that the crest row showed, doubled in Winter.
- [ ] Spring floods at 45 seconds and carries people and sheep east; everybody sees the brown water five seconds earlier.
- [ ] In Summer a milked ewe becomes a wheel, the wheel rolls down the gully and pays four stars in the larder; the bear leaves only when two houses shout within 1.5 seconds.
- [ ] In Autumn a gust topples a load of four or more bundles on a moving player and spares one who stands still; the wave through the grass shows it 1.2 seconds before.
- [ ] In Winter wolves take sheep from the dark and never from the light circle of a fire; two hits free a sheep.
- [ ] After each of the first three counts there is a contest and a vote for one of three blueprints; the chosen building can be finished with wood, stone and hammering and changes a rule.
- [ ] One Village shows its demand all the time, puts out a hearth when it is missed and moves on to the next generation when it is met.
- [ ] Somebody who joins during a season plays within three seconds in the place of a cousin; somebody who leaves is replaced by a cousin with the same load.
- [ ] When the host leaves, the match goes on with another host in the same season with the same stars, animals and clock (a few seconds of tolerance).
- [ ] Results show the house order and exactly one award for each person, and Rematch starts the next year with the same houses.
- [ ] Portrait 360 x 740, landscape 740 x 360 and desktop 1440 x 900 show no overlapping controls and nothing under ONVO's bar; all buttons are reachable with two thumbs.
- [ ] Sound and quality switches of ONVO work, music changes with the season and gets faster in the last ten seconds.
- [ ] A full match with six people causes no uncaught error on any screen, the host's snapshot stays below 1700 characters and the checkpoint below 7900 bytes.
- [ ] npm test, node test/online.mjs and node build.mjs succeed; the build is below 25 MB and contains the licence texts.
