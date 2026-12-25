# galop: study for an online version

Where numbers come from: **[code]** read in the original source, **[calc]** worked out by hand or with a few lines of arithmetic,
**[model]** my own paper model of tag on horseback (not the game's code), **[guess]** experience, not checked.
The game itself was never run: no browser, no phone, no frame times. Line numbers are those of the original `game.js`.

## Verdict

- Original: a very good looking, short single-player horse race. About four minutes of racing in total. Friends would race side by side and hardly touch each other.
- Best online form: **hot potato on horseback, with wolves**. The last rider gets a string of sausages, a touch passes it on, and when the moon is full the
  wolves take whoever holds it. Taken players come back at once as wolves and hunt their friends.
- Approach: keep the drawing code, sound and track maths, port the race rules to a new simulation for many people.
- Fun: **7 of 10 if the chase from behind reads well on screen**, about 6 if it does not, about 5 for the plain race with friends [guess].
- Biggest unknown: the camera looks forward and the danger comes from behind. Test this first (section 5, step 0). There is a fallback mode.
- Effort: about 2.5 hours for three agents working at the same time (section 7).

## 1. What it is

A pseudo-3D race seen from behind the horse, on a five-lane dirt road, six riders. The horse runs by itself. You change lanes, hold GALLOP (uses stamina),
jump rails, hay and water or ride around them, collect horseshoes (three in a row give a burst) and rest in the slipstream of others.
Finish in the top three to open the next of four tracks: 660, 820, 960 and 1,120 m [code], about 43, 53, 62 and 72 seconds each [calc].
Three horses with different speed, stamina and handling. A trial mode against your own ghost. Text is Montenegrin, theme is the war of 1876.

Why it is enjoyable: the letterpress folk-poster look, hooves in step with the sound, only four controls, and a nice rhythm of galloping, resting and jumping.
What is weak: riders only block each other, there is no attack and no reason to look at anyone, and it is over quickly.

Controls: left/right or A/D, Space jumps, Shift or Up gallops. Touch: two arrows on the left, JUMP and GALLOP on the right, swipes also work.

| Fact | Value |
| --- | --- |
| Files | 26, 2.26 MB: music 1.5 MB, `game.js` 194 KB, 17 wav files 319 KB, 4 fonts 173 KB, `game.css` 53 KB |
| Engine | none. Canvas 2D, everything drawn by code, DOM and CSS for the HUD, WebAudio |
| Code | 4,765 formatted lines, one and two letter names. Readable with the map below |
| Runs without rendering | yes by reading: the race class uses no DOM, clock or `Math.random` |
| Seeded | yes. `Q(seed)` is the same algorithm as `shared/rng.js` (mulberry32) |

Beautified copies: `/tmp/claude-0/s/473610495019/scratchpad/work/wave2/galop/game.pretty.js` and `game.pretty.css`.

## 2. Code map

Source: `/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/galop/game.js`

### Rules (port these)

| Symbol | Line | What |
| --- | --- | --- |
| `F` `X` `J` `tt` | 1495 | lane width 2.04 m, half road 5.52 m, step 1/120 s, countdown 3 s |
| `te` `de` | 1499, 1520 | tracks, horses (sprint, cruise, drain, recharge, handling, leap) |
| `Pa` `$d` `ja` `ka` | 1558-1632 | hand-placed obstacles, horseshoes, bridges (bridges are only look and sound) |
| `Ud(index)` | 1644 | builds a track: `obstacles, shoes, bend(d), rise(d), bridges`. `bend` and `rise` are sums of sines, so any length works |
| `Ze(gate, x)` | 1676 | rider is beside the obstacle |
| `bd(id, mount)` | 1835 | rider state: `lane x vx d speed height vy stride energy pushing spent kick rattle landed gate shoe chain ...` |
| `Ke` `It` `it` | 1872 | horse length 2.76 m, width 1.12 m, gravity |
| `class st` | 1881 | the race. `pack[0]` is the player |
| `st.steer` `jump` `leap` | 1925, 1928, 1950 | input |
| `st.plan` | 1958 | bot brain: lane choice, jump timing with mistakes, stamina habits |
| `st.move` | 2005 | **one horse, one step**: lane spring, blocking, slipstream, stamina, hill, jump, obstacle, horseshoe, finish |
| `st.step` | 2098 | one step for everybody, rank, events |
| `ve` `dt` | 1787, 1733 | ghost recording, save in localStorage: drop both |

Lane change is a critically damped spring (10.7 x handling on the ground, 4.6 in the air, at most 6.95 m/s sideways). A hit halves the speed and shakes the rider
for 0.72 s. Slipstream works within 13 m in the same lane. A jump lasts about one second.

**"id 0 is me" is built in everywhere.** Change it here: rules 1911, 1921, 1947, 1955, 1980, 2002, 2047, 2054-2056, 2071, 2075, 2083, 2092, 2096, 2109;
scene 3241, 3255 (camera follows the first racer), 3272, 3319-3341, 3416, 3430, 3467-3471; vest colour 2345.

### Picture (keep the art, give it readable names)

| Symbol | Line | What |
| --- | --- | --- |
| `ne p D` and `T I R j N` | 176-187, 2130-2167, 2805 | offscreen canvas, polygon, ellipse, then line, path, rectangle, cached path, road quad |
| `C ce Le ue De Pe` | 236-530 | pine, rock, ridges, cottage, village, birds |
| `Vt(ctx, rider, x, y, scale, time, yaw, lean)` | 2323 | whole horse with rider. Uses `Rd` leg 2197, `Ma` neck and head 2225, `Ba` rider 2255 |
| `Qa` `St` | 2150, 2158 | six coats, six vests (12 vests needed) |
| `le` `rt` `nt` | 2401, 2483, 2574 | four palettes (noon, dusk, night, dawn), mountains, scenery stamps |
| `Md(track)` | 2709 | scenery from seed 828 + index, about 1.7 objects per metre [calc] |
| `class ot` | 2750 | camera. `project(d)` at 2791 gives `x, y, q` (pixels per metre), `unit` (art scale) |
| `Bd` `Ia` `Xa` `Zd` | 2925, 2857, 2812, 2968 | road, road strip, bridge strip, bridge rails |
| `Id` `Jd` `Xd` `gd` | 3046, 2984, 3013, 3140 | obstacles, horseshoe, finish gate |
| `class lt` | 3164 | scene: `advance` 3245, `horse` 3310, `dust` 3343, `draw` 3375 |
| `et` | 1485 | animated title cover, good as lobby background |

### Shell, sound, input

| Symbol | Line | What |
| --- | --- | --- |
| `ta(t)` | 4739 | **main loop**: accumulator, `step`, events to scene, HUD and sound, then draw |
| `Ve(track, trial)` | 4578 | **start and restart** |
| `class bt`, `press` | 3838, 3890 | HUD and input. `Yd` 3812 is the key map |
| `mt` `gallop` `event` | 3731, 3738, 3770 | sound. `gallop` puts each hoof on the stride |
| `Ut` | 3566 | music through a media element: replace |
| `ed` | 4716 | pauses on blur: remove, the host must keep running |
| 1-33 | | top-level `await` that loads the wav files: remove, the shared builder makes one classic script |
| 1026-1300 | | leftovers of a sibling battle game and history texts with links: drop |

Sounds by how the code uses them (I did not listen): 01 start and last 100 m, 02 hoof on wood, 03 whoosh, 04-07 hooves, 08 hit, 09 flourish, 10 countdown,
11 horseshoe, 12 start and finish, 13 chime, 14 landing, 15 tap, 16 water, 17 heavy breathing at speed. Music is about 1:48 long [calc].

## 3. Online design

**Galop: Don't Feed the Wolves.** "You don't have to outrun the wolves. Just don't be the one with the sausages."

A feast ride home through Vučji do, the "Wolf's Dale". War texts go, the cross and eagle emblems become a horseshoe. Art, rider names and place names stay. UI in English.
2 to 12 players, best with 5 to 8. Bots fill up to 6 riders. A match is 3 rides (noon, dusk, night) with 8 seconds of standings between. One ride lasts about 1:55 with 6 riders, 2:15 with 8 and 2:35 with 12 [calc], so a match takes 6 to 8 minutes.

**One ride**
1. 3-2-1, then 8 seconds of free gallop to warm up.
2. **"Don't be last!"** 4 seconds. Then a thieving magpie drops the sausages on the last rider. (Two strings with 7 to 9 riders left, three with 10 or more.)
3. **Hot potato**, 15 seconds with 7 or more riders left, 14 with 4 to 6, 12 with 2 or 3. The moon fills up as the clock. Touch somebody to hand the sausages over.
4. **Howl.** The wolves take whoever holds them: dust cloud, cap in the air, rider sitting on the road, horse trots home. No blood. Back to 2.
5. The taken player is a **wolf** with their own cap and vest colour after about 1.2 seconds. Nobody watches.
6. **Last ride.** One rider left: the village gate appears 320 m ahead and every other player hunts them. Three bites and the rider is down. About 17 seconds.

Counting the 3-2-1, the first sausages fall at second 15 and the first friend is eaten at about second 30.

**What players do to each other**
- *Pass:* steer into a neighbour or catch somebody from behind. The new holder fumbles for 0.9 s before passing on. The giver gets a short burst and cannot be handed any sausages for 3 s.
- *Holder:* the horse panics, 20.5 m/s against 18.4, for free. Releasing GALLOP reins in to 11.5 m/s, so a holder in front can drop back into the pack.
- *Dodge:* a rider in the air cannot be touched. A jump lasts a second, so it is a well timed escape, not a shield.
- *Shove:* steer into someone without sausages: they move one lane, you pay 8 stamina. If both steer at each other within 250 ms, more stamina wins. Off the road means a stumble in the bushes.
- *Block and slipstream:* as in the original.
- *Wolf:* bite from behind, the rider is 22% slower for 1.5 s, then 5 s pause. A jump or shove shakes the wolf off. The pounce is on the JUMP button.

**Points** (pickups are horseshoes, so the score is called points): 1 for each howl survived, 1 for a wolf whose bitten rider is taken at the next howl,
2 if that rider had handed *you* the sausages, 3 for winning the last ride. The third ride counts double. The leader wears a gold cap, so everybody knows whom to feed.

**Keeping the pack together:** tailwind up to +10% behind, headwind up to -7% in front. Up to four AI wolves trot behind the pack until there are enough player wolves. They only snap at riders who fall more than 35 m behind: a fright and a burst forward, no loss of points.

**Seeing behind you** (the critical part)
- Original camera: a rider 3 m behind you is drawn at 1.11 screen heights, off screen, and horses fade out completely 4 m behind you [code, calc].
- New camera: `follow` 14 m, `foot` 0.70 of the height, `q` and `unit` x 0.75. Feet of a rider 5 m behind are at 0.91, still visible [calc]. Keep them drawn to 8 m, half transparent when they cover you.
- Beyond that a **danger strip** along the bottom edge: one marker per lane, growing as the holder or a wolf approaches, within 30 m. Plus breathing and paws in the matching ear, and `input.vibrate()` on phones that support it.

**Controls:** as in the original, no extra button. On touch JUMP sits right above GALLOP: sliding the thumb up jumps and keeps galloping. Swipes come from `input.js`.

**Online life:** late join is a wolf within 2 seconds. A leaver's horse goes on as a bot and is given back on return. Host away: freeze and say so. Alone: same game with bots.
**Results:** podium, "most generous", "hot hands", "best wolf", "fed to the wolves by Ana, twice". New seed and look for the rematch.

**Priority 1 is this one mode**, with three looks, because the palettes already exist. Priority 2, same simulation:
- *Steal the Banner* (2:30, one point per second for the carrier, a touch steals it, last 30 seconds double, teams). Also the fallback if step 0 fails, because the target is in front of you.
- *Wedding Cup:* the four original tracks with shoving. Then mud on the screen, narrow bridges, pickups, hats.

**Start values, from the paper model** [model]. Eight simulated rides per row. The model has no jump dodges and no shoving, and its bots see everything, so real people will pass less often:

| Riders | Passes per string | First pass after | Never passed on |
| --- | --- | --- | --- |
| 6 | 5.3 | 1.8 s | 0% |
| 8 | 6.7 | 1.2 s | 0% |
| 12 | 7.5 | 1.1 s | 1% |

These rows use a holder speed of 21 m/s, 0.9 s fumble and 2 s protection for the giver. Three seconds of protection with 8 riders gave 5.9 passes, a 0.5 s fumble gave 7.6 (60 rides).
With a slower holder (19.5 m/s) 4% of the strings were never passed on. At the howl the pack was 16 to 22 m long (median) and 26 to 34 m in the most stretched tenth.
So the danger is too many passes, not too few. Hence the calmer start values above (20.5 m/s, 0.9 s, 3 s). That exact combination was not simulated.
The original horses differ too much for tag (sprint 18.1 to 19.7 [code]). Squeeze sprint to about 18.0 to 18.8 and keep the rest of their character.

## 4. Net model

**Who simulates what.** The host runs riders, bots and AI wolves with the ported `move` at 120 steps per second (4 per net tick of 30 Hz). Only the host decides touches,
passes, bites, howls and points. Every client builds the same road, obstacles, horseshoes and scenery from the seed.

**No interpolation in the past.** At 18 m/s a delay of 160 ms is 2.9 m, a whole horse length, and touches would look wrong. Each client takes the newest snapshot and runs
`stepRider` for all animals forward to `net.hostTime()` (usually 60 to 200 ms), then blends errors away with `exp(-10 dt)`.
A neighbour who changes lane in that moment can be wrong by up to 1 m, half a lane [calc, 150 ms at 6.95 m/s].

| Data | Channel | Size |
| --- | --- | --- |
| All animals: position, lane, speed, height, stamina, timers, flags, last applied command | `snapshot`, 15 per second | whole frame 245 bytes with 6 riders, 304 with 8, 424 with 12, each with 4 AI wolves [calc, real `pack.js`, wrapper approximated] |
| Traffic to each guest | | 3.6, 4.5 and 6.2 KB per second |
| Gallop held, wanted lane | `sendInput` | about 50 bytes. 15 per second up to 7 players, 14 with 8, 9 with 12 (budget formula of `net.js`) |
| Jump, lane change | `press(name, [counter, net.hostTime()])` | travels in the input frame |
| Pass, shove, bite, howl, taken | `ctx.broadcast` | about 2 to 6 per second [guess] |
| Lobby, seed, look, start time, moon, gate position, points | `shared` | small, only changes |
| Complete state including the running ride | `checkpoint`, every 4 s | 2 to 3 KB as arrays [guess], limit 8 KB. A reloaded host continues at most about 4 s back. "Make host" uses the same data by default |

**Two rules that make it feel fair**
1. *Commands carry the time they were made.* The host applies a jump or lane change as if it had started then (at most 150 ms back). Only that rider's own height and lane spring are moved forward, no world rewind.
2. *Verdicts wait.* An obstacle hit is decided 150 ms after the horse reaches it, a touch 120 ms after contact, so a jump that was pressed in time still counts (at 120 ms ping a press needs about 100 ms to the host with 8 players, 140 ms with 12 [calc]). The throw animation hides the wait.

`onSnapshot` does not tell the game which presses have arrived (only `time, local, reset`). That is why each rider record carries the last applied command number:
the client replays only its newer commands.

**Checks on the host:** lane in -2..2, one lane per command, command time never in the future and counted as at most 150 ms old, jump only on the ground, all numbers finite.

## 5. Work packages

Folder `/home/games/online/games/galop/`. Copy the structure of `/home/games/online/shared/example/src/main.js` (list the steering axis, guard early callbacks).

**Step 0, before the split, about 20 minutes, one agent:** skeleton (`onvo.json`, `package.json`, `build.mjs`, `src/const.js`, `src/contract.js`, `src/strings.js`) and a rough solo ride:
original drawing code, new camera, five bots, sausages, no polish. **Question: do you notice in time who is coming from behind, on a phone?** If not after two camera attempts, build *Steal the Banner* first.

The contract between simulation and picture:
```js
view = { time, look, track, me, moon, gateAt, phase,
  animals: [{ i, form /* rider wolf down */, d, x, vx, speed, height, stride, energy, lane, coat, vest, name,
              holder, safe, bitten, kick, rattle, wet, landed, pushing, spent }] }   // AI wolves use i from 100
events = 'pass' | 'shove' | 'clash' | 'bite' | 'howl' | 'taken' | 'jump' | 'land' | 'hit' | 'splash' | 'shoe' | 'streak' | 'gate'
```
`stride` is computed on each client from speed and is not sent.

**Package `sim`: rules and network**
- Files: `src/sim/{track,rider,ride,bots,wolves}.js`, `src/net/{schema,session,predict}.js`, `test/*.test.mjs`
- Port `move` to a pure `stepRider(rider, command, world, others)`. Port `plan`, then add chasing, dodging and the scramble. Track generator: `bend` and `rise` from `Ud` with a seed, an obstacle every 55 to 80 m,
  rails across all lanes only one time in five, horseshoes never within 9 m of an obstacle (rule from `Ud`), 3,400 m long.
- Ride and match phases, points, late join, bots that take over, checkpoint, prediction.
- Done when: `stepRider` equals the original `st.move` on the four original tracks for 60 seconds of scripted input (record the original once in Node); a whole match passes in `fake-room` with 2, 6 and 12 seats at 150 ms, jitter and 5% loss,
  with drop, return and "Make host"; 300 bot rides give 4 to 8 passes per string, under 5% never passed, 110 to 170 s per ride.

**Package `view`: world, animals, sound**
- Files: `src/view/{paint,horse,wolf,rider,road,scenery,mountains,lens,scene,sprites,fx}.js`, `src/audio/*`, `art/*`
- Port lines 176-530 and 2129-3476 into named modules without changing the look. Remove all "id 0" assumptions. New camera.
- New art: wolf from behind (start from the leg function `Rd`), swinging sausages, 12 vests, gold cap, magpie, dust-cloud tumble, rider on the road, howl moment (slow motion, moon, dark edges).
- Sound: keep the hoof system for the nearest four animals, new howl, whinny, growl and pass sounds as `audio.js` recipes. Music as a decoded buffer (`{ url, volume }` without `stream`).
- Village scenery around the gate is a second small list, placed when `gateAt` is known.
- Done when: a demo page shows 12 animals, a howl and a last ride at 1280x720, 390x780 and 780x390, and the holder 5 m behind is obvious in a still picture.

**Package `shell`: flow, HUD, controls, presentation**
- Files: `src/main.js`, `src/ui/*`, `src/input.js`, `README.md`, `art/CREDITS.md`, `art/cover.jpg`, `test/online.mjs`
- `stage.js` with the `parchment` skin and the original fonts, the animated cover (`et`) behind the menus, horse choice as lobby `picks`.
- Moon clock, danger strip, stamina, "you have the sausages" state that nobody can miss, pack order, wolf HUD, standings, results with awards, first-ride hints.
- Done when: title, lobby, three rides, results and rematch work alone and with three real clients including a late join and a return.

**Integration order:** `sim` alone with bots, then `view` on the real state, then two clients, then the feel of touches at 120 ms, then balance.

**Acceptance list**
1. A new player understands "touch somebody to get rid of it" without reading, within the first string.
2. First friend taken within 60 seconds of pressing Start. Nobody waits longer than 2 seconds without control.
3. A jump pressed in time never counts as a hit at 120 ms. A touch on my screen is a pass in at least 9 of 10 cases.
4. No page errors and no `net.stats` warnings with 12 seats. Snapshot under 600 bytes.
5. Phone portrait and landscape playable with two thumbs.

## 6. Risks

| Risk | Why | What to do |
| --- | --- | --- |
| Danger from behind is not readable | the art and camera were made for looking forward | step 0, danger strip, sound. Fallback *Steal the Banner* |
| Touches feel unfair | contact at 18 m/s with delay | section 4: prediction, time-stamped commands, waiting verdicts. Test at 120 and 200 ms |
| Too hectic or repetitive | one rule, many passes, five lanes | fumble and protection times, three looks, wolves, last ride. Second mode if time allows |
| Wolf looks foreign | I found no wolf drawing in the other 2D games of the library (3D models not searched), and the style is strong | same outlines and colours as the horse, compare side by side early |
| Slow on phones | every frame draws about 2,000 small road polygons, about 270 stamps and about 125 shapes per horse [calc]. Twelve riders and four wolves instead of six horses is about a third more than the original. Not measured | far animals as sprites, less road detail (threshold `q > 8` in `Ia`), canvas capped at 2.1 million pixels as in the original |
| Theme | 1876 war, church, cross and eagle | neutral emblems, no war texts, keep the landscape |

**No hard blocker found.** Work that must be done: remove top-level `await`, localStorage, fullscreen calls, pause on blur and media-element music. New wolf art and howl. All texts to English.

**Licences:** code is MIT, "Copyright (c) 2026 Stevan Bogosavljević" (text in `index.html`). Fonts are Vollkorn and Source Sans 3, both OFL. The page does not carry Adobe's line for the second one, add it: "© 2023 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'" (read from the font file). The tag inside `track.mp3` names Google Lyria,
title "Vjetar u grivi". The page does not say separately whether the MIT licence covers the music. Record all of this in `art/CREDITS.md`.

## 7. Effort

About **2.5 hours on the clock for three agents**, working in parallel after step 0. An estimate, built up like this:

| Part | Minutes |
| --- | --- |
| Step 0, one agent | 20 |
| Three packages in parallel. Each writes about 120,000 to 150,000 tokens (15 to 18 minutes) and needs 40 to 60 builds, tests and screenshots at about a minute with the browser queue | 55 to 75 |
| Integration, two real clients | 15 |
| Two rounds of playtest and fixes | 25 |
| Polish, cover, final check | 20 |

The rules and the drawing are low risk, because working code exists. The uncertain part is tuning the chase until it is funny.
A plain online race would take perhaps half of that [guess], but I would not build it: people would play next to each other, not with each other.

## 8. What was checked

- Read: `game.js`, `game.css`, `index.html`, the shared library, the example game and the platform docs. Every line number above was looked up again in the original file.
- Ran only small arithmetic: the paper model (about a minute of low-priority CPU in total), snapshot sizes with `shared/pack.js`, and the headers of audio and font files.
  Scripts: `/tmp/claude-0/s/473610495019/scratchpad/work/wave2/galop/{paper-model,bytes,fontnames}.mjs`.
- Not checked: the original in a browser, speed on any device, how the game sounds, whether touches feel right, whether people laugh.
