# crystal-garden: study and online plan

Written from reading the code. The game was not run, nothing was measured on a device. Three kinds of numbers appear below:
**(code)** read from the source, **(calc)** computed from loop counts or by exact enumeration of the rules proposed here, **(guess)** a starting value to tune.

## 0. Verdict

- The original is a beautiful, calm, single-player collecting toy. There is no opponent, clock, physics or way to lose. Put online as it is ("visit my garden") it is parallel solo play: fun 3 of 10.
- Worth keeping: 47 procedurally grown gems with a very good refraction shader, the seed + nutrient recipe table, UV light, the garden building kit, the harp sounds. All of it is 0.28 MB of readable code.
- Best pivot: **Too Many Gardeners**, a real-time party game. Everybody is a big garden glove on one small island, grabbing, stealing, tugging and slapping over jugs that pour into crystals when the bell rings.
- Expected fun: **6.5 of 10**, 7 if the tug-of-war and the bell feel great. It is a new game that borrows the gems, so it carries design risk. If wave 2 has few slots, games that already have a fun multiplayer core should go first.
- Effort: about **3 hours elapsed for three agents** (section 9).

## 1. What the original is

- 宝石の種 / Crystal Garden v1.4. Pick 1 of 6 seeds, give 1 of 5 nutrients on each of 7 "days", watch the crystal grow on a floating island, get 1 of 47 minerals (42 real, 5 fantasy), inspect it under a movable lamp and 365 nm UV, fill an encyclopedia, save a picture.
- Camera: orthographic, drag to turn, wheel or pinch to zoom. Input: buttons only. A run is 7 taps: about 14 s at the fastest, 30 to 60 s normally.
- Why people like it: the gem looks precious, the result is a small surprise, the reveal is a ceremony, the collection has gaps to fill.
- 3 files, 278,444 bytes: `game.js` (6,224 readable lines, one IIFE), `index.html` (547 lines, mostly CSS and dialogs), an offline launcher. No images, audio, fonts or libraries. All text is Japanese.

## 2. Code map (`games/crystal-garden/game.js`)

| Lines | Symbols | Use for us |
|---|---|---|
| 36-129 | WebGL2 context `g`, vector maths, `key`, `R(a,b)`, `pick`, `program/use/U/tex` | Context is created at load and throws without WebGL2: extract maths and random first, or nothing imports in Node |
| 130-239 | `common` (ortho vertex shader), `noise`, `shadowProg`, `world` | Surface kinds 1 rock, 2 turf, 3 foliage, 4 brass, 5 glow, 6 water, 7 waterfall, 8 trunk, 9/10 matrix rock, 11 pyrite. Normals are not rotated by `model`: patch before drawing anything that turns |
| 241-281 | `verts`, `tri`, `quad`, `bake`, `release`, `draw`, `setup` | 10 floats per vertex, not indexed. Let `bake()` return the Float32Array and all geometry becomes pure |
| 284-689 | `stack pillar branch stone leaf petals garden vine shrineLamp blossomTree ruin`, `island()` with `key = 816` | The kit for our bigger arena. The original island is about 7 x 5 units and 75k triangles (calc), of which the tree is 27k and the terrace 23k |
| 691-1494 | `glass` program, modes 0-30 | The jewel. Rays through up to 36 clip planes, copies the framebuffer once or twice per frame. Heavy: one gem on screen is fine, six are not |
| 1498-1717 | `clippedFace cutEdges convex form` | Crystal shapes |
| 1719-2256 | `seeds sc food fc db affin rare studies recipes` | All data |
| 2259, 2268 | **`studyFor(run, counts)`, `result(run)`** | The whole rule set, about 40 pure lines |
| 2281, 3205, 3382 | `studyModel`, **`habit(id, personal, hydration)`**, `seedMesh` | Specimen builder. The rock base alone is 12k or 18k triangles (calc), the crystals come on top. Kind 45 walks a 114^3 grid (1.48 M cells, about 96k triangles): use a 64^3 grid when it is built live |
| 3402-3625 | `uvPairs naturalVariant reaction` | UV colours and rare variants |
| 3649 | **`render(t, small, frameZoom)`** | One draw per crystal part, 11 to 36 parts |
| 4003-4240 | `note music unlock breath strings bell sound finaleScore` | Synthesised harp, strings, bell |
| 4357-4581 | `openCeremony advance radiance` | Reveal choreography worth copying for the harvest |
| 5324 | **`state = { archive, run }`**, run `{ id, seed, care[], kind, date }` | Player state |
| 5359 | `thumb(rec, i)` | Renders one gem to a transparent 144 px picture: the precedent for baking sprites |
| 5502 | **`care(i)`** | The turn step. New specimen id from `Math.random` |
| 5695-5790 | click delegation on `data-do`, `case 'plant' / 'feed' / 'next'` | Input. Restart = `'next'`, also `toTitle()` 5142 |
| 6103-6149 | `move`, pointer, wheel, keydown | View only |
| 6152, 6223 | **`frame(now)`** | Main loop, draws only when dirty or every 69 ms |

- World seed: the island is constant (`key = 816`). A specimen is fully defined by `kind` (6 bits), `id` (31 bits) and `hydration` (3 bits), so **about 5 bytes give every client the same unique gem**.
- Without rendering: the rules run anywhere, geometry too once `bake()` is split. There is no physics or real-time simulation to reuse.
- Must go: localStorage/sessionStorage, file export and import, clipboard, `location.reload()` (6208), `gameURL` (5833), dialogs, Japanese strings.

## 3. Online design on one page

**Pitch.** *One garden. Six drops. Far too many hands.* 1 to 12 players, about 4.5 minutes, phone and desktop.

**One rule.** When the bell rings, every jug standing in a crystal's ring pours in. Good drops in yours, bad drops in theirs.

**You are a garden glove.** The glove flies after your cursor or finger. Press near a jug to grip it, let go to drop it, let go in motion to throw it. Press with no jug in reach to **slap**: whoever you hit drops what they hold. Press near a jug somebody else is holding and you both hold it: **tug-of-war**. No walking animation is needed, everything is visible on one screen, and it plays with one thumb.

**Crystals.** Each pot has a seed and up to six beads. **The best five of six drops count, so one wrong drop is forgiven and the second one hurts.**
- Five beads that match one of the seed's three treasures: a treasure pops at once (6, 8 or 10 points).
- All five colours: a mythical stone (5 points, and it always glows at night).
- Six beads without either: a plain gem by the most common colour (1 to 4 points).
- Then a new seed drops in. About two gems per pot per season.

**The bubble** over every pot shows the best goal still open and the missing colours as dots ("Diamond: needs green"). Nobody has to learn a table. Everybody sees everybody's bubble, so everybody knows what to steal and what to spoil.

**A match** is 3 seasons of 7 days. A day is 16 beats of the harp music, from 88 to 120 BPM: 10.9 s down to 8.0 s, bell on the downbeat. Then **dusk**, 9 s: lights out, a UV beam sweeps the shelves, glowing gems pay double, rare variants (yellow diamond 20 %, blue amber 5 %) triple. Seasons pay x1, x2, x3. Total 4:29 including two card picks (calc). "Quick" is 2 seasons.

**Between seasons** the player in last place picks 1 of 3 twists for everyone: Blind Jugs (colour shows when gripped), New Moon (dark), Frost (jugs slide), Merry-go-round (pots wander), Downpour (+4 jugs), Gale, Butterfingers (grip slips after 1.5 s), Upside Down (plain gems pay most), Good Neighbours (you score the pot to your left), Short Days.

**Players.**

| People | Pots | Notes |
|---|---|---|
| 1 | 4 | Practice with 3 bots |
| 2-3 | 4 with bots, 3 without | Two people without bots share a third, **wild** pot: its gem goes to whoever poured most |
| 4-6 | one each | |
| 7-12 | one per pair (4 to 6) | Left and right hand of the same colour. A bot is the missing hand in odd groups |

Late joiners are a helper hand for the last-placed pot at once and get their own place next season. The pot of somebody who leaves turns wild.

**First minute.** 0:00 jugs bubble out of the spring in the middle and all gloves dive for them. 0:11 first bell. About 0:30 first gem. Slaps and tugs work from the first second.

**Why a rematch.** The last-placed player chooses the opening twist of the next match ("Revenge card"). Awards: Poisoner, Accidental Genius (your sabotage finished somebody's treasure), Butterfingers, Green Thumb, Night Light. Every gem you won goes into **My Collection** (47 kinds, `game.storage`), viewed with the original lamp and UV studio.

**Later, only when this is great:** three islands (palette and props), the Snail (a barrel worth three drops that needs two gloves to pull), "One Bad Gardener" (5+ players, one shared crystal, anonymous drops, a hidden traitor). The last one overlaps with Undertow in nightfall.

### Starting numbers (guess unless marked)
Arena 13 x 9 units. Pots on an oval 4.6 x 3.0 around the spring, ring radius 1.05. Glove 0.9 wide, 9 u/s free, 5.5 u/s with a jug, reach 0.9. Jug 0.6 wide. Slap radius 0.95, cooldown 0.9 s, victim cannot grip for 0.5 s and is immune for 1.2 s. In a tug the older grip slips after 2.5 s. Throw at 1.1 x release speed, 3 u at most. A pot drinks at most 3 jugs per bell, nearest first, held jugs count. Jugs per day `min(14, round(2 * pots + 0.25 * gloves))` (6 to 14).

## 4. The table

Nutrients: W water 289bce, I iron b26349, C copper 268d81, M manganese 9967c3, S sulphur ce9426. Give each a shape as well as a colour (drop, square, triangle, diamond, circle).
Treasures are the original 7-dose recipes shortened to five. All 18 stay unique per seed (calc). Boulder Opal moved from Dusk to Sun Dapple so every seed has three. Points = double the original stars. `*` = glows strongly under UV.

| Seed | Treasures (kind: drops, points) | Plain gem by top drop W, I, C, M, S (kind) | Myth |
|---|---|---|---|
| 0 Morning Dew 1eb9ed | 34 Phosphophyllite WWWCM 10, 35 Rainbow Garnet CCCWS 8, 39 Sapphire CCCWW 8 | 0 13 19* 5 4 | 24* Star-tide |
| 1 Sun Dapple fba331 | 40 Hackmanite* SSSWW 8, 44 Grape Chalcedony MMMWW 6, 30 Boulder Opal IIIWM 8 | 16 8 10 21 3 | 25* Dawn Amber |
| 2 Sunset Glow fe6188 | 31 Egg Opal WWSSI 8, 38 Ruby* IIIMM 8, 45 Pink Fluorite* SSSMM 10 | 2 18 12 6 22 | 26* Flower-haze |
| 3 Dusk 9a58ed | 36 Benitoite MMMWC 10, 41 Hauyne* CCCWS 10, 46 Hyalite* WWWCC 8 | 15 17 23 5 9 | 27* Lunar Eclipse |
| 4 Young Leaf 14cc94 | 32 Garden Quartz WWWIC 6, 33 Pyromorphite SSSIC 6, 42 Amber IIIWW 6 | 20* 1 11 7 8 | 28* Jade Sky |
| 5 Snowflake 72a7dc | 29 Opal WWWMM 6, 37 Diamond* WWWCS 10, 43 Okenite WWWSS 8 | 14 4 0 15 19* | 24* Star-tide |

Plain names and stars: 0 Aquamarine 2, 1 Emerald 4, 2 Morganite 3, 3 Heliodor 3, 4 Goshenite 2, 5 Tanzanite 4, 6 Pink Zoisite 4, 7 Yellow Zoisite 4, 8 Pyrite 2, 9 Galena 2, 10 Oregon Sunstone 4, 11 Rainbow Tourmaline 4, 12 Bicolour Tourmaline 3, 13 Indicolite 3, 14 Rock Crystal 1, 15 Amethyst 2, 16 Citrine 3, 17 Smoky Quartz 2, 18 Hematite Quartz 3, 19 Fluorite 3, 20 Octahedral Fluorite 3, 21 Spessartine 3, 22 Almandine 2, 23 Kyanite 3.

### Why "best five of six" (exact enumeration, not a playtest)

| Pot closes after | One random extra drop into a pot with 3 beads | with 5 beads | Worst-colour drops needed to ruin a pot with 3 or 4 right beads | Random drops give a treasure / myth |
|---|---|---|---|---|
| 5 | ruins it 58 %, helps 42 % | closed | 1 | 1.5 % / 3.8 % |
| **6** | ruins it 11 %, **helps 52 %** | ruins it 70 %, helps 21 % | **2** (98 to 100 %) | 5.9 % / 11.5 % |
| 7 | ruins it 0 %, helps 52 % | ruins it 20 %, helps 32 % | 3 (98 to 100 %) | 13.5 % / 19.8 % |

- Percentages count only pots that still had a goal open. "Ruined" = neither a treasure nor the myth can be reached any more. "Helps" = one drop closer to the nearest goal.
- With five, one well-chosen wrong drop always ends a pot with 3 or 4 right beads, so building would feel pointless. With seven, sabotage hardly matters. Six gives both, and a careless saboteur helps about half of the time while the pot is half full. Keep it as the constant `POT_SIZE`.
- Random play averages 2.7 to 3.8 points per gem depending on the seed, so a treasure is worth two to three average gems.
- Treasures ask for water twice as often as for anything else (32 of 90 drops): spawn W 30 %, the others 17.5 % each.
- Young Leaf is the weakest seed for treasures and the best for plain gems. Deal seeds from a shuffled bag, and set points in data so they can be tuned.

## 5. Net model

- **The host simulates everything** at 30 Hz: gloves, jugs, bell, score, bots. At most 12 gloves, 14 jugs and 6 pots, so the CPU cost is trivial.
- **Input** is the wanted glove position and a grip bit, `[x, z, grip]` as integers, about 36 bytes per frame. It is absolute, so a lost frame does no harm, and a client cannot cheat speed because the host moves the glove. Send the press through `net.press('grip')` as well, so a quick slap between two frames is not lost.
- **Your own glove** runs the same `moveGlove()` locally and is corrected with `createSelf`. Others are interpolated.
- **The host never says no to a grip.** If two people press on one jug, the result is a tug, not a rollback. This is the main reason the design tolerates 100+ ms.
- **The bell** is a time in `shared`, so all clients ring together on `net.time()`. Everything freezes for 0.35 s, beams light the jugs that count according to the host, then they pour. The result event arrives inside the freeze.

| Data | Contents | Size (calc) | Rate |
|---|---|---|---|
| Snapshot | glove 33 bits (index 4, x 10, z 10, state 2, jug 4, facing 3), jug 32 bits, header | 4 gloves + 8 jugs: 53 bytes, 67 characters. 12 + 14: 110 bytes, 138 characters. At most about 340 bytes with wrapper and acks (limit 1,700) | 15/s |
| Input | `[x, z, grip]` | about 36 bytes | 15/s up to 7 connected, 14 at 8, 11 at 10, 9 at 12 |
| `bell` event | per pot: poured jug ids, beads, finished gem `[kind, id, hydration, points]` | 250 to 350 bytes | every 10 s |
| `shared` | lobby, season, day, times, twist, pots with beads and shelves, scores | about 1.2 KB | at bells |
| Checkpoint | shared + jugs + random state | about 2.5 KB (limit 7.9) | at bells |

A full room uses 15 + 11 x 9 = 114 motion messages/s of 120. `net.js` already caps guests this way. Everything else is derived locally: bubble, gem model, music position, effects.

## 6. Rendering

- three.js with shared `gfx.js`, fixed orthographic camera, pitch about 50 degrees. Portrait turns the camera by 90 degrees so the long side is vertical. Define the sun in view space, then the same sprites fit both. About 75 px per unit at 1280x720 and 43 at 390x780: a glove is about 39 px and a jug about 26 px on a phone.
- Arena: new 13 x 9 island from the original kit, one merged mesh with the `world` shader ported to a `ShaderMaterial`. Tall things (tree, ruins) only behind the play area. Budget 60k triangles on phones, 120k on desktop, fewer than 40 draw calls.
- **Crystals in play are baked sprites.** The fixed camera makes that exact. 47 gems + 6 seeds in 3 lights (morning, evening, UV) = 159 renders at 384 px in three 9 x 6 WebP atlases. About 4 MB on disk (guess). Memory 96 MB on desktop, so load phones with `maxTextureSize: 2048` (34 MB).
- Bake with `testkit/browser.mjs` `withBrowser` (software GL). One gem may take seconds, so split into about six runs of a minute.
- The live glass shader runs in its own canvas for **one** gem at a time: best gem at dusk, results, collection. Build its mesh in a blob worker. On weak devices show the sprite larger.
- Gloves: one chunky Blender glove in 4 poses (open, grip, slap, thumbs up), instanced, tinted per player, with a cuff pattern (dots, stripes, hearts, ...) so colour is never the only sign.

## 7. Work packages (separate files, contract first)

`src/contract.js` is written by A in the first ten minutes. B and C import only this file.

```js
export const POT_SIZE = 6, NEED = 5, RING = 1.05, ARENA = [13, 9], BEATS = 16, BPM = [88, 92, 96, 102, 108, 114, 120];
// input     [x 0..1023, z 0..1023, grip 0|1]
// view      { gloves: [{ i, x, z, state: 'open'|'grip'|'slap'|'numb', jug, facing }], jugs: [{ id, kind /* 0-4, 5 = hidden */, x, z, state }] }
// shared    { lobby, season, day, phase: 'day'|'bell'|'dusk'|'card', at, ends, twist, cards: { by, list } | null,
//             pots: [{ hands: [seatIndex], seed, beads: 'WWC', shelf: [[kind, id, hydration, points]], score, wild }] }
// 'bell'    { pots: [{ pot, jugs: [id], beads, gem: [kind, id, hydration, points] | null, to: potIndex }] }
// goal(seed, beads) -> { kind, missing: 'C', points } | null       used by the bubble and by bots
```

**A. Rules, simulation, net** (no DOM, no three.js)
`src/contract.js`, `src/data/{gems,treasures}.js`, `src/sim/{outcome,world,step,bell,twists,bots,score}.js`, `src/net/{codec,game,predict}.js`, `test/{outcome,sim,bots,net}.test.mjs`, `tools/simulate.mjs`.
Done when: 500 bot matches run in Node. Targets: 25 to 45 % of gems are treasures, at least 3 lead changes per match, equal bots win 20 to 30 % each in a group of four. `fake-room` passes with 12 players at 80 ms, plus late join, leave, reload and host change.

**B. Garden and gems** (three.js, WebGL)
`src/gems/{maths,kit,forms,habit,studies,shaders,lab,worker}.js` (extracted from the original), `src/view/{scene,arena,gloves,jugs,pots,crystals,fx,camera}.js`, `tools/{bake-gems,atlas}.mjs`, `art/gems/*.webp`, `art/models/glove.glb`, `art/blender/glove.py`, `art/CREDITS.md`.
Order: maths and `habit` in Node, bake 4 gems as a test, glove and arena, full bake, live gem lab last.
Done when: a mock match with 12 gloves is readable at 390x780 and stays inside the budgets of section 6.

**C. Party, controls, sound** (DOM on shared `stage.js`)
`src/ui/{hud,bubble,cards,dusk,results,album,coach,texts}.js`, `src/controls.js`, `src/audio/{clock,harp,sfx}.js`, `src/style.css`, `tools/mock.mjs` (fake match data so nobody waits for A).
Controls: `f.pointer` from `input.js`. On touch the glove floats 56 px above the finger. Keyboard and gamepad move a virtual cursor. Build stick + button as a second scheme. It sends the same input.
Music: start each day's bar from the synced clock so the bell is on the beat on every device.
Done when: a new player knows what to do from the screen alone, and dusk and results feel like a show.

**Integrator:** `src/main.js` (structure of `shared/example`), `build.mjs`, `onvo.json`, `test/online.mjs`, `README.md`, `docs/`.
Manifest: `crystal-garden`, "Too Many Gardeners", category party, online and guests true, capacity 12, min_players 1, pointer_lock false, layout immersive, orientation any, room_start fresh, `html` format. About 15 files and 6 MB (guess).

**Order.** 1. Grey boxes: gloves, jugs, rings, bell, bubble with bots. If grabbing and slapping is not funny with grey boxes, stop and use the fallback. 2. Art and sound. 3. Dusk, cards, results. 4. Collection. 5. Extras.

**Fallback** (fun about 6, roughly half the work): everybody secretly picks a nutrient and a crystal each day, all doses are revealed together at the bell. Same rules, gems and results, no physics.

## 8. Risks

1. **Feel.** Gloves, tug, throw and bots are all new. The fun rests on them, not on the captured game. Test with grey boxes first.
2. **Readability on a phone** with 6 pots, 14 jugs and 12 gloves. Full bubble only on your own pot, dots on the others. If it is still crowded, cap at 5 pots.
3. **Finger control.** The hand covers part of the board. Offset glove, second control scheme, real phones needed.
4. **Shader and memory on phones.** Sprites avoid most of it. There is no GPU on this machine, so real frame rates stay unproven until somebody plays on devices.
5. **Kingmaking.** Everybody can gang up on the leader. x3 finale, twists and the forgiven drop soften it, bot matches cannot prove it.
6. **Latency on slaps** with 12 players (9 inputs/s): others see your hand about 250 to 300 ms late (guess).
7. **Rights.** No licence or author in the files. The source is a chatgpt.site page and `catalog.json` says release "unconfirmed". The owner has to confirm before anything is published.

## 9. Effort

About 3 hours elapsed for three agents: contract and parallel build 45 min (B is longest because of the bake), integration 25 min, two or three playtest and fix rounds 70 min, polish and verification 30 min, the rest is queueing for browser slots. A longer queue adds to that directly. With the fallback about 1.5 hours.

## 10. Rejected ideas

- Visiting and trading gardens: faithful, but nobody affects anybody.
- Jeweller's bluff ("real or glass?", UV lamp as lie detector): good with talking friends, dead with silent guests or bots.
- UV torch hide and seek: Rooftails already does this better.
- Drinking exactly five drops, the first version of this plan: rejected after the enumeration in section 4.
