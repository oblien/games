# Rooftails PLAN

Written by the technical director. Order of authority: the brief, this file, DESIGN.md, CODEMAP.md. Where this file and DESIGN.md differ, this file wins (section 2 lists the differences). The skeleton described here exists and runs: both listings build, `npm test` passes, a real two-player room starts.

## 1. Is it fun, does it fit, can it be finished

| Question | Answer |
| --- | --- |
| 2 people | Yes, because bots fill to 6. One hunts his friend and four bots, a caught friend haunts him. Without bots two people are too few for Classic |
| 4 people | Yes. Same room of 6, one or two humans hunt |
| 12 people | Yes. 3 against 9 on all six zones. Ghosts keep the caught ones busy, the feed and names are shortened |
| Network | Fits. The full snapshot of 12 cats and 48 movers is 644 characters, measured, against a limit of 1,700. Every verb rides on input frames and costs no event |
| Time | Only if the worlds are data. All collision, dressing, movement, camera, wire format and tools are already written, so five people can start now |
| Biggest danger | A game that is complete on paper and weak in the first minute. So: Classic must be great before anything from "should" is started |

### Must (nobody starts anything else before these work)
1. **Classic from title to rematch**: role card 4 s, hide 25 s (Patrol: Case the Place), hunt, Last Tail with the escape bell, Reveal, round results, role rotation, podium, rematch.
2. **Hider**: become, turn, lock, bolt, burst and glide, taunt, decoy, Hairball, automatic whistles, blend rating with paws, Nerve.
3. **Patrol**: Drizzler and Splosher, backfire, Stomp with the hop moment, Swat, Soaked, tank and reload.
4. **Ghost**: fly, twitch, hop, whistle, follow.
5. **Bots** for both roles, three levels, readable and beatable.
6. **Two worlds**: Lantern Market and Stonebell Village, six zones and at least six furnished interiors each, all 39 kinds in 3 colours, chosen by the host in the lobby. "Surprise me" picks one.
7. **Lobby you can play in**: everybody runs around in the chosen world, transforms and squirts while waiting.
8. **Room life**: late join, reconnect, host away, Make host, bots taking over, 12 seats, solo practice, "Play with friends".
9. Touch portrait and landscape, desktop, gamepad. Sound and music. Settings. Second listing `rooftails-village`.

### Should (in this order, each one only when finished, tested and switched on with its `ready` flag)
1. Stack: riders stay on a carrier that runs. 2. Hat Trick. 3. Perks. 4. World events Dark and Noise. 5. Wanderers that wander. 6. Gadgets: Cucumber, Sprinkler, Umbrella. 7. Pack Hunt. 8. Night Shift. 9. Awards, levels, looks. 10. Long Drop.

### Could
Herd event, Furniture Fight, Fish Run.

**Never show something unfinished.** `tables.js` rows carry `ready`. Lobby, role card and rules offer only `offered(rows)`. Core flips a flag after its test passes. View, HUD and sound prepare everything in EVENTS, so a flag is all it takes.

### Fun rules that beat every number
- A first hit is never the end, except for tiny props. The chase is the best part.
- Being wrong is funny, not only expensive: burp, wet face, feed line.
- Nobody waits. Caught means haunting after 1.5 s. Late means ghost or hider within a second.
- Every catch, escape and backfire names people.

## 2. Changes to DESIGN.md

| DESIGN.md says | We do | Why |
| --- | --- | --- |
| Everybody sends 10/s at 12 seats, effects ring in the snapshot | `net.js` sends snapshots at 15 Hz, guests' input at about 9 Hz at 12 seats. Effects are `ctx.broadcast` events, which net.js batches | The library solves it |
| Reliable actions with `act` | All play verbs use `net.press`, exactly once, no reply, no event cost. `net.act` only for menus | `act` answers cost one host event each, 20/s in total |
| Shots rewind up to 200 ms | up to 350 ms | Guests at 12 seats see the world 200 to 300 ms late |
| New host rebuilds from the checkpoint | Make host hands over the exact state. Checkpoint only after a host reload | New platform rule |
| `dist-village/` from `listings/village/` | `onvo.village.json`, `art/cover-village.jpg`, `node build.mjs --variant=village`, `dist-village/` | Shared convention, tools find it |
| Dressing adds copies until every kind has 3 | Rare kinds turn into a common kind of their class | Never overlaps, same result |
| "Pick up the blaster" in the yard | In the yard everyone has both: become with the main button, squirt with the second | One rule less to explain |
| Village lobby music from Odbrana | All music is synthesised, presets of shared/audio.js | Origin of the track is not documented |
| Podium needs a separate place | It stands in the yard | No extra scene |
| Patrol cats, pose not stated | **They walk upright** in raincoat and boots (0.62 m), blaster in both paws, tank on the back. Hiders and yard cats run on four legs, ghosts fly | Hunter or hider is clear from the silhouette alone, and it is funnier |
| Neon signs with writing | Drawn by the market in `look.effects` from one canvas atlas, 1 or 2 draws. Only fixed scenery, never props | Meshes of the kit have no texture coordinates |

## 3. Architecture

```
                 shared/net.js (host authority, prediction frames, room life)
                        |                                   |
   HOST ONLY   createRules()  src/core           createClient()  src/core   EVERY PLAYER
               rules, bots, modes                own body, interpolation, events
                        |                                   |
                        +---- wire.js, tables.js, ----------+
                              space.js, dress.js, motor.js
                                                            |  Frame, one per picture
                              +-----------------------------+------------------+
                              |                             |                  |
                        src/view                       src/ui             src/audio
                   three.js, one pipeline         HUD, lobby, input      sounds, music
                              |
                       src/worlds/<id>  layout (rules read it) + kit + look (view reads it) + theme (HUD, sound read it)
```

- **Rules never import view, HUD or a world.** They get worlds as a parameter and read only `layout`.
- **View, HUD and sound read only the Frame**, plus the world's kit, look and theme. They decide nothing.
- **A world is data and geometry.** No three.js except in `look.js`, no rules, no input.
- `src/main.js` only connects.

### Loop (src/main.js, exists)
```js
view.start((dt) => {                               // before every picture
  frame = client.update(dt, ui.controls(dt), { portrait: view.portrait });
  ui.update(frame); sound.update(frame);
  return frame;                                    // view draws it
});
```

### Files and owners

| Path | Owner | Content |
| --- | --- | --- |
| `src/core/types.js` | fixed | JSDoc of World, Layout, Kit, Round, **Frame**, **Controls** |
| `src/core/tables.js` | core tunes numbers | Every number, list and option. `KINDS` rows and the order of all lists are fixed |
| `src/core/wire.js` | core, additions only | Snapshot, input, actions, events, shared keys, private view, checkpoint content |
| `src/core/{math,space,vignettes,dress,nav,motor,rig}.js` | core, fixes only | Collision, furniture scenes, dressing, path finding, movement, camera. Written and tested |
| `src/core/index.js` | core | `createRules`, `createClient` (stand-ins today) |
| `src/core/qa.js` | core | Test hooks for `window.__qa` |
| `src/core/{rules,round,hider,patrol,ghost,score,reveal,bots,modes,client}.js` | core | To be written. Names are a suggestion |
| `src/kit/mesh.js` | fixed | `MeshBuilder`: bevelled boxes, lathes, ropes, cloth, finishes, baked shade |
| `src/worlds/{pack,index}.js`, `src/worlds/greybox/` | fixed | World helper, list of worlds, test world and worked example of all formats |
| `src/worlds/market/**`, `art/market/**` | market | Lantern Market |
| `src/worlds/village/**`, `art/village/**` | village | Stonebell Village |
| `src/view/**` | view | Renderer, material, light field, propfield, cats, water, effects, reveal, podium |
| `src/ui/**`, `src/strings.js` | ui | HUD, lobby, screens, controls, onboarding, profile |
| `src/audio/**`, `art/package/**` | ui | Sound, music, fonts. `art/package/` is copied to `assets/` in the package |
| `src/dev/**`, `tools/*.mjs`, `build.mjs`, manifests, `package.json`, `src/main.js`, `test/unit/contract.test.mjs`, `art/CREDITS.md` | integrator | Report wishes, do not edit. New credits: put the row in your report and in a comment on top of your file |
| `legacy/` | nobody | The prototype, byte-identical, read-only. Old `src/*.js` and `test/*.mjs` in the root are the same files and will be removed by the integrator. Do not edit or import them |

"Fixed" means: no change of names, signatures or meaning. A bug fix by core is fine, everybody else reports it.

## 4. Contracts

Read `src/core/types.js` and `src/core/wire.js` first. They are short and exact. What follows is what the types cannot say.

### 4.1 Conventions
- Metres, seconds, radians. Layout files and `at()` in the builder: degrees. Host times: milliseconds.
- Yaw 0 looks along **-z** and grows to the left, like `rotation.y` in three.js. The front of every prop is its local **-z** side.
- Boxes, solids and builder shapes: x and z are the middle, **y is the bottom**.
- Innocents have ids 0 to 419 (index in the dressing). Movers have ids 0 to 47, and `MOVER + id` (1000 and up) wherever both kinds appear together: `space`, `target`, `drips`.
- Seat = `player.index`, 0 to 15. Ids of people never travel in our messages.
- All idle motion is a function of `frame.clock`, never of a private timer. Then a frozen frame gives the same picture twice.

### 4.2 State on the host
```js
{ lobby,                                            // shared/lobby.js, owns lobby -> countdown -> play -> results
  match: null | { n, world, mode, opts, round, rounds, hunted: { [seat]: times }, totals: { [seat]: points }, last },
  round: null | { phase, endsAt, total, plan, seed, open, golden, dry, of, tail, event,
                  cats: Map<seat, Cat>, movers: Map<id, MoverState>, moved: Map<id, PropPose>, items: [], haunts: Map } }
Cat        { seat, role, body, lookYaw, lookPitch, pose, dry, max, nerve, mover, gear, left, at, warp, soakedUntil, jamUntil, slowUntil, tank, reloadAt, stats, mind }
MoverState { id, owner, decoy, kind, color, x, y, z, yaw, locked, act, rider, history }
```
`space` and `nav` are derived from world, seed and open zones: keep them beside the state, rebuild them after a restore. Everything else must survive `JSON` (use arrays of entries in `handover`).

### 4.3 Phases
`match.phase` in the Frame is `lobby` while `lobby.phase` is lobby or countdown, `podium` while it is results. In between our own loop runs inside `play`:

| Phase | Length | Ends when |
| --- | --- | --- |
| role | 4 s | time. New seed, zones, roles, warps are sent at its start, so the furniture is built behind the role card |
| hide | 25 s | time. At 5 s left bare hiders become the nearest prop and lock |
| hunt | `plan.hunt` x option | all caught, time over, or one hider left (3 or more at the start) -> tail |
| tail | rest of the clock, 20 to 40 s | caught, bell rung for 1.5 s, or time |
| reveal | 2.2 s per stop + 1.2 s, at most 10 | time or all humans pressed skip |
| score | 8 s | time. Then role again, or `lobby.finish()` after the last round |

### 4.4 Who simulates what
| Thing | Player's device | Host |
| --- | --- | --- |
| Own body | `moveBody` in fixed steps of 1/60 s, at once | Accepts the pose when `warp` matches, the way is not blocked and the speed is possible (`createMoveGuard`, 25% and 0.6 m of slack). Otherwise sends a new `warp` in the private view |
| Bots, silent or missing seats | drawn from the snapshot | same `moveBody` |
| Others | interpolated 100 to 300 ms in the past | |
| Become, lock, bolt, burst, tools | predicted, undone by `you.no` or a private view that disagrees after 600 ms | checks charges, reach, `space.fits`, line of sight |
| Own shot | ray and water at once (`shot`, `sure: 0`), verdict later (`verdict`) | ray against the world as the shooter saw it, `seen` rewinds movers and cats up to 350 ms |
| Others' shots, everything else | played when the render clock reaches the event's `time` | `ctx.broadcast` |

- Droplet directions come from `createRng(hash(seat, q))`, so shooter, host and everybody else draw the same spray.
- A legal lock within 0.35 m of where the host has you is taken exactly as sent. What you placed is what others see.
- `press` waits for the next input frame, at most 110 ms at 12 seats. Feedback for the presser never waits.

### 4.5 Bytes
| What | Size | Rate |
| --- | --- | --- |
| Snapshot: 12 cats x 68 bits + movers x 65 bits + 12 vitals x 14 bits | 248 / 432 / 644 characters with 9 / 27 / 48 movers | 15 Hz |
| Input: 9 numbers + presses | about 80 bytes + 60 per press | 15 Hz, 9 Hz at 12 seats |
| Event `shot` with 1 / 7 drops | about 130 / 260 bytes | at most 10 per second in the room, batched to about 18 messages |
| `shared.moved` | 60 entries x 26 bytes = 1.6 KB | on change |
| Private view | about 350 bytes | on change only. **No countdowns in it, only host times** |
| Checkpoint | target 5 KB, hard limit 7.9 KB | every 4 s and on every catch |

### 4.6 Secrets
Only `privateView`, `ctx.send`, `handover` and `recover` may say which mover belongs to whom or which one is a decoy. Never snapshot, shared, broadcast events or checkpoint. `caught` names the seat because then it is over. A test searches all public traffic for it.
The Patrol's client gets no hiders and no movers during `hide`, no `crew`, and its Frame contains nothing that separates movers from innocents. Vitals are public by seat: the HUD of the Patrol does not show them.

### 4.7 Checkpoint and hosts
- **Make host**: `handover(state)` carries everything, bots' minds included. The new host continues in the same second.
- **Host reload**: `restore(checkpoint)`. It has phase, seeds, seats, scores, statistics, tools, cats and anonymous movers. `recover(state, seat, view)` brings back each guest's mover. Movers nobody claims within 1.5 s go to the host's own seat and to bots, the rest stay as decoys.
- Host away: net.js freezes the clock. View and sound keep running, the HUD shows "Nobody move".

### 4.8 What the HUD reads
| Element | Frame |
| --- | --- |
| Clock, tails left | `match.left`, `match.hiders`, `match.hidersMax` |
| Dry, Nerve, tank, reload | `me.dry`, `me.nerve`, `me.tank`, `me.reload` |
| Buttons with cooldown, charges, visible or not | `me.tools[name]`: `show`, `ready`, `wait`, `of`, `left`, `max` |
| Name on the main button | `me.target.name`, `.ok`, `.why` |
| Paws | `me.fit.paws`, `.tip` |
| Watched, near, hop circle | `me.watched`, `me.danger`, `me.hopCue` |
| Sound arcs, feed, big words | `events` |
| Names over friends | `crew` + `movers` + `seats`, projected with `view.project` |
| Lobby | `match.lobby`, `net.players`, actions through `client.act` |

## 5. Rules in short

DESIGN sections 2, 3 and 9 are the rulebook, `tables.js` has the numbers. Fine points:
- **Stomp**: event `stomp` with `when`. Every device hops every loose prop in reach at `when + (0.7 + 0.03 x metres) s`, locked hiders included, on its own. The hider's device shows `hopCue`, measures the press and sends `hop { id, e }`. No press within the window 0.4 s after the moment, or `|e| > 160 ms`: the host sends `late { m }`. Bots roll dice.
- **Backfire**: once per pull, never when the pull soaked a cat. Events carry `back: 1`, the wet face is drawn by everybody.
- **Drips**: `shot.target` drips 3 s for everyone, guilty or not. The `wet` bit of the mover row only serves people who joined late.
- **Displaced innocents** (swat, ghost hop) live in `shared.moved`, at most 60. Then they break (`0`).
- **Yard**: role `yard`, all zones open, start inside `layout.yard`. Hider verbs plus a Drizzler on `controls.stomp`. Water pops a disguise, a wrong shot wets your face, nobody loses anything.
- **Case the Place**: the Patrol's own device shows the untouched layout without other cats. Shots are local events only.
- **Reveal**: up to 4 hiders, best stories first: walked past most, looked at longest, last tail, caught first.
- **Mercy, hunches, pressure, underdog, golden round**: as in DESIGN. They are what makes bots and comebacks work. Do not skip them.

## 6. Look

`look.js` of a world is data. The view turns it into light. Keys (greybox/look.js is the example):

| Key | Meaning |
| --- | --- |
| `sun` | azimuth and elevation in degrees as in shared/gfx.js: 0 is +z, 90 is +x. Colour, intensity, `shadow` 0 to 1 = how dark shadows are |
| `sky` | hemisphere light outside: `light`, `ground`, `intensity`. `inside` = share that is left deep inside a room |
| `dome` | background: `top`, `horizon`, `bottom`, `clouds`, `stars`, `sunSize` |
| `fog` | colour, near, far in metres |
| `post` | exposure, bloom, saturation, contrast, vignette, `lift` and `gain` as colours |
| `surface` | `brush` = strength of the painted strokes, `wet` 0 to 1, `mirror` = real reflection on wet ground (high quality only), rim colour and strength |
| `lampPower` | multiplies all `layout.lamps` |
| `weather` | `none`, `rain`, `pollen`, `snow` and amount |
| `water` | `null` or `[{ rect: [x0, z0, x1, z1], y, flow: [x, z], color, deep, foam }]` |
| `tail`, `dark` | overrides blended in over 2 s during Last Tail and the Dark event |
| `effects` | optional function `(ctx) => ({ update(dt, frame), quality?(level), dispose() })` for what only this world has: smoke, tube flicker, mill wheel spray. ctx = `{ THREE, scene, camera, layout, geometry(mesh), material, quality }` |

**One pipeline for both worlds.** One surface material with vertex colours, a finish id per vertex and strokes painted in the shader, in **object space** and seeded by kind only, so a copy of a prop never differs from the original. Light comes from the sun with one shadow map, and from a **light field**: a 3D texture over the map (0.8 m cells, about 13,000) filled once per round from `layout.lamps` and sky openings, blocked by walls through `space.ray`. That is why rooms are dark and warm, and why nothing moving needs a real lamp.

**One propfield.** Innocents, decoys and hiders are instances of one `BatchedMesh` (39 kinds x 3 colours x 2 details). Same material, same detail switch, same contact shade, same shadow. The No-Tell test compares two pictures pixel by pixel.

Targets from the references: `S/ref/games/screenshots/{katun,odbrana,posljednji-junak}-3d.jpg`. Ours must be denser, and rooms can be entered.

## 7. Theme

| Key | Read by | Meaning |
| --- | --- | --- |
| `title`, `tagline` | HUD | world name |
| `skin`, `vars`, `fonts` | HUD | skin of shared/stage.js (`neon` for the market, `parchment` for the village), CSS variables, families |
| `colors` | HUD, view | hider, patrol, ghost, water, panel, text, line, accent |
| `strings` | HUD | local words: gate, bell, dark, noise, herd, wanderer |
| `music` | sound | `{ song }`, a preset of shared/audio.js. `nightmarket` for the market, `village` for the village. The sound package turns its intensity: lobby 0.15, hide 0.3, hunt 0.45 rising to 0.7, Last Tail 0.95, results 0.3 |
| `ambience` | sound | `[{ sound, volume, x?, y?, z?, range? }]`. Without a position it is everywhere. Names the sound package provides: rain, neon, crowd, steam, robots, birds, stream, wind, sheep, cowbell, mill, fire |

## 8. Worlds

`node tools/world.mjs` is the workbench and needs no browser:
```
node tools/world.mjs check market      rules for layout, furniture, ways, sizes, triangles. Must end with OK
node tools/world.mjs map market        plan with rooms, furniture, lanes, spawns, problems
node tools/world.mjs props market --only bowl,hat     contact sheet with sun and shadow
node tools/world.mjs see market a.jpg --from 1,1.5,8 --to 5,0.5,11      a picture inside the furnished world
```
Order of work: layout until `check` has no layout errors, then rooms, then the 39 props, then the scenery, then light.
- Map inside -23.5 to 23.5, six zones as in DESIGN 3.12, 260 to 420 props, at least 30 per zone, every kind at least 4 times.
- Collision comes from `layout`: rooms, solids, floors, fixtures. What the kit draws must match it. Decoration without collision is allowed only where no cat can walk into it: above 2 m, behind rails, on walls up to 8 cm deep.
- Every solid object that looks loose must be a prop, or players will try to become it. Fixed things look built in.
- A world may add furniture scenes of its own in `layout.scenes`, format of `vignettes.js`.
- Helper shapes of a world live in its own folder and take the builder as a parameter.

## 9. Assets and package size

| Asset | Source | Budget |
| --- | --- | --- |
| 39 kinds x 3 colours x 2 details, two worlds | built in code with `MeshBuilder`. Market: upgrade of the prototype kit in `legacy/src/city.js`. Village: new, in the shape language of Katun and Odbrana (`S/work/rooftails/katun-3d.beauty.js`, credited) | 0 KB of files, 60 KB of code each |
| Architecture and nature, two worlds | code, helpers from shared/gfx.js for trees and grass | 50 KB of code each |
| Cats, raincoats, blasters, ghosts, wings, paws | code, proportions from `legacy/src/cat.js` | 25 KB of code |
| Surface textures | painted in the shader | 0 |
| Sounds and music | ready sounds and the songs `nightmarket` and `village` of shared/audio.js, own recipes for meows, burps, paws, taunts | 0 KB of files |
| Fonts | generated typefaces of stage.js, or OFL fonts from the captured games with their licence | at most 200 KB |
| Covers | real screenshots, 1600 x 900 | 2 x 500 KB, not part of the download |

Total download: about 1.5 MB, hard limit 20 MB. Blender is not needed. First picture within 3 s on a desktop.

## 10. Performance budget

| All passes together | Phone (low, medium) | Desktop (high) |
| --- | --- | --- |
| Draw calls | 130 | 240 |
| Triangles | 150,000 | 500,000 |
| Drawing buffer | 870,000 px | 2,200,000 px |
| Sun shadow | one map 1024, 24 m around the player, every second frame | 2048, 34 m |
| Post passes | grade + bloom at quarter size | + SMAA, ambient occlusion or contact shade, focus blur only in the Reveal |
| Water drops / decals / particles | 160 / 24 / 300 | 420 / 48 / 1200 |
| Mirror on wet ground | off, fake gloss from the light field | half size, architecture and movers only |

- Props near: tiny 420, small 700, medium 1,000, large 1,500, huge 3,200 triangles. Far version at most 40%, from 12 m. Scenery of a whole world at most 150,000, split by zone, and closed zones are not drawn.
- Host: rules with 12 seats and 11 bots below 2 ms per step of 33 ms on a desktop. Path finding at most 2 requests per step.
- Building a round (dressing, light field, matrices) at most 250 ms on a desktop, spread behind the role card.
- The test kit counts draws without seeing `BatchedMesh`. Use `renderer.info` through `view.stats()`.

## 11. Tests

| Test | Owner | Proves |
| --- | --- | --- |
| `test/unit/contract.test.mjs` | exists | tables, wire sizes, collision, dressing, movement, camera, builder, worlds complete |
| `test/unit/core-rules.test.mjs` | core | every verb: allowed, refused, cooldown, points, forged and broken input |
| `test/unit/core-room.test.mjs` | core | fake-room: 2, 6 and 12 seats, 120 ms, loss. Full match to rematch, late join in every phase, drop and return, Make host in the hunt, host reload. `assertClean`, sizes, no secret in public traffic |
| `test/unit/core-client.test.mjs` | core | own pose equals host pose after 30 s of play, no correction above 0.3 m, Patrol sees nobody while hiding |
| `tools/balance.mjs` | core | 200 bot rounds per seat count against the targets in DESIGN 11 |
| `tools/world.mjs check` | market, village | the map can be played |
| `test/unit/view-*.test.mjs` | view | light field, instance bookkeeping, poses without a browser |
| `test/notell.mjs` | view | locked cat and innocent give identical pixels, near and far, in both worlds |
| `test/unit/ui-*.test.mjs` | ui | profile upgrade from `{ wins, rounds, coat }`, levels, control mapping |
| `test/online.mjs` | integrator | the real room, below |

**Real-room scenario, about 60 s**, three pages (desktop, phone, desktop without drawing), 45 ms latency:
1. Host opens the room, two guests join. All three see the lobby and move in the yard. Host picks the village: all three rebuild it.
2. Start. Role cards show. `__qa.phase('hide')`: one guest becomes a barrel with the main button and locks it with F. The Patrol's Frame contains no movers.
3. `__qa.phase('hunt')`: the Patrol is placed in front of that barrel and in front of an innocent, holds the mouse. Backfire on the innocent, soak on the guest, bolt, catch. The guest is a ghost and twitches a prop.
4. One guest drops for 3 s and returns with the same role and score.
5. Make host moves to the phone. Clock, movers and scores continue.
6. Skip to the Reveal, round results, last round, podium. Everybody presses Again and the next match starts.
7. No page errors, no net warnings, `lab.assertClean()`.

## 12. Working together

- See your work without the others: `node tools/shot.mjs <your key> --view plain --set '{"world":"greybox","role":"patrol"}'`. It builds only the packages you ask for, so a colleague's broken file does not stop you. `src/dev/feed.js` plays a pretend match with every role, phase and event.
- Browser slots are the bottleneck. Use Node, `world.mjs` and the software pictures first. Ask for several pictures in one run with `--more`.
- Save complete files. Run `node --check` before you go on. Never leave the tree broken.
- After 25 minutes a simple version of your whole package runs through the real entry point. Then improve it from the most visible part down.
- Something missing in a contract: work around it in your folder and list it under requests.

## 13. Integration

1. Remove the prototype files from the root: `src/{cat,city,controls,district,index,ink,interface,match,network,profile,render,rounds,routes,rules,sound,view}.js`, `src/hud.css`, and the old `test/*.mjs`. Copies are in `legacy/`. Keep `test/unit/`.
2. `npm test`, `npm run check`, `npm run build`. Then `src/main.js` in the lab: one page solo, then two players.
3. Go through 4.8 line by line in the running game, then through EVENTS: every event has a picture and a sound.
4. Write `test/online.mjs` as in section 11. Write README.md, credits, both covers.
5. Play both worlds. Fix the first minute first.

Cut in this order when time runs out: Long Drop, Herd, Umbrella, Night Shift, Pack Hunt, riders on running carriers. Never cut: either world, interiors, bots, Backfire, Stomp, ghosts, the Reveal.

## 14. What is proven today

Ran and passed: 13 contract tests; `world.mjs check greybox` (302 props, all ways reachable, zones connected for 2 to 5 open zones over 12 seeds); feed for 4 roles x 6 phases, 25 s each; both builds (697 KB each); a real room with two players on desktop and phone; three pictures from the workshop build.
Not proven: balance, bots, everything named "stand-in", frame rates on real phones (this machine has no GPU).
