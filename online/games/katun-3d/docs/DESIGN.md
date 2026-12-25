# KATUN - online design

Status: decided. This is the build contract for gameplay, look and online behaviour. Every number below is a starting
value and belongs in one data file, so it can be tuned without touching code. Units: metres, seconds. `★` = reputation.
North is `-z` and always up on screen.

```json
{ "game": "katun-3d", "title": "Katun", "category": "party", "online": true, "guests": true,
  "capacity": 6, "min_players": 1, "pointer_lock": false,
  "player": { "layout": "immersive", "orientation": "any", "room_start": "fresh" } }
```

## 0. The decision

| Concept | Core | Why friends laugh | Why it lost or won |
| --- | --- | --- | --- |
| A. The Long Winter | Endless co-op village defence | Shared panic | Slow start, no rivalry, drifts back to a menu game. Lives on as the Winter season and the co-op mode |
| B. The Drive | 3-minute team race pushing flocks up a mountain | Sheep in the way | One joke. Drops hay, trade, homes, seasons. Lives on as the Summer drive and Sheep Thieves |
| **C. One Loud Year** | **Four seasons are four short rounds on one map. Each has its own job, its own thing to steal and one threat for everybody** | **Stolen sheep, exploding hay, runaway cheese, an angry ram, broken promises** | **Picked. Keeps the whole identity and changes every 80 seconds** |

What happens to the original:

| Original Katun | Online Katun |
| --- | --- |
| Spring, Ascent, Return, Winter in 1876 | The four rounds of a match |
| Kuči, Durmitor, Bjelasica | Three maps with different physics |
| Wood, stone, hay, milk, cheese, sheep, lambs | Physical things on your back. No inventory exists |
| Reputation ★ | The only score |
| 14 buildings on plots | 12 blueprints, each with an effect you can see |
| Flood, gale, snowdrift events | One shared threat per season: flood, bear, storm, wolves |
| Letters: Moba (many hands), the caravan, the winter gathering | Moba cart, caravan stop, the Feast |
| Stana, Petar, Jovana, Vasilije, Jela, Mitar, Vida | Six playable villagers. Vida leads the caravan |
| Named ewes: Biserka, Rumenka, Šara, Đurđa, Pega ... | Names over sheep and in the feed. "Biserka was stolen" hurts more than "-2" |
| The hidden walk-mode errand "a lamb is following you" | Lambs follow whoever carried them last |
| Homes, heirs, generations | Three houses, "Next year" rematch, generations in co-op, the Family Book |
| Dropped: tabs, 2x/4x speed, barter lists, breeding, craft queue, the 1876 battles in the bundle | Nothing in a match opens a menu. The longest decision is one tap on three cards |

## 1. Pitch

**Two to six friends live one loud mountain year in six minutes: herd, milk, mow and fight wolves together, and shove each
other into the brook over every single sheep.**

- **Fantasy.** You are a stubborn highland villager with a house to feed, a flock with opinions and neighbours you love and do not trust.
- **Better with friends.** Everything valuable stands in the open and everybody can carry it. Every threat needs help from the
  people you just robbed. Deals are made by shouting and broken by shoving.
- **What makes people laugh.** A ewe held overhead, legs kicking. A five-bundle hay tower exploding. A cheese wheel bowling over
  three people. Shouting at the ram next to a rival's haystack and stepping aside. Granny's homing slipper. Hungry sheep
  leaving you for the neighbour's manger. Two houses agreeing to scare the bear and one of them staying silent.
- **What makes them press rematch.** The winner's roof gets a golden weathercock and their sheep pay a thief extra next year.
  The last house picks the map and starts with a free building. Every player sees one personal grudge line:
  "Nina took 4 sheep from you. Next year?"

**The three rules** (the whole manual, printed on the loading screen as pictures):
1. When the bell rings, every sheep in your fold pays.
2. What you carry is on your back. Everyone sees it. Everyone can knock it off.
3. We are rivals until something bigger comes.

## 2. Play

### 2.1 Moment to moment (10 seconds)
See something valuable, grab it, get it home loaded and slow, spot a rival coming, throw it, shove him or run. Then look at the
crest row, see who leads, and decide between honest work and a visit to the neighbour's fold.

### 2.2 The body

One stick and four buttons. The camera never needs a finger.

| Action | Numbers |
| --- | --- |
| Run | 5.6 m/s, full speed in 0.15 s |
| **USE** (one button, changes with context) | Reach 1.5 m, 120 degrees in front. Hold to repeat |
| **SHOVE** (empty hands) | Lunge 2.4 m in 0.18 s, hit radius 1.1 m. Target flies 2.6 m, drops everything, is down 0.7 s, then immune 1.5 s. Cooldown 1.2 s |
| **THROW** (same button, hands full) | Lamb 7 m, hay 6 m, log or stone 5 m, ewe 4.5 m (over a fence works). A cheese wheel rolls at 6 m/s plus slope |
| **SHOUT** | Cone 8 m, 70 degrees. Sheep run away, wolves flinch 1 s, the ram gets angry. Cooldown 2.5 s |
| **BIG MOVE** | One per villager, 18-24 s. Half charged at the start of each season |

- **One kind of thing at a time.** Limits: 1 ewe or 2 lambs, 5 hay, 3 logs, 2 stones, 3 milk, 1 wheel.
- **Speed while loaded:** ewe 62%, bellwether 55%, wheel 75%, lamb 90%, hay -4% each, log -6% each, stone -10% each, milk 100%.
- **Walking collects, USE decides.** Walking over hay, logs or stones picks them up. Walking up to your own stack, larder, vat, fire,
  manger or building site unloads one item every 0.12 s. USE is for grabbing sheep, gates, milking, mowing, chopping, hammering, stealing.
- **USE priority:** save a floating or dragged sheep, grab animal, gate, milk, steal, tool work, torch, snowball. The chosen target has a gold rim
  and its icon sits on the button, so nobody presses blind.
- **Tug of sheep.** Two rivals grab the same animal within 0.3 s: both hold an end for 1.5 s and mash USE. The loser sits down.
  This also turns network ties into a joke instead of an argument.
- **Swap.** Two villagers of different houses face each other with goods in hand and both hold USE for 0.6 s: goods change hands,
  +2★ each (once per pair of houses per season). Shoving instead is allowed. That is the point.
- **Team mates** can be shoved, but only stumble and keep their load. A thrown item that hits a free-handed team mate is caught.

### 2.3 The flock

| Animal | 3 houses / 2 houses | Calm / fleeing | Pays at the bell | Behaviour |
| --- | --- | --- | --- | --- |
| Ewe | 18 / 14 | 1.1 / 5.0 m/s | 2★ | Walks away from people within 2.2 m, runs from runners within 3.2 m |
| Lamb (born in Spring) | 6 / 4 | 1.6 / 6.2 | 1★ | Follows the last carrier for 12 s |
| Zvonko, the bellwether | 1 | 1.0 / 4.2 | 4★ | Golden bell. Ewes within 9 m drift after him, also while he is carried |
| Bato, the ram | 1 | 1.2 / charges 8.5 | 3★ | Cannot be carried. See below |

**In Winter sheep count double.**

- Herding feel: neighbours within 4 m copy 35% of a sheep's direction, so pushing one moves the group. A driven group averages 3.4 m/s.
  A shout panics them for 1.6 s. Within 3 m of an open gate sheep are pulled into the gap by 40%: herding must feel generous.
- **Fold:** 8 x 7 m, one 2 m gate. One second inside gives a sheep your collar. The collar is a memory, only the fold pays.
  It holds 12 animals (14 with two houses). One too many and a sheep hops out every 3 s.
- **Gate:** the owner opens it in 0.3 s, a rival in 1.2 s, and the gate bell rings at the first touch. Throwing a ewe over the
  fence is silent and slow. Loud and fast or quiet and slow: that is the thief's choice.
- **Bato** gets angry when shouted at or shoved. He scrapes for 0.9 s and shows a red line, locked after 0.6 s. Then he charges up to 12 m.
  Villager: flies 5 m. Haystack: 3 bundles fall out. Fence: a 1.5 m hole for 8 s. Wolf: becomes a star in the sky. Bear: both sit down.
  Afterwards he is dazed for 2 s and calm for 4 s.

### 2.4 The match clock (One Loud Year)

| Clock | Segment | Length |
| --- | --- | --- |
| 0:00 | Fly-in, house names | 5 s |
| 0:05 | **SPRING** | 60 s |
| 1:05 | Count 5 s, contest 16 s, blueprint pick 6 s | 27 s |
| 1:32 | **SUMMER** | 80 s |
| 2:52 | Count, contest, blueprint | 27 s |
| 3:19 | **AUTUMN** | 75 s |
| 4:34 | Count, contest, blueprint | 27 s |
| 5:01 | **WINTER** | 70 s |
| 6:11 | Final count at dawn | 8 s |
| 6:19 | Winner, then the playable Feast | until everyone is ready, 30 s at most |

**Short Year** (host option): one of Spring/Summer and one of Autumn/Winter, one break. 2:50 to 3:15.
Ten seconds before every bell a horn sounds, the music jumps up and the clock ring turns red. Every season ends in a sheep scramble.

### 2.5 The seasons

Each season teaches one verb, brings one good and one threat for everybody. Animals start a season in the fold where they were counted.
Lost animals return to the commons.

**SPRING - "Whose sheep is that?"** Verb: herd.
- 0 s: all ewes, Zvonko and Bato stand loose on the commons. All gates are open.
- 20 s and 35 s: three lambs each drop out beside random ewes. Plop.
- 40 s: the brook turns brown. **45-60 s flood:** it swells from 1.2 to 4 m and carries sheep and people east at 2.5 m/s.
  People wash ashore after 2.5 s. Sheep leave the map at the river unless somebody pulls them out.

**SUMMER - "The Ascent".** Verb: milk and roll.
- 0-15 s: the valley is dry, the clover is on the mountain. Every flock climbs two trails, 4.5 m wide. Flocks mix.
- 5 s on clover fills a ewe (fat belly, milk icon). Anyone can milk any full ewe, 0.8 s. She refills after 10 s on clover.
- Vat at your summer hut: 2 milk become 1 cheese wheel in 4 s. The rack holds 3. Rivals can lift wheels off it in 1.0 s.
- A wheel pays **4★ at once** in your larder. Carry it down the trail or roll it down the **Cheese Gully** at 7-9 m/s.
  The gully ends at the stone well, which bounces wheels left or right.
- 25-55 s: the caravan. **30 s: the bear** sits down on one trail, swats people 5 m and eats every wheel that passes within 2 m. He leaves when
  shouts from two different houses hit him within 1.5 s. Both houses get 3★.
- 60 s: dusk, two wolves hunt whatever is still up there. 80 s: bell. Sheep must be home again.

**AUTUMN - "Hay before the storm".** Verb: mow and stack.
- Two valley meadows (88 cells of 1.1 m each, 6 cells make a bundle) and the high pasture (100 cells, 4 make a bundle): 53 bundles in total. It runs out.
- Hold USE and walk: a 2.2 m swath at 60% speed. From the fourth bundle the load sways and a sharp turn drops the top one.
- Each bundle makes your stack 0.35 m taller and pays 1★ at the bell. The tallest stack pays 5★ more. A rival pulls out one bundle per second.
- 20-48 s: the caravan. **50 s: first thunder.** Gusts at 50, 56, 62 and 68 s, each announced 1.2 s earlier by a light wave through the grass.
  A gust pushes everyone 1.5 m east. A load of four or more falls **unless you stand still**. The whole village freezes in silly poses.
- 67 s: downpour. Hay on the ground shrinks and is gone at the bell (75 s).

**WINTER - "Keep the fire. Count the sheep."** Verb: feed the fire, defend.
- Your yard fire makes a circle of light: 4 m plus 0.75 m per log, 10 m at most. One log burns down every 9 s. You start with 3 burning and 3 on the pile.
  **Sheep in the light are safe.** Three logs light about 40% of the fold, six about 80%, eight nearly all of it.
- The flock eats 1 bundle per 12 s for every 5 animals. Hay comes from your own stack (its ★ are already paid): ten animals need 12 bundles until dawn. An empty manger for
  6 s: every 2 s a sheep jumps the fence and walks to the nearest full one. Yours or theirs.
- Empty hands at the fire: a torch for 15 s, wolves stay 3 m away. Empty hands on snow for 0.5 s: a snowball, 9 m, knocks a load off.
- **Wolves:** 2 at 8 s, 3 at 24 s, 2 plus Old Grey at 42 s. A wolf needs 2 s to grab and drags a sheep at 2.8 m/s to the forest. Two hits (shove, torch,
  snowball) free it, loose where it stands. Old Grey takes 8 hits from anybody.
- 18-40 s: the caravan, snowed in and generous. 70 s: rooster, dawn, bell.
- Nobody gets hurt. Stolen sheep are seen at the Feast playing cards with the wolves.

**The caravan.** Vida stops at the well with two wishes over the cart. One wish filled: 4★. Both filled by **two different houses: 7★ each**.
Everybody wants somebody else to go first.

| Season | Wishes, two are drawn |
| --- | --- |
| Summer | milk, cheese wheel, lamb |
| Autumn | 2 hay, 2 logs, ewe |
| Winter | 2 logs, 2 hay, lamb |

### 2.6 Hurting and needing each other

| You do | It costs them | They answer |
| --- | --- | --- |
| Open their gate and shout inside | The flock scatters | Gate bell, edge arrow, a shove on your way out |
| Shove a tall load | Up to 5 bundles, free for all | Walk with a bodyguard, throw the hay ahead |
| Anger Bato beside their stack | 3 bundles | Shout from the other side, he turns |
| Stand below the gully | A wheel, 4★ | Roll two at once. Bowl you over |
| Lay salt near your own gate | Their flock walks to you | Pick the block up and throw it back |
| Take logs from their building site (0.8 s) | Time | Finish it: a finished building is safe |

Needing each other: the bear wants two houses. The caravan pays double for two. Old Grey goes for the leader but pays everyone who hits him.
**Good neighbour:** a sheep saved from wolf or water and put back in its owner's fold pays the rescuer 4★. Two people on the forest saw get 5 logs in 2 s,
one person gets 2 in 1.2 s.

### 2.7 Coming back

1. **Moba.** At the start of Summer, Autumn and Winter the last house, if 8★ or more behind the leader, gets a cart with three cousins who work for 25 s.
2. Wolves and Old Grey prefer the leading house.
3. Zvonko starts Spring next to the home of last year's last house. In later seasons he leaves any fold of the leader after 5 s if the gate is open.
4. The fold limit stops a runaway flock. A bigger flock eats more hay.
5. Winter counts double. A last-minute raid on four ewes swings 32★.
6. The crest row shows banked ★ and "at stake" ★ separately, so everybody sees that the leader can be caught.

### 2.8 Score

| Source | ★ | Paid |
| --- | --- | --- |
| Ewe / lamb / ram / bellwether in the fold | 2 / 1 / 3 / 4, doubled in Winter | at the bell |
| Cheese wheel in the larder | 4 | at once |
| Hay bundle on the stack, tallest stack | 1, +5 | Autumn bell |
| Caravan wish, handshake | 4, 7 each | at once |
| Contest, three houses / two houses | 8, 4, 2 / 8, 3 | at once |
| Blueprint finished | 3 | at once |
| Bear chased off | 3 to both houses | at once |
| Old Grey | 1 per hit (max 4 per house), 4 for the last hit | at once |
| Good neighbour, swap | 4, 2 | at once |

Most ★ after the final count wins. **Tie:** a golden lamb drops on the threshing floor, first house to bring it home wins. After 20 s more sheep wins.
Paper model, not a playtest: an average house of two in a three-house game earns about 130★: Spring 10%, Summer 28%, Autumn 26%, Winter 21%, contests 11%,
blueprints 5%. Honest work pays 3.5-6★ per 10 s, an undefended gate raid about 10★. Stealing is the best-paid and loudest job in the valley.

## 3. Modes and data

### 3.1 Modes

| Mode | Players | Length | Goal | Best for |
| --- | --- | --- | --- | --- |
| **Rival Households** (default) | 1-6, two or three houses | 6:19, Short Year about 3:00 | Most ★ after four seasons | Three or more friends |
| **One Village** (co-op) | 1-6 | 6:19 per generation | Meet four demands, keep the hearths alive, reach the highest generation | Solo with bots, families, after a fight |
| **Sheep Thieves** | 2-6, two teams | 3:00 | A bell every 30 s pays for the sheep you hold. First to 50★ or most after six bells | **Exactly two players** |
| **Wolf in the Flock** | 2-6, bots fill | 2-4 rounds of 90 s | One of these sheep is Nina | Four or more, voice on |

**Rival Households.** Every house has at least two villagers, bots fill the gaps.

| Humans | Auto setup | Host toggle |
| --- | --- | --- |
| 1 | You and a bot against two bot houses | |
| 2 | Two houses, each one human and one bot | Same house against bots |
| 3 | Three houses, each one human and one bot | |
| 4 | Two houses, 2 v 2 | Three houses |
| 5 | Three houses, 2 / 2 / 1 and a bot | |
| 6 | Three houses, 2 / 2 / 2 | Two houses, 3 v 3 |

**One Village.** All three homes belong to everybody. `H` = villagers, at least 3 (bots fill). Every missed demand puts out one of three hearths for the rest
of the run: that home has no light and no fold. Three dark hearths and the village moves to the coast.

| Season | Demand | H=3 | H=6 |
| --- | --- | --- | --- |
| Spring | 5 + 2H animals home | 11 | 17 |
| Summer | 2H cheese wheels | 6 | 12 |
| Autumn | 7H bundles stacked | 21 | 42 |
| Winter | 60% of the animals alive at dawn and one fire burning | | |

The bear needs three shouts at once here (two with H=3). Contests are played against the neighbours from Medun (bots), a win gives an extra blueprint.
Generations: 1 A kind year. 2 Early storm (Autumn 12 s shorter). 3 Hungry bear (comes twice). 4 Long teeth (+1 wolf per wave). 5 The brook remembers (flood in Spring and Autumn).
6 Two Batos. 7 Bura (gusts all year). 8 Long night (logs burn 30% faster). From 9 on: two random changes, demands +10% per generation. Success leads to the next generation: a new head of the family, one more home on the hill.

**Sheep Thieves.** 40 x 26 m around the threshing floor, two folds, 13 ewes, Zvonko (3★) and Bato. Ewes pay 1★ per bell, animals stay where they are. The last minute is
night with 7 m lanterns. Each bell except the last flips one trouble card, five of these seven: *Angry Bato* (charges every 4 s), *Fog*, *Gusts*, *Naked flock* (too slippery
to carry, only herding works), *Salt rain* (three blocks fall), *Big Zvonko* (pays 6★), *Wolves* (two, for the leader). Big moves are on. No bots in 1 v 1.

**Wolf in the Flock.** 18 sheep on the commons. The wolf player **is** one of them and looks exactly the same. Everybody knows it is Nina. Nobody knows which one is Nina.
- Wolf: walk, stop, graze. USE next to a ewe swallows her in a puff of wool, cooldown 5 s, and 2.5 s later the wolf burps, heard from there. After three ewes the belly is slightly round.
- Shepherds: USE is a crook, 1.6 m. A hit on the wolf ends his round. A hit on an honest sheep costs a hat and 2.5 s of shame. Three hats gone: you are a goat until the next round.
- SHOUT makes real sheep run after 0.12-0.3 s. The wolf has to fake it by hand. That is the whole game.
- 50 s: full moon. The wolf may reveal himself for 8 s: 7 m/s, bites on touch every 0.8 s, takes two hits, stays visible afterwards. 75 s: end.
- One wolf up to four players, two wolves with five or six. He wins with 7 ewes (10 for two wolves). Everyone is the wolf once, so 2 to 4 rounds.
- ★: 2 per ewe, 6 for surviving, 8 for the catch, 3 for each other shepherd, -1 per honest sheep hit.

### 3.2 Maps

Playable area 76 x 60 m, x -38..38, z -32..28, mirrored left to right. Same skeleton on every map: homes, folds, trails and huts keep their places, so skills carry over.

| Kuči (x, z) | Red home W | Gold home E | Blue home S |
| --- | --- | --- | --- |
| House, larder door | (-27,-1), (-23.4,-2.2) | (27,-1), (23.4,-2.2) | (0,22), (-2,18.8) |
| Fold centre | (-18.5,3) | (18.5,3) | (0,14) |
| Haystack | (-19.5,-5.5) | (19.5,-5.5) | (6.3,19) |
| Yard fire | (-22.5,-2) | (22.5,-2) | (-4.6,18.4) |
| Summer hut and vat | (-12,-29) | (12,-29) | (0,-30) |

| Shared place | Position |
| --- | --- |
| Threshing floor (contests, lobby, Feast) | (0,2), radius 5 |
| Old well and caravan stop | (0,-6) |
| Brook | (-26,10) to (0,8) to (26,10), then into the river. One plank bridge at x=0. At flood width it stops just short of all three folds |
| Meadows | (-14.5,15) and (14.5,15), 12 x 9 |
| High pasture, 5 m up, three clover patches | x -18..18, z -31..-19, patches at (-9,-23), (0,-25), (9,-23) |
| Trails | (-9,-11) to (-13,-19) and mirrored. Cheese Gully (0,-19) to (0,-11): people climb it at 60%, sheep do not |
| Forests, rocks | Forest (-30,-16), (27,17). Rocks (30,-16), (-27,17) |
| River, road | River at x about 33. Road along z = -9 with the bridge over the river |
| Wolf dens | (-36,-22), (36,-24), (0,31) |

Checked run times at 5.6 m/s: larder to well 4.2-4.4 s for every home, fold to the nearest rival fold 3.8 s for every home. Blue has a 10 m longer flock drive in Summer and a
12 m shorter hay trip in Autumn. Homes are drawn anew every year. Two-house games use Red and Gold only. Blue then belongs to Grandpa Joko: four extra, very tempting ewes, and he throws slippers.

| Map | Changes | How it plays |
| --- | --- | --- |
| **Kuči** | As above | Balanced, first map for new players |
| **Durmitor** | Black Lake, 22 x 6 m at (0,-8.5), replaces well and brook. The caravan stops at the jetty (0,-4.5). Trail feet at (±14,-11). The gully ends in the water. Four rock fields, one forest. Five gusts instead of four | Spring: the lake grows by 3 m. Winter: **it freezes**. Villagers, sheep and wolves slide across at 10% grip |
| **Bjelasica** | The brook is a 3 m mud band outside Winter: people 70% speed, wheels and shoved people slide twice as far. Three beech forests, one rock field. Meadows regrow 40% once | Spring and Autumn: a fog bank of 14 x 10 m drifts over the commons, sight 6 m. Collars and bells give people away |

Order: Kuči first, then last year's last house picks.

### 3.3 Villagers

Duplicates are allowed. House colour is on sash, cap band and sleeves, never on the face.

| Villager | Reads as | Talent | Big move (cooldown, counter) |
| --- | --- | --- | --- |
| **Baba Stana** | Tiny, bent, black headscarf, red apron | Never falls to sheep or gusts, a ewe slows her only 15%. Base speed -6% | **Flying slipper** (20 s): homes in on the nearest rival within 12 m, down for 1.0 s. *Hide behind a house* |
| **Petar** | Huge moustache, barrel chest | Carries +2 hay, +1 log, +1 stone, +1 wheel. Shove 3.4 m. Speed -5% | **Up you go!** (24 s): lifts a villager or Bato for 2.5 s and throws 7 m. *Three quick taps free you* |
| **Jovana** | Long braid, rolled sleeves | Speed +7%, back up 0.3 s sooner | **Downhill dash** (18 s): 1.2 s at 10 m/s, bowls people over, keeps her load. *Stand by a wall* |
| **Vasilije** | Lanky boy, straw hat, flute | Sheep notice him at half the distance | **Go, Šarko!** (22 s): his dog drives the nearest 8 sheep within 10 m towards your fold for 4 s. *A shout breaks it* |
| **Jela** | Green shawl, jingling pouch | Caravan pays her +2★ per wish | **Salt!** (20 s): a block thrown 8 m, all sheep within 9 m crowd it for 5 s. *Throw it back* |
| **Mitar** | White beard, big belly, gusle on his back | Shout reaches 11 m, bots within 8 m work 25% faster | **Gusle solo** (24 s): 0.5 s wind-up, then rivals within 5.5 m dance for 3 s at 40% speed, hands busy. *Shove him first* |

### 3.4 Blueprints

After each of the first three counts a house sees three cards for the coming season, 6 s, one tap. Most votes win, a tie is drawn. The scaffold appears in the yard. Bring the parts,
then 8 hammer blows (0.35 s each, everybody can help). A tree gives 2 logs after 3 chops and falls where you look. A rock gives 2 stones after 4 hits.

| For | Blueprint | Wood, stone | Effect |
| --- | --- | --- | --- |
| Summer | Dairy | 3, 2 | Vat 2.5 s instead of 4 s, rack holds 5 |
| Summer | Kennel | 3, 0 | A dog barks at rivals within 8 m of the fold and drags one 2 m away every 5 s |
| Summer | Fountain | 1, 4 | Your ewes fill in 3.5 s and never leave an open fold on their own |
| Summer | Orchard | 3, 1 | An apple every 3 s, up to 5. Thrown 10 m, knocks a load off |
| Autumn | Hay shed | 4, 1 | The first 8 bundles are safe from thieves and Bato |
| Autumn | Firs | 2, 0 | No gusts within 14 m of your house |
| Autumn | Hand cart | 3, 0 | Carries 10 bundles at 85% speed. Anyone can push it. Anyone can sit in it |
| Autumn | Woodshed | 3, 1 | One log every 9 s |
| Winter | Stone wall | 0, 5 | Rivals need 3 s at the gate, wolves need 4 s more |
| Winter | Campfire | 2, 1 | Light +2.5 m, torches last twice as long |
| Winter | Barn | 4, 3 | Eight sheep sleep behind a door no wolf opens |
| Winter | Bell tower | 2, 3 | USE rings it: wolves within 20 m flee for 3 s, every 15 s |

### 3.5 Contests

On the threshing floor, everyone plays, 2 s title, 11 s play, 3 s result. Three of five per year, last year's come last.

| Contest | Rules in one breath |
| --- | --- |
| **Stone Throw** | Hold USE, the bar swings once per 0.9 s, release at 78-90%. Beyond 90% you fall over backwards. Two throws, best counts |
| **Shear Derby** | One enormous woolly ewe per house. Hold USE beside her for 6 s in total, she bolts every 1.2 s. She stays bald, in a knitted sweater, until the year ends |
| **Three-way Tug** | A Y-shaped rope over a mud pit. Tap USE on the drum (100 bpm, 120 ms window). Off beat pulls 30%. Someone ends in the mud |
| **Ram Ring** | Bato charges every 1.6 s at whoever shouted last. A hit throws you over the wall. Last one standing |
| **Cheese Chase** | One giant wheel, everyone at the top of the gully. Whoever holds it at the horn wins |

## 4. Bots

Bots press the same stick and buttons as people, know only what is within 18 m or was announced to all, and obey the same cooldowns. They keep names from the original (Luka, Zorka,
Vuk, Danica, Radule, Mila, Savo, Blažo) with "Cousin" in front.

**Brain:** every 0.4 s score the jobs `value x need / (travel + work time)`, keep the current one unless another is 25% better, then steer. Order of need: our sheep on the run, threat, seasonal good,
caravan, building, stealing. A team mate's bot avoids your job, picks up what you drop, comes when you use "Help!" and never takes the last action of a win.
**Readable:** a thought bubble shows the job icon 0.5 s before it acts. A thief bot tiptoes for the first second and looks around.

| | Cousin (new players) | Neighbour (default) | Champion |
| --- | --- | --- | --- |
| Reaction | 0.9 s | 0.5 s | 0.25 s |
| Speed | 88% | 95% | 100% |
| Raids per season | 0-1 | 1-2 | 2-3 |
| Uses a chance to shove | 25% | 50% | 80% |
| Forgets the gate | 50% | 20% | 5% |
| Brakes for gusts | 30% | 65% | 95% |
| Shouts at the bear with you | 90% | 75% | 45%, it waits for you to be polite |

Funny mistakes you can learn to use: hoards six bundles and falls over, stops for 1.5 s to pet the dog, admires a rolling wheel until it hits, shouts at Bato from the wrong side, waves at the caravan.
In Wolf in the Flock a bot shepherd accuses only after two odd signs and is wrong 35% of the time. The game sets Cousin when nobody has finished a year, otherwise Neighbour. The host can change it.

## 5. The first 60 seconds (invite link, phone, portrait)

| Time | On screen | They do | They learn |
| --- | --- | --- | --- |
| 0:00 | ONVO join card, then our card: night valley, a sheep hops a fence for every 10% loaded, the three rules as pictures | wait | the tone |
| 0:06 | They stand **on the threshing floor with their friends**, name over the head. A ghost thumb circles on the left | walk | moving |
| 0:10 | A ewe is right in front. USE lights up with a hand icon | lift her, she kicks and bleats | USE |
| 0:14 | The second button changes to a throw icon and glows once | throw her at a friend, who falls over | THROW, and the joke |
| 0:20 | Three coloured carpets: Red, Blue, Gold. "Pick a doorstep" | walk onto Blue, sash and cap turn blue | the team |
| 0:26 | One big READY button | tap | |
| 0:30 | Horn, camera flight over the three homes, "SPRING 1876", one picture: sheep, arrow, fold, ★ | watch 5 s | the goal |
| 0:35 | Paw prints on the grass lead to the nearest ewe, then to the blue fold | carry or push her in. "Biserka is yours. For now." +2 rises | scoring |
| 0:46 | SHOUT pulses once when three ewes are ahead of them | shout, all three run into the fold | herding |
| 0:52 | Gate bell, red arrow at the edge: "Someone's at your gate!" | run, shove, the thief drops the ewe | defending, revenge |
| 1:00 | A lamb drops beside them and follows. The clock ring shows 35 s | keep it | everything alive is loot |

- **Joining a running match:** they take over a bot in the smallest house on the spot, mid-run, load in hand: "You are Jovana of the Blue house." Then the season picture for 2 s.
- **No wall of text.** One hint at a time, five words at most, shown when the situation exists, gone after it was done twice. Paw prints only in the first two years. Seen hints are saved.
- **First-year rule:** while someone in the room has never finished a year, their house's first blueprint is picked for them and the caravan first comes in Autumn.

Call-outs (one line, one at a time): "Sheep in your fold pay" / "The brook is rising!" / "Up the mountain!" / "Milk the fat ones" / "Roll it down!" / "Bear! Shout together!" / "Vida wants milk" / "Handshake!" /
"Hay before the storm!" / "Gust! Stand still!" / "Keep the fire big" / "Hungry sheep leave" / "Wolves!" / "Old Grey! Everybody!" / "Moba! Your cousins are here" / "Ten seconds!" / "Someone's at your gate!"

## 6. Screens and controls

Portrait round (minimum 320 px wide, everything inside ONVO's insets):
```
+----------------------------------+
| ~~~~~~~~ ONVO bar inset ~~~~~~~~ |
| (sun ring 0:42)  SUMMER          |  season, clock ring
| [Ram]31+8 [Eagle]27+14 [Sun]40+6 |  crest, banked + at stake; own one framed
|      Bear! Shout together!       |  call-out, max 2.5 s
|  <bell                           |  edge chips: gate, mate, caravan, Zvonko
|                                  |
|             ( world )      cart> |
|                                  |
|                            (BIG) |  56 px, cooldown ring
|                         (SHOUT)  |  64 px
|    ( stick zone )     (SHOVE)    |  64 px, becomes THROW
|     left 45%             (USE)   |  88 px, icon + one word
+----------------------------------+
```
Landscape: same parts, clock and crests in one row at the top centre, buttons in a quarter circle around the right thumb. Desktop: no touch buttons, small key hints at the bottom right until used five times.
The feed (top left, three lines, 4 s) uses names: "Petar stole Biserka", "Stana slippered Mila". There is no minimap. Edge chips do that job.

Lobby, "the Yard": the live 3D threshing floor with sheep, Bato, a cheese ramp and three carpets. Everything already works.
```
| KATUN            Year 1877  best of 3: Red 1  Gold 1 |
|  Mode [Rival Households v]  Map [Kuči v]             |
|  Length [Year|Short]  Bots [Auto v]  Houses [Auto v] |  host edits, others see
|  Red: Nina, +Cousin Luka   Blue: You, Omar   Gold: + |
|  [Villager: Jela <>]  [Wardrobe]        [ READY 3/4 ]|
|  solo only:  [ PLAY WITH FRIENDS ]  [ PRACTICE ]     |
```
Everyone ready starts a 3 s countdown. The host can start at once. Late people drop in anyway.

Break: Count (camera over the folds, sheep hop the fence, numbers climb), contest title, three blueprint cards at the bottom while you already walk home.
Results, "the Feast": the camera stays low over the threshing floor, everybody keeps control, winners start the kolo dance, losers wear aprons and carry plates. Plates can be thrown. Tapping USE on the beat makes the circle faster until somebody flies off.
```
|      GOLD HOUSE WINS 1877      Red 118  Blue 131  Gold 139 |
|  You: 74 * and "Human Haystack"                            |
|  Nina took 4 sheep from you. Next year?                    |
|  [Awards >]  [Family Book: +74, new: striped sash]         |
|              [ NEXT YEAR 4/5 ]      [ Change mode ]        |
```
Watching: newcomers without a free villager and shepherds out of hats play **the goat**: runs, climbs every roof, bleats, headbutts for 1 m, scores nothing. Nobody ever looks at a still camera.

| Action | Desktop | Gamepad | Touch |
| --- | --- | --- | --- |
| Move | WASD or arrows, or click the ground | Left stick | Floating stick, left 45%. Setting: tap to walk |
| USE | E, Space or left click on a target | A | Large button, hold repeats |
| SHOVE / THROW | F or right click | X | Button. Aim is the facing direction, 25 degree help within 3 m |
| SHOUT | Q | B | Button |
| BIG MOVE | R | Y | Button |
| Quick chat and dances | Hold C, or 1-6 | D-pad | Hold your own villager: Help! / Here! / Truce? / Swap? / Ha! / Dance |
| Scores | Tab | Back | Tap the crest row |

Settings: left-handed layout, screen shake, hints, tap to walk, music and effects volume. Houses differ by colour, crest and collar pattern (plain, striped, dotted), never by colour alone. Text is 14 px or larger.

## 7. Look, sound, juice

**Direction: a hand-painted diorama you can fall over in.** Keep the original's teal shadows, warm light, brush-stroke grass, fir trees with folded skirts and red roofs. Fix what stops it from being a party game: tiny people, a static scene, a permanent side panel.

| Camera | FOV | Distance, pitch | Result (calculated) |
| --- | --- | --- | --- |
| Portrait phone 390 x 844 | 56 | 26 m, 56 degrees | 12.8 m wide, villager about 53 px |
| Landscape phone 844 x 390 | 34 | 25 m, 52 degrees | 33 m wide, villager about 46 px |
| Desktop 1440 x 900 | 34 | 25 m, 52 degrees | 24.5 m wide, villager about 106 px |

Fixed north-up heading, 2 m look-ahead, 10% wider while driving four or more sheep, 25% closer in contests, low and close at the Feast. Trees and roofs between camera and villager fade to 25%.

| Season | Sun | Sky, fog | Ground | Accents |
| --- | --- | --- | --- | --- |
| Spring morning | `#FFE7B0`, 34 degrees | `#BFE3E0`, `#DCEBD8` | `#7FA650`, `#A9C45A` | blossoms `#FFF2AA`, `#E58FA8`, wet stones |
| Summer noon to dusk | `#FFF0C8` 62 to `#FF9E57` 14 | `#8FC9D6` to `#F2B47A` | clover `#4F9A50`, dry valley `#C9B65A` | heat shimmer, long evening shadows |
| Autumn to storm | `#FFC174` to `#8FA0B5` | `#D68958` to `#4C5A70` | `#C58F35`, `#E0AE4A` | flying leaves `#DA7631`, a dark wall from the west |
| Winter night | moon `#A9C7E8`, fires `#FF9A3C` | `#1E3350`, `#22364F` | snow `#C9DCE6`, `#8FB0C4` | windows `#FFB25A`, light circles on snow |

- **Houses:** Red `#C4492F` with ram horns, Blue `#3F6EA8` with an eagle, Gold `#E0A531` with a sun. **UI:** ink `#14242B`, cream `#FFF0CE`, gold `#EFBF72`, Vollkorn for titles and numbers, Source for the rest (both already in the original, SIL OFL).
- **Villagers:** three heads tall instead of five, big hands, big shoes, 1.35 times the original scale, six silhouettes readable in black. Faces do the comedy: brows, moustache, open shouting mouth.
- **Animals:** round, overstuffed, tiny legs. Bald ewes in sweaters. Wolves sneaky, never bloody. The bear is a large rude guest.
- **Reuse:** the original generates all models in code (MIT, © 2026 Stevan Bogosavljević): villager, sheep and dog rigs with two-bone legs, houses, firs, rocks, fences, terrain and river functions, footstep and follow-trail logic. Port and restyle them. Download stays tiny.
- **Animation list:** run, loaded run, overhead carry, lunge, roll, sit dazed, shout, mow, chop, hammer, milk, tug, throw, float, shiver, sulk, cheer, tiptoe, kolo. Sheep: graze, hop, kick, float, plop, stare. Wolf: sneak, drag, flinch, flee. Bato: scrape, charge, dazed. Bear: sit, eat, swat, wave goodbye.
- **World motion:** wind waves in the grass, cloud shadows, chimney smoke, sparkling water, birds that fly up when somebody shouts, snow piling on roofs, footprints. Season change is a 1.2 s wipe of leaves or snow from the west.
- **Budget:** at most 140 draw calls, 350k triangles on phones, one shadow map (1024 phone, 2048 desktop). The original draws each sheep from about 18 meshes, so 26 sheep would cost over 400 calls: instance by body part. Loose items are capped at 48. Quality steps drop grass density first, then shadows, then resolution.

**Music.** Original 3:21 theme for lobby and Feast. New cues from frula, tambura, gusle drone and tapan drum, all in the same key so they cross-fade: Spring 112 bpm, Summer 120, Autumn 126 rising to 140 with the storm, Winter 96 half-time then 132 from Old Grey on, contests 144, kolo in 7/8.
The last ten seconds of a season add a drum roll and +15% tempo.

**Sound.** From the original (`audio/wav-NN`): 02 build, 03 shears, 04 trade, 05 fire, 06 sheep, 07 wood, 09 milk, 12-15 steps, 16 stone, 17 hay, 18 cheese, 19 click, 01 fanfare, 21 storm. Numbers 08, 10, 11 and 20 have to be listened to before use. New: six shouting voices in a made-up highland mumble, gate bell, Zvonko's bell, whoosh and thud,
hay burst, wheel rumble that rises with speed, slipper whistle, ram scrape and boing, bear grumble, wolf howl, burp, thunder, gust, rooster, horn, cousins' cheer, goat. Bells, wheels and gates are positioned in space: players find thieves by ear.

**Juice**

| Event | Answer |
| --- | --- |
| Lift a sheep | Villager squashes 15%, sheep pops up, wide eyes, bleat with random pitch |
| Shove hits | 70 ms hit-stop, small shake for both, dust star, load bursts, target rolls, cap flies off and lands 0.5 s later |
| Sheep into fold | Hop over the rail, collar snaps on in house colour, chime one note higher for each sheep within 3 s, +2 flies to the crest |
| Sheep stolen | Crest shakes, name in the feed, short sad violin for the owner |
| Hay unload | Fast rising "fwump" row, the stack bounces, a height tag at every new metre |
| Load topples | 0.25 s slow motion for the carrier only, straw rain, a collective "Ohh" |
| Wheel rolling | Rumble, dust trail, shadow line ahead. Hit: wooden bowling sound, bodies spin |
| Slipper | Whistle, target gets a tiny slipper icon, slap, birds fly up |
| Ram | Steam puffs, red line, heavy step sound. Hit: boing, 120 ms hit-stop, long arc, wolf hit leaves a twinkle in the sky |
| Shout | Ring in the grass, hair blows back, birds leave, speech bubble "OJ!" |
| Gust | Grass wave first, then hats and hay fly. Frozen villagers wobble |
| Fire low / fed | Circle flickers and shrinks with a heartbeat drum / whoomp, sparks, the circle grows |
| Handshake | Everything within 5 m holds still 0.2 s, golden stars, cousins cheer |
| Bell | Camera to the folds, sheep counted by hopping, Baba Stana falls asleep if a house has more than ten |
| Lead changes | Trumpet, weathercock turns on the leader's roof |

## 8. Online behaviour

| Situation | What happens |
| --- | --- |
| Late join | Takes over a bot in the house with the fewest humans at once. No bot free: goat until the next season (80 s at most), then a new villager joins the weaker house and a cousin the other. During Count, contest or Feast they appear on the floor as a guest |
| Leaving, lost connection | A bot steps in after 3 s with the same load and job. ONVO keeps the seat for 15 s: back in time means the same villager, later is a late join |
| Idle for 20 s | "Sleepwalking": a bot plays with a nightcap on. Any input gives control back |
| Host gone | World holds the last frame as a postcard: "The host stepped out. The sheep don't mind." After ONVO's transfer the new host restores the checkpoint, counts 3-2-1 and continues. No return within 60 s closes the room |
| Uneven teams | Equal number of villagers through bots. The house with fewer humans gets a bot one level higher |
| Two players | Lobby suggests Sheep Thieves first. Rival Households uses two mirrored homes and one bot each |
| Full room (6) | 2 / 2 / 2, no bots except Moba cousins |
| Everyone else leaves | The match goes on with bots, "Invite friends" appears in the break |
| Rematch | "Next year": all humans ready, or 30 s after the first tap. Houses stay together, homes are drawn anew. First to three won years gets its name carved into the threshing floor |

**Authority.** The host simulates everything at 30 Hz. Guests send stick direction and button intents, predict their own movement, shove lunge, throw and swing at once, and see others about 120 ms behind. The host checks reach, cooldown, load and speed, and rewinds targets by the
sender's delay (150 ms at most) for shoves and grabs. If two presses fall within 100 ms, the guest wins against the host. Contested grabs become a tug.

| Traffic, six players | Rate | Size |
| --- | --- | --- |
| Input per guest | 12/s | under 40 bytes |
| Snapshot from the host: up to 10 villagers, 26 animals, 6 predators, moving items | 12/s | about 350 characters, limit 2,048 |
| Whole room | 72 of 120 messages/s | |
| Reliable events: grab, shove, shout, unload, vote | below 5/s per player | under 200 bytes |
| Checkpoint every 3 s and at every phase change | | about 1.5 KB, limit 8 KB |

The checkpoint holds: mode, map, seed, year, phase and clock, house scores, seat to villager, animals (place, collar, state), mown cells as bits, stacks, larders, racks, fires, mangers, blueprints with progress, series, award counters. Resting items are sent as events and once per second in full. The identity of a wolf in Wolf in the Flock
goes only to that seat. The host's browser knows it, its screen never shows it.

## 9. Awards, progress, cosmetics

Every human gets exactly one award: the one where they stand out most against the others. Shown with a frozen pose of that villager.

| Award | For | Award | For |
| --- | --- | --- | --- |
| Sheep Thief | most animals taken from others, 3+ | Matador | most hits by Bato on others after your shout |
| Human Haystack | largest load delivered, 5+ | Butterfingers | most bundles dropped |
| Big Cheese | most wheels banked | Cheese Victim | hit by wheels, 2+ |
| The Diplomat | most handshakes and swaps | Slippery Handshake | shoved a partner within 5 s after a deal |
| Wet Socks | most falls into water, 2+ | Slipper Magnet | most slippers received |
| Wolf's Nightmare | most wolf hits | Good Neighbour | sheep returned to their owner |
| Loudest in the Valley | most shouts, 25+ | Wrong Fold | put sheep into a rival's fold by mistake |
| Master Builder | most hammer blows | Last Dancer | held on longest in the kolo |

**Family Book** (`game.storage`, one key, under 4 KB: version, family name, lifetime ★, years, wins, best generation, unlocked and worn items, award counts, seen hints, settings). Lifetime ★ are your **personal** deliveries, saves and hits, win or lose, so losers progress too.
Unlocks never change the rules. Two items per level:

| Level at ★ | Unlocks | Level at ★ | Unlocks |
| --- | --- | --- | --- |
| 40 | striped sash, sheep bow | 1,600 | embroidered waistcoat, sheep sunglasses |
| 150 | straw hat, "Ha!" bubble | 2,200 | bagpipe shout, silver slipper |
| 350 | curled moustache, flower collar | 3,000 | wolf-fur cap, ram ribbon |
| 650 | red cap, goose dance | 4,200 | cheese-wheel shield, moonwalk kolo |
| 1,100 | wooden clogs, big cow bell | 6,000 | golden crook, family crest editor (8 shapes, 6 colours) |

Finishing a year is worth at least 40★, so the first one always unlocks something. The Book is a painted family tree: every third finished year adds the next generation with the name and hat you wore. In the room, cosmetics travel as small item numbers and are checked against the list.
Best generation in One Village is shown next to the name in the lobby.

## 10. Build order and proof

1. **Core:** movement, carry, throw, shove, shout, sheep, folds, gates, bell, crest row, bots, Kuči with Spring and Summer.
2. **The year:** Autumn, Winter, Bato, wolves, bear, caravan, Moba, contests, blueprints, Feast, awards. Now Rival Households is complete.
3. **Modes:** Sheep Thieves, One Village, Wolf in the Flock. They reuse the same simulation with other rule data.
4. **Breadth:** Durmitor, Bjelasica, Family Book, wardrobe.

If time runs out, cut whole items from the end and remove them from every menu: hand cart, bell tower, swap, Good neighbour, Cheese Chase, Bjelasica, Wolf in the Flock. Never ship half a mode. Never cut Bato, the slipper, the storm or the bell.

| Proof (bots in Node, 300 years per setup) | Target |
| --- | --- |
| Win share per home, three equal bot houses | 26-41% |
| Winner was not leading after Autumn | 25-45% of years |
| ★ per house and year | 90-170 |
| Share of one source (sheep, cheese, hay) in all ★ | below 50% |
| Animals changing collars after Spring, Neighbour bots | 8 or more per year |
| Physical comedy events (shove, topple, wheel, ram, tug, slipper) with six villagers | 60 or more per year |
| Two real clients play a full Short Year, one leaves and returns, no uncaught error | pass |

**Known risks and the answer.** Too much at once for newcomers: one new verb per season, first-year rule, paw prints. Herding frustrates: gate pull, carrying always works as plan B. Leader gets bullied: shove immunity, kennel, stone wall. Stun chains: 1.5 s immunity and at most one big move hit per 3 s. Host advantage: rewind and tug rule. Phone speed: instancing and the item cap are part of the core step, not a later fix.
