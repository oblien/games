# Odbrana online: game design

Tagline: **Hold your gate. Steal their sheep.**

Room: 1-8 players, guests welcome, one tap to rematch. A battle lasts 5:30. Id `odbrana-3d`, title "Odbrana", category `strategy`,
capacity 8, min_players 1, layout `immersive`, orientation `any`, `room_start: fresh`, no pointer lock.

Store text: "Two highland villages, one river, one flock. Build towers, send straw armies over the bridge, put a goat on the neighbours' roof and run
home with their sheep. Play 1v1 to 4v4, hold 48 campaign maps together, or lead the attack yourself in Marshal. Bots fill empty seats."

Contents: 0 Concept choice, 1 Pitch, 2 Loop, 3 Modes and data, 4 Bots, 5 First 60 seconds, 6 HUD and controls, 7 Art, sound, juice,
8 Joining and leaving, 9 Awards and progress, 10 Notes for the builders, 11 Where the numbers come from.

---

## 0. Three concepts, one choice

| | A. The Company | B. The Feud | C. The Marshal |
| --- | --- | --- | --- |
| Idea | 2-4 friends hold one campaign map, own gold, heroes and trades | Two villages on one diorama defend a gate each, send straw armies over the bridge and steal each other's sheep | One friend commands the attacking column, everybody else defends, then you swap |
| First laugh | When someone blames someone | Before 0:60 (goats on a roof, stolen sheep) | When the first bluff works |
| Works with 2 | Good, calm | Very good | Very good |
| Works with 8 | Crowded | Best at 4-8 | Good with two Marshals |
| Pull to rematch | Low, nobody lost | High, somebody lost by one sheep | High, everyone wants the villain seat |
| Reuses the original | Everything | Towers, heroes, powers, world, weather | Everything |

**Choice: B, the Feud, is the heart of the game and the default mode.** A and C ship as modes, because all of them are one simulation with a
different source of enemies: the neighbours (Feud), the script (Campaign), a player (Marshal), a director (Night Watch).

**Kept from the original:** the painterly orthographic diorama, all 48 maps, 8 buildings with 2 final branches each, 4 heroes, Recruits and
Rockfall, 7 weather rules, 6 bosses, 6 vows, schools and talents (now Kits), stars, music, typefaces, carved wood and parchment HUD.
**New:** 6 two-sided maps, sheep, the Barn, straw armies, pranks, 4 heroes, bonds, Cheer and Oro, Shove, crowds, bots, cosmetics.

---

## 1. Pitch

**One sentence.** Two highland villages, one river and one flock: build towers, send straw armies over the bridge, steal the neighbours' sheep,
and still have a gate when the last bell rings.

**Story in one line.** It is the feast day. The Upper Village and the Lower Village agree on nothing, least of all on who owns the sheep, so they
settle it the traditional way: with a mock battle of straw men. Nobody gets hurt. Pride does.

**Fantasy.** "I am the hero of my village. That tower is mine, that gold is mine, and that sheep is about to be mine."

**Tone.** The campaign keeps the respectful 1876 text of the original. The jokes live in the Feud and are about goats, weddings, taxes and
neighbours, never about a nation. Every soldier in the Feud is stuffed with straw.

**Why it is better with friends**
- You see the whole valley. Everything you do to the neighbours happens on their half of your screen, with their name on it.
- No side can do everything alone: finishing a building needs the master of that trade, bonds need two owners, Oro needs two cheers.
- Your hero is a person on the map who can be robbed, thrown, chased by bees, or caught dressed as a sheep.

**What makes people laugh (each one is a rule, not a hope)**
1. *Sheep theft in person.* A hero runs home with a bleating sheep over the shoulder and three neighbours behind him.
2. *"Is it real?"* A Giant and a Straw Decoy look the same. Everybody shouts, someone wastes the Rockfall, it was straw.
3. *Goats on the roof.* The best keep stops working because a goat is standing on it. Tap the goat.
4. *Flying lessons.* A raider knocked out on the wrong side of the river is thrown home by the crowd, screaming, in a high arc.
5. *The wedding.* A wedding party walks down the road and nobody is allowed to shoot near it.
6. *Hat in hand.* Broke players beg: the hero takes off his hat, friends tap it to drop coins in.
7. *"WHO USED THE ROCKFALL?"* Recruits and Rockfall belong to the whole side, one charge for everyone.
8. *Sheep rugby.* A carrier throws the sheep to a friend across the river.

**What makes them press Rematch.** The headline names the margin ("Lost by one sheep"). The room keeps a running tally (Upper 2, Lower 1). The
losing side picks the next map from three. Awards name a culprit.

---

## 2. Moment to moment

### 2.1 The field (Feud)
One diorama, 1480 x 800 units (u). River at x 740, half width 44. Upper Village on the left (red, ram, square flags), Lower Village on the right
(teal, goat, swallow-tail flags). The right half is the left half turned by 180 degrees, so both sides are identical.
Everybody sees his own village on the left in landscape and at the bottom in portrait, close to his thumbs.

- **Gate** at the outer edge: 20 hearts. A crowd of 10 villagers stands on it, one hides for every 2 hearts lost. The crowd is the health bar.
- **Barn** at the river: straw units wait in its yard, then march over the bridge onto the neighbours' road.
- **Road**: from the bridge to the gate. Building sites (pads) line it.
- **Pen** near the gate: 2 sheep at the start.
- **Commons** in the middle, both banks: 4 loose sheep, stepping stones for heroes at (740,400), and one toy per map (3.3).

### 2.2 What a player does every few seconds
| Every | Do | Tension |
| --- | --- | --- |
| 5-8 s | Move the hero: block the road, chase a thief, grab a purse, steal | One hero, four jobs |
| 10 s | Buy: build, upgrade, bond, or send straw | Defence now or tribute later |
| 10 s | Cheer a building, ideally the same one as a friend | Timing by voice |
| 8 s | Shove something into the river | Aim and greed |
| 28 s | Barn doors open, both columns march | Did they buy a Giant? |
| about 42 s | Play a prank card | Now, or save it for their weak moment |

Target: 9-12 decisions per player per minute, never more than 8 s without something worth tapping.

### 2.3 Timeline of a battle
| Clock | What happens | Light |
| --- | --- | --- |
| 0:00-0:20 | **Build.** Start gold, free refunds. Commons open, pens locked | Golden morning |
| 0:20 | Wave 1, pens unlock. A new wave every 28 s: 0:48, 1:16, 1:44, ... | |
| 0:40 | First prank card for everybody | |
| 2:12 | Wave 5: one free Giant for each side | Noon |
| 3:08 | Wave 7: a peddler crosses the Commons and drops 3 purses of 40 gold | Long shadows |
| 4:32 | Wave 10: free Giants again, **Last Sale**: everything in the Barn costs half | Sunset |
| 5:00-5:30 | **Last Light**: heroes 25% faster, naps last 3 s, sheep glow, music doubles its drums | Dusk, lanterns lit |
| 5:30 | The last bell. All straw falls over. Points are counted | Blue night, fires |

Lobby lengths: **Full** (above) or **Quick** (waves 1, 2, 4, 5, 7, 9, 10, bell at 4:06). **Series**: first to 2, off by default.

### 2.4 Winning
- **Gate down:** a gate with 0 hearts loses at once.
- **Last bell:** points = hearts + 2 x sheep in your pen. Both sides start at 24. A sheep on someone's shoulder counts for nobody.
- **Tie:** the **Golden Ram** walks out of the river. First hero to bring it home wins. After 45 s without a winner the result is a draw:
  "Both villages are sure they won."

### 2.5 Comebacks
| Rule | Numbers |
| --- | --- |
| **Spite** (the ring around the prank button) | Full in 42 / 55 / 67 / 80 s for sides of 1 / 2 / 3 / 4. +6% per heart your side loses, +30% when your hero is knocked out, +15% when a sheep is stolen from you. Trailing by 6 points or more: fills 1.5 times faster and draws from the nasty column (3.7) |
| **Gate bell** | The first time a gate drops to 12, 8 and 4 hearts it rings by itself: all straw on that road is pushed back 220 u and stunned for 1.5 s. This is the brake against the usual tower defence collapse, do not cut it |
| **Underdog gold** | Trailing by 6 or more: kill gold x1.25 |
| **Sheep** | Worth 2 points each and stealable until the last second. A side 6 points behind is one good raid of three heroes from even |
| **Last Sale** | Half price in wave 10 breaks a side that only defended |

### 2.6 How players touch each other
| Against neighbours | With friends |
| --- | --- |
| Send straw, bluff with a Decoy | Only the master of a trade finishes a building (Level III) |
| Steal sheep, knock out thieves (+15 gold for each player of the side) | Bonds between two owners' buildings |
| Shove heroes off bridges into the river | Cheer together: Oro |
| Pranks | Shared Recruits and Rockfall |
| Take purses that fall on their road | Hat in hand, throw a sheep to a friend |
| Fight over the toy in the Commons | Wake a fallen friend, throw a friend with Bogdan |

### 2.7 Sheep
- 8 in total. Each sheep in a pen pays +5 gold to every player of that side at every wave.
- Tap a sheep: your hero goes there, lifts it (0.6 s, in a rival pen 1.5 s and their alarm bell rings), and runs home by himself at 60% speed.
- A carrier cannot fight. Shove becomes **Throw**: 220 u toward the nearest friend ahead, who catches it within 60 u.
- Knock out or shove the carrier and the sheep hops 60 u away. After 10 s alone it walks back to the Commons.
- A raid costs about 3 s in, 1.5 s lifting, 5 s out. Long enough to be caught, short enough to dare.

### 2.8 Hero rules
- Move: tap the ground or road. Speed about 235 u/s, the valley takes 6 s to cross. Heroes cross the river only on the two bridges and the stepping
  stones (on First Snow anywhere, the river is frozen). Bridges and stones are waypoints, the rest is a straight line as in the original.
- A hero holds the spot he was sent to and fights anything within 96 u on his own. Out of combat he heals 6.4% per second.
- Buildings never shoot at a neighbour's hero. Heroes, fighters and Belfries (slow, alarm) deal with raiders.
- **Shove**, everybody, 8 s: pushes up to 6 straw units within 90 u back 70 u and stuns them 0.5 s. A rival hero flies 150 u. Into the river: floats 2 s.
  A friend only hops 40 u.
- **Knocked out** abroad or in the Commons: thrown home, 6 s in total. At home: lies on the road, a friend standing next to him for 1.2 s wakes him
  with half health, otherwise he gets up at the gate after 8 s.

---

## 3. Modes and data

### 3.1 The four modes
| Mode | Players | Length | You win by | Enemy source |
| --- | --- | --- | --- | --- |
| **Feud** (default) | 2-8, sides of 1-4, bots fill | 5:30 | Points at the last bell or gate down | The neighbours' Barn |
| **Campaign** | 1-8 together | 2-5 min per map | Holding the gate, 1-3 stars | The 48 original wave scripts |
| **Marshal** | 2-8, one leads (two from 5 players on) | 3:45 per round, everyone leads once | Most points after the tour | A player |
| **Night Watch** | 1-8 together | 6:30 to dawn, then endless | Seeing dawn, then the record | The director |

**Two friends:** 1v1 Feud, a Marshal duel, or both on one side against bots. **Alone:** Feud with a bot partner against two bots, Campaign, Night Watch.
Lobby switch for every Feud: **Against each other / Together against bots**.

### 3.2 Side size table (Feud)
| Players on the side | Share | Start gold each | Pads | Straw count | Straw health | Powers cooldown |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 100% | 300 | 10 | x1.0 | x1.0 | Recruits 24 s, Rockfall 32 s |
| 2 | 95% | 285 | 10 | x1.3 | x1.25 | 19 / 26 |
| 3 | 90% | 270 | 12 | x1.5 | x1.6 | 16 / 21 |
| 4 | 85% | 255 | 14 | x1.7 | x1.7 | 14 / 18 |

Share scales start gold, wave pay and kill gold, rounded up. Wave pay = 100 + 10 x wave, plus tribute, plus 5 per sheep. Each side uses the row of its own
size. Bought units arrive x (defenders / senders), at least x0.5. At most 60 living straw units per side of the river, the rest waits in the yard, nothing is lost.
Unlike in the Campaign, kill gold is not divided by the straw count factor.

### 3.3 Feud maps
Left half given, right half is (1480 - x, 800 - y). Roads run bridge to gate, corners rounded by the original road code. First 10 pads for sides of 1-2,
first 12 for 3, all for 4 (Goat Rocks has 13). Pads are 104 u or more apart and were checked against roads, barns and pens.

| Map | Weather rule | Road length | Gate | Pen | Barn | Toy on the stepping stones (hero stands 2 s, recharges in 45 s) |
| --- | --- | --- | --- | --- | --- | --- |
| **Two Bridges** (first map) | Sun, none | 1771 | 26,420 | 80,240 | 604,688 | *Bell rope*: straw near your gate is pushed back 120 u |
| **Market Day** | Heat, Wells heal double | 1023 / 1312 | 26,400 | 120,150 | 604,688 | *Merchant*: a prank card right now |
| **The Old Mill** | Rain, straw 9% slower | 2127 | 26,400 | 56,318 | 604,734 | *Sluice*: straw on the bridge toward you is washed back to its barn |
| **Goat Rocks** | Wind, riders 18% slower | 885 / 1350 | 26,400 | 90,220 | 604,664 | *Boulder*: rolls down your road, 160 damage and a push |
| **First Snow** | Frost, new buildings +10 gold, heroes walk on the ice | 1791 | 26,700 | 250,590 | 604,704 | *Horn*: snow stops all straw on your road for 2.5 s |
| **Lantern Night** | Night, range -20% without a Belfry | 1624 / 956 | 26,480 | 250,580 | 604,688 | *Beacon*: your half is fully lit for 15 s, thieves glow |

Two-road maps (Market Day, Goat Rocks, Lantern Night): straw health x0.65, units alternate roads. In 1v1 a hay cart closes the shorter road and the factor is x0.9.

```
bridges roads 872,196 740,196 600,196 500,100 320,104 236,240 360,380 500,400 480,560 330,690 170,610 120,440 26,420
        pads  410,237 329,518 190,388 609,79 62,564 183,117 510,283 567,514 439,715 187,718 224,505 622,277 176,266 560,394
market  roads 872,196 740,196 600,196 470,104 280,116 150,250 126,400 26,400
              872,196 740,196 600,196 530,322 380,420 430,590 290,690 150,600 126,400 26,400
        pads  304,494 637,109 408,233 82,240 207,390 541,464 65,524 449,727 299,280 204,724 205,91 486,569 329,391 79,661
mill    roads 872,150 740,150 620,150 552,292 400,300 424,112 240,92 130,220 250,386 440,440 456,640 290,700 130,610 110,430 26,400
        pads  299,274 284,562 505,139 550,409 199,474 67,91 429,368 498,677 141,365 68,725 636,284 630,76 523,548 65,213
rocks   roads 872,220 740,220 590,220 430,320 260,312 126,400 26,400
              872,220 740,220 590,220 566,410 430,540 470,690 270,700 160,560 126,400 26,400
        pads  467,396 86,565 623,141 328,578 229,427 460,208 119,312 355,417 349,232 204,734 220,245 520,107 105,672
snow    roads 872,180 740,180 600,180 500,90 330,90 296,250 470,330 484,486 300,470 140,372 112,560 220,690 26,700
        pads  325,359 622,84 467,227 253,725 561,279 215,83 220,294 465,557 550,461 68,379 343,552 188,195 92,259 354,675
lantern roads 872,196 740,196 600,196 460,92 260,110 232,290 420,430 400,640 200,664 110,520 26,480
              872,196 740,196 600,196 530,322 380,322 220,430 110,520 26,480
        pads  278,487 424,217 327,262 638,285 145,390 481,418 633,104 63,633 372,721 112,107 153,284 482,603 162,704 554,506
```

### 3.4 Straw units and waves
| Unit (original) | Health | Speed | Hit | Hearts | Kill gold | Trait |
| --- | --- | --- | --- | --- | --- | --- |
| Pike (infantry) | 65 | 65 | 9 | 1 | 4 | Comes in crowds |
| Runner (scout) | 43 | 108 | 6 | 1 | 3 | Fast and light |
| Bruiser (guard) | 170 | 49 | 18 | 2 | 7 | Takes 36% less from Towers. Falconries ignore it |
| Rider (horse) | 123 | 121 | 21 | 2 | 6 | A hobby horse. Stop it with fighters |
| Banner (standard) | 152 | 55 | 12 | 2 | 7 | Units within 108 u walk 21% faster |
| Giant (chief) | 895 | 46 | 64 | 6 | 60 | Only 2.25 s of blocking holds him |
| Decoy | 1 hit | 46 | 0 | 0 | 0 | Looks like a Giant. Bursts, 4 Runners jump out |

Health x (2.3 + 0.2 x (wave - 1)) x side factor (table 3.2) x map factor (3.3). Heroes, Rockfall and prank damage against straw use 85% of the same
wave multiplier, so a hero is as useful in wave 10 as in wave 1. One unit in 12 carries a gold purse: 25 gold for the first hero of either side to touch it, 8 s.

| Wave | Units per side (size 1) | Wave | Units per side (size 1) |
| --- | --- | --- | --- |
| 1 | 8 Pikes | 6 | 2 Banners, 16 Pikes, 5 Bruisers |
| 2 | 8 Pikes, 8 Runners | 7 | 12 Riders, 8 Bruisers |
| 3 | 12 Pikes, 4 Bruisers | 8 | 2 Banners, 20 Runners, 9 Bruisers |
| 4 | 8 Riders, 10 Runners | 9 | 12 Riders, 20 Pikes, 8 Bruisers |
| 5 | **Giant**, 14 Pikes | 10 | **Giant**, 2 Banners, 12 Bruisers, 10 Riders, 20 Pikes |

### 3.5 The Barn: attack and investment
Everything you buy marches with the next wave **and** raises your own wave pay by 15% of its price for the rest of the battle (tribute). Neighbours earn only
25% kill gold for bought straw. They see heads over the yard fence, and a bed sheet over anything Giant-sized.

| Item | Gold | Arrives | From wave | Tribute per wave |
| --- | --- | --- | --- | --- |
| Pikes | 30 | 6 | 1 | +5 |
| Runners | 35 | 8 | 1 | +5 |
| Bruisers | 50 | 4 | 2 | +8 |
| Riders | 60 | 5 | 3 | +9 |
| Banner | 40 | 1 Banner, 4 Pikes | 4 | +6 |
| Decoy | 45 | 1 fake Giant | 4 | +7 |
| Giant | 220 | 1 | 6 | +33 |

Tells of a Decoy for sharp eyes: a crow on its hat, a thin trail of straw, no footprints.

### 3.6 Heroes: one choice sets hero, trade and personality
All eight are open from the first minute. One of each per side. Anyone builds everything up to Level II. **Level III needs the master of that trade.** A trade nobody
on your side brought is open to all, so a lone player can do everything. Masters pay 15% less for their own trade.
**Asking:** on my Level II building the button says "Ask Ana". Ana gets one button with her face on it, taps from anywhere, I pay her 15% cheaper price, both our names go on the
building and both earn credit. No answer in 8 s: I finish it myself at full price. Nobody is ever blocked by a friend who is not looking.

| Trade | Buildings | Original hero | New hero |
| --- | --- | --- | --- |
| Captain | Company, Market | Vuk | Stana |
| Keeper | Belfry, Well | Jela | Mirko |
| Mason | Keep, Forge | Novak | Bogdan |
| Marksman | Tower, Falconry | Milica | Luka |

| Hero | Who | Health | Speed | Hit | Ability | Recharge |
| --- | --- | --- | --- | --- | --- | --- |
| **Vuk** | Red cap, proud moustache, sabre | 335 | 235 | 45 / 0.67 s | *Rally*: allies heal 38% and act 35% faster for 7 s | 23 s |
| **Jela** | Teal scarf, water jug | 290 | 235 | 45 / 0.67 s | *Renewal*: wakes the fallen, heals 68%, gate +2 hearts (Feud: +1, five times per battle) | 34 s |
| **Novak** | Indigo coat, tall hat, frosty breath | 370 | 235 | 45 / 0.67 s | *Stillness*: stops all enemies on your road for 3 s, Giants 1.6 s | 25 s |
| **Milica** | Ochre dress, hawk on the glove | 285 | 235 | 45 / 0.67 s | *Hawk Call*: hits the 7 strongest for 140 | 27 s |
| **Stana** | Everybody's grandmother, a ladle as long as she is | 320 | 215 | 60 / 0.9 s | *Kačamak*: a steaming pot on the road for 8 s. Friends who eat grow 1.5 times bigger, +60% health, +40% damage for 10 s. The first 6 enemies stop to eat for 2.5 s | 28 s |
| **Mirko** | Grey moustache, gusle on his back | 280 | 225 | 38 / 0.67 s | *The Long Song*: up to 4 s, enemies and rival heroes within 130 u stop, take off their hats and listen, buildings within 200 u work 30% faster. Moving ends it | 30 s |
| **Bogdan** | Smith, leather apron, arms like barrels | 400 | 205 | 62 / 0.95 s | *Heave*: throws the nearest hero within 70 u, friend or rival, up to 420 u. A friend lands with a crash (90 damage, 1 s stun, 80 u), a rival lies dazed for 1.2 s. Nobody near: a boulder, 70 damage | 18 s |
| **Luka** | Shepherd boy, sling, hat two sizes too big. Carries sheep at full speed | 250 | 260 | 34 / 0.5 s | *Stampede*: 6 rams charge from your gate to the bridge, 45 damage and 90 u push each | 30 s |

**Kits** (one small passive, picked under the hero, all open): Builders: first upgrade of every building -20 gold. Wardens: gate +1 heart after each cleared wave, in
the Feud +2 hearts at the start (one Warden counts per side). Heralds: ability and Shove 20% faster. Masons: your buildings +6% damage. Kinship: your hero and fighters
+20% health. Supplies: +50 start gold. First-timers get Supplies without being asked.

### 3.7 Buildings
All values are the original ones. Selling returns 100% before wave 1 and 70% later, only the owner sells.

| Building | Price I / II / III | Range | Effect at I / II / III | Final branch A | Final branch B |
| --- | --- | --- | --- | --- | --- |
| **Tower** | 70 / 95 / 150 | 190 / 214 / 238 | 23 / 40 / 63 damage every 0.75 / 0.68 / 0.59 s | *Sentry*: twice as fast | *Lookout*: double damage, +64 range |
| **Company** | 80 / 105 / 140 | rally 185 / 210 / 244 | 2 / 3 / 4 fighters, 106 / 137 / 168 health, 13 / 20 / 28 damage | *Brotherhood*: double health | *Pathfinders*: 40% faster |
| **Keep** | 115 / 145 / 195 | 179 / 206 / 226 | 47 / 79 / 115 area damage every 2.32 / 2.08 / 1.87 s, radius 67 / 74 / 81 | *Quake*: stun 0.93 s | *Avalanche*: +26% damage, +39 radius |
| **Belfry** | 95 / 110 / 165 | 147 / 172 / 191 | Slows 34 / 46 / 55%, 7 / 12 / 19 damage, lights 238 / 261 / 284 u, alarm on thieves | *Echo*: +64 range | *Chime*: triple damage |
| **Falconry** | 135 / 125 / 180 | 236 / 250 / 264 | 74 / 127 / 176 to the strongest every 1.54 s, ignores armour | *Pair*: two targets | *Eagle*: double damage, +64 range |
| **Well** | 85 / 90 / 130 | 164 / 178 / 192 | Heals 22 / 32 / 42 every 2.4 / 2.1 / 1.8 s | *Spring*: fallen friends wake sooner | *Herbalist*: double healing |
| **Forge** | 115 / 125 / 165 | 173 / 187 / 201 | Nearby buildings 11 / 22 / 33% faster, strongest counts | *Bellows*: +12% more | *Embers*: +32% damage |
| **Market** | 95 / 115 / 145 | 147 | 20 / 26 / 32 gold x share to **every** player of the side each 10 / 9.1 / 8.2 s. One per side | *Caravan*: every 5.5 s | *Gathering*: also 3 volunteers, up to 6 |

- **Drill ranks** after Level III: five ranks for 120 / 150 / 180 / 210 / 240 gold, +10% power each, one pennant each. Gold always has a use.
- **Cheer**: double-tap any building of your side: +30% speed for 6 s. One cheer per player every 10 s. Two players on the same building within 1.5 s start an **Oro**:
  the crew dances in a circle on the roof, +80% speed for 6 s.
- **Recruits** (3 fighters for 13 s) and **Rockfall** (110 damage in the centre, 32 around it, 108 u, friends in it fly but take no damage) are one shared charge per side.

- **Hat:** too poor for something? Tap Hat, the hero kneels with his hat out for 10 s. Every tap of a friend drops 25 of the friend's gold into it. 20 s pause between requests.

**Bonds: combining towers.** Two buildings of Level II or higher, two different owners (alone: any two different buildings), at most 200 u apart, 60 gold from each owner. One
bond per building. A string of coloured pennants hangs between the roofs, and each building receives the gift of the other. Eight gifts give 28 different pairs.

| Building | Gift to its partner |
| --- | --- |
| Tower | Also shoots the first enemy: 40% of the Tower's damage every 1.2 s |
| Company | One extra fighter guards the road in front of it |
| Keep | Hits splash 35% damage over 45 u. Without hits: a 30-damage stomp every 3 s |
| Belfry | Hits slow 22% for 1.2 s, and it sees through fog and night |
| Falconry | +20% range |
| Well | Heals friends within 120 u for 10 every 2.4 s |
| Forge | Hits burn for 30% extra over 3 s. Without hits: works 15% faster |
| Market | +2 gold for both owners per kill in its range |

**Prank cards.** One slot, one big button. When Spite is full a card flips over. Tap to play it at once, or hold on to it. In co-op modes the same card hits the column.

| Card | Against neighbours | Against the column | Behind / even / ahead |
| --- | --- | --- | --- |
| **Goats on the Roof** | 3 goats stop the 3 most expensive buildings for 10 s or until tapped 3 times | Butt the front 8 enemies back 90 u | 20 / 18 / 12% |
| **The Wedding** | A party with a drum walks their road at 110 u/s. Nothing may shoot within 110 u of it. A hero who dances along for 2 s gets 40 gold and hurries it x2 | Enemies within 130 u stop and clap while it passes | 18 / 10 / 5% |
| **Runaway Hay Cart** | 380 u/s down their road, fighters and heroes fly aside, 2 s down | 140 damage and a 60 u push | 14 / 12 / 8% |
| **Tax Collector** | Visits the richest neighbour, takes 5 gold/s for 15 s and brings it to you. Buildings do not dare. A hero knocks him out (260 health) | Stops the strongest enemy for 5 s to check his papers | 16 / 12 / 6% |
| **Bee Hive** | Their hero nearest to your pen runs in circles for 4 s. Touching a hero passes the bees on once, 2 s | The front 8 run back for 3 s | 10 / 14 / 16% |
| **Mountain Fog** | 10 s: their buildings lose 25% range outside Belfry light, units are only shadows | The column is lost for 2.5 s | 10 / 12 / 14% |
| **Magpies** | 12 s: every second coin they earn flies over the river to you | Double kill gold for 12 s | 8 / 12 / 16% |
| **Sheep Costume** | 15 s: neighbours see your hero as a sheep, no alarm in the pen. Ends when you lift, shove or get hit | Enemies ignore you for 10 s, next Shove three times as far | 4 / 10 / 23% |

The same side is never hit by the same card twice within 20 s, the draw is repeated instead. A player's very first card ever is always Goats.

### 3.8 Campaign
48 maps in 9 chapters: Grahovo 1-6, Crni kuk 7-12, Bišina 13-18, Vrbica 19-24, Vučji do 25-30, Grahovac 31-33, Nikšić 34-36, Lake Skadar 37-42, Durmitor 43-48. Routes,
waves, weather, money and bosses stay as they are. New: scaling, own purses, bonds, tricks, and the flock.

| Players | Share | Units | Health Normal / Hard | Pads, maps 1-36 | Pads, maps 37-48 |
| --- | --- | --- | --- | --- | --- |
| 1 | 100% | x1.0 | x1.25 / x1.6 | 10 | original 16-20 |
| 2 | 95% | x1.6 | x1.5 / x1.95 | 12 | 20 |
| 3 | 90% | x2.1 | x1.7 / x2.2 | 14 | 20 |
| 4 | 85% | x2.5 | x1.9 / x2.5 | 16 | 22 |
| 5 / 6 / 7 / 8 | 80 / 76 / 73 / 70% | x2.8 / 3.0 / 3.2 / 3.4 | x2.05 / 2.2 / 2.35 / 2.5 | not offered | 24 |

- Extra pads come from a denser variant of the original generator: 2600 random points per map, 74-170 u from the nearest road, 120 u clear of every gate, picked greedily by road coverage, at
  least 106 u apart (the original keeps 134 u). The one small map that does not reach 16 this way uses 100 u. Maps 37-48 use 118 u.
- Kill gold per unit is divided by the unit factor, so every player earns the share of the original total. A single boss gets units x health as his health factor.
- **The flock:** 3 sheep graze at 55% of the road. From wave 2 one enemy rider per wave grabs a sheep and gallops back the way he came. Stop him before he is out. Losing none earns
  the Flock medal.
- Stars: win, 14 hearts, all 20. Calling a wave early pays the original bonus to everyone and needs half of the people, rounded up.
- **Open maps:** everything anyone in the room has reached, plus the first map of each chapter. With 5 or more people all 12 large maps are open.
- **Vows** (optional, enemies 12% faster, +50% renown): Four Hearths (4 buildings, +2 per extra player), Many Trades (one of each), No Relief, Low Walls (Level II),
  Quiet Hills (no Rockfall), Last Redoubt (10 hearts).
- **Weather:** sun nothing, wind riders -18% speed, rain everyone -9%, night range -20% and mist -15% outside Belfry light, frost new buildings +10 gold, heat Wells x2.

| Boss | Behaviour (health 1990 x 0.82 x map factor) |
| --- | --- |
| Ironclad | Takes 32% less damage until half health |
| Drummer | Calls a scout and a soldier every 6 s |
| Shade | Hidden 2.3 s out of every 6.1 s, a Belfry reveals him |
| Rider | 45% faster after each third of the road |
| Black Banner | Heals 28 per second while an escort is within 140 u |
| The Marshal | Armour until half health, then 50% faster, calls escorts |

### 3.9 Marshal
One friend leads the column on a two- or three-road campaign map (8, 10, 15, 23, 25, 27, 30, 33). Everyone else defends. Then the lead passes on.

- **Tour:** 2-4 players: everybody leads once. 5-8 players: Marshals ride in pairs, 3 or 4 rounds, a bot fills an odd seat.
- **Round:** 25 s planning, waves 1-5 every 24 s, then the boss. Defenders build with the Campaign table.
- **Cards:** each wave the Marshal draws 6 cards and has supply 20 + 7 x (wave - 1) against one defender, 28 + 10 x (wave - 1) against more, half of the rest carries over. The boss
  wave adds 30 or 40 supply for his escort. Card sizes are multiplied by the Units column of table 3.8. Tap a card,
  tap a road. Defenders see only the number of units per road, and only 6 s before they march.

| Card | Supply | Card | Supply |
| --- | --- | --- | --- |
| 4 Infantry | 4 | Banner | 3 |
| 4 Scouts | 4 | Straw Decoy boss | 4 |
| 2 Guards | 5 | Swap two roads at the last second | 3 |
| 3 Riders | 6 | One prank card | 6 |

- **Orders** during the wave, one shared 10 s cooldown, for one road: *Charge* (+60% speed, 3 s), *Shield wall* (stand, half damage, 3 s), *Smoke* (6 s, only seen within 120 u).
- **He is on the field:** the Marshal rides on a road he chooses, units within 108 u are 21% faster. Knock him off his horse and his orders are gone for 8 s.
- **Last wave: you are the boss.** Pick one of three bosses, pick the road, press his ability yourself (Drummer 6 s, Shade 6 s, Rider 9 s, others 8 s).
- Unit health = the map's own factor x Campaign table. Defenders keep their prank cards, bonds and shared powers, and the flock rule (3.8) applies.
- **Points:** Marshal 3 per heart taken, +15 for the gate. Every defender 1 per heart left. Highest total wins the tour.

### 3.10 Night Watch
Maps 6, 12, 18, 24, 30, 36, 42, 48 from dusk to dawn: 15 waves, 24 s apart, a boss every fifth. After dawn the watch goes on until the gate falls, the wave reached is the record.
Health = the map's own factor x Campaign table x (1.2 + 0.12 x (wave - 1)). The director buys Marshal cards and spends 15% of its supply on the unit your buildings handle worst. After waves 3, 6, 9 and 12
everyone picks one of three **gifts**: +12% range, +1 fighter per Company, Shove 3 s sooner, purses twice as often, Rockfall leaves a 4 s barrier, Keeps burn, Belfries slow 8% more,
bonds reach 260 u, cheers last 9 s, one free drill rank. *Watch of the Week*: same map, seed and one banned building for everybody, personal best saved.

---

## 4. Bots
Bots use the same commands, prices and view as people and act on a delay. They announce what they will do in a speech bubble 1.5 s earlier, so friends coordinate and neighbours can cheat them.

| | Easy | Normal | Hard |
| --- | --- | --- | --- |
| Thinks every | 1.6 s | 0.9 s | 0.45 s |
| Picks a random option among the best | 90% noise | 55% | 20% |
| Gold for the Barn | 20% | 35% | 45%, saved for one big push every third wave |
| Notices a thief after | 4 s | 2 s | 1 s |
| Believes a Decoy is a Giant | 100% | 60% | 25% |
| Shoos a goat after | 6 s | 3.5 s | 2 s |
| Plays a prank | at once | when their wave marches | when a building was just sold or a hero is out |
| Joins an Oro when asked | 100% | 70% | 90% |

**Three temperaments:** *Builder* (stays home, bonds often), *Raider* (hero lives in the Commons), *Miser* (Market first, then a Giant in wave 8). Every bot has a favourite building and a name:
Pero, Ruža, Krsto, Dunja, Savo, Mileva, Gojko, Zorka.

**Readable mistakes people learn to use**
| Mistake | What you see | How you use it |
| --- | --- | --- |
| Chases any thief across the river | "MY SHEEP!" | Bait him, his road stands empty for 8 s |
| Runs for purses inside a column | Hero sprints, bubble "gold..." | He is out for 6 s |
| Wastes Rockfall on Decoys | "GIANT! ROCKS!" | A Decoy before the real one |
| Falls asleep after 12 quiet seconds | Sits down, "Zzz", 1 s to get up | Raid now |
| Dances at every wedding | Hat in the air | Send Riders with the wedding |

**As a partner:** accepts bonds within 1 s, drops 25 gold into a hat when it owns more than 120, raises your building to Level III when you tap "Ask", never sells or moves your things.
**As a Marshal:** spends 80% of its supply, favours the road with fewer buildings 60% of the time, bluffs once per round. **Fill rule:** by default both Feud sides are equal in size. People always take a bot's place, never
the other way round.

---

## 5. The first 60 seconds on a phone

ONVO asks for the name and joins. No text wall, no tutorial map. Hints are at most five words, sit on the thing itself, vanish after one success and are remembered in storage.

| Time | Screen | The player | Learns |
| --- | --- | --- | --- |
| 0-3 s | Painted valley, a sheep walks along the progress bar | watches | It is funny and pretty |
| 3-9 s | Lobby is the live diorama. Friends' heroes stand in two rows with names. Mine waves, already chosen, already on a side | taps a face or just **READY** | My hero, my village |
| 9 s | 3, 2, 1. Camera glides from the sheep to my half in 1.2 s. "LOWER VILLAGE. That is you." | | Which side is mine |
| 11 s | One pad pulses with a hand: **Tap to build** | taps | |
| 13 s | Only three choices, Tower glows, price in gold | taps Tower. Scaffolding pops up in the same frame, hammer, coins fly | Building |
| 17 s | Second pad: **One more** | builds | Gold |
| 21 s | A sheep in the Commons bleats, hand on it: **Grab that sheep** | taps. Hero runs, lifts, runs home | Hero moves by tapping |
| 29 s | Barn doors slam open, 8 straw men march over the bridge | watches own Tower burst the first one in a puff of straw | Defence works by itself |
| 33 s | Hero drops the sheep into the pen. Stamp **+1 SHEEP**, score 24 becomes 26 | | How to win |
| 38 s | Barn button pulses: **Send them some** | taps Pikes, 6 straw men hop into the yard | Attack |
| 49 s | First prank card flips: **Goats on the Roof**, hand: **Do it** | taps. 3 goats land on the neighbours' roofs, a neighbour's bubble: "WHOSE GOATS ARE THESE?!" | The game is about people |
| 57 s | "Your pikes are marching" over the bridge | shouts | Hooked |

**If they do nothing:** the hint grows after 6 s, after 12 s the hero does the sensible thing on his own. Later, with enough gold and 8 idle seconds, the best purchase glows softly.
**If the battle is already running:** see section 8, the hay cart arrival. **Second battle:** hints only for Shove, Bond, Cheer and the hat, one each.

---

## 6. HUD, screens, controls

Skin: `parchment` of the shared stage with the original colours and typefaces. Every control lives inside ONVO's insets. Tap targets 44 px or larger, the nearest pad within 26 px wins a tap.

**Lobby, phone portrait**
```
+----------------------------------------+
| (ONVO bar)                             |
| FEUD v   Two Bridges v   Full 5:30 v   |  host taps, others vote with a dot
|  UPPER VILLAGE        LOWER VILLAGE    |
|   Ana    Bot Pero      Marko   + here  |  heroes stand in the live 3D valley
|      ( sheep graze between them )      |
|----------------------------------------|
| STANA     Captain: Company + Market    |
| Kačamak: friends grow big              |
| [o][o][O][o][o][o][o][o]   Kit v Look v|
| ( Against each other | Together v bots)|
| [               READY                ] |
| Invite friends             Shuffle     |
+----------------------------------------+
```

**Battle, phone portrait** (field turned so my half is near my thumbs)
```
+----------------------------------------+
| (ONVO bar)                             |
| UPPER 26   ( sun dial 4/10 )  23 LOWER |  big points, hearts and sheep small below
| 18 hearts 4 sheep   15 hearts 4 sheep  |
|         neighbours' half               |
|   yard: 9 heads, 1 under a sheet       |
|~~~~~~~~ river, Commons, sheep ~~~~~~~~~|
|         my half                        |
| <! Marko is in your pen        [Rocks] |  edge arrow with name, tap jumps there
| 185 gold                     [Recruits]|
| (hero) (Shove) (Ability) (PRANK) (BARN)|
+----------------------------------------+
```

**Battle, phone landscape**
```
+--------------------------------------------------------------+
| UPPER 26  hearts 18 sheep 4 ( sun 4/10 ) sheep 4 hearts 15  23 |
| 185 gold                                            [Rocks]  |
| (hero)                whole field fits              [Recruits]|
| (Shove)                                             (PRANK)  |
| (Ability)                                           (BARN)   |
+--------------------------------------------------------------+
```

**Battle, desktop** keeps the original layout: field left, carved side panel right.
```
+---------------------------------------------+----------------+
|      UPPER 26   ( sun dial 4/10 )   23 LOWER | FEUD  WAVE 5   |
|                                             | In 0:12 to you |
|                                             |  Giant?  x1    |
|                  field                      |  Pikes   x14   |
|                                             | THE BARN  1-7  |
|                                             |  Pikes 30  +5  |
| shouts                                      |  Riders 60 +9  |
| 185 gold                                    |  Decoy 45  +7  |
|  [hero H][Shove S][Ability Q][Recruits W][Rocks E][PRANK D]  |
+---------------------------------------------+----------------+
```

**Rings.** Empty pad: 8 buildings with price, dimmed when too expensive, range circle on touch-down, build on release, slide off to cancel. In portrait the ring is a two-row sheet at the thumb.
Own building: Upgrade (two branches at III), Bond, Target, Rally, Sell. Friend's building: Cheer, Bond, Finish (if I am the master). Too poor: the button becomes **Hat**.

**The hill (spectate).** Full field, both half scores, names. Buttons: Cheer Upper, Cheer Lower, throw a turnip where you tap (one every 2 s, a harmless splat). "You ride in at the next wave" with a countdown.

**Results**
```
|   LOWER VILLAGE WINS  25 : 23   "by one sheep"         tally 1 : 2     |
|  heroes dance on the gate, losers sit in straw                         |
|  3 postcards: picture + caption  "Stana steals sheep no. 3, at 4:51"   |
|  one award per player, big, with a face                                |
|  Losers choose:  [First Snow] [Goat Rocks] [Market Day]                |
|  [ REMATCH ]  Same sides / Shuffle   Lobby      starts in 20           |
```

**Marshal, phone:** road arrows with unit counts on the field, a hand of 6 cards at the bottom, supply on the left, three order buttons on the right.

| Action | Mouse and keyboard | Touch |
| --- | --- | --- |
| Move or send the hero, grab, wake, dance | Right click, or H then left click | Tap ground, sheep, purse, friend, toy |
| Build, choose | Left click a pad, 1-8 | Tap the pad, tap the building |
| Upgrade, branch, target, rally, sell | U then 1/2, T, R, X | Tap the building, ring |
| Cheer / Bond | C / B over a building | Double-tap / ring |
| Shove or Throw | S | Button |
| Ability, Recruits, Rockfall | Q, W, E, then click | Button, then tap the place. Drag from the button aims at once |
| Prank | D | Button |
| Barn | A, then 1-7 | Button, sheet slides up |
| Shoo a goat | Click it 3 times | Tap it 3 times |
| Shouts, ping | V wheel, middle click | Hold the ground 0.4 s |
| Camera | Wheel, middle drag, 0 fits | Pinch, one-finger drag when zoomed, double-tap ground fits |
| Scores | Tab | Tap the points |

**Shouts** (free rooms have no voice, so they carry the comedy): "Help!", "Send now!", "MY SHEEP!", "It's straw!", "Oops.", "Bravo!". They appear above the hero, with a short mumble in that hero's voice.
Automatic bubbles for theft, goats, bees and begging, at most one per hero every 9 s.

---

## 7. Art, sound, juice

### 7.1 Direction
"A painted toy theatre at golden hour." Keep the diorama renderer: orthographic camera at 46 degrees, thick brush texture, warm sun against blue shadow, soft light shafts, silhouettes that show units
behind trees. No perspective camera, readability wins.

| Upgrade | What to build | When |
| --- | --- | --- |
| **The sun is the clock** | `night` runs 0.15 to 0.95 over the battle, lamps and windows wake up from wave 8, fires at dusk. Sun direction stays fixed so the static shadow map is drawn once | First |
| **Two villages** | Upper: red tiles, square flags with a ram. Lower: teal slate, swallow-tail flags with a goat. Same meshes, other colours and emblems | First |
| **Straw army** | Sackcloth heads with painted faces, pumpkin helmets, brooms and rakes, hobby horses, patched coats in the sender's team colour. Giant: a hay bale body on stilts with a kettle hat | First |
| **Sheep, goats, rams** | Round wool body, thin legs, tiny face, 4 looks. Must read as white blobs at 14 px | First |
| **Pennant bonds** | Sagging strings of triangles in both owners' colours, swaying. A well-played map looks like a festival | First |
| **Crowd on the gate** | 10 villagers, idle, cheer, duck, throw a hero | Second |
| **Postcards** | Canvas grabs at theft, giant kill, longest flight, last heart, with a paper border | Second |

**Colours:** panel `#211b16`, deep `#0a191f`, parchment `#ffebba`, cream `#fff0ce`, gold `#efbf72`, goldline `#99754b`, action copper `#b6381c`. Upper `#c8412b`, Lower `#2a8c9a`. Straw `#e8c14d`, sack `#c9a77a`.
Players are told apart by sash colour **and** pattern (plain, stripe, dots, check). Sides by colour **and** flag shape. Type: Vollkorn for names, numbers and banners, Source Sans for everything else.

**Animation:** heroes: idle with habit (Vuk twirls his moustache, Stana stirs, Luka's hat slips over his eyes), run, run with sheep, swing, shove, ability, fly, land, sleep, beg, dance, bees, hat off.
Straw: wobbling march, stumble, burst (body becomes straw, the hat spins on the ground for 2 s). Buildings: drop in with squash 1.15 / 0.9 / 1.0 in 260 ms, crew jumps when cheered, circle dance for Oro.

**Camera:** never taken away for more than 0.6 s. Opens on my half. Small nudges only (table below). A setting turns shake off.

**Budget:** 60 fps on desktop, 40+ on a mid phone with 90 straw units, 16 fighters, 8 heroes. At most 120 draw calls, all bodies instanced. Above 50 units on screen figures drop from about 16 parts to 6. Quality steps:
pixel ratio 1.5 to 0.8, actor shadows 1024 to 512 to blobs, light shafts off, grass half. Particles capped at 400 on phones, 1200 on desktop.

### 7.2 Sound and music
The 15 original sounds stay (numbers are the files of the captured game). New ones come from the shared synth or CC0 packs.

| Moment | Sound |
| --- | --- |
| Build, upgrade | Hammer (07) twice, chime on upgrade |
| Coins, sale, purse | 02, pitch climbs with a streak |
| Hit, swing | 03, 04-06 |
| Impact, Rockfall, landing | 11 |
| Wave start | 10, new barn door slam |
| Giant or Decoy | Bell (01) low, horn (13), identical for both |
| Heart lost | 08 and 13, crowd gasp |
| Power ready | 12 |
| Order accepted | 09 |
| Straw burst | New: dry rustle and a pop, 4 variants |
| Animals | New: sheep in 4 pitches, goat laugh, ram thud |
| Heroes | New: wordless mumbles, scream with falling pitch, snore, "Hop!" |
| Pranks | New: wedding reed and drum loop, cart rumble, bees, magpies, coin register for the tax man |
| Crowd | New: murmur bed, cheer, "ooh", "boo", last bell |

**Music:** the original score "Straža nad klancem" (3:00 loop) as the bed. Layers from the synth on the same tempo: hand drum from wave 5, double drum at Last Light, silence and one bell at 5:30. Lobby: the same theme, plucked and slow.
Win: 4 bars of dance. Loss: the same bars, out of tune. Obeys ONVO's sound switch.

### 7.3 Juice
| Event | Picture | Camera, time | Sound, touch |
| --- | --- | --- | --- |
| Tap a pad | Ring unrolls in 120 ms, pad dips 6% | none | tick |
| Build | Dust ring, planks fly, squash, gold number falls | nudge 2 px | hammer, 10 ms |
| Straw unit dies | 12 straws, hat spins, coin arcs to my purse | none | rustle, pop |
| 10 kills in 3 s | "HARVEST!", straw storm | zoom 1.5% | crowd cheer |
| Giant or Decoy leaves the barn | Name plate, sheet pulled off, shadow falls over the road | shake 4 px, 300 ms | bell, horn |
| Decoy bursts | 80 straws, crow flies off, stamp "STRAW!" | freeze 90 ms | slide whistle |
| Real Giant falls | Slow fall, 200 straws, kettle hat rolls | freeze 120 ms, shake 8 px | boom, cheer, 30 ms |
| Sheep lifted | Exclamation, wool puff, dotted line to the thief | edge arrow | bleat |
| Sheep home | Stamp "+1 SHEEP", points flip | nudge 3 px | chime, bleat |
| Hero shoved | Stars, spinning flight, shadow below, splash ring in water | none | "Hop!", splash |
| Thrown home | Crowd arms go up, high arc across the valley, lands in hay | 200 ms follow on my own screen | falling scream, thud |
| Goats land | Roof bounces 3 times, goat chews, "OFF" tag | none | goat laugh |
| Oro | Circle dance, pennants hop within 200 u | beat pulse 1% | clap on the beat |
| Bond made | Pennants unroll in 500 ms, both owners' names | none | two-note chime |
| Heart lost | A villager ducks, gate shakes, red edge 300 ms | shake 6 px | gasp, 40 ms |
| Gate bell | Ring wave runs down the road, straw topples backwards | freeze 80 ms | huge bell |
| Rockfall hits nobody | One pebble rolls out, "..." | none | cricket |
| Last 10 seconds | Sun dial beats, sheep glow, numbers count over the river | zoom 3% over 10 s | drums, crowd counts |
| Last bell | All straw falls over at once, lanterns flare | freeze 250 ms | bell, silence, cheer |

---

## 8. Joining, leaving, odd numbers

| Case | Rule |
| --- | --- |
| **Join in the lobby** | Placed on the smaller side, hero assigned, ready with one tap |
| **Join during a Feud** | A hay cart tips the new hero out at the gate of the side with fewer people, within 3 s. Takes over a bot with its buildings, gold and level (hero changes to the player's own). Without a bot: new seat with 70% of the gold teammates have earned so far, at most 14 pads stay the limit |
| **Join after 4:50, or 4 v 4 is full** | The hill with turnips, seat in the next battle |
| **Join in Campaign or Night Watch** | Rides in at once, enemies scale up from the next wave |
| **Join in Marshal** | Defender now, on the list to lead later |
| **Connection lost** | After 3 s the hero fights on his own, "Ana's cousin" takes the reins, purse and buildings stay hers. ONVO holds the seat, coming back returns everything at once |
| **Leaves for good** | The cousin (a Normal bot) plays on. With bots off, the buildings pass to teammates and the side uses the smaller row of table 3.2 from the next wave |
| **Idle for 45 s** | Hero sits down, "Zzz", the cousin helps until the first tap |
| **Host leaves** | The picture freezes in sepia, "The host stepped out", ONVO's countdown runs. After a transfer the battle continues from the same second with a 3-2-1. If the host stays away the room closes with the current points as result |
| **Uneven numbers** | Default: bots make sides equal. Bots off: each side faces waves for its own size and bought units scale (3.2), the smaller side gets +20% wave pay per missing player |
| **2 people** | 1v1, or together against 2 bots, or Marshal duel. The lobby offers the switch as the first thing |
| **3 people** | 2 against 1 plus a bot, rotated every battle |
| **7-8 people** | 4v4, 14 pads, straw limit applies, prank ring slower (2.5) so that a prank lands about every 10 s in the valley |
| **A side is empty** | Bots take it, the battle never ends because someone left |

Shared state that must survive everything: mode, map, seed, clock, wave, both gates, bells rung, 8 sheep, buildings (pad, type, level, branch, rank, owner, bond), players (hero, gold, tribute, spite, card, cooldowns, stats), living units
(road, distance, type, health), room tally. Packed target 4 KB, limit 7.9 KB, saved every 5 s and at each wave.

---

## 9. Points, awards, progress

**Results give everyone something.** One award per player first (largest lead over the second best), then extras up to three.

| Award | For |
| --- | --- |
| Sheep Thief | Most sheep brought home from their pen (2 or more) |
| Shepherd of the Year | Most thieves stopped |
| Straw for Brains | Most powers wasted on a Decoy |
| Master of Lies | Most powers your Decoys attracted |
| Frequent Flyer | Longest total flight, in metres |
| Who Called That? | Rockfall that hit one enemy or none |
| Goat Landlord | Most seconds with a goat on the roof |
| Goat Whisperer | Most goats shooed |
| Deep Pockets | Most gold dropped into hats |
| Hat in Hand | Begged most often |
| Best Man | Most bonds, or danced at every wedding |
| First on the Floor | Started the most Oros |
| Rugby Captain | Most sheep passes caught |
| Tax Office Favourite | Lost the most to the tax collector |
| Iron Gate | Buildings with the most damage |
| Last Straw | Stopped a unit closest to the gate, in steps |
| Beauty Sleep | Longest time knocked out |
| Wolf in Sheep's Clothing | Longest time in costume undetected |

**Renown** (never power): finish 50, win 40, draw 30, each award 10, new campaign star 15, Flock medal 20, first battle of the day 50. Level n needs 100 + 20 x n, 40 levels, about one new thing per 1-2 battles at the start.

| Levels | Cosmetics |
| --- | --- |
| 1-10 | 6 hats, 4 sash patterns, sheep coats: spotted, black, knitted jumper |
| 11-20 | Straw masks for your army: moustache, pumpkin, sleepy. Roof colours, 4 pennant styles, 2 victory dances |
| 21-30 | Sheep coats: striped, wedding bow, tiny cape. Hats: beehive, goat horns, kettle. Hay cart paint |
| 31-40 | Gilded ladle, golden bell on your sheep, gate banner designs, "Elder" name plate |
| Deeds | Chapter seals of the original for each finished chapter, dawn lantern for a full Night Watch, golden ram pin for winning a tie |

Cosmetics of the owner are visible to everyone: my sheep wear my coat in our pen, and it hurts more to lose them.

**Storage** key `profile`, one document under 8 KB, merged on conflict: `{ v:1, xp, stars[48], flock[48], vows[48], best:{watch:{},week:{id,wave}}, stats:{battles,wins,stolen,flights,oros}, look:{hat,sash,sheep,mask,roof,pennant,dance}, seen:{hint:count}, last:{hero,kit,mode}, prefs:{shake,motion,text,throwMe} }`.
Settings: shake, reduced motion, larger text, "Friends may throw me" (on). Campaign progress counts for everyone who was there at the end.

---

## 10. Notes for the builders

**Build order and cut line**
1. Simulation with sides and wave sources, Feud on Two Bridges, sheep, Barn, Shove, 8 heroes, bots, lobby, HUD, results. This alone must be fun with grey boxes.
2. Look: villages, straw army, animals, sun clock, juice table. All 8 pranks, bonds, Cheer, Gate bell, all 6 Feud maps.
3. Campaign with scaling and flock, storage, cosmetics, awards, late join, cousin, host change.
4. Marshal. 5. Night Watch. 6. Crowd, postcards, Watch of the Week.
Ship only what is finished. If time runs out, cut from the bottom and remove the menu entry. Never cut: Gate bell, first card at 0:40, purses, quick shouts, bots.

**Rules that keep the network simple**
- Players send intentions only: build, raise, branch, rank, sell, bond, cheer, target, rally, move, grab, shove, ability, power, prank, buy, shout, ping, give, ready. Below 6 per second each. The host checks owner, price, distance and cooldown.
- Every unit is a road, a distance and a health value. Ordered commands on a fixed-step simulation with one seed are enough, a full snapshot of 120 units also fits one 1.7 KB frame.
- For identical results on different browsers replace `Math.hypot`, `exp`, `sin`, `cos` and `**` in the captured rules by square roots, constants and small tables. Host sends a checksum, a client that differs asks for the state.
- The captured rules advance 60 steps per second and every number here was measured at that rate. Keep it, two steps per network tick. The host stamps each command about 130 ms ahead, so
  everybody runs it on the same step.
- **Order of a yard's queue:** let both sides buy first, then sort by time, at equal time own wave units before bought ones, then by purchase number. Sorting too early lets one side's wave out in
  one clump, and leaving ties open makes the two halves differ. Keep this as an automatic test: same seed and same purchases on both sides must end with equal hearts and equal kills.
- A tap answers at once: marker, scaffolding, turning head. A refusal crumbles the scaffolding and says why ("Ana was faster").

**Traps in the captured 3D code:** the river sits at x 530 and only for terrain 1, the gate is built for road 0 only, widths 1440 and 1600 switch on the harbour and the mountain (1480 does not), pads are DOM buttons placed by the renderer, portrait swaps x and y and stretches y by 1.553,
wave countdown jumps to 4.5 s when the road is empty (switch that off in the Feud).

**Own village first:** the valley is point-symmetric, so for one of the two sides draw every position as (1480 - x, 800 - y) and swap the village colours. Scenery, light and shadow map are the same
for both. Never flip the simulation, only the drawing and the picking.

**Fairness:** same waves, same map, same draws table for both sides. No purchase, level or cosmetic changes power. Nobody can sell, move or spend what belongs to someone else.

**Done when:** a stranger with a phone builds, steals and pranks within 60 s without reading more than 25 words. Half of all bot-against-bot Feuds end within 6 points. No side of equal bots loses its gate before wave 7 in more than one battle in twenty. Nobody asks "what do I do now".

---

## 11. Where the numbers come from

Measured with the original rules running headless in Node (extracted from the captured client). Both sides are played by the same greedy builder bot, which spends 60% on defence (65% in 1v1)
and the rest at the Barn. The battles use the maps exactly as printed in 3.3, with their weather.

**Not measured:** sheep, pranks, Shove, toys, Decoys, bonds, Cheer, Kits, drill ranks, the Level III trade rule, new heroes, hero damage scaling, Underdog gold, Last Sale, the limit of 60 straw units,
Night Watch, the Hard column and the 5-8 player rows of the Campaign. They are design values. Tune them with the bots once the simulation exists.

| Check | Result |
| --- | --- |
| Original campaign, 1 player, 48 maps | Bot wins 48 of 48 with 19.0 of 20 hearts and only 2-10 buildings. The original economy is too thin for friends, hence more gold and more units |
| Campaign table Normal, maps 2, 6, 9, 12, 17, 21, 26, 30, 33 | 1 / 2 / 3 / 4 players: 19.8 / 19.8 / 17.7 / 18.6 hearts, all won, about 1200-1400 gold spent per player. Normal is gentle, Hard has to bite |
| Pads | Maps 1-36: the original spacing stops at 9-15 pads, 106 u gives 16 on 35 maps, 100 u on all 36. Maps 37-48 hold 24 at 118 u |
| Feud maps as printed | Pads at least 104 u apart, 74 u from their own road, 99 u from the neighbours' road, 120 u from the barn, 96 u from the pen. Gates and road lengths match the table |
| **Feud with table 3.2 and the Gate bell**, 72 battles | 71 reached wave 10 and ended between 4:54 and 5:35. 40 ended within 6 hearts. Upper won 29, Lower 22, 21 were even |
| Gates that fell in those battles | 1v1: 0 of 24. 2v2: 1 of 24 (wave 5, First Snow). 3v3: 1 of 12. 4v4: 5 of 12. All but the 2v2 one fell in wave 10, where the drama belongs |
| Gate bell against no bell, the same 48 battles, 2v2 still at health x1.4 | Gates fallen 7 against 14, before wave 7: 1 against 4. In 1v1 none fell either way, the bell matters from 2v2 up |
| 2v2 health x1.4 against x1.25, the same 24 battles | Gates fallen 3, all in wave 4, against 1. Therefore x1.25 |
| Two-road maps in 1v1 with both roads open and no factor | A gate fell in 6 of 6 battles, waves 6-7. Therefore the closed road |
| Only defending against 45% Barn, 6 battles | 20:20 five times, 16:18 once. Sheep, tribute and Last Sale must decide such a battle |
| Same seed and same purchases on both sides, 6 battles | Equal hearts and equal kills in all 6, with the queue order from section 10 |
| Marshal with random cards, maps 8, 15, 23, 25 | One defender, supply x1.5: 11.5 hearts left, gate held 3 of 4. Two and four defenders, supply x2: 16.8 and 16.0 hearts, held 8 of 8. A person aims better |

**Watch first:** wave 4 (Riders and Runners) in 2v2 is where a badly built side breaks early. 4v4 is the hardest size, start tuning there if gates fall too often.
