# Handoff: Archery

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 97 pass, 7 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs archery`): inconclusive (the quick check timed out on the busy server, run it again).

Failing tests (unfinished work, not yet looked at):

- monkey business: two fakes that shoot nothing, a popped one leaves peels, peels are slippery
- swap at 160 ms: both pages and the host agree one second later
- the host agrees with the screen of the shooter: guest, 160 ms round trip, 20 ms jitter
- the host agrees with the screen of the shooter: guest, 220 ms round trip, 25 ms jitter
- the host agrees with the screen of the shooter: guest, 80 ms round trip
- the host agrees with the screen of the shooter: host
- whoever rolled in time on his own screen is not hit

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

Third person bow battles in a bright storybook castle. Every archer you hit bursts into hats: grab them, stack them on your head and run home with a wobbling tower that everybody can see and shoot. Hat Heist (1v1 to 4v4, rob the leaders), Showdown duels on a collapsing aqueduct, a King's Festival with target contest, last archer standing and king of the hill, eight heroes with their own special arrow and ultimate, bots fill every empty seat. Losers stay bald until the rematch.

Strategy: Keep the original look, rebuild the rules. A small headless simulation (borrowing the original's algorithms, new hats, heights, abilities and lag compensation) runs on the host through shared/net.js, with one code path for solo, host and guest. The original battle visuals (dressed characters, bows, castle arena, bow spirits, post and light) are ported as adapted modules on three 0.180 and baked offline to small GLB files, because at run time they cost 54k triangles per archer and seconds of building. Town, menus, chat, transports and saves of the original are dropped, menus and HUD come from shared/stage.js in the original's navy and gold style. A playable box version of the whole loop already runs in a real ONVO room, every package grows its part behind a fixed interface.

Format: html, seats: 8. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/archery.json`.

### Work packages

#### core: The bow: abilities, effects, camera, fair hits

Files: `src/config.js`, `src/protocol.js`, `src/types.js`, `src/data/heroes.js`, `src/data/hats.js`, `src/data/maps.js`, `src/data/stand.js`, `src/sim/**`, `src/net/**`, `src/view/camera.js`, `src/view/fx/**`, `test/protocol.test.mjs`, `test/kernel.test.mjs`, `test/room.test.mjs`, `test/fair.test.mjs`, `test/abilities.test.mjs`, `test/helpers.mjs`

GAME FOLDER G = /home/games/online/games/archery. S = /tmp/claude-0/s/473610495019/scratchpad. Original code, read-only: A = S/ref/games/games/archery.
READ FIRST, completely: S/swarm/BRIEF.md (binding: write only in G and S, no git writes, no publishing, no npm install, never kill processes by name), G/docs/PLAN.md, then this brief. DESIGN.md sections 2 (combat), 3 (heroes, specials, ultimates), 7 (camera, juice) and 10 (fair arrows) hold the details. Write ONLY the files of your package.

YOU OWN how the bow feels, from the press to the impact, and all sixteen hero abilities, rules and picture. The simulation, wire format, client and host glue exist, run and are tested. Extend them, do not rewrite them. All exports, EVENTS, ZONES, MOVERS, MODE_STATUS and ViewState are contracts four other people build against right now: you may add, never rename or remove.

WORK IN THIS ORDER, each point finished before the next.

1. ELEVEN MISSING ABILITIES in src/sim/abilities.js. Numbers are in src/data/heroes.js, card texts in DESIGN.md. gust, boom, bramble, ice, flare work and show the pattern (SPECIALS[id] = {hit, land}, ULTS[id] = {cast}, stepAbilities).
- swap: rival (15 damage) or mate trade places through warpArcher for both. Hits scenery: Hawk goes there, pushed out of walls with pushOut. Range 30. Never puts anyone inside a solid. A fall afterwards counts for Hawk (lastBy).
- rod: status crackle for 1.6 s and zone 'rod' (on: slot), then 35 damage to him, 18 to HIS mates within 3.5 m, each loses the top hat.
- magnet: 20 damage, pops 2 hats, every loose hat within 7 m is laid in one pile where it lands (popHats and scatter take a target point `to`).
- falcon: mover, 28 m/s, 60 m, first rival within 3 m of its path loses up to 3 hats (kept in mover.hats, hatError counts them) and 40 health, back to Fox in 1.6 s. An arrow that hits the bird makes it drop them.
- dragon: zone 'dragon' where the aim ray meets the ground, 1.1 s shadow, blast radius 4.5, 95 centre, 50 edge, survivors fly up at 12 m/s.
- sunbeam: zone 'beam', 0.8 s charging while she turns at most 20 degrees per second, then an instant ray of 60 m through walls and people, 80 body, 140 head, tested against what the shooter saw.
- monkey: two movers 'fake' for 8 s that walk about, wear his tower and shoot harmless arrows. A popped fake leaves three 'peel' movers for 10 s, stepping on one is ACT.SLIP for 0.8 s. Fallback if it takes too long: 3 s invisible (status hidden).
- hedge: zone 'hedge' plus the hook w.block: stops arrows of rivals, 300 health, 8 s, heals mates within 3 m by 12 per second. Does not stop feet.
- snowball: after 0.5 s a mover of radius 1.6 rolls 32 m at 14 m/s and carries everyone it touches (ACT.BALL, his own page follows the mover), bursts for 55 and pops 2 hats each. Mates free the victims by dealing 120 damage to it.
- cloud: zone 'cloud', 0.7 s warning, then 6 s, every 0.6 s a bolt of 24 (event blast, k 'bolt') on the rival with the most hats inside.
- rift: zone 'rift', 0.6 s spin-up, pulls at 5.5 m/s for 1.6 s, then 45 damage within 2.5 m. The pull is applied by each page to itself in groundOf (sim/move.js), otherwise people rubber-band.
Rules for all: ultimates that hurt an area show themselves at least 0.5 s before. No damage to mates. hatError(w) is 0 after every step. Protected, rolling and hidden archers are respected the way arrows do it.
test/abilities.test.mjs: one test per ability (does what the card says, friend and foe, hats add up) and fake-room tests at 160 ms round trip for swap, snowball and rift: the moved person's own body and the host differ by less than 0.5 m one second later.

2. EFFECTS in src/view/fx/** (now sticks and spheres). Keep createEffects(ctx) -> {update(view, dt), burst(kind, x, y, z, {color, n, size}), dispose}.
- Arrows: one instanced model with head, shaft and feathers for flying and stuck arrows, at most 48 stuck ones, start at ctx.bow(slot, out). Ribbon trail per hero colour (HERO[id].color), gold ribbon for golden releases.
- Bow spirits are the signature of the original: port war/dragon.js, war/flames.js, war/ultimate-vfx.js and the ribbon code of war/world.js from A/src, driven by view.events (shot, cast, blast) instead of the original's state. In the original the ground is x, y and height is z.
- Impacts by surface (stone, wood, grass), body, head, hat tower. Blasts per kind (gust, boom, dragon, bolt, rift, snowball). Every zone and mover marked 'drawn by core' in src/protocol.js, readable from 40 m, warnings clearly different from the active state, a team colour rim on patches. DODGED whiff, hat confetti, dust rings, feathers, splash, thrown tomatoes (event tomato flies with gravity CFG.GRAVITY, ends with splat).
- burst kinds for others: dust confetti sparkle splash feathers chips puff.
- Use shared/gfx.js (createParticles, createTrails). Budget: 15 draw calls and 250 particles on phones, 30 and 800 on desktop, no allocation per frame, everything pooled.

3. CAMERA in src/view/camera.js (now a plain shoulder view). Take the critically damped springs of A/src/war/camera.js and the cover handling of A/src/shared/follow.js, add the archer's height, values from the camera table in DESIGN.md section 7. Zoom while drawing, pull in at walls without popping, 4 s flight past both stands when a match begins, defeated: look at the one who got you (event defeat.by), heckler (me.out): seat map.seats[...] with free look, shake and punch, everything calm with settings.reducedMotion. `eye` must be the pose of the drawn frame, the aim depends on it.

4. SHOOTING FEEL in src/net/client.js and src/sim/pilot.js: sway of up to 1 degree after CFG.SWAY_AFTER at full draw. Aim help for controls.device 'touch' and 'gamepad' only: turning 45 % slower within 3 degrees of a visible rival, on release bend up to 1.2 degrees towards a visible body within 0.5 m, never the head, never through cover. Fill the counter lostNearHome (4 or more hats lost within 6 m of the own stand).

5. FAIRNESS. Extend test/fair.test.mjs with the checks 2, 3 and 4 of DESIGN.md section 11: hits on somebody who was 120 ms behind cover on his own screen: 0. Hits on somebody who rolled in time: at most 1 %. Accuracy as host and as guest: at most 5 points apart. Agreement now: 97, 96 and 97 % at 80, 160 and 220 ms round trip with a rewind of 400 ms, keep it at 95 % or better. Never raise a message rate, eight people already use 113 of 120 motion messages per second.

CHECK your work: node --test test/<file>, node build.mjs --as core, node tools/look.mjs S/work/archery/core/x.jpg --as core --mode heist --map sunCourt --run "__qa.world.archers[0].ult=100". Never build into dist/. Browser slots are scarce, test rules in Node. Never save a file that does not parse. Look at every picture you take.

DONE WHEN: all sixteen abilities work with a test and a picture each, no placeholder left, the five core test files pass, effects stay in budget (__qa.view.stats()), no page errors in test/online.mjs --as core.
FINAL MESSAGE: what exists, what you ran with results, what is missing or weak, and under 'Wiring' every change you need in someone else's file (file, place, exact change).

#### modes: Modes, bots, balance, results

Files: `src/modes/**`, `src/bots/**`, `src/data/modes.js`, `src/data/awards.js`, `test/heist.test.mjs`, `test/showdown.test.mjs`, `test/festival.test.mjs`, `test/bots.test.mjs`, `test/results.test.mjs`, `tools/matches.mjs`

GAME FOLDER G = /home/games/online/games/archery. S = /tmp/claude-0/s/473610495019/scratchpad.
READ FIRST, completely: S/swarm/BRIEF.md (binding: write only in G and S, no git writes, no publishing, no npm install, never kill processes by name), G/docs/PLAN.md, then this brief. DESIGN.md sections 2, 3 (modes, decrees, pickups), 4 (bots), 8 (joining), 9 (awards) hold rules and numbers. Write ONLY the files of your package.

YOU OWN whether a round is fun: goals, escalation, comebacks, climax, and bots that people enjoy beating. Nearly all your work runs in Node without a browser, so you can test hundreds of matches. The hooks of a mode are described at the head of src/modes/index.js, the public state of every mode is fixed in MODE_STATUS in src/protocol.js (HUD and pictures are being built against it: fill exactly these fields), the result in src/modes/results.js. State lives in w.m as plain JSON, because it goes into the checkpoint. No Math.random, Date, DOM or three.js: use w.rng and w.time. Useful functions of the simulation: PLAN.md section 4.

WORK IN THIS ORDER, each point finished before the next.

1. HAT HEIST COMPLETE (src/modes/heist.js, new decrees.js and pickups.js for all modes). Banking, robbing, clock and last call exist. Add: decrees at 1:00, 2:00, 3:00 from DECREES (seeded shuffle, no repeat, event decree 1 announced, 2 begins, 0 ends, status.dec): heads, moon, boom, ice through w.mods, crown: zone 'light' for 5 s, then a loose hat of kind golden, worth 5, which never expires. If the gap is 6 or more the next decree is the crown. Pies (+50 health, back after 18 s) and crates (a.lent = special of a random other hero, back after 25 s) as w.pickups with event take. Tie: overtime, next hat banked wins, crown falls, 60 s, then a royal draw. Option score 'defeats': one point per defeat, first to 20, stands closed. Chicken Rain only at the very end if time is left.

2. BOTS (src/bots/**). think(w, a, dt) -> Intent, the same hands as people. Now: a simple bot that walks, shoots and rolls sometimes. Build: a way graph per map computed once from map.solids (grid and A*, one path at a time per bot, on the Aqueduct never over the rim and away from shaking segments, drum pads as links), the five levels of BOT_LEVELS (notice, error, lead, head, pause, dodge, greed), auto level from the score, jobs once per second from mode.goals(w, a), the eight personalities (HERO[id].bot.style and range), specials in sensible situations, ultimates charged at 60 % speed and used within 6 s on the biggest visible group. Readable: the bow is up at least BOT_TELL seconds before a release, tips the hat after 25 % of defeats, greedy bots turn back for one more hat. Kind to people: at most two bots aim at the same person, none during his first 4 s, a hat within 5 m of a person is his for 3 s, bots in a team with people shoot 40 % less. They know only what a person could see, plus towers over walls. Bots choose heroes their side does not have yet and change if a person takes the same one. Cost: under 1 ms per step for eight.

3. SHOWDOWN (src/modes/showdown.js, new hecklers.js). Three hats per side on heads, stake 1,1,1,1,2,2,2,all, up to eight rounds, no return within a round (rules.respawn null), segments fall at 15, 25, 35 s with 2 s of shaking (event segment, w.cut), on Sun Court Arrow Rain as zone 'rain' (r at from, r2 at until, 15 damage per second outside), one hit wins from 45 s, draw at 60 s, losers start with a random crate arrow. Next round: freshField(w, {map}) from src/sim/world.js, then spawn everybody. Hecklers: archers with a.out sit at map.seats and act through mode.onAction: tomato every 2.5 s (event tomato with start and velocity, splat on impact, push 3 m/s, no damage), yell boo or cheer. lateJoin 'wait' while a round runs and no bot is free.

4. RESULTS (src/modes/results.js, src/data/awards.js): one award for everybody, rarest first, the losing side served first, no award twice. Hat debt: debt [{from, to, k}] by seat id, each loser's hat goes to a winner. Title and a short sub line that says why. Below 6 KB for eight people.

5. KING'S FESTIVAL (src/modes/festival.js), everybody for himself, filled to 6: three events in random order, then the finale, 4, 3, 2, 1 hats per place, 9 s podium between events, maps change with freshField. Target Fair on Fountain Square (rules plain, sameBow, no damage: straw 1, pigeon 2, goose 5 on the third hit and only the last shooter is paid, turnip -2, hitting a rival makes him drop 1 hat and dizzy for 0.6 s, then safe for 2.5 s; targets are w.movers at map.sockets, arrows must hit them: test the path of w.arrows against them in step). Last Hat Standing on the Aqueduct (three hats are three lives). King of the Keep on Sun Court (alone on map.hill a hat grows every 2 s, zone 'hill'). Royal Rumble (everybody wears his total, a defeat scatters the top 4, up to 20 hats, tallest at the bell wins the Festival).

6. WARM-UP (src/modes/warmup.js): mover 'dummy' with a cooking pot 8 m in front of a newcomer, any hit pops the pot as a hat, a practice stand 12 m away that takes hats, losers of the last match bald and winners wearing their hats (argument `last`), request reset.

7. RIVAL ROAD (src/modes/road.js): Showdown 1v1 on the Aqueduct against ROAD[i] with its level, twists as far as time allows. The number of the rival comes from the player's `wear.level`-like request data, ask the integrator under Wiring if you need a lobby option.

8. BALANCE with tools/matches.mjs (extend it: all modes, sizes 1 to 4, per hero defeats and banked hats, comebacks, end by target or clock). Start: 3v3 on Sun Court always ends on the clock with 0 to 13 hats a side, 49 defeats and only 15 banked hats per match, 1.3 robberies. Aim: about half the matches end before the bell, Blue wins 45 to 55 % over 200 matches per size, the team behind at 2:00 still wins 25 to 40 %, every hero within 20 % of the average, 3 or more robberies per match. Set HEIST.target from your own measurements.

TESTS in the five files of your list, about 30 s in total: every rule above once, hatError(w) === 0 during whole matches of every mode, no match gets stuck, save and load in the middle of a round gives the same status. The test 'every mode and map the lobby offers starts without an error' in test/room.test.mjs must pass after each new mode. Register modes in src/modes/index.js.
Pictures if needed: node tools/look.mjs S/work/archery/modes/x.jpg --as modes --mode showdown --map aqueduct. Never build into dist/. Never save a file that does not parse.

DONE WHEN: Hat Heist, Showdown and Festival run from start to result with bots only, with people and with late joiners, your tests pass, the balance numbers are in your final message.
FINAL MESSAGE: what exists, what you ran with results and numbers, what is missing or weak, and under 'Wiring' every change you need in someone else's file (file, place, exact change).

#### heroes: Heroes, animation, hats and wobbling towers

Files: `src/view/actors/**`, `src/data/portraits.js`, `tools/bake/**`, `art/export/heroes/**`, `art/files/heroes.mjs`

GAME FOLDER G = /home/games/online/games/archery. S = /tmp/claude-0/s/473610495019/scratchpad. Original, read-only: A = S/ref/games/games/archery.
READ FIRST, completely: S/swarm/BRIEF.md (binding: write only in G and S, no git writes, no publishing, no npm install, never kill processes by name), G/docs/PLAN.md, then this brief. CODEMAP.md sections 6 to 12 explain the original code, DESIGN.md section 7 (characters and hats, juice) and section 9 (hat table) the wishes. Write ONLY the files of your package.

YOU OWN what people look at all the time: the eight archers and the towers of hats on their heads. Interface, already used by src/view/index.js: createActors(ctx) -> { ready: Promise, update(view, dt), head(slot, out), bow(slot, out), dispose }. ctx and the ViewState are in src/types.js. The skeleton draws capsules and discs behind exactly this interface. Yaw 0 looks along +x, a model that faces +Z needs rotation.y = PI/2 - yaw.

WORK IN THIS ORDER, each point finished before the next.

1. HATS, the star of the game and free of any dependency. 25 models from code with vertex colours, at most 400 triangles each, drawn 25 % larger than life, instantly recognisable as silhouettes (list and order: HATS in src/data/hats.js, looks in the hat table of DESIGN.md section 9, 'golden' is the big crown). One draw call for all hats in the world plus one for their shadow (three's BatchedMesh or an equivalent), capacity 260. A thin rim or ribbon in the owner's colour: team colour in team modes, SLOT_COLORS by slot otherwise (view.rules.teams).
- Tower on a head: hat n sits at head height + (n + 0.5) x CFG.HAT.SIZE. One spring per archer (9 rad/s, damping 0.30) driven by his acceleration, lean at most 35 degrees, hat i of n is shifted by lean x (i / n)^1.6, so the top swings most and arrives last. Running sways, stopping whips, rolling spirals, landing and pickups squash. Purely local, nothing is sent.
- Flights: a loose hat with s 0 flies from the head of archer f to its place (0.6 s, spinning), event grab: from the floor to the head in 0.25 s, event bank: from the head to peg(i) of the stand (src/data/stand.js), event rob: from the peg to the head. view.loose, view.archers[].hats and view.stands are the truth, flights only connect them, never show a hat twice.
- Loose hats turn slowly under a soft light column visible from 40 m, blink with s 2. Hats of rivals look like loot, hats of your own side look different (a small heart or halo: save it).

2. BAKE THE EIGHT ARCHERS (tools/bake/**). At run time the original costs 54,000 triangles per archer, 15 MB of FBX and 3 s for dressing eight, so dress them once offline. A working harness that runs the original client on three 0.180 in the test browser and renders it correctly: S/work/archery/td/build-shot.mjs, entry.mjs, shot.mjs. The colleague's Node version: S/work/archery/lab/. In that page dress each hero of src/data/heroes.js (look: race, skin, outfit, bow, helmet off because hats go there) through cosmetics.applyLook, wait until everything is there, then write: one merged skinned mesh per hero (position, normal, uv, colour, skin, and the attributes the painted material needs), bow as its own small mesh with the string points, ONE shared skeleton, the clips idle, run, strafe, walk, roll, hit, defeat as sampled tracks, bind and grip offsets for the hands. Three detail levels, about 18,000, 8,000 and 3,000 triangles (gltf-transform simplify, Blender decimate through /home/games/online/testkit/blender.mjs if that looks bad). Skins as WebP 768. Output with meshopt into art/export/heroes/, together at most 3.2 MB. Port the painted material of A/src/cosmetics/fantasy.js.
Time box: 40 minutes. If it does not work by then, use the original code at run time: adapted copies in src/view/actors/original/, untouched files listed in art/files/heroes.mjs, one archer dressed per frame during loading. Same interface, and say so in your message.

3. ANIMATION. Two layers as in animateArcher (A/src/shared/characters.js): legs follow the real movement direction and speed (vx, vz are only set for the own archer, derive them from positions for the others) without sliding feet, the upper body draws and aims with yaw, pitch and draw (0..1), hands stay on bow and string, release snaps. From a.act and a.actTime: ROLL, VAULT, AIR and PAD (arms up, legs kicking), SLIP, FALL, BALL (legs out of a snowball). From a.flags: ROOTED, SLOWED, DIZZY, CRACKLE, TIPPING (lifts the top hat), SAFE shimmer, REVEALED outline through walls, HIDDEN, AWAY. teeter at the rim. White flash and squash on event hit, body and confetti on defeat, looks up while banking. Rim light in team colour. Far archers animate at half rate, eight archers under 4 ms on a slow machine.

4. THEN: second and third looks (skin + 2, skin + 4), fake Hawks (movers of kind 'fake', drawn like archer `by`), portraits (face 256, body 512 x 768, transparent WebP) and one sheet of hat icons rendered from your models, registered in src/data/portraits.js so that menus use them, victory toss and bald sulk poses.

BUDGET for all of yours, shadows included: 35 draw calls and 110,000 triangles on phones, 60 and 350,000 on desktop, with 8 archers and 12 hats each. Phones cast real shadows only for the own archer, the rest get round contact shadows.
CHECK: node tools/look.mjs S/work/archery/heroes/x.jpg --as heroes --mode heist --hats 9 [--view phone] and your own test page through /home/games/online/testkit/browser.mjs showing all eight heroes in front, side and draw pose and all hats in a grid. Browser slots are scarce and heavy frames take up to 30 s in software: put several views into one run, look at every picture. Never build into dist/. Never save a file that does not parse.

DONE WHEN: a stranger looking at a screenshot takes it for a store page, no hat ever floats, doubles or vanishes, stats() is in budget, no page errors, download of your folder at most 3.5 MB.
FINAL MESSAGE: what exists, what you ran with results and sizes, what is missing or weak, credits for new files, and under 'Wiring' every change you need in someone else's file (file, place, exact change).

#### world: Castle world, maps, light, quality

Files: `src/view/index.js`, `src/view/world/**`, `src/data/pictures.js`, `tools/world/**`, `art/blender/**`, `art/export/world/**`, `art/files/world.mjs`

GAME FOLDER G = /home/games/online/games/archery. S = /tmp/claude-0/s/473610495019/scratchpad. Original, read-only: A = S/ref/games/games/archery.
READ FIRST, completely: S/swarm/BRIEF.md (binding: write only in G and S, no git writes, no publishing, no npm install, never kill processes by name), G/docs/PLAN.md, then this brief. CODEMAP.md sections 6 to 12 explain the original renderer, DESIGN.md sections 3 (maps) and 7 (light, colours) the wishes. Write ONLY the files of your package.

YOU OWN the place: a painted storybook tournament on the best day of summer, and the frame rate. createView in src/view/index.js and createScenery(ctx) -> { show(map): Promise, prepare(map), update(view, dt), dispose } exist as a plain version with boxes. Keep both interfaces and the order camera, actors, effects, scenery. src/data/maps.js is the truth for every wall: what you draw must match the solids to within 10 cm, because arrows and feet follow the data. x east, y up, z south, metres.
Target picture: S/ref/games/screenshots/archery.jpg and the original running on our three.js version: S/work/archery/td/orig180.jpg (harness next to it: build-shot.mjs, entry.mjs, shot.mjs).

WORK IN THIS ORDER, each point finished before the next.

1. RENDERER, LIGHT, QUALITY in src/view/index.js. ACES, exposure 1.05, soft shadows from one sun map (2048, phones 1024) that follows the player and is redrawn only when needed, sun #FFE2B0 at 38 degrees from the south-west, sky fill #8FC7FF, ground bounce #C9D98A, haze #CFE6F5 from 60 to 180 m. Port styleScene (A/src/shared/style.js), createPost and stylizeLighting (A/src/shared/post.js) and skyDome (A/src/town/builder.js), or use shared/gfx.js where it is equal. Three quality levels in ctx.settings.tier with automatic steps down and up, graphics settings for ONVO in view.handlers, 1.0 megapixel on phones, 2.1 on desktop. Compile materials before the first round (compileAsync), survive a lost WebGL context, resize without a flash.

2. SUN COURT. Port A/src/war/arena.js, the kit of A/src/town/builder.js and the skyline of A/src/war/horizon.js. arena.js expects WALLS {x, y, w, h, ht}: make them from getMap('sunCourt').solids (x0, z0, x1-x0, z1-z0, h). Changes: no flagpole on the central keep, the king's banner on its rear edge, banners at each end in the colour of the team that lives there, stands behind the two tall end walls. It needs 3.4 to 6.3 s to build and 187,000 triangles for the kit alone: bake it. Run it once in the test browser, merge static geometry by material, thin it out (Blender through /home/games/online/testkit/blender.mjs or gltf-transform), save meshopt GLB into art/export/world/ (at most 2.2 MB), load it with ctx.assets.glb. Fallback if the bake fails after 35 minutes: build at run time, spread over frames behind the title screen.

3. THINGS ON THE GROUND, for every map: the Hat Stand (a wooden tree around the pegs of src/data/stand.js, ring of radius 2.2 in team colour, gate closed or open from view.stands[].open, shakes on event rob, leans when full; the hats on it are drawn by heroes), drum pads in pink #E35BB0 that ripple on event pad, pies, royal crates, the hill ring in King of the Keep (zone 'hill'), and the movers chicken, straw, pigeon, goose, turnip, dummy with small animations and a clear hit reaction. Everything must read from 40 m on a phone.

4. THE AQUEDUCT, 48 x 9 m, 14 m above a river: eight instanced segments of 6 m with arches, parapet stumps and cover from the map data, river (shared/gfx.js createWater), castle behind it in late afternoon light, mist under the arches, birds circling below. Segments shake and glow on event segment on 1, tumble and splash on 2, view.cut says which pairs are gone (1: the outer pair), late joiners see them gone at once. The rim must be obvious.

5. FOUNTAIN SQUARE from the original town (A/assets/props/fountain.glb, façades of shops.glb, props.glb, A/src/town/builder.js): basin 0.9 m, Bowyer house behind Blue, Tailor house behind Red, market stalls as cover exactly on the solids, bunting, window and roof places for targets (map.sockets). At most 1.1 MB.

6. LIFE AND PICTURES: grandstand flags of the trailing team wave harder, swaying trees, clouds, crowd. 640 x 360 pictures of maps and modes in art/export/world/, registered in src/data/pictures.js, for the lobby cards.

BUDGET for scenery, shadows included: 60 draw calls and 200,000 triangles on phones, 110 and 450,000 on desktop, 25 shader programs in total on phones. A map is ready within 1.5 s of main thread work, never more than 50 ms in one frame. prepare(map) loads the next one in the background. Textures: original painted tiles as WebP, at most 0.7 MB. Untouched library files are listed in art/files/world.mjs, never copied into the repository.
CHECK: node tools/look.mjs S/work/archery/world/x.jpg --as world --mode heist --map sunCourt [--view phone|landscape], it prints draw calls and triangles. Aqueduct: --mode showdown --map aqueduct once that mode exists, before that choose the map in the warm-up. To see segments fall set __qa.world.cut in --run. Browser slots are scarce and heavy frames take up to 30 s in software: several views in one run, look at every picture. Never build into dist/. Never save a file that does not parse.

DONE WHEN: Sun Court is as beautiful as the original picture, the Aqueduct makes people lean back from the screen, all walls match the data (check by drawing the solids as wireframes once), budgets hold, no page errors, your folder is at most 4.6 MB.
FINAL MESSAGE: what exists, what you ran with results, sizes and stats, what is missing or weak, credits for new files, and under 'Wiring' every change you need in someone else's file (file, place, exact change).

#### ui: HUD, screens, controls, sound, progress

Files: `src/ui/**`, `src/style.css`, `test/ui.test.mjs`, `test/profile.test.mjs`, `tools/audio/**`, `art/export/audio/**`, `art/files/ui.mjs`

GAME FOLDER G = /home/games/online/games/archery. S = /tmp/claude-0/s/473610495019/scratchpad. Original, read-only: A = S/ref/games/games/archery.
READ FIRST, completely: S/swarm/BRIEF.md (binding: write only in G and S, no git writes, no publishing, no npm install, never kill processes by name), G/docs/PLAN.md, then this brief, then /home/games/online/shared/docs/stage.md, input.md and audio.md. DESIGN.md sections 5 (first 60 seconds), 6 (HUD, wireframes, controls), 7 (juice, sound), 9 (awards, progress) hold the details. Write ONLY the files of your package.

YOU OWN that everybody always knows: what do I do now, who is winning, what just happened, and that it feels and sounds great with two thumbs or a mouse. createUI in src/ui/index.js runs already on shared stage, input and audio with plain parts. Keep its interface: refresh, controls(dt), update(view, dt), viewport, focus, look, sound, screen, loading, dispose. You read only the ViewState (src/types.js), MODE_STATUS and EVENTS (src/protocol.js) and the Result (src/modes/results.js), you send only client.net.act(name, data). Modes, abilities and models are being built at the same moment: write against the contracts, treat missing fields as 'not there yet', never throw. All UI texts in one file (src/ui/strings.js), English, short, friendly.
Known fault: stage.toast(text) without an icon throws, always pass one.

WORK IN THIS ORDER, each point finished before the next.

1. HUD for desktop, phone landscape and phone portrait after the wireframes in DESIGN.md. Style of the original: navy plates #09131E at 87 %, thin gold line #DCB97E, Cinzel for titles, Source for text, the slanted impact figures for damage (fonts through art/files/ui.mjs, library('archery/assets/fonts/cinzel.woff2') and friends). Team things have colour and shape: falcon circle, dragon diamond. Clock and score, health, stolen hats, special, ultimate, draw ring with the golden window (view.holding against HERO[..].draw and CFG.GOLDEN), decree with time, rounds and stakes of Showdown, event and ranking of the Festival, scoreboard on Tab. The skeleton shows special and ultimate twice on phones and their labels overlap: on touch use the round buttons with cooldown and charge, on desktop plates with key letters.
- THE SENTENCE under the crosshair, one line that changes with the situation: Get some hats. Take 4 hats home, 23 m (with an arrow at the screen edge). They are robbing us! Their stand is open. Rob it! Bank it! 0:14. One sentence per mode state, as a pure function sentence(view) with tests.
- Feedback: hit marker, damage numbers, head and tower hits, DODGED, damage direction, kill feed in team colours, name tags (view.head, view.project, hidden behind walls unless mate or revealed), pointers to both stands and the crown, last call, final ten seconds, robbery alarm, defeat card ('Mia got you. She is wearing your Chicken.') with hero change, heckler screen with THROW, BOO, CHEER and tomato splats that never cover the crosshair.

2. SCREENS with stage.flow: title over the live scene (Play now, Play with friends, hero and hat choice, how-to cards), lobby (mode and map cards with PICTURES, hero cards with PORTRAITS, drawn badges while those tables are empty, hint which mode fits the number of people, a button that hides the panel so that everybody can play in the warm-up), countdown, results with podium, one award each with its line, WIN MY HAT BACK for losers and DEFEND MY HATS for winners as rematch buttons, votes, who is next. Give the skin its own shapes and accent, it must not look like the default.

3. CONTROLS (src/ui/input.js), table in DESIGN.md section 6. Phone: FIRE 92 px, the others 64 px, at least 12 px apart, inside the ONVO insets, dragging on FIRE aims, portrait and landscape. Set tap when press and release fall into one frame, cancel when a roll interrupts, device for the aim help. Pointer lock, a click after losing it brings it back without shooting, chat or lost focus releases everything. Settings: sensitivity, left-handed, shake, hints.

4. SOUND (src/ui/sound.js, tools/audio). Cut the original A/assets/audio/effects.wav with the clip table of A/src/shared/sound-bank.js (positions are 32 kHz frames) into single small mono files with ffmpeg-static, encode battle, folk and crowd music, together at most 2 MB in art/export/audio/. The rest from the synth. Every entry of EVENTS that a player can notice gets a sound, own shots at once from my:shot, bow draw and full-draw ting, hat pops as a rising ladder, banking a note higher each time, alarm bell for the robbed team, falling whistle and splash, decree horn with royal gibberish, a sting per ultimate, crowd reactions. Music: folk in menus, warm-up, Fair and podium, battle in matches with intensity from score and clock, faster in the last call, muffled while defeated. Never louder than voice chat, at most 24 voices.

5. PROGRESS (src/ui/profile.js) in game.storage, looks only, never power: keys and revisions in DESIGN.md section 9, experience from XP in src/data/modes.js, 30 levels, hats collected by stealing them (stitches), second and third looks, trails, tip styles, rivals beaten. Saved once after a match, higher numbers win a conflict, works without storage. Request 'wear' after joining and after each change.

6. FIRST MINUTE: the hint table of DESIGN.md section 5, one hint at a time, at most five words, gone as soon as you did it, never again after twice.

TESTS: test/ui.test.mjs (sentence, feed lines, hint order, best mode for n people) and test/profile.test.mjs (levels, stitches, conflict, broken data) without a browser.
CHECK pictures of title, lobby, play, defeated, heckler, results in desktop 960x540, landscape 780x390, phone 390x780 and small 320x568: node tools/look.mjs S/work/archery/ui/x.jpg --as ui --mode heist --hats 4 --view phone --run "..." or your own script with openLab (/home/games/online/testkit/README.md, game: G + '/dist-ui'). Several pictures per run, browser slots are scarce. Results quickly: set __qa.world.m.ends = __qa.world.time + 500. Never build into dist/. Never save a file that does not parse.

DONE WHEN: nothing overlaps or hides under ONVO's bar in any of the four sizes, text on phones is at least 13 px, every situation has a sentence, a full match can be played with touch only, sound works after the first tap and obeys ONVO's switch, your tests pass, no page errors.
FINAL MESSAGE: what exists, what you ran with results, what is missing or weak, and under 'Wiring' every change you need in someone else's file (file, place, exact change).

### Integration

You own src/main.js, build.mjs, onvo.json, package.json, README.md, art/CREDITS.md, art/cover.jpg, test/online.mjs, tools/look.mjs, and after the five packages are finished you may fix any file. Read docs/PLAN.md, then the five final messages.

State you start from (verified on the skeleton): 23 of 23 Node tests pass in 40 s, test/online.mjs passes in a real ONVO room with a desktop host and a phone guest. If something breaks later, compare with that.

1. Apply every 'Wiring' point. Then check the contracts by script: every event name that src/sim, src/modes, src/bots and src/net emit exists in EVENTS and has a picture, a sound or a HUD reaction, every zone and mover kind has somebody who draws it, status(w) of each mode has the fields of MODE_STATUS.
2. Loading order in src/main.js: title and menus at once, own hero and current map before the first round, other heroes, other maps and music in the background, ui.loading shows assets progress, never a grey box or capsule on screen. Call view.prepare for the next Festival map. Handlers viewport, focus, sound, look and graphics reach UI and view.
3. Lobby: heroes a person takes away from a bot, best mode for the number of people, results to rematch to lobby, hat debt visible in the warm-up, Rival Road from the title.
4. node build.mjs: at most 12 MB, notes of the builder clean, no forbidden words, no unused library files. Remove dist-*/ folders when all work is done.
5. Run all Node tests. Extend test/online.mjs to the one-minute scenario in PLAN.md section 10 (warm-up hit, heist, guest banks two hats and the host's score rises, guest drops and returns to his archer, a third person joins and takes over a bot, bell, same result everywhere, rematch). A second short script: host change and host reload with 5 hats on a head and 12 on a stand.
6. Play each mode once per view (desktop, landscape, phone portrait) with tools/look.mjs or openLab, look at every picture, fix what overlaps, floats or is empty.
7. Performance in the worst scene (8 archers with 12 hats each, storm cloud, rift, falling segment): __qa.view.stats() against PLAN.md section 9, no frame above 50 ms on the main thread after warm-up, host step under 2 ms with bots.
8. tools/matches.mjs once more with all abilities in, 200 matches for 1v1 and 3v3, correct targets if Blue or one hero runs away.
9. README.md (how to play, modes, controls, architecture, tests, credits), art/CREDITS.md with the lines from the final messages, art/cover.jpg 1600x900 from real gameplay: a tall tower of hats in front, the castle behind, an arrow on its way.
10. Known fault in the shared library, reported in S/swarm/issues/archery-toast.md: stage.toast without an icon throws. Rebuild before the last test, the shared library still changes.

### Risks

- Baking the dressed original characters has not been tried. The original renders correctly on three 0.180 in the test browser, but export of its painted material and merged armour is unproven. Fallback behind the same interface: original code at run time, one archer dressed per frame, larger download.
- The original arena needs 3.4 to 6.3 s to build and the original battle scene draws 1.64 million triangles in 272 calls. Without a successful bake and thinning phones will not reach the budget of 110 calls and 350,000 triangles.
- The content is larger than one night for five people. Every brief is an ordered list with a stop after each finished point, the cut list is in docs/PLAN.md section 2. Festival events and Fountain Square are most at risk.
- Bots decide whether solo and small groups are fun. Today they bank only about 15 of 49 dropped towers per match and every match runs into the clock.
- Fairness was measured for plain arrows with scripted archers in the simulated room (96 to 97 % agreement up to 220 ms round trip, 36 to 46 seen hits per row), not with real people, nor for the eleven abilities that do not exist yet.
- A rewind of 400 ms favours the shooter. The roll and cover rules protect the target and exist in code, but their pass marks (0 hits in cover, 1 % through rolls) are still to be measured by the core package.
- Eight people use 113 of 120 motion messages per second in a free room. Any extra motion message breaks the limit.
- There is no GPU on this machine. Real frame rates on phones cannot be measured, only draw calls, triangles and main thread time.
- Five browser slots are shared by all game teams and heavy frames take 7 to 30 s in software, so visual packages may lose time waiting.
- All packages build the same source folder. A half-written file blocks others. Private builds (node build.mjs --as key) and the rule to save only complete files reduce this, they do not remove it.
- The captured original carries no licence note for its audio and painted textures. This is stated in art/CREDITS.md and the owner should know it before publishing.

### Acceptance checks

- [ ] A guest who opens the invite link on a phone stands in the playable warm-up with his own archer within 5 s after loading and can shoot a hat off the host's head, both see the hat fall and who picks it up.
- [ ] The host starts Hat Heist with 2 people: bots fill to 3 against 3, both screens show the same clock, the same score and the same six archers.
- [ ] A player who defeats a rival, runs over the hats and stands in his own ring sees them fly to the stand one by one, and the score rises by the same number on every screen.
- [ ] The stand of the leading team is open and can be robbed, the robbed team hears and sees an alarm, the stand of the trailing team is closed.
- [ ] At 160 ms round trip an arrow that visibly hits a running rival on the shooter's screen counts in at least 95 of 100 cases (test/fair.test.mjs), and a player who rolled in time on his own screen sees DODGED and takes no damage.
- [ ] Each of the eight heroes has a special arrow and an ultimate that do what their card says and that others can see coming, bots use them too.
- [ ] Showdown on the Aqueduct: outer segments shake and fall at 15, 25 and 35 seconds on all screens at the same time, a rolled or pushed archer falls into the river, defeated players throw tomatoes from the wall, the match ends with a side without hats or after round 8.
- [ ] King's Festival plays three events and the finale on their own maps without a reload, nobody is stuck between events, the tallest tower at the final bell wins.
- [ ] A third person who joins in the middle of Hat Heist takes over a bot with its tower and can shoot within 3 s after loading.
- [ ] A guest who loses the connection for 10 s comes back to the same archer, team and counters. While he is away a bot plays for him, and a player who only waits for his return after a defeat is never replaced.
- [ ] The host makes someone else the host with 5 hats on a head and 12 on a stand: after the change all hats, scores and the clock are unchanged.
- [ ] After the bell everybody sees the same winner and exactly one award per person, the rematch button starts the next match, and in the lobby the losers are bald and the winners wear their hats.
- [ ] A whole match can be played with two thumbs in portrait (390 x 780) and landscape (780 x 390): no button covers another, nothing lies under the ONVO bar, texts are at least 13 px.
- [ ] Alone, 'Play now' starts a match with bots without a room, and 'Play with friends' opens one.
- [ ] The world shows the original castle, dressed archers and painted light, no boxes, capsules or placeholder shapes at any time after loading.
- [ ] The package is at most 12 MB, and the worst scene stays within 110 draw calls and 350,000 triangles on the phone setting and 200 and 900,000 on desktop (__qa.view.stats()).
- [ ] All Node tests pass and test/online.mjs runs in a real ONVO room without a single page error.
