# Bicycle Kicks: code map of the original

S = `/tmp/claude-0/s/473610495019/scratchpad` · W = `S/work/bicycle-kicks` (my scripts, extracted files, proof renders; temporary, copy what you need) · R = `S/ref/games/games/bicycle-kicks` (capture, read-only)

Marks: **[run]** I executed it and saw the result. **[code]** read from the shipped code. **[guess]** inferred, test before you rely on it.

## 0. Verdict

The capture is not an opaque blob. `file.riv` holds a normal WebAssembly game module (984 KB), plain meshes, plain GLSL ES 3.00 shaders, fonts, images and sounds.
The Rive runtime around it cannot run in ONVO **[code]**. The module does not need it: a small WebGL2 host (about 25 KB of prototype code) makes it draw the original picture **[run]**.

**Strategy: write a new simulation, keep the original module as a puppet that only draws.** Section 2 has the reasons, section 3 the exact seams.

| Proof render (in W) | Shows |
| --- | --- |
| `proof1.jpg`, `proof2.jpg` | Original module without Rive: own match, goal with keeper dive |
| `proof_puppet.jpg` | Match logic removed from the module, every position and pose driven by our JS |
| `proof_portrait.jpg` | 390x844, our camera, kids attack up the screen, bicycle kick turned by 90 degrees |
| `proof_freeze.jpg` | Low freeze camera, **10 bodies**, one in a pose the original does not have |
| `proof_dusk.jpg`, `proof_night.jpg` | "Last light" at 55%, full night |

All renders ran on software GL. **No frame time or shader compile time was measured on a real GPU. That is the biggest open risk: measure it first (section 9).**

## 1. What is in the capture

| File | Size | What |
| --- | --- | --- |
| `R/file.riv` | 10,245,131 | Whole game. Also reachable at build time: `library('bicycle-kicks/file.riv')` resolves, md5 `5c4d1e5e0a7912fc04e637cded6f6e1e` **[run]** |
| `R/vendor/rive.js` | 1,019,676 | Rive web runtime 2.61.0 |
| `R/vendor/rive_threads.wasm` | 2,998,672 | Threaded runtime only. The unthreaded one was not captured |
| `R/player.js` | 5,985 | Shell: canvas, load, fit |

Boot of the original: `index.html` -> `rive.js` -> `player.js` `J()` -> `$()` `new rive.RiveFile({src:'/file.riv?br', enableGPUCanvas:true})` -> `Ce()` `new rive.Rive({autoplay, autoBind, enableGPUCanvas, ...})` -> runtime instantiates the module, class `Game`.

## 2. Strategy: evidence

| Option | Verdict | Why |
| --- | --- | --- |
| Wrap the original and sync it | No | One human per team only (TEAM has one input mask and one controlled athlete), so no 3v3 between people. Its own online mode is 1v1 through Rive's cloud [code]. Rules are far from DESIGN.md |
| Extract the original sim | As a reference only | Runs in Node, 0.1 ms per step **[run]**, but it is compiled code with fixed 4v4 or 3v3, no freeze, bike, clash or timing rings |
| **New sim + original module as renderer** | **Chosen** | Same picture as the screenshot, proven. Camera, light, poses and number of bodies are ours. No match logic to fight |
| Rebuild the renderer around the art | Fallback | Possible (all shaders and meshes are readable) but it means redoing grass, nets, shadows, culling, depth of field and the pose solver |

What makes the puppet clean:
- The match step `$350` and the pose solver `$482` have **zero imports** **[code]**: state in, state or matrices out.
- Emptying the body of `$350` gives `puppet.wasm`. 60 s later: 0 ticks, 0 position writes by the module. The unpatched module made 28,800 **[run]**.
- Everything the module sends to the GPU passes through our host functions, so any value can be changed on the way.

## 3. The seams

```
src/sim/*            pure JS, seeded, fixed step, N players + bots + keepers      (net.js runs it on the host)
   | view state per render frame: positions, velocities, timers, ball
src/engine/bridge.js writes MATCH / TEAM / ATHLETE structs (section 5)
src/engine/hooks.js  camera, dusk, rig, extra bodies                              (port of W/glproof/hooks.js)
src/engine/host.js   module imports + boot                                        (port of W/glproof/main.js)
src/engine/gl.js     WebGL2 backend for rive_gpu_v1                               (port of W/glproof/glhost.js)
src/ui/*             HUD, bubbles, notebook in DOM or 2D canvas                   (module HUD is ignored)
src/audio/*          extracted sounds through shared audio.js                     (module audio is ignored)
tools/extract.mjs    file.riv -> assets, patches the tick                         (port of W/{rivparse,extract,patch}.mjs)
```

### Frame order [run]
```js
write(state); ex.host_obj_advance(st, obj, dt); ex.__riveFrameMinor();   // advance resets a few fields
write(state); ex.host_obj_draw(st, obj, 1);                              // so write again before draw
```
- The module's GC **moves objects**. Never keep a pointer across a frame: start from `G = ex.scriptInstance(obj)` every time.
- MATCH+12 (tick) must rise. A jump of more than 8, a step back, or dt > 0.25 s resets pose smoothing **[code]**: use that for cuts and teleports.
- Launch args: `{mode:'demo'}`. Works with the puppet build.

### The five hooks (`W/glproof/hooks.js`)
| Hook | Where | Status |
| --- | --- | --- |
| **Tick off** | `node W/patch.mjs scripts_as.wasm puppet.wasm` (function 350 -> empty body) | [run] |
| **Camera** | Inside the `rive_gpu_v1.canvas_resize` import, the first host call of a draw. Write 9 doubles into CAMERA = `I(I(G+64)+20)`. Writing earlier is overwritten | [run] culling of town and kids follows |
| **Dusk** | Same place: CAMERA+40 = 0 day .. 1 night, any value between. The module adds its second shadow set by itself | uniform + passes [run]; `proof_dusk.jpg` set the uniform instead |
| **Rig** | Inside `buffer_update` when length is 8,208. **Use only the first buffer id of a frame**, a second one drives the bags behind the goals. Joint matrices can be edited in place before upload | [run] |
| **More than 8 bodies** | Repeat every draw with 119,892 indices, with a second rig buffer and a second instance-id buffer | [run] with 2 extra |

CAMERA fields (rtId 267, 408 B, f64) [run]: +248 focus x, +256 focus z, +264 layout px per metre, +272/+280 sin/cos pitch, +288 distance, +304 screen height of the focus (0 top, 1 bottom), +312/+320 cos/sin yaw, +40 dusk.
It is an orbit camera looking towards -z at yaw 0. Visible width at the focus = layoutWidth / pxPerM. From a field of view: `pxPerM = layoutHeight / (2 * dist * tan(fovY / 2))`.
Limits: no roll (tilt the canvas in CSS or edit `project()` in the GLSL). At 5 degrees of pitch and 6 m the ground ends inside the bottom 5% of the screen: stay steeper, or hide it behind a comic panel border.

### Order of work
1. `tools/extract.mjs` + `build.mjs`. 2. Port gl/host/hooks, show one still scene. 3. **Measure on a real phone GPU, decide on section 9.** 4. Bridge from the new sim. 5. New poses.

### Fallback if the black box gets in the way
Record the poses (`W/posekit.mjs` returns the rig for any state in Node), then draw with the same GLSL and meshes from own code. Missing pieces would be the grass tile list, the goal and net vertices, the Lens packing and the culling. All of them are visible to the host as buffers.

## 4. DESIGN.md needs -> how

| Need | How | Status |
| --- | --- | --- |
| Sideline, portrait, freeze, goal cameras | Camera hook | [run] |
| Kids attack right or up, town never turns | Swap x/z in the bridge. Running follows the velocity, sliding follows +88 / +96. The bicycle kick follows the slot's team, turn it in the rig hook (`turnBody`). Shots: check them, their direction was not isolated | [run] except shots |
| Chalk lines and pitch S / M / L, turned pitch | `chalk()` with `vec2(26.25, 17.0)`: `Pitch.2.glsl:110`, `Pitch.4.glsl:77`, `Pitch.5.glsl:422`. Change all three the same way | [code] |
| Goals 3.6 to 4.4 m wide | Original is 7.32 x 2.44. Posts and nets are vertices built by the module and drawn by the `arena` pipeline (no index buffer): scale them in the buffer hook or skip that draw and make own goals. Net cloth limits 3.72 / 2.05 in `Pitch.0.glsl:62` | [guess] |
| 8 kids + 2 keepers | Extra bodies hook | [run] |
| Leap, header, dive, celebrations, Kevin's gags | Own matrices for the 14 bones in the rig hook. Only a whole-body transform was tried, no new keyed pose exists yet | half [run] |
| Kid sizes 0.92 to 1.07, Dad 1.28 | Scale the body matrices about the feet | [guess] |
| Pick any kid | Looks are tied to the slot (section 6). Put the player into the slot with that look, or add a look table to the GLSL. Shirt colour also depends on the slot: `selectedKit`, `schoolClothes` in `Forward.wgsl` | [code] |
| THE BIKE | Parts 40 to 47 of the kid mesh, uniform `rig.bike` | [guess] |
| Beach, rooftop | Return other data for `Town`, `TownFaces`, `TownNear`, `Park`, `Floodlit` in the same layout (section 8) and edit `turf()` in `Pitch.5.glsl`. The grass has to go too | [guess] |
| Low quality: painted plate | Skip the town draws, draw `Park.jpg` | [guess] |
| Dog, boats, pigeons | Not in the file. They need new meshes and a draw pass of their own | - |

Bicycle timing: the original strikes 12 ticks (0.20 s) after take-off, DESIGN.md wants 0.30 s. Either hold an own crouch for 0.10 s first, or play a recorded clip at any speed.

## 5. State model

All offsets in bytes. `I` = i32, `F` = f64. Header before every object: rtId at -8, size at -4. Arrays: data pointer at +4, length at +12. Strings are UTF-16LE.
Path: `G = ex.scriptInstance(obj)`, `M = I(G+96)`, `athletes = arr(I(M+4))`, `teams = arr(I(M+8))`.

**GAME** (rtId 545): +64 -> +20 CAMERA · +88 audio events · +96 MATCH · +100 online · +104 training · +124 mode (0 menu, 1 solo or demo, 2 local, 3 online, 4 training, 5 free practice, 6 character viewer) · +160 time F · +168 accumulator F

**MATCH** (rtId 277, 344 B)
| Offset | Meaning |
| --- | --- |
| +0 | athletes in play (8 or 6) |
| +12 | tick · +16 ticks left (5400 = 90 s) |
| +24 | goal celebration 299 -> 0 · +28 scoring team (-1, 0, 1) · +220 scorer |
| +48 +56 +64 F | ball x, z, height · +72 +80 +88 F ball velocity x, z, up |
| +96 | owner (-1 free) · +100 last kicker · +104 intended receiver · +108 ticks since kick · +112 recapture cooldown |
| +116 +120 | kick kind: 0 pass, 1 shot, 2 power shot (+116 / +120 = 1/0, 2/2) |
| +128 | last event type, +156 its tick · +136 +144 F where it happened |
| +248 u8 | through or chip ball · +272 u8 switch ball |
| +300 | CPU teams, bit mask (solo 2, demo 3, local 0) [run] · +304 difficulty 0..2 |

**ATHLETE** (rtId 275, 112 B)
| Offset | Meaning |
| --- | --- |
| +0 +8 F | x, z in metres · +16 +24 F velocity · +32 F facing +-1 |
| +40 F | run cycle 0..1, advances by `speed * dt * 0.405` |
| +48 +56 F | previous or target position [guess]. I write the same as x, z |
| +64 | kick follow-through 16 -> 0 · +68 dash 9 -> 0 · +72 dash cooldown 48 -> 0 |
| +76 +80 | tackled / stunned timers [guess on which is which] |
| +84 | slide 36 -> 0, direction +88 +96 F |
| +108 | **bicycle 52 -> 0, strikes when it reaches 40** |

**TEAM** (rtId 276, 104 B): +0 controlled athlete · +4 score · +8 held keys · +12 pressed · +16 released · +20 shot charge ticks (gold 28..39 for people, 20..29 for CPU) · +24 buffered shot · +28 pass · +32 through · +44 switch · +52 u8 "back" flag
Key bits: 1 left, 2 right, 4 up, 8 down, 16 pass / press, 32 shoot / poke, 64 dash, 128 through / slide, 256 lob / switch, 512 run / switch.

World: x along the pitch (+-26.25), z towards the viewer (+-17), y up, metres. Street at z -27..-23, houses to -48, hill road to -74.

## 6. Characters: slots, poses, rules

| Slot | Team | Look seen in the renders |
| --- | --- | --- |
| 0 | 0 | black short hair, teal, beige shorts |
| 1 | 0 | blonde ponytail, teal |
| 2 | 0 keeper | dark hair, light shirt (only seen small) |
| 3 | 1 | copper hair, orange, beige shorts |
| 4 | 1 | dark ponytail, red |
| 5 | 1 keeper | black hair, yellow |
| 6 | 0 | long brown hair, teal, beige shorts |
| 7 | 1 | sandy curls, orange |

Team of a slot: `i == 6 || i < 3 ? 0 : 1`. Nothing is spawned or removed: always 8 slots. To hide one, park it at x = 80 [run]. Low cameras still draw parked kids [run], so also zero its matrices in the rig hook there [guess].

**Rig buffer** 8,208 B, floats: joint mat4[120] (8 kids x 15), then lineup, idleWind[2], sleeves[4], fabric[16], hair[8], bike, rolling (all vec4). Column-major, skin matrix = world x inverse bind, body scale about 0.7 included.
Bones 0..13: hips, belly, chest, head, left leg x3, right leg x3, left arm x2, right arm x2. Entry 14 is not a bone but parameters (run amount, shoot focus, arm and wrist bend, time): leave it alone.
Vertex: bone A = `fields & 255`, part id = `fields >> 8 & 255`, bone B = `fields >> 16`. Part ids are listed in DESIGN.md 10.4.

Do poses transfer? 14 bones, 60 Hz, all frames compared **[run]** (`W/posetest.mjs`, `W/posetest2.mjs`)
| Change | Result |
| --- | --- |
| Same clip twice | differs by up to 5 cm while running: wind and history, this is the noise floor |
| Moved by 6 m | run up to 7 cm, bicycle 0.2 cm on average: **transfers** |
| Facing left | a 180 degree turn, never a mirror |
| Run in 8 directions | body yaw = direction of the velocity, exactly |
| **Bicycle kick** | **ignores facing, always kicks towards the slot's goal.** Turn it in the rig hook if a slot plays the other way |
| Slide | follows +88 / +96 |
| Shot | depends on what came before, 5 to 15 cm on average |

Recipes from the module's own character viewer (`mode=player`, `W/f637.txt` lines 2085-2547) [code]: run = velocity 6.72 + phase; shot = TEAM+20 counts 0..22, then ATHLETE+64 from 16 down; bicycle = ATHLETE+108 from 52 down; slide = +84 from 36 down; cheer = `cast = arr(I(CAMERA+24))[0]`, +16 who, +24 amount 0..1 over 25 frames. In a match the goal celebration runs from MATCH+24, +28, +220.

**Bicycle rule of the original** (`$343`, reception) [run]: the ball comes from a teammate, this kid is the intended receiver, a shot is buffered (TEAM+24 > 0), the back flag is set (TEAM+52: stick away from the goal, or no stick while facing away, and the ball is a chip or above 0.34 m), it is not a switch ball (+272 = 0), not a keeper, not sliding, not stunned.
Forced in the unpatched module for four minutes: 39 passes, 39 bicycle kicks. Without the back flag: 51 passes, 0. Ball after contact 44 m/s, 2.0 to 2.4 up, struck at 1.6 m.

## 7. Module: ABI, loop, functions

203 function imports, 94 exports, 713 functions, no shared memory, 13.1 MB after a minute. No symbol names. Listing: `W/game.wat` (`node W/wasmdis.mjs W/extract/scripts_as.wasm <id>`).

```js
st = ex.host_newstate(); ex.host_register_embedded(st); ex.host_require(st, z16('Game')); cls = ex.host_ref(st);
obj = ex.host_obj_instantiate(st, cls, 0); ctx = ex.host_obj_context(st);
for (n of ['letterRig', 'passRig', 'menuRig']) ex.host_obj_set_artboard(st, obj, ex.host_obj_input_slot(st, obj, z16(n)), anyHandle);
ex.host_obj_set_node_ref(st, obj, ex.host_obj_input_slot(st, obj, z16('nameLine')), anyHandle, 12);   // all four are required, else `unreachable`
ex.host_obj_user_init(st, obj, ctx);            // 1 = ok
ex.host_obj_layout_resize_v2(st, obj, w, h, 1); // canvas becomes 2x this size, at most 2560 wide
```
Imports that need a real answer: `rive_gpu_v1.*`, `rive_blob_v1.asset_bytes/asset_read`, `rive_gpu_v1.shader_asset_bytes`, `rive_image_v1.*`, `rive_rt_v1.now/random/arg`, `rive_text_v1.lines` (return 9 zero words = one line, 0 makes `$294` throw), `rive_artboard_v1.node_bounds`. The rest may return a fresh handle or 0, see `W/host.mjs`.
Launch args via `rive_rt_v1.arg`: mode, lighting (`night`), camera (`close`), hud (`off`), quality, teams, keys, nickname, capture, soundcheck.

| Function | Role |
| --- | --- |
| `$637` host_obj_advance | `acc += min(dt, 0.135) * timeScale; while (acc >= 1/60) tick(match)`. Slow motion 0.32. Sound cues |
| `$350` tick(match) | Rules, ball, AI, 28 KB, no imports. Called from 540, 541, 579, 637 |
| `$342` strike(match, team, isPass, firstTime, through, switch) | Every kick |
| `$343` receive(match, athlete) | Ball reaches a kid, first-time shots, bicycle rule |
| `$339` / `$333` / `$346` / `$347` | choose receiver / kick-off / keeper / tackle and slide |
| `$482` pose(cast, match, time, alpha) | Pose solver, 68 KB, no imports |
| `$666` host_obj_draw -> `$498`, `$320` camera -> `$328` 3D frame -> `$327` post | |
| `$654` / `$659` / `$658` | pointer / keyboard / gamepad |
| `$289`, `$294` | HUD, text layout |
| `$858`, `$413` | online sockets |

## 8. Rendering data

**Passes of a normal frame** [run], 1440x900, day: kid shadows 2048² · town · prefilter and aperture at 1/4 size · main (ground, 285 grass tiles, nets, kid outlines, kids) · near town · final composite. The town shadow map (3072x2048) is drawn once, in the first frame.

| Frame | Passes | Draws | Triangles |
| --- | --- | --- | --- |
| Day 1440x900 | 7 | 23 | 0.98 M |
| Day 844x390 | 7 | 21 | 0.99 M |
| Night 1440x900 | 7 | 24 | 1.30 M (two shadow sets) |
| `camera=close` | 7 | 34 | 0.94 M |

**Shaders** (`W/shaders/<Name>.<i>.glsl`, i = entry): Forward 0 player vs, 1 outline vs, 2 outline fs, 3 shadow vs, 4 kid fs · Pitch 0 arena vs, 1 town vs, 2 grass vs, 3 town depth vs, 4 grass fs, 5 ground and town fs (67 KB) · Optics 12 post · Viewfinder 4 camcorder. The `.wgsl` files keep the function names, read those.
**The module parses the four raw bundles itself** (`extract/*.shader.bin` without the first byte): init fails without them [run]. Ship them and split the GLSL from them at run time (target 1, format in `W/splitshaders.mjs`), or ship edited GLSL next to them.
GL traps: naga flips y, so winding is mirrored (the naive setting turned the kids black): copy the `cullFace` / `frontFace` line from `glhost.js`, and flip on present. Set `naga_vs_first_instance` to 0. A texture bound at `binding >= 65536` is a raw depth read and needs its own sampler.

**Lens uniform** 496 B, vec4s: eye (focus x, focus z, sin pitch, cos pitch), projection (`2*dist*pxPerM/W`, `2*dist*pxPerM/H`, dist, `1 - 2*anchor`), frame (time [guess], w, h, **dusk**), impact, angle (cos yaw, sin yaw), light, ball, boots[16], option, then spin, marks, footprint, contacts.

**Meshes**, little endian
| File | Layout |
| --- | --- |
| Town | u32 N = 146,495, u32 P = 30,342, N x f32x3, P x (unorm16x2 uv + rgba8), N x u16 palette index |
| TownFaces | u32 5, then 5 x (first vertex, index count), u16 indices of groups 0 to 3, then cull clusters. Group 0 = sky dome |
| TownNear | u16 indices of group 4, the near touchline |
| Forward | u32 N = 26,891, u32 P = 7,189, N x (f32x3 pos, f32x3 normal), P x 16 B (3 floats, then bone A, part, bone B), N x u16 |
| Triangles | u16 indices, 119,892 used per kid |

## 9. Cost and plan for phones

- Kids are the budget: 40k triangles each, drawn as shadow (every kid near the view, 8 in the frame above), outline and paint (6 visible). About 800k of 1 M triangles.
- CPU in Node with stub GPU: advance 0.1 to 0.7 ms, draw 1.3 to 3.5 ms. The 2D HUD calls are ignored but still computed. `hud=off` removes only part of them (130 of 199 paths remained at 6 s).
- First frame in software GL takes 20 to 120 s, mostly compile and raster. **Says nothing about a real GPU.** Expect a visible shader compile, warm up behind the painted plate and use `KHR_parallel_shader_compile`.

Levers, none tried yet: lower layout size (the canvas is twice that) and scale `pxPerM` with it · own simplified index buffer whenever 119,892 indices are drawn · no outline for far kids · fewer grass instances · 1024² kid shadows · skip prefilter and aperture · painted plate instead of the town.

## 10. Other systems

| System | Original | For us |
| --- | --- | --- |
| Input | Module reads GLFW key codes, writes TEAM masks | Unused. shared `input.js` -> sim |
| HUD, menus | Drawn by the module as 2D paths. No DOM | New UI. Fonts Bangers (captions), Caveat = `Hand.ttf` (notebook), Barlow Condensed |
| Caption slam | Artboard "Impact poses", 42 frames at 60 Hz | x -390@0, -137@1, 20@2, -6@5, 0@8, -12@31, 60@34, 1490@38 · scaleX 2.65, 1.8@1, .95@2, 1.08@5, 1@8, .94@31, 1.2@34, 3.15@37 · scaleY .06, .44@1, 1.27@2, .9@5, 1@8, 1.09@31, .82@34, .055@37 |
| Audio | 47 clips, cues inside `$637`, custom processors | Play the files with shared `audio.js`, cues from sim events |
| Saves | `settings_v1` at `rive-cloud:/v1/players/me` | `game.storage` |
| Randomness | Only `rive_rt_v1.random`. Tick and poses use none | shared `rng.js` |
| AI | Inside `$350`. CPU holds back 66 / 45 / 30 ticks (difficulty 0 / 1 / 2) after the human side wins the ball in solo | Write new bots, DESIGN.md section 4 |
| Online | Rive cloud, 1v1, hash checks | Drop |

**Original feel** [run or code]: gravity 22, bounce 0.33, rolling keeps 0.982 per tick, run 5.5 m/s with ball and 6.8 without (CPU kids; the one steered by a person 6.2 and about 7.5), dash 15 m/s for 9 ticks, pass 27 to 29 m/s, shot 26 to 44, slide 36 ticks, ball radius 0.112. DESIGN.md uses its own slower numbers. The unpatched module stays available in Node as a reference: `W/probe_play.mjs` `game('demo')`.

**Palette**: ink `#101830`, gold `#FFD445`, vermilion `#EF582D`, midnight `#091329`, mint `#007567`.

## 11. Assets to ship

| What | Raw | Gzip |
| --- | --- | --- |
| puppet.wasm | 956,151 | 316 KB |
| Shader bundles x4 | 2,213,555 | 523 KB |
| Meshes and `Voices.bin` x6 | 4,190,110 | 2.59 MB |
| `Park.jpg`, `Floodlit.jpg` 2172x724 | 1,897,401 | 1.90 MB |
| Lettering (webp, 1536x1024, alpha) | 197,654 | 0.20 MB |
| Fonts x3 | 392,768 | 0.20 MB |
| Sounds x47 (flac, mp3, wav) | 351,505 | 0.35 MB |
| **Total** | **10.2 MB** | **6.1 MB** |

Everything comes from `file.riv` at build time, nothing is copied into `src` or `art`. Script and shader payloads carry one extra leading byte.
Sounds: kick, perfect, tap, trap, bounce, steal, save, net, post, grass, street (3 variants each), dash, select, goal, parkAir (ambience), effort x4, giggle, woohoo, whoop, aha, dismay, frustrated.
Licences: Bangers and Barlow name the SIL OFL inside the file. Caveat carries only its copyright line, note that in `art/CREDITS.md`.

## 12. What breaks in the ONVO sandbox

| Problem | Evidence | Fix |
| --- | --- | --- |
| Rive runtime refuses to start | `pageThreadsRefusal` in `rive.js` needs cross-origin isolation, and `RuntimeLoader.wasmURL` also points at the threaded file [code] | Do not ship Rive. Host the module directly |
| `script` format forbids wasm | CSP in `S/onvo-pin/packages/onvo/player/controllers/frame.js` | Use `html` format |
| Absolute paths, `?br` | `player.js` loads `/file.riv?br` | `fetch('./assets/...')` with a plain string |
| Rive cloud, sockets, WebRTC imports | `rive_net_v1`, `rive_socket_v1`, `rive_datagram_v1` | Stub them |
| Forbidden words check | shared `build.mjs` regex on both wasm files: no hits [run] | Nothing to do |
| Fonts | no external URLs | `new FontFace(name, arrayBuffer)` |

I did not run the module inside a real ONVO frame.

## 13. Scripts in W

| Run | Does |
| --- | --- |
| `node extract.mjs <file.riv> extract` | All assets out of the `.riv` |
| `node patch.mjs in.wasm out.wasm [function]` | Empties one function, default 350 |
| `node glproof/shot.mjs <abs out.jpg> '<query>' 960x600` | Real render through the testkit browser. Query: `wasm=puppet&frames=60&scene=1&move=1&bf=41&cam=x,z,pitch,dist,yaw,pxPerM,anchor&extra=1&up=1&dusk=0.55&args=<json>` |
| `node posetest.mjs`, `posetest2.mjs` | Pose transfer numbers |
| `node biketrigger.mjs` | Bicycle rule on the unpatched module |
| `node camset2.mjs`, `nightset2.mjs` | Camera and dusk hooks |
| `node probe_frame.mjs demo 6 1440 900 '{}'` | Passes, draws, triangles |
| `node facts.mjs` | Line-up, speeds, CPU mask |

## 14. Open

1. Frame time, memory and shader compile on a real phone GPU. 2. Module inside a real ONVO frame. 3. Goal resize, chalk edit, bike parts, other pitches, low quality: located, not tried. 4. New keyed poses. 5. Depth of field with very close cameras. 6. The exact meaning of ATHLETE+76/+80 and of `quality`.
