# Rainbow Mower online: build plan

Read first: `docs/DESIGN.md` (rules, numbers, screens) and `docs/CODEMAP.md` (the original). This file decides scope, structure and contracts. Where they differ, this file wins.

**State on day zero.** The skeleton is a running multiplayer game: driving, cutting, packs, selling, upgrade offers, rams, loops, simple bots, lobby, rounds, late join, a best-of-three feud and a plain garden run through the real netcode. 12 tests pass. A two-player match was started and photographed in the real ONVO player. Everything visual, audible and most rules are placeholders. Run it from minute one:

```
npm test                       # about 10 s, no browser
node build.mjs                 # dist/site
node ../../testkit/cli.mjs shot rainbow-mower --solo --view phone --wait 4000 --run "<js>"
window.__rm = { client, view, ui, sound, profile, frame() }   # exists in tests
```

## 1. Verdict on the design

Fun with 3 to 8: yes, Turf Rumble. With exactly 2: yes, but in Feud and Garden. In Rumble they need 4 bots. Alone: bots and Garden.
It fits the free room budget with a wide margin (section 5, measured). The risk is not the network. It is too much at once: on the screen and in the work. So:

| Changed against the design | Why |
|---|---|
| Players report their own pose, the host checks it (was: stick input) | A mower that answers at once is the whole feel. Stick input through a host adds 100 to 250 ms |
| One frame event up to 8 times per second carries cells, events and hay together | One number to check, one queue, nothing arrives out of order |
| One skinned mesh plus outline per player (was: instancing per part) | 8 gardeners x 6 mowers x 11 hats can not be instanced. 2 draw calls for any combination, tested |
| Feud colours are fixed: yellow against blue | The pair that stays apart in every kind of colour vision |
| Gnome Grab, underdog crate, PRISM JUICE, garden twists cut | The four remaining pillars need the time. Comebacks remain: regrowth, goose, gold, item weights, Rush |
| Bots are not lobby seats. The option "Bots" fills slots | A late friend simply takes over a bot |

## 2. Scope

**Must** (without these it is not finished)
1. Turf Rumble 3:00 with all rules of DESIGN 2: land, pack, stall, 5 upgrades with cards, BOOST rams, loops, combo, frenzy, golden patch, Rent Day, goose, 9 items, Rainbow Rush, count from above, results with one award each, rematch, arena vote.
2. Neighbour Feud: fence, three stalls, clean sweep, best of three, card draft.
3. Big Garden: beds behind gates, tough grass, one till, workshop, rope, clock, stars. Win by mowing everything.
4. Six arenas as playable layouts with their own look. Eight gardeners, six mowers with their own BOOST.
5. Lobby on a drivable lawn, title with live bots, late join, autopilot, reconnect, host change, solo.
6. HUD and touch controls in portrait and landscape, six hints, settings, sound and adaptive music, saved looks and level.
7. 60 frames on desktop and stable on a mid phone within the budgets of section 7.

**Should**: arena events, Old Bramble, moles, weed hearts, Rusty, all 10 draft cards, revenge, hats, saw skins, horns, clippings, titles, bot personalities and Auto skill, four garden themes, difficulty, sunset, rocket start, portraits.
**Could**: dashed line for an almost closed ring, engine sound per mower type, celebration per gardener.
**Cut**: see section 1. Also no minimap, no text chat, no elimination.

If a package runs late, cut from the end of its own list. Never leave a button, option or list entry that does nothing: take it out of the table in content.js or hide it.

## 3. Architecture

```
src/main.js             wires everything, 50 lines
src/content.js          tables: colours, mowers, gardeners, items, upgrades, cards, awards, cosmetics, bots, lobby options
src/content-garden.js   tables of the co-op mode
src/tune.js             numbers
src/protocol.js         CONTRACT: flags, snapshot, pose, events, shared state, Frame. Append only
src/sim/                pure rules, no DOM, no three.js
  lawn.js               the grid: cut, count, sweep, loops, delta and full encoding
  arenas.js             CONTRACT: buildArena(id, size), homesFor, collide, setProp, distAt, surfaceAt, cellsOf
  drive.js              one step of driving, the same on every page
  world.js              host kernel and the Hooks interface
  bots.js items.js goose.js gold.js arena-events.js awards.js
  rules/                index, lobby, rumble, feud, garden
src/net/                rules.js (host half), client.js (page half, builds the Frame), mirror.js (lawn copy)
src/view/               index.js (Stage3D and Part), camera, grass, yard, scenery, sky | bake, actors, fx, actors/*
src/ui/ src/audio/ src/profile.js src/strings.js src/style.css
tools/original/         the original's readable source. Copy from it, never import it
```

```
ui.poll -> client.steer/boost/item ----press, pose----> net.js ----> host: rules.js -> world.stepWorld -> hooks
view, ui, sound <---- Frame ---- client.frame(dt) <---- snapshot 15/s, 'f' frames 10/s, shared keys <----'
```
Host, guest and solo run the same path. The host page also draws from its own snapshots. Never read `net.state` in the view.

### Who moves a mower
- **Its player.** The page runs `driveStep()` at display rate, shows it at once and reports the pose (`packPose`). The host walks its copy to the reported pose, never faster than `topSpeed()` allows, and pushes it out of walls. Cutting, rams and pick-ups happen on the host along that path.
- **The host**, whenever `F.HELD` is set: stun, flight, countdown, autopilot. `hold(m, seconds)` raises `m.epoch`. The page then shows the host's pose. When HELD is gone, it takes over from there and reports with the new epoch. Poses with an old epoch are ignored, so nobody snaps back. **Every teleport, throw or push by a rule must go through `hold()`.**
- **Bots** return a stick from `think()`, the same input a player has.

### Hooks: how modes and systems plug in
See the `Hooks` typedef in `src/sim/world.js`. A mode has `setup, step, cut, predict, ground, over, next, shared, action, think, save, load` and lists `systems` (goose, items, timetable, arena events) with the same hooks. `call(w, hook, ...)` runs the mode first, then its systems. Private data lives in `w.m.<id>`. Rules talk to the pages only through `emit(w, type, fields)`, `w.movers`, `w.gold`, `w.bubbles`, `w.loose`, flags and `shared(w)`.

## 4. Contracts in short

| Contract | File | Used by |
|---|---|---|
| `Frame`, `MowerView`, `MoverView`, `Cut`, `EVENTS`, `Shared`, `Results` | protocol.js | view, ui, audio |
| `Arena`, `Prop`, `Stall`, `WHAT` | sim/arenas.js | all |
| `Hooks`, `World`, `Mower` | sim/world.js | core, modes |
| `Stage3D`, `Part`: `{arena, frame, event, quality, dispose}` | view/index.js | world, actors |
| `Stage3D` also carries `toon()`, the one material, and the only two lights `sun` and `sky` | view/index.js | world, actors |
| systems both versus modes use: `plantGold(w, spot)`, `due(w, dt, at)`, `wakeGoose(w, {target, from})`, `molehill(w, m)` | sim/gold.js, goose.js, items.js | core, modes |
| view: `canvas, handlers, loop, frame, event, project(x,y,z), top(slot), portrait(look,color), viewport, dispose` | view/index.js | ui, main |
| client: `net, frame(dt), steer(x,z), boost(), item(), honk(), act(name,data), title(on), debug()` | net/client.js | ui, main |
| ui: `poll, frame, event, refresh, loading, viewport, focus, dispose` | ui/index.js | main |
| sound: `frame, event, ui(name), enabled, dispose` | audio/index.js | ui, main |
| profile: `data {xp, look, hints, settings, totals, stars, bestLoop}, ready, save(patch)` | profile.js | ui, main |

- Screens: `frame.screen` is `title, lobby, countdown, play, results`. The view changes camera and light by it.
- Colours of bales: `baleColor(parseInt(char, 16))` for each character of `MowerView.pack`.
- `frame.lawn.take()` returns the cells that changed on this page. **Only `view/grass.js` calls it.**
- `lawn.at[i]` is in the same seconds as `frame.t`. A cell is stubble until `TURF.regrow` seconds later.
- Mover `state`: goose 0 asleep, 1 running, 2 biting, 3 leaving, 4 sitting on an egg. sheep 1 running, 2 bumped. bomb 0 falling, 1 fuse. mole 0 peeking, 1 running with loot, 2 dizzy. weed 0 to 3 hit points. bramble 0 asleep, 1 angry, 2 sneezing. rusty 1 following. sprinkler 1 on.

## 5. Network (measured in the fake room with latency, jitter and 2% loss)

| Channel | Content | Rate | Size |
|---|---|---|---|
| input | pose of 7 numbers, plus presses | about 14/s per guest | about 35 characters |
| snapshot | 8 mowers at 16 B, movers at 7 B | 15/s | 8 mowers: 172 characters, 291 B with wrapper. With 24 movers under 900. Limit 1,700 |
| `f` | changed cells as runs, events, hay towers, loose bales | 6.6/s, down to 3/s while the server refuses packets | all room messages together 8.6 KB/s with 8 people (counter of the fake room) |
| shared | lobby 830 B, slots 1,153, world 227, mode up to 1,000 | on change | per key under 7,000 |
| `full` | whole lawn on request | join, reconnect, gap | 3,545 characters at most in a 3 minute match, capped at 6,200 |
| checkpoint | see below | 4 s | under 7,600 |

Eight people: **112 of 120 motion messages per second, 6.3 of 160 events, nothing refused** in the fake room.

**A real room has hiccups, the fake room has none.** Both allow a burst of only 2 event packets in a free room. When a page, the uplink or the server stalls for a moment, packets arrive in bunches, some are refused and `net.js` sends them again 0.2 to 1.5 s later, behind newer ones. Seen in a real two-player room on this overloaded machine: 67 refusals for 225 host packets in 20 s, and the guest's lawn lagged and flickered. After moving hay and loose bales into the frame and slowing down under pressure: 14 refusals for 119 packets, reverted cells on the guest 102 instead of 1,887. That is one run each, so read it as a direction, not as a benchmark. Therefore:
- No new motion traffic, no `privateView`, no `ctx.broadcast` in rules. Everything goes through `emit()` into the frame.
- `shared()` only holds things that change a few times per minute. Anything that changes every second belongs into the snapshot or the frame.
- Never assume that frames arrive in time. Pictures come from prediction, frames only confirm.

**Healing.** The page checks the frame number against the one in the snapshot. A late join asks for `full` at once, a gap after 2.5 s. A predicted cut falls back only when the host's lawn is known for a later moment and does not contain it.

**Checkpoint** (public, contains no secrets): version, lobby without `gone` (900), looks (300), world `{id, mode, arena, size, t, len, seed, carry}` (250), per mower `[slot, seat, bot, x, z, yaw, coins, taken, levels, cards, item, combo, double, stats for awards]` (110 each), hay towers (250), props, `rules.save()` (700), lawn with the remaining room (`encodeLawn(lawn, {bits: garden ? 1 : 4, limit})`). In lobby and results without lawn. `handover` is the same. After `restore`: `w.id + 1`, everybody `hold()`, countdown of 3 s, goose and loose bales gone.

## 6. How state becomes a picture

| State | Picture |
|---|---|
| `lawn.own`, `lawn.at` | one RGBA8 state texture, one texel per cell: owner, flags, 16-bit cut time in 20 ms steps. Vertex shader of the tufts and ground shader both read it with texelFetch. Tall wild, stubble with the owner's pattern, plush after 8 s: all derived in the shader. Repainting 500 cells uploads rows, never touches meshes |
| `loop` event | nothing to do: the mirror flips cells ring by ring at 14 m/s |
| `cuts` | clippings and cut notes, one per saw and former colour |
| MowerView | rig with 2 draws, saw blades 1 instanced draw for all, all bales in one instanced mesh |
| events | particles, rings, shakes, sounds, callouts |
| `arena.props[i].solid` (from `shared.props`, right for late joiners too), `prop` event for the effect | yard parts: gates open, hay breaks, the picket fence falls |

## 7. Budgets

| | Phone | Desktop |
|---|---|---|
| Draw calls, 8 mowers in view | 90, never above 150 | 220 |
| Triangles | 250,000 | 700,000 |
| of these: rig with outline | 6,000 each | 6,000 each |
| Tufts in view | 8,000, 3 blades | 17,000, 5 to 7 blades |
| Particles | 600 | 1,600 |
| Shadows | blob | blob, sun map optional on high |
| Post | none | none by default. No post pass may be needed for the look |
| Host step, 8 mowers | under 2 ms average | |
| Package | under 3 MB, hard stop 25 | |

## 8. Assets

| Asset | Source |
|---|---|
| Hero, mower, saw blades, hay bales, fences, stall, sign, pond, theme props, sky, grass tufts and shaders | original code in `tools/original/game.readable.mjs`, ported by hand. All procedural |
| 7 more gardeners, 5 more mowers, hats, goose, sheep, ducks, mole, dandelion, gnome-free props | new, procedural, same helpers and ink outline |
| Lilita One, Nunito 800 and 900 | captured copy, SIL OFL 1.1, 43 KB |
| Sounds, music | `shared/audio.js` presets plus own recipes. The original marimba tune as an own song |
| Icons | `shared/stage.js` ICONS, the original's ICONS, own SVG. No emoji |
| Cover | screenshot of a real eight-mower match, 1600 x 900 |

No Blender, no downloads. The catalog lists this game's release as "unconfirmed": the owner has to confirm the rights to the original before publishing.

## 9. Packages

| Package | Owns |
|---|---|
| core | src/tune.js, src/content.js, src/protocol.js, src/sim/{world,lawn,drive,bots,items,goose,gold,awards}.js, src/sim/rules/{index,lobby,rumble}.js, src/net/*, test/{contract,match,rules,rooms}.test.mjs, test/kit.mjs, test/balance.mjs |
| modes | src/content-garden.js, src/sim/{arenas,arena-events}.js, src/sim/rules/{feud,garden}.js, src/sim/garden/*, test/{arenas,feud,garden}.test.mjs |
| world | src/view/{index,camera,grass,yard,scenery,sky}.js, src/view/world/* |
| actors | src/view/{bake,actors,fx}.js, src/view/actors/* |
| ui | src/ui/*, src/audio/*, src/profile.js, src/strings.js, src/style.css, test/profile.test.mjs |
| integrator | src/main.js, onvo.json, package.json, build.mjs, README.md, art/*, test/online.mjs, docs/PLAN.md |

Need something in a file you do not own? Work around it in your own files and write one line into your report. The owner of a contract file only appends.
While others work, their files change under you. If the build breaks in a file that is not yours, wait a minute and build again before you investigate. Build into your own folder when you need a stable copy.

## 10. Tests

- **Rules** (`npm test`, under 30 s): lawn, loops, codecs, arenas reachable, each item, ram variants, goose, gold, rent, feud draft, garden economy, awards. Direct calls on `createWorld` + `stepWorld`.
- **Rooms** (fakeRoom, `test/kit.mjs`): same lawn on every page after loss and lag, late join, leave, drop and return, host change in every mode, rematch, 8 people within budget.
- **Balance** (`node test/balance.mjs`): 20 bot matches: 3 to 6 rams per mower, 0.5 to 1.5 frenzies, no bot stuck, no style above 15% or below 10% of the lawn on average.
- **Real room** (`npm run test:online`, about a minute): host on desktop, guest on a phone view. Drive in the lobby, start, both cut, one loop, one ram, late third player, drop and return, `skip` to the end, results on all pages, rematch. `assertClean()`, draw calls checked against section 7.
- Sync in a real room: sample `__rm.client.debug().mirror` (`n`, `queue`, `stats`) on host and guest every two seconds. `stats.full` stays 0 without joins, `stats.reverted` stays low.
- `window.__rm` only exists in tests. A host helper `__rm.client.net.state.world.t = 170` skips to the end.
