# Handoff: Posljednji Junak · The Last Hero

Work was stopped on 25 Dec 2026 at 07:45 at the owner's request. This file records where the game stands and the plan the agents were following, so the work can be picked up again.

## State when work stopped

- Stage: Build step 1 of 6 (work packages) was running when work stopped.
- `node build.mjs`: passes.
- Unit tests (`node --test`): 13 pass, 1 fail.
- Start in the real ONVO player with two players (`node ../../testkit/smoke.mjs posljednji-junak-3d`): inconclusive (the quick check timed out on the busy server, run it again).

Failing tests (unfinished work, not yet looked at):

- the walking skeleton plays a match with bots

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

Fight the horde arm in arm with your friends, then throw those same friends into a haystack for the golden sabre. A painted 3D mountain action game for 1 to 4 heroes: 24 co-op missions on roads of three legs, moves that need two people (Kolo, Boost, Together!), a Last Hero who can lift everybody up again, and Megdan duels between the missions.

Strategy: Keep the original 3D renderer: it is lifted from the bundle, split into 31 readable modules, compared pixel by pixel with the original (0 to 0.5% difference on three maps) and already draws the network state of four heroes and 28 soldiers. Keep all original data: 24 maps with every collider, combat numbers, 21 sounds, music and fonts. Write new headless rules for four heroes with the original constants, because the old rules are built for exactly two heroes and stop the world for menus. The same rule functions run on the host and in each player's prediction. The skeleton in the folder already plays: 14 tests are green, and two real Chromium clients met, started and saw the same soldiers in the real ONVO player.

Format: html, seats: 4. Full detail: `docs/PLAN.md`, `docs/DESIGN.md`, `docs/CODEMAP.md`. Machine-readable copy: `online/swarm/plans/posljednji-junak-3d.json`.

### Work packages

#### core: Combat core, netfeel, prediction, combined moves

Files: `src/sim/**`, `src/net/**`, `src/data/tune.js`, `test/contract.test.mjs`, `test/room.test.mjs`, `test/core-*.test.mjs`

GOAL: sword, parry and dash must feel instant and fair at 150 ms round trip, for hero against soldiers and hero against hero. You replace the insides of a skeleton that already runs.

READ: docs/PLAN.md 3 to 5, 10, 11 (binding). docs/DESIGN.md 2.2 to 2.5, 2.8, 3.4 to 3.8, 8. Then src/protocol.js, src/sim/index.js, src/net/*.js, src/data/tune.js, src/data/content.js, shared/docs/net.md. Run `node --test test/*.test.mjs` (14 green). The original rules in S/work/posljednji-junak-3d/lift/sim.mjs are only a reference for feel, do not port their two-hero structure.

CONTRACT: src/sim/index.js keeps exporting every name with the same arguments, package modes builds on them right now. New exports are fine. Split the insides as you like, for example move.js, combat.js, duel.js, weapons.js, gifts.js, kolo.js, down.js, things.js, foes.js. Switch files in one step (write beside, check, test, mv). Rules are plain JSON state: no DOM, no Date, no Math.random (use random(world)). Values in tune.js may change, names may not. Rules never pause and never slow down.

MUST, in this order:
1. Movement: speed follows the stick with HERO.accelerate and brake, grip on ice, all speed factors, map zones (spring heals, embers faster, bog slower), rain mud, longer dash in snow. Press buffer 140 ms, three-beat chain, on-beat bonus, finisher, counter, brace with stamina drain, dash safety and cooldown, stamina rest.
2. Netfeel, PLAN 5, promises 1 to 7. Host: hits on remote heroes wait at most NET.hold and are judged by stamps at both ends of the parry window. Hero blows test foes at press.v with createHistory (max 220 ms, 12 u tolerance). Move guard with guard.allow for dash. Megdan delay for the host's own presses. Client: own blow shows hit cue, FoeView.hit and hold at contact against the foes on screen, the host's duplicate cue is dropped. A press the host did not accept rolls back softly. HeroView.hold and FoeView.hold from JUICE. marked, onBeat, state.aim. Own shots come from the private world, the host's rows of them are hidden. Host-driven acts (kolo fly tumble away hay) blend over 120 ms. Keep the reset of the accepted q on another slot, scene or host.
3. Weapons: yatagan sweep, ledenica fan, dzeferdar line, two paths each, as real shots with pierce, bounce, burst. Sweeps knock bullets away, a parried ball flies back, a finisher kicks a bomb.
4. Down: crawl, trip, shrinking time, revive with one or two helpers, Jela and Guiding star faster. Last Hero: write run.last and run.lastUntil, foes step back, LAST numbers, cheer(), Oath Rally. Events down, up, last, oath.
5. Combined moves: link and Kolo (world.kolos rows, averaged steering, pulls, damage ticks, joining, three pulses, Hop judged by stamps within 180 ms, Perfect Hop, dizzy, fall). Boost off a bracing friend in the direction the bracer aims. Throw and catch with +20% speed, dropped things can be stolen after 2 s. Golden swing with extra time per extra parry.
6. Megdan: DUEL clock, hero against hero with world.pvp and world.megdan.teams, push grows with missing health, stun after a parried blow, feint, uncatchable counter, 450 ms safety, edge test into hooks.out, teeter, cabbage thrown from act hay with toss and parried back. Chalk ring in the camp: push without damage. setTwist mods for size, reach, speed, grip.
7. All 12 gifts with three ranks, passives and rally effects of Vuk, Jela, Novak and Milica, apples. Apply run.sabre, run.inat and hero.embers.
8. Authority: a newcomer in a mission takes the bot slot closest to a person and keeps its gifts, health and Glory, FRESH protection. Leaving or losing the connection: a bot plays at once, the same seat gets its slot back. 25 s idle: bot until the next input. Glory goes into shared at most once per second.
SHOULD: Krsto, Stana with Garo (thing dog), fusions and gold thread, companies, pistol and storm twists, wind.

TESTS you write: core-combat (parry accepted at both ends of the window and refused just outside, chain, dash through a blow, brace), core-moves (Kolo with 2 and 4, Hop on time and late, Boost, relay, golden swing), core-down (Last Hero, cheer, Oath Rally), core-duel (push at full and low health, edge, teeter once, feint, parry stuns), core-gifts (each gift, path and passive changes something measurable). Extend room.test.mjs: 4 players, 150 ms round trip, 30 ms jitter, 2% loss: at least 97% of parries pressed in the local window are accepted, the own hero never jumps more than 6 u without a push, own strike visible in the same frame, late join, leave, return, host transfer, room.assertClean(). contract.test.mjs may only grow.

DONE when all must items work through the real authority and client (not only in unit tests), all tests are green, a step with 64 soldiers costs under 2 ms in Node, snapshots stay under 1,500 characters and `node build.mjs` passes. Report: done, missing, numbers you changed, wishes to other packages.

#### modes: Missions, Megdan, garrison brains, bots, rewards

Files: `src/modes/**`, `src/bots/**`, `src/data/content.js`, `test/table.mjs`, `test/balance.mjs`, `test/modes-*.test.mjs`

GOAL: everything that makes an evening out of the combat: the road of three legs, six mission types on 24 maps, the soldiers' behaviour, the duels between missions, bot friends and rivals, gifts, Glory and awards. All of it runs on the host without picture or network.

READ: docs/PLAN.md 2, 4.1, 4.2, 4.6, 5 (coming and going), 11 (binding). docs/DESIGN.md 2.5 to 2.8, 3.1 to 3.4, 3.7 to 3.11, 4, 8, 9. Then src/modes/index.js, src/bots/index.js, src/sim/index.js (you use only its exports), src/protocol.js (Run, Goal, Megdan, Vote, Tally, Saved), src/data/{maps,places,content,tune,lobby}.js, test/table.mjs.

CONTRACT: src/modes/index.js exports `flow` with the documented methods, src/bots/index.js exports think(world, hero, dt) -> {frame, presses}. The core moves foes to foe.goal and finishes every attack you start with foeWind, foeShoot, foeBomb, foeGold or foeCast. You decide who, where and when. Package core improves the rules at the same time behind the same names. You set run.sabre, run.inat and hero.embers, the core applies them. Use the text keys, event kinds and refusals of PLAN 4.6 exactly, package ui writes the sentences for them. Mission state lives in world.goal and world.megdan as plain JSON. No Math.random, no Date.

MUST, in this order:
1. Flow: phases and lengths of PLAN 4.2, run.next always set early, run.scene raised with every place, vote for the middle map during the first tally, tally, camp stop with skip, end. Candles: nobody standing costs one, the company stands up at the last objective with Inat. No candle: the road ends with results. save and load in every phase, under 2.5 KB: the rest of the wave is placed again at least 300 u away with 3 s of peace.
2. Garrison: soldiers come along the roads of the map, never closer than 300 u to a hero and never into a collider. At most CROWD.attackers per hero, the rest circle at a distance, at most three aim lines. Populations by SCALE, MIX, SPECIALISTS and difficulty. Drummer and medic auras as zones, shield bearers face one hero, outriders circle. Camp leader with rush, three signatures and the golden swing every 9 s. The Commander with three phases as boss of every finale.
3. Missions: first letters, defend and fires, then caravan, scouts and summit with the numbers of MISSIONS and the scripts of DESIGN 3.2, including heave, stolen letter, bucket soldiers, hidden seal. Goal targets use the kinds listed in protocol.js. An objective gives everybody rally charge. One gift choice at the second objective and one in the camp stop: crew[slot].cards, 12 s, first card if nobody picks. Weapon path in the first camp stop.
4. Megdan: duel (first to 5, best of 3 between missions) and Last Hero Standing (3, 2, 1 points and +1 per KO, first to 15 or 7 rounds, one round between missions). Arenas guvno, bridge, lake. Ring radius per fighters, burning edge that creeps in, act hay for people who are out, last place picks one of three twists: sheep, ice, moustache, glass, cabbage. Embers for lost rounds, winner takes the Golden Sabre, Crown Megdan counts double.
5. Bots as friends and as rivals, DESIGN 4: three levels with reaction times and readable mistakes. They use only what a player can see, revive first, answer link and boost emotes, leave objectives to people for 12 s, go for the glowing finisher so that people can parry it. At most two bots on one person.
6. Rewards: Glory for all deeds the core does not count, awards by highest value / par with nobody left out, results object for the lobby.
SHOULD: Until Dawn on the four defend maps, Keeper of the Mist, Frost Marshal and Great Drummer, tower roof, storm, wind and pistol twists, companies 2 v 2.

TESTS: modes-missions (each of the six types can be won by four bots and can be lost, on at least two maps each), modes-flow (whole road with vote, stop, Megdan, results, one candle lost), modes-save (save, JSON round trip and load in every phase, play goes on), modes-crew (leave and join in the middle, 1 to 4 heroes), modes-megdan (duel and standing finish, ring-out counts once, twists start and end). test/balance.mjs prints mission length, candles lost and duel numbers for all 24 maps: goals in DESIGN 10.2 (missions 2:45 to 4:45 in 80% of runs, duel round 14 to 22 s, 45 to 70% ring-outs). Tune content.js until it is close and report the table. Keep one balance run under a minute, split it if needed.

DONE when a whole road runs from camp to results in test/table.mjs without help for 1, 2 and 4 heroes, all tests are green and the balance table is in your report.

#### world: Places, light, camera and picture engine

Files: `src/view/index.js`, `src/view/frame.js`, `src/view/kit/matter.js`, `src/view/kit/props.js`, `src/view/engine/**`, `src/view/world/**`, `dev/world-*.mjs`

GOAL: the painted diorama of the original, on every phone, without a frozen second, plus a camp and three duelling grounds that look as if they had always been part of it.

READ: docs/PLAN.md 4.4, 6, 7, 9 (binding). docs/CODEMAP.md 7 and 11. docs/DESIGN.md 3.4, 5, 7.1 to 7.3, 7.7. Then src/view/index.js, engine/stage.js, world/map.js, world/ground.js, world/objectives.js, src/data/maps.js, src/data/places.js, src/dev/fake.js. First command: `node dev/look.mjs fight` and look at the picture: that is the quality to keep.

CONTRACT: createView(...) as in PLAN 4.4. It calls createActors(stage, ink) of package actors, which is being rewritten at the same time: the stage functions listed in PLAN 4.4 keep name and meaning. kit/original.js stays untouched until the integration. You draw things of kind flag, cart, fire, cage, brazier and all goal targets, actors draws the rest. Never read the network or the rules, only ViewState and src/data.

MUST, in this order:
1. Building in slices. Today a map takes 3 to 5 s of CPU in one block, which froze both clients in the real room. Put every fixed() builder and the ground painter into one queue: about 6 ms per frame, 14 ms while run.phase is intro, no single piece above 20 ms on a desktop (two pieces of map 2 are known to be long). Same order as today, the seeded dice depend on it. prepare(place) builds the next place while another one is shown, enter(place) then swaps at once. Same place again: nothing is rebuilt. Order: ground and roads, big buildings, small things, grass. draw() always works with what exists, ready goes from 0 to 1.
2. Budget of PLAN 9. Merge static meshes per 470 u tile and material. Tiers 0 to 3 through quality(tier): phones without see-through pass and moving shadows, sun shadow 1024, one blur, pixel ratio 1.5 sinking to 1.0. Use the canvas that is passed in, no preserveDrawingBuffer, survive a lost context, four see-through slots. Automatic start tier and slow stepping down. stats() stays honest.
3. Drop the `{quest: {id}}` shim: map, light and rivers read our map records directly. Goals from state.goal.targets and state.things: letter, fire, scout, leader, home, flag, cart, seal, wood, road rings, the cart with its food, cages, flag, braziers, gold arrow at the edge of the screen towards the lit target. Zones spring, embers and bog visible on the ground. Weather, night and mist sight from the map data. Replace the white cross on the red flag with a neutral sun emblem.
4. Camera, DESIGN 7.1: 900 u wide on landscape, 520 u in portrait with the hero at 42% height, 60 u ahead of the aim, 1040 u for bosses and Kolo, whole ring plus 60 u in Megdan (portrait: follow at 620 u). Follows only state.watch. Swoop along the road during intro, lead towards a ring-out for 0.4 s, add actors.shake and actors.zoom. First frame of a place without gliding.
5. The camp from src/data/places.js: bonfire, tents, hut, weapon rack, chalk ring, hay cart, logs, road from below, evening light. It is the first thing anybody sees, make it beautiful.
6. Arenas guvno (stone floor, knee-high lip, hay ring, stacks), bridge (long stone bridge, river on both sides), lake (ice plate, dark water, pines), each with a cheap crowd of instanced simple figures you build yourself. Size from state.ring and ARENAS, burning edge while state.ring.hot. The edge must be readable at a glance.
SHOULD: Until Dawn with the fire as key light (radius from state.bar) and an eight-second sunrise from state.dawn, tower roof, light per book.

CHECK with `node dev/look.mjs camp|fight|megdan|dawn|caravan|boss --view desktop|phone|portrait|small --map n` and look at every picture yourself. Write dev/world-maps.mjs that builds all 24 maps in Node or one browser session and prints calls, triangles and longest slice. The machine has no GPU: judge calls and triangles, not frames per second.

DONE when all 24 maps, camp and three arenas build in slices with the same geometry on every client, phone tier stays under 110 calls and 250k triangles and desktop under 220 calls and 700k in the scene `fight`, no console errors, `node build.mjs` passes, and your report lists the numbers and the best pictures.

#### actors: Heroes, soldiers, danger shapes, effects and juice

Files: `src/view/actors/**`, `src/view/fx/**`, `dev/actors-*.mjs`, `art/portraits/**`

GOAL: every blow reads in a tenth of a second and feels heavy. Heroes can be told apart at 40 px, every danger shows exactly when and where it lands, and the group moves (Kolo, Boost, thrown into the hay) make people laugh.

READ: docs/PLAN.md 4.4 and 6 (binding: table state -> picture). docs/DESIGN.md 2.4, 3.5, 3.8, 3.10, 7.1, 7.2, 7.4, 7.6. Then the ViewState part of src/protocol.js, src/view/actors/index.js, fighter.js, gait.js, body.js, body-rank.js, fx/*.js, src/dev/fake.js, JUICE in src/data/tune.js. First command: `node dev/look.mjs fight`.

CONTRACT: createActors(stage, ink) -> {draw(state, dt), shake, zoom, quality(tier), reset()}. The stage functions you may use are listed in PLAN 4.4, package world keeps them alive while it rewrites the engine. actors/hero.js, foe.js, fx/dangers.js and fx/effects.js still read the ORIGINAL state shape and are not called: port their looks to ViewState and remove what is dead. You draw the kinds listed for actors in PLAN 4.4. kit/** is read-only for you, put new models into your own folder. Pose memory is keyed by the persistent view objects: reset it when a pooled object gets another id. All timing against state.now, telegraphs are full exactly at `until`. No text on the canvas, names belong to ui.

MUST, in this order:
1. Danger shapes: melee cone, rush lane, aim line that locks for the last 300 ms, golden cone with one diamond per missing parry, zones disc, lane, line, shock, drum, mend, fire, ice, light, mark, smoke, slam. White diamond over the head turns gold 300 ms before contact, larger when foe.marked. Shape and fill carry the meaning, colour only supports it.
2. Heroes: all 25 acts as clear poses with wind-up, held contact and follow-through. New ones: link, kolo (hands joined in the ring, spinning), brace, fly, tumble, down (crawl), lift, throw and carry, dizzy, teeter with windmilling arms, hay with straw in the hair, taunt, work. Vuk short red cape, Jela braid and herb bag, Novak fur collar and broad, Milica with the falcon. Scale 1.12, warm colours, no soldier caps on heroes. Foot ring in seat colour with the seat symbol, stamina as its arc, health arc, revive ring, beat diamonds, state.aim line.
3. Soldiers of all nine kinds, leader and Commander in every state, blue and 15% darker than heroes, instanced low bodies at 20 poses per second. Health meter only for guards and stronger after the first hit. Beaten: cap flies, sits down, dust.
4. Hit-stop: a figure with hold > now freezes and catches up within 80 ms. Shake from JUICE, full for the own hero, fading to zero at 300 u, at most 7 u. zoom for a broken guard and the last ring-out.
5. All 31 cues as effects: sparks, white cross and gold ring for a parry, gold line for a counter, dust spiral and wave for clap and hop, 40 straws and one shoe for a ring-out, leaves for a cabbage, muzzle flash, bursts, thunder, falcon dive, after-images for a dash, blade trails from the real blade path.
6. Shots, thrown letters, logs and cabbages with growing shadow, carried things, scouts, sheep, the Kolo ring with one arrow per pull in seat colour. Size 1.4 for everybody while the twist is moustache.
7. quality(tier): 600 particles on phones and 1,800 on desktop, low bodies, no after-images on tier 0.
8. dev/actors-portraits.mjs renders the heroes and the Commander from the game to art/portraits/<id>.webp, 256 px, under 20 KB each, neutral warm background. Do it early, the HUD uses them.
SHOULD: Krsto (hammer, apron), Stana (crook) and the big pale dog Garo, the other three bosses with their comic beats, soldiers with manners (gasp at the Last Hero, run away at dawn).

CHECK with `node dev/look.mjs acts|foes|zones|kolo|boost|last|boss|megdan|horde --at <second>` in desktop and phone view. Look at every picture yourself, compare several seconds of one act. Report calls and triangles for `fight` and `horde`: you may add at most 60 calls to the empty map on a phone.

DONE when every act, foe state, zone, shot, thing and cue of protocol.js has a picture, nothing throws for any scene of fake.js at any second from 0 to 60, `node build.mjs` passes and the portraits exist.

#### ui: Screens, HUD, controls, onboarding, sound

Files: `src/ui/**`, `src/audio/**`, `test/ui-*.test.mjs`, `dev/ui-*.mjs`

GOAL: somebody taps an invite link on a phone and is fighting with understanding after 60 seconds, without reading a paragraph. Everything important is visible, nothing covers the hero, and every blow has a sound.

READ: docs/PLAN.md 4.3 (Intent), 4.5, 4.6, 6 (sound column and HUD table), 5 (binding). docs/DESIGN.md 2.4, 2.5, 3.4, 5, 6, 7.5, 9.2 to 9.5. shared/docs/stage.md, input.md, audio.md, net.md. Then src/ui/index.js, src/audio/index.js, src/net/client.js (Intent), src/data/{lobby,content,tune}.js, src/dev/fake.js.

CONTRACT: createUI and createSound as documented in PLAN 4.5. poll(dt, state) returns the Intent, the only way into the rules. Everything else goes through net().act(name, data) with the names in ACTIONS. Read only ViewState, events and net. All visible sentences in src/ui/strings.js (key -> English sentence), including the keys of PLAN 4.6. Styles come from src/ui as a string, fonts from assets/fonts/{vollkorn,source,vollkorn-ext,source-ext}.woff2, sounds from assets/sfx/wav-01.wav to wav-21.wav and assets/music/track.mp3. Portraits assets/portraits/<hero>.webp may be missing: show a disc in hero colour with the first letter. No localStorage, only game.storage. Everything inside the viewport insets.

MUST, in this order:
1. Controls, DESIGN 6.2: keyboard and mouse, touch, pad. Rally is sent as `rally` on release under 250 ms and as `link` when held 250 ms. Holding Parry is held.guard. Weapon on touch: hold to aim (held.weapon), release fires. Dash goes where the stick points. Without mouse or drag look is null and the aim help decides. Strike becomes `toss` while carrying or in act hay, and its label changes to Throw, Cabbage or Hop. Controls also work in the lobby, because the camp is playable. Buttons at least 56 px and 10 px apart, 48 px on 320 x 568, left-handed mirror.
2. Camp as lobby: a small panel at the edge, the scene stays visible and playable. Hero strip with six portraits, role and line, weapon choice, Ready, options for the host, invite. Uses stage.flow for title, countdown, connection and results.
3. HUD exactly as the table in PLAN 6, for 1440x900, 844x390, 390x844 and 320x568: friends, own bars with marks at 50 and 100 rally, goal line with clock and bar, boss bar, candles, Glory, sabre, gifts. Name tags, friend arrows at the edge with distance and red pulse while down, emote wheel and bubbles.
4. Moments: banners and toasts for all EVENTS, LAST HERO with the name, a big CHEER button for the downed (at most two messages per second with collected taps), gift and path cards that never block play (keys 1 2 3, tap), middle map vote, twist cards for the picker, leg tally, Megdan score, results with awards and the button `Take the sabre from {name}`. Spectator line that says when you are back.
5. First steps: three lanterns (move, strike x3, parry on gold) at the scarecrow, stored and never shown again, prompts of at most four words beside the button when a situation comes up for the first time (link arms, revive, throw), six small pictures as How to play.
6. Sound from state.cues and events, own actions loudest, others quieter with distance and direction. Parry bell rises two semitones per parry in a row and ducks the music. Music: track in camp and on the road, a hand-drum layer that follows the soldiers nearby, 120 bpm clapping for the Kolo whose last three beats are the Hop pulses, bowed string and heartbeat only for the Last Hero, drum and crowd in Megdan. Changes on the bar. enabled(false) is silent at once. At most 24 voices.
7. Settings: button size, left-handed, shake off / half / full, fewer flashes.
SHOULD: wardrobe with levels and looks, best results in game.storage, capped at 400 Glory per leg.

TESTS: ui-intent.test.mjs drives the button logic with a fake input (tap and hold of Rally, toss while carrying, weapon release, no press lost or doubled), ui-strings.test.mjs checks that every key of PLAN 4.6, every event, gift, twist, award and mode has a sentence and no prompt is longer than four words, ui-sound.test.mjs checks that every cue has a sound or is listed as silent. dev/ui-look.mjs shows the HUD over fake.js with the plain view in all four sizes and scenes fight, last, megdan, boss, camp: look at every picture, and check in the page that touch targets do not overlap.

DONE when all this works with fake.js and with the running skeleton (`node test/online.mjs` stays clean), all four sizes have no overlap and no clipped text, tests are green, `node build.mjs` passes.

### Integration

Start from docs/PLAN.md 11, 13 and 15 and the five reports. Wire and verify, in this order:

1. Green baseline: `node --test test/*.test.mjs`, `node build.mjs`, `node test/online.mjs` (a starter that already works with two real clients). Read all wishes in the reports and settle them.
2. src/main.js: view.enter and view.prepare(run.next), view.event, extra view.handlers (graphics setting to quality tier), shake and flash settings from ui to actors, sound.enabled, viewport insets, focus, dispose without leftovers. Check that the camp is playable while the lobby panel is open and that the menu does not eat strikes.
3. Seams between packages: core and modes (hooks out, caught, landed, beaten; run.last; sabre, Inat and embers really change damage; cards and learnGift; cheer action; teams), modes and ui (every goal, wave and event key has a sentence; vote, twist, path and gift cards answer), core and actors (hold, hit, marked, aim, own shots not drawn twice, Kolo ring and hero positions agree, flight height), world and actors (each thing kind drawn exactly once, shake and zoom applied, order of layers), camp and arena colliders equal to the picture.
4. window.__qa in QA builds only: state(), jump(phase or place), down(slot), spawn(kind, x, y), wind(foe), speed(n), give(gift).
5. test/full.test.mjs: fake room, 4 seats, a whole road from camp to results with vote, camp stops, Megdan, a leaver, a late joiner and a host transfer in the middle of a mission, then room.assertClean(). Also one duel match with two people.
6. test/online.mjs: the eight steps of PLAN 11 in about a minute, with real clicks and touches, drawing switched off except for one picture.
7. Feel: play one real fight and tune hit-stop, shake, sound volume and telegraph brightness together. A parry must be the best moment of the game.
8. Budgets: all 24 maps, camp and arenas with view.stats() against PLAN 9, longest build slice, package under 12 MB, snapshot under 1,500 characters in the horde, at most 15 motion messages per second per player and under 10 events per second per room.
9. Pictures at 1440x900, 844x390, 390x844 and 320x568 of camp, mission, Kolo, Last Hero, boss, Megdan, results. Look at each one.
10. Remove src/view/kit/original.js helpers and old draw functions nobody calls, keep src/dev out of the bundle unless __plain is still wanted, make art/cover.jpg (1600x900) from a real fight, check that LICENSES.txt and art/CREDITS.md are complete.

### Risks

- Map building: one map costs 3 to 5 s of CPU and froze both clients in the real-room run on this overloaded machine. It must become slices first, otherwise mission starts, joins and host changes stutter.
- Combat feel over the network cannot be judged by numbers alone. Parry acceptance is testable, but hit-stop, sound and telegraph brightness need real play and tuning together at the end.
- Content before quality: modes has the longest list (six missions, Megdan, bots, rewards). If time gets short, cut the should list, never the must items above it.
- core and modes change the same behaviour from two sides. The exports of src/sim/index.js and test/contract.test.mjs are the border, breaking them blocks the other package.
- Mission length, push strength, ring size and scaling are values from a model, not from play. They need the balance runs and probably another round after the first test with people.
- Draw calls are 258 in the normal fight today, above the desktop goal of 220 and far above 110 for phones. Merging scenery and skipping passes per tier is required work, not polish.
- There is no GPU here and the browser slots are crowded (load above 70). Frame rates, real phones, touch feel and sound by ear stay unverified until somebody plays on real devices.
- A 0.24 s strike in Megdan cannot be answered on sight at 150 ms round trip. That is intended, first beats do little damage and the glowing finisher is the parry moment, but testers must confirm that it feels fair.
- Five people edit imported files at the same time. A half-written file breaks everybody's tests for a moment: switch files in one step, a frozen copy of the skeleton exists for emergencies.
- The checkpoint must stay small while modes adds state. Hard limit 7.9 KB, target 2.5 KB, tested in every phase.

### Acceptance checks

- [ ] Opening an invite link puts a second player with their own hero, own spot and name into the running camp, and both see each other walk, without a console error on either side.
- [ ] In the camp all players can walk, strike the scarecrow and push each other in the chalk ring while the lobby panel is open. A real click on start leads through the countdown into the same mission on all screens.
- [ ] Pressing Strike, Parry or Dash changes the own hero's pose in the same frame, also at 150 ms round trip.
- [ ] At 150 ms round trip, 30 ms jitter and 2% loss at least 97% of the parries pressed inside the local window are accepted by the host (test/room.test.mjs).
- [ ] Every soldier attack shows a filling shape or line and a diamond that turns gold before contact. No hero loses health without a warning of at least 0.6 s.
- [ ] A hero at 0 health crawls and can be revived by a friend standing beside them. When only one hero of a company stands, all screens show LAST HERO with the name, and cheering from the ground fills that hero's rally.
- [ ] Two players with at least 50 rally can start a Kolo together, steer it together, and all get the Hop when they strike on the third pulse. A dash into a bracing friend throws the player in the direction the bracer aims.
- [ ] Two parries of a golden swing break the leader's guard, and both names appear on all screens.
- [ ] A whole Expedition road (three missions, Megdan between them, camp stops with gift cards, a vote for the middle map, a boss, results with one award per player) can be played to the end with two people and one bot.
- [ ] All six mission types on all 24 maps can be won by four bots, and each type can also be lost, in automated runs.
- [ ] Megdan: a duel between two people ends after five won rounds, a ring-out is counted exactly once on all screens, and a player who is out can throw cabbages from the hay.
- [ ] A player who joins during a mission controls a former bot slot with its gifts within 5 s after their first frame. A player who leaves is replaced by a bot at once, and the same person returning gets the slot back.
- [ ] After Make host during a mission the match goes on with the same objective, candles, gifts and Glory on all screens.
- [ ] On 844x390, 390x844 and 320x568 no touch buttons overlap, all are at least 48 px, no text is cut off, and hero and goal stay visible.
- [ ] view.stats() in a fight with four heroes and 28 soldiers: at most 110 draw calls and 250,000 triangles on the phone tier, 220 calls and 700,000 triangles on desktop.
- [ ] Entering a new map never blocks the page: no single building step above 50 ms on a normal computer, and players can already move while the scenery appears.
- [ ] With 64 soldiers the snapshot stays under 1,500 characters, no player sends more than 15 motion messages per second, and the room stays under 10 reliable events per second.
- [ ] The built package is under 12 MB, contains LICENSES.txt, has a cover from real gameplay, and `node --test test/*.test.mjs` and `node test/online.mjs` pass.
