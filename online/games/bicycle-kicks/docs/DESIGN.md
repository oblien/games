# Bicycle Kicks: online game design

Everything here is decided. `(sim)` = number checked with a small script (section 10.5 says how). `(target)` = value the
bot-vs-bot balance test has to reach. Units: metres, seconds, m/s. Names in CAPITALS are on-screen strings.

## 0. The decision

### 0.1 Three concepts

| Concept | For | Against | Verdict |
| --- | --- | --- | --- |
| A. Faithful 3v3 football with the original's eight actions | Closest to the source | Eight actions do not fit two thumbs. Plain ground goals win. The best player always wins. League of Football already covers serious arena football in this library | Rejected. Its nine lessons feed the hints in 5.2 |
| B. Keep-up duel, the ball must never touch the grass | Readable in one second, immune to ping, superb with 2 | No goals, no teams, thin as a whole evening | Kept as the mode **B.I.K.E.** |
| C. Airborne street football. How you score decides what it is worth. A clean bicycle kick freezes the street into a comic panel in which every person in the room has a job | The signature move IS the strategy. Each highlight involves everybody. Plays well at 150 ms | Stands or falls with readable air balls | **Chosen** |

### 0.2 Pillars (use them to settle every argument)

1. **The ball wants to be in the air.** Every mistake, save, tackle and throw-in sends it up, never dead.
2. **Every strike is a shared moment.** You see it coming, you can contest it, and the big ones involve the whole room.
3. **Failing is as funny as scoring.** Whiffs, pile-ups and balls to the face get as much animation as goals.
4. **The painting is alive.** People in the painted street react, complain and throw the ball back.

### 0.3 The whole game on one notebook page

- Goal along the ground **1**. Volley or header **2**. Bicycle kick **3**. Bicycle kick off a real bicycle **5**.
- Bicycle kick = ball above your head + your back to the goal + KICK when the ring turns gold.
- The ball left the park? The neighbour throws it back, high. No throw-ins, corners, offside or fouls.
- Your little brother Kevin is in goal. So is theirs. Both are called Kevin.
- Last 30 seconds count double. At 0:00 it is **not over until the ball drops**.

## 1. Pitch, fantasy, laughs, rematch

**One sentence.** Park football until dinner time: get the ball in the air, turn your back on the goal, and when your bicycle
kick connects the street freezes into a comic panel while your friends scream at Kevin which way to dive.

**Fantasy.** You are the kid who scored THE goal the whole street still talks about.

**Better with friends.** The lob comes from a friend, the header that ruins it comes from a friend, and the dive is chosen by
friends who disagree. Bots can play football. Only friends can shout "LEFT!" and mean right.

**What makes people laugh**
- Two players leap for the same ball, both miss, both land flat on their back, Kevin waves at his mum, the ball rolls in.
- BONK! A shot hits a face, the ball pops up, and somebody scores from it.
- PILE-UP! Kids on the ground are obstacles, so one trip in the box becomes four.
- DAD'S IN GOAL. A team far behind gets a father in slippers who answers his phone during attacks.
- The missed shot that lands in the cake, and the grandmother who throws the ball back harder than anyone shoots.
- BICYCLE BICYCLE KICK, the pun in the title, playable once per match.

**What makes them press rematch**
- **LOSERS PICK.** The losing side chooses the twist for the next match (3 cards, 3.8). Losing gives you power right now.
- First side to 3 matches is CHAMPIONS OF THE STREET. The tally is on the paper all evening.
- The highlight replay always ends on something somebody must avenge.
- Under 25 seconds from final whistle to the next kick-off.

## 2. Core play

### 2.1 Loop (one cycle is 6 to 10 seconds)

Win the ball -> beat someone (BURST) -> get it up (FLICK, lob, save, popper) -> everyone runs to the same ring on the grass ->
strike on gold, or jump and steal it -> freeze, goal, rebound or gag -> ball comes back high -> again.

### 2.2 The strike

An air ball flies on a known arc, so every client draws the same **drop ring** on the grass the moment it leaves a foot. An outer
ring closes onto it and flashes gold at the ideal press moment for the strike your current facing would give you.

KICK picks the strike whose ideal moment is closest to your press: high ball = header (facing the goal) or bicycle kick (back to goal), hip-high ball = volley.
After a standard flick the ideal presses are bicycle 0.77 s, header 0.83 s, volley 1.03 s `(sim)`, so a bicycle press that comes too late simply becomes a volley.

| Strike | Ball height at contact (ideal) | Facing | Wind-up | Ball speed GOOD / PERFECT | After contact | Goal |
| --- | --- | --- | --- | --- | --- | --- |
| Drive | below 0.35 | any | 0.12 | 14 to 21 by charge, gold 23 | nothing | 1 |
| Volley | 0.35 to 1.25 (0.80) | any | 0.20 | 22 / 24 | 0.15 landing | 2 |
| Header | 1.25 to 2.25 (1.90) | towards goal (within 70 deg) | 0.20 | 15 / 17 | 0.25 landing | 2 |
| **Bicycle kick** | 1.25 to 2.20 (1.75) | back to goal (beyond 70 deg) | 0.30 | 24 / 26 | 0.45 on your back | **3** |
| **Bicycle bicycle kick** | 1.60 to 2.80 (2.40) | any, launched from the saddle | 0.30 | 26 | 0.60 on your back | **5** |

| Timing error | Result |
| --- | --- |
| up to 60 ms | **PERFECT!** gold ink, top speed, gold panel in the freeze |
| up to 150 ms | GOOD, white panel in the freeze |
| up to 280 ms | OOPS! Scuffed: 9 m/s, up to 60 deg off target. Often funnier than a goal |
| later, or no ball in reach | WHIFF! The full leap, nothing there. 0.90 on your back after a bicycle |
| more than 350 ms early | Ignored. The button wiggles and says WAIT. Mashing never throws you on the floor |

- Reach: the leap closes up to 1.3 m to the contact point. Window multipliers: lob from a teammate x1.25, training wheels (5.3)
  x1.6, each further touch of your own juggle x0.90. Caps: PERFECT 110 ms, GOOD 260 ms.
- **Every wind-up is longer than the ping.** Your leap starts locally on press. The host schedules contact at press + wind-up in room
  time. If someone got there first, your leap simply becomes a WHIFF. No strike is ever rolled back on screen.
- **Contest rule: the earliest valid contact wins.** A jumping header meets the ball at 2.25 m, a bicycle kick at 1.75 m. On a standard flick
  that is 0.95 s against 1.07 s after the flick, pressed on the very same gold flash `(sim)`. A defender in reach who times it always beats you, so you need about 2 m of space.
- Two contacts within 40 ms = **CLASH!** Shockwave, both kids spin away for 0.4 s, the ball goes 2 m higher and the ring starts again.
- Shot target: your facing decides, snapped onto the goal within a 35 deg cone. Stick sideways at contact = that corner.

### 2.3 Eight ways the ball gets up

| Source | How | Arc |
| --- | --- | --- |
| FLICK standing | Pops straight up over your head | 7.8 up, apex 2.8 m, press at 0.77 s, contact 1.07 s `(sim)` |
| FLICK running | Rainbow flick, lands 2.2 m/s ahead of your run. Over an opponent = SOMBRERO! | 7.0 up |
| PASS held | Lob or cross, 6 to 18 m by hold time | apex 2.6 + 0.13 per metre. 10 m = 1.38 s, 15 m = 1.53 s to contact `(sim)` |
| Kevin's save | He holds slow balls. Anything over 18 m/s or at full stretch he slaps UP | apex 3 m, lands 3 to 5 m from goal |
| Slide tackle | Ball first or player first, it pops loose | apex 1.6 m |
| Body, face, CLASH | Shots over 16 m/s bounce off people | apex 3 m |
| Neighbour | Ball left the park, returns after 2.0 s near where it left, shadow shown the whole time | apex 7 m, HEADS! |
| Popper | One per pitch type, see 3.5 | 2.6 to 3.4 m |

**HOT ball.** Each different trick by one side without losing the ball (flick, sombrero, nutmeg, lob, header pass, juggle, clash won) adds 1 heat, at most 3. Each step makes shots 6% faster.
From 2 on the ball burns and Kevin is SCARED (3.7). An opponent controlling it for 0.5 s, or a ball rolling dead, cools it to 0.

Match start is a neutral high drop on the centre spot. After a goal the conceding side starts at the centre spot with 1.2 s of space.

### 2.4 The freeze

Triggers when a bicycle kick is GOOD or better, on target, within 14 m of goal, and 10 s have passed since the last freeze.
Outside those limits it is a normal very fast shot. A 5-point kick always freezes.

| Time after contact | What happens |
| --- | --- |
| 0.00 | Simulation and clock stop on every client. Panel borders slam in, BICYCLE! fills the page |
| 0.15 to 1.25 | **Picks.** Kicker: LEFT or RIGHT, and on a gold panel also CHIP. Each defender: DIVE LEFT or DIVE RIGHT, and on a gold panel also STAY. Kicker's teammates: lie with LEFT! / RIGHT! bubbles, which defenders see on the kicker's side of the panel |
| 1.25 to 1.40 | Panel shakes. This hides the 150 ms network grace. No pick from the kicker = corner of the stick, else far post. No vote at all = Kevin goes where the last kick went |
| 1.40 | Kevin dives where most defenders voted. Tie = the defender nearest to goal decides. Bot votes count half |
| 1.70 | GOAL!, FINGERTIPS! or DENIED! |

No dice. Perfect timing buys the kicker a third option, reading people decides the rest. Both sides see the panel colour.

| Panel | Options | Kevin guesses right | Kevin guesses wrong | Against blind guessing |
| --- | --- | --- | --- | --- |
| **White (GOOD)** | 2 corners | DENIED! He catches it. Counter-attack while the kicker still lies on the grass | GOAL! | 50% goals |
| **Gold (PERFECT)** | 2 corners + CHIP | FINGERTIPS! The ball pops up live in front of goal | GOAL! | 67% goals, the other 33% are a scramble |

Every option is equally good against a stranger, so there is no correct answer, only habits to read (solved as a game, `(sim)`. A first version let Kevin's STAY
half-cover both corners on white and STAY was then right 100% of the time. Do not bring that back). A casual player (90 ms timing spread) connects with 90% of free bicycle kicks,
half of them gold, and scores from about 53%. Picks go only to the host and stay hidden until 1.40.

### 2.5 THE BIKE

- Once per match, at a random moment between 1:45 and 0:45 left: ring-ring, a bubble BIKE!!, and a bicycle rolls to a stop on the halfway line, 2 m closer
  to the side that is behind.
- First touch mounts it in 0.25 s. You ride 8 s at 8.2 m/s with a 2.2 m turning circle. Opponents you hit tumble for 0.70 s, you lose 30% speed.
- Riding over the ball wheelies it 3.2 m up along your path. KICK in the ring = you leap off the saddle: **BICYCLE BICYCLE KICK!**, 5 points.
- A slide tackle into the wheel: CRASH! You fly, 1.0 s down, the bike is free again with the time it has left.
- After the leap the bike rolls on alone and ends up around a goalpost, in the hedge or in the sea.

### 2.6 Match timeline (Street Match)

| Clock | Beat |
| --- | --- |
| -3 s | Kids jog to their half, 3-2-1 written in chalk on the grass |
| 3:00 | Neighbour throws the ball in from her window. HEADS! |
| goals | Clock stops 3.2 s: celebration, caption, scorer's name. No replay during play |
| 1:45 to 0:45 | THE BIKE |
| 1:00 | Mum from the window: DINNER IN ONE MINUTE! |
| 0:30 | **LAST LIGHT.** Street lamps clunk on one by one, afternoon turns into floodlit evening in 4 s, music +12% tempo. EVERYTHING COUNTS DOUBLE |
| 0:10 | The side that is behind or level sees GET IT UP! |
| 0:00 | **LAST BALL.** Mum: DINNER! NOW! If the ball is on the grass the match ends. If it is in the air, IT'S NOT OVER TILL IT DROPS: play on until it touches the grass or Kevin holds it. Windows shrink 10% per touch, hard stop after 20 s |
| level | **NEXT GOAL WINS.** After 15 s a voice calls KEVIN! DINNER! and both keepers go home. After 45 s the goals grow 1 m every 5 s until somebody scores |

Total with stoppages: 3:30 to 3:50. Host options: SHORT 2:00, NORMAL 3:00, LONG 5:00.

### 2.7 Comebacks

| Tool | Rule | Checked effect `(sim)` |
| --- | --- | --- |
| Goal values | One bicycle kick erases a volley and a tap-in | about 5.3 goals and 12 to 13 points per match in total |
| **DAD'S IN GOAL** | 6 points behind and more than 0:30 left: Dad replaces Kevin until the gap is 2 or less, at most 45 s (his phone rings and he leaves) | in 37 to 47% of matches. At a gap of 4 it was 80%, too common to stay funny |
| Bike placement | 2 m closer to the side behind | |
| LAST LIGHT + LAST BALL | Double, then the drop rule | the side leading at 2:30 fails to win 21% of the time, against 10% without them |
| Bots | Bots on the side 4+ behind play one level up | |

The stronger side still wins 64% (60:40 chances) and 78% (70:30 chances). Exciting, not random.

### 2.8 Who needs whom, who ruins whom

| Together | Against each other |
| --- | --- |
| Your lob gives a friend x1.25 windows and both of you the style points | Jumping header beats the bicycle kick if you are close |
| PASS without the ball puts a PASS! bubble over your head. Bots and friends see it | BURST through the carrier steals the ball. A slide steals it, sends it up and trips people |
| Vote on the dive with your side's faces next to each choice | Lie to the defenders with bubbles while your friend hangs in the air |
| Keep the last ball alive in the air together | The leading side only has to get it onto the grass |
| Stand in front of a shot: TOOK ONE FOR THE TEAM | Kids on the floor are tripping hazards for everyone |

### 2.9 Strategies people will abuse, and what stops them

| Abuse | Answer |
| --- | --- |
| Flick and bicycle on the spot, all day | Any defender within about 4 m bursts in and heads it away. 0.90 s on the floor after a whiff |
| Long drives | Kevin saves everything beyond about 10 m unless he is bored, and slow balls he keeps |
| Endless juggling | x0.90 window per touch, and defenders jump |
| Parking in front of goal | Balls bounce off people and up, which is what the attackers want. Kevin is blocked by his own friends |
| Burst spam | 2.0 s cooldown shown as a filling chalk circle round your feet. A missed burst runs past the ball |
| Hogging the bike | 8 s, wide turns, one slide ends it |

## 3. Content

### 3.1 Modes

| Mode | People | Length | Winner | Why it is loud |
| --- | --- | --- | --- | --- |
| **STREET MATCH** | 1 to 8, teams, bots fill | 3:30 to 3:50 | Most points | Everything above |
| **B.I.K.E.** | 2 to 8, everyone for themselves. Best mode for exactly 2 | 75 s a set with 2 (first to 2 sets), 2:20 with 3, 3:20 with 4, 2:45 to 3:05 with 5 or 6, 2:25 to 2:40 with 7 or 8 `(sim)` | Last kid who has not spelled BIKE | Nobody else to blame |
| **LAST ONE IN GOAL** | 3 to 8, everyone for themselves, bots fill to 5 | 2:00 with 5, 2:45 with 6 to 8 `(sim)` | Winner of the final duel | The losers become the keepers of the final |
| **HEADS & VOLLEYS** | 1 to 8, together. Best mode alone | 1:45 to 2:40 `(sim)` | Beat your own record | Dad and Gran in goal |
| WARM-UP | Lobby, always running | - | - | A ball for everybody while you wait. Never an empty waiting screen |

Street Match format is automatic. The host can force 1v1, friends together against bots, or no bots.

| People | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Format | 2v2, 3 bots | 2v2 rivals, a bot each | 2v2, 1 bot | 2v2 | 3v3, 1 bot | 3v3 | 4v4, 1 bot | 4v4 |
| Pitch | S | S | S | S | M | M | L | L |

### 3.2 B.I.K.E.

The horse-game of the playground. Everybody stands on the chalk circle. The ball flies to one kid at a time. Miss it and you get a letter.

| Your answer to the ball | Flight | Your window | What it does to them |
| --- | --- | --- | --- |
| PASS: knee it on | 1.35 | x1.0 | Nothing. The safe one |
| KICK: smash | 0.85 | x0.8 | Window x0.78 |
| FLICK: moonball, leaves the screen, only its shadow grows | 2.20 | x0.8 | Ring hidden until 0.5 s before |
| BURST: NO-LOOK! Head turns to one kid, ball goes to another | 1.35 | x0.8 | True target shows after 35% of the flight. With two kids left it hides the speed instead (1.35 or 1.00) |
| KICK held, back turned: **bicycle kick** | 0.75 | PERFECT (60 ms) or you get the letter | Window x0.6, and missing it costs **two letters** |

No shot is simply best `(sim)`: between equal players each wins 48 to 54% against plain passing. The bicycle kick loses when spammed (36%) and wins when saved for the sixth touch or later (58%).

- Stick picks the receiver. No stick = the kid opposite. You cannot return to the sender twice in a row with 3 or more alive.
- Window starts at 200 ms and shrinks 7% per touch to at least 75 ms. Flight shrinks 3.5% per touch to at least 0.85 s. Average rally 9 touches `(sim)`.
- Catch-up: each letter you are behind the leader widens your window by 12%.
- 2 to 4 kids start clean. **5 or 6 start with the B, 7 or 8 with B-I.** With 5 or more alive a second ball joins after 25 s: SECOND BALL!
- Spelled BIKE? You get the bike. You circle the ring for the rest of the set and your bell (KICK, every 4 s) makes the timing ring
  of anyone within 3 m wobble for 0.3 s. Being out is a job, not a wait.
- Last two: windows shrink 9% per touch. Winner is carried by the others, bike bells ringing.

### 3.3 LAST ONE IN GOAL

- One goal, one ball, everybody against everybody, Kevin in goal. Score once and you are through: you hop on the wall and throw water
  balloons (every 5 s, tap a spot: pops the ball up 2 m or makes a kid slip 0.5 s).
- The last kid without a goal **goes in goal next to Kevin** for the rest of the game and dives with stick + BURST. With 7 or 8 kids the first two rounds send the last two.
- So the goal fills with bitter friends. Final: the last two duel in front of all of them, first goal wins.
- Assists do not exist. A header that lands on your rival's foot does.

### 3.4 HEADS & VOLLEYS

- Clock starts at 60 s. Only air goals count, a ground goal gets DOESN'T COUNT! Volley or header +5 s, bicycle kick +8 s, minus 0.6 s per keeper already beaten.
- Every 4 goals the next keeper comes out: Little Kev -> Kevin -> Kim -> Dad -> Gran. From Kim on, 1 to 3 bot defenders join.
- Alone you get Pia on the wing, who crosses when you call PASS!. With friends you cross for each other.
- Score is style points. The page shows your best, the room's best tonight and the keeper you reached. Beating Gran is the brag.

### 3.5 Pitches

| | CAFE CORNER | SARDINE BEACH | LAUNDRY ROOFTOP |
| --- | --- | --- | --- |
| Look | The original street: cafe, awning, hill road, old oak | Sand below the same town, turquoise bay, striped umbrellas, fishing boats | Terracotta roofs, sheets on lines, water tank, antennas, pigeons |
| Last light | Violet clouds, warm windows, lamps, fireflies | Pink sea, lantern strings, a lighthouse beam crossing the pitch every 6 s | Blue night, string lights, moon, lit windows |
| Ball bounce / roll slowdown | 0.62 / 3.2 | 0.35 / 7.0 | 0.70 / 2.4 |
| Time on the floor | x1.0 | **x0.6**, sand is soft | x1.1 |
| Popper (point-symmetric pair) | Garden sprinklers: 5 s on, 12 s off, pop 2.6 m, wet patch makes slides x1.3 | Inflatable crocodiles: whatever hits them leaves faster and 3.0 m high | Air vents: 3 s on, 5 s off, lift the ball to 3.4 m and hold it there |
| Pitch event | Biscuit the dog steals the ball every 60 to 80 s and runs in circles until someone catches him (BURST) | Every 35 s a wave washes one touchline and pushes ball and kids 2.5 m inward. Foam line warns 3 s ahead | Two washing lines: sheets hide the ball and slow it by half. Fence all round, almost nothing leaves the roof |
| Plays like | The honest one | Lobs and constant leaping, ground passes die | Pinball |
| Ball leaves the park, one gag plays | Flower pot, car alarm, awning bounce, picnic cake | Ice cream cone, sandcastle, sunbather's belly, boat horn | Pigeon explosion, TV antenna, sleeping cat, water tank leak |

Sizes: S 26 x 16 with goal 3.6 x 2.0. M 32 x 20 with goal 4.0 x 2.1. L 38 x 23 with goal 4.4 x 2.2. A fence 0.9 m high keeps low balls in play.
Gags are chosen by the host (id + kicker) and flown by each client to its own scenery, so scenery never affects fairness. A gag is worth 50 style.

### 3.6 The kids

All eight are free from the first second. Same base numbers, one perk each. Looks use the original's own mesh parts (10.4).

| Kid | Look (mesh parts) | Perk | Number | Scale | Voice pitch | Celebration |
| --- | --- | --- | --- | --- | --- | --- |
| NICO | Dark curls (21) | Sticky feet | Ball control radius 0.75 -> 0.90 | 1.00 | 1.00 | Shirt over head, runs into someone |
| PIA | Blonde long ponytail (30, 31, 50) | Postcard cross | Her lobs give x1.40 windows instead of x1.25 | 0.98 | 1.12 | Cartwheel |
| ZURI | Big curls (49) | Rocket | Burst cooldown 2.0 -> 1.5 s | 1.00 | 1.06 | Aeroplane |
| TEO | Tousled brown (18) | Rubber bones | Floor and tumble times x0.6 | 0.96 | 1.15 | The worm |
| MIMI | Topknot (24) + yellow backpack (32 to 39) | Backpack | Cannot be robbed from behind, 100 deg cone | 0.92 | 1.25 | Juice box from the backpack |
| BRUNO | Slicked back (27) | Big unit | Wins every CLASH and shove, run 5.6 -> 5.3 | 1.07 | 0.86 | Flexes, shirt too short |
| LOU | Headband curls (28) | Springs | Jump reach 2.25 -> 2.50 | 1.00 | 0.95 | Moonwalk |
| INES | Copper bob (29) | Cool head | PERFECT 60 -> 80 ms | 1.00 | 1.02 | Shrugs, walks away |

Bots and extras also use the looks swept (23), mop (25) and long straight (51). Two people may pick the same kid. The second one gets the alternative hair and skin set.

### 3.7 Keepers

He stands on the line between ball and goal centre and shuffles at 2.4 m/s, so a quick switch of play opens a corner. No dice: reaction, then dive.
Distances = how close you must be for a shot passing 1.5 m / 1.8 m beside him to go in `(sim)`.

| Keeper | Reaction | Dive reach in time | Stands wide | Full drive | Gold drive | Volley (+0.10 reaction) | Header |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Little Kev | 0.30 | 1.15 in 0.34 | 0.45 | 12.8 / any | 14.0 / any | 15.6 / any | 10.7 / any |
| **Kevin** | 0.20 | 1.45 in 0.30 | 0.55 | 8.3 / 9.6 | 9.1 / 10.5 | 10.9 / 12.3 | 7.4 / 8.4 |
| Kim, big sister | 0.17 | 1.60 in 0.28 | 0.55 | 7.1 / 8.2 | 7.7 / 8.9 | 9.6 / 10.8 | 6.5 / 7.3 |
| **Dad** | 0.22 | 2.00 in 0.34 | 1.00 | 6.4 / 7.5 | 7.0 / 8.2 | 8.9 / 10.0 | 6.1 / 6.8 |
| Gran | 0.10 | 1.50 in 0.26 | 0.60 | 5.4 / 6.5 | 5.9 / 7.1 | 7.8 / 9.0 | 5.3 / 6.1 |

| State, always visible | When | Effect |
| --- | --- | --- |
| BORED: sits down, picks daisies | Ball 14 s in the other half | Reaction x2.2 until the ball has been in his half for 0.6 s |
| SCARED: hides behind his gloves | Ball is HOT (2 different tricks before the shot) | Reaction +0.08 |
| HERO: chest out | 10 s after a save | Reach +0.15 |
| ON THE PHONE (Dad): HELLO? NO, I'M IN A MATCH | 3 s, every 15 s | Reaction x2, no diving |
| Down after a dive | 0.9 s, Dad 1.6 s | Open goal for rebounds |

### 3.8 Twists (LOSERS PICK shows 3 random cards, one per match)

| Card | Change |
| --- | --- |
| BEACH BALL | Ball twice the size, gravity x0.55, top speed x0.7 |
| BOUNCY BALL | Bounce 0.92, never rolls to a stop |
| TWO BALLS | Second ball enters after 20 s. A freeze freezes both |
| DADS IN GOAL | Both of them. They know each other and chat |
| NO KEVINS | Empty goals at 60% width |
| BIG HEADS | Heads x2.2, header reach +0.3, more BONK! |
| AIR ONLY | Ground goals do not count |
| WINDY | Gusts push air balls up to 2 m sideways, leaves show it 1 s ahead |
| MOON BOOTS | Gravity x0.7 for kids, jump reach +0.8, bicycle contact at 2.3 m |
| BIKE DAY | A bike every 35 s |
| WET GRASS | Slides go twice as far, turning at full speed slips |
| FROZEN KEVIN | Kevin holds an ice cream and only uses one hand: reach on his left x0.5, and you see which hand |

### 3.9 Constants (copy into `src/data.js`)

```js
export const PITCH = {
  S: { len: 26, wid: 16, goalW: 3.6, goalH: 2.0, perSide: 2 },
  M: { len: 32, wid: 20, goalW: 4.0, goalH: 2.1, perSide: 3 },
  L: { len: 38, wid: 23, goalW: 4.4, goalH: 2.2, perSide: 4 },
}
export const BALL = { r: 0.16, drawR: 0.19, g: 12, vMax: 26, drag: 0.03, fenceH: 0.9, fenceBounce: 0.7, bodyPopAbove: 16 }
export const KID = {
  run: 5.6, dribble: 5.1, accelTime: 0.20, radius: 0.38, height: 1.65,
  controlR: 0.75, controlMaxSpeed: 9, strikeReach: 1.3,
  burst: { speed: 10.5, time: 0.28, cooldown: 2.0, stealR: 0.80 },
  slide: { v0: 9, v1: 3, time: 0.55, recoverHit: 0.35, recoverMiss: 0.60 },
  jump: { rise: 0.18, reach: 2.25, air: 0.55 },
  down: { tumble: 0.70, bonk: 0.90, trip: 0.35, clash: 0.40 },
}
export const STRIKE = {
  drive:    { h: [0, 0.35],    wind: 0.12, v: [14, 21], gold: 23, floor: 0, pts: 1 },
  volley:   { h: [0.35, 1.25], best: 0.80, wind: 0.20, v: [22, 24], floor: 0.15, pts: 2 },
  header:   { h: [1.25, 2.25], best: 1.90, wind: 0.20, v: [15, 17], floor: 0.25, pts: 2 },
  bicycle:  { h: [1.25, 2.20], best: 1.75, wind: 0.30, v: [24, 26], floor: 0.45, whiff: 0.90, pts: 3 },
  bikebike: { h: [1.60, 2.80], best: 2.40, wind: 0.30, v: [26, 26], floor: 0.60, whiff: 1.20, pts: 5 },
}
export const TIMING = { perfect: 0.060, good: 0.150, scuff: 0.280, ignoreEarlier: 0.35, lob: 1.25, wheels: 1.6, juggle: 0.90, capPerfect: 0.110, capGood: 0.260, clash: 0.040 }
export const CHARGE = { full: 0.80, gold: [0.52, 0.64], overV: 26, overAngle: 25 }
export const PASS = { v: 12, holdFrom: 0.25, holdTo: 0.90, lobMin: 6, lobMax: 18, apex0: 2.6, apexPerM: 0.13, coneDeg: 50, lead: 0.35 }
export const FLICK = { still: 7.8, moving: 7.0, juggle: 7.4, carry: 2.2 }
export const HEAT = { max: 3, shotSpeed: 0.06, scaredAt: 2, coolAfter: 0.5 }
export const FREEZE = { range: 14, cooldown: 10, pickFrom: 0.15, pickTo: 1.25, revealAt: 1.40, resultAt: 1.70 }
export const MATCH = { length: 180, goalPause: 3.2, lastLight: 30, liftHint: 10, lastBallMax: 20, keepersLeave: 15, goalsGrow: 45, neighbour: 2.0 }
export const KEEPUP = { flight: 1.35, flightShrink: 0.965, flightMin: 0.85, window: 0.200, windowShrink: 0.93, duelShrink: 0.91, windowMin: 0.075, helpPerLetter: 0.12, secondBallAt: 25,
  letters: { 2: 4, 3: 4, 4: 4, 5: 3, 6: 3, 7: 2, 8: 2 } }
export const BIKE = { window: [105, 45], ride: 8, speed: 8.2, turnR: 2.2, mount: 0.25, pop: 3.2, bias: 2, crash: 1.0 }
export const DAD = { behind: 6, leaveGap: 2, max: 45, notInLast: 30 }
export const KEEPER = {
  littleKev: { react: 0.30, reach: 1.15, dive: 0.34, stand: 0.45, scale: 0.82 },
  kevin:     { react: 0.20, reach: 1.45, dive: 0.30, stand: 0.55, scale: 0.92 },
  kim:       { react: 0.17, reach: 1.60, dive: 0.28, stand: 0.55, scale: 1.04 },
  dad:       { react: 0.22, reach: 2.00, dive: 0.34, stand: 1.00, scale: 1.28 },
  gran:      { react: 0.10, reach: 1.50, dive: 0.26, stand: 0.60, scale: 0.98 },
}
```

## 4. Bots

Bots press the same buttons as people through the same input path. They are the other kids of the street, tagged CPU.
The three levels keep the original's names and lines.

| | JUST FOR KICKS | RECESS RIVALS (default) | SCHOOL CHAMPS |
| --- | --- | --- | --- |
| Line on the card | Take your time. Plenty of room to dribble. | Quick passes and a little pressure. | They close you down and aim for the corners. |
| Decisions per second | 3 | 5 | 8 |
| Reaction to a loose ball | 0.55 | 0.35 | 0.22 |
| Timing error, standard deviation | 170 ms | 100 ms | 60 ms |
| Strikes GOOD or better / PERFECT | 62% / 28% | 87% / 45% | 99% / 68% |
| Jumps to contest an air ball in reach | 25% | 55% | 80% |
| Burst steals per second next to the carrier | 0.3 | 0.7 | 1.2 |
| Kicker looks at the corner he will pick | 75%, honest | 45%, honest | 15% honest, 25% fake |
| Dive vote repeats the last side | 70% | 40% | 20% |
| Silly moments per minute | 3 | 1.5 | 0.5 |

**Roles**, re-assigned 5 times a second: CARRIER, RUNNER (sprints to the drop ring), OPTION (finds space, shows PASS! when free), GUARD (goal side).
Never more than one RUNNER per side, so bots do not swarm.

**Bots exist to make people look good**
- They pass to humans 1.4 times as often as the numbers say, and to someone who just joined within 5 s.
- A human within 14 m of goal with 2 m of space gets SET UP! and a lob. A bot never takes a strike that a human teammate is already running for.
- In the last 30 s a bot on a human's side crosses instead of shooting.

**Readable mistakes, each with a bubble and an animation**
MINE! MINE! (two bots bonk heads). Admires his own pass for 1 s, NICE ONE, ME. Bursts past the ball. Watches a butterfly. Full-power shot into the cafe, OOPS.
Waves back at the neighbour. Tries a bicycle kick on a ground ball and lands on his back.

## 5. First 60 seconds, invite link, phone

### 5.1 Storyboard

| Time | Screen | The guest does | The guest feels |
| --- | --- | --- | --- |
| 0 to 6 s | Paper page. A kid juggles a ball on a chalk line that draws itself = progress | Taps to keep the ball up. The count stays on screen | "Oh, I can already play" |
| 6 s | Camera swoops from the cafe balcony onto the pitch. Name tape slaps on: ANNA IS ZURI, TEAL | Nothing | "That is beautiful, and that is me" |
| 8 s | A yellow triangle and a pulsing ring mark her kid, two others run past. Ghost thumb bottom left: **Drag to run** | Runs | In control. No menu so far |
| 12 s | A bot plays the ball to her: YOURS! FLICK glows: **Pop it up!** | Taps FLICK | Ball goes up, ring appears |
| 13 s | Ring closes, KICK turns gold and shows an upside-down kid: **Now!** Window x1.6 | Taps | Leap, slow-motion, BICYCLE! |
| 14 s | Freeze panel. Circles on the goal: **Pick a corner** | Taps one | Heart rate |
| 16 s | GOAL! +3, her name in the caption, friends' bubbles WOW! | | First laugh |
| 25 s | Opponent has the ball. BURST glows: **Barge in!** | Steals or runs past | |
| 35 s | A friend's bubble PASS!. PASS glows: **Tap = pass, hold = lob** | Passes | |
| 45 s | Opponent's bicycle kick, now she votes: **Which way, Kevin?** | Votes, friends argue | Second laugh |
| 60 s | Has run, flicked, struck, stolen, passed and voted. Hints are gone | | Knows the game |

If no match is running the same steps happen in the warm-up: everybody has a ball and Kevin is in goal.

### 5.2 Hints: one at a time, only when useful, five words at most

The notebook strip from the original (key in a hand-drawn circle, sentence, yellow underline). Each hint leaves for good after you did the thing twice.

| Hint | Shown when | Touch | Keys |
| --- | --- | --- | --- |
| Run | Standing for 1.5 s | Drag to run | WASD to run |
| Flick | You have the ball, nobody within 2.5 m | Pop it up! | L Pop it up! |
| Strike | Ring in your reach | Now! (on gold) | K on gold! |
| Turn | Ring in reach, facing the goal, ball above 1.5 m | Turn your back for 3! | same |
| Burst | Carrier within 3 m | Barge in! | SPACE Barge in! |
| Pass | Teammate bubble visible | Tap = pass, hold = lob | J pass, hold J lob |
| Pick / vote | First freeze on each side | Pick a corner / Which way, Kevin? | arrow keys |
| Slide | Two missed bursts | KICK to slide | K to slide |

### 5.3 Training wheels

First match per player: windows x1.6, slower ring, first freeze gets 2.0 s of pick time. A small pair of training wheels sits on the name tag. They fall
off with a clink after 3 bicycle kicks or 2 matches, stored per player. The host grants them for at most 2 matches per seat, so there is nothing to abuse.

## 6. Screens and controls

UI language: torn notebook paper `#FEF7DD`, mint tape, ink writing, yellow highlighter, vermilion circles. Built on `shared/stage.js`, skin `comic`, with the
extracted fonts: Bangers (captions), Caveat (handwriting), Barlow Condensed (small labels) and the original lettering as logo.

### 6.1 Round, landscape (844 x 390 reference)

```
+----------------------------------------------------------------------------------+
|  ONVO bar: nothing below insets.top                                              |
|                    .-- torn paper, taped ---------------.                        |
|                    |  TEAL  4   (sun) 1:12   3  ORANGE  |                  [...] |  [...] bubble wheel, 48 px
|                    '-- match tally:  II   I ------------'                        |
|     sky, hill road, cafe                                                         |
|                               ( PASS! )                                          |
|     |=               o            o            ( (O) )  <- drop ring        =|   |
|     |=     x                 YOU v                    x                     =|   |
|    .---.                                                       [FLICK]           |
|    | o |  stick appears                                  [PASS]     [BURST]      |
|    '---'  under the thumb      ( hint strip )                ((KICK))            |
+----------------------------------------------------------------------------------+
```

The sun on the scoreboard sinks behind a paper hill: the clock is readable without numbers. Off-screen teammates and ball: small ink arrows at the edge.
Only your own cooldown is shown, as a chalk circle at your feet. No health bars, no minimap, no kill feed.

### 6.2 Round, portrait (390 x 844 reference)

```
+--------------------------+
| ONVO bar                 |
| TEAL 4 (sun) 1:12 3 ORNG |
|  sky, hill, cafe         |
|        |==goal==|        |   you always attack UP
|     x        o           |
|          ( (O) )         |
|    o   YOU v      x      |
|                          |
|      ( hint strip )      |
|                 [FLICK]  |
|  .---.     [PASS] [BURST]|
|  | o |       ((KICK))    |
|  '---'            [...]  |
+--------------------------+
```

### 6.3 Freeze

```
KICKER AND TEAM                                DEFENDERS
+--------------------------------------+       +--------------------------------------+
|  BICYCLE!                            |       |  WHICH WAY, KEVIN?                   |
|    kid upside down, ball on the boot |       |   over Kevin's shoulder: the kid     |
|    goal seen from behind him         |       |   hangs in the sky, head turning     |
|   ( LEFT )    ( CHIP )    ( RIGHT )  |       |  [DIVE LEFT]   [STAY]   [DIVE RIGHT] |
|  teammates: [LEFT!] [RIGHT!] bubbles |       |   Ben Tom                 Anna       |  live votes of your side
+--------------------------------------+       +--------------------------------------+
gold frame = PERFECT with CHIP / STAY, white frame = GOOD, corners only. Timer = ring round the ball. Left and right are as seen on YOUR screen.
```

### 6.4 Lobby

```
+--------------------------------------------------------------------------+
| BICYCLE KICKS lettering          the warm-up is live behind this page    |
| .-- notebook ----------------------------------.   .-- your kid -------. |
| | TEAL                 ORANGE        tonight   |   |   turntable       | |
| | Anna  ready          Ben           TEAL II   |   |  <   ZURI   >     | |
| | Tom                  CPU Lou       ORANGE I  |   |  Rocket: burst    | |
| | [ swap side ]        [ shuffle ]             |   |  again after 1.5 s| |
| | STREET MATCH  v    CAFE CORNER  v   3:00  v  |   |  hat boots trail  | |
| | Bots: RECESS RIVALS v     Twist: none        |   '-------------------' |
| '----------------------------------------------'                         |
|        [ INVITE ]        [[  READY 3/4  ]]        [ just play ]          |
+--------------------------------------------------------------------------+
```

"just play" folds the page away and leaves you in the warm-up, your ready state stays. Start: everyone ready, or the host presses KICK OFF (then 5 s, unready people are in too).
Solo title: [PLAY WITH FRIENDS] (opens the ONVO room), [QUICK PLAY], [HEADS & VOLLEYS], [STICKER ALBUM]. Phones in portrait: two swipe pages, kid first.

### 6.5 Results and rematch

```
+--------------------------------------------------------------------------+
|  DINNER TIME!        TEAL 9 : 7 ORANGE            tonight  TEAL II       |
|  .- REC (o) dad's camcorder -.   STREET LEGEND   Anna (Zuri)   640       |
|  | best moment, 5 s, looped  |   GRASS TASTER    Ben: 14 s on the floor  |
|  '---------------------------'   DELIVERED TO THE POST  Tom: 3 posts     |
|  ORANGE PICKS THE TWIST   [ BEACH BALL ]  [ TWO BALLS ]  [ DADS IN GOAL ]  7 s |
|  [[ REMATCH 3/4 ]]     [ change kid ]     [ lobby ]     2 new stickers   |
+--------------------------------------------------------------------------+
```

Whistle -> 0.6 s ink wipe -> replay, awards, twist and rematch on ONE page. Rematch starts when everyone pressed it or after 20 s with whoever pressed. Default pitch: the next one.
Replays are recorded and played locally (last 6 s of snapshots per highlight, best 2 kept), so they cost no traffic.

### 6.6 Watching

You only watch when a full room upgrades its format (8.1) or a B.I.K.E. set is running (then you ride the bike). Side camera, a strip YOU'RE ON TEAL AT THE NEXT KICK-OFF, bubbles work.

### 6.7 Controls

| Action | With the ball | Air ball in reach | Without the ball | Keys | Mouse | Gamepad | Touch |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Move / aim | Dribble, aim | Position, corner | Run | WASD or arrows | - | Left stick | Floating stick, left half |
| **KICK** | Hold, release on gold | Strike on gold | Slide tackle | K | Left | X / square | 88 px, thumb corner |
| **PASS** | Tap pass, hold lob | Pass it on first time | PASS! bubble | J | Right | A / cross | 64 px |
| **FLICK** | Pop it up | Juggle | Jump header | L or E | Middle | Y / triangle | 64 px |
| **BURST** | Beat a defender | Sprint to the ring | Barge and steal | SPACE or Shift | - | B / circle or RT | 64 px |
| Bubbles | hold and pick 1 of 8 | | | Q | - | LB | 48 px, top right |

- Four buttons on touch, in a diamond, 10 px apart, all inside `insets`. Options: stick side, button size S / M / L (both existed in the original).
- **Buttons change their picture**: KICK shows a boot, a slide, a volley or the upside-down kid. On gold the whole button flashes. This is the tutorial that never ends.
- Presses are bound to pointer ids. Losing focus releases everything. A press is sent with its room-clock time, the host accepts at most 250 ms in the past.
- Bubbles: PASS! MINE! SHOOT! LEFT! RIGHT! SORRY! WOW! HA HA! Free rooms have no voice, so these eight ARE the voice of the game: loud, big, with the kid's own sounds.

## 7. Art, sound, juice

### 7.1 Direction: stylised 3D kids in a painted street

Decided on evidence, not taste. The original's own assets are inside `file.riv` and decode cleanly: the kid (rigged, fingers, laced shoes, a dozen hair pieces), a full
bicycle, a backpack, the complete 3D town of the screenshot, a painted day plate and a painted floodlit plate with the same composition, and the GLSL of its shaders.
Sprites would throw that away and cannot do the freeze camera. So: **same kids, same street, same ink, new game.**

**View rule.** Scenery belongs to the camera, not to the pitch. Every player always attacks right (landscape) or up (portrait) with the cafe behind the pitch. The client
turns players and ball by 180 or 90 degrees, never the town. Every screen has the store-page composition, and "attack right" needs no explanation.

| Camera | Lens | Position | Notes |
| --- | --- | --- | --- |
| Sideline (landscape) | FOV 36 | 17 m from the action, 6.2 m high, pitch -14 | Phones 13.5 m. Follows 60% you, 40% ball. Opens to FOV 44 when you are over 12 m apart. Kids fill 13 to 18% of the height |
| Behind (portrait) | FOV 52 | 8.5 m behind, 7.5 m high, pitch -26 | Horizon in the top quarter |
| Freeze, kicker | FOV 58 | Low behind the kid, tilted 8 deg, slow orbit | Goal framed between the legs |
| Freeze, defenders | FOV 50 | Behind Kevin's shoulder | Kicker against the sky |
| Goal | FOV 30 | Pushes in on the scorer, 1.2 s | |
| Camcorder (replay) | FOV 34, hand shake | Picnic blanket | REC, date, tape noise from the original's viewfinder look |

**Light.** One warm key from the original's sun vector (-1.56, 1.0, -0.88), sky-blue fill, dappled leaf shadow moving slowly over the grass, soft contact shadow under every kid and the ball.
Last light: 4 s blend of sky plate, sun to `#5B6CC8` moonlight, window and lamp glow up, 4 warm lamp pools on the pitch, ball gets a faint rim so it never disappears.

| Palette (sampled from the original) | |
| --- | --- |
| Grass sun / mid / shade | `#B8CB57` `#90A84A` `#7A9838` |
| Trees deep, sky, cloud, roof, road | `#223321` `#1D88D8` `#FFFCB1` `#E36D3B` `#EEAC70` |
| Teal kit lit / shade, orange kit, rust kit | `#2FA79B` `#1F6C66` `#E17F36` `#A53A32` |
| Paper, tape, highlighter, vermilion, UI ink, line ink | `#FEF7DD` `#AEE6CD` `#F9D01E` `#E66442` `#1A3141` `#1D171C` |
| Night sky, horizon, cloud, window, grass | `#05257C` `#DE73A7` `#975FB6` `#F66E16` `#22584A` |

Teams differ by more than colour: teal has a solid foot ring and plain shirts, orange a dashed ring and a chest stripe.

**Surfaces.** Kids: head bone x1.18 and feet x1.12 so faces read at 60 px, two-tone cel shading with warm shadows, ink outline 1.5 to 2.5 px that wobbles at 8 fps, blinking eyes, hair and shirt follow through on leaps. Grass: painted albedo, short instanced
blades and flowers near the camera, chalk lines with gaps. Town: extracted mesh with its vertex colours and brush texture. Low quality swaps the town for the painted plate on a curved wall, which looks just as finished.
Beach and rooftop plates are rendered in Blender from the same town mesh with a painterly filter, day and evening from one camera so the blend lines up.

**Comic language, three sizes, never mixed up**
1. Scribble (Caveat, in the world, 0.8 s): `+60 nutmeg`, `WAIT`, `nice one`.
2. Bubble (Bangers, white, yellow halftone corner, tail to the speaker, 1.2 s, at most 3 on screen): kids, Kevin, street people.
3. Page (Bangers, full width, slanted, one at a time): BICYCLE! GOAL! DENIED! LAST LIGHT.

### 7.2 Animation set (14-bone rig, pose keys in code, 0.08 to 0.12 s blends)

| Group | Clips |
| --- | --- |
| Ground | idle, run, dribble, burst (0.28), stop skid, trip (0.35), tumble (0.70), get up (0.30) |
| Ball | drive, pass, lob, flick up, rainbow flick, chest, knee, head juggle, volley left / right, header |
| **Bicycle kick** | crouch 0 to 0.10, take-off with arms back 0.10 to 0.18, hips at 1.1 m and free leg up 0.18 to 0.28, **scissor contact 0.30**, hang 0.30 to 0.42, land on the back 0.55 with dust ring, goal: lies there arms wide / miss: starfish, one leg twitches |
| Contests | jump, slide, barge, clash spin, BONK (eyes swirl, 0.90) |
| Keeper | ready bounce, shuffle, dive left / right / low, stay, slap up, catch, throw, daisies, hide, hero, phone, sulk after goals |
| Bike | mount, pedal, lean, wheelie, saddle leap, crash, riderless roll |
| Joy and grief | 8 celebrations, team pile, kneel, hands on head, kick the grass, walk to dinner |

### 7.3 Street people

The picnic trio, the cafe guests, the pair by the bikes, Mum and the neighbour at their windows. Bubbles only, at most one every 6 s.

| Trigger | Lines |
| --- | --- |
| Ball in the flowers / cake / ice cream | MY FLOWERS! / THAT WAS THE CAKE! / MY SCOOP! |
| Sandcastle / antenna / pigeons | THREE HOURS! / I WAS WATCHING THAT! / (feathers) |
| Bicycle goal | DID YOU SEE THAT?! / I USED TO DO THAT / 9.8! |
| Whiff | OUCH / ARE YOU OK DEAR? / 2.1! |
| Post, twice in a row | THE POST IS TIRED |
| Neighbour throws | HEADS! / CATCH! / AGAIN?! |
| Time | DINNER IN ONE MINUTE! / IT'S GETTING COLD! / DINNER! NOW! |
| Kevin leaves | KEVIN! DINNER! ... NOT YOU, THE OTHER KEVIN! |

### 7.4 Sound

Original clips, reused with pitch variation: `kick 1-3` `perfect 1-3` `tap 1-3` `trap 1-3` `bounce 1-3` `steal 1-3` `save 1-3` `net 1-3` `post 1-3` `grass 1-3` `street 1-3` `dash` `select` `goal` (3.4 s) `parkAir` (5.6 s stereo loop),
voices `effort 1-4` `giggle` `woohoo` `whoop` `aha` `dismay` `frustrated`, pitched per kid (3.6).

New, synthesised or built from the above: ring tick (rises over the last 0.4 s, so you can hear the gold moment), freeze slam and vinyl stop, heartbeat in the pick window, rocket whoosh, BONK, whiff slide-whistle,
body on grass, clash cymbal, bike bell, chain, crash, lamp clunk x4, Mum and neighbour as muted-trombone babble, dog bark, wave, vent, pigeons, page turn, pencil scribble, tape rip, sticker press.

| Music (own, rendered offline as loops, 2.5 MB in total) | Feel | BPM |
| --- | --- | --- |
| Warm-up | Nylon guitar, whistled tune, hand claps | 92 |
| Street Match, 3 layers added by excitement (calm, ball in the last third, HOT) | Bossa guitar + shaker, bass + claps, melodica + trumpet stabs | 116 |
| Last light | Same tune, brushed drums, organ, faster | 130 |
| B.I.K.E. | Plucked strings and bicycle bells, one bar added per 4 touches | 104 to 140 |
| Results | Accordion and guitar, 20 s, two endings (won / lost) | 100 |

The freeze ducks everything to a low-passed heartbeat. A gold goal brings the music back on the downbeat.

### 7.5 Juice, tied to events

| Event | On your screen at once | For everybody |
| --- | --- | --- |
| Any press | Button squash, wind-up starts in the same frame | |
| Touch, pass | Ball squash 8%, 3 grass bits, `tap` | |
| Gold drive | 40 ms hit-stop, gold ink flash | Ink speed line on the ball |
| Flick | Ring drawn like a compass stroke | Ball shadow shrinks and sharpens |
| Volley, header | 50 ms hit-stop | Star burst, shake 0.15 |
| Bicycle PERFECT | Ring shatters gold | Freeze: colours to halftone, panel borders, heartbeat, BICYCLE! |
| Bicycle WHIFF | Slide-whistle | Dust ring, starfish, scribble score from the picnic |
| Goal 1 / 2 / 3 / 5 | Scorer push-in | Net bulge, petals / + confetti / + ink splash and lettering / + bike bell choir, everyone's kid jumps |
| Steal | 30 ms hit-stop | STOLEN!, ball jumps |
| CLASH! | 90 ms hit-stop | Shockwave in the grass, ball higher, shake 0.3 |
| BONK! | Screen edge stars if it is your face | Hat flies off, ball up |
| PILE-UP! (3 kids down within 3 m) | | Comic dust cloud with limbs, +20 style each |
| Post, bar | | Goal wobbles 0.6 s, POST! |
| Save | | Glove smack, Kevin looks surprised at his own hands |
| Ball leaves the park | Camera follows 0.5 s | Gag, bubble, HEADS! with growing shadow |
| HOT ball | Trail white -> yellow -> flames | Kevin hides |
| THE BIKE | Bell from its side | Everyone's kid turns their head |
| Dad arrives | | Slippers slap, orange cones shake at each step, DAD'S IN GOAL! |
| LAST LIGHT | | Lamps clunk on in a row, fireflies, tempo |
| Last ball in the air | Heartbeat per touch | Crowd counts the touches: ONE! TWO! THREE! |

Rules: hit-stop is visual only and at most 90 ms. Shake has an off switch, "calm effects" also removes flashes. Goals never hide the ball for longer than 1.2 s.

## 8. Rooms, joining, leaving

### 8.1 Table

| Situation | What happens |
| --- | --- |
| Join during a match | You take over a bot on the side with fewer humans within 3 s, no restart, 2 s without being tackled. No bot left (7th person in a 3v3): side camera until the next kick-off, then both sides grow to 4, chalk lines redraw to L in 1.5 s |
| Join during B.I.K.E. | You ride the bike round the circle until the next set |
| Join during LAST ONE IN GOAL | You sit on the wall with water balloons, you play from the next game |
| Join during HEADS & VOLLEYS | You are in at once |
| Leave or lose connection | A bot continues with your kid in the same tick, tag TYING SHOES. Score, style and awards stay on your seat. Back in time = control returns immediately, no pause for the others |
| No input for 12 s | Same bot, same tag. Any input gives control back |
| Host gone | ONVO's pause. Our screen: THE HOST IS TYING THEIR SHOES with the countdown. After the return or a transfer: score, clock, twist, format from the checkpoint, neutral high drop after 3-2-1 |
| Uneven sides, bots off | The smaller side gets Dad in goal for the whole match and burst cooldown x0.7 |
| Two people | 2v2 rivals with a bot each, or 1v1, or together against bots. B.I.K.E. is one tap away on the results page |
| Full room | 4v4 on L. Freeze votes with up to 4 opinions, captions limited to the ball's surroundings |
| Everybody left but one | Match continues against bots, INVITE appears on the scoreboard |
| Solo | Same code, bots, no waiting. PLAY WITH FRIENDS always visible on title and results |

### 8.2 Checkpoint (well under 8 KB)

Mode, pitch, twist, format, phase, clock, score, tally, per seat: side, kid, cosmetics, style, 16 award counters, letters. Saved at phase changes, goals and at least every 5 s. The ball in flight is not saved.

### 8.3 Traffic with 8 people, free room

| Stream | Rate | Room total |
| --- | --- | --- |
| Input (stick, buttons held) | 12 / s, silent when unchanged | 84 / s |
| Host snapshot: 8 kids, 2 keepers, ball, bike, dog, about 200 characters | 15 / s | 15 / s |
| **Sum** | | **99 / s of 120** |
| Presses, picks, bubbles as events to the host | about 2 / s per person | 16 / s of 160 |
| Ball launches, freezes, goals, captions from the host | about 3 / s | 3 / s |

A ball launch is one event `{t0, p, v, spin, by}`. Between touches every client computes the ball itself, so it is smooth at any ping and the ring is identical for all.

## 9. Scoring, awards, progress

### 9.1 Two currencies, never confused

**Points** win matches and belong to the team (1 / 2 / 3 / 5). **Style** is personal, decides STREET LEGEND, and never changes the result.

| Style | | Style | |
| --- | --- | --- | --- |
| Bicycle bicycle goal | 500 | Lob that a teammate strikes | 40 |
| Bicycle goal | 200 | SOMBRERO! | 40 |
| Volley goal / header goal | 100 / 80 | CLASH won, shot blocked with the body | 40 |
| Assist for an air goal | 80 | Bicycle clearance | 40 |
| Right dive vote | 80 | Bicycle attempt that connects | 30 |
| NUTMEG! | 60 | STOLEN! | 25 |
| Jump header against a bicycle kick | 60 | PILE-UP!, each kid in it | 20 |
| Street gag hit | 50 | Successful juggle touch | 10 |
| Ground goal | 40 | Same trick again within 10 s | half |

### 9.2 Awards: everybody gets exactly one, funniest first

Pick for each person the award with the highest score relative to its threshold, no award twice. Bots win only what no human qualifies for.

| Award | For | Threshold |
| --- | --- | --- |
| STREET LEGEND | Most style | best |
| GRASS TASTER | Seconds on the floor | 10 |
| DELIVERED TO THE POST | Posts and bars hit | 2 |
| MAGNET FACE | Balls to the face | 2 |
| AIR MILES | Seconds airborne | 12 |
| CAKE DESTROYER | Balls out of the park | 3 |
| MIND READER | Right dive votes | 2 |
| WRONG WAY | Wrong dive votes | 3 |
| BIG LIAR | Fake LEFT! / RIGHT! before a goal | 1 |
| PICKPOCKET | Steals | 4 |
| POSTCARD | Lobs that were struck | 3 |
| PARTY POOPER | Bicycle kicks headed away | 2 |
| HUMAN WALL | Shots blocked | 3 |
| BALL? WHAT BALL? | Whiffs | 3 |
| FELL OFF THE BIKE | Bike crashes | 1 |
| KEVIN'S NIGHTMARE | Points scored | 6 |
| LOUDMOUTH | Bubbles | 15 |
| MUM'S FAVOURITE | Nothing else fits. Clean shirt, no tackles | fallback |

### 9.3 Sticker album

A paper album with 4 pages of 8. Stickers press in with a smack on the results page. No XP bar, no currency, nothing that affects play.

| Page | Stickers |
| --- | --- |
| IN THE AIR | First bicycle kick. 10 bicycle goals. PERFECT x3 in a row. Goal from a neighbour throw. Goal in the last ball. Bicycle bicycle. Win a CLASH in the box. Volley after a sombrero |
| WITH FRIENDS | First match with a friend. 10 assists for air goals. Lie a dive wrong. 5 right votes. Win 4v4. Champions of the street. Play all four modes in one evening. A goal with 3 different teammates |
| DISASTERS | 5 posts. Whiff in the last ball. Own goal. Ball to the face, then score. Pile-up of 5. Crash into a goalpost. All gags of one pitch. Lose 3 in a row and win the fourth |
| THE STREET | Win on each pitch (3). Beat Dad. Beat Gran. Win a B.I.K.E. set without a letter. Win as all 8 kids. Catch Biscuit 5 times |

| Stickers | Unlocks (look only) |
| --- | --- |
| 2, 6, 10, 14, 20, 26 | Hats: paper crown, traffic cone, swim goggles, chef hat, flower pot, golden cap |
| 4, 9, 13, 19, 25 | Boots and trails: chalk dust, bubbles, autumn leaves, comic stars, ink |
| 7, 12, 17, 23 | Celebrations: robot, sprinkler, sleeping, tightrope |
| 8, 16, 24 | Bike paint: mint, polka dots, gold |
| 11, 22, 32 | Bubble styles: thought cloud, spiky, gold ink. 32 also puts a gold star on your name tag |

### 9.4 Storage (`game.storage`, about 2 KB, written on results and when settings close)

```js
profile: { v: 1, kid: 'zuri', alt: 0, hat: 'cone', trail: 'chalk', party: 'robot', bubble: 'plain', bike: 'mint', wheels: 0, hints: 0b0 }
album:   { v: 1, got: [0, 3, 17], seen: [0, 3] }
stats:   { v: 1, matches: 0, wins: 0, bicycles: 0, bestStyle: 0, heads: { best: 0, keeper: 2 }, bikeStreak: 0 }
options: { v: 1, side: 'left', size: 'M', shake: true, calm: false, music: 0.7 }
```

If storage fails the game plays on with defaults and says nothing.

## 10. For the people who build it

### 10.1 Scope

| Must (this IS the game) | Should | Cut first |
| --- | --- | --- |
| Street Match 1v1 to 4v4 with bots, strikes, rings, freeze, neighbour, last light, last ball | LAST ONE IN GOAL | Biscuit the dog |
| THE BIKE and Dad | Sardine Beach and Laundry Rooftop with their poppers | WINDY, WET GRASS, FROZEN KEVIN |
| B.I.K.E. and HEADS & VOLLEYS | All 12 twists, all street gags | Water balloons |
| Cafe Corner, day and last light | Sticker album, cosmetics | HERO / BORED thought bubbles (keep the states) |
| 8 kids, 8 bubbles, hints, training wheels, awards, LOSERS PICK | Camcorder replay | Third music layer |

Manifest: `online: true, guests: true, capacity: 8, min_players: 2, category: sports, pointer_lock: false`, player `layout: immersive, orientation: any, room_start: fresh`. Format `html`.

Order: strike + ring + freeze first, with two clients and 150 ms, on a grey pitch. If that is not fun, nothing else matters.

### 10.2 Balance test, 200 bot matches per format in Node `(target)`

| Measure | Range |
| --- | --- |
| Goals per 3:00, Recess Rivals | 4.5 to 7 |
| Bicycle goals per match | 1.5 to 3 |
| Freezes per match | 3 to 6 |
| Share of time the ball is above 1 m | 35 to 55% |
| Longest stretch without a strike or save | under 14 s |
| Matches with Dad | 30 to 50% |
| Leader at 2:30 does not win | 15 to 25% |
| School Champs beat Just for Kicks | above 85% |

### 10.3 Risks

| Risk | Answer |
| --- | --- |
| Air balls hard to judge from the side | Ring on the grass + shadow + rising tick + button picture. Test with sound off and on a 390 px screen |
| Freeze gets old | 10 s cooldown, 1.7 s in total, three camera variants, and both sides choose every time |
| Too much text on screen | Three caption sizes with hard limits (7.1) |
| Strike decided late on slow lines | Press time in room clock, 250 ms acceptance, contact scheduled ahead, no rollback |
| Ten detailed kids | Draw only the visible parts (15 to 20k triangles per kid as delivered), simplified to about 4k on phones, town replaced by the plate on low |

### 10.4 What is inside `file.riv` (decoded and rendered, not guessed)

- `Forward` blob: header `u32 vertices = 26891, u32 attributes = 7189`. Then 24 bytes per vertex (float position, float normal), then 16 bytes per attribute
  (3 floats, then bytes bone A, part id, bone B, 0), then one `u16` attribute index per vertex. The three floats look like blend weight, u, v (not verified).
  `Triangles`: `u16`, the first 141,732 are the index list, the last 8 are not. Kid faces +x, y up, feet at 0, crown at 2.50, hair up to 2.67. Scale 0.66 gives 1.65 m. The bicycle is 1.54 long with 0.59 wheels: use it at scale 1.0, not 0.66.
- Bones by position: 0 hips, 1 belly, 2 chest, 3 head, 4-5-6 left leg, 7-8-9 right leg, 10-11 left arm, 12-13 right arm.
- Part ids: 0 skin, 1 shirt, 2 shorts, 3 socks, 4 to 16 shoes, eyes and base cap, 17 head, 19 pupils, 20 nose. Hair: 18 tousled, 21 curls, 22 cap, 23 swept, 24 topknot, 25 mop, 27 slick,
  28 headband curls, 29 bob, 30 long ponytail, 49 big curls, 50 fringe, 51 long straight. 26 and 31 hair ties. 32 to 39 backpack. **40 to 47 bicycle.**
- `Town` blob: header `146495, 30342`, 12 bytes per vertex (float position), 8 bytes per attribute (bytes 4 to 6 are RGB), `u16` attribute index per vertex. `TownFaces` starts with 11 `u32`: base vertex and index count
  of 5 groups (0/21426, 9709/112848, 52286/166158, 117819/46596, 130648/39882). Four groups follow at byte 44, the fifth is `TownNear`. About 129k triangles. Group 0 is sky dome and far land, group 4 the near touchline.
- `Park` and `Floodlit`: JPEG 2172 x 724, day and evening, same composition. Lettering: WebP 1536 x 1024 with alpha.
- Shaders `Forward`, `Pitch`, `Optics`, `Viewfinder` contain plain GLSL ES 3.00 and WGSL. Fonts: Bangers and Barlow Condensed Bold Italic name the SIL OFL in the file. Caveat (variable, 400 to 700) carries only its copyright line, its Google Fonts project is OFL: note that in `art/CREDITS.md`.
- The original's modes were Quick Play (first to 3), Local 2P, Online 3v3 / 4v4, Training (9 lessons), Free Practice. Captions kept: PERFECT! BICYCLE! DENIED! STOLEN! WIDE! POST! TOO LATE! TOO MUCH POWER!

### 10.5 How the numbers were checked

Scripts in `/tmp/claude-0/s/473610495019/scratchpad/bk-design/scripts/`: `numbers.mjs` and `tune.mjs` (arcs, keeper reach, 20,000 matches per setting, mode lengths),
`games.mjs` and `bike_tune.mjs` (freeze solved as a zero-sum game, B.I.K.E. shot balance and lengths), `sheet.mjs`, `render_mesh.mjs` and `measure.mjs` (mesh decoders, previews, sizes).
Arcs and keeper distances follow directly from these constants (air drag ignored). Match, B.I.K.E. and mode lengths rest on assumed rates (2.0 ground, 1.5 volley or header, 2.1 bicycle goals per match, 75 ms human timing error in B.I.K.E., hidden rings raising that by 30%, 55% of last balls airborne with a 22% goal chance).
Replace them with real bot matches (10.2) as soon as the simulation runs.
