# Handoff: Rooftails

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 132 pass, 2 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs rooftails`): inconclusive (the quick check timed out on the busy server, run it again).

Failing tests (unfinished work, not yet looked at):

- become and lock are there at once, and the host agrees
- late: into the yard, among the hiders, as a ghost, as a spectator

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

Hide. Hunt. Haunt. Cats turn into chairs, barrels and noodle bowls, a Patrol of cats in yellow raincoats hoses down the furniture to find them, and every caught cat returns as a ghost that makes innocent furniture twitch. Shoot an innocent lamp and the blaster burps water into your own face. Stomp, and the whole room hops, but one stool lands late. Up to 12 players with bots, in two full worlds from the same rules: the rainy neon Lantern Market and the painted mountain village of Stonebell (second listing rooftails-village).

Strategy: Rebuild the game around new prop hunt rules and keep the prototype's best ideas: cats with wings, six linked rooftops, neon, rain and wet reflections. The prototype is preserved byte-identical in legacy/ as a source for shapes, proportions and the wet-ground look. Rules run host-authoritative on shared/net.js. One rendering pipeline (vertex colours, a finish id per vertex, a painted surface shader, a baked light field, one BatchedMesh for all furniture) draws both worlds, so a hider can never look different from real furniture. Worlds are pure data and code-built geometry. The village follows the shape language of Katun 3D, Odbrana and Posljednji Junak (MIT, credited). Collision, furniture dressing, movement, camera, wire format, world tools, a pretend-match feed and stand-ins for every package already exist and run, so all five packages can start at once.

Format: html, seats: 12. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/rooftails.json`.

### Work packages

#### core: Rules, network client, bots and tests

Files: `src/core/**`, `test/unit/core-*.test.mjs`, `tools/balance.mjs`

You build the game itself: host rules, the player's client (prediction, interpolation, Frame), bots, room life and the tests that prove it. Everybody else draws what you decide.

READ: docs/PLAN.md completely, src/core/types.js (Frame, Controls), src/core/wire.js (every message), src/core/tables.js (every number), DESIGN sections 2, 3, 4, 8, 9, 11, shared/docs/net.md, shared/lobby.js, shared/interp.js, testkit/README.md, shared/example/src/main.js.

ALREADY WRITTEN AND TESTED, use it, do not rewrite: space.js (floor, support, slide, ray, sees, fits, settle, zoneAt, put, take, around), dress.js (openZones, dress, buildRound), nav.js (path, reach, near), motor.js (createBody, tuning, moveBody), rig.js (cameraRig gives camera and aim), wire.js (packSnapshot, packInput, checkAction, EVENTS), vignettes.js, math.js. src/dev/feed.js shows how a correct Frame looks. Names, signatures, KINDS rows and the order of all lists are fixed. Rule numbers in tables.js are yours to tune. Additions to wire.js are allowed, list them under requests. In tests import only src/worlds/greybox/index.js, so unfinished worlds of colleagues cannot break you.

REPLACE the stand-ins, keep the signatures: createRules({ worlds, playable, defaultWorld }) and createClient({ worlds, defaultWorld }) in src/core/index.js, createQa(net, client) in src/core/qa.js.

STEP 1, first 25 minutes: Classic runs through src/main.js and in fake-room with two people. Lobby (createLobby with OPTIONS, world default from the listing, bots.fill from the option, at least one bot when a person is alone), your own round loop inside phase play exactly as PLAN 4.3, state as PLAN 4.2, become, lock, unlock, fire, backfire, caught, ghost, results, next round, lobby.finish after the last round.
- Host: input() returns unpackInput. Accept a pose when warp matches, the way is not blocked and createMoveGuard allows it (25 percent and 0.6 m of slack), otherwise send a new warp. A legal lock within 0.35 m of the host's position is taken exactly as sent.
- Client: own body with moveBody in fixed 1/60 s steps, sent every frame with net.sendInput. Others through createInterpolator. Events play when the render clock reaches their time. Your own actions play at once and their echo is dropped. Refusals (you.no, or a private view that disagrees after 600 ms) undo the prediction.
- Shots: press fire. The host rebuilds the ray from the aim it receives, checks origin within 0.6 m, tank, rate, soaked and jam, rewinds movers and cats to `seen` (at most 350 ms, createHistory). Droplets from createRng(hash(seat, q)). The shooter gets a local `shot` with sure: 0 at once and a local `verdict` when the host answered.
- All play verbs use net.press. net.act only for the lobby and skip.

STEP 2, until minute 50: everything else in PLAN 'Must' 1 to 5 and 8. Bolt, automatic bolt, burst and glide, decoys, taunts, automatic whistles, Hairball, Stomp with hopCue and late, Swat, Soaked, Nerve, drying, drips, blend rating (me.fit with paws and a tip), watched and danger, Pressure, Underdog, Golden Round, Last Tail with bell and Great Escape, ghosts with energy and zone limit, Reveal stops, points, one award each, result rows with notes such as 'Bo soaked you twice.'. Case the Place: the Patrol's client shows the untouched layout alone, free practice shots stay local. The yard in the lobby: whole map open, everybody transforms and squirts (controls.stomp fires there), nothing is lost. Riders: a tiny or small prop may lock on top of a locked medium or larger one. When the carrier leaves, the rider falls.
Bots, DESIGN section 4: same moveBody, same verbs, same limits as people. Hiders choose among 12 sampled legal places with `settle` and the blend rating, four characters. Patrol bots hold a suspicion per object built only from what they saw or heard, with hunches, readable '?' and '!' through say, and mercy for the first 20 s. At most 2 path requests per host step.
Room life, DESIGN section 8 and PLAN 4.7: late join in every phase, bots take over after 3 s (Patrol) and 15 s (hider) and hand back on return, Make host through handover, host reload through checkpoint and recover.

STEP 3: tools/balance.mjs plays 200 bot rounds per seat count without network and prints the table of DESIGN 11. Tune until Patrol wins 40 to 60 percent at 2, 4, 6, 8 and 12 seats and the first catch comes after 15 to 40 s.

STEP 4: the 'Should' list of PLAN section 1 in its order. Flip a `ready` flag in tables.js only after its test passes.

TESTS (node --test, seconds, not minutes): core-rules (every verb allowed, refused, on cooldown, broken and forged data), core-room (fake-room with 2, 6 and 12 seats, 120 ms latency, jitter, 5 percent loss: full match to rematch, late join in each phase, drop and return, Make host during the hunt, host reload, assertClean, snapshot below 1,700 bytes, checkpoint below 7,900, and a search through all public traffic that no message tells which mover belongs to whom), core-client (own pose equals the host's after 30 s, no correction above 0.3 m, the Patrol's Frame holds no hider while they hide).

QA hooks in qa.js: state, skip, phase, place, dress, dry, movers, calm. The integrator's browser test depends on them.

DONE WHEN: npm test passes, a 12-seat match with 11 bots runs from lobby to rematch in fake-room without warnings, the rules step costs below 2 ms on average with 12 seats, the balance table is in your report, src/main.js starts with the stand-in view and HUD and a person can play a whole solo match.

#### view: Renderer, furniture field, cats, water, effects, cameras

Files: `src/view/**`, `test/unit/view-*.test.mjs`, `test/notell.mjs`

You make the picture: one three.js pipeline that draws both worlds, the furniture, the cats, the water and every funny moment. The owner's words are 'better 3D graphics like Katun 3D or Odbrana'. Look at S/ref/games/screenshots/katun-3d.jpg, odbrana-3d.jpg and posljednji-junak-3d.jpg, and at art/cover.jpg of the prototype for the neon street. Match them or beat them.

READ: docs/PLAN.md (4, 6, 10, 11), src/core/types.js (Frame), EVENTS in src/core/wire.js, DESIGN 3.9 (No-Tell Rule) and 7, CODEMAP 6 and 9, shared/docs/gfx.md. Study src/dev/plain.js: it is a working minimal view with your interface. Useful sources: legacy/src/render.js, legacy/src/ink.js (function radiance) and legacy/src/view.js for wet mirror, light volume and rain, legacy/src/cat.js for cat proportions and gait, the painted surface shader of Katun in S/work/rooftails/katun-3d.beauty.js from line 30189 and 30664 (MIT, credit it).

INTERFACE: createView(root, { game, worlds, playable, defaultWorld, onProgress(share, label), onReady(key) }) returns { start(step), portrait, canvas, project(x, y, z), viewport(view), focus(active), settings({ shake, flashes, fov }), handlers, stats(), dispose() }. step(dt) returns the Frame. You read only the Frame and the world's kit, look and theme. A new round.key means build that round: do it spread over several frames and report progress. All idle motion depends on frame.clock, so a frozen Frame gives the same picture twice.

BUILD IN THIS ORDER
1. Foundation, first 25 minutes. Renderer, quality, sun and post from shared/gfx.js. One surface material: vertex colours, a paint style per finish id (wood grain, stone, plaster, metal wear, cloth, straw, glazed clay, glow), brush strokes in OBJECT space seeded by kind only, warm light and blue shadows, rim light, wetness. Sun shadow around the player. The light field of PLAN 6: a 3D texture with 0.8 m cells filled from layout.lamps and sky openness, walls block through round.space.ray, plus the mean light direction so lamps model shapes. Rooms are dim and warm, the outside is not.
2. Propfield: innocents, decoys and hiders in ONE BatchedMesh (39 kinds, 3 colours, 2 details), same material, same distance for the far version, same contact shade, same shadow. Movements are matrices: settle, waddle, hop wave of a Stomp, late hop, twitch, wobble after a hit, squash and pop when becoming something, burst into 14 pieces. Wet props stay darker for 3 s, guilty or not. Moving hiders get four paws at the base corners and a tail while `act` says so and up to 0.5 s after, lifted 6 cm, waddling 7 degrees.
3. Cats from MeshBuilder parts, all parts of all cats in one BatchedMesh. Hiders run on four legs, big head, long tail that follows, blinking glowing eyes, coats of COATS with patterns. **Patrol cats walk upright** in a yellow raincoat with ear holes and rubber boots, glass tank on the back whose water level follows `tank`, blaster in both paws: neon toy in the market, copper sprayer in the village. Ghosts are see-through pale blue with wing trails. All POSES of wire.js, animated by code: gait from real speed, leaning, squash on landing, recoil, reload, stomp, swat, soaked shiver, gag, laugh.
4. Water and events, DESIGN 7.4 line by line: blobs with rim light and droplets that travel at the blaster's speed, splash, water crown and flash for a hit, bulging nozzle, burp and drops on the lens for a backfire, puddles, Stomp ring with dust, poof, feathers, Hairball, blue breath of a haunting (visible within 5 m), bell beam in Last Tail. Your own shot: water at once from `shot` with sure 0, reaction from `verdict`. Hit-stop and shake respect settings.
5. Air and ground: rain with rings and splashes, pollen, wet ground with a mirror on high quality and a fake gloss from the light field on low, flowing water from look.water with foam, sky, fog, backdrop, look.effects of each world, 2 s blends to look.tail and look.dark.
6. Cameras: frame.camera is final for aiming, you may add shake and roll only. For reveal you own the camera: 2.2 s per stop, slow push-in, the prop opens its eyes and winks, then the cat pops out. For podium: top three as cats on blocks in the yard, the others as furniture.
7. Quality levels inside the budgets of PLAN 10. Closed zones are not drawn.

TOOLS: node tools/shot.mjs view --set '{"world":"greybox","role":"hider","kind":"barrel"}' --more '[...]' takes several pictures from one page. src/dev/feed.js plays every role, phase and event, window.__dev.play(n) shows a single one, set({ twin: id }) swaps an innocent for a locked cat. Switch to world market or village as soon as colleagues have something.

TESTS: view-*.test.mjs for the light field (a wall blocks, a door lets through), instance bookkeeping and poses without NaN. test/notell.mjs in the lab: freeze, picture, twin, picture, identical pixels, near and far.

DONE WHEN: all of the above is visible in screenshots you have read, notell passes, view.stats() stays below 240 calls and 500k triangles on high and 130 and 150k on low in the densest spot, no shader warnings, and rounds change without leaking memory (renderer.info.memory stable over five changes).

#### market: World 1: Lantern Market, rainy neon night

Files: `src/worlds/market/**`, `art/market/**`, `test/unit/market-*.test.mjs`

You build the first world completely: map, six furnished interiors, 39 pieces of furniture, architecture, light and mood. It is a rainy neon night market on six linked rooftops, the upgrade of the prototype. art/cover.jpg shows the bar: the new one must look at least as good and be far denser, and you can walk into the rooms.

READ: docs/PLAN.md (6 Look, 7 Theme, 8 Worlds, 10), src/core/types.js (Layout, Kit), src/core/vignettes.js, src/kit/mesh.js, src/worlds/pack.js, src/worlds/greybox/* as the worked example, DESIGN 3.12 and 7.1, the table KINDS in src/core/tables.js. Shapes and colours of the prototype: legacy/src/city.js (kit from line 319, lighting 416, shop signs 441, towers 485, roof service 518), sign drawings in legacy/src/ink.js (decalAtlas, noodle, fish, paw). Do not import from legacy, take over and improve.

DELIVER in src/worlds/market/: layout.js, props.js (39 builders), scene.js, look.js, theme.js, shapes.js for helpers, index.js with definePack. No three.js outside look.js.

ORDER OF WORK
1. layout.js, first 20 minutes. Start from greybox/layout.js, which already passes every check, and turn it into this map: Lantern Row (0 m) with Nine Tails Noodles, Tea Gardens (1.05 m) with the Tea House, Relay Station (0.5 m) with the Pixel Paw Arcade, Moon Market (1.45 m) with the Fish Hall, The Laundry (0.55 m) with the Laundromat, Kite Terrace (1.75 m) with the Kite Workshop. Room sizes and furniture scenes as in DESIGN 3.12. At least two ways out of every interior, windows to look and shoot through, corners, pillars and planters that break long sight lines, one warm spot per zone, three bells, six wanderer loops. About 330 props. Every kind at least 4 times. You may add scenes of your own in layout.scenes, for example an arcade row or a kite table. Finish with node tools/world.mjs check market and map market.
2. props.js, the heart of the game: players look at these from one metre away. Chunky, slightly fat shapes, bevels, one hand-made flaw each, clear silhouette, front to -z, exactly the size of KINDS within 4 cm, three clearly different colour versions. Ramen bowl with chopsticks and egg, iron teapot, courier cap, paper lantern with glow, bento box, waving lucky cat, comic stack, napa cabbage, chrome stool, bamboo basket, mop bucket, cat cushion, snake plant, traffic cone, rice sack, rain boots, floor fan, boombox, folding chair, fish crate with ice, blue drum, menu board, standing paper lamp, trash can, old television, air conditioner, umbrella stand, hand cart, folding table, slat bench, metal locker, fish cooler, bottle shelf, washing machine with a round door, cardboard bale, vending machine with lit front, noodle cart with awning, arcade cabinet, cleaning robot. Triangle limits per class are checked. Use the glow finish sparingly on props.
3. scene.js: architecture that matches the collision of the layout. Tiled wet roofs and gutters, timber and steel facades, corrugated shutters, striped awnings, paper screens lit from inside, strings of lanterns, neon tubes, cables, ducts, tanks, steam vents, stairs for the ramps, railings, bridges between the roofs. Real interiors: shelves on the walls, tiled or wooden floors, ceiling beams, lamps, posters, a kitchen behind the noodle counter. Outside the map towers with lit windows fading into plum haze. Split by zone, at most 150,000 triangles. Fixtures `counter` and `ledge`, shutters and the bells as moving parts.
4. look.js: night plum, warm pools at doors, cyan and pink neon, rain, wet ground with mirror, a cooler and darker Last Tail, a blackout for the Dark event. layout.lamps place the light: 20 to 40 lamps with honest colours, some flickering. look.effects draws the signs with lettering and pictures from one canvas atlas (fixed scenery only), steam and tube flicker.
5. theme.js: skin neon, UI colours of DESIGN 7.1, song nightmarket, ambience (rain, neon, crowd, steam, robots) placed in the map.

TOOLS without a browser: world.mjs check, map, props (contact sheet), see (a picture inside the furnished world). Read the pictures and compare them with commercial games. For real pictures: node tools/shot.mjs market --view plain --set '{"world":"market","role":"patrol","x":0,"z":6,"yaw":0}' --more '[...]', later without --view plain.

DONE WHEN: check market ends with OK and no kind is grey, a test in test/unit/market-*.test.mjs builds all props and the scene in both details without broken numbers and holds the triangle limits, and you have read pictures of every interior from the height of a cat (0.5 m) and of the Patrol camera (1.25 m), of every zone from outside, and of all 39 props in three colours, and would put them on a store page.

#### village: World 2: Stonebell Village, painted mountain village

Files: `src/worlds/village/**`, `art/village/**`, `test/unit/village-*.test.mjs`

You build the second world completely: map, six furnished interiors, 39 pieces of furniture, architecture, nature, light and mood. It is a terraced mountain village at golden hour in the painted look of Katun 3D, Odbrana and Posljednji Junak. It is also the front page of its own listing, Rooftails: Stonebell Village, so it has to stand on its own.

READ: docs/PLAN.md (6 Look, 7 Theme, 8 Worlds, 10), src/core/types.js (Layout, Kit), src/core/vignettes.js, src/kit/mesh.js, src/worlds/pack.js, src/worlds/greybox/* as the worked example, DESIGN 3.12 and 7.1, the table KINDS in src/core/tables.js, CODEMAP 9 (reference looks and where their builders are). LOOK AT: S/ref/games/screenshots/katun-3d.jpg, odbrana-3d.jpg, posljednji-junak-3d.jpg, and the contact sheets S/work/rooftails/katun-props.jpg, junak-props.jpg. Builders to learn from in S/work/rooftails/katun-3d.beauty.js: lantern 27395, barrel 27442, fence 27581, window with flowers 27692, house 27733, haystack 27998, well 28050 (MIT, (c) 2026 Stevan Bogosavljevic: name it on top of your file and report the credit row). Write your own versions with MeshBuilder, their houses are shells without rooms.

DELIVER in src/worlds/village/: layout.js, props.js (39 builders), scene.js, look.js, theme.js, shapes.js for helpers, index.js with definePack. No three.js outside look.js.

ORDER OF WORK
1. layout.js, first 20 minutes. Start from greybox/layout.js, which already passes every check, and give it a character clearly different from the market: Well Square (0 m) with the tavern The Grumpy Goat, Orchard Terrace (1.1 m) with the Farmhouse Kitchen, Sheepfold (0.5 m) with the Hay Barn, Bell Hill (1.6 m) with the Bell Keeper's Room, Mill Stream (0.3 m) with The Old Mill, Dairy Hut (1.8 m) with the Cheese Cellar. Room sizes and furniture scenes as in DESIGN 3.12. Terraces with dry stone walls and ramps, a stream with bridges (falling in puts you back), curved paths, trees, rocks and fences that break sight lines. At least two ways out of every interior, windows to look and shoot through, one warm spot per zone (hearth, oven, stove), three bells, six sheep loops. About 330 props. Every kind at least 4 times. You may add scenes of your own in layout.scenes, for example a hay loft corner or a loom room. Finish with node tools/world.mjs check village and map village.
2. props.js, the heart of the game: players look at these from one metre away. Chunky, slightly fat shapes, bevels, carved and worn, one hand-made flaw each, clear silhouette, front to -z, exactly the size of KINDS within 4 cm, three clearly different colour versions. Wooden bowl with spoon, clay jug, straw hat, oil lantern with glow, bread loaf, carved goat, old books, green cabbage, milking stool, wicker basket, wooden pail, sheepskin bed, geranium pot, straw beehive, flour sack, leather boots, butter churn, accordion, carved chair, apple crate, oak barrel, signpost, post lantern, milk can, spinning wheel, painted chest, broom barrel, wheelbarrow, farm table, log bench, tall cupboard, stone trough, cheese rack, wood stove with fire inside, hay bale, painted wardrobe, hay cart, loom, sheep. Triangle limits per class are checked.
3. scene.js: architecture and nature that match the collision of the layout. Stone and timber houses with red tile and slate roofs you can walk into, real interiors with beams, hearth, shelves, rugs, hanging herbs and pans, a bell tower as landmark, a mill with a turning wheel, well, orchard, sheep pens, dry stone walls, wooden fences, stairs for the ramps, flagstones and worn paths, grass tufts and flowers, pines and boulders at the edge, painted mountains in haze behind. Split by zone, at most 150,000 triangles, dense at cat height and simple far away. Fixtures `counter` and `ledge`, gates as shutters, bells and mill wheel as moving parts.
4. look.js: low golden sun (elevation about 28), long soft shadows, teal sky, warm window glow, blue dusk in Last Tail, valley fog for the Dark event, pollen, look.water for the stream. 15 to 30 lamps in layout.lamps make the rooms warm. look.effects: chimney smoke, water glitter, swaying grass where the shared helpers do it better than the kit (createScatter, makeGrass).
5. theme.js: skin parchment, UI colours of DESIGN 7.1, song village, ambience (birds, stream, wind, sheep, cowbell, mill, fire) placed in the map.

TOOLS without a browser: world.mjs check, map, props (contact sheet), see (a picture inside the furnished world). Read the pictures and compare them with the references. For real pictures: node tools/shot.mjs village --view plain --set '{"world":"village","role":"patrol","x":0,"z":6,"yaw":0}' --more '[...]', later without --view plain.

DONE WHEN: check village ends with OK and no kind is grey, a test in test/unit/village-*.test.mjs builds all props and the scene in both details without broken numbers and holds the triangle limits, and you have read pictures of every interior from the height of a cat (0.5 m) and of the Patrol camera (1.25 m), of every zone from outside, and of all 39 props in three colours, and would put them on a store page.

#### ui: HUD, lobby, screens, controls, onboarding, sound and music

Files: `src/ui/**`, `src/audio/**`, `src/strings.js`, `art/package/**`, `test/unit/ui-*.test.mjs`

You own everything a player reads, presses and hears. Goal: a newcomer on a phone understands the game within 60 seconds, and the screen stays calm enough that furniture is what you look at.

READ: docs/PLAN.md (4.8, 7, 10), src/core/types.js (Frame and Controls), EVENTS in src/core/wire.js, DESIGN 5, 6, 7.4, 7.5 and 9 (progression), shared/docs/stage.md, input.md, audio.md, shared/lobby.js, shared/example/src/main.js.

INTERFACES, keep them: createUI(root, { game, net, client, view, sound, worlds, playable, defaultWorld }) returns { controls(dt), update(frame), loading(share, label), ready(key), viewport(view), focus(active), dispose() }. createSound({ game, worlds }) returns { update(frame), ui(name), focus(active), enabled(on), volumes({ music, sfx }), dispose() }. You read only the Frame, tables.js and the world's theme, and decide no rules. Rows with ready: false are never shown: use offered(rows). A selector with one value is not drawn.

BUILD IN THIS ORDER
1. First 25 minutes: title, lobby and results through shared/stage.js with the skin and variables of the world's theme (market neon, village parchment, changing when the host changes the world), a complete HUD in simple form, and all controls. Solo title over the live yard: Play now, Play with friends (game.openRoom()), How to play. The lobby is a panel at the edge, the yard behind it stays playable. Host picks world, mode, bots, level, more rules. START is unmistakable.
2. Controls, DESIGN 6: mouse with pointer lock, WASD, Shift, Space, F, Q, E, wheel, T, C, X, G, R, V, gamepad, and touch in portrait and landscape: main button 76 px, others 56 px, 10 px apart, inside the ONVO insets. The main button carries the name of its target ('BECOME stool'). LOCK: tap to lock, slide sideways to turn. FIRE keeps aiming while held. Hold TAUNT or SAY for a wheel. In the yard the second button is SQUIRT (controls.stomp). Buttons appear only when me.tools says show, a newcomer's first round shows Become, Lock and Jump only. Mirrored layout for left-handers.
3. HUD, coral for hiders, yellow for the Patrol, pale blue for ghosts, each with its own shape: clock and tails left, Dry bar with drops, Nerve bar, tank and reload ring at the crosshair, tools with cooldown and charges, paws 'Odd, Okay, Good, Perfect' under your prop with the tip, eye icon and vignette when watched, closing ring for HOP, ghost energy, arcs at the screen edge for whistles within hearing (20 degrees exact, only for real sounds), feed with DESIGN's jokes, names above friends for hiders and ghosts, speech bubbles, hit mark, pops for points and Nerve. The Patrol never sees anything that separates a cat from furniture.
4. Screens: role card with one line and, when ready, perk, blaster and gadget choice with the last one preselected, Case the Place line, Last Tail banner, Reveal captions with skip, round results with grudge line and 'Next round: you hunt', podium with awards, Again, Again in the other world, Lobby. Loading game: five stools, one blinks, tap it. Overlays for reconnecting and host away. Settings: shake and flashes, sensitivity, invert, field of view, left-handed, music, effects, sound arcs.
5. Onboarding, DESIGN 5: one prompt at a time, at most six words, on the thing it talks about, each at most twice in a lifetime.
6. Profile in game.storage key `profile`: existing players have { wins, rounds, coat }, these keys stay valid. Levels with levelOf, looks from LOOK_LISTS with a small Looks screen, awards count, seen tips, options. One write after a round. Legacy behaviour with revisions: legacy/src/profile.js. Send looks and taunt through client.setLooks and client.setTaunt. Room collection `coats` holds the eight look numbers.
7. Sound with shared/audio.js, honouring ONVO's sound switch. Every event of EVENTS has a sound at its place. Your own recipes: 6 meows, 4 yowls, purr, laugh, water thwips by blaster, blob splash, wet burp, pump reload, empty click, scuff and knock by KINDS sound material, furniture clatter, late squeak, poof, the eight taunts (opera meow and snoring deserve love), breath of a ghost, bell. Paws and steps come from the speed of movers and actors and are heard only within KINDS[kind].hear or CATS hear, half when walking, nothing when locked. Never play a sound the player should not hear, never leave one out. Heartbeat when watched. Song from theme.music with intensity 0.15 lobby, 0.3 hide, 0.45 rising to 0.7 hunt, 0.95 Last Tail, 0.3 results. Ambience from theme.ambience, muffled inside rooms.

TOOLS: node tools/shot.mjs ui --view plain --ui --size phone --set '{"world":"greybox","role":"hider"}' --more '[{"set":{"phase":"podium"}}]' shows every role and phase with the pretend match. Take several pictures per run, sizes phone, landscape, small, desktop. If a sound needs a check, renderOffline of audio.js gives samples in Node or the page.

TESTS: ui-*.test.mjs for the profile upgrade, levels, wheel and lock-slide mapping, event to sound table complete against EVENTS, every string filled.

DONE WHEN: every phase and role is readable in pictures at 390x780, 780x390, 320x568 and 1280x720 that you have read, nothing overlaps ONVO's bar or the crosshair, all controls work by touch and keyboard, every event has a sound, and all sentences live in src/strings.js.

### Integration

State today: skeleton with stand-ins for every package. Both listings build, 13 contract tests pass, and a real two-player room starts (host and guest live, lobby shared, no warnings). PLAN section 13 is the checklist.

1. CLEAN: remove the prototype from the root, copies are in legacy/: src/{cat,city,controls,district,index,ink,interface,match,network,profile,render,rounds,routes,rules,sound,view}.js, src/hud.css and the old test/*.mjs files (keep test/unit and test/notell.mjs). legacy/ stays, it is not shipped. Note: /tmp/rooftails belongs to other people, never touch it.

2. WIRE: src/main.js already connects createRules, createClient, createQa, createView, createUI and createSound. Check that the packages kept their signatures, that net callbacks arriving before client.bind are harmless, and that view.project, view.settings, sound.ui, client.setLooks and client.setTaunt are really used. Apply the contract wishes from the builders' reports. Add credit rows to art/CREDITS.md (Katun builder and shaders MIT, fonts if any).

3. VERIFY IN THIS ORDER: npm test. npm run check (market and village both end with OK, no grey kind). npm run build (dist and dist-village). One solo page through a whole Classic match. Then two and three players.

4. GO THROUGH line by line in the running game: PLAN 4.8 (each HUD element shows the right Frame field), EVENTS in src/core/wire.js (each has a picture AND a sound), PLAN 4.4 (own movement without rubber-banding, own water at once, verdict afterwards), PLAN 4.6 (the Patrol gets no hiders while they hide, no crew, nothing public names the owner of a mover). Rows of tables.js with ready: true must work, everything else must be invisible.

5. SEAMS THAT WILL BREAK FIRST: world change in the lobby rebuilds view, collision and theme on every device; round change happens behind the role card without a long hitch; shutters and closed zones agree between collision and picture; what the kit draws matches the collision (walk through every door, along every counter, over every ramp in both worlds); props displaced by swat or ghosts look the same for everybody; the reveal camera returns control; the podium stands on free ground; touch buttons in the yard, hunt and ghost phase; pointer lock is released in menus.

6. TESTS: node test/notell.mjs in both worlds. tools/balance.mjs once. Write test/online.mjs after PLAN section 11: three pages, 45 ms, about 60 s, using __qa.phase, place and dry: lobby with world change, become and lock with real keys, backfire, soak, catch, ghost twitch, drop and return, Make host in the hunt, Reveal, results, podium, rematch, lab.assertClean(). A second run opens rooftails-village and checks that it starts in the village.

7. BUDGETS: view.stats() in the densest spot of each world on high and low (PLAN 10). The lab's own counter does not see BatchedMesh.

8. PRESENT: art/cover.jpg (market, Patrol cat aims at a barrel while a chair tiptoes away behind him) and art/cover-village.jpg (same joke at golden hour with a hay bale and sheep), 1600x900 from the real game. README.md with modes, controls, architecture, tests, credits. Check both manifests.

If time runs out cut in this order: Long Drop, Herd, Umbrella, Night Shift, Pack Hunt, riders on running carriers. Never cut either world, interiors, bots, backfire, Stomp, ghosts or the Reveal.

### Risks

- Core is the largest package and everything waits for it. The feed and stand-ins let the others finish without it, but if Classic is not running after 25 minutes, 'Should' items must be dropped at once.
- Something gives hiders away: shading, shadow, detail switch, sound, a delayed event or a HUD hint. One draw path, the pixel test and the search through public traffic must stay green after every change.
- Balance is calculated on paper, not measured. tools/balance.mjs with bots shows trends only, people behave differently. Whistles, hunt length and backfire price are the first things to turn.
- Picture and collision of a world drift apart, because the kit draws what the layout describes. Walking through every door and along every counter in both worlds is part of the integration.
- Frame rate on real phones cannot be measured here, there is no GPU. Draw calls and triangles are checked instead, and automatic quality has to do the rest.
- At 12 seats guests send about 9 inputs per second and see others 200 to 300 ms late. Moving targets may feel unfair without the 350 ms rewind and instant own water.
- Browser slots and CPU are shared by many teams (load about 60 today), a single picture run took 90 to 110 s. Teams must test in Node first.
- The feed uses the real movement and collision code but invents events. A HUD or effect that works with the feed can still meet different timing in a real room.
- After a host reload the owners of movers come back only through the guests' private views. Movers nobody claims become the host's, a bot's or decoys.
- Building a round (furniture about 50 to 100 ms, light field, matrices) can cause a hitch on phones if it is not spread behind the role card.
- Modified clients can read all positions, because snapshots reach every seat. They cannot tell a player from a decoy. Accepted for games among friends.
- Two builders write similar helper shapes for the two worlds. Accepted, so that they never wait for each other.

### Acceptance checks

- [ ] npm test passes, npm run check ends with OK for market and village, npm run build creates dist and dist-village without problems, each package below 20 MB.
- [ ] Solo: from the title a person starts a Classic match against bots with one tap and plays role card, hide, hunt, Reveal, results, podium and rematch without help and without a page error.
- [ ] Room: host creates it, two guests join by invite, all three run around, transform and squirt in the yard before the start.
- [ ] The host switches between Lantern Market and Stonebell Village in the lobby and every player sees the new world. The listing rooftails-village starts in the village.
- [ ] A hider becomes a prop he looks at within 3.5 m, turns it, locks it, and stands on every other screen exactly where he placed it (within 5 cm).
- [ ] While hiders hide, the Patrol's screen and Frame contain no hider and no disguised prop.
- [ ] A locked cat and an innocent prop of the same kind in the same place give identical pixels (test/notell.mjs).
- [ ] Shooting an innocent prop splashes the shooter, lowers his Dry, costs points and appears in the feed with name and prop.
- [ ] Hitting a disguised cat makes it meow and bolt. When its Dry is empty the disguise bursts, the feed names both players, and the caught player haunts within 2 seconds.
- [ ] A Stomp makes all loose props in 5 m hop. A hider who presses Jump in time hops with them, one who misses hops visibly later with a squeak.
- [ ] A ghost twitches an innocent prop, and if the Patrol shoots it within 3 s the ghost scores.
- [ ] With one hider left, Last Tail starts with his name, a lit bell and changed light and music. Holding the bell for 1.5 s wins the round.
- [ ] The Reveal visits hiding places with sentences such as 'Bo walked past 6 times.' using true numbers.
- [ ] Every person hunts at least once in a default match, and the results say who hunts next.
- [ ] A player who joins during the hunt is playing as a hider or ghost within 5 seconds after loading.
- [ ] A guest who drops for 3 seconds returns with the same role, disguise and score. Make host during a hunt continues with the same clock, props and scores.
- [ ] 12 seats with bots play a full match in fake-room at 120 ms latency and 5 percent loss without net warnings, snapshots below 1,700 bytes, checkpoints below 7,900 bytes.
- [ ] No public message (snapshot, shared, events, checkpoint) says which disguised prop belongs to which player.
- [ ] Every zone of both worlds has a furnished room with at least two ways out, each world shows 260 or more props and all 39 kinds, none of them a grey stand-in.
- [ ] The whole game can be played with two thumbs at 390x780 and 780x390. No control lies under ONVO's bar, no text is cut at 320x568.
- [ ] In the densest spot of each world the view reports at most 240 draw calls and 500,000 triangles on high, 130 and 150,000 on low.
- [ ] Nothing in the interface is unfinished: every mode, blaster, gadget and perk that can be chosen works.
- [ ] Bot matches: the Patrol wins between 40 and 60 percent of rounds at 4, 6, 8 and 12 seats over 200 rounds each.
