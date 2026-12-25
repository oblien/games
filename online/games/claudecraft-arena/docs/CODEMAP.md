# ClaudeCraft Arena: code map

Audience: engineers who have never opened this code. Purpose: turn the captured single-player client into an ONVO room game.
Source of truth: `claudecraft-arena/` in the offline library (450 files, 130.7 MB). Everything marked *measured* was run; section 12 lists what was not.

`S` = the swarm scratchpad. Work files quoted here (`S/work/claudecraft-arena/`) are temporary, nothing in the game may depend on them.

## 0. Sixty-second version

1. **The hard part already exists and is clean.** Combat is a seeded, headless, fixed-step 30 Hz simulation, `p6` (`main:6498`). No DOM, no three.js. It runs in Node today: 24-58 µs per step, same seed gives the same match (*measured*).
2. **It was built for a server.** `p6({net:true})` contains movement validation and lag compensation, and the bundle also ships the matching client mirror `gS` (`main:12954`) with local prediction. Only the server's packet encoder is missing. I rebuilt it and ran server + mirror in Node with about 100 and 230 ms one-way delay; health stayed in sync in all 6 runs (*measured*).
3. **There is one clean seam:** the match factory does `s.makeSim ? s.makeSim() : p6(s)` (`main:12402`). Everything visual reads that object and writes only through `sim.setInput`.
4. **Recommendation:** extract the sim as is, revive its own authority/mirror pair on top of ONVO, keep renderer, VFX, HUD, audio and art as edited copies on a strict diet. Section 9 explains why, section 10 gives the seams.
5. **It cannot run in the ONVO sandbox today:** no arena, character, effect or icon would load. Five blockers, all fixable (section 7). This is concluded from single checks, the package itself was not tried in the ONVO player. esbuild already bundles the untouched entry into one 2.08 MB ESM file (*measured*).
6. **It is far too heavy.** 3.65-3.97 M triangles and about 2 GB of textures + targets per 3v3 frame on the LOWEST preset (*measured*). Every package file downloads before the first frame, so size is start-up time.
7. **Diet, measured by trial encodes:** a moderate pass gives about 42 MB, every cut listed in 6.3 gives about 29 MB. The 25 MB goal needs a few more cuts that are named there.
8. **Free-for-all works** headless after 7 small edits (*measured*, 3 seeds). **King of the hill runs** with respawns, but bots ignore the hill and the sudden-death rules never stop (*measured*). Both need design work, not a new engine.
9. **No touch movement or camera controls exist**, and the HUD is drawn for 1920x1080. The phone layout is new work.
10. Rename: title, logo and share texts say "World of Claudecraft", and the page's own comment points at another product of that name.

## 1. Reading the captured code

Files are already prettier-formatted with minified identifiers. Copy a file into `src/`, rename, edit. Line numbers below are for the captured files.
Notation `main:6498` = file starting with `main-`, line 6498. The quoted anchor can be searched literally.

| Short name | File in `assets/` | Lines | Contains |
|---|---|---|---|
| `main` | `main-DzB_M-Hh.js` | 14437 | engine, arenas, menu, HUD, sim, camera, controls, match, old online client, boot |
| `nodes` | `nodes-CZbcYd5U.js` | 42888 | three.js r188 WebGPU/TSL build + custom shadow, TAA and fullscreen helpers |
| `vfx` | `vfx-BXEJCHVP.js` | 19710 | all spell and hit effects |
| `parts` | `parts-rNNH5cEj.js` | 6440 | DOM helpers, icons, tooltips, talents, bot brain, profile, stats |
| `panels` | `panels-C3qJxo08.js` | 4787 | spellbook, talent, settings, macro, ranked and meter windows |
| `characters` | `characters-BtbWIVTV.js` | 3948 | character loader, CPU animator, cloth springs, stealth look |
| `abilities` | `abilities-BijQv1Pl.js` | 3593 | 116 abilities, 81 auras (pure data) |
| `audio` | `audio-BLBuCkCT.js` | 2839 | mixer, sound banks, music, footsteps |
| `classes` | `classes-BBJhPp0P.js` | 1182 | 5 classes, resources, key bindings, settings store |
| `lovegarden` | `lovegarden-BX8w37Fj.js` | 1139 | second arena |
| `bare` | `bare-BWEzrbH-.js` | 828 | asset loader, banners, gates, sky |
| `world` | `world-3qRJ45ut.js` | 287 | arena shapes, collision, line of sight (pure) |
| `lights` | `lights-Ct94mnQr.js` | 158 | 12 pooled spell lights, no shadows |
| rest | `lang`, `kort` (GPU detect), `maal`, `mp4`, `preload-helper`, `rolldown-runtime`, `meshopt_decoder.module` (decoder + GLTFLoader) | | |

Texts are `Q(norwegian, english)`. Words you will meet: kamp = match, meny = menu, laster = loading, stanset = stopped, lag = team, evne = ability, nett = online, maal = target, meg = me, peker = pointer, skade = damage, helb = heal, forberedelse = preparation, seier / tap = victory / defeat, slag = battle music layer, kart = map, gulv / mur / pryd / fjell = floor / wall / ornament / mountain, liten = small, raseri = rage, lav / middels / hoy = low / medium / high.

three.js names exported by `nodes` (import these, never add a second three): Mesh `ur`, InstancedMesh `Un`, SkinnedMesh `Vr`, Group `Fn`, Object3D `yr`, Scene `Lr`, PerspectiveCamera `Cr`, BufferGeometry `vn`, BufferAttribute `_n`, InstancedBufferAttribute `Bn`, PlaneGeometry `wr`, CircleGeometry `bn`, CylinderGeometry `Tn`, SphereGeometry `Ur`, TorusGeometry `Jr`, BoxGeometry `gn`, Color `Sn`, Quaternion `kr`, Texture `Kr`, MeshBasicNodeMaterial `P`, MeshStandardNodeMaterial `F`, NodeMaterial `V`, WebGPURenderer `I`.

## 2. Boot, main loop, time step

| Where | Anchor | What happens |
|---|---|---|
| `main:13939` | `var pC = Object.assign({` | lazy modules audio, panels, vfx |
| `main:13954` | ``_C = { mode: `laster` `` | app state: `laster`, `meny`, `kamp`, `stanset`. Also `ew` engine, `tw` arena, `nw` audio, `rw` menu, `iw` panels, `aw` old online UI |
| `main:14140` | `async function oT(e) {` | load or swap arena |
| `main:14157` | `async function cT(e) {` | **start a match** from a config, builds everything through `g9` |
| `main:14250` | `function lT(e = null) {` | stop and dispose the match |
| `main:14258` | `function uT() {` | back to menu |
| `main:14273` | `function dT() {` | pause (resume = `fT`, `main:14278`). Must not exist online |
| `main:14387` | `ew.renderer.setAnimationLoop(` | frame loop |
| `main:12388` | `async function g9({` | **match factory**: sim + views + controls + VFX + HUD, returns `{sim, views, player, control, update(dt), dispose}` |

Match config: `{teams:[[{klass, control:'player'|'bot'|'remote', name, talents, paint, portrait}],[...]], seed, difficulty, arena, prep, training, makeSim}`.

Frame (`main:14387`, then `update(r)` in `g9`): read controls, then step the sim in fixed 1/30 s steps (max 5 per frame), then fan each event out in `function N(e) {` (`main:12521`) to gates, character views, VFX, HUD and audio, then set `sim.alpha` for interpolation, then update views, camera, VFX, arena, HUD, audio, then `engine.render(dt)`.

- Frame delta is clamped to 0.25 s, render rate is capped at 30 fps when paused **or when the frame has no focus**, 60 in the menu.
- The loop stops in hidden tabs. A host must therefore step its simulation from the shared net loop, not from here.
- Debug hooks: `window.__game` (`state`, `start(cfg)`), `window.__engine`, `window.__ready`. Useful in tests, remove from the build.

## 3. The simulation (reusable as is)

### 3.1 Pieces

| Where | Anchor | Role |
|---|---|---|
| `main:6498` | `function p6({` | the fight: `seed, difficulty, teams, prep, brains, kit, training, follow, net` |
| `main:4516` | `function _y(e = 1) {` | seeded random: next, range, chance, pick, bell |
| `main:5958` | `function h3(e, t, n, r, i) {` | movement, jump, gravity 19.29, 7 m/s forward, 4.5 backwards |
| `main:5990` | `function g3(e) {` | ability effects, second half |
| `main:6357` | `function i6({ sim: e, emit: t, forced: n }) {` | **server side of movement**: speed bank, corrections, lag compensation |
| `main:6454` | `var a6 = {` | all rule constants |
| `main:6589` | `setInput: function (e, t) {` | the only way in |
| `main:6582` | `forfeit` | give up |
| `main:6806` | `t.brain = (` | bot brain attached at construction only |
| `main:8946` | `let ci = { every: 2.4` | arena burn ("doom") |
| `main:8947` | `function li() {` | win check |
| `main:8961` | `function fi(e) {` | sub-frame view interpolation + own-player prediction |

The fight alone is about 3,800 lines and 105 KB, with mirror and decoder 33 declarations, 4,200 lines and 116 KB. It imports only `abilities`, `classes`, `world` and talent + brain code from `parts`. No DOM, no three.js, no wall clock.

API: `step()`, `setInput(id, {fwd, strafe, yaw, jump, targetId, attack, cancel, ability, on, ground})`, `drainEvents()`, `alpha = 0..1`, `unit(id)`, `enemiesOf`, `alliesOf`, `canSee(a, b)`, `los`, `check(unit, ability, target)` (returns a fail reason), `castTime`, `rangeOf`, `ability(unit, id)`, `setTalents` (preparation only), `forfeit(team)`, `mirror(fn)`.

### 3.2 State

- **Fight:** phase `prep | fight | over`, time, fightTime, gatesOpen, gatesShut, winner, dampening, fury, `units` Map, `list`, `projectiles[]`, `zones[]`, `stats` (damage, healing, taken, interrupts, kills, control, casts). Delayed hits live in a private callback list and **cannot be serialised**.
- **Unit:** id, name, klass, team, control, pos/prev/view, yaw, vel, grounded, hp/hpMax, res/resMax, combo, targetId, cast, gcdStart/gcdEnd, cooldowns{}, auras[], stealth, dead, flags{stunned, rooted, feared, silenced, disarmed, immune, warded, cloaked, incapacitated, locked}, speed, motion (charge or leap), talents, queue/quick, dr{}, log[]. With `net:true` also claims, epoch, driven, bank, ack, fix, past, sees.

### 3.3 Rules that already exist

| Wish | Already in the sim |
|---|---|
| Class select | 5 classes: orc-warrior, orc-shaman, undead-rogue, gnome-mage, human-paladin. 23 abilities each + shared "Break Free". 3 talent trees, 2 ready builds each |
| Combos | rogue combo points and finishers, shaman storm charges, mage freeze-then-shatter, paladin follow-ups. Synergy table `abilities:2745` |
| Interrupts | kick any cast, school lockout, cast cancel, bots fake casts |
| Crowd control | diminishing returns full, half, immune, 15 s reset |
| Anti one-shot | a hit is capped at 30 % health, a shield at 25 % |
| Dampening | healing falls 1.3 % per second from 30 s |
| Sudden death | fury (more damage) from 90 s, arena burn from 130 s, no stealth after 90 s |
| Team size | health x1 in 1v1, x1.18 in 2v2, x1.33 in 3v3 (free-for-all gets x1, probably too low) |
| Responsive input | 0.4 s ability buffer, separate ones for normal abilities and those off the global cooldown |

Bots against bots, 1v1, hard, 120 matches: win rate warrior 48 %, shaman 52 %, rogue 38 %, mage 52 %, paladin 58 %; median 68 s, p10 51 s, p90 90 s (*measured*). A best of 3 or 5 fits the 2-6 minute target.

### 3.4 Events (drive views, VFX, HUD, audio)

countdown, gates, castStart, castStop, castRelease, swing, charge, leap, damage, heal, absorb, miss, dodge, parry, block, reflect, swallow, intercept, interrupt, dispel, knockback, auraOn, auraOff, auraStack, stealthOn, stealthOff, zoneOn, zoneOff, projectile, projectileHit, blink, jump, land, burst, refill, warn, fail, death (with recap), matchEnd (with stats). About 13 per second in 3v3 (*measured*). A host that sends events and unit fields gets every effect for free.

### 3.5 Arenas

`world.js` holds one module-level *current arena* (`f = setArena(id)`, throws `Ukjent arena: `). Both arenas: ellipse 30 x 36 m, gates at z = ±36, start rooms at z = ±42. Collision and line of sight are analytic, no mesh queries.

| Id | Name | Pillars (x, z, radius) | Stone ring in the centre, a ready-made hill marker |
|---|---|---|---|
| `stottannringen` | The Tusk Ring | (±12.5, ±14, 3), symmetric | 7.5-10.5 m |
| `lovegarden` | Lion Court | two at (∓12, ∓17, 2.2), two statues at (9, -7) and (-9, 7), radius 3.5 | 4.6-5.6 m |

### 3.6 Bots

Brain `ca(sim, unit, rng)` at `parts:2545`, five levels (`lett`, `normal`, `vanskelig`, `mester`, `gladiator`; tables at `parts:304` and `parts:400`). It reacts with human delays, focuses together, uses pillars, saves cooldowns, fakes casts. It only uses `setInput`, like a person.

### 3.7 What assumes two teams, and the edits that fixed it

Applied to a scratch copy; 6 classes free-for-all then finished in 3 of 3 seeds, 74-101 s, 5 deaths each (*measured*).

| Where | Anchor | Edit |
|---|---|---|
| `main:6699` | `let i = gi.startRooms[r],` | only rooms 0 and 1 exist, crashes for a third team. Give spawn points per mode |
| `main:6704` | ``let f = (r === 0 ? `r` : `b`)`` | ids are `r1..`/`b1..`. Use one letter per team |
| `main:6705` | `p = (c - (n.length - 1) / 2) * 2.6 * -a,` | add the spawn point's x |
| `main:6756` | ``area: `room`,`` | start in `arena` when there are no gates |
| `main:6498` | `function p6({` | add a `mode` option |
| `main:8949` | `let e = [0, 1].map(` | win check for N teams or by score |
| `parts:2449` | `(n = [0, 1].map(() => ({` | the bots' shared team plan. Without this edit any third team crashes the brain |

Not needed to run, but still two-sided: `forfeit`, HUD pips `oe = [0, 1]` (`main:10254`), character team paint `mirror()` (`characters:3481`), prep rooms and gates.

King of the hill test (respawn after 5 s by resetting the unit, one point per second when alone within 7.5 m): stable for 7 minutes and about 220 respawns, but nobody scored more than 28 of 60. Reasons: bots have no objective, and dampening, fury and burn keep running, so somebody dies every two seconds. The mode needs: dampening and sudden death off, a real `revive()`, contested scoring that still progresses, and an objective for the brain.

Missing for online: brains are only created at construction, so a leaver cannot become a bot. Add `setControl(id, 'bot' | 'remote')`.

## 4. The client layer

| Where | Anchor | Role and reuse |
|---|---|---|
| `main:1000` | `async function ug(e, { quality: n =` | **engine**: renderer, scene, camera, sun, passes, `render`, `flash`, `shake`, `light`, `setQuality`, `addFigure` (max 12 contact shadows). Keep |
| `main:899` | `var ig = {` | quality presets `lav`, `middels`, `hoy`, `ultra`. Add a phone preset here |
| `main:1291` | ``et(`skygger`, () => b.render())`` | pass list, see section 8 |
| `main:2827` | `async function a0(e, t = li) {` | **arena loader**: `heightAt`, `setActors`, `fadePillars`, `openGates`, `closeGates`, `update`, `dispose`. Keep |
| `main:2884` | `async function c0(e, { dir: t }) {` | builds The Tusk Ring. Lion Court is `lovegarden:865` |
| `main:1819` | `function i_(e, {` | instanced grass (`main:2176` trees, `main:2223` waterfalls, `main:2544` birds, dust, flames) |
| `characters:3277` | `async function ed(e, {` | **load a character** (`loadCharacter`): `update(dt, unit, alpha)`, `onEvent`, `play`, `emote`, `setLook`, `setStealth`, `socket(name)`, `dispose`. Keep |
| `characters:475` | `li = class {` | CPU animator over `clips.bin`, 42 bones, blending and layers |
| `vfx:19684` | `function Sj(e, {` | `createVfx`: `onEvent(e, sim)`, `update(dt, sim)`, `settle`, `dispose`. Pools of 640 puffs, 5200 strips, 160 debris. Keep |
| `main:10155` | `function gx(` | **HUD**: `update(dt, camera)`, `onEvent(e)`, `destroy()`. Desktop only |
| `main:4614` | `function _2({ root: e` | action bar, 24 slots, reacts to `pointerdown`, so taps work |
| `main:4335` | `function gy({` | unit frame. Also: cast bar `main:4078`, combat text `main:5176`, nameplates `main:5550`, minimap `main:5846`, death recap `main:9052`, results `main:9677` |
| `main:11287` | `function p7(e, n, { arena: r } = {}) {` | **camera**: orbit yaw/pitch/distance, pillar fade, collision, `watchNext` (`main:11354`) for spectators. Keep |
| `main:11919` | `function f9(e, t, n, { canvas: r` | **controls**: keyboard, mouse, wheel, pinch, gamepad, targeting, ground aiming. `actions.use(slot or id)`, `target`, `nextTarget`, `cancel`. Keep, add touch |
| `main:11644` | `function h7(e, t, n, r) {` | mouse look with pointer lock |
| `audio:1634` | `function tt({` | `createAudio`: `unlock`, `music(state)`, `onEvent(e, sim)`, `update(pos, yaw)`, `setArena`. Keep |
| `main:3261` | `function pv(e, {` | main menu. Replace with the shared stage |
| `main:9292` | `arena-klipp` | clip recorder and share buttons. Delete |
| `main:12597` | `function tS(` | old WebSocket client, chat `main:12690`, matchmaking `main:13235`. Delete |

- **Create / move / remove a figure:** `g9` calls `loadCharacter` per unit, adds `view.root` to the scene and registers `engine.addFigure`. Each frame `view.update(dt, unit, alpha)` reads `unit.pos/prev/view/yaw/cast/flags`. Removal is `view.dispose()`. A view never needs the sim, only an object with those fields, so late joiners and replays can feed it directly.
- **Handy for new code:** `engine.flash/light/shake`, the VFX director (events in, effects out), `heightAt(x, z)`, the ground reticle `main:11754`, damage text, minimap.
- **Randomness:** the sim is fully seeded. VFX, audio and ambience use `Math.random`, which is fine because they are cosmetic.
- **Saves (all localStorage):** settings `tuskgard.innstillinger.v1`, profile, feats and history `tuskgard.profil.v1`, name `tuskgard.navn`, plus `tuskgard.sprak`, `tuskgard.kampkveld`, `tuskgard.webgl`. Move settings and stats to `game.storage`, drop the rest.
- **UI scale:** `parts:91` `function it(` designs for 1920 x 1080. By its formula a 52 px slot becomes 12 px on a 390 x 780 phone and 22 px in landscape. The phone needs its own layout, not a smaller scale.

## 5. The original netcode (what already works)

**Client to server** every 2 ticks when moving, every 15 when idle, at once on a press:
`{t:'i', k:lastTick, c:[[n,x,y,z,yaw,fwd,strafe,epoch]...], g:[targetId,seq], b:1 attack, x:1 cancel, a:ability, on, at:[x,z], o:pingStamp}`.

**Server to client** per tick: `{k, u:{id:{changed fields}}, g:{phase, times, gates, dampening, fury, winner}, z:zones, p:projectiles, e:events, f:[n,x,z] correction}`. Short field names are in `main:12859` (`lS = {`), flag order in `main:12847` (`var cS = [`), decoder `main:12878` (`function uS(`).

**How it feels right:** own movement runs locally and is confirmed by the server, which allows the distance a 7 m/s runner could have covered plus a small bank; larger claims are cut and answered with a correction. While charging, feared or knocked back the server drives (`driven`, `epoch`). Hits look up to 8 ticks (267 ms) back in time (`main:6445`). The mirror predicts the **global cooldown** and rolls it back on `fail`.

**What it does not predict:** the cast bar, swing and wind-up wait for a round trip. Add a predicted local `castStart` with the same rollback, otherwise casters feel late over a relay.

Mirror internals: apply own fields `place(e, t) {` `main:12999`, move others `function N(e) {` `main:13049`, play-out queue `function F(e) {` `main:13075`, send `function L() {` `main:13137`, input `main:13160`. It assumes **one ordered stream** and a real `me` unit (`main:12967`), and builds exactly 1v1 (`main:12965`).

Traffic with my reconstructed encoder, full JSON, one recipient (*measured*):

| Mode | Down | Per 15 Hz packet, average / p95 / max | Up | Own position error, average / worst | Corrections |
|---|---|---|---|---|---|
| 1v1, 100 ms one way | 4.4 KB/s | 300 / 834 / 2288 B | 1.06 KB/s, 14 messages/s | 0.62 / 3.6 m | 4 |
| 1v1, 233 ms | 4.6 KB/s | 311 / 850 / 2688 B | 1.10 KB/s, 14/s | 1.00 / 8.1 m | 48 |
| 2v2, 100 and 233 ms | 6.5, 7.6 KB/s | 441-519 / 1228-1391 / 4488 B | 0.4-0.5 KB/s, 7-8/s | 0.53, 1.30 m | 0, 4 |
| 3v3, 100 and 233 ms | 13.6, 12.3 KB/s | 842-932 / 2495-2704 / 7282 B | 0.5-0.6 KB/s, 7-8/s | 0.58, 0.82 m | 2, 20 |

One scripted player against bots; in 2v2 and 3v3 it died early, hence less upload. The error is measured against the live server position, so most of it is plain delay, not visible jumps. The one-way delay in ONVO is guest to relay to host.

## 6. Assets

### 6.1 Inventory

Sizes in this table are decimal MB (130.7 in total), section 6.3 uses MiB (124.6).

| Group | Files | MB | How loaded | Quality, reuse |
|---|---|---|---|---|
| Characters: 5 `rigged.glb`, 6 weapons, 3 emblems | 14 | 32.7 | GLTFLoader | Warrior and shaman look very good in the captured screenshot. 54-69k triangles, 54-81 joints, 3-4 textures of 2048², geometry uncompressed. Reusable through `loadCharacter` |
| `world/` The Tusk Ring | 42 | 31.0 | string fetch + GLTFLoader | Very good in the captured screenshot. Arena 503k + land 309k triangles, 4096² atlases, 8192x2048 sky |
| `world2/` Lion Court | 28 | 27.1 | same | Not seen on screen, only its textures. Arena 651k + land 184k triangles |
| Sound banks: 236 names, 875 clips, 52 loops | 6 | 10.4 | string fetch, offsets in `bank.json` | Ogg clips packed in banks, reusable. Not listened to |
| Music: menu, prep, 2 fights + battle layers, win, loss | 9 | 7.4 | string fetch | Opus 69-160 kb/s. Not listened to |
| VFX atlases | 6 | 7.4 | `new URL(...)`, breaks | 512² to 2048x3072 |
| UI: 175 icons 256² + 130 copies 64², portraits, minimaps, loading art, logo, Rubik font | 316 | 6.5 | attributes and inline styles | Good. Icons reusable |
| Animation: 301 clips, 13,283 frames | 4 | 4.6 | string fetch | One shared 42-bone rig, 57-62 clips per class. Not seen in motion |
| Code | 20 | 3.35 | modules | 0.80 MB zipped |

Look, from the captured screenshot: painterly fantasy, saturated orange clay floor, turquoise sky, tusked wooden palisade, red banners, dark HUD frames with gold edges.

The character files carry the generator tag `arena figurer`, both arenas `glTF-Transform`. I found no third-party licence notices in the code or in GLB metadata. `ui/talent/*.webp` is referenced (`panels:1627`, `panels:3434`) but **missing from the capture**, so talent scenes show nothing.

### 6.2 Memory

Uncompressed RGBA + mipmaps, computed: Tusk Ring 1134 MB, Lion Court 1061 MB, VFX 103 MB. After the moderate pass: 334 and 317 MB, VFX about 31 MB at 1024 px.
Cheapest phone win: the single place arena textures are decoded is `bare:179` `createImageBitmap(`. Adding `resizeWidth/resizeHeight` there halves every map on phones without shipping a second file. KTX2 would cut memory further; whether the captured bundle can load it was not checked.

### 6.3 Diet, from trial encodes (MiB; animation, data and code counted zipped after the diet)

| Group | Now | Moderate pass | All listed cuts | How (all cuts) |
|---|---|---|---|---|
| Arena textures | 37.2 | 14.5 | 8.5 | atlases 2048, sky 4096, heavy normal, ORM and light maps 1024, webp q74 |
| Arena GLBs | 17.0 | 6.4 | 4.3 | meshopt + simplify: arenas about 91k and 109k triangles, land 121k and 95k |
| Characters + weapons | 31.1 | 5.9 | 5.9 | 19-26k triangles, 1024² textures, weapons 512² |
| VFX textures | 7.1 | 0.8 | 0.8 | 1024 px |
| Icons | 5.4 | 1.0 | 1.0 | one 128 px atlas, 305 files become 1 |
| Other UI | 0.9 | 0.9 | 0.9 | new logo |
| Animation | 4.3 | 1.9 | 0.8 | 15 fps + delta + byte planes, needs a small decoder |
| Arena data (`height.bin`, `probes.bin`) | 1.2 | 0.9 | 0.9 | zip only |
| Sounds (ratio from a sample of 25-30 clips) | 9.9 | 5.3 | 3.7 | mono 32 kb/s, max 3 variants per name |
| Music | 7.1 | 3.7 | 2.9 | 56 kb/s, battle layer 32 |
| Code | 3.2 | 0.8 | 0.7 | one minified bundle |
| **Total** | **124.6** | **about 42** | **about 30, 29 zipped** | |

To pass below 25: drop one fight track (-0.8), characters to about 15k triangles with 512² secondary maps (-1.5), quantise `probes.bin` (-0.5), rock and gravel normals to 512² (-1 to -2). *These four are estimates.* The file count falls from 450 to about 125 (limit 256), mostly through the icon atlas.

Compared side by side as flat crops (wood, pillar, statue, wall): **4096 to 2048 is practically indistinguishable, 1024 is visibly softer** on wood grain and stone chips. So keep colour atlases at 2048 on desktop and use 1024 on phones only. The atlases have **black gutters** between islands: dilate the islands before resizing, otherwise dark seams appear in the smaller mips.

Still open: nobody has seen the simplified meshes on screen. Compare with the captured screenshot before accepting them. Quantised meshes should be safe: `bare` already keeps the node matrix as `userData.quant` (`bare:205`), skins take their inverse bind matrices from the GLB (`characters:3386`), and no loader reads raw position arrays.

## 7. What breaks in the ONVO sandbox

Checked in Chromium in a frame with ONVO's sandbox flags and CSP, unless marked (n) = checked in Node or (r) = read in the ONVO loader or the captured source. WebGPU object, WebGL2, blob workers, AudioWorklet from a blob, WebAssembly, OffscreenCanvas and `createImageBitmap` all **work**.

| # | Problem | Where | Fix |
|---|---|---|---|
| 1 | **No spell effects at all**: `new URL('/assets/..', import.meta.url)` throws from `blob:` and `about:srcdoc` (n) while the module is evaluated. The lazy loader (`main:13945`) catches it and the game goes on without effects | `vfx:195` `shapes: new URL(`, await at `vfx:19674` | plain string paths, load in an async `init` |
| 2 | **Models never load**: GLTFLoader fetches through a `Request`, not rewritten (r) | `bare:199` `.loadAsync(`, `characters:3239` `.loadAsync(n)` | `fetch('./assets/..')` string, then `parseAsync(buffer, '')` |
| 3 | **Audio, panels, VFX, Lion Court, characters never load**: backtick `import()` not rewritten (r) | 6 places: `main:2836`, `main:9440`, `main:10879`, `main:13940`, `main:13942`, `main:13943` | bundle with esbuild. ESM works untouched; IIFE needs fix 1 first |
| 4 | **Every icon and portrait is blank**: `src` set with `setAttribute` is not rewritten (r), and CSP blocks `url(/assets/..)` written into inline styles at runtime | helper `parts:37` `function C(e, t, ...n) {`, `et` at `parts:69`, paths `parts:6`, and `main:5852`, `main:9070`, `main:9140`, `main:9712`, `panels:2571`, `panels:2911`, `panels:3005`, `panels:3047`, `panels:3546`, `panels:3878` | cut the icon atlas into blob URLs at boot, one `icon(id)` lookup, set `img.src` as a property |
| 5 | **450 files, limit 256** | package | atlas + diet |
| 6 | localStorage and sessionStorage throw. All 14 uses sit inside `try`, so nothing crashes, but **settings, talents and progress are never saved** | `classes:726`, `classes:742`, `parts:5518`, `parts:6117`, `lang:8`, `main:3141` | shared storage shim, then `game.storage` |
| 7 | `history.replaceState` and fullscreen throw. Clipboard, `location.reload` and `window.open` were not tested properly, assume they fail | `main:13424`, `panels:1096`, `main:13608`, `main:13974`, `main:9791` | delete with the old UI. ONVO owns fullscreen and invites |
| 8 | `/api/` calls and WebSocket | `parts:6176`, `main:12606` | delete |
| 9 | Frame has no focus until clicked: 30 fps cap and automatic pause | `main:14388` `!document.hasFocus() ? 30`, `main:14227` | use ONVO's focus handler, never pause online |
| 10 | Pointer lock needs permission | `main:11681` | `"pointer_lock": true` in `onvo.json`, right-drag must keep working without it |
| 11 | `getGamepads()` may throw in a sandboxed frame (not tested) | `main:12284` | wrap in `try` |
| 12 | Language: Nordic browsers get Norwegian | `lang:8` | force `en` |
| 13 | HUD ignores the ONVO bar | `#ui { inset: 0 }` in `index.html` | apply viewport insets to the HUD root |
| 14 | `<html data-kamp="...">` turns on the old matchmaking | `index.html` | remove the attribute |
| 15 | Real-world logo: an X (Twitter) icon is embedded in the share-button CSS | `main-DLx5onHO.css` | delete with the clip recorder |

Do **not** use shared `gfx.js`, nor `createAssets` from shared `assets.js`: both import npm three 0.180, a second and older copy next to the captured r188. `createAssets2D` and `installStorageShim` are safe. The engine also relies on renderer internals (`main:1013` `_releaseProgram`), one more reason to keep the captured build.

## 8. Cost

Measured in software WebGL2, 3v3, Tusk Ring, preset `lav`, draws counted but not rasterised:

- **262-300 draw calls, 3.65-3.98 M triangles per frame**, 311 shader programs, 1.99 GB textures + render targets, 1,087 HUD elements.
- Visible geometry is 1.75 M triangles, drawn about twice (prepass, scene, shadows). Landscape 611k in 37 meshes, arena 506k in 28, grass 246k in 40, characters 54-69k each, gates 24k, debris 13k, weapons 4-8k each.
- Passes (`main:1291`-`1307`): shadows, normal + velocity prepass, half-resolution AO with 2 blurs, sun mask, ray-marched dust (not on `lav`), scene, TAA, effects, depth of field (menu only), bloom, final grade. Resolution adapts to GPU time; WebGL2 drops `hoy` and `ultra` to `middels` by itself.
- Start-up hotspot is shader compilation (**311 programs**). In software rendering the menu was ready after 110 s with the precompile step and 10 s without it, a running match after 132 s against 50 s (one run each on a busy machine, so read only the direction). Cut material variants and let the loading bar cover compilation.
- Simulation cost is negligible: 24-58 µs per 33 ms step, worst 3.2 ms.

Phone budget to design for (*a target, not a measurement*): 6 figures at 20k, arena 100k, land 60k, grass 40k or off, one shadow map of 1024-2048 refreshed every second frame, no AO, dust or bloom, no prepass when TAA is off. That lands near 0.5 M triangles per frame, about 8x less than today.

## 9. Recommended strategy

| Option | Verdict | Evidence |
|---|---|---|
| **Extract the sim, revive its authority/mirror, keep the client as edited copies** | **Do this** | Sim runs in Node unchanged; protocol works end to end in Node; one existing seam (`main:12402`); bundles today |
| Wrap the page and sync entities from outside | No | Blockers 1-5 need source edits anyway; hit validation, cooldowns and control effects would live in every client |
| Keep the renderer, write a new sim | No | Throws away 116 tuned abilities, line of sight, diminishing returns, five bot levels, lag compensation. The current sim costs almost nothing |
| Rebuild on npm three + shared `gfx.js` with the art | Not now | Materials, sky, AO, TAA and 19.7k lines of effects are node-shader code. Keep only as plan B for a phone-only renderer if the new preset misses its frame time |

## 10. Seams

```
src/sim/fight.js      p6 closure (33 declarations) + N teams, modes, revive(), setControl()   pure, Node-tested
src/sim/{abilities,classes,world,talents,brain}.js   cut from abilities, classes, world, parts   pure
src/net/protocol.js   encode / decode / keyframe / compact checkpoint (one file, both directions)
src/net/host.js       authority = createFight({net:true}); validates input; fills bots; late join
src/net/mirror.js     gS + N teams + spectator (me = null) + predicted cast bar
src/client/match.js   g9 copy, always called with makeSim: () => mirror
src/client/{engine,arena,characters,vfx,camera,controls,hud,audio}.js   edited copies
src/client/touch.js   new: stick, camera drag, target button, ability arc
src/main.js           mount(root, game), shared stage lobby, match flow
```

**One code path.** Solo, host and guest all render a mirror. The host also runs the authority and feeds its own mirror from memory:

```js
// authority, stepped by the shared net loop every 1/30 s, also in hidden tabs
unit.sees = m.k;
for (const c of m.c ?? []) if (c[7] === unit.epoch)
  unit.claims.push({ n: c[0], x: c[1], y: c[2], z: c[3], yaw: c[4], fwd: c[5], strafe: c[6] });
if (m.press) fight.setInput(unit.id, m.press);   // targetId, attack, cancel, ability, on, ground: check types first
fight.step();
outbox.add(encode(fight, tick, fight.drainEvents()));
// every client
match = await createMatch({ ...config, makeSim: () => mirror });
```

**Messages.** Free room limits: 15 movement and 20 events per second per player, 120 and 160 per room.

| Message | Channel | Rate | Size |
|---|---|---|---|
| Position claims, guest to host | `signal` | 15 Hz (12 with 8 players) | about 75 B |
| Press: ability, target, cancel, attack | `emit(…, host)` | on press | about 100 B (estimate) |
| Motion of all units, host to all | `signal` | 15 Hz | 56 / 106 / 158 B average for 1v1 / 2v2 / 3v3, max 178 B (*measured*) |
| Changed fields + events, host to all | `emit` | 10 Hz, skip empty | 3v3 average 270 B, p95 945 B, max 3.3 KB (*measured*) |
| Keyframe for a late joiner | `emit(…, seat)` | once | encoder with an empty memory. The 8 KB limit applies, see host change below |
| Death recap, final stats | `emit` | once | leave out of the batch |

- **First milestone:** send the original combined packet by `emit` at 15 Hz. It fits the budgets up to 3v3, but only just: the largest packet was 7.3 KB of the 8 KB limit, so split oversized ones. `gS` needs only the N-team patch. **Then** split motion off as in the table, which means replacing `N(e)` with interpolation and playing reliable batches at their tick. The split was size-tested, not played.
- The original packet is written per recipient (own `ep`, `sq`, `dv`, correction, hidden enemies). For a broadcast put those fields on every unit and let each mirror read its own.
- **Stealth is an information leak in a broadcast.** Leave stealthed units out of the motion frame, send their pose by private `emit` to allies about 5 times a second, and let a stealthed player send claims by `emit` to the host. The host still sees everything; accept that.
- **N-team mirror patch:** `r[0].klass` to `r.klass`, `r[0].talents` to `r.talents`, and build `teams` from `e.teams.map(...)` (`main:12956`, `main:12965`).
- **Host change:** every mirror holds the same unit shape. Build a new authority, copy unit fields, times, zones and projectiles from the local mirror, reset claims and epoch. Wind-ups in flight (< 0.5 s) are lost. The naive 3v3 checkpoint reached **10.5 KB, above the 8 KB limit** (*measured*): drop defaults, round numbers, shorten names.
- **Late join and leave:** fill seats with bots, a joiner takes over a bot at the next round, spectates until then (`watchNext`). A leaver turns into a bot through `setControl`.
- **Rematch:** the results screen already has the button; route it to the shared stage so the host starts the next seed.

**Order of work.** (1) sim + N teams + Node tests. (2) protocol + mirror in the fake room. (3) bundle, blockers 1-5, desktop match against bots inside the real sandbox. (4) diet and phone preset, compared by screenshot. (5) touch layer and phone HUD. (6) lobby, modes, spectating, host change. Steps 1-2 and 3-4 can run in parallel.

## 11. Gaps against the owner's wish

| Wish | State |
|---|---|
| 1v1, 2v2, 3v3 | sim ready, mirror needs the N-team patch |
| Free-for-all | sim proven with 7 edits; needs spawns, colours per player, HUD list instead of two rows |
| King of the hill | new rules, revive, bot objective, hill marker, score HUD |
| Class select, combos, interrupts, dampening, sudden death | present. Class select UI moves to the shared stage |
| Spectating | camera ready, mirror needs `me = null` |
| Rematch, bots | present offline, needs online flow and `setControl` |
| Phone | targeting, camera and movement by touch are new; HUD layout is new; 24 slots must become 6-8 large buttons + a second page |
| Two arenas | present. Same size, different pillar layout and therefore different line-of-sight play |
| Names | "World of Claudecraft" appears in `index.html`, `main:3494`, `main:9164`-`9179` and `ui/frames/logo.webp`. The page comment names an unrelated "World of ClaudeCraft MMO". Pick a new display title and logo. The code's own internal name is "Tuskgard" (not trademark-checked). Ability names are generic fantasy words; review the few that match a well-known game's spell list one to one (for example Polymorph, Ice Block, Counterspell, Vanish) |

## 12. Evidence and open questions

Run with Node 24 on scratch copies: sim closure extraction; determinism and timing in 1v1, 2v2, 3v3; 120-match balance run; authority + mirror at two latencies in three modes; message and checkpoint sizes over 12 seeds; free-for-all and king of the hill; GLB, texture and icon inventories; trial encodes and texture crops; esbuild bundle. Run in Chromium: sandbox probe under ONVO's CSP; draw, triangle and memory counts of the original in a 3v3.

**Not verified**

- Textures were compared as flat crops only. Simplified characters and arenas have not been rendered, neither has the original by me (the look is judged from the captured screenshot).
- No frame rate or memory on a real GPU or phone, and whether WebGPU gets an adapter inside the frame (only that `navigator.gpu` exists).
- Preset `middels` and above, and Lion Court, were not profiled in the browser.
- The mirror's handling of `matchEnd` was not reached in my harness. The split motion/reliable transport and host change are designs, not tests.
- The shared `net.js` and `interp.js` did not exist while this was written. Names in section 10 describe roles, not their API.
- Audio was inspected by format and size only, never listened to. Animations and Lion Court were never seen on screen.
- The captured package was not mounted in the real ONVO player. Section 7 combines a sandbox probe with code reading.
