# Handoff: Odbrana

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 8 pass, 0 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs odbrana-3d`): FAILED with page errors, first one: `player 0: TypeError: s.mount is not a function`.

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

Two mountain villages, one river, an army of straw men. Build painterly 3D towers, send your own straw over the bridge, steal the neighbours' sheep, put goats on their roofs and bond your towers with a friend's. Feud from 1 v 1 to 4 v 4 (bots always fill the places), or hold the 48 maps of the original campaign together.

Strategy: Keep the renderer, rebuild the rules. The original procedural three.js view was split by script into ES modules in src/view/engine, with 20 small patches for a second gate, a movable river, a flipped camera and eight heroes. The rules were ported to an exact-arithmetic simulation with sides, players and owners in src/sim. Road, wave and original building-site data of all 48 campaign maps match the original (0 differences in a comparison script). The original sounds, music track and fonts are copied from the offline library at build time. Everything runs as deterministic lockstep: only commands and a small 45-byte fence travel, and bots think inside the simulation.

Format: html, seats: 8. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/odbrana-3d.json`.

### Work packages

#### rules: Core rules, keyframe codec and rule tests

Files: `src/sim/data.js`, `src/sim/maps.js`, `src/sim/math.js`, `src/sim/path.js`, `src/sim/battle.js`, `src/sim/friends.js`, `src/sim/straw.js`, `src/sim/forts.js`, `src/sim/heroes.js`, `src/sim/sheep.js`, `src/sim/pranks.js`, `src/sim/barn.js`, `src/sim/bonds.js`, `src/sim/codec.js`, `src/sim/awards.js`, `test/sim*.test.mjs`

You own the rules of Odbrana. Folder: /home/games/online/games/odbrana-3d. Read BRIEF.md, docs/PLAN.md (sections 1 to 4 and 9), then docs/DESIGN.md 2.3 to 2.8 and 3.2 to 3.8 for numbers. PLAN wins over DESIGN.

WHAT EXISTS. A complete first version of every rule file, running: Feud and Campaign battles of bots play to the end, a battle restored from a keyframe stays identical (test/sim.test.mjs, 5 tests green), keyframes are at most 4184 characters over whole 4 v 4 battles, one step costs about 0.33 ms CPU with 8 bots. It was written fast and only bots have exercised it, so treat every rule as unverified until you have a test for it.

YOUR JOB, in this order
1. Go through the rules one by one against PLAN and DESIGN, fix them, and write one short test per rule: prices with own trade (20% cheaper) and Bogdan's perk, refunds 100% before wave 1 and 70% later, upgrade paid by a friend, forks, drill ranks, targeting, rally range, gate bells at 12/8/4 hearts, tribute, Barn from-wave and full yard, Last Sale half price, underdog gold, purses, sheep grab/steal/deliver/drop/throw/catch, wave pay per sheep, Shove on straw, rivals, friends and into the river, waking a friend, thrown home, Last Light, tie and Golden Ram, stars, campaign waves, early call vote, all six bosses, weather.
2. Known gaps to close: Jela's gate healing in a Feud must stop after five uses per battle. Stana's pot must really raise the maximum health by 60% for 10 s and shrink back. The same side must not be hit by the same prank card twice within 20 s (draw again, deterministic). The peddler of wave 7 who drops 3 purses of 40 gold in the Commons is missing. Campaign: enemies must ignore a hero in sheep costume, his next Shove goes three times as far. Decoys must burst into 4 Runners also when they reach the gate or are shoved to death, and never count hearts. Check that nobody can stand in the river, leave the map or get stuck behind it, and that heroes cross only on bridges and stones (anywhere on First Snow).
3. Fuzz test: random valid and invalid commands from all slots (also wrong pads, dead heroes, negative or huge numbers) for some minutes of battle. Nothing may throw, no value may become NaN, a twin restored from every keyframe must stay identical. Everything step() reads has to be in codec.js.
4. Should items, once the above is green: flock in the Campaign (one Rider per wave from wave 2 grabs a sheep and gallops back, losing none = Flock medal in result), Night Watch gifts after waves 3, 6, 9, 12, vows, toys on the stones, Tax Collector and Sheep Costume polish.
5. awards.js: one award per person first, funny and true, never the same title twice, headline names the margin.
6. Speed: avoid new arrays, closures and sorts in every step (the garbage collector is the largest item in the profile). Goal 0.3 ms average with 8 bots, 3 ms worst.

INTERFACES TO HONOUR. Keep all exported names and signatures: Battle (fields in PLAN 3), command(slot, op, a, b, c) with the ops of src/protocol.js, take(), emit(kind, p, value, more) with the kinds of EVENTS, price/blocked/reach/reachOf/refund/levelCap/power/tempo (forts.js), barnPrice/barnBlocked(b, slot, item), bondBlocked(b, slot, p, q), skillWait/shoveWait, pack/load/keyframe/restore, loadMap(cfg), awards/headline/table. Unit objects keep their identity by id, the view stores data per object. New events or ops: ask package online through S/swarm/issues/odbrana-3d-<topic>.md, additive only. src/sim/balance.js (side sizes, co-op factors, Feud waves, health, pay) belongs to package online.

DETERMINISM. Only + - * /, Math.sqrt/min/max/floor/round/abs/imul/sign. No other Math function, no **, no Date, no Math.random. Every sort ends with a tie-break by id or index. The test greps for this.

DONE when: node --test test/sim*.test.mjs is green in under 60 s in total (split files), every must rule in PLAN 1 has a test, keyframes stay under 5200 characters in 4 v 4, node build.mjs is green, and you report which rules you did not get to.

#### online: Lockstep room, bots, balance and network tests

Files: `src/protocol.js`, `src/net/**`, `src/bots/**`, `src/sim/balance.js`, `test/net*.test.mjs`, `test/bots*.test.mjs`, `test/online.mjs`, `dev/balance.mjs`

You own everything between the players: room, lockstep, bots and balance. Folder: /home/games/online/games/odbrana-3d. Read BRIEF.md, docs/PLAN.md (all, section 4 is your contract), /home/games/online/shared/docs/net.md, testkit/README.md, and docs/DESIGN.md 3.2, 3.4, 3.8, 4, 8.

WHAT EXISTS. src/net/match.js (createNet with 60 ticks, lobby, host, guest, drop-in, step-out, checkpoint, restore, results), src/net/lockstep.js (rows, fences, clock, keyframes, sync), src/net/lobby.js (options, buildConfig), src/net/demo.js, src/protocol.js, a plain placeholder bot in src/bots/bots.js. test/net.test.mjs (two people, 60 ms latency) is green.

FIRST TASK. test/online.mjs passed once in the real ONVO player (equal checksums at tick 1200), then four runs failed: worker start-up timeout, two 20 s timeouts while opening the room, and the 110 s lab limit, at a machine load of about 72. The cause is NOT known. Find out whether the game contributes (long blocking work at start, too much work per frame) or only the load, using the time marks the script prints. Do not simply raise limits and call it solved.

YOUR JOB
1. Harden the room in fake-room tests, all ending with equal checksums on every device and room.assertClean(): 2, 4 and 8 people, latency 60 to 150 ms with jitter, 5% loss, late join in the middle of a wave, leave (bot takes over) and return, connection drop of a guest and of the host, host reload from the checkpoint, Make host (room.transfer), guest with a hidden tab for 60 s, a guest whose state was damaged on purpose (must resync by itself), rubbish and flooding commands, auto sent by a player (must be refused), rematch, change of mode, practice alone. Checkpoint always under 7.9 KB, print the largest.
2. Guest clock: in the real test the guest was 28 ticks behind its own limit. Aim for a steady reserve of 4 to 9 ticks, no visible stutter, no stall when a row packet arrives after its fence. Never run more than about 8 ms of catch-up per picture frame except behind an overlay. Host commands feel instant (LEAD is 6 ticks).
3. Lobby logic: Auto size (2 v 2 up to four people, 3 v 3 to six, 4 v 4 to eight), Together against bots, more than four people, all heroes different, missing trades filled by bots, Surprise map without repeating the last one, tally per room, highest unlocked campaign map of all people (match.progress).
4. Bots worth playing against and with, exactly as DESIGN 4: three levels, three temperaments, delays, readable mistakes, speech bubbles (b.emit('say', slot.unit, index, { slot }) 1.5 s before they act, texts in BOT_LINES). They defend, upgrade, pick forks, bond, cheer together with people, steal and guard sheep, shove, use abilities, powers and pranks sensibly, buy straw with a plan, wake friends, call campaign waves. Only b.command(slot.index, ...), exact math (PLAN 3) and slot.brain (8 integers 0..65535), nothing else survives a keyframe. At most 2 commands per second and bot, thinking under 0.1 ms per step on average.
5. Balance with dev/balance.mjs (many bot battles, parts of about a minute, prints a table). Today normal bots end Feuds with 20 hearts left on both sides, decided by one sheep: straw must hurt. Goals for normal bots: each side loses 4 to 14 hearts in a Full Feud on every map and size, the gate falls before the last bell in 5 to 20% of battles, the lead changes at least once in half of them, sides win 45 to 55% on mirrored maps, no hero wins more than 58%, Campaign map 1 is won with 3 stars by a beginner and maps 30+ are hard, sizes 1 to 4 feel the same. Change numbers only in src/sim/balance.js. Other numbers: write a proposal to S/swarm/issues/odbrana-3d-balance.md.
6. test/online.mjs, about a minute: desktop host and phone guest, start, build, grab a sheep, buy straw, play a prank, guest reload, equal checksums, no page errors.

INTERFACES. Members of match, demoBattle and Lockstep in PLAN 2 stay as they are. protocol.js is the contract of all packages: additive changes only, new entries at the end of OPS. Answer requests in S/swarm/issues/odbrana-3d-*.md.

DONE when all listed fake-room tests are green in Node (split into files under a minute each), the balance table with real numbers is printed by the script and quoted in your report, bots finish battles on all 6 Feud maps and at least 12 campaign maps, and you state plainly how many times test/online.mjs ran and passed.

#### world: Valley, villages, camera, light and performance

Files: `src/view/board.js`, `src/view/village.js`, `src/view/world/**`, `src/view/engine/core.js`, `src/view/engine/props.js`, `src/view/engine/camera.js`, `src/view/engine/land.js`, `src/view/engine/tables.js`, `dev/shot.mjs`, `dev/preview.js`

You own the picture of the valley and its speed. Folder: /home/games/online/games/odbrana-3d. Read BRIEF.md, docs/PLAN.md (2, 3, 5 with the dictionary of the minified engine, 6), docs/DESIGN.md 2.1, 2.3, 3.3, 7.

WHAT EXISTS. src/view/engine is the original renderer split into modules. src/view/board.js opens a frame, paints land, roads, pads and range rings, handles camera, picking and the flip for the other side, then calls cast.draw(frame). node dev/shot.mjs --name x --map 0 --side 4 --skip 75 --size 1280x720,390x844 [--flip 1] [--mode campaign] [--zoom 1.8] writes pictures to out/ and prints draw calls and triangles. Look at out/first-1280x720.jpg first: it already looks good, protect that look.

YOUR JOB, in this order
1. Speed. Measured now: 693 draw calls and 1.44 M triangles on Two Bridges with 51 straw men, about 700 on the phone size. Budget: 260 calls and 900 k triangles on desktop, 140 calls and 350 k on phones, shadow passes included. Merge static scenery into a few tiles, put buildings into the static shadow map (redraw it only when a building changes) instead of the per-frame one, no scatter flowers and no per-frame shadow pass in the low picture. low = software GPU, phone or low ONVO graphics. Wire board.graphics(choice) to the resolution budget. Painting a land blocked the page for 4 to 8 s on this overloaded machine: split it into steps of at most 30 ms behind the menus or the countdown, keep it when the next battle uses the same map, and never do it while the room is being joined. Survive a lost WebGL context.
2. Camera. Default view = my half plus the river, my village at the left in landscape and at the bottom in portrait (zoom about 1.45 upright, 1.2 wide), so that people are readable on a phone. One call shows the whole valley. Drag, wheel and pinch through board.look with soft limits, glide of 1.2 s from the Commons to my half when a battle starts, a move to the gate or the last sheep when it ends, small shake for Rockfall and gate bells, all off with reduced motion. Honour the covered insets of board.resize. Add board.home(), board.overview(on) and board.focus(p, zoom, ms).
3. Two villages people love. Upper: red, ram, square flags. Lower: teal, goat, swallow-tail flags. No crescent anywhere, the flags on the gates still show one. The right-hand gate stands edge-on and must be readable. Build with the same geometry builder: the Barn at village[side].barn with a yard whose fence shows heads of what waits (sides[i].future and .yard, a bed sheet over a Giant), the sheep pen at village[side].pen, stepping stones and the toy of the map at (740, 400), stalls on Market Day, water wheel in The Old Mill, boulders on Goat Rocks, ice on First Snow (field.frozen), lanterns on Lantern Night, villagers on the gate, one hides for every two hearts lost.
4. Light that tells the time in a Feud: golden morning, noon at 2:10, long shadows from 3:10, sunset at 4:30, dusk with lit lanterns in the last 30 s, blue night with fires after the last bell. Cheap: change uniforms, redraw the static shadow at most every few seconds. Weather per map as in the original. Campaign maps keep their original light.
5. Aiming: my free pads bright, others quiet, a ghost of the chosen building (select.variant), valid and invalid spots for Rockfall, Recruits, rally, Shove direction and bonds (select.order, select.aim).

INTERFACES. Members of createBoard and the types Frame and Select in board.js are used by main.js, ui and actors: add, never rename. Read the battle, never write it. cast.js and engine/{figures,units,towers,effects}.js belong to package actors.

DONE when the pictures of all 6 Feud maps (both sides, 1280x720 and 390x844) and of campaign maps 0, 14, 23, 33, 41, 46 are looked at by you and are beautiful, the budgets are met or the measured numbers are reported, picking a pad works after every flip and zoom (write a check that board.world(board.screen(p)) returns p within 2 units), and node build.mjs is green.

#### actors: Heroes, straw army, sheep, buildings, pranks and effects

Files: `src/view/cast.js`, `src/view/actors/**`, `src/view/engine/figures.js`, `src/view/engine/units.js`, `src/view/engine/towers.js`, `src/view/engine/effects.js`

You own everything that moves or fires in the valley. Folder: /home/games/online/games/odbrana-3d. Read BRIEF.md, docs/PLAN.md (3, 5 with the dictionary, 6), docs/DESIGN.md 3.4 to 3.7 and 7.

WHAT EXISTS. src/view/cast.js draws every unit with the original drawers (Wd for a unit, du.post for a building, y4 for effects), plus rough stand-ins for sheep, purses and pranks. Straw men still look like soldiers of the original with a crescent on their banner: that must go. Work with node dev/shot.mjs --zoom 2.2 --run "..." (the code gets battle, board, demo, so you can spawn or place what you want to see) and look at every picture.

HOW THINGS ARE DRAWN. Geometry is built once per key by a function that receives the builder, and drawn as instances: v.put('key', De(x, y, z, yaw), (g) => { g.rod(...); g.oval(...); }). Same key = same mesh. Colours per team therefore need one key per team, not per person. Use f.place(unit) for smooth positions, f.clock for time, f.low for the simple picture. Write new models as normal modules in src/view/actors/.

YOUR JOB, in this order
1. The straw army, funny and readable at 30 pixels: Pike (straw man with a pitchfork), Runner (thin, scarf flying), Bruiser (barrel belly, pot lid as a shield), Rider (hobby horse), Banner (crow flag), Giant (three times as high, pumpkin head), Decoy (hay bale with a hat, a crow on it, a trail of straw), the six campaign bosses as decorated Giants. Straw flies when they are hit, they burst into a puff with a hat rolling away. A purse shows on the back of a carrier.
2. Eight heroes with clear silhouettes: Vuk (red cap, moustache, sabre), Jela (teal scarf, water jug), Novak (indigo coat, tall hat), Milica (ochre dress, hawk), Stana (grandmother, ladle as long as she is), Mirko (grey moustache, gusle on the back), Bogdan (smith, leather apron, arms like barrels), Luka (shepherd boy, hat two sizes too big). Team colour on the coat, sash in SASHES[slot.place]. States from the unit: walking, fighting, sheep on the shoulders, flying in an arc (unit.air), swimming, dazed with stars, asleep with Zzz and a filling wake ring, singing, dancing in an Oro, big (Stana's pot), bees, as a sheep (own team still sees who it is), idle after 8 s.
3. Sheep that graze, look up, are carried, tumble through the air and trot home, and the Golden Ram. Goats on roofs that chew and bleat (base.goat, base.taps).
4. Buildings: the original models with team-coloured roofs and cloth, the owner's sash colour as a pennant, one more pennant per drill rank, scaffold and hammering for 0.9 s after base.born, then a squash and pop, cheer flags, a ring of dancers during an Oro, a string of pennants between bonded buildings, targets followed by the crew.
5. Pranks (battle.actors): Hay Cart, Wedding with drum and dancers, Tax Collector with ledger and bag, steaming pot, rams, boulder, landing crash. Abilities and powers of all heroes need a clear big effect. Fog and magpies over the side they hit.
6. Effects: dust, splash, boom, bell waves, coins that fly, hearts lost at the gate, purse sparkle. Health bars only after damage, numbers only for gold and big hits. Pool everything, no new arrays per frame.

BUDGET. All your things together: 110 draw calls and 450 k triangles on desktop with 90 straw men, 8 heroes, 28 buildings, and 60 calls and 160 k when f.low. Use the far figure (uT) earlier, one geometry per building key, contact shadows instead of the shadow pass in the low picture.

INTERFACES. createCast({ reduced }) -> { reset(battle), events(list, battle), draw(frame) } is called by board.js, the types Frame and Select are documented there. State fields: PLAN 3 and the JSDoc in src/sim/friends.js, straw.js, forts.js, sheep.js, pranks.js. Events: EVENTS in src/protocol.js. Read the battle, never write it. No crescents, no real nations, no guns on people.

DONE when you have looked at pictures of every unit, hero, state, building level with both forks and every prank at desktop and phone size, the counts from dev/shot.mjs are reported, and node build.mjs is green.

#### ui: HUD, screens, controls, hints, sound and progress

Files: `src/ui/**`, `src/audio/**`, `src/style.css`, `test/ui*.test.mjs`

You own what players touch, read and hear. Folder: /home/games/online/games/odbrana-3d. Read BRIEF.md, docs/PLAN.md (1, 2, 3, 7), docs/DESIGN.md 5, 6, 7 and 9, and /home/games/online/shared/docs/stage.md, input.md, audio.md.

WHAT EXISTS. src/ui/ui.js: title, lobby and results from the shared stage (skin parchment), plain text buttons for every command, taps on pads, sheep and ground. src/audio/sound.js: the 15 original sounds and the track. All commands already work, so you are designing, not wiring.

YOUR JOB, in this order
1. Battle HUD for a phone held upright first, then landscape phone, then desktop. Tap targets 44 px or more, nothing under the ONVO bar or the notch, thumbs at the bottom. Always visible: points of both villages with hearts and sheep small below, sun dial with wave and countdown, my gold and the pay of the next wave, hero button with ability and cooldown, Shove (becomes Throw while carrying), Prank with the Spite ring, Rockfall and Recruits, Barn. Everything else appears only when it is useful (table PLAN 7.2).
2. Build menu at the tapped pad: 8 buildings with picture, price and one line, own trade marked, unaffordable ones grey with the missing gold, reason from blocked(). Building menu: upgrade, the two forks with one sentence each, drill rank, target, rally, cheer, bond (then tap the partner, bondBlocked gives the reason), sell for the owner only. Barn panel: barnPrice and barnBlocked, what is already bought, what the neighbours sent at me, Last Sale. Friends: tap a name to give 25 gold, a hat request shows a coin button.
3. Response within 50 ms: sound and ring at the tap, then the state shows the result. match.act rejects with a short reason, show it once. Keys on desktop: 1 to 8 build, Q ability, Space Shove, E prank, B Barn, R Rockfall, T Recruits, Tab table, with labels on the buttons. Aim mode for Rockfall, Recruits, Bogdan and Stana: drag to aim on touch, second tap or Esc cancels.
4. First battle by hints on the thing itself, at most five words, one at a time, gone after one success, remembered in game.storage: build, one more, grab that sheep, send them some, do it (prank). After 12 idle seconds the best next step glows. No text wall.
5. Lobby over the living valley: heroes with trade, ability and perk, two villages with colours, options for the host, votes or a dot for the others, bots shown as places that will be filled. Campaign map picker with 9 chapters, stars, bosses and locks instead of a list of 48. Results: headline, points, awards with faces, table, tally of the room, Rematch as the largest button.
6. Moments: stolen sheep, delivered sheep, gate bell, Giant arrives, Last Sale, Last Light, Oro, bond, knocked out with the reason and seconds, prank played on us with its name. Feed for the rest. Speech bubbles of bots (event say) and shouts and pings of people (match.say, ui.say). Never more than one big message at a time.
7. Sound: a sound for every event in EVENTS that matters, volume by distance to my view, at most a few voices of the same kind, music cozy in the menus, the original track in battle, more drums in the last 30 s, village for the feast. ONVO's sound switch works.
8. Progress in game.storage (under 4 KB): campaign stars and unlocks (tell the room with match.progress), hints seen, favourite hero, renown with a few titles.

INTERFACES. createUi returns { stage, select, screen, menus(), frame(ms), events(list), say(slot, kind, value, x, y), cover(), viewport(view), focus(on), dispose() }, used by main.js. cover() returns the CSS pixels our HUD hides at each edge, keep it constant during a battle. Write only to ui.select (type Select in board.js) for highlights. Use the functions of src/sim for prices and reasons, never a second formula. board.pick, board.screen, board.world for the map, board.home and board.overview arrive from package world, call them with ?. .

KNOWN TRAPS of the shared stage: stage.toast without an icon throws, always pass one. stage.flow changes the screen by itself after practice or back, so read its return value every time. No localStorage, no external URLs, texts in English.

DONE when a stranger could play the first minute without explanation at 390x844 and 1280x720 (use one browser session for pictures of title, lobby, build menu, Barn, battle, results in both sizes and look at them), all commands of OPS except auto are reachable by touch and mouse, node --test test/ui*.test.mjs covers hint order and texts, and node build.mjs is green.

### Integration

You own src/main.js, build.mjs, onvo.json, package.json, README.md, art/ (cover.jpg 1600x900 of real gameplay, CREDITS.md).

Wire and check:
1. Baseline first: node build.mjs and node --test test/*.test.mjs green with all five packages together. Read every S/swarm/issues/odbrana-3d-*.md and settle open requests (new events, ops, numbers).
2. main.js already calls all interfaces in the right order (PLAN 2). Add what the packages report: the low picture into board.paint({ low }), graphics choice, camera home and overview buttons, bubbles of match.say and bot events over board.screen(unit), music mood from ui.screen and battle state, progress from storage to match.progress after joining.
3. ui.cover() plus ONVO insets reach board.resize once per change, not every frame. Rotate the phone during a battle.
4. Real room: test/online.mjs passed once in the skeleton and failed four times afterwards on start-up timeouts and the lab time limit at a machine load of about 72, cause not proven. Read what package online found. It has to pass repeatedly: desktop host and phone guest, build, sheep, Barn, prank, guest reload, equal checksums, no page errors. Then a late third player who takes a bot's place, Make host, host reload, rematch.
5. Performance with everything together: draw calls and triangles against PLAN 6, land painting never blocks joining, no growth of memory over three battles.
6. Look at pictures of title, lobby, first minute, a full wave, a prank, results on 1280x720 and 390x844 and fix overlaps between HUD and valley.
7. Credits: game code MIT (c) 2026 Stevan Bogosavljevic, Vollkorn and Source Sans OFL 1.1, three.js MIT, sounds and track from the original. Package under 8 MB.

### Risks

- The real-room test passed once at 05:21 (equal checksums on both devices) and then failed four times: worker start-up timeout, two 20 s timeouts while opening the room, and the 110 s lab limit. Load on the machine was about 72 on 12 cores. It is not proven that only the load is to blame.
- Performance: 693 draw calls and 1.44 M triangles measured on Two Bridges in 4 v 4, far above the phone budget of 140 and 350 k. Without the merging work phones will be slow.
- Painting a land took 4 to 8 s of blocking work on the overloaded machine. It must be split into steps.
- Lockstep breaks if any rule uses inexact math, iteration without a tie-break or state that is missing in the codec. Tests grep for functions and compare twins, and a guest with a wrong checksum resyncs by itself, but every new rule needs the same care. Equality was only tested between Chromium and Node on this machine, not on Safari or Firefox.
- Balance is not there yet: normal bots end most Feuds with full gates and one sheep of difference. Until package online has tuned it, battles lack danger.
- Rules were ported and written quickly. Only bots and five tests have exercised them, many details are unverified.
- Too many systems at once for a first-time player. The HUD must hide them until they are useful.
- Straw men, flags and gates still show the soldiers and the crescent of the original. This has to be replaced before anything is published.
- Five packages build from one folder at the same time. A half-saved file breaks the build of the others.
- Commands of guests become visible after the round trip plus about 100 ms. The interface has to answer the tap at once.

### Acceptance checks

- [ ] Two browsers in one room start a Feud from the lobby, each sees his own village at the left (landscape) or at the bottom (portrait), and both show the same buildings, points, wave and gold.
- [ ] After at least two keyframes (20 s) window.__qa.match.debug shows the same key and sum on every device, with latency 45 ms and jitter 20 ms.
- [ ] A tap on a free pad and a building appears on both devices, the gold falls by the price shown on the button.
- [ ] A tap on a loose sheep makes the hero fetch it and bring it home, the points of that village rise by 2 on both devices.
- [ ] Straw bought in the Barn marches on the neighbours' road with the next wave, and the buyer's wave pay is higher from then on.
- [ ] A prank card can be played when the ring is full and its effect is visible on the other device.
- [ ] Two buildings of different kinds at level II of two players can be bonded, a string of pennants appears and the gift works.
- [ ] A third player who opens the link during a battle takes the place of a bot within 5 s and can build at once.
- [ ] A guest who reloads the page is back in the same battle with the same state. When a player leaves, a bot continues his village.
- [ ] Make host during a battle: the battle continues on all devices with the same points.
- [ ] A Full Feud ends at 5:30 with headline, awards and table. Rematch starts a new battle without a reload.
- [ ] A campaign map can be played by one person alone and by two together, a held gate shows 1 to 3 stars.
- [ ] The build is under 8 MB, has a cover, and no page errors appear in a one-minute room test.
- [ ] On a 390x844 phone no button is smaller than 44 px, nothing lies under the ONVO bar, and heroes of both teams can be told apart.
- [ ] Draw calls stay under 260 on desktop and 140 in the low picture with 90 straw men on the map.
