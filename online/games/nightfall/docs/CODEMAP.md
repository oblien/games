# Undertow (`nightfall`) code map

Scope: every file in `src/`, `referee.mjs`, `build.mjs`, `test/`, plus the ONVO relay code this game depends on.
`[M]` = measured by a script (section 14). `[R]` = read in code. Rates and formats in section 12 are proposals. Anchors are `file:line` or a search string.

## 1. The short version

- 3,281 lines of clean, unminified ES modules plus 1,134 lines of CSS. No engine, no three.js, no runtime dependencies. Canvas 2D + DOM.
- **The simulation is already headless.** `rules.js`, `deck.js`, `layout.js`, `frames.js` import no DOM and no renderer. 17/17 unit tests pass in 0.19 s `[M]`. 360 full bot matches ran in 4.4 s in Node, bots using only `snapshot(id)` and `command(id, msg)` `[M]`.
- **Why it cannot be played today:** the client only talks to `'@rules'`. Without an operator referee the relay answers `rules_unavailable` and the screen stays on "Waiting for the room server…" forever `[M]`. Solo shows only the title card (`index.js:284` returns before drawing).
- **The trap:** running the current referee unchanged on the host does NOT work. It wants 116 to 122 private messages/s (two runs), a free room allows the host 20/s with a burst of 2. Result: 2.5 updates/s per guest, 85 % rejected `[M]`. Motion must travel in one broadcast frame (section 12, seam 3).
- **Recommendation: extract the headless sim** (90 % done), put it behind one Authority seam that runs on host, server, solo and Node, and build a new renderer and HUD that consume only the per-seat `view`. Reuse the three paintings.

## 2. Verdict per file

| File | Lines | What it is | Verdict |
| --- | ---: | --- | --- |
| `src/rules.js` | 555 | `conductor()`: all rules, private views, checkpoint | **Keep and extend.** Split roles, sabotage, tasks, meeting into modules |
| `src/deck.js` | 241 | Collision, line of sight, nav graph, movement step | **Keep.** Turn into `createDeck(map)` (verified mechanical) |
| `src/layout.js` | 131 | Map rects, props, spawns, hatches, palette | **Becomes data**: `maps/reef.js`, second map beside it |
| `src/motion.js` | 137 | Prediction for self, buffered interpolation for peers | Keep logic, or replace with shared `interp.js` |
| `src/frames.js` | 50 | Full view vs. motion delta for the `@rules` stream | Keep for `@rules` mode only |
| `referee.mjs` | 127 | Server wrapper: clock, seats, per-seat send, chat groups | Body moves to `src/authority.js`, thin wrapper stays |
| `src/link.js` | 65 | `@rules` handshake and send | Replace with a transport switch |
| `src/control.js` | 159 | WASD, tap to walk, floating stick | Keep. Solid on touch |
| `src/index.js` | 363 | Mount, click router, keyboard, frame loop, quality governor | Slim down, keep router pattern and governor |
| `src/scene.js` | 306 | Per-frame 2D paint, camera, minimap | **Replace**, keep its 7-member interface (section 6) |
| `src/environment.js` | 307 | Bakes the whole map into one canvas | Replace |
| `src/actors.js` | 146 | Vector axolotl drawn in code, 11 poses x 2 sides x 8 colours | Replace in world. `portrait()` is usable for UI meanwhile |
| `src/ui.js`, `src/tasks.js`, `src/style.css` | 552, 140, 1134 | HUD and sheets as `innerHTML` strings | Rewrite screens. Keep icon set (`ui.js:20`), CSS tokens (`:root`), action-bar layout |
| `src/audio.js` | 66 | Oscillator beeps | Replace with shared `audio.js` |
| `src/record.js` | 63 | Win history in `game.storage` with conflict merge | Keep pattern, extend for cosmetics |

## 3. Boot and main loop

1. ONVO calls `mount(root, game)` (`index.js:10`). It builds `hud(root)` (injects `<style>` and all DOM), `scene(canvas)`, `audio()`, `record(game)`, `connect(game, onView)`.
2. `scene.ready` decodes two data-URL images, bakes the map (`environment.js:64 scenery`), cuts the atlas (`furnish`, line 297). Then `loaded = true`.
3. `link.change()` sends `'hello'` to `'@rules'`. Each answer passes `unpack` and lands in the `connect` callback (`index.js:47`), which plays sounds, toasts, resets menus and stores `state`.
4. `loop(now)` (`index.js:282`): rAF, `net.advance` (re-hello every 1.8 s), `pad.update`, `ui.draw` when dirty or every 170 ms, `stage.paint` with dt clamped to 91 ms. Paint drops to ~7 fps while a sheet covers the world.
5. Quality governor (`index.js:318-336`): fps window of 960 ms, lowers world resolution under 50 fps, raises after 8 good windows. Reuse as is.
6. Handlers returned (`index.js:339`): `change, event, focus, viewport, sound, graphicsOptions, graphics`. No `signal`, `sync`.

Authority clock (`referee.mjs:49 advance`): real time, clamped to 0.35 s per call, split into steps of at most 50 ms. Publish cadence: 50 ms while anyone moves, 180 ms idle in play, 350 ms in lobby and result.

## 4. State model

`conductor({ random, stamp })` returns `{ update(seats), command(id, msg), snapshot(id), tick(dt), checkpoint(), restore(saved), state }`. `state` is the live object `g`, server side only.

**`g`** (`rules.js:50 setup`): `token` (round id, every command must carry it), `members[]`, `phase` `'lobby'|'play'|'vote'|'result'`, `killer` (one seat index), `hunt` (2-3 players), `t` (seconds), `ready` (input locked until), `until` (round end), `reset` (bumps to snap motion), `options`, `leak {until, sites}`, `breach`, `blade`, `lights`, `hatch` (next-ready times), `blackout`, `bodies[{at,x,y,i}]`, `target`, `score`, `meeting {id, by, body, room, age, ballots: Map, until}`, `verdict {out, votes, skips}`, `flash`, `final {crew, reason, killer, cancelled}`.

**Member** (`rules.js:29 create` + `deck.js:170 halt`): `id`, `i` (seat index = colour), `alias` (last 4 of seat id), `x, y, vx, vy, face`, `path[], dir, vertical, walkUntil, to, goalY`, `done[]` (station ids), `work {id, i, layout, hits, step, bad}`, `sealing {site, until}`, `ping, scan`, `ack`, `transition` (teleport counter), `dead, gone, announced, called, finished`.

Lifecycle: `update()` creates members from `reserved` in the lobby (order = seat index). `begin` calls `setup(true)` and recreates all. Leaving for good sets `gone` and `dead`, lowers `target`, crew wins if it was the killer. A death adds to `bodies`, a meeting clears `bodies` and sets `announced`. Nothing else is ever spawned.

**Commands**: `[token, op, a, b, serial]` (`rules.js:283`)

| op | Args | Who and when |
| --- | --- | --- |
| `set` / `begin` / `lobby` | key, value / none / none | Host. Lobby / not running, 2 to 8 people / result |
| `walk` | dx, dy, serial | Unit vector, expires after 0.52 s unless repeated |
| `go` | x, y, serial | Authority path-finds |
| `task`, `key`, `exit` | none / work id, input / none | Near a station. Authority validates every puzzle input (`rules.js:231`) |
| `report`, `call` | none | Alive, body within 24 and in sight / at station 7, once per player, `t > 8` |
| `ballot` | seat or -1, meeting id | Alive, once |
| `seal` | none | Crew within reach of a leaking valve, hold 2.2 s |
| `sonar` | none | Crew. 6 s of room counts, 30 s cooldown |
| `kill` | seat | Killer. Must match nearest visible crew within 16 |
| `breach`, `dark`, `hatch` | none / none / hatch index | Killer |

**View** (`rules.js:427 snapshot`), the only thing a client ever sees: `token, phase, me, host, count, reset, ack, time, players[], hunt, options, scan, ping, sealing, leak, role, intro, left, score, target, done, work, finished, flash, bodies, report, call, dark, vote, verdict, final`. Killer adds `victim, kill, breach, lights, hatch, vent, trail`. Hunt crew adds `danger`. `players[]` always has `i, alias, away, gone, dead` (unannounced deaths are hidden), and `x, y, vx, vy, face, move, transition` **only when in range and in line of sight**. That filtering is the anti-cheat, keep it.

**Tuning** (deck units, seconds): speed 43, sight 78, sight in blackout 24, kill range 16, report 24, hatch reach 10. Intro 2.45. First kill at 11 (hunt 16), cooldown 12/19/26, breach first at 18, lasts 42, recharge 75, lights first at 12, last 7, recharge 32, hatch 9. Meeting 42, then 3 s lock and everybody back at spawn (`rules.js:184 resolve`). Round 3/4/6 min.

**Wins** (`check`, `tick`): tasks done, killer voted out or gone = crew. Crew at 1 (hunt: 0), clock, flood = killer.

## 5. Map, movement, line of sight

- World is 420 x 310 units on a **10-unit grid**. All room and corridor rects must be multiples of 10 (`deck.js:16`, `environment.js:180`). 8 rooms, 13 corridors, 24 props, 8 stations (first 8 of `furniture`), 5 hatches, 8 spawns.
- `deck.js` builds everything **at import time** as module constants: 57 collision boxes (33 walls, 24 props), 163 nav vertices, 1,208 edges, 14 ms `[M]`. So one map per process until it is a factory.
- Reusable as is: `route(p,x,y)` (Dijkstra on corner graph, 0.15 ms), `pathTo`, `steer`, `step(p,dt,t)`, `slide` (wall sliding), `clear`, `openLine(a,b,sight)` (0.6 us), `within`, `nearStation`, `approachPoint(seat, station)` (8 spread-out standing spots).
- Characters are plain objects moved by `step`. No physics, no body blocking between players.

**Hard-coded station coupling to remove** before a second map or more tasks: station 7 is the meeting table (`rules.js:362,505`, `ui.js:86,265`), leak sites `[3]` or `[2,3]` (`rules.js:372`), task type equals station index (`rules.js:218,231`, `tasks.js`), `slice(0, 7)` (`scene.js:13,39`), decor by room index (`environment.js:141-157`). Eight seats: `spawns, paints, colors, gills, offsets`, `people.length <= 8` (`rules.js:296`), `restore` (`rules.js:533`).

## 6. Rendering, camera, animation

`scene(canvas)` returns `{ ready, paint(view, time, dt, top, bottom), receive(view), configure(q), intent(x,y,serial), destination(point,serial), point(clientX,clientY) }`; the module also exports `cover`. `control.js` and `index.js` only use these. **Keep this interface for the new renderer** and input keeps working.

Paint order (`scene.js:127`): baked map blit, bubbles outside rooms, hatches, tap marker, bodies, depth-sorted props and actors (`depth = y`, props fade to 48 % when they hide you), name tags, leak border, blackout gradient, task and body pins, kill slash.

- Camera: own diver centred. `u = max(w/246, h/210, min(w/82, max(3.9, h/99)))` px per unit. **Unfair:** portrait phone sees 82 x 177 units, landscape phone 214 x 99, desktop 176 x 99 `[M]`. Sight is a 78-radius circle, so portrait misses half of it sideways.
- No fog, no light, no vision cone: people simply pop in and out. Blackout is one radial gradient.
- Actor animation: 8 walk frames + idle + blink + fallen, mirrored by `face`, back view when moving up. Death has no animation. Ejection has no scene at all, only a text card.
- `motion.js`: self predicts with the same `slide`/`step` as the authority, eases to the server (snaps over 16 units). Peers play 86 ms behind, extrapolate at most 55 ms. Snaps on `transition` change.

## 7. HUD, input, audio, saves, randomness, AI

- **HUD**: ids in `ui.js:191 hud()`: `title play info role timer progress objective map mini place stick lobby seats mode start actions sheet dialog content note waiting fps` and the 8 action buttons. Screen choice at `ui.js:382`: `result > watch > vote > role > task > menu`.
- `ui.draw` rebuilds the sheet with `innerHTML` whenever its JSON key changes (`ui.js:392-519`), so **each tap inside a task recreates the DOM**. That is why tasks feel flat. New tasks need a persistent element or canvas.
- `ui.js` imports `cover, miniMap, closestTask` from `scene.js` and draws 8 portraits at import time. Cut that link first or the HUD drags the old renderer along.
- **Input** (`control.js`): direction packets throttled to 50 ms, heartbeat 205 ms. Local prediction updates on every finger move. Tap = `go`, drag over 8 px = floating stick, second finger free for buttons. Keys: WASD, M, 1-8, E, R, V, Q, C, X, Z, F, Esc.
- **Auto-walk**: `#work`/`#objective` walk to the nearest unfinished task and open it (`index.js:98,196`). Great for phones, keep.
- **Audio**: single oscillator notes. **The music loop `audio.advance()` is never called**, so the game has no music `[R]`.
- **Saves**: `game.storage` key `undertow`, last 40 rounds, merge on `conflict`. Nothing else is stored.
- **Randomness**: injected `random` and `stamp`, fully deterministic with a seed. Killer is a flat roll with no memory, so the same person can be killer repeatedly.
- **AI**: none. Bots need no hook: put `bot:n` ids into the seats passed to `update()`, read `snapshot(id)`, call `command(id, msg)`. Do not publish to bot ids.

## 8. Network today

`client -> emit(msg, '@rules')`, `referee -> room.send(seat, packet)`. Packet is a full view (max 1,521 B seen) or `{base, time, ack, motion[]}` (129 B typical), full refresh every 3 s `[M]`. `link.js:40` swallows send errors, so a rate-limited Kill press is lost without a trace. Chat separation (`referee.mjs:17 permissions`) uses `room.restrict`, which **only a server referee has**.

## 9. Assets

| File | What | Size, format | In the bundle | Quality and reuse |
| --- | --- | --- | --- | --- |
| `art/chase.png` | Key art, chase in a glass tunnel | 1672x941, 2.1 MB | Title background, cover. WebP 1560 px, 250 KB | Excellent. **Use as style target** for characters and light |
| `art/reef.png` | Reef vista with sun shafts | 1536x1024, 1.8 MB | Mirrored tiles behind the lab, window views. WebP 143 KB | Excellent. Parallax backdrop, menus |
| `art/equipment.png` | 3x3 atlas: tank, sonar desk, generator, sub, globe table, planter, crates, med bed, valve pipes | 1254x1254, alpha, 1.9 MB | WebP 497 KB, cells cut by `bounds` (`environment.js:286`) | Very good. ~50 degree camera, upper-left light. Billboards, icons, task art |
| `src/actors.js` | Axolotl drawn with Path2D | code, 208x200 px per pose | Cached canvases | Cute but stiff. Good fallback portrait |
| `src/style.css`, `ui.js:20` | Navy, yellow, aqua look, 12 SVG icons | code | Text | Reusable look |
| `docs/*.jpg` | 7 real captures | 65 to 169 KB | no | Reference for the current look |

Bundle: 1,253,240 B, of which code is 66 KB and base64 art 1.19 MB. Rebuild from source matches the shipped digest `df6f0a5a…fed0f` `[M]`. No audio, font or model files exist. `art/README.md` holds the generation notes and must stay credited.

## 10. ONVO sandbox audit

Scan for `localStorage, fetch, XMLHttpRequest, Worker, WebAssembly, eval, new Function, import.meta, FontFace, createObjectURL, cookie, alert, WebSocket` in `src/`: **zero hits** `[M]`. Nothing in today's client breaks. What breaks is ahead:

| Issue | Where | Fix |
| --- | --- | --- |
| Hard dependency on `@rules` | `link.js:15,40,50` | Transport switch, section 12 |
| Build refuses `rules.js` in the client | `build.mjs`, search `cannot package room rules` | Drop `rules.js` and `referee.mjs` from that check. Keep `onvo`, `livekit-client` |
| Host tab hidden: timers slow to about 1 Hz and `advance()` clamps to 0.35 s, so the match would run at a third of its speed `[R]` | `referee.mjs:58,79` | shared `net.js` loop, or a blob worker timer (HTML format only) |
| `node:crypto`, `timer.unref()` | `referee.mjs:1,89` | Inject from the wrapper |
| New GLB, audio, fonts, workers | n/a | Use `html` format and shared `assets.js`. Its frame wraps `fetch` for **string** paths only and allows `blob:` workers, images, fonts, media |
| `/home/games/online/run.mjs` and `creator.mjs` expect `dist/game.js`, and `run.mjs` expects `min_players` 2 | outside this folder | **Manager must adapt them** when we switch to `html` and `min_players: 1` |
| Player names never shown, only colour + 4 characters | `ui.js:181` | `game.players[].displayName`, as text, never as HTML |

## 11. Cost

| | Now `[M]` |
| --- | --- |
| Draw per frame, 8 divers | 21 to 30 `drawImage`, 68 to 77 canvas calls in total. No WebGL, triangles, shadows or post passes |
| Baked map canvas | 3420 x 2870 = 37.4 MiB at 5 px per unit. Screens need 5.3 to 10.9, so **the floor is always upscaled and soft** |
| All surfaces with every pose cached | 71.9 MiB |
| World resolution on a DPR 3 phone | 527 x 1139, 45 % of native (`scene.js:131` caps DPR at 1.35) |
| Sim tick, 8 walkers | 0.023 ms. View + JSON per seat 0.010 ms |
| Vision polygon prototype for own diver | 0.55 to 0.74 ms naive, up to 294 points. Merge collinear walls to cut it |

Hotspots: map bake at boot, `innerHTML` rebuilds, first use of each pose. The simulation is free. A bigger synthetic map (660 x 430, 20 rooms, 40 props) builds in 50 ms, routes take 2 ms `[M]`: let bots re-path at most about once per second.

## 12. Recommendation: extract the headless sim, new presentation

Not "wrap and sync": there is nothing to wrap, the clean sim already exists. Not "new sim": the conductor has correct timing, privacy, reconnect and 16 rule tests. Not "keep the renderer": light, cones, depth and expressive characters cannot come from a baked 5 px bitmap and 11 poses.

```
 input/HUD ──command──> Transport ──> Authority(room) ──> conductor(map, random) <── bots
     ^                                     │ snapshot(id) per seat
     └──── view ──── Renderer <────────────┘
```

**Seam 1, one Authority, four homes.** `src/authority.js`: `createAuthority(room, { random, stamp, now }) -> { receive(seat, msg), checkpoint(), restore(saved), close() }`. This is `referee.mjs:6-127` with its Node parts injected. `room` needs only `seats(), send(seat, data), restrict(), authoritative()`. The unmodified referee already ran against such a fake object `[M]`. Homes: `referee.mjs` (server), host browser, solo (loopback), Node tests. From the client, `seats()` is `{ host: s.host, players: s.players, reserved: s.seats }` plus bot ids.

**Seam 2, transport switch.** `game.snapshot.rulesOnly === true` means a referee called `authoritative()`. It is set while the room is created, so the first connected snapshot is right. Do not probe by sending.
- `rulesOnly`: talk to `'@rules'`, accept only `from === '@rules'`. The relay refuses `emit`, `save` and `signal` otherwise, so there is no fallback. Send a protocol number in `hello`; on mismatch show "This room's server runs an older version".
- else: the host runs the Authority. Guests accept only `from === snapshot.host`. ONVO never echoes your own messages, so loop the host's commands back locally.

**Seam 3, sealed frames (host mode).** Free room: 15 motion/s per player, 120/s per room, 20 events/s per player, 160/s per room. Seven private emits in one tick: 2 arrive, 5 are refused `[M]`.
- **Motion and state**: one `signal` at 12 Hz carrying a separately encrypted block per seat. Prototype with ChaCha20 (RFC test vector passes): 7 seats x 12 actors at 4 B each + 60 B private state = 1,101 B on the wire, limit 2,048. Sealing takes 0.07 ms `[M]`. Never reuse a nonce: derive it from a frame counter that only grows, and give each seat a fresh key per round. Only size and speed were measured, not a run in a room.
- **Private emits** (queue, at most 15/s, never in a burst): per-seat key on `hello`, role card, acknowledged one-offs. If shared `net.js` implements private messages as targeted emits, never send motion through them.
- **Guest input**: 8 to 10/s, sealed `signal` or `emit` to the host. Discrete actions: `emit` with a request id and retry on `rate_limited`.
- Frames may be lost. Make them full state, and carry the last few game events with sequence numbers.
- The rate budget is per account, not per tab. Test with separate guests.

**Seam 4, checkpoint and host change.** `game.save` is readable by **every seat**, and today's checkpoint contains `killer` in clear (3,736 B) `[M]`. Save a compact sealed form (12 actors mid-meeting: about 1.5 KB `[M]` on a mock layout) plus a public scoreboard. Keep the key in the host's `game.storage`, so a reload within the 60 s host grace resumes. A room survives a host change only through an explicit ONVO transfer to a signed-in player; the old host is still connected then and hands the key over with a private emit. No key after 3 s: new host returns everyone to the lobby, scores kept. Show "Host reconnecting" while `hostReturnAt` is set and freeze the clock.

**Trust trade-off to document in README**: with the referee nobody can see secrets. In host mode the host's browser holds all roles and could be inspected; other players still only receive their own view. ONVO room chat and voice cannot be split by a game without a referee, so ghosts could talk to the living there. Provide in-game quick chat and a ghost channel through the Authority, and say so in the UI.

**Seam 5, renderer.** Input is `view` + map data only, interface from section 6. Must not import `rules.js`. Draw what the view contains: fade a peer that vanished, never keep its position. Limit the visible world to the sight circle on every aspect ratio.

**Seam 6, maps.** `createDeck(map)` and `conductor({ map })`. Textual refactor tested: 1,180 random routes, 0 differences `[M]`. Map record: `{ id, size, rooms, corridors, props, stations:[{x,y,task}], table, valves, hatches (linked groups), cameras, spawns, lights }`.

**Seam 7, content registries.** Roles `{ id, side, actions, view(g,p) }`, sabotages `{ id, start, sites, needs, tick, fail }`, tasks `{ id, create(random), input(work,n) }` in the sim, matched by `mountTask(el, work, send) -> { update(work), destroy() }` in the HUD. `g.killer` (one index) becomes a role per member.

**Suggested order**: 1. authority + transport + solo loop with the old visuals (playable in any room). 2. factory + registries + bots. 3. renderer, HUD, audio, content in parallel against a recorded `view` stream.

## 13. Problems and balance facts

- Naive bots, 60 matches per size `[M]`: matches last only 35 to 89 s of the 4-minute clock. Crew wins 8 % (2 players), 63 % (3), 8 % (4), 48 % (5), 58 % (6), 77 % (8). Very few votes happen (0 to 1.3 meetings per match). Four players is broken: two kills end it. Humans will differ, but tempo needs work.
- Tests to change: "Only connected ONVO seats…" and the `'bot' in p` check in `test/rules.test.mjs`. The other browser tests need the old dev stack; use `testkit/lab.mjs`.
- README still says "There is no computer player … or offline simulation". `onvo.json` needs `min_players: 1`.
- Voice position lookup matches by last 4 characters (`index.js:301`), which can collide.

## 14. Evidence

Scripts in `/tmp/claude-0/s/473610495019/scratchpad/work/nightfall/run/` (scratch copy of the game in `../copy`, temporary):
`budget.mjs` (real ONVO `RoomBudget` + unmodified referee), `link.mjs` (room without referee), `sim.mjs`, `match.mjs` (bots), `sealed.mjs`, `factory.mjs`, `render-ops.mjs` (canvas calls counted with a stub, no browser), `vision.mjs`.
Relay facts: `scratchpad/onvo-pin/apps/api/src/modules/play/rooms.ts` (`case 'event'`, `case 'state'`, `installRules`, `case 'leave'`), `rates.ts`, `packages/onvo/player/bridge.js`, `player/html.js`.
Not checked: sealed frames end to end, real browser frame times, real devices, a live room. The README's 56/53 fps figures are from the previous team.
