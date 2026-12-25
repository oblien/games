# Handoff: Undertow

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 35 pass, 0 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs nightfall`): passed, no page errors.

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

Ten squeaky axolotls run an underwater lab, and one or two of them are lying. Every tide floods a third of the lab, the most valuable jobs need a partner who might be the Lurker, red strings expose contradicting alibis without anybody needing voice, and every round ends in a run for the sub. It plays alone with believable wind-up axolotls and with up to ten friends in any normal ONVO room.

Strategy: Rebuild. The prototype needs an operator referee and draws flat 2D, so its files stay only as a reference until the integrator removes them; its ideas (seeded headless conductor, corner-graph paths, prediction, tap to walk, colours, room layout, key art) are carried over. One pure rules core runs unchanged in the host's browser through shared/net.js with ChaCha20-sealed per-seat views, in solo, and in an optional trusted referee bundled as dist/referee.mjs. The skeleton in the folder is already a playable round with stand-in graphics, checked with 3 browsers in a real ONVO room in host mode (full round, reconnect, rematch) and in referee mode (live, start, walk). Five packages now replace stand-ins behind fixed contracts: rules and wind-ups, world, axolotls, HUD, mini games with sound. Everything visible is three.js with one toon look, geometry generated in code, fonts and key art from the repo.

Format: html, seats: 10. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/nightfall.json`.

### Work packages

#### core: Rules, wind-ups, balance, network, story, tests

Files: `src/sim/**`, `src/net/**`, `src/story/**`, `src/client/model.js`, `src/data/config.js`, `src/data/maps.js`, `src/data/kits.js`, `src/data/sabotage.js`, `src/data/cards.js`, `src/data/claims.js`, `dev/scenes.js`, `test/rounds.mjs`, `test/unit/contract.test.mjs`, `test/unit/rules.test.mjs`, `test/unit/net.test.mjs`, `test/unit/model.test.mjs`, `test/unit/bots.test.mjs`, `test/unit/story.test.mjs`, `test/unit/oddfish.test.mjs`

You own the brain of Undertow. Game folder: /home/games/online/games/nightfall/. Read BRIEF.md, docs/PLAN.md (all), then src/net/protocol.js, src/sim/*.js, src/client/model.js, and in docs/DESIGN.md sections 2, 3.3 to 3.8, 4, 8, 9. The rules ALREADY RUN: whole rounds, all ten built kits, four sabotages, meetings, runs, ghosts, sealed views, reload, handover, late join, referee. Do not rewrite them, make them excellent. Start with `npm test` and `node test/rounds.mjs 10 4,8,10`.

CONTRACT you must keep, because four other engineers build on it right now: names and shapes in src/net/protocol.js (Shared, Mine, View, Input, ACTIONS, PHASES, STATUS, FLAG, THINGS, FX), src/client/model.js (Frame, ActorFrame, Cue), src/sim/reach.js (Choice), src/sim/deck.js. You may add fields and cues, never rename, reorder or remove. The rules stay pure (no DOM, Date, Math.random; a test checks it). A secret leaves only through mine() and view().

WORK, in this order:
1. Wind-ups (src/sim/bots.js, DESIGN 4). A brain sees only view, mine, shared, deck and its own memory and acts through the same ACTS as people. Must have: human walking (pauses, small detours, never two on one line), scream and delay at a body, splitting up at alarms (exactly the hands needed plus one), burping puffed friends, joining buddy jobs, using every built kit sensibly, answering when accused (answer, saw, alibi), suspicion and voting from DESIGN 4.2 with the levels table, at most two wind-ups against the same person without a hard fact, votes one after another and all at once when every human has voted, sensible Last Breath, Launch and Last Swim. Lurker wind-ups: fake jobs, wait for a lonely victim, tunnels with linkedHatches, spoil one buddy job in three, sometimes report their own kill, plausible lies from mine.alibis. Ten characters, one learnable habit each (DESIGN 4.6). They never get stuck and never stand still for 10 s without a visible reason.
2. Balance with `node test/rounds.mjs 200 <size>`: crew wins 45 to 60% at every size from 4 to 10 on both maps, all endings of DESIGN 2.8 occur, mean round 3 to 5 min at 8. Known: the crew wins too often today (67 to 83%, on Black Trench 5 of 5). Turn LOBBY, WORK, RUN, then bot levels.
3. Open points of PLAN section 6: things print, wake, tag; door log s.passes at the gates of Black Trench; ball goals and score; spotlight answer; last words; first-time Lurker help from DESIGN 5 if cheap.
4. src/story/tape.js: every moment of DESIGN 9.2 with map dots, every award of 9.3, pearls of 9.1. src/story/progress.js: levels, deeds, unlocks, settings, merge of the old storage record `undertow`. Names inside lines stay {index}, screens fill them with withNames().
5. Hardening: two people, host alone, everybody leaves but one, reload in every phase, handover in every phase, kick of the last Lurker, a person who joins in the run, tied votes, hostile requests, ten people in the fake free room for a whole round. A guest who leaves becomes a wind-up and gets the body back on return.
6. Walking feel in client/model.js: no jitter at 100 ms latency with 30 ms jitter, clean snaps, tap to walk, frame rates from 5 to 144.
7. Only then the should list, one at a time, `built: true` only when finished: Lookout, Coroner, Code Red, Static, haunt and bets, Janitor, Barnacle. Odd Fish rules (src/sim/oddfish.js) last, DUEL_BUILT stays false.

TESTS: node --test in test/unit, one test per rule of DESIGN 2.3 to 2.9, bots.test.mjs (no brain reads the state of others: feed it a view without them), story.test.mjs. The whole `npm test` stays under 40 s; long balance runs stay in rounds.mjs. Everything heavy only in short portions, the machine is shared.

DONE when: npm test is green; 200 rounds per size without a stuck round and inside the balance window (put the final table into your final message); a solo round has a kill, a report, a meeting with talking wind-ups and a finale without your help; no secret in shared; checkpoint and handover under 7,900 bytes in every phase with ten people.

#### world: Both labs, light, camera, water, effects

Files: `src/world/**`, `art/package/world/**`, `art/credits/world.md`

You build everything that is not an axolotl and not a menu: the renderer, Reef Lab and Black Trench, light and darkness, camera, water, particles. Game folder: /home/games/online/games/nightfall/. Read BRIEF.md, docs/PLAN.md (sections 3, 4, 8, 9, 11 to 14 above all), src/client/parts.js (World), src/client/model.js (Frame, Cue), src/sim/deck.js header, src/data/maps.js, shared/docs/gfx.md, and DESIGN 3.2, 7.1 to 7.3, 7.6, 7.8. Look at art/chase.png (the target picture), art/equipment.png (nine machines), art/reef.png. dev/plain/world.js is a working stand-in with the exact interface.

INTERFACE: src/world/index.js exports createWorldView(root, { game }) returning World from client/parts.js: gfx, scene, camera, quality, particles, light.patch, loop, frame, show, project, pick, shake, punch, viewport, handlers, warm, dispose. main.js calls loop once; you draw after the callback; show(scene, camera) draws another scene instead (close-up scenes of the actors), show(null) comes back. Read only the Frame: f.deck, f.plan, f.shared, f.sight, f.camera, f.light, f.things, f.bodies, f.motes, f.guide, f.mine.jobs, f.cues, f.me, f.time. Position = (x, height, y).

BUILD, most visible first:
1. Reef Lab level from getDeck('reef'): floors with wet panels, stripes, painted room names; walls 2.6 m north and sides, 0.5 m front; glass tunnels; one landmark, accent and moving thing per room (DESIGN 3.2 table: globe and table in Control, purple sub in Dock, Inky's tank, valve wheels and steam, crates and crane, green screens, noodle pot, pulsing generator, scanner arch, jungle). A recognisable machine for every station kind in data/jobs.js, both ends of every buddy job, hatches, valves, breakers, pods, the red button under its glass, camera console and eyes (red light when the bit in lab.eyes is set), vitals screen, tubes. Everything stands exactly where the deck says. Props never block a doorway, a station, a hatch or the walkable floor.
2. The light buffer of PLAN section 9: small render target with coloured lamp discs in RGB and the sight polygon f.sight.poly in alpha, sampled in world space by light.patch(material, { mode }). Outside sight 28% brightness and 35% colour with a soft 0.6 m edge, caustics, three light moods (f.light noon, dusk, red), lamp cone in Blackout, white-out for blind, ink. This is what makes the game look rich: do it early and make it beautiful.
3. Camera: 30 degree lens, 55 degrees, follow, table (1 s dolly), eye (glides to the security camera), tunnel (under the grate), title (slow shot of the sub in the dock), shake and punch with a comfort factor. The free rectangle comes from viewport(view). Phone portrait: at least 34 px per metre.
4. State pictures: bulkheads that slam and groan open, flooding of a wing (shutters, rush, dark water with floating furniture and a lost rubber duck), Pressure Breach jets, Kraken arm on the button with cracked glass, dark lamps, cyan beam at open buddy jobs, soft yellow marks at my own jobs, bubble trail on the floor along f.plan.route to f.guide (recompute at most twice a second), escape pods and sub that light up in the run, ink cloud, puddles, wet prints, wake, puffer ball, plankton swarms (f.motes with the bits of view.motes), all fx cues of protocol.js that belong to a place.
5. Outside: sea floor from art/reef.png (WebP 1024 in art/package/world/), fish schools, two mantas whose shadow crosses the floor, god rays, bubbles, plankton in depth layers.
6. Black Trench: bridge, moonpool with open black water and the floating sub, drill, smelter, cable drum, jars with blinking things, server towers, mess, bunks; orange work lamps on near black, current tubes, the big eye that passes the window.

BUDGET: phone 110 draw calls and 120k triangles including ten axolotls (assume 24 calls and 30k for them), desktop 200 and 350k; one merged mesh per room and material, invisible rooms off; no full-screen pass on low and medium; no allocation per frame; warm() builds both labs and compiles every variant. Follow the quality levels of gfx.js. No external assets are needed; sources go into art/credits/world.md.

TEST: `node build.mjs --lab world`, then `node test/shots.mjs walk,blackout,flood,floor --lab world --view phone,desktop` (also --map trench, --side lurker, scenes pressure kraken run title). It prints draw calls and triangles. Look at every picture yourself and compare it with art/chase.png.

DONE when: a stranger can tell every room and all three tides from one screenshot; the seen and unseen parts are clear at phone size; both maps are complete; numbers are inside the budget in the scenes walk, crowd, floor and run on both views; no errors in the console; dispose leaves nothing running; index.js no longer imports dev/plain.

#### actors: Axolotls, animation, close-up scenes, portraits

Files: `src/actors/**`, `src/data/looks.js`, `art/credits/actors.md`

You make the stars of the game: glossy, funny, expressive chibi axolotls in navy suits and yellow boots, readable at 40 pixels on a phone. Game folder: /home/games/online/games/nightfall/. Read BRIEF.md, docs/PLAN.md (sections 3, 8, 10 to 14), src/client/parts.js (Actors, World), src/client/model.js (ActorFrame, Frame, Cue), src/data/looks.js, shared/docs/gfx.md, and DESIGN 7.1, 7.4, 7.5, 7.8. Study art/chase.png for shape, faces and ink lines. dev/plain/actors.js is a working stand-in with the exact interface.

INTERFACE: src/actors/index.js exports createActors(world, { game }) returning Actors from client/parts.js: frame(f), portrait(dress, options) -> canvas, play(kind, data) -> Promise, stop, playing, head(i), warm, dispose. f.actors are persistent objects per handle h (keep your data in a Map by h): i, me, x, y, vx, vy, speed, facing, pose (names in POSES), poseAge, face (FACES), work 0..7 ring, glow, shield, fast, wet, ghost, mate, side, fade, look (Dress: color, hat, boots, style, dance, nose, crown, bot). f.bodies are fallen axolotls. f.card?.n.size scales everybody. Position = (x, height, y), rotation.y = PI/2 - facing. Every material that stands in the lab goes once through world.light.patch(material, { mode: 'body' }); in your own scenes use unpatched materials.

BUILD, most visible first:
1. The body: smooth union of ellipsoids turned into one mesh at load (surface nets) with skin weights from the ellipsoids, about 2,600 triangles, 14 bones, big head (55%), six feathery gills, tail, navy suit, yellow belt, chunky boots. Three-step toon ramp, rim, ink outline. One skinned draw call plus one outline per axolotl, colour by uniform or attribute. If the union costs more than 20 minutes, use well placed merged primitives instead: silhouette, timing and eyes matter more. About 1.25 m wide and 1.8 m tall on screen, on a 390 px phone at least 40 px wide.
2. Face atlas painted on a canvas: 12 faces, blinking every 3 to 6 s, eyes that look at the nearest axolotl or at the speaker. Colour symbol of COLORS on the boots.
3. Animation in code: waddle with squash and lean, idle breathing, panic run with arms up, skid stop, springs for gills and tail with follow-through, then all 32 POSES with 120 ms cross-fade: work, kneel, crank, push, hold, enter, exit, lunge, fall, ghost swim, swell and balloon flight, slapped, blind, sit, point, shrug, bang, wave, cheer, dance (three dances), sleep with bubbles, scan, whack and the rest. Wind-ups carry a turning brass key on the back (bot is set), faster when `fast`.
4. Around them: progress ring over the head, glowing eyes and wake when the masks are off, shield bubble, puffed state with panic, stars over bodies, one boot that spins away, landing dust, wet steps, ghost look (translucent, aqua rim), crown, clown nose, all HATS and BOOTS.
5. Scenes through world.show(scene, camera), times in SCENES of data/looks.js so that sound fits: kill 1.4 s per STYLES (boot, bubble, plunger, anchor), exit 5 s (Reef: torpedo tube, face squashed on the glass, whoosh, a whale swallows and spits out the boots; Trench: crane into the moonpool), nobody leaves 2 s (rubber duck), win 5 s (winners dance on the sub, the others in a bucket; Lurkers win: tango in the flooded lab). Funny, never bloody. play() always resolves, also after stop().
6. portrait(): canvas bust in any size from 32 to 320 px, with face, pose and hat, cached, sharp on phones, usable before warm() is done (then a simple drawn one). The HUD uses it for meeting cards, results, role card, buttons.

FAIRNESS: nothing in look, animation or order may tell who is a Lurker before `glow`, except what the Frame says (mate, side).

BUDGET: ten axolotls together at most 24 draw calls and 30k triangles on a phone, no allocation per frame, skinning on the GPU, warm() compiles every variant. No downloads needed; note sources in art/credits/actors.md. In looks.js you may add fields and items at the end, never reorder: indexes are on the wire.

TEST: `node build.mjs --lab actors` and `node test/shots.mjs crowd,floor,ghost,kill --lab actors --view phone,desktop --wait 500`. Make your own contact sheet of all poses and faces in one browser run (a small page in the scratch folder with testkit/browser.mjs) and look at it critically.

DONE when: every pose and face is recognisable without a caption at phone size; walking and stopping feel heavy and soft; all scenes play to the end in both directions of victory and both maps; ten axolotls stay inside the budget; index.js no longer imports dev/plain; no console errors.

#### hud: Menus, HUD, controls, meeting, results, all texts

Files: `src/hud/**`, `src/data/strings.js`, `art/package/hud/**`, `art/credits/hud.md`

You own everything a player reads, taps and steers. Game folder: /home/games/online/games/nightfall/. Read BRIEF.md, docs/PLAN.md, src/client/parts.js (Hud, JobOptions), src/client/model.js (Frame, Cue, enter, walkTo, stopWalk, nameOf), src/net/protocol.js (actions, Shared, Mine), src/sim/reach.js, src/data/*.js, shared/docs/stage.md, shared/docs/input.md, and DESIGN 2.6, 5, 6, 7.8, 9. dev/plain/hud.js is a complete ugly stand-in: every action already works there, read it first.

INTERFACE: src/hud/index.js exports createHud(root, { game, session, model, world, actors, sound, jobs, progress }) returning Hud: poll(dt) -> { x, y, hold } (y down), frame(f or null), cinema(on), loading(v, label), viewport(view), focus(active), dispose. poll reads the controls and sends one-shot actions with session.act(name, data) (errors: errorText(code)); held things (Choice.hold) are only `hold: true`. You create stage.js and input.js. The canvas is world.gfx.canvas. World positions to pixels: world.project(x, height, y), heads: actors.head(i). Portraits: actors.portrait(dress, { size, face }). Sounds: sound.play(name), sound.ui.

LOOK: tokens ink #071733, pane #071d3d, yellow #ffda3a, aqua #63f8e5, danger #ff627b; titles and numbers Lilita One (packaged as fonts/lilita.woff2), text Nunito 800 (fonts/nunito-800.woff2); bubbly, wet, thick outlines, playful motion, never a default stage skin. Smallest text 13 px, touch targets at least 48 px, everything inside the insets of viewport(view). Portrait 390 x 844 and 320 x 568, landscape 844 x 390, desktop. All positions as in the sketches of DESIGN 6.

BUILD, in this order:
1. Playing HUD (DESIGN 6.1): floating stick, big button showing f.choices[0] with hold ring (f.me.hold), separate pulsing report button, kill button with target face and countdown, kits, sabotage fan (slide and release, keys X then number), tide clock as a rising wave, charge bar, job pill with arrow from f.guide, faces at the screen edge, critical alarm with instruction and hands per site, blind and ink overlays, word bubbles for fx cues at their place, map (tap a room walks there, next wing to flood, my jobs, sonar heads), tunnel choice with linkedHatches, camera switch, aboard counter in the run, toast for private notes. Kraken: taps on the big button send fix.
2. Meeting (DESIGN 6.3): facts, statement picker with two taps and the truth preselected (Lurkers get their alibis), cards with portrait and alibi, red strings drawn between cards with a twang, accuse, defend, ask, saw, role, answer in two taps each, heat per card, spotlight, vote with confirm, voted pearls, reveal pearl by pearl, verdict typed letter by letter, last words. Must work with one thumb, without voice or chat, with ten people on 390 x 844.
3. Title (key art art/chase.png as WebP in art/package/hud/), clear Play with friends button (game.openRoom through stage.js), Play with wind-ups, how to play; lobby in the world with options, ready, start, wardrobe with live preview (session.act('look')) and locked items with their level, scores of tonight, note who runs the lab (TRUST in strings.js, referee or host). Call model.enter(true) when a player leaves the title alone.
4. Role card (cue dealt): side, one sentence, kit, same length for everybody. Hints once per person with progress.hint (DESIGN 5).
5. Results: title, Truth Tape cards with little map (texts through withNames(text, model.nameOf)), awards, pearls counting into the level bar and unlocks (progress.round once per result), Tide Card vote (session.act('card')), rematch and lobby, table of roles.
6. Ghost HUD: plankton counter with combo, dash, emotes, roles over heads, taunt. Settings (shake, less flashing, volumes) through stage.settings and progress.set, forwarded to sound.volumes and the world's comfort. States: joining, reconnecting, host away with countdown, frozen, watching, late joiner takeover (cue took).
7. Job sheet: place an empty element (62% height in portrait, right 55% in landscape, at least 280 x 280), call jobs.openJob(host, options), pass frame(f), close on leaving, being hit, meeting. The options and the round trip (work, step, job with proof, duo, turn, spoil for Lurkers) are in the stand-in.

Controls: touch, keyboard and mouse, gamepad as in DESIGN 6.5; controls off in menus and in cinema(true).

RULES: DOM writes only when a value changed; under 2 ms per picture; no localStorage, no prompt or alert; all English texts of screens in data/strings.js; never show a secret you were not sent.

TEST: `node build.mjs --lab hud`, `node test/shots.mjs title,walk,floor,results --lab hud --view phone,landscape` and --view desktop,small, --side lurker. Click through a whole solo round and one round with real taps in one lab run.

DONE when: every action of protocol.js except the Odd Fish ones is reachable by touch, keyboard and gamepad; no overlap or cut text in the four formats with ten long names; a person who never saw the game finishes a job within 60 s; index.js no longer imports dev/plain; no console errors.

#### jobs: Mini games, buddy jobs, all sound and music

Files: `src/jobs/**`, `src/audio/**`, `src/data/jobs.js`, `test/unit/jobs.test.mjs`, `test/unit/audio.test.mjs`, `art/credits/jobs.md`

You make the hands-on fun: 18 solo mini games, two buddy games, the watch panels, and everything people hear. Game folder: /home/games/online/games/nightfall/. Read BRIEF.md, docs/PLAN.md, src/client/parts.js (JobOptions, Panel, Sound), src/jobs/logic.js, src/jobs/duo.js, src/data/jobs.js, src/client/model.js (Frame and Cue list), src/data/looks.js (SCENES), shared/docs/audio.md, and DESIGN 3.5, 6.2, 7.7, 7.8. dev/plain/jobs.js and dev/plain/audio.js are stand-ins with the exact interfaces.

JOBS. src/jobs/index.js exports openJob(host, options) -> { frame(f), close() }. host is an empty element of any size from 280 x 280, portrait or landscape. type solo: play, call step(n) for the ring over my head, call done(proof) at the end; the conductor checks JOBS[kind].min seconds and check(kind, seed, proof). type duo: draw readDuo(what, f.view.duo), send act('turn', { k, v }); show both players and what the other one does right now; a Lurker (f.me.side) gets a small hidden spoil switch, act('spoil', { on }), that nobody else can see. type watch: what cameras (four eyes, act('watch', { eye })), vitals and log (act('read', { what })). type fix: only codered and static, both in the should list.
src/jobs/logic.js is pure and shared with the host: deal(kind, seed) gives everything the panel draws, check(kind, seed, proof) must reject wrong, incomplete or random answers, proof is JSON under 700 characters. Export solve(kind, seed) that returns a perfect proof, for tests.
Kinds that must be real (help texts in data/jobs.js, details in DESIGN 3.5): bubbles inky signals radio wires weld steam filter crates sort fill pulse scan noodles kelp crabs scrub dish. Each one 5 to 9 s, understood without reading, one clear gesture, big targets (48 px or more), works with a thumb and a mouse, wrong moves cost a second and are funny, never a dead end. Juice: every step squashes, sparkles and plays the next note of a scale; the end is a short celebration with its own chord, then the panel leaves by itself. Give all of them one art style: chunky toy machines, thick navy outlines, yellow and aqua, drawn with SVG or canvas. Build a small toolkit first (stage with letterbox, pointer handling with capture, springs, particles, note scale), then games of 60 to 120 lines each. Start with bubbles, wires, scrub, fill, sort, crabs and the two buddy jobs.
Twin Crank and Crossed Keys work in duo.js. Make them the best moment of a round: huge handles, rhythm, the partner's portrait and hands, tension before the last turn. Change timing numbers only together with autoDuo. Then Heavy Crate and Blind Claw if time is left (built: true only when finished).

SOUND. src/audio/index.js exports createSound(game) -> { play, ui, frame(f), enabled, volumes, scene, dispose } on shared/audio.js. frame reads the Frame: listener at f.me, music by screen and tide (lobby, three layers for the tides, alarm, meeting, run, win) with intensity from danger, tide clock and charge; ambience per map; muffle under water, in the tunnel and when blind; footsteps of everybody in sight from f.actors; every cue and every FX kind of protocol.js has a sound placed at its position (table in PLAN section 8 and DESIGN 7.7). scene(kind, data) plays the sound of the close-ups with the times of SCENES. Role reveal has the same length and loudness for both sides, so nobody in the same room can tell. Emote squeaks in ten pitches, one per colour. Honour volumes({ sfx, music }) and ONVO's sound switch. Synthesised only, no files. Nothing louder than the shared library's level, no more than 24 voices.

TESTS: test/unit/jobs.test.mjs (for every built kind and 200 seeds: solve is accepted, empty and shuffled answers are refused, same seed gives the same deal; duo games finish with two autoDuo players in the typical time and survive one bad player), test/unit/audio.test.mjs (every FX and cue has a sound name that exists). Pictures: `node build.mjs --lab jobs`, open panels in a page through __qa in one browser run at 280 x 280, 390 x 520 and 460 x 390, and look at all of them.

DONE when: all 18 kinds and both buddy jobs are real games in one style, playable by touch and mouse; a wrong answer never passes check; no kind needs reading; every cue is heard; music follows the round; both index.js files no longer import dev/plain; no console errors.

### Integration

You own src/main.js, src/client/parts.js, src/client/director.js, dev/plain/**, build.mjs, onvo.json, package.json, .gitignore, README.md, test/online.mjs, test/shots.mjs, art/cover.jpg, art/CREDITS.md and the clean-up.
1. Check that src/world, src/actors, src/hud, src/jobs and src/audio index.js no longer re-export dev/plain (grep). Build each alone (`node build.mjs --lab world` etc.), then `node build.mjs` with all five. If one part is not ready, keep its stand-in and say so.
2. Verify the loop order in main.js: hud.poll, model.update(dt, intent, raw), director, world, actors, hud, sound, draw. hud.frame(null) before the first state.
3. Seams that need eyes: actors' materials go through world.light.patch and darken with the sight polygon; outlines and progress rings survive the light buffer; world.show and post effects during the kill, exit and win scenes, hud.cinema on and off, scene ends when the tide or floor begins; sound.scene timing against SCENES; portraits after warm(); world.project for names, word bubbles and the f.guide arrow in all formats; job sheet size and closing when killed, at a meeting and on leaving; hold ring; comfort settings from progress.data.settings reach world, HUD and sound; look saved in progress reaches the host after join, reconnect and new host (dress() in main.js); emotes for ghosts; loading bar until warm() is done.
4. Play: solo round as crew and as Lurker on both maps, a round with 3 browsers, results to rematch, with each Tide Card once.
5. Replace the __qa requests in test/online.mjs by real clicks and taps (ready, start, statement, vote, rematch) and keep it near a minute. Run `npm test`, `node test/online.mjs`, `node test/online.mjs --referee`, and shots of title, walk, blackout, flood, floor, ghost, run, results in phone, landscape and desktop. Check draw calls and triangles against PLAN section 12.
6. Remove the prototype only after the new build has passed: src/{actors,audio,control,deck,environment,frames,index,layout,link,motion,record,rules,scene,tasks,ui}.js, src/style.css, test/{breach,browser,channels,movement,performance,tasks,voice,voice-support}.mjs, test/{frames,rules}.test.mjs, old docs/*.jpg, package-lock.json. A full copy is in /tmp/claude-0/s/473610495019/scratchpad/ref/nightfall-original/ and in git. Make root referee.mjs a one-line re-export of src/net/referee-entry.mjs. Operators install the bundled dist/referee.mjs; old deployed versions keep their own pinned copy.
7. README: what it is, controls, how to build and test, trust note (without the referee the roles live in the host's browser and can be inspected there, other players get only their own view, ONVO chat and voice cannot be split), how to install the referee. art/CREDITS.md from art/credits/*.md with licences (Lilita One and Nunito are SIL OFL 1.1). art/cover.jpg 1600x900 from real gameplay.
8. Tell the manager: /home/games/online/run.mjs, creator.mjs and the table in /home/games/online/README.md still expect dist/game.js, min_players 2 and a required referee for this game. They are outside our folder.

### Risks

- Breadth: 18 mini games, 32 poses, two maps and every screen in one night. Answer: must list first, `built` switches in the data tables, and stand-ins that stay valid for any part that is not ready.
- Balance is open: in 24 test rounds the crew won 67 to 83%, on Black Trench 5 of 5. The core package has to reach 45 to 60% with test/rounds.mjs.
- Wind-ups decide whether 1 to 4 people have fun. The first brain works, hunts, reports and votes but has no character, no tunnels and no buddy spoiling yet.
- Phone performance is unproven. There is no GPU on this machine, so only draw calls and triangles can be judged. The light buffer replaces dynamic lights to keep the cost low.
- Without the server referee the host's browser holds all roles, and ONVO chat and voice reach the dead and the living alike. Said openly in lobby and README, meetings work without chat or voice.
- The machine is heavily loaded (load 60 to 85). One lab start already timed out with 'Room worker startup timed out'. Tests must poll instead of waiting fixed times and use few browser slots.
- Late seams between world light, actor materials, scenes and HUD. Each part can be tried alone in a full round with `node build.mjs --lab <part>`, the contracts are fixed in src/client/parts.js and src/client/model.js.
- The new manifest (html format, capacity 10, min_players 1) does not fit run.mjs and creator.mjs outside the game folder. The manager has to adapt them.
- Odd Fish, the special game for two people, is not part of tonight's must. Two people play Deep Trouble with wind-ups. The lobby hides Odd Fish until DUEL_BUILT is true.

### Acceptance checks

- [ ] In a normal free ONVO room without any server module, a host and two guests start a round, and every guest sees only the own role. The lobby says who runs the lab.
- [ ] The same package in a room with dist/referee.mjs installed switches to the trusted referee by itself and plays the same round.
- [ ] One person alone presses 'Play with wind-ups' and gets a full round with a kill, a report, a meeting in which wind-ups state alibis, accuse and vote, and a finale, in under 6 minutes.
- [ ] A guest on a phone who opens the invite link can walk within 15 seconds after loading and finishes a first job within 60 seconds of the round start.
- [ ] A buddy job needs two axolotls at its two ends, both see the other one's move, and a Lurker can spoil it secretly. The next meeting reports the spoiled job without a name.
- [ ] After each tide the announced wing floods, everybody inside is brought to the table, and the wing stays closed for the rest of the round. Both labs can be picked in the lobby.
- [ ] Pressure Breach can only be stopped by two axolotls holding two valves at the same time. If nobody does it, the Lurkers win.
- [ ] In a meeting two contradicting statements are joined by a red string on every screen. All votes stay hidden until the reveal. The whole meeting works with one thumb and without chat or voice on 390 x 844.
- [ ] A killed player sees a close-up scene, then plays on as a ghost, collects plankton and visibly charges the sub.
- [ ] When the charge is full or the crew is outnumbered, a run starts, Lurkers' eyes glow, and boarding the sub or a pod decides the round.
- [ ] A guest who loses the connection comes back into the same body with the same role. A guest who leaves is replaced by a wind-up within 5 seconds. A late joiner takes over a wind-up.
- [ ] The host reloads the page in the middle of a tide and the round goes on with the same roles. 'Make host' during a meeting moves the round to the new host.
- [ ] After the results the Truth Tape shows who lied, awards name players, pearls count up, and a majority for rematch starts the next round with the chosen Tide Card.
- [ ] With ten people the room stays under 120 motion messages and 160 events per second, no message is refused as too large, and no page error appears.
- [ ] Phone portrait, phone landscape and desktop show no overlapping or cut controls, and the ONVO bar covers nothing. In the walk and meeting scenes a phone view stays within 110 draw calls and 120,000 triangles.
