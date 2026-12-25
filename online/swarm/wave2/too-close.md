# too-close: study for an online version

Where numbers come from: **[code]** read in the original source, **[calc]** worked out from those numbers with a few lines of arithmetic,
**[guess]** experience, not checked. The game itself was never run: no browser, no phone, no frame times.
Line numbers are those of the captured `simulation.js` and `game.js`.

## Verdict

- Original: a 3-minute arcade chase for up to 12 drivers around one moving tornado. It was built as an online game. The capture plays it alone against bots.
- Best online form: keep that game and **let the driver in last place become the tornado** in the second and third minute.
  Everyone has to stay close to score, and now the thing they stay close to is a friend who wants to eat them.
- Approach: keep the original rules, drawing, HUD and sound code. Replace the engine underneath (Spawnite, React, its netcode) with a thin shell and our `net.js`.
- Fun: **8 of 10** if steering the storm feels good, about 7 with a storm that drives itself [guess].
- Biggest unknown: the tornado is drawn with three's `WebGPURenderer` and node materials. Nobody has started that inside the ONVO frame yet. Test it first (section 5, step 0).
- Effort: about **3.5 hours** for three agents working at the same time, about 2 more if the storm has to be redrawn (section 7).
- Before a release the owner has to clear the rights: the client names no author and no licence. Building is not blocked by this.

## 1. What it is

A third-person driving game on golden-hour farmland. One tornado crosses the fields. The three cars closest to it earn points every second,
double within 36 m, triple within 28 m. At 22 m the funnel lifts you and throws you away. You land at least 50 m off with a full boost, so you are back in the fight at once.
Q and E slam the car sideways after a visible wind-up of 0.95 s. If the target slams back in time, the attacker is the one who flies.

Why it is enjoyable: one number to understand (distance), greed against fear all the time, no elimination, short recovery, slams you can see coming and answer.
It also looks like a store page: a ray-marched tornado, grass, barns that break apart, damaged cars, drivers who turn their heads.

What is weak: the storm does not care about anybody, the map is the same every round, and whoever leads tends to keep leading [guess].

| Fact | Value |
| --- | --- |
| Files | 172, 22.4 MB: 131 assets (12.2 MB, of which 112 Ogg Vorbis sounds 3.0 MB), 36 engine files (9.3 MB), `game.js` 586 KB, `simulation.js` 76 KB, `game.css` 230 KB |
| Online build | about 135 files and 14 MB without the engine [calc]. Far below 256 files and 25 MB |
| Engine | Spawnite: React, react-three-fiber, three r187 (`WebGPURenderer`, falls back to WebGL2), an entity system, 60 Hz prediction netcode |
| Code | 2,599 + 17,377 formatted lines. Local names are one or two letters, property names are readable (`slamAt`, `stormSeconds`) |
| Runs without rendering | the rules do, by reading: `simulation.js` lines 40-1770 need three's `Vector3` and `Quaternion` plus small engine helpers. No clock, DOM or `Math.random` in there |
| Seeded | only the storm path, seed 0-9972. Fields and props are identical every round |
| Round | 5 s countdown, 180 s storm, 12 s results |
| Players | up to 12, bots fill to 8 |
| Keys | WASD or arrows drive, Q/E slam, Space slides (refills boost 3.2 times faster), Shift boosts, H horn. Gamepad works |
| Touch | stick steers with automatic throttle (pull back to reverse), buttons Boost, Slam (picks the side itself), Slide |

## 2. Code map

Source: `/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/too-close/`

### Rules, `simulation.js` (port these)

| Symbol | Line | What |
| --- | --- | --- |
| `I`, `L` | 451, 472 | car constants (top speed 28, road 31, boost 38 m/s, boost lasts 2.6 s) and slam constants |
| `lo(x, z, yaw)` | 491 | **player state**: position, velocity, yaw, mode (0 ground, 1 air, 2 lifted), boost, loose, slamAt, slamSide, shovedAt, shovedBy ... |
| `us(car, input, {now, seed, stormSeconds, isHeld}, dt)` | 548 | **physics step of one car**: drive, slide, slam impulse, pull within 92 m, lift below 22 m, map edge at 720 m |
| `is`, `ds` | 525, 691 | spiral inside the funnel, then the throw. A button breaks free after 0.7 s, otherwise 1.9 s |
| `au`, `lu`, `uu`, `td` | 900, 938, 953, 987 | car against car. `gives: 0` makes a car immovable, which is what one-sided bumps need |
| `sf` | 1305 | drive step: own cars with `us`, others extrapolated up to 0.5 s, then `lu` |
| `io(seed)`, `P(seed, t, out)` | 383, 432 | **storm path**: 0.1 s samples, starts at (0, -40), 6 rising to 15.5-21 m/s, turns back towards the middle. Only source of the storm's position |
| `A(x, z)`, `ei`, `sa` | 180, 190, 336 | ground height, is this a road, which field |
| `sd`, `dd`, `tf(seed, t)` | 1053, 1273, 1278 | props, props near a point, when the storm breaks each prop |
| `cm` | 1552 | slam hits and counters |
| `sn`, `an`, `on`, `dn`, `tr` | 54-103 | who holds places 1 to 3 (must be beaten by 1 m), shares 1 / 0.5 / 0.25, rings, 50 points per second |
| `nh` | 1675 | round: phases, points, throws, winner |
| `dm`, `um` | 1632, 1631 | **restart** and **new seed** |
| `lr`, `rp` | 168, 1362 | start line at z = 105, place for a late joiner 96 to 120 m from the storm |
| `B` | 724 | **input** definition |
| `q`, `a0(world, dt)` | 1971, 2112 | **view model** and the function that fills it each frame. Everything drawn or heard reads only this |
| `nv`, `lv` | 2262, 2336 | helps line up a slam, keeps car bodies apart on screen |
| lines 2470-2510 | | replaces `requestAnimationFrame` for the whole page. Do not port |

### Picture, sound, HUD, `game.js` (extract these)

Same things have other names here: `P` is `q` (211 uses), `ra` is `a0`, `ia` is the storm path, `na` the modes, `ga` is `A`, `Tr` is `L`, `Tn` is `sd`, `tr` is `tf`, `dr` is `dd`.
`node /tmp/claude-0/s/473610495019/scratchpad/work/wave2/too-close/names.mjs` prints all 89 pairs.

| Symbol | Line | What |
| --- | --- | --- |
| `dV` | 17235 | **main loop**: fills `P`, camera, trail, cars, props, effects, sound, storm, land, grass, sun, storm picture |
| `uV(isBare)` | 17180 | builds the scene |
| `l2`, `v2` | 4111, 4356 | chase camera, line-up camera |
| `Y` | 3482 | values shared by all shaders: storm foot, lean, sun, eye |
| `E0`, `ev`, `tv`, `nv`, `uv`, `av` | 3570-3709 | tornado: centre line, radius by height, density, ray march, step counts |
| `C2` | 4411 | draws the storm into a small picture that the scene mixes in |
| `r4`, `a3` | 4499, 4596 | ring on the ground, torn trail. The trail already grows step by step |
| `db`, `TN`, `oN`, `_j`, `nN` | 5055, 15173, 14315, 12468, 13759 | land, grass, clods, debris, props. Cars knock props over in the picture only, it does not slow them |
| `S8`, `eO`, `SD`, `tD` | 5642, 9821, 9715, 9464 | car models, 12 car slots, damage, names on the cars |
| `tk` | 10407 | car effects. Also works out the events (slammed, clashed, lifted, landed) from state changes |
| `CR` ... `xz` | 15639-16640 | sound: mixer, engines, horn, hits, road, calls, weather |
| `Ez`, `oB`, `cB`, `_B` | 16646-16757 | quality ladder. Tables in `simulation.js` 1775-1867 |
| `ph(parent)` | 1378 | the whole race HUD as plain DOM code, up to line 1927 |
| `af`, `yd`, `wd` | 476, 433, 452 | bot brain, no engine calls inside |
| `pm`, `hm`, `gm` | 1295-1322 | event kinds, subscribe, emit |
| `fV` | 17323 | look: exposure 1.1, bloom 0.55 above 1.1, vignette, slight grading |
| `EV` | 17344 | start element, `room: false` |

### What has to go

- `vendor/` completely: it contains forbidden network calls and `new Function`. The view code (lines 2640-17128) calls it only at 4408-4409 (loading hold),
  4720 and 15725 (run after the loading screen), 5659 (load a texture), 15838 (read the throttle), in the quality hook 16757-16830, and for a few maths helpers (sine, cosine, length).
- React lobby, garage and touch UI (1930-2640), matchmaking, invites, voice, wake lock, cursor capture, `localStorage` (use `game.storage`).
- 122 uses of `import.meta`, nearly all asset addresses: turn them into plain strings such as `'./assets/x.webp'`.
- The model worker (2603-2640) and its `.bin` files: there is a fallback without a worker. Use that first.

## 3. Online design

**One sentence for players: stay closest to the tornado to score, and whoever is last becomes the tornado.**

2 to 12 people, bots fill to 8 (lobby choice 0, 4 or 8). A round is 3 minutes.

| Time | What happens |
| --- | --- |
| Garage | Everybody stands on the start line, picks one of 3 bodies and a paint nobody else has. The host starts |
| 0:00 | Side by side, 4.6 m apart, 145 m from the storm [code]. Slams work from the first second. The double ring is reached after about 7 s [calc] |
| 0:45 | The board marks the last place with a small tornado and counts down. Now people fight for not being last, or for being last |
| 1:00 | The last person is sucked in from wherever they are and steers the storm for a minute. The storm drives itself for the 3 s of the change. Nobody else stops |
| 2:00 | The storm spits that driver out with full boost and takes the new last one. Nobody goes twice while someone else has not had a turn |
| 2:30 | All points count double until the end |
| 3:00 | Results for 12 s with awards, back on the line. The next round starts by one tap, or by itself after 20 s |

**What friends do to each other.** Slam sideways. Counter the slam. Push somebody into the funnel for a bounty. Hunt everyone as the storm. Honk.
Slams and pushes happen within the first 20 seconds, the first friend-storm after 60.

**Playing the storm.** Seen from above at about 80 m, the camera turns slowly with the direction of travel. The funnel is cut off at about 25 m height for this player only,
because its radius is 12 m there but 74 m at cloud height [calc], which would hide every car.

| Rule | Start value, to be tuned |
| --- | --- |
| Steering | stick or A/D, W/S between 14 and 24 m/s, turn up to 0.55 rad/s |
| Surge (Boost button) | 0.7 s warning everybody sees and hears, then 32 m/s for 1.0 s, ready again after 7 s |
| Gulp (Slide button) | 0.8 s growing ring, then the funnel lifts from 28 m instead of 22 m for 1 s: the whole triple ring is deadly. Ready again after 10 s |
| Points for the storm | 250 per car taken, 500 for the leader, 50 per barn, silo or house |
| Bounty | 200 for pushing someone who is taken within 3 s, 400 if it was the leader |

Why these values can work: closest distance during a surge for a car straight ahead of the storm, reaction time 0.35 s, pull of the funnel included.
Below 22 m the car is lifted. Paper model with the original's drive and pull constants [calc], how fast a car gets out sideways is my assumption (14 m/s2),
`work/wave2/too-close/surge.mjs`:

| Car starts at | Asleep | Boosts | No boost, drives straight | No boost, turns aside |
| --- | --- | --- | --- | --- |
| 28 m (triple ring) | 15 m, lifted | 26 m | 18 m, lifted | 21 m, lifted |
| 32 m (double ring) | 19 m, lifted | 31 m | 22 m, just escapes | 25 m |
| 36 m | 23 m | 35 m | 27 m | 29 m |

So boost is the life insurance, and staying in the triple ring with an empty tank is the gamble. Sliding refills it, as in the original.
A stronger surge (34 m/s for 1.2 s after 0.6 s) would take cars that did everything right, so do not start there.
A leader earns up to 150 points per second, so a taken leader is worth about three seconds of leading.

**Being last must not be a trick.** A minute as the storm should bring 1.2 to 1.6 times what an average car earns in that minute, never enough to give up the first minute on purpose.
Check it with bots in Node before touching it by hand (targets in package A).

**Nobody waits.** In the funnel and the air 2.3 to 4.4 s [calc], no elimination. Late joiners appear about 100 m from the storm at once with the points of the last place,
and cannot be picked as storm for 20 s. If the storm player leaves, the storm drives itself. A car whose driver leaves becomes a bot until they return.

**Two people:** each of them gets one storm minute, the last one first. **Alone:** the same round with bots, storm minute included.

**Why one more round.** Who gets eaten by whom, a comeback is always possible, session wins stay on the garage board, and awards name people:
Storm of the night, Frequent flyer, Best counter, Coldest blood (longest inside 28 m), Bounty hunter.

**Modes.** First: Last One Is the Storm. Then, only when that is good: Classic (self-driving storm for 3 minutes, almost free). Later: two teams.

**If steering the storm is not fun:** keep the camera in the car and give the last place one button, "Call the storm", which bends its path towards them every 10 s.
Costs a few lines in the path code and keeps the comeback.

Considered and dropped: a race with ghosts (nobody touches anybody), one fixed storm player per round (unfair, long wait for a turn), filming the tornado together (no conflict).

## 4. Net model

**Every browser drives its own car. The host decides everything between players.** This keeps the driving immediate and suits the original, which already draws other cars from old states.

| Thing | Who | How |
| --- | --- | --- |
| Own car | its player | `us` at 60 Hz, then `lu` against the other cars with `gives: 0` for them. Result goes into `net.sendInput`, stamped with `net.hostTime()` |
| Other cars | every viewer | the original way: extrapolate up to 0.45 s with speed and turn rate, then smooth (`a0`). Do **not** use `createInterpolator` for cars, the delay would make slams look wrong |
| Check of cars | host | `createMoveGuard({ maxSpeed: 46 })`, boost cannot grow faster than allowed. A car seen inside 19 m for 0.3 s that still claims to be on the ground is lifted by the host |
| Bots | host | `af` + `us` at 60 Hz, up to 10 |
| Slams, counters, bounties | host only | see below |
| Places, points, phases, who is the storm | host only | `sn` and the point rule of `nh` at 30 Hz |
| Storm position | host only | see below |
| Props, trail, debris, sounds | each viewer | follow from the storm path and the cars. Small differences do not matter |

**Slams.** The wind-up is the lag compensation: `slamAt` reaches everybody long before the hit, which comes 1.09 to 1.25 s later [code].
The host moves both cars to the moment of contact, runs the test from `cm` (3.4 m along, 3.7 m across, less than 8 m/s apart), then waits about 130 ms so that a counter pressed in time still arrives.
It then sends one reliable `hit {by, who, side, counter, at}`. Both owners apply the push to their own car, the numbers are in `L`.

**Storm.** One rule for all three minutes: the host makes path samples every 0.1 s, about 0.35 s ahead of time, from the seed in the first minute and from the player's stick afterwards.
Each snapshot repeats the last 15 samples, so up to a second of lost frames does no harm, and everyone agrees where the 22 m line is.
Do not let each browser compute the path from the seed: `Math.sin` differs slightly between browsers and the path has yes/no turning points.
The storm player feels 0.4 to 0.5 s between stick and movement [calc]. Show the wish at once with an arrow and a leaning funnel. Heavy is fine, unanswered is not.

Code that knows the future today and needs a change: `tf` and the prop list in `nN` (line 13962, sorted for the whole round) must test props near each new sample;
`leanX/leanZ` (1.5 s ahead) becomes an extrapolated arc; `tp` inside `rp` the same.

Sizes, measured with `shared/pack.js` and random values (`work/wave2/too-close/sizes.mjs`):

| Message | Characters | Rate | Limit |
| --- | --- | --- | --- |
| Own car | 23 on the ground, 29 in the air, about 90 with wrapper | 15/s up to 7 players, 14/s with 8, 9/s with 12 | 900 |
| Snapshot, 8 cars + storm path | 275 | 15/s | 1,700 |
| Snapshot, 12 cars + storm path | 368, about 490 with wrapper | 15/s | 1,700 |
| Whole storm path at 2 samples per second | 1,353 at the end of a round | `shared`, every 5 s, for late joiners and a new host | 7,400 |

That is about 7.5 KB/s down and 1.4 KB/s up per guest [calc]. Checkpoint about 3 KB of 7.9 KB allowed [guess].

Snapshot per car: position to 2 cm, velocity, yaw, turn rate, steer, mode and its age, boost, loose, slam age and side, shoved age and by whom, points, horn, age of the state.
Event (`hit`, `lead`, `stormIs`, `surge`, `gulp`, `front`, `bounty`) and `shared` (round, seats, body, paint, options, awards) for the rest.

**Age of what you see:** with 40 to 80 ms one-way latency a friend's car state is 80 to 290 ms old, about 190 on average [calc]. In a hard turn that is an error of roughly half a metre [calc]. The original smooths up to 450 ms.

**New host:** every car is driven by its owner, so the cars go on. The storm path is known 0.35 s ahead, the new host continues it from the last samples.

## 5. Work packages

Project folder: `/home/games/online/games/too-close/`. No two packages write the same file.

### Step 0: skeleton and gate (one agent, about 40 minutes; A and C can start at the same time)

Files: `onvo.json`, `package.json`, `build.mjs` (copies assets from the library at build time), `tools/extract.mjs`, `src/contract.js`, first versions of `src/main.js` and `src/view/shell.js`.

`extract.mjs` cuts `game.js` by line range into `src/view/original/*.js`, rewrites asset addresses and imports, changes nothing else. All 146 names it imports from three exist in the installed 0.180 [checked by script].
The shell gives the old code what it asks for: renderer, scene, camera, size, frame loop, loading state.

Questions the gate must answer, inside the real ONVO frame:

1. Do storm, land and 8 cars show up with `forceWebGL: true`? The original has the same fallback, and uses no compute shaders [code]. The lab can only test WebGL2.
2. How long until the first picture on real hardware? Goal below 8 s. The original plans 3 s of assets plus 4 s of shaders on phones [code].
3. Is `navigator.gpu` there in the sandbox? If yes, use the original order (WebGPU, else WebGL2). If not, WebGL2 for all.
4. Is a picture from 80 m above with a cut funnel readable?

If 1 fails after 40 minutes, or phones cannot run the bare level, build a simpler storm (a few layered, twisted cone meshes with a scrolling noise texture) on the shared `gfx.js`, and simpler land. The rules, network and HUD stay the same.

### Contract (`src/contract.js`, frozen after step 0)

- The view model `P` exactly as in `simulation.js` line 1971, car records as in `c1` (line 2021), `entity` = stable seat id.
- New in `P`: `front` (1-3), `frontLeft`, `nextStorm` (seat), `storm.seat` (-1 = drives itself), `storm.lift` (22 or 28), `storm.surgeAge`, `storm.gulpAge`, `isStorm` (I steer it).
- While I am the storm `P.mine` is undefined. The old code handles that already in many places (`l2` has a branch for it), check the rest.
- Event kinds of `pm` plus `stormSoon`, `stormIs`, `surge`, `gulp`, `bounty`, `frontOver`.

### Package A: rules and network

Files: `src/sim/{const,terrain,fields,props,path,car,bump,slam,score,storm,bots,round}.js`, `src/net/{schema,session,own,guard,source}.js`, `tools/balance.mjs`, `test/*.test.mjs`.
`source.js` replaces the part of `a0` that reads the entity system and fills `P`.

Done when:
- the ported `us` gives the same numbers as the original for 60 s of scripted input (original with stubbed engine imports, in Node);
- full rounds pass in the fake room with 2, 8 and 12 seats, 150 ms latency, 5 % loss, a leaving storm player, a leaving host, a late joiner;
- a counter pressed 50 ms before contact wins at 150 ms latency, one pressed 50 ms after does not;
- 200 bot rounds in Node show: 5 to 9 cars taken per steered minute, storm income 1.2 to 1.6 times the average car, a bot that parks for the first minute wins less than 1 round in 8.

### Package B: picture and sound

Files: `src/view/original/*`, `src/view/{shell,post,quality,loader,stormcam,storm-fx}.js`, `src/audio/*`, `art/*`.

- Rebuild the engine's last step: bloom, then AgX with contrast 1.2 and saturation 1.2 (the engine's own values, not three's plain AgX), vignette, grading. Compare with the library screenshot.
- Storm camera, funnel cut as a uniform in `tv` and `nv`, surge and gulp warnings, being sucked in and spat out.
- Quality ladder: keep the original tables, add a switch without the ray march for tests with many players.
- Convert the 112 sounds from Ogg Vorbis to m4a (`ffmpeg-static` is installed). Safari does not play Vorbis everywhere.
- Cover from real gameplay.

Done when: desktop and phone screenshots stand next to the original without looking worse, the 12-car scene keeps its draw calls close to the original, a hidden tab does no work, sounds play in Safari's formats.

### Package C: screens and controls

Files: `src/main.js` (after step 0), `src/input.js`, `src/ui/{garage,hud,storm-hud,results,touch,strings}.js`, `src/ui/game.css`, `README.md`, `docs/*`, `test/online.mjs`.

- Port `ph` as it is (it reads only `P`), with the `.chase*` styles. Add front clock, "next storm" mark, bounty lines.
- Garage on the start line with `lobby.js` and `stage.js`: body, paint, bots, mode, start. Results with awards and session wins.
- Storm HUD: two cooldowns, cars taken, arrow for the steering wish.
- Touch: the original layout (stick with automatic throttle, three buttons). The same places become Surge and Gulp for the storm.

Done when: someone who never saw the game knows after 10 s what to do, everything fits a small phone in landscape, `online.mjs` plays lobby, round, storm change, results and rematch with real clients.

### Integration (all three)

Two real clients first, then 8 and 12 with drawing off. Two rounds of play, look and fix. In this order: does the slam feel fair, does the storm feel powerful, is being last exciting.

## 6. Risks

| Risk | How bad | What to do |
| --- | --- | --- |
| Node-material renderer does not start, or compiles for many seconds (Windows with WebGL2 is the likely slow case) | High. I guess 1 in 4 that something serious shows up | Step 0 before anything else. Loading picture with progress. Simpler storm as plan B, about 2 h |
| Phones too slow | Medium. The original has a level for them: 15 steps, 0.3 resolution, 30 frames per second [code] | Measure on a real phone. No phone was available for this study |
| three r187 against 0.180 | Medium. Names exist, behaviour may differ | Compare pictures early. Bundling a newer three needs a download, ask first |
| Steering the storm is dull or too strong | Medium | Balance tool, then hands. Plan B is "Call the storm" |
| Bumps at 30 m/s with latency look rubbery | Medium | Only the own car moves on contact, screen separation `lv` hides the rest. Slams do not depend on bumps |
| 14,500 lines of view code with short names | Medium. Bugs in there are slow to find | Cut by script, patch only marked lines, keep the originals for comparison |
| Lab without a graphics card | Certain | Drawing off for most clients, few screenshots, the switch without ray march |
| Rights | Unknown. No author or licence text in the client, page says "Made with Spawnite" | Owner decides before release. The licence of the Archivo font file was not checked either |

## 7. Effort

About **3.5 hours on the clock for three agents**. An estimate, built up like this:

| Part | Minutes |
| --- | --- |
| Step 0, one agent, while A and C already write | 40 |
| Three packages in parallel. Writing is 15 to 20 minutes each. The time goes into 40 to 60 builds, tests and pictures each, one minute or more apiece because the storm is slow to compile without a graphics card. Package B is the longest | 80 |
| Integration with real clients | 25 |
| Two rounds of playtest, balance and fixes | 40 |
| Quality levels, phone layout, cover, final check | 30 |

Rules and network are the safe part: the maths exists, is pure and was made for 12 players. The picture is where the time can run away.

## 8. Checked and not checked

Checked by reading: all rules in `simulation.js`, view model, main loop, storm, cameras, HUD structure, bots, quality ladder, props, event emission, look settings, engine entry points.
Checked by small scripts: every three import exists in 0.180, no compute or storage buffers in `game.js`, engine calls in the view code, sound codec, file sizes, message sizes, the surge on paper.
Scripts: `/tmp/claude-0/s/473610495019/scratchpad/work/wave2/too-close/` (`check-imports`, `engine-uses`, `names`, `sizes`, `surge`, all `.mjs`, each runs in a second).

Not checked: anything that needs the game running. Not read in detail: car and land geometry and materials (`game.js` 5055-9464), most of the effects (10110-13758), `game.css`, the inside of the engine's post-processing.
I saw the one screenshot and no texture files, so nobody has looked for real brands in the textures yet.
