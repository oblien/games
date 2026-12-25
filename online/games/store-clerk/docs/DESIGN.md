# Store Clerk: online design

Status: decided. Units are metres, seconds and dollars. "Clerk" means a player or a helper bot. "Crew" is the crew strength: humans + 0.5 per helper bot, minimum 2.
All numbers live in `src/data/*` so they can be tuned without touching rules. Section 10 says which numbers were tested and how.

## 0. The decision

| Concept | What makes people shout | Verdict |
| --- | --- | --- |
| A. Stations and recipes in a supermarket (pure co-op) | Clear orders, clean teamwork | Rejected as headline. Accidents have no owner, and the laughs stop once the crew gets good |
| B. Rival Stores (two teams, one street) | Instant rivalry, kidnapped customers | Kept as a mode. It needs four people to shine and beginners lose before they know the job |
| C. **"Who did this?"** One store, every mess has a name on it, and the Boss blames whoever is standing closest | Every accident becomes a story about a person. Works with 2 and with 8. The same rule powers co-op, versus and the traitor mode | **Picked** |

Kept from the original: the fixed isometric toy store, teal shelves on cream tiles, ink-black clerks with bright caps, GRAB / SHOVE / SLAP, wind-up throws, dragging and spin-throwing people, tug of war, rammed carts, toppling shelves, mop and spills, supply boxes, fights thrown out at the red EXIT mat, receipt HUD, comic words, rubber stamps, a busier day every day.

Changed on purpose:

| Original | Online version | Why |
| --- | --- | --- |
| Four buttons, GRAB tap throws, DROP places | GRAB tap places, GRAB hold throws | Two thumbs, no lost milk by accident |
| Cashiers are scenery | Tills need a clerk | Pins one person in place who has to shout for the others |
| Any supply box fills any shelf | Boxes are printed with one product | Makes wrong shelves possible, which is funny and fixable |
| Real rigid bodies (cannon-es) for 200 goods | Arcade rules: goods on a shelf are a number, and become an object only when somebody touches or topples them | Fits the 2 KB frame, runs in Node, is predictable |
| Training of ten steps with text cards | Playable Break Room, one hint at a time | Friends are waiting |

## 1. Pitch

**Run a supermarket with your friends, where every accident is announced over the loudspeaker and the Boss blames whoever is standing closest.**

Player fantasy: you are a hopeless but heroic clerk. You sprint through the aisles with a wheel of cheese over your head, save the day with a nine-metre throw, and get blamed for the jam.

The chain is called **Henrietta's** ("Everything, nearly always"). Its mascot is Henrietta the hen. The rival chain is **Foxley's**. The Boss is **Mr. Crumb**.

### The three house rules

1. **The Boss blames whoever is standing closest.** He does not know who did it. He sees a mess and points at the nearest clerk. Run, hide the mess, or shove a friend into his line of sight.
2. **Everything gets announced.** A bored loudspeaker voice names names: "Clean-up in aisle 4. Thank you, Sam."
3. **Falling over is customer service.** Shoppers who see a clerk slip, get flattened or fly past laugh and get patience back. A disaster always gives something back.

### Why it is better with friends

- The till pins one person, the big fridge needs two, the thief outruns anyone alone, and there are fewer mops than spills.
- The fastest way to do anything is to throw it to somebody. The second fastest is to throw somebody.
- Every helpful tool is also a way to ruin a friend's day: carts, boxes, wet floors, throws.

### What makes people laugh

Being blamed for a friend's mess. Mr. Crumb slipping on the jam. A clerk in an inflatable hen suit used as a bowling ball. A goat eating the receipts. The loudspeaker commenting dryly on all of it. The end-of-shift page **THE TRUTH**, which reveals who really did it.

### What makes them press the button again

- "$80 short of three stars" is printed on every receipt that misses.
- The next day is a new store with a new disaster, and the crew has just picked an upgrade for it.
- THE TRUTH shows an injustice that needs revenge.
- One tap: NEXT DAY, AGAIN or REVENGE. No menu in between.

## 2. How it plays

### 2.1 The loop

Every 5 to 15 seconds: see a job, grab something, carry or throw it, something goes wrong, shout, recover, cash rings.

Shoppers walk in with a visible list, take goods from shelves, queue at a till, pay and leave. Selling empties shelves, and empty shelves and long queues cost patience. Everything else (spills, thieves, fallen shelves, goats) makes that loop harder.

### 2.2 Verbs

| Verb | Button | Rule |
| --- | --- | --- |
| Walk | stick | 4.6 m/s. With a box x0.88, dragging a person x0.7, winding up x0.55, in the hen suit x0.9 |
| Pick up | GRAB, empty hands | Reach 1.15 m. One thing in the hands. Order: goods and boxes, mop, cart handle, big object, hop into a cart |
| Lift a person | GRAB held 0.25 s, nothing else in reach | Works on clerks, shoppers, thieves and animals. The delay prevents accidents in a crowded aisle |
| Put down | GRAB tap (under 0.2 s) | Smart: right shelf slot, then waiting shopper, colleague with empty hands, till belt, pallet, floor |
| Throw | GRAB hold, release | Wind-up 0.2 to 0.9 s. A ring shows the landing spot and snaps to a valid target within 1.3 m. Range: goods 3 to 9 m, box 2.5 to 6.5 m, person or animal 2 to 5 m. Spinning first adds up to 60% for people. Press SHOVE to cancel |
| Catch | automatic | Empty hands, thrown thing passes within 1.1 m, not knocked down. Breakables survive a catch |
| Shove | SHOVE | Lunge of 1.6 m, cooldown 0.7 s. An empty-handed person stumbles 0.6 s. A person who is carrying, dizzy or hit from behind at a run is knocked down 1.6 s. With a cart: launches it at 11 m/s |
| Slap | SLAP | Reach 1.3 m, cooldown 0.42 s. Knocks things out of hands. Three slaps in 1.3 s knock down. Also repairs jammed machines |
| Tug of war | GRAB on something held by a rival or a thief | Mash GRAB, 3 s at most, loser sits down |
| Apologise | hold GRAB next to a raging shopper | The clerk bows. 1.5 s alone, 0.4 s when two clerks bow together |
| Heave | walk into a fallen shelf | 3.0 s alone, 1.2 s with two, 0.7 s with three |
| Mop | carry a mop over the spill | 2.2 s, faster when moving. The floor stays wet for 5 s |
| Call | CALL | Tap: shouts what you are holding or standing at ("MILK!", "TILL 2!"). Hold: wheel with STOCK, TILL, MOP, THIEF, HIGH FIVE, DANCE. Works without voice chat |

Fair-play limits: a held clerk breaks free after 2.0 s, or 0.9 s when mashing. A clerk who is thrown flies for 0.6 s and lies for 0.8 s. After getting up you are immune to rivals for 0.9 s and to your own colleagues for 4 s. The worst case in one go is under 4 s.

### 2.3 Physical rules

These are small state machines, not a physics engine.

**Shelves** have a tip meter. They fall at 100, away from the last push, and it drains 35 per second.

| Push | Tip |
| --- | --- |
| Slap / shove / running shove | 12 / 35 / 55 |
| Flying melon / flying crate | 45 / 90 |
| Flying person | 110 |
| Cart ram | 40 + 14 per m/s above 4, maximum 160 |
| Falling neighbour within 2.1 m | 0.8 x the energy that felled it |

A shelf falls in 0.55 s, skids 0.7 m, flattens anyone in front and drops up to 6 of its goods as loose objects. A cart rammed at a run (160, 128, 102) therefore takes down three shelves in a row, one launched from standing takes two. A single shove never starts a chain.

**Spills** (radius 0.55 to 0.8 m, maximum 14): milk, egg and melon are slippery (running over them at more than 2.6 m/s means a fall within half a second), jam is sticky (x0.45 speed for 2 s), ketchup is slippery and leaves red footprints for 6 s. A box or cart parked on a spill hides it from Mr. Crumb.

**Throwing onto a shelf**: goods or a box that land within 1.3 m of their own shelf go in by themselves (SWISH, SLAM DUNK). A box that misses bursts into 5 loose goods, and each breakable has a 40% chance to break. Walking is safe, throwing is fast.

**Wrong shelf**: allowed. The button turns pink and reads PLACE HERE? The wrong goods block their slots until somebody takes them out, and each shopper who finds one loses 5 s of patience. After 6 s the loudspeaker names the culprit.

**Big objects** (fridge, piano, cake, statue) have two handles. Two carriers: 3.4 m/s along the average of both sticks. One carrier: drags at 1.2 m/s. A bump above 3 m/s tilts it, two tilts within 2 s drop it.

**Carts** hold 6 goods or 4 boxes, or one colleague and 2 goods. Pushed at 5.4 m/s they are faster than running but turn only 140 degrees per second. The rider can grab and throw while rolling. A crash above 4.6 m/s spills the load.

**Bumps**: two clerks meeting at more than 5 m/s closing speed both stumble 0.2 s, and a second stacked box falls off.

### 2.4 Shoppers and patience

- A list has 1, 2 or 3 products (45 / 40 / 15%). Patience starts at the day's value, give or take 20%. With a crew of 5 or more, half the lists get one extra.
- Patience drains only while waiting: at an empty shelf or in a queue. Walking and being scanned are free. Four faces show it: happy, bored, cross, steaming.
- A sale pays price x (1 + 0.5 x patience left). In Last Call everything pays x1.5.
- At zero patience the shopper storms out and leaves a **complaint slip**. Half of them rage first for up to 15 s, throwing goods, until somebody apologises. An apology restores 20 s and prevents the slip.
- Shoppers do not enter a store with long queues: with more than 0.8 x crew waiting the gap between arrivals is x1.6, above 1.25 x crew it is x3. A struggling crew gets fewer customers and less money, not a wall of failure.

### 2.5 The till

Standing at the till is enough: an item is scanned every 1.5 s. Tapping GRAB when the item crosses the red line (window +/-0.22 s, perfect +/-0.09 s) scans it in 0.75 s with a BEEP that climbs in pitch. Five perfect beeps in a row add a $5 tip. Beginners are useful at once, good cashiers are twice as fast, and there is always time to shout.

One in five shoppers forgets something: a bubble at the till shows it, the queue stops, and the cashier needs somebody to throw it over. A catch at the till goes straight onto the belt.

### 2.6 Mr. Crumb

1. Four seconds before a visit a tuba starts and the loudspeaker says "Mr. Crumb is on the floor. Look busy."
2. He walks a loop from the office for 28 s at 1.9 m/s. His view is a visible yellow wedge, 70 degrees, 7 m long. Shelves block it.
3. He objects to: a spill, a fallen shelf, three loose goods within 1.5 m, a fight, wrong goods on a shelf. He also objects to clerks who slap, shove, carry people, ride carts or dance in his view, and to clerks who stand still with empty hands for 3 s.
4. For a mess: he stops ("HARRUMPH", 0.4 s), then points for 1.3 s. A red dotted line runs from his finger to the **closest clerk within 6 m** and jumps live as people scatter. When it ends, the clerk on the line is blamed. Shoving during those 1.3 s is not an offence, because he is looking at the mess.
5. Being blamed costs $25 and puts you in the **Henrietta suit** for 20 s. If nobody is within 6 m the whole crew pays $40, so somebody taking the blame is a real sacrifice. A clerk caught in the act is blamed directly.
6. Each mess is blamed once per visit. The same clerk is not blamed again for 15 s.
7. Mr. Crumb cannot be grabbed or moved. He can slip. Then the crew pays $60, the closest clerk wears the suit for 40 s, and **every shopper in the store laughs back to full patience**. It is the best worst thing that can happen.

**The Henrietta suit** is an inflatable hen. In it you cannot hold boxes or big objects, but you cannot be knocked down either, you fly 1.5 x as far when thrown, bounce twice, and flatten what you hit. Shoppers within 4 m stop losing patience because they wave at you. Punishment turns into a new job.

### 2.7 What a shift asks of people

| You need each other for | You get in each other's way through |
| --- | --- |
| Tills: one stands, others deliver | One-metre gaps, bumps, dropped boxes |
| Big objects: two handles | Missed throws, wet floors, sticky shoes |
| Thieves (5.4 m/s against your 4.6): cut off, or throw something | Friendly fire is on |
| Van orders: several people fill one list | The blame line |
| Fallen shelves, raging shoppers: faster together | Carts used as taxis |
| The Hatch: goods and people must be thrown across | Two clerks doing the same job while the till is empty |

HIGH FIVE: two clerks who call it within 1.5 m of each other both run 10% faster for 8 s, once per 20 s.

### 2.8 Shift structure

| Time | Phase | What happens |
| --- | --- | --- |
| -7 s | Shift card | Camera flies over the store, day name, one line of news, three star prices, then 3-2-1 OPEN |
| 0:00 to 0:30 | Opening | Shoppers arrive 35% slower. Shelves start at 8 of 10 |
| from 0:15 | Trouble | Incidents from the day plan (3.3). Each is announced ahead as listed in 3.6 |
| middle | Mr. Crumb | One visit, two on Saturday |
| last 30 to 45 s | Rush | 2 + crew / 2 shoppers at once |
| last 20 s | **Last Call** | "The store closes in twenty seconds. Please panic." Music 12% faster, all sales x1.5 |
| 0:00 | Doors close | Shoppers already in a queue may still be scanned for 10 s |
| +15 s | Results | CCTV replay, receipt, THE TRUTH, awards |
| +15 s | Break Room | Pick an upgrade by standing on it, then the next day starts |

**Winning (co-op)**: cash decides one, two or three stars. **Failing**: too many complaint slips on the spike close the store at once. The limit is 5 slips for a crew of 2 or 3, 6 for 4 or 5, 7 for 6 to 8.

**Comebacks**

- Eight happy shoppers in a row tear up one slip.
- With one slip left the store goes into ALL HANDS for 12 s: everybody +15% speed, drums only. Once per shift.
- About a quarter of a shift's money arrives from Last Call on, so a bad start can still end well.
- Slapstick refills patience exactly when things go wrong.
- A closed store does not end the week: the crew picks TRY AGAIN with its upgrades kept, or MOVE ON.

## 3. Content

### 3.1 Modes

| Mode | Players | Length | Goal |
| --- | --- | --- | --- |
| **TEAM SHIFT** (default) | 1 to 8 | One day 2:30 to 3:30, a week is six days, about 23 min | Together: stars before slips |
| **RIVAL STORES** | 2 to 8 | Best of three days of 2:30 | Two teams, more cash wins the day |
| **CLERK OF THE MONTH** | 2 to 8 | 3:00 | Everyone for themselves: highest commission |
| **INSIDE JOB** | 4 to 8 people | 4:00 | One clerk works for Foxley's. Reach the target or fire the right person |

**TEAM SHIFT, alone**: two Regular helper bots join. Calls work as orders: the nearest free bot answers "ON IT!" within 0.6 s. The title screen shows PLAY WITH FRIENDS (`game.openRoom()`) next to START SHIFT.

**TEAM SHIFT, two players**: no bots. Two clerks are fully busy and rely on calls and throws. Host option HELPERS adds bots.

**RIVAL STORES**

- Henrietta's (pink) against Foxley's (blue), across a street. Team size 1 to 4, bots fill the smaller side.
- Shoppers appear in the street, think for 2 s with the logo of their choice in a bubble, then cross. Weight of a store = (0.35 + 0.13 x stars) x (1 if their first product is in stock, else 0.35) / (1 + 0.35 x queue length). Stars start at 3, +0.1 per happy shopper, -0.4 per complaint. Long queues push customers to the other side, so a leader never runs away.
- **Escort**: a shopper in the street can be carried through your door. They shrug ("OH WELL") and shop with you, with 30% less patience. Each shopper can be escorted once. Shoppers already inside a store break free twice as fast.
- **Raids**: walk into the rival store and shove shelves, swap goods, steal boxes. What you carry over your own doormat is yours. Defenders who throw a raider over their doormat ban him for 10 s: he climbs out of the bin behind his own store and drops what he stole.
- **The Inspector** replaces Mr. Crumb. He visits the richer store first (at 0:50), the other at 1:35, and fines the team of the **closest clerk**, whichever team that is, $60. Throw a rival onto your own mess and they pay.
- **The bus** drives through the street every 24 s, horn 2 s ahead, and sends anyone on the road 10 m down it. Never hurts, always announced.
- A truck drops 4 boxes and one big object (worth $60) in the middle of the street at 0:15, 0:55 and 1:35. A trickle of one box per 15 s keeps both stores alive.
- **Megaphone**: a team more than 20% behind after 1:00 finds one at its door, once per day. Whoever uses it draws every shopper in the street for 8 s.
- Upgrades between days: the losing team picks two, the winning team one.
- Within $20 at closing time: LAST CUSTOMER. One golden shopper enters the street, and the first team to get him through its till wins.
- With two players: 1 against 1, each with a helper bot that prefers the till.

**CLERK OF THE MONTH**

- One store, everybody competes for the same jobs. Commission goes to whoever finishes the job (table in 9.1). Stealing from hands, slapping and sniping are the game.
- Mr. Crumb comes three times (0:45, 1:30, 2:20). Being blamed costs $40 of your own money. Framing people is the main weapon.
- The leader wears a gold sash. Knocking the leader down drops $15 in coins for anyone, at most once every 4 s.
- Last place becomes the FAVOURITE after 1:00: Mr. Crumb ignores them and jobs pay 25% more.
- Big objects still need two people: both earn $40. Temporary alliances are announced over the loudspeaker.
- Last 30 s: everything pays double.
- The store still counts slips (limit 8). If it closes early the ranking freezes and the clerk who caused the most slips drops to last place, so nobody wins by burning the store down.
- With two players: one Regular helper bot, neutral, prefers the till. It is the best quick duel in the game.

**INSIDE JOB**

- The day plan of the chosen store, stretched to 4:00, with a cash target: the two-star price for crew minus moles, x1.3 for the longer shift. One clerk is the **mole**, two with 7 or 8 players. Only the mole's own screen says so.
- The mole gets three dirty jobs from: 4 goods on wrong shelves, 5 broken goods, a thief leaving within 4 m of you, 2 toppled shelves, somebody else blamed by Mr. Crumb, a mop carried out of the door, 3 colleagues slipping, a wrong item in a van order. Each finished job raises the target 8% and everybody hears "Head office has raised the target. Somebody is up to something."
- The loudspeaker says "somebody" instead of names. Mr. Crumb still blames the closest clerk, which proves nothing.
- **Firing**: carry the suspect onto the red EXIT mat while a second clerk holds GRAB on the big FIRE button for 1.5 s. The stamp reads **"MAJA WAS THE MOLE"** or **"MAJA WAS JUST BAD AT THIS"**. A wrong firing costs $150. Two firings per round, three with 7 or 8 players.
- Nobody is eliminated. A fired clerk plays on in the hen suit: 20 s if innocent, the rest of the round if guilty, and then works for the crew.
- The crew wins by reaching the target or firing every mole. THE TRUTH prints the mole's whole timeline.

### 3.2 Stores

One character is one metre. Columns run along +x, rows along +z, and the camera looks from the bottom right, so the top left corner is farthest away. All eight layouts were checked by script: every shelf, till and spawn is reachable, and every queue has at least five free cells. Copy the `map:` blocks unchanged into `src/data/maps.js`.

`#` wall (top and left walls tall, bottom and right walls a low kerb), `.` floor, `1`-`8` shelf by product, `T` till, `t` clerk spot, `q` head of the queue, `E` door and EXIT mat, `D` delivery door, `B` office door, `P` pallet, `K` stock floor, `M` mop, `C` cart, `F` freezer, `V` melon bin, `Y` display pyramid, `H` hatch counter, `X` timed door, `~` ice, `w` shop window, `=` street, `o` spawn (two clerks per cell when needed).

**Corner Shop** (Monday). Small and forgiving. Product 1 milk, 2 cereal, 3 jam, 4 toilet paper, 5 soda, V melon. Coral street corner, morning light.

```map:corner-shop
##D##########B####
#PPKK#...........#
#PPKK#.1111.2222.#
#KKKK............#
#KKKK............#
#M.###.3333.4444.#
#................#
#.t..............#
#TTTq............#
E......5555..VV..#
E............VV.M#
#.t....oooo......#
#TTTq.........CCC#
##################
```

**Big Box** (Tuesday). The original floor plan, grown up. Three tills, two-metre aisles on the left that invite shelf dominoes. 1 milk, 2 cereal, 3 eggs, 4 jam, 5 soda, 6 toilet paper, 7 cheese, 8 chips, Y ketchup pyramids. Sun-yellow retail park.

```map:big-box
###D###########B##########
#PPPKK#.FFFF...FFFF......#
#PPPKK#..................#
#KKKKK...1..2..3...4..VV.#
#KKKKK...1..2..3...4..VV.#
#KKKKK...1..2..3...4.....#
###.##...1..2..3...4.....#
#M.......................#
#.t......................#
#TTTq....................#
#........5..6..7...8..YY.#
E........5..6..7...8..YY.#
E........5..6..7...8.....#
#.t......5..6..7...8....M#
#TTTq....................#
#.........oooooooo.......#
#.t..................CCCC#
#TTTq.....YY.............#
#.........YY.............#
##########################
```

**The Hatch** (Wednesday). The stockroom is walled off. Goods and people go over the waist-high counter by throwing. The door X opens for 5 s every 16 s with a light above it. 1 milk, 2 eggs, 3 cereal, 4 soda, 5 cheese, 6 toilet paper. Mint-green arcade.

```map:the-hatch
##D####D########B#####
#PPKKKPPK#...........#
#PPKKKPPK#.1111.2222.#
#KKKKKKKK#...........#
#KKKKKKKKH...........#
#KKKKKKKKH.3333.4444.#
#KMKKKKKKH...........#
###HHHH#X#...........#
#..........5555.6666.#
#.t..................#
#TTTq..............VV#
E.......YY.........VV#
E.t.....YY..oooo....M#
#TTTq................#
#.............CCC....#
######################
```

**Deep Freeze** (Thursday). An ice rink runs through the middle: acceleration on ice is 1.6 instead of 16, boxes slide 8 m like curling stones. F holds fish, which jumps out of your hands after 3 s. 1 milk, 2 soda, 3 jam, 4 cereal, 5 eggs, 6 toilet paper. Ice-blue warehouse, breath clouds.

```map:deep-freeze
##D###########B#######
#PPKK#.FFFFFFFF......#
#PPKK#...............#
#KKKK..~~~~~~~~..1...#
#KKKK..~~~~~~~~..1...#
#M.....~~2222~~..1...#
####...~~~~~~~~..1...#
#......~~~~~~~~......#
#.t....~~3333~~..4...#
#TTTq..~~~~~~~~..4...#
E......~~~~~~~~..4...#
E.t....~~5555~~..4...#
#TTTq..~~~~~~~~......#
#...........oooo..VV.#
#.CCC...6666......VVM#
######################
```

**The Ferry** (Friday). Shelves are bolted down, everything else moves. The deck tilts along x in a 14 s swell. A big wave (at 0:40, 1:25, 2:05, 2:45, horn 3 s ahead) slides loose goods and carts across the store and floors anyone who is not holding a shelf with GRAB. 1 cereal, 2 soda, 3 milk, 4 cheese, 5 toilet paper, 6 jam. Teal sea with toy waves.

```map:the-ferry
####D##########B########
#PPKKK#...............M#
#PPKKK#.1111.2222.3333.#
#KKKKK.................#
#KKKKK.................#
#M.....................#
#.t.....4444..5555.....#
#TTTq..................#
E......................#
E.t.....6666..VV.YY....#
#TTTq.........VV.YY.CC.#
#.......oooo........CC.#
#......................#
########################
```

**Night Shift** (Saturday). A petrol-station shop at midnight. Power cuts at 0:45 and 2:10 for 20 s, or until somebody holds GRAB for 2 s at the fuse box beside the office. Clerks have cap lamps. Raccoons instead of goats. Two-metre aisles, so everything domino-falls. 1 soda, 2 chips, 3 milk, 4 cereal, 5 cheese, 6 toilet paper, F fish. Navy night, neon sign.

```map:night-shift
###D#########B######
#PPKK#.FFFF.......M#
#PPKK#.............#
#KKKK...1..2..3....#
#KKKK...1..2..3..VV#
###.#...1..2..3..VV#
#M......1..2..3....#
#.t................#
#TTTq..............#
#.......4..5..6....#
E.......4..5..6....#
E.......4..5..6....#
#.t.....4..5..6..YY#
#TTTq............YY#
#......oooo...CCC..#
####################
```

**Main Street** (Rival Stores). Mirrored stores, a street with a bus between them. 1 milk, 2 cereal, 3 eggs, 4 soda, 5 toilet paper.

```map:main-street
##D###########========###########D##
#PPKK.1111...w========w...1111.KKPP#
#PPKK........w========w........KKPP#
#KKKK..2222..w========w..2222..KKKK#
#KKKK......t.w========w.t......KKKK#
#........qTTTw========wTTTq........#
#............E========E............#
#.3333.......E========E.......3333.#
#..........t.w========w.t..........#
#........qTTTw========wTTTq........#
#.4444.......w========w.......4444.#
#............w========w............#
#.5555.oooo..w========w..oooo.5555.#
#............w========w............#
#M.CC.......Mw========wM.......CC.M#
##############========##############
```

**Twin Mall** (Rival Stores). Both teams share one stockroom and the only two mops. No bus. The shared pallets refill every 16 s instead of 10, so every box is an argument. Shoppers arrive through the mall entrance at the bottom. 1 milk, 2 jam, 3 cereal, 4 cheese, 5 soda.

```map:twin-mall
###############D##D###############
#............HPPKKPPH............#
#.1111.2222..HPPKKPPH..2222.1111.#
#.............KKKKKK.............#
#.............KKKKKK.............#
#.3333.......HKKKKKKH.......3333.#
#............HKKMMKKH............#
#.....4444...########...4444.....#
#................................#
#.........t..w======w..t.........#
#.......qTTT.w======w.TTTq.......#
#............E======E............#
#.5555.......E======E.......5555.#
#.........t..w======w..t.........#
#.......qTTT.w======w.TTTq.......#
#.oooo..CC...w======w...CC..oooo.#
##############======##############
```

**Break Room** (lobby and upgrade room). A playground: apron rack `A`, time clock `K`, bin to score in `U`, boxes `P`, one shelf to topple, carts `C`, television with the last CCTV replay `J`, door to the shift `E`.

```room:break-room
##############
#AAAA..KK..U.#
#............#
#.PP..oooo...#
#.PP..oooo.CC#
#............E
#..1111......E
#........J...#
##############
```

Clerk of the Month uses Corner Shop (2 to 4 players), Big Box (5 to 8) or Night Shift. Inside Job uses Big Box, The Hatch or Night Shift. The host can choose any store for any mode. Nothing is locked.

### 3.3 The week

Times are seconds after opening. Star prices are for a crew of 4. Multiply by the crew factor.

| Day | Store | Length | Patience | Plan | Stars 1 / 2 / 3 |
| --- | --- | --- | --- | --- | --- |
| MON Opening day | Corner Shop | 150 | 42 | 50 thief, 70 Mr. Crumb, 105 rush | 1400 / 1800 / 2250 |
| TUE Delivery day | Big Box | 180 | 40 | 20 truck + fridge, 55 fight, 80 Mr. Crumb, 110 goat, 130 thief, 150 rush | 1400 / 1900 / 2350 |
| WED Over the counter | The Hatch | 180 | 40 | 15 truck, 50 two thieves, 75 Mr. Crumb, 100 truck + piano, 105 flash sale (a rush in which everyone wants the same product), 150 rush | 1500 / 2000 / 2500 |
| THU Cold snap | Deep Freeze | 180 | 38 | 25 freezer leaks, 40 thief, 60 cake, 85 fight, 95 Mr. Crumb, 120 goat on ice, 145 rush | 1400 / 1850 / 2300 |
| FRI High seas | The Ferry | 180 | 36 | 15 truck, 30 coach party, 50 thief, 70 fight, 95 Mr. Crumb, 110 thief, 130 cake, 150 rush, four big waves | 1600 / 2100 / 2550 |
| SAT The Grand Sale | Night Shift | 210 | 34 | 30 raccoons, 60 rush, 70 truck + statue of Mr. Crumb, 90 Mr. Crumb with a torch, 100 thief, 120 raccoons, 140 fight, 160 Mr. Crumb, 165 grand sale rush | 1400 / 2000 / 2550 |

Scaling by crew. The rule behind it: **big crews get more shared jobs, not more shoppers.**

| Crew | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Shoppers per minute (before day factor) | 9 | 13 | 17 | 17 | 20 | 22 | 24 |
| Shoppers in the store, maximum | 9 | 10 | 11 | 12 | 14 | 15 | 16 |
| Van order every | 80 s | 50 s | 50 s | 34 s | 34 s | 25 s | 25 s |
| Thieves per thief event | 1 | 1 | 2 | 2 | 2 | 3 | 3 |
| Fights / animals per event | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 2 / 2 | 2 / 2 | 2 / 2 |
| Big objects per event | 1 | 1 | 1 | 2 | 2 | 2 | 2 |
| Boxes per truck | 3 | 4 | 4 | 5 | 5 | 6 | 6 |
| Star price factor | 0.48 | 0.75 | 1 | 1.2 | 1.4 | 1.55 | 1.75 |

Day factor on arrivals: Mon 1.35, Tue 1.0, Wed 1.1, Thu 0.95, Fri 1.05, Sat 0.9. Van orders start at 25 s from Tuesday on. On Monday they start at 40 s and only for a crew of 4 or more. No van order in the last 40 s. Spills and fallen shelves come from what people do. If nothing was spilled for 45 s a shopper drops a jar, and if no shelf fell for 80 s a shopper's cart bumps one. On Saturday a second raccoon joins each raid from a crew of 4.

After Saturday the week is rated by stars out of 18: Trainee (0 to 5), Clerk (6 to 9), Supervisor (10 to 13), Manager (14 to 16), Legend of Retail (17 to 18). Any single day can be played on its own.

### 3.4 Goods

Ten units fill a shelf, shown as two rows of five chunky goods. A box holds five. A pallet stack holds three boxes and drops a new one every 10 s.

| Goods | Price | Mass | Breaks | What it does when thrown |
| --- | --- | --- | --- | --- |
| Milk | 12 | 0.6 | yes | White, slippery |
| Cereal | 15 | 0.4 | no | Safe and light, rattles |
| Eggs | 14 | 0.4 | yes | Yellow, slippery. Hits a face: egg mask for 3 s |
| Jam | 10 | 0.4 | yes | Pink, sticky |
| Soda | 8 | 0.35 | no | Bounces twice, then takes off like a rocket for 1.5 s in a random direction |
| Toilet paper | 18 | 0.2 | no | Unrolls a paper trail, only makes people flinch |
| Cheese | 16 | 0.8 | no | A wheel: rolls up to 9 m. Goats and the goose follow it |
| Chips | 9 | 0.15 | no | BOP. Flies far |
| Melon | 20 | 1.6 | yes | Heavy. Rolls, bowls people over, then bursts |
| Fish | 22 | 0.7 | no | Jumps out of the hands after 3 s. Made for passing |

Knockdown power is 0.55 + 0.3 x mass, as in the original. Anything under 0.3 only makes people flinch.

### 3.5 Shoppers

| Type | Look | Speed | List | Patience | Special | Share Mon / Tue / Wed / Thu / Fri / Sat |
| --- | --- | --- | --- | --- | --- | --- |
| Regular | sky beanie or yellow visor | 3.5 | 1 to 3 | x1 | none | 80 / 60 / 50 / 45 / 40 / 35 |
| Hurry | pink headband with bow | 4.0 | 1 | x0.55 | tips double, shoves through queues | 10 / 15 / 20 / 20 / 25 / 30 |
| Clumsy | white bun, curlers | 3.0 | 2 | x1.25 | drops goods (8% per second while carrying) | 10 / 15 / 15 / 20 / 20 / 15 |
| Big shopper | tall hat, own cart | 2.8 | 4 to 5 | x1.4 | the cart blocks aisles | 0 / 10 / 10 / 10 / 10 / 10 |
| Critic | gold hat, notepad, gold ring | 3.2 | 2 | x0.75 | triple tip when happy, two slips when not | 0 / 0 / 5 / 5 / 5 / 10 |

### 3.6 Incidents

| Incident | Telegraph | What to do | Success | Failure |
| --- | --- | --- | --- | --- |
| Spill | splat, wobbling icon | Mop | +8 | People slip |
| Fallen shelf | creak for 0.4 s | Heave, more hands are faster | +5 | Nothing sold from it, aisle blocked |
| Help request | "EXCUSE ME!" and a product bubble after 2.4 s at an empty shelf | Restock it, or hand or throw them the product | +10 and full patience | Patience runs out |
| Thief | tiptoe walk, sack, giggle, then runs for the door at 5.4 m/s, 13 s in all | Shove, grab, or hit with anything | +25, goods back | -30 |
| Fight | red dust cloud, "FIGHT!" | Carry or throw both onto the EXIT mat within 45 s | +15 each | One slip |
| Goat | hoofbeats and a bell | It eats one good every 1.5 s and butts anyone in front. Grab it from behind. It wriggles free after 3.5 s, so pass it on, out of the door | +25 | Empty shelves |
| Raccoon | bin lid clatter | As the goat, but it carries one item and flees | +25 | Goods lost |
| Raging shopper | steam whistle | Apologise together, or hand over what they wanted | Slip prevented | One slip |
| Truck | horn | Carry boxes to shelves or pallets within 40 s | +5 per box | No pay, boxes in the way |
| Big object | beeping forklift | Two carriers to the painted outline within 45 s | +30 | It stays in the way |
| Cake | oven bell | Two carriers from the freezer wall to the van within 45 s | +150 | Cream on every face within 3 m |
| Van order | phone rings, the van shows 5 goods | Bring or throw all five into the van within 50 s | +120 | +10 per correct item |
| Freezer leak | hiss | Hold GRAB: 3 s alone, 1.2 s with two | +15 | A new puddle every 6 s |

### 3.7 Aprons (loadouts)

Everybody can do everything. The apron makes you good at one thing. Duplicates are allowed. Change it at the rack in the Break Room.

| Apron | Plus | Minus |
| --- | --- | --- |
| STOCKER | Carries two boxes | Walks 6% slower |
| CASHIER | Automatic scan every 1.1 s, perfect window +/-0.13 s | Throws 15% shorter |
| RUNNER | Walks 12% faster | Stays down 0.4 s longer |
| BOUNCER | Carries people at full speed, reach for people 1.6 m, shove +25% | Catch radius 0.7 m |
| JANITOR | Mops in 1.2 s, never slips on wet floor | Heaves shelves 30% slower |
| PITCHER | Throws 30% farther, thrown boxes never break their goods | 8% slower while carrying |
| CHARMER | Shoppers within 3.5 m lose patience 40% slower, apologises in 0.7 s | Shove -25% |
| HANDY | Heaves a shelf alone in 1.2 s, repairs twice as fast | Mops 30% slower |

### 3.8 Upgrades

Between days three upgrades stand on mats in the Break Room. **Vote with your feet**: after 15 s the mat with the most clerks on it wins. Shoving is allowed. A tie goes to the mat that was occupied longest. A three-star day gives a second pick. Upgrades last for the week. Every one has a side effect people will talk about.

| Upgrade | Effect | Side effect |
| --- | --- | --- |
| Squeaky Sneakers | Everyone +8% speed | Every step squeaks, raiders are audible |
| Turbo Belt | Scanning 25% faster | Two misses in a row shoot the goods off the belt |
| Self-Checkout | A kiosk serves lists of 1 or 2 in 7 s | Jams after five shoppers until slapped |
| Jumbo Boxes | Boxes fill 7 | Throws of boxes 20% shorter |
| Bolted Shelves | Shelves fall at 170 | Falling clerks bounce off them |
| Third Mop | One more mop, 30% wider path | More wet floor |
| Trampoline | A mat at the stock door launches people and goods 7 m towards the tills | Also shoppers |
| Guard Goose | Stops one thief or animal every 20 s | Bites clerks who carry fish or cereal |
| Loyalty Cards | Happy shoppers pay 12% more | None, everybody hates how good it is |
| Free Samples | Patience drains 35% slower within 3 m of the stand | Needs a refill with any product every 30 s |
| Coffee Machine | A mug every 20 s: +25% speed for 8 s | A second mug too early: JITTERS, +50% speed and no standing still for 6 s |
| Cart Engines | Carts reach 7.4 m/s | Every ram fells a shelf |
| Grippy Soles | 60% fewer slips | Jam sticks twice as long |
| Security Gate | Thieves slowed to half speed for 2.5 s at the door | Goes off for clerks too |
| Walkie-Talkies | Jobs appear 3 s earlier | The loudspeaker comments twice as often |
| Golf Clubs | Mr. Crumb skips the next visit | The one after that costs $40 |
| Insurance | The first fallen shelf each shift pays $60 | People will try |
| Bigger Pallets | Stacks of 4, refilled every 6 s | None |

Rival Stores uses all except Golf Clubs and Insurance, plus: Billboard (weight +20%), CCTV (raiders outlined, ban 15 s), Slippery Doormat (raiders slide in, 25% fall), Cardboard Manager (the Inspector blames it once per day).

## 4. Bots

Bots press the same inputs as people and see only what is on screen for a clerk: jobs on the list, people and goods within 12 m with a clear view.

| | Trainee | Regular | Veteran |
| --- | --- | --- | --- |
| Pause between jobs | 2.2 s | 1.3 s | 0.6 s |
| Reaction to a new event | 0.9 s | 0.5 s | 0.3 s |
| Scan interval | 1.45 s | 1.15 s | 0.85 s |
| Chance to bungle a job | 15% | 8% | 3% |
| Throws instead of walking | 10% | 30% | 55% |
| Throw error at full range | 1.6 m | 0.9 m | 0.4 m |

**Choosing a job**: score = urgency x value / (travel + work time), minus 60% when a clerk is already on it, plus 80% when a player calls for it. Decision every 0.5 s, and a bot sticks to a job for at least 2 s.

**Readable mistakes**, always shown before they matter: scratches its head at the wrong shelf (0.8 s) and then uses it, looks back over its shoulder and walks into a shelf, sneezes and drops a box, waves at a shopper while its queue grows, slips on its own wet floor. Bots say one icon and one word: ON IT!, OOPS, HELP, MILK?

**Manners**: helper bots never shove, slap or grab clerks, always try to catch, hand you what you called for, step aside after 0.4 s in a narrow aisle, and scatter from the blame line 0.5 s late, so they are blamed about as often as people.

**Rival bots**: at most one raids at a time, for 12 s at most, wearing a bandit mask, tiptoeing and giggling. They escort a street shopper when their queue is empty.

**Who gets which**: helpers are Regular. The host can choose Trainee or Veteran. Bots are called Beep, Bop, Bib and Bup and wear a grey cap with a light on it.

## 5. The first 60 seconds on a phone

| Time | Screen | What the player does | What it teaches |
| --- | --- | --- | --- |
| 0 to 3 s | A receipt prints out of a till, its length is the loading bar | nothing | Tone |
| 3 s | Break Room. Friends are already throwing boxes at each other. Your clerk pops out of a cardboard box, confetti. Loudspeaker: "Please welcome our new clerk, Ana." | Look | You are the one with the pointer and ring |
| 5 s | A ghost thumb circles on the left. No other button is visible | Drags, walks | Move |
| 8 s | A box next to you hops. The yellow GRAB button pops in | Taps, holds the box | Grab |
| 12 s | The bin U lights up, a ghost ring lands in it. The button reads HOLD TO THROW | Holds, lets go, scores or hits a friend | Throw |
| 17 s | Whoever is closest gets a small arrow. The pink SHOVE button pops in | Shoves a friend, who drops everything | Shove |
| 22 s | Large button CLOCK IN | Taps it, the clerk punches a card | Ready |
| 28 s | All in, or the host starts: the door opens, everyone tumbles out. Shift card with three pictures: box to shelf, shopper to till, mop to spill | Watches | The job |
| 35 s | 3, 2, 1, OPEN. A dotted line on the floor leads from you to a milk box, its shelf blinks. One line: "Milk is running low" | Carries it over, taps | Restock |
| 45 s | "+$" and SWISH. The line moves to till 1, where a queue is forming | Stands there. BEEP. BEEP. | Till |
| 52 s | A clumsy shopper drops a jar right beside you. SLAP and CALL appear | Slips in it | Mess |
| 56 s | Three waiting shoppers laugh, their faces turn green | Laughs | Falling over helps |
| 60 s | "Clean-up in aisle 1. Thank you, Ana." | Shouts at the phone | The joke of the game |

Rules for hints: one at a time, five words at most, in the world and not in a dialog, gone once done, remembered in `profile.seen`. The dotted line helps until three jobs are finished and returns after 15 s of doing nothing. Somebody who joins a running shift skips the Break Room, falls out of a delivery box at the stock door and gets the same hints there.

## 6. Screens and controls

### 6.1 Controls

| Action | Keyboard and mouse | Gamepad | Touch |
| --- | --- | --- | --- |
| Walk | WASD or arrows | left stick | drag anywhere on the left half, floating stick |
| GRAB, place, throw | J, Space or left button. While winding up the clerk turns to the cursor | A | yellow, 88 px, bottom right. Slide while holding to aim |
| SHOVE | K, Shift or right button | X | pink, 68 px, left of GRAB |
| SLAP | L or F | B | blue, 64 px, above GRAB |
| CALL | E, hold for the wheel, or 1 to 6 | Y | white, 52 px, above SHOVE. Slide to choose |
| Drop on the floor | G | right shoulder | not needed |

The button labels follow the situation: GRAB, PLACE, PLACE HERE?, GIVE, THROW, SCAN, SORRY!, HEAVE, HOLD ON. Setting SWAP SIDES mirrors the layout. Every press is felt locally at once: the clerk reaches, lunges or swings before the host answers.

### 6.2 Camera frame

Isometric and orthographic, never rotates. Visible height: desktop 13 m, phone landscape 10.5 m, phone portrait 20 m (9 m wide). It follows the player with 1.2 m of look-ahead and stops at the edges of the store. Portrait and landscape are both fully supported, and the original's "turn your phone" card is gone. Off-screen thieves, calls and Mr. Crumb get an arrow at the screen edge.

### 6.3 Lobby (Break Room, playable behind the panel)

```
DESKTOP                                                     PHONE PORTRAIT
+----------------------------------------------------+      +----------------------+
| (ONVO bar)                                         |      | (ONVO bar)           |
| STORE CLERK            [TEAM][RIVAL][MONTH][INSIDE]|      | [TEAM][RIVAL][MO][IN]|
|                        store: < MON Corner Shop >  |      | < MON Corner Shop >  |
|                        stars * * -   best 2        |      |                      |
|   ( the Break Room, everybody runs about )         |      |  ( Break Room )      |
|                                                    |      |                      |
| CREW  Ana ok  Sam ok  Leo ..  +Beep (bot)          |      | Ana ok Sam ok Leo .. |
| [LOCKER]  [INVITE]              [ CLOCK IN ]       |      | [LOCKER] [INVITE]    |
|                         host: [ OPEN THE STORE ]   |      | [    CLOCK IN      ] |
+----------------------------------------------------+      +----------------------+
```

Only the host changes mode, store, HELPERS, FRIENDLY FIRE (full or light) and PACE (normal or calm: 30% more patience, no closing, two stars at most). Everybody else sees the choice live. The store opens when all are clocked in, or 10 s after the host presses OPEN. LOCKER holds apron, hat, pattern and emotes.

### 6.4 Shift

```
DESKTOP
+--------------------------------------------------------------------------------+
| (ONVO bar)                                                                     |
| JOBS ------------      TUE  1:24    $1,240                  COMPLAINTS         |
| ! THIEF aisle 3 0:09   [====1*=====|===2*======3*===]       [x][x][ ][ ][ ][ ] |
| o VAN milk milk jam        "Clean-up in aisle 4. Thank you, SAM."              |
| o MILK empty  (Leo)                                                            |
| o SPILL aisle 4                    ( the store )                               |
|                                                                                |
| [WASD] walk  [J] GRAB  [K] SHOVE  [L] SLAP  [E] CALL                           |
+--------------------------------------------------------------------------------+

PHONE LANDSCAPE                                          PHONE PORTRAIT
+--------------------------------------------------+     +----------------------+
| (ONVO bar)                                       |     | (ONVO bar)           |
| !THIEF 0:09  TUE 1:24 $1,240 [=1*=|=2*=3*] xx... |     | TUE 1:24 $1,240 xx.. |
| oVAN 2/5     "Thank you, SAM."                   |     | [==1*===|=2*===3*==] |
|                                                  |     | "Thank you, SAM."    |
|                 ( the store )                    |     | !THIEF 0:09  oVAN 2/5|
|                                            (SLAP)|     |                      |
|    ( stick )                     (CALL)          |     |    ( the store )     |
|                                  (SHOVE)  (GRAB) |     |        (CALL) (SLAP) |
+--------------------------------------------------+     | (stick)(SHOVE)(GRAB) |
                                                         +----------------------+
```

- **Jobs**: the original receipt. At most 4 on desktop, 2 on phones, the rest as counted chips. The badge shows who is on it. Tapping a job claims it and draws the dotted line.
- **Cash tape**: always answers "how are we doing". The three star prices are ticks on it.
- **Complaint spike**: each slip slams onto a nail. The last free place pulses.
- Rival Stores replaces the tape with a tug-of-war bar, pink against blue, with day points. Clerk of the Month shows the three leaders and your own rank. The mole sees a small black card with the dirty jobs, readable only when held.

### 6.5 Results, upgrade vote, spectating

```
RESULTS (15 s, three beats)                                UPGRADE VOTE (15 s, Break Room)
1  CCTV REPLAY "CAM 3": the wildest 6 s, grey, scan lines  +--------------------------------+
2  +------------------------------+                        | PICK ONE. SHOVING ALLOWED. 0:09|
   | HENRIETTA'S   TUE Big Box    |                        |  [GOOSE]   [COFFEE]  [BOLTS]   |
   | Shoppers served      46      |                        |   Ana Sam    Leo        -      |
   | Van orders            4      |                        |   (stand on a mat)             |
   | Tips             $310        |                        +--------------------------------+
   | TOTAL          $1,840        |
   | * *  $60 short of 3 stars    |                        SPECTATE (mole mode, late joiners)
   +------------------------------+                        +--------------------------------+
3  THE TRUTH                                               | YOU ARE THE GOOSE              |
   Jam, aisle 3: blamed SAM. It was ANA.                   | honk and shove until the next  |
   Thief: walked past LEO.                                 | round, 1:12                    |
   [award sticker for every player, clerk poses]           +--------------------------------+
   [NEXT DAY] [AGAIN] [CHANGE]  Ana ok  Sam ok  Leo ..
```

NEXT DAY starts as soon as everybody has pressed it, or after 15 s. The CCTV replay reuses frames that every client already received: each keeps the last 8 s, and the host marks the window with the highest chaos score (knockdown 2, clerk thrown 4, shelf 4, each domino +6, thief hit by a flying clerk 8, Mr. Crumb slips 15).

## 7. Look, sound and feel

### 7.1 Art direction: a toy supermarket under glass

- **Camera**: orthographic, azimuth 45 degrees, elevation raised from the original's 38 to 45 degrees. Shelves lowered from 1.65 to 1.35 m with two tiers instead of three. Together this hides 1.35 m of floor behind a shelf instead of 2.1 m. Anyone behind one shows as a silhouette in their own colour.
- **One rule for reading people: ink is staff, pastel is shoppers.** Clerks have the original ink body (#1B1A22) plus big white eyes with brows, and cap, apron, gloves and shoes in their own colour. Shoppers have pastel bodies (peach #FFB59E, lilac #C9B6FF, mint #A8E6CF, butter #FFE08A, pale sky #A9DDF5) and the hats of the original.
- **Mr. Crumb**: 1.7 m, plum suit (#5A3A8C), huge moustache, tiny legs, clipboard. Nothing else in the game is plum. **Thief**: charcoal hoodie, striped scarf, sack. **Goat**: white, chewing. **Hen suit**: inflatable, pink and white, 1.5 x clerk size, squeaks.
- **Clerk colours** with a badge shape for colour-blind players: lime #B8FF2E circle, berry #FF4F9A heart, sky #4FC3FF square, sun #FFC83D star, orange #FF8A3D triangle, violet #9B6BFF moon, mint #35E0B0 diamond, white #FFFFFF bolt. In Rival Stores apron and gloves take the team colour, and the cap keeps your own.
- **Store palette**: teal #1FA7A0 and dark teal #127A76 shelving, cream #FFF4DE tiles, sun-yellow price tags, ink outlines on signs. Each store has one backdrop colour: coral #FF6F5E, sun #FFC83D, mint #8FE3C4, ice #BFE9FF, sea #1C8C94, night #1D1B3A.
- **Diorama**: the store sits on a rounded slab with pavement, a lamp post, a tree, the parked van and small life around it (pigeons, a passing bike). The back walls carry posters of Henrietta. Front walls are kerbs, so nothing covers the view.
- **Light**: warm key from the upper left (#FFF0DA), cool fill, baked ambient occlusion in the static store, soft moving shadows for people, carts and loose goods only. Night Shift: moonlight, neon spill, cap-lamp cones, emissive freezers.
- **Materials**: satin toy plastic, rounded edges everywhere, no textures with fine detail. Labels are large shapes, never real brands.
- **Fonts**: Bagel Fat One for words and numbers that shout, Fredoka for everything else. Both come with the captured game. Record source and licence in `art/CREDITS.md`.

### 7.2 Animation

Keep the original idea: every limb has a target pose and a spring carries it there, so motion overshoots like a soft toy. It runs on each client from position, speed and state, and costs no traffic. New poses: strain with a box, two-hand carry with a colleague, bow, high five, point, slip in three stages (surprise, both feet in the air, flat), stunned with stars, dance, cheer, scan. Faces: calm, strain, panic, stunned, proud, shouting. Eyes look at whatever is thrown nearby. Shoppers lean out of the queue when they get impatient.

### 7.3 Performance targets (mid-range phone)

At most 120 draw calls, 200k triangles, one 1024 shadow map (2048 on desktop), pixel ratio up to 1.5. Goods and people parts are instanced. The static store is merged per material. Particles: 200. On slow frames reduce, in this order: pixel ratio, shadow resolution, particles, moving backdrop. Never the simulation.

### 7.4 Sound

The 18 original sounds stay (thud, clatter, splat, grab, shove, crash, stamp, register, alert, coin, bonk, slip, beep, slap, yoink, struggle, whoosh and the music loop).

New effects: loudspeaker chime (three notes) and **loudspeaker voice** (synthesised babble: band-passed 400 to 3000 Hz, 9 syllables per second, falling pitch, short hall. The text is shown as a ticker), tuba steps, HARRUMPH, pointing sting, suit squeak and inflate, goat bleat and bell, goose honk, raccoon chitter, raging steam, laughter in three sizes, shelf creak, domino run, belt motor, perfect beep scale (8 pitches), van horn, bus, big wave, freezer hiss, power down and up, forklift beeps, box burst, pop when a sticker lands, till tape, crowd "aww", high five.

| Music | Tempo | Sound | Used |
| --- | --- | --- | --- |
| Break Room | 96 | lazy bossa, nylon guitar, brushes | Lobby |
| Open All Hours (original loop as the base) | 112 | bass, claps, organ. Layer 2 brass when two incidents run. Layer 3 double drums in Last Call | Shift |
| Here Comes Mr. Crumb | 84 | tuba, clarinet. The shift music drops behind a low-pass filter | Boss visit |
| Midnight Snack | 104 | synth bass, vibraphone | Night Shift |
| High Noon Discount | 126 | surf guitar, galloping toms | Rival Stores |
| Till Roll | 100 | rhythm of register hits, ends on a chord per star | Results |

### 7.5 Juice

Freezes are visual only and only for people involved. The simulation never stops.

| Event | Freeze | Camera | World | Words and HUD | Sound |
| --- | --- | --- | --- | --- | --- |
| Pick up | 0 | 0 | object hops to the hands, squash 12% | button label flips | grab |
| Place right | 0 | 0 | goods settle one by one | PLACED! | soft pop per unit |
| SWISH / SLAM DUNK | 40 ms | punch 3% | ring, stars | SWISH! | coin, crowd "ooh" |
| Catch | 50 ms | 0 | hand flash, dust | NICE CATCH! pass counter x2, x3 | slap and chime |
| Perfect scan | 0 | 0 | red line flashes green | BEEP climbs | next pitch |
| Sale | 0 | 0 | coins fly to the tape | +$ | register |
| Shove or slap hits | 60 ms | shake 0.1 | sparks, stagger wobble | OOF! WHAP! | shove, slap |
| Knockdown | 80 ms | shake 0.2, punch 6% | stars, goods fly up | BONK! | bonk |
| Person thrown | 50 ms | follows for 0.5 s | speed lines, dust on landing | YEET! | whoosh, squeak |
| Slip | 60 ms | 0 | both feet up, spray | WHOA! | slip, laughter |
| Shoppers laugh | 0 | 0 | green faces, bouncing shoulders | HA HA | laughter |
| Break | 0 | shake 0.05 | shards, splat grows in 0.25 s | CRASH! | splat |
| Shelf falls | 90 ms | shake 0.3 | goods fountain, dust ring | TIMBER! | creak, crash |
| Dominoes | 90 ms each | zoom out 15% | wave of dust | DOMINO x3 | rising run |
| Thief caught | 100 ms | punch 6% | sack bursts, goods home | GOTCHA! | sting, cheer |
| Blame line | 0 | vignette | red dots run to the target | "!" over everybody near | rising drum |
| Blamed | 120 ms | punch 8% on the clerk | suit inflates | stamp YOU! | HARRUMPH, squeak |
| Mr. Crumb slips | 200 ms | shake 0.4, everybody's camera | clipboard flies, all shoppers cheer | stamp OH NO | tuba falls downstairs |
| Complaint slip | 0 | shake 0.08 | none | slip slams on the nail | stamp |
| Slip torn up | 0 | 0 | confetti at the till | paper rips | rip, chime |
| Rush, Last Call | 0 | 0 | doors burst open, lamps turn | rubber stamp | bell |
| Star reached | 60 ms | punch 4% | star flies to the tape | big star | chord |

REDUCED MOTION setting: no shake or punch, freezes halved.

### 7.6 Loudspeaker lines

At most one every 5 s, the most important wins, never the same line twice in a shift.

| Trigger | Lines |
| --- | --- |
| Spill | "Clean-up in aisle {n}. Thank you, {name}." / "{name} has invented a new kind of floor." |
| Shelf down | "{name} has rearranged aisle {n}." / "Aisle {n} is now lying down. Ask {name}." |
| Dominoes | "That was {k} shelves, {name}. We only had {total}." |
| Wrong shelf | "Whoever put the {a} with the {b}, think about it. It was {name}." |
| Thief gone | "A gentleman has left with our {item}. {name} waved." |
| Thief hit by a clerk | "{name} has been used as a projectile. It worked." |
| Clerk thrown 3 times | "Please stop throwing {name}." |
| Catch streak | "Lovely hands, {name}." |
| Idle 20 s | "{name} is on a break, apparently." |
| Till empty, 3 waiting | "Would anyone who works here like to visit till {n}." |
| Mr. Crumb arrives | "Mr. Crumb is on the floor. Look busy." |
| Mr. Crumb slips | "Mr. Crumb is on the floor. Literally." |
| Blamed | "{name} will be our hen for the next few minutes." |
| Goat | "There is a goat in aisle {n}. It has no basket." |
| Sold out | "We are out of {item}. Again." |
| Eight happy in a row | "Eight happy customers. We don't know how either." |
| One slip left | "One more complaint and we are closed. No pressure." |
| Last Call | "The store closes in twenty seconds. Please panic." |
| Big wave | "This is your captain. Hold on to a shelf." |
| Power cut | "Please remain calm. That is not the wind." |
| Statue arrives | "Careful with Mr. Crumb's statue. He posed for days." |
| Escort | "Foxley's would like its customer back, {name}." |
| Joins / leaves | "Please welcome our new clerk, {name}." / "{name} has gone for milk." |

## 8. Online behaviour

Manifest: category `party`, `online`, `guests`, capacity 8, min_players 1, `pointer_lock` false, layout `immersive`, orientation `any`, room_start `fresh`.

| Situation | What happens |
| --- | --- |
| Join in the lobby | You drop into the Break Room and play at once |
| Join during a Team Shift | You fall out of a delivery box within 3 s and work. Crew size, star prices and slip limit change at the next day, more shoppers from the next arrival on. Joining never hurts the crew |
| Join Rival Stores | Smaller team, in place of a bot if there is one. If equal, the team that is behind |
| Join Clerk of the Month | You start with 80% of the median commission |
| Join Inside Job | You play the goose: honk, shove, no hands. Next round you are in |
| Leave or lose connection | The clerk falls asleep standing (Zzz) and puts down what it holds. The seat is kept for 15 s. After that a helper bot takes over if the crew falls below 2 or the teams become unequal, otherwise the clerk leaves by the front door |
| Reconnect | Same clerk, same stats, wakes up. State comes from the next frame and the checkpoint |
| AFK | After 20 s the loudspeaker comments, after 45 s the clerk naps on a chair and no longer counts for the vote or the ready check |
| Host away | Everything freezes in colour, "Holding the line for Sam, 0:52". Clerks can still turn and wave. The host returns within 60 s: 3-2-1 and on |
| Host transferred | The new host rebuilds from the checkpoint: same time, cash, slips, shelves and upgrades. Shoppers keep their list and patience, goods in the air land where they were. 3-2-1 and on |
| Room closes | Everybody keeps the XP earned so far and returns to the solo title |
| Mole leaves | The crew wins the round, the stamp says "MAJA RAN AWAY" |
| Two players | Team Shift without bots, Rival Stores 1 against 1 with a helper each, Clerk of the Month with one neutral bot |
| Eight players | One store with 16 shoppers, extra van orders, two big objects and three thieves at a time. Rival Stores 4 against 4 |
| Uneven teams | Bots make up the numbers. Nobody is moved during a day. The host can shuffle in the lobby |

**What travels** (free room: 15 motion messages per second per player, 120 for the room)

| Stream | Rate | Content |
| --- | --- | --- |
| Guest input | 12 per second | stick, facing, buttons, wind-up, sequence number, the last two presses repeated |
| Host frame | 15 per second | people, animals, moving goods, carts, big objects, shelf tilt, shelf contents, clock, cash, slips |
| Host news | batched, 6 per second at most | jobs, blame, loudspeaker lines, spawns, scores |
| Private news | rarely | mole role and dirty jobs, to one seat |
| Checkpoint | every 4 s and at every phase change | everything needed to continue, under 4 KB |

The simulation runs at 30 fixed steps per second. Set `snapshotHz: 15` and `inputHz: 12` in the shared `net.js`: eight players then use 99 of 120 messages. A full frame is about 765 bytes raw, about 1 KB as text, with these caps: 8 clerks, 20 shoppers (16 plus at most 4 thieves at once), 5 others (animals, Mr. Crumb, goose), 48 moving goods, 6 carts, 2 big objects, 10 shelves. At most 90 loose goods exist; the oldest one out of sight rolls under a shelf. Shelf contents, cash and clock are in every frame, so a lost message repairs itself.

**Who decides**: the host decides every pick-up, hit, catch, sale and blame. Your own walking, lunges and wind-ups are predicted. A thrown object appears at once and slides into the host's path. Tug of war counts presses, 10 per second at most. The scanning game runs on the cashier's device, reports the result per shopper, and the host rejects anything faster than 0.5 s per item, so a slow connection never ruins a beep.

## 9. Scoring, awards, progress

### 9.1 Value

The same table pays commission in Clerk of the Month and finds the CLERK OF THE DAY in all other modes.

| Job | $ | Job | $ |
| --- | --- | --- | --- |
| Box unpacked on the right shelf | 12 | Thief stopped | 30 |
| Loose goods put back (thrown in) | 4 (6) | Fighter thrown out | 15 |
| Shopper served, plus each perfect beep | 4 + 1 | Animal taken out | 30 |
| Help request | 15 | Shopper calmed | 10 |
| Spill mopped | 10 | Van order item, last item | 10, +20 |
| Shelf heaved, shared | 10 | Big object or cake, each carrier | 40 |
| Truck box stored | 5 | Catch that saves breakables | 5 |

Cleaning up your own mess pays nothing, as in the original.

### 9.2 Awards

Every player gets exactly one sticker per round. For each award, divide the player's number by the average of the room, then hand out the most extreme pairings first. Nobody goes home empty-handed.

| Award | For | Award | For |
| --- | --- | --- | --- |
| CLERK OF THE DAY | highest value | FRIENDLY FIRE | colleagues knocked down |
| MAGNET FOR BLAME | times blamed | PUNCHING BAG | times knocked down |
| GOT AWAY WITH IT | own messes blamed on others | WET FLOOR INSPECTOR | slips |
| HUMAN BOWLING BALL | things hit while flying | THREE-POINTER | longest good throw |
| FREQUENT FLYER | time in the air | GLUE HANDS | catches |
| BUTTERFINGERS | goods broken | BEEP MASTER | longest perfect streak |
| DOMINO ARTIST | shelves in one chain | MOP STAR | spills cleaned |
| WRONG SHELF PIONEER | wrong placements | SHELF PHYSIO | shelves heaved |
| LONG ARM OF THE STORE | thieves stopped | ACCOMPLICE | thieves who ran past |
| GOAT WHISPERER | animals carried | APOLOGY ACCEPTED | shoppers calmed |
| TAXI DRIVER | metres with a colleague in the cart | VAN LEGEND | van items |
| PART-TIMER | time standing with empty hands | LOST IN AISLE 4 | metres walked with nothing |

### 9.3 Progress

Cosmetic only. All stores, modes and aprons are open from the start, so a new friend is never behind.

XP per round: 40 for finishing, +20 per star or +40 for a win, +10 for the award, + value / 20 (60 at most). Level n needs 100 + 10 x n XP. A good round brings about 130 XP: one level at the start, and level 30 after roughly 60 rounds.

- **Hats** (16). Open: work cap, paper hat, beanie, visor. By level: chef hat 3, melon helmet 6, shower cap 9, headset 12, box helmet 16, disco ball 20, gold cap 30. By deed: traffic cone (slip 25 times), goose (carry out 10 animals), Crumb moustache (blamed 25 times), fox ears (win 10 Rival Stores), crown (win 10 Clerk of the Month).
- **Apron patterns** (8): plain, stripes, dots, checks, cow, receipt print, tuxedo, gold stitching. One every third level.
- **Emotes** (8): wave, dance, facepalm, slow clap, robot ("unexpected item"), hen flap, moonwalk, trophy lift. The first two are open, then one every fourth level.
- **Badge titles**: earn an award three times and wear it under your name ("Ana, Butterfingers").

Storage through `game.storage`, under 4 KB in all:

| Key | Content |
| --- | --- |
| `profile` | `{ v:1, xp, color, hat, apron, pattern, emotes[4], title, seen:{move,grab,throw,shove,...}, settings:{shake, swapSides, hints} }` |
| `stats` | `{ v:1, rounds, wins:{mode}, awards:{id:count}, slips, blamed, thrown, caught, broken, metres }` |
| `stars` | `{ v:1, best:{day:{crew:stars}}, week:bestTotal }` |

Unknown or damaged values fall back to defaults. Look and title are sent to the host on joining and checked against lengths and known ids.

## 10. Building it

### 10.1 Order

Each step is playable and tested before the next begins.

1. **The store works**: movement, grab, place, throw, catch, shelves, boxes, shoppers, tills, patience, slips, cash, stars, Corner Shop, solo with bots, Break Room, online rooms with late join and host change.
2. **The store is funny**: shove, slap, lift people, shelves falling, dominoes, spills, mop, carts, thief, fight, Mr. Crumb, hen suit, loudspeaker, THE TRUTH, awards. This step decides whether the game is good. Polish it before adding stores.
3. **The week**: the other five stores, their twists, van orders, big objects, goat and raccoon, aprons, upgrade vote.
4. **Versus**: Clerk of the Month (almost only scoring), then Rival Stores with Main Street, then Twin Mall.
5. **Inside Job**, CCTV replay, cosmetics, Guard Goose.

If something has to go, cut from the end of this list. Never cut the blame line, the hen suit, catching, or the loudspeaker.

### 10.2 Checks

- Bots on Monday, 50 seeds, crew of 3: Trainees earn at least one star in 60% or more, Regulars two stars in 40 to 80%, and three stars stay under 50%.
- Chaos budget for four Regular bots plus scripted mischief over 3 minutes: 8 to 14 knockdowns, 1 to 3 fallen shelves, 4 to 8 spills, 1 to 3 blames, 10 or more catches. Below that the game is too tidy, above it is noise.
- No clerk is without control for 4 s or more in one go, and no colleague can hit you again within 4 s of getting up. Test it with seven clerks attacking one.
- Rival Stores, equal bots, 100 seeds: each side wins 40 to 60%. The team that loses the first day wins the match in 30% or more.
- Host change in the middle of a shift: time within 5 s, cash and slips exact, nobody holds an object that no longer exists.
- A person who has never seen the game sells something within 60 s on a phone.

### 10.3 Where the numbers come from

- Walk speed, the shape of throws, shove and slap timing, mop time, knockdown power, masses and most prices start from the original code. Shelf tipping, heave times, cart speed, catching, ranges and fish are new.
- Arrivals, scaling, patience, slip limits and star prices come from a queue model written for this design: clerks as workers with the real walking distances of these layouts, three skill levels, 210 shifts per cell of this table. Results with the published star prices, as shares of shifts ending with 0 / 1 / 2 / 3 stars, averaged over crews of 2 to 8:

| | Mon | Tue | Wed | Thu | Fri | Sat |
| --- | --- | --- | --- | --- | --- | --- |
| Beginners | 0/67/31/1 | 39/55/6/0 | 13/80/7/0 | 29/68/3/0 | 32/64/3/0 | 75/20/5/0 |
| Regular friends | 0/2/63/35 | 0/3/79/18 | 0/0/77/23 | 0/4/79/17 | 0/1/77/22 | 6/2/56/36 |
| Experts | 0/0/15/85 | 0/0/6/94 | 0/0/1/99 | 0/0/4/96 | 0/0/1/99 | 0/0/3/97 |

- The model taught two things that shaped the rules. Without shared jobs a crew of 8 stood idle for 33 to 53% of the shift, hence van orders and scaled incidents (now 11 to 18% from Tuesday on, about 30% on Monday). Without shoppers avoiding long queues, beginner crews of 3 or more were shut down in 75 to 96% of Tuesday shifts, hence the arrival rule in 2.4.
- The model leaves out upgrades, aprons, waves, power cuts, wrong shelves, forgotten items, the freezer leak, the shopper types in 3.5 and deliberate mischief. It is a starting point. Re-tune star prices with bots in the real simulation, then with people. Expert three-star rates look too generous and Saturday is harsh on beginners who start there.
- Everything about Rival Stores, Clerk of the Month and Inside Job is reasoned, not modelled.
