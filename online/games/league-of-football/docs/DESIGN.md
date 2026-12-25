# League of Football: online design

Binding for PLAN.md and the build. Units: metres, seconds, m/s. "(modelled)" means the value comes from a numeric model of the
original ball constants (gravity 7.2, ground drag, spin) plus a Warden reaction model, not from a guess.
Every table in this file becomes one data module under `src/data/`, so tuning never touches code.

| Topic | Decision |
|---|---|
| Core idea | FLUX CHAIN. Every completed pass charges the ball. The third charge lights a 5 s fuse: score with it for a double goal, or it blows up whoever stands near |
| Players | 1 to 8. Each side has 1, 2 or 3 heroes plus 1 Warden (goalkeeper). Bots fill every empty place, all places can be human |
| Modes | League Match, Duel (made for 2), Chaos Cup (party), Cup Run (solo and co-op against bots). The lobby itself is a playable warm-up |
| Heroes | 6: Kira, Nova, Zane from the original, new: Brax, Pip, Ayla. One skill and one ultimate each |
| Arenas | Grand Colosseum (the original look), Skyforge, The Undercage |
| Length | 2 x 90 s of play (the original 180 s), about 4:45 from hero select to podium with five goals |
| Controls | Stick plus 5 buttons: SHOOT, PASS, HOP, SKILL, ULT. The original had a stick and 10 buttons on touch |
| Stadium | The 31 MB splat and its 5 MB engine are removed. New: Blender-built arena, instanced crowd, the painted panorama as far background |
| Download | 14 MB total, 5 MB until the first playable frame |
| Authority | Host browser simulates at 60 Hz and sends 15 snapshots/s. Every client flies the ball itself between kicks |

Kept from the original: the name, the three heroes with their numbers and element colours, Flux energy, FLUX CLASH, the three ultimates
and their names, the light 7.2 gravity with bending shots, banked corners with no throw-ins, the navy, gold and cyan stadium at dusk,
the gold HUD frames, music and sound effects.

---

## 0. Three concepts, one choice

| | A. Pure hero football | B. Hot ball | C. Broken stadium |
|---|---|---|---|
| Idea | Faithful 3v3 with abilities | Passes charge the ball until it becomes a bomb both teams fight over | The arena changes a rule every 40 s |
| Shouting | Only at goals | Every 20 seconds: "PASS!", "SHOOT IT!", "GET AWAY FROM ME!" | High, but the football disappears |
| With 2 players | Thin | Strong: walls, dodges and the Warden charge the ball too | Fine |
| Skill gap between friends | Best player decides | Weak players are needed: a pass is worth as much as a dribble | Random |
| Build risk | Low | Low: one number and one timer on the ball | Medium |

**Choice: B is the heart, built on A's football. C becomes one mode (Chaos Cup) and the golden goal.**
B puts one shared, visible, ticking stake on the pitch. Everyone understands it without text: the ball gets brighter, beeps faster, explodes.

---

## 1. Pitch

**One sentence:** 3v3 hero football where every pass overcharges the ball, so your team has to score with it before it blows up in your faces.

**Player fantasy:** I am the striker on the poster. My friends feed me a ball that is on fire, I bend it around a brass giant, the stadium goes white.

**Why it is better with friends**
- The strongest shot in the game cannot be made alone in 3v3. It needs three completed passes and carries the elements of the people who passed.
- The bomb belongs to nobody. It changes hands, and panic spreads by voice.
- Every ability works on teammates, rivals and the ball, so friends invent things together (Combo Book, 3.8).

**What makes people laugh**
1. The overcharged ball beeps in your own box and three people yell three different things.
2. A frozen friend is a curling stone. Anyone can shove him, also into the goal.
3. The Giant Ball rolls a rival flat. He crawls on as a pancake, and a Hurricane blows him away like paper.
4. The Warden dives heroically for one of Pip's fake balls.
5. Half-time cards are visible: giant head, tiny body with squeaky voice, springs under the boots.
6. After a goal everyone has 3 s of freedom. Rivals may slide-tackle the dancing scorer.
7. Bots panic with the bomb, run in circles and take themselves out.

**What makes them press rematch**
- One button. The series score ("Series 2 : 1") stays on the scoreboard all evening.
- Losers get REVENGE: they choose the arena and start the rematch with one free boost each.
- Everybody gets exactly one award, most of them teasing. Someone always wants to get rid of "Human Bomb".
- Nearly every match ends within one Flux goal, because a Flux goal counts double.

---

## 2. Play

### 2.1 The loop
- **10 seconds:** win the ball, look up, pass (+1), get open, receive, decide: one more pass for the double goal, or shoot now?
- **60 seconds:** one or two overcharges, one skill combination, one goal or one spectacular failure.
- **5 minutes:** build a silly loadout at half-time, survive SURGE, settle it in golden goal, laugh at the awards, rematch.

### 2.2 Flux Chain: the one rule everybody learns

| How the ball gains charge | | Condition |
|---|---|---|
| Completed pass | +1 | Teammate is the first to control it, at least 4 m of travel |
| Wall pass to yourself | +1 | Ball hits a wall, post, Rampart or bumper and you control it first within 2 s. Once per 1.5 s per player |
| Ankle breaker | +1 | A rival's slide misses you by less than 1.2 m while you have the ball |
| Warden throw or punt | +1 | Counts as a pass with the element Rune |
| Impatient crowd | +1 | Your team keeps the ball in its own half for 12 s, then again every 4 s. This is the anti-stalling rule |

A charge has the element of the passer. Wall passes and ankle breakers give your own element, Warden and crowd give Rune.

| Charge | Look | Shot speed | Extra | Goal value |
|---|---|---|---|---|
| 0 Cold | white | x1.00 | | 1 |
| 1 Warm | trail in the passer's colour | x1.10 | | 1 |
| 2 Hot | glow, low hum | x1.20 | FLIGHT effect of the last passer's element. Warden can parry, not hold | 1 |
| 3 OVERCHARGED | white-hot, ring of fire counts down, beeps from 2 to 10 per second | x1.32 | FLIGHT effect plus IMPACT effect of the shooter. A Warden who parries it is thrown into his net | **2** |

1. SHOOT spends all charge. PASS keeps it.
2. A steal keeps charge **and** fuse. You can rob a team of its double goal, or grab a bomb with 0.8 s left.
3. The fuse is 5.0 s (4.0 s in SURGE). Nothing resets it. Extra passes only change the last element.
4. Fuse at zero: **OVERLOAD.** Radius 5.5 m, both teams and Wardens. Everyone inside is thrown outward (7 m/s at the centre, 3.5 at the edge) and Knocked 1.4 s.
   The carrier leaves the ground at 7.5 m/s, flies 2 m high (bodies fall with gravity 14, only the ball uses 7.2) and is Knocked 2.0 s. The ball pops 5.6 m up with charge 0, 2.5 s in the air, free for a volley.
5. A Warden catch sets charge to 0. Passing a bomb back to your own Warden is the safe way out, and the crowd boos you for it. A loose ball keeps its charge for 4 s, then loses 1 every 2 s. A running fuse keeps running.
6. The first kick-off of a room's first match starts at charge 1, so everyone sees the first boom within about 20 s.

Pacing (modelled): three passes take 4.4 s on average. A carrier covers 44 m during the fuse. Start the chain too early and it blows before the box,
too late and there is no double goal. That is the whole tactic, and it takes ten seconds to feel.

**Charge buys distance.** Goal chance for an open full-power corner shot against a Pro Warden (modelled):

| Distance | Charge 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| 12 m | 81 % | 87 % | 83 % | 82 % |
| 16 m | 30 % | 47 % | 56 % | 62 % |
| 20 m | 3 % | 10 % | 26 % | 38 % |
| 26 m | 2 % | 3 % | 9 % | 13 % |

Defenders lower the close-range numbers by blocking. A tap shot (20 m/s) drops to 30 % at 12 m, so holding the button matters.

### 2.3 Football numbers

| Action | Values |
|---|---|
| Run / Flux sprint | 6.4 / 9.6, hero factors in 3.5. With the ball x0.92 |
| Acceleration / stop | 18.5 / 16.5 m/s2 |
| Flux energy | 100. Sprint costs 20/s (5 s, 48 m). Returns 16/s after 0.6 s. Completed pass +18, steal +24, goal +45 |
| Dribble | Ball 0.56 ahead when running, 0.95 when sprinting. Below 6.5 m/s the hero automatically keeps his body between ball and nearest rival |
| Trap | Radius 1.2, height up to 1.2, ball slower than 22 m/s. A faster ball bounces off at 35 % speed: that is a block |
| PASS tap | Best teammate inside 50 degrees of the aim, with lead. Start speed = clamp(8.2 + 0.64 x distance, 12, 24): 10 m in 0.94 s, 18 m in 1.45 s (modelled) |
| PASS hold 0.25 s | Lob, 3.2 to 5.2 m high, 1.8 to 2.4 s in the air |
| PASS without ball | CALL: flare over your head and an arrow on every teammate's screen for 2 s. Bots obey |
| SHOOT tap | 20 m/s at the better corner |
| SHOOT hold | 20 to 27 m/s over 0.8 s. Release between 78 and 88 % = PERFECT: no aim error, +5 % speed |
| Aim error | 1.5 degrees, +2 while sprinting, +2.5 with a rival within 1.5 m |
| Aftertouch | Keep steering after the kick. Sideways pull of 11 m/s2 that fades to 0 over 0.8 s: 0.9 m on a 10 m shot, 1.5 m on 16 m, 2.4 m on 22 m (modelled) |
| One-touch | SHOOT or PASS pressed up to 0.35 s before the ball arrives: played first time, +8 % speed |
| Volley | SHOOT in the air with the ball within 1.6 m: 24 to 30 m/s. Header, side volley or overhead kick follows from the ball position |
| HOP | 0.78 high, 0.68 long, safe from slides between 0.08 and 0.56, cooldown 0.9. In a sprint: Flux Leap, 2.35 high, 1.32 long, costs 25 Flux |
| TACKLE = SHOOT without ball | Running: poke, reach 1.3, cooldown 0.8, no knockdown. Sprinting: slide, 0.24 wind-up with a boot glint, then 4.2 m at 12 m/s. Hit: carrier Knocked 0.9. Miss: 0.7 on the grass |
| Shoulder steal | A rival within 0.58 of an unshielded ball for 0.12 s takes it. 0.85 s of grace after every trap |
| FLUX CLASH | Two rivals reach a loose ball within 0.10 s of each other, both closing at 2.2 or more: explosion, both recoil at 8.5, ball rockets sideways. Cooldown 1.6 |
| Ball | Radius 0.22 (the original 0.165 is a dot on phones), wall bounce 0.74, turf bounce 0.72, corner cut 4.2 |

### 2.4 Status effects
Losing control is funny only when it is short. Every state leaves you something to do.

| Status | Lasts | You can still | Ends early |
|---|---|---|---|
| Knocked | 0.6 to 2.0 | press SHOOT once to kick a ball lying within 1 m | a teammate runs through you: up at once, +15 points for him |
| Ice block | 1.2 to 2.0 | mash any button, 0.1 s less per press (max 0.6). Anyone can shove you, you slide at 8 m/s and knock rivals over | a teammate touches you for 0.4 s |
| Zapped | 0.5 to 0.9 | slide on with your momentum | |
| Lifted | up to 1.2 | steer 40 %, volley | landing |
| Pancake | 1.2 | crawl at 2.2 m/s, drift in wind | a teammate's touch pops you back up |
| Slippery | while on ice | everything: grip 15 %, top speed +30 %, slides go twice as far | leaving the ice |

After any status: 1.0 s immune. A second one within 4 s lasts half as long. Target: under 18 % of a match out of control.
Skills never hurt teammates. Overload, ice, Updraft and shoved ice blocks affect everybody.

### 2.5 League Match timeline

| Phase | Seconds | What happens |
|---|---|---|
| Hero select | 20, ends when all are ready. Rematch 8 | In the warm-up, see 5 |
| Walk-in | 4 | Camera sweep, silly team names, line-up |
| Kick-off | 3 | The Flux Crystal above the centre spot drops the ball from 9 m. Heroes wait outside a 6 m circle, the ball falls for 1.6 s: a jump ball. After a goal the conceding team starts with the ball instead |
| First half | 90 | Clock stops at every goal |
| Goal break | 8.5 | 0.8 slow motion, 3.0 free celebration, 3.2 replay (skipped when all humans press), 1.5 kick-off |
| Half-time | 12 | 8 to pick one boost card, 4 to walk out with it |
| Second half | 90 | Last 45 s are **SURGE**: ultimates charge twice as fast, the ball never drops below charge 1, fuse 4 s, music +6 % |
| Golden goal | about 20 to 45 | Only on a draw |
| Results | 24 | Final slam, Play of the Match, podium, awards, rematch |

**Win:** more points after the second half. A 6-point lead after half-time ends the match early.

**Golden goal:** the next goal wins. Both goals grow every 8 s by 0.8 m in width and 0.2 m in height, up to 12.8 x 4.0. Every ultimate starts at 50 or more, SURGE stays on.
At 0:40 the horn sounds **EMPTY NETS**: both Wardens leave their goals and storm forward as extra strikers.

### 2.6 Comebacks

| When | Help |
|---|---|
| You conceded | You kick off with the ball, +1 charge for each point you trail, at most 2 |
| Behind by 1 / 2 / 3 or more | Ultimate charges 15 / 30 / 45 % faster |
| Behind at half-time | 4 cards to choose from instead of 3. Behind by 2 or more: one of them is a Wild card |
| Any time | A Flux goal turns 1 : 2 into 3 : 2 |
| Match lost | REVENGE in the rematch: arena choice and one free boost |

### 2.7 How players need and disturb each other

| Depend on | Disturb |
|---|---|
| Pass and be passed to: charge, Flux energy, ultimate | Steal the ball together with its charge and fuse |
| Run through a fallen or frozen friend to free him | Stand in the lane: the pass dies and the fuse keeps burning |
| Pads for others: ice lane, Updraft, rising Rampart | Body-block a Flux shot. You fly into your own net, the ball does not |
| CALL and the lane line show who is open | Time out the bomb: hold them for 5 s and they blow up |
| Elements mix: the passer decides how the shot flies, the shooter what it does on impact | Kick the bomb into their group on purpose |

---

## 3. Content

### 3.1 Modes

| Mode | For | Teams | Length | Win | Special |
|---|---|---|---|---|---|
| **LEAGUE MATCH** | 2 to 8 | 1v1, 2v2, 3v3 plus Wardens | 4:45 | points after 2 x 90 s | half-time cards, SURGE, golden goal |
| **DUEL** | exactly 2 (others watch, winner stays) | 1v1 plus bot Wardens | 3 to 4 min | first to 5 points | whoever concedes picks 1 of 3 boost cards (5 s, rival watches). Up to 5 boosts, one card at most twice. After 4:00 of play: golden goal |
| **CHAOS CUP** | 3 to 8 | 2v2 or 3v3 plus Wardens | 2 x 100 s | points | every 40 s the crystal spins a reel: 3 s reel, 25 s broken rule, 12 s normal. No card repeats in a match |
| **CUP RUN** | 1 to 4 against bots | your team, bots fill | 5 matches x 90 s | win all five | after each win every human keeps 1 of 3 boosts. One second chance per run. Best goal difference is saved |

Host's house rules: team size (Auto, 1, 2, 3), arena (Auto or fixed), half length (60, 90, 120), bots (Auto, Rookie, Pro, Legend), boosts on or off.
Auto size: 1 human 2v2 with bots, 2 humans see two big tiles "DUEL" and "TOGETHER vs BOTS", 3 to 4 humans 2v2, 5 to 6 humans 3v3, 7 to 8 humans 3v3 with human Wardens.

**Chaos reel**

| Card | Rule for 25 s |
|---|---|
| LOW GRAVITY | Gravity x0.35, hops 2.2 times as high |
| ICE RINK | Whole pitch Slippery |
| TRIPLE BALL | Two more real balls, each with its own charge. Goals do not stop play |
| GIANT BALL | Ball radius x4. Faster than 6 m/s it pancakes whoever it rolls over |
| RUNAWAY GOALS | Both goals slide sideways, 7 m each way (4 m in the Undercage), 8 s per cycle |
| TINY TOWN | Everyone at 0.6 size, same speed, squeaky voices |
| BLACKOUT | Floodlights off. Only ball, team rings, effects and crowd torches glow |
| BUMPERS | Five bumpers (radius 0.9) rise from the pitch, kick everything away at 14 m/s and count as walls for wall passes |

**Cup Run opponents**

| # | Team | Heroes | Bots | Arena and twist |
|---|---|---|---|---|
| 1 | RUST BUCKETS | Pip, Brax, Zane | Rookie | Undercage. Their knees squeak before every slide |
| 2 | SNOWED IN | three Kiras | Rookie | Colosseum, ICE RINK all match |
| 3 | THE BALLOONATICS | three Aylas | Pro | Skyforge, LOW GRAVITY all match |
| 4 | IRON CHOIR | three Braxes | Pro | Undercage, their Warden is 1.3 times as big |
| 5 | THE POSTERS | Kira, Nova, Zane in gold | Legend | Colosseum at night, SURGE from the first second |

Team names are rolled in the lobby, the host can re-roll: "The" + Soggy, Damp, Unpaid, Flying, Polite, Nervous, Royal, Crunchy, Sleepy, Haunted, Turbo, Perfectly Legal
+ Pancakes, Llamas, Socks, Toasters, Interns, Potatoes, Geese, Wizards, Spoons, Dentists, Goblins, Umbrellas.

### 3.2 Arenas

| | GRAND COLOSSEUM | SKYFORGE | THE UNDERCAGE |
|---|---|---|---|
| Size, goal | 52 x 38, 6.4 x 2.45 | 44 x 32, 6.4 x 2.45 | 32 x 22, 5.2 x 2.2 |
| Auto for | 3v3 | 2v2 | 1v1, Duel |
| Gameplay | Pure football | Four corner vents throw anything 5.5 m up every 6 s after 0.8 s of steam | Ball bounces off everything, also the mesh roof at 9 m. Walls 0.86 |
| Look | Dusk, navy stone, gold ribs, cyan lamps. Statues of Kira and Nova, 14 m high, behind the goals, Zane above the tunnel | Brass platform over a sea of clouds at sunrise. Airships are the stands | Under the city. Black steel mesh, violet and teal lanterns, crowd pressed against the cage |
| Key / rim / haze | #FFE0B0 / #6EB8FF / #1B2550 | #FFC79A / #8FF0FF / #F2B8A0 | #C9A6FF / #38F0D0 / #120A24 |
| Pitch | emerald grass, ivory lines | blue-green moss, brass inlay lines | dark turf, glowing lines |

The **Flux Crystal** hangs over every centre spot. It drops the ball, shows score and chaos reel, and glows with the ball's charge. Even a player who is looking at the sky knows what is going on.

### 3.3 Warden zone
Colosseum 16 x 9, Skyforge 14 x 8, Undercage 11 x 6. The Warden may use his hands only there, holds the ball at most 3 s and cannot be tackled while holding.

### 3.4 Warden (bot or human)

| Human control | Effect |
|---|---|
| Stick | 6.2 m/s inside the zone. With no input he leans to the correct side of a dangerous shot, a hint for beginners |
| SHOOT | Dive towards the stick: 3.2 m in 0.5 s, gloves reach 1.0, recovery 0.45. With the ball: punt, hold for power |
| PASS | With the ball: throw to the aimed teammate, +1 charge. Without: CALL |
| HOP | Jumping catch, reaches 2.6 m |
| SKILL Rocket Fist, 10 s | Fist flies 9 m, punches the ball away at 20 m/s or knocks a rival over (0.6 s) |
| ULT Giant Mitts | 5 s with hands twice the size. Holds even Hot balls |

With 7 or 8 humans the two Wardens swap with a teammate at half-time and again in every rematch. In smaller rooms anyone may take the job with one tap in the lobby.

### 3.5 Heroes

| Hero | No. | Element | Job | Run | Sprint | Turn | Shot | Weight | Size |
|---|---|---|---|---|---|---|---|---|---|
| **KIRA** | 9 | Frost #9BE8FF | Playmaker | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| **NOVA** | 7 | Void #C04BFF | Finisher | 0.98 | 1.00 | 0.96 | 1.08 | 1.05 | 1.02 |
| **ZANE** | 11 | Volt #FFD84D | Winger | 1.03 | 1.06 | 1.15 | 0.96 | 0.90 | 1.00 |
| **BRAX** | 5 | Quake #FF8A3D | Defender | 0.93 | 0.93 | 0.84 | 1.12 | 1.45 | 1.16 |
| **PIP** | 13 | Boom #FF6FB5 | Trickster | 1.01 | 1.01 | 1.18 | 0.93 | 0.70 | 0.82 |
| **AYLA** | 22 | Gale #5EF2A8 | Aerial ace | 1.00 | 1.02 | 1.05 | 0.97 | 0.85 | 1.00, hop 1.35 times as high |

Values are factors on 2.3. Weight divides knockback. A hero is unique within a team, both teams may have the same one. Everything is unlocked from the start.
Kira, Nova and Zane are the human Legends. Brax, Pip, Ayla and the Wardens are the Forged, living brass machines without faces.

### 3.6 Skills and ultimates

| Hero | SKILL (cooldown) | ULTIMATE (100 charge) | How to beat it |
|---|---|---|---|
| KIRA | **FROST DASH** (8). Dash 7.5 m in 0.6 s, ball included. Leaves an ice lane 2.4 m wide for 4 s | **CRYO VORTEX.** 7.5 m around her: rivals become Ice blocks for 2.0 s, a loose ball flies to her feet, floor stays icy for 3 s | Hop off the ice. Leave the circle in the 0.5 s wind-up |
| NOVA | **VOID BLINK** (9). Teleport up to 5.5 m through heroes and Ramparts, ball included. Arrive within 1.6 m of a rival's ball: it is yours | **VOID SINGULARITY.** Black hole up to 12 m away pulls rivals and ball for 1.4 s (radius 8), then throws rivals out at 12.5 and the ball to Nova | Watch the after-image, she looks where she lands. Flux Leap out of the pull |
| ZANE | **VOLT SURGE** (8). 2.0 s at 12.5 m/s without Flux cost. Touching a rival Zaps him 0.5 s and frees the ball, two rivals at most | **THUNDERSTRIKE.** 5 s: speed x1.3, cannot be Knocked, his next shot flies at 38 m/s and Zaps the Warden | Hop: Surge hits the ground only. Bait the shot into a Rampart |
| BRAX | **RAMPART** (11). Stone wall 5.0 x 1.9, 2.2 m ahead, 3.5 s. The ball bounces off at full speed. Whoever stands on the spot is tossed 3 m up | **EARTHSHAKER.** Leaps and slams: a ring runs 12 m at 14 m/s, grounded rivals are thrown up 1.2 s, a ball on the grass pops 5 m up | Break the wall with one Flux shot. Hop over the ring |
| PIP | **FAKE OUT** (10). The ball splits into three identical ones for 2.5 s. Only his team sees the real one outlined. Touching a fake: pop, confetti, Zapped 0.5 s | **BIG BALL.** 6 s with a ball of 4 times the radius. It pancakes rivals, only Pip's team can push it, Wardens cannot hold it | Look at which ball his friends chase. Stand behind a Rampart |
| AYLA | **UPDRAFT** (9). Whirl 3.5 m ahead, radius 1.8, 4 s. Throws every hero and ball 4.2 m up. SHOOT up there is an aimed volley | **HURRICANE.** 6 s of wind towards the rival goal: ball gets 5 m/s2 in the air, 2.5 on grass, rivals run 25 % slower against it, her team 15 % faster | Keep the ball low and pass across the wind |

Dash, blink, surge and hop react instantly on your own screen. Everything that hits others has a 0.15 to 0.5 s wind-up with a ground marker in team colour.
Each original hero had a second skill behind a level lock. Cryo Wave and Rift Pull live on in the two ultimates, Arc Jolt in Volt Surge.

**Ultimate charge:** starts at 0. 0.45/s passive, pass +5 (receiver +3), steal +8, shot on target +6, goal +15, assist +12, save +10, ankle breaker +8,
conceding +8, being blown up +6. An active player reaches about 160 per match before bonuses, so 1 to 2 ultimates (modelled).

### 3.7 Elements on charged shots
FLIGHT comes from the last passer (charge 2 and 3), IMPACT from the shooter (charge 3 only). 7 x 6 pairs from 13 small effects.
The banner names both: "MIA'S ZIGZAG + LENA'S FREEZE".

| Element | FLIGHT: how it flies | IMPACT: what it does where it hits |
|---|---|---|
| Frost | BLACK ICE. Leaves a 1.6 m ice strip under its path for 3 s | FREEZE. Rivals within 4 m become Ice blocks for 1.2 s |
| Void | PHASE. Invisible and through heroes for 0.30 s, starting 0.25 s after the kick | IMPLODE. Pulls rivals within 6 m to the point, Lifted 1.0 s |
| Volt | ZIGZAG. Jinks 0.9 m left and right every 0.16 s | CHAIN. Zaps the three nearest rivals 0.9 s |
| Quake | CANNONBALL. Knocks blockers over, keeps 85 % speed | CRATER. Rivals within 5 m thrown up 1.0 s |
| Boom | SPLIT. Two fakes fan out by 9 degrees for 0.5 s | PARTY. Knockback 9 m/s, 1.5 s of confetti on the rivals' screens |
| Gale | BIG BEND. Aftertouch 2.2 times as strong for 1.2 s: 3.5 m on a 16 m shot (modelled) | TWISTER. Lifts rivals 3 m for 1.0 s |
| Rune (Warden) | LASER. No gravity for 0.6 s, +8 % speed | |

### 3.8 Combo Book
Discovered by playing. Each shows a banner, gives +40 MVP points and stays in your collection.

| Combo | Detected when |
|---|---|
| FULL HOUSE | Flux goal with three different elements in the chain |
| SLAM DUNK | Volley goal within 2 s of being thrown up by Updraft, Rampart or vent |
| PINBALL | Goal within 1.5 s after a bounce off a Rampart or bumper |
| BOWLING | Big or Giant Ball flattens two rivals in one roll |
| SPECIAL DELIVERY | You shove an Ice block over the goal line. No point, eternal shame |
| DEMOLITION | Goal within 3 s after an Overload |
| MAGIC TRICK | Goal while the Warden dives for a fake |
| EVENT HORIZON | Goal within 3 s after a Singularity gives you the ball |
| PAPER PLANE | A pancaked rival drifts 10 m in a Hurricane |
| TOOK ONE FOR THE TEAM | You body-block a Flux shot |

### 3.9 Boost cards
Every boost changes the body, so all players see what they are up against.

| Card | Effect | Price | Seen as |
|---|---|---|---|
| BIG HEAD | Volley and header reach +45 %, air shots +15 % | Hops 15 % lower | Head x1.9 |
| SPRING HEELS | Hop 1.9 m high, cooldown halved | Everyone hears you | Coil springs, boing |
| BANANA BOOTS | Aftertouch doubled | Straight shots drift 2 degrees | Yellow curved boots |
| STICKY TOES | Trap radius +45 %, shoulder steals take twice as long | Kicks 4 % slower | Pink gum threads |
| LONG LEGS | Slide +45 %, poke +30 % | 0.1 s longer recovery | Legs x1.25 |
| TINY TERROR | Size 0.62, sprint +8 % | Thrown 40 % further | Small, squeaky voice |
| HEAVY METAL | Sprinting into a carrier frees the ball, Knocked halved | Run 5 % slower | Size 1.2, clanking armour |
| ROCKET BOOTS | Sprint +10 %, Flux Leap half price | Turns 12 % wider | Flames at the heels |
| DOUBLE STAMP | Your next completed pass gives +2, every 10 s | | Glowing stamp on the boot |
| QUICK DRAW | Shot loads twice as fast, gold window 50 % wider | | Holster |
| ENCORE | Skill cooldown 30 % shorter | | Orbiting hourglass |
| LAST LAUGH | When you are Knocked, rivals within 3 m fall for 0.6 s | | Jester hat |
| WILD: GOLDEN SOCK | Your next goal counts +1. Whoever tackles you takes the sock | Everybody hunts you | One blinding golden sock |
| WILD: COLOSSUS | Size 1.5, no Knocked, no ice, until the end of the match | Run 12 % slower | The ground shakes |
| WILD: WIDE LOAD | The rival goal is 1.2 m wider for 40 s of play | | Posts groan apart |

---

## 4. Bots

Bots send the same input as people (stick, aim, five buttons) and see the ball 0.10 s late. They run on the host at 10 decisions per second.

| | Rookie | Pro | Legend |
|---|---|---|---|
| Run speed | x0.88 | x0.95 | x1.00 |
| Notices a change of possession after | 0.45 | 0.25 | 0.12 |
| Slides from / every | 2.2 m / 5.5 s | 3.0 m / 4.2 s | 3.6 m / 3.2 s |
| Hops over a slide | 10 % | 40 % | 70 % |
| Extra aim error | 9 degrees | 4 | 1.5 |
| Pass decision every | 0.9 | 0.55 | 0.35 |
| Uses skill or ultimate when it helps | 40 % | 75 % | 95 % |
| Follows the real ball in FAKE OUT | 33 % | 50 % | 70 % |
| With an overcharged ball | panics half the time | shoots within 20 m, otherwise passes | throws the bomb at you |
| Warden: reaction / dive speed / dive length / guess error | 0.36 / 5.2 / 2.1 / 0.60 | 0.27 / 6.0 / 2.4 / 0.42 | 0.21 / 6.6 / 2.6 / 0.28 |

The Warden stands 1.6 m in front of his line, between ball and goal centre. Saves are real contact between ball and gloves, never a dice roll. Charge 1 / 2 / 3 adds 0.05 / 0.35 / 0.55 m to his guess error, which is how the FLIGHT effects beat him.

**Auto level (default):** Rookie while every human has played fewer than 3 matches, otherwise Pro. It moves one step at half-time when the difference is 3 or more.

**Roles, reassigned every 0.5 s.** Own ball: Carrier, Support (other flank, 8 to 12 m away with a free lane), Anchor (behind the ball). Rival ball: Presser (nearest),
Marker (blocks the best passing lane), Anchor (goal side). In 2v2 the Anchor role is dropped, in 1v1 only Carrier and Presser exist. Same-team bots stay 4.8 m apart.

**People are the stars**
- Bots pass to humans with weight 1.6 and answer a CALL within 0.6 s when the lane is free.
- They leave a loose ball to a human who is not more than 1.2 times as far away.
- With a human in a better position they do not shoot. After a Knocked human they come and help him up.

**Readable mistakes**

| Mistake | What you see |
|---|---|
| Early slide | Knee squeak and boot glint 0.4 s before (Rookie), easy ankle breaker |
| Bomb panic | "NOPE NOPE NOPE" bubble, runs in circles, explodes |
| Fooled | Runs after the after-image or fake ball and looks around, confused |
| Overruns on ice | Arms windmill, slides past the ball |
| Tired press | After 6 s of pressing bends over for 1 s, hands on knees |
| Warden cheated | Falls the wrong way, slaps the grass |

**Characters.** Each bot has a name, one habit and at most one bubble every 6 s.
Rusty (slides too early), Baroness Boot (shoots from anywhere), Captain Sideways (passes, never shoots), Old Gregor (slow, always in the right place), Twinkle (hops without reason),
Professor Offside (points where everyone should run), Nibbles (chases the ball like a dog), Sir Naps (needs 1 s to wake up after every goal).

---

## 5. First 60 seconds from an invite link on a phone

| Second | Screen | Player does |
|---|---|---|
| 0 | Key art of Kira, gold progress bar: "Joining Lena's match. 3 friends are warming up" | waits, 5 MB |
| 5 | A light beam drops your hero into the live warm-up. Friends run around with name tags. A ghost thumb drags on the left: **DRAG TO RUN** | runs |
| 9 | A ball rolls to your feet. SHOOT pulses: **TAP TO SHOOT** | shoots, the Warden dives, the net ripples |
| 14 | PASS pulses: **PASS TO MIA**. Ball lights up, chime: "+1. Three make a BOMB" | passes |
| 20 | Hero strip slides up, six portraits. Tapping changes your body in the middle of a run. SKILL pulses: **TRY IT** | picks Pip, splits the ball in three |
| 32 | READY pulses. Friends' ticks appear. "Kick-off in 8" | taps READY |
| 40 | Camera sweep: "THE SOGGY PANCAKES vs THE UNPAID WIZARDS" | laughs |
| 44 | 3, 2, 1. The crystal drops the first ball, already at charge 1 | sprints |
| 48 | One line under the score: **GET OPEN**. A line on the grass from the carrier to you turns from grey to green | moves into the lane, receives, +1 |
| 55 | **2 of 3** ... **OVERCHARGED!** Ring of fire, beeping, the crowd gasps | shoots, passes in panic, or flies through the air |

There is no tutorial screen. Prompts are at most 5 words, sit on the control itself, disappear when done and never return (saved in `profile.seen`).

| Prompt | Shown when | Done when |
|---|---|---|
| DRAG TO RUN / WASD TO RUN | first spawn | moved 3 m |
| TAP TO SHOOT | first ball at your feet | one shot |
| PASS TO MIA (nearest friend) | next ball | one completed pass |
| HOP! | a rival winds up a slide within 4 m, first 3 times | hop pressed |
| TRY IT | skill ready, warm-up | skill used |
| HOLD = POWER | after 5 tap shots | one held shot |
| STEER TO BEND | after your first held shot | bent a shot by 0.5 m |
| ULT READY | first full charge | used |

For a player's first 3 matches: trap radius +25 %, missed slides recover 30 % faster, and the one-line coach under the score:
GET OPEN, SHOOT, WIN IT BACK, ONE MORE PASS, KICK IT AWAY. A small leaf icon next to the name shows this help to everyone.
A returning player lands at second 5 with his last hero and without prompts.

---

## 6. Screens and controls

All HUD sits inside the `viewport` insets. Numbers and titles: Kenney Future Narrow (CC0). Body text: system font, 14 px or larger, dark plate behind it.
Frames reuse the original gold HUD art. Blue is always a circle, red always a diamond (rings, icons, map marks), so colour is never the only signal.

**Lobby = warm-up, desktop**
```
+------------------------------------------------------------------------------+
| BLUE The Soggy Pancakes      LEAGUE MATCH  v          RED The Unpaid Wizards |
| Lena  KIRA  ready            Skyforge  2v2            Omar  ZANE  ready      |
| Mia   NOVA                   Bots Auto                bot   PIP              |
| Warden bot  [take it]        [HOUSE RULES]            Warden bot  [take it]  |
|                                                                              |
|            LIVE WARM-UP: 3 balls, both Wardens, skills every 2 s             |
|                       Warm-up king: Omar 4                                   |
|                                                                              |
| [KIRA][NOVA][ZANE][BRAX][PIP][AYLA]   FROST DASH  dash, leave an ice lane    |
| [SWITCH TEAM] [LOOKS]   [PLAY WITH FRIENDS]        [ READY ]   Kick-off 0:12 |
+------------------------------------------------------------------------------+
```
PLAY WITH FRIENDS (`game.openRoom()`) is shown in solo. The countdown (20 s) starts when half of the humans are ready. The host can start at once.

**Lobby, phone portrait** and **round, phone portrait**
```
+----------------------------+      +----------------------------+
| (ONVO bar)                 |      | (ONVO bar)                 |
| BLUE 2     0:12      2 RED |      |  (o) 2   1:07   3 <>       |
| Lena v Mia | Omar v bot    |      |     (*)(*)( )  HOT         |
|                            |      |       GET OPEN             |
|      LIVE WARM-UP          |      |                            |
|                            |      |        pitch, attack up    |
|                            |      | < MIA                      |
| (stick)        PASS SHOOT  |      |                    v ball  |
|----------------------------|      |                            |
| KIRA NOVA ZANE BRAX PIP AY |      |            HOP SKILL ULT   |
| [TEAM] [LOOKS] [  READY  ] |      | (stick)      PASS  SHOOT   |
+----------------------------+      +----------------------------+
```

**Round, desktop** (phone landscape is the same without key hints, thumbs left and right)
```
+------------------------------------------------------------------------------+
| (ONVO bar)          [(o) BLUE 2 |  1:07  | 3 RED <>]                  [gear] |
|                          (*)(*)( )  HOT                                      |
|                            GET OPEN                                          |
| Lena > Omar  +1                                             Mia  NOVA  ult   |
| ZANE robbed BRAX                                            bot  PIP         |
|                                                                              |
| [portrait]  FLUX =======---                                                  |
|  KIRA Lena  shot power bar appears at your feet     [HOP] [SKILL] ((ULT 80)) |
+------------------------------------------------------------------------------+
```
On the pitch: team ring under every hero, name above humans, lane line, fuse ring around the ball, landing ring for high balls, arrows at the edge for ball, callers and bomb.

**Half-time**, **joining late** and **results**
```
+--------------------------------------+  +--------------------------------------+
| HALF-TIME  1 : 3                 8 s |  | (broadcast camera, live match)       |
| [BIG HEAD][SPRING HEELS][LONG LEGS]  |  | BLUE NEEDS YOU                       |
| [WILD: GOLDEN SOCK]  you trail by 2  |  | [ JUMP IN as BRAX ]    [just watch]  |
| picks appear live on the bodies      |  | hero can change at the next goal     |
+--------------------------------------+  +--------------------------------------+
+------------------------------------------------------------------------------+
| BLUE WINS 5 : 3                                              Series 2 : 1    |
| [ PLAY OF THE MATCH, replay ]           MVP OMAR on the podium, dancing      |
| [Omar MVP] [Lena Postman] [Mia Human Bomb] [Tariq Pancake] one card each     |
| +190 XP  =======---   Level 2: Bubble trail                                  |
| [ REMATCH 3/4 ]  [SWITCH TEAM] [HERO] [LOBBY]    Losers pick: (o)(o)(o) arena|
+------------------------------------------------------------------------------+
```
**Watching** shows score, clock, feed and charge pips, follows the ball from the touchline, and keeps a JUMP IN button in the corner whenever a bot is on the pitch. Tapping a hero follows him.
The rematch starts when more than half of the humans have voted, at the latest 20 s after the first vote. Everyone else is taken along.

**Controls**

| Action | Mouse and keys (default) | Classic keys (original) | Touch | Gamepad |
|---|---|---|---|---|
| Move | WASD | Arrows | floating stick, left 40 % of the screen | left stick |
| Sprint (Flux) | Shift | Shift or E | push the stick past 85 % | RT |
| Aim | pointer on pitch or goal, also height | move direction | stick, or drag on the button | right stick |
| SHOOT / TACKLE | left button | D | tap, hold, or drag for corner and height | B |
| PASS / CALL | right button | S | tap, hold for lob | A |
| HOP | Space | Space | HOP | LB |
| SKILL, ULT | E, Q | F, Q | buttons, drag to aim | X, Y |
| Emotes | hold T, or 1 to 6 | same | tap your portrait | D-pad |
| Camera Striker or Tactic | C | C | gear | right stick click |

Touch buttons, CSS px, centre measured from the right and bottom safe edge. Every gap is at least 10 px. Below 350 px width everything scales by 0.88. Mirrored layout for left-handers in the gear menu.

| | SHOOT | PASS | SKILL | ULT | HOP |
|---|---|---|---|---|---|
| Diameter | 84 | 64 | 60 | 60 | 52 |
| Right / bottom | 62 / 74 | 150 / 74 | 115 / 149 | 46 / 165 | 187 / 136 |

Emotes: HERE!, SHOOT!, SORRY, NICE!, HAHA, UH-OH, plus your dance. Pointer lock is not used.

---

## 7. Look and sound

**Direction:** a night match painted like the posters. Clean toon shapes, one warm key light, cool rim, thin dark outlines, gold and cyan only for architecture, saturated colour only for elements.
The words "Hextech" and "Arcane" from the old comments belong to another studio and never appear in the game. The "G" flags on the old cover are cropped or painted over.

**Camera.** Always "attack up", also for red. No manual turning, so both thumbs stay free.

| | Vertical FOV | Height / distance | Hero on screen |
|---|---|---|---|
| Striker, desktop 16:9 (default) | 48 | 5.8 / 10.5 | 17 % |
| Striker, phone landscape | 46 | 6.5 / 11.5 | 16 % |
| Striker, phone portrait | 70 | 11 / 12 | 7 %, about 54 px |
| Tactic | 45 | 19 / 17 | 7 % |

Focus is 65 % hero and 35 % ball, at most 6 m off the hero. When the ball is farther than 12 m the camera moves back 35 % and up 60 % within 0.6 s. In portrait the hero stands at 58 % of the height, above the thumbs.
Replay uses three shots: behind the ball, from inside the net, low from the touchline.

**Palette:** grass #2F7A4A to #4C9C5A, lines #F3E3B3, stone #0E1630, gold #E0B25A, lamps #4AE8FF, dusk #1B1440 to #E07A4B. Team blue #2E8BFF, team red #FF3B4E. HUD ink #0A1020, text #F4F7FF.

**Light:** one directional key with a 2048 shadow map over 30 x 30 m around the focus (1024 on phones, blob shadows on low), hemisphere fill, team-coloured rim in the shader, light shafts as cards, glow on ball, lamps and effects only.

**Characters**
- Kira, Nova, Zane: original models (6.4k triangles each, one 24-joint skeleton). The original paints the whole body in team colour, hair and skin included, as the screenshot shows. New: one painted mask per hero, team colour goes to shirt, shorts and socks only. Hair, skin and gloves stay.
- The Forged are built in Blender from rigid parts bound one to one to the same 24 joints, 5k to 7k triangles, no skin weights. **Brax:** basalt blocks in brass bands, furnace glow in the chest, shoulders twice as wide as the hips. **Pip:** round brass diving helmet with a glowing porthole, wind-up key on the back, huge boots. **Ayla:** white porcelain mask with two mint slits, feather cape of eight stiff planes, long legs. **Warden:** 2.3 m tall, lantern head, enormous gloves.
- All six portraits are rendered from the game models in the same light. The three painted posters hang in the arena as giant banners and carry the loading screen.
- Each hero must be recognisable as a black silhouette 40 px high.

**Animation:** the 19 baked clips of the original (idle, walk, run, sprint, strafes, 3 kicks, slide, header, fall, recover, ultimate, 5 keeper clips) are converted once at build time into plain clips for the 24-joint skeleton.
New: hop, stumble, overhead kick, side volley, ice pose, zapped shiver, windmill on ice, help up, call, panic run, hands on knees, 6 dances, 3 podium poses, Warden punt, fist, sigh, thumbs up. Source: CC0 clips (Quaternius Universal Animation Library) retargeted in Blender, or keyed by hand.
Layered on top in code: lean into turns, head follows the ball, squash on landing and kick, stretch at sprint start.

**Crowd:** instanced cards, 4000 desktop, 900 phones. Blue half and red half, waves, jumps at goals, ducks when a bomb ticks. The trailing team's half is louder.

**Sound.** Kept: kick_power, pass_crisp, flux_field, hyper_jump, tackle_hit, goal_cheer, footstep, cage_impact, stadium_crowd, menu loop, match loop, goal sting.

| New sound | Character |
|---|---|
| Charge 1, 2, 3 | rising fifths, the third with a crackle |
| Fuse | beep from 2 to 10 per second, pitch climbs a semitone per second |
| Overload | sub drop, 0.15 s of silence, boom, falling cutlery |
| Ice / void / volt / stone / pop / wind | crack and squeaky slide / reversed breath / whip and buzz / grinding thud / cork and paper / rising whistle |
| Pancake, spring, post, net | wet slap, boing, bell, soft rope |
| Voices | short babble without words, one timbre per hero: call, oof, laugh, cheer, panic |
| Crowd | ooh at a near miss, gasp at an overcharge, laughter at pancakes and own goals, boos for tackling a celebrating scorer |
| UI | tap, confirm, back, card flip, reel tick, reel stop, whistle, level up |

Music states without extra files: lobby = menu loop. Match = match loop. Half-time = match loop through a 900 Hz low-pass, as heard from the locker room. SURGE = match loop at 1.06 speed plus a synth drum layer. Golden goal = heartbeat, filtered loop, rising noise. Goal = sting, music ducks to 20 % for 3.2 s. Results = menu loop from 25.4 s.

**Juice**

| Event | Picture | Camera | Sound | HUD |
|---|---|---|---|---|
| Kick, tap / full | squash 0.88, grass puff | kick back 0.05 / 0.18 m | kick by power | |
| PERFECT | gold spark ring, 60 ms freeze of kicker and ball | FOV +2 | bright ping | PERFECT |
| Charge +1 | ball flashes, spark runs along the passing line | | chime 1, 2, 3 | pip pops in at 1.4 size |
| Overcharged | ring of fire, long shadows from the ball, crystal turns white | slow push in 6 % | fuse, crowd gasps, music thins out | seconds beside the ball |
| Overload | dome, flying boots, turf clods, scorch mark for 10 s | shake 0.5, 0.35 s | overload | feed names all victims |
| FLUX CLASH | two-colour burst, 90 ms freeze | shake 0.25 | crack | FLUX CLASH |
| Slide hit / missed | dust ring, tumbling victim / long skid, grass in the face | shake 0.12 | thud / squeak | |
| Ankle breaker | rival's after-image keeps sliding, sparkles | | ooh | ANKLE BREAKER |
| Ultimate | 0.5 s wind-up, ground marker, element light on the whole pitch | 4 % zoom out | element sound plus voice | portrait banner in team colour |
| Post | post rings visibly, sparks | shake 0.15 | bell, groan | |
| Save | glove flash, dust from the Warden | 50 ms freeze | thump, applause | SAVED |
| Goal | net bulges, 0.8 s at 0.35 speed, burst of the scorer's choice, half the crowd jumps | orbit scorer | sting, cheer | GOAL, scorer, passers, km/h |
| Flux goal | as above, floodlights flicker, colour wave through the stands | shake 0.6 | plus sub | +2 slams onto the score |
| Golden goal | everything stops for 0.5 s, then gold rain | crane shot | one bell, then roar | GOLDEN GOAL |

Freezes and slow motion are drawing effects on each client and never touch the simulation during play. "Reduce effects" switches off shake, flashes and screen confetti. No more than three flashes per second, screen flashes at 35 % opacity at most.

---

## 8. Joining, leaving, odd numbers

| Situation | What happens |
|---|---|
| Join in the lobby | Beam into the warm-up on the smaller team with your last hero, or the next free one |
| Join during play | Live match in the broadcast camera at once, big JUMP IN. You take over the bot farthest from the ball on the team with fewer humans within 3 s. Change hero at the next goal or half-time |
| Join in a goal break, half-time, walk-in | You take over a bot immediately, and pick a card too |
| Join on the results screen | You see the podium and are part of the rematch vote |
| Only Wardens are still bots | JUMP IN offers the Warden |
| Player leaves or loses connection | A bot takes over in the same tick, name shows "(auto)". The seat is kept for 15 s. On return: same body, boosts, charge and points, control at once |
| No input for 12 s | Autopilot, "Move to take over" |
| Host disconnects | ONVO holds the room for up to 60 s. Screen: "THE REFEREE TRIPPED OVER THE CABLE 0:42", last frame dims, emotes work. Host returns: 3, 2, 1, on we go |
| New host | Loads the checkpoint: mode, score, clock, half, teams, heroes, boosts, ultimate charge, stats, series. Play resumes with a kick-off for the team that had the ball |
| Host's tab hidden | Simulation continues (shared net loop) |
| Uneven humans | Bots fill up. The bot helps the smaller team one level higher. If one side has 2 more humans for 20 s, everybody on it sees SWITCH SIDES? +50 XP |
| 2 players | Tiles DUEL and TOGETHER vs BOTS. In League 2v2 against each other each has one bot |
| 8 players | 3v3 plus human Wardens who rotate. Inputs drop from 15 to 12 per second so the room stays at 99 of 120 messages |
| Third and later player in Duel | Watch in the broadcast camera, throw roses or tomatoes (cosmetic). Winner stays, next challenger comes in |
| Last human left alone | Match goes on against bots, PLAY WITH FRIENDS appears again when the room closes |
| Solo player opens a room | The solo match ends, the lobby opens in the room with the same hero |

Checkpoint: at every goal, phase change and every 5 s of play, under 3 KB.

---

## 9. Points, awards, progress

**MVP points:** goal 100, Flux goal 150, golden goal +50, last pass 70, earlier pass of a Flux goal 30, steal 25, completed pass 8, ankle breaker 20, block 30, save 40, combo 40, helping up 15, own goal -40,
Overload that hits more friends than rivals -20. A tie goes to the player with more passes. MVP can be on the losing side.

**Awards:** everyone gets exactly one. The host gives the MVP first, then assigns each remaining player the award in which he leads by the largest factor over the match average.

| Award | For |
|---|---|
| HUMAN BOMB | most often blown up as the carrier |
| POSTMAN | most completed passes |
| PICKPOCKET | most steals |
| BRICK WALL | most blocks and saves |
| ANKLE BREAKER | most slides dodged |
| PANCAKE OF THE DAY | longest time flat |
| CURLING CHAMPION | farthest shove of an Ice block |
| LONG DISTANCE CALL | longest goal |
| POST PAINTER | most hits on post and bar |
| BALL HOG | longest dribble without a pass |
| AIR TRAFFIC | most time in the air |
| LAWNMOWER | most missed slides |
| FAKE NEWS | fell for the most fakes |
| FRIENDLY FIRE | most teammates blown up |
| WRONG WAY | own goal |
| PARTY POOPER | tackled a celebrating scorer |
| GUARDIAN ANGEL | helped up the most friends |
| SIGHTSEEING TOUR | fewest touches |

**Play of the Match:** goal with the highest score of: 1 + charge + 1 for a combo + distance / 20 + 1 for a volley + 2 for the golden goal + 1 if it changed the lead. Without a goal: the biggest Overload.
Every client records the last 8 s of what it draws at 30 samples/s and keeps the best clip, so replays cost no traffic. Whoever joined later sees the podium instead.

**XP:** 60 per match + MVP points / 4 (at most 200) + 40 for a win + 100 for the first match of the day. About 190 on average. Level n needs 200 + 40 x (n - 1). Level 24 after about 75 matches.
XP unlocks looks only, never strength.

| Level | Unlock | Level | Unlock | Level | Unlock |
|---|---|---|---|---|---|
| 1 | Chalk trail, Crystal burst, Knee Slide, Club kit | 9 | Burst: Toast | 17 | Dance: Air Guitar |
| 2 | Trail: Bubbles | 10 | Kit: Porcelain | 18 | Burst: Disco Ball |
| 3 | Dance: The Robot | 11 | Trail: Rainbow Ribbon | 19 | Kit: Cloud Sea |
| 4 | Burst: Rubber Ducks | 12 | Dance: Chicken Strut | 20 | Trail: Golden Comet |
| 5 | Kit: Midnight | 13 | Burst: Tiny Volcano | 21 | Dance: Royal Wave |
| 6 | Trail: Paper Stars | 14 | Title: Human Bomb | 22 | Burst: Black Hole |
| 7 | Title: Certified Passer | 15 | Kit: Neon Cage | 23 | Title: Legend of the League |
| 8 | Dance: Nap Time | 16 | Trail: Ghost Fish | 24 | Kit: Solid Gold |

Hero mastery: gold ring after 10 matches with a hero, aura in the line-up after 25. Winning Cup Run: a small crown and the title Cup Winner.
Kits change pattern and trim. The main colour stays team blue or red.

**Storage:** one key `profile` in `game.storage`, under 3 KB, written after each match and after changes in LOOKS or settings, at most one write in flight. Unknown or damaged data falls back to defaults.
```
{ v:1, xp, day, hero, looks:{trail,burst,dance,kit,title}, seen:{run,shoot,pass,hop,skill,power,bend,ult},
  set:{keys,cam,left,assist,fxLow,music,sfx}, career:{matches,wins,goals,flux,assists,saves,overloads,longest},
  mastery:{kira,nova,zane,brax,pip,ayla,warden}, combos:[ids], cup:{wins,best} }
```
Looks travel once in the join message as ids. The host accepts only ids from the list.

---

## 10. How it feels online

1. **One simulation.** Pure module, no DOM, no three.js, seeded, 60 Hz. Solo, host, bots and tests run the same code.
2. **Traffic.** Host: 15 snapshots/s, about 210 characters, 330 at worst (8 bodies, 5 balls, 8 zones), limit 2048. Guests: 15 inputs/s (12 with more than 6 humans). Button presses go out at once as reliable events with a counter and the time the player saw. Room total 30 / 60 / 90 / 99 messages/s for 2 / 4 / 6 / 8 humans, limit 120. The host sends its events in batches: the first immediately, then at most every 66 ms, which keeps it under 20/s.
3. **Your hero** moves on the frame you press, with the same movement function as the host. Differences are pulled in at 5 per second, more than 3 m snaps. The original `ownPrediction.js` already does this well.
4. **Others** are drawn 100 to 140 ms in the past between two snapshots, at most 120 ms ahead of the last one.
5. **The ball has no jerk because nobody waits for it.** A kick event holds position, velocity, spin, charge, elements, seed and tick. Every client flies the same path with the same integrator, zigzag and fakes included. Ball at my feet: drawn at my predicted hero. Ball at a rival's feet: drawn at his drawn hero. Free ball: drawn at a time between "now" (I am the closest) and "100 ms ago" (someone else is), and this time shifts by at most 0.25 s per second.
6. **My kick** leaves my foot at once. The host confirms within one round trip. Up to 0.6 m difference is blended over 0.15 s. If the host refuses, the ball returns in 0.12 s with "ROBBED".
7. **Fair windows on the host:** a shot pressed before the steal still counts for 120 ms. Slides are tested against the carrier's position the attacker saw, at most 150 ms back. A hit is confirmed 100 ms later, so a hop pressed in time saves you (from 3 m you have 0.39 s in total, modelled). Two claims on one loose ball within 100 ms are a FLUX CLASH, not a lottery.
8. **Only the host decides** possession, charge, hits, goals, cooldowns, points. Inputs carry stick, aim and buttons, never positions or results. Vectors are normalised, rates and cooldowns are checked, unknown messages are dropped.
9. The net ripples as soon as your own ball crosses the line. The word GOAL waits for the host.

---

## 11. For the build

**Reuse:** `physicsControls.js` (spin, bounce, walls, corners, collisions), shot plan and header maths from `fifaControls.js`, keeper prediction from `goalkeeperAI.js` (with simple glove spheres instead of rendered gloves), roles and spacing from `teamAI.js`,
`ultAndClash.js` numbers, `ownPrediction.js`, `snapshotBuffer.js`, `toonShader.js`, `arcaneLighting.js`, `painterlyTextures.js`, ribbons and shock waves from `fluxVfx.js`, net ripple and goal frame from `stadium.js`, `music.js`, HUD frames, panorama, turf textures, three hero models, 19 clips, all audio.
**Remove:** splat, Spark, `motionbricks` with its worker, `multiplayerClient.js` (other platform), first-person view, turning chase camera, five buttons (second skill, aimed shot, Flux, camera, switch player), tutorial screens, localStorage, share links, XP that unlocks skills.

**Shared library:** `/home/games/online/shared/` was still empty when this was written. Names here follow BRIEF section 6. PLAN.md checks them against the real files.

| Size budget | MB |
|---|---|
| Code | 0.9 |
| 7 characters, meshopt, 1024 WebP textures | 1.8 |
| Clips | 0.4 |
| Grand Colosseum with panorama and turf | 2.6 |
| Skyforge, Undercage, loaded when chosen | 2 x 2.4 |
| Music and sound | 2.3 |
| HUD art, portraits, posters, font | 0.9 |
| **Total** | **13.7** (limit 25) |

First playable frame: code, clips, 2 characters, Colosseum, HUD, core sounds, 5 MB. The rest streams during the warm-up.

| Frame budget | Desktop | Mid phone |
|---|---|---|
| Target | 60 fps | 60 fps, never under 30 |
| Draw calls / triangles | 140 / 350k | 90 / 180k |
| Particles | 1200 | 400 |
| Pixel ratio | up to 2, adaptive | 0.75 to 1.5, adaptive |
| Simulation step | under 1.0 ms | under 2.5 ms as host |

**Build order.** Each step is playable. If time runs out, cut from the end of the list.
1. Simulation: movement, ball, pass, shot, tackle, hop, chain, fuse, Wardens, League rules, bots. Whole matches run in Node.
2. Net layer and simple picture with the three original heroes: a complete match with two real browsers.
3. Grand Colosseum, camera, HUD, touch, warm-up lobby, results with rematch.
4. Skills, ultimates and elements of Kira, Nova, Zane. Goal break with replay. Half-time cards. Golden goal. Awards.
5. Brax, Pip, Ayla with models and abilities. Human Wardens.
6. Duel with the Undercage. Chaos Cup with Skyforge.
7. Cup Run. Progress and looks. Combo Book. Last polish.

Never cut: chain and fuse, touch controls, replay, awards, late join.

**Targets for the bot soak test** (200 seeded matches, 3v3, Pro against Pro)

| Measure | Target |
|---|---|
| Points per match, both teams | 5 to 9 |
| Share of points from Flux goals | 30 to 45 % |
| Overcharges / Overloads per match | 5 to 10 / 1 to 3 |
| Changes of possession per minute | 8 to 14 |
| Ultimates per hero and match | 1.2 to 2.2 |
| Time out of control per hero | under 18 % |
| Draws after 180 s, golden goal decided within 45 s | 15 to 25 %, 95 % |
| Team trailing by 2 points still wins | 15 to 25 % |
| Blue against red, each hero against the field | 48 to 52 %, 45 to 55 % |
| Ball stuck for 3 s, outside the arena, or not a number | never |

**Scenes the online test must prove:** a pass from guest to host raises the charge on both screens. A stolen bomb keeps its fuse. Overload throws the same people everywhere. A late guest takes over a bot and scores.
A guest reconnects within 15 s and keeps boosts and points. The host leaves, the new host continues with the same score. Rematch keeps the series. All of it once at 390 x 844 with touch only.

**Manifest:** id `league-of-football`, title League of Football, category `sports`, online, guests, capacity 8, min_players 1, no pointer lock, layout `immersive`, orientation `any`, room_start `fresh`.
**Store text:** "3v3 hero football with a ball that wants to explode. Every pass charges it, the third one lights the fuse. Score for double points or fly through the stadium. Six heroes, three arenas, four modes, 1 to 8 players, bots fill in."
**Cover:** real gameplay. Nova's Flux shot, a flattened rival, the Warden flying into his own net, dusk stadium behind.
