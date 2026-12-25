# Vojvoda: online study (wave 2)

Unmarked facts about the original were read in its source, it was never started. **[model]** = measured with a small rules prototype played by bots,
**[computed]** = worked out from code or file numbers, **[estimate]** = a guess, **[untested]** = nobody has tried it.
S = `/tmp/claude-0/s/473610495019/scratchpad`. `game.js` = `S/ref/games/games/vojvoda/game.js`. Prototype folder = `S/work/wave2/vojvoda/`.

## Verdict

| | |
|---|---|
| Online pivot | **Two roads, two neighbours, one of them is lying.** All camps stand in a ring. Your left road leads to one friend, your right road to another. Share the gold on the bridge or steal it. A fallen camp joins the winner, so nobody is ever out |
| Approach | Reuse the drawings, sounds and fight formulas, write a new core (rules, net, screen layout, HUD) |
| Effort | About 3 hours elapsed for three agents in parallel, range 2 to 4.5, about 8 agent-hours in total **[estimate]**. Basis in section 8 |
| Fits the 07:30 target? | Not in full. The cut version (section 8) needs about 2 hours, so a start at 05:30 leaves no margin |
| Fun | **7 of 10** with 4 to 8 friends on voice chat. 5 to 6 with two or three players. My judgement, nobody has played it |
| Biggest risk | The fun is in talking, dealing and betraying. The hands only play cards on two roads, so there is little physical comedy |
| Overlap | The Feud in Odbrana (two villages, armies over a bridge, same author, same folk look). If only one of the two gets built, take Odbrana, it is well under way |

## 1. What the game is

A two-lane battle seen from the side, one player against a script. Your camp is at one end of two roads, the enemy camp at the other. Tap a card, then a road,
and the troop walks and fights by itself. Gold comes in at 1 per second and the purse holds only 10. Six battles of roughly 40 to 90 seconds, a practice mode
and an endless defence. All text is Montenegrin.

**Why it is enjoyable:** a gorgeous folk-poster look, a tiny rule set, and a clear triangle. Band beats horse, horse beats guard, guard beats band. The small
purse means you always decide now. **Why it does not last:** the enemy is a fixed list of orders that never reacts to you.

| Troop | Cost | Life | Speed | Hit | Every | Special |
|---|---|---|---|---|---|---|
| Band | 3 | 73 | 6.7 | 15 | 0.96 s | hits guard x0.49 |
| Guard | 4 | 144 | 4.8 | 12 | 1.06 s | |
| Horse | 5 | 88 | 11 | 16 | 0.92 s | after a run of 10 steps +62 on guard, +28 on others, stuns 0.48 s. Hits band x0.65 |
| Hero Vuk | 0 | 155 | 9.2 | 18 | 0.98 s | +28 % damage for troops within 14 steps, changes road, rests 10 s after a knock-out |

More rules worth keeping: a road is 100 steps long. Only the first two of a side fight, the second at 63 %. Four troops per road, a fifth card heals and
strengthens instead ("support"). The horn fills to 100 and gives 4.5 s of speed, healing and a short stun for the enemy.

**Size:** 26 files, 2.85 MB, of that 2.08 MB music. No library, no image file: everything is Canvas 2D, inline SVG, DOM and WebAudio.
**Licence:** MIT, Copyright (c) 2026 Stevan Bogosavljević (in `index.html`). Fonts SIL OFL 1.1. Keep both notices. The music has no credit of its own and the
catalog calls the release status "Unconfirmed", so the owner should confirm both before a release.

## 2. Code map (`game.js`, 5,261 lines, one closure, short names but readable)

**The rules run without rendering.** Lines 1722 to 2360 need no DOM and no random number, only the clamp function `X`.

| System | Symbol and line | Verdict |
|---|---|---|
| Main loop | `class Ae` 1359, method **`frame` 1551**: fixed 1/60 s steps with `lag`, then `paint`, saves every 4 s | replace with `net.js` |
| Pause on blur | `suspend()` in `Ae`, fullscreen calls 1448-1470 | drop, an online round never pauses |
| Battle state | **`xa(level, mode)` 1978**: `supply morale boost home enemy units[] posts[2] orders` | replaced by `createRing` |
| Current battle | `B`, layout `_`, selected card `sd`, near 4760 | replace |
| One step | **`et(state, dt)` 2309** | ported to `step` |
| Move and attack | **`za` 2156**, front troop `ae` 2113, morale `Ud` 2119 | ported to `act` |
| Bridge flag, wagon | `P0` 2226 | flag ported, wagon open |
| Play a card | **`Oa(state, role, lane)` 2072**, reason why not `te` 2059, lane full `kd` 2054, spawn `ca` 2018 | ported to `send` |
| Horn | `_a` 2100 | ported to `blow` |
| Win, enemy script | `H0` 2251, `f0` 2134, levels `id` 1771, unit table `ed` 1724 | replace |
| Start and restart | **`Kd(level, mode)` 4770**, `St` 4767, first call `I.start()` 5260 | replace with `lobby.js` |
| Input | pointer handlers before `I.key` 5026, `fe(lane)` 4792, `Ea(card)` 4776, `Zt` horn 4820, `I.action` 5209 | replace |
| World seed | none needed. Only scenery is seeded, by level number: `Z(seed)` 58, the same mulberry32 as shared `rng.js` | seed from the round |
| Layout | `ht` 3357 (landscape, or `small` for portrait), `z(layout, lane, at)` 3396, lane hit test `se` 3423 | replace with `layout.mjs` |
| Rounded paths | **`class Ja` 2768**, `.at(distance, offset)`, `.closest(point)`. Unused leftover, ideal for winding roads | reuse |
| Ground, sky, props | ground `I0` 3510, field `it` 2637, sky `tt` 2605, five palettes `Pa` 2563, tree `rt` 2698, rocks `Ha` 2737, weather `nt` 2751, river `m0` 3434, bridge `D0` 3485 | adapt to the new layout |
| Buildings | `T0` 3235, tent `je` 3141, house `ot` 3157, fence `Md` 3214, tower `at` 2507, stone wall `Ze` 2379, fire `$t` 3353, smoke `pa` 3335 | reuse |
| Figures | pose `ua` 3854, two-bone legs `Jt` 3818, draw `mt` 4179, horse `C0` 4247, a unit with life bar `At` 4331 | reuse |
| Unused moves | `duelMove: 'jump' / 'dash' / 'attack'` and `victory` in `ua` | use for the hero duel |
| Sprite cache | `Z0` 4194: 55 frames of 168 x 137 px per kind, about 5 MB per kind and colour **[computed]** | add colour to the key |
| Side colours | `Ge` red and `Ke` blue 4234, `Ne(side)` | 12 banner colours |
| Whole picture | `Qt` 4597, effects `F0` 4525, camp `j0` 4433, water `g0` 4571 | adapt |
| Cards | art `qe(role)` 4677, button `Rt` 4689, icons `K` 870, hero portrait `Te` 581 | reuse, English labels |
| Sound | effects `De` 1086, music `Ie` 1146, mixer `be` 1205 | files yes, code no (shared `audio.js`) |
| Storage | `Qe` 1313, `wd` 1320 | `game.storage` |
| **Must go** | flag with a white cross `ue` 454, flag with crescent and star in `Da` 4408, church `Sa` 340, all original texts. For the search test: `Osman`, `osman`, `Crna Gora`, `1876`, `Pa\u0161` (the source writes it as an escape) | see risks |
| Leftovers of sibling games | 2826-3137 tower defence maps, 3649-3810 runner levels, `game.css` 475-992 | ignore |

HUD styles: `game.css` 2133-2830 (`.e4`): deck 2348, cards 2437-2575, horn 2576. Colours: brass #eab661, pale #ffebbc, navy #12212b, red #b42518, gold #efbf72.
Sounds `audio/wav-NN.wav`: 01 flag, 02 fall, 03+04 hooves, 05-07 clash, 08 deploy, 09 finish, 10 error, 11 horn, 12 breach, 13 support, 14 war drum, 15 chime,
16 wall hit, 17 tap.

## 3. Why this pivot

| Idea | Judgement |
|---|---|
| Two fixed teams on two roads | Works at once, but it is the Odbrana Feud with fewer toys. Kept as the mode **Brothers** and as the fallback |
| Every player steers a hero on the road | Close to the brawlers that are already being built, and it throws away the card game |
| **Ring of neighbours** | **Chosen.** Same screen and same controls as the original for everybody, for 2 to 12 players. Every enemy has a name and could be a friend. Nobody waits |

## 4. The online design on one page

**Screen.** Your camp at the bottom, your two neighbours at the upper left and upper right, a river across the middle, a bridge with a chest on each road. In the
middle a round stone table shows the whole ring: who belongs to whom, who fights, who shares.

**A round, 4:30 at most**
1. All roads start quiet. On a quiet road a chest on the bridge fills with 1 gold per second, up to 20.
2. **Hand button.** Both neighbours hold out a hand within 4 seconds: each gets half of the chest.
3. **Or steal it.** The first soldier on the bridge takes everything. The first soldier on a quiet road ends the peace, with a drum and a name for everybody.
4. Cards band, guard, horse and your own hero, with the original triangle. Your flag on the bridge bombards the wall behind it.
5. **A fallen camp joins the winner's banner.** Its player keeps purse, hero and horn and fights on for the winner. The winner's troops march on to the next
   neighbour, whose soldiers are thrown back to the bridge. The ring shrinks until two banners share two roads.
6. **Rise again.** If you serve somebody else and your horn is full, raise your own banner once per round
   (after 20 seconds of service, until 3:45). The troops on that road follow you.
7. On a road at war the hand button offers a **truce**. Both leaders within 8 seconds: everybody walks home, half the cost comes back.
8. **Duel.** Two heroes meet at the front: the troops stop and cheer. 2.6 seconds, your three cards are three moves with the same triangle. Both see the current
   choice until the last 0.6 seconds, so people bluff. The loser flies off and rests 10 seconds. After a third draw they shake hands and the road is quiet again.
9. **Dusk at 3:30** ends every peace and doubles the bombardment. The bell at 4:30 ends the round: most members wins, then the stronger wall. Uniting the ring
   earlier wins at once.

**What friends do to each other:** attack, share, steal, make peace and break it, conquer, serve, rebel, duel.

**Why rematch.** Points over a series to 12: winning leader 5, members 2, every other leader still standing 2. One point each for titles: *Snake* (most gold
stolen), *Good Neighbour* (most gold shared), *Hammer* (most camps taken), *Duellist*. Titles of the last round hang on your camp in the next one, and the seats
are shuffled, so the Snake gets new neighbours who can read it. All values **[untested]**.

**Heroes** (lobby pick, one perk each, **[untested]**): Vuk (+28 % damage nearby), Stana (heals nearby 4 per second), Relja (double life, slow), Mirko (enemies nearby
hit 25 % slower), Jana (fast, quick road change), Djuro (steals 1 gold per knock-out). Twelve emblems: wolf, bear, eagle, boar, stag, ram, fox, owl, hawk, lynx, horse, snake.

**Group sizes.** Bots fill to at least 4 and to an even number, so everybody can find a partner. Exactly two people without bots play best of three.
**Late joiner:** takes over a bot's commander, otherwise becomes a second commander of the smallest banner, and plays at once. A leaver is continued by a bot.
**Alone:** a ring of six with bots plus "Play with friends".

**Modes.** First: **Ring**. Then: **Brothers** (two fixed banners, two roads), **Stand Together** (everybody against waves, from the original endless mode). Later: a gold
wagon crossing a quiet road, extra cards (standard bearer, barricade, scout).

**Tone.** A mock feud between villages. No nations, no religion, no blood: knocked-out soldiers fly into the river in an arc. English text, short signs as
emotes: "Peace?", "I would never", "You are next".

## 5. Rules prototype and what it showed

`ring.mjs` holds rules 1 to 9 as pure functions on a JSON state: `createRing, send, blow, hand, stance, revolt, step`. The fight formulas are ported from the lines in section 2.
All numbers are in its table `T`. **Copy it as the start of `src/sim/`.** Not in it yet: hero perks, late join and leave, teams for Brothers, points, wagon.
`events` grows for the whole round and must be drained into `ctx.broadcast` after every step.

`check.mjs` lets bots play. The bots do not talk, a "deal" is a plan given to two neighbours: leave the common road alone and split the chest.

| Players | First war | First fall | Round end, median (range) | United before the bell | Cards per player and minute | Duels per player |
|---|---|---|---|---|---|---|
| 2 | 3 s | 67 s | **67 s** (48-89) | 14 of 14 | 21 | 1.4 |
| 3 | 3 s | 63 s | 118 s (64-157) | 14 of 14 | 20 | 1.9 |
| 4 | 2 s | 57 s | 257 s (147-270) | 10 of 14 | 21 | 3.6 |
| 6 | 2 s | 47 s | 260 s (225-270) | 11 of 14 | 18 | 4.0 |
| 8 | 2 s | 35 s | 270 s (245-270) | 3 of 14 | 17 | 4.0 |
| 12 | 1 s | 36 s | 270 s (263-270) | 1 of 14 | 16 | 3.8 |

From 4 players on, about half of the players had a deal. Reading: the first minute is busy at every size and 4 to 12 players land inside 2 to 6 minutes. **Two players miss the
goal** (hence best of three or bots). With 8 or more the bell is the normal ending, so the finale must be staged around the bell.

| Question | Result **[model]** | What it means |
|---|---|---|
| Does a kept deal pay? 40 rounds, 8 players, 4 with a deal | The winner had a deal in 93 % (blind 50 %). Own banner still up at 1:30: 99 % with, 30 % without | **Yes, probably too much.** Whoever finds no partner is crushed. First balance task |
| Does stealing pay from 1:00 on? 160 rounds | Thieves win 25 % (blind 25 %), their victims 17 % (25 %), loyal pairs 58 % (50 %) | A fair gamble that hurts the victim. No extra rule needed |
| Stealing as soon as the chest holds 12 gold? 48 rounds | Thieves win 8 % | Greed in the first minute is punished |
| A speed or loot bonus for the thief? | In 48 rounds a 1.7x sprint looked good (27 %). On 160 fresh rounds: 24 % with, 25 % without | It was noise. Do not repeat it |
| Does conquest pay? Biggest banner at 2:00, 20 rounds per size | Wins 7 of 12 with 4 players (blind 4.8), 9 of 15 with 8 (blind 3.4) | Helps, no runaway. Small sample |
| Is the time step critical? 6 players | Median end 260 s at 10 steps per second, 263 s at 30 | No |

**Read these with care.** The numbers in `T` were changed several times while looking at the same bots and the same seeds. They describe this model, not people.

**What the knobs do [model]:** without the bombardment from the bridge the first fall comes at 73 instead of 57 s (4 players) and at 46 instead of 34 s (8 players), and rounds run to the bell.
Bombardment 3 instead of 4, or a different split of the pay inside a banner, moves the round length by less than 10 s. Wall strength per room size is probably the main lever for the first fall, but I did not measure it on its own.

First things to try for the player without a deal **[untested]**: 2 to 3 wall per second while both of his roads are at war, or a smaller chest. If people keep
everything quiet and nothing happens: a chest stops filling when both roads of a banner have been quiet for 20 seconds.

## 6. Screen layout

`layout.mjs` computes roads, bridges, table and deck for any size, `layout.png` shows three wireframes. **[computed]**, not tried in a browser.

| Screen | Road length | Space between troops | Figure height | Note |
|---|---|---|---|---|
| Phone upright, 390 x 844 | 588 px | 40 px | 27 px | the best phone view |
| Phone sideways, 844 x 390 | 748 px | 51 px | 26 px | troops need a larger scale (0.85) than buildings (0.60) |
| Desktop, 1440 x 900 | 1,547 px | 105 px | 41 px | roads use the corners beside the deck |

- **One thumb:** flick a card to the left or right to send it down that road. Tapping the card and then a side works too. The hand button sits at each bridge, the horn beside the deck.
- **Keyboard:** 1-4 card, A/D or arrows send, Q/E hand left/right, Space horn, R rise again. In a duel 1-3 are the moves.
- Figures are about 26 px tall on phones, so banner colour and emblem must carry the information, never the face.
- **When a camp falls** the picture changes for its player: new camp, new neighbours. This needs its own moment of about 2.5 s: caps change colour, the stone table turns, "You now march under Luka".

## 7. Net model

- **Who simulates:** only the host, 30 fixed steps per second, everything. A round of 8 players costs about 30 ms of CPU in total at 10 steps per second in Node **[model]**. Guests simulate nothing.
- **Guests send** only `net.act`: `send {card, dir}`, `hand {dir}`, `horn`, `rise {dir}`, `move {card}`, `sign {id, dir}`. About one every 3 to 4 seconds per player, against a limit of 20 per second.
  The host checks purse, lock, rest and leader, and answers with a reason (`gold`, `truce`, `full`, `resting`).
- **Snapshot,** 15 per second, the same for everybody, packed with `pack.js`:

| Part | Fields | Size |
|---|---|---|
| Troop | id 8 bits, role 2, place 0.2 steps, life 5, blow counter 2, stunned, jumping, owner 4 | 4 bytes |
| Road | both banners, quiet, flag, chest, hands, support, duel, lock | about 5 bytes |
| Banner, commander | wall 7 bits, boost. Own banner, gold, horn, rest | about 1.5 and 3 bytes |

| Players | Characters per snapshot, mean / largest **[model]** |
|---|---|
| 4 | 90 / 159 |
| 8 | 214 / 322 |
| 12 | 308 / 468 |

  The largest possible case is about 700 characters **[computed]**, the limit is 1,700. The packed layout in `check.mjs` fills hands, support and duel with zeros and leaves the lock out, a few bits more per road.
- **`shared()`:** lobby, series points, titles, hero picks. **Events:** `war split steal flag peace fall revolt duel dusk bell`, about one per second in a full room **[estimate]**. Hits come from the blow counter, not from events.
- **No secrets.** For the last 0.6 s of a duel the host simply leaves the moves out of the snapshot. Your own choice is shown locally.
- **Instant feedback:** the card flies, the sound plays and a pale soldier stands at the gate at once, the real one replaces him with the next snapshot. A refusal gives the card back with the reason. No prediction needed.
- **Checkpoint: pack it.** The plain JSON state reaches 7,901 characters with 6 players and **15,373 with 12, above the limit of 7,900**. As arrays with one decimal (see check H) it is at most 3,477 with 12 **[model]**, plus the lobby.
- **Host change:** the state is plain JSON without clocks or functions, so `net.js` can hand it over. All times count from the start of the round.

## 8. Work packages for three agents

**Step 0, agent A, 15 minutes: `src/contract.js`.** Card, hero, colour and emblem ids, the event list with payloads, and `frame(snapshot, shared, me)`, which returns what my screen needs:
`{ time, phase, banner, roads: [left, right] each { quiet, chest, lock, meter, hands, foe, support, duel, units: [{ id, role, hero, owner, banner, at, life, blow, stun, jump }] }, table, men }`.
`at` is always counted from my own gate, so B and C never have to know about ring direction. A also delivers `src/dev/fake.js`, a frame made by bots, so B and C can start without the net.

| | A: rules, bots, net | B: world and figures | C: interface, feel, sound, joining |
|---|---|---|---|
| Files | `src/sim/{tune,ring,fight,duel,heroes,score,bots}.js`, `src/net/{rules,wire}.js`, `test/*.test.mjs` | `src/draw/{base,layout,ground,roads,props,camp,figures,horse,flags,effects,paint}.js`, `art/CREDITS.md`, `art/cover.jpg` | `src/main.js`, `src/ui/{hud,deck,table,duel,signs,results,strings}.js`, `src/style.css`, `src/sound.js`, `test/online.mjs`, `onvo.json`, `build.mjs`, `README.md` |
| Start from | `ring.mjs`, `check.mjs` | `game.js` 53-580, 2362-2770, 3141-3640, 3818-4600, `layout.mjs` | `game.css` 2133-2830, `game.js` 870-928 and 4677-4710, shared example `main.js`, `stage.js` skin `parchment` |
| Main work | perks, late join and leave, points, packed checkpoint, bots with a temper (loyal, greedy, grumpy) that answer a held-out hand | winding roads, ground painted once in the lobby, 12 colours and emblems, sneaking thief, uprising, duel and victory poses, dusk | flick control, hand button, stone table, the moment "You now march under", duel panel, bell finale, results with titles, sound mix |
| Done when | all rules covered by Node tests. 200 bot rounds without an error. `fake-room` with 12 seats, loss, drop and host change stays clean. Checkpoint below 6,000 characters. The table of section 5 is reproduced by a script | the same fake frame looks right at all three sizes. No cross, crescent, church or old text left. Ground is painted in slices that never block longer than 50 ms, and a frame costs no more than a frame of the original on the same machine | two real clients play from title to rematch. Everything works by touch at 390 x 844 and 844 x 390. A host reload in mid-round comes back |

Rule for all: only the owner edits a file. Changes to `contract.js` go through A.

**Order (elapsed) [estimate]:** 0:00 contract. 0:15 three packages in parallel. 1:00 joining and first real two-client round. 1:25 two or three rounds of playing, screenshots and fixes. 2:35 final checks. About 3:00 done.
**Basis:** four first-wave teams last saved their designs between 03:57 and 04:36, had 331 to 813 KB of code and tests at 05:20 and were still changing it. Writing takes minutes, most of the time goes into browser slots on a machine with a load of 70 to 90, screenshots and tuning.
This game is lighter than those: 2D, no models, no Blender, and a rules prototype exists.

**Gate at 1:30.** Give an agent who does not know the game three screenshots around a fall. If it cannot say whom the player now fights for, fix that before anything else. If it still fails after one attempt, switch to **Brothers**: same rules, drawings and net, two fixed banners, nobody changes sides.

**Cut version, about 2 hours [estimate]:** Ring only, two heroes, no rising again, no series titles, Stand Together and Brothers left out.

## 9. Risks

| Risk | How likely | Answer |
|---|---|---|
| A player without a partner is crushed | high **[model]** | even number of camps, dealing bots, the wall bonus from section 5 |
| Little to do with the hands, quiet without voice | medium | duel, flick control, signs, very short messages. This is the reason for 7 and not 8 |
| The fall of your camp confuses or feels like losing after 35 seconds | medium | the "You now march under" moment, purse and hero stay, rising again. Gate at 1:30 |
| Real people play slower or more peacefully than bots | medium | all numbers in one table, dusk ends every peace, bored chests |
| Many commanders in one banner have little gold | medium | pay per member falls only with members^0.6 and rises over time. Up to 7 troops per road |
| Old symbols and history | certain without work | remove flags, church, names and dates of the 1876 war in step 1 of B, search the build for them in a test |
| Sprite memory on phones | medium | three banners are visible at once. Three kinds in three colours are about 45 MB **[computed]**, use smaller frames on phones |
| Ground painting stalls a phone | unknown | up to 14,000 grass strokes. Paint in the lobby, in slices, measure |
| Same look as four other games of this author, same theme as Odbrana's Feud | certain | sell it as the game of deals: round table, chest, Snake title. Do not add sheep or towers |
| Rights to the music and release status | open | owner decides, shared `audio.js` can replace the track |

## 10. How this was checked

- Read: `game.js`, `game.css`, `index.html`, the screenshot, the brief and the shared docs. The original was **not run**. No browser, no Blender, no phone.
- Run: the prototype in Node with one process at lowest priority, about 60 CPU seconds in the runs with a readout. Two more runs hit their time limit and one background run was not read out. Outputs of the final rules: `check-final.txt` (A B C F), `check-de.txt`, `check-gh.txt`, `check-s.txt`, `check-s2.txt`.
  Repeat one question with `nice -n 19 node S/work/wave2/vojvoda/check.mjs C`, which takes a few seconds.
- Sample sizes are 14 to 160 rounds. With 48 rounds a share of 25 % is uncertain by about 6 points, with 160 rounds by about 3.
- Not checked: whether people find it funny, how the hand button feels with real delay, all hero perks, all points, frame rate, package size (about 3 MB expected).
