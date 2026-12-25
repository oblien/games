# Dragonsong Siege: online study (wave 2)

Labels: **[code]** read in the captured source. **[probe]** checked with a small script that only parses or bundles the code. **[calc]** arithmetic on numbers from the code.
**[guess]** experience, not checked. The game itself was never run for this study: no browser, no phone, no frame times, and the simulation was not executed.

S = `/tmp/claude-0/s/473610495019/scratchpad`. Game files: `S/ref/games/games/dragonsong-siege/`. **All line numbers are those of the original files in `assets/`**, which are already formatted.

## Verdict

- The captured default is a 1 to 8 player co-op gate defence. A run is long (roughly 12 to 20 minutes [guess from wave count]) and friends fight beside each other, not against each other.
- **The same files contain a second complete game**, an arena called "The Sword Contest of Mount Hua" (`index.html?game=luankiem`): 4 to 8 heroes, each for themself. Hunt beasts
  to grow strong, then fight in a ring until one is left. Bots, HUD, clock, ranking and English texts are included [code]. That is the online game to build.
- Its rounds are too long for a party: 7 x (90 s hunt + up to 75 s ring), so 12 to 20 minutes [calc]. Shorten it to three rounds, about five minutes, and move the hunt to the ring.
- Approach: **patch the original client**. Keep the picture, heroes, effects, HUD and bots. Replace the connection, the round rules and the shell.
- The two big technical questions are answered [probe]: with the other maps left out, the arena client bundles into one 7.3 MB script after two small source edits, and the arena simulation cuts out as
  one clean 1,635-line block with no browser code in it. Neither has been started yet.
- Fun: **7.5 of 10** if the short version works, about 6 with the original long rounds, about 6 for the co-op siege [guess]. It looks far better than a normal party game,
  but it asks more of a new player (four skills, elements) than a typical one.
- Effort: about 4 hours for three agents working at the same time, range 3 to 6 [guess]. Most of that is waiting for browser runs, not writing.
- Before anything is published, the owner must settle the rights (section 9). Building and testing are not blocked.

## 1. What the game is

Action role-playing game seen from above at an angle, like a MOBA. Dark, very polished look: lanterns, snow, glowing ground seals (`S/ref/games/screenshots/dragonsong-siege.jpg` shows the siege).

- Mouse: left click moves and attacks, right click or Q W E R are skills, Space dashes, 5 to 0 use items, wheel zooms. "Auto" attacks by itself and is on by default.
- Touch: stick, attack, skill buttons, dash. Portrait and landscape layouts exist [code].
- 16 heroes: eight schools with two builds each. Every hero has a basic attack, four skills (unlocked at levels 1, 3, 5, 7) and a dash. Five elements in a ring give x1.3 or x0.75 damage.
- Why it is enjoyable: strong hits and effects, quick levelling, clear hero identity, a boss at the right moment.

| Fact | Value |
| --- | --- |
| Engine | three.js, bundled with Vite, no physics engine. Characters are built by code, plus optional GLB heroes |
| Files | 211 files, 80.3 MB: 105 scripts 13.7 MB, 26 hero models 45.8 MB, 74 images 20.3 MB, 2 stylesheets 0.27 MB. No audio files, sound is generated |
| Code | formatted, but names are one to three letters. Workable with the map below |
| Runs without rendering | should do: no DOM and no three.js in the simulation [probe]. Not executed yet |
| Seed | none. Maps are fixed data. The simulation uses `Math.random`, so only the host may run it (no lockstep) |

## 2. Code map

### Simulation (no DOM, no three.js)

| What | Where |
| --- | --- |
| Base class `i1`, exported as `S`, called `OI` in the entry | `sim-BNxAbF9r.js` 5759: `reset` 5782, `addPlayer` 5885, `setPlayerState` 5928, `applyHits` 5961, `command` 6067, `spawnWild` 6385, `updateCamps` 6409, `kill` 6426, `update(dt)` 6743, `snapshot` 7943, `roster` 8026 |
| Arena block, cut it as a whole | `index-C08LgS1x.js` 108173 (`const Ott = Math.SQRT2;`) to 109807 (`Wdt.prototype.applyHitsAsBot`) |
| Path finder `pI` / hero kits for bots `Ntt` / **tuning `Vt`** | 108174 / 108328 / 108559 |
| Map and zones `Idt`, `gE`; `fw` = which zone; `Az` = is fighting allowed here | 108631, 108653, 108655, 108662 |
| **Arena rules `Wdt`** | 108729: `addBot` 108788, `fillSeats` 108797, `startFarm` 108824, `startDuel` 108862, `endDuel` 108904, `catchUpOf` 108954, `finish` 108959, `fell` (knock-out) 109031, `heroHit` 109087, `stepHazards` 109110, `spawnRingBoss` 109140, `gainXpFor` 109321 |
| Bot brain `oWt` | 109393 |
| Arena map data | `map-BTntZ7Ml.js`: bounds 1255, ring 1256 (centre 0,0, radius 36), camp positions 1264, `Tn.hoason` 1522, map chosen at import from `globalThis.__QALN_MAP` 1542 |
| Hero stats | `defs-CM7LMm90.js`: HP 320 + 45 per level, attack 42 + 7 per level, XP to next level 55 + 45 x level^1.5 |

Ids: a hero as a target is 100000 + player id, bots start at 1000.

### Client (`index-C08LgS1x.js`)

| What | Line |
| --- | --- |
| Main loop `But` -> `Eut(t)` | 121415, 121304. Stops when the tab is hidden and `link.online` is false |
| Game controller `eVt`, instance `mt`, also `window.__qaln.game` | 112938, handle at 120321 |
| `enter(link)` / `wire(link)` / `leave()` | 114055 / 114085 / 114165 |
| `onSnap` / `onEvent` / `onRoster` | 114426 / 114730 / 114346 |
| Arena on the client: `syncRivals`, `arenaFarm`, `arenaDuel`, `arenaDuelEnd`, `stepArena` | 114540, 114572, 114611, 114648, 114691 |
| `hitEnemy` (your hits, PvP factor 0.15) / hits on you | 115771 / 115482 -> `takeDamage` 112047 |
| Own hero `KWt` / other heroes `YWt` / beasts `JWt` / rival as target `aWt` | 111334 / 112134 / 112434 / 109956 |
| Ring picture `iWt`, zones `lWt`, keep inside ring `cWt`, clock `uWt` | 110030, 110101, 110151, 110175 |
| Input: aim ray `QU`, per frame `yUt` | 120760, 120770 |
| Start a match `yb({mode, name, sect})` -> `fO(link, start)`, leave `Mut` | 119911, 119890, 119874 |
| Restart | `link.command('restart')`, only accepted after the match has ended |
| Items and prices `or`; `recalcMods` applies them | 8845; 113640 |
| Result data `showEnd` | 116884 |

### The connection object to replace

`sVt` (solo, 117570) and `xE` (WebSocket room, 117829) share one interface, so a third class fits with only small changes to the game (see the traps):

- We call: `onSnap(snap)`, `onEvents(list)`, `onRoster(list)`, `onClose(reason)`, `onRejoin()`.
- The game calls: `update(dt)`, `sendState([x, z, facing, hp, maxHp, flags, heals])` every frame, `sendHits([[targetId, damage, pushX, pushZ, crit, dot, freeze, slow, stun, taunt], ...])`,
  `sendCast({...})`, `command('start' | 'restart' | 'pause')`, `attach()`, `close()`.
- The game reads: `id, map, online, code, ping`. Set `online = true`, then hit-stop does not slow time. Leave the simulation's `owner` at 0, because the owner may still pause.

Traps [code]:
- `onSnap` treats every beast that is missing from `snap.E` as dead. The guest link must always hand over the complete list.
- In solo `sendCast` does nothing. Online, the host must send casts to the others as `{e:'cast', pid, i, x, z, dx, dz, tx, tz}`, the same event the bots use.
- `wire()` starts voice chat when `online` is true, and `showRoom()` draws the old room panel. Turn both off.

## 3. Alternatives considered

| Form | Why not first |
| --- | --- |
| Co-op siege, 1 to 8 | Works, but friends barely affect each other and a run is long. Good second listing as "3 waves, 5 minutes" |
| One team attacks as bosses | Interesting, but needs new controls and balance for every boss |
| New client with the old rules | Loses the best part, the picture. Kept as the emergency plan (section 9) |

## 4. Online design on one page

Working title **Dragonsong: Last Blade Standing**. Do not use "Sword Contest of Mount Hua", it is a known scene from Jin Yong's novels.

**2 to 8 heroes, everyone for themself, bots fill up to 4. Three rounds, about five minutes. Most stars wins.**

| Phase | Length | What happens |
| --- | --- | --- |
| Hunt | 45 s | Everyone starts on a circle inside the ring, already level 3 with two skills. Camps stand at the ring's edge and packs of beasts run in. The gong at second 8 opens the fighting between players |
| Ring | up to 45 s | All healed. Last one standing wins. The ring shrinks to a third in the last 25 s |
| Pick | 8 s | Choose one of three cards (gear, book, potion). Last place gets a fourth, better card |

**What friends do to each other**
1. Steal kills. The last hit takes XP and gold, and the packs land in the middle of everyone.
2. Knock each other out during the hunt: 4 s out, and part of the victim's unspent gold spills on the floor for anyone to grab.
3. Hunt the leader. The one with most stars wears a crown and a visible price on the head (the original `headPrice`).
4. Haunt. A knocked-out hero turns into a spirit and drops a strike every 4 s, with a 0.9 s warning circle. Hits earn gold. Nobody only watches.
5. Push and trap: knock-back, freeze and stun skills matter near the shrinking edge.

**First minute:** second 0 you stand 2 to 5 seconds of walking away from the next friend [calc], second 2 first beasts, second 8 gong, second 45 ring.

**Comebacks and climax:** weaker heroes earn up to double XP (original catch-up), rounds are worth 1, 1 and 2 stars, a boss joins the last ring. A tie for first place is settled in a 20 s ring between the tied heroes.

**Why a rematch:** the champion keeps the crown and starts the next match with a price on the head. Awards for most knock-outs, giant slayer, best thief and busiest spirit.
New hero pick, dusk and night take turns. One button.

**Joining late:** take over a bot with the level of the weakest hero (original rule). During a ring you start as a spirit at once.

**Start values** (change in one file, `src/sim/tuning.js`)

| Name in `Vt` | Original | Quick | Note |
| --- | --- | --- | --- |
| `rounds`, `farm`, `duel`, `reward`, `first` | 7, 90, 75, 3, 5 | 3, 45, 45, 8, 3 | |
| `pointsBy` | 1 1 1 2 2 2 3 | 1 1 2 | |
| start level | 1 | 3 | set in `freshHero` |
| `xpMul`, `goldMul`, `zoneMul` | 1.55, 1.1, 1.6 | 4, 3, 1.25 | see section 7 |
| `respawn` | 6 | 4 | |
| `bossFrom`, boss HP | 4, 16000 | 3, 9000 | |
| fighting zones | far corners, more than 120 from the centre | one zone, centre, radius 40 | the `zones` list in `Idt` |
| new: `pvpFrom`, `shrinkLast`, `shrinkTo` | none | 8 s, 25 s, 0.35 | |

**Order of priority**
1. Quick free-for-all, complete from title to rematch. Eight heroes, one arena, dusk and night.
2. Teams (2v2, 3v3, 4v4: stand next to a fallen friend for 2.5 s to bring them back). Classic (5 rounds, 60 + 60 s). Free sparring while waiting in the lobby.
3. Short co-op siege as a second listing. The map is fixed when the script loads, so it needs its own `variant` build.

## 5. Net model

The host's browser runs `ArenaSim` (the cut-out block) at 30 steps per second inside `step()` of `net.js`. The simulation's own bots are used, not `net.js` bots.
Player id = `seat.index + 1`. Everyone moves their own hero and decides their own dodges. The host decides beasts, gold, XP, stars, phases and who is out.

| Direction | Channel | Content | Size [calc] |
| --- | --- | --- | --- |
| Up | `sendInput` | the `sendState` array | about 50 bytes, 7 to 15 per second |
| Up | `press('hit')` | up to 12 hits, same target merged per 100 ms | up to 350 bytes, frame limit 900 |
| Up | `press('cast')` | skill, direction, target point | about 50 bytes |
| Up | `act(...)` | start, rematch, hero, card pick, spirit strike | rare |
| Down | `snapshot()` 15 per second | phase, clock, ring radius, 8 heroes (50 bits each), awake beasts (51 bits each), alive mask | 45 awake beasts: about 480 characters. All 100: about 960. Limit 1.7 KB |
| Down | `ctx.broadcast('ev')` | simulation events of one step in one list, `hit` events only for the owner and near players | 2 to 4 KB per second in a full fight [guess] |
| Down | `shared()` | roster, levels, stars, gold, items, round. `beasts` table once per round | 600 bytes on change, the table about 2.5 KB |

- The guest link keeps the beast table and rebuilds the full `snap.E` for the game from it. Sleeping beasts cost one bit.
- Checkpoint: phase, round, clock, per hero level, XP, gold, stars, items, HP and position. Under 2 KB [calc]. The original `exportState` (sim 7811) handles one player only and its restore refuses arena maps.
- Host change and restore: beasts are filled in again from the camps. Running hazards and delayed casts contain functions, so drop them. Nobody will miss half a second.
- Time from my hit to the victim's health bar: one round trip through the host plus up to about 160 ms of pacing at 15 messages per second [calc]. Fine for this kind of game.

**The host must check** (the original trusts the client almost completely: it only caps a single hit, at 3000 on heroes and 5000 on beasts)
- Position: `createMoveGuard` with 7.6 units per second, plus boots, haste, one dash and knock-back.
- Hits: target in range of the hero's kit (`Ntt`: range, radius, cooldown, mana per skill). Damage budget per skill from level, items and cooldown, opened by the matching cast.
- Health: the host keeps its own estimate from the hits it sent. Clearly too much health for over 1 s: use the host's value. Below zero and no answer: out.
- Gold, cards and stars exist only on the host. Remove the client's own `purse`, `buy` and `sell`.

## 6. Porting recipe

The numbers here come from working probe scripts in `S/work/wave2/dragonsong-siege/probe/`. They read the library as text and never run the game. Copy the ideas into `tools/`.

1. `bundle-probe.mjs <assets> arena define`: 75 modules -> one script, **7.30 MB**, no errors. It needs exactly this:
   - Entry file: keep its 25 imports at the top and wrap everything after them in `export async function start(env) { ... }`. No other module imports from the entry, so nothing breaks.
     This is necessary because the entry waits at top level and the shared builder writes the `iife` format, which cannot do that.
   - `lakeMetal-CcEWa7m5.js` line 81: replace `await b().then(C).catch(() => null)` with `null`. The code already handles `null`.
   - Leave out 11 modules of other maps and the benchmark.
   - `define: { location: '__dsLocation', 'window.location': '__dsLocation', 'globalThis.location': '__dsLocation', history: '__dsHistory', 'window.history': '__dsHistory', 'globalThis.__QALN_MAP': '"hoason"' }`.
     This redirects 39 query string reads to a small stand-in object with `search: '?game=luankiem&mod=poe2'`. The language is read another way, step 8 covers it.
2. `extract-sim.mjs <assets> <out>`: writes the arena block as a normal module with readable export names (`ArenaSim`, `ArenaBot`, `TUNING`, `KITS`). Bundled alone: 261 KB, no browser words.
   **Then replace the block inside the entry by an import of that module**, or client and host will use two different copies of the tuning.
3. `shared/build.mjs` has no plugin option. Let `tools/unpack.mjs` write the patched modules to a git-ignored folder first, then build from there. Every patch must match exactly once or stop with an error.
4. Remove from the bundle, otherwise the builder refuses it: `WebSocket` (117647, 117715, 117898), `RTCPeerConnection` (110299, 110550, both for voice, class `bWt` 110342). Also remove the beacon (119194 to 119217) and `/__perf` (121093).
5. File paths: `cinderAssets-BjOfoaHH.js` builds 122 addresses with `import.meta.url`. Turn them into plain strings `./assets/<file>`. `new URL(x, document.baseURI)` fails or points nowhere in the sandbox
   (characters 116, 3112, 3588 and passWoods 8364). In `cinderUi-BsG49Jl2.css` change `url(/assets/grain-...)`.
6. Models arrive as `.gz` through `fetch` and are unpacked in the page (characters 2645). This should work as it is.
7. Two workers (3221 in the entry for sound, one in `warmFigures`) use module addresses. Bundle them into blob workers, or let them fail: the geometry worker has a fallback [code], check the sound one.
8. `mount()` must create `<canvas id="game">`, `<div id="ui">` and a `window.__boot` object (`to, step, done, fail, safeGraphics`; `step` returns a promise) before `start()`. Run `installStorageShim` first and set `qaln.lang` to `en`.
9. `window.parent`, `location.replace` and `history` are used to switch maps (11893 to 11912, 119810, 119812, 119970, 120010). Remove these paths. Safe areas: the HUD reads the CSS variables `--st` and `--pad`.

**Package size [calc from file sizes]**

| Part | MB |
| --- | --- |
| Script and CSS | 7.6 |
| Arena, beast and paper textures | 3.8 |
| Eight heroes from `masters/` | 11.6 |
| **Total** | **about 23** |

The eight: Shaolin staff `con` and fist `quyen`, Five Venoms blades `dao`, Wudang sword `kiem`, Emei sword `ngamiKiem`, Thanh Thanh trident `xoa`, Hoa Son qi `hoasonKhi`, Beggars staff `bong`.
That is seven of the eight schools. The eighth has only the two models that must stay out (section 9). All 14 usable heroes would make the package about 34 MB. More textures may turn up (hero surfaces, lobby picture): log the asset table in the first run.
Without GLB heroes the game falls back to its older built-in figures and a much smaller package. That fallback is part of the original code.

## 7. Pacing check [calc]

Paper model in `probe/pace.mjs`, basic attack only, 18% critical hits, 0.36 s per hit.

| Hero level | Health | Beast dies in | Another hero dies in |
| --- | --- | --- | --- |
| 3 | 410 | 1.3 s (tier 1) | 14 s |
| 5 | 500 | 1.7 s (tier 2) | 14 s |
| 7 | 590 | 1.4 s (tier 3) | 13 s |

- With skills a duel between two people should take about 10 s [guess]. That is long enough to react and short enough for a 45 s ring.
- Level 3 to 5 needs 704 XP, 5 to 7 needs 1274. At `xpMul` 4 a tier 1 beast gives about 48 XP and a tier 2 beast about 104, so 12 to 15 kills per hunt give two levels. The third skill comes in round 1, the ultimate in round 2.
- **Problem found:** the camps within 65 units of the centre hold about 36 beasts. Eight players need about 100. So packs must run in every few seconds (`spawnWild`), and near camps must refill after 8 s (original: 36 to 42 s, and never while a player stands close).
- The original start point is 98 units from the camps at the ring, 13 s of walking. This is why the start moves to the centre.

## 8. Work packages for three agents

Shared contract, agree on it in the first ten minutes: the connection interface in section 2, the event names, and `src/sim/tuning.js`.

**A. Port and shell** (`tools/unpack.mjs`, `tools/patches.mjs`, `build.mjs`, `onvo.json`, `src/main.js`, `src/boot.js`, `src/shims.js`)
- Recipe of section 6, storage, loading bar, ONVO insets, sound switch, quality levels, no leftovers of the old room, voice and map menus.
- Hero list and textures, package under 25 MB. Phone check in portrait and landscape, long frames when effects are first used.
- Done when: the arena with bots plays in the real ONVO player without errors, three matches in a row, memory stable.

**B. Rules and net** (`src/sim/arena.js`, `src/sim/quick.js`, `src/sim/tuning.js`, `src/net/link.js`, `src/net/codec.js`, `src/net/guard.js`, `src/net/rules.js`, `test/*.test.mjs`, `test/online.mjs`)
- Cut out the simulation. Replace `Math.random` by a passed-in generator, so tests repeat. Quick rules: centre start, gong, packs, shrinking ring, spilled gold, cards, tie ring, spirits.
- Host link, guest link, codec, checks, checkpoint, late join, leave, host change. Bots: remove their habit of keeping away from people (`campTarget`, 109782) and their long walk home to heal (109753).
- Done when: a full bot match runs in Node, 8 seats with loss and delay stay inside all limits, and a two-browser test plays from lobby to rematch.

**C. Feel and content** (`src/ui/*.js`, `src/strings.js`, `src/style.css`, `src/fx/ring.js`, `src/fx/spirit.js`, `art/`, `README.md`, `docs/`)
- Lobby with `stage.js` over the 3D hero preview (`setSect`, `previewSkill` exist), card pick, spirit controls, crown and price, gong, results, awards, rematch.
- Shrinking ring picture. Spirit strike uses the existing event `{e:'zone', x, z, r, delay, t, d, el}`: it draws the warning circle and already hurts people and bots, so no new damage code is needed.
  Each player's own screen decides whether the strike hit them, so the victim must report it (`press('haunted')`) before the host pays the spirit.
- A 20-second first-time hint: move, auto attack, dash. New names, cover, credits.
- Done when: a new player understands goal, health, clock and rank without help on a 390 x 844 phone screenshot.

**Order**
1. First 40 minutes: A boots the arena in the ONVO player. B runs the simulation in Node. C builds the UI against a recorded snapshot. **If A has no picture after 90 minutes, switch to the emergency plan.**
2. Then B's link goes into A's build: two browsers, one hunt and one ring.
3. Then Quick rules, spirits and cards together, followed by tuning with real matches. Teams only when Quick is finished.

New code is small, roughly 2,500 to 3,000 lines [guess], a few minutes of writing per agent. Plan the time for browser runs and tuning.

## 9. Risks

| Risk | Sign | Answer |
| --- | --- | --- |
| Captured client does not start in the sandbox | no picture after 90 minutes | Emergency plan: keep the simulation, map and kits, write a new three.js view with simple figures. Adds about 3 hours [guess] and lowers fun to about 6.5 |
| Phones: up to 8 heroes with 22k to 107k triangles each, plus effects | under 30 frames per second | older figures for others on low quality, fewer awake beasts, at most 6 players |
| First use of a skill stutters while shaders are built | long frames in the first fight | the original has a warm-up (`prepareRivals`, `warmSect`). Run it in the lobby |
| Too hard to read for casual friends | testers ask what is going on | auto attack on, two skills and a dash at first, big crown, fewer damage numbers |
| Cheating with health or hits | impossible values | checks in section 5. Friends play with friends, so good enough is enough |
| Editing a 121,000-line file with short names | a patch hits the wrong place | small exact patches, never a formatter, one owner (A) |
| Wrapping the entry changes behaviour | errors about missing globals | bundling works [probe], running it is untested |

**Rights, for the owner to decide before publishing**
- This is the delivered client of a third-party commercial game (origin wuxiasol.app), and its release status is listed as unconfirmed.
- The models `chuy.glb` and `thuong.glb` carry the copyright note "NeoJX, Tianwang". Leave these two heroes out.
- Bot names (109379) and some texts use characters and scenes from Jin Yong's novels. Rename them.

## 10. How this was checked

- Read: arena rules, bots, base simulation, map data, client controller, connection classes, main loop, hero loading, boot page.
- Run, all short and without executing game code: import graph, model headers of all 26 GLB files, dependency trace of the arena block (32 declarations plus one prototype patch, only simulation modules as imports),
  bundling of client and simulation, pacing arithmetic.
- **Not checked:** whether the wrapped client starts, frame rate, step time of the simulation, real snapshot sizes, how the arena looks around the ring, whether the rules are fun at these lengths.
