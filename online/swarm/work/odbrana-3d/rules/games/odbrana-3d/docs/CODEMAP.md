# Odbrana 3D: code map

Read this instead of the bundle. `S` = `/tmp/claude-0/s/473610495019/scratchpad`. Source (read-only): `S/ref/games/games/odbrana/3d/`.

- Anchors point into the untouched `3d/game.js` (39,357 lines). `ie@33` means the name `ie` is on line 33. L3704 `this.cash -= n` means line 3704 contains that text. Every anchor of both kinds was checked by script.
- **[run]** I executed it. **[read]** from the code only. **[est]** my estimate.
- Names are minified, but every module is a lazy thunk `Name = ie(() => {...})` (`ie@33`), so nothing runs until the bootstrap on the last 7 lines.

## 1. Recommendation

**Extract the simulation as it is, keep the 3D view and its procedural art as they are, write a new shell (lobby, HUD, input, audio) on `shared/`. Net model: deterministic lockstep, ordered by the host.**

| Evidence | Result |
|---|---|
| Sim runs in Node without a DOM | [run] a bot played all 48 maps to the end |
| The command log alone rebuilds the battle | [run] 48/48 exact. The 2D edition's bundle replays 3D logs bit-identically, 48/48, so both editions share one rule set |
| Sim can be cut out | [run] 2,782 lines, 95 KB, no imports. Same results as the bundle on 48/48 maps |
| View can be cut out | [run] 11,484 lines, npm `three` 0.180 instead of the bundled copy. Sim + view + three = 806 KB minified, 260 KB gzipped |
| Both work in a sandbox | [run] an `allow-scripts` iframe drew map 29 with 47 enemies and 15 friends, 4 of them heroes, no page errors. Picture: `S/work/odbrana-3d/shots/proof.jpg` |
| One field, two villages (the Feud in `DESIGN.md`) | [run] "Two Bridges" drawn from both sides and in portrait after 12 small text replacements: 28 pads, 2 gates, 2 bridges, 120 enemies, 8 different heroes, no page errors. Rules for sides are not written yet. See 11.4 |
| Commands are tiny | [run] 5.3 bytes each when packed. Longest bot battle: 279 s, 121 commands, 627 bytes |
| Steps are cheap | [run] 9-16 µs on average in the 48 bot battles. With every pad built and enemies kept alive: 64-98 µs at 60 enemies, 373-407 at 300, 833-908 at 600 (Node, busy server) |

What has to change: 4 math expressions (5.4), one hero/purse/cooldown set becomes one per seat (11.3), pause and slow motion go away (3), the shell is replaced (7).

Rejected:
- **Wrap the page and sync entities.** The shell assumes storage, pausing, reloads and dialogs, and it dies at boot in a sandbox [run]. 60 enemies also need about 1-1.4 KB per frame [est], close to the 1.7 KB snapshot limit of `shared/net.js`, and guests would lose hits, swings and falls. Usable as a fallback.
- **New sim, or a rebuild around the art.** Throws away 48 balanced maps and proven rules to regain what already works.

## 2. File map of `3d/game.js`

| Lines | What | Verdict |
|---|---|---|
| 1-31 | top-level `await` of 15 WAVs into data URLs | replace |
| 49-231 | storage bridge `yl@49`, GPU gate `ku@83` `d1@88`, the one WebGL canvas `Hu@145`, save read/write `nn@173` `Ln@183` | replace, keep `Hu` |
| 232-393 | language `jr@232`, key table `Il@309`, RNG and clamps `Ut@386` | keep `Ut`, force English |
| 394-2286 | 2D helpers, SVG icons `Qo@1166`, paper grain `E1@1206` | drop |
| 2288-2785 | nearest road `Rs@2288`, wave to spawn list `X1@2313`, overtime `Z1@2322`, path class and enemy table `Kn@2360` | **sim** |
| 3483-4068 | steering `tm@3491` `nm@3508` `rm@3523` `i0@3527`, base battle class `jl@3603` | **sim** |
| 4069-5636 | 2D renderer: atlas `Da@4279`, base view `Ol@4532`, 2D view `Ua@5162`. Content tables sit inside: `Gr@4646` | keep `Gr` and `Da`, rest optional |
| 5637-27053 | three.js r180 | npm `three` 0.180 |
| 27054-27122 | matrix and colour helpers `te@27054` `De@27068` `Yt@27071` `ta@27074` | **view** |
| 27123-28887 | geometry builder `Rd@27162`, foliage `f3@27469`, shaders `S3@27621`, textures `T3@28141` `U3@28758`, adaptive resolution `Fh@28282`, small props, trails, sprite batches | **view** |
| 28888-29379 | renderer singleton `go@28888`, class `Qf@28932` | **view** |
| 29381-31755 | scenery props, gait, people, weapons, cannon, menu scene `t4@31502` | **view** |
| 31756-34585 | overlay ink `qh@31760`, camera/atlas `tu@31903`, ground painter `iu@32066`, river `Qd@32340`, land `su@33147`, tower models `BT@33685` `du@33792`, units `Wd@34116`, effects `y4@34293`, battle view `lu@34403` | **view** |
| 34597-34993 | WAV player `uu@34690`, music `fu@34757`, mixer `pu@34824`, event sounds `mu@34935` | replace, keep WAVs and the event table |
| 35005-36422 | vows, chapters, maps, regions, parsers, Expedition class `tl@35847` | **sim** |
| 36424-38088 | achievements, dialogs, results, progress, battle controller `Du@37184`, home, campaign, guide, weekly | replace |
| 38090-38960 | custom maps `_o@38090` `Do@38125`, editor `Yp@38542` | keep the validator, drop the editor |
| 38963-39357 | router `Ii@38963`, start battle `xl@39004`, click dispatcher `Z8@39123`, main loop `hb@39195`, app init `ub@39226`, bootstrap | replace |

## 3. Boot, loop, time step

- Boot: await WAVs, `yl()`, `El()`, GPU gate `d1`, `ub()`, `Ii('home')`, then `requestAnimationFrame(hb)`.
- `hb@39195`: frame time capped at 0.095 s. Skipped when the tab is hidden or a dialog is open. Calls `Mt.advance(dt)`.
- `advance@37685` runs `battle.frame(dt * speed, view.beforeStep)`, sets `view.fraction`, saves every 360 ticks, then draws.
- Step is always 1/60 s (`ai`, in `Xl@3544`). `step@36239` (Expedition) wraps `step@4028` (base).

**Remove for online:**
- L37686 `this.focus.site < 0 || this.focus.order`: choosing a pad pauses the battle. Aiming runs it at 0.35 speed.
- Speed 1-3x (`speed@37192`), `frozen@37193`, and L39314 `window.addEventListener('blur'` which opens the pause dialog.
- Call `step()` yourself. `frame()` keeps its own time accumulator and differs per client.

## 4. State

One `Expedition` (`tl`) holds everything. Plain objects and arrays, no DOM, no three.js.

| Where | Fields |
|---|---|
| battle | `mode` plan/active/won/lost, `cash`, `hp` (hearts, start 20), `score`, `kills`, `wave`, `cleared`, `time`, `clock` (ticks), `countdown`, `powers{aid,slide}`, `skill`, `rush`, `bossPhase`, `bossVeil`, `config{id,hero,school,perks,mode,week}`, `field` (map), `moves` (log) |
| `enemies[]` | body + `kind,road,wave,lane,d,speed,remaining,slow,strength,stun,waiting,inspired,marked` |
| `friends[]` | body + `role` hero/ally/reserve, `base,slot,home,foe,level,expires,ready,moving` |
| body | `x,y,id,hp,max,swing,hurt,run,stride,faceX,faceY,rest,fighting` |
| `bases[]` | per pad, null or `x,y,index,kind,variant,level,fork,spent,cd,kick,born,priority,flag,hits` |
| `shots[]` | `from,to,enemy,kind,time,duration,damage,radius,source` |
| `future[]` | queued spawns `road,kind,time,wave`, **sorted by time** because `step` only looks at `future[0]` |
| `bursts[]` | visual only, never read by the rules |

- `d` = distance along the road. Position = `path.at(d, lane)` (`at@2397`). `closest@2411` gives the nearest road point.
- Private fields: id counter `#t` and RNG `#e`, exported through `stream@3642` / `restoreStream@3645`.
- Full state as JSON: 25,397 bytes at 51 enemies, 7,061 deflated [run]. Over the 8 KB save limit unless packed.

## 5. Rules

### 5.1 Commands: the whole input surface
`act@35965` `(kind, a, b, c)`, rounded integers, returns false when refused:

`place(site, variant)` `raise(site, fork)` `remove(site)` `target(site)` `rally(x, y, site)` `send()` `hero(x, y)` `aid(x, y)` `slide(x, y)` `skill()`

- Accepted commands are logged as `[clock, kind, a, b, c]`. L35968 stops at 1,500 moves and `replay@36375` at 108,000 ticks. Endless mode does not log.
- 7,865 fuzzed calls, no exceptions [run]. But `Math.round(null)` and `Math.round([])` are 0, so the host must check types first.
- In `plan` mode `clock` stands still. Give network rows their own tick and sequence number.

### 5.2 Events out
`emit(kind, pos, value)`: start, boss, order, hit, swing, boom, build, upgrade, sell, fall, ring, alert, hurt, revive, ready, end. The glue near L39268 forwards each one to `view.event(kind, pos, value, time)` and `audio.signal(kind, pan, value)`. Effect lifetimes: L4514 `bL = {`.

### 5.3 Life cycle and AI
- Enemies: `future` -> `spawn@36050` -> `d += speed * dt` in `moveEnemy@3927` -> removed when `hp <= 0`. At the end of the road they cost hearts (`cost`). The view plays the death from the `fall` effect, which holds the dead unit.
- No path finding. Soldiers take the nearest enemy within 70 px of their post, the hero within 96 (`moveFriend@3872`).
- Hero back after 10 s, company soldiers after 6 s, recruits last 13 s.
- Towers: `fire@36105` (each `variant` has its own branch), hits land in `impact@4011` / `impact@36202`, all damage goes through `damage@36083` -> `damage@3859`.
- **Tower combos already exist**: a Forge speeds up towers in its radius, a Belfry lights towers so night, mist and boss veils do not hurt them (`lit@36069`), a Well heals soldiers (`allies@36092`), a Market can send free recruits. This is the place to add co-op synergies between owners.
- Bosses: `chief@36206`.

### 5.4 Randomness and exact math
- One seeded generator `Qe` (mulberry32), used only in `spawn` for lane and speed. Pads and scenery have their own fixed seeds. No `Math.random` in the rules.
- Only 4 spots depend on the JS engine. Patch them, or browsers can drift apart. The patched sim is bit-identical to the original in only 21/48 battles, although score, hp and kills match in all 48 [run]. A last-digit difference between two browsers would spread the same way.

| Spot | Replace with |
|---|---|
| `tt` (in `Kn@2360`), `Math.hypot` | `Math.sqrt(dx * dx + dy * dy)` |
| `nm@3508`, `Math.exp(-16 * e)` | `0.7659283383646487` (`e` is always 1/60) |
| `order@3749`, cos/sin of quarter turns times 48 | tables `[0,0,-48,0,48]` and `[0,48,0,-48,0]` |
| `spawn@3834`, `(1 + 0.17 * o) ** 1.58` | a power function built only from `+ - * /` (`detPow158` in `sim-det.mjs`) |

## 6. Content to keep

- 48 maps in 9 regions: `ig` L35140 `(ig = [` (0-35) and `rg` L35506 `(rg = [` (36-47). 1000x600, Lake Skadar 1440x810 (36-41), Durmitor 1600x940 (42-47). 1-4 roads, 8-20 pads.
- English: maps, towers, heroes, vows, weather, bosses, regions and stories have it as `[cnr, en]` pairs. **Missing: enemy names and descriptions (`Kn@2360`, short labels exist at L37161 `'Infantry'`) and the 8 wave titles** (Prethodnica = Vanguard, Brzi odred = Fast squad, Krila = Flanks, Garda = Guard, Zastave = Banners, Nalet = Onslaught, Obruč = Encirclement, Posljednji talas = Final wave). `level.aim` and `level.after` hold only the Croatian half: use `Cn[weather][1]` and `Ri[chapter].note[1]`.
- **A map is one text row**, decoded by `Dp@35703`: `[nameCnr, nameEn, terrain, weather, money, roads, waves, boss?, size?]`.
  - Roads: `x,y x,y ...|joinIndex:x,y ...`. Waves: split by spaces, roads by `/`. Letters: `l` line x4, `s` scout x4, `g` guard x2, `h` horse x3, `f` standard x1, `b` chief.
  - Pads (`b8@35656`) and scenery are generated, so new co-op or versus maps need no art.
- Custom map JSON with a strict validator (`Do@38125`, max 24,576 bytes): ready for sharing maps in a room, but too big for one 8 KB event.

| Tower (variant) | Cost I/II/III | Forks | | Hero | Skill | Wait |
|---|---|---|---|---|---|---|
| 0 Tower | 70/95/150 | Sentry, Lookout | | Vuk | Rally: heal 38%, 7 s faster soldiers | 23 s |
| 1 Company | 80/105/140 | Brotherhood, Pathfinders | | Jela | Renewal: revive all, heal 68%, +2 hearts | 34 s |
| 2 Keep | 115/145/195 | Quake, Avalanche | | Novak | Stillness: stun all 3 s, bosses 1.6 s | 25 s |
| 3 Belfry | 95/110/165 | Echo, Chime | | Milica | Hawk call: 140 damage to the 7 strongest | 27 s |
| 4 Falconry | 135/125/180 | Pair, Eagle | | | | |
| 5 Well | 85/90/130 | Spring, Herbalist | | **Power** | | |
| 6 Forge | 115/125/165 | Bellows, Embers | | aid | 3 recruits for 13 s | 24 s |
| 7 Market (one per battle, `limited@35932`) | 95/115/145 | Caravan, Gathering | | slide | rockfall, 110 + 4x32 damage | 32 s |

The Builders school pays 20 less for tier II. In co-op, decide if "one Market" means per battle or per player.

| Enemy | hp | speed | gold | hearts | hit |
|---|---|---|---|---|---|
| line / scout / guard | 65 / 43 / 170 | 65 / 108 / 49 | 9 / 7 / 14 | 1 / 1 / 2 | 9 / 6 / 18 |
| horse / standard / chief | 123 / 152 / 1990 | 121 / 55 / 46 | 13 / 15 / 110 | 2 / 2 / 20 | 21 / 12 / 64 |

Also: 7 weathers, 6 bosses, 6 vows (challenge rules), 3 schools (Builders, Wardens, Heralds), 4 perks with levels 0-3, modes story/weekly/valor/endless.
Balance: my simple bot wins 44/48 solo maps with mid perks (lost 23, 29, 44, 47) [run]. `DESIGN.md` reports 48/48 with another bot. Several players need stronger waves.

## 7. Input, camera, HUD: replace

- Controller `Du@37184`: HUD built from HTML strings, pointer handling, `command@37496` (buttons and keys to `act`), `choose@37448` (build panel). Keys: Space wave, P pause, F speed, H hero, Q skill, W recruits, E rockfall, U upgrade, T target, R rally, X sell.
- Keep the math of `point@37349` (screen to map) and `magnify@37366` (zoom 1-2.8 around a point).
- Hit testing: `view.a.world({x, y})` gives map coordinates from canvas pixels, `view.a.screen(point, height)` the reverse.
- Camera: orthographic, pitch 32-42 degrees, fitted by `tu@31903`. World x = map x, z = map y x 1.553. Portrait swaps the axes when width/height < 0.936, and looks good on 390x844 [run].
- **Trap:** the 3D camera ignores the `top/bottom/left/right` you pass to `resize`, only `world` counts [read]. Its margins are fixed: top L31921 `l = d ? 39 : o ? 52`, bottom L31922 `c = d ? 49 : o ? 67`, sides L31923 `u = (t * (1 - 2 *`. Put the ONVO insets there.
- `position@34434` moves any `[data-pad]` elements in the map container onto the pads. Good for large, accessible touch targets.

## 8. View: how to use it

```js
import { BattleView, world, stageCanvas } from './view.mjs';          // lu, go, Hu
// container holds <canvas class="terrain"> and <canvas class="action">, both absolute, full size
const view = new BattleView(container, reducedMotion);
view.resize(w, h, { top, bottom, left, right, world: sim.field.size }, sim); // builds the land
view.viewport(zoom, x, y);
// each step:  view.beforeStep(); sim.step();
// each frame: view.fraction = leftover / DT; view.paint(sim, { site, order, aim, preview });
```

- It only reads the battle: field, bases, enemies, friends, hero, config.hero, rush, bossVeil, time, mode, shots, bursts, flash, perks, `tap()`, `radius()`.
- **Keep unit objects stable.** Interpolation and walk cycles are stored in WeakMaps keyed by the object (`Gh@29892`, `Fd` in `Jd@29963`). New objects after a resync restart every walk cycle and lose smoothing for a step. Copy fields into the existing object with the same `id` instead.
- One `go()` world, one canvas: only one 3D board at a time.
- `mount@29097` clears all model batches when the map changes, so each battle bakes its models again. `put@29197` bakes on first use, a hitch when a new unit appears.
- Extra heroes draw as ordinary riders: L34118 `l = n === t.hero` and L34127 `NT[t.config.hero]`. Test `role === 'hero'` and give each hero its own look and seat colour. Looks: L34242 `NT = ['vuk', 'jela', 'novak', 'soko']`.
- The castle gate is built only at the end of the first road (`hold@33301`).
- The view pulls in the 2D renderer because `lu extends Ua`. It uses only `a, live, reduced, effects, event`. A small base class instead removes about 3,000 lines (11,484 -> 8,486) [closure computed, not run]. `view.mjs` also carries a second copy of the sim tables, so import those from the sim module.

## 9. Audio, saves, language

- 15 short WAVs: 01 bell, 02 coin/fall/sell, 03 hit, 04-06 swings, 07 build, 08 drum, 09 order, 10 wave start, 11 boom, 12 power ready, 13 alert, 14 chime, 15 tap (from their use in code, I did not listen). Event to sound, volume and pan: `signal@34936`.
- Music: `track.mp3` through `new Audio()` and L34779 `createMediaElementSource`. Decode it, or use the music player of `shared/audio.js`.
- Saves: namespace `pc1876.3d.odbrana.full.`, progress key `odbrana.pc.1` (`pl@37084`). Move to `game.storage`.
- Language: `jr@232`, `Qi` = English on. Set it to true and remove the switch, which reloads the page.

## 10. Assets: 24 files, 4.5 MB

There are **no models and no images**. All art is procedural geometry and canvas textures inside `game.js`, so it cannot be exported as files without running the code. Quality is high: painterly, coherent, fine even close up.

| File | Size | Loaded by | Reuse elsewhere |
|---|---|---|---|
| `game.js` | 1,407 KB, about 21,500 lines are three.js | script | tower, people, horse and prop builders as code (`Rd` builder) |
| `audio/track.mp3` | 2,521 KB | Audio element | yes, as background music |
| `audio/01-15.wav` | 320 KB, 24 kHz mono 16 bit | `fetch` | yes, any medieval game |
| 4 woff2 (Vollkorn, "Source") | 173 KB | CSS `url()` | yes, OFL 1.1 |
| `game.css` | 97 KB | link | no, replaced with the shell |
| `index.html` | 12 KB | entry | licence notices only |

Licences to keep in the README and `art/CREDITS.md`: game MIT (c) 2026 Stevan Bogosavljević, fonts OFL 1.1, three.js MIT.

### Sandbox breakages and fixes

| Problem | Where | Fix |
|---|---|---|
| **Fatal.** Unguarded `sessionStorage`. The menu appears, then the loop never starts [run, sandboxed iframe] | 39281, 39330, 39331 | goes away with the shell |
| Other storage calls are in try/catch, saves are silently lost | 57, 73, 109, 134, 176, 193, 34811, 34880 | `game.storage` |
| `location.reload()` | 76, 142, 263 | remove |
| 15 sounds awaited before first paint | 1-31 | load after the first frame with `shared/assets.js` |
| Audio element into WebAudio may be silent in an opaque origin [not tested] | 34777-34780 | decode to a buffer |
| Fullscreen, blob download, `<dialog>` | 36739, 38798, `_i@36644` | remove, ONVO and `stage.js` own these |
| `preserveDrawingBuffer: true` | 98, 28938 | false, it costs speed on phones |

Not a problem: no workers, wasm, eval, XHR or external URLs. 24 files. Fonts use relative CSS `url()`, which the ONVO loader rewrites according to its docs.

## 11. Online design

### 11.1 Lockstep on `shared/net.js`
Every client runs the same sim. The host validates and orders commands, guests replay them. Sketch, not run:

```js
createNet(game, {
  tick: 60, snapshotHz: 10,
  init:       (ctx) => newMatch(),                         // { sim, tick, log, cfg }
  step:       (m) => { m.sim.step(); m.tick++; },
  action:     (m, seat, name, cmd, ctx) => {               // host only
                const c = cleanInts(cmd);                  // reject null, arrays, strings
                if (!m.sim.act(seat.index, ...c)) throw Error('refused');
                const row = [m.log.length, m.tick, seat.index, ...c];
                m.log.push(row); ctx.broadcast('c', packRow(row));
              },
  snapshot:   (m) => ({ k: m.tick, n: m.log.length, h: m.hash }),   // the fence, about 60 bytes
  shared:     (m) => ({ cfg: m.cfg, ...chunks(m.log, 60) }),        // late join, only the last chunk is re-sent
  checkpoint: (m) => ({ cfg: m.cfg, k: m.tick, log: base64(m.log) }),
  restore:    (saved) => ownReplicaIsNewer(saved) ? adopt() : replay(saved),
});
```

- **Fence rule:** a guest may step to tick `k` only when it has commands `0..n-1`. Commands and snapshots travel on different channels, so the tick alone is not enough. Apply rows by sequence number, not by arrival.
- Guests play about 100 ms behind the fence and nudge their speed to stay there. After a hidden tab they catch up by stepping (a minute of battle is about 60-180 ms of work in Node here).
- A press reaches the board after about one round trip. Show a ghost tower, order ring or cooldown at once, and take it back if the host refuses.
- `h`: hash of cash, hp, unit ids, `d`, positions and hp every second. On a mismatch, replay the log or load a packed state.
- The host may close its tab: any guest already has the full battle.
- Budget: a log row is about 7 bytes in base64, so 7.9 KB holds about 1,100 commands. Limit hero moves to about 4 per second and pack the full state beyond 800 rows.
- The slowest full replay took 0.79 s in Node on this busy server (map 46, 268 s of battle) [run]. Slice it over frames on phones and mute `emit` meanwhile, as `replay` does.

### 11.2 Suggested modules
`src/sim/` rules and maps, pure, tested in Node. `src/sim/commands.js` packing and checks. `src/match.js` seats, scaling, versus. `src/net.js` as above. `src/view/` extracted view. `src/ui/` HUD on `stage.js`. `src/main.js` mount.

### 11.3 Per-seat state (co-op campaign, and the base for every team mode)
Shared map and hearts. Own gold, hero, skill, powers, school and perks.

| Seam | Where | Change |
|---|---|---|
| Command | `act@35965` | add `seat`. Raise, remove, target and rally only on own towers |
| Owner | `place@35938` | store `owner: seat` on the base |
| Spending | L3704 `this.cash -= n`, L3728 `this.cash -= t`, L3742 `this.cash += n`, checks at 3703, 3726, 35942 | purse of the seat |
| Income | L3688 wave bonus, L3869 `this.cash += r` kill, L36126 `this.cash += b` Market | `damage(enemy, amount, base)` already gets the firing base, so its owner can be credited. That covers towers and company soldiers (3918). Heroes, recruits, skills (36047) and rockfall (3783) pass `null`: add the seat there |
| Hero | made at L3640 `this.addFriend('hero'`, placed at 35873 | one per seat, `addFriend('hero', p, p, 0, null)` plus `seat` and `look` |
| Skill, rush | `activate@36027`, countdown in `step@36239` | per seat |
| Powers | `order@3749`, countdown at 4038, `cooldown@35895` | per seat |
| School, perks | `priceFactor@3663`, `soldierHP@3796`, `cost@35913`, `reward@35892`, `maxHearts@35923` | read from the owner. Hearts stay a team value |
| Difficulty | `multiplier@35898` | scale by player count. Tune with the bot, it plays 48 maps in seconds |
| Limits | 35968, 36380, endless guards in `snapshot@36371` and `resume@36326` | raise the caps, always log |
| View | 34118, 34127, 34177, 34181, 34224, 34497, 34501 | hero of the seat |

Kill gold available per wave, for tuning: map 0 = 36 64 72 136 (start 225), map 47 = 164 rising to 429 (start 510) [run].

### 11.4 Two villages on one field (Feud)
The renderer accepts a hand-made map: push a level object into `Ti` with `size {width: 1480, height: 800}`, your own `roads` (`new Path(points)`) and `sites`. Width 1480 triggers neither the harbour (1440) nor the mountain (1600).

**View changes, all tested [run]** (`feud-patch.cjs`, pictures `shots/feud-*.jpg`):

| Need | Where | Change |
|---|---|---|
| River in the middle | L33182 `if (t.terrain === 1`, L33189 `: 530 + 9 * Math.cos(f * 0.013 + s)` | read `field.river` (740). Bridges appear by themselves where roads cross |
| Two gates | L33291 `(this.hold(o)`, `hold@33301`, L33304 `s = this.paths[0]` | call once per gate road. Its second loop builds the enemy lanterns at road starts: skip it |
| See your own village first | `ground@31943`, `game@31946`, `direction@31960` | rotate by 180 degrees in these three functions only. Everything else goes through them, picking error was 0.000 |
| Which side rotates | constructor of `tu@31903` | `flip = portrait ? side === 0 : side === 1`. **Portrait is the opposite of landscape**, otherwise your village ends up at the top |
| 8 heroes | L34118 `l = n === t.hero`, L34127 `NT[t.config.hero]` | `role === 'hero'` and `n.look` |

Seen in the pictures, still to fix: the right-hand gate stands edge-on (adjust its yaw in `hold`), a fir hides one tower in portrait (larger radius in `clear@33231`), people are about 10 px tall on a 390 px wide phone (start zoomed in).

**Rule changes, not written and not tested [read]:**
- The original knows one side. Every loop over `enemies`, `friends` and `bases` must filter by side: `fire@36105`, `impact@4011`, `impact@36202`, `moveFriend@3872`, `activate@36027`, `chief@36206`, `allies@36092`, `lit@36069`, and the Forge loop inside `fire`. Otherwise towers near the river shoot at the other road.
- Hearts per side: L3965 `this.hp = Math.max(0, this.hp - l)`. Defeat: L4053 `this.mode = 'lost'`. Victory by the last wave has to go, the bell decides.
- L4058 `Math.min(this.countdown, 4.5)` shortens the pause when the road is empty. Switch it off.
- Bought waves go into `future`, **in time order**.
- Never rotate the simulation, only drawing and picking.

Alternative for more than two sides: one `Expedition` per side. Two instances do not affect each other [run]. Only one board can be 3D, the others could be small 2D canvases with `Ua@5162` [read].

## 12. Cost of a frame

Real renderer in headless Chromium [run]. Counts are exact. I give no frame times, because the server had no GPU and was busy.

| Map | Towers / enemies | Actor shadow calls, ktris | Silhouettes | Main | Post |
|---|---|---|---|---|---|
| 0 Old mill, 1440x900 | 10 / 46 | 69, 313 | 40, 115 | 275, 568 | 3 |
| 41 Lights of Vir | 18 / 64 | 68, 460 | 42, 147 | 393, 754 | 3 |
| 46 Snow gate | 20 / 60 | 71, 472 | 42, 140 | 415, 799 | 3 |
| 12 Waterwheel, 390x844 | 10 / 49 | 69, 312 | 42, 123 | 275, 523 | 3 |

- **Feud, 28 towers at top level, 120 enemies, 24 friends, 1280x692: 732 calls and 2.66 million triangles**, including the one-time static shadow pass (about 138 calls). Nearly twice the campaign. In my judgement this mode cannot ship on phones without the savings below.
- Passes: static sun shadow 2048² (only when dirty), actor shadow 1024², silhouettes at 0.75 size, main, light scatter and blur at 1/4, final post. Up to 8 dynamic lamps. 15 textures, ground canvas up to 2496x2314.
- Heaviest models in triangles: Forge 30,000 (other towers 4,600-21,000), hero 14,100, boss 13,700, near soldier 5,900, far soldier 1,500, horse 3,900.
- Starting a battle blocks for 0.6-1.6 s under load. Show a progress screen.

**About 530 calls and 1.4 million triangles per frame (map 46) is, in my judgement, too much for a mid phone.** Fixes, in order of expected gain [est]:
1. Merge static scenery into a few tiles. 118-196 separate meshes cause most main-pass calls.
2. Stop redrawing towers in the actor shadow every frame. They sit in the `actors` group but do not move.
3. Low tier: no silhouettes, no scatter, smaller target. `budget.area` in `Fh@28282` sets the pixel count. It only ever shrinks, so connect it to the ONVO `graphics` handler.
4. Use far soldiers earlier: L31021 `i.scale * a < 2.41`.
5. Simplify the Forge, keep batches between battles, bake models during loading.

Units are small on the 1440 and 1600 maps at fit zoom. On phones prefer the 1000x600 maps, or start zoomed in.

## 13. Open points

- Not run: the real ONVO player or lab, real phone or GPU, two different browser engines in lockstep, audio in a sandbox, `net.js` with this sim.
- **Sensitive theme:** enemies are Ottoman soldiers under a red flag with a crescent (`XT@34087`), the story covers real battles of 1858 and 1876-1878. For a worldwide audience I suggest an invented emblem and neutral names ("raiders"). The flag is one function, the texts are in the content tables.
- The original can lose by a chief alone (20 hearts). In co-op that ends the game for everyone at once, so consider a softer cost.

## 14. Reproduce

All in `S/work/odbrana-3d/` (temporary, copy what you need into `src/`):

| Command | Result |
|---|---|
| `node extract-sim.cjs --det` | writes `sim-det.mjs`, the exact-math sim. Start here |
| `node --expose-internals extract-view.cjs` | writes `view.mjs`, imports from `three` |
| `node sim-test.cjs` | bot over 48 maps, replay check |
| `node det-test.mjs`, `node seam-test.mjs` | exact-math comparison, four heroes, two instances, fuzzing. `det-test` prints its results and then stops with "Bad position", a mistake in the test |
| `node pc-same.cjs` | 3D logs replayed by the 2D bundle |
| `node stress.mjs` | crowds of 60-600, log size, replay time |
| `node proof.mjs`, `node sandbox.mjs` | new build and original in a sandboxed iframe |
| `node feud-patch.cjs`, then bundle `feud-entry.mjs` to `feud.js` with esbuild, `node feud.mjs` | two-sided field from both sides, pictures in `shots/` |

Sim recipe if the folder is gone: join lines 33-40, 373-393, 2288-2785, 3483-4068, 4642-4892, 35005-36422 of `3d/game.js`, call `Up();`, export `tl` (Expedition), `Ti` (levels), `wi` (towers), `oi` (heroes), `Xo` (enemies), `ai` (step), then apply 5.4.
View recipe: start from `lu`, `R4`, `Hu`, `El`, `go`, follow free identifiers outside 5637-27053, map the 22 three.js classes to `three`, call `El(); R4();`.
