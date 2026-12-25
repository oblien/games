import re
P='/home/games/online/games/mosslight/docs/CODEMAP.md'
s=open(P).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80])
    s=s.replace(a,b)
def section(start,end,new):
    global s
    i=s.index(start); j=s.index(end,i) if end else len(s)
    s=s[:i]+new.rstrip('\n')+'\n'+('\n' if end else '')+s[j:]

sub("## 0. Ten facts to know first","## 0. Facts to know first")
sub("half of it three.js.","73% of it three.js.")
sub("(5,291 -> 1,322 bytes, proven).","(5,291 -> 1,322 bytes, proven). `shared/net.js` saves at most 7,900 bytes, so a full island could not be saved through it at all.")
i=s.index("6. **Combat scoring breaks"); j=s.index("7. **Why it feels")
s=s[:i]+"""6. **Combat scoring breaks from about 4 players.** Every hit costs one `emit`, every batch of hits one whole-world `save`. Both draw from one bucket of 20/s with a burst of 2, and nothing retries a refused save [P]. Modelled: 4 players in a splash fight, 64 of 83 score saves refused; 2 players, 0 of 17 [M]. `online.mjs` plays with two people and the 8-client `traffic.mjs` only flies, so no test sees it.
"""+s[j:]
sub("8 players = 488 of 675 draw calls [M].","8 players = 488 of 632 draw calls [M].")
sub("(120-190 ms on this server) [M].","(100-190 ms on this server) [M].")
sub("There are no bots and no synced clock.\n","There are no bots and no synced clock.\n11. **The recommended seam has been run, not only drawn.** The untouched rules work as the authority of `shared/net.js`: 8 players, no hit lost, identical world on every guest (section 13.2).\n")

i=s.index("Unknown extra fields already pass"); j=s.index("### 3.2 Own avatar")
s=s[:i]+"""Unknown extra fields already pass both validators [M], so new state can be added without breaking old saves.

**Trap: ids.** A seat id must be 20 hex digits (or `solo`) in four places: `drive.js:6 member`, `island.js:306`, `dragon-battle.js:16`, `groves.js:90`.
`net.js` names bots `bot-3` and the shared fake room names seats `seat0001`. One such id in `tags`, `wounds`, `fleet`, `parked` or `ducks` makes the **whole checkpoint invalid** [M]. An invalid checkpoint is shown as an empty island, and the host's next save then overwrites the real one.
First change to make: one exported `isSeat(id)` for all four, accepting hex, `solo` and `bot-N`.

"""+s[j:]

i=s.index("Weak spot: a guest's"); j=s.index("## 5. Netcode")
s=s[:i]+"""Weak spot: a guest's `act` message carries its own claimed `pose`, and `island.js:500 validPose` only checks world bounds.
Do not simply replace it with the tracked pose: `apply('add')` recomputes the exact cell from the pose, so half of all blocks placed while walking were refused (135 of 267). Keep the claimed pose if it is within 4 m of the tracked one: 1 of 267 refused, normal gap p95 1.0 m, max 1.9 m on foot [M]. Cars and dragons need a larger limit.
The fish species is also chosen by the client (`main.js:1225`).

"""+s[j:]

sub("| `save(data)` | host, **once per action**, whole world |","| `save(data)` | host, **once per action** (once per batch for shots), whole world |")
sub("A refused save loses the action and shows the host","A refused save loses the action (neither the SDK nor the player page retries [P]) and shows the host")
sub("so positions differ by up to 1.5 m between players.","so two players can see the same animal up to 3 m apart.")

i=s.index("- **Post-processing:**"); j=s.index("- The avatar has separate lights")
s=s[:i]+"""- **Post-processing:** seven custom shaders write final display colours: `light.js:206` (all ground, props, leaves), `light.js:256` (sky), `light.js:284` (water), `dragon-fire.js:96`, `grove-scene.js:70`, `dragon-model.js:413`, `vehicle.js:151`. The avatar uses `MeshStandardMaterial`, which outputs linear colour and lets three convert it. `createPost()` in `shared/gfx.js` draws into an HDR buffer, so the world would come out washed out (a mid tone of 0.45 becomes 0.70).
  Fix, right after each of those writes: `gl_FragColor=sRGBTransferEOTF(gl_FragColor);` and, on its own line, `#include <colorspace_fragment>`. Both exist in every `ShaderMaterial` of three 0.180. On the canvas the pair is the identity (error under 0.01/255, computed), in an HDR buffer the colour stays linear. This also covers the lowest quality level, which skips the buffer.
"""+s[j:]

i=s.index("| View [M] | Draws"); j=s.index("- Memory after boot")
s=s[:i]+"""| View [M] | Draws | Triangles | Points |
| --- | --- | --- | --- |
| Meadow, 1 / 8 players | 198 / 632 | 215k / 364k | 66k |
| Splash park, 1 / 8 players | 207 / 668 | 206k / 365k | 15k |
| Dragons in the air, 1 / 8 | 118 / 286 | 98k / 151k | 4k |
| Wildlife trail, solo (most triangles) | 307 | 378k | 15k |
| Ring start, solo (most points) | 240 | 304k | 98k |

"""+s[j:]
sub("- Game JavaScript per frame, without GL: 0.3 ms alone, 1.5 ms with 8 players.","- Game JavaScript per frame, without GL: about 0.3-1.6 ms on this server in most scenes, noisy, no clear growth with players.")

sub("| 1 | Checkpoint full | Pack `blocks` at the load/save boundary (section 13.3) |","| 1 | Checkpoint full, ids too strict | Pack `blocks` at the load/save boundary (13.3), one `isSeat()` (3.1) |")
sub("| One host flusher: batch visuals into one event (max 8/s) and saves (max 3/s) |","| `net.js`: `broadcast()` batches, `checkpoint` saves every 4 s (13.2) |")
sub("| Cap avatars at 8 Hz in `main.js:966`, put host-owned objects in one packed stream |","| Cap avatars at 8 Hz in `main.js:966`, put bots and event objects in one host snapshot |")
sub("| Use the tracked pose with a speed limit |","| Keep it, but check it against the tracked pose (section 4) |")

section("## 12. Recommendation","## 13. Seams","""## 12. Recommendation: extract the headless authority, keep everything else

**Lift the host logic out of `main.js` into a pure `reduce()`, run it as the authority of `shared/net.js`, and add the festival as a second pure module in the same loop. Keep the rules, the `move`/`drive` streams and the renderer.**

Evidence:
- **It runs.** The untouched rule modules on `net.js`, 8 scripted players for 20 s, against today's client (table in 13.2) [M].
- The hard part exists: 2,150 pure lines, 40 passing tests, rules that already take `players`, `seats`, `lookup` and `now` as arguments. That is what bots and a headless host need.
- The host logic left in `main.js` is about 110 lines (`submit`, the repair block in `update`, one branch of `receive`) and touches the renderer in only two calls (`splashFX`, `impact`).
- The renderer reads plain `data` and `p`. It does not care who produced them.

Rejected: *wrap and sync entities*, there are no entity objects to wrap and sync already exists. *New simulation*, it would replace tested code and gain nothing. *Rebuild from the art*, the art is code that shares `terrain()` and `route()` with the physics. *Move avatars to host simulation*, it would add input delay to driving and flying and throw away the tested car replay.
""")

section("### 13.2 Interfaces","## 14. Tests and tools","""### 13.2 On `shared/net.js`

It already provides the fixed tick (also in a hidden tab), synced clock, replies, bots, batching, throttled saves, late join and host change. Version read and used: 04:08 today, still being edited.

```js
const net = createNet(game, {
  tick: 30, snapshotHz: 7, checkpointMs: 4000, soloCheckpoint: true,
  init:       () => ({ world: readOldSave(game.snapshot.data) ?? empty(), fest: null }),
  restore:    (app, ctx, last) => fromSaved(app, last.shared),   // app can be null; last.shared is fresher than app
  checkpoint: (s) => ({ world: packWorld(s.world), fest: packFest(s.fest) }),
  step:       (s, dt, ctx) => { releaseMissingSeats(s, ctx); festival.tick(s, dt, ctx, look); },
  action:     (s, seat, name, d, ctx) => reduce(s, seat.id, d.cmd, claimed(look(seat.id), d.pose), ctx, look),
  bot:        (s, seat, dt, ctx) => locals.think(s, seat, dt, ctx),
  shared:     (s) => ({ ...packWorld(s.world), fest: publicFest(s.fest) }),    // only changed keys travel
  snapshot:   (s) => ({ bots: packPoses(s), props: packProps(s) }),
  onShared:   (shared) => update(unpackWorld(shared)),                         // feeds today's diff -> text and sound
  onEvent:    (name, d) => (name === 'water' ? splashFX(d) : impact(d)),
});
return { ...net.handlers, change(old) { net.handlers.change(old); reconcile(); }, sync: receiveMotion, viewport, look, focus, sound };
```

- `reduce()` is the body of `submit()`: `data` becomes `s.world`, `game.emit(hit)` becomes `ctx.broadcast('water', hit)`, `game.save` disappears.
- `perform(cmd)` becomes `net.act('act', { cmd, pose: pose() })` and gets a real answer: done, or the reason why not.
- `look(id)` returns the last raw sample merged over `spawn()` defaults. Raw samples lack fields that `validPose` needs, and rules then refuse silently.
- `roomTime()`: put the host's `Date.now() - ctx.time` into `shared` once, then use `net.shared.epoch + net.time()`.

| 8 players [M] | Today | Same rules on `net.js` |
| --- | --- | --- |
| Splash fight | 41% of host hit events lost, 88 of 120 saves refused | 440 of 440 hits seen by all 7 guests, 16 host packets/s, refused saves retried |
| Building | 15 whole-world saves/s | 266 blocks, 5 saves, 10 host packets/s, answer after 0.16 s |
| Motion | 91-111 /s | 63 /s (avatars at 8 Hz, snapshots at 7 Hz) |
| World on guests | not compared | identical in every run |

Both columns use the server's bucket sizes, but different harnesses: today's is the full real client, the other has scripted players without rendering.

Sharp edges for this game, each one run or read:

| Edge | Do this |
| --- | --- |
| Bots are `bot-N`, which invalidates the world | `isSeat()` first (3.1) |
| A room has **one** checkpoint and `net.js` wraps it as `{ net, time, app, roster }`. `main.js:84` and `main.js:688` would read that as an empty island [M] | Remove all three `game.save` calls. Read `net.shared` |
| Old saves are not passed to `restore()` | Read `game.snapshot.data` in `init()`: progress kept, otherwise lost [M] |
| Solo progress is saved only with `soloCheckpoint: true` [M] | Set it. It is missing from the typedef |
| Saves over 7,900 bytes are skipped with a warning | Pack blocks before switching |
| `press()` is never sent before the first `sendInput()`, and input frames share the 15/s with `move` | Use `act()` only. Do not call `sendInput()` |
| The host's snapshot and its own `move` share 15/s | 7 + 8 as above, or put the host's pose into a 15 Hz snapshot and skip its `move` |
| Shots as a flag in an 8 Hz pose arrive 250 or 375 ms apart. The 275 ms host cooldown then refused about 30% (303 of 440 left) [M] | Give the host cooldown a credit of 2 shots, or send shots with `act()` |

### 13.3 Budgets to design against

- **Checkpoint:** each block is 23 bits = 4 characters, `(((x+195)*391 + z+195)*7 + height)*4 + type`. Round trip verified on 330 random blocks [M]. A full world becomes 4,121 bytes, so **about 3,700 bytes are free** under the 7,900 limit, minus about 250 for the roster. Accept old array saves. Extend the size test in `world.test.mjs`.
- **Motion:** 63/s as run. `docs/DESIGN.md` plans 7 x 10 + one host frame at 15 = 85/s, which also fits 120.
- **Reliable, host:** `net.js` sends as soon as it may, 13-16 of 20 packets/s in a fight. More events ride in the same packets. Do not add direct `game.emit` or `game.save` calls beside it.
- **Host snapshot:** 1,700 bytes of JSON. Seven bots with the 19 fields of `movement()` do not fit. Use `shared/pack.js`.

### 13.4 Hooks for the events in `docs/DESIGN.md`

| Needed for | Already there | Hook |
| --- | --- | --- |
| Push, toss, bucket, sneeze | nothing: walking has no horizontal velocity | impulse fields on `p`, applied through `move()` inside `island.js:430 step`. Others see it without extra data, because `movement()` derives velocity from positions |
| Slower or faster people | constants | one `p.pace` factor on the `speed` line of `step` |
| Splash hits, drops | `drive.js:282 spray` returns the victim, with range and cover | count in `fest`, not in `tags`. Ammunition is new |
| Soggy Rally gunner | cars, gates, `ride.js` replay, 881 m lap in 32 s | `spray()` refuses shooters in cars and skips targets in cars: write a separate function. Use a temporary fleet, not `data.fleet`. Speed caps are constants in `drive.js:183 drive` |
| Lily Stage, Mossback's shell | `sky.js:47 isleAt` is a platform above water | `island.js:424 footing` is the only ground query for walkers. A moving shell must be a function of `net.time()` |
| Cloud King | Sunspire (r 8.4), rim, fall, spring flowers | the throne is only a zone. Bucket push as above |
| Counting Sheep | critter builder `county-scene.js:257 critter` | `animalAt()` runs on local time: pass the synced clock |
| Egg Snatch | `castAt()`, HP, safe glide down | `recovery` (15 s) in `dragon-battle.js:5` is a constant, make it a parameter |
| Feather Dash | `sky.js:80 through` tests segments, so the host can judge from streamed poses | ring radius 3.15 and the 2.4 s of `sky.js:72 dash` become parameters |
| Balloon Heist | balloon builder | balloons are not spray targets: add them to the `hit()` list in `spray` |
| Mystery Build, block cover | `site()`, `apply()` | plots need their own block list, or 240 blocks eat the 330 limit. The splash plaza (101, 38) is the only flat ground: elsewhere no 16 m disc has less than 1 m of height difference [M] |
| The Big Bath | `spray()` and `breath()` can hit any id you pass in [M] | keep boss health in `fest`. `castAt()` writes damage to `wounds`, and a boss id there invalidates the checkpoint |
| Day cycle, weather | `light.js:102 grade`, `night` uniform | `night` is an on/off field in the checkpoint: replace by a clock value |

### 13.5 Order of work

1. Split `main.js` with no behaviour change. 40 tests stay green. Everyone waits for this step.
2. `isSeat()`, packing, `reduce()`. Accept when 8 clients in a splash fight lose no hit and end with identical worlds.
3. Client on `net.js`: `perform`, `update`, names, connection states, avatars at 8 Hz.
4. Then in parallel: festival rules and bots (pure) / avatar mesh, block chunks, staged boot, light / HUD, audio, cosmetics, storage.
""")

i=s.index("- Headless harness (temporary"); j=s.index("## 15. Not verified")
s=s[:i]+"""- Headless scripts (temporary folder, copy into `test/` if useful): `/tmp/claude-0/s/473610495019/scratchpad/work/mosslight/`.
  `authority.mjs <players> <act|flag> <seconds> <splash|build>` = rules on `net.js`, `migrate.mjs` = old saves, `ids.mjs` = id checks. `fake.mjs` = DOM and virtual clock that run the real `main.js`, `crowd.mjs`, `cost.mjs` = draw counts, `traffic-n.mjs <wander|fly|splash|duel|build> <seconds> <players>` = today's traffic, `boot.mjs`, `budget.mjs`, `thin.mjs`.
- `testkit/fake-room.mjs` does not charge saves to the event budget and uses non-hex ids. The server does both differently [P]. Reported in `swarm/issues/mosslight-fake-room.md`; `fake-room-strict.mjs` is a corrected private copy.

"""+s[j:]

section("## 15. Not verified",None,"""## 15. Not verified

- No browser, GPU, shader compile time, real phone or real room was measured. Losses in section 5 come from a model with the server's bucket sizes and 60 ms latency. Confirm once in the real lab.
- The `net.js` prototype covered walking, splashing, building and old saves. Not covered: cars, dragons, bots, late join, host change.
- The shader colour fix was calculated, not rendered.
- `shared/` is still changing and mostly undocumented. Check names against its docs before coding.
- Traffic runs use constant steering, the busy case. Straight movement sends about 6/s, standing still 0.1/s [M].
""")
open(P,'w').write(s)
