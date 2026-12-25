# Rooftails: design for online play

For the team building it. Every number is a starting value and lives in `src/core/tables.js`. Section 11 says which measurements change them. Technical names (`kind`, `propfield`, `layout`, `kit`, `look`) follow `docs/CODEMAP.md`.

## 0. Decisions

### Three concepts, one pick

| | A. Hide, hunt, haunt | B. Everyone is furniture | C. The fish heist |
| --- | --- | --- | --- |
| Idea | Cats turn into furniture. A Patrol with water blasters hoses the furniture down. Caught cats return as ghosts that make innocent furniture twitch | Free for all. Everybody is a prop and everybody is armed | Disguised cats smuggle fish past guards |
| Laughs | Every role looks silly to every other role | Loud, but short | Good once learned |
| Clear in 10 seconds | Yes | Yes | No. Carrying and drop-offs need explaining |
| 2 / 6 / 12 players | With bots / yes / yes | Best / yes / messy | No / yes / yes |
| Keeps Rooftails | Yes | Partly | Yes |
| Result | **The game** | Kept as the two-player mode, Furniture Fight | Kept as a mode, Fish Run |

A wins because nobody is ever out. A caught cat stops hiding and starts haunting, so the last minute has the most players making the most trouble.

### Kept and replaced

| Kept from the prototype | Replaced |
| --- | --- |
| Cats with wings, six linked rooftops, rain, neon, wet reflections | Crawling into containers -> becoming the object |
| Run, jump and pounce feel from `match.js` | Hold-to-search and touch-to-tag -> water blaster |
| Coats, private stats, host-picked rules, bots | Hover flight with Rise and Dive -> one-button flutter |
| Pack Hunt | Lantern Rush -> Fish Run |
| "No arrows, trails or scans that see through walls" | Watching after being caught -> haunting |

### Words

**Hider**: a cat pretending to be furniture. **Patrol**: cats in yellow raincoats with a water tank. **Ghost**: a caught hider. **Prop**: any loose object, all of them can be copied. **Innocent**: a prop with no cat in it. **Dry**: the one meter in the game. **Nerve**: what hiders earn for being bold.

## 1. Pitch

**Cats disguise themselves as furniture, a Patrol of cats in yellow raincoats hoses the furniture down to find them, and every caught cat comes back as a ghost that makes innocent furniture twitch.**

Tagline: *Hide. Hunt. Haunt.*

| Role | Fantasy |
| --- | --- |
| Hider | "I am a chair. They are looking straight at me. They have no idea." |
| Patrol | "One of these eleven stools is lying to me." |
| Ghost | "I am dead and I have never been more annoying." |

### Seven signature moments. Never cut one of these

| # | Moment | What happens |
| --- | --- | --- |
| 1 | Paws | A disguised cat that moves grows four paws and a tail. A wardrobe tiptoes across the street |
| 2 | Backfire | Shoot an innocent lamp and the blaster burps water into your own face. The feed says "Bo attacked a lamp" |
| 3 | Stomp | A Patrol cat stomps. All nearby furniture hops at once. One stool lands late |
| 4 | Hat Trick | A cat disguised as a hat rides on a Patrol cat's head |
| 5 | Stack | Your friend is the table, you are the bowl on it. The table panics and runs |
| 6 | Haunting | The fewer hiders are left, the more innocent furniture twitches |
| 7 | The Reveal | The camera visits each hiding place. "Maya was this barrel. You walked past her 6 times." |

### Why it needs friends

- The best line of play is teasing a specific person. Hiders see the names of Patrol cats. The Patrol learns a name only after a catch.
- Two hiders make a better set than one: table and chair, table and bowl.
- One Patrol cat stomps while the other watches, because the stomper's own view shakes.
- Voice is off in Free rooms, so the feed, speech bubbles and taunts carry the shouting on their own.

### Why they press rematch

1. The Reveal shows who fooled them, by name.
2. The results card says what comes next: "Next round: YOU hunt."
3. Every player's grudge line: "Bo soaked you 3 times."
4. One cosmetic unlocks after the first match, then roughly every match or two.
5. "Again" and "Again in the Village" are two buttons side by side.

## 2. Loop and match

### 2.1 Ten seconds of play

| Role | Loop |
| --- | --- |
| Hider | Spot a gap in the furniture -> become something that belongs there -> turn, lock, hold your breath -> taunt when they leave -> move when nobody looks |
| Patrol | Remember the room -> notice what is new, crooked or whistling -> pick a check (shoot, stomp, swat, gadget) -> chase the bolting cat before it breaks sight |
| Ghost | Float to the Patrol -> pick an innocent near them -> twitch it at the right second -> collect points when they shoot it |

### 2.2 Round timeline (Classic, 6 or 7 seats)

| Clock | Hiders | Patrol |
| --- | --- | --- |
| Role card, 4 s | "YOU HIDE". Pick 1 of 4 perks. The camera sweeps the open zones | "YOU HUNT". Pick a blaster and a gadget |
| Hide, 25 s | Swaps are free. Run, become, turn, lock. At 5 s left, anyone still a bare cat is turned into the nearest prop and locked | **Case the Place.** Each Patrol cat walks alone through the untouched layout and tries to remember it. No hiders are drawn. Shooting is free practice. Runs on the local device only |
| Bell | Doors slam open | White camera flash, appear at the gate |
| Hunt, 150 s | Every living hider whistles automatically at clock 120, 90, 70, 50, 30, 18 and 6, each scattered by 0 to 3 s. Longer hunts add one at 150, shorter hunts skip the early ones | Find, shoot, chase |
| About half time | One world event (3.12) | Same |
| One hider left | **Last Tail** | Same |
| Reveal, 10 s | Up to 4 stops of 2.2 s | Same |
| Results, 8 s | Next round starts by itself | Same |

**Last Tail** starts when one hider is alive and the round began with 3 or more.
- The clock jumps to whatever is left, held between 20 and 40 s. Half a second of slow motion. Banner with the name: "LAST TAIL: MAYA".
- The hider gets all tools back and 15% speed, and whistles every 8 s.
- The bell farthest from the Patrol lights up for everybody. Stand at it as a cat for 1.5 s and the hiders win at once: the **Great Escape**. Or stay hidden until the clock runs out.
- Patrol reload time is halved. Ghost energy doubles.

### 2.3 Win conditions

Patrol wins the round by catching everyone. Hiders win if one of them is dry at the bell or rings the escape bell. The match winner is the player with the most points, because everybody plays both sides.

### 2.4 Room size

`Seats` counts bots. Default is "Fill to 6".

| Seats | Patrol | Hiders | Open zones | Hunt | Points per catch |
| --- | --- | --- | --- | --- | --- |
| 2 | 1 | 1 | 2 | 90 s | 75 |
| 3 | 1 | 2 | 2 | 110 s | 38 |
| 4 | 1 | 3 | 3 | 130 s | 25 |
| 5 | 1 | 4 | 3 | 150 s | 19 |
| 6 | 2 | 4 | 4 | 150 s | 38 |
| 7 | 2 | 5 | 4 | 150 s | 30 |
| 8 | 2 | 6 | 5 | 160 s | 25 |
| 9 | 3 | 6 | 5 | 160 s | 38 |
| 10 | 3 | 7 | 6 | 170 s | 32 |
| 11 | 3 | 8 | 6 | 170 s | 28 |
| 12 | 3 | 9 | 6 | 180 s | 25 |

Points per catch are `round(75 x Patrol / Hiders)`. A clean sweep is worth 75 per Patrol cat in every room size, so uneven teams stay fair.

| Humans | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Humans hunting per round | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 | 3 |
| Rounds in a match | 3 | 4 | 3 | 4 | 3 | 3 | 4 | 4 | 3 | 4 | 4 | 4 |
| Longest possible match, min | 9.9 | 13.1 | 9.9 | 13.1 | 9.9 | 9.9 | 13.1 | 13.8 | 10.4 | 14.5 | 14.5 | 15.1 |

- Bots take the remaining Patrol places.
- **One human**: hide, hunt, hide. **Two humans**: A hunts, B hunts, both hunt, both hide.
- Everyone hunts once. Round 1 draws at random. After that, the lowest scores among those who have not hunted go first, so the last hunters are usually the leaders and everyone else hides from them. A spare place goes to the lowest score, never to the leader.

### 2.5 Comebacks

| Who is behind | What helps |
| --- | --- |
| Hiders losing cats | Each caught cat adds a ghost, and ghosts confuse the Patrol |
| Last hider | Last Tail tools and the escape bell |
| Patrol with no catch for 45 s | **Pressure**: Stomp recharges twice as fast until the next catch |
| Bottom third of the table | **Underdog**: one extra decoy when hiding, one extra gadget charge when hunting |
| Everyone but the leader | **Golden Round**: the last round scores x1.5 |

### 2.6 Who does what to whom

| From \ to | Patrol | Hiders | Ghosts |
| --- | --- | --- | --- |
| **Patrol** | Watch while a partner stomps. Shoot the hat off a partner's head. Mark a spot with "That one?" | Soak, shake, trap, chase | Read the blue breath and ignore the fake |
| **Hiders** | Taunt, decoy, Hairball, ride their heads | Stack, matching sets, warn each other | Shelter next to a haunted prop |
| **Ghosts** | Trick them into backfires. Fake a late hop right after a Stomp | Draw the Patrol away | Haunt in turns |

### 2.7 Cheap strategies and what stops them

| Strategy | Answer |
| --- | --- |
| Be a bowl in a pile of bowls and never move | Seven automatic whistles, Swat checks Tiny props for free, and no Nerve means a poor score |
| Spray everything | The 9th wrong shot in a burst leaves you Soaked for 5 s. Each one costs 2 points |
| Only follow whistles | Whistles scatter by 3 s. Decoys, ghosts and Ventriloquist whistle too |
| Camp the escape bell | The last hider simply stays hidden and the clock runs out |
| Swap whenever out of sight | 3 charges, one back every 20 s |
| Block a door with a wardrobe | Doorways refuse a lock, and unlocked props get pushed aside |
| Ghost points at a friend | Haunting is refused within 1.5 m of a living hider |
| Farm taunts in a far corner | A taunt pays only if a Patrol cat is close enough to hear it |

## 3. Rules, modes, worlds, data

### 3.1 One meter: Dry

Cats hate water. Everyone has a Dry meter and it works the same way for both sides: wrong place, wrong time, wet cat.

- Hider at 0: the disguise bursts, the cat flies out yowling and becomes a ghost.
- Patrol at 0: **Soaked**. The cat sits down and shivers for 5.0 s on the spot, then continues at 60. Hiders are expected to walk past slowly.
- A hider's Dry is stored as a share of the maximum. Swapping to another prop keeps the share, so swapping never heals.
- Hider drying: after 6 s without water, 5% per second, or 12% next to a warm spot. Each zone has one warm spot (heater, oven, dryer, hearth) and everybody knows where it is.
- Patrol drying: after 5 s without a backfire, 3 points per second, plus 35 for a catch.

### 3.2 Prop classes

| Class | Dry | Walk / scurry m/s | Jump m | Heard while scurrying | Paw step rate |
| --- | --- | --- | --- | --- | --- |
| Tiny | 50 | 3.4 / 4.8 | 1.23 | 5 m | 5.0 Hz |
| Small | 75 | 3.1 / 4.4 | 1.15 | 6 m | 4.5 Hz |
| Medium | 100 | 2.7 / 3.9 | 0.90 | 8 m | 3.5 Hz |
| Large | 150 | 2.2 / 3.2 | 0.50 | 11 m | 2.5 Hz |
| Huge | 200 | 1.7 / 2.5 | 0.30 | 14 m | 1.8 Hz |
| Bare cat | 75 | 3.9 / 6.4 | 1.23 | 6 m | gait |
| Patrol | 100 | 4.1 / 6.7 | 1.23 | 9 m | gait |

Walking halves the hearing range. Locked props are silent. A disguised cat cannot outrun the Patrol, so escapes come from corners, tools and wings.

### 3.3 What a hider can do

| Verb | Rule |
| --- | --- |
| **Become** | Look at any prop within 3.5 m with a clear line. 0.35 s poof. 3 charges, one back every 20 s, free during the hide phase. Refused for 1.0 s after being hit. Copies kind and colour. The original stays, so there is now one stool too many |
| **Turn** | 15 degree steps or smooth. The angle does not change by walking, so placing is precise |
| **Lock** | 0.20 s settle. Snaps to the neighbour's angle when within 20 degrees. The camera is free. Walking keys do nothing while locked, so a thumb on the stick never gives you away |
| **Bolt** | Jump while locked: unlock and run at x1.45 speed for 1.2 s. Ready again after 8 s. Also triggers by itself on the first hit, at most every 6 s |
| **Burst out** | Jump, then jump again in the air: the disguise pops, wings open, the cat glides off. +5.2 m/s up, then up to 2.2 s of glide at 7.3 m/s. Wings return 5 s after landing. Below 40% Dry the wings are too wet and you just drop |
| **Taunt** | See 3.8 |
| **Decoy** | 2 per round. An exact copy stays in your place, you slip 0.6 m aside. It whistles once after 4 to 9 s. Shooting it costs the Patrol 20 Dry and pays you 8 Nerve |
| **Hairball** | 1 charge, back after 45 s. "HRRRK." A 4 m, 50 degree cone. Patrol cats hit cannot fire for 0.7 s and move at 35% for 1.4 s, with a hairy smear on the screen. Immune for 6 s afterwards |
| **Swat** | As a bare cat, knock a Tiny prop off a table. Noise on purpose |

| Perk, pick 1 | Effect |
| --- | --- |
| Quiet Paws | Movement is heard at 40% of the distance |
| Quick Change | 5 Become charges, one back every 12 s |
| Thick Fur | +25% Dry |
| Ventriloquist | Your whistles come from where you aim, up to 7 m away. Automatic ones too |

**Wet trail**: any prop that was hit drips for 3 s, innocent or not. A chased hider has to break sight for 3 s before a new disguise is worth anything.

### 3.4 Blend: the game teaches good hiding

While unlocked, one line under your prop says how well it fits, as 0 to 3 paws: **Odd, Okay, Good, Perfect**. One paw for each:

1. **Company**: the same kind stands within 4 m, or the kind belongs on this surface (tag `top`, `shelf`, `hook`, `wall`, `table`).
2. **Tucked in**: at least 0.8 m from the centre of a walking lane and within 0.4 m of a wall, an edge or another prop.
3. **Straight**: within 10 degrees of its neighbour or wall. Round kinds always pass.

A lock is legal when 70% of the base is supported, nothing overlaps by more than 2 cm, the slope is under 8 degrees and the spot is not a doorway. Innocents are placed with a random 4 degrees and 3 cm of error, so being perfectly straight is not a giveaway either.

### 3.5 Stack and Hat Trick

One mechanism: a rider's pose is stored relative to its carrier.

- **Stack**: a Tiny or Small hider locks on top of a locked Medium, Large or Huge teammate. Up to 2 riders. When the carrier runs, the riders go along. When the carrier is hit, the riders are thrown 1.5 m.
- **Matching set**: two locked hiders within 1.5 m of each other each earn 0.5 Nerve per second.
- **Hat Trick**: kind `hat` only. Land on a Patrol cat's head from above, or hop on while they are Soaked. Pays 3 Nerve per second. The wearer's blaster cannot hit it, a partner's can. After 12 s the wearer's ear twitches and the hint "Something is on your head" appears. Their next Stomp throws the hat 2 m and gives it a Bolt.

### 3.6 What the Patrol can do

Four checks, four prices. No single one answers everything.

| Check | Price | Good against |
| --- | --- | --- |
| **Shoot** | Water, and Dry if you are wrong | Anything you suspect at range |
| **Stomp** | 16 s cooldown | A room full of locked props |
| **Swat** | You have to stand next to it, 0.45 s | Tiny props on tables and shelves |
| **Gadget** | A charge | Doors, corners, the escape bell |

**Blasters.** All three are unlocked from the start.

| | Drizzler | Splosher | Long Drop |
| --- | --- | --- | --- |
| For | Everything | Corners and doorways | Across a roof |
| Fire | Hold, one blob every 0.30 s | Tap, every 0.80 s | Hold up to 0.9 s, release |
| Water | 1 blob | 7 droplets in 9 degrees | 1 ball |
| Soak | 25 | 10 each, 70 at most | 25 to 70 with charge |
| Tank / reload | 8 / 1.5 s | 4 / 1.8 s | 4 / 1.8 s |
| Good to | 18 m | 5 m | 30 m |
| Visible water speed | 30 m/s | 24 m/s | 45 m/s |
| Backfire | 12 | 18 | 22 |
| Clean pulls to catch: Tiny / Small / Medium / Large / Huge / cat | 2 / 3 / 4 / 6 / 8 / 3 | 1 / 2 / 2 / 3 / 3 / 2 | 1 / 2 / 2 / 3 / 3 / 2 |

- **Only a Tiny prop goes down in one pull.** Everyone else survives the first hit, because the escape is the fun part.
- The hit is decided on the host as an instant ray with a 0.10 m radius (0.16 m for Long Drop). The water you see takes time to arrive, and splash and "MEOW" play on arrival. That hides the round trip.
- Firing slows you to 3.3 m/s for 0.3 s. Wings and blaster never work together. Blobs pass through other Patrol cats with a harmless splash.

**Backfire.** At most once per pull. A pull that soaks a cat never backfires, even if it also splashed a chair. Decoys cost a flat 20. Walls, floors and fixed scenery cost only water. Wanderers count as innocent.

**Stomp.** 5 m radius, 1.2 m height difference. A ring runs outward. 0.7 s after the press, plus 0.03 s per metre, every loose prop in it hops.
- A disguised hider in the ring sees a closing circle and **HOP!** Press Jump within 0.16 s of the moment and you hop like everyone else (+3 Nerve). Miss it, and your prop hops **a second time 0.40 s later, with a squeak**.
- Every device plays the first hop for all props. Only a miss is sent over the network, so lag never exposes a player who got it right.
- A ghost who hops an innocent right after a Stomp fakes exactly this mistake.

| Gadget, pick 1 | Effect |
| --- | --- |
| Sprinkler | Throw it. 2.6 m radius for 5 s, 14 Dry per second to hiders. Innocents just get wet. 1 charge, back after 35 s |
| Cucumber | Up to 2 on the floor, one charge back every 25 s. Any hider moving faster than 0.5 m/s within 2.2 m leaps 1.4 m straight up with a yowl. Once per 3 s |
| Umbrella | The next 3 backfires within 12 s cost nothing. Back after 40 s |

**Swat** reaches 0.9 m. An innocent bowl flies 1.2 m and stays where it lands. A hider bowl says MEOW, takes 25 and flies 1.2 m. It also works on bare cats.

### 3.7 What a ghost can do

Caught cats return after 1.5 s as winged see-through cats. They fly at 8 m/s through anything inside the map and know where all hiders are.

- Energy: 3 pips, one back every 4 s (2 s in Last Tail). Reach: 4 m.
- **Twitch**, 1 pip: an innocent wiggles for 0.5 s with a scuff.
- **Hop**, 2 pips: it really moves 0.4 m.
- **Whistle**, 2 pips: it plays your taunt.
- One haunting per zone every 1.2 s in total, so 8 ghosts make a haunted house and not noise.
- A wisp of blue breath leaves the prop for 0.4 s, visible within 5 m. A careful Patrol cat can tell a ghost from a cat.
- 4 points for each backfire on something you haunted in the last 3 s.

### 3.8 Nerve and taunts

| Source | Nerve |
| --- | --- |
| Disguised with a Patrol cat within 6 m and a clear line / within 2.5 m | 1 per s / 2 per s |
| Taunt within earshot of the Patrol | see below, half if repeated within 8 s |
| Taunt within 6 m of a Soaked Patrol cat | +5 |
| Backfire within 4 m of you, or water landing within 0.5 m | +2 |
| Decoy shot / perfect hop / hat ride | +8 / +3 / +3 per s |

Every 20 Nerve returns one decoy, one Become charge and the Hairball. At the end of the round 2 Nerve are 1 point.

| Taunt | Length | Heard | Nerve | Unlock |
| --- | --- | --- | --- | --- |
| Psst! | 0.6 s | 10 m | 2 | start |
| Meow | 0.5 s | 14 m | 3 | start |
| Squeaky toy | 0.4 s | 16 m | 3 | start |
| Whistle | 1.0 s | 20 m | 4 | start |
| Snoring | 2.0 s | 12 m | 4 | level 6 |
| Kazoo | 2.4 s | 32 m | 8 | level 3 |
| Sad trombone | 2.8 s | 36 m | 9 | level 2 |
| Opera meow | 4.0 s | whole map | 14 | level 11 |

Automatic whistles are heard at 22 m, use your chosen taunt sound and pay nothing. Cooldown is the length plus 1.5 s.

**Sound ripples**: many phones are muted. A soft arc on the screen edge shows the direction of any taunt or whistle you are close enough to hear, accurate to 20 degrees. It never shows anything that has no sound. On by default on touch.

### 3.9 The No-Tell Rule

The game is broken if software gives a hider away. A locked hider and an innocent are the same thing in every system except the hit test.

1. One draw path. Innocents, decoys and hiders go through `propfield` with the same mesh, material, detail level, shadow, contact shade and reflection. This fixes the five leaks listed in CODEMAP section 6.
2. One movement row in the network. Movers are anonymous. Who is who goes only to hiders and ghosts, by private event.
3. Same collision. Locked hiders are as solid as furniture. Aim assist pulls equally toward every loose prop. The crosshair never changes over a hider.
4. The Patrol sees no names, outlines, voice icons or map markers. Camera fading treats every prop alike.
5. Wet darkening, drips, hops and wobbles exist for innocents too.
6. Test: render a locked hider and an innocent of the same kind in the same place. The two images must be pixel-identical.

### 3.10 Modes

| | Classic | Pack Hunt | Fish Run | Furniture Fight | Night Shift |
| --- | --- | --- | --- | --- | --- |
| In one line | Hide, hunt, haunt | Caught cats join the Patrol. Last tail wins | Smuggle fish while disguised | Everyone is a prop, everyone is armed | Co-op Patrol against ever trickier bots |
| Humans | 1 to 12 | 4 to 12 | 4 to 12 | **2 to 12, best with 2** | **1 to 4, best solo** |
| Bots | Fill | Fill | Fill | Optional | All hiders |
| Patrol at start | table 2.4 | 1, or 2 from 9 seats | table 2.4 | nobody | all humans |
| Length | table 2.4 | 180 s | 180 s | First to 3 wins with 2 players, otherwise 4 rounds, 90 s at most each | until the clock is empty |
| After a catch | Ghost | Raincoat on in 3 s, Drizzler only | Back after 12 s as a cat at the far gate | Ghost if 3 or more play | Bot is gone |
| Hiders win by | One dry at the bell, or Great Escape | Being the last one | Delivering 2 fish per hider, at least 4 | Last dry cat | does not apply |

**Pack Hunt** scores 6 points for every cat caught before you, 40 for the last tail, and normal catch points once you wear the raincoat.

**Fish Run**
- Six fish crates and three cat flaps. Two flaps are open and one changes every 45 s, announced to both sides.
- Stand at a crate in disguise for 2.0 s to steal. A fish tail sticks out of your prop and you are 10% slower.
- A delivery pays 12 points. A caught carrier drops the fish. It returns to its crate after 10 s, and a Patrol cat who picks it up first gets 6 points.

**Furniture Fight**
- One interior and its street for 2 to 6 players, two zones for 7 to 12.
- 12 s in the dark to choose furniture. Nobody sees anybody.
- Then the lights cycle: **14 s on, 3 s off**. In the dark you hear furniture shuffling. When the lights return, something is different.
- Drizzler numbers, 5 shots, one more each time the lights come back. To fire, a nozzle pokes out of your prop for 0.6 s in plain sight. Hitting an innocent costs you 20% Dry and gives you hiccups heard at 12 m.
- After 45 s everyone squeaks when the lights come on. At 60 s the roof starts leaking from the outside in. The dry circle shrinks to 3 m by 90 s, and outside it you lose 10% per second.
- Two players: first to 3 rounds. More: 4 rounds, scored 10, 7, 5, 4, 3, 2, then 1.

**Night Shift**
- The clock starts at 90 s. A catch adds 12 s, a cleared shift adds 15 s, capped at 120 s.
- After each shift pick 1 of 3 random upgrades. Each extra human adds one hider.

| Shift | Hiders | Zones | Bots | New trick |
| --- | --- | --- | --- | --- |
| 1 | 3 | 2 | Kitten | They only stand there |
| 2 | 4 | 2 | Kitten | Taunts |
| 3 | 5 | 3 | Alley cat | Decoys. One **Golden Tail**: double Dry, always bolts, +30 s |
| 4 | 6 | 3 | Alley cat | Move when nobody looks |
| 5 | 7 | 4 | Alley cat | Hairball |
| 6 | 8 | 4 | Night owl | Hide among the wanderers. Golden Tail |
| 7 | 8 | 5 | Night owl | Stack in pairs |
| 8 and on | 8 | 6 | Night owl | Everything, 4% faster every shift. Golden Tail every third shift |

| Upgrade | Per level | Max |
| --- | --- | --- |
| Big Tank | +3 shots | 2 |
| Quick Pump | Reload -25% | 2 |
| Warm Socks | Backfire -25% | 2 |
| Big Ears | Hear taunts 40% farther | 1 |
| Heavy Boots | Stomp radius +1.5 m | 2 |
| Restless Leg | Stomp cooldown -4 s | 2 |
| Space Heater | Dry +2 per second | 2 |
| Cucumber Crate | +2 cucumbers per shift | 2 |
| Clock Watcher | +3 s per catch | 2 |
| Lucky Collar | First backfire of each shift is free | 1 |

### 3.11 Host options

Shown in the lobby: **World** (Market, Village, Surprise me), **Mode**, **Bots** (Off, fill to 6, 8 or 12, and level). Under "More rules": hunt length (x0.7, x1, x1.3), match length (2 rounds, everyone hunts), whistles (rare, normal, often), Patrol count (auto, 1 to 4). World and mode change only between matches.

### 3.12 Worlds

Both worlds use the same kinds, sizes, speeds, zones-per-player table and events. Core code never imports a world. A world contains no rules.

```
src/worlds/<market|village>/
  layout.js  bounds, solids, rooms, zones, lanes, doorways, vignette places, hooks, warm spots,
             bells, flaps, fish crates, gates, wanderer paths, killY
  kit.js     kind -> geometry + 2 to 4 colours, plus architecture
  look.js    materials, light, passes, quality
  theme.js   strings, UI colours, music, sound overrides, event skins
```

Shared rules for both maps:
- 41 x 34 m, six zones, one enterable interior per zone, at least two ways out of each interior.
- Doors 1.2 m wide and 1.9 m high. Ceilings 2.9 m. Lanes at least 1.1 m. Table 0.56 m, counter 0.75 m, shelf boards at 0.35, 0.75 and 1.15 m, so the Patrol camera at 1.25 m sees table tops.
- Nobody stands on a building. Roofs shed cats. Inside, one walkable height per x and z, plus tables and shelves reached by jumping.
- Falling into the alley or the stream costs 10% Dry and puts you back on your last safe spot after 0.55 s.
- Closed zones are shut by shutters or fences. The open set rotates each round.
- 12 hooks for hats, lanterns and baskets. 6 warm spots. 3 bells. 3 cat flaps. 6 fish crates. 6 wanderers.
- Anything loose and no bigger than a wardrobe is a prop. Fixed scenery is visibly built in: counters, stoves in walls, pipes, trees.

**Dressing.** Every device builds the same furniture from the round seed. No network traffic.
1. Place vignettes, drop about 25% of their optional pieces, add angle and position error, pick colours.
2. Any kind with fewer than 3 copies in the open zones is swapped for the most common kind of the same class. If that still leaves fewer than 3, copies are added until there are 3. A lone television is never a trap for the player who copied it.
3. On the full map each kind has at least 4 copies.

| Vignette | Pieces | Props |
| --- | --- | --- |
| counter | 5 stool, 5 bowl, 2 teapot, statue, lantern | 14 |
| dining | table, 4 chair, 2 bowl, teapot, loaf | 9 |
| lowtable | table, 4 catbed, teapot, 2 bowl, lantern | 9 |
| stall | 3 crate, 4 cabbage, 2 basket, sign, lantern, hat | 12 |
| storage | 2 crate, 2 barrel, 2 sack, trolley, bucket, locker | 9 |
| shelfwall | 2 shelf, 4 books, 2 teapot, 2 statue, 2 hat | 12 |
| washroom | 3 washer, 3 basket, 2 bucket, bench, boots | 10 |
| bigroom | 3 cabinet, 3 stool, machine, tv, trash | 9 |
| porch | bench, 2 plant, boots, stand, catbed, hat | 7 |
| garden | 4 plant, 2 cone, bucket, basket, lamp | 9 |
| workyard | cart, 2 bale, trolley, 2 barrel, sack, chest | 8 |
| utility | 2 chest, 2 trash, fan, cone, radio | 7 |
| nook | chair, books, radio, lamp, catbed | 5 |
| coldroom | 3 cooler, 2 crate, 2 bucket, shelf, boots, trash | 10 |

**World 1: Lantern Market.** Rainy neon night on six rooftops. 319 props from vignettes plus 10 singles = 329.

| Zone, size, height | Interior | Vignettes | Props |
| --- | --- | --- | --- |
| Lantern Row, 14 x 20, 0 m | Nine Tails Noodles, 6.0 x 4.4 | counter, 2 dining, 2 stall, porch, utility | 70 |
| Tea Gardens, 11 x 20, 1.05 m | Tea House, 5.4 x 5.0 | 2 lowtable, shelfwall, 2 garden, porch | 55 |
| Relay Station, 11 x 20, 0.5 m | Pixel Paw Arcade, 5.4 x 6.0 | 2 bigroom, 2 utility, 2 nook, workyard | 50 |
| Moon Market, 14 x 12, 1.45 m | Fish Hall, 6.4 x 4.6 | 2 coldroom, 2 stall, storage | 53 |
| The Laundry, 11 x 12, 0.55 m | Laundromat, 5.0 x 4.8 | 2 washroom, porch, utility, nook, storage | 48 |
| Kite Terrace, 11 x 12, 1.75 m | Kite Workshop, 5.0 x 4.4 | storage, shelfwall, nook, garden, workyard | 43 |

**World 2: Stonebell Village.** Terraced mountain village at golden hour, turning blue in Last Tail. 321 plus 12 singles = 333.

| Zone, size, height | Interior | Vignettes | Props |
| --- | --- | --- | --- |
| Well Square, 14 x 20, 0 m | The Grumpy Goat, a tavern, 6.4 x 4.8 | counter, 2 dining, 2 stall, porch, storage | 72 |
| Orchard Terrace, 11 x 20, 1.1 m | Farmhouse Kitchen, 5.4 x 5.0 | lowtable, shelfwall, 2 garden, porch, dining | 55 |
| Sheepfold, 11 x 20, 0.5 m | Hay Barn, 5.6 x 6.4 | 2 workyard, 2 storage, utility, nook | 46 |
| Bell Hill, 14 x 12, 1.6 m | Bell Keeper's Room, 5.0 x 4.4 | shelfwall, 2 nook, garden, stall, porch | 50 |
| Mill Stream, 11 x 12, 0.3 m | The Old Mill, 5.4 x 4.8 | 2 storage, workyard, washroom, utility, bigroom | 52 |
| Dairy Hut, 11 x 12, 1.8 m | Cheese Cellar, 5.0 x 4.4 | 2 coldroom, washroom, porch, lowtable | 46 |

**The 39 kinds.** One row is one hitbox and one set of stats, with a skin per world. Size is width x depth x height in metres. Copies are for the full map, market / village.

| Kind | Class | Size | Market | Village | Copies |
| --- | --- | --- | --- | --- | --- |
| bowl | Tiny | 0.26 x 0.26 x 0.16 | Ramen bowl with chopsticks | Wooden bowl with spoon | 13 / 15 |
| teapot | Tiny | 0.30 x 0.22 x 0.26 | Iron teapot | Clay jug | 10 / 11 |
| hat | Tiny | 0.36 x 0.36 x 0.18 | Courier cap | Straw hat | 11 / 11 |
| lantern | Tiny | 0.24 x 0.24 x 0.34 | Paper lantern | Oil lantern | 7 / 6 |
| loaf | Tiny | 0.34 x 0.22 x 0.14 | Bento box | Bread loaf | 4 / 4 |
| statue | Tiny | 0.24 x 0.22 x 0.36 | Waving lucky cat | Carved goat | 5 / 5 |
| books | Tiny | 0.30 x 0.24 x 0.22 | Comic stack | Old books | 12 / 11 |
| cabbage | Tiny | 0.30 x 0.30 x 0.26 | Napa cabbage | Green cabbage | 16 / 12 |
| stool | Small | 0.36 x 0.36 x 0.42 | Chrome stool | Three-legged stool | 11 / 8 |
| basket | Small | 0.44 x 0.44 x 0.36 | Bamboo basket | Wicker basket | 17 / 15 |
| bucket | Small | 0.36 x 0.36 x 0.38 | Mop bucket | Wooden pail | 14 / 16 |
| catbed | Small | 0.58 x 0.58 x 0.20 | Round cat cushion | Sheepskin cat bed | 15 / 15 |
| plant | Small | 0.40 x 0.40 x 0.55 | Snake plant | Potted geranium | 18 / 20 |
| cone | Small | 0.38 x 0.38 x 0.50 | Traffic cone | Straw beehive | 10 / 8 |
| sack | Small | 0.46 x 0.38 x 0.50 | Rice sack | Flour sack | 8 / 13 |
| boots | Small | 0.34 x 0.30 x 0.30 | Rain boots | Leather boots | 7 / 8 |
| fan | Small | 0.36 x 0.36 x 0.62 | Floor fan | Butter churn | 4 / 4 |
| radio | Small | 0.50 x 0.24 x 0.32 | Boombox | Accordion | 8 / 5 |
| chair | Medium | 0.44 x 0.46 x 0.78 | Folding chair | Carved chair | 12 / 15 |
| crate | Medium | 0.72 x 0.56 x 0.50 | Fish crate | Apple crate | 22 / 23 |
| barrel | Medium | 0.60 x 0.60 x 0.73 | Blue drum | Oak barrel | 10 / 16 |
| sign | Medium | 0.52 x 0.46 x 0.86 | Menu board | Wooden signpost | 4 / 4 |
| lamp | Medium | 0.36 x 0.36 x 1.25 | Standing paper lamp | Post lantern | 7 / 6 |
| trash | Medium | 0.46 x 0.46 x 0.70 | Trash can | Milk can | 12 / 7 |
| tv | Medium | 0.66 x 0.50 x 0.62 | Old television | Spinning wheel | 4 / 4 |
| chest | Medium | 0.86 x 0.46 x 0.62 | Air conditioner | Painted chest | 10 / 7 |
| stand | Medium | 0.36 x 0.36 x 0.88 | Umbrella stand | Broom barrel | 4 / 4 |
| trolley | Medium | 0.60 x 1.00 x 0.66 | Hand cart | Wheelbarrow | 5 / 8 |
| table | Large | 1.10 x 0.70 x 0.56 | Folding table | Farm table | 4 / 5 |
| bench | Large | 1.30 x 0.42 x 0.48 | Slat bench | Log bench | 5 / 6 |
| locker | Large | 0.62 x 0.52 x 1.55 | Metal locker | Tall cupboard | 4 / 5 |
| cooler | Large | 1.10 x 0.56 x 0.60 | Fish cooler | Stone trough | 6 / 6 |
| shelf | Large | 0.95 x 0.40 x 1.40 | Bottle shelf | Cheese rack | 6 / 6 |
| washer | Large | 0.70 x 0.66 x 0.90 | Washing machine | Wood stove | 6 / 6 |
| bale | Large | 1.00 x 0.70 x 0.65 | Cardboard bale | Hay bale | 4 / 6 |
| machine | Huge | 0.95 x 0.80 x 1.80 | Vending machine | Painted wardrobe | 4 / 4 |
| cart | Huge | 1.70 x 0.95 x 1.55 | Noodle cart | Hay cart | 4 / 4 |
| cabinet | Huge | 0.80 x 0.90 x 1.65 | Arcade cabinet | Loom | 6 / 4 |
| wanderer | Medium | 0.62 x 0.80 x 0.66 | Cleaning robot | Sheep | 6 / 6 |

**Wanderers** are the only furniture allowed to walk. They follow seeded paths at 1.1 m/s, pause for 2 to 6 s, turn and go on. Their position is a function of seed and time, so they cost no traffic. A hider disguised as one shows no paws up to 1.2 m/s and has to act the part.

**World events.** One per round, around half time, announced by 2 s of sound.

| Event | Rule | Market | Village |
| --- | --- | --- | --- |
| Dark, 8 s | Everyone sees 7 m. Lanterns and Patrol lamps stay lit | Blackout. The neon dies, then buzzes back | Valley fog |
| Noise, 12 s | All loose props rattle. Hiders under 1 m/s show no paws and make no sound | Downpour | Wind gust |
| Herd, 10 s | 8 extra wanderers cross the open zones | Robot rush | Sheep stampede |

## 4. Bots

Bots use the same inputs, limits and senses as people. A Patrol bot never reads who is inside a prop. It holds a suspicion value per mover, built only from what it has seen or heard.

| | Kitten | Alley cat (default) | Night owl |
| --- | --- | --- | --- |
| Hider: picks from its 12 best sampled places | rank 6 to 10 | rank 3 to 6 | rank 1 to 3 |
| Hider: crooked by 25 to 50 degrees | 35% | 20% | 5% |
| Hider: hops on time | 35% | 60% | 85% |
| Patrol: sight | 90 degrees, 10 m | 100 degrees, 14 m | 110 degrees, 17 m |
| Patrol: notices something new or moved, per look | 15% | 35% | 60% |
| Patrol: whistle position error | 5 m | 3 m | 1.8 m |
| Patrol: time from "!" to first shot | 1.4 s | 1.2 s | 0.9 s |
| Patrol: aim error | 3.2 degrees | 2.0 degrees | 1.2 degrees |

**Hider characters**, shown by behaviour, never by label:

| Character | Share | Behaviour |
| --- | --- | --- |
| Statue | 40% | Never moves until the second hit |
| Fidget | 25% | Shuffles 0.5 to 1.5 m every 12 to 20 s when no Patrol cat can see it. Sometimes misjudges that |
| Show-off | 20% | Taunts when the Patrol is within 8 m, then wiggles with pride 30% of the time |
| Bolter | 15% | Panics on a near miss and runs, even if nobody suspected it |

**Patrol behaviour**: sweep zones by route, look at vignettes, walk toward whistles, chase what bolts, lose it after 3 s without sight and search nearby.
- Suspicion rises 0.6 per second for visible paws, 0.4 for a late hop, 0.35 for "that was not here before", 0.3 for the nearest prop to a whistle. It fades by 0.05 per second. The bot shoots at 0.7.
- **Hunches**: every 10 to 14 s a bot shoots an innocent. In 35% of cases it picks one within 4 m of a hider, chosen by the director, not by the bot's own knowledge. Near misses are the thrill of playing against bots.

**Readable mistakes**: "?" when suspicious, "!" before shooting, and small bubbles: "Was that always there?", "Hm.", "I know you're a chair.", "Sorry, lamp."

**Mercy**: no bot catches a human in the first 20 s of a hunt. Bots stomp at most every 24 s. At most two bot ghosts haunt at a time.

## 5. The first 60 seconds on a phone

Two rules: nobody reads more than six words at once, and every prompt sits on the thing it talks about.

**The room is in the lobby**

| Time | On screen | They do | They learn |
| --- | --- | --- | --- |
| 0:00 | ONVO asks for a name | Type it | |
| 0:03 | Loading: five stools in a row. One blinks. The progress bar is a growing tail | Tap the blinking one. It yelps and swaps places | Some furniture is a cat |
| 0:12 | Their cat drops into the warm-up yard. Friends are already running around | Push the stick | Moving |
| 0:16 | A stool glows. Button: **BECOME stool** | Tap | You are furniture |
| 0:21 | "Slide LOCK to turn. Tap to freeze." | Slide, tap. Three paws: Perfect | Placing |
| 0:28 | A friend squirts them. MEOW. "Jump twice!" | Tap, tap. They burst out and glide | Escaping |
| 0:36 | A blaster lies on the table. **PICK UP** | Shoot a barrel. Water in the face | Do not shoot innocents |
| 0:45 | "Starting in 5" over the yard | Nothing | |
| 0:50 | "YOU HIDE", one line, four perks. The first is preselected | Tap or wait | The goal |
| 0:58 | 25 s on the clock. Friends outlined in coral | Run | |

**The room is in the middle of a hunt**

| Time | On screen | They do |
| --- | --- | --- |
| 0:12 | The first 20 s of a hunt: they drop in as a hider, unseen for 6 s. Later: "Bo is hunting. Haunt him." They are a ghost next to the action | Fly |
| 0:16 | The nearest innocent glows. **TWITCH** | Tap. A Patrol cat spins round and shoots it. +4 |
| 0:30 | "Round ends in 0:48. You play next." | Keep haunting |

Prompts for each role, each shown at most twice in a lifetime (`profile.seen`):

| Hider | Patrol | Ghost |
| --- | --- | --- |
| Look at something. Tap BECOME | Remember where everything is | Pick a prop near the Patrol |
| Stand where others like you stand | Something moved? Shoot it | Tap to make it twitch |
| Slide LOCK to turn | Innocent. That was your own face | Wait for a Stomp. Then hop |
| Feeling brave? TAUNT | STOMP. Watch who lands late | |

**Solo from the store page**: the title shows three buttons over the live yard: **Play now** (Classic against bots, hiding first), **Night Shift**, **Play with friends** (`game.openRoom()`).

## 6. Screens and controls

ONVO's bar floats on top. All HUD sits inside the `viewport` insets. Coral means hiders, yellow means Patrol, pale blue means ghosts, and each also has its own shape.

**Lobby, desktop.** The yard is live and playable behind the panels.

```
+----------------------------------------------------------------------------+
| (ONVO bar)                                                                 |
|  ROOFTAILS                                                 IN THE YARD 4/12|
|  Hide. Hunt. Haunt.                                        Maya  host      |
|                                                            Bo    ready     |
|            live warm-up yard: transform, squirt, glide     Ivo   ready     |
|                                                            You             |
|                                                            + 2 bots        |
|  WORLD [ Market | Village | Surprise ]   MODE [ Classic      v ]  [ Looks ]|
|  BOTS  [ Fill to 6 v ] [ Alley cat v ]   More rules            [  START  ] |
+----------------------------------------------------------------------------+
```

**Lobby and hunt, phone portrait**

```
 LOBBY                         HIDER, UNLOCKED                HIDER, LOCKED
+-------------------------+   +-------------------------+   +-------------------------+
| (ONVO bar)              |   | (ONVO bar)              |   | (ONVO bar)              |
|                         |   |   1:42    tails |||| xx |   |   1:12    tails ||| xxx |
|   live yard             |   |                         |   | ((  whistle, that way   |
|                         |   |                         |   |                         |
|        [BECOME stool]   |   |         (stool)         |   |         (stool)         |
|                         |   |    fits in: paw paw -   |   |   They are looking at   |
|                         |   |                 [BECOME]|   |   you.                  |
+-------------------------+   |                  chair  |   |                         |
| < Market >  Classic   v |   | [say]          [decoy 2]|   | [say]          [decoy 2]|
| 4 cats  Bots: fill to 6 |   |               [hairball]|   |               [hairball]|
| [Looks]      [ START ]  |   | dry =====--             |   | dry =====--    [ TAUNT ]|
+-------------------------+   | nrv ~~~---- [jump](LOCK)|   | nrv ~~~~~-- [BOLT](FREE)|
                              | (stick)                 |   |                         |
                              +-------------------------+   +-------------------------+
```

**Patrol, phone landscape**

```
+------------------------------------------------------------------------------+
| (ONVO bar)               1:42   tails |||| xx            Bo attacked a lamp   |
|                                                                              |
|                                    -+-                                       |
|                                                                              |
| [say]                                                [look closer] [stomp 9] |
| dry =======--                                [jump]  [cucumber 2]            |
| (stick)                                                        ( FIRE  6/8 ) |
+------------------------------------------------------------------------------+
```

**Ghost, Reveal, Results**

```
 GHOST                         REVEAL                         RESULTS
+-------------------------+   +-------------------------+   +-------------------------+
| 0:38      tails | xxxxx |   |                         |   | HIDERS WIN   Round 2/4  |
| LAST TAIL: MAYA         |   |   camera glides in      |   |  1 Maya   142  +61      |
|                         |   |   the barrel opens      |   |  2 Bo     131  +38      |
|   (innocent glows)      |   |   its eyes and winks    |   |  3 You    118  +54      |
|                         |   |                         |   |  4 Ivo     97  +20      |
| energy o o -            |   | MAYA was this barrel.   |   | Bo soaked you twice.    |
| [twitch] [hop]          |   | Bo walked past 6 times. |   | Next round: YOU HUNT    |
| [whistle] [follow Maya] |   |                 [skip]  |   | starts in 6    [ready]  |
+-------------------------+   +-------------------------+   +-------------------------+
```

After the last round the results become a **podium**: the top three stand as cats, everyone else as the prop they used most. One award each, then **Again**, **Again in the Village**, **Lobby**. The rematch starts when all humans pressed Again, or 20 s after half of them did.

### Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move, look | WASD, mouse. Click captures it, Esc frees it | Left stick, drag on the right |
| Sprint, scurry | Shift | Stick to the edge |
| Jump, then wings | Space, Space | Jump, Jump |
| Hider: become | Left mouse | BECOME, shown with the name of the target |
| Hider: lock, unlock | F or right mouse | Tap LOCK |
| Hider: turn | Wheel for 15 degrees, Q and E smooth | Slide sideways on LOCK |
| Hider: taunt | T, hold for the wheel | TAUNT, hold for the wheel |
| Hider: decoy, Hairball | C, X | Buttons |
| Patrol: fire | Left mouse | FIRE. Keep holding and drag to aim |
| Patrol: look closer | Right mouse | Toggle |
| Patrol: Stomp, gadget, reload | F, G, R | Buttons. Reloads by itself |
| Swat | E | Appears next to Tiny props |
| Ghost: twitch, hop, whistle | Left mouse, right mouse, T | Buttons |
| Say | V | Speech button |

- Gamepad: sticks move and look, RT fires or becomes, LT zooms or locks, A jumps, X stomps or drops a decoy, B gadget or Hairball, Y taunts.
- Main button 76 px, others 56 px, at least 10 px apart. Landscape and portrait, mirrored layout for left-handers.
- Touch aim assist: 4 degree pull within 12 m toward any loose prop or bare cat, never stronger for hiders.
- **Say** has six lines per side, one every 3 s. Patrol bubbles are visible to everyone, which is the joke: "That one?", "Cover the door", "Stomp now", "It moved. I swear.", "Too quiet.", "Sorry, lamp." Hider bubbles reach hiders and ghosts only: "Don't move", "Sit on me", "Run!", "Distract them", "They know", "I'm the chair".

### Core strings

| Where | Text |
| --- | --- |
| Role cards | YOU HIDE. Be furniture. / YOU HUNT. Trust nothing. / YOU HAUNT. Be a nuisance. |
| Case the Place | You're alone with the furniture. Remember it. |
| Feed, innocent hit | {name} attacked a {prop}. / {name} has a problem with {prop}s. / That {prop} had a family. |
| Feed, catch | {name} soaked {name} ({prop}) |
| Soaked | Soaked! Shake it off. |
| Last Tail | LAST TAIL: {NAME} / Ring the bell or stay hidden |
| Reveal | {name} was this {prop}. / {name} walked past {n} times. / {name} looked right at it for {n} seconds. |
| Results footer | Innocent furniture harmed: {n} |

## 7. Look, sound, juice

### 7.1 Two looks, one shape language

Chunky shapes, bevels of 2 to 4 cm, slightly fat proportions, one hand-made flaw per prop, visible brush wear. The references do this with vertex colours, a finish id and one material (CODEMAP section 9). Both worlds use it.

| | Lantern Market | Stonebell Village |
| --- | --- | --- |
| Time | Rainy night | Golden hour, blue dusk in Last Tail |
| Main light | Neon and lanterns from the baked light volume, weak cool moon | Low sun, 28 degrees high, long soft shadows |
| Fill | Plum fog, warm pools at doors | Teal sky, brown bounce from the ground |
| Ground | Wet stone with planar reflections and rain rings | Painted grass, worn paths, flagstones |
| Air | Rain, steam, flickering tubes, drifting paper | Pollen, chimney smoke, valley haze, water glitter |
| Base | Existing renderer, kept and extended | Katun's renderer with its perspective camera, props also from Junak |
| Beats the reference by | Rooms you can enter, real shadows under props, denser stalls | Rooms you can enter, cat-height close-ups, animated characters |

Scene colours, picked by eye from the captures:

| Market | | Village | |
| --- | --- | --- | --- |
| Night plum | `#1a0f1e` | Grass light, deep | `#7fae3c`, `#3f7a3a` |
| Wall red | `#8e2f35` | Pine | `#1f5a55` |
| Lantern | `#ff5a2a` | Roof red, slate | `#b8402a`, `#5b5f78` |
| Gold | `#ffb12f` | Path | `#c79a63` |
| Neon cyan, pink | `#4fe3ff`, `#ff4f8b` | Stream | `#2f8fb0` |
| Wet ground | `#1d1622` | Shadow blue | `#24364f` |
| Raincoat | `#ffd426` | Window glow | `#ffcf70` |

UI themes are CSS variables. Market: panel `#1f1424`, text `#fff1e2`, line `#ff8a4a`, accent `#ffb12f`. Village, taken from the Katun and Odbrana stylesheets: panel `#0e222c`, text `#fff0ce`, line `#efbf72`, accent `#b42518`. Both: hider coral `#ff6b4a`, Patrol yellow `#ffd426`, ghost `#bfe9ff`, water `#5ad1ff`. Body type is Source, village headings are Vollkorn, market headings are Source in heavy capitals with a tube glow. Both fonts ship with the reference games. Record their licences in `art/CREDITS.md`.

### 7.2 Characters

| | Design |
| --- | --- |
| Cat | Same proportions as today: big head, long tail, glowing eyes. Rebuilt as baked parts, at most 5,000 triangles near and 1,200 far (36,000 today) |
| Patrol | Yellow raincoat with ear holes in the hood, rubber boots, a glass water tank on the back that empties as you shoot. In the market a toy blaster with neon trim, in the village a copper vineyard sprayer. **Yellow always means hunter**, and unlockable coats keep at least 60% of it |
| Ghost | See-through pale blue, wing trails, crossed-out nine-lives counter on the collar |
| Paws | Four paws at the corners of the prop's base, tail at the back, both gone 0.5 s after stopping. A prop lifts 6 cm and waddles 7 degrees |

Animation list: idle x3, walk, run, sneak, pounce, flutter, glide, land, aim, recoil, pump reload, stomp, swat, backfire flinch, soaked shiver, shake dry, yowl fling, laugh, podium x6. Props: settle, waddle, hop, rattle, twitch, wink.

### 7.3 Cameras

| View | Setup |
| --- | --- |
| Patrol | Over the right shoulder, 0.42 m aside, boom 2.3 m, 2.7 m in portrait. Vertical field of view 56, portrait 68. Look closer: x0.55 in 0.15 s |
| Bare cat | Today's 2.86 m boom |
| Disguised | Boom by class: 1.9, 2.2, 2.8, 3.4, 4.4 m. 25% farther when locked |
| Ghost | Free flight, 1.2 m boom |
| Reveal | 2.2 s per stop, slow push-in, shallow focus on high quality |

Walls and ceilings are never faded, for anyone.

### 7.4 Juice by event

| Event | Picture | Camera | Sound |
| --- | --- | --- | --- |
| Become | Squash to 60%, dust ring, pop to 112%, settle | 0.1 s push | Cork pop, class-dependent thud |
| Lock | Tiny settle, one sparkle for you alone if Perfect | | Wooden click |
| Shot | Water blob with rim light and 4 droplets, tank level drops | 0.4 degree kick | Pneumatic "thwip" |
| Hit an innocent | Splash, prop wobbles 0.4 s and stays dark for 8 s | | Knock by material |
| Backfire | Nozzle bulges, water hits your face, ears flatten, drops run down the screen | Shake 0.25 | Wet burp |
| Hit a hider | Water crown, prop squashes, white flash, hit mark | 60 ms hit-stop for the shooter | MEOW, pitched by class |
| Catch | Prop bursts into 14 pieces, soaked cat spins out, name pops up | 120 ms hit-stop, punch-in | Yowl, splash, two-note sting |
| Stomp | Ring on the ground, all props hop in a wave, dust | Shake 0.5 for the stomper | Boom, then furniture clatter |
| Late hop | Second hop, exclamation marks | | Rubber squeak |
| Hat Trick | Hat gets small eyes, only you see them | | Cheeky two-note whistle |
| Soaked | Puddle, shivering, steam | Slow sag | Sad deflating tone |
| Haunting | Prop tilts, wisp of blue breath | | Scuff, faint choir |
| Near miss | Screen edge flashes white for the hider | Shake 0.1 | Whoosh |
| Watched | Eye icon opens when a Patrol cat aims within 10 degrees of you. Vignette | | Heartbeat, faster when close |
| Last Tail | World turns to night colours, bell beam | 0.5 s slow motion | Music drops to drums and heartbeat |
| Great Escape | Bell swings, feathers, ghosts cheer | Crane up | Big bell, brass |
| Reveal | Prop opens its eyes and winks | Push-in | Drum roll, "ta-da" |

A "Reduce shake and flashes" setting halves shake and removes flashes.

### 7.5 Sound and music

| Group | Sounds |
| --- | --- |
| Cat | 6 meows, 4 yowls, purr, laugh, sneeze, 2 footsteps per surface, wing flap, glide loop |
| Furniture | Scuff by class x5, knock by material (wood, metal, clay, cloth, paper, straw, plastic), clatter, squeak, pop, settle |
| Water | Thwip x3, blob splash x3, blast, charged ball, sprinkler loop, drip loop, burp, pump reload, empty click |
| Taunts | The eight in 3.8 |
| Tools | Hairball, decoy pop, cucumber boing, umbrella block |
| World, market | Rain bed, neon hum, crowd murmur, robot beeps, blackout thunk |
| World, village | Birds, stream, wind, sheep, cowbells, mill creak |
| UI | Tick for the last 10 s, bell, role card, points, level up |

| Cue | Market | Village |
| --- | --- | --- |
| Lobby, results | 88 BPM night-market funk: bass, soft keys, plucks | Odbrana's track (`3d/audio/track.mp3`), credited. If its origin cannot be documented, synthesise this cue too |
| Hide | Same key, plucked strings and finger snaps, 25 s phrase that ends on the bell | Same idea on tambura and pizzicato |
| Hunt | 104 BPM walking bass. Percussion joins at 90 s, brass stabs at 40 s | 104 BPM frame drum and plucks, same layering |
| Last Tail | Taiko and heartbeat | Frame drum and heartbeat |
| Reveal | Drum roll and hit | Same |

Everything except the borrowed track is synthesised, rendered to files at build time and mixed by the shared `audio.js`.

### 7.6 Budgets

| | Phone | Desktop |
| --- | --- | --- |
| Frame target | 60, never below 30 | 60 |
| Draw calls, all passes | 130 | 240 |
| Triangles, all passes | 150,000 | 500,000 |
| Drawing buffer | 870,000 px | 2,200,000 px |
| Shadow map for movers and near props | 1024 | 2048 |
| Water drops / decals | 160 / 24 | 420 / 48 |

- Triangles per prop by class: 350, 600, 900, 1,400, 3,200. The full map of about 330 props is 250,000, so instances are written per visible zone and a 30% version takes over beyond 12 m.
- Download at most 20 MB. First playable at most 9 MB: code, cats and the chosen world, without music. The other world loads only when picked.
- ONVO graphics options: resolution, reflections (market floor, village water), rain (market rain, village pollen and smoke), fps.

### 7.7 Six frames that must look like a store page

1. Market cover: a Patrol cat aims at a barrel. Behind him a chair tiptoes away on four paws. Reflections of both.
2. Village cover: the same joke at golden hour with a hay bale, sheep, and the bell tower.
3. Inside Nine Tails Noodles: counter, five stools, one with a tail.
4. The Stomp: a whole room of furniture in the air.
5. A soaked Patrol cat with a hat that has eyes.
6. The podium: three cats, a wardrobe and a cabbage.

## 8. Room life

| Situation | What happens |
| --- | --- |
| Join in the lobby | Drop into the yard, playing at once |
| Join in the hide phase or the first 20 s of a hunt | Hider at the far gate, unseen for 6 s |
| Join later | Ghost at once, plays next round. Starts with 70% of the room's average score |
| Hider disconnects | The prop locks itself and stays. It takes half soak for the 15 s the seat is reserved. Then a Statue bot takes over |
| Patrol disconnects | A bot drives the cat after 3 s, so a hunt never stands still. The player takes over again on return |
| No input for 20 s in a hunt | Patrol: a bot drives until the next input. Hider: nothing, being still is the game |
| Reconnect | Same body, tools and points. The host sends the private "this is you" event again |
| Last hider or last Patrol leaves | Bot takes over. If bots are off, the round ends without points and the next one starts |
| Host drops | The match freezes on "Nobody move". ONVO holds the room for up to 60 s |
| New host | Rebuild from the checkpoint, at most 2 s old. Hiders resend place and prop. "3, 2, 1" and go on |
| Someone is still loading | Start waits for at most 12 s. Latecomers enter by the rules above |
| 1 human | Classic with 5 bots, or Night Shift |
| 2 humans | Default Classic with 4 bots and the four-round plan from 2.4. The lobby shows "Best for two: Furniture Fight" |
| 3 to 5 humans | Bots fill to 6 |
| 6 to 11 humans | No bots. Uneven teams balance through points per catch |
| 12 humans | 3 against 9, all six zones, 180 s, names in the feed shortened to 10 letters |
| Room full | ONVO handles it. Spectators see the ghost view without powers |

## 9. Points, awards, progression

### Points

| Role | Event | Points |
| --- | --- | --- |
| Hider | Every 3 s dry in the hunt | 1 |
| Hider | Every 2 Nerve | 1 |
| Hider | Dry at the end | 30 |
| Hider | Last Tail / Great Escape | 15 / 40 |
| Patrol | Catch | table 2.4 |
| Patrol | At least 25% of the soak within 10 s before someone else's catch | 10 |
| Patrol | Everyone caught | 15 each |
| Patrol | Backfire | -2, a round never goes below 0 |
| Ghost | Backfire you caused | 4 |
| Ghost | A hider survives | 10 |

Expected at 8 seats: a typical hider round is about 53, a typical Patrol round about 59, a strong one 113 and 117. These are paper values.

### Awards

Everyone gets exactly one, rarest first.

| Award | For | Card |
| --- | --- | --- |
| Employee of the Month | Most catches | Nothing gets past them. |
| Furniture Critic | Most backfires | Attacked {n} innocent objects. |
| Best Supporting Chair | Longest time unnoticed within 3 m of the Patrol | They sat right there. |
| Fashion Accessory | Rode a Patrol cat's head for 5 s | Worn with pride. |
| Living Statue | Longest single lock | Did not blink for {time}. |
| Loudmouth | Most Nerve from taunts | Would not shut up. |
| Identity Crisis | Most swaps | Was {n} things today. |
| Poltergeist | Most backfires caused as a ghost | Dead, not idle. |
| Great Escape | Rang the bell | Left through the front door. |
| So Close | Most near misses survived | Still dry. Somehow. |
| Interior Designer | Best average fit | It really tied the room together. |
| Dance Partner | Most perfect hops | Perfect rhythm. |
| Table for Two | Longest stack or matching set | Do not separate. |
| Butterfingers | Most innocents swatted off tables | It was like that already. |
| Drowned Rat | Soaked most often | Bring a towel. |
| Bad Liar | Caught first most often | Was obviously a lamp. |
| Attendance Award | Anyone left over | Was definitely here. |

### Progression

Cosmetic only. Blasters, gadgets and perks are open to everyone from the first round.

- Experience is match points plus 30 for finishing. Level L to L+1 costs 150 + 25 x L. Level 2 comes at 175, level 5 at 850, level 10 at 2,475, level 24 at 10,350.
- Winning the same award three times unlocks it as a title under your name.

| Level | Unlock | Level | Unlock | Level | Unlock |
| --- | --- | --- | --- | --- | --- |
| 1 | Cinnamon, Tuxedo, Calico, Smoke | 9 | Siamese coat | 17 | Bed-sheet ghost |
| 2 | Sad trombone | 10 | Butterfly wings | 18 | Zebra coat |
| 3 | Kazoo | 11 | Opera meow | 19 | Scarf |
| 4 | Marmalade coat | 12 | Fish collar | 20 | Shark raincoat |
| 5 | Bow tie | 13 | Blueberry coat | 21 | Umbrella wings |
| 6 | Snoring | 14 | Ladybird raincoat | 22 | Galaxy coat |
| 7 | Polka-dot raincoat | 15 | Confetti poof | 23 | Golden bell |
| 8 | Feather poof | 16 | Bat wings | 24 | Gold coat, "Head of Furniture" |

`game.storage` key `profile`. Existing players already have `{wins, rounds, coat}`, so those keys stay valid:
`{schema: 2, wins, rounds, coat, xp, looks: {collar, raincoat, wings, poof, ghost, taunt, title}, awards: {id: count}, best: {shift, catches}, seen: {tipId: count}, options}`. One write after each round, with the revision handling that `profile.js` has today.
Room collection `coats` keeps its name and holds one short integer array per player: coat, collar, raincoat, wings, poof, ghost, taunt, title.

## 10. Network and packaging

### Budget in a Free room

The SDK paces every sender, the host included, to `min(playerHz, roomHz / players)`.

| Seats | up to 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- |
| Sends per second, each | 15 | 13.3 | 12 | 10.9 | 10 |
| Interpolation delay | 150 ms | 160 ms | 170 ms | 185 ms | 200 ms |

- Guests send input on change and as a keep-alive: 4 per second while moving straight, 2 while locked.
- **Snapshot**: header 10 bytes, 12 actors x 11, up to 8 changed movers x 9, 6 effects x 7 = 256 bytes, 344 characters. With 40 movers it is 728 characters. The limit is 2,048.
- **Effects ring**: shots, splashes, hops, taunts and bubbles ride in the snapshot, each repeated in 3 snapshots. The host is one player with 20 reliable events per second and checkpoints share them, so per-shot events from the host do not fit at 12 seats.
- **Reliable, player to host**: become, lock, unlock, bolt, burst, decoy, hairball, taunt, fire `{seq, origin, aim, charge, time}`, stomp, gadget, swat, missedHop, haunt, say, pick, ready.
- **Reliable, host to all**: phase, caught, stomp `{x, z, at}`, world event, last tail, reveal, result.
- **Private, host to one seat**: `you {mover}`, and `crew {mover: seat}` for hiders and ghosts.
- **Host checks**: distance and line of sight for Become. Support and overlap for Lock. Rate, tank and origin within 0.6 m for Fire, with at most 200 ms of rewind. If your lock is legal and within 0.35 m of where the host has you, your exact placement wins, so what you placed is what others see.
- **At most 48 movers**: hiders, decoys and displaced innocents. Beyond that, a swatted innocent breaks instead of rolling.
- **Checkpoint** under 8 KB, every 2 s and on every catch: world, seed, round, order, phase, end time, per seat role, kind, colour, pose, Dry, tools and points, displaced and broken innocents, statistics for the Reveal.
- **Trust**: friends, not ranked play. A modified client can read positions, because motion messages reach every seat. It cannot see which mover is a player and which is a decoy.

### Two listings from one source

| | `rooftails` | `rooftails-village` |
| --- | --- | --- |
| Title | Rooftails | Rooftails: Stonebell Village |
| Default world, menu theme, loading screen | Market | Village |
| Other world | One tap in the lobby | One tap in the lobby |
| Manifest | `onvo.json` | `listings/village/onvo.json` |
| Cover | `art/cover.jpg` | `listings/village/cover.jpg` |
| Build | `node build.mjs` -> `dist/` | `node build.mjs --listing=village` -> `dist-village/` |

- Same code. Only `DEFAULT_WORLD`, manifest and cover differ. Both: `html` format, capacity 12, `min_players` 1, guests, pointer lock, immersive, any orientation, `room_start: "fresh"`, room collection `coats`.
- Everything stays in this folder. If the manager wants `online/games/rooftails-village/`, it is a thin folder that calls this build.
- Storage belongs to the game id, so levels are separate in the two listings.

## 11. Targets, order, cuts, risks

### Measure with bot matches in Node, 500 rounds per row

| Target | Range | If it is off, change |
| --- | --- | --- |
| Patrol wins | 45 to 55% at every room size | Hunt length first, then whistles |
| First catch | 18 to 35 s | Zones, whistle times |
| Average hider survival | 55 to 70% of the hunt | Dry, Bolt |
| Hits that end in an escape | 30 to 45% | Bolt time, reload |
| Backfires per Patrol cat and round | 6 to 12 | Backfire price |
| Soaked per Patrol cat and round | at most 1 | Patrol drying |
| Backfires caused by ghosts in the last minute | 20 to 35% | Ghost energy |
| Rounds that reach Last Tail (3 or more hiders) | above 60% | |
| Average points, hider against Patrol | within 15% | Points per catch |

Paper estimates so far: time to soak at 6 m with the Drizzler is 1.7 s (Tiny) to 3.6 s (Huge) at assumed accuracies of 35 to 85%. Night Shift ends in shift 5 for an average player and shift 9 for a strong one, without upgrades.

### Build order

1. Core with Classic, bots and one greybox zone with one interior. Two browsers. **Stop and check that Become, Lock, shoot and Backfire are funny in grey.**
2. `propfield` with the pixel test, paws, water, Stomp, ghosts, Reveal.
3. Market complete: six zones, 39 kinds, interiors, sound.
4. Village complete with the same `layout` contract.
5. Stack, Hat Trick, events, Furniture Fight, Pack Hunt, Night Shift, Fish Run.
6. Looks, awards, levels, podium, second listing, covers.

If time runs out, cut in this order: Long Drop, Fish Run, herd event, riders on moving carriers (stacks then fall apart when the carrier runs), Umbrella. Never cut the seven moments, either world, interiors, or bots.

### Risks

| Risk | Answer |
| --- | --- |
| Something gives hiders away | The No-Tell Rule and its pixel test run with every build |
| Density costs frames on phones | Per-zone instances, detail levels, fewer open zones in small rooms |
| Finding is too hard with 330 props | Whistles, Stomp and open zones scale with room size. Tune with the table above |
| Too many verbs for a newcomer | The first round shows Become, Lock and Jump only. Decoy, Hairball and Taunt buttons appear in the second round or on first use of a key |
| Host's phone is too weak | The simulation is cheap (CODEMAP measured 10 to 24 microseconds per step for the old rules). Measure again with 12 seats and bots |
| Ghosts ruin the hunt | Shared limit per zone, blue breath, energy |

### Not proven yet

Nothing here has been playtested. Points, soak times and Night Shift lengths are calculated, not measured. Colours are picked by eye. `online/shared` was still being written when this was finished, so check `net.js` and `stage.js` against sections 6, 8 and 10 before building on them.
