# League of Football: code map for the online build

Source (read-only): `S/ref/games/games/league-of-football/` (64 files, 45 MB, readable ES modules, no build step).
Anchors look like `main.js:3938 stepBallPhysics` = file in `src/`, line, symbol to search for.
Labels: **[ran]** = I executed it in Node and saw the result. **[browser]** = seen in Chromium through the test kit. **[read]** = read in the code. **[est]** = estimate.
The shared library was still being written (no `net.js`, `interp.js` or `pack.js` on disk), so section 12 names roles, not its API. GPU time is not measured anywhere.

## 1. Recommendation in short

**Keep the renderer, the assets and the pure rule helpers. Write a new headless match simulation. Draw every mode (solo, host, guest) through the game's own network-view renderer.**

- The game is already split in two. `main.js:7115 tick` is an offline match for one human. `main.js:6335 stepMultiplayerMatch` draws a match it is told about: a small view object with 6 players, the ball, score, clock and events. Its server (`rules.js`) was not captured, so we write that part.
- The rules it needs are pure modules shared with that lost server (movement, ball, keeper, clash, ultimates, bot brain). A throwaway sim (79 dense lines) on top of the unmodified modules plays full 1v1, 2v2 and 3v3 bot matches in Node at 0.05 to 0.08 ms per 60 Hz tick and is deterministic per seed. **[ran]**
- The offline `tick` is the wrong base: meters exist once (for "the human"), contacts read the posed 3D skeleton, resets use `setTimeout`, VFX, toasts and rules share the same lines, and blue is special-cased everywhere.
- Drop the splat (31.6 MB data + 7.1 MB code). Baked to one 4096x865 strip it is **650 KB** and keeps the painted look. **[ran]**, its use in 3D is untested. Expected total: about 6 MB instead of 45 MB.

Rejected: *wrap and sync the offline game* (one-human singletons, see section 4). *Lift the sim out of `main.js` as it is* (about 2,100 lines with rules and effects interleaved; use them as the reference for numbers). *Rebuild using only the art* (throws away tuned helpers and a finished view renderer).

## 2. What the original really is

- "3v3" means **2 outfielders + 1 AI goalkeeper per team** (`main.js:718 ROSTER_DEFS`: blue_9, blue_10, blue_1, rival_7, rival_4, rival_1). For real 3v3 we need 3 outfielders + AI keeper = 8 avatars.
- Pitch 38 x 52 m, blue attacks -Z (north), rival attacks +Z. Goal 6.4 x 2.45 m. `stadium.js:14 PITCH_CONFIG`.
- 180 s, first to 5, draws allowed, 6 s full time, then automatic rematch (`main.js:7168`). No golden goal, MVP, assists or replay.
- 3 heroes (`characters.js:71 PLAYABLE_CHARACTERS`): KIRA (ice), NOVA (void), ZANE (volt). Each has 2 skills [F] [R] and 1 ultimate.
- Look: painted night colosseum, brass and cyan HUD, behind-the-back camera. Suggestion: behind-the-back for players, broadcast for spectators and replays.

## 3. File map and verdict

| File in `src/` | Lines | What | Verdict |
|---|---|---|---|
| `physicsControls.js` | 1019 | bounds, dash sweep, ball borders, spin, Magnus, bounce, player separation, jump, knockback | **sim, use as is** |
| `fifaControls.js` | 970 | movement integrators, ball acquire and carry, shot, loft, header and pass plans, input buffer | **sim, use** (two north-only helpers, section 13) |
| `goalkeeperAI.js` | 909 | keeper state machine, swept glove contact, headless gloves | **sim, use as is** |
| `ultAndClash.js` | 411 | ultimate and skill plans, 50/50 clash | **sim, use**, retune numbers |
| `teamAI.js` | 206 | outfield decisions, asymmetric | **sim, use the rival half, mirrored** |
| `characters.js` | 430 | hero data, XP, tutorial steps | use the data, drop storage and XP gates |
| `snapshotBuffer.js` | 96 | interpolation buffer with adaptive delay | use, or shared `interp.js` |
| `ownPrediction.js` | 129 | own-player prediction with smooth correction | keep the idea, replace its movement model |
| `multiplayerClient.js` | 430 | client of the lost server | **drop**, keep its surface (section 11) |
| `main.js` | 8890 | everything else | **split** (table below) |
| `skinnedSomaRig.js` | 1659 | hero GLB driven by a 77-joint pose, overlays, ring, badge, outline | **view, use as is** |
| `humanoidMotionBlender.js` | 839 | 19 baked clips, gait blending, actions | **view, use as is** |
| `somaActions.js` / `strikerRig.js` | 237 / 280 | authored pose steps / procedural stand-in body | optional / drop |
| `stadium.js` | 1516 | pitch, goals with net ripple, barrier, sky, floodlights | **view, use**, new backdrop |
| `toonShader.js`, `painterlyTextures.js`, `arcaneLighting.js` | 812, 408, 401 | materials, kit recolouring, light shafts | **view, use as is** |
| `fluxVfx.js` | 3164 | pooled shader effects | **view, use**, more ribbon slots |
| `atlasSplatBackdrop.js` | 203 | splat in a second canvas and WebGL context | **drop** |
| `audio.js` / `music.js` | 413 / 199 | sample player / menu and match loops, goal sting | use, or shared `audio.js` with these files |
| `keybinds.js` | 227 | rebinding | optional |

What to take out of `main.js`:

| Lines | Content | Goes to |
|---|---|---|
| `main.js:275-428` | ball mesh, shadow disc, drop ring, `ball` object | view/ball |
| `main.js:467-667` | jump, landing, kick, goal effect helpers | view/effects |
| `main.js:669-689` | goal post capsules and net boxes | sim/ball, as plain numbers |
| `main.js:803-867` | avatar creation; `main.js:1029 loadHeroGltf`, `main.js:1042 mountSkinnedHeroOnAvatar` | view/avatars |
| `main.js:1713-1910` | `CAMERA_MODES`, `chaseCam`, camera-relative steering | view/camera |
| `main.js:2121-3402` | kick, shot, pass, loft, header, slide, jump, skill and ultimate actions | reference for sim/actions |
| `main.js:3734 updatePossessionAndDribble`, `main.js:3938 stepBallPhysics` | possession, steals, ball flight, contacts, goals | reference for sim/ball |
| `main.js:4610 BOT_LEVELS`, `main.js:4640 updateTeamAI` | bot tuning and bot actions | reference for sim/bots |
| `main.js:4951-5253` | input buffer, hold to charge, tap or hold pass | view/input |
| `main.js:6053-6254` | touch stick and buttons | shared `input.js`, keep the layout |
| `main.js:6335-6944` | **`stepMultiplayerMatch`, the view renderer** | view/matchView, the heart |
| `main.js:6955 updateContinuousVfx` | trails, wakes, ball comet | view/effects |
| `main.js:8098 render` | camera, HUD numbers, final draw | view/frame |
| `main.js:7115-8020`, `main.js:1296-1423` | offline tick, picker, tutorial | not carried over |

## 4. State model: where everything lives

- **Avatars**: `roster[]` + `rosterById`, built once at module load, never removed (visibility toggles only, no dispose path). Pool 8 and re-assign them.
- **Position has three owners**: `entry.char.object.position` (scene), `char.controller.x/y/headingAngle` (animation space), `entry.gkState.x/z` (keepers). The live path does it right: write the scene object, zero the controller before and after `update()`.
- **Facing**: `rotation.y = atan2(-fz, fx)`. The model looks along +X at 0.
- **Ball**: `main.js:411 ball` (position, velocity, angularVel, possessionLockTimer, lastTouchId, pendingReceiverId, fluxTimer, ultTag).
- **Everything else**: `main.js:872 state`, one object with 117 fields: score, clock, carrierId, activeId, camera, and **meters that exist only once**: energy, ultCharge, skill1Cd, skill2Cd, shielding, jumpArc*, overdriveTimer, skillShotArmed, localSingularity. Bots use separate `npcEnergy` and `npcBoost*`. In the sim every player gets all of them.
- The HUD reads `state`. The view renderer copies `v.p[own]` into `state`, so the HUD follows without changes.

## 5. Boot, loop, time

1. `index.html` = inline CSS (64 KB), import map, HUD markup (lines 2061-2324), `src/main.js`. All 104 ids that `main.js` looks up exist. **[ran]**
2. Module evaluation does the work: `main.js:87 mpClient`, `main.js:124 renderer`, `main.js:256 stadium`, `main.js:257 fluxVfx`, roster, UI, listeners. There is no init function, so wrap it in `mount(root, game)`.
3. Clips load, heroes load (`main.js:1029 loadHeroGltf`), then the picker or `main.js:1577 skipToMatch`.
4. Loop: `main.js:8581 setAnimationLoop`. Variable step, `dt` capped at 0.1 s, returns when `document.hidden`. Steering and ball run in substeps of at most 1/120 s. A hit-stop of 45 ms returns early from `tick` and therefore freezes the rules.
5. Live branch: `main.js:7150 stepMultiplayerMatch` replaces the offline rules.

## 6. Characters

- **Create**: `new HumanoidMotionCharacter({rig:'soma'})`, `await load()`, parse the hero GLB, `SkeletonUtils.clone(gltf.scene)`, `new SkinnedSomaCharacter(clone, {kitVariant, ringColor, badgeLabel})`. Works in Node with a stub canvas, 22 bones matched. **[ran]**
- **Per frame**: set position and rotation; `setLocomotionVelocity(speed, lateral, keeperIdle)`; `playAction(clip, {duration, blendIn, blendOut, hold})`; `char.update(dt)`; `rig.setAuthoredOverlay({...})`; `rig.setPose(controller.pose)`.
- **Clips** (`soma_clips_v22.json`): idle, walk, run, sprint, strafe_left, strafe_right, kick_power, kick_pass, kick_loft, slide_tackle, jump_header, knockdown_fall, knockdown_recover, ult_blast, gk_ready, gk_dive_left, gk_dive_right, gk_catch, gk_throw. No celebration or emote clip: author them as pose steps for `perform()` (`somaActions.js` shows how) or as extra clips in the same JSON.
- **Keepers** are drawn from overlay values (dive roll, shuffle, reach, cradle) on top of the idle clip, not from the dive clips.
- **Kits**: `team_blue` and `team_rival` (`painterlyTextures.js:144`) repaint the whole hero in one hue. That is why the screenshot shows a flat blue silhouette. `hero_native` keeps the art, and the live path already mounts it with a team-coloured ring (`main.js:6502`). Use native + team ring, outline and nameplate, tint at most the kit accents.
- **Name tags** exist but are forced off (`main.js:8271 badgeSprite.visible = false`). Turn them on.
- Reusable elsewhere: clip pack + blender + rig drive any 24-bone hero of this kind.

## 7. Ball, bots, keeper

- **Free ball**: gravity 7.2, turf bounce with spin, posts as capsules, nets as swept boxes, 45-degree corner banks (`physicsControls.js:438 clampBallToPlayablePitch`), Magnus curve (`physicsControls.js:545 stepBallSpinAndMagnus`).
- **Owned ball**: acquire within 1.22 m (`fifaControls.js:500 canAcquireBallByTouch`), then glued ahead of the boot (`fifaControls.js:527 stepGravitationalOwnedBall`). Lost by front poke (0.58 m), lunge (1.08 m), kick, stun. Grace 0.85 s after a win.
- **Skeleton contacts** in `stepBallPhysics` (feet, shins, hips to neck) must become capsules in the sim. The PoC uses a 0.44 m body cylinder, the original's own pushout distance.
- **Keeper**: `goalkeeperAI.js:293 stepGoalkeeperIntent`, then `goalkeeperAI.js:645 resolveGoalkeeperContact` with `goalkeeperAI.js:840 synthesizeTestGlovesFromRig`. No skeleton needed, saves, catches, parries and throws work headless. **[ran]**
- **Bots**: `teamAI.js:10 computeOutfieldDecisions` returns target, speed, intent, action every 0.1 s. Blue bots support, defend and chase loose balls but never dribble or shoot, because control jumps to the human. For both sides use the rival half: flip Z and team labels, mark opponents `active`, flip the result back. Then turn decisions into the same input struct people send.
- Bots hardly pass: 0 to 0.5 passes per match in the PoC, because the brain shoots whenever it is within 16.5 m. Needs a real pass and cross decision.
- `updateTeamAI` tests `dec.role === 'chase_ball'` but decisions carry `intent`, so bots only sprint with the ball.

## 8. Input, camera, HUD, audio, saves, randomness

- **Input**: `keys` set + `main.js:4953 inputBuffer` (180 ms). Shoot = hold up to 1 s, pass = tap, hold = shield or chase, plus loft, slide, jump, F, R, ultimate. Touch: stick and two skill buttons, plus shoot, aim, pass, boost, jump, ultimate.
- **Camera**: `main.js:1764 chaseCam` is self-contained (`update(dt, {focus, yaw, hipsY, sprinting, ballPos})`). Rival seats start with the yaw flipped, so everybody attacks "forward".
- **HUD**: DOM over the canvas, brass and cyan art from 4 webp files, `position: fixed`, 28 uses of `env(safe-area-inset-*)`. Good base for the ONVO HUD. No web fonts, no external URLs.
- **Audio**: WebAudio, `fetch(string)`. 9 effects, 3 music files, nothing spatial. Cooldowns are global (kick 150 ms, tackle 350 ms), so with 8 players some kicks are silent. Make them per emitter.
- **Saves** (localStorage): `lof_player_xp_v1`, `lof_tutorial_done`, `gf_tutorial_done`, `lof_keybinds_v1`, `gf.bots.level`, `gf.music.volume`.
- **Randomness in rules**: only `main.js:2314` (shield roll), `main.js:4628` (bot aim), `main.js:4878` (tackle chance). The rest is cosmetic.
- **Timers in rules**: `main.js:4536`, `main.js:4553`, `main.js:4575` (`setTimeout` after goals). Use sim time.

## 9. Assets

| File in `assets/` | Size | What | Loaded by | Verdict |
|---|---|---|---|---|
| `atlas_stadium_v30_hq.spz` | 31.6 MB | 1,863,912 splats, no SH | Spark, second WebGL context | bake at build time, do not ship |
| `colosseum_pano_v59.webp` | 432 KB | 2560x896 painted colosseum | TextureLoader | fallback, stretched sideways |
| `hero_kira.glb`, `hero_nova.glb`, `hero_zane.glb` | 0.6 MB each | 6,400 tris, 24 bones, one 1024 JPEG, no clips | GLTFLoader | keep, good quality |
| `soma_clips_v22.json` | 117 KB | 19 clips, 23 joints | fetch(string) | keep, reusable |
| `poster_kira.jpg`, `poster_nova.jpg`, `poster_zane.jpg` | 71-89 KB | 544x816 hero art | `<img>` | keep, hero select |
| `loading_cover.jpg` | 157 KB | 1280x727 | CSS | keep for loading |
| `hud_scoreboard.webp`, `hud_player_plate.webp`, `hud_hex_socket.webp`, `hud_ult_medallion.webp` | 81 KB total | HUD frames with alpha | CSS | keep |
| `turf_albedo_v30.webp`, `turf_normal_v30.webp` | 143 KB total | 768 and 384 px | TextureLoader | keep |
| `music/` 3 files | 1.39 MB | 45 s menu loop, 40 s match loop, 6 s sting | fetch(string) | keep |
| `sfx/` 9 files | 238 KB | kicks, tackle, jump, cheer, crowd | fetch(string) | keep; whistle, net, countdown and UI sounds are missing |
| `vendor/mindblown/spark-2.1.0/` | 7.1 MB | splat renderer + own three copy | dynamic import | drop |

All other files in `assets/` together are **4.61 MB**. Copy them at build time with `library('league-of-football/assets/...')`, not into `src` or `art`. Only the baked strip is ours and belongs in `art/`.
Credit the original publisher mindblown (https://mindblown.ai) in `art/CREDITS.md`. The captured `vendor/motionbricks` copy contains no licence text, so list it there as found.

**Replacing the splat.** `S/work/league-of-football/bake-splat.mjs` decodes the SPZ in plain Node and renders an equirect strip (azimuth 360, elevation -14 to +62 degrees) from the pitch centre: 4096x865, 27 s, 650 KB webp at q82. **[ran]** Preview: `splat-bake-preview.jpg` in the same folder.
- Architecture, crowd tiers, floodlights and city are crisp and in proportion. The shipped panorama looks stretched and blurry behind the goal (`original-no-splat.jpg` in the same folder, a real frame **[browser]**).
- The band below the lower tier and patches around the corners and behind the goals are dirty (the same floaters as in the original screenshot). Cover them: the barrier and corner pylons already stand there, add a simple lower stand with instanced crowd, or paint over the strip.
- Do not cut the splats wider than the default box. With a 30 x 37 m box the stands disappear. **[ran]**
- The stands start right behind the barrier, about 22 m from the centre, and the camera moves up to 26 m, so a plain cylinder will swim. The baker has the distance of every splat: also write a depth strip and displace a grid with it. Untested.

## 10. What breaks in the ONVO sandbox, and the fix

I loaded the game through ONVO's real packaging code (`S/onvo-pin/packages/onvo/player/html.js`) in an opaque iframe with its CSP and fixed one failure at a time. **[browser]** This is the real order:

| # | What happens | Where | Fix |
|---|---|---|---|
| 1 | Nothing starts: the import map targets are not mapped, the CSP blocks `three` | `index.html:11` | bundle with esbuild (whole game: 1.12 MB minified, 323 KB gzip, no eval, Function, Worker or wasm in it) |
| 2 | **Stuck on the loading screen**: `TypeError: Failed to construct 'URL'`. In a bundle `import.meta.url` is a blob URL | `vendor/motionbricks/index.mjs` lines 2270 and 2278, runs at import | delete the worker URL lines, the worker is never used |
| 3 | **Stuck on the loading screen**: `SecurityError` from `localStorage`. The default parameter is evaluated outside the `try` | `characters.js:50` called at `main.js:914`; same pattern in `characters.js:61` and the tutorial helpers | pass the storage in, use `game.storage` |
| 4 | Boots, but **heroes are stand-in bodies**: three's FileLoader calls `new Request(url)`, ONVO maps only string `fetch` | `main.js:1029 loadHeroGltf` | `fetch('./assets/x.glb')`, then `parseAsync` (shared `assets.js`) |
| 5 | **Broken posters in hero select**: `<img src>` written with `innerHTML` is not mapped | `main.js:1648` | create the element and set `.src` |

After fixes 1 to 4 the captured game reports "Ready" in the sandbox, with only the posters broken. `build-steps.mjs` makes exactly these patches, so the team can have the offline original inside ONVO as a visual baseline in minutes.

Not fatal at boot, still to fix:

| What | Where | Fix |
|---|---|---|
| Splat: dynamic import of `/vendor/...`, workers, wasm, second WebGL context. Fails silently, the panorama stays | `atlasSplatBackdrop.js:12` | drop |
| The match freezes when the host's tab is hidden | `main.js:8581 setAnimationLoop` | the sim runs in the shared `net.js` loop, not in the frame loop |
| Room link, team link, clipboard invite, `window.mindblown` | `main.js:81-109`, `main.js:1527 copyInviteLink` | `game.openRoom()` |
| `env(safe-area-inset-*)` does not know ONVO's top bar, the scoreboard would sit under it | `index.html:135` | CSS variables from `viewport.insets` |
| Pointer lock needs the manifest flag, its rejected promise is not caught | `main.js:5837` | drop first person, or set `pointer_lock` |
| `style.backgroundImage` with an asset path set at runtime would not be mapped (not used today) | - | keep asset URLs in the stylesheet |

Works unchanged: `TextureLoader` by relative URL (it sets `img.src`), CSS images, string `fetch` for the clips **[browser]**; string `fetch` for audio, WebAudio and the file count **[read]**.

**three.js version**: the game ships r168, the shared packages have r180. All 20 shader hooks still find their anchors in r180, and stadium and heroes construct with the same draw counts. **[ran]** So use the shared three, one copy only. GLSL compilation on r180 is not verified.

## 11. The lost protocol = our contract

**View** (host to all), read by `stepMultiplayerMatch`:
`t` tick, `me` seat, `tm` own team, `sc` [blue, rival], `clk` seconds left, `ko` kickoff timer, `ft` full-time timer, `ftw` winner,
`p[]` = id, `h` hero, x y z, vx vz, fx fz, `ac` action clip, `fl` boost, `od` overdrive, `inj` down, `frz` slowed, `en` energy, `ul` ultimate, `s` seat, `nm` name, `hm` human, keepers also `gk` state, `gkd` signed dive, `gkr` recover,
`b` = [x, y, z, vx, vy, vz, ownerId, -, fluxTimer], `ev[]` = {evId, type, x y z, dx dz, h, tm, s, c, flux} with types kick, shoot, loft, pass, steal, header, slide, save, clash, ult, ult_boom, goal.

**Input** (seat to host): `mx mz` world direction, `flux`, `shield`, `chase`, `jump`, `act` + `actSeq` + `charge` + `power` + `aim ax az`, `ult` + `ultSeq`.

**Client surface** the renderer uses: `connected`, `latestView`, `latestDone`, `seat`, `team`, `humanCount`, `lastTickTimeMs`, `lastProcessedEvId`, `snapBuf`, `sendInput()`, `queueAction()`, `queueJump()`, `queueUltimate()`, `queueRematch()`, `getSeatUsername()`, `getLocalUserName()`. Implement it once on top of `net.js`.

Missing in it, to add: skill 1 and 2 (`main.js:2762`: live skills only played a local effect, the server never knew), match phase, golden goal, scorer and assist, per-player stats, skill cooldowns, knockdown timer, ball spin.

**Budgets**: the original sent inputs every 45 ms and views at 20 Hz. ONVO allows 15 per second per player and 120 per room. At 15 Hz six people use 90. An 8-avatar view is 1,673 bytes as plain JSON (limit 2,048) **[ran]**, about 140 bytes packed **[est]**. Pack it, send names and heroes only on change, and repeat the last events in every frame: `evId` already removes duplicates. Change `snapshotBuffer.js:6 TICK_MS` to match, with at least 100 ms delay at 15 Hz.

## 12. The seams

```
people, bots -> input struct -> sim/match.step (host or solo, 60 Hz fixed) -> view + events
     net.js packs at 15 Hz -> link adapter (section 11 surface) -> view/matchView (stepMultiplayerMatch) -> stadium, avatars, VFX, HUD
```

- `src/sim/` never imports three, the DOM, `Math.random` or timers. `PITCH_CONFIG` needs its own constants file, `stadium.js` pulls in three.
- Sim interface: `createMatch({perTeam, seats, seed, level})`, `setInput(id, input)`, `step(match)`, `view(match)`, `checkpoint(match)`, `restore(data)`.
- **One movement function.** `ownPrediction.js:13 predictedSpeed` uses 6.4 and 9.6 m/s, `fifaControls.js:15 FIFA_CONTROL_CONFIG` 5.6 and 10.8 with a different integrator. Write one `stepPlayer(p, input, dt)`, used by host, bots and the local predictor. With different models your own avatar rubber-bands.
- **One ball timeline.** Today others are drawn 60 to 300 ms in the past and the ball from the newest view, extrapolated in a straight line for 60 ms and smoothed (`main.js:6679-6760`). Ball and feet disagree and bounces round off. `snapshotBuffer.js:74 ballAt` exists but is never called. Use it for balls away from you; while you carry it or just kicked it, run the sim's own ball step locally and blend into the host's path.
- **Kick feel**: play clip, effect and sound on press, release the predicted ball at once, let the host's event (same action number) confirm it silently.
- **Effects**: the `v.ev` loop (`main.js:6787-6907`) is the only place that turns events into VFX, sound and toasts. New abilities = new event type + one branch.
- **Ribbons**: `fluxVfx.js:650 FluxVfxManager` has 10 slots: ball 2, own player 5, all others 3. Add one per avatar.
- **Goal replay** needs no network: keep the last 8 s of views per client and feed them through matchView with a cinematic camera.
- **Checkpoint** (8 KB): phase, clock, score, seat to team and hero, stats, player and ball state. About 1 KB.
- **Late join**: take over a bot of the smaller team. `avatarIdOfSeat` already follows a seat to a new avatar.

## 13. Traps I measured

| Trap | Evidence | Rule for the sim |
|---|---|---|
| **An exactly mirrored kickoff is always won by the same side** | first possession 40 of 40 for blue; 2v2 bots score 25 to 5 | one side owns the kickoff (coin toss, then the conceding side). With 0.4 m jitter it is 14.2 to 14.5 **[ran]** |
| **Dash skills barely move you** | a 16.5 m/s burst gains 0.5 m over plain running, 75% gone in 67 ms **[ran]**; `skillBoostTimer` is set and counted down but never used | a dash state of 0.2 s that bypasses the integrator (`physicsControls.js:247 stepSweptPlayerDash`) |
| **Ultimate always ready** | starts at 85, +6/s, +12/s dribbling: ready after 2.5 s, later every 6 to 17 s **[ran]** | start at 0, earn it by play, target 35 to 50 s |
| Skill 2 locked until level 2, XP boosts | `characters.js:82` | everything unlocked in matches |
| Blue-only rules | `main.js:2436 detonateUltimateBall`, `main.js:2046 setActivePlayer`, extra steal grace for blue | team-neutral code |
| North-only plans | `fifaControls.js:643 computeLoftedShotPlan` aimed at +Z ends at z=16, not in the goal **[ran]**; `fifaControls.js:843 computeDeterministicShotPlan` uses `northGoalZ` | mirror Z before and after |
| Far too many goals | 20 to 38 per 180 s between bots in the untuned PoC **[ran]** | tune keeper reach, shot power, shot distance |
| 1v1 on the full pitch | runs, but 38 x 52 m is long for two people | helpers take `pitch`; `stadium.js` reads the constant in 7 lines |
| Slide hit = 3.2 s on the ground | `fifaControls.js:687 evaluateAttackInjury`, black hole 2.6 s at `main.js:7250` | about 1.2 s online, getting hit must stay fun |

## 14. Cost

| Item | Draw calls | Triangles | Source |
|---|---|---|---|
| **Original match, 6 avatars, 1440x900, no splat, shadow pass included** | **97 median, 103 max** | **92,000** | **[browser]** |
| The same just after an ultimate | 109 median, 140 max | 98,000 max | **[browser]** |
| Stadium with panorama (static meshes already merged) | 44 | 7,500 | **[ran]** scene graph built in Node |
| One hero: body, outline, shadow proxy, rings, marker, badge | 8 + 1 in the shadow pass | 13,150 | **[ran]** |
| VFX idle / clash + ultimate together | 0 / 57, all transparent | 0 / 5,800 | **[ran]** |
| **Online match with 8 avatars** | **about 115, peak about 160** | **about 118,000** | **[est]** from the rows above |

- **CPU hotspot: animation.** Script time per frame is 1.8 ms (`tick`) + 1.7 ms (`render`) with 6 avatars on this busy server **[browser]**. In Node, 8 heroes cost 0.4 ms (blending) + 1.5 ms (retarget and overlays) **[ran]**. Expect 5 to 10 ms on a mid phone **[est]**. Update distant and off-screen avatars at half rate, or bake the clips (section 16).
- **Sim**: 0.05 to 0.08 ms per tick, irrelevant.
- **GPU**: 3 point lights are always on (at intensity 0) to avoid shader recompiles, so every lit pixel pays for them. Leave them out on low quality from the start. Additive full-screen effects are the overdraw risk. No post-processing in the original, one 1024 shadow map.
- **Boot**: 5.2 s from navigation until the script had fully started, busy server, files served locally **[browser]**. Stadium 0.3 s, VFX 0.15 s, first hero 0.25 s of script time **[ran]**. Recolour kits at build time, show progress.
- Cheap win: rings, marker and badge of all avatars as instances, 40 calls down to about 4.
- `stadium.update` runs twice per frame (tick and render). Dead code: `shockwaves`, `kickArcs`, `goalBursts`, `computeFirstPersonCameraPose`.

## 15. Suggested work split

1. **Sim** (Node only): constants, player, ball, keeper, actions, bots, match phases with golden goal, stats and MVP. Start from the PoC and test symmetry, determinism, no NaN, goals per match.
2. **Abilities**: 3 heroes x (2 skills + ultimate) as sim state for all teams, plus events.
3. **View shell**: mount, loader, avatars pool, matchView, camera, frame. First target: a solo bot match drawn from the view only.
4. **Link**: adapter on `net.js`, codec, prediction, ball timeline, checkpoint, host change.
5. **Arena**: baked strip with depth, clean lower stand, crowd.
6. **UI**: hero select with the posters, HUD insets, nameplates, goal replay, results, rematch, touch.

User-facing text must not mention Arcane, Hextech, FIFA, GTA, Roblox or Rocket League. They appear in comments and once in an alt text (`main.js:1648`).

## 16. Where this meets DESIGN.md

`docs/DESIGN.md` was written in parallel by the designer. Facts from the code that touch it:

- **Jump ball at the first kickoff**: with mirrored starting spots expect the same side to win it every time between bots, as measured in section 13. Offset the spots or the drop at random.
- **FROST DASH 7.5 m in 0.6 s**: out of reach for the original one-time velocity burst (3.3 m in 0.5 s, 2.8 m of it plain running), it needs the dash state. Volt Surge and Zane's ultimate dash work the same way in the original.
- **Keeper gloves**: no need to invent spheres, `goalkeeperAI.js:840 synthesizeTestGlovesFromRig` delivers gloves that already work with the contact code.
- **Clips baked to the 24-joint skeleton at build time**: realistic, the original blender and rig run in plain Node **[ran]**. It removes the CPU hotspot. The procedural overlays (keeper dive, jump tuck, casting, first-person arms) are not clips and need a replacement.
- **`motionbricks` can only go together with the original blender and rig**: both import the skeleton from it, after bundling it is 59 KB.
- **Far background**: use the baked splat strip instead of the shipped panorama.

## 17. Reproduce the checks

All in `S/work/league-of-football/`. Build with `node build.mjs <entry> <out>`, then `node <out>`:
`poc-sim.src.mjs` (headless match, argument `run`), `sym2.src.mjs` (symmetry), `checks.src.mjs` (dash, ultimates, plans), `scene.src.mjs` (draw calls, hero CPU), `r180.src.mjs` (shader anchors; `build180.mjs` for three 0.180).
Run directly: `bake-splat.mjs`, `assets.mjs`, `build-steps.mjs` then `browser-check.mjs sandbox`, `browser-check.mjs measure`.
The PoC proves feasibility and exposes traps. It is not tuned and not game code (no skills, ultimates, jumps, headers or shields in it).

**Not verified**: a real ONVO room, GPU frame time, shader compilation on r180, rendering inside the sandbox (that run had drawing switched off), the look of the baked strip in 3D, phone performance.
