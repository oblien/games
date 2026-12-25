# Archery: Hats Off!  Online design

Every number here is a starting value and belongs in one data folder (`src/data/`), never inside logic. Distances are metres, times
are seconds, damage is points of 100 health. Map plans: `docs/maps.png`. Facts about the original come from its source and from `docs/CODEMAP.md`.

Contents: 0 Decision · 1 Pitch · 2 Loop and match · 3 Modes, maps, heroes · 4 Bots · 5 First 60 seconds · 6 HUD, screens, controls ·
7 Art, sound, juice · 8 Joining and leaving · 9 Awards and progress · 10 Fair arrows · 11 Build order and checks

---

## 0. Decision

### Three concepts, one winner

Scores are 1 to 5, higher is better.

| | A. Banner War | B. Dragon Siege | C. Hats Off! |
|---|---|---|---|
| What it is | Hero team deathmatch around three banners | Four escort a siege cart, four defend the castle | The same bow combat, but the score is a pile of stolen hats on your head |
| Shouting and laughing | 2 | 3 | 5 |
| Good with 2 people | 2 | 1 | 5 |
| Good with 8 people | 4 | 5 | 5 |
| Comeback is part of the rule | 1 | 3 | 5 |
| Keeps the original | 5 | 3 | 5 |
| Cheap to build | 4 | 1 | 4 |
| Total | 18 | 16 | **29** |

**We build C.** Bow games have one classic problem: the best move is to stand far away behind a wall. Hats fix it. A defeated rival is
worth nothing until somebody runs out of cover and picks the hats up. The more you win, the taller you get, and the easier you are to
see and hit. One rule explains every mode, and it is funny from 30 metres away.

### What stays and what goes

| Stays from the original | Goes |
|---|---|
| The heroes of the key art, the eight legendary bows and their spirit effects | Coins, shops, the walkable town hub |
| Hold to draw, aim, let go. Gold ring at full draw. Headshots about double | First-person view (third person only, same view for all) |
| Roll, and an ultimate that arms your next arrow | The six classic FBX bodies (16.6 MB) |
| Sun Court arena, both music tracks, big slanted damage numbers, navy and gold HUD | Wind |
| Rival names and characters: Rook, Wren, Hawk, Fox, Moss | Near-instant arrows (300 m/s). New arrows fly at 96 to 165 m/s: you see them, lead them and roll out of the way |

---

## 1. Pitch

**One sentence:** Shoot rivals, grab their hats, and run home with a wobbling tower on your head that everyone can see.

**Player fantasy:** I am the hero archer of the royal tournament, and I am wearing the proof.

**Why it is better with friends**
- The hat you choose in the lobby is the one your friend ends up wearing. "He's got my chicken" is personal.
- A tower is a public dare. Everyone can see who is greedy, and everyone calls it out.
- Shooting and collecting are two jobs. The archer who scores the hit is often not the one who can reach the hats.

**What makes people laugh**
1. A friend sprinting home with nine hats, swaying like a drunk chimney, while three people chase him.
2. Rolling in panic and watching your own top hat fall off (rolling with 5 or more hats drops one).
3. Snowdrop's giant snowball rolling past with two pairs of legs sticking out.
4. Hawk's Swap Arrow putting the richest rival in the middle of your team.
5. Defeated friends on the castle wall throwing tomatoes at the survivors.
6. Lightning picking the tallest tower. Every time.
7. The king interrupting with a decree nobody asked for: big heads, moon gravity, chickens.
8. The result screen: winners wear the losers' hats, losers stand there bald.

**What makes them press rematch: the hat debt.** After a match the losers stay bald in the lobby and the winners keep wearing their hats
until the next match is over. The losers' button reads **WIN MY HAT BACK**, the winners' button reads **DEFEND MY HATS**.

---

## 2. Loop and match

### Moment to moment (10 to 25 seconds)

`spot a tower over the wall -> draw -> let go -> hats burst everywhere -> leave cover to grab them -> "go home" or "one more" -> bank, or lose it all`

### The hat rules (identical in every mode)

| # | Rule | Numbers |
|---|---|---|
| H1 | You always start wearing your own hat. Stolen hats stack on top of it | each hat 0.26 m, at most 12 on a head |
| H2 | A headshot pops the top hat. An arrow through the tower pops every hat above the hole and does no damage | tower hit radius 0.30 |
| H3 | A defeat drops the whole tower, your own hat included | hats land 1.0 to 2.5 m around you after 0.6 s |
| H4 | Run over a loose hat to wear it | reach 1.1 m, lies 12 s, blinks for the last 3 s, the loser waits 1.0 s |
| H5 | Rolling with 5 or more hats drops the top one | |
| H6 | Tall towers show over cover | 2 hats show over a 2.1 m wall, 7 over 3.4 m, 9 over the 4 m keep |

In team modes a hat glows in the colour of the team it came from. **Rival colour: points for you. Your colour: save it.** A saved hat
disappears and heals the saver by 20. In free-for-all every hat is good.

### Main mode: Hat Heist

Two teams. Each has a **Hat Stand** at home, a big wooden tree with pegs. The score is the number of hats hanging on it, so anyone can
read it by looking.

- **Bank:** stand in your ring (radius 2.2). After 0.25 s your stolen hats fly to the stand, one every 0.30 s, each a note higher. A hit on
  you pauses it for 0.5 s. Banking six hats takes 2.1 s of standing still.
- **Rob:** the stand of the team **in the lead** is open. A rival in its ring pulls one hat onto his head every 0.9 s, up to 4 per visit. A bell
  rings, the robbed team sees a red marker through walls. The stand of the trailing team, and both when tied, sit behind a gate.
- **Win:** first team to the target, or most hats when the bell rings. Hats still on heads at the bell count for nothing.

| Team size | 1v1 | 2v2 | 3v3 | 4v4 |
|---|---|---|---|---|
| Target | 7 | 14 | 20 | 26 |
| Expected in 4 minutes (assumed, not measured) | 6 | 13 | 20 | 27 |

The estimate assumes 2.6 to 2.8 defeats per archer per minute, one extra popped hat per three defeats, 62 % of the hats picked up and 72 % of
those banked. For comparison, the original's bots need 83 to 109 s for 20 defeats in 3v3 (measured). Slower draws, visible arrows and the walk home are
assumed to cut that rate by about a third. Replace the targets with the result of our own bot matches (check 5 in section 11), so that about half the matches end
before the bell.

| Clock | What happens |
|---|---|
| -0:09 | 4 s flight over the map past both teams, then 5 s on the spawn: 3, 2, 1, **HATS ON!** |
| 0:00 | First contact after about 5 s (centre is 24 to 31 m from home, running speed 6.6) |
| 1:00, 2:00, 3:00 | A royal decree for 15 to 20 s (table in section 3) |
| 3:30 | **LAST CALL.** Both stands open for robbers, banking is twice as fast, music lifts |
| 3:50 | Ten loud ticks. Everybody screams "bank it" |
| 4:00 | Bell, 1.2 s slow motion, winners throw their hats |
| tie | **Next hat banked wins.** A Golden Crown falls in the centre. After 60 s it is a royal draw |
| after | Results 12 s, then rematch or lobby. A full cycle is about 5 minutes |

### Comebacks

| Mechanic | Effect |
|---|---|
| Tower | The richest archer is the easiest to find and hit |
| Robbery | Only the leaders can be robbed. One full visit is a swing of up to 8 (4 off them, 4 on you) |
| Crowd cheer | A team 5 or more behind charges ultimates 1.5 times faster. The grandstand visibly waves that team's flags |
| Golden Crown | If the gap is 6 or more, the next decree is always the crown worth 5 hats |
| Last call | 30 seconds in which every hat on a head is at risk |

### How players depend on and annoy each other

- **Depend:** one shoots, one collects, one guards the stand. Mates save your hats. Raven's rift gathers rivals for Rook's dragon.
- **Annoy:** pop a tower without a fight, rob the stand, swap a rival into trouble, freeze the only path home, zap the archer whose mates
  then run away from him, throw tomatoes when you are out.
- **Provoke:** *Tip your hat* (T, 0.9 s, you cannot shoot). Within 5 s of defeating someone it gives 8 ultimate charge, and the loser sees it in the
  replay, wearing his own hat on your head.

### Combat basics

| Rule | Value |
|---|---|
| Health | 100. No regeneration. A pie heals 50 (back after 18 s), a saved hat heals 20 |
| Run | 6.6 m/s. Slower while drawing, see heroes |
| Draw | Hold to draw, let go to shoot. A tap does 45 % damage, rising in a straight line to 100 % at full draw. 0.30 s pause between shots |
| Golden release | Let go within 0.18 s of full draw: the arrow is gold, 20 % faster, and pops two hats instead of one. No extra damage. Never explained, people find it |
| Holding | After 2.5 s at full draw the aim sways by up to 1 degree |
| Flight | Straight line, no drop. Arrow radius 0.16, growing to 0.24 at 25 m. Archer body radius 0.42, height 1.80, head above 1.45. All heroes have the same hit shape |
| Roll | 3.8 m in 0.34 s, untouchable for the first 0.26 s, ready again after 1.5 s |
| Vault | Run into a wall of 1.1 m or lower and you hop over it in 0.35 s. There is no jump button |
| Drum pads | Throw you along a fixed arc. You can aim and shoot in the air. Gravity 22 m/s² |
| Push | A full-draw body hit pushes 2.5 m/s. Specials push more |
| Defeat | Back after 3.5 s with a fresh own hat, protected for 1.5 s or until you draw |
| Ultimate | 100 charge: body hit 4, headshot 8, defeat 8, hat banked 3, hat saved 3, tip 8, plus 0.25 per second. About one every 75 s. Kept after a defeat |

---

## 3. Modes, maps, heroes

### Modes

| Mode | People | Length | Goal | Best for |
|---|---|---|---|---|
| **Hat Heist** | 1v1 to 4v4, bots fill | 4:00 | Bring hats home, rob the leaders | 4 to 8 friends |
| **Showdown** | 1v1 to 4v4, no respawn | at most 8 rounds of about 45 s | Take every hat from the other side | exactly 2 friends |
| **King's Festival** | 2 to 8, everyone for himself | 4 events, about 6 min | Tallest tower at the end | mixed skill, party |
| **Rival Road** | solo | 8 duels | Beat each hero, win his hat | alone, or waiting for friends |

Highlighted card in the lobby: alone Hat Heist with bots, 2 people Showdown, 3 to 5 Festival, 6 to 8 Hat Heist. All heroes and all modes are open from
the first minute.

**Hat Heist options (host):** team size (auto is 3v3, 4v4 from 7 people), bots on or off, bot level, *All friends on one team*, decrees on or
off, map, and *Score: hats / defeats*. "Defeats" is the original team battle: one point per defeat, first to 20, stands closed.

#### Showdown

- Both sides start with 3 hats. Every archer wears his side's hats, so the score is on the heads.
- A round ends when one side is out. The winners take hats from the losers: **1 hat in rounds 1 to 4, 2 hats in rounds 5 to 7, everything in round 8.**
  A side with no hats is bald and has lost. Equal sides need 5.7 rounds on average (simulated), 3 to 4 minutes, and 28 % of the duels reach
  the all-or-nothing round 8.
- **Loser's gift:** each loser starts the next round with one random Royal Crate arrow and is allowed to change hero.
- 1v1 and 2v2 play on the Aqueduct, which falls apart: the outer pair of segments at 0:15, the next at 0:25, the next at 0:35. Each shakes for 2 s first. The
  last 12 m stay. Knocked off means out.
- 3v3 and 4v4 play on Sun Court with **Arrow Rain**: a safe circle around (32, 22) shrinks from radius 36 to 22 at 0:15 and to 12 at 0:30 (5 s each).
  Outside it you lose 15 health per second.
- 0:45: **one hit wins.** Everybody has 1 health. At 1:00 the round is a draw and no hat changes heads. A drawn round 8 is decided by hats, then by
  defeats in the whole match, then it is a royal draw.
- Archers who are out become **hecklers** (below).

#### King's Festival

Three events in random order, then the finale. Each event pays 4, 3, 2 hats for the first three places and 1 for everyone else.

| Event | Map, time | Rules |
|---|---|---|
| **Target Fair** (target contest) | Fountain Square, 1:15 | Everyone has the same bow (draw 0.30, speed 120). Straw target 1 hat, pigeon 2, golden goose 5: it needs three hits and **only the last hit gets paid**. Turnip bomb: lose 2. Hitting a rival does no damage: he drops 1 hat and is dizzy for 0.6 s, then safe for 2.5 s. Three straw targets are always up, a pigeon every 4 s, a goose at 0:25 and 0:55, a turnip every 7 s |
| **Last Hat Standing** (last archer standing) | Aqueduct, up to 1:45 | Three hats are three lives. Lose one per defeat or fall, back after 1.5 s. Segments fall at 0:30, 0:55, 1:20. From 1:20 one hit is enough. At 1:45 most hats wins, then most defeats. Out means heckler |
| **King of the Keep** (king of the hill) | Sun Court, 1:15 | Alone on top of the keep a hat grows on your head every 2.0 s. With company nothing grows. Two drum pads throw you up. A defeat scatters everything. Most hats on the head at the bell wins |
| **Royal Rumble** (finale) | Sun Court, 1:00 | Everyone wears all hats won so far (up to 12). A defeat scatters your top 4. The limit rises to 20 hats, a tower of 7 metres. Tallest at the bell wins the Festival, so nobody is safe and nobody is out |

Between events: 9 s on the podium, where the hats land on the heads one by one and a wooden ruler measures them. With fewer than 6 people
bots fill the field to 6.

#### Hecklers: out, but still playing

Archers who are out, and late guests who cannot enter a round, sit on the castle wall with a basket of tomatoes. One throw every 2.5 s, lobbed, drag to
aim. A hit pushes 3 m/s and splats a quarter of the target's screen for 1.2 s, never the crosshair. No damage. Two extra buttons: BOO and CHEER.

#### Rival Road

One-against-one Showdown on the Aqueduct. The reward is the rival's own hat. Progress is saved after every win.

| # | Rival | Bot level | Twist |
|---|---|---|---|
| 1 | Fox | 1 | none |
| 2 | Moss | 2 | brambles grow at 0:15 |
| 3 | Rook | 2 | Boom for Everyone |
| 4 | Kite | 3 | Big Heads |
| 5 | Snowdrop | 3 | Royal Ice |
| 6 | Hawk | 4 | he brings one fake Hawk |
| 7 | Raven | 4 | Moon Gravity |
| 8 | Wren | 5 | one hit wins |

### Royal decrees

Horn, 1.5 s of royal gibberish, a banner with a name and one short line. Seeded shuffle, no repeats within a match.

| Decree | Line on screen | Effect | Time |
|---|---|---|---|
| Big Heads | "Heads up. All of them." | head size and head hit area x 1.7 | 20 |
| Moon Gravity | "Gravity is cancelled." | gravity x 0.35, roll distance x 1.6, drums throw 1.6 x as high but land where they always do, loose hats float | 20 |
| Boom for Everyone | "Every arrow goes boom." | each arrow adds a blast: radius 1.6, 8 damage, push 6 | 15 |
| Royal Ice | "The floor has been polished." | ground grip 25 % everywhere | 15 |
| Chicken Rain | "Catch my chickens!" | 8 chickens with tiny hats run about at 4 m/s, each caught or shot chicken is 1 hat | 20 |
| Golden Crown | "Whoever wears it, matters." | after 5 s of light a crown worth 5 hats lands in the centre and shows through walls | until taken |

### Pickups

| Pickup | Effect | Returns |
|---|---|---|
| Pie | +50 health | 18 s |
| Royal Crate | one borrowed special arrow of a random other hero, replaces your special until used | 25 s |
| Loose hat | see hat rules | 12 s on the ground |

### Heroes

Bodies are the eight fantasy models, outfits are the original palettes. One of each hero per team. A second person who wants the same hero gets the next free
one and a toast.

| Hero | Body, outfit | Bow | Role | Draw | Body / head | Arrow m/s | Speed drawing | Fastest defeat |
|---|---|---|---|---|---|---|---|---|
| **Fox** (starter) | Elf m, Duskwing blue | Falcon | all-rounder | 0.40 | 34 / 72 | 120 | 4.4 | head + body 1.10 s, 3 body 1.80 s |
| **Rook** | Orc m, Emberfang red | Dragonheart | heavy hitter | 0.75 | 50 / 82 | 96 | 3.2 | 2 body 1.80 s |
| **Wren** | Elf f, Suncrest cream | Solarius | sniper | 0.60 | 32 / 88 | 165 | 3.6 | head + body 1.50 s, 4 body 3.30 s |
| **Hawk** | Ape m, Astral indigo | Eclipse | trickster | 0.28 | 26 / 54 | 100 | 5.0 | 2 heads 0.86 s, 4 body 2.02 s |
| **Moss** | Dragonborn m, Thornveil green | Ancient Spirit | guard | 0.42 | 30 / 70 | 100 | 5.6 | head + body 1.14 s, 4 body 2.58 s |
| **Snowdrop** | Orc f, Frostguard ice | Absolute Zero | shover | 0.60 | 40 / 68 | 150 | 3.6 | head + body 1.50 s, 3 body 2.40 s |
| **Kite** | Ape f, Aurora sea green | Stormbreaker | pest | 0.48 | 32 / 68 | 110 | 4.2 | head + body 1.26 s, 4 body 2.82 s |
| **Raven** | Dragonborn f, Voidweave violet | Void Emperor | hat thief | 0.62 | 38 / 74 | 100 | 3.4 | head + body 1.54 s, 3 body 2.46 s |

At 20 m an arrow takes 0.12 to 0.21 s, so a running target needs a lead of 0.8 to 1.4 m.

Look ids in the original's format (`race`, `skin`, `outfit`, `bow`), all with `helmet` off because the hats go there. Second look: skin + 2, third look: skin + 4.

| Fox | Rook | Wren | Hawk | Moss | Snowdrop | Kite | Raven |
|---|---|---|---|---|---|---|---|
| elf 0 duskwing hunting | orc 0 emberfang heavy | elf 1 suncrest long | ape 0 astral recurve | dragonborn 0 thornveil wild | orc 1 frostguard frost | ape 1 aurora storm | dragonborn 1 voidweave void |

**Special arrows.** Press the button, the bow glows, the next release is special. The cooldown starts on release.

| Hero | Arrow | Card text | Numbers | Cooldown |
|---|---|---|---|---|
| Fox | Gust | Blows people away. Hats too. | blast radius 3.5: 10 damage, push 10 out and 5 up. Loose hats within 5 m fly 4 m towards Fox | 9 |
| Rook | Boom | Goes boom. Stand back. | lobbed at 34 m/s with drawn arc. Radius 3.0: 45 centre, 20 edge, push 8. Rook himself takes 15 and is thrown 11, so he can bomb-jump | 10 |
| Wren | Flare | Shows everyone hiding near it. | normal damage, sticks for 4 s, rivals within 10 m glow through walls for the whole team | 12 |
| Hawk | Swap | Trade places with whoever it hits. | rival (15 damage) or mate. Hits a wall: Hawk goes there. Range 30 | 11 |
| Moss | Bramble | Nobody runs through this. | patch radius 2.8 for 6 s: 45 % slower, no rolling, 4 damage per second. Direct hit: 20 damage, rooted 1.0 s | 11 |
| Snowdrop | Ice Rink | Nobody stops on ice. | patch radius 4.0 for 6 s, grip 15 %, a roll becomes an 8 m belly slide, for friends too. Direct hit: 30 damage, push 9 | 12 |
| Kite | Lightning Rod | They get struck. So do their friends. | the hit rival crackles for 1.6 s, then 35 damage, 18 to his mates within 3.5 m, each loses the top hat | 11 |
| Raven | Magnet | All hats, one neat pile. | 20 damage, rips off the top 2 hats, gathers every loose hat within 7 m where it lands | 10 |

**Ultimates.** The diamond fills, press, let go.

| Hero | Ultimate | Card text | Numbers | Warning for others |
|---|---|---|---|---|
| Fox | Falcon Heist | A falcon steals three hats for you. | flies 60 m at 28 m/s, takes up to 3 hats from the first rival within 3 m of its path (40 damage), returns in 1.6 s. Shoot the bird and it drops them | screech, gold trail |
| Rook | Dragon Drop | A dragon lands on that spot. | radius 4.5: 95 centre, 50 edge, survivors fly up at 12 m/s | 1.1 s growing shadow |
| Wren | Sunbeam | Shoots through everything. | 60 m long, radius 0.5: 80 body, 140 head, through walls and people. She turns at most 20 degrees per second while it charges | 0.8 s bright line |
| Hawk | Monkey Business | Two fake Hawks. Which one is real? | 8 s, they wear his tower and shoot harmless arrows. A popped fake leaves 3 banana peels for 10 s, slipping takes 0.8 s | none, that is the joke |
| Moss | Royal Hedge | Only your team shoots through it. | 9 m wide, 2.6 m high, 300 health, 8 s, mates within 3 m heal 12 per second | grows for 0.4 s |
| Snowdrop | Snowball | Rolls up everyone in its way. | radius 1.6, 14 m/s, 32 m. Bursts for 55 and pops 2 hats each. Mates free the victims by dealing 120 damage to it | rumble, 0.5 s to form |
| Kite | Storm Cloud | Hits the tallest tower first. | radius 6.5, 6 s, a bolt every 0.6 s for 24 on the rival with the most hats inside | dark circle 0.7 s before |
| Raven | The Rift | Pulls everybody into one spot. | radius 7, pull 5.5 m/s for 1.6 s, then 45 damage within 2.5. Run (6.6) or roll out | 0.6 s spin-up |

All sixteen are built from five blocks: **Blast** (radius, damage, push, lift, hats popped), **Zone** (radius, time, grip, speed, damage or healing per second),
**Mover** (falcon, snowball, fake Hawk: path, radius, health, what it grabs), **Status** (rooted, slowed, slipping, dizzy, crackling, revealed), **Swap**.

### Maps

![Map plans](maps.png)

| Map | Size | Look | Used for | Character |
|---|---|---|---|---|
| **Sun Court** | 64 x 44 | the original tournament arena, walls unchanged | Hat Heist, Showdown 3v3 and 4v4, King of the Keep, Royal Rumble | three lanes, long shots, a keep in the middle |
| **Fountain Square** | 54 x 40, cut corners | the original town plaza: fountain, Bowyer house behind Blue, Tailor house behind Red, market stalls | Hat Heist, Target Fair, **playable lobby** | tight corners, flight over the fountain |
| **The Aqueduct** | 48 x 9 | the arches from the original skyline, 14 m above a river | Showdown 1v1 and 2v2, Last Hat Standing, Rival Road | narrow, falls apart, long way down |

Map notes
- **Sun Court:** remove the flagpole on the central keep and put the king's banner on the rear edge. Its cloth takes the king's colour. The hat stands sit behind the two tall
  end walls, so robbers come around a corner and never shoot straight in.
- **Fountain Square:** the basin (0.9 high) stops feet, not arrows. The houses are façades. The shop interiors are not used.
- **Aqueduct:** eight segments of 6 m. **Walking stops at the edge** and the archer teeters. Only a roll, a push, a swap or a snowball sends you over. Falling takes
  1.6 s, with a slide whistle, a splash, and hats floating up.
- Hats that land in a wall or over an edge move to the nearest free floor.

Data. Ground axes are x (east) and z (south). `box` = x, z, width, depth, height from the north-west corner. `cyl` = x, z, radius, height. `spawns` = Blue, then Red. `pads` = x, z, landing x,
landing z, landing height, top of the arc. The second half of each map is the first half turned by 180 degrees.

```json
{
 "sunCourt": {
  "shape": {"type":"rect","x0":0,"x1":64,"z0":0,"z1":44},
  "solids": [
   ["box",30,19.5,4,5,4], ["box",14,9,2.5,2.5,3.4], ["box",47.5,9,2.5,2.5,3.4], ["box",14,32.5,2.5,2.5,3.4],
   ["box",47.5,32.5,2.5,2.5,3.4], ["box",22,5,0.9,7,3], ["box",41.1,32,0.9,7,3], ["box",6,19,2,6,3.4],
   ["box",56,19,2,6,3.4], ["box",24,18,0.8,8,2.1], ["box",39.2,18,0.8,8,2.1], ["box",30,7,4,0.8,2.1],
   ["box",30,36.2,4,0.8,2.1], ["box",20,13,5,0.8,1.1], ["box",39,30.2,5,0.8,1.1], ["box",39,13,5,0.8,1.1],
   ["box",20,30.2,5,0.8,1.1], ["box",11,21,0.8,2.2,1.1], ["box",52.2,21,0.8,2.2,1.1], ["box",27,2.5,10,0.8,1.1],
   ["box",27,40.7,10,0.8,1.1], ["box",5,5,4,0.8,1.1], ["box",55,38.2,4,0.8,1.1]
  ],
  "stands": [[3,22],[61,22]],
  "spawns": [[[3.5,24.5],[1.5,5],[3,36.5],[8.5,14.5]],[[60.5,19.5],[62.5,39],[61,7.5],[55.5,29.5]]],
  "pads": [[32,14.5,32,20.8,4,5.4],[32,29.5,32,23.2,4,5.4]],
  "pies": [[32,5.2],[32,38.8]],
  "crates": [[18,22],[46,22]]
 },
 "fountainSquare": {
  "shape": {"type":"oct","hx":27,"hz":20,"cut":37},
  "solids": [
   ["cyl",0,0,3.5,0.9], ["cyl",0,0,1,3.4], ["box",-19.8,-2.6,1.6,5.2,3.4], ["box",18.2,-2.6,1.6,5.2,3.4],
   ["box",-11.2,-13.6,2.4,2.4,3.4], ["box",8.8,11.2,2.4,2.4,3.4], ["box",-12.6,8.2,2.4,2.4,3.4], ["box",10.2,-10.6,2.4,2.4,3.4],
   ["box",-13.4,-6.4,0.9,4.2,2.1], ["box",12.5,2.2,0.9,4.2,2.1], ["box",-7.6,9.4,4.2,0.9,2.1], ["box",3.4,-10.3,4.2,0.9,2.1],
   ["box",-7.4,-4.6,0.9,3,1.1], ["box",6.5,1.6,0.9,3,1.1], ["box",-9.6,2.6,3,0.9,1.1], ["box",6.6,-3.5,3,0.9,1.1],
   ["box",-4.6,-15.6,3.6,0.9,1.1], ["box",1,14.7,3.6,0.9,1.1], ["box",-19.4,8.6,3,0.9,1.1], ["box",16.4,-9.5,3,0.9,1.1],
   ["box",-22.6,-9.4,3.6,0.9,2.1], ["box",19,8.5,3.6,0.9,2.1], ["box",-16.4,12.4,0.9,3.4,2.1], ["box",15.5,-15.8,0.9,3.4,2.1],
   ["box",-4.4,-11.6,0.9,2.6,2.1], ["box",3.5,9,0.9,2.6,2.1]
  ],
  "stands": [[-23.5,0],[23.5,0]],
  "spawns": [[[-20,15],[-19.5,-5],[-19,-15.5],[-25.5,6]],[[20,-15],[19.5,5],[19,15.5],[25.5,-6]]],
  "pads": [[0,7.5,-4.5,-7.5,0,6],[0,-7.5,4.5,7.5,0,6]],
  "pies": [[0,-18],[0,18]],
  "crates": [[-15.8,0],[15.8,0]]
 },
 "aqueduct": {
  "shape": {"type":"rect","x0":-24,"x1":24,"z0":-4.5,"z1":4.5},
  "solids": [
   ["cyl",0,0,1.1,2.1], ["box",-16.7,-3,1.4,1.4,3.4], ["box",15.3,1.6,1.4,1.4,3.4], ["box",-19.4,1,0.8,2.4,1.1],
   ["box",18.6,-3.4,0.8,2.4,1.1], ["box",-11.4,0.4,0.8,2.6,2.1], ["box",10.6,-3,0.8,2.6,2.1], ["box",-5.6,-2.8,2.6,0.8,1.1],
   ["box",3,2,2.6,0.8,1.1]
  ],
  "stands": [],
  "spawns": [[[-23,1.4],[-18,-3.6],[-22,-3.6],[-19.5,-0.1]],[[23,-1.4],[18,3.6],[22,3.6],[19.5,0.1]]],
  "pads": [[-13.6,-2.4,-3.6,-0.4,0,4.2],[13.6,2.4,3.6,0.4,0,4.2]],
  "pies": [],
  "crates": [[0,3.2],[0,-3.2]]
 }
}
```

Checked by script on exactly this data: every floor cell is reachable, no spawn sees any rival spawn past cover of 2.1 m or more, no gap is too narrow for a body, no
drum arc clips a wall. Home to home takes 9.5 s on Sun Court and 7.9 s on Fountain Square.

Target Fair sockets on Fountain Square (x, height, z): windows (-17, 4.8, -20) (0, 5.2, -20) (17, 4.8, -20) and the same at z = 20. Roofs (-10, 3.9, -12.4) (10, 3.9, 12.4) (-11.4, 3.9, 9.4)
(11.4, 3.9, -9.4) (-19, 3.9, 0) (19, 3.9, 0). Four on the fountain at radius 2.2, height 2.2, turning 20 degrees per second.

---

## 4. Bots

Bots send the same inputs as people: move, aim, draw, release, roll, special, ultimate. They know only what they can see or hear, plus the hat towers over the walls.

| Level | 1 Squire | 2 | 3 Archer | 4 | 5 Champion |
|---|---|---|---|---|---|
| Notices you after | 1.20 s | 0.90 | 0.65 | 0.50 | 0.35 |
| Aim error (standard deviation) | 7.0° | 5.0 | 3.4 | 2.3 | 1.5 |
| Leads a moving target | 10 % | 40 | 70 | 85 | 95 |
| Aims for the head | 5 % | 12 | 22 | 30 | 38 |
| Pause between shots | 1.10 s | 0.80 | 0.50 | 0.35 | 0.20 |
| Rolls away from an arrow | 10 % | 20 | 35 | 50 | 65 |
| Keeps hunting with 3 or more hats | 80 % | 65 | 50 | 35 | 20 |

**Auto level (default).** Rival bots start at 2. Every 45 s they go up one level if the people lead by 5 or more, and down one if they trail by 4 or more. Bots on a team with people
stay at level 2 to 3, shoot 40 % less often, and leave any hat within 5 m of a person alone for 3 s. People get the glory. Bots do use ultimates (in the original they never charge
one): they charge at 60 % speed and fire within 6 s at the biggest group they can see.

**Jobs.** Each second a bot scores its options: fight, collect, go home, rob, guard, fetch a pie. With 3 or more hats the way home wins unless it is greedy. One bot per team thinks
about robbing when its team trails. Nobody guards for longer than 15 s.

| Bot | Personality | Distance | You learn |
|---|---|---|---|
| Fox | flanker, circles to your back | 14 m | look behind you |
| Rook | walks straight at you | 9 | keep moving away |
| Wren | sits far back, hides after two shots | 24 | close in |
| Hawk | never stands still, swaps for fun | 13 | wait for his landing |
| Moss | guards the stand, retreats to cover | 16 | go around |
| Snowdrop | picks fights on edges and ice | 10 | stay off the rim |
| Kite | chases the tallest tower | 13 | bank early |
| Raven | ignores fights, runs for hats | 15 | shoot the thief |

**Readable mistakes**
- Every shot has a tell: the bow comes up at least 0.35 s before release and the arrow tip glints.
- Tips its hat after a defeat 25 % of the time and stands still for 0.9 s.
- Shoots the wall you hid behind for 0.8 s, then walks to where it last saw you.
- Greedy bots turn back for one more hat with the stand in sight.
- Rolls with a big tower and loses the top hat. Looks at it. Goes back for it.
- Runs after chickens at levels 1 and 2.
- On a drum pad it never shoots until the top of the arc.

Bots never dodge an ultimate in under 0.5 s, never target a person during his first 4 s in a match, and never gang up: at most two bots aim at the same person.

---

## 5. First 60 seconds on a phone

You tapped a friend's link. ONVO asks for a name. Then:

| Time | On screen | You do | You learned |
|---|---|---|---|
| 0:00 | Key art, a gold bar, one line: *Shoot rivals. Grab their hats. Bring them home.* Only the first 5 MB load here | wait | the whole game |
| 0:05 | A drum shoots you into Fountain Square. Friends are already there, shooting hats off each other. Everyone reads "Mia dropped in" | land | it is live |
| 0:07 | A straw dummy with a cooking pot on its head stands 8 m in front of you. A ghost thumb rests on FIRE: **Hold. Aim. Let go.** | shoot. Any hit counts | shooting |
| 0:13 | The pot spins up and lands on your head. "Nice hat." | grin | hats are the loot |
| 0:16 | Gold footprints lead to a stand 12 m away: **Take it home** | run into the ring. Pop, ding, 1 | moving, banking |
| 0:24 | A friend shoots your own hat off. "Tom took your Feather Cap!" In the lobby nobody loses health | shoot back | towers are targets, and this is personal |
| 0:32 | Hero cards slide up. Yours is already chosen. One big button: READY | tap | heroes are optional reading |
| 0:38 | The host starts. Your screen flashes blue: **You are BLUE.** The camera flies over two stands marked OURS and THEIRS | watch 4 s | sides and goal |
| 0:47 | 3, 2, 1, **HATS ON!** Footprints to the centre. A friendly bot runs ahead | follow | where to go |
| 0:52 | The first arrow comes at you. The ROLL button pulses: **Roll!** | roll | defence |
| 0:58 | Somebody bursts into hats 5 m away: **Grab them!** | run over them | the loop |

**The match is already running?** At 0:05 you take over a bot in the middle of it: "You are in for Moss. Blue needs you." You keep the hats he was wearing. The same
hints then appear inside the match.

**Hint rules.** One hint at a time, five words at most, placed on the control or thing it talks about, never pausing the game. A hint leaves when you do it, and never returns after you have done it twice
(saved with your settings).

| When | Hint |
|---|---|
| no shot for 4 s | Hold. Aim. Let go. |
| three quick taps in a row | Hold longer, hit harder |
| first arrow within 1.5 m of you | Roll! |
| rival hat on the floor within 8 m | Grab it! |
| 2 or more stolen hats for 6 s | Take them home |
| first time behind a 2.1 m wall with 2 hats | They can see your hats |
| special ready and unused for 10 s | Try your special arrow |
| ultimate ready | Ultimate! Tap the diamond (desktop: Press Q) |
| their stand is open and within 15 m | Rob it! |

---

## 6. HUD, screens, controls

### Controls

| Action | Desktop | Phone | Gamepad |
|---|---|---|---|
| Move | WASD or arrows | left thumb, stick appears where you touch (left 45 %) | left stick |
| Aim | mouse | drag on the right side, also while holding FIRE | right stick |
| Draw, shoot | hold and release left button | hold and release FIRE | right trigger |
| Roll (also cancels a draw) | Space or right button | ROLL | B |
| Special arrow | E | SPECIAL | right bumper |
| Ultimate | Q | diamond | left bumper |
| Tip your hat, emotes | T, 1 to 4 | small hat button, hold for the wheel | Y |
| Swap shoulder | C | automatic when a wall is close on your right | press right stick |
| Scoreboard | Tab | tap the score | View |
| Change hero for the next return | H | cards after a defeat | D-pad |

- Phone buttons: FIRE 92 px, the other three 64 px, 12 px or more apart, all inside the ONVO insets. Setting for left-handed players mirrors everything.
- Phone and gamepad aim help: turning slows by 45 % within 3 degrees of a visible rival. On release the arrow bends by up to 1.2 degrees if the crosshair is within 0.5 m of a visible body. It never helps
  through cover and never picks the head. Off for the mouse.
- A panel, chat or lost focus releases every held button. A half-drawn bow relaxes without shooting.

### Always on screen: one sentence

A single line under the crosshair answers "what do I do now". It changes with the situation: *Get some hats* · *Take 4 hats home, 23 m* (with an arrow at the screen edge) · *They are robbing us!* · *Their stand is open. Rob it!* ·
*Bank it! 0:14*.

### Wireframes

```
HOME (alone). The live plaza is the background.
+------------------------------------------------------------------------------+
|                                 ONVO bar                                     |
|  ARCHERY                                                    Lv 7 [####--]    |
|  HATS OFF!                                                                   |
|  [ HAT HEIST       ]         your hero, idle                HERO  < Fox >    |
|  [ SHOWDOWN        ]         in the plaza,                  HAT   < Chicken >|
|  [ KING'S FESTIVAL ]         wearing the hat                TRAIL < Comet >  |
|  [ RIVAL ROAD 3/8  ]                                                         |
|                                                                              |
|  [ PLAY WITH FRIENDS ]          [ PLAY NOW ]                     [settings]  |
+------------------------------------------------------------------------------+

LOBBY (room). HIDE closes the panel: everyone plays in the plaza until the start.
+------------------------------------------------------------------------------+
|  HAT HEIST   3v3   Sun Court   first to 20                  [change]  host   |
|  BLUE (falcon)                                              RED (dragon)     |
|  Mia   Fox    READY              plaza,                     Tom   Rook  READY|
|  You   Kite   ...                playable                   bot   Wren       |
|  bot   Moss                                                 + join this side |
|  [Fox][Rook][Wren][Hawk][Moss][Snowdrop][Kite][Raven]                        |
|  Kite. Lightning Rod: They get struck. So do their friends.                  |
|  [HIDE]                               [ READY ]            [ START ]  host   |
+------------------------------------------------------------------------------+

ROUND, phone landscape
+------------------------------------------------------------------------------+
|  Tom > Mia  headshot      BLUE 14 [====..] 1:37 [..===] 11 RED               |
|  Wren saved a hat                                        BIG HEADS 0:12      |
|                                                                              |
|                                   ( + )                                      |
|                          ring fills while drawing                 (SPECIAL)  |
|                        Take 4 hats home, 23 m  >                             |
|                                                          <ULT>               |
|     .-.                                                             .----.   |
|    ( o )                                                           ( FIRE )  |
|     '-'                                                    (ROLL)   '----'   |
|  HP [=======---] 78   hats x4                                                |
+------------------------------------------------------------------------------+

ROUND, phone portrait                 DEFEATED (3.5 s)
+--------------------------------+    +--------------------------------+
|  BLUE 14 [==.] 1:37 [.=] 11 RED|    |  MIA got you                   |
|  Tom > Mia          BIG HEADS  |    |  She is wearing your Chicken.  |
|                                |    |                                |
|             ( + )              |    |  camera on Mia, the arrow's    |
|                                |    |  path drawn, a ghost of you    |
|    Take 4 hats home, 23 m >    |    |  where it hit                  |
|                                |    |                                |
|  HP [======--] 78   hats x4    |    |  4 hats lost       back in 2   |
|                     (SPECIAL)  |    |  [Fox][Rook][Wren] change hero |
|               <ULT>            |    +--------------------------------+
|   .-.                  .----.  |    HECKLER
|  ( o )                ( FIRE ) |    +--------------------------------+
|   '-'         (ROLL)   '----'  |    |  YOU ARE OUT   Round 3   0:21  |
+--------------------------------+    |  view from the castle wall     |
                                      |  ( + ) with lob arc            |
                                      |  [BOO] [CHEER]       ( THROW ) |
                                      +--------------------------------+

RESULTS
+------------------------------------------------------------------------------+
|                           BLUE WINS   20 : 17                                |
|       podium: winners wear the losers' hats, losers stand there bald         |
|                                                                              |
|  Mia   HAT HOARDER    11 hats at once. Doorways were a problem.              |
|  Tom   SO CLOSE       Lost 6 hats two steps from home.                       |
|  You   PINCUSHION     Hit 19 times and still smiling.                        |
|                                                                              |
|  +118 XP   Lv 7 [######--]          Cheese Wheel: 4 of 5 stitches            |
|  [ WIN MY HAT BACK ]   3 of 5 ready, starts in 14        [lobby] [details]   |
+------------------------------------------------------------------------------+
```

Desktop uses the landscape layout without the four round buttons: health, special and ultimate sit bottom left as in the original, with key letters on them.

**Rematch:** starts when the host presses it or more than half of the people do, after a 5 s countdown. Same teams, next map. The host changes the mode in the lobby.

**HUD style.** Keep the original kit: navy plates `#09131E` at 87 %, thin gold line `#DCB97E`, Cinzel for titles, Source for text, the slanted ImpactFigures for damage. Smallest text on a phone 13 px. Every team thing
has colour **and** shape: Blue is a round falcon crest, Red is a diamond dragon crest.

---

## 7. Art, sound, juice

**Direction in one line:** a painted storybook tournament on the best day of summer, where the silliest object in the picture is always the most readable one.

### Camera

| | Idle | Full draw | Notes |
|---|---|---|---|
| Distance behind | 3.4 | 2.3 | pulled in smoothly by walls |
| Shoulder offset | 0.70 | 0.95 | your own tower stays in the left third of the screen |
| Field of view, landscape | 74° | 59° (touch 62°) | |
| Field of view, portrait | 84°, distance 3.8 | 70° | |

Look speed scales with the zoom. Your own tower turns 65 % transparent where it would cover a rival. The heckler camera sits on four fixed seats around the map. The intro flight takes 4 s and passes both stands.

### Light and colour

| Part | Value |
|---|---|
| Sun | `#FFE2B0`, 38° high, from the south-west, one 2048 shadow map (1024 on phones) around the player |
| Sky fill / ground bounce | `#8FC7FF` / `#C9D98A`. Shaded faces stay readable, never black |
| Haze | `#CFE6F5`, from 60 to 180 m, so near things pop from the castle |
| Stone, slate, grass, oak | `#D9CDB4`, `#2F5FB5`, `#6FAE3C`, `#6B4226` |
| Blue team / Red team | `#3E8BFF` / `#FF5A3C` |
| Free-for-all colours | `#F4C542 #E4572E #4EA8DE #B07CD8 #59C27A #FF9F43 #F178B6 #7FE0D4` |

**One colour, one meaning.** Hot pink `#E35BB0` appears only on drum pads. Bright gold only on crowns, crates and golden releases. Team colours only on team things: a soft rim light on the body, cape, quiver, name, hat ribbon.
Scenery uses none of them at full strength: Sun Court's banners at each end take the colour of the team that lives there.

Aqueduct mood: late afternoon, sun low behind the castle, waterfall mist under the arches, swallows circling below you.

### Characters and hats

- Eight silhouettes: elves slim, orcs wide, apes long-armed, dragonborn with horns and tail. The hit shape is the same for everybody.
- Existing clips: bow idle, run, walk, roll, hit, defeat. New body poses blended on top in code: vault, thrown by a drum (arms up, legs kicking), slipping, dizzy, teetering, tip hat, banking (looks up as the
  hats leave), legs in a snowball, victory toss, bald sulk.
- **Tower motion.** One spring per archer (9 rad/s, damping 0.30) reacts to his acceleration, lean limit 35 degrees. Hat *i* of *n* shifts by lean x (i / n)^1.6, so the top swings most and arrives last. Running sways, stopping whips, rolling
  spirals. It runs on each device, nothing is sent.
- 24 hats, drawn 25 % larger than life, 400 triangles each at most, a rim in the colour of the owner. Loose hats turn slowly under a soft light column you can see from 40 m.
- The Hat Stand is a living scoreboard: real hats, real count, and it leans when full.

### Juice

Freezes and slow motion are local pictures. The simulation never stops. Reduced motion turns off shake, freeze and splats.

| Event | Picture | Camera | Sound |
|---|---|---|---|
| Draw, full draw | bow bends, ring fills, gold flash | zoom in | creak, soft *ting* |
| Release | string snap, bow spirit unfolds behind the arrow | 0.4° kick | release per bow |
| Golden release | gold ribbon trail | 0.8° kick | *ting* plus bell |
| Arrow passes within 1.2 m | white streak | tiny nudge away | fly-by whistle |
| Body hit | white flash, squash 0.92, damage number | 40 ms freeze on the shooter's bow | thud, marker tick |
| Headshot | gold number, hat spins 3 m up | 60 ms freeze, zoom 2° | bell, the hat's own sound |
| Tower shot | hats fan out like cards | zoom 1.5° | xylophone, one note per hat |
| Defeat | all hats burst, confetti in the loser's colour, body drops | 70 ms freeze, zoom 4° | drum hit, crowd "ooh" |
| Pick up a hat | it flies to the head in 0.25 s, tower squashes and springs | none | pop, higher with every hat |
| Bank | hats leap to the pegs, stand wobbles, number punches | slow push in | rising scale, fanfare from 5 |
| Robbery | stand shakes, red bell icon | robbed team: red edge | alarm bell, robber giggles |
| Drum pad | skin ripples, dust ring | view widens 8° | big *DOOM* |
| Double defeat | "DOUBLE K.O." split banner | 0.3 s slow motion for both | gong |
| Ultimate armed / used | bow aura / spirit animal, name banner for all | shake by distance | horn sting per hero |
| Decree | banner drops, king's face in a medallion | none | horn, gibberish |
| Bridge segment falls | cracks glow, blocks tumble, splash | shake 0.4 | crack, rumble, splash |
| Final bell | slow motion 1.2 s, hats in the air | orbit | bell, crowd roar |

### Sound

- **Reuse** from the original sound sheet: draw, nock, release, flight, wood, wall, ground, body, marker, head, kill, hurt, death, bull, coin, equip, click, win, lose, footsteps on paving and grass, arena crowd, town ambience.
- **New, from the synth:** hat pop ladder (12 notes), bank ladder, drum, alarm bell, royal gibberish (formant mumble with three moods: pleased, bored, outraged), slide whistle, splash, splat, cluck, spring, gong, falcon screech, snowball
  rumble, thunder, vortex, hedge rustle, teeter wobble.
- **Voices without words:** each hero has four grunts from the synth at his own pitch (effort, hit, laugh, fall).

| Music | Used for |
|---|---|
| `soundtrack-b_folk` | home, lobby, Target Fair, podium |
| `soundtrack-a_battle` | Hat Heist, Showdown, King of the Keep, Royal Rumble. Extra drum layer when the gap is 3 or less. From LAST CALL speed 1.06 and full drums |
| filtered low version of the battle track | while you are defeated |
| 2 s stings (synth brass) | round won, round lost, decree, Festival place |

---

## 8. Joining and leaving

| Situation | What happens |
|---|---|
| Join in the lobby | You drop into the plaza and play at once |
| Join during Hat Heist | Within 3 s you take over a bot on the team with fewer people and keep its tower. You start at home, protected for 2 s |
| Join during Showdown | Heckler until the round ends (1:00 at most), then you take over a bot. No bot: you join the smaller side |
| Join during the Festival | Target Fair, King of the Keep and Royal Rumble: straight in. Last Hat Standing: heckler. You get 1 hat for each event you missed |
| Join during results | You see the podium and a READY button for the next match |
| Someone leaves | One second later a bot with the same hero and the same tower plays on as "Tom · bot". Score and hats stay |
| Connection lost | The same bot plays for you. Back within ONVO's reconnect window you get your seat, team, counters and the tower as it is now. Later than that the host recognises the same person by ONVO's room owner ID and hands the archer back if a bot still plays it |
| Idle for 25 s, phone locked, tab hidden | The bot takes over quietly. "Press anything to take over" |
| Host's tab hidden | The match keeps running, the simulation clock does not depend on drawing |
| Host hands over | 2 s pause, sign "New referee: Mia", world from the last checkpoint, 3, 2, 1, everyone protected for 1.5 s |
| Host vanishes | The picture freezes and fades to 60 % colour. "The king went for a snack. Back in 0:47." If he returns: 3, 2, 1, continue. If not, the room closes and everybody keeps the XP and stitches earned so far |
| Rival leaves a 1v1 | 10 s wait, then a bot finishes the duel. It does not count as a win or a loss |

**Group sizes**

| People | Default |
|---|---|
| 1 | Hat Heist 3v3 with bots, or Rival Road |
| 2 | Showdown 1v1. In Hat Heist: one per team plus two bots each, or together against three bots |
| 3 to 5 | Festival filled to 6. In Hat Heist bots make the teams even |
| 6 | 3v3 without bots |
| 7 | 4v4 with one bot |
| 8 | 4v4, full. Further visitors watch through ONVO's spectator view from a heckler seat without tomatoes |

**Uneven teams with bots off:** for each missing archer the smaller team gets +30 health per head and returns 1 s sooner.
**Fair teams:** after each match the lobby suggests teams by hats banked plus defeats over the last three matches, strongest and weakest together. Anyone changes sides by tapping a free place or a bot.
**Checkpoint:** every 2 s and after each bank, robbery and round. It holds mode, map, seed, clock, phase, teams, stands, decree position, and per seat hero, tower and counters. Under 3 KB. Arrows and patches in flight are not
restored.

---

## 9. Awards and progress

### Awards

Everybody gets exactly one, the rarest that fits. The losing side is served first.

| Award | For | Line |
|---|---|---|
| Hat Hoarder | tallest tower, 5 or more | {n} hats at once. Doorways were a problem. |
| Courier | most hats banked | Delivered {n} hats. No tip. |
| Robin Hood | most hats robbed, 2 or more | Stole {n} from the rich. |
| Guardian | most hats saved | Saved {n} hats from a terrible fate. |
| Head Hunter | most headshots, 3 or more | {n} heads. Hats included. |
| William Tell | longest headshot, 25 m or more | {n} metres. The apple is fine. |
| Air Mail | defeated someone while flying | Delivered from the sky. |
| So Close | dropped 4 or more hats within 6 m of home | Lost {n} hats two steps from home. |
| Butterfingers | most hats lost by rolling | Rolled away from {n} hats. |
| Pincushion | most hits taken | Hit {n} times and still smiling. |
| Bald Eagle | longest time without a hat | {n} seconds of fresh air. |
| Barn Door | lowest accuracy, 20 shots or more | {n} arrows for the royal gardener. |
| Gravity's Friend | most falls | Visited the river {n} times. |
| Sour Tomato | most tomato hits | {n} tomatoes. No regrets. |
| Old Friends | two people who defeated each other 3 times or more | {a} and {b} should talk. |
| Generous Donor | most hats lost, always available | Donated {n} hats to the needy. |

### Progress: only looks, never power

**XP per match:** finish 50, win 20, each hat banked 4 (at most 60), each defeat 2 (at most 40), award 15. A match without another person pays 60 %. Levels keep the original curve: level 2 costs 100 XP, each further level 10 more, 30 levels, 6,960 XP, about 60 matches.

| Level | Unlock |
|---|---|
| 2 / 7 | second / third look for every hero (existing textures) |
| 3, 10, 18 | arrow trails: Comet, Petals, Confetti |
| 5 | Flight Mantle, a cape in your team's colour |
| 12, 25 | tip styles: Grand Bow, Juggler |
| 15 | Solar Halo |
| 20 | Sovereign outfit for every hero |
| 30 | Royal Crown and Victory Laurels |

**Bow mastery** per hero, from the original: 3 points per finished match, 1 per hat banked (at most 5), 2 for a win. Gilded at 10, Runebound at 35, Ascendant at 80.

### Hats are collected by stealing them

Bank a hat that someone else was wearing and you get one **stitch** for that kind (at most 2 per kind and match). Five stitches make it yours. A rare hat in the room turns its owner into the most wanted archer. Bots wear the hats you are missing.

| Hat | How you get it | Sound | Small trick |
|---|---|---|---|
| Feather Cap, Straw Hat, Cooking Pot, Jester Cap | from the start | swish, rustle, clang, jingle | feather spins, brim flaps, dents, bells |
| Falcon Hood | beat Fox | screech | the bird looks behind you |
| Flower Pot | beat Moss | clink | flower opens at full health |
| Dragon Skull | beat Rook | crunch | eyes glow at full draw |
| Weathercock | beat Kite | squeak | spins with your speed |
| Snow Globe | beat Snowdrop | ting | snows when you roll |
| Banana Bunch | beat Hawk | squish | loses a banana when hit |
| Bird's Nest | beat Raven | chirp | an egg hatches after 5 defeats |
| Giant Sun Hat | beat Wren | flop | the brim ripples |
| Live Chicken | 5 stitches | cluck | panics when you are hit |
| Cheese Wheel | 5 stitches | thud | a mouse looks out |
| Birthday Cake | 5 stitches | splat | one candle per hat banked |
| Teapot | 5 stitches | whistle | steams when the ultimate is ready |
| Bucket | 5 stitches | bonk | water slops over |
| Beehive | 5 stitches | buzz | three bees circle |
| Big Fish | 5 stitches | slap | the tail wags |
| Tiny Castle | 5 stitches | crumble | the flag waves |
| Anvil | 5 stitches | CLANG | lands with dust |
| Meat Pie | 5 stitches | plop | loses a slice when you heal |
| Laurel Wreath | 10 wins | rustle | a new leaf per win |
| Royal Crown | level 30 | chime | sparkles |

**Daily goal:** one a day, paid with 2 stitches for a hat you do not own. Seven goals take turns: bank 10 hats, save 3, rob 3, land 5 headshots, win a Showdown, finish a Festival, tip your hat 5 times.

### `game.storage`

| Key | Content |
|---|---|
| `profile` | `{v, xp, hero, looks, hat, trail, tip, wins}` |
| `hats` | `{v, stitches}` |
| `mastery` | `{v, points}` per hero |
| `rivals` | `{v, beaten}` 0 to 8 |
| `stats` | `{v, matches, headshots, banked, robbed, longest, tallest, day, daily}` |
| `settings` | `{v, sensitivity, leftHanded, shake, reducedMotion, hints}` |

All together under 6 KB. Saved once after a match, settings 2 s after the last change, always with the revision. On a conflict read again and keep the higher numbers. If storage fails the game plays on with defaults and says so once.
On joining, a player announces hero, look, hat, trail, tip style, level and mastery tier. The host replaces unknown values with defaults. Nothing announced changes the rules.

---

## 10. Fair arrows

The host's browser decides every hit. These rules make the decision match what both sides saw. The original has no such rules, and it shows: a perfectly aimed shot at a
strafing rival hits only 3 to 6 % of the time at 60 to 200 ms delay. With rule F1 the same test gives 100 % (measured on an open field, `docs/CODEMAP.md` section 5).

| # | Rule | Numbers |
|---|---|---|
| F1 | **Trust the aim.** A shot is checked against where the shooter saw the target, not where it is now, and the target moves smoothly inside each simulation step | other archers are drawn 130 to 250 ms in the past, the host works out that delay itself and rewinds by it, 250 ms at most |
| F2 | **Trust the roll.** If the target began a roll on its own screen before the arrow arrived, the arrow misses and both read DODGED | based on the press time in room time, tolerance 60 ms |
| F3 | **Trust the wall.** Whoever has been behind full cover on his own screen for 120 ms cannot be hit any more | the arrow sticks in the wall |
| F4 | **Arrows outlive archers.** An arrow in the air still counts when its shooter falls | both down within 0.25 s is a DOUBLE K.O. |
| F5 | **No home advantage.** The host sees others with the same delay and his shots run through the same check | at least 130 ms |
| F6 | **Big things warn first.** Every ultimate that hurts an area shows itself first | 0.5 s or more, see hero table |
| F7 | **Generous arrows.** The arrow gets wider with distance | radius 0.16 to 0.24 |
| F8 | **Show the evidence.** The defeat replay draws the arrow's path and a ghost where you were hit | for 1.2 s |

**What the host checks for a shot,** in this order: the shooter was alive at that time; the time is at most 350 ms old; the start is within 0.7 m of his known path; the bow was drawn as long as claimed (50 ms tolerance); the pause between shots has
passed; the special or ultimate was available. Then it flies the arrow. A verdict waits for the target's input for that moment, 120 ms at most.

**Hiding the delay**
- Your own arrow leaves the bow in the same frame you let go, and a small white spark and thud appear where it lands. Number, bell and marker follow with the verdict. The spark never claims damage.
- Other people's arrows start at their bow and fly slightly faster to arrive on time.
- A hat you touch starts flying to your head at once. If someone else was first it turns in the air and lands on him. The verdict is there before the 0.25 s flight ends.
- Your own movement is immediate. The host corrects only impossible positions.
- Above 250 ms delay a small snail icon appears next to your name, for everyone.

**Traffic, inside a free room's limits (15 motion messages per second and person, 120 per room, 20 reliable events per person)**

| Message | Rate | Size |
|---|---|---|
| Host to all: archers, movers, clock | 15 per second | the original's plain JSON is 1.0 KB typical and 1.7 KB at worst with 8 archers. Hats, movers and patches leave no room under the 2 KB limit, so it is packed: about 0.4 KB (estimate) |
| Host to all, reliable: shots, verdicts, hats, score | one bundle, at most 10 per second | under 600 characters |
| Guest to all: pose, aim, draw state, buttons | 12 per second | about 60 characters |
| Guest to host, reliable: shots, specials, ultimates, rolls | about 2 per second in a fight | under 120 characters |

Eight people make 15 + 7 x 12 = 99 motion messages per second.

---

## 11. Build order and checks

### Manifest

`game: archery` · title *Archery* · category `action` · online, guests, pointer lock on · capacity 8 · min players 1 · layout `immersive` · orientation `any` · room start `fresh`. Format `html`.
Description: *Shoot rivals, grab their hats and run home with a wobbling tower on your head. Team battles, duels and a party festival for 1 to 8 archers.*

### Download: from 45 MB to 12 MB at most, first playable after about 5 MB

*(m)* = already measured in `docs/CODEMAP.md`, the rest are targets.

| Part | Now | Plan | Target MB |
|---|---|---|---|
| Six classic bodies with textures, extra clips | 19.1 | never drawn. Bake their one skeleton and the clips in use into a file | 0.8 |
| Eight fantasy bodies | 4.7 | meshopt, 0.9 (m), plus low versions for distance | 1.3 |
| Their 24 textures | 2.3 | WebP 768, loaded when someone wears them | 0.4 (m) |
| `arena.glb` (Draco) | 3.5 | thin out loose stones, iron and cloth in Blender from 187,000 to 110,000 triangles, then meshopt. Without thinning it stays at 3.4 (m) | 2.2 |
| Shops, fountain, props | 3.9 | façades only, meshopt | 1.1 |
| `effects.wav` | 4.3 | one MP3 sheet | 0.8 (m) |
| Music and ambience | 2.2 | battle 0.44 (m), folk 0.44, crowd 0.12 (m), town 0.3 | 1.3 |
| Painted textures, skies, fonts, key art | 2.3 | WebP | 1.1 (m) |
| Code | 3.1 | one bundle with three.js 1.2 (m), plus the new game code | 1.5 |
| New: hats, Aqueduct kit, stings | 0 | vertex colours, eight repeated segments | 0.8 |

First 5 MB: code, key art, fonts, sky, plaza, skeleton and clips, Fox and one more body, hats. The sound sheet comes next, then arena and Aqueduct while people play in the plaza.

### Frame budget

| | Original on a phone (measured) | Our phone | Our desktop |
|---|---|---|---|
| Draw calls | 259 | 110 | 200 |
| Triangles | 919,000 | 350,000 | 900,000 |
| Shadow triangles | 697,000 | 60,000: own archer and nearest cover, round contact shadows for the rest | 400,000 |
| One archer, own / others | 54,000 | 20,000 / 8,000 | 40,000 / 18,000 |
| Pixels | device | 1.0 megapixel | adaptive |

All hats in one batched mesh, all arrows in one, all spirits in one. **Archers are dressed during loading and in the lobby, one per frame.** In the original, dressing eight of them freezes the
picture for 3 s. A hero change waits for the next return, which hides the work behind the 3.5 s.

### What changes in the original simulation

The original rules stay the base. These are the real changes, largest first:
1. Archers get a height: drums, the top of the keep, vaults, being thrown, falling off the Aqueduct. Today the world is flat.
2. Hats: on heads, on the floor, on stands, with the counting rule of check 8.
3. Zones, movers and statuses for the sixteen hero abilities.
4. Rewind for hits (section 10).
5. Map data per match, with cylinders and falling segments.
6. Arrow speed per bow, new draw times and damage, the longer roll.

### Order of work

1. A flat test floor, Fox, one bot, fair arrows with tests in the fake room. The bow has to feel great here before anything else is built.
2. Hat rules, stands and Hat Heist on Sun Court with bots, joining and leaving.
3. All eight heroes from the five blocks.
4. Fountain Square as playable lobby, Showdown, Festival, hecklers.
5. Decrees, awards, progress, Rival Road, polish.

**If something has to go,** in this order: hat tricks, Rival Road twists, Chicken Rain, bow mastery, fake Hawks (replace with a 3 s invisibility).
**Never cut:** the tower, robbery, fair arrows, hecklers, the hat debt.

### Checks that prove the design works

| # | Check | Pass |
|---|---|---|
| 1 | 1,000 shots in the fake room, 80 ms each way, 20 ms jitter: the shooter saw a hit and the host agrees | 97 % or more |
| 2 | Hits on someone who was in full cover on his own screen for 120 ms or longer | 0 |
| 3 | Hits on someone who rolled in time on his own screen | 1 % or less |
| 4 | Same bot aim as host and as guest: difference in accuracy | 5 points or less |
| 5 | 200 bot matches per team size: ends by target or by clock, never stuck, Blue wins | 45 to 55 % |
| 6 | Same matches: the team behind at 2:00 still wins | 25 to 40 % |
| 7 | Each hero's share of defeats and banked hats in bot matches | within 20 % of the average |
| 8 | Hats are never lost or doubled: worn + loose + on stands + removed = created | always |
| 9 | A guest who joins mid-match controls an archer | within 3 s after loading |
| 10 | Host change with 5 hats on a head and 12 on a stand | nothing changes |
| 11 | Full round on 390 x 844 and 844 x 390 with touch only | finished, no covered button |
| 12 | Eight archers, Storm Cloud, Rift and a falling segment at once | no frame above 50 ms after warm-up |
