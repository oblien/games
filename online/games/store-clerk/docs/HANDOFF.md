# Handoff: Store Clerk

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 61 pass, 0 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs store-clerk`): inconclusive (the quick check timed out on the busy server, run it again).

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

One to eight clerks run a toy supermarket together. One thing always needs one more hand than you have, every accident is announced over the loudspeaker with a name, and Mr. Crumb blames whoever stands closest and puts them in an inflatable hen suit. Throw milk, cheese and each other, keep shelves full and tills running through six days, or fight a rival store across the street. The round ends with THE TRUTH: who was blamed and who really did it.

Strategy: Rebuild on the shared modules, with the original as the source of look and feel. The original game.js is one closure around a single player and a physics engine, so its rules are rewritten as plain host-side state machines, while its person rig, pose springs, chunky goods, furniture builders, canvas textures, palette, fonts, 16 sounds, throw shapes and timings are ported (line numbers are in the briefs). Rendering becomes instanced and merged under an orthographic camera raised to 45 degrees. The skeleton in the game folder already builds, runs in a real room with two people as grey boxes and passes 7 contract tests, so all packages start at the same moment.

Format: html, seats: 8. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/store-clerk.json`.

### Work packages

#### core: Core: physical rules, verbs, net adapter, prediction, tests

Files: `src/sim/**`, `src/net/**`, `src/client/**`, `src/data/tune.js`, `src/data/goods.js`, `test/core-*.test.mjs`, `test/net-*.test.mjs`

You build the physical store and its online layer. Read BRIEF.md, docs/PLAN.md (sections 2 to 5, 9), src/protocol.js, src/data/tune.js, then DESIGN.md 2.2, 2.3, 2.5, 2.6 (hen suit) and 8. The skeleton in src/sim, src/net and src/client already runs: people walk, take, place, restock and scan. Replace the simple bodies with the real rules. Keep it running at every moment, because the life package writes shoppers and bots against sim/api.js, sim/state.js and press() while you work. Never change names, arguments or results of exported functions, only add. Split sim/world.js into files as you like (clerks, items, racks, tills, carts, bigs, floor). No Math.random or Date.now in the rules: use S.rng and S.t. All numbers come from TUNE and goods.js. src/protocol.js is a contract that you keep: add lines only, with small edits.

P1, first 30 to 40 minutes, for the Corner Shop:
1. Clerk states in CS with stT, act and f. Every time the host takes or teleports a body, raise f (placeClerk or f = (f + 1) & 7). Nobody moves while round.phase is 'card'. All verbs also work in the Break Room and during results. Pallets refill in the phases open and break.
2. Hands: bestTarget() in sim/target.js, order of DESIGN 2.2, the same function for host, bots and screen. It returns kind (a key of LABELS in data/strings.js), k (TARGET), id and position. Smart placing: right shelf slot, waiting shopper (giveNpc), colleague with empty hands, till belt, pallet, floor. Wrong shelf is allowed and has kind 'wrong'.
3. Items: flight with TUNE.throw (gravity 20, slope by mass, distance by wind-up), throwSpot() for the ring with snap at 1.3 m, bounce, roll, friction, breakage above 6.5 m/s into spills, boxes that burst into 5 loose goods, SWISH and SLAM DUNK into the right shelf, automatic catch with empty hands within 1.1 m (breakables survive, pass counter), hits that make people stumble or fall by TUNE.item.knock. When something comes to rest ask takeItem() of life first. Goods never appear or vanish by accident. Cheese rolls, melon bowls people over, soda takes off like a rocket, fish jumps out after 3 s, toilet paper only makes people flinch.
4. Shelves: tip meter with all pushes of TUNE.rack.push, drain, creak fact, fall in 0.55 s away from the last push, up to 6 goods drop, whoever stands in front is flattened, chain to neighbours within 2.1 m with 0.8 of the energy, heave by standing at it (3.0, 1.2, 0.7 s for 1, 2, 3 clerks). A single shove never starts a chain.
5. People: shove (lunge 1.6 m, call guard.allow for it), slap with 3-combo, knockdown, lift after 0.25 s hold, throw people and animals, bodies in flight that knock others down and push shelves, break free with mash, bumps, spills with slipping above 2.6 m/s, sticky jam, ketchup footprints flag, mop with progress. Immunity after getting up: 0.9 s against rivals, 4 s against colleagues. Option fire = false in S.lobby.opts: colleagues only stumble. Nobody is without control for 4 s in one go. Hen suit through wearHen: no boxes, no knockdown, flies 1.5 x as far and bounces.
6. Tills: belt, automatic scan every 1.5 s while a clerk stands there with empty hands, press 'scan' with quality 0 to 2 and the serial n, minimum 0.5 s, forgotten product (startScan need) that somebody brings or throws onto the belt, 12 s timeout, then charge() of life.
7. Facts for everything in FACTS that is physical, with by, positions and counts. Mark item.by, npc.by, rack.by, spill.by and byT = S.t. Move npcs only while npcFree(n) is false.
8. Client: self.js (prediction with body.js, shelves and gate as solids, blend after f changes, lunge at once), hands.js (tap under 0.2 s places, holding winds up, release throws, SHOVE cancels a wind-up, hold 0.25 s lifts a person, mash while held or tugged, scan judged against model.tills at the red line with result in model.hands.scan, BTN.GRAB for apologising, heaving, fixing and holding shelves), immediate playback of my own shove, slap, throw, place and skipping of the host's echo (by === model.meId). Everything the HUD needs is in model.hands.
9. net/game.js: join, late join, leave with hold dropped, more than 8 clerks (a helper leaves), restore from checkpoint plus the last frame as described in PLAN section 4, ctx.save() at each change of round.phase, checks of all incoming data.

P2: carts (push, load 6 goods or 4 boxes, ride, throw from it, launch with a shove, ram shelves, crash, tip), two-person objects (average of both sticks, lean, drop, goal reached gives bigDone), tug of war with rivals and thieves, closed gate with throwing across the hatch, ice, tilt of the ferry with sliding goods and carts, launch by the bus, all perks in APRONS.mod (boxes speed scan perfect range lie drag personReach shove catchR mop noSlip heave safeBox carry heaveAlone, life does calm and sorry) and UPGRADES.mod, coins and other THINGS, a ghost for my thrown item until the host's item appears.
P3: tier 2 upgrades that need physics (coffee, trampoline, kiosk, gate).

Use from the original (read-only, /tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/game.js): knock L985, throwVel L1023, dropHeld L1042, grabPerson L1092, throwPerson L1102, grabTarget L1165, doShove L1218, Actor.update L1268, slapHit L1450, updateTugs L1495, slot and placing logic L1999 to L2057. CODEMAP section 13 lists bugs not to port.

Tests in test/core-*.test.mjs and test/net-*.test.mjs (Node, together under 40 s): one test per verb, tip meter and three-shelf chain, single shove never chains, breakage and catch, box counts over 2000 random presses, seven clerks attacking one (control within 4 s), till timing and forgotten item, damaged input data, frame under 1250 characters in the wildest moment, checkpoint under 5 KB, and with testkit/fake-room.mjs (read its README): 8 seats with latency 80 to 200 ms and 3% loss, late join, leave, reconnect, host change in the middle of a shift with exact cash and slips and time within 5 s, at most 99 messages per second.

Done when: npm test is green, two real pages (cli.mjs) can walk, throw a box to each other, shove and topple a shelf without visible rubber-banding at 150 ms latency, a step with 8 clerks and 24 npcs costs under 1.5 ms on this machine, and the build passes. Write open points and any additions to contract files into your final answer.

#### life: Life: shoppers, trouble, Mr. Crumb, days and modes, score, loudspeaker, bots

Files: `src/life/**`, `src/data/shift.js`, `src/data/people.js`, `src/data/maps.js`, `src/data/awards.js`, `src/data/lines.js`, `src/data/upgrades.js`, `src/data/lobby.js`, `test/life-*.test.mjs`, `test/balance.mjs`

You build everything that makes the store alive and turns it into a game. Read BRIEF.md, docs/PLAN.md (sections 0, 1, 3, 4, 6), src/protocol.js, src/life/index.js (your fixed exports), src/sim/api.js, src/sim/state.js, then DESIGN.md 2.4 to 2.8, 3 without Inside Job, 4, 7.6 and 9.1 to 9.2. Core replaces the simple physics behind sim/api.js while you work, names and arguments stay. You change the physical world only through sim/api.js, sim/state.js helpers and press() for bots. All state lives in S (public) and S.life (private, plain data), randomness from S.rng, time from S.t. Tables in src/data are filled in and yours to tune. New facts: add one line to FACTS in src/protocol.js. Suggested files: nav.js, shoppers.js, trouble.js, boss.js, director.js, flow.js, score.js, jobs.js, speaker.js, bots.js.

P1, first 30 to 40 minutes, Corner Shop and Break Room:
1. nav.js: A* or flow fields on the layout grid, 8 directions, cached per target cell, rebuilt when a shelf falls or stands up, closed gate and big objects as obstacles, detour when stuck for 0.6 s, soft avoidance between people. At most 0.6 ms per step for 24 npcs and 8 bots.
2. shoppers.js: arrival at the door by CREW and DAYS, list of 1 to 3 products, walk to the shelf, take with takeSlot, wait at an empty shelf, EXCUSE ME after 2.4 s (ask), giveNpc, queue with joinQueue and queueSpot, startScan, pay, leave happy. Patience, four moods as npc.mood 0 to 7, storming out with a complaint slip, rage with apology, wrong goods on a shelf, arrival brake for long queues, laughter at slapstick that refills patience, happy row that tears up a slip. charge() does price, tip and Last Call.
3. flow.js: lobby.step, then the phase machine of PLAN section 4 with loadMap, S.round, results, next, again, stop, single day and week, too many slips close the store, ALL HANDS, Last Call, comebacks. store option 'auto' means the next day of the week, and an option that does not fit the mode falls back to defaultMap. At the end lobby.finish with the final Result.
4. director.js: runs DAYS[n].plan with incidents scaled by CREW, telegraphs each one, makes its own trouble when it is quiet, one owner for all changes of S.env.
5. trouble.js P1: thief (tiptoe, sack, run at 5.4 m/s, caught by any knock or grab, goods return). boss.js: Mr. Crumb exactly as DESIGN 2.6: visit loop from the office, yellow cone with shelves blocking it, objects to messes and to clerks caught in the act, HARRUMPH, 1.3 s of S.point that jumps live to the closest clerk within 6 m, blamed clerk gets wearHen 20 s and the crew a fine, nobody near costs more, his own slip makes the whole store laugh.
6. score.js: listener on facts, ClerkStats as in STATS, VALUE table, blame records with who was blamed and who did it, Result with receipt lines, truth rows, one award for every clerk (number divided by the room average, most extreme pairing first, tests for all crew sizes), values per clerk.
7. jobs.js: S.jobs, at most 10 rows, stable ids, priority order, who is on it (nearby and acting, or action claim), changes at most 4 times per second. speaker.js: fact 'say' from LINES by priority, at least 5 s apart, no line twice in a row, names as clerk ids.
8. bots.js: thinkBot and press like a person. Job choice by urgency, value, distance and who is already there, sticks to it for 2 s, prefers the till when nobody is there, restocks from pallets, throws sometimes, mops, heaves, chases thieves, scans with the rhythm of its skill, answers calls with 'bot' ONIT, readable small mistakes, never shoves colleagues, steps aside in narrow aisles, reacts late to the blame line. Never stuck for 5 s. In the Break Room they wander, throw boxes and dance.
9. Join, late join from a delivery box (CS.ENTER at layout.delivery), leave, AFK line at 20 s and nap at 45 s, saveLife and startLife from a saved row (at most 2.5 KB, times moved by the pause, npcs from the last frame get a new brain).

P2: van orders, truck, big objects and cake with goal outlines, fight, goat, raccoon, freezer leak and fuse, gate cycle, waves, power cut, vote on mats in the Break Room (round.mats, most clerks wins, tie to the longest), tier 1 upgrades and apron perks that concern shoppers, week rating, Clerk of the Month, Rival Stores on Main Street with street shoppers, escort, raids, inspector, bus, best of three. Option calm.
P3: flash sale, golden shopper, tier 2 upgrades, Twin Mall, high five bonus.

Tests in test/life-*.test.mjs (under 40 s): every shopper leaves in the end, patience and slip rules, blame picks the closest clerk and records the true culprit, awards unique and complete for 1 to 8 clerks, a whole week runs through all phases, three modes end with a valid Result, save and restore in the middle of a day, bots never stuck on any map. test/balance.mjs: bots play 30 seeds per day for crews 2, 3, 4, 6, 8 and print stars, slips, knockdowns, spills, blames, catches and idle share. Tune DAYS.stars and CREW until DESIGN 10.2 holds for Regular bots.

Done when: a full Monday with three bots runs in Node without errors and earns one to three stars, a week and both other modes finish, tests are green, and a person alone in the real page always has something urgent and funny to do. Write open points and additions to contract files into your final answer.

#### world: World: stores, goods, shelves, light, camera, icons

Files: `src/view/scene.js`, `src/view/director.js`, `src/view/world/**`, `src/dev/world.js`

You make the store look like a premium toy supermarket under glass. Read BRIEF.md (look and performance), docs/PLAN.md sections 3 and 6 to 10, src/sim/layout.js (Layout, slotSpot, rackSolid), src/view/scene.js, src/dev/harness.js, DESIGN.md 3.2 and 7.1 to 7.3, shared/docs/gfx.md, and look at ref/games/screenshots/store-clerk.jpg. You work on your own demo page with the puppet show: node build.mjs --dev world, then cli.mjs shot (PLAN section 10). No rules and no net needed. You only read model and S-shaped rows, never change them. Do not run a browser for every small change, take pictures in batches.

Interfaces that stay: createScene3 and its returned fields, createWorldView({scene3, model}) with update, ready, dispose, goodsGeometry(t, a), goodsMaterial(), goodsIcon(t), createDirector({scene3, model}).update(dt, screen). People use your goods in their hands, ui uses goodsIcon.

P1, first 35 minutes, Corner Shop and Break Room:
1. goods.js: all 11 products plus box (with a big picture of its product on two sides), mop, sack, mug, coin, sample, megaphone, as one merged geometry each with vertex colours and rounded edges, readable from 13 m height by colour and silhouette. Do this first, others wait for it. goodsIcon renders the same models to transparent 96 px pictures (render once into an atlas, cached).
2. Store from the layout: checker floor with stockroom and door mats, tall back walls with band, posters of Henrietta and windows, low front kerb, divider walls cut low, tills with moving belt, red scan line and lamp, pallets with stacked boxes from model.pallets, exit door, office door of Mr. Crumb with sign, delivery shutter, mop corner. Merge static things per material, contact shadows baked as soft quads.
3. Shelves and other racks: chunky two-tier shelf with yellow price tags and an aisle sign with number and product picture. Goods instanced from rack.slots, new ones hop in and settle, wrong goods lean and blink pink. rack.tilt turns the whole shelf with a bounce at the end, goods leave the slots when it falls, low stock is visible at a glance. Freezer, melon bin and ketchup pyramid likewise.
4. Loose items from model.items, instanced, spinning in flight, fish that flap, soft blob shadows. Spills with coloured splat textures that grow in 0.25 s and shrink with r, wet floor shine.
5. Diorama: rounded slab with pavement, lamp post, tree, parked van at the exit, a few pigeons, one flat backdrop colour per theme.
6. Light and camera: warm key light with soft shadows, cool fill, no SSAO, own quality levels (pixels, shadow size, particles, diorama life). Camera follows my clerk with look-ahead and stops at the edges, portrait included. Director: slow drift over the Break Room on the title, flight over the store on the shift card, my clerk while playing, slight zoom out for dominoes, winner or crew on the results, all three mats in the vote.
7. Break Room: apron rack, punch clock, bin, TV, bench, posters, door to the store.

P2: the other stores and themes from DESIGN 3.2 (big box, the hatch with counter and gate, deep freeze with ice, ferry that rolls with env.deck and shows sea and gulls, night shift with moonlight, neon and flashlights when env.dark), Main Street with two coloured stores, road and bus from env.bus, carts with load and rider place, fridge, piano, cake and statue with lean and a painted outline at the goal (job 'big' or 'cake'), upgrade mats with icons (round.mats), van filling up.
P3: Twin Mall, tier 2 upgrade props, small life (cat in the window, flickering sign).

Reuse from the original (read-only, /tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/game.js): lights L31-61, camera L69-88, material and rounded box helpers L92-111, canvas textures L129-243, furniture L261-406, product meshes L409-551, chunkyStock L631, wallRack L664, Shelf L689, Cart L775, bins and towers L1973-1997. Sizes there already fit people of about 1.5 m. scratchpad/work/store-clerk/tools holds helper scripts for extracting them in Node.

Budget: 60 draw calls and 80k triangles for the world on a phone including shadows, no allocation per frame, a store builds in under 400 ms, geometries and textures are freed on a map change. Print __demo.stats() for every map.

Done when: pictures of all maps in desktop, phone portrait and landscape look finished and consistent, nothing important is hidden behind a wall or shelf, falling and heaved shelves read clearly, budgets hold, npm test is still green and both builds pass. List pictures, budgets and open points in your final answer.

#### people: People and effects: clerks, shoppers, Mr. Crumb, animals, comedy

Files: `src/view/people/**`, `src/view/fx/**`, `src/dev/people.js`

You make people laugh. Characters, animation, faces, particles and comic words are yours. Read BRIEF.md, docs/PLAN.md sections 3 and 6 to 10, src/protocol.js (CS, NS, ACT, HOLD, FX, FACTS), src/data/people.js, DESIGN.md 2.6, 3.5, 7.1, 7.2, 7.5, shared/docs/gfx.md, and look at ref/games/screenshots/store-clerk.jpg. You work on your own demo page with the puppet show: node build.mjs --dev people, then cli.mjs shot (PLAN section 10). __demo.play(name) shows single events, __demo.demo.S lets you set any state by hand. Put extra test scenes into src/dev/people.js.

Interfaces that stay: createPeopleView({scene3, model}) with update, portrait(look, size), dispose, and createFx({scene3, model}) with update and dispose. You read model.clerks, npcs, people (name, colour, apron, hat, team, bot), hands, point, env, and draw what clerks hold with goodsGeometry and goodsMaterial of view/world/goods.js (another engineer improves them, the interface stays).

P1, first 35 minutes:
1. Port the rig of the original: buildPerson L859-926, syncVis L1352-1449 with its pose springs, from /tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/game.js. scratchpad/work/store-clerk/extract/rig.mjs already contains both as a module that runs in Node. Keep the soft overshooting motion, it is the charm of the game. Animate from position, speed, st, act, hold, wind and work only.
2. Few draw calls: bake each part (body, head, arms, legs, hat, apron) into one geometry with vertex colours and draw all people as instances per part with colours per instance. Never one mesh per limb per person. At most 40 calls for 8 clerks and 24 npcs, shadows included.
3. Clerks: ink body, big white eyes with brows, cap, apron, gloves and shoes in their own colour, colour-blind badge. My clerk has a ring and pointer. Anyone behind a shelf shows as a silhouette in their colour. Shoppers: pastel bodies and the original hats, shopping basket that fills with bag, four moods in face and posture, product bubble from want (big and hopping when ask). Mr. Crumb: plum suit, huge moustache, clipboard, tiny legs. Thief with sack and striped scarf on tiptoes.
4. Poses: idle, run with skid, carry one hand, box, person overhead, mop, wind-up, throw, catch, place, shove, slap, stumble, slip in three stages, lying with stars, getting up, flying like a starfish, struggling while carried, scan, bow, point, dance, cheer, laugh, scratch head, wave, high five, sleep with Zzz. Eyes look at things thrown nearby. Squash on landing.
5. Hen suit for FX.HEN: inflatable, pink and white, 1.5 x size, inflates with a wobble, flaps when running.
6. fx: the red dotted line of model.point with running dots and '!' over everybody near, Mr. Crumb's yellow view cone cut by shelves, stamp YOU!, highlight of the current target, throw ring with trajectory dots that turns green when it snaps, tip-meter dust, and the juice table DESIGN 7.5: particles, comic words from WORDS drawn as stickers with ink outline, shake, short freeze only when I am involved, money popping out of tills, confetti. Nothing covers the view longer than 0.7 s. At most 3 comic words at once.
7. portrait(): a clerk picture for cards, locker and awards, poses stand, cheer, point, sad, with apron, colour and hat, cached.

P2: goat, raccoon, goose, big shopper with cart, critic, inspector, fighters in a dust cloud, 16 hats, apron symbols, two people carrying one object, riding and pushing carts, tug of war stretch, gold sash of the leader, team colours with rival stores, flashlights for env.dark, egg on the face (MASK), paper trail, ketchup footprints, option for reduced motion (window or model.settings.motion = false: no shake, freezes halved).
P3: name tags with bot cap, emotes in the world, winner pose for the results.

Budget on a phone: people 40 draw calls, effects 20, together 70k triangles, 120 particles, no allocation per frame, under 2.5 ms script time for 32 people.

Done when: a picture without interface already makes you smile, every state above can be recognised at phone size, colours tell staff from shoppers in one glance, budgets hold with map main-street and 8 clerks, npm test is still green and the builds pass. List pictures, budgets and open points in your final answer.

#### ui: Interface: screens, HUD, controls, sound, storage

Files: `src/ui/**`, `src/style.css`, `src/data/strings.js`, `src/dev/ui.js`, `art/CREDITS.md`

You make the game understandable in ten seconds and good to touch and hear. Read BRIEF.md (screens, phones, ONVO rules), docs/PLAN.md sections 3, 4 (phases), 6 to 10, src/protocol.js (Round, Job, Result, ACTIONS, FACTS), src/data/strings.js, src/data/lobby.js, DESIGN.md 5, 6, 7.4, 7.5, 9.3, shared/docs/stage.md, input.md and audio.md. You work on your own demo page with the puppet show: node build.mjs --dev ui, then cli.mjs shot. __demo.open({phase:'break'|'card'|'open'|'closing'|'results'|'vote', mode, map, clerks}) shows every screen, demo.net.calls lists what your buttons send. There client is null and net is a puppet, in the game both are real.

Interfaces that stay: createUi(o) with screen ('title' 'break' 'card' 'play' 'closing' 'results' 'vote' 'watch'), update(dt), dispose. createControls(o) with input and poll(dt) returning Controls (see src/client/client.js). createSounds(o) with audio, ui(name), update(dt), handlers, dispose. STAGE in ui/look.js. Use shared/stage.js for title, connection, countdown, settings, howTo, HUD slots and toasts, but not stage.flow(): the Break Room is played, not a full-screen menu. Class names start with sc-. No text in code, everything from strings.js.

Look: the original index.html (receipt with torn edge, round yellow clock tilted 6 degrees, ink pills, comic stamps, fonts Bagel Fat One and Fredoka) in /tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk/index.html. Colours are variables in style.css. Crisp ink outlines, paper and stickers, no glass panels.

P1, first 35 minutes:
1. Title over the live Break Room: logo as a shop sign, 'Start a shift' (solo: net.act('start') at once, no detour), 'Play with friends' (game.openRoom() inside the click, stage does it), how it works with three cards.
2. Break Room HUD (round.phase break): crew strip with portraits, names, ready state and bots, host line with mode, store, length and options (others see it live), LOCKER with aprons, colours and hats (net.act pick, color, apron, look), CLOCK IN (ready), OPEN THE STORE for the host, INVITE, teams for Rival Stores with switch. All of it leaves the middle free for playing. Countdown from lobby.phase.
3. Shift card: day, store, one line of news, three star prices, pictures of the job, last 3 s as 3-2-1.
4. HUD: jobs receipt (4 rows on desktop, 2 on phones, icon first, timer, who is on it, tap claims), clock, cash tape with three star ticks and flying coins, complaint spike whose last free place pulses, loudspeaker ticker, my small status (hen, asleep, held: mash), arrows at the edge for thief, Mr. Crumb, calls and van. Values from PLAN section 6. Write only what changed.
5. Controls: DESIGN 6.1 for keyboard, mouse, gamepad and touch. GRAB is the big button, its label follows model.hands.kind through LABELS, wind-up shown as a ring, dragging while holding aims, cooldown rings on SHOVE and SLAP, own SVG icons, swap sides. Big scan target at the till. Nothing sits under the ONVO bar or the notch.
6. Hints of DESIGN 5 with HINTS, one at a time, gone once done, remembered in game.storage.
7. Results in three beats: receipt that prints line by line with stars slamming down and 'only $n short', THE TRUTH (blamed against really did it, portraits, stamp), one award sticker per clerk. Buttons NEXT DAY, AGAIN, CHANGE with who has pressed. Final result with rematch votes. Closed store has its own tone.
8. Sound: createAudio from shared/audio.js with assets/snd/*.mp3 of the original where they fit and generated sounds for the rest, one map from facts to sounds with position and variation, scan beeps climbing with the streak, babbling loudspeaker voice under the ticker (chime, band-passed syllables), music per phase and intensity from round.rush and round.last, tuba for Mr. Crumb. Skip facts with late > 400. Mute follows ONVO (handlers.sound).
9. Storage through game.storage only: profile {v, apron, color, hat, seen, settings}, best stars per day. Tolerate damaged values. After joining send act('hello', {hat, apron, color}).
10. States for joining, reconnecting, host away with countdown, room closed, watching.

P2: vote screen over the mats with three cards and heads standing on them, week overview, HUD for Rival Stores (tug-of-war bar, wins) and Clerk of the Month (three leaders, own rank), call wheel with six calls, emotes, settings (shake, swap sides, hints, volume by group).
P3: best results on the store picker, photo of the crew on the final screen.

Test all screens in desktop, phone, landscape and small, also with 8 people and names of 16 letters. Touch targets at least 44 px, text at least 12 px, no layout reads per frame. Pure logic (fact to sound map, hint order, formatting) gets a small Node test in your final answer's list of requests, or keep it in functions without DOM so the integrator can test it.

Done when: someone who never saw the game can start, understand the goal and sell something without reading a paragraph, all screens look like one design, the pictures of all views are clean, npm test is still green and the builds pass. Update art/CREDITS.md. List pictures and open points in your final answer.

### Integration

src/main.js already wires everything against the skeleton: scene3, client, net with gameRules(client.hooks), controls, world, people, fx, director, ui, sounds, handlers, dispose. window.__qa exists only under window.__QA__. So integrate by making it true with the real modules, in this order.

1. Run npm test and node build.mjs. Read the requests of all five packages. Settle additions to src/protocol.js and src/data first.
2. Host path and guest path must be the same: views read client.model only. Check the frame order: controls.poll, client.update, world, people, fx, director, ui, sounds. Check that model.me is the predicted clerk and that my own facts are not played twice.
3. Core and life together: hooks takeItem, giveNpc, charge, startScan, joinQueue, npcFree and moveNpc, wearHen, S.env, S.point, item.by to rack.by to spill.by into blame records, c.work from both sides, round.phase 'card' locks everybody, ctx.save() on each phase change. Run test/balance.mjs again with the final physics and correct DAYS.stars.
4. View and rules together: bestTarget kinds against LABELS, throw ring against the real landing spot, rack.tilt direction against rackSolid, slots against slotSpot, goodsGeometry in hands and on shelves, portraits in the lobby, results and awards, jobs and arrows, round.mats against the mats in the 3D Break Room, van position, hen suit with FX.HEN.
5. Flow: title, solo start with helpers and no detour, Play with friends, Break Room, countdown, card, open, closing, results, vote, next day, final result, rematch, back to the Break Room. Then Rival Stores and Clerk of the Month the same way. Hide touch controls on title and results, keep them in Break Room and vote.
6. Online: write test/net-round.test.mjs with testkit/fake-room.mjs (whole short day with 4 seats, late join, leave, host change, rematch) and test/online.mjs with openLab as in PLAN section 9 (one desktop, one phone, about 60 s, real taps). Check message rate, frame and checkpoint size with net.stats.
7. ONVO: viewport and focus reach stage and input, sound and graphics handlers are returned, dispose frees everything (mount twice in a row), no console errors, no external requests, package under 3 MB.
8. Look at the running game in desktop, phone portrait and landscape, with 1, 4 and 8 clerks. Measure draw calls and triangles in the busiest store. Remove src/dev stand-ins from the game path: view/world and view/people must no longer import dev/blockout.js.
9. If a P2 part is not stable, take it out of the options (modes in data/maps.js, MODES in data/lobby.js, DAYS plan) instead of shipping it half done. Corner Shop, Team Shift and the online path have priority over everything else.

### Risks

- Core and life meet late: real physics replaces the skeleton while bots and shoppers are being written. Mitigation: fixed names in sim/api.js and life/index.js, contract tests, integrator repeats the balance run.
- Scope is still large for one night. The order P1, P2, P3 is binding, and modes or stores that are not stable are removed from the options instead of shipped half done.
- Own movement is trusted within a speed guard. A missed raise of clerk.f shows up as sliding or teleporting after shoves, lifts and slips. Every forced state needs a test.
- Chaos can become noise with 6 to 8 people: too many comic words, sounds and loudspeaker lines at once. Caps are set (3 words, 5 s between lines, 4 or 2 job rows) and must be checked with 8 clerks.
- Losing control too often is not funny. Under 4 s in one go and 4 s immunity against colleagues must hold with seven attackers, and the friendly fire option must work.
- Draw calls: people and goods must be instanced. One mesh per limb or per product breaks the phone budget at once.
- The orthographic camera rules out SSAO and may confuse the ink outline of the shared post stack. Outlines come from geometry and textures, test the post outline before using it.
- Star prices come from a queue model, not from the real rules. They must be tuned again with bots after integration.
- Phones in portrait show only 9 m of width: arrows at the screen edge and the job list have to carry the overview.
- The original folder has no licence note for its sounds. CREDITS.md says so, generated sounds from shared/audio.js can replace them.

### Acceptance checks

- [ ] Solo: one tap on 'Start a shift' leads into the running Corner Shop within 12 seconds, with two helper bots that really work, and a new player can sell or restock something within 60 seconds.
- [ ] 'Play with friends' opens a room, a second person joins by link and both can walk, throw boxes and shove each other in the Break Room before the round starts.
- [ ] A guest on a phone can clock in, take a box by touch, carry it to the shelf with the same picture and place it, and the shelf is fuller on both screens.
- [ ] A box thrown by one player can be caught by the other, and both screens show it.
- [ ] A shove by a guest moves the guest's own clerk at once and makes the other one stumble on both screens within about 0.3 seconds at normal latency.
- [ ] Shelves can be toppled, drop goods, can take a neighbour along and stand up again faster when several clerks heave.
- [ ] Mr. Crumb visits, a red dotted line jumps live to the closest clerk, the blamed one wears the hen suit for about 20 seconds, and the loudspeaker names them.
- [ ] The results show stars or the missing dollars, THE TRUTH with blamed and real culprit, and exactly one award for every clerk, bots included.
- [ ] Next day, again and back to the Break Room work for the whole room, and a rematch starts without reloading.
- [ ] Joining a running shift puts the new clerk into the store within about 5 seconds. Leaving does not break anything and drops what was held.
- [ ] When the host leaves in the middle of a shift, the game continues with a new host: same store, cash and slips, time within 5 seconds.
- [ ] A guest who loses the connection and returns gets the same clerk back.
- [ ] A Team Shift week offers at least four different stores and an upgrade vote between days, and at least one versus mode (Rival Stores or Clerk of the Month) can be played from start to result.
- [ ] With 8 clerks a store always has shared work, nobody is without control for 4 seconds or longer, and bots do not get stuck.
- [ ] Phone portrait, phone landscape and desktop show every button and number completely, nothing lies under the ONVO bar or the notch, and touch targets are at least 44 px.
- [ ] In the busiest moment a phone view stays below 200 draw calls and 250k triangles, with no console errors and no external requests.
- [ ] Snapshots stay below 1700 bytes, the room below 120 messages per second with 8 players, the checkpoint below 7.9 KB.
- [ ] All unit tests pass (node --test "test/*.test.mjs") and the package is smaller than 25 MB.
