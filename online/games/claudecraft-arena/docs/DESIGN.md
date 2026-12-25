# ClaudeCraft Arena: online design

Status: design, nothing here is built yet. Numbers marked **[measured]** come from the original files, **[paper sim]** from a
2D combat model without pillars or dodging, **[est]** are estimates. Everything else is a decision.

## 0. Direction

### Three concepts weighed

| | A. Faithful port | B. **Mark, Smash, Cluck** (chosen) | C. Boon roguelite |
|---|---|---|---|
| Idea | All ~23 abilities per class, tab target, networked | 7 buttons per class, team combos, loud interrupts, the fallen return as chickens | Short bouts, stacking items, builds decide |
| Laughs in the first minute | Low, players read tooltips | High | Medium, grows late |
| Phone | No, 24 slots | Yes, 5 thumb buttons | Yes |
| Late join, death, spectating | Dead time | One answer to all three: you are a chicken | Dead time |
| Identity kept | Full | High: classes, arenas, interrupts, dampening, burning arena | Medium |

**Decision: B, plus one idea from C** (a 9 second boon pick between rounds, where the losers get an extra card).

### What stays, what changes

| Original | Online version |
|---|---|
| Orc Warrior, Orc Shaman, Undead Rogue, Gnome Mage, Human Paladin | Same five, same models, same portraits |
| The Tusk Ring, Lion Court; Tusk Clan (red), Lion Watch (blue) | Same. Emblems `tusk-flame.svg`, `sun-lion.svg` |
| 22-24 abilities, rage/mana/energy/combo points | 7 buttons, cooldowns only, one shared gauge: **Hype** |
| Spell lockouts from interrupts | One universal button: **HUSH** |
| Turning people into a chicken (Mage) | Kept, and promoted to the heart of the game |
| Break Free, diminishing returns | Kept, simplified |
| Dampening from 0:30, burning arena | Kept. The fire is now a visible closing ring |
| Stuns up to 3.2 s, disables up to 8 s | Hard control never above 1.2 s |
| Random crit, dodge, parry, block | Removed. People must understand why they died |

### Names and trademarks
- Shipped title is one constant: `TITLE = 'ClaudeCraft Arena'`. The old logo "World of ..." (`ui/frames/logo.webp`) is **not** shipped, it
  imitates another game's title. New wordmark: Rubik Black, bone fill, dark outline, two tusks. Fallback title: **Tuskgard Arena**
  (`tuskgard` is the original's own storage key). *For the owner:* "Claude" is Anthropic's name. Decide before a public release.
- Renamed because other games own or are known for the term: Polymorph -> **Cluck!**, Storm Spirit -> **Thunderhead**, Blink -> **Pop**,
  Counterspell -> **Hush**, Chain Lightning -> **Storm Chain**.
- A unit test scans all shipped strings for: `world of`, `warcraft`, `blizzard`, `horde`, `alliance`, `polymorph`, `hearthstone`,
  `frostbolt`, `storm spirit`, `shadowstep`, `kidney shot`.

## 1. Pitch

**Five-minute fantasy gladiator brawls where you mark, smash and shout down each other's spells, and everyone who dies comes back as a chicken.**

- **Fantasy:** the loudest gladiator in a painted arena. You read the big spell, hush it, finish your friend's combo, flex over the body,
  and get pecked to death by the chicken you just made.
- **Better with friends:** a mark popped by a *friend* hits almost twice as hard, so people call targets out loud. Hushes, thefts and pecks
  carry names. The dead keep playing.
- **Laugh engines, target frequency per 3v3 round:** hush at the last moment (4-6), chicken pecks and egg slips (5+), a flex that gets
  punished (1-2), someone knocked into spikes or a barrel (2-4), Hype stolen right before an ultimate (0-1), lights out (0-1).
- **Why press rematch:** the evening keeps a **series score** ("Tusk Clan leads the night 3-2"), a personal **nemesis line** ("Leo has hushed
  you 6 times tonight"), losers start the next match with one extra boon card, and Rematch is one tap where the Smash button was.

## 2. Loop, match structure, win conditions

### The one rule to teach
> **MARK them. SMASH the mark. Smash a friend's mark for a COMBO. When you see the yellow ring: HUSH.**

Moment to moment (a 6-8 second cycle): strike -> mark -> somebody smashes -> read the yellow ring (hush it, dodge it or run) -> dash in or
out -> Hype fills -> flex or fight -> ultimate.

### Shared combat rules

| Rule | Value |
|---|---|
| Simulation | 30 steps/s, seeded, no DOM. Units in metres |
| Targeting | Soft lock: best enemy by angle, distance and low health within 22 m, current target gets +30%. Tap or click an enemy or portrait to lock |
| Strike | Held on desktop, automatic in range on touch (setting for both). Melee steps in up to 1.6 m |
| Mark | Sits on the enemy 6 s. One mark per enemy, a new one replaces it |
| Smash | Hits everyone in its shape, knocks back, pops marks |
| Big One | The only interruptible action. Yellow ring fills at the feet, cast bar, rising tone. You drift at 25% speed. Dash cancels it (cooldown then 3 s) |
| Hush | Cooldown 12 s. If it stops a Big One: cooldown 5 s, +20 Hype, the victim's Big One is locked and gets at least 6 s cooldown |
| Dash | Class specific. While you are controlled the same button is **BREAK FREE**: 30 s cooldown, clears everything, 1 s immunity |
| Control limits | Stun <= 1.2 s, root <= 1.5 s, knockdown <= 1.0 s, disarm 3 s, chicken 3.5 s (you can still run). Second control within 12 s lasts half, third: IMMUNE |
| Team size health | x1.00 (1v1), x1.18 (2v2), x1.33 (3v3), x1.45 (4v4). First three are the original's values |
| Randomness | None in damage. Only bots, drops and cards use the seed |

### Hype (0-100, fills the ultimate)

| Source | Hype | Source | Hype |
|---|---|---|---|
| Time | 1/s | Successful Hush | 20 |
| 100 damage dealt / taken | 4 / 1.5 | Friend combo (both players) | 15 |
| **Flex**: hold 1.2 s, enemy alive within 20 m, 10 s cooldown | 15 | Own mark popped | 6 |
| Hit during a flex | **-10** and "EMBARRASSING!" | Knock into spikes, pillar, fire | 12 |
| Rescue heal (target below 30%) | 10 | Punt a chicken | 5 |

Outnumbered teams gain x1.35 per missing fighter (max x1.7). Half of your Hype, at most 60, carries to the next round.
[paper sim] gives about one ultimate per player per round.

### Marks and combos

| Mark (class) | Shape, colour | Popped by the marker | Popped by a friend |
|---|---|---|---|
| CRACKED (Warrior) | split shield, ember | 100 damage, +15% damage taken 4 s | 190 |
| CHARGED (Shaman) | bolt, teal | 75, jumps to 3 enemies within 8 m | 140 each |
| VENOM (Rogue) | drop, acid green | 4 m cloud, 90 over 3 s | 150 over 3 s |
| FROZEN (Mage) | crystal, ice blue | 150 | 270 |
| JUDGED (Paladin) | sun, warm gold | 65, team within 12 m heals 70 | 110, team heals 140 |

In free-for-all everyone may pop every mark: value of the friend column x0.75, banner "STOLEN!".

Combo names shown as a banner in both players' colours (row = mark, column = who smashes):

| | Warrior | Shaman | Rogue | Mage | Paladin |
|---|---|---|---|---|---|
| CRACKED | Twice as Thick | Rockslide | Loose Screw | Hot Gravel | Nailed It |
| CHARGED | Lightning Rod | Double Volt | Short Circuit | Power Surge | Holy Spark |
| VENOM | Toxic Stomp | Bad Weather | Second Opinion | Gas Leak | Bitter Medicine |
| FROZEN | Ice Breaker | Hailstorm | Ice Pick | Thaw This | Cold Judgment |
| JUDGED | Appeal Denied | Act of Thunder | Contempt of Court | Trial by Fire | Case Closed |

### The chicken (death, late join, respawn wait and spectating in one mechanic)

| | |
|---|---|
| When | You fall, you join mid-round, or you wait for a respawn. Hatches from an egg after 1 s |
| Body | 0.35 m radius, 8.2 m/s, passes through fighters, cannot die. Wears your hat and your name |
| **Peck** (Smash button) | 14 damage, 1.1 m, every 1.2 s. Delays a Big One by 0.3 s, at most twice per cast. Can finish someone: "PECKED TO DEATH" |
| **Egg** (Mark button) | 10 s cooldown, 2 active, 20 s life. **Any** fighter who steps on it, friend or foe, slips 3 m and is down 0.8 s |
| **Flutter** (Dash button) | 4 m hop, 3 s cooldown |
| **Bawk** (Hush button) | A loud cluck and a bubble. Does nothing. Will be used constantly |
| Counterplay | Any Smash punts a chicken 12 m, dizzy 2.5 s. Strikes and soft lock ignore chickens |

### Arena round timeline (hard limit 130 s)

| Time | Event |
|---|---|
| -5 / -3 | Round 1: portcullis rises, camera flies through the gate. Later rounds: 3-2-1 at the ring stones, 26 m apart |
| 0:00 | FIGHT |
| 0:20, then every 30 s | Arena event (section 3), 2.5 s warning |
| 0:30 | Dampening: healing -1.3% per second, reaches -100% at 1:47 (original values) |
| 0:35 | The crowd throws a roast drumstick: 20% health over 2 s. Lands on the side with less total health |
| 1:10 | **THE ARENA BURNS.** Fire closes from the fence to 7.5 m by 1:45, to zero by 2:00. 6% of max health per second inside, +2% for every further second in it. Ignores shields. Nobody outlives 2:08 |
| End | 1.2 s slow motion, 2 s pose, 1.8 s score card, 9 s boon pick |

First to **3 rounds**. Expected 4.5-7.5 minutes [est]. [paper sim] medians: duel 23 s, 3v3 44 s; real players miss and hide, so
plan for 35 s and 60-70 s [est]. Double KO: both score, at 2-2 replay as **Sudden Cluck** (40% health, full Hype).

### How players need and annoy each other

| You need a friend to | You can ruin someone's day by |
|---|---|
| Smash your mark (almost double damage) | Hushing the spell they stood still for |
| Hush the heal while you finish the target | Stealing their Hype one second before the ultimate |
| Heal you, shield you, push a chaser off you | Turning them into a chicken, then punting them |
| Catch the hen you throw | Knocking them into spikes, barrels, fire or out of the ring |
| Peck and lay eggs after falling | Interrupting their flex |

### Comebacks
1. Behind on rounds: 4 boon cards instead of 3. Behind by two: also +25 starting Hype.
2. Dead friends still peck and lay eggs. Outnumbered teams build Hype faster.
3. Drumstick lands near the weaker side. King of the Ring pays a bounty, Chicken Rush shortens respawns.

### Nobody may stall
No damage dealt or taken for 15 s while enemies live: the crowd boos, tomatoes reveal your position to all, Hype drains 2/s.

## 3. Modes, maps, classes, boons

### Modes

| Mode | Players | Goal | Length | Notes |
|---|---|---|---|---|
| **Arena** | 1v1, 2v2, 3v3, 4v4 | Last team standing, first to 3 rounds | 4-8 min | Main mode. 1v1 is the best two-player mode |
| **Duel Night** (Arena 1v1 with 3-8 people) | 3-8 | Winner stays, one round each, first to 3 wins | 4-8 min | Waiting players sit on the fence as chickens, back a fighter (+3 Fame if right) and toss one egg every 10 s |
| **King of the Ring** | 2-8 free-for-all, or 2 teams | Hold the stone circle | <= 4 min | The free-for-all mode |
| **Chicken Rush** | 1v1 to 4v4 | Carry Goldie the hen through the enemy gate, first to 3 | <= 4 min | The loud mode |
| **Gauntlet** | 1-4 against bots | 7 bouts, boon after each, giant hen at the end | 8-10 min | Solo and co-op, personal best time |

**King of the Ring.** Circle radius 7 m. +1 point per second while you (or only your team) stand in it. Two sides inside: white flames,
"CONTESTED", nobody scores. Takedown +2, assist +1. The leader wears the **crown** (visible through pillars), taking the king down gives +5:
"DETHRONED!". The ring moves at 1:15 and 2:30 between (0,0), (0,-22), (0,22) with 5 s warning. Respawn as a chicken for 4 s, then hatch at
the farthest of 6 spawn points with 1.5 s protection. Win: 45 points with 2 players, 60 free-for-all, 90 teams. At 4:00 a contested ring
goes on for at most 30 s.

**Chicken Rush.** Goldie spawns in the middle and flees at 5 m/s. Touch her to grab. The carrier runs at x0.88, may only Dash and throw
(Smash button, 14 m lob, 0.7 s flight, anyone can intercept). She drops on any knockback, stun, chicken, death, or 240 damage taken while
carrying. Dropper cannot regrab for 1 s. Crossing or throwing through the enemy gate (8 m wide, z = +-36) scores. Respawn 5 s, 3 s when two
goals behind. Loose for 12 s: she walks back to the middle. At 4:00 the next goal wins.

**Gauntlet.**

| Bout | Opponents (+1 per extra human) | Teaches |
|---|---|---|
| 1 | 1 Rookie | Mark, Smash |
| 2 | 2 Rookies, barrels every 20 s | Knockback |
| 3 | "Sir Shinyhair", Paladin, Gladiator, 1.4x health | Hush the heal |
| 4 | 3 Rookie Rogues, dim light | Awareness |
| 5 | Mage + Warrior, Gladiators | Enemy combos |
| 6 | Warrior, Shaman, Mage, Gladiators, fire at 0:45 | Everything |
| 7 | **Henrietta, the Colossal Hen** | 5600 health x (1 + 0.6 per extra player) |

Henrietta: Peck Slam (1.0 s windup, 8 m cone, 260 damage, 7 m knockback). Egg Barrage (2 s Big One, hushable, 6 eggs hatch into chicks).
Wing Gust (0.8 s, pushes 10 m). Stampede (line telegraph; bait her into a pillar: stunned 3 s). At 50%: 6 chicks. One retry per run.

### Arenas (original geometry, ellipse 30 x 36 m, gates at z = +-36)

| | The Tusk Ring | Lion Court |
|---|---|---|
| Look | Orange sand, cyan sky, late sun | Snow, slate floor, gold winter sun |
| Cover | 4 pillars at (+-12.5, +-14), radius 3 | Statues (9,-7), (-9,7) r 3.5; braziers (-12,-17), (12,17) r 2.2 |
| Knock into | Fence spikes and 4 new tusk barricades at (+-17,0), (0,+-20): **SPIKED!** 120 + 0.6 s stun | Brazier: **ROASTED!** 35/s for 4 s |
| Pillar, statue | **BONK!** 60 + 0.4 s stun | same |
| Event | **Barrel Run**: horn, a gate opens, 5 barrels roll across. 90 damage, 1.0 s down. A Smash sends a barrel back | **Lion Roar**: statue eyes glow 1.5 s, 10 m cone pushes 7 m and slows 40% for 2 s |
| Music | `kamp1` + drum layer `kamp1_slag` | `kamp2` + `kamp2_slag` |

Hazard hits need a knockback speed above 5 m/s, once per second per victim.

### Classes

Health and damage below were tuned in the [paper sim]. Speed in m/s, ranges in m, cooldowns (cd) in s.

| | Warrior | Shaman | Rogue | Mage | Paladin |
|---|---|---|---|---|---|
| One line | Runs in. Stays in. | Bad weather, good friend. | Now you see him. | Small. Rude. Explosive. | Too shiny to die. |
| Difficulty | easy | medium | hard | medium | easy |
| Health / speed | 2150 / 7.0 | 1850 / 6.8 | 1800 / 7.6 | 1850 / 6.8 | 2000 / 6.6 |
| **Strike** | Hew 32-32-52 every 0.70, r 3.4 | Lightning Bolt 31 every 0.80, r 18 | Night Cut 23 every 0.36, r 3.0, +35% from behind | Ice Bolt 38 every 0.85, r 20; third is a Fire Orb with 60% splash in 3.5 m | Cross Strike 40-40-66 every 0.90, r 3.6 |
| Speed while striking | 90% | 80% | 95% | 80% | 90% |
| **Mark** | Crack Armor 60, r 3.4, cd 7, breaks shields | Static Jolt 50, r 18, cd 7, slow 30% 2 s | Venom Cut 40 + 12/s for 5 s, r 3, cd 6 | Frost Lance 50, r 20, cd 7, root 1.2 s | Verdict 60, r 14, cd 7, slow 25% 2 s |
| **Smash** | Tremor 150, 7 m cone 60 deg, windup 0.35, knock 5, cd 8 | Thundercrack 120, 6 m circle, 0.25, knock 6, cd 10 | Gut Stab 190, r 3.2, 0.20, knock 1, cd 7 | Drakefire 140, 7 m cone 70 deg, 0.25, knock 4, cd 9 | Righteous Hammer 170, r 3.8, 0.40, knock 6, stun 0.7, cd 9 |
| **Big One** (hushable) | Whirling Axe: 2.4 s spin, 5 x 62 in 5 m, moves at 85%, cd 16 | Storm Chain: 1.4 s cast, r 18, 4 bodies within 10 m: enemies 190, friends and you heal 100, cd 13 | Pickpocket: 1.0 s within 3 m, steals 30 Hype **and their weapon** for 3 s, cd 15 | **Cluck!**: 1.3 s cast, r 18, target is a chicken 3.5 s or until 180 damage, cd 18 | Holy Light: 1.5 s cast, r 20, heals the weakest friend or you 340, cleanses, cd 14 |
| Counterplay | Hush, or leave: he is slow to turn | Hush, or spread out | Turn around, keep moving | Hush, or break line of sight | Hush it. Always |
| **Dash** | Charge 12 m, stun 0.8, cd 10 | Wind Leap 7 m, pushes enemies at takeoff 2 m, cd 9 | Shadow Stride, appear behind target within 12 m, cd 9 | Pop, teleport 9 m in a puff of confetti, cd 11 | Knight's Spur 9 m, shoves the first enemy along, stun 0.5, cd 10 |
| **Hush** | Jab r 3.4, lock 4 s | Gust r 14, lock 2.5 s | Kick r 3.2, lock 4 s | Hush r 18, lock 3 s | Shield Throw r 14, bounces once, lock 2.5 s |
| Passive | Below 35% health strikes 15% faster | Every 3rd bolt on one target shortens Smash cd by 1 s | **Fade**: 4 s out of combat = stealth (visible within 6 m). First hit: Ambush +80, stun 1.0 s | Pops on rooted targets crackle to 1 more enemy for 60 | Holy Light on a friend also gives you half |

Passives except Fade are not in the paper sim. Turn them on one at a time during the real balance sweep.

**Ultimates (100 Hype).** 0.5 s pose, portrait cut-in for everyone, enemies within 4 m pushed 2 m.

| Class | Ultimate | Effect |
|---|---|---|
| Warrior | War Frenzy, 8 s | +40% damage, immune to control, Charge cd 2 s, axe and orc grow 1.25x |
| Shaman | Thunderhead, 8 s | Floats, free movement, a bolt hits the nearest enemy in 14 m every 0.6 s for 34, every 5th bolt marks CHARGED |
| Rogue | Hour of Night, 7 s | **The lights go out for everyone.** Only glowing yellow eyes show him between hits. +45% damage, Shadow Stride cd 1 s |
| Mage | Meteor Weather, 5 s | Floats, every second a meteor drops on an enemy: 1.1 s shadow, 4.5 m, 210 damage, 3 s of fire at 20/s |
| Paladin | Golden Wrath, 8 s | Hammer grows 1.8x, +30% damage, strikes splash 60% in 5 m, 25% of damage heals the team, 200 shield for all |

**Balance state, honestly.** [paper sim] with the values above, 200 duels per pairing and 1600 3v3 rounds:

| Win rate % | Warrior | Shaman | Rogue | Mage | Paladin |
|---|---|---|---|---|---|
| Duels, average | 43 | 51 | 54 | 57 | 42 |
| 3v3 | 57 | 48 | 48 | **37** | **60** |

Averages are close, single pairings are **not**: Shaman beats Mage 88%, Mage beats Rogue 79%, Rogue beats Warrior 67%, Warrior beats Shaman 67%.
The sim has no pillars, no dodging, and lets a meteor hit only one body, so Mage is worth more in teams than shown.
Required before release: the same sweep in the real simulation, every class between **42% and 58%** in duels and in 3v3, every pairing between
35% and 65%. Levers in order: Mage Cluck! cd 18 -> 14 and splash 60 -> 80%; Shaman heals himself only 50 with Storm Chain; Paladin strikes +10%,
Holy Light 340 -> 300; then health in steps of 50.
Strikes are 47% of all damage [paper sim]. Keep that at or below 50% so the moments decide fights, not the filler.

### Boons (Arena and Gauntlet, one pick after each round, everyone sees yours)

| Boon | Effect | You can see it |
|---|---|---|
| Big Weapon | Strike and Smash reach +20%, damage +8% | Weapon 1.4x |
| Extra Dinner | +15% health, -4% speed | You are 10% wider |
| Rubber Boots | Knockback on you -60%, spikes do nothing | Squeak on every step |
| Loud Mouth | A good Hush also knocks 6 m and deals 90 | Giant speech bubble |
| Hot Feet | Dash leaves 3 s of fire, 45/s | Burning footprints |
| Double Dash | Dash has 2 charges | Second boot icon |
| Last Cluck | You explode when you fall: 200 in 5 m. Your pecks deal 24 | Ticking egg on your back |
| Golden Goose | Chicken egg cooldown 5 s, enemy slips give your team 10 Hype | Golden eggs |
| Show-off | Flex takes 0.7 s, gives 25 Hype | Spotlight |
| Packed Lunch | Once per round at 30% health: heal 22% over 3 s | You eat a drumstick mid-fight |
| Grudge | +20% damage to whoever took you down last | Their face on your shield arm |
| Sticky Marks | Marks last 9 s, your pops +25% | Bigger icon |
| Spiky Shoulders | Melee attackers take 15% back | Spikes |
| Headstart | Start each round with +40 Hype | Sparks |
| Butterfingers | Your Smash knocks 8 Hype out of people, you gain it | Coins fly |
| Stubborn | Break Free cd 15 s, heals 180 | Steam from the ears |

| Class boon | Effect | Class boon | Effect |
|---|---|---|---|
| Bowling Ball (Warrior) | Charge knocks down up to 3 in the path | Axe Tornado (Warrior) | Whirling Axe +1 s, pulls 2 m/s |
| Totem Pole (Shaman) | Smash plants a totem: 40/s to friends in 6 m, 8 s, 3 hits destroy it | Fork (Shaman) | Strikes fork to a 2nd enemy in 6 m, 50% |
| Sticky Fingers (Rogue) | Pickpocket takes 45 Hype and their Dash | Confetti Exit (Rogue) | At 25% health once per round: vanish 2 s |
| Flock (Mage) | Cluck! also hits the nearest 2nd enemy in 6 m | Scorched Earth (Mage) | Drakefire burns the ground 3 s, 40/s |
| Too Shiny (Paladin) | Holy Light adds 180 shield, slows enemies near the target 40% 2 s | Boomerang (Paladin) | Shield Throw hits twice, cd -3 s |

Draft: 3 different cards, at least one class card in the first draft, no repeats. No pick after 9 s: the left card.

### Mutators (host toggle or the "Chaos" vote card, one at a time)
Low Gravity (knockback x1.8, longer flight) | Double Hype | Slippery (low friction everywhere) | Glass Gladiators (damage x1.6, no healing) |
One Class (everyone gets the same random class) | Chicken Weather (an egg falls every 4 s) | Tiny Arena (fire starts at 14 m) | Big Heads.

## 4. Bots

Bots press the same buttons through the same input path, with the same information a player has. They think at 5 Hz, staggered.

| | Rookie | Gladiator (default) | Champion |
|---|---|---|---|
| Reaction (original values) | 1.0-1.8 s | 0.7-1.3 s | 0.45-0.85 s |
| Tries to hush | 15% | 45% | 75% |
| Smashes only marked targets | 30% | 65% | 90% |
| Leaves fire and shadows | late, 60% | 85% | 97% |
| Steps on visible eggs | 60% | 30% | 8% |
| Focus fire | never | sometimes | yes, max 2 bots per human |
| Ultimate | as soon as it is full | when 2+ enemies near | with a mark or a low target |

**Readable mistakes:** a bot flexes after a takedown with enemies near; shows "?" and turns the wrong way for 0.6 s when the fire starts;
Rookies wind up with a visible wobble; a bot that was hushed waits 2 s before trying again.

**Personalities:** *Show-off* (flexes, easy to punish), *Bodyguard* (stays within 8 m of the weakest human friend, peels attackers),
*Headhunter* (follows the crown or the top scorer).

**Bots make people look good:** a friendly bot marks, says "Smash it!" and holds its own Smash 1.5 s for a human. It never takes the last hit
if a human's Smash is ready within 1 s. After two lost rounds in solo, enemy reaction grows 15% per loss (max 45%), silently.

**Names:** Grumbold, Auntie Thunder, Professor Bang, Sir Shinyhair, Mossjaw, Dame Dentface, Little Crispin, Olga Two-Axes, Old Bones, Pim.

## 5. First 60 seconds: invite link on a phone

| Time | Screen | What the player does |
|---|---|---|
| 0-4 s | Painted gate room (original loading art). **The portcullis is the progress bar.** One tip: a yellow ring and the word HUSH | Watches |
| 4-6 s | You stand in the gate room next to your friends, class = the one the room lacks. Arrow above you: "That's you" | Swipes or taps arrows: each class flexes, one line of text |
| 6-15 s | Big READY button under the right thumb | Taps |
| *Match already running* | Skip the lobby: an egg cracks in the arena, "You're a chicken. Peck people!" | Moves and pecks within 3 s of loading |
| 15-20 s | 3-2-1, gate opens, camera flies out | |
| 20-30 s | Only stick, Mark, Smash, Dash are shown. A hand taps MARK | First mark |
| ~30 s | Smash glows, arrow over the enemy: "SMASH IT" | First pop, big banner |
| First enemy Big One | HUSH button slides in, pulses yellow, 25% slow motion **in solo only** | First hush |
| +10 s | Big One button appears | |
| 100 Hype | Portrait burns: "TAP ME" | First ultimate |
| First death | Egg, chicken, "Bawk. Now peck." | Laughs |

Staged buttons happen only in the first match (flag `taught` in storage). Never more than 6 words of teaching text on screen. No tutorial level.

## 6. Screens, HUD, controls

### Controls

| Action | Touch | Desktop | Gamepad |
|---|---|---|---|
| Move | Left thumb, floating stick | WASD | Left stick |
| Camera | Automatic. Drag on free space overrides for 2.5 s | Mouse with pointer lock; automatic without it | Right stick |
| Strike | Automatic in range | Hold left mouse | RT |
| Smash | Largest button, 76 px | Right mouse | X |
| Mark | 64 px | E | Y |
| Big One | 64 px | Q | B |
| Hush | 64 px, pulses yellow when your target casts | F | LB |
| Dash / Break Free | 64 px, turns white and shakes when controlled | Space | A |
| Ultimate | Burning portrait, appears at 100 Hype | R | LB+RB |
| Flex | Hold the emote button | Hold T | D-pad up |
| Quick lines | Tap the emote button: 6 bubbles | 1-6 | D-pad |
| Switch target | Tap enemy or portrait | Tab, or look at them | R3 |

Quick lines: "Smash it!", "Help!", "Nice!", "Run!", "Bawk!", "Again!". Text and voice chat belong to ONVO.
Escape releases the mouse and shows "Click to fight"; the match keeps running.

### Phone landscape, fight
```
[ONVO bar inset]
[A][B][C] 2 o o            1:04            o o 1 [D][E][F]   team portraits, health, chicken icon when down
                      ICE BREAKER!
                      Mia + Leo                              banner zone, never lower than 35% of the height
                         v FROZEN
                      Leo ======-----
                       (enemy)
  "Again!"                                       (ULT)
                         (you)              (HUSH)  (BIG)
     ( stick )         ==========           (MARK)
                       hype ----        (DASH)   ( SMASH )
```

### Phone portrait, fight
```
[ONVO bar inset]
[A][B] 2 o   1:04   o 1 [D][E]
        BANNER ZONE

          (enemy)

           (you)
        =============  health
        hype --------  (ULT)
                     (HUSH)  (BIG)
   ( stick )         (MARK)
   [emote]        (DASH)  ( SMASH )
```
Enemy portraits also show class and Break Free ready or used. Off-screen enemies get an edge arrow with their class icon.
Desktop uses the same layout with a centred bar of 7 icons and key labels, and a 120 px minimap (`kart.webp`, `kart-lovegarden.webp`) top right.

### Lobby (the gate room)
```
        TUSK CLAN          leads the night 3-2          LION WATCH
     [Mia] [Leo] [bot]                                [Ana] [Tom] [+]
              < your fighter, large, on the painted gate room >
                     <  WARRIOR  >   Runs in. Stays in.
  [ARENA] [KING OF THE RING] [CHICKEN RUSH] [GAUNTLET]     (host picks, others see it)
  Map: Random    Bots: fill, Gladiator    Chaos: off
  [Swap side]                                          (( READY ))
```
Everyone ready: 3 s. At least half ready: 20 s timer. The host can start any time. Solo shows **Play with friends** (`game.openRoom()`) and
**Fight bots**. The mode is preselected by headcount:

| People | 1 | 2 | 3 | 4 | 5 | 6 | 7-8 |
|---|---|---|---|---|---|---|---|
| Suggestion | Gauntlet | Arena 1v1 | King of the Ring | Arena 2v2 | King of the Ring | Arena 3v3 | Chicken Rush |

### Boon pick, chicken, spectate, results
```
 BOON PICK                          CHICKEN                         RESULTS
 Lion Watch 2 - 1    0:09           "You're a chicken. Peck!"       LION WATCH WINS 3-2
 [card] [card] [card] [+card]       (stick)   (FLUTTER) (BAWK)      winner on the sand, dancing
  tap once = pick, tap again = ok              (EGG)  ( PECK )      [Mia: Talked Over] [Leo: Fowl Play] ...
 row of icons: what others took     camera 5 m back, 0.8 m high     Leo has hushed you 6 times tonight
                                                                    [Same again] [Lion Court] [CHAOS]   (( REMATCH ))
```
Rematch is available 2 s after the end. The three cards are a vote; the match starts when more than half have pressed, or after 20 s.
**ONVO spectators without a seat** get the Crowd Camera: it follows the hottest fight (casts, low health, crown), tap a portrait to stay on
someone. They send nothing.

## 7. Art direction

**Goal:** the painted look of the original screenshot, with people in the stands and a clear read at phone size.

| Topic | Decision |
|---|---|
| Camera | Third person, 9 m back (portrait 11.5 m), pitch 22 deg (portrait 28), vertical field of view 55 (portrait 68). The horizon and sky stay in frame |
| Auto camera | Turns only when the target leaves the middle 44% of the width, max 200 deg/s, eased. No turning when the target is closer than 3 m. 3+ enemies within 12 m: back to 13 m, pitch 32. Pillars between camera and you fade to 25% |
| Cinematics | Gate flight, ultimate cut-in, slow-motion last hit, winner pose: low camera at 1 m height, sun in the back |
| Light | One sun per arena, shadow map follows the fight (1024 phone, 2048 desktop), baked light for the scenery, team-coloured rim light on fighters |
| Crowd | Two rows behind the fence: about 220 billboards from an atlas baked from the five fighters (`victory`, `dans`, `flex`, `shout`) plus chickens. One draw call. Jump height follows the highest Hype |
| Readability | Damage zones have a filled shape and a hard edge. Friends' zones are 40% weaker. At most 6 damage numbers on screen, merged per target |

| Colour | Hex | Only used for |
|---|---|---|
| Hush yellow | `#E8FF3A`, black outline | Interruptible. **Nothing else may use it** |
| Tusk Clan / Lion Watch | `#E2452E` triangle / `#3F8CFF` circle | Teams, always with the shape |
| Ember, teal, violet + acid, ice, warm gold | `#FF7A2E` `#49E3D0` `#9B6BFF` `#8BE04E` `#63C7FF` `#FFB938` | Class effects and marks |
| Cluck pink | `#FF5FC4` | Everything chicken magic |
| Bone, ink | `#F6E9CF` `#1A100A` | Interface text and panels |

Free-for-all: 8 colours, each with a number on the nameplate.

### Animation: existing clips per action (all verified to exist)

| | Warrior | Shaman | Rogue | Mage | Paladin |
|---|---|---|---|---|---|
| Strike | attack_1,2,3 | cast_instant | attack_1,2 | isspyd, cast_release | attack_1,2,3 |
| Mark | sprekk | flammestot | blodspor | cast_release | lyspil |
| Smash | skjelvslag | shout | attack_3 | dragepust | heavy |
| Big One | whirlwind | cast_loop, cast_release | oregrep (held) | forvandling_loop, _release | cast_loop, cast_release |
| Dash | charge | jump_start, _loop, _land | charge | tilbakespoling | ridderspore, charge |
| Hush | punch | cast_instant | kick | cast_instant | shield_throw |
| Ultimate | krigsrus (+_idle, _run) | stormand (+_idle, _run) | nattenstime (+_idle, _run) | arkanglod, arkanglod_fly | gyllenvrede (+_idle, _run) |

Shared: `idle_combat, run_f, run_b, strafe_l, strafe_r, sprint, hit_front, hit_heavy, stun_loop, knockdown, death, flex, dans, victory, intro`.
Weapon stolen or carrying Goldie: `avvaepning_hit, _idle, _run`. Fade: `stealth_idle, stealth_run`. Play each clip so that its `hitAt` lands
on the rule's windup.

**The chicken already exists, in code.** `assets/vfx-BXEJCHVP.js` builds it from primitives (`hkropp` body, `hhode` head with comb and angry
brows, `hvinge` wings, `hbein` legs, `hegg` egg). One pose function moves it with `lift, pitch, roll, nod, turn, tilt, stride, legs, flap, squash,
stretch, dangle`, and the original spell already runs, pecks, flutters and lays an egg. Port the builder and the pose function, drive them from the
simulation, raise the instance pools from 6 to 24 bodies (8 players, Goldie, Henrietta, chicks). Goldie = gold tint, Henrietta = scale 5.
Voice: `hone`, six takes. The totem for the Totem Pole boon is in the same file (`vfx totem`).

**New models (Blender or primitives, hand-painted look, one shared 1024 atlas):** egg shell halves, drumstick, tomato, barrel, tusk barricade, crown,
8 hats that fit both the chicken and the fighters.

### Sound and music

| Moment | Original sound | Moment | Original sound |
|---|---|---|---|
| Hush hits | `avbrudd` + `demp` | Chicken, bawk, peck | `hone` (6 takes) |
| Your target starts a Big One | `varsel_kort` | Slip, knockdown | `fall` |
| Friend combo | `krit2` + drum `tromme_stor` | Spiked, bonk | `treff_stein` |
| Crack / charge / venom / shatter / verdict | `sprekk` `treff_kjedelyn` `gift` `brudd_is` `dom` | Takedown / friend down | `drap` / `venn_falt` |
| Tremor, Thundercrack | `skjelvslag`, `slipp_tordenbrak` | Round start, barrels | `horn` |
| Shield Throw, Pop, Stride | `slipp_skjoldkast` `slipp_glimt` `slipp_skyggesteg` | Countdown | `uttelling` |
| Ultimates | `krigsrus_inn/_ut`, `stormand_...`, `nattenstime_...`, `arkanglod_...`, `gyllenvrede_...` | Crowd bed | `amb_klan`, louder with Hype |
| Meteor | `reise_meteor`, `treff_meteor` | Interface | `ui_klikk` `ui_bytt` `ui_klar` `ui_ikkeklar` |

Generated with the shared synth: crowd cheer, crowd gasp, boo, egg crack, rubber squeak, coin steal.
Music: lobby `meny`, boon pick `forberedelse`, fights as above, win `seier`, loss `tap`. The drum layer fades in below 25% health or when the
fire starts. Ship MP3, older iPhones do not decode Ogg.

### Juice, tied to events

| Event | Picture | Hit-stop | Shake (0-1) | Sound |
|---|---|---|---|---|
| Strike / 3rd strike | Spark, target flash 60 ms / 90 ms, 0.15 m nudge | 0 / 40 ms | 0 / 0.1 | light hit |
| Mark lands | Icon stamps in at 1.6x, settles | 30 ms | 0.05 | mark sound |
| Smash | Ground ring, dust, squash 0.85 | 70 ms | 0.25 | heavy hit |
| Own pop / friend combo | Burst / burst, name banner, both portraits flash, crowd jumps | 60 / 120 ms | 0.2 / 0.45 | pop / pop + drum |
| Hush succeeds | Bar cracks, soot puff, tape over the mouth, "HUSHED by Mia" | 100 ms | 0.3 | record scratch feel |
| Hush misses | Small "..." over your head | 0 | 0 | dull thud |
| Spiked, bonk, barrel | Body flattens 0.7x, stars, sign text | 90 ms | 0.4 | impact + crowd "ooh" |
| Egg slip | Legs up, slide, yolk trail | 0 | 0.1 | squeak, crack |
| Clucked | Pink puff, feathers, weapon drops | 60 ms | 0.15 | cluck |
| Hype stolen | Coins stream from victim to thief | 40 ms | 0 | coins |
| Ultimate | Portrait cut-in 0.5 s, world darkens 30% | 0 | 0.35 | class stinger |
| Hour of Night | Exposure to 45% in 0.3 s, crowd gasps, two yellow eyes | 0 | 0 | low drop |
| Last takedown | 0.35x speed for 1.2 s, low camera | 140 ms | 0.5 | drum, roar |
| Pecked to death | Same, plus feathers and "PECKED TO DEATH" | 200 ms | 0.5 | cluck, silence, roar |

Hit-stop freezes only the bodies involved, on screen, never the simulation. Settings: shake 0-100%, fewer flashes, text size, auto strike.

## 8. Online behaviour

### What you see at once, what waits for the host

| At once on your device | Waits for the host |
|---|---|
| Movement, Dash, button press, windup animation, swing sound, cast bar start | Damage numbers, pops, stuns, knockback, Hype, cast release, takedowns |
| Refused press: "Too far" and the button is back within 0.2 s | |

- **Hush is fair at 200 ms.** The press carries the synced time. The host accepts it if the cast was running at that time and the message
  arrives at most 200 ms later. For that reason every cast resolves 200 ms after its bar is full, hidden by the release animation.
- Range checks on the host allow 0.8 m extra. The host player's own actions resolve 50 ms late to cancel the host advantage.
- Dash is predicted. A wrong prediction blends over 120 ms.
- Traffic, 8 players on a free room: guests 12 input frames/s, host 15 snapshots/s = **99 of 120** messages/s. Hits, pops and knockbacks travel in
  the snapshot as the last 16 numbered events. Reliable events only for presses, picks and phase changes. One fighter is about 18 packed bytes.
- Host checks: speed, cooldowns, range, line of sight, phase, card offered to this seat. Never accepts a hit or a score.

### People come and go

| Situation | Behaviour |
|---|---|
| Late join, team mode | Chicken on the smaller team within 3 s. Takes over a bot at once if there is one, otherwise plays from the next round |
| Late join, King of the Ring / Chicken Rush | Hatches as a fighter after 4 s |
| Leaves | A bot takes the body with the same health, cooldowns and boons: "Grumbold fills in for Mia" |
| Reconnect | Seat kept 15 s by ONVO. Back in: control returns at once, bot steps out |
| Leaves in 1v1 | 10 s "Waiting for Mia", then a bot. The round does not count for the series |
| No input for 20 s in a fight | Bot plays until the first touch. Nameplate shows "zzz" |
| Host leaves | ONVO waits up to 60 s, picture frozen, "Waiting for the arena master". New host: **the round restarts** with score and boons kept. King of the Ring and Chicken Rush continue from the last checkpoint after a 3 s countdown |
| Uneven teams, bots on (default) | Bots fill |
| Uneven teams, bots off | Smaller side: 1v2 health x1.6 damage x1.15, 2v3 x1.3 / x1.08, 3v4 x1.2 / x1.05 |
| Two more humans on one side | Between rounds: "Swap sides? +50 Fame", first taker moves |
| 2 players | Arena 1v1, or together against bots |
| Room full (8) | 4v4, King of the Ring with 8, or Duel Night |

Checkpoint (below 3 KB): schema version, mode, map, seed, phase, round, score, series, per seat: class, team, boons, Hype, stats, hat.
Written at every phase change and every 5 s in the timed modes.

## 9. Scoring, awards, progress

**Fame per match:** takedown 10, assist 5, friend combo 6, hush 6, rescue 5, hazard hit 4, peck takedown 15, flex 2, goal 15, second in the ring 1,
win +25, played to the end +20. Highest Fame is the match hero.

**Awards.** Everyone gets exactly one. For each award, compare a player with the room average, hand out the most unusual first, no repeats.

| Award | For | Award | For |
|---|---|---|---|
| The Librarian | Most hushes | Talked Over | Hushed most often |
| Fowl Play | Takedown as a chicken | Egg on Face | Most egg slips |
| Human Pinball | Knocked into most things | Bowling Pin | Hit by most barrels |
| Drama Royalty | Most flexes | Bad Timing | Most punished flexes |
| Wallet Inspector | Most Hype stolen | Where's My Axe? | Disarmed longest |
| Best Friends (two people) | Most combos together | Lone Wolf | Most own pops |
| Nurse! | Most healing | Pacifist | Least damage |
| Marathon | Longest distance | Tomato Target | Booed most |
| Part-Time Poultry | Longest time as a chicken | Still Standing | Longest alive |

**Progress (`game.storage`, one key `profile`, about 2 KB).** Fame adds up to levels: level n costs 150 + 25n, cap 30. A match gives roughly
120-220 Fame [est], so the first unlock comes after the first or second match. Classes, modes and boons are never locked.

| Unlock | Levels |
|---|---|
| 8 chicken hats: party hat, pot, flower, wizard hat, horned helmet, monocle, halo, crown | 1, 3, 6, 9, 13, 18, 24, 30 |
| 6 feather colours | 2, 5, 8, 12, 17, 23 |
| 5 weapon trail colours | 4, 7, 11, 16, 22 |
| 6 titles, such as "Egg Baron", "Certified Loud" | 10, 14, 19, 21, 26, 28 |
| 5 confetti styles for combos | 15, 20, 25, 27, 29 |

The hat sits on your chicken **and** on your fighter in the lobby, so everyone sees it.
```
profile = { v:1, fame, lvl, taught, lastClass, eq:{hat,feather,trail,title,confetti},
            stats:{matches,wins,hush,combo,peck,slips}, best:{gauntlet}, set:{shake,flash,text,autoStrike,vol} }
```
Room bests of the evening live in the checkpoint, not in storage. Guests play with everything, progress then stays on the device.

## 10. Asset diet: 126 MB / 450 files to 24.5 MB / under 100 files

Trials were run on the original files (meshopt simplify + quantise, WebP). Sizes are real, **the look at these sizes has not been checked
in the renderer.** Check fence spikes, orc tusks and the statues first, and raise the ratio only there.

| Part | Original | Trial [measured] | Ship target | How |
|---|---|---|---|---|
| 5 fighters + 6 weapons | 31.1 MB, 55-69k triangles each | 4.47 MB, 12-15k | 4.0 MB | Weapon inside the class GLB, colour 1024, normal 768, plus a 5k LOD (+0.4) |
| Tusk Ring meshes | 10.9 MB, 812k triangles | 1.97 MB, 195k | 1.4 MB | Merge 84 land pieces into at most 8, land down to about 60k triangles |
| Tusk Ring textures | 18.2 MB, 36 files | 4.27 MB | 3.5 MB | Ground normals 512, sky 4096x1024 |
| Lion Court meshes | 6.2 MB, 836k triangles | 0.79 MB, 146k | 0.8 MB | |
| Lion Court textures | 19.0 MB, 21 files | 3.30 MB | 3.0 MB | `fjell` 1024 |
| Height, light probes (both) | 1.15 MB | | 0.5 MB | Quantise |
| Animations | 4.4 MB, 301 clips | 2.12 MB at 20 fps (223 clips) | 2.1 MB | Two files: `lobby`, `fight` |
| Effect textures | 7.1 MB | 0.74 MB | 0.75 MB | 1024 |
| Icons | 305 files, 5.4 MB | 0.37 MB for 64 | 0.4 MB | One 1024 atlas at 128 px |
| Portraits, maps, loading art, font | 0.9 MB | | 0.75 MB | One portrait atlas, no old logo |
| Sound effects | 9.9 MB, 875 clips | | 0.9 MB | About 130 clips, mono, one bank |
| Music | 7.1 MB | | 3.8 MB | MP3 64 kbit/s, drum layers mono 48 |
| New models, hats, crowd atlas | - | | 0.9 MB | Chicken and egg cost nothing, they are code |
| Code | 3.2 MB | | 1.3 MB | WebGL build of three.js. Not the original's 1.4 MB node renderer |

**Loading order:** lobby after about 4 MB (code, gate art, interface atlas, lobby clips, your fighter), then the other fighters, the chosen
arena, fight sounds, and the second arena in the background during the first round.
**Frame budget:** phone at most 110 draw calls, 200k triangles, LOD for everyone but you, 30 fps floor. Desktop 160 calls, 420k, 60 fps.

## 11. Build order and proof

1. Rules in pure code, five classes, Arena 1v1-4v4, chicken, bots. 2. Touch and desktop HUD, lobby, boon pick, results.
3. Tusk Ring, effects, sound. 4. King of the Ring. 5. Lion Court. 6. Chicken Rush. 7. Gauntlet. 8. Duel Night, mutators, cosmetics.

If time runs out, cut from the end. **Never cut:** touch controls, chicken, bots, late join, rematch.

Tests that prove this design:
- No Arena round lasts longer than 130 s, with any teams and any bots, over 500 seeds.
- A hush pressed 1 step before the bar is full and delivered 200 ms later stops the cast. Pressed after the bar is full: does not.
- A friend's pop uses the friend column, gives both players 15 Hype and shows the right one of 25 names.
- No player is under hard control for more than 1.2 s at once; the third control within 12 s is immune.
- Chickens cannot be targeted or killed, cannot win a round, can land the last hit, and their eggs trip both teams.
- A losing team is offered 4 cards. A client cannot pick a card it was not offered.
- Join, leave, reconnect and host change in every phase of every mode end in a playable state. Score and boons survive a host change.
- Every player gets exactly one award in rooms of 1 to 8.
- Class win rates between 42% and 58% in duels and 3v3 (at least 400 rounds each). Strikes at most 50% of damage.
- 8 seats stay below 120 room messages/s and 2 KB per snapshot. The checkpoint stays below 8 KB.
- Shipped strings contain none of the names listed in section 0.
