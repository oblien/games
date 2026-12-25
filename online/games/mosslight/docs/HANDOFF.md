# Handoff: Mosslight

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 88 pass, 2 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs mosslight`): FAILED with page errors, first one: `player 0: TypeError: Cannot set properties of undefined (setting 'value')`.

Failing tests (unfinished work, not yet looked at):

- a whole short day reaches the results, with a late joiner and somebody who leaves
- three people and Locals play one event from the bell to the podium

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

One island day, up to eight friends, ridiculous festival games from sunrise to nightfall. Splash your friends into ducks, throw the ducks into the creek, chase a throne that walks away, bathe a giant turtle at night, and whoever gathers the most glow lights the Mosslight.

Strategy: Extract and rebuild around the old core. The 11 pure rule modules of the old game are kept as they are in src/rules (all old assertions still pass) and run behind one host-authoritative simulation on shared/net.js. The 1,750-line main.js is replaced by small modules (play, sim, events, world, cast, audio, ui) that meet in one Frame object. The old render modules are copied to src/world and src/cast as a working base: the island geometry stays, while light, water, grass, sky, characters and effects are replaced step by step with shared/gfx.js. The old folder mosslight/ stays untouched as reference and is not bundled. The skeleton already runs: in the real ONVO room two players flew to Hot Duck with four Locals, finished it and changed the host on the island without page errors.

Format: html, seats: 8. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/mosslight.json`.

### Work packages

#### core: Rules, festival day, finale, net state and tests

Files: `src/sim/**`, `src/core/**`, `src/rules/**`, `test/harness.mjs`, `test/party.test.mjs`, `test/contract.test.mjs`, `test/sim-*.test.mjs`, `test/net-*.test.mjs`, `test/rules/**`

You own the truth of the game: the rulebook, the festival day, everything that travels, and the tests. The skeleton already plays. Read first: docs/PLAN.md 3 to 6 and 12, src/core/types.js, protocol.js, content.js, tempo.js, then src/sim/index.js, master.js, director.js, mind.js, pranks.js, src/events/hotduck.js (the example event) and test/harness.mjs. Then docs/DESIGN.md 2, 3.4 to 3.9, 3.11, 4, 8, 9. PLAN wins over DESIGN.

RULES FOR YOUR CODE. Pure JavaScript: no DOM, no three.js, no Math.random, no Date. The state `s` and `s.ev.e` stay plain JSON with slots and entity ids. src/core and src/rules are contracts for four other people: only compatible additions, append to lists, never reorder (indices travel). List every addition in your report. An act or prank goes into its registry (ACTS in src/sim/acts/index.js, PRANK in src/sim/pranks.js) only when it plays well.

BUILD IN THIS ORDER. After every step the tests are green and the game is playable.

1. SURVIVE (PLAN 4). `checkpoint()` gets `e` for the running event, `restore(app, ctx, last)` continues it: open the event again with the same seed and t0 = now - at, skip start() when at > 0, take seats, status, things and counters from `last.snapshot` and `last.shared.event` after a host change, or from the saved rows after a reload, then def.back. Defaults without code in the event: keep = g.e, back = Object.assign. Today the day only goes on with the next event. Glow, stats, look and wins hang on `seat.owner`: keep up to 8 rows of people who left, so that a reload gives everything back. A real newcomer starts with 60 % of the lowest human glow. Leaving in an event: a Local takes the slot for good (exists). New: 4 s without connection or 25 s without input in an event sets people[slot].auto (see PersonRow in types.js), a Local plays the body, the first frame with busy false gives it back with a warp. Old saves have no owner id: rename 'solo' to the room's seat id there too.

2. THE DAY (director.js, new draft.js and awards.js). Phase `gather` starts by itself when a second person is in the room and nobody chose the Open Island, and when somebody rings the bell for a festival. It is `free` plus START for the host and READY for guests, Mayor Says runs unscored for whoever stands on the green. Actions: start {mode} from free, gather or results, stop, option, ready, again, pick, join, ring, skip. Programme by DESIGN 3.11: only registered events, no repeat today, not the room's last three, never the same type twice in a row, weights by head count, EVENTS[id].field = fewest bodies, first-timers (seen 0) get Hot Duck first and no twist before event 3. `inter` runs ACTS crown or mayor for 35 s and for its first 8 s `fest.pick` lets the last-placed person choose the next event from three cards (no tap: the first card). Teams by snake draft on glow, options against/together, uneven sides are filled with a Local or get four drops. Glow: places among people only, GLOW.team + best, GLOW.pairs, last event x1.5, finale x2.5 or x3. Ceremony 32 s: three medals revealed one by one, champ, a title for everybody, fx 'medal' and 'light'. Results: all people voted again = 5 s, then a new day in which the champion starts with the crown and the last place picks first. Twists: 60 % from event 2 on when 'some', scale and radius through TWISTS and status.scale. Auto mood of the Locals: half a step per event.

3. ACTS. acts/mayor.js: 14 commands of MAYOR_SAYS, three per interlude, 10 s each, checks of DESIGN 3.5, +3 and +2 for the first, hud with the command as goal and a ring. acts/crown.js: crown entity, wearer slower by 8 %, no wings or cars, +1 glow per 2 s, +10 at the horn, bounces when the wearer is ducked, 1 s protection. Then acts/bath.js, THE FINALE, before any new prank: DESIGN 3.4. Entity `turtle` carries BOSS act and progress 0..255, barnacles stand on SHELL (core/sites.js), entity `wave` is the ring wave (value = radius in 0.125 m). Judge jumps with g.past(i, moment) 250 ms later. Phases rise, scrub, bubbles, itch, sneeze. Attacks slap, burp, shake, inhale and sneeze. Soap, thrown ducks count 5, the two lowest-ranked people get dragons, last scrub +20 glow, success +15 for all, 150 s limit with a friendly failure. Never the last scrub by a Local. `scene()` only where timing must be exact on every screen.

4. PRANKS (DESIGN 3.7): bubble, umbrella, shroom. Then as time allows swap, bees, duckbomb and the Balloon Sling.

5. RIVALS (first to three wins, loser picks from three cards in phase `pick`, decider Hot Duck at night) and OPEN ISLAND CALLS: fest.call after TEMPO.islandFirstCall, pill for 20 s, only people who joined are in doc.who, the others stay free.

6. LOCALS (mind.js): readable characters by LOCALS[].mind, mercy rules (two on one person at most, no toss on somebody ducked in the last 6 s), they toss ducks, use pranks, say LOCALS[].says through fx 'bubble' (10 + n), about once per 12 s.

7. NET CARE. The room test showed net.stats.retries 29 of 72 events on a busy machine: make sure all fx rows of the catch-up steps after a long frame leave in few messages. Never add a per-shot or per-frame message. Eight people already use 113.8 of 120 motion messages per second.

TESTS to write: sim-day (short and full day to results for 1, 2, 4, 8 people, 20 short days with bare() at setTempo(0.3), no stuck phase, every Local scores), sim-acts, sim-pranks, sim-awards, net-takeover (idle, drop, leave, return, late join in every phase), net-host (room.transfer in the middle of Hot Duck and of the finale: same scores, clock within 1 s, the event ends; host reload from the checkpoint), net-budget (8 people firing for 20 s: at most 118 motion messages and 12 events per second for the room, nothing too large, checkpoint of a full island plus a running event below 7,900 bytes), sim-saves (an old raw save loads). Virtual time: never await an action before party.run().

DONE when all these pass, `npm test` is green, and bare() days read well: print one day as text and check that it tells a story.

#### events: Eight festival events with Locals that play them

Files: `src/events/**`, `test/events-*.test.mjs`, `test/demo/events*.js`

You write the events, one file each, against a finished toolbox. Read first: docs/PLAN.md 2, 4, 5 and 7, src/events/hotduck.js (a complete event that already runs in the real room), the typedefs G, EventDef, HudModel and Intent in src/core/types.js, src/sim/master.js (what splash, push, grab, toss, carry, pods, pace and lock do), src/sim/mind.js, src/core/content.js (EVENTS, RULES, SPLASHERS, BREATH) and src/core/sites.js. Then docs/DESIGN.md 2.1, 2.4, 3.2, 3.3. PLAN wins over DESIGN.

HOW AN EVENT IS MADE. setup(g) at the call: g.doc.starts, clear, ride, mounts, rules, things with g.spawn. Chance only from g.rnd, because setup runs again with the same seed after a host change. start(g) at GO. step(g, dt) 30 times per second. splash() receives every jet that arrives, return true when you handled it. hud(v) is pure and runs on every client, texts have at most six words and change with the role. result(g) lists everybody, best first. g.e is plain JSON with slots and entity ids (g.ent(id)), at most 600 bytes, then host change works without code. Things that move by seed and clock and need no traffic go into scene(doc, now, out) with ids from 64 up. A single moving thing is cheaper as a normal entity (12 characters). At most 48 entities. Teams are given in g.doc.teams, never draft yourself. g.golden doubles g.score. Judge hops and dodges with g.past(i, ms) 250 ms later. Register the event in src/events/index.js (DEFS) when it plays well, and only then.
Every event needs think(g, seat) for the Locals: they must score, make readable mistakes and never stand still. Keep their limits (they see what a player sees).

IN THIS ORDER:
1. splashwar (Splash War): two teams, three fountains at FOUNTAINS, stand within 3.2 m for 2.5 s without an enemy to turn one (1.6 s with two), each pays 1 per second, all three = FLOOD, double, fx sting 'flood'. First to 150 or ahead after 100 s. A ducked rival tossed into the creek +3. Entity fountain: state = team, value = progress. nums = both scores.
2. cloudking (Cloud King): everybody gets the bucket (remember and give back their own splasher), pushes of about 11 m/s, no drops, no wings. The throne walks at 1.2 m/s (2.0 in the Golden Rush), alone within 2.4 m = +3 per second, two people = CROWDED, nobody scores. Falling costs 4.5 s, then back on the rim. Rivals: 75 s, faster throne.
3. rally (Soggy Rally, CHANGED): everybody drives an own car (doc.ride 'car', mounts slot -> slot) and splashes from it. Two laps of the coast road, grid from DESIGN 3.2, arches as gate things in order (skipping one does not count), pods at arches 2, 4, 6, middle third of an arch gives a boost, five hits within 6 s spin the car (g.push on a car is a spin). Every place behind gives +4 % pace, 16 % at most. Over 12 s after the winner or after 100 s. Put a car back on the road when it is lost for 3 s. Locals drive with want.gas, wheel and cruise from src/rules/drive.js.
4. sheep (Counting Sheep): always 24 sheep, the real ones from scene() by seed and clock. Rounds and shepherds by the table in DESIGN 3.3. role 1 = shepherd with six shots and seat.dry = true. Fakes have form 'sheep', pace for 1.4 m/s herd walk, button Baa (send), clovers +6. Whistle every 8 s, announced to the fakes 0.4 s ahead with banner HOP!, real sheep hop within 0.45 s after it. A real sheep that is hit headbutts the shepherd. Caught ones become the dog and bark. The real sheep must walk exactly like a careful human: same speed, pauses, turns. Nothing in hud() of a shepherd may give a fake away.
5. eggsnatch (Egg Snatch): ride 'dragon', the choice of dragon through action {dragon} during the call. One egg, two with six or more people, hold +2 per second, two breaths make the holder drop it, a hit on the holder +3, a golden ring every 15 s +10. Splash on a dragon is BREATH (42 m, every 0.5 s). Zero HP: glide down, back in 4 s.
These five are the must list together with Hot Duck. Then, on the owner's list: 6. heist (Balloon Heist), 7. feather (Feather Dash), 8. build (Mystery Build: plots in g.doc.plots packed as text, action {put, take, card}, four answers through hud.cards), all by DESIGN 3.3.

TESTS test/events-*.test.mjs: for each event with 2, 4 and 8 bodies through bare() from the harness: it starts, somebody scores in the first 20 s, every Local scores over five seeds, it ends in time, result() names everybody once, g.e survives JSON, no warnings, snapshot below 1,250 characters. For sheep: positions of the real sheep are the same for the same seed and time, and hops are judged fairly with 150 ms delay. Use bare() (about 30 times real time) for balance and one openParty() run per event for the wire.
Look at your events with test/demo/live.js (a real festival in one page, node build.mjs demo <name>).
DONE when all five must events are registered, tested, and in ten seeds no strategy of standing still or running in circles wins.

#### play: Controls, camera, HUD, screens, island activities, profile

Files: `src/play/**`, `src/ui/**`, `src/main.js`, `src/style.css`, `test/play-*.test.mjs`, `test/demo/ui*.js`

You own everything between the player and the game: movement feel, camera, buttons, HUD, menus, the journey from the invite link to the results, and the old island activities. First versions of all files exist and run in the real room. Read first: docs/PLAN.md 3, 4, 6, 7, src/core/types.js (Frame, HudModel, UiView), src/play/session.js, self.js, controls.js, camera.js, src/ui/index.js, src/main.js. Then docs/DESIGN.md 5, 6, 7.2 camera, 8.2, 8.3, 9, docs/CODEMAP.md 6 and 13, shared/docs/stage.md and input.md. PLAN wins over DESIGN.

CONTRACT. Views read the Frame only. session.act(name, data) for ACTIONS, session.command(cmd) for island commands of the old game, both return promises with the refusal reason as text for a toast. You keep the factory names createSession, createSelf, createPeers, createControls, createCamera, createUi and what they return. three.js only in the camera. DOM writes only when something changed.

IN THIS ORDER:
1. FEEL. Walking, jumping, gliding, wings, car and dragon with keyboard and mouse, touch and gamepad (table in DESIGN 6). Left mouse splashes only in events or with the pistol out, a captured click in free roam keeps the old behaviour. Touch: big button SPLASH with the tank as ring, drag from it to aim, magnet of 13 % of the screen height around the centre, 45 % slower turning over a target. Button faces from hud.main and hud.act: with `send` a press calls act('event', send), otherwise fire or grab. As a duck the big button is Quack (emote 8). Camera per DESIGN 7.2 with def.camera, a 2 s fly-over at the call, no jumps after a warp, portrait wider. Use island.fx (shake, fovKick, punch) and island.gfx.hitStop for the moments of DESIGN 7.4, all off with Reduce motion. When people[my slot].auto is set, show the host's copy of the body, send busy: true, and give control back on the first real input (types.js, PersonRow).
2. HUD (ui/hud.js) for every field of HudModel: goal line, clock, team bar, ranking chips (three plus yourself on phones), marks with edge arrows, bars, banner, cards, edge tint, feed (only lines with a person in it), your drops, prank button, one hint at a time that goes away after one success. Nothing covers the lower middle. Everything inside the viewport insets, targets 44 px or more. The current skin 'soft' washes out the world: use dark ink #102A31 at 86 % with cream #FFF5D9 as in DESIGN 6 and check contrast on every button.
3. SCREENS (ui/screens.js) on stage.js: title in solo with Festival with the Locals, Explore the island, Play with friends (game.openRoom). Gathering bar with START THE FESTIVAL for the host and I'M READY for guests, options board (OPTIONS), Rivals offered first with exactly two people. Event card (name, goal, three pictures, cast.portrait where useful), 3-2-1, podium with glow flying in, Your pick / Ben is choosing, ceremony cards, results with awards, XP, unlocks, Another day! 2 of 3. Joining in the middle: goal within 8 s, You are Pip now! Host away: Mayor Puddle is having tea with the countdown of game.snapshot.hostReturnAt. Room closed (net.leaveReason): a clear message and back on the own island.
4. ISLAND ACTIVITIES (play/island-actions.js): port the client half of the old mosslight/main.js. All host rules are in src/sim/sandbox.js. Old places: use() 1184, building 1013-1034, pop and destination 1059-1183, journal 1238, dragons 160-358, cars and pistol 366-600, chimes 601, guide texts in update() 683-850, ring and pad checks in frame() 1640. Every activity of the old README must work again with one context button and the label Pick, Light, Fish, Gather, Open, Pop, Drive, Exit, Ride, Feed, Build. frame.spot is the ghost block.
5. Journal, map with fast travel (session.self.travel), emote wheel and bubbles, wardrobe with levels and stickers, settings (Reduce motion, volumes, calls). Profile (ui/profile.js) in game.storage key `profile` by DESIGN 9.3: sends act('look', { look, xp, seen }) after every join, adds XP once after results, merges on conflict, the game never waits for it.

TESTS test/play-*.test.mjs without a browser (openParty): own body and the host's copy stay within 0.3 m at 120 ms latency and 5 % loss, a warp is obeyed and acknowledged, a shove is applied once, somebody who is carried sits on the carrier, taking a body back after auto, profile merge, each island activity once. Pictures: test/demo/ui.js with still() and live() from test/demo/live.js at 1280x720, 390x780, 780x390, 320x568 for title, gathering, call, play of three events, podium, pick, results, host away.
DONE when a stranger on a phone can go from the link to the results without a question, and all old activities work.

#### world: Island, light, water, sky, cars, dragons, speed, sound and music

Files: `src/world/**`, `src/audio/**`, `test/world-*.test.mjs`, `test/audio-*.test.mjs`, `test/demo/world*.js`

You make the island look, run and sound premium. src/world/index.js is a working first version that drives the old render modules from the Frame. Read first: docs/PLAN.md 3, 7 (with the colour trap), 8, 9, 10 (pictures on this server), src/core/types.js (Frame, IslandView, SoundView), src/world/index.js. Then docs/DESIGN.md 7, docs/CODEMAP.md 7, 8, 10, 11, shared/docs/gfx.md and audio.md. PLAN wins over DESIGN. Direction: a storybook you can fall into. Keep the shapes of the island and the blossom trees of the old game, its look is loved.

CONTRACT. createIsland({ root, game }) returns IslandView: canvas, scene, camera, gfx, particles, fx, quality, handlers, night, load(progress), update(frame), render(frame), event(name, args, frame), element(hit, frame), saddle(slot), dispose. You read frame.world for what players changed, frame.field during events, frame.fest.hour, twist, champ and phase for the sky and the dressing. You draw no people and nothing of frame.ents (cast does). Keep the __QA__ switch that makes test pictures cheap. Do not touch tree order or collision data in src/rules.

IN THIS ORDER:
1. BOOT AND CHUNKS. Loading in slices of at most 50 ms with progress. Playable with the home island, the far coast and Dragon Lands follow in the background, never in one frame. Player blocks and static things in 16 m chunks with culling: a placed block rebuilds one chunk (under 4 ms), today 45-70 ms. Goal on a phone: 75 draw calls and 200k triangles for all of the world.
2. LIGHT. One sun with real shadows around the player (createSun), hemisphere light, sky and fog, blended over 6 s to the six moments of DESIGN 7.1 by HOURS[fest.hour]. Lit windows, lamps and fireflies at night. Replace the painted shader by standard materials with vertex colours where you can, else apply the fix of PLAN 7 when post is on. Compare pictures before and after: it must be richer, never greyer.
3. WATER (shallow #7FE3D2 to deep #1C7E9C, foam at the shore, sparkle, rings from feet, ducks and shots) and GRASS (instanced, wind, bends away from people, stays off paths, blocks and stages).
4. FESTIVAL DRESSING (new, world/dressing.js): the Lily Stage as a giant water lily exactly on stages[0] (r 10.5, y 1.2, today people stand on nothing), bell with the programme board, podium on the green in `home`, bunting and lanterns, building plots, clouds of Sunspire, paper lanterns with names in the ceremony, the lighthouse that burns in fest.champ.color with a turning beam and fireworks on fx 'light'.
5. CARS AND DRAGONS: at most 4 draws each by merging, distant ones simpler. saddle(slot) returns the seat as Object3D for a driver, rider or dragon rider after update(), and null otherwise. Remove the skeleton hook `riders` together with the integrator. Car details: wheels, skid marks, spin, spray on wet road. Breath from frame.shots (breath >= 0) and from element().
6. POST AND QUALITY: createPost with bloom, grade and vignette by level, budgets of PLAN 9 through island.quality, weather by twist (rain, fog, wind) and blossom petals, god rays only on high.
7. AUDIO (src/audio): createSound() returns update(frame), event(name, args, frame), ui(name), enable, dispose. Music follows fest.phase and EVENTS[id].music: free and gather `island`, at night `cozy`, romp `chaos`, gallop `turbo`, sneaky `lounge` with silence on the whistle, finale `battle` with intensity per phase, ceremony `village`. Change this mapping if a rendered sample fits better. Golden Rush raises intensity and tempo. Effects for every row of DESIGN 7.4 and every name in FX: squirts from frame.shots with position, splat and a pip that rises with the drops, quacks with an own voice per slot, the slide whistle of a tossed duck, BOING, tick of the hot duck that speeds up, sheep and one bad human baa, Mayor's croak per syllable, sneeze with half a second of silence before it, engine, wings, steps by ground, creek, sea, crickets. Quack Day turns every effect into a quack. In Counting Sheep no sound may tell a fake from a real sheep, except its Baa. Nothing louder than the music plus 6 dB, at most 24 voices.

TESTS: chunk rebuild touches one chunk, all files import in Node where they do not need WebGL, every FX name and every PHASE has a decision in audio (cue or deliberate silence), pictures of all six moments, the Lily Stage and Dragon Lands from test/demo/world.js, stats() before and after. There is no GPU here: count calls and triangles.
DONE when the budget table of PLAN 9 holds and the six pictures would sell the game.

#### cast: Travellers, ducks, the turtle, all event things, effects, models, cover

Files: `src/cast/**`, `art/**`, `test/cast-*.test.mjs`, `test/demo/cast*.js`

You own everybody and everything that moves except cars and dragons. src/cast/index.js is a working first version with the old avatar and coloured balls. Your work decides whether people laugh. Read first: docs/PLAN.md 3, 7, 8, 9, src/core/types.js (Frame, Actor, Entity, Shot, CastView), protocol.js (KINDS with the meaning of state and value, FORMS, CARRY, BOSS, FX), content.js (COSMETICS, LOCALS, SPLASHERS, EMOTES). Then docs/DESIGN.md 3.4, 4, 7.2 to 7.4, 9.3, shared/docs/gfx.md and assets.md. PLAN wins over DESIGN. The old src/cast/actor.js and wings.js and the ducklings in src/world/wildlife.js show the loved shapes: sun hat with sprout, backpack, patchwork wings.

CONTRACT. createCast({ island }) returns load(progress), update(frame), event(name, args, frame), portrait(look, color, size), root(slot), dispose. update runs after island.update. Use island.particles, island.fx and island.quality. Yaw 0 looks to -z: rotation.y = -yaw. Never write into the frame. Standard materials that cast and receive the sun's shadow.

IN THIS ORDER:
1. RIG (cast/rig.js, traveller.js, pose.js). One traveller = one SkinnedMesh with vertex colours, one bone per part, moved by code: at most 2 draw calls with gear instead of 61 today. Head 45 % of the height, big hands and boots, rounded shapes, five faces (happy, effort, shock, dizzy, smug), scarf with follow-through. Poses: idle with two fidgets, run, lean, skid, jump, flail, glide, wings, swim, aim, bucket swing, carry with both hands, duck overhead, throw, tumble, seat in a car and on a dragon (copy island.saddle(slot).matrixWorld), eight emotes, podium, snooze, bubble. Squash and stretch on jump, landing and hit. Wet stages with each drop. Scale from SCALES with big heads for index 3.
2. FORMS: duck (pop in 0.35 s, waddle, quack, own colour ring, cosmetic duck), heckler, sheep and dog. Sheep rule: a person as sheep and the derived sheep in frame.ents use the same mesh, walk, shadow and code path, without tag, lantern, colour or effect.
3. TAGS AND LANTERNS (tags.js): name, team colour with emblem, up to three or six drops above the head with a pip when one is added, the lantern on the back that grows 0.6x to 1.6x with glow rank, the crown under its beam of light. Everything on the head sits on the head at every scale.
4. THINGS (things/*.js): all kinds in KINDS as real little models, instanced where there are many. First the must events: hotduck (swells with value, red and hopping when state is 1), pod, honey, bubble, umbrella, fountain (turns, team colour, value as ring), throne with legs that walks and shivers when crowded, gate, clover, sheep, egg with parachute, ring, soap, barnacle, wave (foam ring with radius value / 8 m), marker, crown. Then crate, balloon, cart, bees, duckbomb, plot, item.
5. EFFECTS (effects.js): jets from frame.shots with droplets, splash crown and wet ring at the end point, bucket fan, 24 feathers for a duck, dotted arc of a tossed duck, spring flowers under everybody and a trail for the cannon (fx spring), confetti, stars, shock ring for bang, glow fireflies that fly into the lantern at the podium.
6. OLD MOSSBACK (mossback.js): always in the cove as a mossy islet with birdhouse and bubbles, 22 m long, shell exactly on SHELL of core/sites.js. In the finale the entity turtle plays BOSS acts with value as progress: rise, slap with raised flipper 1.4 s ahead, roll, burp with swelling cheeks, shake, inhale with closing eyes, sneeze, happy, doze. The eyes do the acting. MAYOR PUDDLE (mayor.js): toad with top hat and megaphone in a patchwork balloon over the next site with a beam of light, bobbing with his croaks.
7. WARDROBE: hats, wings, splashers, ducks and dances up to level 12 of DESIGN 9.3, the looks of the seven Locals, companions Dot and Biscuit that walk ahead towards the current goal. portrait() renders a head for the podium and results.
8. BLENDER for the heroes when the code versions stand: art/blender/mossback.py, mayor.py, traveller.py (parts with the same names as the rig), through testkit/blender.mjs only, export to art/export/*.glb, loaded as ./assets/<name>.glb with shared/assets.js, code version as fallback. Budgets in PLAN 8. art/CREDITS.md names the source and licence of everything.
9. COVER art/cover.jpg, 1600x900, real gameplay with a duck in the air (near the end, with the integrator).

TESTS: every kind in KINDS and every form has a drawer, no leak after 200 spawns and removes, a portrait for every cosmetic. Pictures from test/demo/cast.js with still() (all forms and kinds side by side) and live() (a real event). Budget: 8 travellers with gear and tags 32 calls on a phone, things and effects 30, 60k triangles for all people.
DONE when a picture of eight travellers at 320 x 180 is readable and funny, and nothing in the must list is a coloured ball.

### Integration

Everything is already wired once in src/main.js with the first versions, so integrate by verification, not by rewriting. Factories and order: createSession -> createIsland -> createCamera -> createCast -> createSound -> createUi -> createControls; per frame session.update(dt, controls.read()) -> rig.update -> island, cast, sound, ui .update -> island.render, driven by island.gfx.frame so that hitStop works.

1. Run `npm test` and `node build.mjs`. Fix imports, then check that DEFS (src/events/index.js), ACTS (src/sim/acts/index.js) and PRANK list exactly what is finished. The director, bell and menus read only these.
2. Remove the skeleton hook island.riders once world offers saddle(slot) and cast uses it. Check drivers, riders and dragon riders on a second screen.
3. people[slot].auto end to end: core sets it, session shows the host's copy and sends busy true, first input takes the body back.
4. hud.main.send and hud.act.send reach def.action. hud.cards sends { card, id }. Hint keys used by events exist in src/ui/strings.js.
5. Every row of FX is handled or deliberately ignored in cast, audio and ui. No fx per shot or per frame.
6. Profile: act('look') after every join, reconnect and host change. XP counted once per festival. Title "Play with friends" uses game.openRoom().
7. Post against the old shaders (PLAN 7, Colours): compare pictures of island, water, dragons and cars before and after.
8. Counting Sheep: two pictures of the same moment, shepherd and fake. Nothing may give the fake away (tag, shadow, walk, sound, map, order).
9. Balance with bare() for each event and head count 2, 4, 8, then one whole short day at normal tempo (9:30 to 12:00).
10. Write test/online.mjs (it still holds the old browser test, overwrite it) with the scenario of PLAN 10, using window.__qa (session, island, cast, ui, rig, controls, setTempo, frame; only when window.__QA__). Use draw: ['first', false] and shot timeouts of 60 s or more, software rendering is slow here.
11. Budgets: testkit/cli.mjs stats at 1280x720 and 390x780 against PLAN 9, room traffic with 8 clients in the fake room, checkpoint of a full island plus running event below 7,900 bytes, package below 8 MB with one copy of three.
12. README.md (how to play, modes, controls, architecture, tests, credits), art/CREDITS.md, cover 1600x900. onvo.json is final (category party, capacity 8). Leave mosslight/ and the old test files as they are: `npm test` still runs the old unit tests against them. The old browser tests (solo, adventure, coast, dragons, grove, traffic, ride-network, capture) drive the old DOM and are not part of the new suite.

### Risks

- Not done in the skeleton: a running event does not survive Make host or a host reload yet (the day goes on with the next event), and gather, picks, interludes, medals, twists, Rivals and island calls are not played. Core has this as steps 1 to 5.
- The client half of the old island activities (use(), building, fishing, cars, dragons of the old main.js) is not ported yet. If play runs out of time, existing features are missing. It ranks before journal and wardrobe.
- Motion budget: 113.8 of 120 messages per second measured in the fake room with 8 people. Nobody may add a stream or raise a rate.
- Counting Sheep is ruined by any leak between fake and real sheep (tag, shadow, walk cycle, sound, feed, draw order).
- The finale is the largest single piece. It must exist in a simple form before new pranks and twists are written.
- Post-processing or tone mapping breaks the colours of the seven old shaders unless each gets the fix in PLAN 7.
- Eight dragons in Egg Snatch and eight travellers on phones are the heaviest scenes. The old avatars cost 61 draw calls each and are still in the skeleton (266 calls with two players in the real room).
- Boot is still one long task. On this overloaded server players missed the lab's join deadline twice. Staged loading is the first task of world.
- The machine runs at a load of about 80: one software frame of the old scene took about 5 s, pictures 48 to 109 s. Prefer Node tests and demo pages, plan few screenshots.
- Balance of events with exactly two people depends on the Locals: too strong and friends never meet, too weak and it is boring.
- net.stats.retries was 29 of 72 events in the real room under heavy load. The cause is not yet known.
- Nothing was measured on a real GPU or a real phone. Frame rates on devices are unverified.

### Acceptance checks

- [ ] Two players (desktop 1280x720 and phone 390x780, 40 ms latency) join one room, see each other within 8 s, and a guest who walks 5 m with real keys or the touch stick appears within 0.3 m of that place on the host's screen.
- [ ] The host taps START THE FESTIVAL and a short day runs without further input from call to results: three events, interludes, the finale The Big Bath, ceremony, results. At normal tempo it takes between 9:30 and 12:00.
- [ ] Every event of the must list (Hot Duck, Splash War, Cloud King, Soggy Rally, Counting Sheep, Egg Snatch) can be started from the bell, shows a goal of at most six words, ends by itself and names the same winner on both screens.
- [ ] Three splashes turn a player into a duck for about 3.5 s on every screen. Another player can pick the duck up, throw it, and both screens show the flight.
- [ ] During an interlude the last-placed person gets three cards for 8 s while everybody keeps moving. The others read who is choosing.
- [ ] A third player who joins in the middle of an event controls a character within 5 s and sees a goal within 8 s.
- [ ] A guest whose connection drops for 3 s during an event keeps slot, colour, side and score. A guest who leaves is replaced by a Local in the same place within 2 s.
- [ ] Make host during a running event: the new host continues the same event, clock within 1 s, scores equal, and the event ends normally.
- [ ] The host reloads the page in the finale and returns within 60 s: the others see 'Mayor Puddle is having tea' with a countdown, then the finale goes on with the same scores and a clock within 5 s.
- [ ] When the host leaves for good, every guest gets a clear message and is back on their own playable island.
- [ ] In a solo game without a room, Festival with the Locals runs from the title to the results and shows XP and at least one unlock after the first festival. The unlock is still there after a reload.
- [ ] On the Open Island picking shards, lighting a shrine, fishing, guiding a duckling, placing and removing a block, flying through a ring, driving a car with a passenger, riding a dragon and waking a shrine with its breath all work and show on the other player's screen.
- [ ] An island saved by the old version loads with its blocks and progress.
- [ ] In Counting Sheep a screenshot of the shepherd's screen shows no name, colour, lantern or shadow difference between a person and a real sheep.
- [ ] With two players in one room at 390x780 the game stays at or below 200 draw calls and 400k triangles during Hot Duck, on the green and in the finale.
- [ ] No HUD element or button lies outside the ONVO insets or covers the character at 1280x720, 390x780, 780x390 and 320x568, and all buttons are at least 44 px.
- [ ] The Lily Stage, the fountains, the throne, the sheep, the egg, the turtle, the Mayor's balloon and the burning lighthouse are visible models, not placeholders.
- [ ] Eight players firing at once in the fake room stay below 120 motion messages and 12 events per second, no frame or checkpoint is refused, and npm test passes including all old rule tests.
- [ ] The real-room test ends without page errors, without warnings in net.stats and without refused messages.
