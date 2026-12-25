# Mosslight: online design

For the technical director and engineers. `[M]` = measured in the current code. `[S]` = simulated (20,000 festivals per case).
Every other number is a starting value to tune by play. Priorities: **P1** ships first, **P2** next, **P3** last (section 10).

## 0. Facts that shape the design

| Fact | Value | Consequence |
|---|---|---|
| Unit tests today | 40 of 40 pass [M] | the baseline to hold |
| Checkpoint, worst case today | 7,999 of 8,192 bytes. Blocks are 5,281 of them [M] | the festival does not fit. Pack each block into 4 characters at the save boundary (1,320 bytes). Keep reading old saves. The festival gets 1,400 bytes at most (sample: 1,094) |
| Flat open ground | only the splash plaza (101, 38), dead flat to r 14 [M] | two events share it, Hot Duck gets a new floating stage |
| Outer coast road | 881 m, 32.1 s per lap at the 29 m/s top speed [M] | one lap per rally heat |
| Wind ring loop | 284 m: 23 s gliding, 17 s with dashes [M] | three laps are about one minute |
| Free room | 15 motion msgs/s per player, 120 per room. 20 events/s per player | today the host emits one event per shot. Eight people firing is 24 per second, over the limit. Hits must travel in batches |
| Existing browser tests | a captured click on the world releases the cursor, also on a dragon [M] | left mouse fires only during events. Free roam keeps today's behaviour and all DOM ids |
| `shared/` and `testkit/` | did not exist when this was written | the design relies only on the contract in the brief |

## 1. Pitch

**One sentence.** One island day, up to eight friends, ridiculous festival games from sunrise to nightfall: gather the most glow and you light the Mosslight, lose a fight and you are a duck.

**Fantasy.** You are a small traveller with a sprout on your hat and patchwork wings, at the island's yearly festival. The lighthouse is called the Mosslight. Whoever carries the brightest lantern at nightfall lights it, and it burns in their colour until somebody beats them. The host of the show is **Mayor Puddle**, a pompous toad in a top hat, in a patchwork balloon.

**Three concepts weighed**

| Concept | For | Against | Verdict |
|---|---|---|---|
| A. Open island with pop-up events | keeps everything, no waiting | no arc, people scatter, nobody says "again" | kept as the Open Island mode |
| B. Party-game playlist, island as lobby | strong structure | throws the island away, feels like any party game | rejected |
| **C. Festival Day** | the sky is the match clock, events happen at real places, the group travels together, a stealable crown fills the gaps, night brings a boss and a winner | needs one strict rulebook and a director | **chosen** |

**Better with friends.** The best weapon is a friend's bad timing. You drive while a friend shoots. You carry the golden crate together and split it, or you duck your partner two metres before the cart. The seeker has to work out which sheep is Ben.

**What makes people laugh**
1. **Ducked.** Three splashes turn you into a waddling duckling for 3.5 s. You keep control and you can quack.
2. **Duck Toss.** Pick up a ducked friend and throw them in the creek.
3. **Hop late.** All real sheep hop on the whistle. The one that hops half a second later is your friend.
4. **The throne has legs.** The king of the hill has to walk after his own throne.
5. **The island is a turtle.** The mossy islet everyone saw all day wakes up at night, needs a bath, and sneezes the whole party across the sky.

**What makes them press rematch**
- The lighthouse burns in the winner's colour over the next festival, and the wins are carved into a board by the bell.
- The previous winner starts with the crown on, as everybody's target. The last-placed player picks the first event.
- The programme shows events the group has not seen yet. An average player gets a new item after each of the first ten festivals [S].
- It takes one tap and five seconds.

## 2. The festival

### 2.1 One rulebook for everything

Four verbs work the same in every event, so learning one event teaches most of the next.

| Rule | Numbers |
|---|---|
| **Splash** | Hold to fire. One shot per 0.34 s, reach 27 m, body radius 0.94 m (today's pistol). A hit adds one drop and a 3.0 m/s push that fades over 0.25 s, about 0.75 m |
| **Drops** | Three drops above your head. One dries after every 4 s without a hit |
| **Ducked** | The third drop pops you into a duckling for 3.5 s: 5.5 m/s waddle, small hops, Quack button. No shooting, carrying or scoring. Then 1.5 s of fluff: immune, ends when you shoot |
| **Tank** | 14 shots. Refills at 8 per second after 0.6 s without firing, at once when you stand in water |
| **Grab** | One verb for crown, crate, egg, soap and ducks. Reach 1.9 m. Getting ducked drops what you carry |
| **Duck Toss** | Grab a ducked player, hold for up to 2.0 s, throw at 12 m/s forward and 6.5 up: 9.7 m, 0.81 s. If the duck time runs out in your hands, they burst out and shove you back 1 m |
| **Prank** | One pocket, one button. Pods glow at 4 to 6 spots per site and regrow in 9 s |
| **Nobody waits** | The worst state is 3.5 s as a duck. Only Hot Duck eliminates, and the eliminated keep playing as hecklers |

In Open Island, ducking works only between two people who both have a pistol out, or against the crown wearer. Builders and anglers stay dry.

### 2.2 Day structure

Short day (default). Average length 10:22.

| Clock | Sky | Phase | Length |
|---|---|---|---|
| before | Dawn | **Gathering.** Mayor Says runs from the first second, unscored. Starts when the host taps Start, or when half of the people including the host are ready. Never starts by itself | open |
| 0:00 | Morning | **Event 1**: call 12 s, play 95 s on average (60 to 125), home 9 s | 1:56 |
| 1:56 | | Interlude: Crown Chase | 0:35 |
| 2:31 | Noon | **Event 2** | 1:56 |
| 4:27 | | Interlude: Mayor Says, three commands | 0:35 |
| 5:02 | Golden hour | **Event 3**, glow x1.5 | 1:56 |
| 6:58 | Dusk | Interlude: Crown Chase | 0:35 |
| 7:33 | Night | **Finale: The Big Bath**, glow x2.5 | 2:17, at most 2:42 |
| 9:50 | Night | **Ceremony** | 0:32 |
| 10:22 | | Results, "Another day?" | all ready, then 5 s |

- **Full day**: five events, x1.5 on the last, finale x3, interludes alternate. Average 15:24.
- **Call** (12 s): event card 3.5 s, cannon flight 2.5 s, then 6 s on site with 3-2-1. People can look and aim while they wait.
- **Home** (9 s): cannon back to the Festival Green 2.5 s, podium 6.5 s with the perk pick underneath.
- **The cannon**: a spring pops out of the ground under every player at once and throws the whole group screaming to the site. All arcs are functions of start, target and clock. Peak below the 40 m ceiling.
- **Golden Rush**: the last 20 s of Splash War, Cloud King, Egg Snatch and Balloon Heist count double. Music goes up 12 %.
- All durations live in one `TEMPO` table with a global scale, so a browser test plays a whole festival in about a minute.

### 2.3 Winning and comebacks

Most glow after the medals wins. Your glow hangs on your back as a lantern: more glow, bigger and brighter. The leader is visible across the island without a scoreboard.

| People | Leader before the finale still wins | Last place before the finale | Best player wins |
|---|---|---|---|
| 2 | 67 % | wins in 33 % | 70 % |
| 4 | 56 % | reaches the top three in 44 % | 54 % |
| 6 | 54 % | reaches the top three in 20 % | 47 % |
| 8 | 48 % | reaches the top three in 12 % | 43 % |

Short day [S]. Without the underduck dragon the leader holds in 78 % of two-player games, so that rule stays.

1. **Your pick**: from event 2 on, last place chooses the next event from three cards within 8 s. Everybody sees "Ben is choosing".
2. **Pranks** favour the bottom of the ranking (3.7).
3. **The crown** can be stolen by anyone at any time.
4. **Underduck dragons**: the two lowest-ranked players fight the finale from the saddle, with about double the cleaning power.
5. **Last scrub**: +20 glow for whoever lands the final hit.
6. **Medals**: three awards for silly things, +15 each, revealed one by one.

### 2.4 How players hurt and need each other

| Event | You hurt others by | You need others for |
|---|---|---|
| Hot Duck | running at them | nothing, trust nobody |
| Splash War | tossing ducked rivals off the bridge | turning a fountain faster in pairs |
| Soggy Rally | shooting their car into a spin | a driver who holds the line while you aim |
| Cloud King | bucket to the back | two people to make a throne "crowded" and stop a leader |
| Counting Sheep | whistling when they stand on a clover | a sheep that behaves worse than you |
| Egg Snatch | two breaths into the egg holder | someone else to hit the holder first |
| Balloon Heist | raiding their cart | a second pair of hands for gold |
| Mystery Build | guessing fast | a partner who sees the same chicken as you |
| The Big Bath | stealing the last scrub | popping the bubble around you |

## 3. Modes, events, sites, loadouts

### 3.1 Modes

| Mode | People | Length | What it is |
|---|---|---|---|
| **Festival** (P1, default) | 1-8, Locals fill up | 10 or 15 min | section 2 |
| **Rivals** (P1) | exactly 2, or two teams | 5-8 min | first to three event wins. The loser of each event picks the next from three cards. At 2-2 the decider is Hot Duck at night. The loser stays a duck for a 15 s lap of honour with unlimited Duck Tosses for the winner |
| **Open Island** (P1) | 1-8 | endless | today's sandbox with everything in it, plus one-tap festival calls and the bell to start any single event |
| **Festival with the Locals** (P1) | 1 | 10 min | Festival in solo with five Locals. Works without a room |
| **Bath Night** (P3) | 1-8 | 4 min | only the co-op boss: Baby (x0.7 dirt), Old (x1), Great (x1.4, attacks 25 % faster, two golden barnacles) |

Rivals rules per event: Hot Duck is first to survive three bangs, fuse 8-14 s. Splash War gives each person two Locals. The rally is two laps without a swap, a Local shoots for you. Counting Sheep is two rounds of 45 s with swapped roles. Cloud King runs 75 s with a faster throne (1.6 m/s). Balloon Heist gives each person a Local as partner. Mystery Build is out, because two people guess each other to a draw.

### 3.2 Sites (coordinates x, z. All ground checked [M] unless marked new)

| Site | Where | Size and height | Used by |
|---|---|---|---|
| Festival Green | bell (-2, 13), spawn (-2, 16) | y 1.7 | Gathering, podium, interludes |
| Lily Stage (new, permanent) | (-53, 31) in the west channel | pad r 10.5 in 11.5 m of open water, deck y 1.2 | Hot Duck |
| Cedar Bridge | fountains (-10, 6), (7.9, 5) on the bridge, (25, 5) | 18 m and 17 m apart, y 1.0 / 2.9 / 1.4 | Splash War |
| Meadow carts | (-10, 6), (17.5, 5.5), (-2, 22), (0.5, -19.5) | y 1.0-2.1, creek between them | Balloon Heist |
| Sunspire | (51, -7) | r 8.4, y 19, sand below at 0.2 | Cloud King |
| Paddock | (101, 38) | flat r 14, fence r 17, y 4.8 | Counting Sheep, Mystery Build |
| Coast road | grid of eight from (10.7, 142.9) to (-12.4, 136.9) | 881 m | Soggy Rally |
| Wind rings | nine rings over the meadow | 284 m, 13-23 m high | Feather Dash |
| Dragon Lands | around (0, -290) | r 70, ceiling 76 | Egg Snatch |
| Mossback's cove | (-57, -19). Beach (-43.5, -8), ledge (-31.5, -25) at 9.7 m | open water r 11.5, more than half of the ring 13-28 m around it is dry | The Big Bath |
| Lighthouse lawn | (17, -10), tower at (28, -18) | y 4.4 | Ceremony |

**Mossback is there from the first minute** as a sleepy mossy islet with a birdhouse on top and bubbles rising next to him. First-timers must not suspect anything.

Players' own blocks stay as cover during events. Blocks within 4 m of an event object are hidden and passable until the event ends.

### 3.3 Events

| Event | Prio | Type | Sides | Play time | Fewest on the field | Good first event | Weight at 2 / 3-4 / 5-8 people |
|---|---|---|---|---|---|---|---|
| Hot Duck | P1 | brawl | everyone alone | up to 110 s | 4 | yes | 0.7 / 1 / 1 |
| Splash War | P1 | team | two teams | 100 s | 6 | yes | 0.6 / 1 / 1.3 |
| Cloud King | P1 | brawl | everyone alone | 90 s | 4 | yes | 1 / 1 / 1 |
| Counting Sheep | P1 | trick | hiders, shepherds | up to 125 s | 2 | no | 1.2 / 1.2 / 1 |
| Soggy Rally | P1 | race | pairs | about 100 s | 4 cars | yes | 0.8 / 1.2 / 1.2 |
| Egg Snatch | P1 | brawl | everyone alone | 90 s | 4 | no | 1 / 1 / 1 |
| Balloon Heist | P2 | team | pairs | 100 s | 3 pairs | yes | 0.8 / 1 / 1.2 |
| Feather Dash | P2 | race | everyone alone | about 60 s | 4 | no | 1 / 1 / 0.8 |
| Mystery Build | P2 | trick | pairs or alone | 95 s | 2 plots | no | 0.4 / 1 / 1.2 |

**Hot Duck. "Don't hold the duck!"** No pistols.
- A fat golden duck sits on somebody's head and quacks. Touch a player within 2.0 m to pass it on. No pass-back for 0.8 s. The holder runs 15 % faster, 25 % when three or fewer are left.
- Hidden fuse of 12-20 s. In the last 4 s the duck swells to 1.8x and quacks twice as fast. Bang: the holder is out and everyone within 3 m is thrown back.
- With six or more alive there are two hot ducks.
- Out means heckler: you swim around the pad as a duck, hop on, and quack. Survivors within 4 m are 30 % slower for 0.7 s, once every 5 s.
- Pranks: Honey, Wind Horn, Swap Whistle. Rank is the order of survival.

**Splash War. "Hold the fountains!"**
- Three fountains. Stand within 3.2 m for 2.5 s without an enemy to turn one, 1.6 s with two of you. Each pays 1 point per second. All three at once is a FLOOD and pays double.
- First to 150, or ahead when time is up. Ducked players stay where they are.
- The creek fills tanks at once, but you swim at 4.6 m/s and have to hop out.
- Tossing a ducked rival into the creek: +3. A team 25 behind gets its pods in 5 s instead of 9.

**Cloud King. "Stay on the throne!"** Buckets only, no drops, no wings.
- A bucket pushes at 11 m/s, about 2.8 m. Three good hits send somebody from the throne over the rim.
- The throne walks around the island on its own little legs at 1.2 m/s, 2.0 in the Golden Rush. Alone inside its 2.4 m circle: +3 per second. Two people inside: nobody scores, the banner says CROWDED!
- Fall: 19 m, splat in the sand, a spring flower flings you back to the rim. 4.5 s lost.

**Counting Sheep. "Act like a sheep!" / "Find the fake sheep!"**
- Always 24 sheep in the paddock, people and real ones. Everyone is shepherd once. A Local fills an empty crook.

| People | Shepherds | Rounds |
|---|---|---|
| 2 | 1 | 2 x 45 s |
| 3 | 1 | 3 x 35 s |
| 4 | 2 | 2 x 45 s |
| 5-6 | 2 | 3 x 35 s |
| 7-8 | 2 | 4 x 28 s |

- Sheep: the stick walks at herd speed, 1.4 m/s. Run is 5 m/s and very suspicious. Stand 1.5 s on a glowing clover: +6. Baa: +2, every 4 s, and everybody hears where it came from. Staying hidden: +1 per 2 s.
- Shepherd: six shots. A fake sheep: +12, it pops into a ducked friend. A real sheep: it headbutts you, 1.5 s stun and one more shot gone.
- **Whistle**, every 8 s: all real sheep hop within 0.45 s. Fake ones see HOP! and press Jump. The whistle is scheduled 0.4 s ahead on the shared clock, so ping never gives anyone away.
- Caught sheep turn into the sheepdog: 9 m/s, a bark that makes real sheep within 4 m shy away.

**Soggy Rally. "One drives, one shoots!"**
- Two heats of one coast lap. After the first heat, driver and gunner swap seats.
- The gunner has a 360 degree pistol with 24 shots, refilled at every arch. Five hits within 6 s and the target car aquaplanes: one full spin, 1.1 s, speed x0.4.
- Arches 2, 4 and 6 carry three pods across the road. The middle third of any arch gives +8 m/s for 1.2 s. Every place behind gives +4 % top speed, 16 % at most.
- A heat ends 12 s after the first car, 55 s at most. 10 / 7 / 5 / 3 points per heat for the pair.

**Egg Snatch. "Keep the egg!"** Everyone rides the dragon of their choice.
- A golden egg hangs on a parachute, two eggs with six or more players. Fly through it to take it. Holding: +2 per second. The holder flies 15 % slower and cannot dash.
- Two breath hits make the holder drop it. Every hit on the holder: +3. A golden ring opens every 15 s: +10 for flying the egg through.
- 100 HP and 20 per hit as today. At zero you glide down and are back in the saddle after 4 s (15 s stays in Open Island).

**Balloon Heist. "Pop, grab, bank it!"** (P2)
- Six balloons drift over the meadow at 3 m/s, 7-12 m high. One hit pops one, the crate parachutes down in 1.5 s.
- Wood +5, carry speed x0.85. Silver +10, x0.7. Gold +25, x0.35 alone and x0.8 with two carriers from any pair. Two rivals who carry gold together split it, if they both arrive.
- Your own cart is not safe: a rival who stands at it for 2 s pulls the last crate out. A ducked rival in your cart is +3 and pops out after 1.5 s.
- A gold balloon comes at 0:30 and 1:00, three in the Golden Rush.

**Feather Dash. "Three laps through the rings!"** (P2)
- Everyone has wings. Each ring refills the dash (24 m/s for 0.84 s), so the clean line is one long chain of dashes. The aperture is 4.2 m instead of 3.15.
- Slipstream within 12 m behind another flyer: +18 %. Pods float after rings 2, 5 and 8.
- The last ring hangs above the lighthouse. The race ends 12 s after the winner rings the bell.

**Mystery Build. "Build it! The others guess it!"** (P2)
- Four 7 x 7 plots on the paddock. 55 s to build one secret word (chicken, toilet, snail, volcano, guitar, very tired giraffe: 60 words in three levels) with up to 60 blocks: Cedar, Moss, Lantern, Sapling plus Snow, Coal, Rose, Sky.
- Five or more people build in pairs that share a word. Then the Mayor visits each plot for 9 s and all others choose one of four answers: +8 for a right guess, +4 more for the fastest, +6 for the builders per right guess.

### 3.4 Finale: The Big Bath (P1). "Scrub the turtle!"

The islet opens its eyes. **Old Mossback** is 22 m long, has not washed in a hundred years and is not evil. The party cleans him together, and each player earns their own rank.

Dirt is counted in hits and scales with P (each person 1, each Local 0.6). An average player lands about 0.9 hits per second.

| Phase | Dirt | What Mossback does | Trick |
|---|---|---|---|
| Rise, 8 s | - | the sea bulges, the whole party tumbles back up the beach | run to the beach or the ledge |
| 1 Scrub | 8 barnacles x 4P | Flipper Slap | jump the wave |
| 2 Bubbles | 8 barnacles x 5P on the other side | rolls over, Bubble Burp, Flipper Slap | soap |
| 3 The Itch | 1 golden barnacle x 25P on his nose | inhales, sneezes | hide, then rush the nose |

| Attack | Tell | Effect | Answer | Every |
|---|---|---|---|---|
| Flipper Slap | flipper up for 1.4 s, shadow on the beach | ring wave, 9 m/s, 26 m, 0.8 m high: 2 drops and an 8 m/s push | jump (apex 1.7 m) or stand 4 m up | 9 s |
| Bubble Burp | cheeks swell for 1.2 s | one slow bubble (5 m/s) per two players. Inside you float helplessly for 4 s | shoot the bubble, or a friend pops you: +4 | 11 s |
| Shell Shake | eyes squint, shell rattles for 1 s | everyone on his back is thrown off | jump off and glide | 6 s after two people stand on him |
| Inhale and Sneeze | petals stream to his nose for 3 s, pull of 4 m/s | everyone in front flies 30 m and lands under an umbrella | hide behind a rock, the hut or him | 16 s in phase 3 |

- Hits: pistol 1, bucket 3, dragon breath 3, **thrown duck 5** ("Ducks are excellent sponges"). Three soap bars wash ashore every 12 s. Carry one over (x0.7) and throw it: triple hits in a 4 m circle for 10 s.
- Rank points: 1 per hit, +5 for popping a barnacle, +5 for soap, +4 for freeing a friend, +5 each for thrower and duck. Last scrub: +20 glow. Success: +15 glow for everybody.
- 150 s limit. Too slow: he dozes off half-washed, no success bonus, the evening goes on.
- **Climax**: the last scrub sets off the final sneeze. The whole party flies over the island through fireworks (2.8 s) and lands on the lighthouse lawn.

### 3.5 Interludes (P1)

**Crown Chase**, 35 s in the meadow. The event winner wears the crown under a beam of light. Wearing it pays +1 glow per 2 s, and +10 when the horn sounds. Duck the wearer and the crown bounces off; the first other player to touch it has it, with 1 s of protection. The wearer is 8 % slower and cannot fly, drive or ride. Everybody else may use anything, cars included.

**Mayor Says**, three commands of 10 s. +3 for doing it, +2 for being first. Every command is a plain check on poses and flags, so it costs almost nothing and uses the whole sandbox.

| Command | Check |
|---|---|
| Jump in the creek! | swimming |
| Nobody move! | under 0.3 m of movement for 4 s. Pistols still work |
| Group hug! | another player within 2 m |
| Run away from everyone! | nobody within 12 m at the bell |
| Soak somebody! | land a splash |
| Get ducked! | be a duck at the bell |
| Spin three times! | 1,080 degrees of turning |
| Wave at the lighthouse! | wave emote, facing it within 25 degrees |
| Highest three win! | altitude at the bell |
| Hug a tree! | a trunk within 1.2 m |
| Onto the bridge! | standing on a bridge deck |
| Stay with Ana! | within 4 m of the named player at the bell. Ana earns +1 for each one she shakes off |
| Dance! | dancing. The last to start gets nothing |
| Hold a duck! | carry a ducked player |

### 3.6 Splashers (side-grades, all free from the start, swap during any interlude)

| Splasher | Interval | Reach | Drops | Push | Tank | Best at |
|---|---|---|---|---|---|---|
| Pocket Squirter (P1, default) | 0.34 s | 27 m, straight | 1 | 3 m/s | 14 | everything |
| Bucket (P1) | 1.1 s | 6.5 m, 60 degree cone | 2 | 9 m/s | 4 | ambushes, edges |
| Balloon Sling (P2) | 0.9 s | 22 m arc at 17 m/s, 2.6 m burst | 1, direct hit 2 | 6 m/s outward | 6 | groups, cover |
| Reed Blower (P2) | 1.05 s | 42 m, straight, 70 % walk speed while aiming | 2 | 4 m/s | 5 | bridges, ledges |

### 3.7 Pranks (chance in % by current event rank: top third / middle / bottom third)

| Prank | Prio | Effect | Way out | Chance |
|---|---|---|---|---|
| Bubble | P1 | flies 14 m/s, 24 m. The first player it meets floats helplessly for 2.5 s | dodge, or a friend shoots it | 25 / 20 / 10 |
| Umbrella | P1 | 6 s or eight hits: blocks water from the front 140 degrees and sends it back | flank it | 25 / 15 / 5 |
| Honey | P1 | puddle behind you, r 3.2 m, 10 s: speed x0.45, no jumping | jump over it | 25 / 20 / 10 |
| Wind Horn | P1 | 10 m, 70 degree cone: 12 m/s push, items fly out of hands | stand behind something | 15 / 15 / 15 |
| Bee Jar | P2 | bees chase the leader for 6 s, one drop every 2 s | jump into water, or run past somebody within 2 m and the bees change their mind | 10 / 15 / 20 |
| Giant Shroom | P1 | 7 s at double size: +15 % speed, no push, six drops, ducks whoever you land on | run, honey, bubble | 0 / 10 / 20 |
| Swap Whistle | P2 | trade places with the player one rank ahead, after a 0.6 s chime. Hot Duck: with a random player. Giant Shroom where ranks have no place on the map | keep moving | 0 / 5 / 15 |
| Duck Bomb | P2 | 18 m lob, 1.2 s fuse, ducks everyone within 3 m, you too | run | 0 / 0 / 5 |

While only the P1 pranks exist, scale their chances up to 100.

### 3.8 Perks (P2: pick one card on each podium, kept until the ceremony. Leader sees 2, others 3, last place 4. No tap in 6 s takes the first)

| Perk | Effect | Perk | Effect |
|---|---|---|---|
| Big Tank | +6 shots | Spring Shoes | jump 2.6 m instead of 1.7 |
| Quick Feet | +8 % run speed | Sticky Fingers | +0.8 m grab reach, +10 % carry speed |
| Raincoat | four drops to be ducked | Deep Pockets | two pranks |
| Fast Dryer | a drop dries in 2.5 s | Heavy Boots | 35 % less push |
| Angry Duck | as a duck you run 8 m/s and your peck adds a drop, once per second | Show-off | emote for 1.5 s after ducking someone: +2 glow |

### 3.9 Twists (from event 2 on. "Some" = 60 % chance)

| Twist | Prio | Effect | Never with |
|---|---|---|---|
| Moon Jump | P1 | gravity 21 to 9.5: 3.9 m high, 1.8 s in the air | rally, Feather Dash, Mystery Build |
| Tiny Town | P1 | players x0.55, run x0.85, hit radius 0.6 m, squeaky feet | rally |
| Big Heads | P1 | heads x2.2, hit radius 1.5 m | Mystery Build |
| Quack Day | P1 | every sound effect is a quack, water shots are little ducks | - |
| Rain Dance | P2 | rain, 1.2 s to stop, drops never dry | Feather Dash, Egg Snatch |
| Turbo | P2 | run speed x1.3, music +10 % | Mystery Build |
| Windy | P2 | 3.5 m/s gust that turns 90 degrees every 10 s, visible in leaves and flags | Counting Sheep, Mystery Build |
| Fog Bank | P2 | sight 24 m, no name tags beyond 12 m | rally, Feather Dash, Egg Snatch |

### 3.10 Dragons, cars, wings

| Dragon | Cruise / dash | Reach | Extra in events (P2) |
|---|---|---|---|
| Cinder | 20 / 37 m/s | 42 m | burning: +5 damage per second for 2 s |
| Skadi | 18 / 34 m/s | 43 m | target 35 % slower for 2 s |
| Veyra | 23 / 44 m/s | 46 m | chains to two more dragons (today's rule) |

Cars stay identical in handling (29 m/s, today's physics and tests). They differ in paint and horn. Wings: 12.5 m/s, dash 24 m/s for 0.84 s, 2.4 s cooldown, as today.

### 3.11 The festival director (pure function of seed, index, roster and history)

1. Deck: events that fit the head count, minus this festival's events and the room's last three.
2. Never the same type twice in a row. Among the rest, draw by the weights in 3.3.
3. If anybody has never finished a festival: event 1 is Hot Duck and no twists before event 3.
4. From event 2 on, last place picks one of the three drawn cards. No tap in 8 s: the Mayor takes the first.
5. Teams: snake draft by glow (1, 4, 5, 8 against 2, 3, 6, 7). With 2-3 people the board has one switch, **Friends: against each other / together**. Default is against.
6. **Open Island calls**: the first one 60 s after a second person arrives (90 s in solo), then 150 s after each event. A pill shows for 20 s: "Hot Duck at the Lily Stage. JOIN". One tap and you fly. Whoever ignores it is left alone. Play time x0.7, every fifth call is the Big Bath. The journal has a switch for calls.

### 3.12 New jobs for today's activities

| Today | New job |
|---|---|
| Sun shards, fishing, feeding, chests, arches, chimes, targets | odd jobs: +1 to +3 glow each during interludes, 12 at most, for people who do not want the crown. Always 2 XP |
| Three sun shrines, six dragon shrines, ducklings, nine rings | stickers with exclusive cosmetics (section 9) |
| Ducklings | the look of everyone who gets ducked, and the first companion |
| Wind rings, coast road, dragon duels, building, sky isles | the tracks and arenas of the events |
| Night switch | the festival drives the sky and puts the host's choice back afterwards |

## 4. The Locals (bots)

Locals use the same inputs, speeds, tanks and cooldowns as people and see only what a player sees. They fill a festival up to six by default (4, 6, 8 or off), never beyond eight, and always complete uneven teams. In rooms with two or more people their glow shows in grey: no crown, no medals, no Mosslight for them. In solo they compete for everything.

| Local | Looks like | Plays like | Readable mistake |
|---|---|---|---|
| Bram Barley | straw hat, big nose | runs at the nearest player | fires until the tank is dry, then shakes the empty pistol for 1.2 s |
| Nettle | green hood | keeps 20 m away, aims well | stands still and hums for 0.9 s before each burst |
| Otto | otter cap, swim ring | takes the water route | cannot pass a puddle without 2 s of splashing |
| Pip | tiny, giant backpack | collects anything shiny | runs through a fight for a clover, drops everything at the first hit |
| Grandma Fern | shawl, bucket | slow (x0.85), hits hard | dozes off for 2.5 s when nobody is within 10 m |
| Duke Crumb | moustache, cape | always hunts the leader | bows for 1.5 s after every duck |
| Juno | your colours | follows the nearest person | copies jumps half a second late, also as a sheep |

| Mood | Reaction | Aim error | Time firing | Prank after | Shots at people |
|---|---|---|---|---|---|
| Sleepy | 700 ms | 10 degrees | 35 % | 4.0 s | 35 % |
| Cheerful | 420 ms | 6 degrees | 55 % | 2.5 s | 50 % |
| Feisty | 260 ms | 3.5 degrees | 72 % | 1.2 s | 60 % |
| **Auto** (default) | starts Cheerful, moves half a step per event so that the best person finishes second or third of six among Locals | | | | |

- Mercy: at most two Locals on one person, never the last scrub, no Duck Toss on somebody who was ducked in the last 6 s.
- Driving uses today's `drive()` with cruise. Flying steers for the next ring or the egg with an offset error. As sheep they graze real clovers and hop in time, except Juno. As builders they place stored 7 x 7 blueprints with 20 % wrong blocks, as guessers they are right in 55 %.
- They talk in canned bubbles: "Mine!", "Not the hat!", "I meant to do that."

## 5. First 60 seconds from an invite link on a phone

| Time | Screen | The player | The friends |
|---|---|---|---|
| 0 s | cover art, progress bar, "Packing your umbrella". Playable within 5 s on a mid phone, the rest streams in | waits | pill: "Mia is on the way" |
| 5 s | sunrise. Mia hangs under an umbrella above the meadow and sinks towards her friends. No menu, no name form, no tutorial | looks | trumpet: "Mia dropped in!" A one-tap **Wave** bubble |
| 8 s | landed. A ghost thumb draws a circle on the left and goes away after 1 m of walking | walks | everyone runs the same way |
| 10 s | banner: MAYOR SAYS: JUMP IN THE CREEK! Arrow, 10 s ring | runs in | |
| 15 s | splash, confetti, "First!" The host sees a pulsing START THE FESTIVAL | laughs, gets pushed under | the host taps once |
| 18 s | card: HOT DUCK. Don't hold the duck! Three-frame picture | reads four words | |
| 22 s | BOING. Everyone flies to the Lily Stage | screams | eight arcs in the sky |
| 30 s | GO. Whoever holds the duck sees a red edge, an arrow to the nearest victim and "Touch somebody!" | runs | |
| 50 s | bang. Somebody is a duck and swims off, quacking | alive, or a heckler with a job | |

- Joining mid-event: the pill says "You are Pip now!" and Mia takes over that Local with its place and score.
- **Teaching rule**: one hint at a time, at the moment it is needed, four words at most, gone after one success, stored in `profile.seen`. Hints: Move, Hold to splash, Grab, Throw, Prank, Jump the wave, Hop!
- Your companion walks ahead towards the current goal. It is the compass for people who never look at a HUD.
- The first tap unlocks audio. Nothing depends on sound alone.

## 6. Screens and controls

One look: ink `#102A31` at 86 %, cream `#FFF5D9`, glow yellow `#FFE287`, 24 px corners as today. Rounded system font (`ui-rounded, system-ui`), weight 800. Event titles are hand-built outlined wordmarks. All strings in one file, names as plain text cut at 12 characters.

**Phone portrait, event**
```
+----------------------------------+
| ONVO bar (viewport.insets.top)   |
| (sun) Cloud King   0:47   [map]  |
| 1 Ana 21   2 You 18   3 Ben 9    |  three chips, yours always
|            CROWDED!              |  one banner, one line, 1.2 s
|                                  |
|             o o .                |  your drops, above your head
|              YOU                 |
| Ana ducked Ben                   |  feed, two lines
|                         (prank)  |  60 px
|  .-----.                (jump)   |  64 px
| ( stick )           ( SPLASH )   |  84 px, tank as ring
|  '-----'  (emote)                |  44 px
+----------------------------------+
```
**Phone landscape / desktop, team event**
```
+----------------------------------------------------------------+
| (sun) Splash War 1:12   MARIGOLD 64 [=====|===] 51 LAGOON [map]|
| W o  MID x  E x                                    feed, 3 rows|
|                                                                |
|  .-----.                                      (prank)  (jump)  |
| ( stick )   (emote)                               ( SPLASH )   |
+----------------------------------------------------------------+
   desktop: no stick, key hints on [E Splash] [Q Prank] [Tab Emotes]
```
**Gathering** (the world stays playable behind it) and the board behind "Options"
```
| Mia, Ben, Ana are here  +5 Locals |   | Day      [Short 10] [Full 15]      |
| [      START THE FESTIVAL      ]  |   | Friends  [Against] [Together]      |
| [Options]            [Invite]     |   | Locals   Off  4 [6] 8   Mood: Auto |
|  guests see: [ I'M READY ]        |   | Twists   Off [Some] Every event    |
```
**Podium with perk pick** / **last place picks**
```
|      2 Ana   1 BEN   3 Mia        |   |        YOUR PICK, 6 s              |
|   +24        +30       +19 glow   |   | [Cloud King][Egg Snatch][Heist]    |
| [Raincoat] [Quick Feet] [Big Tank]|   | others see: "Ben is choosing"      |
```
**Heckler, spectator** / **Results**
```
| You're out. Annoy them!           |   | THE MOSSLIGHT BURNS FOR BEN        |
| (stick)   [QUACK]      3 left     |   | 1 Ben 214   Butterfingers  +15     |
+-----------------------------------+   | 2 Ana 201   The Human Sponge       |
| Watching Ana            [<] [>]   |   | 3 Mia 176   Baa-d Actor            |
| [Cheer] [Boo]   You're in: 0:24   |   | Level 4 [====--]   New: Dot        |
+-----------------------------------+   | [ANOTHER DAY! 2 of 3]    [Island]  |
```

| Action | Desktop | Touch | Gamepad |
|---|---|---|---|
| Move, look | WASD, mouse (click or C captures) | left stick, drag anywhere on the right | sticks |
| Splash, bucket, breath, quack | E. In events also left mouse while captured | big button. Drag from it to aim while firing | RT |
| Grab, throw, act | E, label changes with the situation | same button, "Grab" pops up above it next to an item | X |
| Prank | Q or right mouse in events | prank button | RB |
| Jump, glide, climb | Space | jump button | A |
| Descend | Shift (Q too outside events) | down button | LB |
| Emotes | hold Tab | hold the emote button, slide | D-pad |
| Ready, join a call | Enter | tap the pill | Start |

- Esc or C frees the cursor. Free roam keeps every key from the README.
- Touch aim: today's magnet cone (13 % of the screen height around the centre), plus 45 % slower turning over a target.
- Emotes: Wave, Laugh, Dance, Cry, Point, Bow, Butt Wiggle, Quack. Bubbles: "Mine!", "Help!", "Sorry!", "Nope!".
- Everything stays inside the insets, targets are 44 px or more, and nothing covers the lower middle, where your character runs.

## 7. Art, sound, juice

**Direction: a storybook you can fall into.** Keep the low-poly shapes, blossom trees, sun hat with sprout and patchwork wings from the cover. Upgrade light, water, ground cover and character acting.

### 7.1 Light through the day (blend over 6 s at each phase change)

| Moment | Sun height | Sun colour, strength | Sky top / horizon | Fog |
|---|---|---|---|---|
| Dawn, Gathering | 8 | `#FFC58A` 1.6 | `#6FA9D8` / `#FFD9B8` | `#FBE3CC`, 40-260 m, mist on the creek |
| Morning, event 1 | 28 | `#FFE9C4` 2.4 | `#3E9FE0` / `#CDEFFF` | `#CFEAF2`, 60-380 m |
| Noon, event 2 | 62 | `#FFF6E2` 2.8 | `#1F86D9` / `#BFE9FF` | `#CBE9F5`, 80-430 m |
| Golden hour, event 3 | 12 | `#FFB25E` 2.5 | `#5B86C9` / `#FFC98F` | `#FFD3A1`, 50-330 m |
| Dusk, interlude | 2 | `#FF8F7A` 1.2 | `#3B3F86` / `#FF9E86` | `#C98FA8`, 40-280 m |
| Night, finale | moon 40 | `#9DB8FF` 0.9 | `#0E1638` / `#26366E` | `#26325F`, 35-260 m, fireflies, lanterns |

Teams: Marigold `#FFA51F` with a sun, Lagoon `#1C8FE3` with a wave. Pairs add Rose `#FF5C8A` with a flower and Fern `#7CC242` with a leaf. Always colour **and** emblem. Players keep today's eight colours.

### 7.2 What gets upgraded

- **Shadows**: real sun shadow around the player instead of the baked blobs, soft contact shadow under everyone.
- **Water**: shallow `#7FE3D2` to deep `#1C7E9C`, three gentle waves (0.12 m), foam where it is shallower than 0.35 m, sky reflection by angle, sparkle, ripples from feet, shots and ducks.
- **Grass**: instanced tufts in three heights with wind. They bend away from up to eight players and lie flat for 2 s after somebody runs through.
- **Sky and weather**: layered clouds with lit edges, god rays at dawn and golden hour, blossom petals, rain with ground splashes, fog bank, shooting stars, the aurora once all six dragon shrines are awake.
- **Travellers**: head at 45 % of body height, bigger hands and boots, five faces (happy, effort, shock, dizzy, smug), scarf with follow-through, squash and stretch on jump and landing. Wet stages: darker cloth, gloss, drips, one more per drop. The lantern on the back grows from 0.6x to 1.6x with rank.
- **Animations**: idle with two fidgets, run, lean, skid, jump, flail, glide, swim, aim, bucket swing, two-hand carry, duck overhead, throw, waddle, pop into duck (0.35 s), car seat and saddle, tumble, eight emotes, four podium poses.
- **Mayor Puddle**: toad, top hat, megaphone, balloon in the colours of the wings. His balloon floats over the next site under a beam of light: it is the waypoint.
- **Old Mossback**: mossy shell with a garden and a birdhouse, eyebrows of moss, eyes the size of a player. The eyes do the acting.

**Package.** `html` format. Mayor Puddle, Mossback, travellers, ducks and hats come as GLB files from Blender scripts in `art/blender/`, the island stays generated. No font files.

**Camera.** Event default 8.5 m back, field of view 55 (portrait 63), shoulder offset as today. Hot Duck 12 m and steep, whole pad in view. Cloud King 11 m, rim visible. Sheep 5 m and low. Egg Snatch as today's flight camera. Big Bath 13 m, field of view 62, turns 20 % towards his head. Each call opens with a 2 s fly-over of the site.

| Quality | High | Medium | Low (phone) |
|---|---|---|---|
| Pixels | 2.2 MP | 1.4 MP | 0.9 MP |
| Sun shadow | 2048, 70 m | 1024, 45 m | 1024, 28 m, characters only |
| Grass tufts | 24,000 to 55 m | 12,000 to 40 m | 5,000 to 24 m |
| Post | bloom, grade, edge smoothing, vignette | half-size bloom, grade | grade in the materials, sprite glow |
| Particles | 1,200 | 700 | 350 |
| Draw calls / triangles | 220 / 900k | 160 / 550k | 110 / 300k |
| Goal | 60 fps | 60 fps | 45-60 fps, never a full second below 30 |

### 7.3 Sound

Music is a small village band: ukulele, marimba, clarinet, tuba, hand claps, kazoo for the Mayor. Six cues that share one eight-note theme, the melody of the Chime Garden.

| Cue | Tempo, key | Use |
|---|---|---|
| Meadow | 92, G major | Gathering, Open Island. Night version at 76 with music box |
| Romp | 138, D major | Hot Duck, Splash War, Balloon Heist. Drums join in the Golden Rush |
| Gallop | 152, A major | Rally, Feather Dash, Egg Snatch |
| Sneaky | 104, E minor, pizzicato | Counting Sheep, Mystery Build. Stops dead on the whistle |
| Mossback | 120, C minor to C major | Finale, one layer per phase |
| Lanterns | 72, G major | Ceremony. The theme in full for the first time |

Effects: pump squirt x3, hit splat x3, drop pip rising by step, pop into duck, quacks x6 with a voice per player, fluff shimmer, dry click, refill gurgle, bucket whoosh and slosh, balloon wobble and burst, bubble trap and pop, bees, horn, shroom grow and shrink, honey squelch, spring BOING, flight scream (slide whistle), landing thud, crown pickup and theft sting, sheep baa x5 plus one bad human baa, headbutt, whistle, duck tick, duck bang, fountain turn, FLOOD, tyre squeal, spin, egg chime, crate thud, cart bell, guess ding, slap wave, inhale, sneeze, soap squeak, countdown, firework x4, lighthouse ignition.

The Mayor croaks one short croak per syllable over a text bubble. All of it can be synthesised, no voice recordings.

**Mayor lines** (one per 12 s at most): "Ducks are citizens too." / "Ana has discovered the creek. Again." / "That sheep is wearing shoes." / "The throne would like some privacy." / "I am told this is a race." / "Ben is choosing. We are all in danger." / "Nobody panic. The island is a turtle." / "Bless you." / "Still dirty. We tried." / "Same time tomorrow?"

### 7.4 Juice

| Moment | Picture | Feel | Sound |
|---|---|---|---|
| Every shot | stream with droplets, wet spot that dries in 3 s | tiny recoil | squirt |
| You hit somebody | splash crown, white reticle tick, a drop flies to their head | 40 ms hit-stop for you | splat, pip one step higher |
| You duck somebody | 24 feathers, squash to 0.4, pop to 1.2 | 90 ms hit-stop, small shake, banner DUCKED! | pop and quack |
| You are ducked | screen edge of water, camera drops to duck height | 120 ms slow-down | slide whistle, your own quack |
| Duck Toss | trail of feathers, dotted arc | field of view +6 | long falling quack, plop |
| Crown stolen | crown spins, beam jumps to the new head | 60 ms hit-stop for both | sting, "MINE!" |
| Hot duck changes heads | red ring around the new holder | pulse with each tick | tick speeds up |
| Bang | ring wave, feather rain | shake for everybody, 150 ms hit-stop | bang, one second of silence, quack |
| Late sheep hop | nothing at all. The shepherd has to see it | | one lonely hoof |
| Aquaplane | full spin, spray wall | camera roll 8 degrees | squeal, splash |
| Throne crowded | throne shivers and looks around | | grumble |
| Flipper wave | beach darkens, foam ring | shake grows with distance to him | low rumble, crash |
| Sneeze | petals in, then everything out | field of view +18, tumble | inhale, half a second of silence, ACHOO |
| Golden Rush | sky flash, gold rim on the HUD | timer beats each second | drums in |
| Glow gained | fireflies fly into your lantern | lantern bounces | one marimba note per five |
| Lighthouse lit | beam sweeps the island in the winner's colour, all grass flashes | 0.5 s of silence first | ignition, full theme, fireworks |

A "Reduce motion" switch in the journal turns off shake, roll and field-of-view kicks.

## 8. Rooms

### 8.1 Authority and feel

| Moment | You see at once | Who decides |
|---|---|---|
| Walking, driving, flying | always your own simulation, as today | you. The host checks speed and bounds and sends you back after a jump in position |
| Splash | water, sound, spark | the host, from your aim and firing flag against positions as you saw them. Drops appear only when confirmed |
| Being pushed, tossed, bubbled | - | the host sends one push, your client applies it to your own body |
| Grab, duck pass, crown | hand reaches, item glows | the host. First valid request wins |
| Points, glow, ranks | - | the host only |

- Motion with eight people in a free room: seven players at 10 per second plus one combined host frame at 15 (own pose, Locals, objects, hit list) = 85 of 120 per second. Firing is a flag in the pose. Host events at most 8 batches per second.
- Free of traffic, because they are functions of seed and festival clock: real sheep, throne path, balloon drift, cannon arcs, Mossback's attacks, weather.
- Checkpoint at each phase change, each elimination or capture (one per second at most) and every 5 s. Content: phase, event, clock left, seed, queue, twist, per person glow, look, team, ten stat counters, crown, wins, and up to 600 bytes for the event.

### 8.2 Joining late

| Phase | A joiner |
|---|---|
| Gathering, interlude | drops in by umbrella and plays |
| Call | flies with everybody |
| Event with Locals | takes over the lowest-scoring Local: same spot, side and score |
| Event with people only | Splash War: smaller team. Cloud King, Egg Snatch: drops in at zero if 25 s are left. Hot Duck: heckler. Counting Sheep: sheepdog now, sheep next round. Rally: free gunner seat, else the Mayor's balloon until heat 2. Balloon Heist: third pair of hands for the last pair. Feather Dash: starts with the last flyer. Mystery Build: joins the smallest crew |
| Finale | lands on the beach, pistol in hand |
| Ceremony | sits on the lawn with everybody |

A newcomer starts with 60 % of the last-placed player's glow. In control within 5 s, always.

### 8.3 Leaving, losing connection, host change

- **Leaves**: a Local takes over body, side and event score in the same second ("Pip, for Mia"). Glow is kept under the room's owner id. Reloading gives a new seat, so the owner id is what brings the glow back.
- **Connection lost**: the traveller sits down and snoozes. Not a target, drops what they carry. After 4 s a Local takes over in team events until they are back.
- **Idle for 25 s in an event**: a Local plays for them. Any input takes over again.
- **Host lost** (`hostReturnAt` is set): "Mayor Puddle is having tea", with the countdown. Clocks, Locals and scoring stop. Everybody can still walk, quack and dance. On return or transfer: 3-2-1 and on from the last checkpoint.
- **Room closed**: back to the solo island with "The festival was rained out. Your glow became XP."

### 8.4 Sizes

| People | What the director does |
|---|---|
| 1 | five Locals, solo or in a room. Results offer "Play with friends" (`game.openRoom()`) |
| 2 | Festival with four Locals, or Rivals. People on opposite sides unless set to Together. The board suggests Rivals |
| 3, 5, 7 | one Local completes teams, pairs and crooks. Locals off: the short side gets four drops instead of three and turns fountains 25 % faster |
| 4 | two against two, Locals optional |
| 8 | four against four, four pairs, two hot ducks, two shepherds, two eggs, no Locals |

At most eight travellers exist at any time, people and Locals together.

**Manifest**: category `party`, capacity 8, `min_players` 1, guests on. `room_start` stays `solo`: the creator's own island is the festival ground. Description: "One island day of ridiculous festival games. Splash your friends into ducks, bathe a giant turtle and light the Mosslight."

## 9. Scoring, awards, progression

### 9.1 Glow

| Source | Glow |
|---|---|
| Place, 2 people | 30, 14 |
| Place, 3 people | 30, 20, 12 |
| Place, 4 people | 30, 22, 15, 10 |
| Place, 5-8 people | 30, 24, 19, 15, 12, 9, 7, 5 |
| Two teams | winners 26 each, losers 12 each, best player of each side +4 |
| Pairs | 28 / 20 / 13 / 8 each |
| Multiplier | last event x1.5. Finale x2.5 (Full day x3) |
| Finale extras | success +15 for everyone, last scrub +20 |
| Crown Chase | +1 per 2 s, +10 at the horn |
| Mayor Says | +3 each, +2 for the first |
| Medals | 3 x 15. Different people from four players up |

People are ranked among people. Locals are skipped, except in solo. Ties share the better place. Typical short day with eight people: winner 187, last 92 [S].

### 9.2 Ceremony (32 s) and awards

Paper lanterns with the names rise over the lighthouse, height by glow (6 s). Three medals drop from the balloon, one at a time, with a line from the Mayor, and the lanterns climb (12 s). The highest one drifts into the lamp room, one beat of silence, and the Mosslight burns in the winner's colour (6 s). Then everyone gets a title card, so nobody leaves without a joke (8 s).

Three of these become medals (only with a clear winner), the rest are handed out as titles:

| Title | For | Title | For |
|---|---|---|---|
| The Human Sponge | ducked most often | Lost Tourist | furthest from the action on average |
| Rainmaker | most splashes landed | Sunday Driver | slowest rally heat |
| Friendly Fire Department | hit own side most | Baa-d Actor | caught first as a sheep |
| Duck Tosser | most ducks thrown | Professional Swimmer | longest in the water |
| Air Mail | longest flight against their will | Butterfingers | dropped the most |
| Crown Addict | longest under the crown | Suspiciously Dry | ducked least |
| Mayor's Pet | obeyed the most commands | Theatre Kid | most emotes right after a duck |
| Rebel | obeyed the fewest | Lap Dog | stayed closest to the same person all day |

### 9.3 Progression

XP = glow of the festival + 60 for finishing. Open Island events pay their glow as XP. Level n costs 120 + 12 x (n - 1). At 200 XP per festival that is level 2 after the first one, at least one level in each of the first ten, level 30 after 42 [S]. Cosmetics only, nothing for sale, nothing with power.

| Level | Reward | Level | Reward | Level | Reward |
|---|---|---|---|---|---|
| 2 | Duck: Rubber Duck | 12 | Hat: Chef | 22 | Hat: Beehive, three bees |
| 3 | Hat: Frog Hood | 13 | Dance: The Worm | 23 | Duck: Swan |
| 4 | Companion: Dot the Duckling | 14 | Wings: Barn Owl | 24 | Splasher: Trumpet |
| 5 | Dance: Chicken Strut | 15 | Duck: Disco Duck | 25 | Companion: Ember the Dragonling |
| 6 | Wings: Monarch | 16 | Splasher: Angry Fish | 26 | Trail: Rainbow |
| 7 | Hat: Mushroom Cap | 17 | Hat: Traffic Cone | 27 | Hat: Lighthouse, beam turns |
| 8 | Splasher: Watering Can | 18 | Companion: Baarbara the Lamb | 28 | Dance: Slow Bow |
| 9 | Duck: Pirate Duck | 19 | Trail: Bubbles | 29 | Wings: Aurora |
| 10 | Companion: Biscuit the Fox Kit | 20 | Wings: Stained Glass | 30 | Duck: Golden Goose, title "Mosslighter" |
| 11 | Trail: Petals | 21 | Dance: Robot | | |

What you turn into when you get ducked is a cosmetic slot. It is the one everybody looks at.

| Sticker | Exclusive reward |
|---|---|
| Win a festival | Hat: Champion's Lantern |
| Be ducked 50 times | Duck: Soggy Duck with a plaster |
| Survive five rounds of Counting Sheep | Hat: Sheep Wig |
| Light all three sun shrines | Trail: Sunbeams |
| Awaken all six dragon shrines | Wings: Dragon |
| Bring three ducklings home | Companion: The Triplets |
| Open all three sky chests | Hat: Treasure Chest |
| Catch 25 fish | Splasher: Moon Koi |

**Storage.** One key `profile`, below 2 KB: `{schema:1, xp, stickers, eq:{hat,wings,splasher,duck,pet,dance,trail}, stats:{festivals,wins,ducked,ducks,tosses,crownSec,sheep,fish}, seen}`. Written after a ceremony, a sticker or a change of outfit, once per 5 s at most. On a conflict, re-read and add this session's gains again. The game starts without waiting for it. Settings live in `settings`. Looks travel as seven characters per person: sent on join, kept in the checkpoint.

## 10. Order of work and proof

**P1, the game does not exist without it**: rulebook with ducking and Duck Toss. Director, cannon, phases, glow. Mayor Says and Crown Chase. Hot Duck, Splash War, Cloud King, Counting Sheep, Soggy Rally, Egg Snatch, The Big Bath. Ceremony and lighthouse. Seven Locals. Late join, takeover, host change. Rivals and Open Island calls. Block packing. HUD on phone and desktop. Day cycle, shadows, water, grass, faces. Six music cues. Profile with levels 2-12. Four pranks plus the shroom, four twists, two splashers.

**P2**: Balloon Heist, Feather Dash, Mystery Build (all three are on the owner's list, they ship as soon as P1 plays well). Perks, other pranks, twists and splashers, dragon extras, levels 13-30, stickers.

**P3**: Bath Night, companion tricks, weather in Open Island.

**Cut in this order**: P3, Reed Blower, dragon extras, twists beyond four, perks, Mystery Build. **Never cut**: the duck, the toss, Mayor Says, the turtle, the lighthouse.

**Shared event parts, to keep each event small**

| Part | Events that use it |
|---|---|
| Splash, drops, ducked | Splash War, Counting Sheep, Balloon Heist, Big Bath, Crown Chase |
| Push and fall | Cloud King, Hot Duck, Big Bath |
| Grab, carry, throw | Crown Chase, Balloon Heist, Egg Snatch, Big Bath, Duck Toss |
| Zone with timer | Splash War, Cloud King, Balloon Heist carts, clovers |
| Ordered gates | Soggy Rally, Feather Dash |
| Seeded path from the clock | sheep, throne, balloons, boss, cannon |

**Accepted when**
1. All 40 unit tests and the existing browser tests pass. Old solo saves load.
2. A joiner controls a character within 5 s in every phase and sees a goal within 8 s.
3. No person is without a useful input for more than 12 s at any point of a festival.
4. A short day with 2, 4 and 8 seats (people and Locals) runs 9:30 to 12:00 at normal tempo and reaches the results.
5. Killing the host's tab in Splash War and in the finale, then returning: same scores, clock within 5 s.
6. Worst-case island plus a full festival stays below 8,192 bytes.
7. Eight players firing at once: the host stays below 15 motion messages and 12 events per second.
8. 200 simulated festivals with eight Locals: no stuck phase, every Local scores in every event, last place before the finale reaches the podium in at least 10 %.
9. Screenshots of Hot Duck, Cloud King, Counting Sheep, the turtle and the lit lighthouse work as store images at 320 x 180.

**Main risks.** The rally's shooting from cars needs a new spray path, because today's rule refuses shots from vehicles (its test stays). The Lily Stage and Mossback's shell need one hook in `footing()`. Pushes act on bodies that each player simulates, so a push arrives one trip late: keep them short and let the shooter see the splash at once. Eight dragons at once in Egg Snatch is the heaviest scene and needs its own measurement on Low.
