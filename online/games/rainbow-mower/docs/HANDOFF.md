# Handoff: Rainbow Mower

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 109 pass, 1 fail (run cut off after 150 s).
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs rainbow-mower`): inconclusive (the quick check timed out on the busy server, run it again).

Failing tests (unfinished work, not yet looked at):

- a new host continues the running rumble with the same lawn
- test/rooms.test.mjs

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

Turf war on lawnmowers for up to 8 friends: paint the garden in your colour, close rings to steal whole patches, ram swaying hay towers and pass on the angry goose. Plus a one-on-one Neighbour Feud over a picket fence and a co-op Big Garden with tough grass, gates and a shared workshop.

Strategy: Rebuild the rules as a headless, host-authoritative simulation and keep the original's look: grass shaders, hero, saws, hay, fences and theme props are ported by hand from tools/original/game.readable.mjs, never wrapped or imported. All assets stay procedural, so the package is about 1 MB. Players drive on their own page and report poses, and the lawn travels as numbered cell deltas into a self-healing mirror on every page. A running skeleton with all contracts already exists: 12 tests pass, and two-player matches were started and photographed in the real ONVO player. Visuals, sound, HUD and most rules are still placeholders, and a full round, host change and reconnect have not been tested in a real room yet.

Format: html, seats: 8. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/rainbow-mower.json`.

### Work packages

#### core: Rules, netcode, bots and tests of Turf Rumble

Files: `src/tune.js`, `src/content.js`, `src/protocol.js`, `src/sim/world.js`, `src/sim/lawn.js`, `src/sim/drive.js`, `src/sim/bots.js`, `src/sim/items.js`, `src/sim/goose.js`, `src/sim/gold.js`, `src/sim/awards.js`, `src/sim/rules/index.js`, `src/sim/rules/lobby.js`, `src/sim/rules/rumble.js`, `src/net/**`, `test/contract.test.mjs`, `test/match.test.mjs`, `test/rules.test.mjs`, `test/rooms.test.mjs`, `test/kit.mjs`, `test/balance.mjs`

GAME FOLDER: /home/games/online/games/rainbow-mower (all paths below are relative to it). Read docs/PLAN.md completely, then docs/DESIGN.md sections 2, 4, 8, 9, 10, then src/protocol.js, src/sim/world.js (Hooks typedef), src/net/*.js.

WHAT EXISTS AND RUNS: driving, pose reports with speed check, cutting, bales, stall, upgrade offers, rams, shoving, loops, combo and frenzy, golden patch, Rent Day, Rainbow Rush flag, simple bots, lobby lawn, round flow, late join by taking over a bot, lawn frames, mirror with prediction, Frame. `npm test` is green (12 tests). Everything you still have to do is marked TODO(core).

You own the contract file src/protocol.js. APPEND ONLY: never rename, reorder or remove a field, flag, event or list entry, four other engineers build on it right now. The same holds for lists in src/content.js, because ids travel as indexes.

WORK IN THIS ORDER. The view, HUD and sound engineers need visible state early, so do a simple version of 1 to 3 first, then refine.
1. BOOST per mower type in boost() of world.js and the matching prediction in net/client.js (driveMine, boost()). Numbers are in MOWERS[].boost. dash. double: two charges of 0.3 s. bulldoze: 0.9 s at 11 m/s, up to 3 victims, ram how=6. hop: arc 0.6 s up to 2.6 m high (show the arc on the own page at once), flies over ponds, hedges and mowers, landing rams within 2.2 m for 25%, how=3, collide() pushes out of water. throw: mover kind 'saw' goes 9 m out and back in 0.9 s, cuts a 1.4 m stripe, a hit takes 25%, how=4, F.THROW is set and the own saw cuts nothing meanwhile. headbutt: 0.4 s, 10 points more bales. Rocket start: BOOST pressed within 0.25 s of MOW! gives a free dash with rocket=1, pressed earlier it does nothing.
2. items.js: fill w.bubbles from ITEMS weights by ranking third, touch a spot (1.6 m) to get the item if you carry none, spot returns after RUMBLE.bubbleBack, emit 'item'. use(w,m,item) for all nine: boom (mover 'bomb' 6 m ahead, after 0.8 s paint radius 5.2 except home patches, ram(w,m,o,2) for rivals inside, emit 'blast'), turbo, mega, double (m.double=20), cash (sell the pack on the spot, emit 'sold'), mole (export molehill(w,m): mover 20 s, first rival within 1.3 m flies up and loses 2, a dash flattens it), magnet (6 s, one loose bale within 8 m every 0.15 s goes straight into the pack with a 'take' event, rivals within 4 m lose 1 per second. Do NOT move loose bales every step, that would resend the list), overgrow (radius 4 m, 6 m ahead, cells back to WILD, not home patches), goose (wakeGoose on the player one rank above for 8 s).
3. goose.js: wakeGoose(w,{target,from}) adds the mover {kind:'goose', by:target slot}. Speed 8.4, 14 s, bite reach 1.1 m: 3 bales and hold() with a hop. Hook touch hands it to the other mower, not straight back for 2 s. No bite in time: it sits down and lays a golden egg worth 3 golden bales. Emits 'goose' for every state. Mover states are listed in PLAN section 4. The goose walks around obstacles (distAt gradient is enough).
4. Bots (bots.js), DESIGN section 4: same input as people. Personalities from BOTS, skills from SKILLS, Auto skill that steps after each round. Goals: sell, gold, item, loop, victim, best foreign grass, get rid of the goose. Port the ring planner `plan` from tools/original/balance-sim.mjs. At most one bot hunts the same person, none hunts a person in their first 30 s. A bot that moves less than 1 m in 2 s must turn around. Modes provide their own goals through the hook `think`, which already wins.
5. Rooms: checkpoint, restore and handover of a running match exactly as described in PLAN section 5 (total under 7,600 bytes, use CHECKPOINT_LIMIT for the lawn's share, handover under 7,000). After restore: new world id, everybody hold(), 3 s countdown. Join rules of DESIGN section 8: free slot when there is no bot (porch, painted 6 m circle, 3 bales, median number of picks), smaller human team in Feud, spectate when under 20 s are left (then frame.me is -1 until the next round). Leave: a bot continues with the same land. Drop and return: everything back. Autopilot after IDLE_AFTER. Revenge: slots[].revenge is the player who robbed you most last round, the first ram on them takes 3 extra bales.
6. awards.js: every award of AWARDS that can happen in the versus modes, exactly one per player, rarest first, thresholds from DESIGN section 9. Garden awards read the same m.stat fields (rope, bought).
7. Reject bad input: unknown names, wrong types, actions in the wrong phase, too many requests.

RULES OF THE HOUSE: no DOM, three.js, Math.random or Date in src/sim. Tell pages things only through emit(), movers, flags and shared state, never ctx.broadcast. shared() holds only what changes a few times per minute. Every throw, teleport or stun goes through hold(). Do not add motion traffic: 8 people already use 112 of 120 messages per second. A free room refuses bunched event packets (burst of 2), so keep one packet per frame and keep the back-off in net/rules.js. Average host step below 2 ms with 8 mowers.

HELPERS other packages call, keep their signatures: emit, call, live, rivals, hold, ram, scatter, addBale, clippings, earn, choose, packSize, sawWidth, boost, plantGold, due, wakeGoose, molehill, cutTurf, predictTurf.

TESTS: test/rules.test.mjs (each BOOST kind, each item, ram variants, goose, combo, offers, awards, loop limits) on createWorld + stepWorld. test/rooms.test.mjs with test/kit.mjs: leave, drop and return, host change in rumble, feud and garden with an unchanged lawn, rematch, idle autopilot, 8 people without a refused packet at zero jitter, checkpoint size with a worst-case lawn. test/balance.mjs prints a table for 20 bot matches with 8 mowers: 3 to 6 rams and 0.5 to 1.5 frenzies per mower, a loop over 4% in at least 15 of 20, no personality above 15% or below 10% average lawn, no stuck bot. Tune numbers in tune.js until it fits. npm test stays under 30 s.

DONE WHEN: no TODO(core) is left, every ITEMS, MOWERS, PICKS, AWARDS and BOTS entry has a real effect or is removed from use, all tests pass, and a solo match in the real player (node ../../testkit/cli.mjs shot rainbow-mower --solo) runs from start to results without page errors. Report what you did not finish.

#### modes: Neighbour Feud, Big Garden, arenas and their events

Files: `src/content-garden.js`, `src/sim/arenas.js`, `src/sim/arena-events.js`, `src/sim/rules/feud.js`, `src/sim/rules/garden.js`, `src/sim/garden/**`, `test/arenas.test.mjs`, `test/feud.test.mjs`, `test/garden.test.mjs`

GAME FOLDER: /home/games/online/games/rainbow-mower (paths relative to it). Read docs/PLAN.md completely, DESIGN.md sections 3.2 to 3.4, the Hooks typedef in src/sim/world.js, src/sim/arenas.js, src/sim/rules/feud.js, src/sim/rules/garden.js, src/content-garden.js. You write pure rules: no DOM, no three.js, no Math.random (w.rng), no Date (w.t).

WHAT EXISTS: buildArena() with all six arenas in all sizes, feud and garden layouts, collisions, setProp() for gates and walls (its state reaches every page, also late joiners, through shared().props). Feud runs best of three in fresh worlds through next() and w.carry. The garden runs with one-hit grass and pays bales. Both have passing tests in test/match.test.mjs. Your open work is marked TODO(modes).

ORDER
1. BIG GARDEN CORE (src/sim/rules/garden.js, helpers in src/sim/garden/).
- Tough grass: write one pure function chew(lawn, i, t, power, hits) and use it in both cut (host) and predict (every page, power from at.mode.level[0]). Hits needed = GRASS[bed].hits x difficulty / GARDEN.power^level. A cell can be hit every 0.1 s: use lawn.hit[i] and lawn.hp[i]. The sweep visits a cell several times per step, so guard it. Return 0 nothing, 1 fell, 2 hit but stands. A full pack stops the saw (F.FULL): return 0. Set m.tint = BALE_GRASS + bed index before clippings(w, m, 1, GARDEN.clippings). Emit 'tough' at most every 4 s per mower when more than GARDEN.needsPower hits are left. Hook ground: GARDEN.tough speed while grass resists.
- Crew members must not rob each other: hook touch returns true.
- Beds: count mown cells per bed incrementally, done[] in percent. At 85% open the next gate: setProp(arena, index, false), emit 'gate' and 'prop', +16 s on w.len (pages follow shared().world.len). At 97% of a bed the rest pops by itself, nobody hunts the last tuft.
- One till: sum of all sales. Hook price(value) gives GRASS coins per bale. Action 'buy' {id}: only while the buyer stands on arena.shop (onRug), price x crew size, throw Error('Not enough coins') and similar short texts to refuse. Every purchase upgrades everyone: set m.level = crew levels, m.sawBase = 2.6 + 0.5 x width, m.packRoom = 12 + 5 x pack, m.base = 7.6 + 0.7 x speed for all mowers, also for late joiners. The client uses the same formulas. Emit 'buy', count m.stat.bought.
- Clock, stars (0, 30, 70 s left), difficulty from w.opts.hard, a free crew upgrade after a lost try (up to three). over() returns {winners, team:-1, stars, title, subtitle}. shared() returns GardenInfo exactly as typed in protocol.js.
- Bots: hook think. Pick an open bed the crew can cut, find the way through gates with a flow field (breadth-first search over arena.dist > 0.6, at most once per second), sell at 80% load, never buy.
2. ROPE. Two crew mowers within 9 m share a rope (m.rope = partner slot + 1), it cuts what it sweeps with half of the combined damage, snaps beyond 10 m, TWANG on hedges and rocks: hold() both for 0.5 s, emit 'rope'. m.stat.rope counts. Alone: Rusty, mover 'rusty', m.rope = 9, 5 m beside the player, ITEM swaps his side.
3. NEIGHBOUR FEUD (rules/feud.js). Fence falls at 0:12 (find the 'picket' prop, setProp, emit 'fence' and 'prop'). Golden patch at 0:35 with plantGold(w, spot) from sim/gold.js, goose at 0:45 with wakeGoose(w), Rainbow Rush for the last 20 s (w.rush = true, emit 'rush'). Clean sweep: 65% for 5 s. Own porch stall is a safe spot (hook touch returns true for a victim standing on it). Draft between rounds inside next(): three cards, the loser chooses first, then the winner, 10 s in total, action 'draft' {card}, chooser is the player with the least painted lawn of the team, bots choose after 1.5 s. Carry wins, round and cards per slot, apply them in setup() to m.cards. The kernel already knows arms, wheels, twin, loops, bumper and quick. You add fingers (hook ram: 2 of the bales land in the own pack), whisper (wakeGoose from the other side), green (paint 10% in setup), moles (molehill(w, m) from sim/items.js every 20 s). shared() returns FeudInfo. Keep TEAMS as it is.
4. PESTS. Moles from the Blossom bed on, weed hearts from the Frost bed on, Old Bramble in the Heart: numbers in DESIGN 3.4, mover kinds and states in PLAN section 4, events 'mole', 'weed', 'bramble'.
5. ARENA EVENTS (arena-events.js, a system) at RUMBLE.eventAt, one per arena, DESIGN 3.2: sprinklers, ducks, golf, stampede, blizzard, river. Event 'arena' {name, state, x, z, data} is free-form for you: state 0 warning, 1 on, 2 off, document data in a comment at the top of the file. Also hay walls that a dash breaks for 3 bales and snowmen that burst into an item (setProp + emit 'prop').
If time gets short, cut from the end of this list and remove the entry instead of leaving it dead.

LIMITS: at most 24 movers in total, setProp costs a few ms so never call it every step, nothing may change arena.what after the start except through setProp. All throws and stuns through hold(). Tell pages things only through emit(), movers, flags and shared(). shared().mode under 1 KB and only changing with events: till changes at most twice per second. If sim/items.js, goose.js or gold.js lack something, their owner (core) is working on it: call the exported function anyway, it exists as a stub.

TESTS on createWorld + stepWorld (see test/match.test.mjs and test/kit.mjs for whole rooms): every arena event starts and ends, all spots, stalls and homes stay reachable, feud rounds, draft order and each card, garden economy with bots for crews of 1, 2, 4 and 8 on all difficulties, buying rules, gates for late joiners, rope and pests. Add a small table script or test that prints the finishing time per crew size: average crews on Proper finish with 30 to 100 s left.

DONE WHEN: a crew of bots plus one buying player can win the garden, lose it and try again. A feud runs from the fence to the results including the draft with people and bots. All tests pass, no TODO(modes) left. Report what you cut.

#### world: Lawn, arenas, light and camera

Files: `src/view/index.js`, `src/view/camera.js`, `src/view/grass.js`, `src/view/yard.js`, `src/view/scenery.js`, `src/view/sky.js`, `src/view/world/**`

GAME FOLDER: /home/games/online/games/rainbow-mower (paths relative to it). Read docs/PLAN.md completely (sections 4, 6, 7 are yours), DESIGN.md sections 3.2, 7.1 to 7.4, 7.8, docs/CODEMAP.md sections 7 and 9 to 13, src/view/*.js, src/sim/arenas.js (typedefs), src/content.js (LAWN, WILD, GOLD), src/content-garden.js (GRASS). Shared library guide: /home/games/online/shared/docs/gfx.md.

The game already runs with a flat texture as lawn and boxes as mowers, so you can look at your work in a real match from the first minute: node build.mjs, then node /home/games/online/testkit/cli.mjs shot rainbow-mower --solo --view desktop,phone --wait 6000 --out <a folder in the scratchpad> --run "<js>". In tests window.__rm = {client, view, frame()} exists. Start a match with __rm.client.title(false); __rm.client.act('option',{key:'arena',value:'moat'}); __rm.client.act('start').

You own the 3D stage (index.js: Stage3D, Part). Keep these interfaces, the actors and UI engineers use them now: stage.{gfx, scene, camera, fx, uniforms, settings, sun, sky, toon()}, parts with {arena, frame, event, quality, dispose}, view.{canvas, handlers, loop, frame, event, project, top, portrait, viewport, dispose}. Order of parts: index 4 is actors.

BUILD, IN THIS ORDER
1. THE GRASS (grass.js). This is the heart of the game, spend the most time here. Port tuft geometry, wind, bending, cut animation and shading from tools/original/game.readable.mjs: fieldUniforms line 4267, FIELD_SHADE_GLSL 4316, GRASS_VERT 4340, tuftGeometry 4618, GrassField 4727. New data model: ONE RGBA8 state texture with one texel per cell, read with texelFetch in the tuft and ground shaders: R = owner 0..9 (lawn.own) plus flags, G = former owner for a short flip, B and A = 16-bit time of the last change in 20 ms steps. Upload only changed rows. frame.lawn.take() gives the changed cells of this frame, you are the ONLY caller. Static per arena: cells without grass, and in the Big Garden the grass type (arena.grass - 1 is the index in GRASS). Looks, all derived in the shader from owner and age (uniforms uT and uRegrow): wild = tall and darker (average #2c8a45). Freshly cut = short bright stubble, the owner's colour mixed 45% with white plus the owner's pattern in the pure colour (LAWN[].pattern: dots, waves, stripes, checks, diagonals, chevrons, zigzag, diamonds). After 8 s = plush grass in the owner's colour. Golden = tall gold with glitter. In the garden owner 0 is standing grass of its type, 1 is mown (GRASS[].mowed), lawn.hp 1..0 makes it shorter and lawn.hit flashes white. Grass bends away from mowers near the camera. Instanced chunks of 16 x 16 m with culling, 5 to 7 blades on desktop, 3 on phones, 2 on low. A loop needs nothing special: cells flip ring by ring by themselves. Home patches show the emblem.
2. YARD (yard.js): everything in arena.props by kind (water, lava, hedge, hay, sand, ice, bridge, gate, rock, snowman, picket), arena.stalls (rug, awning, sign, scale. team 0 and 1 in team colour, pay 1.5 marked as MARKET), arena.shop (workshop), porches at shared.world.homes [x, z, lawn value], arena.fence outline in the style of the theme. props[i].solid is live: gates swing open, hay breaks, the picket fence falls flat with a bounce. Use event 'prop' for the moment and the state for late joiners. Beam and marker of shared.gold before and after it grows. Sources: YardProps 2961, fenceStyle 3107, fencePolygon 3163, padTexture 3233, signTexture 3247, Pond 3432. If you copy YardProps.release(), use the fix from the code map (n instanceof THREE.InstancedMesh && n.dispose()).
3. SKY AND LIGHT (sky.js): six themes (THEMES line 1191: yard, park, golf, farm, frost, volcano). Noon at the start, golden light from half-time, sunset plus a real rainbow over the lawn with event 'rush', dusk with fireflies in the results. You move stage.sun and stage.sky, nobody else adds lights.
4. CAMERA (camera.js), DESIGN 7.1: fixed heading, field of view, pitch, look-ahead, zoom by saw width and frenzy, portrait shows at least 20 m width, landscape at least 26 m depth. The mower stays in the middle of the free area given by viewport(). 2.5 s flight over the arena in the countdown that ends exactly on the mower, slow rise to a view of the whole lawn in the results, spectators follow frame.view. With settings.motion off: no flights.
5. SCENERY (scenery.js): one hero object per arena on the horizon (arena.hero: windmill, bandstand, clubhouse, barn, icePalace, volcano), trees, houses, hills, clouds. Port THEME_PROPS 3466, PRIMS 3589, SceneryBatch 3598, Scenery 3653, merged into at most 10 draw calls. Arenas are larger than the original levels: up to 76 x 56 m, gardens up to 108 x 80 m.
6. Effects on the lawn itself: Rent Day wave over each owner's land, dust ring of a closed loop, glow of the frame.gap line if it exists.

BUDGET without actors: phone 60 draw calls and 180,000 triangles, desktop 150 and 550,000. Use createQuality levels, no post pass may be needed for the look. Changing the arena must free everything: after ten matches gfx.stats().geometries and textures stay constant. Survive WebGL context loss. There is no GPU here: judge draw calls and triangles, not frame rate, and expect 20 to 60 s until a lab page is ready because the machine is busy.

DONE WHEN: all six arenas, three feud sizes, the garden and the lobby lawn look like a finished game in screenshots on desktop, phone portrait and landscape, eight colours are easy to tell apart, state changes of late joiners are shown correctly, budgets hold, no page errors. No placeholder text or TODO(world) left. Look at your own screenshots critically before you report.

#### actors: Gardeners, mowers, animals, hay and effects

Files: `src/view/bake.js`, `src/view/actors.js`, `src/view/fx.js`, `src/view/actors/**`

GAME FOLDER: /home/games/online/games/rainbow-mower (paths relative to it). Read docs/PLAN.md completely (sections 4, 6, 7), DESIGN.md sections 3.6, 3.7, 7.4 to 7.6, src/protocol.js (Frame, MowerView, MoverView, EVENTS, F), src/view/index.js (Stage3D, Part), src/view/bake.js, src/view/actors.js, src/view/fx.js, src/content.js. Library guide: /home/games/online/shared/docs/gfx.md.

The game runs already with box figures. See your work in a real match: node build.mjs, then node /home/games/online/testkit/cli.mjs shot rainbow-mower --solo --view desktop,phone --wait 6000 --out <folder in the scratchpad> --run "<js>" (window.__rm = {client, view, frame()} exists in tests, start with __rm.client.title(false); __rm.client.act('start')). For close-ups build a small showroom page of your own in the scratchpad and photograph it with withBrowser() from /home/games/online/testkit/browser.mjs.

BUILD, IN THIS ORDER
1. RIGS. bakeRig(root, {material: stage.toon({vertexColors:true})}) turns a group of coloured meshes into one skinned mesh plus ink outline: 2 draw calls per player for any combination. It is tested with the original Hero (tools/original/game.readable.mjs line 697): 24,128 triangles including outline, that is too many. Target at most 3,000 triangles per gardener plus mower plus hat before the outline, so rebuild with fewer segments. Mark moving groups with userData.bone: body, legL, legR, armL, armR, head, eyes, wheels, tail, cape. Write src/view/actors/gardeners.js with all eight GARDENERS (Pip is the original hero) and src/view/actors/mowers.js with all six MOWERS: big heads, tiny legs, strong silhouettes that can be told apart at 40 pixels. Body or mower carries the player's lawn colour, LAWN[info.color], in Feud the colour of info.team (TEAMS in src/sim/rules/feud.js). Hats from HATS, saw skins from SAWS (original bladeGeometry 891, Saw 933, BLADE_TIERS 501). info.look = [gardener, mower, hat, saw, horn, clippings, title]. Rebuild a rig only when its look or colour changes, dispose the old one.
2. MOTION: running legs, leaning into turns (MowerView.turn), blinking, squash on landing, spin and stars while F.STUN, flight arc (y), tongue out while boosting, rainbow saw and star trail in F.FRENZY, flames on the wheels with F.FIRE, blinking with F.SAFE, sleepy autopilot sign with F.AUTO, crown with F.CROWN, cheering in the results. Saw width follows MowerView.width with an overshoot after an upgrade. All saws in one or two instanced draws, blob shadows with createBlobShadows (1 draw).
3. HAY: MowerView.pack has one character per bale, bottom to top, colour = baleColor(parseInt(c,16)), 8 is gold and glitters. Stack 2 x 2 per layer of 0.24 m. The tower is a spring chain: it lags, sways in turns, tips when braking. New bales pop in. With F.SELL falling counts mean sold bales: they arc into the stall and coins fly up. Loose bales come from frame.loose (from = slot + 1 they flew out of): fly from the victim to their place, event 'take' lets them fly to the picker. All bales of backs and lawn in one instanced mesh.
4. MOVERS from frame.movers, all 16 kinds in MOVERS of protocol.js, states in PLAN section 4. The goose Sir Honks is the star: waddle, stretched neck when hunting, bite, sitting on the egg, sitting on the winner's head in the results. Then duck and ducklings, sheep, golf ball with shadow, mole and molehill, flying saw, bomb with a circle on the grass, egg, Rusty the robot, weed heart, Old Bramble (giant grumpy dandelion that sneezes), sprinkler. Item bubbles: frame.shared.bubbles has one character per frame.arena.spots, '0' empty, else index in ITEMS + 1 in base 16. Show the item inside a floating bubble. The rainbow rope between two mowers: MowerView.rope = slot + 1, 9 = Rusty.
5. EFFECTS (fx.js), DESIGN 7.6, one particle system (createParticles or a port of ParticlePool 2715, ClipParticles 2861, SparkParticles 2893, RingBursts 2924): clippings from frame.cuts in the colour of the former grass and the player's CLIPS style, bale pop, ram (star flash, hay explosion, 80 ms freeze of the two rigs on screen only), clang, loop ring, looped, boost trail, bomb, frenzy, gold glitter, coins of sales and Rent Day, goose feathers, splash, item use, upgrade ring, confetti for winners. stage.fx.shake as in the table, only for events with e.me or close to the camera. Floating numbers and names over other mowers with createLabels (2 draws): name in readable size, hidden when far away. With settings.motion off: no shake and half the particles.
6. portrait(look, color): a round 128 px picture of a figure as a canvas, rendered once into a small target and cached, returned through the actors part. The UI uses it for player chips, choice and results.

BUDGET: 8 players, 60 bales, 24 movers and effects together: 32 draw calls and 60,000 triangles on phones, 600 particles, desktop 1,600. No allocations per frame in loops. frame objects are reused and read only: copy what you keep. Do not add lights and do not create your own toon material, use stage.toon(). Keep the exported functions createActors(stage) with {arena, frame, event, quality, top(slot), portrait, dispose} and createFx(stage).

DONE WHEN: all gardeners, mowers, hats, saws and movers exist and are recognisable in screenshots, a full Turf Rumble with bots looks alive, budgets hold (cli.mjs stats), switching looks 30 times leaks nothing, no page errors, no box figure and no TODO(actors) left. Take anything you could not finish out of use and say so.

#### ui: HUD, menus, controls, sound, music and progress

Files: `src/ui/**`, `src/audio/**`, `src/profile.js`, `src/strings.js`, `src/style.css`, `test/profile.test.mjs`

GAME FOLDER: /home/games/online/games/rainbow-mower (paths relative to it). Read docs/PLAN.md completely (section 4 lists your interfaces), DESIGN.md sections 5, 6, 7.4, 7.7 and 9, src/protocol.js (Frame, EVENTS, Shared, Results, ACTIONS), src/ui/index.js, src/audio/index.js, src/profile.js, src/net/client.js (returned object), src/content.js, src/content-garden.js. Library guides: /home/games/online/shared/docs/{stage,input,audio}.md.

The game runs already with a placeholder UI. Look at it in the real player: node build.mjs, then node /home/games/online/testkit/cli.mjs shot rainbow-mower --solo --view desktop,phone,landscape,small --wait 5000 --out <folder in the scratchpad> --run "<js>". window.__rm = {client, view, ui, sound, profile, frame()} exists in tests, and in solo __rm.client.net.state.world is the live world, so you can force any situation (world.t = 170, mower.coins = 500, mower.item = 1).

INTERFACES: createUI(root, {game, client, view, sound, profile}) returns {poll(dt), frame(frame), event(e, frame), refresh(), loading, viewport, focus, dispose}. Read everything from frame, never from net.state. Actions: client.steer(x, z), boost(), item(), honk(), act('card'|'vote'|'draft'|'buy'|'look'|'emote'|'option'|'start'|'ready'|'color'|'team'|'rematch'|'toLobby', data). act() returns a promise that rejects with a short reason: show it as a toast. view.project(x,y,z) gives screen positions, view.top(slot) the top of a hay tower, view.portrait(look,color) a picture or null.

KNOWN TRAP: stage.flow() keeps showing its own title in solo until its own practice button was pressed. Drive the screens from frame.screen (title, lobby, countdown, play, results) with your own title and lobby, using createStage for the parts it does well (countdown, announce, toast, feed, results, settings, connection overlays, loading, emotes). While frame.screen is 'title' call client.title(true). PLAY means client.title(false) and act('start').

BUILD, IN THIS ORDER
1. ROUND HUD, DESIGN 6.2 and 6.3, portrait and landscape: share bar in the lawn colours with emblems and a crown (hides its numbers during Rainbow Rush), clock, own share and place, combo bar with NICE! GREAT! AWESOME! ON FIRE!, pill over the own tower (9/14, FULL! SELL IT), two upgrade cards with an 8 s ring that never cover the controls, item button with icon and glow only while an item is held, BOOST with cooldown ring and charges, feed of at most 2 lines, one big callout at a time (texts in DESIGN 6.8), arrows at the edge to gold, goose and the stall when full. Red pulsing edge when the goose hunts you. The screen must stay calm: only what concerns the player is big.
2. CONTROLS, DESIGN 6.1: floating stick on the left 60%, hold the left mouse button to point, keyboard, gamepad, left-handed layout. Everything inside the viewport insets, released on blur and rotation.
3. TITLE, LOBBY, RESULTS, DESIGN 6.4 to 6.6. Title over the live bots with PLAY, BIG GARDEN, PLAY WITH FRIENDS (stage.openRoom() inside the click), looks, settings, level. Lobby as a compact dock so that the drivable lawn stays visible and playable: players and bots from shared.slots, mode, arena, bots, skill, length for the host, own mower with its stats, gardener, hat, colour, ready, invite, start. It collapses while driving. Results: count the lawn colour by colour from last to first, one award each (AWARDS, n fills {n}), who robbed you, vote for the next garden (shared.next), rematch countdown. Vote buttons use act('vote', {arena: 0 or 1}).
4. FEUD AND GARDEN: score by team, rounds won, fence countdown, card draft with the chooser's name (FeudInfo). Garden: till, bed progress, clock, stars, workshop panel with five upgrades that opens while standing on frame.arena.shop, NEEDS POWER, gate and pest callouts (GardenInfo).
5. FIRST MINUTE: six hints (DESIGN section 5), each at most six words, shown once per profile and only when they matter. YOU ARE PINK on arrival. A joiner in a running match reads whom they took over.
6. SOUND (src/audio): own recipes on top of the library. The most important sounds are the cut notes: a marimba note per grass colour from frame.cuts, pitch rises with the combo, softer trim on own lawn, limited to about 12 per second. Then sell scale, bale pop, ram, loop whoosh with harp, boost, goose honks from its direction, frenzy, Rent Day bell, gold choir, items, countdown, whistle, eight horns. Engine hum of the own mower follows its speed. Music: port the original tune (MELODY_A, MELODY_B, CHORDS and BASS at the top of tools/original/game.readable.mjs) as a song for music-engine.js at 124 BPM, intensity from the match, faster in Rainbow Rush, calm in the lobby, short jingles in the results.
7. PROFILE (src/profile.js), DESIGN section 9: XP and 30 levels, unlocks from the level fields in content.js, looks sent with act('look', {look}), settings {shake, motion, patterns, left} (the object itself is shared with the view: change its fields, never replace it), hints seen, totals, stars per garden. One key, under 4 KB, at most one write every few seconds, on a conflict read again and keep the higher totals. Without storage everything works and says once that progress is not saved. Count a match once, also after a reconnect.

STYLE: Lilita One for display, Nunito for text, panels white to lavender with a thick ink edge (#2a1840) and a 4 px drop as in tools/original/style.css, playful but tidy. No emoji, drawn icons only. All texts short English in strings.js. Touch targets at least 44 px. Test 320 x 568, 390 x 780, 780 x 390 and desktop: nothing overlaps, nothing is cut off, long names are shortened. DOM writes only when something changed. Settings for reduced motion and stronger patterns must have an effect.

TESTS: test/profile.test.mjs with a fake storage (fresh, saved, broken, conflict, refused). Screenshots of every screen in all four sizes.

DONE WHEN: every screen from title to rematch works with touch only and with keyboard only, for host, guest and solo, in all three modes, no placeholder and no developer wording left, no page errors. Report what you cut and remove its buttons.

### Integration

Owns src/main.js, onvo.json, package.json, build.mjs, README.md, art/*, test/online.mjs and docs/PLAN.md. In this order:

1. Run `npm test` and `node build.mjs`. Then `grep -rn TODO src` and go through every table in content.js and content-garden.js: each mower, gardener, hat, saw, horn, item, card, award, option and arena event must have a real effect, look, icon and text, or be removed from choice. Keep list order, because ids travel as indexes.
2. Play all three modes in the real player from start to rematch, solo and with two or more clients. Check the seams between packages: every event in EVENTS has a picture, sound and text where it matters. Items, goose, gold and gates look right for a late joiner. settings from the profile reach the view. portrait() reaches the lobby and results. Bots drive through garden gates. No callout hides a card or a control.
3. Write test/online.mjs (about a minute, split if longer): host on desktop and guest on phone drive in the lobby, start, both cut, one ram, one loop, a third player joins late, one drops and returns, make another player host, skip to the end with world.t, results on all pages, rematch. Finish with assertClean(). Sample `__rm.client.debug().mirror` on all pages: same n within 2 s after freezing the world, identical truth, stats.full only after joins.
4. Check the budgets of PLAN section 7 with 8 mowers via cli.mjs stats in every arena, on phone and desktop views, and look for leaks over several matches.
5. Watch net.stats on the host: snapshot under 1,700 bytes, few retries, checkpoint under 7,900 bytes in all modes with a late, messy lawn.
6. Take art/cover.jpg (1600 x 900) from a real eight-mower match. Update README.md, art/CREDITS.md and docs/CODEMAP.md. Confirm that window.__rm exists only in tests and that the package is under 3 MB.

### Risks

- Rights: the games library lists the original's release as 'unconfirmed' and the captured copy has no licence file. The owner has to confirm the rights before publishing.
- A free room refuses event packets that arrive in bunches (burst of 2). In a real room on this overloaded machine 67 of 225 host packets were refused at first, 14 of 119 after the fix (one run each). New event traffic from any package would bring lag and flickering grass back.
- Motion messages with 8 people are already at 112 of 120 per second in the fake room. There is no room for a second fast channel.
- Too much on screen: goose, gold, items, rent, cards and loops at once can bury a phone player. The HUD has to stay calm, and callouts are limited to what concerns the player.
- Breadth: 8 gardeners, 6 mowers, 16 kinds of movers, 6 arena events and pests are a lot for the time box. Each brief is ordered by importance, and unfinished entries must be removed, not left dead.
- Balance numbers come from bot simulations and a pacing model, not from people. Loops against plain mowing and the garden economy need checking with test/balance.mjs and real play.
- Performance on real phones can not be measured here, because there is no GPU. Only draw calls and triangles can be judged. The grass shader is the most expensive part.
- The original hero costs 24,128 triangles including outline after baking. Without a leaner rebuild, eight players would use most of the phone budget.
- Host change, reconnect and checkpoints of a running match are not implemented in the skeleton yet: a new host currently starts in the lobby. This is a must for the core package.
- Five people edit one folder at the same time, so a broken build can come from a neighbour's file. Contract files are append only, and every file has exactly one owner.
- The machine runs at a load average above 60. Lab pages took 30 to 60 s to start and round trips were about one second, so timing-based tests need generous limits.

### Acceptance checks

- [ ] An invited phone player sees the lobby lawn, reads their colour and drives their own mower within 10 s after the first frame, without reading any instructions.
- [ ] The own mower reacts to stick and BOOST in the next drawn frame on a guest page, also with 150 ms latency.
- [ ] Host, guest and a third player who joins mid-match show the same lawn: after freezing the world, frame number and all cells match on all pages within 2 s.
- [ ] A player who joins a running Turf Rumble takes over a bot with its colour, land and hay, and is driving within 4 s.
- [ ] Closing a ring turns the inside into the player's colour as a wave on all pages and shows LOOP!. A ring that is too old or still open does nothing.
- [ ] Ramming a mower with BOOST throws hay onto the lawn on all pages, the victim spins and then blinks for 4 s, and everybody can pick up the bales.
- [ ] Selling at the stall leads to two upgrade cards, and tapping one visibly changes the mower on all pages.
- [ ] Golden patch, goose, Rent Day, items and Rainbow Rush all happen in one 3 minute match and can be understood without text.
- [ ] Every mower type has its own BOOST and every item in the game has a visible effect on all pages.
- [ ] Neighbour Feud with exactly two players runs from fence through draft to a best-of-three result.
- [ ] In the Big Garden a crew opens gates, buys upgrades that improve everyone at once, and can both win with stars and lose with a new try.
- [ ] A player who drops their connection and returns gets the same colour, land, hay and upgrades back. Meanwhile the autopilot drives.
- [ ] After Make host the match continues with the same lawn and scores, and the old host can keep playing.
- [ ] Results show places, one award per player and a vote for the next garden, and the rematch starts by itself or as soon as everyone agrees.
- [ ] Solo works without a room: title with live bots, PLAY, BIG GARDEN and PLAY WITH FRIENDS, which opens a real room.
- [ ] All modes can be played from start to rematch with touch only at 390 x 780, 780 x 390 and 320 x 568, and no control lies under the ONVO bar or outside the safe area.
- [ ] With 8 mowers in view the phone view stays under 150 draw calls and 250,000 triangles, the desktop view under 220 draw calls and 700,000 triangles.
- [ ] A full match with 3 clients in the real room ends without page errors, without a snapshot, event or checkpoint over its limit, and with npm test green.
