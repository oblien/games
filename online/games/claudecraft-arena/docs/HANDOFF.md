# Handoff: ClaudeCraft Arena

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 124 pass, 4 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs claudecraft-arena`): inconclusive (the quick check timed out on the busy server, run it again).

Failing tests (unfinished work, not yet looked at):

- Arena with eight people from the lobby to the rematch, 80 ms, 20 ms jitter, 3% loss
- a minute of everything at once: lion court
- knock down, get up, fall, come back, dash
- the host hands over in every phase: same score, same boons, same health, nobody stands in a wall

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

Loud fantasy gladiator brawls for 1 to 8 friends. Mark an enemy, let a friend smash the mark for almost double damage, hush the big yellow-ring spells at the last moment. Whoever falls comes back as a chicken and keeps pecking. Five original fighters, two painted arenas, rounds of about a minute, boon cards in between, King of the Ring as free-for-all.

Strategy: Keep the original art, rebuild the game. The captured WebGPU engine, its 23-button kits and its netcode are dropped. All five fighters, 236 animation clips, both arenas with baked light, sounds, music, icons and portraits are converted offline and rendered with three.js 0.180 WebGL through shared/gfx.js. The rules are a new compact seeded simulation with 7 buttons per class, run by the host through shared/net.js, with local prediction from the same movement code. The converters already ran: 126 MB / 450 files became 21.5 MB / 90 files. The skeleton builds, its 11 contract tests pass, and a scripted mock match with the real fighters in the real Tusk Ring was looked at in the ONVO player (desktop fight, lobby on desktop and phone). Lion Court, sound playback and the real rules have not been seen or run yet.

Format: html, seats: 8. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/claudecraft-arena.json`.

### Work packages

#### core: Rules, network, bots, tests

Files: `src/protocol.js`, `src/lobby.js`, `src/data/abilities.js`, `src/data/arenas.js`, `src/data/awards.js`, `src/data/boons.js`, `src/data/bots.js`, `src/data/classes.js`, `src/data/marks.js`, `src/data/rules.js`, `src/sim/**`, `src/bots/**`, `src/net/**`, `test/contract.test.mjs`, `test/sim*.test.mjs`, `test/arena-mode*.test.mjs`, `test/ring*.test.mjs`, `test/net*.test.mjs`, `test/bots*.test.mjs`, `test/balance*.test.mjs`, `test/helpers/**`

You build the game itself: simulation, session, bots, proof. Read docs/PLAN.md sections 2, 3, 4 and 8 closely, DESIGN.md sections 2, 3, 4, 8, 9 and 11 for the exact rules, src/protocol.js for all types and packed formats, src/data/*.js for all numbers, src/dev/mock.js for the interface your session must have, shared/docs/net.md.

ALREADY THERE (real, tested by test/contract.test.mjs): data tables; protocol (packInput/readInput, packPress/readPress, packSnapshot/readSnapshot, packEvent/readEvent, EVENTS, emptyFrame); src/sim/arena.js (collide with what was hit and how fast, sight, blocking, fireRadius, dampening, spawnPoint); src/sim/body.js (stepBody, makeDrive, separate); src/sim/lineup.js; src/lobby.js (options, teamSize, fighters, makeLobby). src/net/session.js only re-exports the mock: you replace it. protocol.js may only grow, never change meaning.

BUILD IN THIS ORDER, keep everything runnable
1. src/sim/index.js with createSim({ emit }) exactly as in PLAN section 3 (start, step, press, flex, view, shared, results, replace, save, load). Split into readable files (combat.js, chicken.js, timeline.js, ring.js, boons.js, awards.js ...). Pure: no DOM, three.js, Math.random or Date. Seeded with shared/rng.js. One function each for damage (hurt), healing, control, knockback; boons and twists hook in there. Step order as in the plan.
   Combat: held strikes with chains, step-in and range slack, ranged strikes as delayed hits plus a shot event, marks (one per enemy, 6 s), Smash shapes with windup and zone event, pops alone / friend / stolen with the 25 names (view reads COMBOS), Big Ones with castGrace, 25% movement and dash cancel, Whirling Axe as a channel that stays hushable, Hush with the seen-time rule, dash and Break Free on one button, control limits (second control within 12 s lasts half, third is immune), Hype from the HYPE table, flex and its punishment, 5 ultimates, 5 passives, knock-ins at bonkSpeed (spikes, pillar, statue, fence, brazier), chicken form with peck, egg, flutter, bawk, punt, polymorph-like Cluck! that breaks after 180 damage.
   Round flow: intro, ready, fight, end, draft, over. First to 3, double knock-out, dampening, circular closing fire (a body burns when hypot(x,z) > fire), stale-fight boo, 130 s hard limit. Boon draft from the crew's own class cards and generic cards, one extra card for the team behind.
   King of the Ring: free-for-all and teams, circle moves at 75 and 150 s, contested, crown, dethrone bonus, respawn as chicken for 4 s then fighter with protection, goals by RING.goal.
2. src/net/session.js, createSession(game) with the same members as the mock: net, frame, lobby (= lobby.def), handlers, update, setIntent, press, lock (slot, null, 'next'), act, onEvent, onChange, dispose. createNet must be called synchronously. Publish this file as soon as a 2v2 round works (aim for the first 35-40 minutes) because everybody else profits from the real thing.
   Client: own body with stepBody at frame rate and createSelf, own dash and flutter at once, knock/slip/cc/hatch when their event arrives, shortened by its age; others with createInterpolator at net.time() - net.delay; events of others wait for the shown time; own use event at the press with local: true and the host's echo dropped; deny events { name:'deny', what, why } before sending when the rule is known to fail; target selection; watch for people without a body; line-up via lineup() in title, lobby, countdown and results (title: the five classes, no names); zones from zone events; castT, hpMax, size, name, color filled in; frame.clock and frame.fire run smoothly between snapshots.
   People: slots are separate from seats. Late join takes over a bot of the smaller side at once, otherwise hatches as chicken in a free slot and fights next round. Leaving: ctx.addBot() and sim.replace, event fill. 20 s without input: bot plays until the next input. In free-for-all color comes from unitColor(). Host change through handover, host reload through checkpoint, round restarts with score and boons kept. shared(): lobby, match, crew (with hpMax), draft, tally (only on takedowns and phase changes), night. checkpoint at most 3 KB.
   lobby.finish gets results in the shape of the mock: { title, subtitle, winners: seat ids, rows: [{ id, takedowns, falls, damage, healing, fame }], awards: [{ id, player, n, with? }] }. Everyone gets exactly one award, the most unusual first, no repeats. Actions besides the lobby's: boon { id }, say { line }, swap, hat { hat } with validation.
   window.__qa when window.__QA__: state(), skip(), hp(slot, share), hype(slot, n), place(slot, x, z), kill(slot), cast(slot, button, to).
3. src/bots/brain.js: think(S, slot, now, rng) at 4-6 Hz with BOT_LEVELS, BOT_MOODS, BOT_MANNERS. Same presses and inputs as people. They mark, hold Smash for a person's mark or combo, hush after a reaction time, walk around solids with blocking(), leave fire and zones, use cover when low, flex after takedowns, never focus one human with more than 2, play chickens and eggs, contest the ring. Beatable and readable.
4. Then, in this order: all boons, Barrel Run and Lion Roar (stage events, barrel things that a Smash sends back), drumstick, twists, and only if everything is proven Chicken Rush (add 'rush' to READY_MODES when complete). A card, twist or mode that does nothing must be deleted from its table.

TESTS (node --test, all together under two minutes, no browser): rules list in DESIGN section 11 plus PLAN section 8; property test over 200 seeds with bots (rounds end by 130 s, nobody leaves the floor, health never NaN); fakeRoom with 8 people, 80 ms, 20 ms jitter, 3% loss through a whole match, late join, drop and back, leave, transfer in every phase, malformed input and presses, spam; snapshot at most 700 characters, checkpoint at most 4 KB, net.stats without warnings; balance sweep in 1v1 and 3v3: every class 40-60% (target 42-58%), median 3v3 round 45-75 s, strikes at most 55% of damage. Tune numbers in src/data until it holds and write the final table as a comment in rules.js.

DONE when a full Arena match and a King of the Ring match with people and bots run in fakeRoom from lobby to results to rematch without warnings, all tests pass, and the real session drives node build.mjs + the existing views without errors.

#### world: Arenas, sky, light, crowd, hazards

Files: `src/engine.js`, `src/world/**`, `src/dev/world.js`, `art/tools/world*.mjs`, `art/export/world/**`, `art/credits/world.md`, `test/world.test.mjs`

You make the two arenas a place people want a screenshot of, inside a phone budget. Read PLAN sections 2, 5, 6 and 7, DESIGN section 7, shared/docs/gfx.md, src/data/arenas.js, src/protocol.js (Frame, ThingView, MatchView).

ALREADY THERE and seen running: art/tools/world.mjs converted both arenas (tusk.glb 94k triangles, lion.glb 100k, *-land.glb, 57 WebP maps, <id>.json with banners, fires, lanterns, trees). src/world/materials.js holds the painted atlas material (baked light on UV 1 read as sRGB times 8, vertex colour, sand dust) and a first sand ground. src/world/index.js loads and shows an arena, src/engine.js has the moods. A first picture of the Tusk Ring looks close to the original at 26 draw calls. Lion Court has NOT been looked at yet. Reference: /tmp/claude-0/s/473610495019/scratchpad/ref/games/screenshots/claudecraft-arena.jpg. Readable original code in /tmp/claude-0/s/473610495019/scratchpad/work/claudecraft/: main-DzB_M-Hh.js lines 2024-2440 (grass), 2438-2830 (trees, land), 2853-3060 (flames, embers, dust, leaves), 3225-3480 (arena assembly, material settings), bare-BWEzrbH-.js 241-420 (atlas and ground shaders), lovegarden-BX8w37Fj.js (Lion Court with snow and slate).

INTERFACE (keep): createWorld3D(ctx) -> { preload(arena, onProgress), show(arena), update(frame, dt), onEvent(event, frame), height(x, z), dim(share, ms), dispose() }. createEngine(root, { quality }) returns the createWorld() object plus mood(arena).

BUILD
1. Tusk Ring to finished quality: sky (converted sky.webp as a dome, or the shader sky if it looks better), warm haze, red rock hills with correct colours, instanced trees and bushes at the places in tusk.json (the templates treeA..D and bush sit hidden at the origin of the land file; rows are [name, x, y, z, scale, yaw]), ground with normal detail, grass tufts at the edges (createScatter), swaying banners, torch flames from the fires list, dust in the sun.
2. Gates: build two moving portcullises at z = +-36 from gateLower and gateUpper. They rise with the round events intro and go, close otherwise, one opens for the barrels.
3. Four tusk barricades where ARENAS.tusk.solids has kind spikes. They must look dangerous and read from far away.
4. Closing fire: a wall of flames on the circle of radius frame.fire (99 = none), scorched and dimmed ground outside, visible from everywhere, cheap (one or two draw calls).
5. Stone ring: glows in the colour of the owner in King of the Ring (frame.match.ring, king, points), white flames when contested, moves with 5 s warning (ring event).
6. Crowd: two rows behind the fence, about 220 billboards in one draw call from an atlas that you bake from the fighter models (render poses such as victory, dans, flex, shout in a demo page, read the canvas back, save as WebP, at most 0.5 MB). They hop with frame.heat and jump on pops, bonks, falls and goals.
7. Things: barrel (rolling, from things with their yaw), drumstick (glowing, floating a little), totem. Lion Roar: statue eyes light up, the cone itself is drawn by fx.
8. Lion Court: look at it early. Snow, slate floor (gulv, gulv_maske, skifer, snow_n maps), blue banners, two big braziers with fire, statues, lanterns, low golden winter sun, light snow in the air.
9. dim(share, ms) for ultimates and Hour of Night: sun, ambience, sky and crowd get darker smoothly and come back.
10. Performance: phone at most 120 draw calls and 260k triangles for the whole frame, so your share is at most 45 calls and 130k triangles on phones, 70 calls and 220k on desktop. Scenery lighting is baked: only bodies, pillars and gates cast real shadows. Use engine.quality.use/onChange for grass, crowd, trees and land. maxTextureSize 1024 on phones. Lower the land triangles further (now 62k and 33k).

WORK STYLE: node tools/preview.mjs world --assets world --view desktop, with __demo.view(...) for your camera points, and node tools/preview.mjs game for the arena with fighters (mock session). One picture costs 1-2 minutes, change several things per picture, look at each one with Read. Check at least: gate view, middle, low camera at a pillar, high view, fire at 20 m and 9 m, ring mode, both arenas, phone portrait.

DONE when both arenas look like the original at first sight, nothing pops or floats, the budgets hold in the printed numbers, there are no errors, switching arenas works twice in a row without leaks, and src/dev/world.js can show every state.

#### fighters: Fighters, chickens, animation and all sound

Files: `src/fighters/**`, `src/sound/**`, `src/dev/fighters.js`, `src/dev/sound.js`, `art/tools/fighters.mjs`, `art/tools/pack-clips.mjs`, `art/tools/sound.mjs`, `art/export/fighters/**`, `art/export/sound/**`, `art/credits/fighters.md`, `test/fighters.test.mjs`, `test/sound.test.mjs`

You own every body and every sound. Read PLAN sections 2, 5, 6 and 7, DESIGN section 7 (clip table, chicken, sound map, juice table), src/protocol.js (UnitView, ACTS, STATUS, EVENTS, ThingView), src/data/abilities.js for windups.

ALREADY THERE and seen running: art/tools/fighters.mjs converted all five fighters (nodes body with 13-16k triangles and body_far with 5-9k, one skin, WebP maps) and their weapons (orc-warrior-r.glb and so on, they hang on the bones weapon_r and weapon_l, the rogue uses his r file on both). art/tools/pack-clips.mjs packed 236 clips (1 MB); src/fighters/clips.js decodes and samples them (absolute local rotations for 42 bones, pelvis position, hitAt, speed, dir, phase, loop). src/fighters/index.js shows them in the simplest way. art/tools/sound.mjs packed 221 takes and loops into sfx.bin (+ sfx.json, loops.json) and 8 pieces of music as MP3. Nothing has been played back yet. Readable originals in /tmp/claude-0/s/473610495019/scratchpad/work/claudecraft/: characters-BtbWIVTV.js 3031-3200 (material), vfx-BXEJCHVP.js 5178-5450 (chicken and egg builders hkropp hhode hvinge hbein hegg and the pose function) and 22480-22620 (its motion), audio-BLBuCkCT.js (mixing).

INTERFACE (keep): createFighters(ctx) -> { preload(classes), update(frame, dt), onEvent(event, frame), position(slot, out, where) for feet chest head over hand weapon, freeze(slot, ms), flash(slot, color, ms), squash(slot, amount), dispose() }. createSound(ctx) -> { preload(), update(frame, dt), onEvent(event, frame), ui(name), enabled(on), dispose() }.

BUILD: FIGHTERS
1. Animator with a lower and an upper layer (upper = everything except pelvis and legs, kept level through spine_01), smooth blends of about 80 ms, movement chosen from run_f run_b strafe_l strafe_r sprint by velocity relative to yaw, feet matched to speed. Actions follow unit.act and actT with the class table in DESIGN section 7; each clip is time-stretched so that its hitAt meets the windup of the ability. Hit reactions as a short addition on top. Casting loops with cast_release. Ultimate idle and run sets, unarmed set (status unarmed, carry), stealth set (status fade), stun, knockdown, get up, death into egg, victory, dans, flex, intro.
2. Look: the painted colours of the original. Team-coloured rim light (addRim), hit flash, emissive parts, slightly brighter than the sand so that bodies stand out (they are too dark in the first picture). Bigger body or weapon by unit.size, boons (bigweapon, dinner, spiky, ...) and ultimates. Faded rogue: invisible for enemies beyond 6 m, a shimmer for allies and himself. Hour of Night: only glowing yellow eyes.
3. Freeze, squash and flash on request of fx, only visual.
4. Chicken: port the original builder and pose function, drive it from speed, act (peck, lay, flutter, bawk, dizzy, hatch) and y. Team colour somewhere obvious, the owner's hat on its head. At most 2 draw calls per bird. Egg with crack and hatch, thrown and lying eggs, golden egg, Goldie, chicks (things egg goldegg goldie chick). Punted chickens spin.
5. Hats from HATS (code primitives, vertex colours) that fit chicken and all five heads, crown for the king.
6. Line-up in title, lobby, countdown, results: relaxed idles, a flex when somebody changes class, winners dance, losers watch as chickens. The class change must be instant (all five are loaded).
7. Budget: one skeleton per body, body_far for others on phones and beyond 16 m on desktop, no allocation per frame, poses only for visible bodies, build pools in preload.

BUILD: SOUND
1. Decode sfx.bin lazily (each take is a complete MP3 at offset, bytes; skip leading silence after decoding because MP3 adds some). Use shared/audio.js for the context, buses, limiter and ONVO's sound switch (see shared/docs/audio.md if it exists, otherwise the head of audio.js). Position in the world relative to camera and watch, distance falloff, at most about 20 voices, small pitch variation, no repeat of the same take.
2. Map every event of EVENTS with the table in DESIGN section 7 (voices per class for attacks, pain, death; steps by arena; hush = avbrudd + demp; warning varsel_kort when my target starts a Big One; hone for chickens). Generated sounds for crowd gasp, squeak, coins.
3. Music: meny in title and lobby, kamp1 or kamp2 by arena with the drum layer fading in below 25% health, at match point and when the fire starts, forberedelse in the draft, seier and tap at the end. Crowd bed amb_klan follows frame.heat, klan_jubel and klan_skuffet on big moments. Volumes from ctx.settings.music and effects. Never start audio before a gesture throws.

TESTS in Node: clip decoder (unit quaternions, all clips of the act table exist for their class), act-to-clip table complete for every act and class, every event has a sound or is on an explicit silent list, every sound name exists in sfx.json.

WORK STYLE: node tools/preview.mjs fighters --assets fighters and node tools/preview.mjs game --run "__demo.calm(), __demo.place(0,0,6,3.1), __demo.play('rogue.smash')" --shots 3 --every 250. Pictures cost 1-2 minutes each, look at every one with Read.

DONE when each class can be recognised from its silhouette while it runs, strikes, casts and falls without foot sliding or popping, chickens make people laugh, all events are audible in the mock match, and there are no errors on phone and desktop views.

#### fx: Combat effects, impact feel and camera

Files: `src/fx/**`, `src/dev/fx.js`, `art/tools/fx*.mjs`, `art/export/fx/**`, `art/credits/fx.md`, `test/fx.test.mjs`

You make every button feel heavy and every danger readable, and you own the camera. Read PLAN sections 2, 5 and 7, DESIGN section 7 (camera, colours, juice table) and the class tables in section 3, src/protocol.js (EVENTS, ZoneView, UnitView), src/data/{abilities,marks,palette}.js, shared/docs/gfx.md.

ALREADY THERE: src/fx/index.js with simple particles and rings, src/fx/camera.js with a working follow camera (used in the first picture), converted effect sheets in art/export/fx (shapes 8 columns x 12 rows of masks, puff 8x8 frames, ground 2x2 decals, circles 2x2 magic circles, noise). Cell names and sampling of the originals: /tmp/claude-0/s/473610495019/scratchpad/work/claudecraft/vfx-BXEJCHVP.js lines 196-470 (table k: flame 0-7, streak 8, glint 12, star 14, ice 16-19, flake 20, crescent 56, slash 57, drop 44, skull 47, feather 26 and so on; premultiplied additive blending) and the ability effects after that. engine.particles of gfx.js is available as well.

INTERFACE (keep): createFx(ctx) -> { rig, preload(), update(frame, dt), onEvent(event, frame), dispose() }. rig: yaw (direction the camera looks at on the ground, 0 = +z), look(dx, dy), update(frame, dt), shake(0..1), snap(). main.js uses rig.yaw for the controls. Other parts through ctx.parts.fighters?.position/freeze/flash/squash, ctx.parts.world?.dim, ctx.parts.ui?.window().

BUILD
1. One or two instanced effect batches (billboards, stretched streaks, ground quads, ribbons) with the sheets, pooled, made in preload, at most 12 draw calls for everything. Nothing is allocated during a fight. Friends' effects at 60% strength, mine and those that hit me at full strength.
2. THE HUSH RING, the most important picture of the game: at the feet of everybody whose act is cast (or channel of the warrior) a thick HUSH-yellow ring with black outline that fills with actT / castT, pulses when it is my target, bursts when it completes, shatters into soot when hushed. Nothing else uses this yellow.
3. Zones: circle, cone, line with filled shape, hard edge and progress. Enemy zones strong and red-orange, friendly ones 40% weaker. Things flame and cloud (state = radius in half metres).
4. All 30 abilities and 5 strikes in class colours (ember, teal, violet with acid green, ice, warm gold): weapon arcs that follow the weapon socket, projectiles that home to the target over the ms of the shot event, Tremor splitting the ground, Thundercrack bolt, Drakefire breath, Frost Lance shards and ice at the feet of rooted victims, chain lightning between bodies, Whirling Axe tornado, Holy Light beam, Shield Throw with bounce, charge and dash trails, Pop as confetti, Shadow Stride smoke.
5. Marks: a clear glow or decal on the body in the mark colour (the icon is in the name plate), five different pops, bigger for friend combos, stolen in white.
6. Ultimates: 0.5 s start with world.dim, column of light in class colour, a lasting aura while status ult is set, Thunderhead bolts, meteors with shadow and crater, Hour of Night darkness, Golden Wrath hammer glow.
7. Status: stun stars, root ice or vines, slow, burn, poison, immune shield, spawn protection, break free burst, flex spotlight, hype coins flying from victim to thief, heal motes, eggs and yolk, feathers, spikes and pillar impacts, dust, footprints of fire (Hot Feet), Lion Roar cone, barrel dust, tomatoes only if time is left.
8. Juice exactly as in the table: hit-stop through fighters.freeze for the bodies involved only, shake with settings.shake, squash, post.punch, slow motion 0.35x for 1.2 s at the last takedown through engine.gfx.timeScale (visual only, the network goes on), respect settings.flashes.
9. Camera: 9 m back (portrait 11.5), pitch 22-28 degrees, automatic turning only when the target leaves the middle of the screen, never dizzy at close range, by hand for 2.5 s after a drag or mouse look, wider when 3 or more enemies are near, closer and lower for chickens, no clipping through pillars (cameraClear) and fence, knock and landing kicks. Gate flight in the intro, winner pose at the end of a round and in results, slow orbit in the title, line-up framed inside ui.window() in lobby, spectator camera on frame.watch with soft cuts.

TESTS in Node: every event name and every ability has an entry or stands on an explicit silent list, effect table values are finite, camera math (yaw to controls, clear distance, no NaN when target and body coincide).

WORK STYLE: write src/dev/fx.js as a gallery that plays one ability on two bodies on the mock session and can jump to a time. node tools/preview.mjs fx --shots 4 --every 250 --run "__demo.play('mage.smash')", and node tools/preview.mjs game with __demo.calm(), __demo.place(...), __demo.play(...). Pictures cost 1-2 minutes each: photograph at the moment of impact and look at every one with Read. Also look at a full 4v4 mess.

DONE when you can tell from a still picture which class did what to whom, the yellow ring is the first thing the eye finds, a phone picture with 8 bodies is still readable, effects stay at or below 12 draw calls and 1600 particles (500 on phones), and there are no errors.

#### ui: Lobby, HUD, controls, boon draft, results

Files: `src/ui/**`, `src/style.css`, `src/data/strings.js`, `src/dev/ui.js`, `art/tools/icons.mjs`, `art/tools/ui*.mjs`, `art/export/ui/**`, `art/credits/ui.md`, `test/ui.test.mjs`

You own everything flat and everything people touch. Friends must be fighting within 60 seconds and always know what to do. Read PLAN sections 1, 2, 5 and 7, DESIGN sections 5, 6, 7 (colours) and 9, shared/docs/stage.md and input.md, src/protocol.js (Frame, UnitView, DENY, LINES), all of src/data.

ALREADY THERE: src/ui/index.js with stage.js menus (stage.flow with net and lobby def), complete controls, bars and buttons; it works with the mock in a picture on desktop and phone. art/tools/icons.mjs made icons.webp (76 painted icons at 128 px, names in src/ui/icons.js, 12 columns), portraits.webp (5 x 256 px, order of CLASS_IDS), map-tusk.webp, map-lion.webp, gate.webp (painted gate room for loading and title). Rubik is in the library at claudecraft-arena/assets/ui/fonts/Rubik.woff2 (OFL): put it into art/export/ui. The old logo with the words of another game must not be used.

INTERFACE (keep): createUi(ctx) -> { stage, controls.poll(dt) -> { move, look, strike, flex, presses, next, tap, device }, window() -> { x0, y0, x1, y1 } shares of the screen that menus leave free, refresh(), update(frame, dt), onEvent(event, frame), viewport(view), focus(on), lookSign(x, y), dispose() }. Send actions with session.act(name, data) (pick, team, ready, option, start, rematch, toLobby, boon { id }, say { line }, swap, hat { hat }), lock targets with session.lock(slot).

BUILD
1. Own look on top of the stage skin: dark carved wood and iron with gold edges, bone text, ember accents, like the original HUD in /tmp/claude-0/s/473610495019/scratchpad/ref/games/screenshots/claudecraft-arena.jpg. Text always readable (check contrast). Wordmark from TITLE in heavy Rubik with two tusks. Painted icons and portraits everywhere, team colour always with its shape. HUSH yellow only for interrupts.
2. Loading with gate.webp, real progress and one tip. Title in solo: Play with friends (large), Fight bots, How to play, hats.
3. Lobby: the class panel of stage.lobby becomes a window without paper and without placeholder picture, so that the 3D line-up behind it is the picture. window() reports its rectangle. Class name, one line, difficulty and the seven abilities with icons and short texts on tap. Decorate session.lobby (options, picks) with images before you pass it to stage.flow. Two sides with join and swap, options understandable for guests, big READY under the right thumb, night score.
4. HUD for desktop, phone portrait (390x780), phone landscape (780x390) and 320x568, inside the ONVO insets: team portraits with health, chicken icon and Break Free state; clock and round pips; my health, shield and Hype; name plates above heads (project ctx.parts.fighters.position(slot, v, 'over') with the camera) with health, name, large mark icon that stamps in, status icons and a yellow cast bar; damage and healing numbers from a pool of 12, merged per target; edge arrows with class icon for enemies off screen; minimap on desktop; target frame; for King of the Ring points and distance to the circle; as chicken the four chicken buttons.
5. Buttons: painted icons in the round thumb buttons, cooldown sweep and seconds, HUSH pulses when my target casts in range, DASH turns white and shakes as BREAK FREE when I am controlled, SMASH glows when my target carries a mark, ultimate appears as a burning portrait at 100 Hype, flex on hold, six quick lines. Strike automatic on touch, held on desktop, setting for both. At least 44 px, no overlap, tap an enemy or portrait to lock. Mouse lock with 'Click to fight' after Escape.
6. Moments: FIGHT, combo names in both players' colours (COMBOS), STOLEN, HUSHED by, SPIKED, BONK, ROASTED, EMBARRASSING, DETHRONED, THE ARENA BURNS, healing fades, last one standing, PECKED TO DEATH, takedown feed. One banner zone, never below 35% of the height, important things win over small ones. Speech bubbles for say.
7. Boon draft: three or four large painted cards, one tap picks and can be changed until time is up, what others took is visible, icons of taken boons in the portraits.
8. Results: winner, table (takedowns, combos or damage, healing, Fame), one award per person with icon and sentence (AWARDS, {n} filled in, pairs with both names), night score, Rematch first, host can change things. Personal Fame and level up with hats: src/ui/profile.js on game.storage (key profile, versioned, survives missing storage, counts each match once), hat sent with act('hat').
9. Contextual hints of at most 6 words from TEXT.hints: move, mark, smash the mark, hush, break free, ultimate, chicken, fire, ring. Each stops after it was done twice. Connection states, late join, bot took over, host away. Settings: shake, fewer flashes, big text, automatic strike, music, effects. All sentences live in src/data/strings.js.
10. Speed: transform and opacity only, compare before writing, no layout reads per frame, at most 8 plates.

TESTS in Node: profile and level logic, award sentences, hint logic, all icons named in the data exist in ICONS, no strings with unfilled {…}, no string of a hint above 6 words.

WORK STYLE: src/dev/ui.js with the mock (session.demo.screen('title' | 'lobby' | 'countdown' | 'play' | 'draft' | 'results'), clicks work in its lobby). node tools/preview.mjs game --view phone,landscape --run "__demo.screen('draft')". Two views per run at most, 1-2 minutes, look at every picture with Read, all screens in all four sizes before you finish.

DONE when a new person can go from loading to the first smash on a phone without reading more than ten words, nothing overlaps or is cut in the four sizes, every action has an immediate visible answer, and there are no errors.

### Integration

You own src/main.js, src/dev/{game,mock}.js, tools/**, build.mjs, onvo.json, package.json, README.md, art/cover.jpg, art/CREDITS.md, test/online.mjs. Wiring that exists: main.js creates engine, assets, session and the parts in the order sound, world, fighters, fx, ui; events go to every part; ui.controls.poll -> rig.look -> toWorld(move, rig.yaw + PI) -> session.setIntent({ x, z, yaw, strike, flex, look }); presses -> session.press; Tab -> session.lock('next'); then session.update(dt) and update() of all parts.

Do and verify, in this order:
1. src/net/session.js must export the real createSession, not the mock. The mock must no longer be in the production bundle (search dist/site/game.js for 'Professor Bang' only as a bot name, not for the demo script). Compare the members of the real session with the mock.
2. ctx.settings: ui writes, fx reads shake and flashes, sound reads music and effects, controls read autoStrike. Load them from the profile before the first frame.
3. ui.window() is used by the camera in lobby, and the line-up is visible in title, lobby, countdown and results on desktop, portrait and landscape.
4. A tap on an enemy (controls.tap) or on a portrait calls session.lock(slot). The yaw rule in main.js: face the target while striking, casting or in an act, otherwise face the movement.
5. Facing the same truth: castT, windups and clip hitAt, fx timing and sound start together. Own use event is played once (local at once, echo dropped).
6. world.show(match.arena) switches between rounds of a night without a hitch: both arenas are preloaded before the first match ends. engine.gfx.warmup covers effects, chickens, eggs and the fire wall, so that the first chicken does not cause a stall.
7. handlers: viewport, focus, look, sound, graphics all arrive (session.handlers + engine.quality.handlers). dispose leaves nothing behind.
8. Loading order and progress: title after about 12 MB, sound and second arena afterwards. A person who joins a running match is in the arena without waiting for sound.
9. lobby.def modes: only finished ones (READY_MODES). No card, twist or award without effect.
10. Budgets with 8 bodies: desktop at most 170 draw calls and 480k triangles, phone at most 120 and 260k (player.stats() in the lab, quality medium for phones). Package at most 24.5 MB.
11. test/online.mjs as described in PLAN section 8 (three pages, about a minute, window.__qa to skip and set health), with pictures of lobby, fight, draft and results.
12. Merge art/credits/*.md into art/CREDITS.md, finish README.md, make art/cover.jpg from a real fight (friend combo, yellow ring in the background, one chicken).
Then play a full match as a person would and remove what is confusing.

### Risks

- The real rules are not written yet, so class balance is only known from a paper simulation (Mage 37%, Paladin 60% in 3v3, Shaman beats Mage 88%). The balance test in the real simulation has to come before fine-tuning by feel.
- The core package is the longest. The mock session keeps the others independent, but the real session must be published early (a working 2v2 round first, modes and boons after that).
- Lion Court was converted but never looked at. Its ground shader is only a first version.
- Sound files were converted but not played back. MP3 adds a few silent milliseconds that must be skipped.
- No GPU on this computer: a picture takes 1-2 minutes and frame rates say nothing. Judge draw calls and triangles. The phone view of the lobby drew 466k triangles because the far models are not used yet.
- Dark fighters on orange sand and eight effects at once can hide the action on a phone. Rim light, weaker friendly effects and the exclusive Hush yellow are the answer and need to be checked in pictures with 8 bodies.
- Latency makes last-moment hushes unfair if the seen-time rule or the 0.25 s landing delay is broken. Covered by unit and fakeRoom tests.
- ONVO does not replace a host who leaves: the match freezes for up to 60 s and the room closes. The game can only show it clearly and survive a host change by button or a reload.
- The name contains 'Claude', which belongs to Anthropic. It is one constant (TITLE in src/data/strings.js) plus onvo.json, the agreed fallback is 'Tuskgard Arena'. The owner should decide before a public release.
- The captured game came without third-party licence notices. Credits name the source folder, more is not known.
- Chicken Rush, twists and hats are second priority. If time runs out they are removed from the tables, not shipped half done.

### Acceptance checks

- [ ] Three people open the room by link, pick different classes, see each other's fighters change in the lobby, and are in the first fight within 60 seconds of the host pressing start or everybody being ready
- [ ] With two people and default options both get a bot friend (2v2), and with 1v1 chosen they fight alone
- [ ] A mark set by one person and smashed by a friend shows the combo name on all screens and does clearly more damage than popping the own mark
- [ ] A cast shows the yellow ring and bar on every screen. A Hush pressed before the bar is full stops it, also with 120 ms latency, and both people see who hushed whom
- [ ] Whoever falls hatches as a chicken within about 2.5 seconds, can move, peck, lay an egg and bawk, and a fighter who steps on the egg slips
- [ ] No Arena round lasts longer than 130 seconds. The fire visibly closes from 1:10 on
- [ ] Between rounds everybody picks one of three boon cards (the team behind sees four), the choice of others is visible, and the boon has a visible or measurable effect in the next round
- [ ] A match ends after 3 won rounds with a result screen, exactly one award per person, the night score and a rematch that starts with one tap from everybody
- [ ] King of the Ring works as free-for-all with 2 to 8 fighters: points only for an uncontested circle, the circle moves with a warning, the leader wears the crown
- [ ] Somebody who joins during a fight controls a body (taken over from a bot, or a chicken) within 5 seconds of loading
- [ ] A guest who loses the connection and returns gets the same body, score and boons back. While away a bot plays it. When somebody leaves for good a bot takes over and it is announced
- [ ] After Make host in the middle of a round the match continues with the same score and boons
- [ ] Own movement and dash react in the same frame as the press. Other players move smoothly at 120 ms latency and do not jump except for real teleports
- [ ] On a phone in portrait (390x780), landscape (780x390) and 320x568 all buttons can be reached by two thumbs, nothing overlaps the ONVO bar, and strike, mark, smash, dash and hush work by touch
- [ ] Alone in solo the title offers Fight bots and Play with friends. A complete match against bots works from title to results
- [ ] Both arenas appear in one evening and look like the original paintings: stone pillars, tusk fence and orange sand, or snow, slate and lion statues
- [ ] All classes, chickens, hits, hushes, combos and ultimates are audible, the music gets drums when the fire starts, and ONVO's sound switch silences everything
- [ ] node build.mjs passes with at most 24.5 MB and fewer than 130 files, all Node tests pass, test/online.mjs passes in the real player without page errors, net.stats shows no warnings with 8 people
- [ ] With 8 bodies the desktop frame needs at most 170 draw calls and 480k triangles, the phone frame at most 120 draw calls and 260k triangles
