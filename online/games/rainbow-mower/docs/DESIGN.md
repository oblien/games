# Rainbow Mower: online design

**(O)** = value from the original game. **(M)** = measured, see section 11. Every other number is a starting value.
All tunable numbers live in one file, `src/tune.js`.

## 0. The decision

| Concept | Idea | Verdict |
|---|---|---|
| **A. Turf Rumble** | One shared lawn. Everyone mows it in their own colour, closes loops to claim land, rams rivals to burst their hay towers, sells hay for upgrades and runs from a goose that hunts the leader | **Chosen.** Everybody touches the same grass, the score is visible on the ground, and there is something to scream about every few seconds |
| B. Hay Heist | No colours. First to 1,000 coins, ram to steal | Robbing is funny, but between robberies eight people mow alone and nobody sees who is winning. Its pack, stall and stealing became the engine of A |
| C. Mower Sumo | Shrinking lawn, last mower standing | Losers wait and grass stops mattering. Only the ram survived |

Four modes on one rule set: **Turf Rumble** (free-for-all, flagship), **Neighbour Feud** (teams, best with exactly 2), **Big Garden** (co-op and solo, the original game grown up) and **Gnome Grab** (short party chaos).

Kept from the original: automatic cutting with that crunch, bales stacking on your back, FULL! SELL IT, the striped SELL HERE rug, five upgrades (Power, Width, Pack, Strength, Speed), the NICE! to RAINBOW FRENZY! combo, five pickups, seven grass colours, six of the seven yard themes, toon look with thick ink outlines, marimba cutting notes.

## 1. Pitch

**One sentence:** Up to eight friends on silly lawnmowers paint one garden in their own colours, lasso each other's land and rob each other's wobbling hay towers while an angry goose hunts whoever is winning.

- **Fantasy:** I am the unstoppable mower. Behind me the world turns my colour.
- **Better with friends:** your bales wear the colour of the lawn they came from, so Max sees his own pink grass on your back. Every point you gain is taken from someone you know.
- **What makes people laugh:** a greedy 30-bale tower bursting all over the lawn. Passing the goose by bumping a friend. Flying into the air because someone closed a loop around you. The rope twang in co-op. Horns.
- **What makes them press rematch:** games end close (first and second 4 to 5 points apart with 8 mowers (M)). The results name your robber and mark them for revenge. The winner wears a crown and the goose hunts the crown first. The next round starts 15 s later with no menu.

## 2. Moment to moment

**Loop (about 20 s):** mow grass that is not yours, your tower grows and slows you down, sell it at the stall, pick an upgrade, go again. Every second you choose between land, loot, robbing and safety.

**Verbs:** steer, BOOST, ITEM, honk. Cutting is automatic. There are never more than two action buttons.

### 2.1 The lawn

One cell is 0.5 x 0.5 m and holds one tuft (O).

| Cell | Look | Mowing it gives you |
|---|---|---|
| Wild | Tall green | The cell and 1 clipping |
| Rival, grown (cut 8 s ago or more) | Plush grass in their colour | The cell and 1 clipping |
| Rival, fresh (under 8 s) | Short bright stubble with their pattern | The cell only |
| Yours | Your colour | Nothing. You drive 12% faster, with a soft trim sound |
| Golden | Tall gold, glitter | The cell and gold. 25 cells make 1 golden bale |
| Home patch, 3 m around each porch | Your colour and emblem | Cannot be taken, so nobody drops to 0% |

Mowing your own lawn pays nothing. The leader runs out of grass to harvest while everyone else can harvest the leader's land. This is the main comeback rule and needs no explanation.

### 2.2 Driving

| Value | Number |
|---|---|
| Speed | 7.6 m/s (O). 92% while cutting, 112% on your own lawn |
| Turn rate | 9 rad/s, down to 6.5 with the widest saw (O) |
| Saw | 2.6 m wide (O), 1.05 m deep, 1.35 m ahead of the driver (O) |
| Load | A full pack slows you by 35%, less when partly full |
| BOOST | 14 m/s for 0.55 s, 4 s cooldown |

### 2.3 Loops, the signature move

**Close a ring of your colour and everything inside is yours.**

- Checked when your saw touches your own turf older than 1 s after painting at least 10 new cells.
- The host labels all connected areas that are not yours. The largest one is "outside". Smaller ones are claimed if at least half of their coloured edge is your turf cut in the last 12 s. Fences, ponds and hedges close a ring too and do not count against that half.
- One loop claims at most 10% of the lawn, nearest cells to the closing point first. A loop that is too big still succeeds, it only takes less.
- Claimed grown grass pays half its clippings.
- A loop of 2% or more shows LOOP! and gives Zoomies: +20% speed for 3 s.
- Rivals inside a loop of 10 m2 or more are thrown 1 m into the air and drop half their bales.
- Pockets under 16 cells are tidied silently, so nobody hunts for the last tuft.
- When your ring is almost closed (gap under 5 m), your own screen draws a dashed line across the gap and tints the inside.
- Counter: drive across the stripe before it closes.
- **With 2 or 3 mowers on the lawn:** 5% cap, 75% of the edge, 8 s. Without this the first big loop wins the duel (M).

### 2.4 Pack, stall, upgrades

- 70 clippings make 1 bale worth 10 coins. A golden bale is worth 30.
- The pack holds 14 bales. Bales stack 2 x 2 on your back (O), 0.24 m per layer, so 30 bales is a swaying 1.9 m tower everyone can see.
- A full pack shows FULL! SELL IT (O). You still paint, but earn nothing.
- The stall is a 6 x 4 m rug. It sells 8 bales per second with rising coin notes. Leave whenever you like. Sold bales are safe, the rest is not. One stall for up to 5 mowers, two for 6 to 8.
- Total coins earned unlock 7 picks at **110, 250, 420, 620, 850, 1,110 and 1,400**. Bots average 6.4 per match (M). Expect 4 to 5 from people.
- **Rent Day:** at 1:00 and 2:00 a bell rings and your land pays 12 coins per percent you hold. Coins pop out of every patch of your colour. This is why grabbing land early is worth it.
- A pick shows two cards at the bottom of the screen. Tap one or press 1 or 2. After 8 s the left one is taken for you. Driving never stops.

| Upgrade | Start | Per level | Max |
|---|---|---|---|
| Width | 2.6 m | +0.5 m | 4 |
| Speed | 7.6 m/s | +0.5 m/s | 3 |
| Pack | 14 bales | 19, 24, 30 | 3 |
| Strength | 35% slower when full | 22%, 10% | 2 |
| Power | Ram takes 35%, cooldown 4 s | 45% and 3.5 s, 55% and 3 s | 2 |

### 2.5 Ramming

- Touch a mower with your front while boosting: it loses 35% of its bales (at least 2, golden first), spins with its saw off for 0.7 s, slides 3.5 m and loses its combo.
- Its bales fly 2 to 5 m, are free for everyone after 0.5 s and vanish after 10 s. The rammer has to pick them up like everybody else. That is where the pile-ups come from.
- The victim blinks and cannot be rammed for 4 s. Boosting ends that protection.
- From behind: one extra bale, REAR-ENDED! Head-on with both boosting: CLANG!, both bounce 4 m and drop 1 bale.
- Without BOOST you only shove each other. The heavier mower wins.

### 2.6 Combo and Rainbow Frenzy

Cutting without a pause fills a meter in 30 s. It waits 1.1 s (O), then drains 30% per second (O). Labels at 18, 38, 58 and 78% (O): NICE! GREAT! AWESOME! ON FIRE!

At 100%: **RAINBOW FRENZY!** For 6 s you drive 20% faster, your saw is 35% wider, you ram by touch and cannot be rammed. About one per player per match (M). At ON FIRE! everyone is told ("Zoe is ON FIRE"), so the lawn turns into "stop her!".

### 2.7 Sir Honks, the goose

- Wakes twice per match and hunts the player with the most lawn (first the crown, if someone wears it). Runs 8.4 m/s for up to 14 s.
- **Touch another mower and the goose is theirs.** It cannot be handed straight back for 2 s.
- A bite costs 3 bales and one undignified hop. If nobody is bitten in time, the goose sits down and lays a golden egg worth 3 golden bales.
- The target sees a red screen edge and hears honking from the right direction. Everyone else sees a goose icon over the target.

### 2.8 Items

Bubbles float at fixed spots (3, 4 or 6 by lawn size) and return after 14 s. You carry one and use it with ITEM.

| Item | Effect | Answer | Weight: top / middle / bottom third |
|---|---|---|---|
| BOOM! (O) | Lands 6 m ahead after 0.8 s. Paints a 5.2 m radius (O) and rams everyone in it | The circle is drawn on the grass. Leave it | 2 / 2 / 2 |
| TURBO! (O) | +30% speed (O) for 5 s, BOOST recharges twice as fast | Turn sharply | 2 / 2 / 1 |
| MEGA SAW! (O) | Saw 1.8 x wide (O) for 8 s | It turns slowly. Get behind it | 0 / 2 / 3 |
| DOUBLE COINS! (O) | Your next sale pays double, up to 20 bales. Your tower glows | Rob them on the way to the stall | 2 / 2 / 1 |
| CASH OUT! (O) | Sells your pack on the spot | None. Rare | 1 / 1 / 1 |
| MOLEHILL | Left behind you for 20 s. The first rival over it is popped up and loses 2 bales | It has a little flag. BOOST flattens it | 3 / 2 / 1 |
| BALE MAGNET | 6 s. Loose bales within 8 m fly to you, rivals within 4 m lose 1 per second | Keep your distance | 1 / 2 / 2 |
| OVERGROW | Turns a 4 m radius 6 m ahead back into tall wild grass | Mow it again, it pays | 1 / 2 / 2 |
| GOOSE CALL | The goose hunts the player one place above you for 8 s | Pass it on | 0 / 1 / 3 |
| PRISM JUICE | Instant frenzy | Hide | Underdog crate only |

### 2.9 Turf Rumble, minute by minute (3:00)

| Time | What happens |
|---|---|
| Start | 3, 2, 1, MOW! Pressing BOOST within 0.25 s of MOW! gives a rocket start |
| 0:00 to 0:40 | Land grab in wild grass. First sale near 0:20 (M) |
| 0:40 | **Golden patch**, 4.5 m radius, about 10 golden bales. Beam of light and arrow 6 s before. It uses the marked spot closest to the two players in last place |
| 0:55 | **Underdog crate** parachutes 9 m ahead of last place. Only the bottom two can open it for the first 5 s. Holds PRISM JUICE, MEGA SAW! or GOOSE CALL |
| 1:00 | **Rent Day.** The bell counts down from five, then every lawn pays its owner |
| 1:10 | Sir Honks wakes up |
| 1:30 | The arena's own event (3.2) |
| 1:40 | Underdog crate |
| 2:00 | Rent Day again |
| 2:05 | Second golden patch |
| 2:15 | Sir Honks again |
| 2:30 | **RAINBOW RUSH.** The sun sets, a rainbow rises, saws are 30% wider, BOOST recharges in half the time, the music speeds up. The share bar hides its numbers |
| 3:00 | Whistle. Everyone freezes. The camera rises straight up and the lawn is counted from last place to first |

**Win:** largest share of the lawn. Tie: more coins earned.
**Comebacks, all visible:** rivals' lawn pays and yours does not, goose on the leader, golden patch near last place, underdog crate, stronger items at the back, Rainbow Rush. With 8 equally good bots the lead changed about 12 times per match. The half-time leader finished 3.5th on average, where pure luck gives 4.5th (M). An early lead helps a little and decides nothing.

### 2.10 How players get in each other's way, and need each other

- Cut someone's stripe to break their loop. Close a loop around them. Paint over their land.
- Rob the tower, wait near the stall, race for loose bales and golden grass.
- Unspoken alliances: everyone wants the leader looped, and nobody wants the goose.
- In teams and co-op you escort full packs, close loops together and hold the Rainbow Rope (3.4).

## 3. Modes, maps, gardeners, mowers

### 3.1 Modes

| Mode | Players | Length | Win | Best for |
|---|---|---|---|---|
| Turf Rumble | 1 to 8, bots fill to 6 | 3:00 (options 2:00, 4:00) | Most lawn | 3 to 8 friends |
| Neighbour Feud | 1v1 to 4v4 | Best of three, 75 s each | Most lawn, two rounds | Exactly 2, or two teams |
| Big Garden | 1 to 8 together | 4:40, up to 6:00 | Mow it all, beat Old Bramble | Solo, couples, mixed ages |
| Gnome Grab | 3 to 8, bots fill to 6 | 2:30 | First to 45 points | Quick chaos between rounds |

Solo opens on Turf Rumble with 5 bots, with Big Garden and PLAY WITH FRIENDS beside it. Host options, one row each: mode, arena (vote or fixed), bots (off, fill to 4, 6, 8), bot skill, length. Nothing else.

### 3.2 Arenas for the three versus modes

Lawn size follows the number of mowers: 2-3: 48 x 36 m, 4-5: 60 x 44, 6: 68 x 50, 7-8: 76 x 56 (17,024 cells). Positions are fractions of the half size, so one layout serves all four sizes.

| Arena | Theme | Shape and obstacles | Stalls | Event at 1:30 |
|---|---|---|---|---|
| **Rainbow Acre** | Sunny yard | Rectangle. Ponds 6 x 4 m at (-.47, .43) and (.47, -.43). Two hedges at (0, +-.62) | (-.29, -.36), (.29, .36) | **Sprinklers:** four circles of 7 m radius near the corners turn wild again |
| **Meadow Moat** | Park | Oval ring around a pond, two plank bridges (+20% speed, no grass) | (0, -.68), (0, .68) | **Mama Duck** and 7 ducklings cross. Bump one and the goose is yours. Ducks bounce, quack and are never hurt |
| **Eagle Greens** | Golf | Soft blob, 5 sand bunkers (55% speed, nothing to paint) | (-.35, 0), (.35, 0) | **FORE!** 14 golf balls in 8 s, shadow 1.2 s before. A hit counts as a ram |
| **Harvest Ridge** | Farm | Rectangle, 6 hay walls 5 m long. BOOST breaks one for 3 bales | (-.3, .3), (.3, -.3) | **Stampede:** 12 sheep eat a 6 m lane back to bare neutral ground. Bump one and it bounces off bleating |
| **Glacier Loop** | Snow | Rectangle, 14 x 10 m ice pond in the middle (30% steering). 3 snowmen that burst into an item | (-.55, 0), (.55, 0) | **Blizzard:** 8 s of white edges, the ice grows by a third |
| **Lava Basin** | Volcano | Round, lava pool at (-.12, .1) that bounces you out with a smoking seat | (0, -.55), (0, .55) | **Lava river** splits the lawn for 10 s along a crack that glows 4 s before. Its banks regrow as golden grass |

With up to 5 mowers the single stall stands at the centre, or at the first position where the centre is water, ice or lava. Voting offers two arenas not played last. Players in the bottom half have two votes.

### 3.3 Neighbour Feud

Two gardens, a picket fence, two porches. Works with exactly two people because every move is aimed at the other person.

- Lawn: 1v1 60 x 36 m, 2v2 68 x 44, 3v3 and 4v4 84 x 52. Any arena theme.
- **0:00** the fence is up, you mow your own side in peace. **0:12** it falls flat with a bang. **0:35** golden patch on the border. **0:45** the goose hunts the biggest hay tower and is passed back and forth. **0:55** Rainbow Rush.
- Each porch has its own stall, a safe spot where you cannot be rammed. The market stall in the middle pays 50% more and is not safe.
- Loop numbers for few mowers apply in 1v1 (2.3). Tested average result 42% to 33%, the leader after half the round won 56% of rounds (M). Teams use the normal loop numbers and share one colour.
- CLEAN SWEEP: hold 65% for 5 s and the round ends at once.
- **Draft between rounds, 10 s:** three cards face up. The loser takes one, then the winner takes one of the other two. They last for the whole match. In a team the player with the least painted lawn chooses.
- Coins and upgrade picks start fresh every round. There is no Rent Day, the rounds are too short.

| Card | Effect |
|---|---|
| Long Arms | Saw +0.6 m |
| Hot Wheels | Speed +0.6 m/s |
| Sticky Fingers | 2 of the bales you knock loose land in your own pack |
| Twin Turbo | BOOST holds two charges |
| Goose Whisperer | The goose starts on the other side, every time |
| Big Loops | Your loops claim up to 8% |
| Iron Bumper | You lose 20% instead of 35% and spin for 0.3 s |
| Quick Sale | Your porch sells twice as fast and pays 25% more |
| Green Fingers | You start each round with 10% already painted |
| Mole Union | A fresh MOLEHILL every 20 s |

### 3.4 Big Garden, co-op

The Mayor visits at six and the garden is a jungle. The original's tough grass and shop, for a crew.

**Layout:** stall and workshop in the middle, front lawn around them, four beds like petals behind gates, the Heart at the back. A gate opens when the bed before it is 85% mown.

| Crew | Garden | Grass cells |
|---|---|---|
| 1 | 48 x 36 m | 5,200 |
| 2 | 64 x 48 m | 9,400 |
| 3-4 | 84 x 63 m | 16,800 |
| 5-6 | 98 x 72 m | 22,400 |
| 7-8 | 108 x 80 m | 27,000 |

| Bed | Share | Toughness (hits at level 0) | Coins per bale (40 clippings) |
|---|---|---|---|
| Meadow, front lawn | 15% | 1 | 10 |
| Sunny | 17% | 3 | 20 |
| Blossom | 17% | 6 | 40 |
| Frost | 17% | 12 | 70 |
| Royal | 17% | 24 | 120 |
| Ember, ring of the Heart | 11% | 46 | 200 |
| Prism, core of the Heart | 6% | 90 | 400 |

A saw hits every 0.1 s (O). Tough grass flashes white, gets chewed shorter and slows you, as in the original. Over 6 hits the tuft shows NEEDS POWER.

**One till, crew upgrades.** All sales go into one pot. Anyone on the workshop mat can buy, and every purchase upgrades everyone at the same instant. All mowers jump, all saws grow. The argument about what to buy is part of the game. Prices are multiplied by crew size.

| Upgrade | Price per crew member | Effect | Max |
|---|---|---|---|
| Power | 110, 180, 290, 470, 760, 1,230, 1,990, 3,220, 5,220, 8,450 | Damage x 1.6 per level | 10 |
| Width | 170, 315, 580, 1,075, 1,990, 3,680 | 2.6 m, +0.5 m | 6 |
| Pack | 90, 160, 290, 525 | 12 bales, +5. A full pack stops the saw (O) | 4 |
| Strength | 100, 190, 360 | Full pack 40% slower, -10 points | 3 |
| Speed | 210, 440, 925 | 7.6 m/s, +0.7 | 3 |

**The Rainbow Rope.** Two mowers within 9 m are joined by a glowing rope. It cuts everything it sweeps with half of their combined damage. Each mower holds one rope, to its nearest free partner. Beyond 10 m it snaps. Caught on a rock or hedge it TWANGS: both mowers are yanked together and spin for 0.5 s. This is where a crew starts shouting "left, LEFT, no, your left". Solo players get Rusty, a small robot who drives 5 m beside them. ITEM swaps his side.

**Pests**
- **Moles** from the Blossom bed on, one every 20 s, up to 1 + half the crew. A mole takes 2 bales from a mower with 6 or more and runs for its hole for 8 s. Bump it to get them back, plus 20 coins.
- **Weed hearts** from the Frost bed on, 1 + a third of the crew per bed. They regrow mown grass in a widening circle up to 6 m, one ring every 4 s. 3 hit points: a boost takes 1, a bomb 3, the rope 1 per second.

**Old Bramble**, a giant grumpy dandelion in the Heart. 60 + 60 x crew hit points: a boost takes 4, a bomb 10, a rope around the stem 6 per second. At 66% and 33% it sneezes: everyone slides 5 m back and 8 m of grass regrows. When it pops, all remaining Prism grass pops with it. Target about 40 s.

**Clock:** 4:40, +16 s for every finished bed, at most 6:00. Stars: finish, 30 s left, 70 s left. Losing shows "87% mown. So close!" and the next try starts with one free crew upgrade, up to three.

| Difficulty | Toughness | Clock | Pests |
|---|---|---|---|
| Picnic | x 0.7 | +30 s | Half |
| Proper | x 1 | Normal | Normal |
| Jungle | x 1.35 | -20 s | Double |

Pacing model with the rope held 40% of the time and 40 s for Old Bramble, pests not included (M): on Proper, average crews of every size from 1 to 8 finish with 70 to 103 s left and 17 to 20 purchases. Slow crews miss by about 20 s and belong on Picnic. Jungle is only winnable for good crews, with about 20 s left.

| Garden | Theme | Twist |
|---|---|---|
| Prism Garden | Yard | None. The first one |
| Orchard Acres | Farm | Sheep wander in and must be nudged out, or they eat your bales at the stall |
| Tundra Expanse | Snow | Frozen paths. The rope slides twice as far |
| Magma Caldera | Volcano | A lava vent closes one path every 30 s |

### 3.5 Gnome Grab

One golden gnome. Carry it and score 1 point per second. The carrier cannot boost, leaves a golden trail that makes chasers 10% faster, and gets 4% slower every 10 s, down to 80%. A ram makes the gnome fly 4 m. ITEM throws it up to 10 m, to a friend or just away from you. After 12 s in one pair of hands the goose wants it too. No packs, no stall, no Rent Day. Item bubbles stay, but the carrier cannot take one. BOOST recharges in 3 s.

### 3.6 Gardeners, looks only, all available from the start

| Gardener | Look | Celebration |
|---|---|---|
| Pip (O) | Red cap, blue dungarees | Backflip |
| Nana Clip | Curlers, cardigan, huge glasses | Knits a scarf at high speed |
| Big Dom | Straw hat, moustache | Flexes until a button flies off |
| Dr. Dandelion | Bald, goggles, lab coat | A dandelion pops out of his head |
| Suki Spark | Green mohawk, boots | Air guitar on the handlebar |
| Captain Compost | Mask, bin-lid shield, cape | Hero pose, the cape covers his face |
| Fen | Frog in a tiny waistcoat | Catches a fly |
| Rob-O | Watering-can head | Waters himself, sparks |

### 3.7 Mowers, how you play. All available from the start, all fair

| Mower | Speed m/s | Saw m | Pack | Mass | BOOST does |
|---|---|---|---|---|---|
| Old Faithful (O) | 7.6 | 2.6 | 14 | 1.0 | Dash, 0.55 s |
| Nitro Scooter | 8.3 | 2.3 | 11 | 0.8 | Two short dashes of 0.3 s, separate cooldowns |
| Big Tractor | 6.8 | 3.0 | 18 | 1.5 | Bulldoze: 0.9 s at 11 m/s, not stopped by the first hit |
| Lily Hover | 7.8 | 2.4 | 12 | 0.9 | Hop: 0.6 s over ponds, hedges and mowers. The landing rams within 2.2 m for 25% |
| Saw Slinger | 7.4 | 2.6 | 14 | 1.0 | Throws the saw 9 m out and back in 0.9 s, 1.4 m stripe, a hit takes 25% |
| Goat Cart | 7.5 | 2.5 | 14 | 1.1 | Headbutt: 0.4 s dash, takes 10 points more bales |

In Big Garden, mowers keep their boost and mass. Speed, saw and pack come from the crew table.

## 4. Bots

Bots send the same input as people: direction, BOOST, ITEM. They know only what is within 26 m. Each has a name, a face and one obvious weakness, so friends learn whom to rob.

| Bot | Habit | Readable mistake |
|---|---|---|
| Greedy Gus | Sells only at a full pack | Always carries the biggest tower. Rob him |
| Betty Bumper | Hunts towers of 6 or more | Toots 0.6 s before every boost. Dodge and she is dizzy at the fence for 1 s |
| Loopy Lou | Draws rings of 5 to 9 m | Never looks up while drawing. Cross her stripe |
| Zippy | Scooter, full speed always | Overshoots corners and bounces off fences |
| Neat Nigel | Perfect straight lanes, never rams | Freezes for 1 s when you honk at him |
| Dozy Dot | Mows calmly | Yawns and stops for 2 s every 15 s |
| Captain Oops | Grabs every item | Uses it at once, often on himself |

| Skill | Reaction | Aim error | Sells at | Loops | Speed |
|---|---|---|---|---|---|
| Sprout | 600 ms | 18 degrees | 90-100% | Never | 92% |
| Gardener | 350 ms | 9 degrees | 70-90% | Under 6 m | 97% |
| Pro | 200 ms | 4 degrees | 60-80% | 4.5 to 9.5 m, best gain per second | 100% |

- Default is **Auto**: after each round the bots go one step up or down so that their average lawn is about 85% of the humans' average.
- At most one bot hunts the same person at a time, and no bot hunts a human during their first 30 s in the game.
- Goal choice every 1.2 to 2.5 s: sell, golden grass, item, loop, victim, best stretch of foreign grass. Personality only changes the weights.
- Pro looping: sample 12 rings, estimate claimed area per second, loop only if it beats straight mowing by 15%. This rule was tested (M).
- In co-op, bots cut, sell and hold ropes, but never spend the crew's money.

## 5. The first 60 seconds: an invite link on a phone

| Time | On screen | What the player does |
|---|---|---|
| 0 s | ONVO join card | Taps Join |
| 2 s | The loading bar is a strip of tall grass. A mower eats it from left to right | Smiles |
| 6 s | The camera drops onto the **lobby lawn**. Their mower lands with a squash. Huge words: YOU ARE PINK. Friends are already driving around them | Looks for their friends |
| 7 s | A ghost thumb on the left half. "Drag to drive". Gone after the first move | Drives. Grass crunches, a pink stripe appears |
| 12 s | A friend bumps into them. Everybody in the lobby has a 6-bale practice tower that refills. BOOST pulses once | Taps BOOST, hits the friend, hay everywhere. First laugh |
| 20 s | The host starts. 2.5 s flight over the arena, then 3, 2, 1, MOW! | Holds BOOST for a rocket start |
| 25 s | "Paint the lawn PINK". The share bar drops in | Mows. Their slice grows |
| 43 s | The tower is almost full. A bouncing arrow points to the stall. "Pack full? SELL" | Sells. Coins ring up the scale. Two cards: WIDER SAW or FASTER |
| 60 s | A light beam. GOLDEN GRASS! Everyone turns around | Drives into the first pile-up of the match |

**Match already running:** at 6 s they take over a bot in place. "You are Gus now. 11% lawn, 8 bales. Go!"

**Six hints replace the tutorial.** At most six words each, shown once per profile and only when they matter: Drag to drive. Paint the lawn PINK. Pack full? SELL. Tap BOOST to rob rivals. Close a ring, keep the inside. Goose! Bump someone to pass it.

## 6. Screens and controls

### 6.1 Controls

| Action | Touch | Keyboard and mouse | Gamepad |
|---|---|---|---|
| Steer | Floating stick, anywhere on the left 60%. The stick direction is the driving direction | WASD or arrows, or hold the left mouse button and point | Left stick |
| BOOST | 84 px button, right thumb | Space or right mouse button | A |
| ITEM | 64 px button above BOOST, visible only while you hold an item | E or Shift | X |
| Honk | 48 px, left of BOOST | H | Y |
| Pick a card | Tap | 1, 2 | LB, RB |

- One thumb is enough to play: cutting, selling and picks work without buttons.
- The left-handed switch mirrors everything. Buttons stay inside the ONVO insets and never move while a card is shown.
- Keys, stick and buttons are released on blur, rotation, opened panels and lost pointers.
- Settings: camera shake (O), reduced motion (O), stronger patterns, left-handed.

### 6.2 Round, phone portrait

```
+------------------------------------+
|        (ONVO bar, top inset)       |
| [PINK 22|SKY 19|SUN 14|GRAPE 12|..]|  share bar in lawn colours, crown on 1st
|  1:42      YOU 22%   2nd           |
|  GREAT! [======----]               |  combo, only while it runs
|      LOOP! Max +6%                 |  one feed line, 2.5 s
|                                    |
| < GOLD 18 m                        |  edge arrows: gold, goose, stall when full
|              Zoe                   |
|             [9/14]                 |  pack pill over your own tower
|              YOU          STALL >  |
|                                    |
|   [ WIDER SAW ]   [ FASTER ]       |  cards, 8 s ring
|                           (ITEM)   |
|    ( stick )      (honk) ( BOOST ) |
+------------------------------------+
```

### 6.3 Round, landscape phone and desktop

```
+--------------------------------------------------------------------------+
| 1:42 |[PINK 22 |SKY 19 |SUN 14 |GRAPE 12 |TOM 10 | OCE 9 | TAN 8 | CLD 6 ]|
| YOU 22%  2nd                                                 Zoe robbed Gus |
| GREAT! [=====---]                                            LOOP! Max +6%  |
| < GOLD                        lawn                                  STALL > |
|                               [9/14]                                        |
| ( stick )          [1 WIDER SAW]  [2 FASTER]              (ITEM)  ( BOOST ) |
+--------------------------------------------------------------------------+
```

There is no minimap. The share bar, edge arrows and a wide camera do the job on a small screen.

### 6.4 Lobby, on top of the drivable lawn

```
| TURF RUMBLE  < >     Rainbow Acre        |  mode and arena, host only
| [Zoe][Max][You][Gus bot][Betty bot][+]   |  colour, emblem, ready tick
| MOWER < Old Faithful >  speed ### saw ## |
| LOOK  < Pip >  < Straw hat >  colour *** |
| [ INVITE ]                     [ READY ] |  the host sees START
```
Collapses to one row while you drive. START works as soon as the host wants it, nobody blocks it.

### 6.5 Solo title

```
|            RAINBOW MOWER                 |  behind it: five bots at war, live
| [ PLAY ]   [ BIG GARDEN ]                |
| [ PLAY WITH FRIENDS ]                    |  game.openRoom()
| Level 7  [====--]   Looks   Settings     |
```

### 6.6 Results

```
|  lawn from above, colours counted one by one, last to first      7 s |
|  1 ZOE 24.1% (crown)   2 YOU 22.8%   3 MAX 17.0%  ...                 |
|  YOUR AWARD: Walking Pinata, dropped 31 bales                        |
|  Zoe robbed you of 12 bales. REVENGE is on.                          |
|  next: [Eagle Greens 3] [Lava Basin 5]    [ REMATCH 0:15 ]           |
```
The goose waddles past the losers and sits down on the winner's head. The next round starts after 15 s, or at once when everyone is ready.

### 6.7 Draft, workshop, spectating

- **Draft:** three big cards, loser's name on top, 10 s ring. The other side watches and may honk.
- **Workshop:** driving onto the mat opens five buttons on the right edge (O layout: icon, name, level, price), keys 1 to 5. Closes when you leave the mat. The till is always visible at the top.
- **Spectating:** follows the leader, tap to switch, quick emotes, "You're in next round, 0:14".

### 6.8 Callouts, exact text

LOOP! +6% / LOOPED BY MAX! / REAR-ENDED! / CLANG! / FULL! SELL IT / GOLDEN GRASS! / RENT DAY! +216 / HONK! IT'S AFTER YOU / PASS THE GOOSE! / ZOE IS ON FIRE / RAINBOW FRENZY! / RAINBOW RUSH! / REVENGE! / CLEAN SWEEP! / TWANG! / BLOCKED! (hit someone under protection)

One big callout at a time, the newest wins, at most 1.2 s. Big ones only for what concerns you. The rest goes into the feed.

## 7. Look, sound, juice

### 7.1 Camera

Fixed heading like the original, so the stick direction always matches the screen.

| | Portrait phone | Landscape and desktop |
|---|---|---|
| Field of view | 50 degrees | 42 degrees |
| Pitch | 56 degrees | 50 degrees |
| Lawn visible at your mower | At least 20 m wide | At least 26 m deep |
| Look-ahead | 2.5 m along your motion | 3 m |
| Zoom out | +10% with the widest saw, +8% in frenzy | Same |

Every arena gets a 2.5 s flyover at the start and the top-down count at the end.

### 7.2 Light tells the time

Noon at the start, golden light from half-time, sunset and a real rainbow across the sky for Rainbow Rush, dusk with fireflies and lanterns in the results. One sun, long shadows late, warm rim light on the mowers. Shadow map for mowers and props on desktop and good phones, blob shadows below that.

### 7.3 Lawn colours

| Colour | Tip and HUD | Root | Mowing pattern | Emblem |
|---|---|---|---|---|
| Bubblegum | `#e85fd8` | `#a81f96` | Dots | Flower |
| Sky | `#4fdcff` | `#0b86c9` | Waves | Drop |
| Sunny | `#ffd91a` | `#e08a00` | Straight stripes | Sun |
| Grape | `#9444e8` | `#5418c4` | Checks | Grapes |
| Tomato | `#fa1a0a` | `#a80c12` | Diagonals | Heart |
| Ocean | `#2733b4` | `#141a6b` | Chevrons | Anchor |
| Tangerine | `#ff983a` | `#c65a00` | Zigzag | Orange slice |
| Cloud | `#faf8ff` | `#b9b3dc` | Diamonds | Cloud |
| Wild grass | `#56b84a` | `#0f6b34` | None | |

- Wild grass is darker than in the original so that player colours glow against it. On average it must read as `#2c8a45`, the value used in the colour test.
- Fresh stubble is the HUD colour mixed 45% with white, with the pattern drawn in the pure colour. A fresh stripe looks lit, which also shows which part can still close a loop.
- Closest pair in simulated colour vision (OKLab distance x 100): normal 16.2, red-blind 10.0, green-blind 11.0, blue-blind 9.5 (M). Patterns and emblems carry the rest and are always on.

### 7.4 Style

- Toon shading with 4 steps, ink outlines `#2a1840`, rounded shapes, big heads, tiny legs (O). Fonts Lilita One and Nunito (O). HUD panels white to lavender with a thick ink edge and a 4 px drop (O).
- No emoji glyphs in the game art. The original's emoji pickups become drawn icons, because emoji look different on every device.
- Each arena has one hero prop on the horizon: windmill, bandstand, clubhouse, barn, ice palace, smoking volcano.

### 7.5 Animation

Running legs and leaning into turns (O). The hay tower is a spring chain: it lags, sways in corners and tips when you brake. Faces: grin while cutting, wide eyes when the goose is near, spirals when dizzy, tongue out while boosting. The saw grows with an overshoot after an upgrade. Mowers squash on landing.

### 7.6 Juice

| Event | Picture | Sound | Camera and time |
|---|---|---|---|
| Cutting | Tufts drop at once, clippings in the grass colour, stubble flashes | Marimba note per colour (O), pitch climbs with the combo | Tiny bob |
| New bale | Pops onto the tower at 1.4x, tower wobbles | Soft thup, higher per bale | |
| Loop closes | A wave of flipping grass runs from the closing point across the inside, 14 m/s | Whoomph and a rising harp | Shake 0.2 |
| You get looped | You fly 1 m up with your hay | Slide whistle, thud | Zoom punch |
| Ram | Star flash, hay explosion, victim spins | Clang, horn, scattered hay | 80 ms freeze of the two mowers, shake 0.3 |
| Picking up hay | Bale flies onto your back | Quick pops up a scale | |
| Selling | Bales arc into the stall, coins fly to the HUD | Coin notes rising to the last bale (O) | |
| Rent Day | Coins pop out of all your land in a wave and stream to you | Church bell, then a shower of coins | "Rent in 5" ticks over the lawn |
| Upgrade | Ring on the ground, saw overshoots, driver jumps (O) | Five-note bell run (O) | Shake 0.2 |
| ON FIRE! | Flames on the wheels | Crackle | |
| Frenzy | Rainbow saw, star trail, glow | Music switches to the frenzy layer | Zoom out 8% |
| Goose on you | Red edge pulsing with its steps | Honks from its direction, faster when close | |
| Goose bite | Feathers, hop, hands on seat | Honk, yelp | 60 ms freeze |
| Golden grass | Beam, glitter, gold sparks | Choir hit, chimes | |
| BOOM! | Painted shock ring, bent grass (O) | Low boom (O) | Shake 0.4 |
| Rope cutting | Rope glows and sings along its length | Rising hum with its speed | |
| TWANG! | Rope whips, both spin | Rubber twang | Shake 0.3 |
| Rainbow Rush | Sky turns, rainbow arcs over the arena | Crowd "ooh", music +12% | 0.6 s slow sweep |
| Last 5 seconds | Numbers beat over the lawn | Heartbeat and ticks | |
| Whistle | Everyone slides to a stop, hats fly | Whistle | Rise to the top view |

Freezes are drawn on screen only. The simulation never stops.

### 7.7 Sounds and music

**Effects:** engine hum per mower (6, pitch follows speed), cut notes (9 colours), soft trim, bale pop, tower creak, full pack clunk (O), sell coins (O), rent bell and coin shower, pick shown, upgrade (O), boost whoosh, ram clang, hay burst, bump, dizzy birds, loop whoomph, zoomies, combo steps (5), frenzy start and end, item get, one use sound per item (10), goose honk (4), hiss, bite and egg, gold choir, crate and parachute, sprinkler, ducklings, FORE and golf ball, sheep (4), blizzard, lava, mole giggle, weed pop, Bramble sneeze and pop, rope hum, twang, fence fall, card flip, countdown, whistle, crowd (3), horns (8), menu click (O), deny (O).

**Music, 124 BPM, C major, built on the original marimba tune (O):** lobby (light, no drums), turf A and turf B, golden-hour layer from half-time, frenzy layer, Rainbow Rush at 139 BPM, Big Garden (starts lazy, one layer per bed), Old Bramble (tuba and stomps), results jingles for win, podium and last place (sad trombone, short and kind).

### 7.8 Budgets for eight mowers on a mid phone

| | Phone | Desktop |
|---|---|---|
| Draw calls | 90 | 220 |
| Tufts in view | 8,000 with 3 blades, 2 blades on low | 17,000 |
| Particles | 600 | 1,600 |
| Pixel ratio | 1.0 to 1.5, adaptive | Up to 2 |

- One small RGBA texture holds owner, cut time and golden state for all cells. Grass and ground shaders both read it, so repainting 500 cells uploads a few rows and touches no meshes.
- The loop wave is free: cells get a cut time slightly in the future, by distance from the closing point.
- Grass stays in 16 x 16 m instanced chunks (O). A mower is at most 5 draw calls. All bales on the lawn and on all backs are one instanced mesh.

## 8. Rooms: joining, leaving, odd numbers

| Situation | What happens |
|---|---|
| Join in the lobby | On the lobby lawn at once, first free colour |
| Join mid-match, a bot is playing | Takes over the bot with the least lawn, including colour, land, hay and upgrades |
| Join mid-match, no bot, seat free | Lands at a free porch with a painted 6 m circle, 3 bales and as many upgrade picks as the median player |
| Join in the last 20 s | Spectates, plays the next round |
| Join Feud | Smaller team. In a 1v1 both sides get a second mower: the friend and a bot |
| Join Big Garden | Immediately. Garden size stays, prices follow the new crew size |
| Player leaves or drops | A bot takes the wheel at once: "Max is on autopilot". Colour and land stay. A return gives everything back |
| No input for 12 s | Autopilot until the next touch |
| Reconnecting | Last frame with a soft blur and "Hold on". Then the full lawn is sent again |
| Host connection lost | The match freezes for everyone: "Holding the lawn for the host, 0:42". After it returns: 3, 2, 1, go |
| Host hands over | The new host continues from its own live copy, or from the checkpoint if its copy is older. The goose, items and timers restart from the checkpoint |
| Host leaves for good | ONVO closes the room. Everyone keeps XP for the running match, counted at the last checkpoint |
| Uneven teams | A bot fills the short side. With bots off, the short side gets +0.6 m saw per missing player |
| 2 players | Rumble adds 4 bots. Feud is suggested first. Big Garden gives them one shared rope |
| 8 players | No bots, largest lawn, two stalls, six item spots |
| Alone | Same game with bots, no waiting anywhere |

## 9. Scoring, awards, progress

**Match XP:** 60 for finishing, +2 per lawn percent, +30 for a win, +15 for an award. Feud: +30 per round won. Big Garden: 60 + 40 per star. Level n to n+1 costs 100 + 25 x (n - 1) XP, 30 levels, about 130 matches. Nothing you unlock makes you stronger.

**Awards.** Everyone gets exactly one, the rarest they qualify for. Nobody leaves empty-handed.

| Award | For |
|---|---|
| Lasso Lord | Biggest single loop, at least 4% |
| Bale Bandit | Most bales stolen, at least 10 |
| Walking Pinata | Most bales dropped, at least 15 |
| Tower of Greed | Most bales lost in one hit, at least 10 |
| Goose Magnet | Most goose bites |
| Goose Dealer | Passed the goose on most often |
| Never Sold a Thing | Ended with the fullest pack, at least 12 |
| Rainbow Machine | Most seconds in frenzy |
| Golden Thumb | Most golden cells |
| Last-Second Larry | Biggest gain in the last 30 s |
| Fence Inspector | Most crashes into fences |
| Sheep Bowler | Most sheep bumped |
| Duck Enemy No. 1 | Bumped a duckling |
| Clean Getaway | Never rammed |
| Air Mail | Most seconds in the air |
| Rope Artist | Most cells cut by rope (co-op) |
| Big Spender | Bought the most crew upgrades (co-op) |
| Good Neighbour | Rammed nobody |
| Lawn Enthusiast | Everyone else |

**Revenge:** whoever robbed you most gets a small mark over their head on your screen next round. Your first ram on them takes 3 extra bales. REVENGE!

**Unlocks, looks only**

| Levels | Reward |
|---|---|
| 2, 4, 7, 10, 13, 16, 19, 22, 25, 28 | Hats: straw, flowerpot, sprinkler, traffic cone, viking, chef, beehive, disco ball, goose, crown of hay |
| 3, 8, 12, 17, 21, 26 | Saw skins (O): Gold, Emerald, Plasma, Storm, Prism, and Pizza |
| 5, 9, 14, 20, 24 | Horns: duck, tuba, opera, sheep, ship. Three more from the start: classic, bicycle bell, kazoo |
| 6, 11, 15, 18, 23, 27 | Clippings: petals, popcorn, hearts, stars, confetti, feathers |
| 29, 30 | Titles over your name: Head Gardener, Rainbow Legend |

**Storage:** one `game.storage` key `profile`, under 4 KB: schema, xp, equipped looks, seen hints, settings, lifetime totals, stars per garden, best loop. Written once after each match and when settings change. On `conflict` read again, keep the higher totals and write once more. If storage fails, the game plays on and says "Progress is not saved right now". Coins and upgrades never leave the match.

## 10. Online contract

The host simulates everything at 30 steps per second. Guests send wishes, never results. The host checks speed, cooldowns, distances and prices.

| Message | How | Rate | Size |
|---|---|---|---|
| `in`: stick, press counters for BOOST, ITEM and honk, last lawn number seen | guest `signal` | 12 per s | about 40 B |
| `snap`: tick, 8 mowers (position, heading, speed, state, bales, combo), goose, clock | host `signal` | 12 per s | under 600 B |
| `lawn`: numbered changes since the last one, as runs of cells, plus rams, loops, pickups and coins | host `emit` | 5 per s, sent early for a ram or loop, at most 10 per s | median 176 B, peak 706 B for the cells (M) |
| `do`: card, draft, vote, ready, crew purchase, resync | guest `emit` to host | on demand | under 100 B |
| `full`: the exact lawn for one seat | host `emit` to that seat | join, reconnect, resync | under 4 KB |
| checkpoint | `save` | every 3 s and at every phase change | versus lawn at most 3.8 KB (M), total under 6 KB of 8 KB |

- **Room budget:** 8 x 12 = 96 of 120 motion messages per second. The host uses at most 10 of its 20 events per second. Read `snapshot.rates` and scale from there.
- **Why it is cheap:** eight mowers change about 730 cells per second (M), in long runs. Growth is never sent. Every client derives it from the cut time.
- **Why it feels instant:** each client cuts the grass under the saws it draws, at once. The host's `lawn` message confirms. An unconfirmed cell returns after 600 ms.
- **Loops, coins, bales, bites and rams** are only ever decided by the host. Your own ram shows sparks at once, the hay flies when the host agrees.
- **Self-healing:** a gap in the numbers or a wrong 16-bit lawn check (sent every 2 s) makes the client ask for `full`, at most once every 5 s.
- Loop labelling walks the whole grid. Run it at most 4 times per second per mower.
- Bale colours are a 4-bit list, sent only when a pack changes.
- Big Garden needs one bit per cell (mown or standing). The largest garden is 34,560 cells, so 5.8 KB as text without any compression. Runs make it smaller, but this was not measured: keep everything else in that checkpoint under 1.5 KB.
- Manifest: category `party`, capacity 8, min_players 1, guests on, pointer lock off, layout `immersive`, orientation `any`, room_start `fresh`, HTML format, under 25 MB.

## 11. Evidence, order of work, acceptance

**What was tested.** A headless simulation of sections 2.1 to 2.6 with simple, equally skilled bots, 8 to 16 matches per setting. That is enough to spot broken rules, not to fine-tune. Not included: lag, items, goose, arena events, mower types, real people. Big Garden numbers come from a pacing model, not from played matches. Play it with people before trusting any balance number.

| Finding | Change made |
|---|---|
| Combo filling in 14 s (O) gave 2.5 frenzies per player | 30 s, now 0.8 |
| 8 rams per player per match | 4 s protection, 35% loss, calmer bots: about 4 |
| Free loop rules gave 72% to 28% in a 3 minute 1v1 | Fresh-edge rule, few-mower numbers and 75 s rounds: 42% to 33% |
| The half-time leader won only 1 of 20 matches | Rent Day. 5 coins per percent changed nothing (4.4th of 8). 12 coins: 3.5th of 8, 3 wins in 20 |
| Looping lost to plain mowing (9.3% against 14.4% lawn) | 12 s freshness, half pay, Zoomies, better bot rings |
| Average lawn by play style with the final rules, 9 matches (even would be 12.5%) | Mower 13.7, looper 11.7, bully 11.8, mixed 12.4. If people also favour plain mowing, raise the loop's clipping pay first |

**Order of work.** Each step is playable online before the next begins.
1. Lawn grid, cutting, state texture, `lawn` messages, one arena, lobby lawn.
2. Pack, stall, cards, ram, loops, combo. Bots. Full Turf Rumble with results and rematch.
3. Goose, items, golden grass, crates, Rainbow Rush, awards, storage.
4. Neighbour Feud. Then Big Garden with rope, pests and Old Bramble.
5. Arenas 2 to 6 with events, all mowers and gardeners, Gnome Grab, unlocks.

If time runs short, cut from the end of step 5, never from steps 1 to 3.

**Accepted when**
- An invited phone player steers within 10 s of the first frame and meets another player within 15 s.
- Two clients show the same lawn after a full match with 150 ms lag and 5% lost motion messages. The lawn check matches.
- A player joining at 1:30 sees the correct lawn within 2 s and is driving within 4 s.
- A dropped player returns to the same colour, land and hay.
- A new host continues the match with the same lawn and scores.
- In 20 bot matches with 8 mowers: 3 to 6 rams per mower, 0.5 to 1.5 frenzies, a loop over 4% in at least 15 of the 20, no style averaging above 15% or below 10%.
- Room traffic stays under 100 motion messages and 15 events per second.
- Every mode runs start to rematch with touch only, in portrait and landscape, at 320 x 568 and up.
- Frame time stays under 20 ms at the 95th percentile with 8 mowers on a mid phone. If only emulation was available, say so.

**Not in this game:** elimination, a minimap, paid or stronger unlocks, text chat, guns, blood, hurt animals.
