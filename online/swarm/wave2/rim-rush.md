# rim-rush: study for an online version

Study by reading only. The game was never executed. Section 12 says what is checked and what is an estimate.

R = `/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/rim-rush` (read-only original)
W = `/tmp/claude-0/s/473610495019/scratchpad/work/wave2/rim-rush` (my extracted modules and tools, scratch)
Line numbers without a file name mean `R/assets/game.js`.

## 0. Verdict
- **Build it.** Fun 8/10: about 8.5 with 2 to 4 friends, 7.5 with 5 to 8, 6 with 9 to 12. Recommended capacity **8**.
- The capture contains a complete arcade basketball simulation that is seeded, runs at a fixed step and was already used for lockstep online play. That is rare and worth more than any new core.
- Approach: **patch the original client**. Lift out simulation, figure animation, effects and parts of the arena. Replace all people, brands, menus, input and network code.
- The weak point is art. All six player models are likenesses of real NBA players in team kits and cannot ship. No replacement models are in the capture. New characters decide whether this looks premium.
- About **4 hours wall-clock for three agents in parallel**, roughly 10 agent-hours summed. Much of that is waiting for Blender and browser slots on this busy machine.

## 1. What it is and why it is fun
Arcade 2 on 2 basketball in the spirit of NBA Jam: side-on broadcast camera, big-headed players, 12 second shot clock. You hold and release to shoot, chain dribble moves, throw alley-oops, dunk over people, steal, block and shove. A quick match lasts 2 minutes, a pickup match goes to 21.

It works because every possession takes 5 to 8 seconds and ends in something loud. There are 9 dunk styles with variants, 16 dribble moves with combos, ankle breakers, posters that knock the defender down, and a "hot" state after two unanswered baskets. Shoves cost turbo, so greed is punished. All animation is procedural and reacts to contact, so nothing looks canned.

Controls today: WASD, Shift turbo, Space shoot/block, J pass/switch, K dribble/steal, H push, L cut, U screen. Touch has a stick plus 5 buttons. Eight actions are too many for newcomers (see section 5).

## 2. Files (measured)
| What | Size | Use |
|---|---|---|
| whole folder | 50 files, 30.9 MB | |
| `lineups/nba/**` | 21.5 MB, 9 files | **never ship**: real people, team logos |
| `assets/game.js` | 2.64 MB, 66,927 lines | formatted, minified names, three.js r188 bundled in lines 1 to 25,000 |
| `assets/idles-*.json` | 1.95 MB | 9 generic idle clips (Chatting, Watching, Music...). Good for lobby and bench. Quantise it |
| `assets/heads-*.webp`, `profiles-*.png`, `cotton-*.webp` | 1.40 MB | 48 generic crowd faces with mouth and blink, head shapes, cloth. Needed by the crowd |
| `arena-v1.mp3` | 581 KB | clean sound bank. Sprite table `Tz` at 56865: ball, shoes, glass, iron, net, slam, horn, cheer, gasp, groan, claps, whistles, organ, brass, drums |
| `arena-chants-v1.mp3` | 259 KB | **never ship**: only played for the two real teams (57215 ff.) |
| `title`, `poster`, `deck`, `matchup`, `roster`, `badges`, `control-icons`, `mark`, `ball.svg` | 1.7 MB | original fictional art in a strong teal and orange pier style. Ship. It also serves as concept art for four characters |
| `nba-okc-*.webp` | 231 KB | **never ship** |

Referenced but **missing**: `hoop-C_5agMip.glb`, `boardwalk-DV5-Bpw6.glb`, `pier.png` (sky) and the four fictional player models.
The capture has no licence or credit text for this game. Say so in `art/CREDITS.md`.
Expected package: 12 to 15 MB, about 45 files.

## 3. Code map
| Topic | Where |
|---|---|
| **Match and physics step** | `class MR` 52306. `constructor(roster, seed=239, format)` 52355, `step(home, dt=1/120, away)` 52372, `playerStep` 53304, `move` 53245, `contacts` 53623, `defense` 53732, `made` 53768, `flight` 53862, `give` 53149, `setup` 53146 |
| **Player state** | `class TI` 49406, about 75 fields. `act` is one of run, catch, pass, load, follow, dunk, block, swipe, bump, cut, spin, flip, stumble |
| **Seed** | `MR.seed`, generator `Ry(game)` 33697. No `Math.random` and no clock in the simulation |
| **Input** | neutral record `EI()` 49637: `x z sprint boost shoot pass skill call screen contact`. Edge helper `DI` 49649. Key and touch class `jB` 57687 |
| **Main loop** | `bY` 64330: frame at 64343, fixed steps in `g`, visual interpolation class `yY` 64253, `start` 64409, started at 66919 |
| **New match / restart** | `rJ(roster, arcade, seed)` 63504, restart `m(roster)` near 66745: simply `new MR(...)`, then clear HUD and arena |
| Rules | win test `L0` 28092 (21, by 2), next period `R0` 28095, `tv` 28109, tip-off `N0` 27995 |
| Ball | state `yb` 35063, in hand `Sb` 35101, passes `jI` 49666, `w0` 27849, `E0` 27915 |
| Shots | window `nL` 49755 (half-width 12 to 115 ms), start `iR` 50130, release `aR` 50192, steal and block `sR` 50251 |
| Dribbles, dunks | `CR` 50330, `TR` 51942, `kR` 52158. `lF` 48771, `uF` 48784, `pF` 48868 |
| Contact | knockdown `_F` 48915, hard hits `xF` 48946, edge push-back `pI` 49126, shove inside `playerStep` 53360 (0.27 turbo, 2.5 s cooldown `cR`, lunge at 4.1 m/s) |
| AI | inside `MR.step` 52526 to 53083, levels Rookie, Pro, All-star |
| Figure | `class gA` 43834, `pose(game, player, ...)`. Loader and rig rules `OS` near 38661, joint list `n6` 34482 |
| Effects | `rz` 54080, confetti `zR` 54040, trails `m1` 26543, jump rings `S1`, dust `w1`, camera impact `E1` 26734, replay `F3` 34230 |
| Arena and camera | `class iz` 54324. Indoor arena builder up to 55224, pier builder 55226 to 56088. Quality governor `L3` 34440 |
| Sound | `Mz` 57346, crowd logic `jz` 57192 |
| Original online client | bit order `EU` 59831, socket class `OU` 59842, frame and state restore 66856 ff. |

**Ready for the team:** `W/{sim,figure,effects,arena}.extracted.mjs`. These are the dependency closures of `MR`, `gA`, `rz` and friends, and `iz`, with real `three` imports. Each symbol carries its original line.
- `sim` has 371 symbols and 13,353 lines. It uses only JS built-ins: no DOM, no three.js.
- No mutable state lives outside the match object except three memo caches, so several courts and rollback copies can coexist.
- All four files parse, their imports and exports match, and nothing writes to an imported binding. **They have never been run.**
- Recreate or change them: `node --expose-internals W/tools/extract.cjs <game.js> <out.mjs> MR,EI,...` for the simulation (export list in `W/sim-exports.txt`), `node --expose-internals W/tools/view.cjs <game.js> <out folder>` for the rest.
- Bundled three.js is r188, installed is 0.180. Watch Reflector, shadow type and `setDrawingBufferSize`.

## 4. What must go
- Real names and data sit in 10 symbols of the simulation closure (100 KB): `zh ab rb Rv OP kP Lv wP Dm Pv`. `Pv` (78 KB) and `wP` (14 KB) are pure tables about real players.
- About 20 symbols of the figure closure and 36 of the render closure mention leagues, teams, people or sponsors: Paycom, Frost Bank, team logos, ESPN addresses. Most of the figure's part is roster data (`pv mv hv gv yv`, 235 KB). `My` 33422 and `jy` 33412 set the teams the figure looks up.
- The indoor crowd prints both real team logos on shirts (`dN` 46152, images `okc` and `sa` from `gP`). Pass our own marks.
- The jingle table `Oz` 57029 is keyed by real clubs. The generator `Az` is generic.
- Even the fictional players use real people as AI profiles (`shai`, `chet`, `castle`, `wemby` in `zh` 25786). Write new profiles under new keys.
- The 32 badge names copy a commercial series. The pictures are fine, the names need replacing.
- Add a test that searches `dist/` for a banned word list. `W/tools/names.cjs` has a start. One false alarm exists: a dunk called "Thunder swing" (34713), just rename it.

## 5. Online design: "Rim Rush: Pier Night"
**Pitch.** Two on two on a floating court at sunset. Dunk on your friends, or shove them into the sea.

**Rule number one:** one person is one body. Nobody switches players, empty places are bots.

**Signature mechanic: shove and overboard.** A shove floors the person it hits, the ball comes loose. The near sideline and both baselines are open water: whoever is floored in the last metre slides in with a big splash and climbs out after 1.8 s. A painted stripe marks this danger strip. The far side is the stand, there you bounce back. This is what people will shout about on voice chat, and it separates the game from a plain sports title. It has a lobby switch, default on.

**Controls: stick plus three buttons.** The meaning follows the situation and the button shows its current word.
| | You have the ball | Your mate has it | Defence |
|---|---|---|---|
| A (Space) | Shoot, dunk near the rim | Jump for lob or rebound | Block |
| B (J) | Pass, with turbo near the rim: alley-oop | Call for the ball | Steal |
| C (K) | Dribble move by stick direction | Screen | **Shove** |
| Turbo (Shift, or stick to its edge) | sprint, power dunk | sprint | sprint, higher jump |

On defence you can shove any opponent, not only the one with the ball. In the lobby each person can choose "Relaxed timing" (wider shot window), so mixed groups stay fair.

**Modes**
1. **Quick Court, 1 to 4 people.** One court, 2:30 on the clock, overtime is "next basket wins". Four people have exactly three ways to pair up, so every rematch swaps partners. After three matches the best personal score takes the crown, about 9 minutes in all.
2. **Pier Night, 5 to 8 people.** Two courts at once, 1:40 each, same clock. After every round you move up to Centre Court or down to Dock Court by personal points, so you keep meeting new partners and rivals. With 5 or 6 people: four rounds, the last counts double. With 7 or 8: three rounds, then a 2 minute final of the top four. A night takes about 9 minutes.
3. **Practice, alone.** Bots at three levels and a 40 second guided start: shoot, dunk, shove a bot into the water.

**Nobody waits.** There is no queue. Both courts share a jumbotron line ("Mia dunked on Tom, Dock Court"). Only the final has spectators, and they act: throw a beach ball onto the court (once per 12 s, trips whoever touches it), make noise for one side (15% faster turbo refill) and bet 1 or 2 ladder points before tip-off. Late joiners replace a bot at the next dead ball.

**Escalation and comebacks**
- Two unanswered baskets make a team hot for 18 s (exists).
- Rip tide: a team trailing by 6 or more gets full turbo after each conceded basket, and its next dunk counts 3.
- Between rounds everyone votes on one of three twists. All are plain multipliers: golden rim (+1 for 10 s of every 30), endless turbo, slippery deck, bumper night (harder shoves), sticky hands (longer steals), showtime (+1 the first time a team uses a dunk style).

**Personal points:** win 3, draw 1, court MVP 1, overboard 1 (max 2 per match).
**Awards:** Poster King, Pickpocket, Brick Wall, Lifeguard (most people sent swimming), Best Duo, Soaked.
**Reason for a rematch:** new partner, your new court, the crown on your head, twist vote.
**First minute:** link, pick a character, tip-off after 10 s with a timed jump, first shove about 3 s later.

**Rejected**
- Winner stays: people wait.
- Everyone for himself to 21: rules and AI are built for teams.
- A new dunk brawler: throws away the best part.
- 3v3 in the first version. It is a realistic later step: only 41 places assume two per team (`id ^ 1` in 16, `team * 2` in 15, parity in 7, contact matrix in 3), but the AI needs spacing for a third body. List: `W/tools/pairs.cjs`.

## 6. Net model
**Inputs are synced, not poses.** The figure code reads the whole match object, so every page needs a full simulation anyway. The original did the same: 60 input frames per second, two 120 Hz steps each, a shared seed and now and then a full state.

**Host** (`createNet({ tick: 60, snapshotHz: 15, inputHz: 15 })`)
- Runs one `MR` per court, two steps per tick, and orders everyone's inputs. It alone decides.
- Push frames from the `input` callback into a queue per seat, because it runs once per received message. Return a truthy value so the 800 ms timeout still works, then hand the body to a bot.
- One queue frame is used per tick. Target depth 5 frames (83 ms, a message arrives about every 70 ms), adaptive from 4 to 9. If empty, repeat the last input. If too deep, drop only a frame that equals its neighbour. **Press lengths must survive exactly**: a shot window is as short as 24 ms.

**Bytes**
| Message | Content | Size |
|---|---|---|
| guest to host, 14/s | first frame number and the last 16 frames of 2 bytes (stick byte, button byte) | about 90 B |
| host to all, 15/s, per court | tick, mask of human bodies, last 32 frames x 4 bodies x 2 bytes, state hash, commands | about 400 B |
| two courts with wrapper and acks | limit 1,700 B | about 950 B |
| three courts | | about 1,350 B |
| full state, late join or repair | exact numbers packed as Float64, `ctx.send` | about 5 KB (estimate), limit 7.4 KB |
| checkpoint | ladder, lobby, and score, clock, possession, stats per court | about 1.5 KB |

- 32 frames are 533 ms, so seven lost messages in a row do no harm.
- Rates under the room budget as `net.js` divides it: 15/s per guest up to 7 people, 14.1/s with 8, **9/s with 12**. At 9/s the queue needs about 120 ms, which is why 12 is only a stretch.
- Everything that changes the simulation travels inside the frame stream with its tick: a bot takes over a body, a beach ball lands, noise bonus. Twist and seed are fixed before tip-off through `shared()`.
- Send raw buttons and turn A, B, C into actions **inside the step** from the current state. If the client did it, a turnover during the message's trip would turn a shove into something else.

**Guest**
- Simulates only its own court and keeps two matches: `confirmed` (only confirmed frames) and `shown`.
- On each snapshot: advance `confirmed` by about 8 steps, copy it to `shown`, re-run about 26 to 30 steps with its own recorded inputs and the others' last ones.
- That is about 650 steps per second against 120 without prediction. If a phone spikes above 4 ms, do it on every second snapshot.
- Corrections: keep the offset per body, fade it over 120 ms, snap above 0.9 m. The ball in hand follows its carrier.
- Show at once: own jump, release, shove, steps, sounds. Show only when confirmed: score, steal, block, knockdown, overboard, hot, end. Remember shown events by tick and index, so re-runs stay silent.
- Copying must be deep for `ball` with `delivery`, `players[]` with `drive handle fromDribble shove clock press impact swat reach`, `tip`, `screen`, `book` with `scouting`, `memo`, `prev`, `events` and the score arrays. The original restore at 66856 names the classes to re-attach.

**Same result in every browser.** The simulation uses sin 81, cos 50, hypot 72, atan2 24, exp 9 and `**` 39 times. Browsers differ in their last digits, so replace these with a small module of plain arithmetic (`dmath.js`) in simulation code only. Hash twice per second. On a mismatch the host sends that guest the full state.

**Host change or reload:** restart the current possession from the checkpoint with score, clock and ladder.
**Plan B** if prediction feels bad: no re-simulation, 3 frames of input delay for everyone, own feedback by sound and animation only.

## 7. Four people in a simulation built for two
Today `duel` allows one person per team who switches bodies. Change `step(home, dt, away)` to `step(inputs[4], dt)` with `human[4]` and `prev[4]`:
| Line | Today | New |
|---|---|---|
| 53091 | `prev`, `prevAway` | `prev[i] = {...inputs[i]}` |
| 52526 | AI for all but `active` and `opponent` | AI if `!human[id]`, also while a pass flies to this body (auto-gather) |
| 53086, 53314 | input and edges by team | by `id` |
| 52476 | pass on defence switches `active` | remove |
| 53156 `give` | moves control to the ball | remove for people |
| 53130 to 53138 | `rival`, `human`, `cpuLevel` | from `human[id]` and a level per bot |
| 52522 | screen order from the team's one input | from the ball handler. A human mate gets a ping, a bot obeys |
| 28028 to 28046, 28079 | tip-off uses both team inputs | inputs of bodies 1 and 3 |
| 52411, 52414 | skip and celebration keys | any human, scorer's mate |
| 53601 | shoe squeak only for `active` | every body |

- A lob to a mate finishes by itself in `flight` (53862). For two people add: A pressed within 150 ms before the catch gives "Perfect oop" and 6 s of hot.
- New format `pier`: clock from the rules object, sudden death in overtime, no 21 limit (`L0`, `R0`, `z0`).
- **Shove.** Today a hit floors someone at most once per 9 s in the whole match (limit at 53710) and never the ball carrier (`xF`). New rule in `contacts`: a body in `bump` that touches an opponent calls `_F` on it and releases the ball. The victim is then safe for 1.5 s.
- **Overboard.** A floored body slides about speed / 3.8 metres (friction 0.968 per step, 53554), so 4 m/s carries it about 1 m. Three clamps hold bodies on court in live play: 53596 (`playerStep`), 53725 (`contacts`) and `pI` 49126. If a floored body crosses an open edge outwards, set `over = 1.8` instead of clamping. Keep `act = 'stumble'`, so figure and AI already know it, then climb out with 0.5 s of protection.
- Rings under the players and camera focus read `active` and `opponent` in `iz.frame` (56290 to 56500). Draw one ring and name tag per person instead.

## 8. Asset contracts
**Characters.** Direction: vinyl toys. Big heads and hands, chunky shoes, flat colours, no realism. It fits the 2D art, hides low detail and avoids any likeness.
- One GLB each: one skinned mesh, one primitive, one standard material with a base-colour map, POSITION NORMAL UV JOINTS WEIGHTS, facing +Z, feet at 0, arms about 45 degrees down. 8k to 12k triangles, 1024 px WebP, under 900 KB. The originals have 32k to 35k.
- Exactly these 40 joints: Pelvis, Spine, Neck, Head, HairBase, HairTip, and with `_L` and `_R`: Clavicle, UpperArm, Forearm, Hand, Thigh, Shin, Foot, and Thumb, Index, Middle, Ring, Little each with a Tip (`IndexTip_L`). The loader seems to use only joint positions.
- Reference positions of the tallest original in metres (x left, y up): Pelvis 0/1.22, Neck 0/1.60, Head 0/1.73, HairBase 0/2.06, UpperArm .20/1.58, Forearm .34/1.33, Hand .51/1.07, Thigh .12/1.03, Shin .15/.71, Foot .20/.20.
- Toes and shoulder helpers are added by the loader only if the rig id contains `/`. Test both forms with the stand-in.
- Each player needs `motion` as built by `Oy` 33164: family (compact, wing, long, post), role, cut, shot, `build {height, arm, leg}` in metres matching the mesh, gait, manner from `kv`, burst, bounce, lane, floor, load, force, and `profile` with 28 ratings and `style {three, pullUp, kick, cut}`.
- Eight characters, two per family. Jett, Nico, Rio and Ace exist as 2D art, four are new. **Start with four.** Two kits per character through a tint mask, not two textures.

**Arena.**
- Take from the code: court floor canvas (55616), Ferris wheel, boats, planes and fireworks (55296 to 55606), procedural hoop `aM` 44809, the indoor stand with its procedural crowd.
- The pier's own crowd takes its bodies from the missing GLB, so use the indoor crowd instead.
- Build new: deck with a visible edge, water with foam, sky, lamps, palms, two stalls, jumbotron, beach balls, ladder for climbing out.
- Dock Court is the same set at night with string lights.
- Budget: 150 draw calls, 250k triangles with four players.

## 9. Work packages (no shared files)
**A. Simulation and net**
- `src/sim/`: `core.js` (from `W/sim.extracted.mjs`), `match.js` (4 inputs, `pier` format, overboard, twists, commands), `roster.js` (8 original profiles), `dmath.js`, `state.js` (copy, pack, hash)
- `src/net/`: `rules.js` (courts, pairing, ladder, final, votes), `queue.js`, `predict.js`
- `test/{sim,state,net}.test.mjs`

**B. Characters, arena, picture**
- `art/blender/*.py`, `art/export/*`, `art/CREDITS.md`
- `src/view/`: `figure.js`, `arena.js`, `crowd.js`, `water.js`, `fx.js`, `quality.js`
- Delivers a stand-in body with the 40 joints first, within 20 minutes, so A and C never wait.

**C. Game shell**
- `src/main.js`, `src/ui/*` (on `stage.js` and `lobby.js`), `src/input.js`, `src/audio.js`, `src/view/camera.js`, `src/style.css`
- `onvo.json`, `package.json`, `build.mjs`, `README.md`, `test/online.mjs`, `art/cover.jpg`
- Lobby with character pick, twist vote, results, ladder, crown, crowd actions, tutorial, jumbotron line, own short jingles with the generator `Az`.

**Interfaces, fixed in the first 15 minutes**
- `createMatch({ roster, seed, rules, human }) -> match`
- `match.step(inputs[4], commands)`, `match.events[]`
- `copyState(to, from)`, `packState`, `unpackState`, `hashState`
- `view.frame(match, dt, { me, seats, offsets })`

## 10. Gates and time (wall-clock)
| At | Must be true |
|---|---|
| 0:30 | **Gate 0.** The extracted match plays bots against bots in Node for 2 minutes, a copied state continues with the same hash, step time and state size are measured, the stand-in body goes through `gA.pose` |
| 1:30 | Four people and bots on one court in `fake-room` with 80 ms latency, jitter and loss. No hash mismatch in 5 minutes. Playable with stand-ins |
| 2:30 | Four finished characters, new arena, lobby to results to rematch, overboard |
| 3:15 | Two courts, ladder, final, crowd actions, eight characters, phone layout |
| 4:00 | Full online test, cover, polish |

If Gate 0 fails for more than an hour, stop and choose another game. Without the original simulation the rules, the AI and the dribble and dunk animation would all have to be written and tuned from zero, which is a different and much larger project.
Cut in this order: 12 people, noise and bets, twists beyond three, characters five to eight, the final (use double points instead). Never cut overboard, partner swap or bots.

## 11. Risks
1. **Character quality (high).** Eight rigged, appealing characters from scripts are hard, and procedural animation shows every bad weight. Start with four, judge by dunk close-ups early.
2. **Feel at 150 to 250 ms (medium to high).** Steals and blocks between two guests can be corrected after the fact. Test with real delay from hour 1:30. The host has a small advantage, 2 frames of input delay for the host soften it.
3. **Extraction surprises (medium).** Strong static evidence, never run.
4. **Real names slipping through (medium, serious if it happens).** Banned word test in the build, a look at every texture.
5. **Phones (medium).** Four figures, shadows, reflection, crowd and re-simulation together. Quality governor exists, limits in section 8.
6. **Balance of shove and overboard (medium).** This is the one deliberate rule change, and a shove that always floors can choke normal play. Tune cooldown, turbo cost and reach early with bots: aim for one or two splashes a minute per court and at least 60% of possessions ending in a shot.
7. **Skill gap (low to medium).** Shot timing favours regulars. Relaxed timing, bots, partner swap and rip tide help.

## 12. Checked and not checked
**Checked by parsing the code (no game code executed):** file sizes and missing files, closure of the simulation and its free globals, no random or clock calls, no outside state except memo caches, count of math functions, places with two-per-team assumptions, mentions of real names, syntax and import/export match of the extracted files, joints and triangles of the six GLBs, rate formula in `shared/net.js`.

**Estimates:** step time, state size, message sizes (calculated from the layout above, not measured), prediction feel, phone performance, package size, hours.

**Not done:** running the simulation, opening the game, listening to the audio. That the chants belong to real teams follows from the code that plays them.
