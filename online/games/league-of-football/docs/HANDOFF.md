# Handoff: League of Football

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 54 pass, 0 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs league-of-football`): inconclusive (the quick check timed out on the busy server, run it again).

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

3v3 hero football where every completed pass overcharges the ball. A fully charged ball scores a goal worth two, but explodes after five seconds and throws everybody through the stadium. Real people on both teams, bots and bot goalkeepers fill every gap, three heroes with skills and ultimates, half-time cards that change your body, golden goal with growing goals, replays, MVP and one teasing award for everybody.

Strategy: The rules are rebuilt as a small headless deterministic simulation (src/sim, 60 Hz) on shared/net.js, because the original logic hangs on rendering and on another platform's client. The original characters, posters, HUD frames, turf, sounds and music are kept. The 19 original clips plus 7 computed keeper poses are already baked to plain joint rotations by running the original rig in Node (238 KB, 0.0 mm deviation measured), so the motionbricks library and its worker do not ship. The 31.6 MB splat is replaced by a 453 KB dusk skyline panorama baked from it, with real geometry for stands, crowd and goals still to be built. A walking skeleton exists and runs: 8 of 8 Node tests pass, a real two-player room test (desktop host, phone guest) passes from lobby to a goal shown on the phone, the package is 5.78 MB.

Format: html, seats: 8. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/league-of-football.json`.

### Work packages

#### core: Rules, net, bots, tests

Files: `src/protocol.js`, `src/data/tuning.js`, `src/data/arenas.js`, `src/data/modes.js`, `src/data/bots.js`, `src/data/awards.js`, `src/sim/*.js`, `src/net/**`, `src/dev/**`, `tools/soak.mjs`, `test/core-*.test.mjs`, `test/online.mjs`, `art/credits/core.md`

Read BRIEF.md, docs/PLAN.md (all of it, sections 5 to 8, 12 and 15 are yours) and DESIGN.md sections 2, 3.1, 3.3, 3.4, 4, 8, 9, 10. Game folder: /home/games/online/games/league-of-football.

STATE: a complete match already runs in src/sim (step(), about 0.2 to 0.5 ms per step on this busy server), rules.js, client.js, frames.js and replay.js work in the fake room, 8 of 8 tests pass, test/online.mjs passes with 2 players in 20 s. Your job is to turn this first draft into football that friends want to play for an hour, and to prove it online. Other packages import your exports from the first minute: never rename or remove exports or fields of src/protocol.js, src/sim/index.js, src/sim/state.js, src/sim/play.js, src/net/client.js. Adding is fine. src/sim/powers/** and src/data/{heroes,boosts,cards}.js belong to the powers package, you only call its hooks.

DO IN THIS ORDER
1. BALANCE with `node tools/soak.mjs 20 3 pro` (also 1 and 2 per team, rookie and legend). Targets for 3v3 pro, 2 x 1:30: 5 to 9 points per match, 35 to 60 % of them from Flux goals, 2 to 4 overcharges per minute, 1 to 3 Overloads per match, 8 to 14 possession changes per minute, out of control under 12 %, blue share 45 to 55 % over 60 matches, golden goal under 25 %, stuck ball under 1 s per match, own goals under 0.3. Last run (4 matches): 14.3 points, 46 %, 9.5 overcharges and 0.3 Overloads per match, 13.0 changes, 47 % blue, 0.5 own goals, 2.4 s stuck, 15.5 ultimates and 14 skills per match (ultimates should be about 1 to 2 per body and match). Bots shoot too early and too accurately, the Warden bot saves too little, bots hardly ever lose the bomb. Wardens and bots must be beatable and readable: visible wind-up, honest reaction times, no speed cheats. Read the habits in data/bots.js (earlySlide, longShot, passOnly, hops, points, chaser, sleepy) and use them, plus short bubbles through the `say` event.
2. FEEL. One-touch buffer 0.35 s, shot grace 0.12 s after a steal, poke, slide, shoulder steal, clash, ankle breaker, trap radius, aftertouch, lob, volley, header, wall pass. No dead situations: ball in a corner, behind a goal, on top of the goal net, under a body, resting on the crossbar. The half ends only when no shot is in the air (limit that wait to 2 s). Kick-off must be fair (keep the jitter in lineUp).
3. WARDEN AS A PERSON. Stick moves in the zone, a gentle lean to the right side when the stick is idle and a shot comes, SHOOT dives towards the stick, holding the ball 3 s at most and nobody can tackle it, SHOOT = punt with hold for power, PASS = throw, HOP = jumping catch. With 7 or 8 people the Wardens swap with a team-mate at half-time and at every rematch. A person may ask for the job in the lobby: add an action `keeper {on}` handled in rules.js and shown in roster/lobby view as `keepers: [seatId|null, seatId|null]` in shared `match`.
4. ONLINE POLISH in client.js and frames.js. (a) Receiving: when the free ball on my clock comes within trap radius of my predicted body with a relative speed below PLAY.trapSpeed, treat it as mine at once for up to 300 ms until the host confirms, then hand back softly. (b) Own dash and blink through foreseePower() of the powers package (already called in foresee()). (c) No visible jump of the ball or of my body at 45, 120 and 200 ms round trip with 20 ms jitter and 5 % loss: write a test that measures the largest correction per frame of ViewFrame (target: ball under 0.35 m, own body under 0.25 m outside of knocks). (d) Events fire exactly once and in step with the picture, own kick, hop, slide and poke at the press. (e) No allocation-heavy code per frame.
5. FLOW. Join in play, `watch`, `jumpIn`, `hero` (applies at the next goal or half-time), leave, drop, return, 12 s idle autopilot, host reload from the checkpoint (score, clock, half, cards, stats, series survive, 3 s count), Make host through handover (places and ball too), phase host-away freezes everything by itself, rematch keeps series and teams, team sizes when somebody leaves in the lobby or between rounds. Empty nets and growing goals in golden goal, mercy at 6. Skip replay by votes. Best goal: results().replay is the event time, client.playBest(at) must work on the results screen as long as the clip is kept.
6. AWARDS and MVP: everybody except the MVP gets exactly one award that fits what he did, people before bots when a title is contested, never a wrong number. Combos that need no powers code: fullHouse, slamDunk, demolition, pinball, tookOne.
7. P2 when 1 to 6 are done and tested: DUEL (mode duel, one hero a side plus Wardens, first to 5 or 4:00, the one who conceded picks one of three cards in a 5 s break, arena undercage with its mesh roof). Leave `ready: false` until it is played through by bots in the soak tool and tested. P3: CHAOS CUP scheduler (every 40 s call startCard/endCard of powers).

TESTS (node --test, all fast, keep files under about 15 s each): completed pass rules (4 m, first touch, steals keep charge and fuse), wall pass once per 1.5 s, Overload radius and carrier flight, shot spends charge, Flux goal counts 2, own goal and parried shots, one-touch buffer, grace after a steal, Warden zone and 3 s limit, golden goal growth, mercy, half-time draft, perTeamFor for all counts from 1 to 8, unique heroes in a team, awards, checkpoint under 7.9 KB and handover under 7 KB with 8 people with long names, garbage input. Fake room: 1, 2, 5 and 8 people, late join and jumpIn, leave, drop and back, transfer to another host in play, host reload, rematch, 5 % loss with 120 ms, room.assertClean() (budgets) every time.
test/online.mjs: the full scenario of PLAN section 12 in about 60 s, draw false, with real clicks and touches for guests. Must pass twice in a row.

src/dev/qa.js is the shared helper for pictures and tests: keep every function working, add what others ask for.

DONE WHEN: soak targets are met for 1v1, 2v2, 3v3 (print the final table in your message), all tests pass, test/online.mjs passes twice, a snapshot stays under 700 characters in normal play. Report exact commands and results, and everything that is still wrong.

#### powers: Skills, ultimates, elements, cards and all effects

Files: `src/data/heroes.js`, `src/data/boosts.js`, `src/data/cards.js`, `src/sim/powers/**`, `src/view/fx/**`, `test/powers-*.test.mjs`, `art/credits/powers.md`

Read BRIEF.md, docs/PLAN.md (sections 5 to 9, 11, 12, 15) and DESIGN.md sections 2.2, 2.4, 3.4 to 3.9, 7 (juice table). Game folder: /home/games/online/games/league-of-football. You own the magic: its rules (src/sim/powers, headless, deterministic, only w.rng) and its picture (src/view/fx, three.js). Highlights of this game come from you.

STATE: src/sim/powers/index.js holds the complete interface with comments. Only Kira's skill and ultimate work. flight.js has zigzag, phase and laser. src/view/fx/index.js draws a plain ball, a trail, flat zone shapes and a few particles. The numbers of all heroes, elements and cards are in src/data and come from DESIGN. Keep all exports and their meaning, split the inside into files as you like. Everything you store on bodies, balls and the world must be plain data (it goes through checkpoints and snapshots only what protocol.js knows). Need another wire field: ask through your report, core may append.

P1 RULES, in this order
1. NOVA: VOID BLINK (jump up to 5.5 m through bodies and ramparts, ball included, lands inside the pitch, within 1.6 m of a rival's ball she takes it, after-image 0.35 s before the steal counts) and VOID SINGULARITY (hole up to 12 m away, 1.4 s pull in radius 8, then rivals out at 12.5 m/s and the ball to Nova). ZANE: VOLT SURGE (2 s at 12.5 m/s, touching a rival zaps 0.5 s and frees the ball, two at most, hits the ground only) and THUNDERSTRIKE (5 s, speed x1.3, cannot be knocked, next shot 38 m/s and zaps the Warden). WARDEN: ROCKET FIST and GIANT MITTS (b.mittsUntil, already read by sim/warden.js). Hits on others always have 0.15 to 0.5 s wind-up with a ground marker. foreseePower() must return the instant part of every skill, the guest's client predicts with it.
2. FLIGHT for every passer who exists in P1: frost (ice strip), void (0.30 s phase from 0.25 s), volt (zigzag), rune (laser). IMPACT for charge 3: FREEZE, IMPLODE, CHAIN. onImpact is called for bodies, walls, posts, goals and must fire once per shot. The banner names both effects, so include the two hero names or elements in the `impact` event as documented fields.
3. Cards that are dealt today but whose special rule is still missing: banana (drift 2 degrees), heavy (sprinting into a carrier frees the ball), stamp (passCharge returns 2 every 10 s). Do these first or set ready to false. Check every other card in the soak tool: all 12 dealt cards must be felt but not decide a match alone.
4. botPower for each hero with sense: dash or blink out of pressure, surge at the carrier, ultimates when it changes something (2 or more rivals near, a loose ball, a rival about to shoot), by level. Core lowers how often ultimates charge, today it is 15 per match.
P2 RULES (ready stays false until rules AND effects work): BRAX rampart and earthshaker, PIP fake out (fake balls are balls with fake: true, you move them yourself with stepBall, only his team sees which is real through ViewBall.fake) and big ball, AYLA updraft and hurricane (w.env.wind), quake, boom and gale effects, LAST LAUGH, GOLDEN SOCK, WIDE LOAD, combos bowling, delivery, magicTrick, horizon, paperPlane. P3: chaos cards.

P1 PICTURE (src/view/fx). Division of work: everything attached to the ball, a zone or an event point is yours, everything attached to a body (ring, name, load ring, ice block) belongs to heroes, nets and stadium light to arena.
- BALL: a beautiful fantasy football with a painted panel pattern (canvas texture, gold and ivory), readable spin, blob shadow, always visible against the grass (thin bright rim). Charge 1 trail in the passer's colour, 2 glow and hum ring, 3 white-hot core, ring of fire on the grass that shrinks with ball.fuse, sparks, growing pulse in the last second. Landing ring for high balls, ribbon trail with colour and width by speed and charge.
- FLIGHT and IMPACT pictures per element that can be told apart in half a second without reading. OVERLOAD: dome, shock ring, turf clods, flying boots, scorch mark for 10 s.
- SKILLS and ULTIMATES: ground marker in team colour in the wind-up, then ice lane with skate marks, vortex with ice crystals growing from the grass, blink after-image and tear, singularity with bent light rings and an accretion disc, surge lightning, thunder column. Zones are drawn from ViewFrame.zones (a late joiner must see them), events only add spice.
- Kick puffs by power, PERFECT spark ring, clash burst in two colours, slide spray, post sparks, goal burst in the scorer's element, gold rain in golden goal. Screen shake with world.fx.shake and freeze with world.gfx.hitStop exactly as in the juice table, all switched off by ctx.reduce, never more than three flashes per second.
- Same colour everywhere: ELEMENT in src/view/look.js. Budget: at most 25 draw calls and 60 k triangles for all effects together, 1200 particles on desktop and 400 on phones, two pooled point lights that always exist, no new material or shader during play, everything created in load() so gfx.warmup compiles it.

TESTS test/powers-*.test.mjs: each skill and ultimate from a set scene (use createWorld, fillTeams, put bodies, press), counterplay (hop over ice and surge, leaving the circle in the wind-up), immunity after a status, impact fires once, phased balls cannot be touched, blink never leaves the pitch, determinism with the same seed, no zone list above 15.
PICTURES: use window.__qa (PLAN section 12) to set up every effect in the real game, look at each picture yourself and improve until it could be on a store page. Keep the pictures in the scratchpad.

DONE WHEN: all P1 powers work for people and bots, all your tests and the core tests pass, `node tools/soak.mjs 6 3 pro` has no invalid numbers, you have looked at pictures of every P1 effect. Report which heroes and cards are complete, with commands and results.

#### arena: Stadium, camera, light, performance

Files: `src/view/index.js`, `src/view/look.js`, `src/view/camera.js`, `src/view/arena/**`, `art/export/arena/**`, `art/blender/arena/**`, `tools/bake-skyline.mjs`, `test/arena-*.test.mjs`, `art/credits/arena.md`

Read BRIEF.md, docs/PLAN.md (sections 5, 9, 10, 11, 12, 15), DESIGN.md sections 3.2, 6 and 7, CODEMAP.md for the original stadium, and look at league-of-football.jpg in the reference screenshots. Shared toolbox: /home/games/online/shared/docs/gfx.md and assets.md. Game folder: /home/games/online/games/league-of-football.

STATE: src/view/index.js starts the renderer (createWorld), loads and draws the parts arena, heroes, fx, camera. The pitch has correct sizes, lines and goals, stands are bare boxes, the city panorama assets/arena/skyline.webp (4096 x 865, 360 degrees, -14 to +62 degrees, transparent at the bottom, holes at the lower edge that the stands must cover) stands behind them. Real pictures show: far too dark, heroes hardly visible, no crowd. Fix the light first, within your first 15 minutes, because all other packages judge their work in it.

KEEP the exports: createView(root) with { ctx, world, camera, load, ready, loop, draw, event, toWorld, aim, project, screenOf, options, show, viewport, handlers, dispose }, createCamera, createArena, LOOK, COLORS, ELEMENT. Add what you need.

BUILD, in this order
1. LIGHT AND LOOK: a night match painted like the posters. Dusk sky from violet to orange, warm key light, cool rim, bright readable pitch, saturated colour only for elements, gold and cyan only for architecture. The hero and the ball must be the brightest things on the grass. Shadow map 2048 over 32 m around the focus (1024 on phones, blob shadows on low). Bloom only on real light sources.
2. GRAND COLOSSEUM: grass with mowing stripes, blade detail near the camera and worn spots at the goals, ivory lines with small gold inlays at centre spot and corners, cut corners as in src/data/arenas.js (corner 4.2, the walls must stand exactly where the ball bounces), glass walls in gold frames that ring when hit (event `wall`), goals with round posts and a real net that bulges at the hit point of a goal (event `goal` carries p) and grows with frame.goalW, goalH and goalX in golden goal. Two tiers of navy stone stands with gold ribs and cyan lamps, floodlight crowns, light shafts, a tunnel, giant banners with the three posters, statues of Kira and Nova 14 m high behind the goals and Zane above the tunnel (idea: the hero models posed with createPoser from src/view/heroes/clips.js, enlarged, one stone material, merged). The FLUX CRYSTAL over the centre spot drops the ball at the kick-off (frame.kickoff === 2, ball falls from 9 m), glows with the ball's charge and shows score and clock on four faces.
3. CROWD: instanced cards from a small painted atlas (4000 desktop, 900 phone, 300 low), blue half and red half, moved in the vertex shader: idle sway, wave, jump at goals of their side, duck while a charge 3 ball ticks, louder and livelier on the trailing side.
4. CAMERA (table in DESIGN section 7): attack is always up, also for red. Focus 65 % hero, 35 % ball, wide when the ball is more than 12 m away, portrait phone frame with the hero at 58 % of the height, use viewport insets. No nervous motion: damp both axes, small dead zone, never through walls or stands. Also: walk-in sweep in phase intro, orbit around the scorer in phase goal (view of heroes: event goal, slot s), three replay shots while frame.replay is true (behind the ball, inside the net, low at the touchline, chosen per goal), broadcast view from the touchline for watchers (frame.me === -1), podium view for show('podium'): the heroes package builds the podium at the centre spot facing +z with the MVP at (0, 1, 0), camera about (0, 2.2, 8.5) looking at (0, 1.4, 0). Menu orbit inside the pitch, never inside the stands. Shake, FOV kicks and zoom from the juice table, all quiet with ctx.reduce. aim() must stay exact for the mouse, including the height inside the goal.
5. SPEED: budgets of PLAN section 11 for the whole picture: 140 draw calls and 350 k triangles on desktop, 90 and 180 k on phones, shadow pass included. mergeStatic or instancing for everything that stands still, quality(settings) for crowd, shadows, shafts and post, no allocation per frame, constant number of lights, no compile during play. First picture after about 5 MB: load the rest behind the menu.
6. P2: THE UNDERCAGE (32 x 22 m, black steel mesh, roof at 9 m, violet and teal lanterns, crowd against the cage, glowing lines). P3: SKYFORGE (brass platform over clouds, airships as stands, four steam vents). The integrator adds a finished arena to READY_ARENAS.

Tools: `node /home/games/online/testkit/blender.mjs script.py` for models, scripts in art/blender/arena, export GLB with meshopt and WebP into art/export/arena (it ships by itself as assets/arena). Load through ctx.assets only, never three's loaders by URL. CC0 sources only, list them in art/credits/arena.md.

TESTS: test/arena-*.test.mjs for pure parts (camera stays inside bounds for ball positions all over the pitch, both sides, all four rigs, toWorld and aim are mirrored correctly for red). PICTURES in the real game as described in PLAN section 12: title, kick-off, midfield, near goal, corner, goal with bulging net, replay shots, golden goal, on desktop, phone portrait and phone landscape. Look at every one and improve until it looks like a store page. Print world.gfx.stats() for each.

DONE WHEN: the Colosseum looks premium on all three views, budgets are met, tests pass. Report draw calls and triangles per view, file sizes, and what is not finished.

#### heroes: Characters, kits, animation, podium

Files: `src/view/heroes/**`, `art/export/heroes/**`, `art/export/ui/face_*.webp`, `art/export/ui/portrait_*.webp`, `art/blender/heroes/**`, `tools/bake-clips.mjs`, `tools/paint-kits.mjs`, `tools/render-portraits.mjs`, `test/heroes-*.test.mjs`, `art/credits/heroes.md`

Read BRIEF.md, docs/PLAN.md (sections 3, 5, 9 to 12, 15), DESIGN.md sections 3.5, 3.9 and 7, CODEMAP.md sections about the rig and clips. Game folder: /home/games/online/games/league-of-football.

STATE: the three original models (about 6400 triangles, 24 joints, one 1024 texture, 1.8 m tall, no clips of their own) run on the pitch with baked clips. src/view/heroes/clips.js loads art/export/heroes/clips.{json,bin} (26 clips per hero: idle, walk, run, sprint, strafe_left, strafe_right, kick_power, kick_pass, kick_loft, slide_tackle, jump_header, knockdown_fall, knockdown_recover, ult_blast, gk_*, and keep_ready, keep_shuffle, keep_diveL, keep_diveR, keep_hold, keep_throw, air_tuck) and has a small pose player: start(), add(clip, seconds, weight, 'upper'), apply(). It needs no AnimationMixer and is a pure function of time, so replays and slow motion work. tools/bake-clips.mjs makes the clips by running the original rig in Node, extend its MADE table for more overlay poses. The Warden borrows Nova's model, Brax, Pip and Ayla borrow models too. Keep the exports createHeroes(ctx) with { load, update(dt, frame, time), event(name, data, info), anchor(slot, part), show(kind, data), dispose } and never let a missing model crash the game.

BUILD, in this order
1. MOVEMENT THAT LOOKS RIGHT: feet match the ground speed, blend gaits without popping, strafe and backwards running when velocity and facing differ (always for Wardens), lean into turns and at sprint start, quick stop, head and chest follow the ball, small breathing. IMPORTANT: the ball leaves the foot at the moment of the press, so kick, pass, lob, volley, header and poke clips must start just before their contact frame (find the frame in the clip by foot speed) and follow through. The same for throw and punt.
2. EVERY STATE FROM ViewBody: act and at (table ACTION), status and left: knocked (tumble in the direction of flight, lie, get up), frozen (ice block mesh around the pose, slides), zapped (shiver, hair up), lifted (flailing), pancake (flat, crawling). Flags: sprint, charging (wind-up pose with frame.load for me), slippery (windmill arms), immune (soft blink), auto, overdrive (rim in the element colour), holding (ball in gloves), calling (raised arm), phased (transparent). Overcharged ball at the feet: panic run in the last second. Start from any frame, events are only extra.
3. KITS: today the night light tints everybody. Write tools/paint-kits.mjs (Node, sharp): from the UV triangles by joint (torso, hips, upper legs = shirt and shorts, lower legs = socks) minus skin-coloured pixels it makes one mask per hero (512 px WebP). A material patch (patchMaterial or toonMaterial of shared/gfx.js) colours shirt, shorts and socks in the team colour #2e8bff or #ff3b4e, hair, skin and gloves stay. Toon shading in two or three steps, cool rim, shirt number. Two same heroes in different teams must be told apart at 40 px, and every hero by silhouette.
4. THINGS ON BODIES (yours, not the effects package): team ring (blue circle, red diamond) with flux arc, stronger ring for me, name tags above people only (createLabels, `(auto)` behind the name), CALL icon, load ring at my feet with the gold zone from PLAY.perfect, target marker under the team-mate frame.target, flames of ROCKET BOOTS and every other `look` of data/boosts.js: big head, springs, banana boots, gum, long legs, tiny, armour, stamp, holster, hourglass, colossus. Use anchor points and shared geometry.
5. WARDEN MODEL (P1): 2.3 m, lantern head, enormous gloves, brass and navy, built in Blender from rigid parts, each bound to one of the 24 joints of Kira's skeleton (no skin weights), 5 to 7 k triangles, one 512 to 1024 atlas, exported as heroes/warden.glb with the same joint names so that the clips work. Giant Mitts scales the gloves.
6. EMOTION: goal celebrations (6 dances as pose keyframes on the same skeleton, the scorer dances, friends run to him, rivals are sad), walk-in line-up, half-time cards popping onto the body, results: show('podium', results) builds a golden podium at the centre spot facing +z, MVP at (0, 1, 0) dancing, the winners behind, the others clap (results.rows and mvp carry slots). show('match') removes it.
7. FACES: face_kira, face_nova and face_zane exist (cropped from the posters, 192 px WebP). Add face_warden and later the others.
8. P2: BRAX (basalt blocks in brass bands, furnace chest, shoulders twice as wide as the hips), PIP (round brass diving helmet with a glowing porthole, wind-up key, huge boots, size 0.82), AYLA (white porcelain mask with two mint slits, feather cape of eight stiff planes, long legs), same method as the Warden, plus face_<id>.webp and portrait_<id>.webp (600 x 900) rendered from the model.

BUDGET for all 8 bodies: at most 24 draw calls plus shadows, 70 k triangles, one shared material per hero and team, no allocation per frame, bodies off screen or far away update their pose at half rate, everything created in load() so that nothing compiles during play. Traps: never measure a skinned model with Box3, set frustumCulled false or give real bounds, glTF textures use flipY false.

TESTS test/heroes-*.test.mjs: every ACTS and STATUSES entry has a look, poses stay finite and normalised for random ViewBodies, feet slide under 0.15 m per step between 2 and 9 m/s, masks exist for every ready hero, model joint names match clips.json. PICTURES in the real game with window.__qa (PLAN section 12): run, sprint turn, shot, slide, dive left and right, each status, each card, podium, line-up, close-ups of all heroes in both team colours. Look at every one and improve it.

DONE WHEN: P1 list is complete and seen in pictures, tests pass. Report triangles, draw calls, sizes, commands and results, and what is missing.

#### interface: Screens, HUD, controls, sound

Files: `src/ui/**`, `src/audio/**`, `src/style.css`, `src/data/strings.js`, `art/export/ui/hud_*`, `art/export/ui/icon_*`, `art/export/ui/card_*`, `art/export/ui/logo_*`, `art/export/ui/font_*`, `art/export/audio/**`, `test/ui-*.test.mjs`, `art/credits/interface.md`

Read BRIEF.md, docs/PLAN.md (sections 5, 7, 9, 12, 13, 15), DESIGN.md sections 5, 6, 7 (sound, juice table), 8, 9, and the shared docs stage.md, input.md, audio.md in /home/games/online/shared/docs. Game folder: /home/games/online/games/league-of-football. You own what people read, press and hear.

STATE: src/ui/index.js wires shared stage.js and input.js completely: title, lobby with posters, options, HUD basics and all controls work, skin `glass` with gold accent. src/audio/index.js plays the originals and a few ready sounds. Keep the exports: createUi(root, { game, client, view, sound, canvas }) with { stage, input, changed, load, loading, ready, screen, poll(dt, frame) -> control, frame(dt, frame), event(name, data, info), handlers, dispose } and createSound() with { audio, ui, frame, event, enabled, dispose }. Data sources: ViewFrame (types at the end of src/protocol.js), client.net.shared (lobby, match, roster, draft), events. Actions: client.press(name, data) for buttons, client.act(name, data) for requests.
TRAP: <img src="./assets/..."> and CSS url() to package files stay empty in the sandbox, use await view.ctx.assets.url('ui/x.webp'). stage.toast needs an icon.

BUILD, in this order
1. CONTROLS, the part people feel first. Table in DESIGN section 6. One big button: SHOOT when the ball is mine, coming to me or in the air near me, TACKLE when rivals have it. Hold loads the shot (PLAY.loadTime, gold zone PLAY.perfect sends q: true), release shoots, tap is a quick shot. PASS: tap = ground pass to frame.target or the direction, hold 0.22 s = lob, without the ball = CALL. SKILL and ULT: tap = sensible direction, drag to aim on touch, mouse direction on desktop. HOP. Emotes on T, 1 to 6 and by tapping the portrait. MASH while frozen on any button. Frozen or knocked players see why nothing happens. Mouse aims at the pitch or into the goal including height (view.aim). Touch: floating stick on the left 40 %, sprint beyond 85 % of the stick, button sizes and places of the DESIGN table, never under the ONVO bar, notch or thumbs, portrait and landscape, left-handed mirror. Gamepad complete. Optional classic keys (arrows, D, S, Space, F, Q). After losing focus nothing may stay pressed.
2. HUD: scoreboard in the original gold frame (hud_scoreboard.webp) with team names and series, clock, charge pips with fuse seconds that shake at 3, one coach line (TEXT.coach by frame.situation), my plate with face, name, flux, ability buttons with medallion art, cooldown and ready glow (the two labels overlap today), feed (steals, Overload victims by name, Flux goals), edge arrows for ball, callers and bomb (stage.hud.pointer with view.project), PERFECT, SAVED, ANKLE BREAKER, FLUX CLASH, OVERLOAD, skill banner of an ultimate with portrait in team colour. Goal banner: scorer, passers, km/h, +2. Everything readable on a 360 x 640 phone, body text at least 14 px, font Kenney Future Narrow (CC0, as woff2 through assets) for numbers and titles.
3. SCREENS: title with the three posters and a proper logo, PLAY WITH FRIENDS and PRACTICE. Lobby through stage.flow with a WARM UP button that hides the lobby (stage.play(), controls on, BACK button) so that people can kick the ball while they wait, Warden wish button (client.act('keeper', { on }), hide it if the host refuses). Walk-in with the two silly team names and reroll for the host. HALF-TIME cards from shared.draft (keyed by slot, 8 s ring, wild card in gold, choices of the others appear live). JUMP IN as <hero> or just watch for people without a body (roster has no row with my seat) while lobby.phase is play, watcher bar with score and a JUMP IN button that stays. REPLAY frame with SKIP and votes (match.skipVotes, skipNeed). Results: score, series, MVP, one award card each, table, best goal button (client.playBest), REMATCH votes. Host away, reconnecting and joining come from stage.js, check that they are visible in play. Settings: high camera, left-handed, reduce effects, classic keys, saved in game.storage (view.options, input.mirror).
4. FIRST MINUTE: in the first two solo matches small prompts at the right moment (TEXT.prompts): run, shoot, hold for power, pass, one more pass, skill, ult. A prompt disappears when done, never two at once, never blocks play.
5. SOUND: every event of protocol.js has a sound with minimum gaps per emitter (posts, walls, footsteps). Kick by power and charge, rising chime for charge 1, 2, 3, fuse beeping from 2 to 10 per second with rising pitch, Overload with sub drop and silence before the boom, one timbre per element, whistle, net, crowd bed that follows danger, ooh at near misses, cheer or groan by team, footsteps from body speed, short voices without words for call, oof, laugh and panic, UI sounds. Music: menu loop in lobby and results, match loop in play, muffled at half-time, faster with extra drums in SURGE, heartbeat in golden goal, sting at goals with ducking. In a replay (info.replay) sounds are quieter and lower. Mute from ONVO works at once.
6. P2: career page and collection of combos in game.storage, duel cards, chaos reel.

Texts only in src/data/strings.js or next to the numbers in data files. English, short, friendly. Never mention other games or brands.
TESTS test/ui-*.test.mjs for pure logic (put it into small files without DOM: what the big button does in each situation, load and gold zone, pass or lob or call, prompt order, sound gaps). PICTURES in the real game (PLAN section 12) on desktop, phone portrait (390 x 844 and 360 x 640) and phone landscape: title, lobby, warm-up, play with each charge, half-time, JUMP IN, goal, replay, golden goal, results. Look at every one: no overlap, nothing cut off, nothing under the ONVO bar.

DONE WHEN: a person can play a whole match with touch only, with mouse and keys only and with a gamepad, all P1 screens exist and were seen in pictures, tests pass. Report commands and results and what is not finished.

### Integration

You own src/main.js, build.mjs, onvo.json, package.json, README.md, art/CREDITS.md, art/cover.jpg and docs/PLAN.md, and after the packages are finished also the `ready` flags in src/data/{heroes,boosts,cards,modes}.js and READY_ARENAS. After that you may fix any file of the game folder.

ALREADY WIRED in src/main.js: createClient, createView, createSound, createUi; ui.poll -> client.frame -> view.draw, ui.frame, sound.frame; client.on -> view, sound, ui; loading; handlers for ONVO; window.__qa.

TO WIRE AND CHECK
1. `npm test` and `npm run build` first. Then a solo match from title to rematch on desktop and on a phone view. Repair contract breaks between packages before anything else (search for unknown event names, changed exports, missing assets in dist/site/assets).
2. Screen flow: title, lobby, WARM UP and back, countdown, walk-in, kick-off, play, goal with slow motion, celebration, replay with skip, half-time cards on the body, SURGE, golden goal, end, podium with MVP and awards, best goal, rematch, series score. Camera, heroes, controls and music must follow ui.screen and frame.phase in every step, also when somebody joins in the middle.
3. Division between packages: ring, names, load ring and pass marker come from heroes, landing ring and fuse ring from fx, net and crystal from arena, arrows from ui. Nothing twice, nothing missing. Element colours are the same in ball, zones, HUD and cards.
4. Powers end to end: each of the three heroes and the Warden, as person on the host and as guest: the dash or blink starts at once on the guest's screen, no double sound, no snap back at 120 ms. Every dealt card changes the body for all players.
5. Ready flags: a hero needs rules, effects, model, face and portrait. An arena needs finished geometry, camera and bot matches. A mode needs a bot match in the soak tool and its screens. Anything else stays false and is not mentioned in onvo.json.
6. Real rooms: `npm run test:online` twice in a row. Then 4 clients (two of them phones) and 8 clients with draw false for one shortened match: join in play, leave, drop and return, Make host in play, host page reload, rematch. No page errors, no warnings in __net.stats.
7. Pictures of every screen on desktop, phone portrait and phone landscape (recipe in PLAN section 12). Look at each one yourself. Budgets of PLAN section 11 by world.gfx.stats(), package under 25 MB (target 14 MB).
8. art/cover.jpg 1600 x 900 from real play at quality high: hero in front, overcharged ball, goal and crowd, no HUD text cut off. README.md (how to play, modes, controls, architecture, tests), art/CREDITS.md merged from art/credits/*.md, original credited to mindblown (https://mindblown.ai).
Report honestly what was verified with which command and what is still open.

### Risks

- Balance is not there yet. The last soak run (4 bot matches, 3v3 pro) gave 14.3 points, 15.5 ultimates and only 0.3 Overloads per match. Targets are 5 to 9 points and 1 to 3 Overloads. If the bomb never goes off, the best joke of the game is missing.
- The machine is very busy (load 70 to 95 on 12 cores) and renders WebGL in software. One picture takes 20 to 45 s and lab clicks can time out. Use __qa.still and __qa.tap, take few but well prepared pictures.
- There is no GPU here, so frame rates on real phones were never measured. Draw calls and triangles are the only guard. The original spent 5 to 10 ms per frame on animation on phones by estimate, the baked clips avoid that, but it is not proven on a device.
- Automatic kit masks may catch skin or hair on some hero, because the textures are single painted atlases. Fallback: team colour only on socks and shorts plus rings.
- The ball changes its clock between the past of the others and my present. At more than about 200 ms round trip a pass from another player can look slightly fast or slow. Only the fake room and one real room with 45 ms latency were tested so far.
- Four new rigid models (Warden first, then Brax, Pip, Ayla) in Blender are a lot for one package. Only the Warden is a must, everything else hides behind ready: false.
- powers is the largest package. If it runs late, cut P2 completely and set cards without a finished rule to ready: false.
- Several people build into the same dist folder at the same time. Pictures may show a half-finished state of another package. Work on a copy in the scratchpad when that disturbs you.
- The original clip and rig code uses a library without licence text (motionbricks). It is used only by the bake tool and does not ship, and this is stated in the credits.

### Acceptance checks

- [ ] Two people reach a running match within 60 s after opening the invite link, one on desktop and one on a phone, without reading any instructions
- [ ] Solo: PRACTICE starts a match with bots on both teams and two Wardens, and PLAY WITH FRIENDS opens an ONVO room
- [ ] With 1, 2, 3, 4, 6 and 8 people everybody gets a body, both teams have the same number of heroes, and the fourth person of a team is the Warden
- [ ] Three completed passes make the ball visibly overcharged on all screens, a countdown is seen and heard, and a goal with that ball counts 2
- [ ] Holding an overcharged ball for 5 s blows it up: the carrier and everybody within 5.5 m fly and lie down on all screens, and the feed names the victims
- [ ] On a guest with 100 ms latency run, hop, slide, kick and pass start on the press, and neither the ball nor the own body jumps visibly
- [ ] Kira, Nova and Zane each have a working skill and ultimate that can be told apart at a glance and that bots use too
- [ ] All clients show the same score and clock (difference at most 0.3 s) during a whole match
- [ ] After a goal there is slow motion, a celebration and a replay from another camera that can be skipped by vote
- [ ] At half-time every person can choose one card, the change is visible on the body for everybody
- [ ] A draw leads to golden goal, the goals grow every 8 s, the nets are empty after 40 s, and the next goal ends the match
- [ ] Results show the winner, the MVP on a podium and exactly one award for every other participant, then a rematch starts by votes and the series score counts on
- [ ] Somebody who joins during play sees the live match at once and can take over a bot with JUMP IN within 3 s
- [ ] When a guest loses the connection a bot plays on at once, and after returning the guest controls the same body again
- [ ] Make host during play: the match continues with the same score, clock and cards. Host page reload: the match continues after a short count with the same score
- [ ] While the host is away everybody sees a clear message and the match stands still
- [ ] The whole match can be played with touch only in portrait and landscape, with mouse and keyboard, and with a gamepad, and no control lies under the ONVO bar
- [ ] No menu offers unfinished heroes, arenas, modes or cards, and there is no placeholder art
- [ ] The package is under 25 MB, a normal match view stays within 140 draw calls on desktop and 90 on the phone view
- [ ] npm test, npm run build and npm run test:online pass, and no client reports a page error in a 4-player match
